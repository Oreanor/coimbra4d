"""Assisted registration for low oblique shots in the centre of Coimbra."""
import argparse
import hashlib
import json
from pathlib import Path

import cv2 as cv
import numpy as np
from scipy.ndimage import map_coordinates
from scipy.optimize import least_squares, minimize

from flight_location import (CACHE, CMC, NORTH, WEST, Segments, check_lines, decode,
                             grids, lonlat, project, propagate, visible)
from flight_review import geography, preview


def controls(shot, roof):
    """Pairs from a rotated orthophoto and the video. Heights from DGT only."""
    cx, cz, side, scale, angle = shot['grid']
    a = np.deg2rad(angle)
    points = []
    for u, v, i, j, *percentile in shot['pairs']:
        dx, dz = (u-side/2)/scale, (v-side/2)/scale
        x = cx + np.cos(a)*dx - np.sin(a)*dz
        z = cz + np.sin(a)*dx + np.cos(a)*dz
        col, row = int(np.floor(x))-WEST, int(np.floor(z))-NORTH
        if not (2 <= row < roof.shape[0]-2 and 2 <= col < roof.shape[1]-2):
            raise ValueError(f'Outside DGT grid at {x},{z}')
        patch = roof[row-2:row+3, col-2:col+3]
        if not (patch > 0).any():
            raise ValueError(f'No roof returns at {x},{z}')
        h = np.percentile(patch[patch > 0], percentile[0] if percentile else 25)*.01
        points.append([x, z, h, i, j])
    if len(points) < 8:
        raise ValueError('Not enough initial correspondences')
    return np.array(points)


def initialise(shot, ties, size):
    x, z, h, yaw, pitch, focal = shot['initial']
    initial = np.array([x, z, h, np.deg2rad(yaw), np.deg2rad(pitch), 0, focal])
    if size[1]*shot['size'][0] != size[0]*shot['size'][1]:
        raise ValueError('Different video crop')

    def residual(p):
        uv, _ = project(ties[:, :3], p, shot['size'])
        # Use the roughly level horizon as a prior. Ties are approximate.
        return np.r_[(uv-ties[:, 3:]).ravel(), (p-initial)/[50,50,30,.25,.25,.006,shot['lensSigma']]*6]

    fit = least_squares(residual, initial, x_scale='jac', loss='soft_l1',
                        f_scale=6, max_nfev=300)
    camera = fit.x
    camera[-1] *= size[0]/shot['size'][0]
    if not fit.success or camera[-1] <= 0 or np.min(project(ties[:,:3], camera, size)[1]) <= 0:
        raise ValueError('Invalid initial camera')
    return camera


def sharpen(g, p, lines):
    # Approximate oriented nearest-line field at half resolution.
    n = 12
    a = (np.arctan2(-g.normal[:,0],g.normal[:,1]) * n/np.pi) % n
    shape = tuple(np.ceil(g.size[::-1]*g.scale/2).astype(int))
    distances = []
    for k in range(n):
        mask = np.ones(shape,np.uint8)
        x,y = np.floor(g.xy[np.abs((a-k+n/2)%n-n/2)<.8]/2).astype(int).T
        mask[y,x] = 0
        distances.append(cv.distanceTransform(mask,cv.DIST_L2,5)*2)
    field = np.stack(distances)
    xyz = lines[:,:3]
    xy,depth = project(xyz,p,g.size)
    delta = project(xyz+np.column_stack((lines[:,3:5],np.zeros(len(lines)))),p,g.size)[0]-xy
    ang = np.rint(np.arctan2(delta[:,1],delta[:,0])*n/np.pi).astype(int)%n
    weight = np.minimum(1,np.median(depth)/depth)
    weight /= weight.sum()
    scales = np.array([3,3,2,.016,.016,.006,p[-1]*.015])
    d = np.zeros(7)
    for sigma in (11,6,3.8):
        score = np.exp(-.5*(field/sigma)**2)
        def cost(change):
            uv = project(xyz,p+scales*change,g.size)[0]*g.scale*.5-.5
            v = map_coordinates(score,(ang,uv[:,1],uv[:,0]),order=1)
            return -(weight@v)+.00013*(change@change)
        result = minimize(cost,d,method='L-BFGS-B',bounds=[(-4,4)]*7,options={'eps':.0003,'maxiter':45,'ftol':1e-8})
        d = result.x
    return p+scales*d


def validate(images, ref, shot, pose, lines):
    # Reuse the automatic locator's thresholds. A good keyframe alone is insufficient.
    test, _ = check_lines(Segments(images[ref]), lines[::2], pose)
    if np.any(test[:,0]-test[:,1] <= [.065,.018]):
        raise ValueError(f'Weak keyframe gains {test[:,0]-test[:,1]}')
    stations = np.linspace(0,len(images)-1,8).astype(int)
    stations[np.argmin(abs(stations-ref))] = ref
    frames = shot['frame'] + (stations-ref)*shot['step']
    poses = propagate(images,ref,stations,pose,lines)
    support = []
    for frame, i, camera in zip(frames, stations, poses):
        score, _ = check_lines(Segments(images[i]),lines[::2],camera)
        if np.any(score[:,0]-score[:,1] < [.05,.012]):
            raise ValueError(f'Weak LiDAR support in frame {frame}')
        support.append(score.tolist())
    return dict(frames=frames.tolist(), size=list(images[ref].shape[::-1]),
                reference=shot['frame'], cameras=poses.tolist(), lonlat=[lonlat(p) for p in poses],
                confidence=dict(edgeTest=test.tolist()), support=support,
                baseline=float(np.linalg.norm(poses[-1,:3]-poses[0,:3])))


def register_shot(path, shot, layers):
    step, count = shot['step'],shot['count']
    ref = shot['ref']
    if not 0 < ref < count-1:
        raise ValueError('Invalid reference index')
    images, _, _ = decode(path,shot['frame']-step*ref,step,count)
    edges = Segments(images[ref])
    ties = controls(shot,layers['roof'])
    pose = initialise(shot,ties,edges.size)
    lines = visible(pose,edges.size,layers)
    if len(lines)<450:
        raise ValueError('Too few LiDAR edges')
    pose = sharpen(edges,pose,lines[1::2])
    pose = edges.refine(pose,lines[1::2])
    return validate(images,ref,shot,pose,lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('clips',nargs='*')
    parser.add_argument('--folder',type=Path,default=CMC/'flights')
    parser.add_argument('--preview',action='store_true')
    args = parser.parse_args()
    shots = json.loads(Path(__file__).with_name('centre-flights.json').read_bytes())
    selection = args.clips or list(shots)
    if not set(selection).issubset(shots):
        parser.error('Choose from '+', '.join(shots))
    layers = grids()
    CACHE.mkdir(exist_ok=True)
    for name in selection:
        shot = shots[name]
        path = args.folder/(name+'.mp4')
        if not path.is_file():
            print(name,'missing',path)
            continue
        with path.open('rb') as stream:
            digest = hashlib.file_digest(stream,'sha256').hexdigest()
        report = dict(sha256=digest,assisted=True,credit=shot['credit'],url=shot['url'])
        try:
            result = register_shot(path,shot,layers)
        except ValueError as exc:
            report.update(accepted=False, reason=str(exc))
        else:
            report.update(accepted=True,**result)
        (CACHE/(name+'.json')).write_text(json.dumps(report,indent=2,allow_nan=False),encoding='utf8')
        if not report['accepted']:
            print(name,report['reason'],flush=True)
            continue
        geo = geography(report)
        (CACHE/(name+'.geojson')).write_text(json.dumps(geo,allow_nan=False),encoding='utf8')
        roofs = [f['properties'] for f in geo['features'] if 'seed' in f['properties']]
        print(name,report['frames'],round(report['baseline'],2),len(roofs),
              sum(len(r['frames'])==8 for r in roofs),flush=True)
        if args.preview:
            preview(path,report)


if __name__ == '__main__':
    main()
