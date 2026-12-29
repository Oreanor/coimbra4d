"""Cross-check DGT relief, CMC boundaries and video tracks on every reviewed footprint."""
from collections import Counter
import json

import numpy as np
import shapely as geo
from scipy.spatial import cKDTree

from cmc_roofs import components, outline, ring_at
from lidar_extract import read
from lidar_ortho import levels, kneeline
from lidar_planes import holdout
from video_profiles import profiles
from local_roofs import CentreAtlas, RoofCloud
from video_tracks import CMC, OUT, REVIEW


def independent(tracks):
    # Re-seeding optical flow can find the same corner several times.
    if not len(tracks):
        return tracks
    ordered = tracks[np.argsort(tracks[:,4]/np.sqrt(tracks[:,3]))]
    _,first = np.unique(np.floor(ordered[:,:3]/.32),axis=0,return_index=True)
    return ordered[first]


def local_ground(points, query):
    """Estimate the underlying local plane, including on roofs with no global model.
    The central disk is excluded, so a small stack cannot define its own support."""
    if len(points)<12 or not len(query):
        return np.full((len(query),3),np.nan)
    dist,ids = cKDTree(points[:,:2]).query(query,k=min(58,len(points)))
    sample = points[ids]
    a = np.dstack((sample[:,:,:2]-query[:,None,:],np.ones(dist.shape)))
    z = sample[:,:,2]
    near = (dist<3.6)&(dist>1.18)
    median = np.median(z,axis=1)
    w = near * (abs(z-median[:,None])<2.6)
    for _ in range(4):
        b = a.transpose(0,2,1)*w[:,None,:]
        p = np.linalg.solve(b@a+np.diag([.09,.09,1e-8]),b@z[:,:,None])[:,:,0]
        residual = z-(p[:,None,:]*a).sum(2)
        w = near/(1+(residual/.26)**2)
    valid = (w.sum(1)>=8)&(np.linalg.norm(p[:,:2],axis=1)<1.5)
    p[~valid] = np.nan
    return p


def support(points, query, model, origin):
    if model is None:
        return local_ground(points,query)
    altitude,index = levels(model,query-origin)
    return np.column_stack((np.asarray(model['slopes'])[index,:2],altitude))


def tracks_near(pts, shape, margin=0):
    return pts[geo.contains_xy(shape.buffer(margin),*pts[:,:2].T)]


def alignment(tracks,base):
    # Use ordinary roof texture to check for a local vertical offset.
    dz = tracks[:,2]-base[:,2]
    good = dz[np.isfinite(dz)&(abs(dz)<1.3)]
    if len(good)<10:
        return 0.
    centre = np.median(good)
    if np.median(abs(good-centre))>.43:
        return 0.
    return float(np.clip(centre,-.65,.65))


def volumes(points, base, video, photo, origin, poly, model):
    # Generate candidates even on plots with no global plane. Check nearby
    # low returns on both sides to reject ridges and adjoining high walls.
    dz = points[:,2]-base[:,2]
    high = np.flatnonzero((dz>.46)&(dz<4.2))
    if not len(high):
        return
    for group in components(points[high,:2]):
        ids = high[group]
        top = points[ids]
        middle = top[:,:2].mean(0)
        if np.ptp(top,axis=0).max()>6.2 or np.ptp(top[:,2])>1.6:
            continue
        slope = np.median(base[ids,:2],axis=0)
        pitch = np.linalg.norm(slope)
        if pitch<.10:
            border = np.diff(np.array(poly.exterior.coords),axis=0)
            x,z = border[np.argmax(np.linalg.norm(border,axis=1))]
            slope = np.array([-z,x])
        n = slope/np.linalg.norm(slope)
        axes = np.array([[n[1],-n[0]],n])
        uv = (points[:,:2]-origin)@axes.T
        result = outline(photo,uv[ids],axes)
        if result is None:
            continue
        a,b,score,shadow,col,_ = result
        width,depth = b-a
        if min(width,depth)<.27 or max(width,depth)>6.4:
            continue
        rect = ring_at(a,b,axes)+origin
        hull = geo.Polygon(rect)
        if not poly.buffer(.05).contains(hull):
            continue
        inside = ((uv>=a)&(uv<=b)).all(1)
        skirt = ((uv>=a-1.3)&(uv<=b+1.3)).all(1)&~inside
        low = skirt&(abs(dz)<.26)
        sides = sum(int((low&(uv[:,i]<a[i])).any())+int((low&(uv[:,i]>b[i])).any()) for i in [0,1])
        if low.sum()<4 or sides<2:
            continue
        height = np.median(top[:,2])
        rise = np.median(dz[ids])
        if max(width,depth)<=1.8 and max(width/depth,depth/width)<3 and np.ptp(top[:,2])<.43 and rise>.67:
            kind='stack'
        elif pitch>.23 and width>=.85 and depth>=.77 and width<=3.35 and depth<=4.2 and len(ids)>=3:
            kind='dormer'
        elif len(ids)>=4 and min(width,depth)>.72:
            kind='addition'
        else:
            continue
        local = tracks_near(video,hull,.44)
        if len(local):
            plane = support(points,local[:,:2],model,origin)
            local = local[(local[:,2]-plane[:,2]>.37)&(abs(local[:,2]-height)<.52)]
        hits = independent(local)
        # Keep a diagnostic even when video or surrounding tiles disagree.
        yield dict(kind=kind,ring=rect.round(3).tolist(),top=round(float(height),2),
                   lift=round(float(rise),2),size=(b-a).round(2).tolist(),pitch=round(float(pitch),2),
                   laser=len(ids),spread=round(float(np.ptp(top[:,2])),2),
                   edges=score.round(1).tolist(),shadow=round(float(shadow),1),
                   skirt=sides,conflicts=int((inside&(abs(dz)<.21)).sum()),
                   video=len(hits),anchors=len(set(hits[:,6])),
                   videoTop=round(float(np.median(hits[:,2])),2) if len(hits) else None)


def inspect(r,h,tracks,atlas,cloud):
    ring = np.array(r['ring'])
    shape = geo.Polygon(ring)
    origin = ring[0]
    photo = atlas.crop(ring)
    if photo is None or not shape.is_valid:
        raise ValueError(f"Cannot evaluate {r['seed']}")
    photo.origin += 10*np.array(r['shift'])
    points = tracks_near(cloud.window(shape.bounds),shape,-.18)
    video = independent(tracks_near(tracks,shape,-.04))
    model = r.get('model')
    lv = support(points,video[:,:2],model,origin)
    video = video[abs(video[:,2]-lv[:,2])<4.5]
    bias = alignment(video,support(points,video[:,:2],model,origin))
    video[:,2] -= bias
    base = support(points,points[:,:2],model,origin)
    details = list(volumes(points,base,video,photo,origin,shape,model))
    # Close to the eave the local fit often follows the facade. Re-test
    # tracks against the independently fitted edge profile, including slight
    # overhang and raw parallax depth errors outside the footprint.
    sections = list(profiles(points,independent(tracks_near(tracks,shape,1.3)),ring,photo))
    if model and len(points)>=24:
        train = points[~holdout(points)].copy()
        train[:,:2] -= origin
        roof,owner = levels(model,train[:,:2])
        fit = kneeline(model,photo,train,train[:,2]-roof,owner)
        if fit:
            _,plane,stats = fit
            plane = np.asarray(plane)
            lower = (video[:,:2]-origin)@plane[:2]+plane[2]
            old = levels(model,video[:,:2]-origin)[0]
            hits = (lower<old-.25)&(abs(video[:,2]-lower)<.23)
            sections.append(dict(kind='mansard',plane=plane.tolist(),laser=stats[0],
                                 contrast=stats[1],video=int(hits.sum())))
    return dict(seed=r['seed'],street=r['street'],sameOutline=h.get('outline')==r['ring'],
                laser=len(points),video=len(video),offset=round(bias,3),
                surface='planes' if model else 'local',details=details,
                profiles=sections)


def run():
    flights=json.loads((REVIEW/'centre-flights.json').read_bytes())['flights']
    records={r['seed']:r for r in read(CMC/'local/alignment.json.gz')['records']}
    houses={h['seed']:h for h in read(REVIEW.parents[2]/'public/today/town.json.gz')['houses']}
    atlas=CentreAtlas(json.loads((CMC/'centre.json').read_bytes())['cells'])
    cloud=RoofCloud()
    rows=[]
    for name,f in flights.items():
        if not f['candidates']:
            continue
        with np.load(OUT/(name+'.npz')) as file:
            if (str(file['sha256'])!=f['sha256'] or not np.array_equal(file['cameras'],f['cameras'])
                    or not np.array_equal(file['frames'],f['frames'])):
                raise ValueError('Stale camera solution')
            pts=file['points']
        for k in f['candidates']:
            row=inspect(records[int(k)],houses.get(int(k),{}),pts,atlas,cloud)
            rows.append(dict(flight=name,**row))
    (OUT/'scan.json').write_text(json.dumps(rows,allow_nan=False),encoding='utf8')
    print(len(rows),sum(r['video']>0 for r in rows),Counter((d['kind'],d['video']>0) for r in rows for d in r['details']))


if __name__=='__main__':
    run()
