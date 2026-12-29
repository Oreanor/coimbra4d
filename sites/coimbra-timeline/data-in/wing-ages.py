# The age and the floors of the houses of the wing to the east and south (step 5, 26.12.2026): the same way of reckoning as for the round town (photos.py, stands.py, ages.py; see AGES.md and wing-AGES.md),
# taught by the town and by the wing together. The houses already in data/outlines.json.gz keep the years they have: they are only listened to.
#   python -I wing-ages.py lists  <work folder>            the census blocks of the wing and all lists by number, for the houses in the order of data/outlines.json.gz (half a minute)
#   python -I wing-ages.py plan   <work folder>            what the plan of zones of the 1950s shows under each house of the wing  (needs wing-plan.json)
#   python -I wing-ages.py photos <work folder> 1995 ...   edges on the State's photos, a year or two at a time
#   python -I wing-ages.py stands <work folder> cut|read|learn
#   python -I wing-ages.py floors <work folder>            the guessed floors of wing-ages.json anew (after ages; seconds)
#   python -I wing-ages.py ages   <work folder>            -> wing-ages.json {ways, houses: [[from|null, to, likeliest, grade, since|0, over|0, floors (below 0: a guess)], ...]}
# The programs themselves are not copied: they are read from beside this one and told of the wider ground.
import json,gzip,sys,os,math,re,glob,shutil,collections,numpy as np
sys.stdout.reconfigure(encoding='utf8'); BY=os.path.dirname(os.path.abspath(__file__))+'/'; ROOT=BY+'../../../'; LIB=BY+'../library/'; JOB,WORK=sys.argv[1],os.path.abspath(sys.argv[2]).replace('\\','/'); HERE=WORK+'/a/b/c/'; OLD=8491
load=lambda n:json.load(open(BY+n+'.json',encoding='utf8'))
def save(n,v): json.dump(v,open(HERE+n+'.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
def run(name,argv,changes,more='',**env): # a program from beside this one, with the changes named, in the work folder
    s=open(BY+name,encoding='utf8').read()
    for a,b in changes:
        if a not in s: sys.exit(f'{name} is no longer the program these changes were made for: {a[:60]}')
        s=s.replace(a,b)
    sys.argv=[name,*argv]; exec(compile(s+more,name,'exec'),{'__name__':'__main__','__file__':HERE+name,**env})
def inside(r,x,z):
    r=np.asarray(r,float); on=np.zeros(np.shape(x),bool)
    for (ax,az),(bx,bz) in zip(r,np.roll(r,1,0)):
        if az!=bz: on^=((az>z)!=(bz>z))&(x<(bx-ax)*(z-az)/(bz-az)+ax)
    return on
if JOB=='lists':
    for f in (WORK+'/data',HERE): os.makedirs(f,exist_ok=True)
    F=json.loads(gzip.open(ROOT+'data/outlines.json.gz').read()); W=load('wing-osm')['houses']; H=F['houses']=F['houses'][:OLD]+[[1975,w['floors'] or -2,F['zones'].index('outer'),*[round(v*10) for p in w['ring'] for v in p]] for w in W]; F['ages']=F['ages'][:OLD]+[[None,2026,'E',0,0]]*len(W); N=len(H); # (whole houses: wing-apply.mjs cuts some of them in parts)
    Q=[np.array(h[3:],float).reshape(-1,2)/10 for h in H]; X=np.array([q.mean(0) for q in Q])
    open(WORK+'/data/outlines.json.gz','wb').write(gzip.compress(json.dumps(F,ensure_ascii=False,separators=(',',':')).encode(),6))
    for f in ('monuments.json','streets.json'): shutil.copy(ROOT+'data/'+f,WORK+'/data/'+f)
    shutil.copytree(ROOT+'data/cards',WORK+'/data/cards',dirs_exist_ok=True)
    # --- the census blocks: those of the round town as they are, and those that touch the wing
    s=open(ROOT+'lib/reach.ts',encoding='utf8').read(); ROUND=float(re.search(r'ROUND = (\d+)',s)[1]); WING=json.loads(re.search(r'WING[^=]*= (\[\[.*?\]\]);',s)[1]); reach=lambda x,z:(np.hypot(x,z)<=ROUND)|inside(WING,x,z)
    c=open(BY+'census.py',encoding='utf8').read(); a="        if min(math.hypot(*v) for v in p)>1800: continue\n"; assert a in c
    c=c.replace(a,"        if not NEAR(g): continue\n").replace("open(H+'/census-blocks.json','w'","open(OUT,'w'")
    def near(g): # a block with any ground in reach, looked at every 12 m
        p=np.array(g[0][1]); lo,hi=p.min(0),p.max(0); u,v=np.meshgrid(np.arange(lo[0],hi[0]+12,12),np.arange(lo[1],hi[1]+12,12)); on=inside(p,u,v); return bool((on&reach(u,v)).any()) or min(math.hypot(*v) for v in g[0][1])<=1800
    exec(compile(c,'census.py','exec'),{'__name__':'census','__file__':BY+'census.py','NEAR':near,'OUT':HERE+'census-blocks.json'})
    C=json.load(open(HERE+'census-blocks.json',encoding='utf8'))
    # a block that sticks out of the ground we build: of its houses only a share is ours. The counts stay as INE has them; ages.py brings them to the number of our houses there
    OSM=[]; seen=set()
    for y in (2011,2021):
        w=np.full(N,-1)
        for k,b in enumerate(C[f'blocks{y}']):
            on=np.zeros(N,bool)
            for r in b['rings']: on^=inside(r,X[:,0],X[:,1])
            w[on&(w<0)]=k
            p=np.array(b['rings'][0]); lo,hi=p.min(0),p.max(0); u,v=np.meshgrid(np.arange(lo[0]+4,hi[0],8),np.arange(lo[1]+4,hi[1],8)); on=inside(p,u,v); b['ours']=round(float((on&reach(u,v)).sum()/max(1,on.sum())),2)
        print(y,'houses of the wing in no block',int((w[OLD:]<0).sum()),'| blocks with houses of the wing',len(set(w[OLD:].tolist())-{-1}),'| of them partly outside',sum(C[f'blocks{y}'][k]['ours']<.97 for k in set(w[OLD:].tolist())-{-1}))
        ks=sorted(set(w[OLD:].tolist())-{-1}); print('   INE counts there',sum(C[f'blocks{y}'][k]['n']*C[f'blocks{y}'][k]['ours'] for k in ks),[sum(C[f'blocks{y}'][k]['ages'][j] for k in ks) for j in range(len(C[f'until{y}']))],'floors',[sum(C[f'blocks{y}'][k]['floors'][j] for k in ks) for j in range(len(C[f'blocks{y}'][0]['floors']))])
    save('census-blocks',C)
    # --- the lists by number: old numbers (outlines-base.json.gz) to places in the file
    B=json.loads(gzip.open(BY+'outlines-base.json.gz').read())['houses']; key=lambda h:(round(sum(h[3::2])/len(h[3::2])),round(sum(h[4::2])/len(h[4::2]))); at={key(h):i for i,h in enumerate(H[:OLD])}; to={i:at[key(h)] for i,h in enumerate(B) if key(h) in at}; ot={v:k for k,v in to.items()}
    print('old numbers with a place',len(to),'of',len(B)); mv=lambda v:{str(to[int(i)]):x for i,x in v.items() if int(i) in to}; ml=lambda v:[to[i] for i in v if i in to]; pick=lambda L,none=None:[L[ot[i]] if i in ot else none for i in range(OLD)]
    T=load('house-tags'); save('house-tags',{'note':T['note'],'houses':pick(T['houses'])+[[w['kind'],w['floors'],w['name'],1,w['edited']] for w in W]})
    V=load('house-heights'); save('house-heights',{'houses':pick(V['houses'])+[None]*len(W)}) # (never read with --open)
    P=load('old-plans'); M34=json.load(open(BY+'wing-plan34.json',encoding='utf8'))['houses'] # the town about 1934 (wing-plan34.py): over .55 of the outline on a drawn house: it stood; under .2: it did not; large and tall ones of today only stand where another stood
    def then(w): v=M34.get(w['way']); return None if v is None or v>=.2 and (w['size']>420 or (w['floors'] or 2)>3) else round(min(1,max(0,.36+(v-.4)*.95)),3)
    save('old-plans',{**P,'houses':pick(P['houses'],[None]*4)+[[None,then(w),None,None] for w in W]})
    E=load('photos-by-eye'); save('photos-by-eye',{**E,'new':{k:ml(v) for k,v in E['new'].items()},'same':ml(E['same']),'stood1995':ml(E['stood1995']),'gone':mv(E['gone']),'open':ml(E['open'])})
    D=load('dates-by-hand'); D['houses']=mv(D['houses']); D['notNew']['houses']=ml(D['notNew']['houses']); D['frames']['houses']=ml(D['frames']['houses']); save('dates-by-hand',D)
    G=load('changes-2011-2026')
    for c in G:
        c['houses']=[{**h,'no':to[h['no']]} for h in c.get('houses',[]) if h['no'] in to]
    save('changes-2011-2026',G)
    A=load('tall')
    for L in (A['tall'],A['nearly']['houses'],A['twins']): L[:]=[{**t,'no':to[t['no']]} for t in L if t['no'] in to]
    save('tall',A); shutil.copy(BY+'built-up.json',HERE+'built-up.json')
    # --- estates with a year on the map, and the year Landsat first saw the ground settled
    from PIL import Image; Image.MAX_IMAGE_PIXELS=None; import xml.etree.ElementTree as ET
    LNG0,LAT0=-8.4257,40.2091; CI=40075016.7*math.cos(math.radians(LAT0)); my=lambda a:0.5-math.log(math.tan(math.pi/4+math.radians(a)/2))/(2*math.pi); deg=lambda lon,lat:((lon-LNG0)/360*CI,(my(lat)-my(LAT0))*CI)
    Y=load('house-years'); Y['single']['houses']=mv(Y['single']['houses']); Y['single']['doubtful']=mv(Y['single']['doubtful']); Y['estate']['houses']=mv(Y['estate']['houses']); Y['notBefore']['houses']=mv(Y['notBefore']['houses']); Y['satellite']['houses']=mv(Y['satellite']['houses']); nd={};es={}
    for f in sorted(glob.glob(LIB+'step5-osm-2026-12-26/*.xml')):
        for e in ET.parse(f).getroot():
            if e.tag=='node': nd[e.get('id')]=deg(float(e.get('lon')),float(e.get('lat')))
            elif e.tag=='way':
                t={k.get('k'):k.get('v') for k in e.findall('tag')}
                if t.get('landuse')=='residential' and 'start_date' in t: es[e.get('id')]=(t,[n.get('ref') for n in e.findall('nd')])
    for i,(t,r) in es.items():
        y=int(t['start_date'][:4]); on=inside([nd[n] for n in r if n in nd],X[OLD:,0],X[OLD:,1]); print('estate',t.get('name'),y,'houses of the wing',int(on.sum()))
        for k in np.flatnonzero(on): Y['estate']['houses'][str(OLD+k)]=[y,y,f"OpenStreetMap way {i}, start_date {t['start_date']}, {t.get('name')}",X[OLD+k].round(1).tolist()]
    U=load('built-up')['builtUp']['rows']; n=0
    for i in range(OLD,N): # the municipality's map of 2013 of what was built up in 1947, 1982, 1999: it ends 2000 m from the forum
        u,v=int((X[i,1]+2000)//20),int((X[i,0]+2000)//20); c=U[u][v] if 0<=u<len(U) and 0<=v<len(U[u]) else '?'
        if c in '234': Y['notBefore']['houses'][str(i)]={'2':1947,'3':1982,'4':1999}[c]; n+=1
    s=0.00026949458523585647; px=lambda x,z:((LNG0+x/CI*360+10.010106874000654)/s,(42.010163419491484-(math.degrees(2*math.atan(math.exp((0.5-my(LAT0)-z/CI)*2*math.pi))-math.pi/2)))/s); a0,a1=px(200,-2200),px(3000,3200); bx=(int(a0[0]),int(a0[1]),int(a1[0])+1,int(a1[1])+1); im=Image.open(LIB+'wsf-evolution/wsf-evolution-wsfevolution-v1-10-40.tif').crop(bx).load(); m=0
    for i in range(OLD,N):
        u,v=px(*X[i]); y=int(im[int(u)-bx[0],int(v)-bx[1]])
        if y>1985: Y['satellite']['houses'][str(i)]=y; m+=1
    save('house-years',Y); print('of the wing: with a bound by the map of 2013',n,'| settled after 1985 for Landsat',m)
if JOB=='plan': # the plan of zones of the 1950s: 5 m to a pixel, a house is a black square of 10 to 15 m; roads are double lines or, the great ones, black bands
    from PIL import Image,ImageDraw,ImageFilter; import xml.etree.ElementTree as ET,time; t0=time.time()
    a=np.asarray(Image.open(LIB+'owner-2026-12-25/plans/plans-195x-plano-regulador-zonamento.jpg').convert('RGB')).astype(np.float32); hi=a.max(-1); red=a[...,0]-(a[...,1]+a[...,2])/2; dark=np.clip((165-hi)/90,0,1)*np.clip((75-red)/25,0,1)
    M=np.vstack([load('wing-plan')['matrix'],[0,0,1]]); LETTERS=[(965,-812,1250,-742),(1938,-1128,2900,-1052),(1685,455,2085,548),(1515,1420,1890,1505),(2475,1995,2900,2085)] # Celas, Santo António dos Olivais, Calhabé, Cheira, Arieiro are written in black too: nothing is read there
    inv=np.linalg.inv(M); X0,Z0,WX,WZ=300,-2090,2550,5180; K=1 # a picture of a metre a pixel
    im=Image.fromarray((dark*255).astype('uint8')).transform((WX,WZ),Image.AFFINE,(inv[0,0],inv[0,1],inv[0,0]*X0+inv[0,1]*Z0+inv[0,2],inv[1,0],inv[1,1],inv[1,0]*X0+inv[1,1]*Z0+inv[1,2]),Image.BICUBIC); D=np.array(im,np.float32)/255
    for x0,z0,x1,z1 in LETTERS: D[z0-Z0:z1-Z0,x0-X0:x1-X0]=0
    H=json.loads(gzip.open(WORK+'/data/outlines.json.gz').read())['houses']; Q=[np.array(h[3:],float).reshape(-1,2)/10 for h in H]; X=np.array([q.mean(0) for q in Q]); A=np.array([abs((q[:,0]*np.roll(q[:,1],-1)-q[:,1]*np.roll(q[:,0],-1)).sum()/2) for q in Q]); Y=np.array([h[0] for h in H]); nd={}; roads=[]
    for f in sorted(glob.glob(LIB+'step5-osm-2026-12-26/*.xml')+glob.glob(LIB+'today26-osm-2026-12-25/*.xml')):
        for e in ET.parse(f).getroot():
            if e.tag=='node': nd[e.get('id')]=(float(e.get('lon')),float(e.get('lat')))
            elif e.tag=='way':
                t={k.get('k'):k.get('v') for k in e.findall('tag')}
                if t.get('highway') in('primary','secondary','tertiary','residential','unclassified','living_street') or t.get('railway') in('rail','abandoned','disused','light_rail','busway'): roads.append((e.get('id'),t.get('highway') or 'rail',[n.get('ref') for n in e.findall('nd')]))
    LNG0,LAT0=-8.4257,40.2091; CI=40075016.7*math.cos(math.radians(LAT0)); my=lambda a:0.5-math.log(math.tan(math.pi/4+math.radians(a)/2))/(2*math.pi); deg=lambda n:((nd[n][0]-LNG0)/360*CI-X0,(my(nd[n][1])-my(LAT0))*CI-Z0); roads={i:(k,[deg(n) for n in r if n in nd]) for i,k,r in roads}
    # --- the common shift of each place: roads and small houses of today against the black of the plan, in squares of 260 m, up to 26 m off
    P=Image.new('L',(WX,WZ),0); d=ImageDraw.Draw(P)
    for k,r in roads.values():
        if len(r)>1: d.line(r,fill=150,width=11)
    for i in np.flatnonzero((A<320)&(A>35)&((Y<1956)|(np.arange(len(H))>=OLD))): d.polygon([(x-X0,z-Z0) for x,z in Q[i]],fill=220)
    from numpy.fft import rfft2,irfft2
    T=np.asarray(P.filter(ImageFilter.GaussianBlur(3)),np.float32)/255; B=np.asarray(Image.fromarray((D*255).astype('uint8')).filter(ImageFilter.GaussianBlur(2)),np.float32)/255; S=260; ST=65; FAR=26; gz,gx=(WZ-S)//ST+1,(WX-S)//ST+1; R=np.zeros((gz,gx,2*FAR+1,2*FAR+1),np.float32); han=(np.hanning(S)[:,None]*np.hanning(S)[None]).astype(np.float32)
    for i in range(gz):
        for j in range(gx):
            p=B[i*ST:i*ST+S,j*ST:j*ST+S]; q=T[i*ST:i*ST+S,j*ST:j*ST+S]; F=rfft2((p-p.mean())*han)*np.conj(rfft2((q-q.mean())*han)); c=np.roll(irfft2(F,s=(S,S)),(FAR,FAR),(0,1))[:2*FAR+1,:2*FAR+1]; R[i,j]=c/(p.std()*q.std()*S*S*.14+1e-6)
    G=np.zeros_like(R)
    for a_ in range(-2,3):
        for b_ in range(-2,3): G+=math.exp(-(a_*a_+b_*b_)/2.5)*R[np.clip(np.arange(gz)+a_,0,gz-1)][:,np.clip(np.arange(gx)+b_,0,gx-1)]
    v=np.arange(-FAR,FAR+1); G-=.0009*(v[:,None]**2+v[None]**2); k=G.reshape(gz,gx,-1).argmax(-1); DX,DZ=k%(2*FAR+1)-FAR,k//(2*FAR+1)-FAR
    print('shift of the plan, m: x',np.percentile(DX,(5,25,50,75,95)).tolist(),'z',np.percentile(DZ,(5,25,50,75,95)).tolist(),round(time.time()-t0),'s')
    def shift(x,z): # between the middles of the squares
        u,w=np.clip((x-X0-S/2)/ST,0,gx-1.001),np.clip((z-Z0-S/2)/ST,0,gz-1.001); i,j=int(w),int(u); w-=i;u-=j; f=lambda V:(V[i,j]*(1-u)+V[i,j+1]*u)*(1-w)+(V[i+1,j]*(1-u)+V[i+1,j+1]*u)*w; return f(DX),f(DZ)
    # --- what is black and broad: lines under 8 m are rubbed out; and the bands of the great roads, where they run today
    def disc(m,r,grow): # erosion or dilation by a disc, with distances counted by rows
        o=m.copy()
        for dz in range(-r,r+1):
            w=int(math.sqrt(r*r-dz*dz)+.3); s=np.roll(m,dz,0); c=np.cumsum(np.pad(s.astype(np.int32),((0,0),(w+1,w))),1); n=c[:,2*w+1:]-c[:,:-2*w-1]; o=(o|(n>0)) if grow else (o&(n==2*w+1))
        return o
    m=D>.62; broad=disc(disc(m,4,False),5,True)&(D>.45); LINE=Image.new('L',(WX,WZ),0); d=ImageDraw.Draw(LINE)
    for k,r in roads.values():
        if len(r)>1: s=[shift(x+X0,z+Z0) for x,z in r]; d.line([(x+a_,z+b_) for (x,z),(a_,b_) in zip(r,s)],fill=255,width=13)
    LINE=np.asarray(LINE)>0; out=[None]*len(H); SH=[(x,z) for x in range(-8,9,2) for z in range(-8,9,2)]
    for i in range(len(H)):
        if not(X0+30<X[i,0]<X0+WX-30 and Z0+30<X[i,1]<Z0+WZ-30 and all(40<v<w-40 for v,w in zip(inv[:2]@[*X[i],1],a.shape[1::-1]))): continue # (not on the plan)
        q=Q[i]; lo,hi_=q.min(0),q.max(0); s=max(.7,min(2,(hi_-lo).max()/12)); u,v=np.meshgrid(np.arange(lo[0]+s/2,hi_[0],s),np.arange(lo[1]+s/2,hi_[1],s)); on=inside(q,u,v); u,v=u[on]-X0,v[on]-Z0
        if len(u)<4 or any(x0<X[i,0]<x1 and z0<X[i,1]<z1 for x0,z0,x1,z1 in LETTERS): continue
        a_,b_=shift(*X[i]); best=0; free=0
        for dx,dz in SH:
            U=(u+a_+dx).astype(int);V=(v+b_+dz).astype(int); f=~LINE[V,U]; c=(broad[V,U]&f).sum()/len(U)*math.exp(-(dx*dx+dz*dz)/140)
            if c>best: best=c;free=f.mean()
        out[i]=round(float(best),2)
    save('plan195x',{'houses':out}); V=np.array([np.nan if v is None else v for v in out]); np.savez(WORK+'/plan.npz',D=(D*255).astype('uint8'),broad=broad,LINE=LINE,DX=DX,DZ=DZ)
    C=json.load(open(HERE+'census-blocks.json',encoding='utf8'))['blocks2011']; W=np.full(len(H),-1)
    for k,b in enumerate(C):
        on=np.zeros(len(H),bool)
        for r in b['rings']: on^=inside(r,X[:,0],X[:,1])
        W[on]=k
    ag=np.array([b['ages'] for b in C]); t=ag.sum(1); big=(A>45)&(A<400)&~np.isnan(V)
    for n,s in (('all built by 1945',(ag[:,:2].sum(1)==t)&(t>0)),('all by 1960',(ag[:,:3].sum(1)==t)&(ag[:,2]>0)),('all 1961-70',(ag[:,3]==t)&(t>0)),('all after 1970',(ag[:,4:].sum(1)==t)&(t>0))):
        w=s[W]&big; print(n,int(w.sum()),'share of the outline on black: tenths',np.percentile(V[w],(10,25,50,75,90)).round(2).tolist(),'over .5: %.0f%%'%(100*(V[w]>.5).mean()))
    print(round(time.time()-t0),'s')
PHOTO="L=''; AT=lambda y,i,j:next((p for p in (LIBS+'today26-dgt-ortos/%s-%d%d.img'%(y,i,j),LIBS+'step5-dgt-ortos/%s-%d%d.img'%(y,i,j)) if os.path.exists(p)),None)"
LIBS="LIBS="+repr(os.path.abspath(LIB).replace(chr(92),'/')+'/')+"; "
if JOB=='photos':
    run('photos.py',sys.argv[3:],[("L=HERE+'/../library/today26-dgt-ortos/'",LIBS+PHOTO),("    for i in range(4):\n        for j in range(4):\n","    for i in range(2,5):\n        for j in range(-1,6):\n            if not AT(y,i,j): continue\n"),
     ("if not(0<=i+a<4 and 0<=j+b<4): continue","if not AT(y,i+a,j+b): continue"),("Image.open(f'{L}{y}-{i+a}{j+b}.img')","Image.open(AT(y,i+a,j+b))")])
if JOB=='stands': # a metre a pixel from x 0 to 2775 and z -2775 to 3700; the houses are moved so that a pixel is x + 1850, z + 1850 as there
    run('stands.py',[sys.argv[3],WORK],[("L=HERE+'/../library/today26-dgt-ortos/'",LIBS+PHOTO),("Q=[np.array(h[3:],float).reshape(-1,2)/10 for h in H]; MAR=9","Q=[np.array(h[3:],float).reshape(-1,2)/10-[1850,-925] for h in H]; MAR=9"),
     ("G=np.zeros((3700,3700,3),np.uint8)","G=np.zeros((6475,2775,3),np.uint8)"),("        for i in range(4):\n            for j in range(4):\n                im=Image.open(f'{L}{y}-{i}{j}.img')","        for i in range(2,5):\n            for j in range(7):\n                if not AT(y,i,j-1): continue\n                im=Image.open(AT(y,i,j-1))"),
     ("G[j*925:j*925+925,i*925:i*925+925]","G[j*925:j*925+925,(i-2)*925:(i-2)*925+925]"),("im=Image.new('L',(3700,3700),0)","im=Image.new('L',(2775,6475),0)"),("m_=(3700-W_)//ST+1; R=np.zeros((m_,m_,2*FAR+1,2*FAR+1))","m_=(6475-W_)//ST+1; mx=(2775-W_)//ST+1; R=np.zeros((m_,m_,2*FAR+1,2*FAR+1),np.float32)"),
     ("                for j in range(m_):\n                    z,x=","                for j in range(mx):\n                    z,x="),("if x0<40 or z0<40 or x1>3660 or z1>3660: continue","if x0<300 or z0<40 or x1>2735 or z1>6435: continue"),("if min(lo)<10 or z1+b>3680 or x1+a>3680: continue","if min(lo)<10 or lo[1]<300 or z1+b>6450 or x1+a>2750: continue"),
     ("if ox<8 or oz<8 or ox+w>3690 or oz+h>3690: return None","if ox<290 or oz<8 or ox+w>2765 or oz+h>6465: return None"),("for r in b['rings']: on^=inside(np.array(r),MID[:,0],MID[:,1])","for r in b['rings']: on^=inside(np.array(r),MID[:,0]+1850,MID[:,1]-925)"),("*np.array([q.mean(0) for q in Q]).T); print('houses in the blot'","*(np.array([q.mean(0) for q in Q])+[1850,-925]).T); print('houses in the blot'")])

# ---- the roads that are older than the estates: a house on them may be of any age. [chance that a house INE has before 1919 is older than 1881, that a house the plan of the 1950s shows is]
CORE={**dict.fromkeys(('Rua Brigadeiro Correia Cardoso','Rua Capitão Luís Gonzaga','Rua da Mãozinha','Rua Visconde de Montessão','Travessa Visconde de Montessão','Largo Padre Estrela Ferraz','Calçada do Gato','Calçada do Espírito Santo','Rua António Jardim','Calçada 24 de Julho','Rua Bernardo Albuquerque','Azinhaga da Mãozinha'),(.65,.3)), # Olivais, São Sebastião
 **dict.fromkeys(('Rua de Baixo (Casa Branca)','Rua de Cima (Casa Branca)','Vila Pereira','Ladeira do Chão do Bispo','Ladeira da Portela da Cobiça','Travessa da Portela da Cabiça','Ladeira da Porteladinha','Rua das Romeiras','Ladeira da Santiva','Rua do Areeiro','Rua do Casal da Rocha','Rua do Pinhal de Marrocos','Rua Lourenço Chaves de Almeida'),(.65,.3)), # Casa Branca, Chão do Bispo, Portela da Cobiça, Areeiro, the farms
 **dict.fromkeys(('Rua de Baixo','Rua de Cima','Rua do Rio','Portela','Rua da Eira','Travessa da Rua da Eira','Rua de Vila Franca','Rua da Casa das Velhas','Caminho do Cabeço','Rua de São Romão','Largo de São Romão','Travessa de São Romão','Calçada de São Sebastião','Antiga Estrada do Tovim'),(.6,.25)), # Portela do Mondego, Vila Franca, São Romão, the way to Tovim
 **dict.fromkeys(('Rua do Brasil','Estrada da Beira','Rua da Casa Branca','Rua da Fonte da Cheira','Travessa da Fonte da Cheira'),(.5,.15))} # the road to Beira by Calhabé: a few houses in 1873, a street by 1934
if JOB=='ages':
    import xml.etree.ElementTree as ET
    W=load('wing-osm')['houses']; Hs=json.loads(gzip.open(WORK+'/data/outlines.json.gz').read()); H=Hs['houses']; AGE=Hs['ages']; no={w['way']:OLD+i for i,w in enumerate(W)}; assert len(H)==OLD+len(W)
    # the street each house of the wing stands on
    LNG0,LAT0=-8.4257,40.2091; CI=40075016.7*math.cos(math.radians(LAT0)); my=lambda a:0.5-math.log(math.tan(math.pi/4+math.radians(a)/2))/(2*math.pi); nd={};R=[]
    for f in sorted(glob.glob(LIB+'step5-osm-2026-12-26/*.xml')):
        for e in ET.parse(f).getroot():
            if e.tag=='node': nd[e.get('id')]=((float(e.get('lon'))-LNG0)/360*CI,(my(float(e.get('lat')))-my(LAT0))*CI)
            elif e.tag=='way':
                t={k.get('k'):k.get('v') for k in e.findall('tag')}
                if 'highway' in t and 'name' in t: R.append((t['name'],[n.get('ref') for n in e.findall('nd')]))
    P=[];NM=[]
    for n,r in R:
        r=[nd[k] for k in r if k in nd]
        for a,b in zip(r,r[1:]):
            for t in np.arange(0,1,5/max(5,math.dist(a,b))): P.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t));NM.append(n)
    P=np.array(P); VILLAGE={}
    for i in range(OLD,len(H)):
        q=np.array(H[i][3:],float).reshape(-1,2)/10; d=np.sqrt(((P[:,None]-np.concatenate([q,(q+np.roll(q,-1,0))/2])[None])**2).sum(-1)).min(1) if len(q)<40 else np.sqrt(((P-q.mean(0))**2).sum(1)); n=NM[int(d.argmin())]
        if n in CORE and d.min()<40: VILLAGE[i]=CORE[n]
    print('houses of the wing on old roads',len(VILLAGE))
    # dates and readings by eye of the wing, put beside those of the town
    D=json.load(open(HERE+'dates-by-hand.json',encoding='utf8')); E=json.load(open(HERE+'photos-by-eye.json',encoding='utf8')); mine=load('wing-dates')
    for w,v in mine['houses'].items(): D['houses'][str(no[w])]=v
    for k,v in mine['eye']['new'].items(): E['new'][k]=[i for i in E['new'].get(k,[]) if i<OLD]+[no[w] for w in v]
    for k in('same','stood1995'): E[k]=[i for i in E[k] if i<OLD]+[no[w] for w in mine['eye'][k]]
    for w,v in mine['eye']['gone'].items(): E['gone'][str(no[w])]=v
    save('dates-by-hand',D); save('photos-by-eye',E)
    # what the file says of the houses of the round town: INE's epoch where it is kept beside the walls, or the year
    PIN=[(a[4][0]+a[4][1])//2 if a[4] else h[0] for h,a in zip(H[:OLD],AGE[:OLD])]
    run('ages.py',['--open',*sys.argv[3:]],[
     ("im=Image.new('I',(3700,3700),0)","im=Image.new('I',(5300,5300),0)"),("3699","5299"),("dr.polygon([(x+1850,z+1850) for x,z in Q[i]],fill=i+1)","dr.polygon([(x+1850,z+2150) for x,z in Q[i]],fill=i+1)"),("O[:,1]+1850","O[:,1]+2150"),
     ("PATCH=np.array([G['builtUp']['rows'][int((z+2000)//20)][int((x+2000)//20)] for x,z in X])","PATCH=np.array([G['builtUp']['rows'][int((z+2000)//20)][int((x+2000)//20)] if max(abs(x),abs(z))<1999 else '?' for x,z in X])"),
     # the plan of the 1950s as one more witness
     ("YP=[1995,2004,2007,2018,2021,2023,2025]\n","YP=[1995,2004,2007,2018,2021,2023,2025]\nSHOWN[1955]=np.array([np.nan if v is None else v for v in load('plan195x')['houses']]); SEEN[1955]=np.where(np.isnan(SHOWN[1955]),0,np.clip((SHOWN[1955]-.33)*6,-2.,3.2)*small)\n"),
     ("1978:[1]*4+[.75]+[0]*7","1955:[1,1,.6]+[0]*9,1978:[1]*4+[.75]+[0]*7"),(".3 if y<1970 else .12)",".1 if y==1955 else .3 if y<1970 else .12)"),
     (".3*np.stack([SEEN[1880],SEEN[1934],SEEN[1978]],1)",".3*np.stack([SEEN[1880],SEEN[1934],SEEN[1978],SEEN[1955]],1)"),
     ("(1978,'plan1978-')):","(1978,'plan1978-'),(1955,'plan1955-')):"),("(1978,'plan1978+')):","(1978,'plan1978+'),(1955,'plan1955+')):"),
     ("if k[:4]=='plan' and v<FROM[e]]","if k[:4]=='plan' and v<FROM[e] and (v!=1955 or i>=OLD and e<=5 and SHOWN[1955][i]>=.7 and A[i]<300 and (GF[i]<=2 or GF[i]==3 and TOUCH[i]>.15))]"),
     ("'plan1978':'town plan of 1978, lower town: + -',","'plan1978':'town plan of 1978, lower town: + -','plan1955':'plan of zones of the 1950s: + a house is drawn there, - none is',"),
     # the houses already in the file keep what they have
     ("gain=np.minimum(SEEN[2021],SEEN[2025])","NEW[:OLD]=[2 if y>=2022 else 1 if y>=2012 else 0 for y in PIN]\ngain=np.minimum(SEEN[2021],SEEN[2025])"),
     ("if not NEW[i] and i not in DATED and str(i) not in EYE['gone']","if i>=OLD and not NEW[i] and i not in DATED and str(i) not in EYE['gone']"),
     ("def learn(use): #","HOT=np.eye(KC)[[min(ep(y),KC-1) for y in PIN]]; PINS=np.zeros((N,KC)); PINS[:OLD]=-30*(1-HOT)\ndef learn(use): #"),("off=.55*around(use)+EV;","off=.55*around(use)+EV+PINS;"),
     ("b=teach(F[tr],off[tr],R[tr],b,","R[:OLD]=HOT; b=teach(F[tr],(off-PINS)[tr],R[tr],b,"), # (they teach by the year they have, and are not moved by the counts)
     ("    if i in FRAMES: BEST[i]=round(","    if i<OLD: BEST[i]=WAS[i]; continue\n    if i in FRAMES: BEST[i]=round("),
     ("# the ground built over long before the house of today: the oldest plan or photo that shows a house there\n","""for i,(p,q) in VILLAGE.items(): # the old roads of the villages: no plan of before the 1950s shows their houses one by one; a share is older than 1881, the smaller and lower first
    if i in DATED or NEW[i] or not MAIN[i] or A[i]>420 or not(E[i]==0 or SINCE[i]) or GF[i]>3 or R[i][0]>1881: continue
    if luck(*M[i],21)<(p if E[i]==0 else q)*(1.25 if A[i]<140 else .75): R[i][0]=1700; EARLY[i]=True; BEST[i]=round(1700+170*math.sqrt(luck(*M[g.get(i,i)],22)))
# the ground built over long before the house of today: the oldest plan or photo that shows a house there
"""),
     ("KN=MAPF>0; cl=","MAPF=np.where(np.arange(N)<OLD,np.abs(MAPF),MAPF); KN=MAPF>0; cl="),
     # (where the census of a block has no place for a house that a photo shows new, the photo is right)
     # the State's estates of the 1940s and 50s were laid out on fields (the map of 1934 shows them empty): what INE counts there into 1919-45 are the first houses of the programme of 1944, and none is older but for those the map of 1934 has
     ("rows=[[int(a),int(b),int(BEST[i]),g_","for i in ESTY:\n    if i>=OLD and 1940<ESTY[i][0]<1960 and BEST[i]<1944 and not SHOWN[1934][i]>=.5 and i not in DATED: a,b,p_,q_,g_=R[i]; R[i]=[1943,max(b,1950),'estate',q_ if b>=1950 else 'estate','B']; BEST[i]=1945; PLOT[i]=None\nfor i in range(OLD,N):\n    if MAPF[i]>=3 and BEST[i]<=1880 and i not in DATED and R[i][1]>1885: BEST[i]=round(max(R[i][0],1881)+(max(1884,min(R[i][1],PLOT[i] or 1934,1934))-max(R[i][0],1881))*luck(*M[i],31))\nfor i in range(OLD,N):\n    if MAPF[i]>=5 and BEST[i]<=1945 and i not in DATED: R[i]=[1946,max(1980,R[i][1]),'looks',R[i][3] if R[i][1]>=1980 else 'looks','D']; BEST[i]=1968; PLOT[i]=INE[i]=None\nrows=[[int(a),int(b),int(BEST[i]),g_"), # (and a village house of three floors and more is taken for one of after 1880, a block of five and more for one of after the war: a guess)
     ("rows=[[int(a),int(b),int(BEST[i]),g_","rows=[[int(a),int(b),int(BEST[i]) if i<OLD or a<=BEST[i]<=b else int(a+b)//2,g_"),
     ("bad=[i for i,r in enumerate(rows) if not r[0]<=r[2]<=r[1]]","bad=[i for i,r in enumerate(rows) if i>=OLD and not r[0]<=r[2]<=r[1]]"),
     ("some=[k for k in range(len(B11)) if (W11==k).any()]","some=[k for k in range(len(B11)) if (W11[OLD:]==k).any()]")],OLD=OLD,PIN=PIN,VILLAGE=VILLAGE)
    A=json.load(open(HERE+'house-ages-open.json',encoding='utf8')); rows=A['houses'][OLD:]
    out=[[None if r[0]==-9999 else r[0],r[1],r[2],r[3],r[7] or 0,r[8] or 0,w['floors'] if w['floors'] else -r[5]] for r,w in zip(rows,W)]
    with open(BY+'wing-ages.json','w',encoding='utf8') as f:
        f.write('{"note":'+json.dumps('One entry for each house of wing-osm.json, in its order: [from (null: not known), to, likeliest year of the walls, grade, oldest plan or photo with a house on this ground or 0, INE epoch where it is later than the walls or 0, floors (below 0: a guess)], then what proves from and to. Made by wing-ages.py; see wing-AGES.md. OpenStreetMap contributors, ODbL; INE, CC BY 4.0; DGT, CC BY 4.0.',ensure_ascii=False)+',\n"ways":'+json.dumps([w['way'] for w in W],separators=(',',':'))+',\n"proof":'+json.dumps([r[4] for r in rows],separators=(',',':'))+',\n"houses":[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in out)+']}')
    y=np.array([r[2] for r in out]); print('the wing: standing in 1873',int((y<=1873).sum()),'in 1934',int((y<=1934).sum()),'in 1960',int((y<=1960).sum()),'1961-80',int(((y>1960)&(y<=1980)).sum()),'1981-2000',int(((y>1980)&(y<=2000)).sum()),'2001-11',int(((y>2000)&(y<=2011)).sum()),'later',int((y>2011).sum()))
if JOB=='floors':
    # The floors where the map tells none. INE counts a building for each stair, the map draws one outline for a row of them: a long block of flats takes as many of INE's places as it has stairs (in the blocks
    # where the map tells every house's floors: 334 m2 a building of five floors and more, 168 m2 one of three or four), or else its places fall to the sheds and cottages beside it. Counted so, the map tells the floors of nearly all tall
    # houses of the wing already (686 of INE's 734), and what it does not tell is low, but for one in five: those who draw the map write the floors of flats and leave out the cottage. What a house is by its size, year, neighbours and form is learned from the houses whose floors the map tells; INE's counts of the block then pull it, not all the way.
    W=load('wing-osm')['houses']; G=json.load(open(BY+'wing-ages.json',encoding='utf8')); O=json.load(open(HERE+'house-ages-open.json',encoding='utf8'))['houses']; F=json.loads(gzip.open(ROOT+'data/outlines.json.gz').read())['houses'][:OLD]; C=json.load(open(HERE+'census-blocks.json',encoding='utf8')); T=json.load(open(HERE+'house-tags.json',encoding='utf8'))['houses']
    Q=[np.array(h[3:],float).reshape(-1,2)/10 for h in F]+[np.array(w['ring'],float) for w in W]; N=len(Q); X=np.array([q.mean(0) for q in Q]); A=np.array([abs(np.dot(q[:,0],np.roll(q[:,1],-1))-np.dot(q[:,1],np.roll(q[:,0],-1)))/2 for q in Q]).clip(4)
    def sides(q): # length and breadth of the narrowest frame about it
        b=(9e9,0,0)
        for e in np.roll(q,-1,0)-q:
            n=np.hypot(*e)
            if n>1: e=e/n; u=q@e; v=q@np.array([-e[1],e[0]]); a,c=np.ptp(u),np.ptp(v); b=min(b,(a*c,max(a,c),min(a,c)))
        return b[1:]
    L,B_=np.array([sides(q) for q in Q]).T; Y=np.array([h[0] for h in F]+[g[2] for g in G['houses']]); told=np.array([h[1] for h in F]+[w['floors'] or 0 for w in W]); HOW=[r[6] for r in O]; kind=np.array([str(t[0]) if t else 'None' for t in T])
    lived=np.array([h in('census','map','tall','census+height') for h in HOW])&~np.isin(kind,['garage','garages','roof','shed','school','church','industrial','retail','university','hospital','kindergarten','warehouse','commercial','office','supermarket','parking','sports_centre','civic'])
    know=(told>0)&lived; cl=lambda f:np.digitize(f,[2.5,4.5]); stairs=np.where(told>4,np.maximum(1,A/334),np.where(told>2,np.maximum(1,A/230),np.where(told>0,1,np.maximum(1,A/334)))); K=np.flatnonzero(know); PTS=np.concatenate([q for q in Q]); WHO=np.concatenate([np.full(len(q),i) for i,q in enumerate(Q)])
    TOUCH=np.zeros(N)
    for i in range(N): TOUCH[i]=min(2,len(set(WHO[(np.abs(PTS-X[i]).max(1)<L[i]/2+3)&(WHO!=i)][:40].tolist())))
    def look(i,use): # neighbours whose floors are told, the like of it first
        d=np.hypot(*(X[use]-X[i]).T); w=np.exp(-d/90-np.abs(np.log(A[use]/A[i]))*1.5-abs(Y[use]-Y[i])/25.)*(use!=i); p=np.bincount(cl(told[use]),weights=w,minlength=3)+.02; return np.log(p/p.sum())
    def frame(use): return np.stack([look(i,use) for i in range(N)])
    def feats(V): l=np.log(A/120); return np.column_stack([.4*V,l,l*l,l>1.3,A<55,np.log(B_.clip(3)/9),np.log((L/B_.clip(2)).clip(1,9)),TOUCH,Y<=1945,(Y>1945)&(Y<=1965),(Y>1965)&(Y<=1990),Y>1990,kind=='apartments',kind=='house',(kind=='yes')|(kind=='None'),np.ones(N)]).astype(float)
    def teach(P,use):
        b=np.zeros((P.shape[1],3)); R=np.eye(3)[cl(told[use])]; Z=P[use]
        for _ in range(400): q=np.exp(Z@b-(Z@b).max(1,keepdims=True)); q/=q.sum(1,keepdims=True); b-=.35*(Z.T@(q-R)/len(use)+.004*b)
        return b
    X11=np.full(N,-1)
    for k,c in enumerate(C['blocks2011']):
        on=np.zeros(N,bool)
        for r in c['rings']: on^=inside(r,X[:,0],X[:,1])
        X11[on&(X11<0)]=k
    SHARE=[]; DATES=load('wing-dates')['houses']
    def give(P,fixed): # the counts of the block pull what is likely; "fixed": the houses whose floors are taken as told
        P=P.copy(); al=np.flatnonzero((X11>=0)&lived&(Y<=2011)); al=al[al>=OLD]; ks=np.unique(X11[al]); al=np.flatnonzero(np.isin(X11,ks)&lived&(Y<=2011)); o=al[~fixed[al]]; f=al[fixed[al]]
        # over the whole wing first: what INE counts less what the map tells is what the untold houses are
        t=np.sum([np.array(C['blocks2011'][k]['floors'],float) for k in ks],0); t=np.maximum(t-np.bincount(cl(told[f]),weights=stairs[f],minlength=3),.02*len(o)); t*=stairs[o].sum()/t.sum(); all_=t/t.sum(); free=np.flatnonzero(~fixed); m=np.ones(3)
        for _ in range(60): q=P[o]*m; q/=q.sum(1,keepdims=True); m*=(t/(q*stairs[o,None]).sum(0))**.7
        P[free]*=m; P[free]/=P[free].sum(1,keepdims=True)
        for k,c in enumerate(C['blocks2011']):
            al=np.flatnonzero((X11==k)&lived&(Y<=2011)); o=al[~fixed[al]]; t=np.array(c['floors'],float)
            if not len(o) or t.sum()<3: continue
            t*=stairs[al].sum()/t.sum(); f=al[fixed[al]]; t-=np.bincount(cl(told[f]),weights=stairs[f],minlength=3); t=np.maximum(t,.02*len(o)); t*=stairs[o].sum()/t.sum(); w=stairs[o].sum()*all_; t=(t*stairs[o].sum()+w*4)/(stairs[o].sum()+4) # (a block with few untold houses says little of them)
            for _ in range(6): P[o]*=np.clip((t+.5)/((P[o]*stairs[o,None]).sum(0)+.5),.4,2.5)**.5; P[o]/=P[o].sum(1,keepdims=True)
        SHARE.append(all_); return P,P.argmax(1)
    def chance(use): V=feats(frame(use)); b=teach(V,use); z=V@b; q=np.exp(z-z.max(1,keepdims=True)); q/=q.sum(1,keepdims=True); q[Y<=1945,2]*=.01; q[A<110,2]*=.05; q[A<60,1]*=.1; return q/q.sum(1,keepdims=True)
    # held out: every fifth square of 250 m among the wing's told houses is hidden and guessed
    sq=(np.floor(X[:,0]/250)*7+np.floor(X[:,1]/250)*13).astype(int)%5; was=[];now=[];true=[]
    for f in range(5):
        hid=(sq==f)&know; hid[:OLD]=False; P=chance(np.flatnonzero(know&~hid)); fx=know&~hid; _,g=give(P,fx); h=np.flatnonzero(hid); true+=cl(told[h]).tolist(); was+=P[h].argmax(1).tolist(); now+=g[h].tolist()
    true,was,now=map(np.array,(true,was,now)); print('told houses of the wing, hidden:',len(true),'right class by looks %.0f%%, with the counts of the block %.0f%%, all "two floors" %.0f%%'%(100*(was==true).mean(),100*(now==true).mean(),100*(true==0).mean()),'| table told/guessed',[[int(((true==a)&(now==b)).sum()) for b in range(3)] for a in range(3)])
    P=chance(K); P,g=give(P,know); n=0; what=[]
    for i in range(OLD,N):
        if told[i] or HOW[i] in('map','tall'): continue
        shed='a shed' in str(DATES.get(W[i-OLD]['way'],''))
        if shed or not lived[i]:
            k='shed' if shed else kind[i]; f=-G['houses'][i-OLD][6]
            if k in('retail','commercial','supermarket','industrial','warehouse','garage','garages','roof','shed','parking') or k.startswith(('shop','leisure')): f=1 if A[i]>400 or A[i]<60 or k in('garage','garages','roof','shed') else 2 # (shops, halls and stores that nobody measured: low)
            n+=G['houses'][i-OLD][6]!=-f; G['houses'][i-OLD][6]=-min(f,4); continue
        c=g[i]; u=K[cl(told[K])==c]; d=np.hypot(*(X[u]-X[i]).T); w=np.exp(-d/70-np.abs(np.log(A[u]/A[i]))*1.5-abs(Y[u]-Y[i])/25.); v=np.bincount(told[u],weights=w,minlength=21); v=v/v.sum(); c=1 if c==2 and P[i,2]<.55 else c # (a tall one only where it is likely; of two numbers the lower)
        if c==0: f=1 if v[1]>.4 or A[i]<75 and kind[i] in('yes','None') else 2
        elif c==1: f=4 if v[4]>.65 else 3
        else: f=int(np.searchsorted(np.cumsum(v),.5))
        f=min(int(f),12 if A[i]>300 else 8 if A[i]>180 else 6); f=min(f,2) if Y[i]<=1918 else min(f,3) if Y[i]<=1945 else f; n+=G['houses'][i-OLD][6]!=-f; G['houses'][i-OLD][6]=-f; what.append(f)
    print('the untold houses of the wing in INE\'s eyes, 1-2, 3-4, 5+: %.0f%% %.0f%% %.0f%%'%tuple(100*SHARE[-1]),'| given',np.bincount(cl(np.array(what)),minlength=3)); print('guessed anew',len(what),'changed',n,'floors',sorted(collections.Counter(what).items()))
    s=open(BY+'wing-ages.json',encoding='utf8').read(); a=s.index('"houses":[')+10; open(BY+'wing-ages.json','w',encoding='utf8',newline='').write(s[:a]+'\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in G['houses'])+']}\n')
