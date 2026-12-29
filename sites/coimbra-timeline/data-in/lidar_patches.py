"""Candidate planes for compound roofs, independent of the final shape.
Keep the metre-cell holdout intact. Cache the expensive search for review.
"""
import numpy as np
import shapely as geo
from scipy.spatial import cKDTree
from lidar_extract import CACHE, read
from lidar_planes import partition
from lidar_roof_points import RoofCloud

ARCHIVE = CACHE/'compound-samples.npz'
BASE = CACHE/'simple/today/town.json.gz'


def discover(points, seed):
    """Local triangles favour small surfaces. Score by support, without
    penalising points above a plane on the other side of a valley."""
    rng = np.random.default_rng(seed)
    q = points if len(points)<=820 else points[rng.choice(len(points),820,replace=False)]
    X = np.column_stack((q[:,:2],np.ones(len(q))))
    near = cKDTree(q[:,:2]).query(q[:,:2], k=18)[1][:,1:]
    free = np.ones(len(q),bool)
    found = []
    for _ in range(7):
        idx = np.flatnonzero(free)
        if len(idx)<14:
            break
        a,b,c = rng.choice(idx,(3,134))
        b[:86],c[:86] = near[a[:86],rng.integers(17,size=(2,86))]
        n = np.cross(q[b]-q[a],q[c]-q[a])
        good = (abs(n[:,2])>.25) & (np.hypot(n[:,0],n[:,1])<1.95*abs(n[:,2]))
        if not good.any():
            break
        slopes = -n[good,:2]/n[good,2:3]
        p = q[a[good]]
        planes = np.column_stack((slopes,p[:,2]-(p[:,:2]*slopes).sum(axis=1)))
        dist = abs(X[idx]@planes.T - q[idx,2:3])
        score = np.maximum(0,1-dist/.17).sum(axis=0)
        plane = planes[score.argmax()]
        for width in (.17,.105,.1):
            use = free & (abs(X@plane-q[:,2])<width)
            if use.sum()<11:
                break
            plane = np.linalg.lstsq(X[use],q[use,2],rcond=None)[0]
        if use.sum()<11:
            break
        free[use] = False
        if np.linalg.norm(plane[:2])>1.9 or np.linalg.eigvalsh(np.cov(X[use,:2].T))[0]<.07:
            continue
        found.append(plane)
    return np.array(found).reshape(-1,3)


def prepare(town,cloud):
    n = 0
    points,checks,planes,table = [],[],[],[]
    for h in town['houses']:
        old = h.get('lidar')
        if not old or not h.get('outline') or h.get('front') or h.get('courts') or old.get('parts'):
            continue
        ring = h['outline']
        poly = geo.Polygon(ring)
        if len(ring)>28 or not poly.is_valid or not 54<=poly.area<=1700:
            continue
        train,test = partition(cloud.window(poly.bounds),poly)
        if len(train)<82 or len(test)<10:
            continue
        # Ignore likely wall returns on the training side only.
        distance, index = cKDTree(train[:,:2]).query(train[:,:2],k=9)
        lower = ((distance<1.6) & (train[index,2] > train[:,2,None]+1.65)).sum(axis=1)>=5
        train = train[~lower]
        if len(train)<75 or lower.mean()>.36 or np.ptp(np.percentile(train[:,2],[5,95]))<.75:
            continue
        if len(np.unique(np.floor(train[:,:2]),axis=0)) < poly.area*.30:
            continue
        train[:,:2] -= ring[0]
        seed=h['seed']
        found = discover(train,seed)
        if len(found)<1:
            continue
        points.append(train)
        checks.append(test)
        planes.append(found)
        table.append([seed,len(train),len(test),len(found)])
        n+=1
        if n%400==0:
            print(n,flush=True)
    np.savez(ARCHIVE, table=np.array(table,dtype='i8'), points=np.concatenate(points),
             checks=np.concatenate(checks), planes=np.concatenate(planes))
    print(n, 'candidate houses',np.bincount(np.array(table)[:,3]),flush=True)


def samples():
    with np.load(ARCHIVE) as data:
        points,checks,planes = data['points'],data['checks'],data['planes']
        i=j=k=0
        for seed,m,n,r in data['table']:
            yield int(seed),points[i:i+m],checks[j:j+n],planes[k:k+r]
            i+=m
            j+=n
            k+=r


if __name__ == '__main__':
    prepare(read(BASE),RoofCloud())
