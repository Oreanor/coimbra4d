# the hatched outlines of the plan as buildings; each of ours of 1960 against them, and the other way round
import json,gzip,math,sys,numpy as np
from PIL import Image,ImageDraw
Image.MAX_IMAGE_PIXELS=None
T=sys.argv[1] if len(sys.argv)>1 else 'tmp/y1960/land/y1960/town.json.gz'
L=json.load(open('tmp/y1960/p32/lines.json')); K=2; X0,Z0,X1,Z1=-1420,-1910,2810,1410; W,H=(X1-X0)*K,(Z1-Z0)*K; P=lambda q:((q[0]-X0)*K,(q[1]-Z0)*K)
def area(r): return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1]))/2
ring,hatch,open_=[],[],[]
for o in L:
    if o['sc']!=[0,0,0]: continue
    for r,cl in o['subs']:
        if len(r)==2:
            (a,b),(c,d)=r; g=math.degrees(math.atan2(d-b,c-a))%180; hatch.append((a,b,c,d,g))
        elif cl or math.dist(r[0],r[-1])<.6: ring.append(r if cl else r[:-1])
        else: open_.append(r)
h=np.array(hatch); hist=np.histogram(h[:,4],bins=36,range=(0,180))[0]; print('rings',len(ring),'open',len(open_),'two-point lines',len(h),'direction histogram',hist.tolist())
json.dump(dict(ring=ring,hatch=hatch,open=open_),open('tmp/y1960/p32/parts.json','w'))
ar=np.array([abs(area(r)) for r in ring]); print('ring areas',np.percentile(ar,[1,10,25,50,75,90,99]).round(0).tolist())
