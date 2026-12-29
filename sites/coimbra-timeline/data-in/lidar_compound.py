"""Learn continuous unions of roof pitches and isolated raised platforms.

Positions in the training array are relative to the first footprint vertex.
A model is the maximum of several lower envelopes. At every joint both
planes agree in height. Discontinuities require a separate supported cap.
"""
from collections import Counter
import numpy as np
import shapely as geo
from scipy.spatial import cKDTree
from lidar_extract import CACHE, DATA, SOURCE as ORIGIN, read, save
from lidar_patches import BASE, samples

SOURCE = ORIGIN.replace('lidar_extract.py','lidar_compound.py')


def envelope(values, groups):
    return np.maximum.reduce([values[:,g].min(axis=1) for g in groups])


def groups_for(values, y, limit=.9):
    """For each observed patch find planes above it on that patch.
    Taking their minimum bounds that branch. A branch entirely below
    another one cannot change the outside surface."""
    distance = abs(values-y[:,None])
    owner = distance.argmin(axis=1)
    groups = set()
    for i in range(values.shape[1]):
        hits = (owner==i) & (distance[:,i]<.135)
        if hits.sum()<11:
            continue
        above = (values[hits]>=values[hits,i:i+1]-.12).mean(axis=0)
        groups.add(tuple(np.flatnonzero(above>=limit).tolist()))
    return [list(g) for g in sorted(groups) if not any(set(h)<set(g) for h in groups)]


def broken_pitch(p):
    for i,a in enumerate(p):
        for b in p[:i]:
            x,z = np.linalg.norm(a[:2]),np.linalg.norm(b[:2])
            if (max(x,z)>=.72 and min(x,z)<.62 and abs(x-z)>.39 and
                    (min(x,z)<.08 or a[:2]@b[:2]>.90*x*z)):
                return True
    return False


def refine(X,y,planes,groups):
    for width in (.19,.135,.115):
        values = X@planes.T
        pred = envelope(values,groups)
        owner = abs(values-pred[:,None]).argmin(axis=1)
        fits=[]
        for i in range(len(planes)):
            mask = (owner==i) & (abs(pred-y)<width)
            if mask.sum()<max(12,.024*len(y)):
                return
            pts = X[mask]
            if width==.115 and np.linalg.eigvalsh(np.cov(pts[:,:2].T))[0]<.073:
                return
            p = np.linalg.lstsq(pts,y[mask],rcond=None)[0]
            if np.linalg.norm(p[:2])>1.9:
                return
            fits.append(p)
        planes=np.array(fits)
    planes[:,:2] = planes[:,:2].round(4)
    planes[:,2] = planes[:,2].round(2)
    planes[planes==0]=0
    return planes


def structure(X,y,candidates):
    """Search prefixes in decreasing support order so noise and rooftop
    equipment cannot force a new pitch onto the main roof."""
    values = X@candidates.T
    best, cost = None, float('inf')
    seen=set()
    for n in range(1,len(candidates)+1):
        m=values[:,:n]
        if np.mean(abs(m-y[:,None]).min(axis=1)<.25)<.73:
            continue
        schemes = [[list(range(n))]]
        if n>=2:
            schemes.extend(groups_for(m,y,t) for t in (.86,.96))
        for groups in schemes:
            if not groups or str(groups) in seen:
                continue
            seen.add(str(groups))
            pred = envelope(m,groups)
            if np.mean(abs(pred-y)<.26)<.75:
                continue
            use = sorted(set(k for g in groups for k in g))
            groups = [[use.index(k) for k in g] for g in groups]
            p = refine(X,y,candidates[use],groups)
            if p is None:
                continue
            pred = envelope(X@p.T,groups)
            miss = abs(pred-y)
            if np.median(miss)>.097 or np.mean(miss<.23)<.77:
                continue
            penalty = np.minimum(.66,miss).mean()+.009*len(p)+.009*len(groups)
            if penalty<cost:
                best,cost = (p,groups,pred),penalty
    return best


def clusters(xy):
    tree=cKDTree(xy)
    unseen=set(range(len(xy)))
    while unseen:
        group=[unseen.pop()]
        for i in group:
            for j in tree.query_ball_point(xy[i],1.3):
                if j in unseen:
                    group.append(j)
                    unseen.remove(j)
        if len(group)>=10:
            yield np.array(group)


def platforms(X,y,pred,polygon):
    """A cap needs its own compact plane, a step on its perimeter, and
    a ring of returns on the lower roof around it."""
    high=np.flatnonzero((y-pred>.53)&(y-pred<4.8))
    if len(high)<10:
        return []
    accepted=[]
    for group in clusters(X[high,:2]):
        ids=high[group]
        if len(ids)<max(10,.012*len(y)):
            continue
        # A nearby chimney can pull an initial least-squares fit away
        # from a small platform. Pick an inlier plane first and let all
        # members of the cluster rejoin it after each refinement.
        original=ids
        a,b,c=np.random.default_rng(len(ids)).choice(ids,(3,72))
        pts=np.column_stack((X[:,:2],y))
        normals=np.cross(pts[b]-pts[a],pts[c]-pts[a])
        keep=abs(normals[:,2])>.18
        if not keep.any():
            continue
        slopes=-normals[keep,:2]/normals[keep,2:3]
        first=pts[a[keep]]
        options=np.column_stack((slopes,first[:,2]-(first[:,:2]*slopes).sum(axis=1)))
        score=(abs(X[ids]@options.T-y[ids,None])<.15).sum(axis=0)
        plane=options[score.argmax()]
        for width in (.22,.15):
            ids=original[abs(X[original]@plane-y[original])<width]
            if len(ids)<10:
                break
            plane=np.linalg.lstsq(X[ids],y[ids],rcond=None)[0]
        if len(ids)<max(10,.76*len(group)) or np.linalg.norm(plane[:2])>.72:
            continue
        hull=geo.MultiPoint(X[ids,:2]).convex_hull
        if hull.area<2.1:
            continue
        rect=hull.minimum_rotated_rectangle.buffer(.19,join_style='mitre')
        if not 3.2<rect.area<min(60,.20*polygon.area) or hull.area/rect.area<.43:
            continue
        if not polygon.contains(rect.buffer(.32)) or any(rect.intersects(o.buffer(.24)) for o,_,_ in accepted):
            continue
        inside=geo.contains_xy(rect,*X[:,:2].T)
        border=geo.contains_xy(rect.buffer(1.45),*X[:,:2].T)&~inside
        top=X@plane
        if (min(top[inside]-pred[inside])<.31 or np.mean(abs(top[inside]-y[inside])<.22)<.72
                or border.sum()<10 or np.mean(abs(pred[border]-y[border])<.28)<.65):
            continue
        p=plane.round(4)
        p[2]=round(p[2],2)
        accepted.append((rect,p,inside))
        if len(accepted)==3:
            break
    return accepted

def fit(points,ring,candidates,old):
    X=np.column_stack((points[:,:2],np.ones(len(points))))
    y=points[:,2]
    base = None
    if old.get('planes'):
        planes=np.array(old['planes'])
        base=(X@planes.T).min(axis=1)
        if ((y-base)>.53).sum()<10 and (abs(y-base)>.23).mean()<.035:
            return
    local=geo.Polygon(np.asarray(ring)-ring[0])
    model=structure(X,y,candidates)
    if base is not None:
        # Keep a good old fit beneath an addition.
        if model is None or np.minimum(.66,abs(model[2]-y)).mean()+.014>=np.minimum(.66,abs(base-y)).mean():
            model=planes,[list(range(len(planes)))],base
    if model is None:
        return
    planes,groups,pred=model
    caps=platforms(X,y,pred,local)
    if len(groups)==1 and not broken_pitch(planes) and not caps:
        return
    # Ensure a valley branch really contributes to the fit. Tiny changes
    # in gradient alone do not justify introducing another ridge.
    if len(groups)>1:
        lower=(X@planes.T).min(axis=1)
        if np.mean(pred-lower>.37)<.085:
            return
    raised=pred.copy()
    additions=[]
    for rect,p,inside in caps:
        raised[inside]=X[inside]@p
        outline=np.array(geo.orient_polygons(rect,exterior_cw=True).exterior.coords)[:-1]+ring[0]
        additions.append(dict(ring=outline.round(3).tolist(),plane=p.tolist()))
    if np.mean(abs(raised-y)<.24)<.84 or np.median(abs(raised-y))>.09:
        return
    if base is not None and np.minimum(2,abs(base-y)).mean()-np.minimum(2,abs(raised-y)).mean()<.012:
        return
    model=dict(slopes=planes.tolist(),groups=groups)
    if caps:
        model['caps']=additions
    return model


def extract(town):
    houses={h['seed']:h for h in town['houses']}
    records, checks = [],[]
    totals=Counter()
    for i,(seed,train,test,candidates) in enumerate(samples()):
        if i%500==0:
            print(i,totals,flush=True)
        h=houses[seed]
        old=h['lidar']
        ring=h['outline']
        model=fit(train,ring,candidates,old)
        if not model:
            continue
        totals['union']+=len(model['groups'])>1
        totals['break']+=int(broken_pitch(np.array(model['slopes'])))
        totals['caps']+=len(model.get('caps',[]))
        records.append([seed,ring,model])
        checks.append([seed,test.round(4).tolist()])
    save(CACHE/'compound-checks.json.gz',checks)
    save(DATA/'roof-compound.json.gz',dict(source=SOURCE,roofs=records))
    print(len(records),'compound fits', totals,flush=True)


if __name__ == '__main__':
    extract(read(BASE))
