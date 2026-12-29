"""Cross sections along eaves. Find steep skirts and repeated protrusions."""
import numpy as np


def section_fit(u,d,h,width):
    # Robustly vote for a tiled background, not the wall just below the eaves.
    idx = (u>.32)&(u<width-.32)&(d>.78)&(d<3.45)
    if idx.sum()<22:
        return
    selected = h[idx]
    pitches = np.arange(.15,.83,.025)
    fits = selected[:,None]-d[idx,None]*pitches
    intercepts = np.arange(np.median(selected)-2.5,np.median(selected)+.4,.05)
    if not len(intercepts):
        return
    counts = np.stack([np.histogram(p,intercepts)[0] for p in fits.T])
    votes = np.sum([counts[:,i:i+counts.shape[1]-5] for i in range(6)],axis=0)
    k,j = np.unravel_index(votes.argmax(),votes.shape)
    line = np.array([pitches[k],intercepts[j]+.15])
    for _ in range(3):
        ok = idx&(abs(h-line[0]*d-line[1])<.205)
        if ok.sum()<max(13,idx.sum()*.34) or np.ptp(u[ok])<width*.57 or np.ptp(d[ok])<1.38:
            return
        line = np.polyfit(d[ok],h[ok],1)
    if .13<line[0]<.88:
        return line


def align_peaks(peaks,vu,vd,vh):
    """Match the entire row with one translation. A chimney is a distinct peak."""
    centres = np.array([[p['along'],p['inset'],p['top']] for p in peaks])
    pts = np.column_stack((vu,vd,vh))
    if not len(pts):
        return None
    # Use one common XYZ offset, without moving any laser footprint.
    grid = np.stack(np.meshgrid(np.arange(-1.6,1.61,.2),np.arange(-1.2,1.21,.2),np.arange(-.6,.61,.15)),3).reshape(-1,3)
    costs = []
    for centre in centres:
        delta = pts-centre
        delta = delta[(abs(delta[:,0])<2.6)&(abs(delta[:,1])<2.35)&(abs(delta[:,2])<1.12)]
        if len(delta)<2:
            return None
        fit = ((delta[:,None,:]-grid)/[.5,.68,.39])**2
        dist = fit.sum(2)
        costs.append(np.minimum(np.partition(dist,1,axis=0)[:2].mean(0),6))
    shift = grid[np.argmin(np.sum(costs,axis=0)+.16*np.sum(grid**2,axis=1))]
    dist = ((pts[:,None,:2]-centres[None,:,:2]-shift[:2])/[.73,.9])**2
    distance = dist.sum(2)+((vh[:,None]-shift[2]-centres[:,2])/.46)**2
    match = distance.argmin(1)
    for i,peak in enumerate(peaks):
        near = vh[(match==i)&(distance[:,i]<1.55)]-shift[2]
        peak.update(video=len(near),videoTop=round(float(np.median(near)),2) if len(near) else None)
    return shift.round(2).tolist()


def profiles(points,video,ring,photo):
    for edge,o in enumerate(ring):
        direction = ring[(edge+1)%len(ring)]-o
        width = np.linalg.norm(direction)
        if width<5.5:
            continue
        t = direction/width
        n = np.array([t[1],-t[0]])
        u = (points[:,:2]-o)@t
        d = (points[:,:2]-o)@n
        h = points[:,2]
        line = section_fit(u,d,h,width)
        if line is None:
            continue
        pitch,start = line
        residual = h-start-pitch*d
        vu,vd = (video[:,:2]-o)@t,(video[:,:2]-o)@n
        vh = video[:,2]
        # Check for a break sustained over a run, not a few isolated low points.
        low = (u>.4)&(u<width-.4)&(d>.18)&(d<2.1)&(residual<-.16)&(residual>-2.4)
        if low.sum()>=7:
            for inc in np.arange(max(.4,.8-pitch),1.85-pitch,.06):
                hinge = np.median(d[low]-residual[low]/inc)
                if not .85<hinge<2.3:
                    continue
                leg = (u>.4)&(u<width-.4)&(d>.18)&(d<hinge)
                good = leg&(abs(residual-(d-hinge)*inc)<.17)
                if good.sum()<max(7,.63*leg.sum()) or np.ptp(d[good])<.52 or np.ptp(u[good])<.56*width:
                    continue
                span = np.linspace(*np.percentile(u[good],[5,95]),21)
                strip = o-ring[0]+span[:,None]*t+n*hinge
                change = np.linalg.norm(np.median(photo.sample(strip+n*.26)-photo.sample(strip-n*.26),0))
                if change<15:
                    continue
                skirt = (vu>.4)&(vu<width-.4)&(vd>.15)&(vd<hinge-.15)
                err = vh-start-pitch*vd
                v = skirt&(abs(err-(vd-hinge)*inc)<.28)&(abs(err)>.25)
                yield dict(kind='mansard',edge=edge,hinge=round(float(hinge),2),
                           pitches=[round(float(pitch),3),round(float(pitch+inc),3)],
                           laser=int(good.sum()),contrast=round(float(change),1),video=int(v.sum()))
                break
        elevated = (u>.44)&(u<width-.44)&(d>.78)&(d<3.05)&(residual>.43)&(residual<3.3)
        ids = np.where(elevated)[0]
        if len(ids)<7:
            continue
        ids = ids[np.argsort(u[ids])]
        peaks = []
        # First isolate tall narrow stacks between consecutive dormers.
        for tall in [True,False]:
            ix = ids[(residual[ids]>1.78)==tall]
            for group in np.split(ix,np.flatnonzero(np.diff(u[ix])>.89)+1):
                if len(group)<(2 if tall else 3) or np.ptp(u[group])>2.42 or np.ptp(h[group])>.84:
                    continue
                centre = np.mean([u[group].min(),u[group].max()])
                inset = d[group].min()
                z = np.percentile(h[group],90)
                hw = np.clip(np.ptp(u[group])/2+.20,.32 if tall else .63,.55 if tall else 1.18)
                across = np.arange(-1.5,1.51,.1)
                along = np.linspace(inset,inset+(1.15 if not tall else .55),9)
                patch = o-ring[0]+(centre+across[:,None,None])*t+along[None,:,None]*n
                signal = photo.sample(patch)
                contrast = np.linalg.norm(np.median(signal[3:]-signal[:-3],axis=1),axis=1)
                if contrast.max()<10:
                    continue
                # Allow small in-plane registration errors. Every window must
                # have its own high video returns, never copy another window.
                hit = (abs(vu-centre)<hw+.42)&(vd>-.4)&(vd<inset+1.25)&(abs(vh-z)<.48)
                peaks.append(dict(kind='stack' if tall else 'dormer',along=round(float(centre),2),
                                  inset=round(float(inset),2),half=round(float(hw),2),top=round(float(z),2),
                                  laser=len(group),video=int(hit.sum()),contrast=round(float(contrast.max()),1),
                                  videoTop=round(float(np.median(vh[hit])),2) if hit.any() else None))
        windows = [p for p in peaks if p['kind']=='dormer']
        if len(windows)<3:
            continue
        gaps = np.diff([p['along'] for p in windows])
        if min(gaps)<2 or max(gaps)>1.5*min(gaps) or np.ptp([p['top'] for p in windows])>.55:
            continue
        shift = align_peaks(peaks,vu,vd,vh)
        yield dict(shift=shift,kind='row',edge=edge,pitch=round(float(pitch),3),eaves=round(float(start),2),peaks=peaks)
