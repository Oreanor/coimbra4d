# How well each of today's outlines is seen on the State's air photos of 1995 ... 2025: a house that stands has edges and shade along its outline, an empty plot has none.
#   python -I photos.py 1995 [2004 2007 2018 2021 2023 2025]   -> photo-reads.json {years: {year: [[edge, green, dx, dz], ...]}}; about half a minute a year, one square at a time (little memory)
# The photo may lie some metres off, the same for all houses round about: that common shift is found first, from the 24 nearest. edge: how far the outline at the common shift (1 m to spare)
# stands out over all shifts up to 5 m, in standard deviations: about 2.5 for a house that stands, about 0 for an empty plot; green: share of the inside that is plants; dx, dz: the common shift, m.
# Photos: Direção-Geral do Território, CC BY 4.0 (library/today26-dgt-ortos). 2004 is the flight of 2004-2006; 1995 is in false colour, plants red.
import json,gzip,sys,os,math,time,numpy as np
from PIL import Image,ImageFilter
sys.stdout.reconfigure(encoding='utf8'); HERE=os.path.dirname(os.path.abspath(__file__)); L=HERE+'/../library/today26-dgt-ortos/'; OUT=HERE+'/photo-reads.json'
H=json.loads(gzip.open(HERE+'/../../../data/outlines.json.gz').read())['houses']; Q=[np.array(h[3:],float).reshape(-1,2)/10 for h in H]
N,E,K=1850,48,2 # pixels of a square, of the strip taken from its neighbours, pixels a metre
def inside(r,x,z):
    on=np.zeros(x.shape,bool)
    for (ax,az),(bx,bz) in zip(r,np.roll(r,1,0)):
        if az!=bz: on^=((az>z)!=(bz>z))&(x<(bx-ax)*(z-az)/(bz-az)+ax)
    return on
def rim(q): # points along the walls, every metre, with the way out
    P=[];D=[]
    for a,b in zip(q,np.roll(q,-1,0)):
        l=math.hypot(*(b-a)); n=max(1,int(l))
        if l<1.5: continue
        t=(np.arange(n)+.5)/n; P.append(a+(b-a)*t[:,None]); D.append(np.repeat([[(b-a)[1]/l,-(b-a)[0]/l]],n,0))
    return (np.concatenate(P),np.concatenate(D)) if P else (q,np.zeros(q.shape))
RIM=[rim(q) for q in Q]; MID=np.array([q.mean(0) for q in Q]); SH=np.array([(x,z) for x in range(-5,6) for z in range(-5,6)])*K
keep=json.load(open(OUT,encoding='utf8')) if os.path.exists(OUT) else {'note':'see photos.py','years':{}}
for y in sys.argv[1:]:
    t0=time.time(); R=[None]*len(H); ALL=np.zeros((len(H),len(SH)),np.float32); GR=np.zeros((len(H),len(SH)),np.float32)
    for i in range(4):
        for j in range(4):
            c=Image.new('RGB',(N+2*E,N+2*E))
            for a in (-1,0,1):
                for b in (-1,0,1):
                    if not(0<=i+a<4 and 0<=j+b<4): continue
                    im=Image.open(f'{L}{y}-{i+a}{j+b}.img').convert('RGB'); bx=(N-E if a<0 else 0,N-E if b<0 else 0,E if a>0 else N,E if b>0 else N); c.paste(im.crop(bx),(0 if a<0 else E+N if a>0 else E,0 if b<0 else E+N if b>0 else E)); im.close()
            c=c.filter(ImageFilter.GaussianBlur(.9)); g=np.asarray(c).astype(np.int16)
            r_,g_,b_=g[...,0],g[...,1],g[...,2]
            green=(r_-g_>8) if y=='1995' else (2*g_-r_-b_>12)&(g_>=r_-4)
            A=[(r_+g_+b_)//3,(g_ if y=='1995' else r_-b_)]; GX=[np.clip(np.roll(a,-2,1)-np.roll(a,2,1),-90,90) for a in A]; GZ=[np.clip(np.roll(a,-2,0)-np.roll(a,2,0),-90,90) for a in A]; del A,g,r_,g_,b_,c
            ox,oz=-1850+925*i-E/K,-1850+925*j-E/K
            for h in np.flatnonzero((MID[:,0]>=ox+E/K)&(MID[:,0]<ox+E/K+925)&(MID[:,1]>=oz+E/K)&(MID[:,1]<oz+E/K+925)):
                p,n=RIM[h]; u=((p-[ox,oz])*K).astype(int); X=(u[:,0]+SH[:,:1]).clip(0,N+2*E-1); Y=(u[:,1]+SH[:,1:]).clip(0,N+2*E-1); s=0
                for gx,gz in zip(GX,GZ): s=s+np.minimum(60,np.abs(gx[Y,X]*n[:,0]+gz[Y,X]*n[:,1])).mean(1)
                ALL[h]=(s-s.mean())/(s.std()+.5); q=(Q[h]-[ox,oz])*K; lo=q.min(0); hi=q.max(0); st=max(1,(hi-lo).max()/20); xx,yy=np.meshgrid(np.arange(lo[0]+st/2,hi[0],st),np.arange(lo[1]+st/2,hi[1],st)); xx=xx.ravel();yy=yy.ravel(); on=inside(q,xx,yy)
                if on.any(): GR[h]=green[(yy[on]+SH[:,1:]).astype(int).clip(0,N+2*E-1),(xx[on]+SH[:,:1]).astype(int).clip(0,N+2*E-1)].mean(1)
    w=np.clip([abs((q[:,0]*np.roll(q[:,1],-1)-q[:,1]*np.roll(q[:,0],-1)).sum()/2) for q in Q],20,400)**.5
    for h in range(len(H)):
        d=((MID-MID[h])**2).sum(1); near=np.argpartition(d,25)[:25]; near=near[near!=h]; c=(ALL[near]*w[near,None]).sum(0); k=int(c.argmax()); by=np.abs(SH-SH[k]).max(1)<=K; R[h]=[round(float(ALL[h][by].max()),2),round(float(GR[h,k]),2),int(SH[k,0]//K),int(SH[k,1]//K)]
    keep['years'][y]=R; json.dump(keep,open(OUT,'w',encoding='utf8'),separators=(',',':')); a=np.array([r[:2] for r in R if r]); print(y,'read',len(a),'edge quarters',np.percentile(a[:,0],(10,25,50,75,90)).round(2).tolist(),'more than half green',int((a[:,1]>.5).sum()),round(time.time()-t0),'s',flush=True)
