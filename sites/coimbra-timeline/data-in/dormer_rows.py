"""Crosswise ridge lines on a repeated row of dormers."""
import numpy as np
import shapely as geo
from lidar_ortho import levels
from cmc_roofs import ring_at


def ridge_fit(u,y):
    # Robust symmetric two-pitch model. Return height on the centreline,
    # leaving out low returns which may belong to the wall below the lip.
    middle=np.median(u)
    center=middle+np.arange(-.50,.501,.025)
    pitch=np.arange(.23,.801,.025)
    z=y+abs(u-center[:,None,None])*pitch[None,:,None]
    top=np.median(z,axis=2)
    err=abs(z-top[:,:,None])
    loss=np.minimum(err,.20).mean(axis=2)+.04*abs(pitch-.48)+.018*abs(center[:,None]-middle)
    i,j=np.unravel_index(np.argmin(loss),loss.shape)
    mid=center[i]
    if min(mid-u.min(),u.max()-mid)<.19 or loss[i,j]>.122:
        return
    return mid,pitch[j],top[i,j]


def rows(model,train,ring):
    if not model or len(model['slopes'])!=2 or len(model['groups'])!=1 or model.get('caps'):
        return []
    poly=geo.Polygon(ring).buffer(-.28)
    pts=train[geo.contains_xy(poly,*train[:,:2].T)]
    if len(pts)<80:
        return []
    z,owner=levels(model,pts[:,:2])
    dz=pts[:,2]-z
    planes=np.array(model['slopes'])
    a,b=planes[:,:2]
    if a@b>-.09:
        return []
    results=[]
    for k in (0,1):
        n=(a-b)*(1-2*k)/np.linalg.norm(a-b)
        t=np.array([n[1],-n[0]])
        axes=np.array([t,n])
        u,d=(pts[:,:2]@axes.T).T
        high=np.flatnonzero((owner==k)&(dz>.395)&(dz<2.55))
        high=high[np.argsort(u[high])]
        clusters=[]
        for ids in np.split(high,np.flatnonzero(np.diff(u[high])>1.18)+1):
            if not 5<=len(ids)<=38 or not .72<np.ptp(u[ids])<2.85 or np.ptp(d[ids])<.84:
                continue
            fit=ridge_fit(u[ids],pts[ids,2])
            if not fit:
                continue
            mid,pitch,alt=fit
            good=ids[abs(pts[ids,2]+pitch*abs(u[ids]-mid)-alt)<.23]
            if len(good)<5 or np.ptp(d[good])<.80:
                continue
            low,high_d=np.min(d[good]),np.max(d[good])
            clusters.append(dict(k=k,axes=axes,mid=mid,pitch=pitch,alt=alt,
                                 low=low,end=high_d,points=len(good)))
        if len(clusters)<3:
            continue
        central=np.median([c['alt'] for c in clusters])
        front=np.median([c['low'] for c in clusters])
        valid=[c for c in clusters if abs(c['alt']-central)<.55 and abs(c['low']-front)<.95]
        if len(valid)<3:
            continue
        gaps=np.diff([c['mid'] for c in valid])
        if np.median(gaps)<2.35 or np.median(gaps)>6.4:
            continue
        # Wall echoes can sit directly below the projecting lip. Keep
        # the vertical front behind their outer band, not in the street.
        wall=d[(abs(d-front)<1)&(dz< -1.5)]
        limit=np.percentile(wall,75)+.10 if len(wall)>=8 else front-.14
        for c in valid:
            c['front']=front
            c['limit']=min(front+.45,limit)
            results.append(c)
    return results


def row_lines(groups):
    for c in groups:
        t,n=c['axes']
        mid=c['mid']*t
        yield 'dormer',mid+n*c['low'],mid+n*c['end'],.70


def tiled_front(photo,group):
    # Locate the start of continuous tile colour on a row, avoiding
    # bright metal gutters and the shadow below the dormer windows.
    c=group[0]
    cross=np.array([v['mid']+w for v in group for w in (-.43,-.21,0,.21,.43)])
    depths=c['front']+np.arange(-4,20)*.05
    positions=np.stack(np.meshgrid(cross,depths),axis=-1)@c['axes']
    redness=np.median(photo.sample(positions)[:,:,1],axis=1)
    target=np.median(redness[-7:])*.80
    if target>23 and redness[-5:].mean()-redness[:4].mean()>13:
        for i in range(13):
            if min(redness[i:i+3])>=target:
                return max(c['limit'],depths[i])
    return max(c['limit'],c['front'])


def gables(model,photo,ring,groups):
    poly=geo.Polygon(ring-ring[0]).buffer(-.19)
    starts={k:tiled_front(photo,[g for g in groups if g['k']==k]) for k in {g['k'] for g in groups}}
    for c in groups:
        t,n=c['axes']
        mid,pitch,alt=c['mid'],c['pitch'],c['alt']
        # Search for a persistent light/dark boundary between the two
        # pitches, then the edges of the tiled surface on either side.
        v=np.linspace(c['low'],c['end'],15)
        u=np.arange(-30,31)*.05
        pixels=photo.sample((u[:,None,None]+mid)*t+v[None,:,None]*n)
        profile=np.median(pixels,axis=1)
        grad=np.linalg.norm(profile[4:]-profile[:-4],axis=1)
        offsets=u[2:-2]
        peak=np.argmax(grad-140*abs(offsets))
        if abs(offsets[peak])>.34 or grad[peak]<17 or np.median(profile[22:39,1])<20:
            continue
        centre=mid+.35*offsets[peak]
        widths=np.arange(.65,1.151,.05)
        score=sum(np.interp(centre-mid+side*widths,offsets,grad) for side in (-1,1))
        half=widths[np.argmax(score-110*abs(widths-.87))]
        lip=alt-half*pitch
        # The back must remain above the parent pitch at both corners.
        pl=np.array(model['slopes'][c['k']])
        rear=(lip-.205-pl[2]-centre*(t@pl[:2])-half*abs(t@pl[:2]))/(n@pl[:2])
        start=starts[c['k']]
        end=min(rear,c['end']+.25)
        while end-start>1.14:
            corners=ring_at([centre-half,start],[centre+half,end],c['axes'])
            if poly.contains(geo.Polygon(corners)):
                break
            start+=.06
        else:
            continue
        z,faces=levels(model,corners)
        if (faces!=c['k']).any() or lip-max(z)<.18 or lip-max(z[[0,3]])<.85:
            continue
        cap=dict(plane=[0,0,round(float(lip),4)],ring=(corners+ring[0]).round(3).tolist(),
                 gable=round(float(alt-lip),4),dormer=True,tiled=True)
        yield dict(kind='gable',feature=cap,evidence=[c['points'],round(float(grad[peak]),1)])
