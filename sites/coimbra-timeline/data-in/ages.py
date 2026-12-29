# An age for every house of today's map: a range of years, what proves each end of it, one likeliest year for the build, and the number of floors.
#   python -I ages.py            ->  house-ages.json   (under a minute; the same in every run)
#   python -I ages.py --open     ->  house-ages-open.json: the same without the municipality's heights of 2024, which carry no licence. THIS ONE GOES INTO THE APP.
#   python -I ages.py --held     how far the way of reckoning agrees with census blocks it was not told of (a third at a time); writes nothing
# How: known dates first; then what the plans of about 1880, 1934, 1960 and 1978 (old-plans.json) and the State's air photos of 1995 ... 2025 (photo-stands.json) show on the ground of
# each house (what was read by eye, house by house: photos-by-eye.json); within each census block of 2011 the epochs are shared out so that INE's counts come right and the likeliest houses get the likeliest epochs. What is likely by floors, size,
# shape, kind and place is learnt from the census itself, block by block. Buildings INE does not count (sheds, garages, schools, halls) follow their neighbours. See AGES.md.
import json,gzip,sys,os,math,time,hashlib,glob,collections,numpy as np
sys.stdout.reconfigure(encoding='utf8'); HERE=os.path.dirname(os.path.abspath(__file__))+'/'; DATA=HERE+'../../../data/'; t0=time.time(); HELD='--held' in sys.argv
load=lambda n:json.load(open(HERE+n+'.json',encoding='utf8'))
BASE=HERE+'outlines-base.json.gz'; d=json.loads(gzip.open(BASE if os.path.exists(BASE) else DATA+'outlines.json.gz').read()); H=d['houses']; N=len(H); ZN=d['zones']; Q=[np.array(h[3:],float).reshape(-1,2)/10 for h in H]; ZONE=np.array([h[2] for h in H]); WAS=np.array([h[0] for h in H]); MAPF=np.array([h[1] for h in H])
OLDZ=np.isin(ZONE,[ZN.index(z) for z in ('baixa','erva','sofia','hill','montarroio','santaclara')])
FROM=[-9999,1919,1946,1961,1971,1981,1991,1996,2001,2006,2012,2022]; TO=[1918,1945,1960,1970,1980,1990,1995,2000,2005,2011,2021,2026]; K=len(TO); KC=10 # the last two are younger than the census of 2011
ep=lambda y:next(k for k,u in enumerate(TO) if y<=u)
def inside(r,x,z):
    r=np.asarray(r,float); on=np.zeros(np.shape(x),bool)
    for (ax,az),(bx,bz) in zip(r,np.roll(r,1,0)):
        if az!=bz: on^=((az>z)!=(bz>z))&(x<(bx-ax)*(z-az)/(bz-az)+ax)
    return on
def mid(q):
    o=q[0];p=q-o;r=np.roll(p,-1,0);c=p[:,0]*r[:,1]-r[:,0]*p[:,1];s=c.sum(); return o if abs(s)<1e-6 else o+((p+r)*c[:,None]).sum(0)/(3*s)
X=np.array([q.mean(0) for q in Q]); M=np.array([mid(q) for q in Q]); A=np.array([abs((q[:,0]*np.roll(q[:,1],-1)-q[:,1]*np.roll(q[:,0],-1)).sum()/2) for q in Q])
def luck(x,z,n=0): # 0..1 from a place, the same in every run
    h=hashlib.md5(f'{x:.1f} {z:.1f} {n}'.encode()).digest(); return int.from_bytes(h[:4],'little')/2**32
# ---- the census blocks ----
C=load('census-blocks'); B11,B21=C['blocks2011'],C['blocks2021']
def blocks(B):
    w=np.full(N,-1)
    for k,b in enumerate(B):
        on=np.zeros(N,bool)
        for r in b['rings']: on^=inside(r,X[:,0],X[:,1])
        w[on&(w<0)]=k
    return w
W11,W21=blocks(B11),blocks(B21); AG=np.array([b['ages'] for b in B11],float); NB=AG.sum(1); FL=np.array([b['floors'] for b in B11],float); AG21=np.array([b['ages'] for b in B21],float); FL21=np.array([b['floors'] for b in B21],float)
# ---- which of our houses INE counts: those with dwellings ----
TAG=load('house-tags')['houses']; KIND=np.array([t[0] if t else 'yes' for t in TAG])
HALL=np.isin(KIND,['industrial','warehouse','sports_hall','church','chapel','retail','transportation','leisure:sports_centre','pavilion','stadium','leisure:stadium','grandstand','monastery','fire_station'])
YARD={'garages','garage','shed','roof','service','carport','greenhouse','amenity:shelter','hut','farm_auxiliary','shop:ticket','parking'}
PUBLIC={'leisure:stadium','industrial','school','university','hospital','church','public','kindergarten','amenity:kindergarten','chapel','sports_hall','historic:heritage','warehouse','monastery','transportation','leisure:sports_centre','tourism:museum','fire_station','government','civic','stadium','grandstand','pavilion','college','office','amenity:clinic'}
# (in the old quarters a front of four metres is a house)
HT=load('house-heights'); HH=np.array([h[0] if h and '--open' not in sys.argv else np.nan for h in HT['houses']])
yard=np.isin(KIND,list(YARD))|(A<35)&~np.isin(KIND,['house','residential','apartments'])&~(OLDZ&(A>=22)&(HH>8.5)); public=np.isin(KIND,list(PUBLIC))|np.isin(KIND,['retail','commercial','hotel'])&(A>2500)|(A>6000); MAIN=~yard&~public&(A>=22)
for b in range(len(B11)): # few houses on the map for what INE counts there: the larger of the rest count too
    own=np.flatnonzero(W11==b); m=MAIN[own].sum()
    if NB[b] and m<.5*NB[b]:
        for i in own[np.argsort(-A[own])]:
            if m>=.5*NB[b]: break
            if not MAIN[i] and 30<=A[i]<2500 and KIND[i] not in ('church','chapel'): MAIN[i]=True; m+=1
# ---- dates: named buildings, cards, the map's own dates, what changed after 2011 ----
HAND=load('dates-by-hand'); BYHAND=HAND['houses']; NOTNEW=set(HAND['notNew']['houses']); FRAMES=set(HAND['frames']['houses']); DATED={} # house: (from, to, what proves it, name of the source)
def put(i,a,b,kind,src):
    if i not in DATED: DATED[i]=(int(a),int(b),kind,src)
for i,v in BYHAND.items(): put(int(i),v[0],v[1],'dated','dates-by-hand.json: '+v[3])
for c in load('changes-2011-2026'):
    if c['id'] in ('hotel-braganca','tivoli','santa-clara-two','res-almeida'): continue # (the old walls stand; pulled down)
    for h in c.get('houses',[]):
        if str(h['no']) in BYHAND or h['no'] in NOTNEW: continue
        s=c.get('span') or [c['from'] or 2021,c['from'] or 2026]; put(h['no'],s[0],s[1],'dated','changes-2011-2026.json: '+c['id'])
MON=json.load(open(DATA+'monuments.json',encoding='utf8')); boxes=[]
for m in MON:
    if (m.get('to') or 9999)<2026 or m['size'][2]<4 or m.get('trust')=='guess' or m['kind'] in ('statue','stadium') or m['id'] in ('forum-platform','alma-terraces-west','alma-terraces-east'): continue
    a=math.radians(m['turn']); ox,oz=math.sin(a),-math.cos(a); w,dp=m['size'][:2]; at=lambda u,v:(m['at'][0]+oz*u-ox*v,m['at'][1]-ox*u-oz*v); r=m.get('outline') or [at(-w/2,0),at(w/2,0),at(w/2,dp),at(-w/2,dp)]; boxes.append((m,np.array(r,float)))
for m,r in sorted(boxes,key=lambda v:-v[0]['size'][0]*v[0]['size'][1]):
    lo,hi=r.min(0),r.max(0); sr=abs(np.sum(r[:,0]*np.roll(r[:,1],-1)-r[:,1]*np.roll(r[:,0],-1)))/2
    for i in np.flatnonzero((M[:,0]>lo[0]-60)&(M[:,0]<hi[0]+60)&(M[:,1]>lo[1]-60)&(M[:,1]<hi[1]+60)):
        q=Q[i]; g=np.stack(np.meshgrid(np.linspace(q[:,0].min(),q[:,0].max(),14)[1:-1],np.linspace(q[:,1].min(),q[:,1].max(),14)[1:-1]),-1).reshape(-1,2); g=g[inside(q,g[:,0],g[:,1])]
        if len(g) and (s:=inside(r,g[:,0],g[:,1]).mean()*A[i])>.5*A[i] and A[i]>.15*sr or len(g) and s>.5*sr and A[i]<2.2*sr:
            if m['id']!='bishops-palace' or i not in DATED: put(i,m['from'],m['from'],'dated','monuments.json: '+m['id'])
HY=load('house-years')
for i,(a,b,src,_) in HY['single']['houses'].items():
    if i not in HY['single']['doubtful'] and int(i) not in (204,250): put(int(i),a,b,'dated',src)
LNG0,LAT0=-8.4257,40.2091; CIR=40075016.7*math.cos(math.radians(LAT0)); my=lambda a:0.5-math.log(math.tan(math.pi/4+math.radians(a)/2))/(2*math.pi)
for f in sorted(glob.glob(DATA+'cards/*.json')):
    c=json.load(open(f,encoding='utf8'))
    if c.get('stands')!='whole' or c.get('atSure')!='sure' or c.get('kind') not in ('villa','palace','other','chapel','church','college') or c.get('of') or not c.get('from') or c['id'] in HAND['cardsRead'] or c['id'] in ('republicas-de-coimbra','cemiterio-da-conchada'): continue
    x,z=(c['at'][0]-LNG0)/360*CIR,(my(c['at'][1])-my(LAT0))*CIR
    for i in np.flatnonzero(np.hypot(*(M-[x,z]).T)<60):
        if inside(Q[i],np.array(x),np.array(z)) and A[i]>25: put(int(i),c['from'],c['from'],'dated','cards: '+c['id'])
for t in load('tall')['tall']+load('tall')['nearly']['houses']:
    if t['sure']=='sure' and t['years'][0]==t['years'][1] and 'monuments' in t['how']: put(t['no'],*t['years'],'dated',t['how'][:90])
print('dated themselves',len(DATED),collections.Counter(v[3].split(':')[0].split(' ')[0] for v in DATED.values()),round(time.time()-t0),'s')
# ---- what the plans and the photos say: for each, the log of how much better a standing house fits than a missing one ----
PL=load('old-plans')['houses']; PH=load('photo-stands')['years']; small=np.clip(A/45,.35,1)
def plan(col,at,k): v=np.array([np.nan if p[col] is None else p[col] for p in PL]); return np.where(np.isnan(v),0,np.clip((v-at)*k,-6,6)*small)
SEEN={1880:plan(0,.4,9),1934:plan(1,.36,16),1960:plan(2,.36,14),1978:plan(3,.36,14)}; SEEN[1880]=np.clip(SEEN[1880],-3,4); SHOWN={y:np.array([np.nan if p[k] is None else p[k] for p in PL]) for k,y in enumerate((1880,1934,1960,1978))}
YP=[1995,2004,2007,2018,2021,2023,2025]
for y in YP: v=np.array([0 if s is None else s for s in PH[str(y)]],float); SEEN[y]=np.clip(v*(.7 if y==1995 else .8),-6,5)*small
EYE=load('photos-by-eye'); EYES={} # house: (last photo without it, first photo with it), read by eye
for w,ids in EYE['new'].items():
    u,v=map(int,w.split('-'))
    for i in ids: EYES[i]=(u,v)
for y,was in ((2018,2007),(2021,2018),(2023,2021),(2025,2023)): SEEN[y]=np.where((SEEN[y]<0)&(np.maximum(SEEN[was],SEEN[2007])>1),0,SEEN[y]) # (a tall house leans out of its outline on the photo of 2018: a missing one that stood before is no proof)
for i in EYE['same']: SEEN[2007][i]=5
for i in EYE['stood1995']: SEEN[1995][i]=5
for i,(u,v) in EYES.items():
    for y in YP:
        if u<=2018 and y<=u: SEEN[y][i]=min(SEEN[y][i],-2) if y<u else -5
        if y>=v: SEEN[y][i]=5
SHARE={1880:[.75]+[0]*11,1934:[1,.65]+[0]*10,1960:[1,1,.95]+[0]*9,1978:[1]*4+[.75]+[0]*7,1995:[1]*6+[.95]+[0]*5,2004:[1]*8+[.75,.05,0,0],2007:[1]*9+[.35,0,0],2018:[1]*10+[.7,0],2021:[1]*10+[.95,0],2023:[1]*11+[.3],2025:[1]*11+[.75]} # of the houses of an epoch, those that stood by then
before=lambda y:np.where(OLDZ,.6,.3 if y<1970 else .12) # a house there earlier, though this one is younger
LOG=np.zeros((N,K))
for y,s in SEEN.items():
    e=np.exp(s)[:,None]; f=np.array(SHARE[y],float)[None]; r=before(y)[:,None]; LOG+=np.log(np.maximum(1e-4,f*e+(1-f)*(r*e+1-r))/np.maximum(1,e))*(.6 if y in(2018,2021,2023,2025,2007) else 1)
# ---- streets whose opening is known (data/streets.json): no house faced them before ----
STREET={}; OPENED_={'avenida-sa-da-bandeira-sul':1889,'avenida-sa-da-bandeira-norte':1889,'avenida-sa-da-bandeira-head':1889,'praca-da-republica':1889,'avenida-emidio-navarro':1888,'avenida-emidio-navarro-oeste':1888,'rua-dos-combatentes':1910}
for t in json.load(open(DATA+'streets.json',encoding='utf8')):
    if t['id'] not in OPENED_: continue
    p_=np.array(t['line'],float)[:,:2]; p_=np.concatenate([a+(b-a)*np.arange(0,1,2/max(2,np.hypot(*(b-a))))[:,None] for a,b in zip(p_,p_[1:])])
    for i in np.flatnonzero(np.abs(M-p_.mean(0)).max(1)<np.abs(p_-p_.mean(0)).max()+40):
        if not OLDZ[i] and not SHOWN[1880][i]>.25 and np.sqrt(((p_[:,None]-Q[i][None])**2).sum(-1)).min()<max(12,t.get('width',10)/2+7): STREET[int(i)]=max(STREET.get(int(i),0),OPENED_[t['id']])
# ---- younger than the census of 2011 ----
NEW=np.zeros(N,int); known=[i for i,v in DATED.items() if v[0]>=2011]
for i in known: NEW[i]=2 if DATED[i][0]>=2022 else 1
for i,(u,v) in EYES.items():
    if i not in DATED and u>=2018: NEW[i]=1 if v<=2021 else 2; known.append(i)
gain=np.minimum(SEEN[2021],SEEN[2025])-np.maximum(SEEN[2007],SEEN[2004]*.8); spare=0; found=[]
for b in range(len(B21)):
    own=np.flatnonzero((W21==b)&MAIN); left=int(AG21[b,4])-sum(NEW[own]==1)
    for i in own[np.argsort(-gain[own])]:
        if left<=0: break
        if not NEW[i] and i not in DATED and str(i) not in EYE['gone'] and gain[i]>2.5 and SEEN[2007][i]<-.5: NEW[i]=1; left-=1; found.append(int(i))
    spare+=max(0,left)
    if left>0 and '--look' in sys.argv: print('  block',B21[b]['id'],'at',np.round(X[own].mean(0)).tolist() if len(own) else None,'left',left,'of',int(AG21[b,4]),'n',int(AG21[b].sum()),'best',[(int(i),round(float(gain[i]),1),round(float(SEEN[2007][i]),1),round(float(SEEN[2004][i]),1),round(float(SEEN[2018][i]),1)) for i in own[np.argsort(-gain[own])][:4]])
if '--look' in sys.argv: print('found',found)
print('younger than 2011: known',len(known),'found on the photos where the census of 2021 has some',len(found),'| of its',int(AG21[np.unique(W21),4].sum()),'not placed',spare)
if '--look' in sys.argv: sys.exit()
# ---- how each house looks: size, shape, floors, what it leans on ----
from PIL import Image,ImageDraw
im=Image.new('I',(3700,3700),0); dr=ImageDraw.Draw(im)
for i in range(N): dr.polygon([(x+1850,z+1850) for x,z in Q[i]],fill=i+1)
LAB=np.asarray(im); LEAN=[None]*N; TOUCH=np.zeros(N); LONG=np.zeros(N); WIDE=np.zeros(N)
for i,q in enumerate(Q):
    P=[];O=[]
    for a,b in zip(q,np.roll(q,-1,0)):
        l=math.hypot(*(b-a)); k=max(1,int(l)); t=(np.arange(k)+.5)/k; P.append(a+(b-a)*t[:,None]); O.append(np.repeat([[(b-a)[1],-(b-a)[0]]],k,0)/max(l,1e-6))
    P=np.concatenate(P);O=np.concatenate(O); s=1 if not inside(q,*(P[len(P)//2]+O[len(P)//2]*.3)) else -1
    v=np.maximum(*[LAB[np.clip((P[:,1]+s*f*O[:,1]+1850).astype(int),0,3699),np.clip((P[:,0]+s*f*O[:,0]+1850).astype(int),0,3699)]*(LAB[np.clip((P[:,1]+s*f*O[:,1]+1850).astype(int),0,3699),np.clip((P[:,0]+s*f*O[:,0]+1850).astype(int),0,3699)]!=i+1) for f in (.8,1.6)])
    c=collections.Counter(v[v>0].tolist()); LEAN[i]={k-1:n/len(P) for k,n in c.items() if n>=2}; TOUCH[i]=(v>0).mean()
    e=np.linalg.eigh(np.cov((P-P.mean(0)).T)+np.eye(2)*1e-6)[1]; s=(q-q.mean(0))@e; w=np.sort(s.max(0)-s.min(0)); WIDE[i],LONG[i]=w[0],w[1]
MED={1:5.9,2:10.0,3:13.6,4:16.4,5:19.4,6:22.5,7:25.4,8:28.2,9:31.4}; MED.update({k:31.4+3*(k-9) for k in range(10,21)})
byheight=lambda h:min(MED,key=lambda k:abs(MED[k]-h)); GF=np.array([f if f>0 else byheight(h) if h==h else 0 for f,h in zip(MAPF,HH)])
G=load('built-up'); PATCH=np.array([G['builtUp']['rows'][int((z+2000)//20)][int((x+2000)//20)] for x,z in X]); GROWN=np.full(N,4)
for k,a in reversed(list(enumerate(G['growth']['ages'][:4]))):
    on=np.zeros(N,bool)
    for r in a['rings']: on|=inside(r,X[:,0],X[:,1])
    GROWN[on]=k # 0 middle ages, 1 sixteenth century, 2 by 1873, 3 by 1940, 4 later
WSF=np.zeros(N); 
for i,y in HY['satellite']['houses'].items(): WSF[int(i)]=y>1987
EST=np.zeros(N); ESTY={int(i):v for i,v in HY['estate']['houses'].items()}
for i in ESTY: EST[i]=1
for i,v in ESTY.items(): # an estate goes up in some ten years; a single house may be later
    k=np.array([a<=v[0]+9 and b>=v[0]-1 for a,b in zip(FROM,TO)]); LOG[i]+=np.where(k,0,-2.5 if A[i]>35 else -1)
for i,y in HY['notBefore']['houses'].items(): LOG[int(i)]+=np.where(np.array(TO)<y,-1.6,0)*(1 if A[int(i)]>35 else .6) # (40 m of error at the edges of the patches)
for t in load('tall')['tall']+load('tall')['nearly']['houses']:
    a,b=t['years']; LOG[t['no']]+=np.where([v>=a-5 and u<=b+5 for u,v in zip(FROM,TO)],0,-3)
one=lambda v,vals:np.stack([np.isin(v,x if isinstance(x,(list,tuple)) else [x]) for x in vals],1).astype(float); la=np.log(np.clip(A,20,2500)/100)
F=np.concatenate([one(GF,[0,1,2,3,4,5,(6,7),tuple(range(8,30))]),np.stack([la,la*la,la*(GF>=4),la*(GF<=2),np.log(np.clip(WIDE,3,40)/9),np.log(np.clip(LONG/np.maximum(WIDE,1),1,8)),TOUCH,TOUCH*(la<0),np.array([len(q) for q in Q])/8,WSF,EST,LOG[:,0]*0+1],1),one(KIND,['apartments','residential','house','commercial']),one(ZONE,range(len(ZN))),one(PATCH,'1234'),one(GROWN,range(5)),.3*np.stack([SEEN[1880],SEEN[1934],SEEN[1978]],1)],1)
# ---- what the blocks round about hold ----
CB=np.array([mid(np.array(b['rings'][0])) for b in B11]); D2=((M[:,None]-CB[None])**2).sum(-1)
def around(use): w=np.exp(-np.sqrt(D2)/110)*use[None]*(W11[:,None]!=np.arange(len(B11))[None]); q=w@AG+.15*AG[use>0].sum(0)/max(1,AG[use>0].sum()); return np.log(q/q.sum(1,keepdims=True)+.012)
def soft(Z): Z=Z-Z.max(1,keepdims=True); P=np.exp(Z); return P/P.sum(1,keepdims=True)
def teach(Phi,off,P,b,steps,ridge=6.0): # multinomial logistic regression by Newton's steps
    n,f=Phi.shape
    for _ in range(steps):
        p=soft(Phi@b+off); g=Phi.T@(P-p)-ridge*b; Hs=np.zeros((f*KC,f*KC))
        for k in range(KC):
            for l in range(k,KC):
                w=p[:,k]*((k==l)-p[:,l]); m=(Phi*w[:,None]).T@Phi; Hs[k*f:k*f+f,l*f:l*f+f]=m; Hs[l*f:l*f+f,k*f:k*f+f]=m
        b=b+np.linalg.solve(Hs+ridge*np.eye(f*KC),g.T.ravel()).reshape(KC,f).T
    return b
def share_out(P,own,t,rounds=60): # the chances of the houses of a block, brought to the counts t
    R=P[own]+1e-9
    for _ in range(rounds): R=R*(t/np.maximum(R.sum(0),1e-9))[None]; R/=R.sum(1,keepdims=True)
    return R
for i in np.flatnonzero(~MAIN&~yard): # halls, schools, offices: the great halls are of the 20th century, and little stood outside the town of 1940
    if i in DATED or SHOWN[1880][i]>=.45: continue
    if A[i]>800 and (HALL[i] or KIND[i] in('commercial','office','garages')): LOG[i,0]-=2.5
    if GROWN[i]>=3 and not SHOWN[1934][i]>=.5: LOG[i,:2]-=[1.5,.7] if GROWN[i]==4 else [1.5,.4]
OLDER=NEW==0; COUNTED=MAIN&OLDER; EV=LOG[:,:KC].copy()
for i,v in DATED.items():
    if v[0]<2011: EV[i]=np.where([u<=v[1] and w>=v[0] for u,w in zip(FROM[:KC],TO[:KC])],0,-25)
for i,(u,v) in EYES.items(): # seen by eye not to be there yet: no count outweighs that
    if i not in DATED and not NEW[i]: EV[i]+=np.where(np.array(TO[:KC])<=u,-25,0)
def learn(use): # use: 1 for the blocks whose counts are known
    off=.55*around(use)+EV; tr=np.flatnonzero(COUNTED&(use[W11]>0)&(NB[W11]>0)); b=np.zeros((F.shape[1],KC)); own=[np.flatnonzero(COUNTED&(W11==k)) for k in range(len(B11))]
    for turn in range(4):
        P=soft(F@b+off); R=P.copy()
        for k in range(len(B11)):
            if use[k] and NB[k] and len(own[k]): R[own[k]]=share_out(P,own[k],AG[k]*len(own[k])/NB[k])
        b=teach(F[tr],off[tr],R[tr],b,2 if turn<3 else 1)
    return soft(F@b+off),F@b+off,own
def match(c): # rows to columns at the least cost (Hungarian), rows <= columns
    n,m=c.shape; u=np.zeros(n+1);v=np.zeros(m+1);p=np.zeros(m+1,int);way=np.zeros(m+1,int); c=np.c_[np.zeros(n)[:,None],c]
    for i in range(1,n+1):
        p[0]=i;j0=0;mn=np.full(m+1,1e18);used=np.zeros(m+1,bool)
        while True:
            used[j0]=True;i0=p[j0]; cur=c[i0-1]-u[i0]-v; cur[0]=1e18; better=~used&(cur<mn); mn[better]=cur[better]; way[better]=j0; j1=int(np.where(used,1e18,mn).argmin()); dl=mn[j1]; u[p[used]]+=dl; v[used]-=dl; mn[~used]-=dl; j0=j1
            if p[j0]==0: break
        while j0: j1=way[j0];p[j0]=p[j1];j0=j1
    r=np.zeros(n,int)
    for j in range(1,m+1):
        if p[j]: r[p[j]-1]=j-1
    return r
def fill(Z,t,hold=4.0): # Z: log chance of each house for each class; t: how many of each there should be; a place that counts asks for is worth `hold`
    n,k=Z.shape; col=[];pay=[]
    for c in range(k):
        f=int(t[c]+1e-6); col+=[c]*f;pay+=[hold]*f; r=t[c]-f
        if r>1e-3: col.append(c);pay.append(hold*r)
        col+=[c]*min(n,3 if n>40 else n); pay+=[0]*min(n,3 if n>40 else n)
    j=match(-(Z[:,col]+np.array(pay)[None])); return np.array(col)[j]
def rows_of(own,same): # houses wall to wall of one shape: built together
    g={i:i for i in own}
    def top(i):
        while g[i]!=i: i=g[i]
        return i
    for i in own:
        for j,s in LEAN[i].items():
            if j in g and s>.12 and same(i,j): g[top(i)]=top(j)
    return {i:top(i) for i in own}
alike=lambda i,j:max(A[i],A[j])<1.35*min(A[i],A[j]) and abs(GF[i]-GF[j])<=1 and max(WIDE[i],WIDE[j])<1.3*min(WIDE[i],WIDE[j])
def settle(L,own,use): # an epoch for every house that INE counts
    E=np.full(N,-1)
    for k in range(len(B11)):
        o=own[k]
        if not len(o): continue
        Z=L[o]-L[o].max(1,keepdims=True); g=rows_of(o,alike); by=collections.defaultdict(list)
        for a,i in enumerate(o): by[g[i]].append(a)
        S_=Z.copy()
        for v in by.values(): S_[v]=.4*Z[v]+.6*Z[v].mean(0) # (a row goes together where the count lets it)
        S_=S_-np.log(np.exp(S_).sum(1,keepdims=True)); t=AG[k]*len(o)/NB[k] if use[k] and NB[k] else share_out(soft(L[o]),range(len(o)),soft(L[o]).sum(0),1).sum(0); E[o]=fill(S_,t)
    return E
def agree(E,mask,which,of=None): # share of the buildings of the census whose epoch is right, block by block (as compare.py reckons it)
    hit=tot=0; per={}
    for k in which:
        e=E[mask&(W11==k)]; e=e[e>=0]
        if not NB[k] or not len(e): continue
        h=np.minimum(np.bincount(np.minimum(e,KC-1),minlength=KC)*NB[k]/len(e),AG[k]).sum(); hit+=h;tot+=NB[k]; per[k]=h/NB[k]
    return hit/max(1,tot),per
WASE=np.array([min(ep(y),KC-1) for y in WAS]); HASH=np.array([int(hashlib.md5(b['id'].encode()).hexdigest()[:6],16)%3 for b in B11])
if HELD:
    tot=[];old=[];w=[]
    for f in range(3):
        use=(HASH!=f).astype(float); P,L,own=learn(use); E=settle(L,own,use); held=np.flatnonzero(HASH==f); a,_=agree(E,COUNTED,held); o,_=agree(WASE,COUNTED,held); n=sum(NB[k] for k in held if len(own[k])); tot.append(a*n);old.append(o*n);w.append(n)
        five=lambda v:np.array([v[0],v[1],v[2:4].sum(),v[4:6].sum(),v[6:].sum()]); h5=t5=0
        for k in held:
            e=E[own[k]]; e=e[e>=0]
            if NB[k] and len(e): h5+=np.minimum(five(np.bincount(e,minlength=KC)*NB[k]/len(e)),five(AG[k])).sum(); t5+=NB[k]
        print('held third',f,'blocks',len(held),'buildings',int(n),'counts agree %.0f%%'%(100*a),'our old guess %.0f%%'%(100*o),'| in five epochs (1918, 45, 70, 90, 2011) %.0f%%'%(100*h5/t5),round(time.time()-t0),'s',flush=True)
    print('all three thirds: %.0f%% of the counts of the held-back blocks agree; the old guess %.0f%%'%(100*sum(tot)/sum(w),100*sum(old)/sum(w))); sys.exit()
# ================ all blocks known: the epochs ================
use=np.ones(len(B11)); P,L,own=learn(use); E=settle(L,own,use); POST=np.zeros((N,K)); print('epochs shared out',round(time.time()-t0),'s')
for k in range(len(B11)):
    o=own[k]
    if len(o): POST[o,:KC]=share_out(P,o,AG[k]*len(o)/NB[k]) if NB[k] else P[o]
E[NEW>0]=NEW[NEW>0]+KC-1; POST[NEW>0]=0; POST[np.flatnonzero(NEW),E[NEW>0]]=1
# sheds and garages: as the counted house they lean on or the nearest; schools, halls and offices: by their looks, their block and what plans and photos show
near=[None]*N; cnt=np.flatnonzero(MAIN)
for i in np.flatnonzero(~MAIN&(NEW==0)):
    s={j:v for j,v in LEAN[i].items() if MAIN[j]}; j=max(s,key=s.get) if s else int(cnt[((M[cnt]-M[i])**2).sum(1).argmin()]); near[i]=j; k=W11[i]; q=AG[k]/NB[k] if NB[k] else P[i]; w=(.75,.25,0) if yard[i] else (.15,.35,.5)
    p=w[0]*POST[j,:KC]+w[1]*q+w[2]*P[i]+.004; p=p*np.exp(EV[i]-EV[i].max()); POST[i,:KC]=p/p.sum(); E[i]=int(POST[i].argmax())
for i,v in DATED.items():
    if v[1]-v[0]<=25: E[i]=ep((v[0]+v[1])/2)
for i,(u,v) in EYES.items():
    if not MAIN[i] and not NEW[i] and i not in DATED: E[i]=ep(v) if v<2012 else KC-1 if luck(*M[i],11)<4/11 else KC # (2007-18: four years of eleven before the census)
# ---- before 1919: before the plan of about 1880, or after it ----
b80=SHOWN[1880]; EARLY=np.zeros(N,bool)
for i in np.flatnonzero(E==0):
    if i in DATED: EARLY[i]=DATED[i][1]<=1880; continue
    s=b80[i]; EARLY[i]=i not in STREET and (s>=.45 if s==s else luck(*M[i],9)<(.8 if OLDZ[i] else .45 if GROWN[i]<=2 else .25 if A[i]<800 else 0))
# ---- the range, and what proves each end ----
CLEAR=3.0; SURE={2004:2.4,2007:2.4}; R=[None]*N # (of the standing houses one in a hundred reads worse than that on the photos of 2004 and 2007)
def low(i): # the latest proof that this house was not there yet
    o=[]
    if i in ESTY: o.append((ESTY[i][0]-1,'estate'))
    if i in STREET: o.append((STREET[i]-1,'street'))
    for y,k in ((1880,'plan1880-'),(1934,'plan1934-'),(1960,'plan1960-'),(1978,'plan1978-')):
        if SHOWN[y][i]<=(.1 if y==1880 else .15) and A[i]>=22: o.append((y,k))
    for y in YP:
        if SEEN[y][i]<=-SURE.get(y,CLEAR): o.append((2005 if y==2004 else y,f'photo{y}-'))
    if str(i) in HY['notBefore']['houses']: o.append((HY['notBefore']['houses'][str(i)],'grown'))
    return o
def high(i): # the earliest proof that it stood
    o=[]
    for y,k in ((1880,'plan1880+'),(1934,'plan1934+'),(1960,'plan1960+'),(1978,'plan1978+')):
        if SHOWN[y][i]>=(.6 if y==1880 else .5): o.append((y,k))
    for y in YP:
        if SEEN[y][i]>=CLEAR*.8: o.append((2004 if y==2004 else y,f'photo{y}+'))
    return o
CITY=lambda i:(1100 if GROWN[i]==0 else 1500 if GROWN[i]==1 else 1600)
for i in range(N):
    e=E[i]
    if i in FRAMES: R[i]=[1995,DATED[i][1],'photo1995-','dated','B']; continue
    if len(BYHAND.get(str(i),[]))>5: v=BYHAND[str(i)]; R[i]=[v[0],v[1],*v[5].split('|'),'A' if v[1]-v[0]<=30 and v[5]=='dated|dated' else 'B']; continue
    if i in DATED and DATED[i][1]-DATED[i][0]<=25: v=DATED[i]; R[i]=[v[0],v[1],'dated','dated','A']; continue
    if str(i) in BYHAND: v=DATED[i]; R[i]=[v[0],v[1],'dated','photo1995+','B']; continue
    a=b=e; m=POST[i,e]
    while m<.8: # the epochs beside it, the likelier first, until four fifths of the chance is in
        l=POST[i,a-1] if a>0 else -1; r=POST[i,b+1] if b<K-1 else -1
        if max(l,r)<=0: break
        if l>=r: a-=1;m+=l
        else: b+=1;m+=r
    if i in EYES and i not in DATED and (EYES[i][0]>=2018 or not MAIN[i] and not NEW[i]): u,v=EYES[i]; R[i]=[u,v,f'photo{u}-',f'photo{v}+','B']; continue
    if i in EYES and i not in DATED and not NEW[i] and EYES[i][0]==2007: R[i]=[2007,2018 if AG21[W21[i],4]>0 else 2011,'photo2007-','photo2018+' if AG21[W21[i],4]>0 else 'census0','B']; continue
    k=W11[i]; counted=MAIN[i] and NB[k]>0; w='census' if counted else 'beside' if yard[i] else 'looks'; lo,hi=FROM[a],TO[b]; pl=ph=w
    if NEW[i]: lo,hi=(2011,2021) if NEW[i]==1 else (2022,2026); pl=ph='census2021'
    elif counted: # nothing older, or younger, in the whole block
        if AG[k][:a].sum()==0: pl='census0'
        if AG[k][b+1:].sum()==0 and AG21[W21[i],4]==0: ph='census0'
    if e==0 and a==0:
        lo=CITY(i); pl='guess'
        if not EARLY[i]: lo,pl=1880,('plan1880-' if b80[i]<=.25 else 'guess')
        elif b==0 and b80[i]!=b80[i]: pass
    for y,p in low(i):
        if y>=lo and y<=TO[e]-(0 if e else 1) and (y>lo or p!='grown') and not (e==0 and y==1880 and EARLY[i]): lo,pl=y,p
    for y,p in high(i):
        if y<=hi and y>=max(FROM[e],lo+1) and (e or EARLY[i] or y>1880): hi,ph=y,p
    kinds={pl,ph}; g='B' if any(p[:4] in('plan','phot','esta','stre') for p in kinds) else 'C' if any(p[:6]=='census' for p in kinds) else 'D' if kinds&{'grown','beside'} else 'E'
    if g=='B' and not (pl[:4] in('plan','phot','esta','stre') and ph[:4] in('plan','phot','esta','stre')) and hi-lo>60 and 'census0' not in kinds and not (e==0 and ph[:4]=='plan'): g='C' if counted else 'D'
    R[i]=[lo,hi,pl,ph,g]
# ---- older than INE says: a plan shows a house on the spot, INE counts it into a later epoch. INE dates a house wholly made over by the works, not by its walls. In the town as it was by 1873
# the plan of 1934 has a house under 65 to 90 of 100 such houses, and every dated house of the cards that still stands there and got a late epoch is an old one. So such a house keeps the wide range,
# its likeliest year is that of the walls, and INE's epoch is kept beside it (last number). Not where the house of today is plainly another one: high, or large, or new on the photos.
INE=[None]*N; SINCE=[None]*N; stood=np.array([max([v for v in (SHOWN[1934][i],SHOWN[1960][i],SHOWN[1978][i]) if v==v] or [np.nan]) for i in range(N)]); can=[i for i in range(N) if MAIN[i] and i not in DATED and i not in EYES and not NEW[i] and E[i]>=1 and GF[i]<=5 and (A[i]<450 or OLDZ[i])]
late=np.array([i for i in can if stood[i]==stood[i]])
for i in can:
    e=E[i]; y=[v for v,k in high(i) if k[:4]=='plan' and v<FROM[e]]; lo0,hi0,pl0,ph0,_=R[i]
    if y: since=max(min(y),STREET.get(i,0)); since=since if since!=STREET.get(i) else 1934; grade='B'
    elif stood[i]!=stood[i] and GROWN[i]<=2 and e>=2: # no plan reaches it: as the houses round about that were given late epochs too
        o=late[(np.hypot(*(M[late]-M[i]).T)<70)&(E[late]>=2)]
        if len(o)<3 or (stood[o]>=.5).mean()<.6: continue
        since=1934; grade='D'
    else: continue
    lo,pl=CITY(i) if since==1880 else 1700 if GROWN[i]<=1 and not SHOWN[1880][i]<=.25 else 1881,'guess'
    for v,k in low(i):
        if v<since and v>=lo-1 and k[:4] in('plan','stre'): lo,pl=v,k
    INE[i]=[int(max(lo0,FROM[e])),int(min(hi0,TO[e]))]; SINCE[i]=(since,grade); R[i]=[lo,hi0,pl,ph0,grade]
print('older than INE says: a plan shows it',sum(1 for v in SINCE if v and v[1]=='B'),'| by the houses round about',sum(1 for v in SINCE if v and v[1]=='D'))
# ---- one year inside it, alike for neighbours: a slow wave over the town, a little of the house's own, the same for a row ----
def wave(x,z,n,s=70.0):
    i,j=math.floor(x/s),math.floor(z/s); u,v=x/s-i,z/s-j; u,v=u*u*(3-2*u),v*v*(3-2*v); f=lambda a,b:luck(a,b,n); return (f(i,j)*(1-u)+f(i+1,j)*u)*(1-v)+(f(i,j+1)*(1-u)+f(i+1,j+1)*u)*v
g=rows_of(np.flatnonzero(MAIN).tolist(),lambda i,j:alike(i,j) and E[i]==E[j]); BEST=np.zeros(N,int)
for i in range(N):
    lo,hi,pl,ph,_=R[i]; e=E[i]; top=g.get(i,i); t=min(1,max(0,.5+1.5*(wave(*M[top],3)-.5)))*.8+.2*luck(*M[top],4)
    if i in FRAMES: BEST[i]=round((DATED[i][0]+hi)/2); continue
    if len(BYHAND.get(str(i),[]))>5: BEST[i]=BYHAND[str(i)][6] if len(BYHAND[str(i)])>6 else round((lo+hi)/2); continue
    if pl=='dated' and ph=='dated': BEST[i]=round((lo+hi)/2) if not str(DATED[i][3]).startswith('monuments') else hi; continue
    if yard[i] and near[i] is not None and lo<=BEST[near[i]]<=hi and near[i]<i: BEST[i]=BEST[near[i]]; continue
    if SINCE[i]:
        a,b=max(lo+(pl[-1]=='-'),1610 if ZN[ZONE[i]] in('baixa','hill') else 1700),SINCE[i][0]; b=max(a,min(b,1870 if b==1880 else b)); BEST[i]=round(a+(b-a)*(math.sqrt(t) if SINCE[i][0]==1880 else t)); continue
    if e==0 and EARLY[i]: # few were left as they were in the 16th century, most are of the 18th and the first half of the 19th
        a,b=max(lo,1610 if ZN[ZONE[i]] in('baixa','hill') else 1700),min(hi,1870); BEST[i]=round(a+(b-a)*math.sqrt(t))
    elif i in ESTY and FROM[e]<=ESTY[i][0]+9: BEST[i]=round(min(TO[e],hi,max(ESTY[i][0]+5*t,FROM[e],lo)))
    else: a,b=max(lo+(pl[-1]=='-'),FROM[e] if e else 1881),min(hi,TO[e]); a=min(a,b); BEST[i]=round(a+(b-a)*t)
# the ground built over long before the house of today: the oldest plan or photo that shows a house there
PLOT=[None]*N
for i in range(N):
    if SINCE[i]: PLOT[i]=SINCE[i][0] if SINCE[i][1]=='B' else None; continue
    y=[v for v,p in high(i) if v<BEST[i]-3]
    if y and (min(y)<1990 or R[i][4]!='B'): PLOT[i]=min(y)
# ================ floors ================
KN=MAPF>0; cl=lambda f:0 if f<3 else 1 if f<5 else 2; CLS=[(1,2),(3,4),tuple(range(5,21))]; SCHOOL=np.isin(KIND,['school','kindergarten','amenity:kindergarten','civic','government','tourism:museum'])
seen=np.flatnonzero(KN&MAIN); TOP={t['no']:t['floors'] for t in load('tall')['tall']+load('tall')['nearly']['houses']+load('tall')['twins'] if t.get('floors')}
def floors(high_): # high_: with the municipality's heights of 2024, or without
    out=np.where(KN,MAPF,0).astype(int); how=['map' if k else '' for k in KN]; W={}
    for i in range(N):
        if i in TOP and (not KN[i] or i in (204,250)): out[i]=TOP[i];how[i]='tall'
    todo=out==0
    for i in np.flatnonzero(todo): # how likely each number of floors is: like the houses round about of its size; and by its height
        dd=np.hypot(*(M[seen]-M[i]).T); w=np.exp(-dd/60)*np.exp(-np.abs(np.log(A[seen]/A[i]))*1.6)*(1+2*(np.abs(TOUCH[seen]-TOUCH[i])<.25))+1e-7; p=np.bincount(np.minimum(MAPF[seen],20),weights=w,minlength=21)[:21]; p=p/p.sum(); p=np.convolve(p,[.15,.7,.15],'same')+.004*np.exp(-np.arange(21)/4); p[0]=0
        if MAIN[i] and A[i]>450 and WIDE[i]>9 and not HALL[i]: p[1:3]*=.5 # (large and lived in: rarely low)
        if high_ and HH[i]==HH[i]: p=p*np.array([0]+[math.exp(-.5*((HH[i]-MED[f])/3)**2) for f in range(1,21)])+1e-12
        W[i]=np.log(p[1:]/p[1:].sum()+1e-12)
    for k in range(len(B11)):
        o=np.array([i for i in np.flatnonzero((W11==k)&MAIN&(NEW==0)) if todo[i]],int)
        if not len(o): continue
        Z=np.stack([[np.logaddexp.reduce(W[i][np.array(c)-1]) for c in CLS] for i in o]); al=np.flatnonzero((W11==k)&MAIN&(NEW==0)); t=FL[k]*len(al)/max(1,FL[k].sum())
        for i in al:
            if not todo[i]: t[cl(out[i])]-=1
        t=np.maximum(0,t); c=fill(Z,t*len(o)/t.sum() if t.sum() else soft(Z).sum(0),9.0) if FL[k].sum() else Z.argmax(1)
        for i,v in zip(o,c): f=np.array(CLS[v]); out[i]=f[W[i][f-1].argmax()]; how[i]='census+height' if high_ and HH[i]==HH[i] else 'census'
    for i in np.flatnonzero(out==0): # what INE does not count
        h=HH[i] if high_ else np.nan
        if yard[i] and KIND[i]!='yes': f,w=1,'kind'
        elif yard[i]: f,w=(1 if not h==h or h<8.5 or A[i]<14 else 2),'kind' if h!=h else 'height'
        elif HALL[i]: f,w=(1 if not h==h or h<9 or A[i]>1500 and KIND[i]!='retail' else 2 if h<18 else 3),'kind'
        elif h==h: f,w=max(1,min(3 if SCHOOL[i] else 12,round((h-3)/3.7))),'height'
        else: f,w=(2 if SCHOOL[i] or A[i]<900 else 2 if not public[i] else 3),'kind'
        if NEW[i] and MAIN[i]: f=int(W[i].argmax())+1
        out[i]=f;how[i]=w
    return out,how
FLO,FHOW=floors(True); OPEN,OHOW=floors(False)
# ================ out ================
TEXT={'dated':'the building is dated itself: see `named`','estate':'stands in an estate dated on the map (OpenStreetMap)','street':'faces a street opened in the year after that one (data/streets.json)','plan1880':'plan of about 1880 (Centro Português de Fotografia, PT/CPF/ALV/002271): + its ground is built over, - it is empty','plan1934':'town plan of 1934, sheets 11, 16 and the Alta: + a house is drawn there, - none is','plan1960':'plan of the Alta, 1960: + -','plan1978':'town plan of 1978, lower town: + -',
 'photo':'air photo of the year, Direção-Geral do Território, CC BY 4.0: + a house stands there, - none does (2004: flown 2004-06)','census0':'INE 2011 and 2021: the whole census block has no building older (first end) or younger (second end)','census':'INE 2011: the block has so many buildings of each age; which of its houses is which was shared out by plans, photos, floors, size and shape','census2021':'INE 2021 counts buildings of 2011-21 in the block, and the photos show this one new; after 2021: the photos alone','grown':'not in the built-up area of that year on the map of the municipal study of 2013 (p. 104), good to 40 m',
 'beside':'a shed or garage: as the house it leans on or the nearest one','looks':'not counted by INE (school, hall, office): by its looks and its block','guess':'a guess'}
rows=[[int(a),int(b),int(BEST[i]),g_,f'{p}|{q}',int(FLO[i]),FHOW[i],PLOT[i],INE[i]] for i,(a,b,p,q,g_) in enumerate(R)]
bad=[i for i,r in enumerate(rows) if not r[0]<=r[2]<=r[1]]; assert not bad,(len(bad),[(i,rows[i],int(E[i])) for i in bad[:8]])
raw=json.dumps(H,separators=(',',':')).encode()
json.dump({'note':'One entry for each house of data/outlines.json.gz in its order: [from, to, likeliest year, grade, proof of from|proof of to, floors, where the floors come from, the year of the oldest plan or photo with a house on this ground (null: none older than the house), INE epoch where it is later than that plan (null: no quarrel)]. The likeliest year is that of the walls. INE counts a house wholly made over by the year of the works: such houses have their INE epoch last, [from, to], and their range reaches to its end, for a few of them may be new houses on an old plot. Made by ages.py; see AGES.md.',
 'houses_sha1':hashlib.sha1(raw).hexdigest(),'grades':{'A':'dated itself','B':'one end or both given by a measured plan, an air photo or a dated estate','C':'by the count of its census block','D':'by its neighbours or the growth map','E':'a guess by its looks'},'proofs':TEXT,'floorsFrom':{'map':'OpenStreetMap, kept as it was','tall':'tall.json','census+height':'counts of the block (INE 2011) and the height in the municipality’s model of 2024','census':'counts of the block, houses round about','height':'height of 2024','kind':'by the kind of building'},
 'terms':'OpenStreetMap contributors, ODbL; INE, CC BY 4.0; DGT, CC BY 4.0. The heights of 2024 (Câmara Municipal de Coimbra) carry no licence: ask before a number made with them ships; floorsWithoutHeights holds the numbers got without them, where they differ','named':{str(i):v[3] for i,v in sorted(DATED.items())},'floorsWithoutHeights':{str(i):int(f) for i,f in enumerate(OPEN) if f!=FLO[i]},'houses':rows},open(HERE+('house-ages-open.json' if '--open' in sys.argv else 'house-ages.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
# ================ how good it is ================
print('grades',dict(sorted(collections.Counter(r[3] for r in rows).items()))); fam=lambda p:'plan' if p[:4]=='plan' else 'photo' if p[:5]=='photo' else p
print('proof of the earliest year',collections.Counter(fam(r[4].split('|')[0]) for r in rows).most_common()); print('proof of the latest year',collections.Counter(fam(r[4].split('|')[1]) for r in rows).most_common())
names=['-1880','1881-1918','1919-45','1946-60','1961-70','1971-80','1981-90','1991-95','1996-2000','2001-05','2006-11','2012-21','2022-26']; ej=lambda y:0 if y<=1880 else 1+ep(y); cE=collections.Counter(ej(r[2]) for r in rows); print('epochs',{n:cE[k] for k,n in enumerate(names)}); cM=collections.Counter(ej(r[2]) for i,r in enumerate(rows) if MAIN[i]); print('  counted houses',{n:cM[k] for k,n in enumerate(names)})
w=np.array([r[1]-r[0] for r in rows]); print('width of the range, years: quarter, half, three quarters',np.percentile(w[MAIN],(25,50,75)).tolist())
INEY=np.array([(r[8][0]+r[8][1])//2 if r[8] else r[2] for r in rows]); EB=np.array([ep(y) for y in INEY]); some=[k for k in range(len(B11)) if (W11==k).any()]; EE=np.where(NEW>0,-1,np.minimum(EB,KC-1)); a1,per=agree(EE,MAIN,some); a2,_=agree(np.minimum(EB,KC-1),np.ones(N,bool),some); a0,_=agree(WASE,np.ones(N,bool),some)
print('INE 2011, block by block, ten epochs: counted houses %.0f%%, all outlines %.0f%% (the old guess %.0f%%)'%(100*a1,100*a2,100*a0)); v=np.array(list(per.values())); print('  blocks',len(v),'with 90 %% and more right: %d, 75-90: %d, 50-75: %d, under 50: %d'%((v>=.9).sum(),((v>=.75)&(v<.9)).sum(),((v>=.5)&(v<.75)).sum(),(v<.5).sum()))
for k,v in sorted(per.items(),key=lambda t:t[1])[:6]: print('   ',B11[k]['id'],'%.0f%%'%(100*v),'INE',AG[k].astype(int).tolist(),'ours',np.bincount(np.maximum(EE[MAIN&(W11==k)&(EE>=0)],0),minlength=KC).tolist(),'dated',[i for i in np.flatnonzero(W11==k).tolist() if i in DATED][:8])
def agree21(Y,mask):
    h=t=0
    for k in range(len(B21)):
        y=Y[mask&(W21==k)]; n=AG21[k].sum()
        if n and len(y): c=np.bincount(np.searchsorted([1945,1980,2000,2010,2021],np.minimum(y,2021)),minlength=5)*n/len(y); h+=np.minimum(c,AG21[k]).sum();t+=n
    return h/t
YB=INEY; print('INE 2021 (not used but for 2011-21), five epochs: counted houses %.0f%%, the old guess %.0f%%'%(100*agree21(YB,MAIN),100*agree21(WAS,MAIN)))
def fagree(f,mask,W,T,cuts): 
    h=t=0;s=np.zeros(len(cuts)+1);q=0
    for k in range(len(T)):
        v=f[mask&(W==k)]; n=T[k].sum()
        if n and len(v): c=np.bincount(np.searchsorted(cuts,v),minlength=len(cuts)+1); h+=np.minimum(c*n/len(v),T[k]).sum();t+=n;s+=c;q=q+T[k]
    return '%.0f%%'%(100*h/t),s.astype(int).tolist(),np.asarray(q).astype(int).tolist()
old=np.abs(MAPF); ob=MAIN&(NEW==0); print('floors 1-2, 3-4, 5+ (2011) agreement, ours, INE: before',*fagree(old,ob,W11,FL,[2,4]),'| now',*fagree(FLO,ob,W11,FL,[2,4]),'| without heights',*fagree(OPEN,ob,W11,FL,[2,4])); print('floors 1-2, 3+ (2021): before',*fagree(old,MAIN,W21,FL21,[2]),'| now',*fagree(FLO,MAIN,W21,FL21,[2]),'| without heights',*fagree(OPEN,MAIN,W21,FL21,[2])); print('floors from',collections.Counter(FHOW),round(time.time()-t0),'s')
