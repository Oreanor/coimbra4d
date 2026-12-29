# What OpenStreetMap says of each of our houses today: kind of building, floors, name, address, year; and the buildings it has that our outlines lack.
#   python -I house_tags.py  ->  house-tags.json {houses: [[kind, floors, name, share, last edit] | null, ...], missing: [[way, kind, floors, name, m2, ring], ...]}. About half a minute.
# From the extract of 25.12.2026 (library/today26-osm-2026-12-25), OpenStreetMap contributors, ODbL. share: how much of both outlines lies on each other.
import json,gzip,sys,os,glob,math,collections,numpy as np
import xml.etree.ElementTree as ET
from PIL import Image,ImageDraw
sys.stdout.reconfigure(encoding='utf8'); HERE=os.path.dirname(os.path.abspath(__file__)); LNG0,LAT0=-8.4257,40.2091; C=40075016.7*math.cos(math.radians(LAT0)); my=lambda a:0.5-math.log(math.tan(math.pi/4+math.radians(a)/2))/(2*math.pi)
deg=lambda lon,lat:((lon-LNG0)/360*C,(my(lat)-my(LAT0))*C)
H=json.loads(gzip.open(HERE+'/../../../data/outlines.json.gz').read())['houses']; Q=[np.array(h[3:],float).reshape(-1,2)/10 for h in H]; N={};W={};R={}
for f in sorted(glob.glob(HERE+'/../library/today26-osm-2026-12-25/*.xml')):
    for _,e in ET.iterparse(f):
        if e.tag=='node': N[e.get('id')]=(float(e.get('lon')),float(e.get('lat'))); e.clear()
        elif e.tag=='way': W[e.get('id')]=([n.get('ref') for n in e.findall('nd')],{t.get('k'):t.get('v') for t in e.findall('tag')},e.get('timestamp')); e.clear()
        elif e.tag=='relation': R[e.get('id')]=([(m.get('type'),m.get('ref'),m.get('role')) for m in e.findall('member')],{t.get('k'):t.get('v') for t in e.findall('tag')},e.get('timestamp')); e.clear()
O=[('way/'+i,t,[[deg(*N[n]) for n in nd if n in N]],ts) for i,(nd,t,ts) in W.items() if 'building' in t]+[('relation/'+i,t,[[deg(*N[n]) for n in W[m[1]][0] if n in N] for m in mm if m[0]=='way' and m[2]!='inner' and m[1] in W],ts) for i,(mm,t,ts) in R.items() if 'building' in t]
ar=lambda r:abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1]))/2); K=2;R0=1850;WD=2*R0*K;NS=4;SH=WD//NS; hits=collections.defaultdict(collections.Counter); size=collections.Counter(); osize=collections.Counter()
rings=sorted(((k,r) for k,o in enumerate(O) for r in o[2] if len(r)>2 and max(abs(v) for p in r for v in p)<1900),key=lambda v:-ar(v[1]))
for s in range(NS):
    z0=-R0+s*SH/K
    def draw(L):
        im=Image.new('I',(WD,SH),0); dr=ImageDraw.Draw(im)
        for v,r in L: dr.polygon([((x+R0)*K,(z-z0)*K) for x,z in r],fill=v+1)
        return np.asarray(im)
    a=draw(((i,q) for i,q in enumerate(Q))); b=draw(rings); m=(a>0)&(b>0)
    for v,n in zip(*np.unique(a[m].astype(np.int64)*100000+b[m],return_counts=True)): hits[int(v//100000)-1][int(v%100000)-1]+=int(n)
    for im,c in ((a,size),(b,osize)):
        for v,n in zip(*np.unique(im,return_counts=True)): c[int(v)-1]+=int(n)
def lv(t):
    try: return float(t.get('building:levels','').split(';')[0])
    except ValueError: return None
rows=[];used=collections.Counter()
for i in range(len(H)):
    s,k=max(((n/max(size[i],osize[k]),k) for k,n in hits[i].items()),default=(0,None))
    for k_,n in hits[i].items(): used[k_]+=n
    if s<=.35: rows.append(None); continue
    t=O[k][1]; rows.append([t['building'] if t['building']!='yes' else next((f'{a}:{t[a]}' for a in ('amenity','shop','tourism','office','leisure','historic','healthcare') if a in t),'yes'),lv(t),t.get('name') or ' '.join(filter(None,(t.get('addr:street'),t.get('addr:housenumber')))) or None,round(s,2),O[k][3][:10]])
gone=[[O[k][0],O[k][1]['building'],lv(O[k][1]),O[k][1].get('name'),round(ar(r)),[[round(v,1) for v in p] for p in r[:-1]]] for k,r in rings if ar(r)>=60 and osize[k] and used[k]<.2*osize[k] and math.hypot(sum(p[0] for p in r)/len(r),sum(p[1] for p in r)/len(r))<1700]
json.dump({'note':'see house_tags.py; order of data/outlines.json.gz; OpenStreetMap contributors, ODbL, 25.12.2026','houses':rows,'missing':gone},open(HERE+'/house-tags.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print('no match',sum(r is None for r in rows),collections.Counter(r[0] for r in rows if r).most_common(50)); print('on the map, not in our outlines',len(gone),[(g[0],g[1],g[3],g[4]) for g in gone[:25]])
