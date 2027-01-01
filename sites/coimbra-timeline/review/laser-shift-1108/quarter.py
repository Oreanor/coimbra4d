"""Trial on one quarter of the Baixa: raw laser points of July 2024 against the plots, as they lie and with the named shift."""
import sys,json,gzip,numpy as np
SHIFT=(.595,-.514)
X0,X1,Z0,Z1=map(int,sys.argv[1:5])
import glob
P=[]
for f in glob.glob('node_modules/.cache/coimbra-lidar/roof-points/*.laz.npy'):
    q=np.load(f,mmap_mode='r'); m=(q[:,0]>X0-5)&(q[:,0]<X1+5)&(q[:,1]>Z0-5)&(q[:,1]<Z1+5)
    if m.any(): P.append(np.c_[np.array(q[m],float),np.full(m.sum(),6)])
G=np.memmap('node_modules/.cache/coimbra-lidar/ground.bin','<u2',mode='r').reshape(-1,5200)[Z0-5+3000:Z1+5+3000,X0-5+2200:X1+5+2200]/100.
j,i=np.nonzero(G>0); P.append(np.c_[i+X0-4.5,j+Z0-4.5,G[j,i],np.full(len(i),2)])
P=np.concatenate(P)
H=[h for h in json.load(gzip.open('public/today/town.json.gz'))['houses'] if h.get('outline') and X0<h['at'][0]<X1 and Z0<h['at'][1]<Z1]
def signed(px,pz,rings):
    """metres outside the nearest plot, negative inside one"""
    best=np.full(len(px),9.)
    for r in rings:
        r=np.array(r,float); near=(px>r[:,0].min()-4)&(px<r[:,0].max()+4)&(pz>r[:,1].min()-4)&(pz<r[:,1].max()+4)
        if not near.any(): continue
        x,z=px[near],pz[near]; ins=np.zeros(len(x),bool); d=np.full(len(x),9.)
        for a,b in zip(r,np.roll(r,-1,0)):
            e=b-a; t=np.clip(((x-a[0])*e[0]+(z-a[1])*e[1])/(e@e),0,1); d=np.minimum(d,np.hypot(x-a[0]-t*e[0],z-a[1]-t*e[1]))
            c=(a[1]>z)!=(b[1]>z)
            if e[1]: ins^=c&(x<e[0]*(z-a[1])/e[1]+a[0])
        best[near]=np.minimum(best[near],np.where(ins,-d,d))
    return best
rings=[h['outline'] for h in H]; cls=P[:,3]; res={}
for name,(sx,sz) in(('как есть',(0,0)),('со сдвигом',SHIFT),('обратный сдвиг',(-.595,.514))):
    x,z=P[:,0]+sx,P[:,1]+sz; k=(x>X0+6)&(x<X1-6)&(z>Z0+6)&(z<Z1-6); d=signed(x[k],z[k],rings); c=cls[k]
    g=c==2; r=c==6
    print(name,'| земля внутри домов глубже 0,3 м:',(g&(d<-.3)).sum(),'| крыша снаружи дальше 1 м (до 4 м):',(r&(d>1)&(d<4)).sum(),'| крыша снаружи 0,3–1 м:',(r&(d>.3)&(d<=1)).sum(),'| точек крыш',r.sum(),'земли',g.sum())
