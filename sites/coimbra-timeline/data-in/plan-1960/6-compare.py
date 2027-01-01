# our houses of 1960 against the faces of the plan
import json,gzip,math,sys,numpy as np,collections
from PIL import Image,ImageDraw,ImageFilter
Image.MAX_IMAGE_PIXELS=None
T=sys.argv[1] if len(sys.argv)>1 else 'tmp/y1960/land/y1960/town.json.gz'
K=2; X0,Z0,X1,Z1=-1420,-1910,2810,1410; W,H=(X1-X0)*K,(Z1-Z0)*K; P=lambda p:((p[0]-X0)*K,(p[1]-Z0)*K)
F=[]; seen=set()
for f in json.load(open('tmp/y1960/p32/faces.json')):
    k=(round(f['area']),round(sum(p[0] for p in f['ring'])/len(f['ring'])),round(sum(p[1] for p in f['ring'])/len(f['ring'])))
    if f['area']<8 or f['line']/f['area']<.075 or k in seen: continue
    seen.add(k); F.append(f)
# small outlines too small for a line of the hatching
q=json.load(open('tmp/y1960/p32/parts2.json')); area=lambda r:abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1])))/2
ids=Image.new('I',(W,H)); D=ImageDraw.Draw(ids)
for i,f in enumerate(F): D.polygon([P(p) for p in f['ring']],fill=i+1)
plan=np.array(ids); hm=Image.new('L',(W,H)); d=ImageDraw.Draw(hm)
for a,b in q['hatch']: d.line([P(a),P(b)],fill=255)
any_=(plan>0)|(np.asarray(Image.fromarray(np.asarray(hm)).filter(ImageFilter.MaxFilter(5)))>0); sm=Image.new('L',(W,H)); d=ImageDraw.Draw(sm)
for r in q['ring']:
    if 4<area(r)<60: d.polygon([P(p) for p in r],fill=1)
any_|=np.asarray(sm)>0
t=json.loads(gzip.open(T).read())
def rect(h):
    if h.get('outline'): return h['outline']
    g=math.radians(h['turn']); ox,oz=math.sin(g),-math.cos(g); w,e=(h.get('w') or h['size'][0]),(h.get('d') or h['size'][1]); x,z=h['at']; return [[x+oz*u-ox*v,z-ox*u-oz*v] for u,v in ((-w/2,0),(w/2,0),(w/2,e),(-w/2,e))]
oi=Image.new('I',(W,H)); O=ImageDraw.Draw(oi); ours=t['houses']+t['monuments']
for i,h in enumerate(ours): O.polygon([P(p) for p in rect(h)],fill=i+1)
us=np.array(oi); n=len(ours)+1; m=len(F)+1; nh=len(t['houses'])
S=np.bincount(us.ravel(),minlength=n); E=np.bincount(us.ravel(),weights=any_.ravel(),minlength=n); S2=np.bincount(plan.ravel(),minlength=m); E2=np.bincount(plan.ravel(),weights=(us>0).ravel(),minlength=m); EM=np.bincount(plan.ravel(),weights=(us>nh).ravel(),minlength=m)
res=[]
for i,h in enumerate(t['houses']):
    x,z=np.mean(rect(h),0)
    if S[i+1] and -1375<x<2760 and -1860<z<1360: res.append(dict(seed=h['seed'],at=[round(float(x),1),round(float(z),1)],built=h.get('built'),age=h.get('age'),area=round(S[i+1]/K/K),on=round(float(E[i+1]/S[i+1]),2)))
gone=[dict(i=i,area=f['area'],on=round(float(E2[i+1]/max(1,S2[i+1])),2),mon=round(float(EM[i+1]/max(1,S2[i+1])),2),at=[round(float(v)) for v in np.mean(f['ring'],0)],corners=len(f['ring'])) for i,f in enumerate(F)]
print('plan',len(F),round(sum(f['area'] for f in F)),'ours',len(res)); print('ours on plan',np.histogram([r['on'] for r in res],bins=10,range=(0,1))[0].tolist()); print('plan under ours',np.histogram([g['on'] for g in gone],bins=10,range=(0,1))[0].tolist())
bare=[r for r in res if r['on']<.2]; miss=[g for g in gone if g['on']<.2]; print('bare',len(bare),sum(r['area'] for r in bare),'missing',len(miss),round(sum(g['area'] for g in miss))); print('missing big',[(round(g['area']),g['at']) for g in sorted(miss,key=lambda g:-g['area'])[:24]])
json.dump(dict(faces=F,bare=bare,miss=miss,all=res,gone=gone),open('tmp/y1960/p32/cmp2.json','w'))
