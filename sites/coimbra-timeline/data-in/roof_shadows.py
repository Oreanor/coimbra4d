"""Shadow photogrammetry on registered municipal orthophotos, in metres.

The ortho and laser cloud share a local x east, z south frame. Holdout
returns are never used for finding shadows or choosing the solar vector.
"""
import argparse
from collections import Counter
import numpy as np
from scipy import ndimage as ndi
import shapely as geo
from cmc_roofs import DATA, CMC, levels, read, save, ring_at
from neighbour_roofs import inputs, prepare, support_model, axes_of

WORK=CMC/'shadow'
BASE=WORK/'base/today/town.json.gz'


def components(photo):
    # First look for island shadows surrounded by brighter tile.
    # A relative threshold adapts to dark and sun-facing pitches.
    lum,red=photo.image.transpose(2,0,1)
    sm=ndi.gaussian_filter(lum,.6)
    field=ndi.maximum_filter(ndi.uniform_filter(sm,5),19)
    mask=(sm<np.minimum(135.,field*.68))&(field-sm>39)
    labels,_=ndi.label(mask)
    return labels,sm,red


def compact_shadows(photo,poly):
    labels,sm,red=components(photo)
    for k,(rows,cols) in enumerate(ndi.find_objects(labels),1):
        w,h=cols.stop-cols.start,rows.stop-rows.start
        if not (4<=w<=52 and 3<=h<=36):
            continue
        v,u=np.where(labels[rows,cols]==k)
        if len(u)<19 or len(u)<.20*w*h:
            continue
        x,y=u+cols.start,v+rows.start
        mid=(np.array([x.mean(),y.mean()])-photo.origin)/10
        if not geo.contains_xy(poly,*mid):
            continue
        if np.median(sm[y,x])>115 or np.percentile(red[y,x],75)<-12:
            continue
        yield [cols.start,rows.start,w,h,k]


def scan(records,houses,atlas,cloud):
    stats=Counter()
    observations=[]
    for r in records:
        seed=r['seed']
        ring=np.array(r['ring'])
        poly=geo.Polygon(ring-ring[0])
        photo=atlas.crop(ring)
        if photo is None:
            continue
        photo.origin+=10*np.array(r['shift'])
        stats['scanned']+=1
        shapes=list(compact_shadows(photo,poly.buffer(-.35)))
        if not shapes:
            continue
        stats['dark']+=1
        h=houses.get(seed,{})
        old=h.get('lidar',{})
        if not old or old.get('parts') or old.get('cmc') or h.get('front') or h.get('courts'):
            continue
        if h['outline']!=r['ring'] or (not r['editable'] and not old.get('compound')):
            continue
        poly,photo,pts,test=prepare(r,cloud,atlas)
        model=support_model(r,h,poly,pts)
        if not model:
            continue
        stats['planes']+=1
        stats['patches']+=len(shapes)
        observations.append(dict(seed=seed,shapes=shapes,model=model,ring=r['ring'],shift=r['shift']))
    print(stats,flush=True)
    save(WORK/'scan.json.gz',dict(stats=stats,observations=observations))


def direction(angle):
    a=np.deg2rad(angle)
    return np.array([np.cos(a),np.sin(a)])


def profile(ring,plane,cap,angle,slope):
    """Project the leading silhouette in nine vertical planes along the light.

    For a pitched cover the ridge can cast a longer shadow than the lip.
    At fixed cross-track distance only the far edge and ridge can win.
    """
    top=np.array(cap['plane'])
    rise=cap.get('gable',0)
    pts=ring
    j=[1,2,3,0]
    extra=np.zeros(4)
    if rise:
        pts=np.vstack([ring,(ring[0]+ring[3])/2,(ring[1]+ring[2])/2])
        j=[1,5,3,4,0,2,5]
        extra=np.array([0,0,0,0,rise,rise])
    i=[*range(6),4] if rise else list(range(4))
    along=direction(angle)
    side=np.array([-along[1],along[0]])
    v=pts@side
    q=np.linspace(np.min(v),np.max(v),13)[2:-2,None]
    diff=v[j]-v[i]
    t=(q-v[i])/np.where(abs(diff)<1e-8,1.e-8,diff)
    valid=(t>=-1.e-6)&(t<=1.000001)&(abs(diff)>1.e-8)
    def interp(y):
        return y[i]+(y[j]-y[i])*t
    u=interp(pts@along)
    over=interp(pts@(top[:2]-plane[:2])+top[2]-plane[2]+extra)
    rate=slope+along@plane[:2]
    if rate<=.14:
        return
    back=np.max(np.where(valid,u,-np.inf),axis=1)
    tip=np.max(np.where(valid,u+over/rate,-np.inf),axis=1)
    if not np.isfinite(tip).all():
        return
    return q*side+back[:,None]*along,tip-back,along,rate


def response(photo,base,length,along):
    # length: [height hypothesis, cross section]. The shadow must stay
    # dark up to the end and recover to illuminated tile immediately after.
    offsets=np.array([-.24,-.12,.13,.26])
    dist=length[:,:,None]+offsets
    dist=np.concatenate([dist,length[:,:,None]*[.34,.66]],axis=2)
    values=photo.sample(base[None,:,None,:]+dist[:,:,:,None]*along)
    light=values[:,:,2:4,0].mean(2)
    dark=values[:,:,[0,1,4,5],0].mean(2)
    edge=values[:,:,2,0]-values[:,:,1,0]
    gain=.65*(light-dark)+.35*edge
    return gain,dark,light,values[:,:,2:4,1].mean(2)


def calibration(records,houses,atlas):
    examples={(f['seed'],f['index']):f for f in read(DATA/'roof-library.json.gz')['features']}
    angles=np.arange(-44,21,2)
    slopes=np.arange(.68,2.07,.04)
    surveys=[]
    for r in records:
        seed=r['seed']
        model=houses.get(seed,{}).get('lidar',{}).get('compound',{})
        for idx,c in enumerate(model.get('caps',[])):
            if (seed,idx) not in examples or c.get('inferred'):
                continue
            photo=atlas.crop(r['ring'])
            photo.origin+=10*np.array(r['shift'])
            ring=np.array(c['ring'])-r['ring'][0]
            _,k=levels(model,ring.mean(0,keepdims=True))
            plane=np.array(model['slopes'][k[0]])
            if not c.get('chimney'):
                surveys.append((seed,idx,examples[seed,idx]['kind'],None))
                continue
            votes=np.zeros((len(angles),len(slopes)))
            for n,a in enumerate(angles):
                # Changing the sun's altitude can change the silhouette
                # of a gable. For calibration use the flat-topped stacks.
                p=profile(ring,plane,c,a,1.)
                if p is None:
                    continue
                base,length,along,rate=p
                denom=slopes+plane[:2]@along
                dist=length*rate/np.maximum(denom[:,None],.14)
                gain,dark,light,red=response(photo,base,dist,along)
                ok=(dist>.28)&(dist<4)&(dark<134)&(light>112)&(red>12)
                votes[n]=np.mean(np.where(ok,np.clip(gain,0,125),0),axis=1)
            surveys.append((seed,idx,examples[seed,idx]['kind'],votes))
    return angles,slopes,surveys


def solar(surveys,omit=None):
    angles,slopes,examples=surveys
    # Group by house, so a row of identical stacks cannot dominate.
    unique=sorted({s for s,i,k,v in examples if s!=omit and k=='stack'})
    if len(unique)<5:
        raise ValueError('Too few independent reference roofs')
    bank=np.array([np.mean([v for s,i,k,v in examples if s==seed and k=='stack'],axis=0)
                   for seed in unique])
    surface=ndi.gaussian_filter(np.median(bank,axis=0),(1.6,1.2))
    i,j=np.unravel_index(surface.argmax(),surface.shape)
    return int(angles[i]),round(float(slopes[j]),3)


def measure(photo,poly,model,origin,cap,sun,neighbours=()):
    angle,slope=sun
    ring=np.array(cap['ring'])-origin
    mid=ring.mean(0)
    ground,k=levels(model,mid[None,:])
    plane=np.array(model['slopes'][k[0]])
    if len(ring)!=4 or (levels(model,ring)[1]!=k[0]).any():
        return
    p=profile(ring,plane,cap,angle,slope)
    if p is None:
        return
    base,length,along,rate=p
    # Height here always refers to the plane at the centre, without
    # the ornamental gable rise. Ignore the stored height in the search.
    top=np.array(cap['plane'])
    prior=top[:2]@mid+top[2]-ground[0]
    heights=np.arange(.32,3.41,.03)
    dist=length[None,:]+(heights[:,None]-prior)/rate
    gain,dark,light,red=response(photo,base,dist,along)
    good=(dark<132)&(light>116)&(red>15)&(gain>40)&(dist>.30)
    strength=np.where(good,np.minimum(120,gain),0)
    score=strength.mean(1)
    # A sharp step can give several identical optima at 10 cm/pixel.
    # Use the middle of the first contiguous plateau, not its near edge.
    first=int(score.argmax())
    stop=np.flatnonzero(score[first:]<score[first]-1.e-7)
    peak=first+((stop[0] if len(stop) else len(score)-first)-1)//2
    if score[peak]<29:
        return
    best=heights[peak]
    tips=base+(dist[peak]+.16)[:,None]*along
    inside=geo.contains_xy(poly,*tips.T)&(levels(model,tips)[1]==k[0])
    for c in neighbours:
        if c is cap:
            continue
        shape=geo.Polygon(np.asarray(c['ring'])-origin)
        cross=np.stack([base,tips],axis=1)
        inside&=~geo.intersects(shape,geo.linestrings(cross))
    valid=good[peak]&inside
    # Require consistent endpoints across the shadow; another strong
    # solution more than 40 cm away means the length is ambiguous.
    maxima=heights[strength.argmax(0)]
    agree=valid&(abs(maxima-best)<=.26)
    second=score[abs(heights-best)>.40].max()
    centre=int(np.argmin(np.where(agree,abs(np.arange(len(base))-4),20)))
    start=base[centre]+origin
    end=start+dist[peak,centre]*along
    return dict(height=round(float(best),3),prior=round(float(prior),3),
                gain=round(float(score[peak]),1),margin=round(float(score[peak]-second),1),
                strips=int(agree.sum()),inside=int(inside.sum()),rate=round(float(rate),3),
                length=round(float(dist[peak,centre]),3),line=np.array([start,end]).round(3).tolist())


def strong(m):
    return m and m['gain']>=44 and m['margin']>=13 and m['strips']>=5 and m['inside']>=7


def existing(records,houses,atlas,cloud,cal):
    controls={(s,i) for s,i,k,v in cal[2]}
    results=[]
    for r in records:
        seed=r['seed']
        h=houses.get(seed,{})
        model=h.get('lidar',{}).get('compound',{})
        if not model.get('caps') or r['ring']!=h['outline']:
            continue
        poly,photo,pts,test=prepare(r,cloud,atlas)
        sun=solar(cal,seed)
        for i,c in enumerate(model['caps']):
            m=measure(photo,poly,model,np.array(r['ring'][0]),c,sun,model['caps'])
            if m:
                m.update(seed=seed,index=i,sun=sun,kind='C' if c.get('chimney') else 'D' if c.get('dormer') else 'B',
                         control=(seed,i) in controls,inferred=bool(c.get('inferred')))
                results.append(m)
    return results


def raised_shadow(shape,labels,photo,poly,model,origin,pts,sun):
    """Propose a compact volume at the bright end of an isolated shadow."""
    x,y,w,h,k=shape
    j,i=np.where(labels[y:y+h,x:x+w]==k)
    dark=(np.stack([i+x,j+y],axis=1)-photo.origin)/10
    along=direction(sun[0])
    side=np.array([-along[1],along[0]])
    a,b=dark@along,dark@side
    q0,q1=np.percentile(b,[4,96])
    if not .32<q1-q0<2.10:
        return
    q=(q0+q1)/2
    core=a[abs(b-q)<(q1-q0)*.24]
    if len(core)<4 or np.ptp(core)<.32:
        return
    start=along*(np.percentile(core,5)-.08)+side*q
    mid=start-.37*along
    _,face=levels(model,mid[None,:])
    plane=np.array(model['slopes'][face[0]])
    if not .1<np.linalg.norm(plane[:2])<.95:
        return
    axes=axes_of(plane)
    width=(q1-q0+.12)/np.sum(abs(axes@side))
    relative=(pts[:,:2]-start)@axes.T
    z,owner=levels(model,pts[:,:2])
    above=pts[:,2]-z
    # Search for a bright patch with a compact outline, then use ground
    # heights and returns to validate it independently of shadow length.
    samples=photo.sample(start+np.arange(-1.9,.31,.1)[:,None]*along)
    active=(samples[:,0]>122)&(samples[:,1]<53)
    if not active[14:20].any():
        return
    ids=np.flatnonzero(active[:20])
    length=(19-ids[-1]+1)*.1
    if length>.6:
        return
    edge=ids[-1]
    while edge>0 and active[edge-1]:
        edge-=1
    depth=np.clip((ids[-1]-edge+1)*.1,.38,min(1.75,1.8*width))
    if not .36<=width<=1.85:
        return
    dims=np.array([width,width])
    dims[np.argmax(abs(axes@along))]=depth
    centre=start-.5*depth*along
    xy=centre@axes.T
    corners=ring_at(xy-dims/2,xy+dims/2,axes)
    footprint=geo.Polygon(corners)
    if not poly.buffer(-.21).contains(footprint):
        return
    for other in model.get('caps',[]):
        if geo.Polygon(np.array(other['ring'])-origin).distance(footprint)<.2:
            return
    base,faces=levels(model,corners)
    if (faces!=face[0]).any():
        return
    delta=relative+(start-centre)@axes.T
    mask=(np.abs(delta)<dims/2+.12).all(1)&(owner==face[0])
    elevated=mask&(above>.35)&(above<3.8)
    if not 1<=elevated.sum()<=4:
        return
    if ((np.abs(delta)<dims/2-.08).all(1)&(above<.24)).any():
        return
    around=(np.linalg.norm(pts[:,:2]-centre,axis=1)<2.1)&(owner==face[0])&~mask
    if (around&(abs(above)<.20)).sum()<6:
        return
    # Provisional horizontal cap. Only its footprint is used by measure.
    ground=plane[2]+centre@plane[:2]
    cap=dict(ring=(corners+origin).round(3).tolist(),plane=[0,0,float(ground+1)])
    m=measure(photo,poly,model,origin,cap,sun,model.get('caps',[]))
    if not strong(m):
        return
    returns=pts[elevated,2]
    observed=float(np.median(returns))
    estimate=m['height']+ground
    if abs(observed-estimate)>.59 or np.ptp(returns)>.74 or estimate<max(base)+.23:
        return
    z=.5*(observed+estimate) if len(returns)==1 else .72*observed+.28*estimate
    if z<max(base)+.23 or z>min(base)+3.6:
        return
    cap['plane'][2]=round(float(z),4)
    if len(returns)<2:
        cap['inferred']=True
    if max(dims)<=1.18 and m['height']>=.78:
        cap['chimney']=True
    m.pop('prior')
    return dict(cap=cap,measurement=m,hits=len(returns),laser=round(float(observed-ground),3))


def discover(records,houses,atlas,cloud,cal):
    tables={r['seed']:r for r in records}
    new=[]
    for obs in read(WORK/'scan.json.gz')['observations']:
        seed=obs['seed']
        r=tables[seed]
        if r['ring']!=obs['ring'] or r['shift']!=obs['shift']:
            raise ValueError('Stale orthophoto registration')
        poly,photo,pts,test=prepare(r,cloud,atlas)
        model=obs['model']
        labels,_,_=components(photo)
        sun=solar(cal,seed)
        for shape in obs['shapes']:
            hit=raised_shadow(shape,labels,photo,poly,model,np.array(r['ring'][0]),pts,sun)
            if hit:
                new.append(dict(seed=seed,sun=sun,**hit))
    return new


def row_bias(m,checks,model,origin):
    # A shared edge displacement in a registered image can shift the
    # entire row. Require independently observed windows on both sides.
    if m['kind']!='D':
        return 0.
    def centre(i):
        return np.mean(model['caps'][i]['ring'],0)-origin
    mid=centre(m['index'])
    _,k=levels(model,mid[None,:])
    axes=axes_of(model['slopes'][k[0]])
    sides={}
    for other in checks:
        if (other['seed']!=m['seed'] or other['inferred'] or other['kind']!='D'
                or not strong(other)):
            continue
        p=centre(other['index'])
        u,v=(p-mid)@axes.T
        if abs(v)>.40 or not 1<abs(u)<8 or levels(model,p[None,:])[1][0]!=k[0]:
            continue
        err=other['height']-other['prior']
        if abs(err)<.28 and abs(u)<sides.get(u>0,(9,))[0]:
            sides[u>0]=(abs(u),err)
    if len(sides)!=2 or abs(sides[False][1]-sides[True][1])>.10:
        return 0.
    return round((sides[False][1]+sides[True][1])/2,3)


def refine(m,model,origin,train,checks):
    if not m['inferred'] or not strong(m):
        return
    cap=model['caps'][m['index']]
    ring=np.array(cap['ring'])-origin
    mid=ring.mean(0)
    pts=train[geo.contains_xy(geo.Polygon(ring).buffer(.07),*train[:,:2].T)]
    span=ring[3]-ring[0]
    fraction=np.maximum(0,1-2*abs((pts[:,:2]-mid)@span)/(span@span))
    returns=pts[:,2]-pts[:,:2]@cap['plane'][:2]-cap['plane'][2]-fraction*cap.get('gable',0)
    matches=returns[abs(returns)<.32]
    bias=row_bias(m,checks,model,origin)
    error=m['height']-bias-m['prior']
    if len(matches)>1 or abs(error)>.48:
        return
    # Fuse only sparse estimates. The stored prior may already reflect
    # one echo, so its independent weight decreases when an echo exists.
    if len(matches):
        if abs(matches[0]-error)>.31:
            return
        delta=.35*error+.40*matches[0]
    else:
        delta=.60*error
    if abs(delta)<.035:
        return
    plane=cap['plane'][:2]+[round(cap['plane'][2]+float(delta),4)]
    adjusted={**cap,'plane':plane}
    if cap.get('gable') and not len(matches) and delta<0:
        # A lower dormer meets the uphill roof sooner. Keep its front
        # fixed and allow less than one ortho pixel of rear-edge trim.
        level,owner=levels(model,ring)
        if np.ptp(owner):
            return
        pitch=level[[1,2]]-level[[0,3]]
        if min(pitch)<=0:
            return
        fraction=max(0.,max((level[[1,2]]+.20-plane[2])/pitch))
        move=(ring[[0,3]]-ring[[1,2]])*fraction
        if max(np.linalg.norm(move,axis=1))>.10:
            return
        ring[[1,2]]+=move
        adjusted['ring']=(ring+origin).round(3).tolist()
    return dict(cap=adjusted,hits=len(matches),
                laser=round(m['prior']+float(matches[0]),3) if len(matches) else None,
                index=m['index'],sun=m['sun'],measurement={**m,'bias':bias} if bias else m)


def propose(records,houses,atlas,cloud):
    if any(h.get('lidar',{}).get('shadow') for h in houses.values()):
        raise ValueError('Bake the pre-shadow town first')
    cal=calibration(records,houses,atlas)
    checks=existing(records,houses,atlas,cloud,cal)
    found=discover(records,houses,atlas,cloud,cal)
    save(WORK/'existing.json.gz',checks)
    save(WORK/'new.json.gz',found)
    scan_data=read(WORK/'scan.json.gz')
    models={v['seed']:v['model'] for v in scan_data['observations']}
    summary=dict(scan_data['stats'],sun=solar(cal),detected=len(found))
    for kind in ['C','D']:
        sample=[m for m in checks if m['kind']==kind and strong(m) and m['control']]
        errors=np.array([abs(m['height']-m['prior']) for m in sample])
        if len(errors):
            summary[kind]=[len(errors),round(float(np.median(errors)),3),
                           round(float(errors.mean()),3),round(float(errors.max()),3)]
    print(summary)
    proposals=[]
    for r in records:
        seed=r['seed']
        h=houses.get(seed,{})
        old=h.get('lidar',{})
        updates=[m for m in checks if m['seed']==seed and m['inferred'] and strong(m)]
        added=[f for f in found if f['seed']==seed]
        if not (updates or added) or h.get('front') or h.get('courts') or old.get('cmc'):
            continue
        model=old.get('compound') or models[seed]
        if old.get('planes') and old['planes']!=model['slopes']:
            continue
        origin=np.asarray(r['ring'][0])
        poly,photo,train,test=prepare(r,cloud,atlas)
        items=[f for m in updates if (f:=refine(m,model,origin,train,checks))]
        items.extend(added)
        if not items:
            continue
        test[:,:2]+=origin
        print(seed,' '.join(str(f.get('index','+'))+'/'+str(f['measurement']['height']) for f in items))
        proposals.append(dict(seed=seed,ring=h['outline'],prior=old,model=model,shift=r['shift'],
                              items=items,test=test.round(4).tolist()))
    save(WORK/'proposals.json.gz',dict(summary=summary,roofs=proposals))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--reuse',action='store_true',help='reuse the same registered image components')
    args=parser.parse_args()
    WORK.mkdir(exist_ok=True)
    data=inputs(BASE)
    if not args.reuse:
        scan(*data)
    propose(*data)
