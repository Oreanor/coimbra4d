# the lists turned into data/plan-1960.json
import json,gzip,math,numpy as np
L=json.load(open('tmp/y1960/p32/lists.json')); F=json.load(open('tmp/y1960/p32/cmp2.json'))['faces']; seeds=json.load(open('tmp/y1960/p32/seeds.json')); t=json.loads(gzip.open('tmp/y1960/land/y1960/town.json.gz').read()); O=json.loads(gzip.open('data/outlines.json.gz').read())
S=[w for w in json.load(open('data/streets.json',encoding='utf8')) if (w.get('from') or -9e9)<=1960<(w.get('to') or 9e9) and w['kind'] not in ('bridge',)]
segs=[]; 
for w in S:
    l=w['line']; l=l+l[:1] if w['kind']=='square' else l
    for a,b in zip(l,l[1:]): segs.append((*a,*b,0 if w['kind']=='square' else w['width']/2))
segs=np.array(segs)
def road(p):
    a=segs[:,:2]; d=segs[:,2:4]-a; L=(d**2).sum(1); u=np.clip(((p-a)*d).sum(1)/np.maximum(L,1e-9),0,1); return float((np.hypot(*(p-a-u[:,None]*d).T)-segs[:,4]).min())
area=lambda r:sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1]))/2
def clean(r,small=.9):
    # corners that are only steps of the picture: edges shorter than `small`, spikes, points on a straight line
    r=[list(p) for p in r]
    while len(r)>4:
        best=None
        for i in range(len(r)):
            a,b,c=np.array(r[i-1]),np.array(r[i]),np.array(r[(i+1)%len(r)]); h=abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/max(.01,math.dist(a,c)); e=min(h,min(math.dist(a,b),math.dist(b,c))*.5)
            if best is None or e<best[0]: best=(e,i)
        if best[0]>small/2: break
        r.pop(best[1])
    return r
there=[(h['at'],h['floors']) for h in t['houses']]; A=np.array([a for a,_ in there]); fl=np.array([f for _,f in there]); out=[]; sums=[]
STANDS={2730,2731,2905,280,281,282,283}   # parts of the two stadiums, built by themselves (city-stadium-1949, university-stadium-1960)
NAMED=STANDS|{2530,2529,998,1005,1007,301,290}   # sao-jose-first, hall-couraca, river-yard, pequenitos-estremadura, pequenitos-halls
for i in [i for i in L['drawn'] if i not in NAMED]:
    r=clean(F[i]['ring']); ar=abs(area(r))
    if ar<10 or len(r)<3: continue
    if area(r)<0: r=r[::-1]
    # in this order of the corners the outside is on the side of (dz, -dx); the town wants it at (-dz, dx)
    r=r[::-1]; best=None; m=np.mean(r,0)
    for k in range(len(r)):
        a,b=np.array(r[k]),np.array(r[(k+1)%len(r)]); l=math.dist(a,b)
        if l<2: continue
        n=np.array([-(b[1]-a[1]),b[0]-a[0]])/l; d=road((a+b)/2+n*.5); s=min(l,14)*.25+max(0,14-max(0,d))
        if best is None or s>best[0]: best=(s,k,d)
    if best is None: continue
    k=best[1]; r=r[k:]+r[:k]; near=fl[np.hypot(*(A-m).T)<70]; f=int(np.median(near)) if len(near)>3 else 2
    f=1 if ar<45 else min(f,2) if ar<90 or len(near)<4 else min(f,3)
    if ar>600: f=min(f,2)
    out.append([f]+[round(v*10) for p in r for v in p]); sums.append(ar)
# Small houses the plan draws with one to five lines of hatching: too few for 5-faces.py to see a building there, so they came out as open ground. Found by laying the closed lines of the plan over today's outlines (at least 0.55 of both in common, a hatch line inside; ticket 1190). They stood.
FEW={205354850,862755163,925406841,1892391931,1917061516,1609655078,127549848,2042630451,1665038092,873037256,590438393,1470162649,1206767741,1788972126}
# the list `walls` of data/plan-1960.json (outlines of `drawn` that are the aqueduct or strips under 1.7 m, by their place in it) was added by hand after this was run: run again, it has to be made anew, tests/plan1960.test.ts tells which
D=dict(note='What the town plan of 1960 (J. M. de Ascensao), as redrawn in lines by R. Goncalves 2010, fig. 32, says of our houses: sites/coimbra-timeline/data-in/plan-1960. `open`: seeds of the outlines of today with open ground there; `early`: today\'s houses that stood already, though their guessed year is later; `drawn`: buildings gone since, [storeys (a guess), x, z, x, z ... in tenths of a metre], the first side is the front.',
  open=sorted(seeds[i] for i in L['open'] if not (O['ages'][i] and O['ages'][i][2]=='A') and seeds[i] not in FEW), early=sorted({seeds[i] for i in L['early']}|FEW), drawn=sorted(out,key=lambda h:h[1:3]))
s='{\n'+',\n'.join(json.dumps(k)+': '+(json.dumps(v) if k in('note',) else '['+(',\n'.join(json.dumps(x,separators=(',',':')) for x in v) if k=='drawn' else ','.join(map(str,v)))+']') for k,v in D.items())+'\n}\n'
json.loads(s); open('data/plan-1960.json','w',encoding='utf8',newline='\n').write(s); print({k:len(v) for k,v in D.items()},len(s)); print('storeys',np.bincount([h[0] for h in out]),'corners',np.percentile([(len(h)-1)/2 for h in out],[50,90,100]),'area',round(sum(sums)))
