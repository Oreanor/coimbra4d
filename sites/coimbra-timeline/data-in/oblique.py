"""Cross-check oblique observations against DGT roof returns. Coordinates
are x east, z south, elevation in metres and original image pixels u,v.
Photographs stay in the local cache. No automatic transfer to another date.
"""
import argparse
import gzip
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np
from scipy.optimize import least_squares


def project(p,params,size):
    cx,cz,h,a,b,roll,f=params
    x,z,y=np.moveaxis(np.asarray(p)-[cx,cz,h],-1,0)
    u=np.cos(a)*x+np.sin(a)*z
    depth=np.sin(a)*x-np.cos(a)*z
    v=-depth*np.sin(b)-y*np.cos(b)
    d=depth*np.cos(b)-y*np.sin(b)
    q=np.stack([u*np.cos(roll)-v*np.sin(roll),v*np.cos(roll)+u*np.sin(roll)],-1)
    return np.asarray(size)*.5+q*f/np.maximum(d[...,None],.01),d


def solve(controls,size,guess):
    rows=np.asarray(controls,float)
    if (rows.ndim!=2 or len(rows)<8 or rows.shape[1]!=5 or not np.isfinite(rows).all()
            or np.linalg.matrix_rank(rows[:,:3]-rows[:,:3].mean(0))<3):
        raise ValueError('Need distributed roof and facade anchors')
    def residual(params):
        return (project(rows[:,:3],params,size)[0]-rows[:,3:]).ravel()
    result=least_squares(residual,guess,x_scale='jac',loss='soft_l1',f_scale=4,max_nfev=1500)
    if not result.success or result.x[-1]<=0 or np.min(project(rows[:,:3],result.x,size)[1])<=0:
        raise ValueError('Invalid camera')
    return result.x,residual(result.x).reshape(-1,2)


ROOT=Path(__file__).resolve().parents[3]
CMC=ROOT/'node_modules/.cache/coimbra-lidar/cmc'
WORK=CMC/'oblique'


def calibrate(source):
    rows=np.asarray(source['controls'])
    size=source['size']
    params,err=solve(rows,size,source['guess'])
    # Turn each control into a test point in turn. No target top is a control.
    held=[]
    for i,r in enumerate(rows):
        fit,_=solve(np.delete(rows,i,axis=0),size,params)
        held.append(np.linalg.norm(project(r[:3],fit,size)[0]-r[3:]))
    if np.median(held)>8 or np.max(held)>25:
        raise ValueError('Check camera placement and ties')
    return params,dict(median=float(np.median(np.linalg.norm(err,axis=1))),
                       omittedMedian=float(np.median(held)),omittedMax=float(np.max(held)))


def height(base,foot,tip,params,size):
    """Measure a vertical segment relative to its own observed base.
    An absolute offset of the roof in the ortho must not become height."""
    observed=np.asarray([foot,tip],float)
    if not np.isfinite(observed).all() or np.any(observed<0) or np.any(observed>=size):
        return
    start,d=project(base,params,size)
    if d<=0 or not np.isfinite(start).all() or np.any(start<0) or np.any(start>=size):
        return
    step=project(np.asarray(base)+[0,0,1],params,size)[0]-start
    scale=np.linalg.norm(step)
    v=np.asarray(tip)-foot
    if scale<6 or v[1]>=0 or np.linalg.norm(v)<10:
        return
    def error(h):
        return project(base+np.array([0,0,h[0]]),params,size)[0]-start-v
    result=least_squares(error,[1.],bounds=(.05,8.))
    if (np.linalg.norm(result.fun)>3 or result.active_mask[0]
            or project(np.asarray(base)+[0,0,result.x[0]],params,size)[1]<=0):
        return
    return float(result.x[0]),float(scale),float(np.linalg.norm(start-foot))


def measure(source,params,cloud):
    details=[]
    for name,base,foot,tip,radius in source['observations']:
        result=height(base,foot,tip,params,source['size'])
        if result is None:
            continue
        h,scale,offset=result
        x,z,y=base
        points=cloud.window([x-radius,z-radius,x+radius,z+radius])
        points=points[np.linalg.norm(points[:,:2]-[x,z],axis=1)<=radius]
        upper=points[points[:,2]>y+.45,2]
        if len(upper)<2:
            continue
        top=np.percentile(upper,80)
        hits=np.sum(np.abs(upper-top)<.22)
        details.append(dict(name=name,at=base,photo=round(h,3),laser=round(float(top-y),3),
                            hits=int(hits),offset=round(offset,2),scale=round(scale,2),
                            agrees=bool(hits>=2 and offset<=max(8,scale*.7) and abs(y+h-top)<.42)))
    return details


def coverage(source,params):
    from lidar_grid import grids, WEST, NORTH
    layers=grids()
    def sample(xz,key):
        x,z=np.floor(xz).astype(int).T
        return layers[key][z-NORTH,x-WEST]*.01
    records=json.loads(gzip.decompress((CMC/'local/alignment.json.gz').read_bytes()))['records']
    counts={}
    inspect=[]
    for r in records:
        centre=np.mean(r['ring'],axis=0)
        base=sample(centre,'roof')
        if not base:
            key='noCentreReturn'
        else:
            p=np.r_[centre,base+1.]
            xy,d=project(p,params,source['size'])
            if d<=0 or np.any(xy<0) or np.any(xy>=source['size']):
                key='outside'
            elif np.linalg.norm(project(p+[0,0,1],params,source['size'])[0]-xy)<6:
                key='tooSmall'
            else:
                ray=p+np.linspace(.025,.975,130)[:,None]*(params[:3]-p)
                obstacle=np.maximum.reduce([sample(ray[:,:2],k) for k in ('ground','roof','canopy')])
                key='blocked' if np.any(obstacle>ray[:,2]+.35) else 'inspect'
                if key=='inspect':
                    inspect.append(dict(seed=r['seed'],uv=xy.round(1).tolist()))
        counts[key]=counts.get(key,0)+1
    return counts,inspect


def combine(details,labels,required):
    pairs=[(m['photo'],m['laser']) for m in details if m['name'] in labels and m['agrees']]
    if len(pairs)<required:
        raise ValueError(f'Too few observations for {labels}')
    return round(float(np.median(np.mean(pairs,axis=1))),1)


def write_survey(details,cloud):
    # Physics local axes and floor are fixed by the present monument record.
    p=cloud.window([80,130,205,252])
    a=np.deg2rad(353.5)
    x,z=((p[:,:2]-[134.3,143.3])@np.array([[-np.cos(a),np.sin(a)],[-np.sin(a),-np.cos(a)]])).T
    def roof(mask):
        hits=p[mask,2]-100
        if len(hits)<8:
            raise ValueError('Unmeasured service roof')
        return round(float(np.percentile(hits,90)),1)
    heights=dict(outlet=combine(details,{'physics-SW','physics-SE'},6),
                 dormer=combine(details,{'jeronimo-south'},4),
                 chimney=combine(details,{'jeronimo-flue'},1),
                 westRoom=roof((abs(x-34.5)<4.0)&(abs(z+81)<5.9)),
                 eastRoom=roof((abs(x+35.9)<1.9)&(abs(z+73.3)<1.9)),
                 southRidge=roof((abs(x)<26)&(abs(z+80.8)<.55)),
                 northRidge=roof((abs(x)<26)&(abs(z+17.4)<.55)))
    output=ROOT/'lib/town/monuments/altaSurvey.ts'
    output.write_text('// Generated by oblique.py --emit. See sites/coimbra-timeline/review/oblique.md.\n'
                      'export const altaSurvey = '+json.dumps(heights,indent=2)+' as const;\n',encoding='utf8')
    print(heights)


def main():
    from lidar_roof_points import RoofCloud
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source',type=Path,nargs='?',default=Path(__file__).with_name('oblique-alta.json'))
    parser.add_argument('--emit',action='store_true',help='write the approved Alta measurements')
    args=parser.parse_args()
    source=json.loads(args.source.read_text(encoding='utf8'))
    if any(source[k] in ('','.','..') or Path(source[k]).name!=source[k] for k in ('id','file')):
        parser.error('Expected local file names')
    image_path=WORK/source['file']
    if args.emit and (hashlib.sha256(args.source.read_text(encoding='utf8').encode()).hexdigest()!=
            '710080e339baff7c1623d5b9526bc8b7bcea4585118f51ee3af331e48a225bd0' or
            hashlib.sha256(image_path.read_bytes()).hexdigest()!=
            '0654b9675427c929bc3a750cca548473c3791841c6d3fc62bf374b84124ea642'):
        parser.error('Review new source and annotations before publishing')
    image=Image.open(image_path).convert('RGB')
    if list(image.size)!=source['size']:
        raise ValueError('Use the original, uncropped frame')
    params,err=calibrate(source)
    cloud=RoofCloud()
    details=measure(source,params,cloud)
    extent,inspect=coverage(source,params)
    print(err,extent)
    for m in details:
        print(m['name'],m['photo'],m['laser'],m['hits'],m['offset'],m['agrees'])
    report=dict(params=params.tolist(),residual=err,coverage=extent,inspect=inspect,measurements=details)
    (WORK/(source['id']+'.json')).write_text(json.dumps(report,indent=2),encoding='utf8')
    draw=ImageDraw.Draw(image)
    for row in source['controls']:
        u,v=row[-2:]
        draw.ellipse((u-5,v-5,u+5,v+5),outline='#ffff55',width=2)
        draw.line([(u,v),tuple(project(row[:3],params,image.size)[0])],fill='#ffff55',width=2)
    for name,base,foot,tip,radius in source['observations']:
        draw.line([tuple(foot),tuple(tip)],fill='#44eaff',width=2)
    image.save(WORK/(source['id']+'-check.jpg'),quality=94)
    if args.emit:
        write_survey(details,cloud)


if __name__=='__main__':
    main()
