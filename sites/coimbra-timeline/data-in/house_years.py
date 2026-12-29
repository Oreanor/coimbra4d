# What is open and says the year of a single house of today's map, and how far it agrees with the census of 2011.
#   python -I house_years.py  ->  house-years.json. Needs built-up.json, census-blocks.json, library/osm-start-date, library/wsf-evolution
import json,gzip,math,sys,os,re,collections
from PIL import Image
sys.stdout.reconfigure(encoding='utf8'); H0=os.path.dirname(os.path.abspath(__file__)); L=H0+'/../library/'; Image.MAX_IMAGE_PIXELS=None
exec(open(H0+'/census.py',encoding='utf8').read().split('def rings')[0].replace('__file__','"x"'))
deg=lambda lon,lat:((lon-LNG0)/360*C,(my(lat)-my(LAT0))*C)
H=json.loads(gzip.open(H0+'/../../../data/outlines.json.gz').read())['houses']; Q=[[(h[i]/10,h[i+1]/10) for i in range(3,len(h),2)] for h in H]; X=[(sum(p[0] for p in q)/len(q),sum(p[1] for p in q)/len(q)) for q in Q]
def inside(r,x,z):
    on=False; j=len(r)-1
    for i in range(len(r)):
        if (r[i][1]>z)!=(r[j][1]>z) and x<(r[j][0]-r[i][0])*(z-r[i][1])/(r[j][1]-r[i][1])+r[i][0]: on=not on
        j=i
    return on
def year(s): # first and last year the tag allows
    m_=re.match(r'^C(\d+)$',s)
    if m_: return (int(m_[1])-1)*100+1,int(m_[1])*100
    y=int(re.match(r'\d{4}',s)[0]); return y,y
one={}; estate={}; names=[]; far=[]
for e in json.load(open(L+'osm-start-date/outlines.json',encoding='utf8'))['elements']:
    t=e['tags']; g=e.get('geometry') or next((m_['geometry'] for m_ in e.get('members',[]) if m_.get('role')=='outer' and m_.get('geometry')),None)
    if not g or 'start_date' not in t: continue
    r=[deg(p['lon'],p['lat']) for p in g]; y=year(t['start_date']); src=f"OpenStreetMap {e['type']} {e['id']}, start_date {t['start_date']}"+(f", {t['name']}" if t.get('name') else '')
    if t.get('building'):
        hit=[i for i,(x,z) in enumerate(X) if inside(r,x,z)] or [i for i,q in enumerate(Q) if inside(q,sum(p[0] for p in r)/len(r),sum(p[1] for p in r)/len(r))]
        for i in hit: one[i]=[*y,src]
        if not hit: far.append(src)
    elif t.get('landuse')=='residential':
        hit=[i for i,(x,z) in enumerate(X) if inside(r,x,z)]; names.append([t.get('name'),t['start_date'],len(hit)])
        for i in hit: estate[i]=[*y,src]
for i,at in ((204,(1161,532)),(250,(1205,514))): # seen by eye in library/dgt-ortho-solum-pair
    if math.dist(X[i],at)<5: one[i]=[2015,2018,'DGT aerial photographs (library/dgt-ortho-solum-pair): an open pit in 2015, standing in 2018'+(', its roof not yet finished' if i==204 else '')]
print('estate houses we date to 1946-1960 now',sum(1946<=H[i][0]<=1960 for i,v in estate.items() if v[0]<1960),'of',sum(v[0]<1960 for v in estate.values()))
print('single buildings dated',len(one),'| not among our houses',len(far),far[:12]); print('estates',names)
G=json.load(open(H0+'/built-up.json',encoding='utf8'))['builtUp']; bound={}
for i,(x,z) in enumerate(X):
    c=G['rows'][int((z+2000)//20)][int((x+2000)//20)]
    if c in '234': bound[i]={'2':1947,'3':1982,'4':1999}[c]
print('houses with a lower bound from the map of the built-up area',len(bound),collections.Counter(bound.values()),'of them we now date older than the bound',sum(H[i][0]<b for i,b in bound.items()))
im=Image.open(L+'wsf-evolution/wsf-evolution-wsfevolution-v1-10-40.tif'); s=0.00026949458523585647; wsf={}; px=lambda x,z:((LNG0+x/C*360+10.010106874000654)/s,(42.010163419491484-(math.degrees(2*math.atan(math.exp((0.5-my(LAT0)-z/C)*2*math.pi))-math.pi/2)))/s)
a0,a1=px(-2000,-2000),px(2000,2000); bx=(int(a0[0]),int(a0[1]),int(a1[0])+1,int(a1[1])+1); W=im.crop(bx).load()
for i,p in enumerate(X):
    u,v=px(*p); y=W[int(u)-bx[0],int(v)-bx[1]]
    if y>1985: wsf[i]=int(y)
print('houses with a later first year in WSF Evolution',len(wsf))
B=json.load(open(H0+'/census-blocks.json',encoding='utf8')); U=B['until2011']; own={}
for n,b in enumerate(B['blocks2011']):
    P=[p for r in b['rings'] for p in r]; q=(min(p[0] for p in P),min(p[1] for p in P),max(p[0] for p in P),max(p[1] for p in P))
    for i,(x,z) in enumerate(X):
        if q[0]<=x<=q[2] and q[1]<=z<=q[3] and sum(inside(r,x,z) for r in b['rings'])%2: own[i]=n
ep=lambda y:next((k for k,u in enumerate(U) if y<=u),None)
def test(name,D,lo=None): # does the block hold buildings of that epoch at all, and what share
    n=ok=sh=new=0; rnd=0
    for i,v in D.items():
        b=B['blocks2011'][own[i]] if i in own else None
        if not b or not b['n']: continue
        t=sum(b['ages']) or 1
        if lo is None:
            y=v[1]; k=ep(y)
            if k is None: new+=1; continue
            n+=1; ok+=b['ages'][k]>0; sh+=b['ages'][k]/t
        else: n+=1; k=sum(a_ for a_,u in zip(b['ages'],U) if u>lo(v)); ok+=k>0; sh+=k/t
    print(f'{name}: {n} in census blocks, the block has a building of that epoch for {ok} ({100*ok/max(1,n):.0f}%), mean share of that epoch in the block {100*sh/max(1,n):.0f}%, after 2011: {new}'); return [n,ok,round(100*sh/max(1,n)),new]
R={'single':test('single buildings',one),'estates':test('estates',estate),'bounds':test('built-up map, younger than the bound',bound,lambda v:1945 if v==1947 else 1980 if v==1982 else 2000),'wsf':test('WSF Evolution, younger than 1985',wsf,lambda v:1980)}
tot=[sum(b['ages'][k] for b in B['blocks2011']) for k in range(len(U))]; print('all blocks: share after 1945 %.0f%%, after 1980 %.0f%%, after 2000 %.0f%%'%tuple(100*sum(t for t,u in zip(tot,U) if u>y)/sum(tot) for y in (1945,1980,2000)))
for nme,D in (('estates',estate),):
    by=collections.defaultdict(collections.Counter)
    for i,v in D.items():
        if i in own: by[v[2].split(', ')[-1]][own[i]]+=1
    for k,c in by.items():
        a_=[0]*len(U)
        for n in c: a_=[p+q for p,q in zip(a_,B['blocks2011'][n]['ages'])]
        print('  ',k,'houses',sum(c.values()),'blocks',len(c),'census',dict((u,v) for u,v in zip(U,a_) if v))
json.dump({'note':'keys are the places of the houses in data/outlines.json.gz as it was on 2026-12-25 (8496 houses); at gives the middle of the house in metres, to find it again if the order changes','census':R,
 'single':{'how':'the building itself carries a year: [from, to, source, middle]','doubtful':{1773:'the date is most likely the opening of the arts house, not the building',3931:'the date is most likely the opening of the shop, not the building'},'licence':'OpenStreetMap contributors, ODbL, unless the source says DGT','houses':{i:v+[[round(c,1) for c in X[i]]] for i,v in sorted(one.items())}},
 'estate':{'how':'the house stands inside an estate that carries a year; the estate was built from that year on, a single house may be later: [from, to, source, middle]','licence':'OpenStreetMap contributors, ODbL','houses':{i:v+[[round(c,1) for c in X[i]]] for i,v in sorted(estate.items())}},
 'notBefore':{'how':'the place was not yet built up at that date on the municipality’s map (study of 2013, printed p. 104): the house is younger, with an error of 40 m at the edges of the patches','licence':'study: no licence stated; a year limit read off it','houses':dict(sorted(bound.items()))},
 'satellite':{'how':'first year of settlement seen by Landsat, 30 m, WSF Evolution, only where later than 1985; a weak hint','licence':'DLR, CC BY 4.0','houses':dict(sorted(wsf.items()))}},open(H0+'/house-years.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':')); print(os.path.getsize(H0+'/house-years.json')//1024,'KB')
