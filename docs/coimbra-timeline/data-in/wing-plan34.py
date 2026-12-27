# The town about 1934 as J. Calmeiro drew it (2021, fig. 13: library/calmeiro-2021, images/gaps1/2021-map-of-the-town-in-1934-gaps1-362.jpg), under the houses of the wing: Olivais, Casa Branca, Calhabe.
#   python -I wing-plan34.py [picture.png]   ->  wing-plan34.json: { matrix: metres from pixels, houses: { way: share of the outline on a drawn house } }
# The picture has 4.7 m to a pixel and ends at x 2240, z 1150: houses beyond it are not in the list. It says how many stood in a row and where, not which wall is whose.
import gzip,json,math,os,sys,numpy as np
from PIL import Image,ImageDraw
sys.stdout.reconfigure(encoding='utf8'); HERE=os.path.dirname(os.path.abspath(__file__))+'/'; PIC=HERE+'../images/gaps1/2021-map-of-the-town-in-1934-gaps1-362.jpg'
a=np.asarray(Image.open(PIC).convert('RGB')).astype(np.float32); hi=a.max(-1); lo=a.min(-1); grey=np.clip((232-hi)/85,0,1)*np.clip((60-(hi-lo))/30,0,1) # houses are grey (about 150), streets thin and light
F=json.loads(gzip.open(HERE+'../../../data/outlines.json.gz').read())['houses'][:8491]; W=json.load(open(HERE+'wing-osm.json',encoding='utf8'))['houses']
R=[np.array(h[3:],float).reshape(-1,2)/10 for h in F]; Y=np.array([h[0] for h in F]); mid=np.array([r.mean(0) for r in R]); S=6
def draw(rings,M,w,h): # the outlines in pixels of the picture, S times finer
    im=Image.new('L',(w*S,h*S),0); d=ImageDraw.Draw(im); inv=np.linalg.inv(np.vstack([M,[0,0,1]]))
    for r in rings: p=(inv[:2,:2]@r.T+inv[:2,2:]).T*S; d.polygon([tuple(q) for q in p],fill=255)
    return np.asarray(im.resize((w,h),Image.BOX),np.float32)/255
H,WD=grey.shape; old=[r for r,y,m in zip(R,Y,mid) if y<=1932 and m[0]>-300 and math.hypot(*m)>250]; late=[r for r,y,m in zip(R,Y,mid) if y>1940 and m[0]>200]
def score(p):
    s,t,x,z=p; M=np.array([[s*math.cos(t),-s*math.sin(t),x],[s*math.sin(t),s*math.cos(t),z]]); o=draw(old,M,WD,H); g=grey[:,300:]; o=o[:,300:]; return float(np.corrcoef(g.ravel(),o.ravel())[0,1]),M
best=(-1,None,None)
for s in np.arange(4.6,4.86,.04): # (first guess: the church of Olivais lies at pixel 745, 125, the forum near 352, 340)
    for x in range(-1690,-1610,12):
        for z in range(-1640,-1560,12):
            c,_=score((s,0,x,z)); best=max(best,(c,(s,0,x,z)),key=lambda v:v[0])
step=[.02,.004,5,5]; p=list(best[1]); c=best[0]
while step[2]>.2:
    moved=False
    for k in range(4):
        for e in(-1,1):
            q=p[:]; q[k]+=e*step[k]; v=score(q)[0]
            if v>c+1e-6: p,c,moved=q,v,True
    if not moved: step=[v/2 for v in step]
c,M=score(p); inv=np.linalg.inv(np.vstack([M,[0,0,1]])); print('metres to a pixel',round(p[0],3),'turn',round(math.degrees(p[1]),2),'corner',round(p[2],1),round(p[3],1),'agreement',round(c,3))
for x0,y0,x1,y1 in((712,98,767,109),(553,425,597,434)): grey[y0:y1,x0:x1]=0; a[y0:y1,x0:x1]=255 # (names written in grey: Santo Antonio dos Olivais, Penedo da Saudade)
# the drawing was put together of sheets: how far it lies off at each place, by today's streets that are old and small houses against its streets and houses, in squares of 400 m
from PIL import ImageFilter; from numpy.fft import rfft2,irfft2
K=2; X0,Z0,WX,WZ=600,-1600,1760,2800; gw,gh=WX//K,WZ//K; hi=a.max(-1); soft=np.clip((250-hi)/75,0,1); ext=lambda m:np.asarray(Image.fromarray((m*255).astype('uint8')).transform((gw,gh),Image.AFFINE,(inv[0,0]*K,inv[0,1]*K,inv[0,0]*X0+inv[0,1]*Z0+inv[0,2],inv[1,0]*K,inv[1,1]*K,inv[1,0]*X0+inv[1,1]*Z0+inv[1,2]),Image.BICUBIC,fillcolor=0),np.float32)/255
B0=ext(soft); G=ext(grey); T=Image.new('L',(gw,gh),0); d=ImageDraw.Draw(T)
OLDWAY=[json.loads(l.strip().rstrip(',')) for l in open(HERE+'../../../data/streets.json',encoding='utf8') if l.startswith('{"id"')]; OLDWAY=[s for s in OLDWAY if s.get('from',9999)<=1934 and s.get('to',9999)>1934 and s['kind']!='square']
for o in OLDWAY: d.line([((x-X0)/K,(z-Z0)/K) for x,z in o['line']],fill=130,width=3) # (data/streets.json: the old roads, laid on today's line where they are the same)
for r in [np.array(w['ring'],float) for w in W if w['size']<300]+[r for r,m in zip(R,mid) if m[0]>600]: d.polygon([((x-X0)/K,(z-Z0)/K) for x,z in r],fill=150)
T=np.asarray(T.filter(ImageFilter.GaussianBlur(3)),np.float32)/255; B=np.asarray(Image.fromarray((np.maximum(B0*.8,G)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(2.5)),np.float32)/255
SQ,ST,FAR=200,50,26; gz,gx=(gh-SQ)//ST+1,(gw-SQ)//ST+1; C=np.zeros((gz,gx,2*FAR+1,2*FAR+1),np.float32); han=(np.hanning(SQ)[:,None]*np.hanning(SQ)[None]).astype(np.float32)
for i in range(gz):
    for j in range(gx): u=B[i*ST:i*ST+SQ,j*ST:j*ST+SQ]; v=T[i*ST:i*ST+SQ,j*ST:j*ST+SQ]; f=rfft2((u-u.mean())*han)*np.conj(rfft2((v-v.mean())*han)); C[i,j]=np.roll(irfft2(f,s=(SQ,SQ)),(FAR,FAR),(0,1))[:2*FAR+1,:2*FAR+1]/(max(u.std(),.02)*max(v.std(),.02)*SQ*SQ*.14)
N_=np.zeros_like(C)
for p_ in range(-2,3):
    for q_ in range(-2,3): N_+=math.exp(-(p_*p_+q_*q_)/2.)*C[np.clip(np.arange(gz)+p_,0,gz-1)][:,np.clip(np.arange(gx)+q_,0,gx-1)]
v=np.arange(-FAR,FAR+1); N_-=.0006*(v[:,None]**2+v[None]**2); k=N_.reshape(gz,gx,-1).argmax(-1); DX,DZ=(k%(2*FAR+1)-FAR)*K,(k//(2*FAR+1)-FAR)*K
print('off, m: x'); print(DX[::2,::2]); print('z'); print(DZ[::2,::2])
def shift(x,z):
    u,w=np.clip(((x-X0)/K-SQ/2)/ST,0,gx-1.001),np.clip(((z-Z0)/K-SQ/2)/ST,0,gz-1.001); i,j=int(w),int(u); w-=i;u-=j; f=lambda V:(V[i,j]*(1-u)+V[i,j+1]*u)*(1-w)+(V[i+1,j]*(1-u)+V[i+1,j+1]*u)*w; return float(f(DX)),float(f(DZ))
big=np.asarray(Image.fromarray((grey*255).astype('uint8')).resize((WD*4,H*4),Image.BICUBIC),np.float32)/255
def inside(q,x,z):
    on=np.zeros(x.shape,bool); b=np.roll(q,1,0)
    for (x1,z1),(x2,z2) in zip(q,b): on^=((z1>z)!=(z2>z))&(x<(x2-x1)*(z-z1)/(z2-z1+1e-12)+x1)
    return on
def share(q,near=6): # the best within 6 m about: the drawing is a pixel off here and there
    lo,hi_=q.min(0),q.max(0); s=max(.8,(hi_-lo).max()/14); u,v=np.meshgrid(np.arange(lo[0]+s/2,hi_[0],s),np.arange(lo[1]+s/2,hi_[1],s)); on=inside(q,u,v); u,v=u[on],v[on]
    if len(u)<3: return None
    if q.mean(0)[0]>620: e,g=shift(*q.mean(0)); u=u+e; v=v+g
    P=inv[:2,:2]@np.stack([u,v])+inv[:2,2:]; top=0
    if P[0].min()<2 or P[1].min()<2 or P[0].max()>WD-3 or P[1].max()>H-3: return None
    for dx in range(-near,near+1,3):
        for dz in range(-near,near+1,3): X,Z=P[0]+dx/p[0],P[1]+dz/p[0]; top=max(top,float(np.clip(big[np.clip((Z*4+2).astype(int),0,H*4-1),np.clip((X*4+2).astype(int),0,WD*4-1)]/.8,0,1).mean())*math.exp(-(dx*dx+dz*dz)/260))
    return top
def told(ids): v=np.array([share(R[i]) or 0 for i in ids]); return [round(float(x),2) for x in np.percentile(v,(10,25,50,75,90))],round(float((v>.55).mean()),2),round(float((v<.2).mean()),2)
ring=[i for i in range(len(R)) if mid[i][0]>600 and math.hypot(*mid[i])>900]; print('houses of the round town, east: tenths, share over .55, under .2 | by 1930',told([i for i in ring if Y[i]<=1930]),'| 1945-60',told([i for i in ring if 1945<=Y[i]<=1960]),'| after 1965',told([i for i in ring if Y[i]>1965]))
out={}
for w in W:
    v=share(np.array(w['ring'],float)); 
    if v is not None: out[w['way']]=round(v,2)
json.dump({'note':'share of each outline of the wing that lies on a house of the map of the town about 1934, J. Calmeiro 2021, fig. 13; wing-plan34.py','matrix':np.round(M,5).tolist(),'corr':round(c,3),'houses':out},open(HERE+'wing-plan34.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':')); v=np.array(list(out.values())); print('houses of the wing on it',len(out),'over .55',int((v>.55).sum()),'under .2',int((v<.2).sum()))
if len(sys.argv)>1:
    k=5; x0,y0=560,0; im=Image.open(PIC).convert('RGB').crop((x0,y0,WD,H)).resize(((WD-x0)*k,H*k),Image.BICUBIC); d=ImageDraw.Draw(im)
    for w in W:
        if w['way'] in out: r=np.array(w['ring'],float); q=(inv[:2,:2]@(r+np.array(shift(*r.mean(0)))).T+inv[:2,2:]).T; e=out[w['way']]; d.polygon([((x-x0)*k,(z-y0)*k) for x,z in q],outline=(220,0,0) if e>.55 else (230,150,0) if e>.2 else (120,170,240))
    im.save(sys.argv[1])
