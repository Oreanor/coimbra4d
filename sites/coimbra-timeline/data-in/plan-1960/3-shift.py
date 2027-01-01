# the plan of fig. 32 lies a little off in places: the shift that lays it best on the houses that stood before 1945 and stand still, window by window
import json,gzip,math,sys,numpy as np
from PIL import Image,ImageDraw
Image.MAX_IMAGE_PIXELS=None
t=json.loads(gzip.open('tmp/y1960/land/y1960/town.json.gz').read())
K=1; X0,Z0,X1,Z1=-1500,-2000,2900,1500; W,H=(X1-X0)*K,(Z1-Z0)*K
q=json.load(open('tmp/y1960/p32/parts.json'))
# closed outlines with hatching in them: enough of the plan for this step
hat=[(a,b,c,e) for a,b,c,e,g in q['hatch'] if 126<g<138]; M=np.array([((a+c)/2,(b+e)/2) for a,b,c,e in hat]); ln=np.array([math.hypot(c-a,e-b) for a,b,c,e in hat])
def size(r): return abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1])))/2
def hatched(r):
    A=size(r)
    if not 6<A<9000: return False
    on=np.zeros(len(M),bool)
    for (a,b),(c,d) in zip(r,r[1:]+r[:1]):
        if b!=d: on^=((b>M[:,1])!=(d>M[:,1]))&(M[:,0]<(c-a)*(M[:,1]-b)/(d-b)+a)
    return ln[on].sum()>=min(A/9,4)
B=[dict(ring=r) for r in q['ring'] if hatched(r)]; print('outlines',len(B)); pm=Image.new('L',(W,H)); d=ImageDraw.Draw(pm)
for b in B: d.polygon([(p[0]-X0,p[1]-Z0) for p in b['ring']],fill=1)
plan=np.asarray(pm).astype(np.int32)
um=Image.new('L',(W,H)); d=ImageDraw.Draw(um); n=0; cen=[]
def rect(h):
    if h.get('outline'): return h['outline']
    g=math.radians(h['turn']); ox,oz=math.sin(g),-math.cos(g); w,e=(h.get('w') or h['size'][0]),(h.get('d') or h['size'][1]); x,z=h['at']; return [[x+oz*u-ox*v,z-ox*u-oz*v] for u,v in ((-w/2,0),(w/2,0),(w/2,e),(-w/2,e))]
for h in t['houses']:
    if h.get('built') and h['built']<1962 and h.get('outline'): d.polygon([(p[0]-X0,p[1]-Z0) for p in h['outline']],fill=1); cen.append(h['at'])
us=np.asarray(um).astype(np.int32); cen=np.array(cen)
R=12; out=[]; S=130
for cx in range(-1400,2850,130):
    for cz in range(-1900,1450,130):
        a,b,c,e=cx-S-X0,cx+S-X0,cz-S-Z0,cz+S-Z0; a,c=max(R,a),max(R,c); b,e=min(W-R,b),min(H-R,e); u=us[c:e,a:b]; 
        if u.sum()<700 or plan[c:e,a:b].sum()<700: continue
        best=[(int((u*plan[c+dz:e+dz,a+dx:b+dx]).sum()),-abs(dx)-abs(dz),dx,dz) for dx in range(-R,R+1) for dz in range(-R,R+1)]; best.sort(reverse=True); s,_,dx,dz=best[0]; zero=int((u*plan[c:e,a:b]).sum()); m=min(u.sum(),plan[c:e,a:b].sum())
        out.append((cx,cz,dx,dz,round(s/m,2),round(zero/m,2),int(m)))
out=np.array(out); good=out[(out[:,4]>.55)]; print(len(out),'windows, good',len(good)); print('shift of the plan against us: dx',np.percentile(good[:,2],[5,25,50,75,95]),'dz',np.percentile(good[:,3],[5,25,50,75,95]))
for r in out[np.argsort(-np.hypot(out[:,2],out[:,3]))][:14]: print(r.tolist())
json.dump(good.tolist(),open(sys.argv[1] if len(sys.argv)>1 else 'tmp/y1960/p32/shift.json','w'))
