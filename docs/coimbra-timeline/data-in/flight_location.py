"""Automatic video registration to CMC roof texture and the DGT surface.
Local coordinates are metres east, south and above datum. No flight-specific
control points, starting coordinates or initial heading are required.
"""
import argparse
import hashlib
import json
from pathlib import Path
from scipy.ndimage import map_coordinates
from scipy.optimize import minimize
from scipy.spatial import cKDTree

import cv2 as cv
import numpy as np
from scipy.optimize import least_squares

from lidar_grid import WEST, NORTH, grids
from oblique import CMC, project

CACHE = CMC / 'locations'
cv.setNumThreads(3)


def tile_colour(image):
    blue,green,red = cv.split(image.astype(np.float32))
    return np.clip((red-green-.11*red-5)/30,0,1)*np.clip((red-blue-8)/30,0,1)


def colour_atlas():
    cells = np.array(json.loads((CMC/'centre.json').read_bytes())['cells'])
    origin = cells.min(0)
    key = hashlib.sha256(cells.tobytes()).hexdigest()[:12]
    path = CACHE/f'roof-colour-{key}.npy'
    if path.exists():
        return np.load(path), origin
    CACHE.mkdir(exist_ok=True)
    town = np.zeros(tuple(((cells.max(0)+200-origin)*2)[::-1]),np.float32)
    roof = grids()['roof']
    for x,z in cells:
        image = cv.imread(str(CMC/f'{x}_{z}.jpg'))
        if image is None or image.shape[:2]!=(2480,2480):
            raise ValueError(f'Missing CMC ortho tile at {x},{z}')
        im = cv.resize(image[240:2240,240:2240],(400,400),interpolation=cv.INTER_AREA)
        mask = roof[z-NORTH:z-NORTH+200,x-WEST:x-WEST+200]>0
        i,j = 2*(np.array([x,z])-origin)
        town[j:j+400,i:i+400] = tile_colour(im)*cv.resize(mask.astype(np.float32),(400,400))
    np.save(path,town)
    return town,origin


def search_frame(image,town,origin,angles=(25,40,60,78)):
    """Search the city with a bank of tilted roof-colour templates.
    No coordinates or orientation hints. Initial focal length is approximate."""
    h,w = image.shape[:2]
    focal = w*.8
    cell = 4
    survey = cv.resize(town,None,fx=.5/cell,fy=.5/cell,interpolation=cv.INTER_AREA)
    survey = cv.GaussianBlur(survey,(3,3),.55)
    source = tile_colour(cv.resize(image,(w//4,h//4),interpolation=cv.INTER_AREA))
    source = np.dstack((source,np.ones_like(source)))
    candidates = []
    for angle in angles:
        pitch = np.deg2rad(angle)
        s,c = np.sin(pitch),np.cos(pitch)
        # Work relative to the ground point at the centre of the frame.
        reach = min(1.6,.7/s)
        radius = 96
        k = radius/reach
        pixel = np.array([[focal,0,w/2],[0,focal,h/2],[0,0,4.]])
        ground = np.array([[1.,0,0],[0,s,c],[0,-c,s]])
        plane = np.array([[1.,0,-radius],[0,1.,-radius-k*c/s],[0,0,k]])
        warped = cv.warpPerspective(source,pixel@ground@plane,(radius*2,radius*2),
                                    flags=cv.INTER_LINEAR|cv.WARP_INVERSE_MAP)
        roof,mask = cv.split(warped)
        if roof.sum()<.04*mask.sum():
            continue
        if roof.sum()>.85*mask.sum():
            continue
        template = roof/roof.sum() - (mask-roof)/(mask-roof).sum()
        for yaw in range(0,360,10):
            rot = cv.getRotationMatrix2D((radius,radius),-yaw,1)
            rotated = cv.warpAffine(template,rot,template.shape)
            for altitude in [36,46,58,72,90,112,140,175,220]:
                half = round(reach*altitude/cell)
                query = cv.resize(rotated,(2*half,2*half),interpolation=cv.INTER_AREA)
                score = cv.matchTemplate(survey,query,cv.TM_CCORR)*(radius/half)**2
                _,best,_,pos = cv.minMaxLoc(score)
                centre = origin+(np.array(pos)+half)*cell
                candidates.append([best,*centre,half*cell/reach,yaw,angle])
    return np.array(sorted(candidates,reverse=True))


def start_pose(candidate,roof,w):
    _,x,z,altitude,yaw,angle = candidate
    a,b = np.deg2rad([yaw,angle])
    col,row = np.floor([x-WEST,z-NORTH]).astype(int)
    window = roof[row-48:row+48,col-48:col+48]
    if not window.any():
        return
    base = np.median(window[window>0])*.01
    return np.array([x-np.sin(a)*altitude/np.tan(b),z+np.cos(a)*altitude/np.tan(b),
                     base+altitude,a,b,0,w*.8])


def align_colour(camera, image, town, origin, layers, base):
    # Optimise around the point looked at. A camera-centred rotation
    # otherwise drags a distant neighbourhood outside the frame.
    h,w = image.shape[:2]
    def target(c):
        return c[:2]+np.array([np.sin(c[3]),-np.cos(c[3])])*(c[2]-base)/np.tan(c[4])
    def actual(v):
        cam = v.copy()
        cam[:2] -= target(v)-v[:2]
        return cam
    initial = camera.copy()
    initial[:2] = target(camera)
    i,j = np.floor((initial[:2]-origin)*2).astype(int)
    u,v = max(i-420,0),max(j-420,0)
    field = town[v:j+420,u:i+420]
    step = 3
    r,c = np.mgrid[0:field.shape[0]:step,0:field.shape[1]:step]
    xyz = np.column_stack(((c.ravel()+u+.5)/2+origin[0],(r.ravel()+v+.5)/2+origin[1]))
    cols,rows = np.floor(xyz).astype(int).T
    level = layers['roof'][rows-NORTH,cols-WEST]*.01
    keep = (level>0)&(abs(level-base)<32)
    xyz = np.column_stack((xyz,level))[keep]
    labels = field[r,c].ravel()[keep]
    source = tile_colour(cv.resize(image,(w//4,h//4),interpolation=cv.INTER_AREA))
    positive = labels>.42
    uv,d = project(xyz,camera,(w,h))
    use = (d>22)&np.all((uv>-.04*w)&(uv<np.array([w,h])+.04*w),axis=1)
    xyz,labels,positive = xyz[use],labels[use],positive[use]
    if positive.sum()<100 or (~positive).sum()<100:
        return camera,-1
    weights = labels/labels.sum()-(1-labels)/(1-labels).sum()
    prior = np.array([14,14,10,.16,.08,.03,w*.08])
    offset = np.zeros(7)
    for sigma in (18,9,4,1.8):
        photo = cv.GaussianBlur(source,(0,0),sigma)
        def cost(delta):
            cam = actual(initial+delta*prior)
            uv,d = project(xyz,cam,(w,h))
            signal = map_coordinates(photo,uv.T[::-1]/4,order=1,mode='nearest')
            return -np.dot(signal,weights)+.006*(delta@delta)
        fit = minimize(cost,offset,method='L-BFGS-B',bounds=[(-2.,2.)]*7,
                       options={'maxiter':45,'eps':.00015,'ftol':1e-8})
        offset = fit.x
    return actual(initial+offset*prior),-fit.fun


def roof_lines(roof, origin):
    """High side of a step (>3 m) and crests with two descending flanks.
    Return sampled 3D points, tangent vectors and a ridge flag."""
    roof = cv.medianBlur(roof.astype(np.float32),3)
    # A local smoothed outline gives the normal even along diagonal walls.
    flat = cv.GaussianBlur(roof,(9,9),1.35)
    dx = cv.Sobel(flat,cv.CV_32F,1,0)
    dz = cv.Sobel(flat,cv.CV_32F,0,1)
    wall = (roof-cv.erode(roof,np.ones((3,3),np.uint8))>3)&(roof>0)
    length = np.maximum(.001,np.hypot(dx,dz))
    nx,nz = dx/length,dz/length
    rows,cols = np.where(wall & (length>3))
    # Shift a high cell centre to its outer half-cell boundary.
    border = np.column_stack((cols+.5-.5*nx[rows,cols],rows+.5-.5*nz[rows,cols],
                              roof[rows,cols],nz[rows,cols],-nx[rows,cols],np.zeros(len(rows))))
    crest = np.zeros_like(roof)
    tx,tz = np.zeros_like(roof),np.zeros_like(roof)
    for x,z in [(3,0),(0,3),(2,2),(2,-2)]:
        a,b = [np.roll(roof,(s*z,s*x),axis=(0,1)) for s in [-1,1]]
        drop = np.minimum(roof-a,roof-b)
        good = (drop>np.maximum(.47,crest))&(np.maximum(roof-a,roof-b)<2.2)
        crest[good],tx[good],tz[good] = drop[good],-z/np.hypot(x,z),x/np.hypot(x,z)
    rows,cols = np.where((crest>0)&(cv.dilate(wall.astype('uint8'),np.ones((5,5),np.uint8))==0))
    ridges = np.column_stack((cols+.5,rows+.5,roof[rows,cols],tx[rows,cols],tz[rows,cols],np.ones(len(rows))))
    data = np.vstack([border,ridges])
    data = data[np.all((data[:,:2]>5)&(data[:,:2]<np.array(roof.shape[::-1])-5),axis=1)]
    data[:,:2] += origin
    return data


def visible(camera, size, layers):
    """Remove roof lines occulted by nearer buildings, terrain and trees."""
    x,z = np.floor(camera[:2]).astype(int)
    left,right = max(WEST,x-550), min(WEST+layers['roof'].shape[1],x+550)
    top,bottom = max(NORTH,z-550), min(NORTH+layers['roof'].shape[0],z+550)
    if not (left<=x<right and top<=z<bottom):
        return np.empty((0,6))
    window = np.s_[top-NORTH:bottom-NORTH,left-WEST:right-WEST]
    lines = roof_lines(layers['roof'][window]*.01,[left,top])
    uv,d = project(lines[:,:3],camera,size)
    lines = lines[(d>10)&(d<500)&np.all((uv>10)&(uv<np.array(size)-10),axis=1)]
    terrain = np.maximum.reduce([layers[k][window] for k in ('ground','roof','canopy')])*.01
    keep = []
    for group in range(0,len(lines),1200):
        xyz = lines[group:group+1200,:3]
        sample = xyz[:,None]+(camera[:3]-xyz)[:,None]*np.linspace(.016,.984,190)[None,:,None]
        ij = np.floor(sample[:,:,:2]-[left,top]).astype(int)
        level = terrain[ij[:,:,1],ij[:,:,0]]
        keep.append(~(level>sample[:,:,2]+.45).any(1))
    return lines[np.concatenate(keep)] if keep else lines


class Segments:
    """Nearest image line with compatible orientation, modulo 180 degrees."""
    def __init__(self,image):
        self.size = np.array(image.shape[1::-1])
        self.scale = 1280./self.size[0]
        grey = cv.resize(image,(1280,round(image.shape[0]*self.scale)))
        lines = cv.createLineSegmentDetector(cv.LSD_REFINE_STD).detect(grey)[0]
        if lines is None:
            raise ValueError('No linear structures')
        a,b = lines.reshape(-1,2,2).transpose(1,0,2)
        steps = np.ceil(np.linalg.norm(a-b,axis=1)/2).astype(int)
        steps[steps<6] = 0
        if steps.sum()<150:
            raise ValueError('Too few visible lines')
        ids = np.repeat(np.arange(len(a)),steps)
        offsets = np.arange(len(ids))-(np.cumsum(steps)-steps)[ids]
        self.xy = a[ids]+(b-a)[ids]*(offsets[:,None]+.5)/steps[ids,None]
        vec = (b-a)[ids]
        self.normal = vec[:,::-1]*[-1,1]/np.linalg.norm(vec,axis=1)[:,None]
        self.tree = cKDTree(self.key(self.xy,vec))

    @staticmethod
    def key(xy,vec):
        angle = 2*np.arctan2(vec[:,1],vec[:,0])
        return np.column_stack((xy,12*np.cos(angle),12*np.sin(angle)))

    def nearest(self,camera,lines,shift=(0,0)):
        centre = lines[:,:3]
        tangent = np.column_stack((lines[:,3:5],np.zeros(len(lines))))
        xy = project(centre,camera,self.size)[0]*self.scale
        delta = project(centre+tangent,camera,self.size)[0]*self.scale-xy
        dist,idx = self.tree.query(self.key(xy+shift,delta))
        return dist,self.xy[idx],self.normal[idx]

    def support(self,camera,lines):
        # Compare with deliberately misregistered projections on each side.
        value = []
        for offset in [(0,0),(24,0),(-24,0),(0,24),(0,-24)]:
            distances = self.nearest(camera,lines,offset)[0]
            value.append(np.exp(-.5*(distances/3.5)**2))
        baseline = np.mean(value[1:],axis=0)
        return np.array([[a[lines[:,5]==kind].mean() for a in [value[0],baseline]]
                         for kind in (0,1)])

    def refine(self,camera,lines):
        # Point-to-line ICP. Retain the lens prior when evidence is weak.
        pose = camera.copy()
        scale = np.array([3,3,2,.02,.02,.008,camera[-1]*.015])
        for radius in (13,10,8,7,6,6):
            dist,xy,normal = self.nearest(pose,lines)
            good = dist<radius
            if good.sum()<45:
                break
            def residual(delta):
                uv = project(lines[good,:3],pose+delta*scale,self.size)[0]*self.scale
                return np.r_[np.sum((uv-xy[good])*normal[good],axis=1),delta*5]
            fit = least_squares(residual,np.zeros(7),loss='soft_l1',f_scale=2,max_nfev=12)
            pose += fit.x*scale
        return pose


def consistent(camera, matches, size, limit):
    uv,d = project(matches[:,:3],camera,size)
    valid = (d>0)&(np.linalg.norm(uv-matches[:,3:5],axis=1)<limit)
    return matches[valid]


def polish(camera, matches, size, fixed=False):
    """Refine xyz, yaw, pitch and roll. A moving shot shares the same lens."""
    def error(v):
        return (project(matches[:,:3],params(v),size)[0]-matches[:,3:5]).ravel()
    def params(v):
        return np.r_[v,camera[-1]] if fixed else v
    result = least_squares(error,camera[:6] if fixed else camera,x_scale='jac',
                           loss='soft_l1', f_scale=size[0]/500, max_nfev=100)
    return params(result.x)


def propagate(images, ref, stations, pose, lines):
    """Bidirectional optical flow from a registered keyframe. The camera
    motion is fitted to projected 3D edges, never to a single homography."""
    from parallax import track
    size = images[0].shape[::-1]
    uv = project(lines[:,:3],pose,size)[0]
    # Spread the tracks across the frame and limit the cost on large surveys.
    _, ids = np.unique((uv/(size[0]/42)).astype(int),axis=0,return_index=True)
    if len(ids)<45:
        raise ValueError('Too few separate roof edges')
    tracks = track(images,uv[ids],21,ref=ref)
    poses = []
    for idx in stations:
        if idx==ref:
            poses.append(pose)
            continue
        uv = tracks[idx]
        good = np.isfinite(uv[:,0])
        if good.sum()<40:
            raise ValueError(f'Lost frame {idx}')
        pairs = np.column_stack((lines[ids[good],:3],uv[good]))
        fitted = polish(pose,pairs,size,fixed=True)
        ties = consistent(fitted,pairs,size,size[0]*.0045)
        if len(ties)<max(35,.40*len(pairs)) or np.any(np.ptp(ties[:,3:5],axis=0)<.30*np.array(size)):
            raise ValueError(f'Unstable camera motion in frame {idx}')
        poses.append(polish(fitted,ties,size,fixed=True))
    return np.array(poses)


def decode(path, start, step, count):
    if start<0 or step<1 or not 8<=count<=64:
        raise ValueError('Expected 8–64 samples, positive stride and nonnegative start')
    cap = cv.VideoCapture(str(path))
    if not cap.isOpened():
        raise ValueError('Cannot open video')
    images,anchor = [],None
    ref = max(1,count//8)
    try:
        if start:
            cap.set(cv.CAP_PROP_POS_FRAMES,start)
        for i in range((count-1)*step+1):
            if not cap.grab():
                raise ValueError('Choose a shorter continuous interval')
            if i%step:
                continue
            ok,frame = cap.retrieve()
            if not ok:
                raise ValueError('Cannot decode frame')
            if len(images)==ref:
                anchor = frame
            images.append(cv.cvtColor(frame,cv.COLOR_BGR2GRAY))
    finally:
        cap.release()
    return images,anchor,ref


def check_lines(segments,lines,pose):
    uv = project(lines[:,:3],pose,segments.size)[0]
    inside = np.all((uv>10)&(uv<segments.size-10),axis=1)
    group = lines[inside]
    if min(np.sum(group[:,5]==i) for i in (0,1))<40:
        raise ValueError('Insufficient silhouettes or ridges')
    score = segments.support(pose,group)
    return score,group


def locate(image, grey, layers, town, origin):
    candidates = search_frame(image,town,origin)
    if not len(candidates) or candidates[0,0]<.28:
        raise ValueError('No distinctive tiled roof pattern')
    edges = Segments(grey)
    possible = []
    visited = []
    for row in candidates:
        if row[0]<max(.28,candidates[0,0]-.055) or len(visited)>=4:
            break
        if any(np.linalg.norm(row[1:3]-p)<20 for p in visited):
            continue
        visited.append(row[1:3])
        initial = start_pose(row,layers['roof'],image.shape[1])
        if initial is None:
            continue
        pose,score = align_colour(initial,image,town,origin,layers,initial[2]-row[3])
        if score<.21:
            continue
        lines = visible(pose,edges.size,layers)
        if len(lines)<450:
            continue
        refined = edges.refine(pose,lines[1::2])
        try:
            test,_ = check_lines(edges,lines[::2],refined)
        except ValueError:
            continue
        gain = test[:,0]-test[:,1]
        if gain[0]>.065 and gain[1]>.018:
            possible.append((score+gain.sum(),refined,lines,score,test))
    possible.sort(key=lambda t:-t[0])
    if not possible:
        raise ValueError('No match confirmed by independent roof lines')
    if len(possible)>1 and possible[0][0]-possible[1][0]<.08:
        raise ValueError('Ambiguous neighbourhood')
    _,pose,lines,score,test = possible[0]
    return pose,lines,dict(colour=float(score),edgeTest=test.tolist(),hypotheses=len(visited))



def lonlat(camera):
    # Same local Web Mercator scale as cmc_ortho.mjs.
    lat = np.deg2rad(40.2091)
    metres = 6378137*np.cos(lat)
    north = np.arcsinh(np.tan(lat))-camera[1]/metres
    return [-8.4257+np.rad2deg(camera[0]/metres),np.rad2deg(np.arctan(np.sinh(north)))]


def register(path,start=0,step=10,count=28):
    images,anchor,ref = decode(path,start,step,count)
    stations = np.linspace(0,count-1,8).astype(int)
    town,origin = colour_atlas()
    layers = grids()
    pose,lines,confidence = locate(anchor,images[ref],layers,town,origin)
    poses = propagate(images,ref,stations,pose,lines)
    support = []
    for i,camera in zip(stations,poses):
        edges = Segments(images[i])
        score,_ = check_lines(edges,lines[::2],camera)
        if np.any(score[:,0]-score[:,1]<[.05,.012]):
            raise ValueError(f'Weak LiDAR support in frame {start+i*step}')
        support.append(score.tolist())
    return dict(frames=(start+stations*step).tolist(),size=list(anchor.shape[1::-1]),
                reference=start+step*ref,cameras=poses.tolist(),lonlat=[lonlat(p) for p in poses],
                confidence=confidence,support=support,
                baseline=float(np.linalg.norm(poses[-1,:3]-poses[0,:3])))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('video',type=Path)
    parser.add_argument('--start',type=int,default=0)
    parser.add_argument('--step',type=int,default=10)
    parser.add_argument('--count',type=int,default=28)
    args = parser.parse_args()
    CACHE.mkdir(exist_ok=True)
    target = CACHE/(args.video.stem+'.json')
    with args.video.open('rb') as stream:
        digest = hashlib.file_digest(stream,'sha256').hexdigest()
    try:
        report = dict(accepted=True,**register(args.video,args.start,args.step,args.count))
    except ValueError as exc:
        report = dict(accepted=False,reason=str(exc))
    report['sha256'] = digest
    target.write_text(json.dumps(report,indent=2,allow_nan=False),encoding='utf8')
    print(target)
    if not report['accepted']:
        parser.error(report['reason'])
    print('Camera path',report['cameras'][0],report['cameras'][-1],report['confidence'])


if __name__ == '__main__':
    main()
