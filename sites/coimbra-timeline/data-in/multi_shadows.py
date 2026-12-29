"""Co-register independent ortho surveys in the 2024 roof frame, in metres."""
import argparse
from collections import Counter
import json
from pathlib import Path
import numpy as np
from scipy import ndimage as ndi
from scipy.signal import fftconvolve
import shapely as geo
from local_roofs import CentreAtlas
from roof_shadows import CMC, inputs, read, save, levels, prepare
from roof_silhouettes import cast, proposals, support, skirts

WORK=CMC/'multi'
BASE=CMC/'silhouette/fresh/today/town.json.gz'
YEARS=(2024,2021,2025,2018)


def atlas(year):
    folder=CMC if year==2024 else CMC/str(year)
    cells=json.loads((CMC/'centre.json').read_text())['cells']
    return CentreAtlas(cells,folder,23 if year==2024 else 75)


def detail(photo,sigma):
    # Remove exposure, broad highlights and low frequency shade. Clipping
    # stops a single strong shadow edge from dominating the registration.
    lum,red=photo.image.transpose(2,0,1).astype('f')
    smooth=ndi.gaussian_filter(lum+.32*red,sigma)
    return np.clip(smooth-ndi.gaussian_filter(smooth,6),-39,39)


def register(a,b,poly,coarse=False,exclude=()):
    """Masked normalized correlation. The displacement is measured from
    the current ortho, independently of any candidate shadow projection."""
    sigma=1.35 if coarse else .85
    ref=detail(a,sigma)
    other=detail(b,sigma)
    y,x=np.indices(ref.shape)
    x,z=(x-a.origin[0])/10,(y-a.origin[1])/10
    mask=geo.contains_xy(poly.buffer(.35),x,z)
    for cap in exclude:
        mask&=~geo.contains_xy(cap.buffer(.65),x,z)
    if mask.sum()<400:
        return
    weight=mask.astype('f')
    norm=np.linalg.norm(ref*weight)
    if norm<3*np.sqrt(mask.sum()):
        return
    def corr(template,search):
        return fftconvolve(search,template[::-1,::-1],mode='valid')
    scores=corr(ref*weight,other)/norm/np.sqrt(np.maximum(1,corr(weight,other*other)))
    row,col=np.unravel_index(scores.argmax(),scores.shape)
    if min(row,col,scores.shape[0]-1-row,scores.shape[1]-1-col)<1:
        return
    best=scores[row,col]
    def offset(u,v):
        return np.clip(.5*(v-u)/max(1e-6,2*best-u-v),-.5,.5)
    delta=np.array([col+offset(scores[row,col-1],scores[row,col+1]),
                    row+offset(scores[row-1,col],scores[row+1,col])])+a.origin-b.origin
    yy,xx=np.indices(scores.shape)
    second=scores[(xx-col)**2+(yy-row)**2>=7**2].max()
    return dict(delta=(delta/10).round(3).tolist(),score=round(float(best),3),
                margin=round(float(best-second),3))


def match(records,houses,ref,year):
    other=atlas(year)
    reports=[]
    for r in records:
        seed=r['seed']
        ring=np.asarray(r['ring'])
        a,b=ref.crop(ring),other.crop(ring)
        if a is None or b is None:
            continue
        model=houses.get(seed,{}).get('lidar',{}).get('compound',{})
        caps=[geo.Polygon(np.asarray(c['ring'])-ring[0]) for c in model.get('caps',[])]
        a.origin+=np.asarray(r['shift'])*10
        result=register(a,b,geo.Polygon(ring-ring[0]),year!=2021,caps)
        if result:
            reports.append(dict(seed=seed,**result))
    save(WORK/f'{year}.json.gz',reports)
    print(year,len(reports),np.percentile([m['score'] for m in reports],[10,50,90]),flush=True)


def views(records,year):
    if year==2024:
        return {r['seed']:r for r in records}
    matches={m['seed']:m for m in read(WORK/f'{year}.json.gz')}
    out={}
    for r in records:
        m=matches.get(r['seed'])
        if not m or m['score']<.38 or m['margin']<.075:
            continue
        shift=(np.asarray(r['shift'])+m['delta']).round(4).tolist()
        out[r['seed']]=dict(r,shift=shift,alignment=m)
    return out


def evidence(xy,photo):
    brightness=photo.sample(xy)[:,0]
    level=np.percentile(brightness,72)
    # Normalize locally for the lower contrast and blur of DGT mosaics.
    spread=np.clip(level-np.percentile(brightness,6),34,125)
    return np.clip(((level-brightness)/spread-.25)*1.6,0,1)


def solar_votes(xy,shade,ring,plane,top,rise,angles,slopes):
    """Sweep a ray back from each pixel to the cap. The steepest ray
    touching an edge gives the limiting sun altitude for this pixel.
    Integrate all lower altitudes by a cumulative histogram."""
    points=ring
    pairs=[[0,1],[1,2],[2,3],[3,0]]
    if rise:
        points=np.vstack([ring,(ring[0]+ring[3])/2,(ring[1]+ring[2])/2])
        pairs=[[0,1],[1,5],[5,2],[2,3],[3,4],[4,0],[4,5]]
    i,j=np.array(pairs).T
    h=points@(top[:2]-plane[:2])+top[2]-plane[2]
    h[4:]+=rise
    out=np.zeros((len(angles),len(slopes)))
    for k,a in enumerate(np.deg2rad(angles)):
        d=np.array([np.cos(a),np.sin(a)])
        n=np.array([-d[1],d[0]])
        v=points@n
        sel=np.flatnonzero((xy@n>v.min())&(xy@n<v.max())&(xy@d>(ring@d).min()))
        dv=v[j]-v[i]
        t=((xy[sel]@n)[:,None]-v[i])/np.where(abs(dv)<1e-8,1e-8,dv)
        u=points@d
        dist=(xy[sel]@d)[:,None]-u[i]-t*(u[j]-u[i])
        limit=(h[i]+t*(h[j]-h[i]))/np.maximum(dist,1.e-6)-d@plane[:2]
        limit=np.where((t>=0)&(t<=1)&(dist>0)&(abs(dv)>1e-8),limit,-1).max(1)
        bins=np.searchsorted(slopes,limit,side='right')
        def accumulate(weights):
            counts=np.bincount(bins,weights=weights,minlength=len(slopes)+1)
            return np.cumsum(counts[::-1])[-2::-1]
        inside=accumulate(None)
        signal=accumulate(shade[sel])
        # Normalize by projected area, so long arbitrary shadows do not win.
        out[k]=np.where((inside>=12)&(slopes+d@plane[:2]>.18),
                        (signal-inside*.38)/np.sqrt(inside+6),0)
    return out


def estimate(rows,houses,other):
    angles=np.arange(-204,58,4)
    slopes=np.arange(.50,3.41,.10)
    votes=[]
    for seed,r in rows.items():
        h=houses.get(seed,{})
        model=h.get('lidar',{}).get('compound',{})
        if not model.get('caps') or h['outline']!=r['ring']:
            continue
        origin=np.asarray(r['ring'][0])
        poly=geo.Polygon(np.asarray(r['ring'])-origin)
        photo=other.crop(r['ring'])
        photo.origin+=10*np.array(r['shift'])
        for idx,c in enumerate(model['caps']):
            if c.get('inferred') or len(c['ring'])!=4:
                continue
            ring=np.array(c['ring'])-origin
            _,owner=levels(model,ring)
            if np.ptp(owner):
                continue
            plane=np.asarray(model['slopes'][owner[0]])
            grid=np.arange(-35,36)*.1
            xy=np.stack(np.meshgrid(grid,grid),axis=-1).reshape(-1,2)+ring.mean(0)
            valid=geo.contains_xy(poly,*xy.T)&(levels(model,xy)[1]==owner[0])
            for neighbour in model['caps']:
                mask=geo.Polygon(np.asarray(neighbour['ring'])-origin).buffer(.07)
                valid&=~geo.contains_xy(mask,*xy.T)
            xy=xy[valid]
            if len(xy)<500:
                continue
            shade=evidence(xy,photo)
            v=solar_votes(xy,shade,ring,plane,np.array(c['plane']),
                          c.get('gable',0),angles,slopes)
            if v.max()>=1.15:
                votes.append((seed,idx,'stack' if c.get('chimney') else 'other',v))
    return angles,slopes,votes


def lighting(records,houses,year):
    matched=views(records,year)
    angles,slopes,votes=estimate(matched,houses,atlas(year))
    seeds=sorted({s for s,i,k,v in votes})
    if len(seeds)<7:
        raise ValueError(f'Unsupported lighting in {year}')
    bank=np.array([np.mean([v/max(2,v.max()) for s,i,k,v in votes if s==seed],0)
                   for seed in seeds])
    def peak(samples):
        surface=ndi.gaussian_filter(samples.mean(0),(.9,.8))
        i,j=np.unravel_index(surface.argmax(),surface.shape)
        if i in (0,len(angles)-1) or j in (0,len(slopes)-1) or surface[i,j]<.25:
            raise ValueError(f'Weak solar calibration {year}')
        return int(angles[i]),round(float(slopes[j]),2)
    sun=peak(bank)
    omit={str(s):peak(np.delete(bank,i,axis=0)) for i,s in enumerate(seeds)}
    if any(abs(a-sun[0])>12 or abs(t-sun[1])>.3 for a,t in omit.values()):
        raise ValueError(f'Unstable lighting in {year}')
    print(year,len(matched),'reference houses',len(seeds),sun,Counter(omit.values()),flush=True)
    save(WORK/f'light-{year}.json.gz',dict(default=sun,omit=omit))


def distinct(sun,other):
    # Minimum angular and horizontal separation per metre of vertical rise.
    a,b=np.deg2rad([sun[0],other[0]])
    delta=np.hypot(np.cos(a)/sun[1]-np.cos(b)/other[1],np.sin(a)/sun[1]-np.sin(b)/other[1])
    return np.cos(a-b)<np.cos(np.deg2rad(10)) and delta>.20


def balanced(views):
    # Collapse near-parallel 2021/2025 observations into one lighting group.
    groups=[]
    for y,v in views.items():
        group=next((g for g in groups if any(not distinct(views[k]['sun'],v['sun']) for k in g)),None)
        if group is None:
            groups.append([y])
        else:
            group.append(y)
    return {y:1/(len(groups)*len(g)) for g in groups for y in g}


def target(photo,xy,baseline):
    # The same valid pixels score every hypothesis. Reject clipped shadows.
    sel=geo.contains_xy(baseline.buffer(.72),*xy.T)
    sample=xy[sel]
    if len(sample)<70:
        return
    dark=evidence(sample,photo)
    if dark.sum()<12 or np.percentile(photo.sample(sample)[:,0],80)<95:
        return
    def iou(shape):
        if not shape or shape.geom_type!='Polygon':
            return 0.
        mask=geo.contains_xy(shape,*sample.T)
        if mask.sum()<12 or mask.sum()<.79*shape.area*100:
            return 0.
        union=mask.sum()+dark[~mask].sum()
        return float(dark[mask].sum()/union)
    return iou


def reconcile(model,idx,origin,poly,pts,images):
    c=model['caps'][idx]
    ring=np.array(c['ring'])-origin
    top=np.array(c['plane'],dtype=float)
    rise=c.get('gable',0)
    _,owner=levels(model,ring)
    if len(ring)!=4 or np.ptp(owner):
        return
    plane=np.array(model['slopes'][owner[0]])
    kind='window' if c.get('dormer') else 'stack' if c.get('chimney') else 'block'
    mid=ring.mean(0)
    height=float(mid@(top[:2]-plane[:2])+top[2]-plane[2])
    others=[geo.Polygon(np.asarray(t['ring'])-origin) for t in model['caps'] if t is not c]
    grid=np.arange(-55,56)*.1
    xy=np.stack(np.meshgrid(grid,grid),axis=-1).reshape(-1,2)+mid
    valid=geo.contains_xy(poly,*xy.T)&(levels(model,xy)[1]==owner[0])
    for shape in others:
        valid&=~geo.contains_xy(shape,*xy.T)
    xy=xy[valid]
    seen={}
    for year,(photo,sun,shift) in images.items():
        shade=cast(ring,plane,top,rise,sun)
        if not shade or shade.area<.17 or shade.geom_type!='Polygon':
            continue
        overlap=target(photo,xy,shade)
        if overlap is None:
            continue
        initial=overlap(shade)
        if initial<.19:
            continue
        seen[year]=dict(sun=sun,shift=shift,before=initial,score=overlap)
    def summary():
        return {str(y):{k:v for k,v in m.items() if k!='score'} for y,m in seen.items()}
    row=dict(index=idx,kind=kind,height=round(height,3),inferred=bool(c.get('inferred')),views=summary())
    if 2024 not in seen or len(seen)<2:
        return row
    weights=balanced(seen)
    if max(weights.values())>.51 or not any(distinct(seen[2024]['sun'],m['sun']) for m in seen.values()):
        return row
    def scores(corners,lid,peak):
        return {y:m['score'](cast(corners,plane,lid,peak,m['sun'])) for y,m in seen.items()}
    def mean(values):
        return sum(values[y]*w for y,w in weights.items())
    # Absolute height grid. The search region and the visibility gate
    # still depend on the existing cap, so this is not a blind benchmark.
    heights=np.arange(.35,3.41,.05)
    curve=[scores(ring,top+[0,0,z-height],rise) for z in heights]
    solo=np.array([v[2024] for v in curve])
    joint=np.array([mean(v) for v in curve])
    def best(values):
        return round(float(heights[np.argmax(values)]),3)
    row.update(single=best(solo),joint=best(joint))
    for y,m in seen.items():
        row['views'][str(y)]['estimate']=best([v[y] for v in curve])
    ground,_=levels(model,pts[:,:2])
    hits,bad,residual=support(pts,ground,ring,top,rise)
    before={y:m['before'] for y,m in seen.items()}
    options=list(proposals(ring,top,rise,kind))
    options.extend(('height',ring,top+[0,0,z-height],rise) for z in heights if .09<abs(z-height)<.46)
    safe=poly.buffer(-.15)
    candidates=[]
    for mode,corners,lid,peak in options:
        if mode=='coping':
            continue
        shape=geo.Polygon(corners)
        if not safe.contains(shape) or (levels(model,corners)[1]!=owner[0]).any():
            continue
        if any(shape.distance(s)<.18 for s in others):
            continue
        found,wrong,err=support(pts,ground,corners,lid,peak)
        if (hits&~found).any() or (wrong&~bad).any():
            continue
        if hits.any() and (err[hits]-residual[hits]).mean()>.02:
            continue
        after=scores(corners,lid,peak)
        if min(after.values())<.255:
            continue
        gains={y:after[y]-before[y] for y in seen}
        if mean(gains)<.022 or min(gains.values())<-.015 or gains[2024]<.008:
            continue
        if not any(distinct(m['sun'],seen[2024]['sun']) and gains[y]>.012 for y,m in seen.items()):
            continue
        cap={**c,'ring':(corners+origin).round(3).tolist(),'plane':lid.round(6).tolist()}
        if peak:
            cap['gable']=round(peak,4)
        gain=mean(gains)
        candidates.append(dict(mode=mode,cap=cap,after=after,gain=gain,hits=int(found.sum()),
                               added=int((found&~hits).sum())))
    if candidates:
        row['proposal']=max(candidates,key=lambda m:m['gain'])
    return row


def survey(records,houses,ref,cloud):
    matches={y:views(records,y) for y in YEARS}
    lights={y:read(WORK/f'light-{y}.json.gz') for y in YEARS}
    atlases={y:atlas(y) for y in YEARS}
    models={r['seed']:r['model'] for r in read(CMC/'shadow/scan.json.gz')['observations']}
    out=[]
    stats=Counter()
    for r in records:
        seed=r['seed']
        h=houses.get(seed,{})
        old=h.get('lidar',{})
        years=[y for y in YEARS if seed in matches[y]]
        stats['roofs']+=1
        stats[f'years{len(years)}']+=1
        if not old or old.get('parts') or h.get('front') or h.get('courts') or h.get('outline')!=r['ring']:
            continue
        model=old.get('compound') or models.get(seed) or r.get('model')
        if not model and old.get('planes'):
            model=dict(slopes=old['planes'],groups=[list(range(len(old['planes'])))])
        if not model:
            continue
        stats['surfaces']+=1
        origin=np.asarray(r['ring'][0])
        poly,photo,pts,test=prepare(r,cloud,ref)
        images={}
        for y in years:
            shift=matches[y][seed]['shift']
            sun=lights[y]['omit'].get(str(seed),lights[y]['default'])
            image=atlases[y].crop(r['ring'])
            image.origin+=10*np.asarray(shift)
            images[y]=(image,sun,shift)
        items=[]
        if model.get('caps'):
            stats['caps']+=len(model['caps'])
            for idx,c in enumerate(model['caps']):
                item=reconcile(model,idx,origin,poly,pts,images)
                if item:
                    items.append(item)
                    stats['paired']+=int('joint' in item)
                    stats['proposals']+=int('proposal' in item)
        else:
            stats['mansard']+=1
            stats['mansard_multi']+=int(len(images)>1)
            for y,(image,sun,shift) in images.items():
                for test_plane in skirts(poly,image,pts,model,sun):
                    items.append(dict(year=y,skirt=test_plane))
                    stats['possible_breaks']+=1
        if items:
            test[:,:2]+=origin
            out.append(dict(seed=seed,street=r['street'],ring=r['ring'],items=items,test=test.round(4).tolist()))
    print(stats)
    report(out)
    save(WORK/'results.json.gz',dict(stats=stats,roofs=out))


def report(out):
    pairs=[f for r in out for f in r['items'] if 'joint' in f]
    print('By kind',Counter(f['kind'] for f in pairs))
    for label,subset in [('all',pairs),('consistent',[f for f in pairs if
            np.ptp([v['estimate'] for v in f['views'].values()])<=.250001])]:
        errors=np.abs([[f['single']-f['height'],f['joint']-f['height']]
                       for f in subset if not f['inferred']])
        if len(errors):
            print(label,len(errors),'single and combined MAE',errors.mean(0).round(3),
                  'median',np.median(errors,axis=0).round(3))


def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('years',nargs='*',type=int)
    cli.add_argument('--fit',action='store_true')
    cli.add_argument('--town',type=Path,default=BASE)
    cli.add_argument('--reuse',action='store_true')
    args=cli.parse_args()
    WORK.mkdir(exist_ok=True)
    records,houses,ref,cloud=inputs(args.town)
    for year in args.years:
        if year not in YEARS:
            cli.error('Choose an available year')
        if year!=2024 and not args.reuse:
            match(records,houses,ref,year)
        lighting(records,houses,year)
    if args.fit:
        survey(records,houses,ref,cloud)


if __name__=='__main__':
    main()
