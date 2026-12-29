"""Join the municipal true ortho of 2024 to individual DGT laser returns.

Raster coordinates refer to pixel centres. Heights, support of a raised
volume and wall heights come exclusively from the laser training split.
"""
from collections import Counter
import json
import sys
import numpy as np
import shapely as geo
from scipy.spatial import cKDTree
from lidar_extract import CACHE, DATA, SOURCE as DGT, read, save
from lidar_ortho import Photo, basis, levels, eligible, calibrate
from lidar_roof_points import RoofCloud
from lidar_planes import holdout

CMC=CACHE/'cmc'
SOURCE=(DGT.replace('lidar_extract.py','cmc_roofs.py')+
        ' Orthophoto reference: Câmara Municipal de Coimbra, ORTOS 2024, '
        'https://sig.cm-coimbra.pt/arcgis/rest/services/ORTOS/ORTOS_2024/MapServer. '
        'Survey derivatives only. No municipal pixels included.')


class FinePhoto(Photo):
    def sample(self,xy):
        return super().sample(5*xy)


class Atlas:
    def __init__(self,cells=None,folder=CMC,padding=23):
        self.folder=folder
        self.padding=padding
        if cells is None:
            cells=json.loads((CMC/'cells.json').read_text())
        self.tiles={tuple(key):None for key in cells}

    def crop(self,ring):
        ring=np.asarray(ring)
        key=tuple((np.floor(ring.mean(axis=0)/200)*200).astype(int))
        if key not in self.tiles:
            return
        if self.tiles[key] is None:
            self.tiles[key]=np.memmap(self.folder/('%d_%d.rgb'%key),dtype='u1',mode='r',shape=(2480,2480,3))
        pixel=(ring-key+24)*10-.5
        a,b=np.floor(pixel.min(axis=0)-self.padding).astype(int)
        c,d=np.ceil(pixel.max(axis=0)+self.padding+1).astype(int)
        if min(a,b)<0 or max(c,d)>2480:
            return
        return FinePhoto(self.tiles[key][b:d,a:c].astype(float),pixel[0]-[a,b])


def components(xy):
    tree=cKDTree(xy)
    unseen=set(range(len(xy)))
    while unseen:
        group=[unseen.pop()]
        for i in group:
            for j in tree.query_ball_point(xy[i],.93):
                if j in unseen:
                    group.append(j)
                    unseen.remove(j)
        yield np.array(group)


def outline(photo,uv,axes):
    # Fit the four sides to sustained local gradients at 10 cm steps.
    # Work in along-eaves / uphill axes with the front edge last.
    lo,hi=uv.min(axis=0),uv.max(axis=0)
    centre=(lo+hi)*.5@axes
    outward=axes[[0,0,1,1]]*np.array([[-1],[1],[-1],[1]])
    middle=centre+outward*((hi-lo)[[0,0,1,1]]/2)[:,None]
    along=axes[[1,1,0,0]]
    span=np.maximum((hi-lo)[[1,1,0,0]],.38)
    edges=(middle[:,None,None,:]+along[:,None,None,:]*span[:,None,None,None]*
           np.linspace(-.43,.43,11)[None,None,:,None]+outward[:,None,None,:]*np.arange(.05,.81,.1)[None,:,None,None])
    delta=.14*outward[:,None,None,:]
    inner=photo.sample(edges-delta)
    outer=photo.sample(edges+delta)
    change=np.median(inner-outer,axis=2)
    strength=np.hypot(change[:,:,0],change[:,:,1]*.92)
    best=(strength-np.arange(8)*2.8).argmax(axis=1)
    idx=np.arange(4)
    score=strength[idx,best]
    margin=.05+.10*best
    # Subpixel laser support is insufficient to fix a width by itself.
    if np.partition(score,1)[1]<12 or score.max()<26:
        return
    margin=np.where(score<14,.15,margin)
    a=lo-margin[[0,2]]
    b=hi+margin[[1,3]]
    col=np.median(inner[idx,best],axis=1)
    outside=np.median(outer[idx,best],axis=1)
    shadow=np.median(np.r_[col[:,0],outside[:,0]])-outside[:,0].min()
    return a,b,score,shadow,col, outside


def constrain(a,b,high,tiles,min_gap=.04):
    """Keep the photo edge until it would cover a return on the base
    slope. In a conflict, bisect the gap to the nearest tile."""
    lo,hi=high.min(axis=0),high.max(axis=0)
    for p in tiles[((tiles>=a)&(tiles<=b)).all(axis=1)]:
        if (p<a).any() or (p>b).any():
            continue
        gap=np.maximum(lo-p,p-hi)
        i=gap.argmax()
        if gap[i]<min_gap:
            return
        if p[i]<lo[i]:
            a[i]=(p[i]+lo[i])*.5
        else:
            b[i]=(p[i]+hi[i])*.5
    return a,b


def ring_at(a,b,axes):
    return np.array([[a[0],a[1]],[a[0],b[1]],[b[0],b[1]],[b[0],a[1]]])@axes


def raised(model,photo,poly,train,residual,owner,ids,existing,row=False):
    k=np.bincount(owner[ids]).argmax()
    p=np.asarray(model['slopes'][k][:2])
    pitch=np.linalg.norm(p)
    if pitch<.13 or pitch>1.3 or len(ids)>54:
        return
    n=p/pitch
    axes=np.array([[n[1],-n[0]],n])
    uv=train[:,:2]@axes.T
    sub=uv[ids]
    if np.ptp(sub,axis=0).max()>4.2:
        return
    bounds=outline(photo,sub,axes)
    if bounds is None:
        return
    a,b,score,shadow,col,_=bounds
    if constrain(a,b,sub,uv[abs(residual)<.21]) is None:
        return
    width,depth=b-a
    if not .34<min(width,depth) or max(width,depth)>4.4:
        return
    rect=ring_at(a,b,axes)
    hull=geo.Polygon(rect)
    if not poly.contains(hull.buffer(.18)) or any(hull.distance(other)<.3 for other in existing):
        return
    inside=((uv>=a)&(uv<=b)).all(axis=1)
    border=((uv>=a-.96)&(uv<=b+.96)).all(axis=1)&~inside
    # Reject returns on the continuation of an adjacent wall, a ridge,
    # solar panels flush with the roof and points inside an open well.
    lower=border&(abs(residual)<.21)
    if lower.sum()<4 or lower.sum()<.60*border.sum() or inside.sum()>len(ids)*1.32:
        return
    if min((uv[lower,0]<a[0]).sum(),(uv[lower,0]>b[0]).sum())<1:
        return
    y=train[ids,2]
    base,which=levels(model,rect)
    if (which!=k).any():
        return
    if not row and width<=1.7 and depth<=1.7 and max(width/depth,depth/width)<2.8 and np.ptp(y)<=.35:
        if min(y)-max(base)<.32 or np.median(residual[ids])<.7:
            return
        if shadow<16 or score.max()<33 or width*depth>len(ids)*1.05:
            return
        # A single laser hit can only nominate a compact, sharply bounded
        # candidate. Always require image review before using it.
        if len(ids)==1 and (np.median(residual[ids])<.90 or score.max()<42 or np.median(score)<28 or shadow<24):
            return
        # A chimney has a small, almost horizontal crown and a shaded side.
        top=np.array([0.,0.,np.median(y)])
        kind='chimney'
    else:
        if row and (len(ids)<5 or score.max()<50 or shadow<30 or np.median(col[:,1])<24):
            return
        minimum,ratio=(1.,.46) if row else (1.25,.56)
        if len(ids)<4 or not (minimum<=width<=4.2 and 1.02<=depth<=4.2 and ratio<=width/depth<=2.5):
            return
        A=sub-sub.mean(axis=0)
        if np.linalg.eigvalsh(A.T@A)[0]<.16:
            return
        g=np.linalg.solve(A.T@A+np.eye(2)*.12,A.T@(y-y.mean()))
        if abs(g[0])>.2 or g[1]>pitch-.11 or abs(g[1])>.45 or pitch<.23:
            return
        top=np.r_[g@axes,y.mean()-sub.mean(axis=0)@g]
        if np.percentile(abs(train[ids,:2]@top[:2]+top[2]-y),90)>.18:
            return
        if shadow<15 or score.max()<30 or width*depth>len(ids)*1.45:
            return
        kind='dormer'
    above=rect@top[:2]+top[2]-base
    if above.min()<.2 or above.max()>3.3:
        return
    if kind=='dormer' and (above[[0,3]].min()<.83 or above[[1,2]].mean()>above[[0,3]].mean()-.22):
        return
    return dict(ring=rect,plane=top.round(4).tolist(),kind=kind,
                evidence=[len(ids),score.round(1).tolist(),round(float(shadow),1)])

def parapets(photo,ring,train,level):
    """Look for a flat deck edged by raised linear runs. Each run needs
    high returns on the rim, low returns inside and a visible boundary."""
    poly=geo.Polygon(ring)
    inner=geo.contains_xy(poly.buffer(-.85),*train[:,:2].T)
    y=train[:,2]
    near=inner&(abs(y-level)<.3)
    if near.sum()<22 or near.sum()<.63*inner.sum() or poly.area<26:
        return []
    centre=np.median(y[near])
    if np.median(abs(y[near]-centre))>.09:
        return []
    high=(y-centre>.38)&(y-centre<1.46)
    if high.sum()<4:
        return []
    found=[]
    for i,p in enumerate(ring):
        edge=ring[(i+1)%len(ring)]-p
        length=np.linalg.norm(edge)
        if length<3.6:
            continue
        t=edge/length
        n=np.array([t[1],-t[0]])
        u=(train[:,:2]-p)@t
        d=(train[:,:2]-p)@n
        hit=high&(u>.12)&(u<length-.12)&(d>=0)&(d<.72)
        if hit.sum()<4:
            continue
        height=np.median(y[hit])
        good=hit&(abs(y-height)<.16)
        if good.sum()<4:
            continue
        # Avoid connecting two distant posts across an entire elevation.
        ids=np.flatnonzero(good)
        ids=ids[np.argsort(u[ids])]
        runs=np.split(ids,np.flatnonzero(np.diff(u[ids])>2.9)+1)
        for group in runs:
            if len(group)<4:
                continue
            start,end=u[group[0]],u[group[-1]]
            if end-start<2.8 or np.ptp(d[group])>.56:
                continue
            behind=(u>start)&(u<end)&(d>.8)&(d<2.35)
            if (behind&near).sum()<5 or (behind&near).sum()<.62*behind.sum():
                continue
            pos=p+np.linspace(start,end,25)[:,None]*t
            offset=np.arange(.12,.76,.10)
            across=pos[:,None]+offset[None,:,None]*n
            delta=photo.sample(across+.18*n)-photo.sample(across-.18*n)
            score=np.linalg.norm(np.median(delta,axis=0),axis=1)
            idx=(score-33*abs(offset-np.median(d[group]))).argmax()
            if score[idx]<13 or abs(offset[idx]-np.median(d[group]))>.34:
                continue
            # A bright red uniform pitch is weak evidence of a terrace.
            floor=photo.sample(pos+1.05*n)
            if np.median(floor[:,1])>48:
                continue
            found.append([i,round(float(start),2),round(float(end),2),
                          round(float(offset[idx]),2),round(float(height),2)])
    return found


def row_groups(items,train,high):
    """Neighbouring tiled projections can bracket a narrow dormer.
    Search for its own returns even if they form disconnected clusters."""
    from itertools import combinations
    for left,right in combinations(items,2):
        if 'dormer' not in (left['kind'],right['kind']):
            continue
        if min(left['evidence'][0],right['evidence'][0])<4:
            continue
        a,b=left['ring'],right['ring']
        axes=a[[3,1]]-a[0]
        axes/=np.linalg.norm(axes,axis=1)[:,None]
        v=b[1]-b[0]
        if v@axes[1]<.98*np.linalg.norm(v):
            continue
        gap,drift=abs((a.mean(axis=0)-b.mean(axis=0))@axes.T)
        if abs(drift)>.75 or not 3.4<gap<6.4:
            continue
        mid=(a+b).mean(axis=0)/2
        uv=(train[high,:2]-mid)@axes.T
        ids=high[(abs(uv[:,0])<gap*.21)&(abs(uv[:,1])<1.20)]
        if len(ids)>=5:
            yield ids


def survey(h,photo,points):
    from copy import deepcopy
    ring=np.asarray(h['outline'])
    local=ring-ring[0]
    poly=geo.Polygon(local)
    pts=points.copy()
    pts[:,:2]-=ring[0]
    inside=geo.contains_xy(poly,*pts[:,:2].T)
    pts=pts[inside]
    test=holdout(pts+np.r_[ring[0],0.])
    train=pts[~test]
    if len(train)<32 or test.sum()<5:
        return
    old=h['lidar']
    if old['ridge']==old['eaves']:
        edges=parapets(photo,local,train,old['eaves'])
        if not edges:
            return
        inner=geo.contains_xy(poly.buffer(-.85),*train[:,:2].T)
        deck=np.median(train[inner&(abs(train[:,2]-old['eaves'])<.30),2])
        return dict(parapets=edges,deck=round(float(deck),2)),pts[test]+np.r_[ring[0],0.],['terrace']
    train=train[geo.contains_xy(poly.buffer(-.42),*train[:,:2].T)]
    model=deepcopy(basis(h))
    y,owner=levels(model,train[:,:2])
    residual=train[:,2]-y
    existing=[geo.Polygon(np.asarray(c['ring'])-ring[0]) for c in model.get('caps',[])]
    high=np.flatnonzero((residual>.43)&(residual<3.25))
    notes=[]
    items=[]
    for ids in sorted(components(train[high,:2]),key=len,reverse=True):
        if len(existing)>=6:
            break
        item=raised(model,photo,poly,train,residual,owner,high[ids],existing)
        if item is None:
            continue
        existing.append(geo.Polygon(item['ring']))
        items.append(item)
    for ids in row_groups(items.copy(),train,high):
        if len(existing)>=6:
            break
        item=raised(model,photo,poly,train,residual,owner,ids,existing,row=True)
        if item is not None:
            existing.append(geo.Polygon(item['ring']))
            items.append(item)
    for item in items:
        cap=dict(plane=item['plane'],ring=(item['ring']+ring[0]).round(3).tolist())
        cap[item['kind']]=True
        model.setdefault('caps',[]).append(cap)
        notes.append([item['kind'],item['evidence']])
    if notes:
        return dict(compound=model),pts[test]+np.r_[ring[0],0.],notes


def final_edges(h,model,returns,check):
    """Keep the original candidate for validation. For the production
    footprint use all the observations to trim the photographic margins.
    Never move a training hit off the cap or expand beyond the photo."""
    origin=np.asarray(h['outline'][0])
    n=len(h['lidar'].get('compound',{}).get('caps',[]))
    caps=model.get('compound',{}).get('caps',[])[n:]
    if not caps:
        return []
    train=returns[~holdout(returns)]
    tiles=check[abs(check[:,2]-levels(model['compound'],check[:,:2]-origin)[0])<.21,:2]
    rings=[]
    for cap in caps:
        r=np.array(cap['ring'])
        dirs=r[[3,1]]-r[0]
        size=np.linalg.norm(dirs,axis=1)
        axes=dirs/size[:,None]
        high=train[geo.contains_xy(geo.Polygon(r),*train[:,:2].T),:2]
        blocked=tiles[geo.contains_xy(geo.Polygon(r),*tiles.T)]
        if not len(blocked):
            rings.append(cap['ring'])
            continue
        if not len(high):
            rings.append(None)
            continue
        bounds=constrain(np.zeros(2),size.copy(),(high-r[0])@axes.T,(blocked-r[0])@axes.T,.006)
        if bounds is None or min((bounds[1]-bounds[0])/size)<.70:
            rings.append(None)
            continue
        rings.append((ring_at(*bounds,axes)+r[0]).round(3).tolist())
    return rings


def extract(town):
    atlas=Atlas()
    houses=eligible(town)
    shift=calibrate(houses,atlas)
    cloud=RoofCloud()
    rows=[]
    checks=[]
    counts=Counter()
    for h in town['houses']:
        old=h.get('lidar')
        if not old or not h.get('outline') or h.get('front') or h.get('courts') or old.get('parts'):
            continue
        flat=old['ridge']==old['eaves']
        if not flat and h['seed'] not in houses:
            continue
        ring=np.array(h['outline'])
        photo=atlas.crop(ring)
        if photo is None:
            continue
        photo.origin+=10*shift
        poly=geo.Polygon(ring)
        if not poly.is_valid or poly.area>1700:
            continue
        counts['flat' if flat else 'pitch']+=1
        returns=cloud.window(poly.bounds)
        result=survey(h,photo,returns)
        if not result:
            continue
        model,test,notes=result
        rows.append([h['seed'],h['outline'],old,model])
        checks.append([h['seed'],test.round(4).tolist(),notes,final_edges(h,model,returns,test)])
        if flat:
            counts['terrace']+=1
        else:
            counts.update(n[0] for n in notes)
    save(CMC/'checks.json.gz',checks)
    save(CMC/'proposals.json.gz',dict(source=SOURCE,shift=shift.tolist(),roofs=rows))
    print(len(rows),'houses',counts,flush=True)


if __name__=='__main__':
    extract(read(sys.argv[1] if len(sys.argv)>1 else CACHE/'before-cmc.json.gz'))
