"""Video parallax in the local DGT frame (east, south, height in m)."""
import hashlib
import json
import argparse
from pathlib import Path
import subprocess

import cv2 as cv
import numpy as np
from scipy.optimize import least_squares

from oblique import WORK, ROOT, calibrate, project, coverage

SIZE = (2560, 1440)
FRAMES = np.arange(0, 280, 10)
REF = 3
CLIP = WORK / 'alta-original.mp4'
ANNOTATIONS = Path(__file__).with_name('oblique-alta.json')
cv.setNumThreads(3)


def extract():
    if hashlib.sha256(CLIP.read_bytes()).hexdigest() != 'c00d01c5e064b6c3b4403eb283fb9c6b0d7219a663681cf6a4bed64da68d3499':
        raise ValueError('Expected the reviewed Pexels 11713467 HD clip')
    subprocess.run(['ffmpeg', '-v', 'error', '-threads', '3', '-i', str(CLIP), '-vf',
                    "select='not(mod(n,10))',format=gray", '-fps_mode', 'passthrough',
                    '-start_number', '0', '-threads', '2', '-y', str(WORK/'q%02d.png')], check=True)


def track(images, points, win=21, ref=REF):
    """Trace both ways from the reference. Never reconnect a lost track."""
    tracks = np.full((len(images), len(points), 2), np.nan, np.float32)
    tracks[ref] = points
    opts = dict(winSize=(win, win), maxLevel=3,
                criteria=(cv.TERM_CRITERIA_COUNT | cv.TERM_CRITERIA_EPS, 30, .01))
    for step in (1, -1):
        ids = np.arange(len(points))
        for j in range(ref+step, len(images) if step>0 else -1, step):
            if not len(ids):
                break
            p = tracks[j-step, ids]
            a, b = images[j-step], images[j]
            q, ok, _ = cv.calcOpticalFlowPyrLK(a, b, p, None, **opts)
            rev, back, _ = cv.calcOpticalFlowPyrLK(b, a, q, None, **opts)
            good = ((ok & back).ravel().astype(bool) & (np.linalg.norm(rev-p, axis=1)<.9)
                    & np.all((q>5) & (q<np.array(b.shape[1::-1])-5), axis=1))
            ids = ids[good]
            tracks[j, ids] = q[good]
    return tracks.astype(float)


def read(automatic=False):
    src = json.loads(ANNOTATIONS.read_text(encoding='utf8'))
    images = [cv.imread(str(WORK / f'q{i:02}.png'), 0) for i in range(len(FRAMES))]
    if any(im is None or im.shape[::-1]!=SIZE for im in images):
        raise ValueError('Extract the HD frames first')
    controls = np.array(src['controls'])
    scale = SIZE[0]/src['size'][0]
    observations = src['observations']
    targets = np.array([m[2:4] for m in observations]).reshape(-1,2)
    if automatic:
        return images, [], observations, None, (targets+.5)*scale-.5
    guess, _ = calibrate(src)
    guess[-1] *= scale
    uv = (np.vstack([controls[:,3:],targets])+.5)*scale-.5
    return images, controls[:,:3], observations, guess, uv


def poses(ctrl, tracks, guess):
    """Fixed focal length. Refit each station to the same ground controls."""
    cameras = []
    for uv in tracks[:, :len(ctrl)]:
        keep = np.isfinite(uv[:,0])
        if keep.sum()<9:
            raise ValueError('Lost ground controls')
        def error(p):
            return (project(ctrl[keep], np.r_[p,guess[-1]], SIZE)[0]-uv[keep]).ravel()
        fit = least_squares(error, guess[:-1], loss='soft_l1', f_scale=4, x_scale='jac')
        camera = np.r_[fit.x, guess[-1]]
        if (not fit.success or np.min(project(ctrl,camera,SIZE)[1]) <= 0 or
                np.median(np.linalg.norm(fit.fun.reshape(-1,2),axis=1)) > 8):
            raise ValueError('Unreliable station')
        cameras.append(camera)
    return np.array(cameras)


def rays(uv, camera):
    _,_,_,a,b,r,f = camera
    x,y = np.moveaxis((uv-np.array(SIZE)*.5)/f,-1,0)
    u = x*np.cos(r)+y*np.sin(r)
    v = y*np.cos(r)-x*np.sin(r)
    d = np.cos(b)-v*np.sin(b)
    q = np.stack((u*np.cos(a)+d*np.sin(a), u*np.sin(a)-d*np.cos(a),
                  -np.sin(b)-v*np.cos(b)),axis=-1)
    return q/np.linalg.norm(q,axis=-1,keepdims=True)


def triangulate(tracks, cameras):
    """Fit closest point to the rays. Angles are between first and last views."""
    unit = np.array([rays(t,c) for t,c in zip(tracks,cameras)])
    normal = np.eye(3)-unit[..., :,None]*unit[...,None,:]
    centres = cameras[:,:3]
    rhs = np.einsum('tijk,tk->ij',normal,centres)
    xyz = (np.linalg.pinv(normal.sum(axis=0))@rhs[...,None])[...,0]
    angle = np.degrees(np.arccos(np.clip(np.sum(unit[0]*unit[-1],axis=1),-1,1)))
    uv,d = zip(*(project(xyz,c,SIZE) for c in cameras))
    residual = np.sqrt(np.mean(np.sum((np.array(uv)-tracks)**2,axis=-1),axis=0))
    residual[np.min(d,axis=0)<=0] = np.inf
    return xyz,angle,residual


def adjust(cameras, tracks, controls):
    """Bundle adjustment. Ground controls constrain scale and absolute position.
    Eliminate 3D increments per track before the small camera solve."""
    from scipy.linalg import block_diag
    nc = len(controls)
    cams = cameras.copy()
    points, angles, residual = triangulate(tracks, cams)
    good = (angles>1.5) & (residual<2.5)
    good[:nc] = True
    points = points[good]
    points[:nc] = controls
    if len(points)<nc+40:
        raise ValueError('Not enough independent features')
    for _ in range(10):
        projected = np.array([project(points,c,SIZE)[0] for c in cams])
        errors = tracks[:,good]-projected
        weight = (1+np.sum(errors**2,axis=-1)/.6**2)**(-.5)
        step = np.diag([.0001]*3+[1e-6]*3+[0])
        jac = np.stack([(np.array([project(points,c+delta,SIZE)[0] for c in cams])
                         -projected)/max(delta) for delta in step[:6]],axis=-1)
        jc = jac * weight[:,:,None,None]
        # d(project)/d(point) is the negative camera translation derivative.
        cross = -np.einsum('tijk,tijl->tikl',jc,jac[:,:,:,:3])
        xx = -cross[:,:,:3,:].sum(0)
        cc = block_diag(*np.einsum('tijk,tijl->tkl',jc,jac))
        bc = np.einsum('tijk,tij->tik',jc,errors)
        bx = -bc[:,:,:3].sum(0)
        # 0.6 px tracking scale and approx. 30 cm datum uncertainty.
        xx[:nc] += 4*np.eye(3)
        bx[:nc] += 4*(controls-points[:nc])
        inv = np.linalg.inv(xx + 1e-7*np.eye(3))
        cross = cross.transpose(0,2,1,3).reshape(len(cams)*6,-1,3)
        lhs = np.einsum('aij,ijk->aik',cross,inv).reshape(len(cc),-1)
        rhs = bc.sum(1).ravel()-lhs@bx.ravel()
        mat = cross.reshape(len(cc),-1)
        delta = np.linalg.solve(cc-lhs@mat.T,rhs)
        points += np.einsum('ijk,ik->ij',inv,bx-(mat.T@delta).reshape(-1,3))
        cams[:,:6] += delta.reshape(-1,6)
    return cams, len(points)-nc


def upright(track, cameras):
    # Joint fit of one plumb line from both endpoints in all views.
    raw, angles, residual = triangulate(track,cameras)
    def error(v):
        segment = np.array([v[:3],v[:3]+[0,0,v[3]]])
        return (np.array([project(segment,c,SIZE)[0] for c in cameras])-track).ravel()
    fit = least_squares(error,np.r_[raw[0],1.5],loss='soft_l1', f_scale=.7)
    return fit.x, min(angles), np.sqrt(np.mean(fit.fun**2)), residual


def screen(cameras):
    # Reuse the same DGT line-of-sight and minimum pixel scale as the still.
    counts, visible = [], {}
    for j,c in enumerate(cameras):
        tally, items = coverage({'size':SIZE},c)
        counts.append(tally)
        for row in items:
            visible.setdefault(row['seed'],[]).append((j, row['uv']))
    candidates = []
    for seed, stations in visible.items():
        if len(stations)<3:
            continue
        a,p = stations[0]
        b,q = stations[-1]
        angle = np.degrees(np.arccos(np.clip(rays(p,cameras[a])@rays(q,cameras[b]),-1,1)))
        if angle>=3:
            candidates.append(dict(seed=seed,angle=round(float(angle),2),stations=stations))
    return dict(counts=counts,anyView=len(visible),
                threeViews=sum(len(v)>=3 for v in visible.values()),candidates=candidates)


STATIONS = [0,3,7,11,15,19,23,27]
# Foot and cap of each additional detail, in frame 30 (2560 by 1440).
PAIRS = [[[1252,900],[1252,869]],[[1282,893],[1282,863]],[[1406,955],[1406,934]],[[1530,962],[1530,945]],[[1555,943],[1555,931]]]
ROOM = [[853,952],[985,923],[1044,1022],[906,1066]]
ANGLE = np.deg2rad(353.5)
AXES = np.array([[-np.cos(ANGLE),np.sin(ANGLE)],[-np.sin(ANGLE),-np.cos(ANGLE)]])


def local(xyz):
    return np.column_stack(((xyz[:,:2]-[134.3,143.3])@AXES, xyz[:,2]-100))


def detail(t, cams, cloud):
    """Intersect the tracked foot with local roof returns, then check the top.
    A good image fit alone cannot rule out a large error along the viewing ray."""
    if not np.isfinite(t).all():
        return dict(reason='lost')
    v, angle, rms, _ = upright(t,cams)
    out = dict(angle=float(angle), rms=float(rms), raw=local(v[None,:3])[0].tolist(),
               relative=float(v[3]))
    if angle<2 or rms>.65 or not .4<v[3]<4:
        return dict(out,reason='view')
    subsets = [upright(t[i::2],cams[i::2])[0][3] for i in [0,1]]
    out['split'] = [float(a) for a in subsets]
    if abs(subsets[0]-subsets[1])>.22:
        return dict(out,reason='drift')
    # Search along the line of sight, within two metres vertically of the
    # free solution. The lower part of the local distribution excludes caps.
    camera = cams[1]
    ray = rays(t[1,0],camera)
    points = cloud.window([v[0]-6,v[1]-6,v[0]+6,v[1]+6])
    matches = []
    for h in np.arange(v[2]-2,v[2]+2.01,.05):
        foot = camera[:3]+ray*((h-camera[2])/ray[2])
        dist = np.linalg.norm(points[:,:2]-foot[:2],axis=1)
        nearby = points[dist<1.45,2]
        if len(nearby)>=8:
            matches.append((abs(h-np.percentile(nearby,35)),foot,dist))
    if not matches:
        return dict(out,reason='no ground support')
    diff,foot,dist = min(matches,key=lambda m:m[0])
    top = points[(dist<1.2)&(points[:,2]>foot[2]+.55*v[3])]
    out.update(foot=local(foot[None])[0].tolist(),hits=len(top))
    if diff>.15 or len(top)<2:
        return dict(out,reason='sparse')
    laser = float(np.percentile(top[:,2],75)-foot[2])
    out['laser'] = laser
    if abs(laser-v[3])>.42 or np.sum(abs(top[:,2]-foot[2]-laser)<.25)<2:
        return dict(out,reason='conflict')
    centre = local(np.median(top,axis=0)[None])[0,:2]
    base = foot[2]-100
    out['model'] = np.round([*centre,base,base+(laser+v[3])/2],2).tolist()
    return out


def room(t, cams, cloud):
    if not np.isfinite(t).all():
        raise ValueError('Lost a parapet corner')
    xyz, angles, residual = triangulate(t,cams)
    corners = local(xyz)
    if min(angles)<3 or max(residual)>.6:
        raise ValueError('Insufficient parallax at west room')
    p = local(cloud.window([96,214,119,240]))
    x,z = np.median(corners[:,:2],axis=0)
    interior = p[(abs(p[:,0]-x)<2.5)&(abs(p[:,1]-z)<4),2]
    rim = p[(abs(p[:,0]-x)<5)&(abs(p[:,1]-z)<6.8)&(p[:,2]>26.7)&(p[:,2]<27.25)]
    if len(interior)<30 or len(rim)<20 or abs(np.median(rim[:,2])-np.median(corners[:,2]))>.6:
        raise ValueError('Unconfirmed west room')
    # The laser sees the inside of the parapet more often than its outside.
    bounds = np.percentile(rim[:,:2],[4,96],axis=0)
    limits = np.array([np.mean(corners[[1,2],0]), np.mean(corners[[2,3],1]),
                       np.mean(corners[[0,3],0]), np.mean(corners[[0,1],1])])
    if max(abs(bounds.ravel()-limits))>1.3:
        raise ValueError('Different footprints')
    lo,hi = ((bounds.ravel()+limits)/2).reshape(2,2)
    return dict(corners=corners.tolist(),angles=angles.tolist(),rms=residual.tolist(),
                lidar=bounds.tolist(),model=np.round([*((lo+hi)/2),*(hi-lo),
                np.median(interior),np.median(rim[:,2])],2).tolist())


def library(images, cameras, cloud):
    # The library only enters at the left edge during the pull-back.
    # Trace the roof in reverse and discard the obscured beginning.
    uv = [[251,881],[253,816],[224,788],[275,775],[347,862],[180,815],[409,819]]
    tracks = track(images,np.array(uv),17,ref=27)[STATIONS]
    a = np.deg2rad(350.4)
    axes = np.array([[-np.cos(a),np.sin(a)],[-np.sin(a),-np.cos(a)]])
    def transform(xyz):
        return np.column_stack(((xyz[:,:2]-[45.7,159.5])@axes, xyz[:,2]-99.4))
    points = []
    for t in tracks.transpose(1,0,2):
        ok = np.isfinite(t[:,0])
        if ok.sum()<4:
            raise ValueError('Lost library contour')
        xyz,angle,err = triangulate(t[ok,None,:],cameras[ok])
        if angle[0]<3 or err[0]>.6:
            raise ValueError('Weak library contour')
        points.append([*transform(xyz)[0],angle[0],err[0]])
    x,z,h = transform(cloud.window([14,154,83,234])).T
    # Fit the ridge on both sides of the feature triangulated from the video.
    centre = np.mean(np.array(points[:2])[:,0])
    ridge = (abs(x-centre)<1.6)&(z<-25)&(z>-43)&(h>23)
    if ridge.sum()<15:
        raise ValueError('Missing library ridge')
    axis = np.median(x[ridge])
    height = np.percentile(h[ridge],90)
    ends = np.percentile(z[ridge],[2,98])
    side = (abs(x-axis)>7.8)&(abs(x-axis)<12)&(z<-30)&(z>-35)&(h>22)
    if (side.sum()<20 or abs(axis-centre)>.8 or
            abs(height-np.mean(np.array(points[:2])[:,2]))>1.3 or
            abs(ends[0]-points[0][1])>2.5):
        raise ValueError('Library profile not confirmed')
    model = np.round([axis,height,*ends,np.median(h[side])],2).tolist()
    return dict(points=points,model=model)


def validate_segments(tracks,cameras,observations):
    checks = []
    for i, (name,base,foot,tip,radius) in enumerate(observations):
        t = tracks[:,2*i:2*i+2]
        if not np.isfinite(t).all():
            continue
        v,angle,rms,_ = upright(t,cameras)
        checks.append(dict(name=name,angle=float(angle),relative=float(v[3]),
                           rms=float(rms),offset=float(np.linalg.norm(v[:3]-base))))
    return checks


def load_location(report):
    if (report.get('accepted') is not True or report.get('size')!=list(SIZE)
            or report.get('frames')!=FRAMES[STATIONS].tolist()
            or report.get('sha256')!=hashlib.sha256(CLIP.read_bytes()).hexdigest()):
        raise ValueError('Need an accepted solution for this exact clip and frame sequence')
    params = np.asarray(report['cameras'], float)
    if params.shape!=(len(STATIONS),7) or not np.isfinite(params).all() or np.any(params[:,6]<=0):
        raise ValueError('Invalid camera sequence')
    return params


def analyse(location=None):
    from lidar_roof_points import RoofCloud
    images, controls, observations, guess, uv = read(location is not None)
    endpoints = len(uv)
    if location is None:
        extra = cv.goodFeaturesToTrack(images[REF],700,.012,42).reshape(-1,2)
        tracks = track(images,np.vstack([uv,ROOM,extra]),19)[STATIONS]
        if not np.isfinite(tracks[:,:len(controls)]).all():
            raise ValueError('Lost an anchor')
        initial = poses(controls,tracks,guess)
        ties = np.concatenate([tracks[:,:len(controls)],tracks[:,endpoints+len(ROOM):]],axis=1)
        cameras, n = adjust(initial,ties[:,np.isfinite(ties).all((0,2))],controls)
    else:
        cameras = load_location(json.loads(location.read_bytes()))
        tracks = track(images,np.vstack([uv,ROOM]),19)[STATIONS]
        n = None
    cloud = RoofCloud()
    measured = track(images,np.array(PAIRS).reshape(-1,2),13)[STATIONS]
    result = dict(frames=FRAMES[STATIONS].tolist(),cameras=cameras.tolist(),features=n,
                  baseline=float(np.linalg.norm(cameras[0,:3]-cameras[-1,:3])),
                  existing=validate_segments(tracks[:,len(controls):endpoints],cameras,observations),
                  targets=[detail(measured[:,i:i+2],cameras,cloud) for i in range(0,len(PAIRS)*2,2)],
                  coverage=screen(cameras))
    for key,measure in [('west',lambda: room(tracks[:,endpoints:endpoints+4],cameras,cloud)),
                        ('library',lambda: library(images,cameras,cloud))]:
        try:
            result[key] = measure()
        except ValueError as exc:
            if location is None:
                raise
            result[key] = dict(reason=str(exc))
    return result


def publish(result):
    # Only the three reviewed features are allowed through. The fifth
    # candidate can be explained by points on the tiles themselves.
    details = [m['model'] for m in result['targets'][:3]]
    data = dict(west=result['west']['model'], vents=details, library=result['library']['model'])
    output = ROOT/'lib/town/monuments/flightSurvey.ts'
    output.write_text('// Generated by parallax.py --emit. See sites/coimbra-timeline/review/parallax.md.\n'
                      'export const flightSurvey = '+json.dumps(data,indent=2)+' as const;\n',encoding='utf8')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--emit', action='store_true')
    parser.add_argument('--location',type=Path,help='check measured details with automatic camera poses')
    parser.add_argument('--reuse', action='store_true',help='reuse previously extracted frames for inspection')
    args = parser.parse_args()
    if args.emit and (args.reuse or args.location):
        parser.error('Publishing needs the reviewed camera solution and a verified clip')
    if not args.reuse:
        extract()
    result = analyse(args.location)
    path = WORK/('parallax-auto.json' if args.location else 'parallax.json')
    path.write_text(json.dumps(result, indent=2, allow_nan=False),encoding='utf8')
    print(result['baseline'],result['features'],result['west'].get('model',result['west'].get('reason')))
    print(result['library'].get('model',result['library'].get('reason')))
    for item in result['targets']:
        print(item.get('model',item.get('reason')))
    print(result['coverage']['anyView'],len(result['coverage']['candidates']))
    if args.emit:
        publish(result)


if __name__ == '__main__':
    main()
