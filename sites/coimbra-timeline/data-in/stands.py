# Did a house of today already stand on the State's air photos of 1995, 2004-06, 2007, 2018 ... 2025? A chance from 0 to 1 for each house and year, learnt from the census.
#   python -I stands.py cut <folder for the cut-outs>      brings the photos to 1 px a metre (10 seconds; the reading needs photo-reads.json for the common shift)
#   python -I stands.py read <folder for the cut-outs>     compares each year with the later ones, learns, writes photo-stands.json (3 to 7 minutes; `learn` in place of `read`: the last step alone)
# What is looked at: edges along the outline (photo-reads.json), likeness of the roof and its shade to the photos of later years, tiles, plants, light, how it stands out from the ground round it.
# Learnt from: houses in census blocks without any building younger than the photo stand on it; houses in blocks where all are younger, those of changes-2011-2026.json, and empty
# places cut out beside the houses do not. Photos: Direção-Geral do Território, CC BY 4.0 (library/today26-dgt-ortos); see photos.py.
import json,gzip,sys,os,math,time,pickle,numpy as np
from PIL import Image
sys.stdout.reconfigure(encoding='utf8'); HERE=os.path.dirname(os.path.abspath(__file__)); L=HERE+'/../library/today26-dgt-ortos/'; Y=['1995','2004','2007','2018','2021','2023','2025']; BY={'1995':1995,'2004':2005,'2007':2007,'2018':2018,'2021':2021,'2023':2023,'2025':2025}
H=json.loads(gzip.open(HERE+'/../../../data/outlines.json.gz').read())['houses']; Q=[np.array(h[3:],float).reshape(-1,2)/10 for h in H]; MAR=9; N=1850; t0=time.time(); JOB,TMP=sys.argv[1:3]
def inside(r,x,z):
    on=np.zeros(x.shape,bool)
    for (ax,az),(bx,bz) in zip(r,np.roll(r,1,0)):
        if az!=bz: on^=((az>z)!=(bz>z))&(x<(bx-ax)*(z-az)/(bz-az)+ax)
    return on
BOX=[(int(math.floor(q[:,0].min()))-MAR,int(math.floor(q[:,1].min()))-MAR,int(math.ceil(q[:,0].max()))+MAR,int(math.ceil(q[:,1].max()))+MAR) for q in Q]
if JOB=='cut':
    for y in Y:
        G=np.zeros((3700,3700,3),np.uint8) # the whole photo at a metre a pixel
        for i in range(4):
            for j in range(4):
                im=Image.open(f'{L}{y}-{i}{j}.img').convert('RGB').resize((N//2,N//2),Image.BOX); G[j*925:j*925+925,i*925:i*925+925]=np.asarray(im)
        np.save(f'{TMP}/g-{y}.npy',G); print(y,round(time.time()-t0),'s',flush=True)
if JOB=='read':
    P=json.load(open(HERE+'/photo-reads.json',encoding='utf8'))['years']; MID=np.array([q.mean(0) for q in Q]); AREA=np.array([abs((q[:,0]*np.roll(q[:,1],-1)-q[:,1]*np.roll(q[:,0],-1)).sum()/2) for q in Q]); n=len(H)
    G={y:np.load(f'{TMP}/g-{y}.npy',mmap_mode='r') for y in Y}; from PIL import ImageDraw
    im=Image.new('L',(3700,3700),0); dr=ImageDraw.Draw(im)
    for q in Q: dr.polygon([(x+1850,z+1850) for x,z in q],fill=1)
    BUILT=np.asarray(im)
    def gray(y,g): return (g[...,1:].sum(-1)/2 if y=='1995' else g.mean(-1)).astype(np.float32)
    def grad(a): return np.minimum(60,np.hypot(np.roll(a,-1,0)-np.roll(a,1,0),np.roll(a,-1,1)-np.roll(a,1,1)))
    A={};D={}
    for y in Y: A[y]=gray(y,np.asarray(G[y]).astype(np.float32)); D[y]=grad(A[y]).astype(np.float32)
    # The photo of 1995 is laid down badly: up to 12 m off, in sheets with seams. Its shift is found anew: first for squares of 192 m against 2004 and 2007, then for each house with its 24 neighbours.
    from numpy.fft import rfft2,irfft2
    W_,ST,FAR=192,74,18; han=np.hanning(W_)[:,None]*np.hanning(W_)[None]; m_=(3700-W_)//ST+1; R=np.zeros((m_,m_,2*FAR+1,2*FAR+1))
    for r in ('2004','2007'):
        for a_,b_ in ((A['1995'],A[r]),(D['1995'],D[r])):
            for i in range(m_):
                for j in range(m_):
                    z,x=i*ST,j*ST; p=a_[z:z+W_,x:x+W_];q=b_[z:z+W_,x:x+W_]; F=rfft2((p-p.mean())*han)*np.conj(rfft2((q-q.mean())*han)); F/=np.abs(F)**.7+1e-3; c=np.roll(irfft2(F,s=(W_,W_)),(FAR,FAR),(0,1))[:2*FAR+1,:2*FAR+1]; R[i,j]+=(c-c.mean())/c.std()
    for ax in (2,3): R=R+.6*np.roll(R,1,ax)+.6*np.roll(R,-1,ax)
    F=np.zeros_like(R); clip=lambda v:np.clip(np.arange(m_)+v,0,m_-1)
    for di in range(-2,3):
        for dj in range(-2,3): F+=math.exp(-(di*di+dj*dj)/3)*np.maximum(-1,R[clip(di)][:,clip(dj)])
    k=F.reshape(m_,m_,-1).argmax(-1); FX,FZ=k%(2*FAR+1)-FAR,k//(2*FAR+1)-FAR
    LX,LZ=12,24; SURF=np.zeros((n,2*LZ+1,2*LX+1),np.float32); HAS=np.zeros_like(SURF)
    for i in range(n):
        q=Q[i]; x0,z0,x1,z1=int(q[:,0].min())-3+1850,int(q[:,1].min())-3+1850,int(math.ceil(q[:,0].max()))+3+1850,int(math.ceil(q[:,1].max()))+3+1850; st=1+max(x1-x0,z1-z0)//40; w,h=x1-x0,z1-z0; ci=lambda v:int(np.clip(round((v-W_/2)/ST),0,m_-1)); gi,gj=ci((z0+z1)/2),ci((x0+x1)/2)
        cand={(int(FX[a_,b_]),int(FZ[a_,b_])) for a_ in range(max(0,gi-1),min(m_,gi+2)) for b_ in range(max(0,gj-1),min(m_,gj+2))}; fx,fz=np.median([c[0] for c in cand]),np.median([c[1] for c in cand]); fx,fz=int(np.clip(fx,-LX+5,LX-5)),int(np.clip(fz,-LZ+6,LZ-6))
        if x0<40 or z0<40 or x1>3660 or z1>3660: continue
        for S_ in (A,D):
            win=np.lib.stride_tricks.sliding_window_view(S_['1995'][z0+fz-6:z1+fz+6,x0+fx-5:x1+fx+5],(h,w))[:,:,::st,::st]; v=win-win.mean((2,3),keepdims=True); sv=np.sqrt((v*v).sum((2,3)))+1
            for r in ('2004','2007'):
                rx,rz=P[r][i][2:4]; t=S_[r][z0+rz:z1+rz,x0+rx:x1+rx][::st,::st]; t=t-t.mean(); SURF[i,LZ+fz-6:LZ+fz+7,LX+fx-5:LX+fx+6]+=(v*t).sum((2,3))/sv/(math.sqrt((t*t).sum())+1); HAS[i,LZ+fz-6:LZ+fz+7,LX+fx-5:LX+fx+6]=1
    rt=np.sqrt(np.clip(AREA,20,400)); SH95=[]
    for i in range(n):
        near=np.argpartition(((MID-MID[i])**2).sum(1),25)[:25]; near=near[near!=i]; s_=(SURF[near]*rt[near][:,None,None]).sum(0); h_=(HAS[near]*rt[near][:,None,None]).sum(0); k=int(np.where(h_>.5*rt[near].sum(),s_/np.maximum(h_,1),-9).argmax()); SH95.append((k%(2*LX+1)-LX,k//(2*LX+1)-LZ))
    P['1995']=[[p[0],p[1],*s_] for p,s_ in zip(P['1995'],SH95)]; v=np.array(SH95); print('1995 shift: north of z 0',np.percentile(v[MID[:,1]<0],(10,50,90),0).tolist(),'south',np.percentile(v[MID[:,1]>100],(10,50,90),0).tolist(),round(time.time()-t0),'s',flush=True)
    # empty places beside the houses: up to 60 m off, no house of today within 1 m; the same in every run
    rnd=np.random.default_rng(1); far={}
    for i in range(n):
        if AREA[i]<20: continue
        x0,z0,x1,z1=[int(v)+1850 for v in (*Q[i].min(0),*Q[i].max(0))]
        for _ in range(12):
            a,b=(int(v) for v in rnd.integers(-60,61,2)); lo=(z0+b-1,x0+a-1)
            if min(lo)<10 or z1+b>3680 or x1+a>3680: continue
            if BUILT[lo[0]:z1+b+2,lo[1]:x1+a+2].sum()<.02*(z1-z0+3)*(x1-x0+3): far[i]=(a,b); break
    REF={'1995':('2004','2007','2018'),'2004':('2007','2018','2021'),'2007':('2018','2021','2025'),'2018':('2021','2025'),'2021':('2025','2023'),'2023':('2025','2021'),'2025':('2021','2023')}
    def one(i,y,off=(0,0)): # what the photo of year y shows at house i (or beside it)
        q=Q[i]; x0,z0,x1,z1=int(q[:,0].min())-3,int(q[:,1].min())-3,int(math.ceil(q[:,0].max()))+3,int(math.ceil(q[:,1].max()))+3; st=1+max(x1-x0,z1-z0)//50; dx,dz=P[y][i][2:4]; ox,oz=x0+1850+dx+off[0],z0+1850+dz+off[1]; w,h=x1-x0,z1-z0
        if ox<8 or oz<8 or ox+w>3690 or oz+h>3690: return None
        f=[]; best=[]
        for S_ in (A,D):
            win=np.lib.stride_tricks.sliding_window_view(S_[y][oz-2:oz+h+2,ox-2:ox+w+2],(h,w))[:,:,::st,::st]; m=win.mean((2,3),keepdims=True); v=win-m; sv=np.sqrt((v*v).sum((2,3)))+1; top=[]
            for r in REF[y]:
                rx,rz=P[r][i][2:4]; t=S_[r][z0+1850+rz:z0+1850+rz+h,x0+1850+rx:x0+1850+rx+w][::st,::st]
                if t.shape!=win.shape[2:]: continue
                t=t-t.mean(); top.append(float(((v*t).sum((2,3))/sv/(math.sqrt((t*t).sum())+1)).max()))
            f+=[max(top),sum(top)/len(top)]
        X_,Z_=np.meshgrid(np.arange(w)[::st]+x0+.5,np.arange(h)[::st]+z0+.5); on=inside(q,X_.ravel(),Z_.ravel()).reshape(X_.shape)
        if on.sum()<3: on[on.shape[0]//2,on.shape[1]//2]=True
        g=np.asarray(G[y][oz:oz+h,ox:ox+w][::st,::st]).astype(float); a=g[on]; b=g[~on]; ma=a.mean(0); mb=b.mean(0); s=ma.sum()+1
        f+=[(ma[0]-ma[2])/s,(ma[1]-(ma[0]+ma[2])/2)/s,(ma.sum()-mb.sum())/300,(ma[0]-ma[2]-mb[0]+mb[2])/100,A[y][oz:oz+h,ox:ox+w][::st,::st][on].std()/30,ma.sum()/600]
        return f
    C=json.load(open(HERE+'/census-blocks.json',encoding='utf8')); own={}
    for yb in (2011,2021):
        w=np.full(n,-1)
        for k,b in enumerate(C[f'blocks{yb}']):
            on=np.zeros(n,bool)
            for r in b['rings']: on^=inside(np.array(r),MID[:,0],MID[:,1])
            w[on&(w<0)]=k
        own[yb]=w
    a11=np.array([b['ages'] for b in C['blocks2011']]); a21=np.array([b['ages'] for b in C['blocks2021']]); known={}
    for c in json.load(open(HERE+'/changes-2011-2026.json',encoding='utf8')):
        if c.get('span') and c['id'] not in ('hotel-braganca','tivoli','terracos-do-rio','avenida-navarro-new','small-new-2023-25','carrington-new'):
            for h in c.get('houses',[]): known[h['no']]=c['span']
    U=C['until2011']; OUT={}; T={}
    for y in Y:
        R=[one(i,y) for i in range(n)]; no=[k for k in far if k%2==0]; E=[one(i,y,far[i]) for i in no]; late=sum(u>BY[y] for u in U)-(1 if y in('2004','2007') else 0) # epochs wholly after the photo
        lt=a11[:,len(U)-late:].sum(1) if BY[y]<2011 else np.zeros(len(a11)); early=a11[:,:sum(u<=BY[y] for u in U)].sum(1); tot=a11.sum(1); w=own[2011]; new21=a21[:,4][own[2021]]
        good=(tot[w]>0)&(early[w]==tot[w])&(new21==0)&(AREA>=40); bad=(tot[w]>0)&(lt[w]==tot[w])&(AREA>=40)
        for k,s in known.items(): bad[k]=s[0]>=BY[y]; good[k]=s[1]<=BY[y]
        edge=np.array([p[0] for p in P[y]]); ok=np.array([r is not None for r in R]); X=np.array([r if r else [0]*10 for r in R]); size=np.log(AREA/100)
        XE=np.array([e if e else [0]*10 for e in E]); okE=np.array([e is not None for e in E]); T[y]=(X,ok,good,bad,XE,okE,np.array(no)); print(y,'sure to stand',int((good&ok).sum()),'sure to be missing',int((bad&ok).sum()),'empty places',int(okE.sum()),round(time.time()-t0),'s',flush=True)
    pickle.dump((T,AREA,own,P['1995']),open(TMP+'/stands.pkl','wb')); JOB='learn'
if JOB=='learn': # python -I stands.py learn <folder>: from the comparison above alone, some seconds
    T,AREA,own,P95=pickle.load(open(TMP+'/stands.pkl','rb')); d_=json.loads(gzip.open(HERE+'/../../../data/outlines.json.gz').read()); OLD=np.array([d_['zones'][h[2]] in ('baixa','erva','sofia','hill','montarroio','santaclara') for h in d_['houses']])
    plan=np.array([any((v or 0)>=.4 for v in p) for p in json.load(open(HERE+'/old-plans.json',encoding='utf8'))['houses']]); FOLD=own[2011]%5; OUT={}
    def auc(p,q): v=np.r_[p,q]; r=np.empty(len(v)); r[v.argsort()]=np.arange(1,len(v)+1); return (r[:len(p)].sum()-len(p)*(len(p)+1)/2)/len(p)/len(q)
    def fit(X,y,w,l=3.0): # logistic regression with a ridge
        X=np.c_[X,np.ones(len(X))]; b=np.zeros(X.shape[1]); R=np.eye(len(b))*l; R[-1,-1]=0
        for _ in range(30):
            p=1/(1+np.exp(-X@b)); d=np.linalg.solve((X*(w*p*(1-p))[:,None]).T@X+R,X.T@(w*(y-p))-R@b); b+=d
            if abs(d).max()<1e-6: break
        return b
    # the prison and the streets beside it are blotted out in the photos of 2021 and 2025: nothing is read there from 2007 on
    BLOT=inside(np.array([[640,100],[835,110],[770,200],[730,285],[680,345],[620,358],[495,356],[488,272],[555,215]],float),*np.array([q.mean(0) for q in Q]).T); print('houses in the blot',int(BLOT.sum()))
    for y,(X,ok,good,bad,XE,okE,no) in T.items():
        if y in('2007','2018','2021','2025'): ok=ok&~BLOT
        # (in the old quarters the census counts a house done up as built anew: it stood all the same)
        bad=bad&~OLD&~plan; size=np.log(AREA/100); F=np.c_[X,X[:,:4]*size[:,None],size]; E=np.c_[XE,XE[:,:4]*size[no][:,None],size[no]]; g=np.flatnonzero(good&ok);b=np.flatnonzero(bad&ok);e=np.flatnonzero(okE); mu,sd=F[g].mean(0),F[g].std(0)+1e-6; F=np.c_[(F-mu)/sd,np.ones(len(F))];E=np.c_[(E-mu)/sd,np.ones(len(E))]; wb=min(20,.6*len(e)/max(1,len(b))); s_=np.zeros(len(F)); se=np.zeros(len(E))
        for f in range(5): # each fifth of the blocks is read by what the others taught
            i,j,k=g[FOLD[g]!=f],b[FOLD[b]!=f],e[FOLD[no[e]]!=f]; c=fit(np.r_[F[i],F[j],E[k]][:,:-1],np.r_[np.ones(len(i)),np.zeros(len(j)+len(k))],np.r_[np.ones(len(i)),np.full(len(j),wb),np.full(len(k),.5)]); c[-1]-=math.log(len(i)/(wb*len(j)+.5*len(k))); s_[FOLD==f]=(F@c)[FOLD==f]; se[FOLD[no]==f]=(E@c)[FOLD[no]==f]
        OUT[y]=[round(float(v),2) if o else None for v,o in zip(s_,ok)]; t=(-2,-3)
        print(y,'held out: standing told from missing %s, from empty ground %.2f'%('%.2f (%d)'%(auc(s_[g],s_[b]),len(b)) if len(b)>4 else '-',auc(s_[g],se[e])),'| read as missing (under %d, %d): of the standing %.1f, %.1f %%; of the missing %s; of empty places %.0f, %.0f %%'%(*t,*(100*(s_[g]<v).mean() for v in t),', '.join('%.0f'%(100*(s_[b]<v).mean()) for v in t)+' %' if len(b) else '-',*(100*(se[e]<v).mean() for v in t)))
    json.dump({'note':'for each photo and each house of data/outlines.json.gz: the natural logarithm of how much better the photo fits a house that stands than one that is missing; about -3 and less: missing, 3 and more: stands; null: off the photo. See stands.py; photos: Direção-Geral do Território, CC BY 4.0','shift1995':'the photo of 1995 lies off by [x, z] m at each house','years':OUT,'shift':[p[2:4] for p in P95]},open(HERE+'/photo-stands.json','w',encoding='utf8'),separators=(',',':'))
