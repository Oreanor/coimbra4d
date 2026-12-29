"""Photo-supported roof details. The orthophoto supplies horizontal
boundaries and shading. Heights only come from the training laser returns.
Local coordinates are metres east/south from footprint vertex zero.
"""
from collections import Counter
import sys
import numpy as np
from scipy.spatial import cKDTree
import shapely as geo
from lidar_extract import CACHE, DATA, SOURCE as ORIGIN, read, save
from lidar_patches import samples
from lidar_compound import envelope

SOURCE=ORIGIN.replace('lidar_extract.py','lidar_ortho.py')+' Ortofotomapas 2025 DGT (CC BY 4.0).'
TILES=CACHE/'ortho'
BASE=CACHE/'before-ortho.json.gz'


class Ortho:
    def __init__(self):
        self.tiles={}

    def crop(self,ring):
        # Pixel centres are 25 cm from the tile boundaries. Allow a crop
        # to cross either boundary without interpolating across a gap.
        lo=np.floor(2*(np.min(ring,axis=0)+1850)).astype(int)-9
        hi=np.ceil(2*(np.max(ring,axis=0)+1850)).astype(int)+9
        if lo.min()<0 or hi.max()>7400:
            return
        a,b=lo
        c,d=hi
        im=np.empty((d-b,c-a,3),float)
        for i in range(a//1850,(c-1)//1850+1):
            for j in range(b//1850,(d-1)//1850+1):
                key=i,j
                if key not in self.tiles:
                    self.tiles[key]=np.memmap(TILES/f'2025-{i}{j}.rgb',dtype='u1',mode='r',shape=(1850,1850,3))
                u,v=i*1850,j*1850
                x,z=max(a,u),max(b,v)
                w,h=min(c,u+1850)-x,min(d,v+1850)-z
                im[z-b:z-b+h,x-a:x-a+w]=self.tiles[key][z-v:z-v+h,x-u:x-u+w]
        return Photo(im,2*(np.array(ring[0])+1850)-lo-.5)


class Photo:
    def __init__(self,rgb,origin):
        self.origin=origin
        r,g,b=rgb.transpose(2,0,1)
        # Brightness and red excess distinguish a dark shadow from a
        # transition between tile and zinc, slate or a skylight.
        self.image=np.stack((.3*r+.55*g+.15*b,r-.5*(g+b)),axis=-1)

    def sample(self,xy):
        p=2*xy+self.origin
        x,z=np.moveaxis(np.floor(p).astype(int),-1,0)
        dx,dz=np.moveaxis(p-np.floor(p),-1,0)
        x=np.clip(x,0,self.image.shape[1]-2)
        z=np.clip(z,0,self.image.shape[0]-2)
        dx,dz=dx[...,None],dz[...,None]
        return ((1-dx)*self.image[z,x]+dx*self.image[z,x+1])*(1-dz)+(
            (1-dx)*self.image[z+1,x]+dx*self.image[z+1,x+1])*dz


def ridge_edge(photo,poly,planes):
    a,b=np.array(planes)
    if a[:2]@b[:2]>-.065:
        return
    n=a[:2]-b[:2]
    p=n*(b[2]-a[2])/(n@n)
    n/=np.linalg.norm(n)
    t=np.array([-n[1],n[0]])
    line=poly.buffer(-1.35).intersection(geo.LineString([p-130*t,p+130*t]))
    if line.geom_type!='LineString' or line.length<5:
        return
    x,z=np.array(line.coords)[[0,-1]]
    anchors=np.linspace(x,z,17)
    grid=np.arange(-2,2.01,.25)
    pts=anchors[:,None,:]+grid[None,:,None]*n
    values=photo.sample(pts)
    delta=values[:,4:]-values[:,:-4]
    # Require consistent contrast along the ridge, rather than one flue.
    profile=np.linalg.norm(np.median(delta,axis=0),axis=1)
    peak=profile.argmax()
    if profile[peak]<13 or profile[peak]<1.4*np.median(profile):
        return
    return [*n,grid[peak+2],profile[peak]]


def calibrate(houses,ortho):
    """Estimate a common displacement from bright/dark roof seams.
    A single ridge constrains only the component normal to its axis."""
    lines=[]
    for h in houses.values():
        ps=h['lidar'].get('planes',[])
        if len(ps)!=2:
            continue
        ring=np.array(h['outline'])
        photo=ortho.crop(ring)
        if photo is None:
            continue
        obs=ridge_edge(photo,geo.Polygon(ring-ring[0]),ps)
        if obs is not None:
            lines.append(obs)
    if len(lines)<40:
        return np.zeros(2)
    a=np.array(lines)
    X,y=a[:,:2],a[:,2]
    shift=np.zeros(2)
    for _ in range(5):
        w=np.minimum(1,.38/np.maximum(abs(X@shift-y),.01))
        shift=np.linalg.lstsq(X*w[:,None],y*w,rcond=None)[0]
    if np.linalg.norm(shift)>.85:
        raise ValueError('Check orthophoto registration')
    shift=shift.round(2)
    print('ridge registration',len(y),shift,'median abs gap',np.median(abs(y)),np.median(abs(y-X@shift)),flush=True)
    return shift


def eligible(town):
    return {h['seed']:h for h in town['houses'] if (h.get('lidar',{}).get('planes') or
        h.get('lidar',{}).get('compound')) and not (h.get('front') or h.get('courts') or h['lidar'].get('parts'))}


def basis(h):
    lid=h['lidar']
    if 'compound' in lid:
        return lid['compound']
    return dict(slopes=lid['planes'],groups=[list(range(len(lid['planes'])))])


def levels(model,xy):
    p=np.asarray(model['slopes'])
    values=xy@p[:,:2].T+p[:,2]
    y=envelope(values,model['groups'])
    return y,abs(values-y[:,None]).argmin(axis=1)


def clusters(xy):
    if len(xy)<4:
        return
    tree=cKDTree(xy)
    unseen=set(range(len(xy)))
    while unseen:
        group=[unseen.pop()]
        for i in group:
            for j in tree.query_ball_point(xy[i],1.22):
                if j in unseen:
                    group.append(j)
                    unseen.remove(j)
        if len(group)>=4:
            yield np.array(group)

def evidence(photo,axes,lo,hi):
    """Sample both sides of each possible border, in the coordinates of
    the underlying pitch. Gradients have to persist along the edge."""
    start=(lo+hi)*.5
    middle=np.linspace(-.4,.4,7)
    margins=np.array([.08,.24,.42,.6])
    tangents=axes[[1,1,0,0]]
    normal=axes[[0,0,1,1]]*np.array([[-1],[1],[-1],[1]])
    span=np.maximum((hi-lo)[[1,1,0,0]],.9)
    centres=start@axes+normal*((hi-lo)[[0,0,1,1]]/2)[:,None]
    edges=(centres[:,None,None,:]+tangents[:,None,None,:]*span[:,None,None,None]*middle[None,None,:,None]
           +normal[:,None,None,:]*margins[None,:,None,None])
    delta=.38*normal[:,None,None,:]
    inner=photo.sample(edges-delta)
    outer=photo.sample(edges+delta)
    contrast=np.median(inner-outer,axis=2)
    strength=np.hypot(contrast[:,:,0],.85*contrast[:,:,1])
    # Regularise weak edges toward the footprint from the point cloud.
    idx=(strength-24*abs(margins-.24)).argmax(axis=1)
    sides=np.arange(4)
    score=strength[sides,idx]
    bright=np.stack((inner[sides,idx,:,0],outer[sides,idx,:,0]))
    shadow=np.median(bright)-np.min(np.median(bright,axis=2))
    tile=np.max(abs(contrast[sides,idx,1]))
    padding=margins[idx]
    return lo-padding[[0,2]],hi+padding[[1,3]],score,shadow,tile


def rectangle(axes,lo,hi):
    a,b=lo
    c,d=hi
    return np.array([[a,b],[a,d],[c,d],[c,b]])@axes


def patch(model,photo,poly,train,residual,owner,ids,existing):
    # Work in along-eaves / uphill coordinates so the downhill wall is
    # always the last edge of the clockwise opening.
    k=np.bincount(owner[ids]).argmax()
    if np.mean(owner[ids]==k)<.8:
        return
    pitch=np.asarray(model['slopes'][k][:2])
    slope=np.linalg.norm(pitch)
    if slope<.12 or slope>1.2:
        return
    n=pitch/slope
    axes=np.array([[n[1],-n[0]],n])
    uv=train[:,:2]@axes.T
    subset=uv[ids]
    if len(ids)<5 or len(ids)>72 or np.linalg.eigvalsh(np.cov(subset.T))[0]<.046:
        return
    # Estimate the small roof independently in a frame around its centre.
    # Pin sparse returns weakly toward a level cap, not the main pitch.
    centre=subset.mean(axis=0)
    y=train[ids,2]
    A=subset-centre
    gradient=np.linalg.solve(A.T@A+np.eye(2)*.25,A.T@(y-y.mean()))
    top=y.mean()+(uv-centre)@gradient
    if np.linalg.norm(gradient)>.65 or np.percentile(abs(top[ids]-y),85)>.21:
        return
    lo,hi=subset.min(axis=0),subset.max(axis=0)
    if (hi-lo).max()>5.8 or (hi-lo).min()<.42:
        return
    a,b,score,shadow,tile=evidence(photo,axes,lo,hi)
    # A single bright edge or an isolated dark pixel cannot create a cap.
    if (score>=11).sum()<2 or score.max()<18 or (shadow<15 and tile<13):
        return
    width,depth=b-a
    if min(width,depth)<.95 or width*depth>17 or width*depth<1.6:
        return
    if width*depth>len(ids)*1.12 or max(width/depth,depth/width)>3.25:
        return
    corners=rectangle(axes,a,b)
    rect=geo.Polygon(corners)
    if not poly.contains(rect.buffer(.24)) or any(rect.distance(r)<.27 for r in existing):
        return
    inside=((uv>=a)&(uv<=b)).all(axis=1)
    border=((uv>=a-1.05)&(uv<=b+1.05)).all(axis=1)&~inside
    if border.sum()<8 or np.mean(abs(residual[border])<.25)<.62:
        return
    if np.mean(abs(top[inside]-train[inside,2])<.23)<.78:
        return
    tangent=gradient@axes
    plane=np.r_[tangent,y.mean()-centre@gradient].round(4)
    base,which=levels(model,corners)
    rise=corners@plane[:2]+plane[2]-base
    if np.any(which!=k) or rise.min()<.19 or rise.max()>3.5:
        return
    # A dormer is an inference. Require a wide, tall downhill cheek,
    # a shallower top merging uphill, and visible dark/light contrast.
    front=rise[[0,3]].min()
    dormer=(len(ids)>=6 and 1.45<=width<=4.6 and 1.2<=depth<=4.8 and
            .63<=width/depth<=2.15 and .96<=front<2.8 and slope>.24 and
            abs(gradient[0])<.22 and gradient[1]<slope-.14 and
            rise[[1,2]].mean()<front-.28 and shadow>=17 and score.max()>=24)
    # A bright edge by the parapet may really be a neighbouring wall.
    # Look for lower-pitch returns beyond each side. An eaves dormer
    # can open directly onto the facade along its downhill edge.
    lower=train[abs(residual)<.22,:2]
    for i,p in enumerate(corners):
        if i==3 and dormer:
            continue
        edge=corners[(i+1)%4]-p
        length=np.linalg.norm(edge)
        t=edge/length
        u=(lower-p)@t
        v=(lower-p)@np.array([-t[1],t[0]])
        if not ((v>0)&(v<1.5)&(u>-.30)&(u<length+.30)).any():
            return
    return dict(ring=corners,plane=plane.tolist(),dormer=bool(dormer),
                unadjusted=rectangle(axes,lo-.24,hi+.24),
                evidence=[len(ids),score.round(1).tolist(),round(float(shadow),1),round(float(tile),1)])

def kneeline(model,photo,train,residual,owner):
    """Fit the hinge of a steeper lower skirt. Compare plausible break
    positions with parallel image edges, never with the check points."""
    if len(model['groups'])!=1 or model.get('caps'):
        return
    xy=train[:,:2]
    best=None
    for k,plane in enumerate(model['slopes']):
        p=np.array(plane[:2])
        pitch=np.linalg.norm(p)
        if not .13<pitch<.61:
            continue
        n=p/pitch
        t=np.array([n[1],-n[0]])
        low=(owner==k)&(residual<-.14)&(residual>-2.25)
        if low.sum()<7:
            continue
        d=xy@n
        v=xy@t
        # The inclination and break position trade off. Sweep a bounded
        # interval, finding the most consistent intersection on each slope.
        inc=np.arange(max(.4,.73-pitch),1.68-pitch,.04)
        cut=d[low,None]-residual[low,None]/inc
        centres=np.median(cut,axis=0)
        err=abs((d[low,None]-centres)*inc-residual[low,None])
        j=np.minimum(err,.29).mean(axis=0).argmin()
        mask=low.copy()
        mask[low]=err[:,j]<.145
        if mask.sum()<7 or np.ptp(d[mask])<.52 or np.ptp(v[mask])<3:
            continue
        start,end=np.percentile(v[mask],[5,95])
        offsets=centres[j]+np.arange(-.30,.31,.10)
        pos=np.linspace(start,end,17)[:,None,None]*t+offsets[None,:,None]*n
        across=photo.sample(pos+.40*n)-photo.sample(pos-.40*n)
        edge=np.linalg.norm(np.median(across,axis=0),axis=1)
        for level,contrast in zip(offsets,edge):
            if contrast<11:
                continue
            delta=d[mask]-level
            extra=(delta@residual[mask])/(delta@delta)
            if extra<.4 or not .72<pitch+extra<1.75:
                continue
            # Clip every pitch by the new plane, including around hips.
            new=np.r_[p+n*extra,plane[2]-level*extra].round(4)
            drop=np.minimum(0,xy@new[:2]+new[2]-(train[:,2]-residual))
            region=drop<-.12
            upper=(owner==k)&(d>=level)&(d<level+1.85)&(abs(residual)<.17)
            if upper.sum()<7 or region.sum()<7 or np.mean(abs(residual[region]-drop[region])<.19)<.73:
                continue
            gain=np.minimum(.75,abs(residual))-np.minimum(.75,abs(residual-drop))
            if gain.sum()<1.25 or gain[region].mean()<.10:
                continue
            score=gain.sum()+.012*min(contrast,50)
            if best is None or score>best[0]:
                best=score,new.tolist(),[int(region.sum()),round(float(contrast),1)]
    return best


def refine(h,train,ortho,shift):
    from copy import deepcopy
    ring=np.array(h['outline'])
    model=deepcopy(basis(h))
    xy=train[:,:2]
    base,owner=levels(model,xy)
    residual=train[:,2]-base
    high=np.flatnonzero((residual>.36)&(residual<3.6))
    if len(high)<5 and (residual<-.14).sum()<7:
        return
    poly=geo.Polygon(ring-ring[0])
    if not geo.contains_xy(poly,*xy.T).all():
        return
    photo=ortho.crop(ring)
    if photo is None:
        return
    photo.origin+=2*shift
    details=[]
    skirt=kneeline(model,photo,train,residual,owner)
    if skirt:
        _,plane,stats=skirt
        model['groups'][0].append(len(model['slopes']))
        model['slopes'].append(plane)
        details.append(dict(kind='break',evidence=stats))
        base,owner=levels(model,xy)
        residual=train[:,2]-base
    existing=[geo.Polygon(np.asarray(c['ring'])-ring[0]) for c in model.get('caps',[])]
    for group in sorted(clusters(xy[high]),key=len,reverse=True):
        if len(existing)>=5:
            break
        item=patch(model,photo,poly,train,residual,owner,high[group],existing)
        if item is None:
            continue
        existing.append(geo.Polygon(item['ring']))
        cap=dict(plane=item['plane'],ring=(item['ring']+ring[0]).round(3).tolist())
        if item['dormer']:
            cap['dormer']=True
        model.setdefault('caps',[]).append(cap)
        details.append(dict(kind='dormer' if item['dormer'] else 'cap',evidence=item['evidence'],
                            simple=(item['unadjusted']+ring[0]).round(3).tolist()))
    if details:
        return model,details


def extract(town,ortho):
    houses=eligible(town)
    shift=calibrate(houses,ortho)
    records,checks=[],[]
    kinds=Counter()
    for seed,train,test,_ in samples():
        h=houses.get(seed)
        if not h:
            continue
        result=refine(h,train,ortho,shift)
        if not result:
            continue
        model,details=result
        kinds.update(item['kind'] for item in details)
        records.append([seed,h['outline'],basis(h),model])
        checks.append([seed,test.round(4).tolist(),details])
    save(CACHE/'ortho-checks.json.gz',checks)
    save(DATA/'roof-ortho.json.gz',dict(source=SOURCE,shift=shift.tolist(),roofs=records))
    print(len(records),'candidates',kinds,flush=True)


if __name__=='__main__':
    extract(read(sys.argv[1] if len(sys.argv)>1 else BASE),Ortho())
