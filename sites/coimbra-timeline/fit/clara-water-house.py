# The first inspection house (claraboia) of the old aqueduct of Santa Clara on the laser survey of 2024: a square with a flat ledge and a stone pyramid.
# Run from the root (lazrs in one of the folders of tmp/): python -X utf8 sites/coimbra-timeline/fit/clara-water-house.py
# Prints: middle (-996.1, 1191.9), sides 5.15 m turned 8.6 degrees, ledge at 113.4 m, pyramid 3.2-3.4 m high on a square of 3.2-3.5 m; the terrace behind it at 110.8, the slope before it at 106.8.
import glob,os,sys
for p in glob.glob('tmp/*'):
    if os.path.isdir(p+'/lazrs'): sys.path.insert(0,p)
sys.path.insert(0,'sites/coimbra-timeline/data-in')
import numpy as np
from lidar_tiles import read,world
_,p=read((-26,58));x,z=world(p['x']/100,p['y']/100);m=(abs(x+996)<9)&(abs(z-1192)<9);P=np.column_stack([x[m],z[m],p['h'][m]/100,p['cls'][m]])
Q=P[np.isin(P[:,3],[1,6])&(abs(P[:,0]+995.9)<3.6)&(abs(P[:,1]-1192)<3.6)&(P[:,2]>112.6)][:,:3]
def turned(q,cx,cz,a):
    c,s=np.cos(a),np.sin(a);d=q[:,:2]-[cx,cz];return d[:,0]*c+d[:,1]*s,-d[:,0]*s+d[:,1]*c
def miss(f):
    u,v=turned(Q,*f[:3]);return np.minimum(abs(f[3]+np.maximum(0,f[5]*(1-np.maximum(abs(u),abs(v))/f[4]))-Q[:,2]),.6).mean()
f=np.array([-995.9,1192,.17,113.4,1.9,3.0]);step=np.array([.3,.3,.1,.1,.3,.4]);best=miss(f);R=np.random.default_rng(1)
for k in range(9000):
    g=f+R.normal(size=6)*step*.999**(k/3);e=miss(g)
    if e<best:best,f=e,g
u,v=turned(Q,*f[:3]);l=abs(Q[:,2]-f[3])<.3
print('middle',f[:2].round(2),'turn',round(float(np.degrees(f[2])),1),'ledge',round(f[3],2),'pyramid half',round(f[4],2),'rise',round(f[5],2),'miss',round(best,2),'| sides',*(round(float(np.ptp(np.percentile(w[l],[1,99]))),2) for w in (u,v)))
G=P[P[:,3]==2];print('ground behind',np.median(G[(G[:,0]<-998.8)&(G[:,0]>-1000)&(abs(G[:,1]-1192)<2),2]).round(2),'before',np.median(G[(G[:,0]>-993.4)&(G[:,0]<-992.9)&(abs(G[:,1]-1192)<2),2]).round(2))
