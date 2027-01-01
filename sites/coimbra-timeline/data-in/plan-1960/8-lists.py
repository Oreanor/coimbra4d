# what the plan of 1960 says of every house of ours: `open` (none there), `early` (today's house stood already), `drawn` (a building gone since), and what to look at among the named buildings
import json,gzip,math,sys,numpy as np,collections
from PIL import Image,ImageDraw,ImageFilter
Image.MAX_IMAGE_PIXELS=None
C=json.load(open('tmp/y1960/p32/cmp2.json')); F=C['faces']; q=json.load(open('tmp/y1960/p32/parts2.json')); K=2; X0,Z0,X1,Z1=-1420,-1910,2810,1410; W,H=(X1-X0)*K,(Z1-Z0)*K; P=lambda p:((p[0]-X0)*K,(p[1]-Z0)*K); EDGE=lambda x,z:-1375<x<2760 and -1860<z<1360
area=lambda r:abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1])))/2
O=json.loads(gzip.open('data/outlines.json.gz').read()); rings=[[[h[i]/10,h[i+1]/10] for i in range(3,len(h),2)] for h in O['houses']]; built=[h[0] for h in O['houses']]
def rect(h):
    if h.get('outline'): return h['outline']
    g=math.radians(h['turn']); ox,oz=math.sin(g),-math.cos(g); w,e=(h.get('w') or h['size'][0]),(h.get('d') or h['size'][1]); x,z=h['at']; return [[x+oz*u-ox*v,z-ox*u-oz*v] for u,v in ((-w/2,0),(w/2,0),(w/2,e),(-w/2,e))]
def paint(rs,mode='I'):
    im=Image.new(mode,(W,H)); d=ImageDraw.Draw(im)
    for i,r in enumerate(rs):
        if r: d.polygon([P(p) for p in r],fill=i+1)
    return np.array(im)
t=json.loads(gzip.open('tmp/y1960/land/y1960/town.json.gz').read()); by={h['seed']:h for h in t['houses']}
seeds=json.load(open('tmp/y1960/p32/seeds.json')); assert len(seeds)==len(rings)
no={s:i for i,s in enumerate(seeds)}
plan=paint([f['ring'] for f in F]); hm=Image.new('L',(W,H)); d=ImageDraw.Draw(hm)
for a,b in q['hatch']: d.line([P(a),P(b)],fill=255)
for r in q['ring']:
    if 4<area(r)<60: d.polygon([P(p) for p in r],fill=255)
some=(plan>0)|(np.asarray(hm.filter(ImageFilter.MaxFilter(5)))>0)
share=lambda ids,mask,n:np.bincount(ids.ravel(),weights=mask.ravel(),minlength=n)/np.maximum(1,np.bincount(ids.ravel(),minlength=n))
today=paint(rings); on=share(today,some,len(rings)+1)[1:]
mons=[m for m in t['monuments']]; mon=paint([rect(m) for m in mons]); monon=share(today,mon>0,len(rings)+1)[1:]
# houses of today: standing in our 1960 or not
there=np.array([s in by for s in seeds]); mid=[np.mean(r,0) for r in rings]; ok=np.array([EDGE(*m) for m in mid])&(monon<.5)
open_=[i for i in range(len(rings)) if ok[i] and there[i] and on[i]<.2]
cand=[i for i in range(len(rings)) if ok[i] and not there[i] and on[i]>.75 and built[i]>1960]
# candidates are believed when they and what stands fill the face they lie in
keep=np.zeros((H,W),bool); gone=set(open_); stand=paint([rect(h) if not (h['seed'] in no and no[h['seed']] in gone) else None for h in t['houses']])>0; cm=np.isin(today,np.array(cand)+1)
full=share(plan,stand|cm|(mon>0),len(F)+1)[1:]; early=[]; rebuilt=[]
for i in cand:
    x=[p[0] for p in rings[i]]; z=[p[1] for p in rings[i]]; a,b,c,e=int((min(x)-X0)*K),int((max(x)-X0)*K)+1,int((min(z)-Z0)*K),int((max(z)-Z0)*K)+1; v=plan[c:e,a:b][today[c:e,a:b]==i+1]; v=v[v>0]
    if not len(v): continue
    f=np.bincount(v).argmax()-1; (early if full[f]>.72 else rebuilt).append(i)
em=np.isin(today,np.array(early)+1); left=share(plan,stand|em|(mon>0),len(F)+1)[1:]
drawn=[i for i in range(len(F)) if left[i]<.25 and EDGE(*np.mean(F[i]['ring'],0))]; part=[i for i in range(len(F)) if .25<=left[i]<.6]
print('today in reach',int(ok.sum()),'open',len(open_),'early',len(early),'candidates not believed',len(rebuilt),'drawn',len(drawn),round(sum(F[i]['area'] for i in drawn)),'partly',len(part),round(sum(F[i]['area'] for i in part)))
other=[h for h in t['houses'] if h['seed'] not in no and EDGE(*h['at'])]; om=paint([rect(h) for h in other]); oo=share(om,some,len(other)+1)[1:]; print('houses without an outline of today',len(other),'on bare paper',int((oo<.2).sum()),[(other[i]['seed'],[round(v) for v in other[i]['at']]) for i in np.where(oo<.2)[0]][:12])
mo=share(mon,some,len(mons)+1)[1:]; print('named buildings on bare paper',[(mons[i]['id'],round(float(mo[i]),2)) for i in range(len(mons)) if mo[i]<.15 and EDGE(*mons[i]['at']) and mons[i]['size'][0]*mons[i]['size'][1]>60])
for y in (1934,2026):
    u=json.loads(gzip.open('public/y1934/town.json.gz' if y==1934 else 'public/today/town.json.gz').read()); mm=[m for m in u['monuments'] if m['id'] not in {k['id'] for k in mons}]; pm=paint([rect(m) for m in mm]); dm=np.isin(plan,np.array(drawn)+1); s=share(pm,dm,len(mm)+1)[1:]; print(y,'named, not in our 1960, where the plan has a building we lack',[(mm[i]['id'],round(float(s[i]),2)) for i in range(len(mm)) if s[i]>.35])
json.dump(dict(open=open_,early=early,rebuilt=rebuilt,drawn=drawn,part=part,left=[round(float(v),2) for v in left]),open('tmp/y1960/p32/lists.json','w'))
