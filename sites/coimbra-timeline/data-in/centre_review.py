"""Audit video parallax and catalogue candidate roofs without changing the map."""
import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree

from flight_location import CACHE, CMC, decode
from flight_review import preview
from lidar_roof_points import RoofCloud
from parallax import SIZE, rays, track, triangulate


def screen(geo, report):
    index = {f:i for i,f in enumerate(report['frames'])}
    centres = {}
    for feature in geo['features']:
        row = feature['properties']
        if 'seed' not in row:
            continue
        uv = np.array(row['pixels'])
        cameras = np.array([report['cameras'][index[f]] for f in row['frames']])
        offset = (np.array(SIZE)-report['size'])/2
        a, b = [rays(uv[i]+offset,cameras[i]) for i in [0,-1]]
        angle = np.degrees(np.arccos(np.clip(a@b,-1,1)))
        if len(uv)>=3 and angle>=3:
            centres[row['seed']] = [row['frames'][0],row['frames'][-1],len(uv),round(float(angle),2)]
    return centres


def measurements(path, shot, report):
    # Marked front tops at frame 400, from left to right. Height is absolute.
    names = ['box1','box2','box3','gable1','gable2','gable3','gable4','stack']
    pixels = [[98,370],[235,338],[338,315],[912,464],[974,457],[1030,450],[1101,442],[1009,434]]
    if report['reference']!=400 or report['size']!=[1280,720]:
        raise ValueError('Different keyframe for the dormers')
    start = shot['frame']-shot['step']*shot['ref']
    images, _, _ = decode(path,start,shot['step'],shot['count'])
    stations = (np.array(report['frames'])-start)//shot['step']
    tracks = track(images,np.array(pixels),17,ref=shot['ref'])[stations]
    cameras = np.array(report['cameras'])
    # parallax.triangulate uses a centred 2560 x 1440 sensor. Translate the
    # origin only, keeping the native focal length and errors in source pixels.
    offset = (np.array(SIZE)-report['size'])/2
    cloud = RoofCloud().window([-315,-65,-255,-15])
    tree = cKDTree(cloud[:,:2])
    values = {}
    for name, uv, trace in zip(names,pixels,tracks.transpose(1,0,2)):
        ok = np.isfinite(trace).all(1)
        if ok.sum()<4:
            continue
        xyz, angle, error = triangulate(trace[ok,None,:]+offset,cameras[ok])
        if angle[0]<3 or error[0]>2:
            continue
        p = xyz[0]
        near = cloud[tree.query_ball_point(p[:2],.8)]
        high = np.percentile(near[:,2],95) if len(near) else None
        values[name] = dict(pixel=uv,xyz=p.round(2).tolist(),views=int(ok.sum()),
                            angle=round(float(angle[0]),2),rms=round(float(error[0]),2),
                            returns=len(near),p95=round(float(high),2) if high is not None else None)
    return values


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--preview',action='store_true')
    parser.add_argument('--folder',type=Path,default=CMC/'flights')
    parser.add_argument('--output',type=Path,default=CACHE/'centre-review.json')
    args = parser.parse_args()
    shots = json.loads(Path(__file__).with_name('centre-flights.json').read_bytes())
    all_roofs, candidates, data = set(),set(),{}
    for name,shot in shots.items():
        path = args.folder/(name+'.mp4')
        report = json.loads((CACHE/(name+'.json')).read_bytes())
        with path.open('rb') as stream:
            digest = hashlib.file_digest(stream,'sha256').hexdigest()
        if not report.get('accepted') or report['sha256']!=digest:
            raise ValueError(f'No valid camera solution for {name}')
        geo = json.loads((CACHE/(name+'.geojson')).read_bytes())
        if geo['features'][0]['geometry']['coordinates'] != report['lonlat']:
            raise ValueError(f'Stale coverage file for {name}')
        ids = {f['properties']['seed'] for f in geo['features'] if 'seed' in f['properties']}
        chosen = screen(geo,report)
        all_roofs.update(ids)
        candidates.update(chosen)
        row = dict(url=shot['url'],sha256=digest,frames=report['frames'],size=report['size'],
                   cameras=np.array(report['cameras']).round(8).tolist(),
                   baseline=round(report['baseline'],2),visible=sorted(ids),candidates=chosen,
                   minimumGain=(-np.diff(report['support'],axis=2)).min(axis=0).ravel().round(4).tolist())
        if name=='move':
            row['observations'] = measurements(path,shot,report)
        data[name] = row
        print(name,len(ids),len(chosen),flush=True)
        if args.preview:
            preview(path,report)
    output = dict(visible=len(all_roofs),candidates=len(candidates),flights=data)
    args.output.write_text(json.dumps(output,allow_nan=False,indent=2),encoding='utf8')
    print('Distinct roofs',len(all_roofs),len(candidates))


if __name__ == '__main__':
    main()
