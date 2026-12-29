"""Shape fitting from the full footprint of a cast shadow on a pitched roof."""
from collections import Counter
import argparse
import numpy as np
import shapely as geo
from roof_shadows import (CMC, WORK as SHADOW, read, save, inputs, levels,
                          prepare, calibration, solar, direction, compact_shadows)

WORK=CMC/'silhouette'
BASE=WORK/'base/today/town.json.gz'


def skirts(poly,photo,pts,model,sun):
    """Test a broken mansard profile. Only the lower pitch facing away
    from the sun can be in self-shadow while its upper pitch is lit."""
    if len(model['groups'])!=1 or model.get('caps'):
        return
    xy=pts[:,:2]
    base,owner=levels(model,xy)
    residual=pts[:,2]-base
    for k,p in enumerate(model['slopes']):
        pitch=np.linalg.norm(p[:2])
        if not .11<pitch<.68:
            continue
        n=p[:2]/pitch
        dot=direction(sun[0])@n
        if dot>-.55:
            continue
        t=np.array([n[1],-n[0]])
        # Find parallel changes of illumination across the whole run,
        # independently of the steep lower-plane laser hypothesis.
        rim=np.array(poly.exterior.coords)@n
        u,v=xy@t,xy@n
        lower=(owner==k)&(residual<-.18)&(residual>-3.5)&(v<rim.min()+2.3)
        if lower.sum()<5:
            continue
        for inc in np.arange(max(.48,-sun[1]/dot-pitch+.04),2.65-pitch,.08):
            cut=np.median(v[lower]-residual[lower]/inc)
            if not .55<cut-rim.min()<2.45:
                continue
            close=lower&(abs(residual-(v-cut)*inc)<.18)
            if close.sum()<5 or np.ptp(u[close])<3 or np.ptp(v[close])<.38:
                continue
            along=np.linspace(*np.percentile(u[close],[5,95]),21)
            points=along[:,None,None]*t+(cut+np.array([-.38,-.16,.16,.38]))[:,None]*n
            sample=photo.sample(points)[:,:,0]
            dark=sample[:,:2].mean(1)
            light=sample[:,2:].mean(1)
            visible=geo.contains_xy(poly,*points[:,0].T)
            good=visible&(dark<130)&(light>135)&(light-dark>42)
            if good.sum()<14:
                continue
            new=np.minimum(base,xy@(p[:2]+inc*n)+p[2]-cut*inc)
            if np.mean(np.minimum(abs(pts[:,2]-new),1.))>=np.mean(np.minimum(abs(residual),1.)):
                continue
            yield dict(plane=[*(p[:2]+inc*n).tolist(),float(p[2]-cut*inc)],
                       hits=int(close.sum()),strips=int(good.sum()),face=k)
            break


def survey(records,houses,atlas,cloud):
    stats=Counter()
    models={r['seed']:r['model'] for r in read(SHADOW/'scan.json.gz')['observations']}
    cal=calibration(records,houses,atlas)
    out=[]
    for r in records:
        seed=r['seed']
        h=houses.get(seed,{})
        old=h.get('lidar',{})
        ring=np.array(r['ring'])
        poly=geo.Polygon(ring-ring[0])
        photo=atlas.crop(ring)
        if photo is None:
            continue
        stats['scanned']+=1
        photo.origin+=10*np.array(r['shift'])
        stats['islands']+=sum(1 for _ in compact_shadows(photo,poly.buffer(-.35)))
        if not old or old.get('parts') or h.get('front') or h.get('courts') or h.get('outline')!=r['ring']:
            continue
        model=old.get('compound') or models.get(seed) or r.get('model')
        if not model and old.get('planes'):
            model=dict(slopes=old['planes'],groups=[list(range(len(old['planes'])))])
        if not model:
            continue
        stats['surfaces']+=1
        poly,photo,pts,_=prepare(r,cloud,atlas)
        if model.get('caps'):
            stats['caps']+=len(model['caps'])
        else:
            stats['skirt_search']+=1
            for result in skirts(poly,photo,pts,model,solar(cal,seed)):
                out.append(dict(seed=seed,model=model,**result))
    print(stats,'skirt hypotheses',len(out),flush=True)
    save(WORK/'survey.json.gz',dict(stats=stats,skirts=out))


def cast(ring,plane,top,rise,sun,rim=0.):
    """Convex cap with vertical walls, a flat/sloped top or a gable.
    Intersect each top ray with the receiving slope. A ridge only
    affects the visible shadow if it projects beyond the eaves."""
    along=direction(sun[0])
    rate=sun[1]+along@plane[:2]
    if rate<=.15:
        return
    pts=ring
    if rim:
        # A coping slab projects beyond the shaft. Its shadow widens at
        # the distal end only. Do not treat it as a wider vertical shaft.
        axes,w,d=frame(ring)
        slab=ring+np.sign((ring-ring.mean(0))@axes.T)@axes*rim
        bottom=top-[0,0,.12]
        stem=cast(ring,plane,bottom,0,sun)
        if not stem:
            return
        def project(p):
            y=slab@(p[:2]-plane[:2])+p[2]-plane[2]
            return slab+y[:,None]/rate*along
        shade=geo.MultiPoint(np.vstack([project(top),project(bottom)])).convex_hull
        return stem.union(shade).difference(geo.Polygon(slab))
    extra=np.zeros(4)
    if rise:
        pts=np.vstack([ring,(ring[0]+ring[3])/2,(ring[1]+ring[2])/2])
        extra=np.r_[extra,rise,rise]
    heights=pts@(top[:2]-plane[:2])+top[2]-plane[2]+extra
    if heights.min()<.185 or heights.max()>4.5:
        return
    tips=pts+heights[:,None]/rate*along
    hull=geo.MultiPoint(np.vstack([ring,tips])).convex_hull
    return hull.difference(geo.Polygon(ring))


def frame(ring):
    u,v=ring[3]-ring[0],ring[1]-ring[0]
    width,depth=np.linalg.norm(u),np.linalg.norm(v)
    return np.array([u/width,v/depth]),width,depth


def proposals(ring,top,rise,kind):
    axes,width,depth=frame(ring)
    # A translated footprint is not a new shape. Move one contour
    # edge or an opposing pair, never optimise the registration here.
    for i,axis in enumerate(axes):
        size=(width,depth)[i]
        for amount in (-.30,-.20,-.10,.10,.20,.30,.40):
            if abs(amount)>.45*size or size+amount<(.94 if kind=='window' else .36):
                continue
            for side in (-1,0,1):
                sign=np.array([-1,-1,1,1] if i==0 else [-1,1,1,-1])
                move=.5*(sign+side)*amount
                if max(abs(move))>.31:
                    continue
                new=ring+move[:,None]*axis
                yield ('width','depth')[i],new,top,rise
    if kind!='window':
        for angle in (-24,-16,-8,8,16,24):
            c,s=direction(angle)
            new=(ring-ring.mean(0))@np.array([[c,s],[-s,c]])+ring.mean(0)
            if max(np.linalg.norm(new-ring,axis=1))<=.32:
                yield 'turn',new,top,rise
    if kind=='stack':
        yield 'coping',ring,top,rise
    if rise:
        for dy in (-.20,-.10,.10,.20):
            if .14<=rise+dy<=.85:
                yield 'ridge',ring,top,rise+dy
    elif kind!='stack':
        for pitch in (-.28,-.15,.15,.28):
            for axis in axes:
                slope=pitch*axis
                yield 'pitch',ring,top+np.r_[slope,-slope@ring.mean(0)],0


def support(pts,ground,ring,top,rise):
    # Guard the two-dimensional fit with the returns above the roof.
    axes,w,d=frame(ring)
    u,v=((pts[:,:2]-ring.mean(0))@axes.T).T
    predicted=pts[:,:2]@top[:2]+top[2]+rise*np.maximum(0,1-2*abs(u)/w)
    dz=pts[:,2]-ground
    inside=(abs(u)<w/2-.08)&(abs(v)<d/2-.08)
    near=(abs(u)<w/2+.075)&(abs(v)<d/2+.075)
    residual=abs(pts[:,2]-predicted)
    hit=near&(dz>.26)&(residual<.32)
    bad=inside&((dz<.18)|(residual>.54))
    return hit,bad,residual


def edge_strength(photo,ring):
    # Look across the physical top boundary, independently of the
    # projected distal boundary. Ignore the ends where corners overlap.
    next_corner=np.roll(ring,-1,axis=0)
    delta=next_corner-ring
    normal=delta[:,::-1]*[1,-1]/np.linalg.norm(delta,axis=1)[:,None]
    samples=ring[:,None,:]+np.linspace(.15,.85,11)[:,None]*delta[:,None,:]
    step=normal[:,None,:]*.12
    contrast=photo.sample(samples+step)-photo.sample(samples-step)
    return np.linalg.norm(np.median(contrast,axis=1),axis=1)


def evaluate(cap,model,origin,poly,photo,pts,sun):
    ring=np.array(cap['ring'])-origin
    if len(ring)!=4:
        return
    top=np.array(cap['plane'],dtype=float)
    rise=cap.get('gable',0)
    kind='window' if cap.get('dormer') else 'stack' if cap.get('chimney') else 'block'
    _,owner=levels(model,ring)
    if np.ptp(owner):
        return
    plane=np.array(model['slopes'][owner[0]])
    baseline=cast(ring,plane,top,rise,sun)
    if not baseline or baseline.area<.18:
        return
    others=[geo.Polygon(np.asarray(c['ring'])-origin) for c in model['caps'] if c is not cap]
    # Compare against a fixed set of pixel centres for every hypothesis.
    # Exclude distant shadows, neighbouring roofs and competing volumes.
    left,low,right,high=baseline.buffer(.50).bounds
    start=np.ceil(np.array([left,low])*10+photo.origin).astype(int)
    end=np.floor(np.array([right,high])*10+photo.origin).astype(int)
    x,z=np.meshgrid(np.arange(start[0],end[0]+1),np.arange(start[1],end[1]+1))
    xy=(np.stack([x,z],axis=-1).reshape(-1,2)-photo.origin)/10
    valid=geo.contains_xy(poly,*xy.T)&(levels(model,xy)[1]==owner[0])
    for shape in others:
        valid&=~geo.contains_xy(shape,*xy.T)
    region=geo.contains_xy(baseline.buffer(.43),*xy.T)&valid
    if region.sum()<30:
        return
    xy=xy[region]
    pix=photo.sample(xy)
    lum=pix[:,0]
    lit=np.percentile(lum,80)
    if lit<122:
        return
    dark=lum<np.clip(.67*lit,89,132)
    if dark.sum()<14:
        return
    def overlap(shadow):
        inside=geo.contains_xy(shadow,*xy.T)
        if inside.sum()<12 or inside.sum()*.01<shadow.area*.84:
            return 0.
        return float((inside&dark).sum()/(inside|dark).sum())
    base=overlap(baseline)
    if base<.21:
        return
    ground,_=levels(model,pts[:,:2])
    hits,bad,residual=support(pts,ground,ring,top,rise)
    if not hits.any() and not cap.get('inferred'):
        return
    candidates=[]
    safe=poly.buffer(-.15)
    edges=edge_strength(photo,ring)
    for mode,corners,lid,peak in proposals(ring,top,rise,kind):
        rim=.12 if mode=='coping' else 0
        shade=cast(corners,plane,lid,peak,sun,rim)
        if not shade or shade.geom_type!='Polygon':
            continue
        score=overlap(shade)
        if score<.53 or score<base+.045:
            continue
        shape=geo.Polygon(corners)
        if not safe.contains(shape) or (levels(model,corners)[1]!=owner[0]).any():
            continue
        if any(shape.distance(s)<.18 for s in others):
            continue
        found,wrong,err=support(pts,ground,corners,lid,peak)
        if (hits&~found).any() or (wrong&~bad).any():
            continue
        if hits.any() and (err[hits]-residual[hits]).mean()>.032:
            continue
        if mode in ('pitch','ridge') and (hits.sum()<2 or (err[hits]-residual[hits]).mean()>-.02):
            continue
        if mode in ('width','depth','turn'):
            mid=(corners+np.roll(corners,-1,axis=0))/2
            previous=(ring+np.roll(ring,-1,axis=0))/2
            moved=np.linalg.norm(mid-previous,axis=1)
            if mode!='turn':
                moved[[1,3] if mode=='width' else [0,2]]=0
            changed=moved>.03
            contrast=edge_strength(photo,corners)
            if not (found&~hits).any() and (contrast[changed]-edges[changed]).mean()<5:
                continue
        # The improvement must persist in two nearby lighting conditions.
        gains=[]
        for a,b in [(-5,.08),(5,-.08)]:
            alt=sun[0]+a,sun[1]+b
            one=cast(ring,plane,top,rise,alt)
            two=cast(corners,plane,lid,peak,alt,rim)
            gains.append(overlap(two)-overlap(one) if one and two else -1.)
        if min(gains)<.012:
            continue
        new={**cap,'ring':(corners+origin).round(3).tolist()}
        if rim:
            new['coping']=rim
        if mode=='pitch':
            new['plane']=lid.round(6).tolist()
        if peak:
            new['gable']=round(peak,4)
        line=lambda s:(np.array(s.exterior.coords)+origin).round(3).tolist()
        candidates.append(dict(mode=mode,cap=new,before=round(base,4),after=round(score,4),
            minGain=round(min(gains),4),hits=int(found.sum()),sun=sun,old=line(baseline),shadow=line(shade)))
    if candidates:
        return max(candidates,key=lambda v:v['after']+.30*v['minGain'])


def fit(records,houses,atlas,cloud):
    cal=calibration(records,houses,atlas)
    results=[]
    for r in records:
        seed=r['seed']
        h=houses.get(seed,{})
        old=h.get('lidar',{})
        model=old.get('compound',{})
        if not model.get('caps') or h.get('front') or h.get('courts') or h['outline']!=r['ring']:
            continue
        poly,photo,pts,test=prepare(r,cloud,atlas)
        items=[]
        origin=np.asarray(r['ring'][0])
        for i,c in enumerate(model['caps']):
            m=evaluate(c,model,origin,poly,photo,pts,solar(cal,seed))
            if m:
                items.append(dict(index=i,**m))
                print(seed,i,m['mode'],m['before'],m['after'],m['hits'])
        if items:
            test[:,:2]+=origin
            results.append(dict(seed=seed,ring=h['outline'],prior=old,items=items,
                                shift=r['shift'],test=test.round(4).tolist()))
    print('houses',len(results),'details',sum(len(r['items']) for r in results))
    save(WORK/'proposals.json.gz',results)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--reuse',action='store_true')
    args=parser.parse_args()
    WORK.mkdir(exist_ok=True)
    data=inputs(BASE)
    if not args.reuse:
        survey(*data)
    fit(*data)
