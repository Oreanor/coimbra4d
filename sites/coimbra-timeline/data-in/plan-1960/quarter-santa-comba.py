import json,gzip,math,sys
import numpy as np
from PIL import Image,ImageDraw
V=[v['l'] for v in json.load(open('tmp/y1960/vec60.json')) if '(0, 0, 0)' in v['k']]
def ln(l): return sum(math.dist(a,b) for a,b in zip(l,l[1:]))
poly=[l for l in V if len(l)>=4 and math.dist(l[0],l[-1])<.5 and ln(l)<250]
p='data/plan-1960.json'; raw=open(p,encoding='utf8',newline='').read(); P=json.loads(raw); op,ea=set(P['open']),set(P['early'])
X0,X1,Z0,Z1=-1145,-985,1090,1295; G=6; N=(int((X1-X0+60)*G),int((Z1-Z0+60)*G)); ox,oz=X0-30,Z0-30
mv=lambda z:(-max(0,z-1070)*.007,-max(0,z-1070)*.034)
def M(L):
    im=Image.new('1',N); d=ImageDraw.Draw(im)
    for o in L: d.polygon([((x-ox)*G,(z-oz)*G) for x,z in o],fill=1)
    return np.array(im)
sh=[]
for l in poly:
    cx,cz=sum(q[0] for q in l)/len(l),sum(q[1] for q in l)/len(l)
    if X0-25<cx<X1+25 and Z0-25<cz<Z1+25: dx,dz=mv(cz); sh.append([[x+dx,z+dz] for x,z in l])
plan=M(sh); T=[h for h in json.load(gzip.open('public/today/town.json.gz'))['houses'] if h.get('outline') and X0<h['at'][0]<X1 and Z0<h['at'][1]<Z1]
no,ne,rm=set(),set(),set(); now=[]
for h in T:
    m=M([h['outline']]); c=(m&plan).sum()/m.sum(); s=h['seed']; b=h.get('built') or 0
    if c>=.42:
        now.append(h['outline'])
        if s in op: rm.add(s)
        if b>1960 and s not in ea: ne.add(s)
    elif c<.3 and b<=1960 and s not in op: no.add(s)
    elif c<.3 and s in ea: rm.add(s)
    if .3<=c<.42: print('unsure',s,[round(v) for v in h['at']],b,round(float(c),2),'open' if s in op else '')
nm=M(now); keep=[]; gone=[]
for k,d in enumerate(P['drawn']):
    o=[[d[i]/10,d[i+1]/10] for i in range(1,len(d),2)]; cx,cz=sum(q[0] for q in o)/len(o),sum(q[1] for q in o)/len(o)
    if not(X0<cx<X1 and Z0<cz<Z1): keep.append(d); continue
    dx,dz=mv(cz); o=[[x+dx,z+dz] for x,z in o]; m=M([o]); c=float((m&nm).sum()/m.sum()); print('drawn',k,round(cx),round(cz),'stands today',round(c,2))
    if c<.45: keep.append([d[0]]+[round(v*10) for q in o for v in q])
    else: gone.append(k)
print('back from open',len(rm),'newly early',len(ne),'newly open',len(no),'drawn dropped',len(gone))
P2=dict(P); P2['open']=sorted((op-rm)|no); P2['early']=sorted(((ea|ne)-(rm&ea))); P2['drawn']=keep; print({k:len(P2[k]) for k in('open','early','drawn')},{k:len(P[k]) for k in('open','early','drawn')})
if len(sys.argv)>1:
    import re; print(repr(raw[:60]),repr(raw[500:640])); json.dump(P2,open('tmp/y1960/plan-new.json','w'))
