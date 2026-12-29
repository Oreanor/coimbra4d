"""Find repeated rooftop features on locally aligned municipal orthos.

Positions are measured in metres relative to vertex zero. Image matching
uses no heights or existing caps. Laser returns are consulted separately.
"""
from collections import Counter
import json
import numpy as np
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
import shapely as geo
from local_roofs import CentreAtlas, CMC, OUT
from cmc_roofs import read, save, RoofCloud, ring_at, holdout, levels

WORK=CMC/'repeats'


def descriptor(patches):
    a=patches-patches.mean(axis=(1,2),keepdims=True)
    a=a.reshape(len(a),-1)
    return a/np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-5)


def motifs(photo,poly):
    # Strong corners in brightness and tile colour. Unlike a single edge,
    # these have a well-defined position along the eaves as well as across.
    a=ndi.gaussian_filter(photo.image.astype('f'),(1,1,0))
    y,x=np.gradient(a,axis=(0,1))
    xx,xy,yy=[ndi.uniform_filter(v.sum(2),7) for v in (x*x,x*y,y*y)]
    corner=xx+yy-np.hypot(xx-yy,2*xy)
    z,u=np.where((corner>32)&(corner==ndi.maximum_filter(corner,9)))
    p=(np.stack([u,z],axis=1)-photo.origin)/10
    ids=np.flatnonzero(geo.contains_xy(poly.buffer(-.48),*p.T))
    if len(ids)<2:
        return []
    ids=ids[np.argsort(-corner[z[ids],u[ids]])[:400]]
    u,z,p=u[ids],z[ids],p[ids]
    def patches(i,j):
        grid=np.arange(-9,10,2)
        return a[j[:,None,None]+grid[None,:,None],i[:,None,None]+grid[None,None,:]]
    desc=descriptor(patches(u,z))
    sim=desc@desc.T
    i,j=np.where(np.triu(sim>.56,1))
    dist=np.linalg.norm(p[j]-p[i],axis=1)
    good=(dist>1.55)&(dist<19)
    i,j=i[good],j[good]
    # Refine the second corner within two pixels. Keep only direct
    # observations, never interpolate a missing position on a grid.
    if not len(i):
        return []
    best=np.argsort(-sim[i,j])[:900]
    i,j=i[best],j[best]
    corr=sim[i,j].copy()
    shift=np.zeros((len(i),2))
    for du in (-2,-1,0,1,2):
        for dz in (-2,-1,0,1,2):
            if du==dz==0:
                continue
            d=descriptor(patches(u+du,z+dz))
            s=(desc[i]*d[j]).sum(1)
            better=s>corr
            shift[better]=[du,dz]
            corr[better]=s[better]
    return [[*p[k],*(p[l]+offset/10),float(s)] for k,l,offset,s in zip(i,j,shift,corr) if s>=.71]


def scan(records):
    atlas=CentreAtlas(json.loads((CMC/'centre.json').read_text())['cells'])
    found={}
    for r in records:
        ring=np.array(r['ring'])
        poly=geo.Polygon(ring-ring[0])
        photo=atlas.crop(ring)
        if photo is None or not poly.is_valid:
            continue
        photo.origin+=10*np.array(r['shift'])
        matches=motifs(photo,poly)
        found[str(r['seed'])]=np.round(matches,4).tolist()
    save(WORK/'motifs.json.gz',found)
    print('covered',len(found),'paired',sum(bool(m) for m in found.values()),
          'matches',sum(map(len,found.values())))


def anchors(uv,ids):
    # A few isolated returns are enough to check a compact object. Merge
    # staggered scan lines on larger dormers before measuring their extent.
    tree=cKDTree(uv[ids])
    used=set()
    for i in range(len(ids)):
        if i in used:
            continue
        group=[i]
        used.add(i)
        for j in group:
            for k in tree.query_ball_point(uv[ids[j]],1.08):
                if k not in used:
                    group.append(k)
                    used.add(k)
        if len(group)<=28:
            yield ids[group]


def strip_peaks(photo,axes,mid,wide,limits):
    """Match an entire patch along the pitch, even without a second
    laser hit or a sharp corner on the corresponding detail."""
    from scipy.signal import fftconvolve
    half=13 if wide else 9
    start=max(-180,int((limits[0]-mid[0])*10))
    stop=min(180,int((limits[1]-mid[0])*10))
    u=np.arange(start-half,stop+half+1)
    v=np.arange(-7-half,8+half)
    xy=(np.stack(np.meshgrid(u,v),axis=-1)*.1+mid)@axes
    image=photo.sample(xy)
    width=2*half+1
    ref=image[7:7+width,-start:-start+width]
    ref=ref-ref.mean(axis=(0,1))
    norm=np.linalg.norm(ref)
    if norm<width*15:
        return
    mean=ndi.uniform_filter(image,(width,width,1))
    sq=ndi.uniform_filter(image**2,(width,width,1))
    std=np.sqrt(np.maximum(1,(sq-mean**2).sum(2)))[half:-half,half:-half]
    corr=fftconvolve(image,ref[::-1,::-1],mode='valid',axes=(0,1)).sum(2)/(width*norm*std)
    maxima=ndi.maximum_filter(corr,size=(15,19))
    for j,i in zip(*np.where((corr==maxima)&(corr>.52)&(std>14))):
        du,dv=(start+i)*.1,(j-7)*.1
        if abs(du)>(2.24 if wide else 1.65):
            yield np.array([du,dv]),float(corr[j,i])


def candidates(model,poly,pts,photo,matches):
    z,owner=levels(model,pts[:,:2])
    e=pts[:,2]-z
    high=(e>.37)&(e<3.35)&geo.contains_xy(poly.buffer(-.44),*pts[:,:2].T)
    edges=np.array(poly.exterior.coords)
    pairs=np.array(matches).reshape(-1,5)
    starts=np.vstack([pairs[:,:2],pairs[:,2:4]])
    delta=np.vstack([pairs[:,2:4],pairs[:,:2]])-starts
    scores=np.tile(pairs[:,4],2)
    for k in np.unique(owner[high]):
        p=np.array(model['slopes'][k][:2])
        pitch=np.linalg.norm(p)
        if not .12<pitch<1.1:
            continue
        n=p/pitch
        axes=np.array([[n[1],-n[0]],n])
        uv=pts[:,:2]@axes.T
        limits=(edges@axes[0]).min(),(edges@axes[0]).max()
        ids=np.flatnonzero(high&(owner==k))
        for g in anchors(uv,ids):
            span=np.ptp(uv[g],axis=0)
            wide=span.max()>1.12 or np.prod(span)>.77
            if wide and (len(g)<3 or pitch<.22 or span.max()>3.5):
                continue
            mid=(uv[g].min(0)+uv[g].max(0))*.5
            top=np.median(pts[g,2])
            if np.median(abs(pts[g,2]-top))>.27:
                continue
            around=np.linalg.norm(starts-mid@axes,axis=1)<(1.95 if wide else 1.1)
            if not around.any() and len(g)<2:
                continue
            for diff,sim in strip_peaks(photo,axes,mid,wide,limits):
                other=mid+diff
                votes=scores[around&(np.linalg.norm(delta-diff@axes,axis=1)<.27)]
                if sim<.67 and (not len(votes) or sim<.56):
                    continue
                near=(abs(uv-other)<([1.13,1.46] if wide else [.66,.64])).all(axis=1)
                b=np.flatnonzero(near&high&(owner==k)&(abs(pts[:,2]-top)<.66))
                if not len(b) and (sim<.77 or not len(votes) or len(g)<2):
                    continue
                if not poly.buffer(-.55).contains(geo.Point(other@axes)):
                    continue
                yield dict(k=int(k),wide=bool(wide),a=mid.round(3).tolist(),b=other.round(3).tolist(),
                           points=[len(g),len(b)],peak=round(float(top),3),
                           score=round(sim,3),votes=len(votes))


def prepare(r,cloud,atlas):
    ring=np.array(r['ring'])
    photo=atlas.crop(ring)
    photo.origin+=10*np.array(r['shift'])
    poly=geo.Polygon(ring-ring[0])
    pts=cloud.window(geo.Polygon(ring).bounds)
    test=holdout(pts)
    pts[:,:2]-=ring[0]
    inside=geo.contains_xy(poly,*pts[:,:2].T)
    return poly,photo,pts[inside&~test],pts[inside&test]


def pitched_base(poly,train,matches):
    """Retry a simple gable where outlying dormers spoiled the full fit.
    Use repeat directions and wall bearings only as hypotheses. Each half
    needs its own consensus of measured tile returns spanning the pitch.
    """
    inside=train[geo.contains_xy(poly.buffer(-.6),*train[:,:2].T)]
    if len(inside)<54:
        return
    xy=inside[:,:2]
    y=inside[:,2]
    edges=np.array(poly.exterior.coords)
    side=np.diff(edges,axis=0)
    lengths=np.linalg.norm(side,axis=1)
    vectors=list(side[np.argsort(-lengths)[:4]])
    if len(matches):
        pairs=np.array(matches)
        delta=pairs[:,2:4]-pairs[:,:2]
        votes=cKDTree(delta).query_ball_point(delta,.28,return_length=True)
        order=np.argsort(-votes*pairs[:,4])
        vectors.extend(delta[order[:5]])
    directions=[]
    best=.39
    result=None
    for vec in vectors:
        if np.linalg.norm(vec)<1.9:
            continue
        n=np.array([-vec[1],vec[0]])/np.linalg.norm(vec)
        if any(abs(n@o)>.999 for o in directions):
            continue
        directions.append(n)
        d=xy@n
        a,b=np.percentile(d,[2,98])
        if b-a<4.2:
            continue
        middle=(a+b)*.5
        slopes=[]
        for sign in [1,-1]:
            side_ids=sign*(d-middle)<.42
            v=sign*(d[side_ids]-middle)
            w=y[side_ids]
            # Vote for slope and intercept in a 30 cm vertical band.
            g=np.arange(.22,.85,.025)
            offsets=w[:,None]-v[:,None]*g
            bounds=np.rint((offsets-np.median(y))*5).astype(int).clip(-60,60)+60
            counts=np.zeros((121,len(g)))
            np.add.at(counts,(bounds,np.arange(len(g))),1)
            i,j=np.unravel_index(ndi.uniform_filter1d(counts,2,axis=0).argmax(),counts.shape)
            m,h=g[j],np.median(y)+(i-60.5)*.2
            for tolerance in [.32,.21,.17]:
                good=abs(w-v*m-h)<tolerance
                if good.sum()<16 or np.ptp(v[good])<1.6:
                    break
                m,h=np.polyfit(v[good],w[good],1)
            else:
                if .18<m<.86 and np.ptp(v[good])>.26*(b-a):
                    slopes.append(np.r_[sign*m*n,h-sign*m*middle])
        if len(slopes)!=2:
            continue
        slopes=np.array(slopes)
        pred=xy@slopes[:,:2].T+slopes[:,2]
        ridge=(slopes[1,2]-slopes[0,2])/(n@(slopes[0,:2]-slopes[1,:2]))
        if abs(ridge-middle)>.23*(b-a):
            continue
        err=abs(pred.min(1)-y)
        score=np.maximum(0,1-(err/.25)**2).mean()
        if score>best:
            best=score
            result=dict(slopes=slopes.round(5).tolist(),groups=[[0,1]])
    return result


def fit(records):
    atlas=CentreAtlas(json.loads((CMC/'centre.json').read_text())['cells'])
    cloud=RoofCloud()
    matches=read(WORK/'motifs.json.gz')
    results={}
    extra={}
    for r in records:
        key=str(r['seed'])
        if not r.get('model') and (not r['editable'] or len(matches.get(key,[]))<2):
            continue
        poly,photo,train,test=prepare(r,cloud,atlas)
        model=r.get('model')
        if not model:
            model=pitched_base(poly,train,matches[key])
            if not model:
                continue
            extra[key]=model
        pairs=list(candidates(model,poly,train,photo,matches[key]))
        if pairs:
            results[key]=pairs
    save(WORK/'extra.json.gz',extra)
    print('additional slopes',len(extra))
    save(WORK/'pairs.json.gz',results)
    print(len(results),Counter((p['wide'],min(3,p['points'][1])) for row in results.values() for p in row))


def families(pairs):
    """Connect only real patch matches. The offsets need not be periodic.
    Solve all measured displacements together to cancel sampling jitter.
    """
    for wide in (True,False):
        left=[p for p in pairs if p['wide']==wide]
        while left:
            group=[left.pop(0)]
            for p in group:
                for q in left.copy():
                    if p['k']!=q['k'] or abs(p['peak']-q['peak'])>.48:
                        continue
                    if min(np.linalg.norm(np.subtract(p[i],q[j])) for i in 'ab' for j in 'ab')<(.95 if wide else .55):
                        group.append(q)
                        left.remove(q)
            sites=[]
            links=[]
            for p in group:
                ix=[]
                for name in 'ab':
                    pt=np.array(p[name])
                    near=[np.linalg.norm(pt-np.mean(s,axis=0)) for s in sites]
                    if not near or min(near)>(1.05 if wide else .62):
                        ix.append(len(sites))
                        sites.append([pt])
                    else:
                        ix.append(int(np.argmin(near)))
                        sites[ix[-1]].append(pt)
                links.append(ix)
            n=len(sites)
            if not 2<=n<=14:
                continue
            a,b=np.array(links).T
            design=np.vstack([np.eye(n)[b]-np.eye(n)[a],np.eye(n)*.42])
            values=np.vstack([[np.subtract(p['b'],p['a']) for p in group],
                              [np.mean(s,axis=0)*.42 for s in sites]])
            xy=np.linalg.lstsq(design,values,rcond=None)[0]
            xy=xy[np.argsort(xy[:,0])]
            if np.ptp(xy[:,1])>1.16 or np.diff(xy[:,0]).min()<(1.58 if wide else 1.24):
                continue
            sim=float(np.median([p['score'] for p in group]))
            if sim<.64 or (n==2 and sim<.73 and not any(p['votes'] for p in group)):
                continue
            yield wide,group[0]['k'],xy,np.median([p['peak'] for p in group]),sim


def axes_of(plane):
    p=np.asarray(plane[:2])
    n=p/np.linalg.norm(p)
    return np.array([[n[1],-n[0]],n])


def pooled_gable(points,photo,centres,axes):
    # Estimate one typical cross-section from overlapping scan lines.
    # A shared bias in the laser centroids is corrected by the seam in RGB.
    u,y=points[:,0],points[:,2]
    grid=np.arange(-27,28)*.05
    depths=np.linspace(-.48,.57,9)
    samples=centres[:,None,None,:]+np.stack(np.meshgrid(grid,depths),axis=-1)
    profiles=np.median(photo.sample(samples@axes),axis=1)
    gradient=np.linalg.norm(profiles[:,4:]-profiles[:,:-4],axis=2)
    offsets=grid[2:-2]
    contrast=np.median(gradient,axis=0)
    centre=np.arange(-.45,.451,.025)
    pitch=np.arange(.22,.58,.025)
    top=y+abs(u-centre[:,None,None])*pitch[None,:,None]
    ridge=np.median(top,axis=2)
    err=abs(top-ridge[:,:,None])
    loss=np.minimum(err,.25).mean(axis=2)+.052*abs(pitch-.43)+.055*abs(centre[:,None])
    loss-=np.interp(centre,offsets,contrast)[:,None].clip(0,85)*.00074
    i,j=np.unravel_index(loss.argmin(),loss.shape)
    mid=centre[i]
    if min(mid-u.min(),u.max()-mid)<.19 or np.median(err[i,j])>.145:
        return
    widths=np.arange(.60,.96,.05)
    strength=sum(np.interp(mid+sign*widths,offsets,contrast) for sign in (-1,1))
    half=widths[np.argmax(strength-115*abs(widths-np.clip(np.percentile(abs(u-mid),90)+.06,.69,.87)))]
    if np.median(profiles[:,19:36,1])<24 or np.max(contrast[15:36])<11:
        return
    return mid,pitch[j],ridge[i,j],half


def dormers(centres,peak,sim,photo,axes,cloud):
    # Columns of cloud: across, uphill, altitude, height above parent.
    sets=[]
    for centre in centres:
        pts=cloud.copy()
        pts[:,:2]-=centre
        sets.append(pts[(abs(pts[:,0])<1.12)&(abs(pts[:,1])<1.42)&
                        (pts[:,3]>.30)&(abs(pts[:,2]-peak)<.55)])
    all_pts=np.vstack(sets)
    if len(all_pts)<6 or max(map(len,sets))<3:
        return
    fit=pooled_gable(all_pts,photo,centres,axes)
    if not fit:
        return
    bias,pitch,ridge,half=fit
    # Joint front constrained by both the low end of the lidar samples
    # and the first line of tile colour. Prevent bleed into the gutter.
    lead=np.percentile(all_pts[:,1],9)-.14
    d=lead+np.arange(-6,9)*.1
    grid=np.stack(np.meshgrid(np.linspace(-.44,.44,7)+bias,d),axis=-1)
    red=np.median(photo.sample((centres[:,None,None,:]+grid)@axes)[:,:,:,1],axis=(0,2))
    tile=np.flatnonzero((red[:-1]>23)&(red[1:]>23))
    if len(tile):
        lead=np.clip(d[tile[0]],lead-.09,lead+.34)
    # The front of a shallow projection may sit below the first scan.
    if np.ptp(all_pts[:,1])<1.6:
        lead-=.30
    for (u,v),pts in zip(centres,sets):
        estimates=pts[:,2]+abs(pts[:,0]-bias)*pitch
        good=estimates[abs(estimates-ridge)<.32]
        if len(good)<2 and (sim<.76 or len(centres)<3):
            continue
        top=ridge if len(good)<2 else np.median(good)
        yield np.array([u+bias,v+lead]),half,top-pitch*half,pitch*half,len(good)


def stacks(centres,peak,sim,photo,axes,cloud):
    # Recover the bright rim as a compact neutral patch on red tile.
    # Pool the edge response so a single laser return need not lie at
    # the centre of its flue. Require a separate dark cast shadow.
    g=np.arange(-12,13)*.10
    grid=np.stack(np.meshgrid(g,g),axis=-1)
    pixels=photo.sample((centres[:,None,None,:]+grid)@axes)
    lum,red=pixels.transpose(3,0,1,2)
    if np.percentile(red,72)<22:
        return
    mask=(np.clip((np.percentile(red,72)-red)/37,0,1)*np.clip((lum-95)/55,0,1))
    signal=np.mean(mask,axis=0)
    if signal.max()<.42:
        return
    best=None
    for hw in range(2,7):
        for hd in range(2,6):
            area=(2*hw+1)*(2*hd+1)
            mean=ndi.uniform_filter(signal,(2*hd+1,2*hw+1))
            cost=(mean-.34)*area**.58-2.7*np.linalg.norm(grid,axis=2)
            j,i=np.unravel_index(cost.argmax(),cost.shape)
            if best is None or cost[j,i]>best[0]:
                best=cost[j,i],i,j,hw,hd
    score,i,j,hw,hd=best
    if score<.21:
        return
    width,depth=(hw+.5)*.1,(hd+.5)*.1
    bounds=(abs(grid-grid[j,i])<[width,depth]).all(2)
    for centre,l,c in zip(centres,lum,mask):
        if c[bounds].mean()<.32 or np.median(l[bounds])-np.percentile(l[~bounds],7)<37:
            continue
        mid=centre+grid[j,i]
        near=(abs(cloud[:,:2]-mid)<[width+.14,depth+.14]).all(1)
        high=cloud[near&(cloud[:,3]>.36)&(abs(cloud[:,2]-peak)<.55),2]
        if not len(high) and (len(centres)<3 or sim<.81):
            continue
        yield mid-[0,depth],width,np.median(high) if len(high) else peak,0,len(high),2*depth


def details(model,ring,poly,photo,train,pairs):
    z,owner=levels(model,train[:,:2])
    boundary=poly.buffer(-.19)
    for wide,k,centres,peak,sim in families(pairs):
        plane=np.array(model['slopes'][k])
        axes=axes_of(plane)
        pitch=plane[:2]@axes[1]
        uv=train[:,:2]@axes.T
        cloud=np.column_stack([uv,train[:,2],train[:,2]-z])
        shape=dormers if wide else stacks
        candidates=[]
        for start,half,lip,rise,count,*depth in shape(centres,peak,sim,photo,axes,cloud[owner==k]):
            u,v=start
            end=min((lip-.205-plane[2])/pitch,v+3.1) if wide else v+depth[0]
            # Move the downhill edge inwards on irregular footprints.
            limit=v+.85 if wide else v
            while v<=limit and end-v>=(.91 if wide else .35):
                corners=ring_at([u-half,v],[u+half,end],axes)
                if boundary.contains(geo.Polygon(corners)):
                    break
                v+=.05
            else:
                continue
            base,face=levels(model,corners)
            if (face!=k).any() or lip-max(base)<.19 or lip-min(base)>3.5:
                continue
            if wide and lip-max(base[[0,3]])<.82:
                continue
            margin=.20 if wide else .135
            inner=(abs(uv[:,0]-u)<half-margin)&(uv[:,1]>v+margin)&(uv[:,1]<end-margin)
            low=inner&(abs(cloud[:,3])<.20)
            support=(abs(uv[:,0]-u)<half+(.06 if wide else .135))&(uv[:,1]>v-.09)&(uv[:,1]<end+.09)
            expected=lip+rise*np.maximum(0,1-abs(uv[:,0]-u)/half)
            count=int((support&(abs(train[:,2]-expected)<.32)&(cloud[:,3]>.3)).sum())
            # A tile return just inside a side can make the shared
            # width too large. Trim up to one image pixel per side,
            # without moving the crest or relaxing the height test.
            if wide and half>=.73 and low.sum()>count//2:
                trial=half-.10
                keep=inner&(abs(uv[:,0]-u)<trial-margin)
                support&=abs(uv[:,0]-u)<trial+.06
                expected=lip+rise*np.maximum(0,1-abs(uv[:,0]-u)/trial)
                count=int((support&(abs(train[:,2]-expected)<.32)&(cloud[:,3]>.3)).sum())
                low&=keep
                half=trial
                corners=ring_at([u-half,v],[u+half,end],axes)
            if low.sum()>(count//2 if wide and count>=3 else 0):
                continue
            if count==0 and (len(centres)<3 or sim<.81):
                continue
            cap=dict(plane=[0,0,round(float(lip),4)],ring=(corners+ring[0]).round(3).tolist())
            if wide:
                cap.update(gable=round(float(rise),4),dormer=True,tiled=True)
            else:
                cap.update(chimney=True)
            if count<2:
                cap.update(inferred=True)
            candidates.append(dict(cap=cap,hits=count))
        # A completely unsampled member needs two neighbours with
        # measured tops. Never extrapolate it past the end of the row.
        measured=[i for i,c in enumerate(candidates) if c['hits']>=2]
        candidates=[c for i,c in enumerate(candidates) if c['hits'] or
                    (len(measured)>=2 and measured[0]<i<measured[-1])]
        if len(candidates)>=2:
            yield dict(k=k,kind='dormer' if wide else 'chimney',score=round(sim,3),items=candidates)


def propose(records,town):
    houses={h['seed']:h for h in town['houses']}
    pairs=read(WORK/'pairs.json.gz')
    extra=read(WORK/'extra.json.gz')
    atlas=CentreAtlas(json.loads((CMC/'centre.json').read_text())['cells'])
    cloud=RoofCloud()
    out=[]
    for r in records:
        seed=r['seed']
        key=str(seed)
        if key not in pairs or not r['editable']:
            continue
        model=r.get('model') or extra[key]
        h=houses[seed]
        if h['outline']!=r['ring']:
            raise ValueError('Stale outline '+key)
        poly,photo,train,test=prepare(r,cloud,atlas)
        ring=np.array(r['ring'])
        features=list(details(model,ring,poly,photo,train,pairs[key]))
        if not features:
            continue
        test[:,:2]+=ring[0]
        out.append(dict(seed=seed,ring=h['outline'],prior=h['lidar'],model=model,
                        shift=r['shift'],rows=features,test=test.round(4).tolist()))
        print(seed,' '.join(str(f['k'])+f['kind'][0]+':'+','.join(str(a['hits']) for a in f['items']) for f in features))
    save(WORK/'proposals.json.gz',out)


if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('town',nargs='?',default=WORK/'base/today/town.json.gz')
    parser.add_argument('--reuse',action='store_true',help='reuse the cached image matches')
    parser.add_argument('--propose',action='store_true',help='reuse both image matches and fitted pairs')
    args=parser.parse_args()
    WORK.mkdir(exist_ok=True)
    records=read(OUT/'alignment.json.gz')['records']
    if not (args.reuse or args.propose):
        scan(records)
    if not args.propose:
        fit(records)
    propose(records,read(args.town))
