# The old aqueduct of Santa Clara (1650) on the laser survey of 2024: cross-sections of what stands, every 4 m along the lines of data/walls.json.
# Prints the height of the ground and of the wall from 5 m on one side to 5 m on the other; the wall is the round hump in the middle, or, on the slope, the step.
# Run from the root (lazrs in one of the folders of tmp/): python -X utf8 sites/coimbra-timeline/fit/clara-aqueduct-laser.py [norte|sul|encosta]
# By the street: axis to 0.2-0.3 m, about 2.1 m thick, the top 0.35 m lower at the edges, 103.7 m by the convent, 106.1 m by Rua do Milagre das Rosas.
# On the slope: a wall 4 m high, the ground behind it level with its top, 110.7 m in the north, 112.4 m in the south; at z 1355-1364 the top is 1 m lower.
import glob,json,os,sys
for p in glob.glob('tmp/*'):
    if os.path.isdir(p+'/lazrs'): sys.path.insert(0,p)
sys.path.insert(0,'sites/coimbra-timeline/data-in')
import numpy as np
from lidar_tiles import TILES,read,world
W={w['id'].rsplit('-',1)[1]:w for w in json.load(open('data/walls.json',encoding='utf8')) if w.get('site')=='aqueduto-de-santa-clara'}
names=sys.argv[1:] or ['norte','sul','encosta'];L=np.vstack([W[k]['line'] for k in names]);x0,z0=L.min(0)-8;x1,z1=L.max(0)+8;P=[]
for t in TILES:
    try: _,p=read(t)
    except Exception: continue
    x,z=world(p['x']/100,p['y']/100);m=(x>x0)&(x<x1)&(z>z0)&(z<z1)&(p['cls']!=5)
    if m.any(): P.append(np.column_stack([x[m],z[m],p['h'][m]/100]))
P=np.vstack(P);D=np.arange(-5,5.1,.75)
for k in names:
    L=np.array(W[k]['line']);lev=W[k]['level'];seg=np.hypot(*np.diff(L,axis=0).T);cum=np.r_[0,np.cumsum(seg)];print(k,round(cum[-1]),'m\n   s      x      z  level |',*['%5.1f'%d for d in D])
    for s in np.arange(2,cum[-1],4):
        i=min(np.searchsorted(cum,s)-1,len(seg)-1);t=(s-cum[i])/seg[i];p=L[i]+(L[i+1]-L[i])*t;u=(L[i+1]-L[i])/seg[i];q=P[:,:2]-p;a=q@u;d=q@np.array([-u[1],u[0]]);r=[]
        for c in D:
            m=(abs(a)<2)&(abs(d-c)<.375);r.append('%5.1f'%np.median(P[m,2]) if m.any() else '  .  ')
        print('%4.0f %6.1f %6.1f %6.1f |'%(s,*p,lev[i]+(lev[i+1]-lev[i])*t),*r)
