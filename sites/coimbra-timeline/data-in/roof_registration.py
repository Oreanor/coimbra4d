"""Translate the image sampling coordinates of one roof (metres east/south).
All line equations and laser returns use the first vertex as the origin.
Never translate the footprint or the height measurements.
"""
from itertools import combinations
import numpy as np
import shapely as geo
from lidar_ortho import levels


def seams(model,poly):
    # Clip each intersection to the *visible* portion of the two faces.
    if not model:
        return
    planes=np.asarray(model['slopes'])
    for i,j in combinations(range(len(planes)),2):
        a,b=planes[i],planes[j]
        n=a[:2]-b[:2]
        size=np.linalg.norm(n)
        if size<.22:
            continue
        n=n/size
        p=n*((b[2]-a[2])/size)
        t=np.array([n[1],-n[0]])
        section=poly.buffer(-.55).intersection(geo.LineString([p-180*t,p+180*t]))
        if section.length<2.8:
            continue
        for line in geo.get_parts(section):
            if line.length<2.8:
                continue
            start,end=np.array(line.coords)[[0,-1]]
            samples=np.linspace(start,end,1+int(line.length/.15))
            _,plus=levels(model,samples+.10*n)
            _,minus=levels(model,samples-.10*n)
            visible=((plus==i)&(minus==j))|((plus==j)&(minus==i))
            ids=np.flatnonzero(visible)
            if not len(ids):
                continue
            run=max(np.split(ids,np.flatnonzero(np.diff(ids)>1)+1),key=len)
            u,v=samples[run[0]],samples[run[-1]]
            if np.linalg.norm(u-v)<2.7:
                continue
            kind='ridge' if a[:2]@b[:2]<-.04 else 'seam'
            yield kind,u,v,1.


def eaves(ring,model,train):
    """Use a footprint only to suggest an orientation. Estimate the outer
    limit of class 6 roof hits in strips, rejecting continuing roofs."""
    xy=train[:,:2]
    if len(train)<12:
        return
    if model:
        predicted,_=levels(model,xy)
        on=abs(predicted-train[:,2])<.31
    for p,q in zip(ring,np.roll(ring,-1,axis=0)):
        length=np.linalg.norm(q-p)
        if length<3.6:
            continue
        t=(q-p)/length
        n=np.array([t[1],-t[0]])
        s=(xy-p)@t
        d=(xy-p)@n
        strip=(s>.25)&(s<length-.25)&(abs(d)<1.9)
        inside=strip&(d>.3)&(d<1.8)
        if inside.sum()<6:
            continue
        if model:
            use=strip&on
        else:
            # For a roof without reliable planes, require a consistent
            # roof band, excluding low wall hits and high neighbours.
            y=np.median(train[inside,2])
            if np.median(abs(train[inside,2]-y))>.55:
                continue
            use=strip&(abs(train[:,2]-y)<1.05)
        if (use&inside).sum()<5 or (use&(d<-.95)).sum()>max(1,.08*use.sum()):
            continue
        bins=max(3,int(length/1.1))
        idx=np.floor(s[use]*bins/length).astype(int)
        nearest=np.full(bins,np.inf)
        np.minimum.at(nearest,idx,d[use])
        near=nearest[np.isfinite(nearest)]
        if len(near)<max(3,.5*bins) or np.median(abs(near-np.median(near)))>.34:
            continue
        # The first echo is slightly inside the edge. Trim isolated outliers.
        offset=np.percentile(near,18)-.08
        if abs(offset)>.78 or (abs(near-offset)<.40).sum()<max(3,.42*bins):
            continue
        weight=.60 if model else .45
        yield 'eave',p+.30*t+offset*n,q-.30*t+offset*n,weight


def edge(photo,base,kind,start,end,weight):
    """A signed constraint normal to the feature, leaving the tangential
    shift unobserved. Colour and brightness must agree along the line."""
    length=np.linalg.norm(end-start)
    t=(end-start)/length
    n=np.array([-t[1],t[0]])
    anchors=np.linspace(start,end,min(45,max(13,int(length/.29))))
    offsets=np.arange(-22,23)*.05
    pos=anchors[:,None]+base+offsets[None,:,None]*n
    values=photo.sample(pos)
    # Differences across 30 cm suppress individual tiles and noisy pixels.
    delta=values[:,6:]-values[:,:-6]
    delta[:,:,1]*=.84
    grid=offsets[3:-3]
    grad=np.median(delta,axis=0)
    mag=np.linalg.norm(grad,axis=1)
    peak=np.argmax(mag/(1.+.25*grid**2))
    intensity=mag[peak]
    if intensity<14 or intensity<1.65*np.median(mag) or abs(grid[peak])>.86:
        return
    # A short high-contrast interruption (e.g. a flue) is insufficient.
    dot=delta[:,peak]@grad[peak]/intensity
    coherent=dot>max(5,intensity*.33)
    if coherent.mean()<.59 or any(part.mean()<.32 for part in np.array_split(coherent,3)):
        return
    far=mag[abs(grid-grid[peak])>.32]
    if max(far)>1.1*intensity:
        return
    w=weight*min(1.35,intensity/30)*coherent.mean()
    if max(far)>.78*intensity:
        w*=.62
    # A red-to-neutral transition identifies the boundary of tile.
    tile=abs(grad[peak,1])>=12
    # At the outer edge the strong colour change is usually the inner
    # edge of the gutter, 10 cm inside the laser limit (centre median).
    bias=-.10 if kind=='eave' else 0.
    return dict(n=n.tolist(),gap=round(float(grid[peak])-bias,3),w=round(float(w),3),
                kind=kind,tile=bool(tile),a=(start+bias*n).round(3).tolist(),
                b=(end+bias*n).round(3).tolist())


def register(lines):
    """Small regularised translation. Parallel observations can refine
    their common normal only. An isolated edge cannot move a roof."""
    if len(lines)<2:
        return np.zeros(2),0
    N=np.array([line['n'] for line in lines])
    y=np.array([line['gap'] for line in lines])
    w=np.array([line['w'] for line in lines])
    if w.sum()<.75:
        return np.zeros(2),0
    delta=np.zeros(2)
    for _ in range(5):
        robust=w*np.minimum(1,.18/np.maximum(abs(N@delta-y),.01))
        gram=N.T@(robust[:,None]*N)
        lam,U=np.linalg.eigh(gram)
        keep=lam>.33
        delta=U@((U.T@(N.T@(robust*y)))*keep/(lam+.50))
    support=abs(N@delta-y)<.23
    if support.sum()<2 or w[support].sum()<.68*w.sum() or np.linalg.norm(delta)>.82:
        return np.zeros(2),0
    before=w@np.minimum(abs(y),.4)
    after=w@np.minimum(abs(N@delta-y),.4)
    if before-after<.05*w.sum() or np.linalg.norm(delta)<.07:
        return np.zeros(2),0
    return delta.round(2),int(keep.sum())


def observe(ring,model,points,photo,base,extra=()):
    lines=[]
    targets=[*seams(model,geo.Polygon(ring)),*eaves(ring,model,points),*extra]
    for target in targets:
        obs=edge(photo,base,*target)
        if obs:
            lines.append(obs)
    # Withhold entire lines, not just pixels along a selected gradient.
    checks=[]
    for j,line in enumerate(lines):
        step,rank=register(lines[:j]+lines[j+1:])
        if rank:
            checks.append([line['kind'],abs(line['gap']),round(abs(line['gap']-line['n']@step),4)])
    step,rank=register(lines)
    return dict(shift=(base+step).round(2).tolist(),rank=rank,lines=lines,checks=checks)
