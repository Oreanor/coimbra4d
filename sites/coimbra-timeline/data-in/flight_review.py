"""Audit an accepted automatic solution without using control points to fit it."""
import argparse
import gzip
import hashlib
import json
from pathlib import Path

import cv2 as cv
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

from flight_location import CACHE, grids, lonlat, project, visible
from oblique import CMC, coverage


def geography(report):
    """Project the existing roof register. A centre is only a screening point."""
    cameras = np.array(report['cameras'])
    size = report['size']
    features = [dict(type='Feature',geometry=dict(type='LineString',coordinates=report['lonlat']),
                     properties=dict(frames=report['frames']))]
    for c,frame,xy in zip(cameras,report['frames'],report['lonlat']):
        features.append(dict(type='Feature',geometry=dict(type='Point',coordinates=xy),
                             properties=dict(frame=frame,altitude=c[2])))
    records = json.loads(gzip.decompress((CMC/'local/alignment.json.gz').read_bytes()))['records']
    rings = {r['seed']:r['ring'] for r in records}
    hits = {}
    for j,c in enumerate(cameras):
        for item in coverage({'size':size},c)[1]:
            hits.setdefault(item['seed'],[]).append((j,item['uv']))
    for seed,views in hits.items():
        centre = np.mean(rings[seed],axis=0)
        features.append(dict(type='Feature',geometry=dict(type='Point',coordinates=lonlat(centre)),
                             properties=dict(seed=seed,frames=[report['frames'][i] for i,_ in views],
                                             pixels=[uv for _,uv in views])))
    return dict(type='FeatureCollection',features=features)


def validation(report):
    if report['sha256']!='c00d01c5e064b6c3b4403eb283fb9c6b0d7219a663681cf6a4bed64da68d3499':
        raise ValueError('The manual check is for the Alta clip only')
    source = json.loads(Path(__file__).with_name('oblique-alta.json').read_bytes())
    ties = np.array(source['controls'])
    frame = report['frames'].index(30)
    size = report['size']
    pixels = (ties[:,3:]+.5)*np.array(size)/source['size']-.5
    error = np.linalg.norm(project(ties[:,:3],report['cameras'][frame],size)[0]-pixels,axis=1)
    print(len(error),'withheld controls, median and max pixels:',np.median(error),error.max())
    print('Per control:',error.round(2))


def font(size):
    for name in ['segoeui.ttf','DejaVuSans.ttf']:
        try:
            return ImageFont.truetype(name,size)
        except OSError:
            pass
    return ImageFont.load_default()


def preview(path,report):
    cap = cv.VideoCapture(str(path))
    layers = grids()
    sheet = Image.new('RGB',(1408,942),'#f2f5f4')
    draw = ImageDraw.Draw(sheet)
    title = 'Привязка по ориентирам и LiDAR' if report.get('assisted') else 'Автоматическая привязка пролёта'
    draw.text((22,12),'Коимбра    /    '+title,fill='#122c32',font=font(31))
    for k,(label,colour) in enumerate([('Края зданий','#00c9ec'),('Коньки','#ffb900')]):
        x = 915+235*k
        draw.line((x,38,x+28,38),fill=colour,width=6)
        draw.text((x+40,19),label,fill='#122c32',font=font(23))
    first = 0 if report.get('assisted') else report['frames'].index(report['reference'])
    for j,index in enumerate([first,-1]):
        frame = report['frames'][index]
        camera = np.array(report['cameras'][index])
        cap.set(cv.CAP_PROP_POS_FRAMES,frame)
        ok,photo = cap.read()
        if not ok:
            raise ValueError('Missing preview frame')
        lines = visible(camera,report['size'],layers)
        uv = project(lines[:,:3],camera,report['size'])[0]
        other = lines[:,:3].copy()
        other[:,:2] += lines[:,3:5]*.52
        delta = project(other,camera,report['size'])[0]-uv
        # Show all projected edges, including disagreement with the image.
        left = ImageOps.pad(Image.fromarray(cv.cvtColor(photo,cv.COLOR_BGR2RGB)),(680,383))
        sheet.paste(left,(18,79+424*j))
        overlay = photo.copy()
        for ridge in [0,1]:
            color = (245,232,0) if not ridge else (0,200,255)
            for a,b in zip(uv[lines[:,5]==ridge],delta[lines[:,5]==ridge]):
                cv.line(overlay,tuple(np.rint(a-b).astype(int)),tuple(np.rint(a+b).astype(int)),color,
                        max(2,round(photo.shape[1]/860)),cv.LINE_AA)
        blend = cv.addWeighted(overlay,.86,photo,.14,0)
        right = ImageOps.pad(Image.fromarray(cv.cvtColor(blend,cv.COLOR_BGR2RGB)),(680,383))
        sheet.paste(right,(710,79+424*j))
        draw.text((20,462+424*j),f'Кадр {frame}    /    Высота камеры по модели {camera[2]:.1f} м над уровнем моря',
                  fill='#193a39',font=font(19))
    cap.release()
    credit = report.get('credit','ed1toR / Pexels')
    draw.text((712,897),credit+'   •   DGT Portugal 3D (CC BY 4.0)   •   CMC 2024',fill='#193a39',font=font(18))
    sheet.save(CACHE/(path.stem+'-check.jpg'),quality=96)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('video',type=Path)
    parser.add_argument('--check-alta',action='store_true')
    args = parser.parse_args()
    path = args.video
    report = json.loads((CACHE/(path.stem+'.json')).read_bytes())
    with path.open('rb') as stream:
        if not report['accepted'] or report['sha256']!=hashlib.file_digest(stream,'sha256').hexdigest():
            parser.error('No accepted poses for this video')
    if args.check_alta:
        validation(report)
    preview(path,report)
    geo = geography(report)
    print(len(geo['features'])-len(report['frames'])-1,'candidate centres')
    (CACHE/(path.stem+'.geojson')).write_text(json.dumps(geo,allow_nan=False),encoding='utf8')


if __name__ == '__main__':
    main()
