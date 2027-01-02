"""Run from project root with numpy, lazrs and pyproj. Read only the original DGT blocks."""
import sys
sys.path.extend(['sites/coimbra-timeline/data-in','node_modules/.cache/coimbra-lidar/calibration-20261226/lidar-deps'])
import numpy as np
from lidar_tiles import read, files
import hashlib
from pyproj import Transformer
origin=Transformer.from_crs(4326,3857,always_xy=True).transform(-8.4257,40.2091)
scale=np.cos(np.radians(40.2091))*40075016.7/(2*np.pi*6378137)
project=Transformer.from_crs(3763,3857,always_xy=True)
def world(e,n):
    u,v=project.transform(e,n)
    return (u-origin[0])*scale,(origin[1]-v)*scale
pts=[]
for t in [(-26,60),(-25,60)]:
 name,p=read(t)
 print(name,hashlib.sha256(files(t)[2].read_bytes()).hexdigest())
 p=p[(p['x']>-2506500)&(p['x']<-2497000)&(p['y']<6010000)]
 X,Z=world(.01*p['x'],.01*p['y'])
 pts.append(np.c_[X,Z,p['h']*.01,p['cls']])
a=np.vstack(pts)
print(a.shape,a.min(0),a.max(0))

X,Z,H,C=a.T
c,s=np.cos(np.deg2rad(1.8)),np.sin(np.deg2rad(1.8))
d=(X+132.9)*c+(Z-35.4)*s
x=(Z-35.4)*c-(X+132.9)*s
def fit(label,a,b,q,pivot,sign):
 aa=a[q]-pivot;bb=b[q]
 M=np.c_[aa,aa*0+1]
 t=np.linalg.lstsq(M,bb,rcond=None)[0]
 for i in range(10):
  w=np.minimum(1,.12/(abs(bb-M@t)+1e-10))**2
  t=np.linalg.lstsq(M*w[:,None],bb*w,rcond=None)[0]
 m,v=t
 print(label,len(aa),np.round([min(aa)+pivot,max(aa)+pivot,v,v+((-s*.595-c*.514)-m*(c*.595-s*.514) if sign==1 else (c*.595-s*.514)-m*(-s*.595-c*.514)),np.rad2deg(np.arctan(m))*sign,np.median(abs(bb-M@t))],3))
 return t
n=fit('N',d,x+9.95, (H>67)&(H<80.5)&(((d>4.6)&(d<11.7))|((d>20)&(d<26.8)))&(x>-10)&(x<-9),16,1)
a=fit('S',d,x-9.95, (H>74)&(H<80.5)&(d>4.4)&(d<27.4)&(x>10)&(x<10.7),16,1)
fit('W',x,d-2.4,(H>65)&(H<81.2)&(abs(x)>4)&(abs(x)<7.8)&(d>1.8)&(d<2.6),0,-1)
fit('E',x,d-38.3,(H>76)&(H<81.2)&(abs(x)<5.9)&(d>37.5)&(d<38.3),0,-1)
fit('E south arm',x,d-37.4,(H>76)&(H<81.2)&(x>8.5)&(x<13)&(d>36.2)&(d<37.4),10,-1)
print('axis',(n+a)/2)
for lo in [5,10,15,20]:
 q=(d>lo)&(d<lo+5)&(abs(x)<6)&(H>81)&(H<83.5)
 lines=[np.polyfit(x[q&(x*i>1.5)],H[q&(x*i>1.5)],1) for i in [-1,1]]
 m,b=lines[0]-lines[1]
 print(lo,q.sum(),-b/m,lines)
q=(d>5)&(d<25)&(abs(x)<6)&(abs(x)>1.5)&(H>81)&(H<83.5)
lines=[]
for i in [-1,1]:
 k=q&(x*i>0)
 lines.append(np.linalg.lstsq(np.c_[x[k],d[k]-16,np.ones(sum(k))],H[k],rcond=None)[0])
m,l,b=lines[0]-lines[1]
print('ridge',sum(q),-b/m,-b/m-s*.595-c*.514+l/m*(c*.595-s*.514),np.rad2deg(np.arctan(-l/m)))
for D in (5,16,27):
 print('depth',D,'width',19.9+(a-n)@[D-16,1],'centre',(a+n)@[D-16,1]/2)
