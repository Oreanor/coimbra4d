"""Cross-building matches in locally registered Coimbra orthophotos.

Read a frozen, pre-transfer town. Only measured features may provide
templates. Target image matching never looks at target caps or echoes.
"""
from collections import Counter
import argparse
import json
import numpy as np
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
import shapely as geo
from local_roofs import CentreAtlas, OUT, CMC
from photo_rows import (WORK as REPEATS, prepare, read, save, RoofCloud,
                        axes_of, descriptor, levels, pitched_base, ring_at, strip_peaks)

WORK=CMC/'neighbours'
RADIUS=120.


def sources(records,houses,atlas,cloud,include_sheds=False):
    library=[]
    for r in records:
        seed=r['seed']
        h=houses.get(seed,{})
        model=h.get('lidar',{}).get('compound')
        if not model or not model.get('caps'):
            continue
        if h['outline']!=r['ring']:
            raise ValueError('Refresh source footprint '+str(seed))
        poly,photo,pts,_=prepare(r,cloud,atlas)
        height,face=levels(model,pts[:,:2])
        for i,c in enumerate(model['caps']):
            wide=bool(c.get('gable') or (include_sheds and c.get('dormer')))
            if c.get('inferred') or not (wide or c.get('chimney')):
                continue
            ring=np.array(c['ring'])-r['ring'][0]
            mid=ring.mean(0)
            base,k=levels(model,mid[None,:])
            plane=np.array(model['slopes'][k[0]])
            axes=axes_of(plane)
            half=np.ptp(ring@axes.T,axis=0)*.5
            u,v=((pts[:,:2]-mid)@axes.T).T
            lip=mid@c['plane'][:2]+c['plane'][2]
            rise=c.get('gable',0)
            err=pts[:,2]-lip-rise*np.maximum(0,1-abs(u)/half[0])
            if wide and not rise:
                err-=(pts[:,:2]-mid)@c['plane'][:2]
            mask=((abs(u)<half[0]+.10)&(abs(v)<half[1]+.10)&(pts[:,2]-height>.32)&
                  (face==k[0])&(abs(err)<.30))
            if mask.sum()<(4 if wide else 2) or np.median(abs(err[mask]))>.19:
                continue
            if np.ptp(pts[mask,:2],axis=0).max()<(.75 if wide else .26):
                continue
            shed_pitch=float(axes[1]@c['plane'][:2]) if wide and not rise else 0
            library.append(dict(id=seed,index=i,wide=wide,tiled=bool(c.get('tiled')),shed_pitch=shed_pitch,
                axes=axes,location=mid+r['ring'][0],
                half=half,pitch=np.linalg.norm(plane[:2]),rise=rise,clearance=lip-base[0],
                support=int(mask.sum()),photo=photo,mid=mid))
    return library


def offsets(wide):
    g=np.arange(-7,8) if wide else np.arange(-5,6)
    return np.stack(np.meshgrid(g,g),axis=-1)*.2


def templates(neighbours,model,wide):
    grid=offsets(wide)
    patches=[]
    keys=[]
    for i,src in neighbours:
        if src['wide']!=wide:
            continue
        # The shadow of a stack follows the sun. The ridge of a tiled
        # dormer follows the slope. Rotate only the latter, within 35 deg.
        if wide and model:
            targets=[axes_of(pl) for pl in model['slopes'] if
                     .19<np.linalg.norm(pl[:2])<.9 and
                     abs(np.linalg.norm(pl[:2])-src['pitch'])<.22]
            targets=[ax for ax in targets if ax[1]@src['axes'][1]>.82]
        else:
            targets=[src['axes']]
        for axes in targets:
            for scale in (.80,1.,1.18):
                patch=src['photo'].sample(src['mid']+grid@axes.T@src['axes']/scale)
                if np.linalg.norm(patch.std(axis=(0,1)))<17:
                    continue
                keys.append([i,scale,*axes[1]])
                patches.append(patch)
    if not keys:
        return
    return np.array(keys),descriptor(np.asarray(patches,dtype='f'))


def search(photo,poly,refs,wide,model=None):
    """Coarse 20 cm scan followed by 10 cm peak refinement."""
    keys,bank=refs
    radius=14 if wide else 10
    size=radius*2+1
    image=photo.image.astype('f')
    sm=ndi.uniform_filter(image,(size,size,1))
    var=(ndi.uniform_filter(image*image,(size,size,1))-sm*sm).sum(2)
    y,x=np.where(var[radius:-radius:2,radius:-radius:2]>16**2)
    xy=np.stack([x,y],axis=1)*2+radius
    local=(xy-photo.origin)/10
    inner=poly.buffer(-.63 if wide else -.38)
    xy=xy[geo.contains_xy(inner,*local.T)]
    grid=np.arange(-radius,radius+1,2)
    def score(p):
        sample=image[p[:,1,None,None]+grid[None,:,None],p[:,0,None,None]+grid[None,None,:]]
        scores=descriptor(sample)@bank.T
        if wide and model:
            _,k=levels(model,(p-photo.origin)/10)
            allowed=np.array([axes_of(pl)[1]@keys[:,2:].T>.9999
                              if np.linalg.norm(pl[:2])>.1 else np.zeros(len(keys),bool)
                              for pl in model['slopes']])
            scores[~allowed[k]]=-1
        return scores
    result=[]
    for start in range(0,len(xy),2500):
        points=xy[start:start+2500]
        sim=score(points)
        values=sim.max(1)
        ids=np.flatnonzero(values>(.525 if wide else .51))
        result.extend((float(values[j]),points[j]) for j in ids)
    peaks=[]
    for value,point in sorted(result,key=lambda p:-p[0]):
        if any(np.linalg.norm(point-old)<(13 if wide else 8) for old in peaks):
            continue
        fine=point+np.indices((3,3)).reshape(2,9).T-1
        fine=fine[((fine>=radius)&(fine<np.array(image.shape[1::-1])-radius)).all(1)]
        sim=score(fine)
        j,i=np.unravel_index(sim.argmax(),sim.shape)
        best=fine[j]
        peaks.append(best)
        if sim[j,i]>(.56 if wide else .55):
            yield dict(ref=int(keys[i,0]),scale=float(keys[i,1]),xy=((best-photo.origin)/10).round(4).tolist(),
                       score=round(float(sim[j,i]),4))
        if len(peaks)>=32:
            break


def match(records,houses,atlas,cloud):
    library=sources(records,houses,atlas,cloud)
    print('sources',Counter(('dormer' if c['wide'] else 'stack',c['id']) for c in library),flush=True)
    tree=cKDTree([src['location'] for src in library])
    found={}
    tried=Counter()
    for r in records:
        ring=np.array(r['ring'])
        poly=geo.Polygon(ring-ring[0])
        centre=ring.mean(0)
        # Exclude the target and any different ID overlapping its footprint.
        neighbours=[(i,library[i]) for i in sorted(tree.query_ball_point(centre,RADIUS))
                    if library[i]['id']!=r['seed'] and
                    poly.distance(geo.Point(library[i]['location']-ring[0]))>1.]
        tried['roofs']+=1
        if not neighbours:
            continue
        tried['nearby']+=1
        photo=atlas.crop(ring)
        photo.origin+=10*np.array(r['shift'])
        groups=[]
        for wide in (True,False):
            refs=templates(neighbours,r.get('model'),wide)
            if refs:
                tried['dormer' if wide else 'stack']+=1
                groups.extend(search(photo,poly,refs,wide,r.get('model')))
        if groups:
            found[str(r['seed'])]=groups
    print('scan',tried,'matches',len(found),sum(map(len,found.values())))
    save(WORK/'matches.json.gz',dict(library=[[s['id'],s['index']] for s in library],matches=found))


def support_model(r,h,poly,train):
    # No target details are needed to recover an ordinary gable.
    existing=h['lidar'].get('compound')
    if existing:
        return existing
    model=r.get('model')
    if not model and r['status']!='flat':
        model=pitched_base(poly,train,[])
    if not model:
        return
    floor=max(h['floor']+h['floors']*2.45,h['foot']+.61,h['lidar']['eaves']-2.34)+.015
    edges=np.array(poly.exterior.coords)
    if levels(model,edges)[0].min()>=floor:
        return model
    if h['lidar'].get('planes') or len(model['slopes'])!=2:
        return
    # A small pitch correction about the ridge is possible on an
    # extrapolated edge, but only within measured tile uncertainty.
    pl=np.array(model['slopes'])
    z,k=levels(model,train[:,:2])
    for j,p in enumerate(pl):
        bottom=(edges@p[:2]+p[2]).min()
        if bottom>=floor:
            continue
        if floor-bottom>.35:
            return
        mask=(k==j)&(abs(train[:,2]-z)<.21)
        if mask.sum()<16:
            return
        pivot=z[mask].max()
        if pivot<floor+.6:
            return
        factor=(pivot-floor)/(pivot-bottom)
        residual=abs(train[mask,2]-pivot-factor*(z[mask]-pivot))
        if np.median(residual)>.15 or np.percentile(residual,85)>.26:
            return
        pl[j,:2]*=factor
        pl[j,2]=pivot+factor*(pl[j,2]-pivot)
    return dict(slopes=pl.round(5).tolist(),groups=model['groups'])


def evidence(model,poly,photo,pts,detections,library):
    z,faces=levels(model,pts[:,:2])
    dz=pts[:,2]-z
    centre=np.array([p['xy'] for p in detections])
    _,owners=levels(model,centre)
    for xy,k,hit in zip(centre,owners,detections):
        src=library[hit['ref']]
        wide=src['wide']
        plane=np.array(model['slopes'][k])
        pitch=np.linalg.norm(plane[:2])
        if not .13<pitch<.94:
            continue
        axes=axes_of(plane)
        if wide and (abs(src['pitch']-pitch)>.22 or src['axes'][1]@axes[1]<.82):
            continue
        u,v=((pts[:,:2]-xy)@axes.T).T
        w,d=src['half']*hit['scale']
        region=(abs(u)<w+.16)&(abs(v)<d+.16)&(faces==k)
        inside=(abs(u)<w-.14)&(abs(v)<d-.14)
        # Relative height above the *target* slope. The donor's absolute
        # elevation is meaningless on the other side of a steep street.
        base=xy@plane[:2]+plane[2]
        clearance=src['clearance']*hit['scale']
        if wide:
            clearance+=(pitch-src['pitch'])*d
        pred=base+clearance+src['rise']*hit['scale']*np.maximum(0,1-abs(u)/w)+src.get('shed_pitch',0)*v
        shift=pts[:,2]-pred
        good=region&(dz>.30)&(abs(shift)<(.67 if wide else .86))
        low=inside&(abs(dz)<.21)
        around=(abs(u)<w+1.25)&(abs(v)<d+1.25)&~region&(faces==k)
        near=around&(abs(dz)<.25)
        pix=photo.sample(xy+offsets(wide)@axes)
        sample=pix[5:10,5:10] if wide else pix[4:7,4:7]
        red=float(np.median(sample[:,:,1]))
        lum=float(np.median(sample[:,:,0]))
        drop=lum-np.percentile(pix[:,:,0],8)
        bleach=np.percentile(pix[:,:,1],80)-red
        yield dict(**hit,face=int(k),hits=int(good.sum()),low=int(low.sum()),
                   tiles=int(near.sum()),delta=round(float(np.median(shift[good])),3) if good.any() else 0,
                   red=round(red),lum=round(lum),drop=round(float(drop)),bleach=round(float(bleach)))


def project(model,poly,ring,pts,hit,src):
    # For a gable, place the profile in the receiving roof's coordinate
    # frame. For a stack the sun bearing, not the roof, sets the shadow.
    k=hit['face']
    plane=np.array(model['slopes'][k])
    axes=axes_of(plane)
    pitch=np.linalg.norm(plane[:2])
    wide=src['wide']
    scale=hit['scale']
    w,d=src['half']*scale
    rise=src['rise']*scale
    # Carry the shed's uphill gradient into the target frame. The main
    # roof must still climb faster than the cover of the dormer.
    tilt=src.get('shed_pitch',0)
    if tilt and tilt>=pitch-.025:
        return
    mid=np.array(hit['xy'])@axes.T
    z,faces=levels(model,pts[:,:2])
    uv=pts[:,:2]@axes.T
    u,v=(uv-mid).T
    dz=pts[:,2]-z
    clearance=src['clearance']*scale
    if wide:
        clearance+=(pitch-src['pitch'])*d
    prior=plane[2]+pitch*mid[1]+clearance
    def profile(u,v):
        return rise*np.maximum(0,1-abs(u)/w)+tilt*v
    offsets=pts[:,2]-prior-profile(u,v)
    good=(abs(u)<w+.14)&(abs(v)<d+.14)&(dz>.32)&(faces==k)&(abs(offsets)<(.65 if wide else .87))
    # Refine the measured translation by at most 12 cm. Never chase
    # another bright patch or move a building to meet the source.
    if good.any():
        correction=np.clip(np.median(uv[good],axis=0)-mid,-.12,.12)
        mid+=correction*np.array([1.,.5 if wide else 1.])
        u,v=(uv-mid).T
    votes=pts[good,2]-profile(u[good],v[good])
    lip=prior
    if len(votes):
        lip+=np.clip(np.median(votes)-prior,-.66,.66)*min(.98,.65+len(votes)*.1)
    if wide:
        lip=max(lip,plane[2]+pitch*(mid[1]+d*.35)+.205-tilt*d*.35)
    front=mid[1]-d
    back=mid[1]+d
    if wide:
        back=min(back,(lip-.205-plane[2]-tilt*mid[1])/(pitch-tilt))
    boundary=poly.buffer(-.19)
    # Only small trims to the source outline are allowed. Prefer to
    # shorten the downhill overhang where an irregular wall clips it.
    def fit():
        for trim in (0.,.09,.18):
            width=w-trim
            if width<(.54 if wide else .21):
                break
            for cut in np.arange(0.,.92 if wide else .12,.05):
                a=front+cut
                if back-a<(.98 if wide else .37):
                    break
                for shift in (0.,-.10,.10,-.18,.18):
                    box=ring_at([mid[0]+shift-width,a],[mid[0]+shift+width,back],axes)
                    if boundary.contains(geo.Polygon(box)):
                        return box,width,a,shift
    fitted=fit()
    if not fitted:
        return
    corners,w,front,shift=fitted
    u-=shift
    base,owner=levels(model,corners)
    base-=tilt*(corners@axes[1]-mid[1])
    if (owner!=k).any() or lip-max(base)<.19 or lip-min(base)>3.15:
        return
    if wide and (back-front<.98 or lip-max(base[[0,3]])<.83 or w<.54):
        return
    if not wide and (lip-max(base)<.37 or min(w,d)<.18):
        return
    near=(abs(u)<w+.09)&(uv[:,1]>front-.09)&(uv[:,1]<back+.09)&(faces==k)
    hits=int((near&(dz>.3)&(abs(pts[:,2]-lip-profile(u,v))<.32)).sum())
    margin=.18 if wide else .13
    inner=(abs(u)<w-margin)&(uv[:,1]>front+margin)&(uv[:,1]<back-margin)
    bad=int((inner&((abs(dz)<.21)|(dz>3.5))).sum())
    if bad>hits//3 or (hits==0 and good.any()):
        return
    cap=dict(ring=(corners+ring[0]).round(3).tolist(),plane=[0,0,round(float(lip),4)])
    if tilt:
        gradient=(tilt*axes[1]).round(5)
        cap['plane']=[*gradient.tolist(),round(float(lip-gradient@(mid@axes)),4)]
    if wide:
        cap.update(dormer=True)
        if rise:
            cap['gable']=round(float(rise),4)
        if rise or src.get('tiled'):
            cap['tiled']=True
    else:
        cap.update(chimney=True)
    if hits<2:
        cap['inferred']=True
    return cap,hits


def extend(model,poly,photo,direct,library):
    # A match anchored by several returns can also identify an adjacent
    # member of its row on the receiving roof. Check both image patches
    # independently against the source, without making a new donor.
    for h in direct:
        src=library[h['ref']]
        if h['hits']<2 or h['score']<.64 or h['low']>1:
            continue
        k=h['face']
        axes=axes_of(model['slopes'][k])
        u=np.array(poly.exterior.coords)@axes[0]
        mid=h['xy']@axes.T
        wide=src['wide']
        grid=offsets(wide)
        src_grid=grid@axes.T@src['axes'] if wide else grid
        ref=src['photo'].sample(src['mid']+src_grid/h['scale'])
        for delta,local in strip_peaks(photo,axes,mid,wide,(u.min(),u.max())):
            xy=(mid+delta)@axes
            if local<.68 or not poly.contains(geo.Point(xy)):
                continue
            if levels(model,xy[None,:])[1][0]!=k:
                continue
            a,b=descriptor(np.stack([ref,photo.sample(xy+grid)]))
            corr=a@b
            if corr<.44:
                continue
            yield dict(ref=h['ref'],xy=xy.tolist(),scale=h['scale'],
                       score=round(float(corr),4),local=round(local,4))


def detect(r,model,poly,photo,pts,detections,library):
    ring=np.array(r['ring'])
    occupied=[geo.Polygon(np.asarray(c['ring'])-ring[0]) for c in model.get('caps',[])]
    direct=list(evidence(model,poly,photo,pts,detections,library))
    more=list(extend(model,poly,photo,direct,library))
    linked=list(evidence(model,poly,photo,pts,more,library)) if more else []
    for hit in sorted(direct,key=lambda d:-d['score'])+linked:
        src=library[hit['ref']]
        score=max(hit['score'],.5*(hit['score']+hit.get('local',0)))
        if src['id']==r['seed'] or hit['tiles']<4:
            continue
        if src['wide']:
            if hit['red']<25 or hit['drop']<15 or score<.565:
                continue
        elif hit['drop']<33 or hit['bleach']<10 or hit['lum']<112 or hit['red']>52 or score<.57:
            continue
        result=project(model,poly,ring,pts,hit,src)
        if not result:
            continue
        cap,hits=result
        if (hits==0 and (score<.66 or hit['low'] or hit['tiles']<6)) or (hits==1 and score<.58):
            continue
        shape=geo.Polygon(np.asarray(cap['ring'])-ring[0])
        if any(shape.distance(other)<.16 for other in occupied):
            continue
        occupied.append(shape)
        yield dict(cap=cap,hits=hits,score=hit['score'],local=hit.get('local'),scale=hit['scale'],source=src['id'],
                   index=src['index'],support=src['support'],
                   metres=round(float(np.linalg.norm(src['location']-ring[0]-hit['xy'])),2))


def propose(records,houses,atlas,cloud,*,work=WORK,library=None,skip=(),exclude_refs=()):
    if library is None:
        library=sources(records,houses,atlas,cloud)
    cache=read(work/'matches.json.gz')
    ids=cache.get('library')
    if ids is None:
        ids=[[f['seed'],f['index']] for f in cache['catalogue']['features']]
    if ids!=[[s['id'],s['index']] for s in library]:
        raise ValueError('Refresh source matches')
    found=[]
    for r in records:
        seed=r['seed']
        h=houses.get(seed,{})
        hits=[m for m in cache['matches'].get(str(seed),[]) if m['ref'] not in exclude_refs]
        if seed in skip or not hits or not r['editable'] or not h.get('lidar') or h.get('front') or h.get('courts'):
            continue
        if h['outline']!=r['ring']:
            raise ValueError('Stale outline '+str(seed))
        poly,photo,train,test=prepare(r,cloud,atlas)
        model=support_model(r,h,poly,train)
        if not model:
            continue
        details=list(detect(r,model,poly,photo,train,hits,library))
        if not details:
            continue
        test[:,:2]+=r['ring'][0]
        found.append(dict(seed=seed,ring=h['outline'],prior=h['lidar'],model=model,
                          shift=r['shift'],items=details,test=test.round(4).tolist()))
        def label(d):
            cap=d['cap']
            kind='c' if cap.get('chimney') else 'g' if cap.get('gable') else 's'
            return kind+str(d['hits'])+'/'+str(d['score'])
        print(seed,' '.join(map(label,details)))
    print(len(found),Counter(('dormer' if d['cap'].get('dormer') else 'stack',min(2,d['hits'])) for f in found for d in f['items']))
    save(work/'proposals.json.gz',found)


def inputs(path):
    records=read(OUT/'alignment.json.gz')['records']
    extra=read(REPEATS/'extra.json.gz')
    for r in records:
        if not r.get('model'):
            r['model']=extra.get(str(r['seed']))
    houses={h['seed']:h for h in read(path)['houses']}
    atlas=CentreAtlas(json.loads((CMC/'centre.json').read_text())['cells'])
    return records,houses,atlas,RoofCloud()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('town',nargs='?',default=WORK/'base/today/town.json.gz')
    parser.add_argument('--reuse',action='store_true')
    args=parser.parse_args()
    WORK.mkdir(exist_ok=True)
    data=inputs(args.town)
    if not args.reuse:
        match(*data)
    propose(*data)
