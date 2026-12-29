"""Triangulate texture corners in the registered Coimbra flights, in native pixels."""
import hashlib
import json
from pathlib import Path

import cv2 as cv
import numpy as np

from flight_location import CMC, decode
from parallax import SIZE, track, triangulate

REVIEW = Path(__file__).resolve().parents[1]/'review'
OUT = CMC/'video-roofs'


def solve(traces, cameras, size):
    """Group by valid views. Do not reconnect lost tracks across occlusions."""
    mask = np.isfinite(traces).all(axis=2)
    result = []
    offset = (np.array(SIZE)-size)*.5
    for visible in np.unique(mask.T,axis=0):
        if visible.sum()<4:
            continue
        ids = np.where((mask==visible[:,None]).all(0))[0]
        xyz,angle,rms = triangulate(traces[visible][:,ids]+offset,cameras[visible])
        keep = (angle>=3)&(rms<=2)&np.isfinite(xyz).all(1)&(xyz[:,2]>0)&(xyz[:,2]<240)
        result.append(np.column_stack((xyz,angle,rms,mask[:,ids].sum(0),ids))[keep])
    return np.vstack(result) if result else np.empty((0,7))


def extract(name, flight, spec):
    clip = CMC/'flights'/(name+'.mp4')
    with clip.open('rb') as stream:
        if hashlib.file_digest(stream,'sha256').hexdigest()!=flight['sha256']:
            raise ValueError(f'Unexpected video for {name}')
    start = spec['frame']-spec['step']*spec['ref']
    images,_,_ = decode(clip,start,spec['step'],spec['count'])
    frames = np.asarray(flight['frames'])
    indices,remainder = np.divmod(frames-start,spec['step'])
    if remainder.any() or min(indices)<0 or max(indices)>=len(images):
        raise ValueError('Camera and video frame mismatch')
    cameras = np.array(flight['cameras'])
    points = []
    for anchor in (1,4,6):
        ref = indices[anchor]
        source = images[ref]
        corners = cv.goodFeaturesToTrack(source,24000,.002,3,blockSize=4)
        if corners is None:
            continue
        uv = corners[:,0]
        traces = track(images,uv,13,ref=ref)[indices]
        rows = solve(traces,cameras,flight['size'])
        points.append(np.column_stack((rows[:,:6],np.full(len(rows),anchor),uv[rows[:,6].astype(int)])))
        print(name,anchor,len(uv),len(rows),flush=True)
    if not points:
        raise ValueError('No corners to track')
    np.savez_compressed(OUT/(name+'.npz'),points=np.vstack(points),cameras=cameras,
                        frames=frames,sha256=flight['sha256'])


if __name__=='__main__':
    OUT.mkdir(exist_ok=True)
    specs = json.loads(Path(__file__).with_name('centre-flights.json').read_bytes())
    for name,flight in json.loads((REVIEW/'centre-flights.json').read_bytes())['flights'].items():
        if flight['candidates']:
            extract(name,flight,specs[name])
