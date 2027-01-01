"""How far an air photograph lies from the laser: roofs are lit by their slope, so the shift where
brightness is explained best by the laser's slopes is the shift between the two. No eaves, no shadows' edges."""
import sys,glob,re,numpy as np
def uniform_filter(a,k):
    h=k//2; b=np.pad(a.astype('f8'),h+1,mode='edge').cumsum(0).cumsum(1)
    return ((b[k:,k:]-b[:-k,k:]-b[k:,:-k]+b[:-k,:-k])/k/k)[:a.shape[0],:a.shape[1]] if k>1 else a
def map_coordinates(a,rc,order=1):
    r,c=rc; i,j=np.floor(r).astype(int),np.floor(c).astype(int); u,v=r-i,c-j
    return a[i,j]*(1-u)*(1-v)+a[i+1,j]*u*(1-v)+a[i,j+1]*(1-u)*v+a[i+1,j+1]*u*v
W=5200
L=np.fromfile('node_modules/.cache/coimbra-lidar/roof.bin','<u2').reshape(-1,W)/100.
def tile(path,x0,z0,n,step,load=None):
    im=(load or (lambda:np.fromfile(path,'u1').reshape(n,n,3)))().astype('f4')
    size=int(n*step); r,c=z0+3000,x0+2200
    if c<0 or r<0: return None
    h=L[r:r+size,c:c+size]
    if h.shape!=(size,size): return None
    ok=h>0
    for a in(0,1):
        for s in(1,-1): ok&=(np.abs(np.roll(h,s,a)-h)<.9)
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2; gz=(np.roll(h,-1,0)-np.roll(h,1,0))/2
    s=np.hypot(gx,gz); red=uniform_filter(im[...,0]-im[...,2],3)
    rr,cc=np.nonzero(ok&(s<.9)); inside=(rr>6)&(rr<size-7)&(cc>6)&(cc<size-7); rr,cc=rr[inside],cc[inside]
    px=lambda v,d:(v+.5+d)/step-.5
    # tiles only: red against blue
    keep=map_coordinates(red,[px(rr,0),px(cc,0)],order=1)>25; rr,cc=rr[keep],cc[keep]
    if len(rr)<2000: return None
    lum=uniform_filter(im.mean(2),round(1.5/step)|1)
    X=np.stack([np.ones(len(rr)),gx[rr,cc],gz[rr,cc]],1); blk=(rr//60)*1000+cc//60
    order=np.argsort(blk); rr,cc,X,blk=rr[order],cc[order],X[order],blk[order]; cut=np.flatnonzero(np.diff(blk))+1
    groups=[g for g in np.split(np.arange(len(rr)),cut) if len(g)>150]
    qs=[np.linalg.qr(X[g])[0] for g in groups]
    D=np.arange(-1.5,1.51,.5); E=np.zeros((len(D),len(D)))
    for i,dz in enumerate(D):
        for j,dx in enumerate(D):
            v=map_coordinates(lum,[px(rr,dz),px(cc,dx)],order=1)
            for g,q in zip(groups,qs):
                y=v[g]-v[g].mean(); t=(y**2).sum(); E[i,j]+=len(g)*((q.T@y)**2).sum()/t if t else 0
    n=sum(map(len,groups)); E/=n; i,j=np.unravel_index(E.argmax(),E.shape)
    if not(0<i<len(D)-1 and 0<j<len(D)-1): return n,None,None,E.max()
    f=lambda a,b,c:(a-c)/(2*(a-2*b+c))
    return n,D[j]+.5*f(E[i,j-1],E[i,j],E[i,j+1]),D[i]+.5*f(E[i-1,j],E[i,j],E[i+1,j]),E.max()
if __name__=='__main__':
    from PIL import Image
    kind=sys.argv[1]; jobs=[]
    if kind.startswith('cmc'):
        root='node_modules/.cache/coimbra-lidar/cmc/'+('2021/' if kind=='cmc2021' else '')
        for p in sorted(glob.glob(root+'*.rgb')):
            x,z=map(int,re.search(r'(-?\d+)_(-?\d+)\.rgb',p).groups())
            jobs.append((p,x-24,z-24,496,lambda p=p:np.fromfile(p,'u1').reshape(496,5,496,5,3).mean((1,3))))
    else:
        for d in('today26','step5'):
            for p in sorted(glob.glob(f'library/coimbra/orthophotos/{d}-dgt-ortos/{kind}-*.img')):
                m=re.search(r'-(\d)(-?\d)\.img',p)
                jobs.append((p,-1850+925*int(m[1]),-1850+925*int(m[2]),1850,lambda p=p:np.asarray(Image.open(p).convert('RGB'))))
    R=[]
    for p,x0,z0,n,load in jobs:
        r=tile(p,x0,z0,n,.5,load)
        if r and r[1] is not None: R.append((*r,x0,z0))
    A=np.array(R); w=A[:,0]*A[:,3]; k=len(A)
    b=np.random.default_rng(1).integers(0,k,(2000,k))
    for c,n in((1,'x'),(2,'z')):
        m=np.average(A[:,c],weights=w); e=(A[b,c]*w[b]).sum(1)/w[b].sum(1)
        print(kind,'квадратов',k,'из',len(jobs),n,'%+.3f ± %.3f'%(m,e.std()),'медиана %+.3f'%np.median(A[:,c]),'R2 %.2f'%np.average(A[:,3],weights=w))
