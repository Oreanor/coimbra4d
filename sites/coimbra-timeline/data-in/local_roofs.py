"""Centre-wide CMC registration and LiDAR-supported roof candidates."""
from collections import Counter
import json
import sys
import numpy as np
import shapely as geo
from cmc_roofs import Atlas, FinePhoto, CMC, DATA, RoofCloud, read, save, survey
from lidar_ortho import basis, levels, kneeline
from lidar_planes import recover, holdout
from roof_registration import observe
from dormer_rows import rows as row_fits, row_lines, gables

BASE=CMC/'no-local/today/town.json.gz'
OUT=CMC/'local'


class CentreAtlas(Atlas):
    def crop(self,ring):
        tile=super().crop(ring)
        if tile is not None:
            return tile
        # A monastery may cross several blocks. Use their cores, without
        # counting the 24 m overlap twice or mixing different pixel grids.
        xy=np.asarray(ring)*10-.5
        a,b=np.floor(xy.min(axis=0)-self.padding).astype(int)
        c,d=np.ceil(xy.max(axis=0)+self.padding+1).astype(int)
        rgb=np.empty((d-b,c-a,3),dtype='u1')
        for u in range(a//2000*2000,c,2000):
            for v in range(b//2000*2000,d,2000):
                key=(u//10,v//10)
                if key not in self.tiles:
                    return
                if self.tiles[key] is None:
                    self.tiles[key]=np.memmap(self.folder/('%d_%d.rgb'%key),dtype='u1',mode='r',shape=(2480,2480,3))
                x,z=max(a,u),max(b,v)
                w,h=min(c,u+2000)-x,min(d,v+2000)-z
                sx,sz=x-u+240,z-v+240
                rgb[z-b:z-b+h,x-a:x-a+w]=self.tiles[key][sz:sz+h,sx:sx+w]
        return FinePhoto(rgb.astype(float),xy[0]-[a,b])


def surface(h,ring,poly,train):
    old=h.get('lidar',{})
    if old.get('compound') or old.get('planes'):
        return basis(h),'baked'
    if old and old['eaves']==old['ridge']:
        return None,'flat'
    for margin in (.80,1.65):
        inner=train[geo.contains_xy(poly.buffer(-margin),*train[:,:2].T)]
        if len(inner)<35:
            break
        slopes=recover(inner,ring,h['seed'])
        if slopes:
            return dict(slopes=slopes,groups=[list(range(len(slopes)))]),'interior' if margin<1 else 'core'
    return None,'edge'


def assess(records):
    print('status',Counter(r.get('status') for r in records))
    print('dimensions',Counter(r.get('rank',0) for r in records))
    print('lines',Counter(l['kind'] for r in records for l in r.get('lines',[])),
          'tile',sum(l['tile'] for r in records for l in r.get('lines',[])))
    checks=[row for r in records for row in r.get('checks',[])]
    print('test roofs',sum(bool(r.get('checks')) for r in records))
    for k in ['all','ridge','seam','eave','dormer']:
        arr=np.array([[a,b] for kind,a,b in checks if k=='all' or kind==k])
        if len(arr):
            print(k,len(arr),'median',np.round(np.median(arr,axis=0),3),
                  'mean',np.round(arr.mean(axis=0),3),'better',sum(arr[:,0]>arr[:,1]))
    print('local models',Counter(r['status'] for r in records if r.get('rank') and r.get('editable')))


def align(town):
    index=json.loads((CMC/'centre.json').read_text(encoding='utf-8'))
    atlas=CentreAtlas(index['cells'])
    cloud=RoofCloud()
    base=np.array(read(DATA/'roof-cmc.json.gz')['shift'])
    houses={h['seed']:h for h in town['houses']}
    records=[]
    for seed,zone,street,shape in index['locations']:
        h=houses.get(seed,dict(seed=seed,outline=shape))
        ring=np.array(h['outline'])
        poly=geo.Polygon(ring)
        obs=dict(seed=seed,zone=zone,street=street,ring=h['outline'],shift=base.tolist(),
                 editable=bool(h.get('lidar') and not (h.get('front') or h.get('courts') or
                     h['lidar'].get('parts') or h['lidar'].get('cmc'))))
        records.append(obs)
        if not poly.is_valid or poly.area<10:
            obs['status']='shape'
            continue
        photo=atlas.crop(ring)
        if photo is None:
            obs['status']='margin'
            continue
        pts=cloud.window(poly.buffer(2).bounds)
        train=pts[~holdout(pts)]
        if len(train)<12:
            obs['status']='sparse'
            continue
        model,kind=surface(h,ring,poly,train)
        obs['status']=kind
        obs['model']=model
        train[:,:2]-=ring[0]
        groups=row_fits(model,train,ring-ring[0])
        obs.update(observe(ring-ring[0],model,train,photo,base,row_lines(groups)))
        if groups:
            obs['row']=[{**c,'axes':c['axes'].tolist()} for c in groups]
    save(OUT/'alignment.json.gz',dict(base=base.tolist(),records=records))
    # Reuse for subsequent offline roof passes. Bind every offset to its
    # measured footprint. Omitted roofs retain the city-wide registration.
    shifts=[[r['seed'],r['ring'],r['shift'],r['rank']] for r in records if r.get('rank')]
    save(DATA/'roof-registration.json.gz',dict(source=read(DATA/'roof-cmc.json.gz')['source']+
         ' Image offsets in metres east and south, local_roofs.py. Footprint match required.',
         base=base.tolist(),roofs=shifts))
    assess(records)


def tiled_windows(model,photo,ring,train,owner,residual):
    """Look for tiled dormers where a gabled or rounded top produces
    scattered returns and a single compact horizontal crown is unlikely."""
    from cmc_roofs import outline, constrain, ring_at
    from scipy.spatial import cKDTree
    poly=geo.Polygon(ring-ring[0]).buffer(-.2)
    prev=[geo.Polygon(np.asarray(c['ring'])-ring[0]) for c in model.get('caps',[])]
    for k,pl in enumerate(model['slopes']):
        p=np.array(pl[:2])
        pitch=np.linalg.norm(p)
        if not .25<pitch<.85:
            continue
        n=p/pitch
        axes=np.array([[n[1],-n[0]],n])
        uv=train[:,:2]@axes.T
        high=np.flatnonzero((owner==k)&(residual>.32)&(residual<3.1))
        if len(high)<4:
            continue
        tree=cKDTree(uv[high])
        unseen=set(range(len(high)))
        while unseen:
            group=[unseen.pop()]
            for i in group:
                for j in tree.query_ball_point(uv[high[i]],1.18):
                    if j in unseen:
                        unseen.remove(j)
                        group.append(j)
            if not 4<=len(group)<=38:
                continue
            ids=high[group]
            top=train[ids,2]
            sub=uv[ids]
            if np.ptp(sub,axis=0).max()>3.8 or np.ptp(top)>.87:
                continue
            # Fit a shallow cover to the top echoes. Neither slope nor
            # height is copied from a neighbouring dormer.
            B=sub-sub.mean(axis=0)
            if np.linalg.eigvalsh(B.T@B)[0]<.10:
                continue
            g=np.linalg.solve(B.T@B+np.eye(2)*.24,B.T@(top-top.mean()))
            if abs(g[0])>.26 or not -.32<g[1]<pitch-.13 or np.std(B@g+top.mean()-top)>.23:
                continue
            plane=np.r_[g@axes,top.mean()-sub.mean(axis=0)@g]
            bounds=outline(photo,sub,axes)
            if bounds is None:
                continue
            a,b,score,shadow,col,_=bounds
            if constrain(a,b,sub,uv[abs(residual)<.17]) is None:
                continue
            width,depth=b-a
            if not (1.<width<3.9 and 1.05<depth<4.2 and .45<width/depth<2.1 and width*depth<len(sub)*1.3):
                continue
            if shadow<16 or score.max()<29 or np.median(col[:,1])<21:
                continue
            corners=ring_at(a,b,axes)
            footprint=geo.Polygon(corners)
            if not poly.contains(footprint) or any(footprint.distance(c)<.30 for c in prev):
                continue
            z,face=levels(model,corners)
            rise=corners@plane[:2]+plane[2]-z
            if (face!=k).any() or rise.min()<.19 or rise.max()>2.9 or min(rise[[0,3]])<.85:
                continue
            near=((uv>=a-1.10)&(uv<=b+1.10)).all(axis=1)&~((uv>=a)&(uv<=b)).all(axis=1)
            low=near&(abs(residual)<.24)
            if low.sum()<max(5,.50*near.sum()) or not ((uv[low,0]<a[0]).any() and (uv[low,0]>b[0]).any()):
                continue
            prev.append(footprint)
            cap=dict(plane=plane.round(4).tolist(),ring=(corners+ring[0]).round(3).tolist(),tiled=True,dormer=True)
            yield dict(kind='dormer',feature=cap,evidence=[len(ids),score.round(1).tolist(),round(float(shadow),1)])


def proposals(h,r,photo,pts):
    model=r['model']
    ring=np.array(h['outline'])
    first=len(model.get('caps',[]))
    if r.get('row'):
        groups=[{**c,'axes':np.array(c['axes'])} for c in r['row']]
        pitched=list(gables(model,photo,ring,groups))
        if len(pitched)>=3:
            yield from pitched
            return
    old=h['lidar']
    if r['status']!='baked':
        h={**h,'lidar':{**old,'planes':model['slopes']}}
    poly=geo.Polygon(ring).buffer(-.38)
    train=pts[~holdout(pts)&geo.contains_xy(poly,*pts[:,:2].T)].copy()
    if len(train)<35:
        return
    train[:,:2]-=ring[0]
    y,owner=levels(model,train[:,:2])
    windows=list(tiled_windows(model,photo,ring,train,owner,train[:,2]-y))
    yield from windows
    result=survey(h,photo,pts)
    if result:
        patch,_,info=result
        for c,note in zip(patch['compound']['caps'][first:],info):
            if any(geo.Polygon(c['ring']).distance(geo.Polygon(w['feature']['ring']))<.3 for w in windows):
                continue
            yield dict(kind=note[0],feature=c,evidence=note[1])
    # A steeper lower skirt needs support on both sides of the break.
    if len(model['groups'])!=1 or model.get('caps'):
        return
    hinge=kneeline(model,photo,train,train[:,2]-y,owner)
    if hinge:
        _,plane,stats=hinge
        yield dict(kind='mansard',feature=plane,evidence=stats)


def find_details(town):
    index=json.loads((CMC/'centre.json').read_text(encoding='utf-8'))
    atlas=CentreAtlas(index['cells'])
    cloud=RoofCloud()
    data=read(OUT/'alignment.json.gz')
    houses={h['seed']:h for h in town['houses']}
    rows=[]
    for r in data['records']:
        if not (r['editable'] and r.get('model')):
            continue
        h=houses[r['seed']]
        if h['outline']!=r['ring'] or (r['status']=='baked' and basis(h)!=r['model']):
            raise ValueError('Refresh registration for '+str(r['seed']))
        ring=np.array(h['outline'])
        poly=geo.Polygon(ring)
        pts=cloud.window(poly.bounds)
        photo=atlas.crop(ring)
        origin=photo.origin.copy()
        photo.origin=origin+10*np.array(r['shift'])
        local=list(proposals(h,r,photo,pts))
        if r['rank']:
            photo.origin=origin+10*np.array(data['base'])
            global_only=list(proposals(h,r,photo,pts))
        else:
            global_only=local
        if not local and not global_only:
            continue
        test=pts[holdout(pts)&geo.contains_xy(poly,*pts[:,:2].T)]
        rows.append(dict(seed=r['seed'],prior=h['lidar'],ring=h['outline'],model=r['model'],
                         shift=r['shift'],rank=r['rank'],local=local,baseline=global_only,
                         test=test.round(4).tolist(),status=r['status']))
    save(OUT/'candidates.json.gz',rows)
    for k in ['baseline','local']:
        print(k,Counter((c['kind'],r['rank']) for r in rows for c in r[k]))
    print('candidates',[(r['seed'],[c['kind'] for c in r['local']]) for r in rows if r['local']])



if __name__=='__main__':
    OUT.mkdir(exist_ok=True)
    town=read(sys.argv[1] if len(sys.argv)>1 and not sys.argv[1].startswith('--') else BASE)
    if '--reuse' not in sys.argv:
        align(town)
    find_details(town)
