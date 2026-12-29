"""Estimate the sloping faces of a roof from ungridded DGT class 6 points.

All faces rise inwards. Their lower envelope is continuous. A valley,
a second building or a high parapet that cannot be described that way is
a reason to leave the generated roof alone. Subdivide stepped roofs first.
"""
from collections import Counter
import numpy as np
import shapely as geo
from scipy.spatial import cKDTree
from lidar_extract import APP, CACHE, DATA, SOURCE as ORIGIN, read, save
from lidar_grid import WEST, NORTH
from lidar_roof_points import RoofCloud

SOURCE = ORIGIN.replace('lidar_extract.py', 'lidar_planes.py') + (
    ' Fitted planes [east slope, south slope, elevation at first footprint vertex], metres.')
TOL = .14
MIN_SLOPE, MAX_SLOPE = .14, .72


def holdout(points):
    # The same partition as lidar_extract.py and lidar_volumes.py. Separate
    # whole square metres, not individual echoes of the same laser pulse.
    x,z = np.floor(points[:,:2]).astype(int).T
    return (z-NORTH + 2*(x-WEST)) % 5 == 0


def partition(points, polygon):
    inside = polygon.buffer(-.55, join_style='mitre')
    pts = points[geo.contains_xy(inside, *points[:,:2].T)]
    check = holdout(pts)
    return pts[~check], pts[check]


def solve(X, y, mask):
    """Least squares in a local frame, checked for collinearity."""
    a = X[mask]
    if len(a) < 10:
        return None
    fit, _, rank, _ = np.linalg.lstsq(a, y[mask], rcond=None)
    if rank < 3 or not MIN_SLOPE <= np.linalg.norm(fit[:2]) <= MAX_SLOPE:
        return None
    return fit


def propose(X, y, unused, rng):
    """RANSAC on free points. A real face also supports the roof from
    above when extrapolated across the other faces of this volume."""
    free = np.flatnonzero(unused)
    if len(free) < 12:
        return None
    # Cross product of the two edges of each sampled triangle.
    triangles = rng.choice(free, (3,240))
    a,b,c = X[triangles]
    a[:,2], b[:,2], c[:,2] = y[triangles]
    normal = np.cross(b-a,c-a)
    good = np.abs(normal[:,2])>.65
    if not good.any():
        return None
    slope = -normal[good,:2]/normal[good,2:3]
    height = a[good,2] - (a[good,:2]*slope).sum(axis=1)
    pitch = np.linalg.norm(slope, axis=1)
    planes = np.column_stack((slope,height))[(pitch>=MIN_SLOPE)&(pitch<=MAX_SLOPE)]
    if not len(planes):
        return None
    residual = X@planes.T - y[:,None]
    score = np.maximum(0, 1-np.abs(residual[unused])/(1.6*TOL)).sum(axis=0)
    score -= .85*(residual < -.25).sum(axis=0)
    best = score.argmax()
    p = planes[best]
    for width in (.20,.15,.13):
        p = solve(X,y,unused & (np.abs(X@p-y)<width))
        if p is None:
            return None
    return p


def refine(X, y, faces):
    # Reassign points at the seams after each robust fit. Use the facet
    # visible from above, even if another infinite plane is nearer in z.
    for width in (.22,.17,.14):
        pred = X@faces.T
        owner = pred.argmin(axis=1)
        close = np.abs(pred.min(axis=1)-y)<width
        fitted = []
        for k in range(len(faces)):
            p = solve(X,y,close & (owner==k))
            if p is None:
                return None
            fitted.append(p)
        faces = np.array(fitted)
    return faces


def supported(X, y, faces):
    normals = faces[:,:2]/np.linalg.norm(faces[:,:2],axis=1)[:,None]
    cosines = normals@normals.T
    if len(faces)>1:
        # Distinguish an actual opposing pair from two nearly parallel
        # estimates of a single face. A hipped roof can have short end hips.
        if cosines.min()>-.84 or (cosines-np.eye(len(faces))).max()>.74:
            return False
    pred = X@faces.T
    residual = abs(pred.min(axis=1)-y)
    if np.median(residual)>.105 or np.mean(residual<.24)<.84:
        return False
    owner = pred.argmin(axis=1)
    for k in range(len(faces)):
        use = (owner==k) & (residual<.19)
        if use.sum()<max(12, .050*len(y)):
            return False
        pts = X[use,:2]
        cov = np.cov(pts.T)
        if np.linalg.eigvalsh(cov)[0]<.16:
            return False
        if np.ptp(np.percentile(pred[use,k],[5,95])) < (.65 if len(faces)==1 else .38):
            return False
    return True


def fit(points, ring, seed):
    if len(points)<32:
        return
    rng = np.random.default_rng(seed)
    # Bound the cost of hypotheses on large roofs and dense flight overlaps.
    sample = points if len(points)<=560 else points[rng.choice(len(points),560,replace=False)]
    X = np.column_stack((sample[:,:2]-ring[0], np.ones(len(sample))))
    y = sample[:,2]
    if np.ptp(np.percentile(y,[10,90]))<.52:
        return
    unused = np.ones(len(y),bool)
    faces = []
    for _ in range(4):
        p = propose(X,y,unused,rng)
        if p is None:
            break
        faces.append(p)
        unused &= abs(X@p-y)>.18
        if unused.sum()<max(12,.045*len(y)):
            break
    if not faces:
        return
    # Prefer the fewest planes that explain the returns. A residual patch
    # that supports a further substantial face must improve the fit.
    best, cost = None, float('inf')
    for count in range(1,len(faces)+1):
        estimates = np.array(faces[:count])
        if np.mean(np.abs((X@estimates.T).min(axis=1)-y)<.3)<.76:
            continue
        model = refine(X,y,estimates)
        if model is None or not supported(X,y,model):
            continue
        error = np.minimum(.65,abs((X@model.T).min(axis=1)-y)).mean() + count*.011
        if error<cost:
            best,cost = model,error
    if best is None:
        return
    # Store slopes relative to the first vertex, avoiding large world-coordinate
    # intercepts. Quantize only after fitting. Verify on all training returns.
    best[:,:2] = np.round(best[:,:2],4)
    best[:,2] = np.round(best[:,2],2)
    if len(points)>len(sample):
        full = np.column_stack((points[:,:2]-ring[0], np.ones(len(points))))
        if not supported(full, points[:,2], best):
            return
    return best.tolist()


def recover(points, ring, seed):
    """Class 6 also sees the walls. Only retry failed fits, removing a
    low return when a majority of nearby returns are far above any
    permitted pitch. Never mix the fit and check partitions here."""
    model = fit(points,ring,seed)
    if model is not None or len(points)<45:
        return model
    distance, index = cKDTree(points[:,:2]).query(points[:,:2], k=9)
    higher = (distance<1.6) & (points[index,2] > points[:,2,None]+1.4)
    good = higher.sum(axis=1)<5
    if good.all() or good.mean()<.7 or good.sum()<40:
        return None
    return fit(points[good], ring, seed)


def extract(town, cloud):
    records, checks = [], []
    counts = Counter()
    for i,h in enumerate(town['houses']):
        lidar = h.get('lidar')
        if not lidar or not h.get('outline') or h.get('front') or h.get('courts'):
            continue
        for part, w in enumerate(lidar.get('parts', [lidar])):
            ring = w.get('ring',h['outline'])
            if w['ridge']<=w['eaves'] or len(ring)>28:
                continue
            poly = geo.Polygon(ring)
            if not poly.is_valid or poly.area<32:
                continue
            train, test = partition(cloud.window(poly.bounds),poly)
            if len(train)<45 or len(test)<6:
                continue
            xy = np.floor(train[:,:2]).astype(int)
            if len(np.unique(xy[:,0]*10000+xy[:,1]))<max(17,.28*poly.area):
                continue
            seed = h['seed']
            planes = recover(train,ring,seed)
            if not planes:
                continue
            records.append([seed,part,ring,planes])
            counts[len(planes)]+=1
            # Independently infer a check ridge from the reserved returns.
            # Its location and direction are never used for selection.
            reference = recover(test,ring,seed+1) if len(test)>=48 else None
            take = test if len(test)<=450 else test[np.linspace(0,len(test)-1,450).astype(int)]
            checks.append([seed,part,take.round(4).tolist(),reference])
        if i%500==0:
            print(i,counts,flush=True)
    save(CACHE/'plane-checks.json.gz',checks)
    save(DATA/'roof-planes.json.gz',dict(source=SOURCE,roofs=records))
    print(len(records),'fits',counts,flush=True)


if __name__ == '__main__':
    extract(read(APP/'public/today/town.json.gz'), RoofCloud())
