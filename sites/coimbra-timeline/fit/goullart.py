# The survey of 1873-74 (Goullart) on our metres.   python -I goullart.py <blds.json: outlines of today's buildings> <scratch folder>
# x east, z SOUTH, metres from the forum. The joined copy is made of sheets that were each stretched a little by itself, so a pixel says nothing until its sheet's frame is known.
# 1. Frames of the sheets found by their long lines; every sheet is one and the same size on the ground (about 648 x 398 m), so all sheets make one even grid.
# 2. Five hand points (courts and fountains that still stand) lay the grid: 3 m off on the mean.
# 3. Within 5 px of that the outlines of today's houses, taken by blocks of 100 m, are slid over the ink; each sheet gets its own small correction. The error is told by blocks left out.
import json,sys,numpy as np
from PIL import Image
sys.stdout.reconfigure(encoding='utf8')
H='C:/work/coimbra/sites/coimbra-timeline/'
S={(0,0):(5.5,498.5,-4,303.5),(1,0):(498.5,980.5,-4,297),(0,1):(7,485.5,303.5,611.5),(1,1):(485.5,977,297,607.5),(0,2):(1.5,488,611.5,908.5),(1,2):(488,958.5,609,904.5),(2,2):(958.5,1442.5,610,916),(0,3):(0,480,908.5,1221),(1,3):(480,953,906,1208.5),(2,3):(957,1444,911,1208),(3,3):(1444,1919.5,911,1205.5),(1,4):(474.5,960.5,1209,1515.5),(2,4):(960.5,1453.5,1208,1520),(3,4):(1453.5,1932,1205.5,1520),(1,5):(479,968,1517,1829.5),(2,5):(964,1453.5,1520,1832.5),(2,6):(960.5,1453.5,1832.5,2142)}
SHEET=(648.,398.); TURN=np.radians(1.8)
HAND=np.array([[1122,1003,209.2,-43.8],[825,943,-189.2,-127.8],[1262,1312,363,369.3],[1310,1617,419.7,761.7],[886,1065,-110,35.]]) # Artes court, Colegio Novo court, garden pool, seminary court, Se Velha
im=np.array(Image.open(H+'library/owner-2026-12-25/goullart-1873/goullart-1873-mosaic.jpg').convert('L')).astype(float); h,w=im.shape; ink=im<200
for y in range(h):
    if ink[y].mean()>.2: ink[y]=False
for x in range(w):
    if ink[:,x].mean()>.14: ink[:,x]=False
D=np.where(ink,0.,99.)
for y in range(1,h): D[y]=np.minimum(D[y],D[y-1]+1)
for y in range(h-2,-1,-1): D[y]=np.minimum(D[y],D[y+1]+1)
r=np.arange(w); D=np.minimum(np.minimum.accumulate(D-r,1)+r,(np.minimum.accumulate((D+r)[:,::-1],1))[:,::-1]-r); D=np.minimum(D,3)
def grid(p):
    for (c,q),(a,b,t,l) in S.items():
        if a<=p[0]<b and t<=p[1]<l: return [c+(p[0]-a)/(b-a),q+(p[1]-t)/(l-t)]
c,s=np.cos(TURN),np.sin(TURN); M=np.array([[SHEET[0]*c,SHEET[0]*s],[-SHEET[1]*s,SHEET[1]*c],[0,0]]); G=np.array([grid(p) for p in HAND[:,:2]]); M[2]=(HAND[:,2:]-G@M[:2]).mean(0)
print('hand points off, m:',np.hypot(*(G@M[:2]+M[2]-HAND[:,2:]).T).round(1))
def edge(R):
    o=[]
    for a,b in zip(R,np.roll(R,-1,0)): n=max(1,int(np.hypot(*(b-a))/1.3)); o.append(a+(b-a)*np.linspace(0,1,n,endpoint=False)[:,None])
    return np.concatenate(o)
A=np.concatenate([edge(np.array(b['m'],float)*[1,-1]) for b in json.load(open(sys.argv[1])) if b['l']=='building' and len(b['m'])>3]); g=(A-M[2])@np.linalg.inv(M[:2])
R=5; sh=np.arange(-R,R+.01,.5); gx,gy=np.meshgrid(sh,sh); half=38; out=[]; alle=[]
for (c,q),(a,b,t,l) in sorted(S.items(),key=lambda z:z[0][::-1]):
    m=(g[:,0]>c)&(g[:,0]<c+1)&(g[:,1]>q)&(g[:,1]<q+1); p=np.c_[a+(g[m,0]-c)*(b-a),t+(g[m,1]-q)*(l-t)]; met=A[m]
    base=np.array([[1/(b-a),0],[0,1/(l-t)]])@M[:2]; o0=np.array([c-a/(b-a),q-t/(l-t)])@M[:2]+M[2]; P=[];Q=[]
    for cx in np.arange(a+half,b,half):
        for cy in np.arange(max(t,0)+half,l,half):
            k=(abs(p[:,0]-cx)<half)&(abs(p[:,1]-cy)<half)&(p[:,0]>R+1)&(p[:,1]>R+1)&(p[:,0]<w-R-2)&(p[:,1]<h-R-2)
            if k.sum()<260: continue
            v=D[np.rint(p[k,1][:,None,None]+gy).astype(int),np.rint(p[k,0][:,None,None]+gx).astype(int)].mean(0); i=np.unravel_index(v.argmin(),v.shape); far=np.hypot(gx-gx[i],gy-gy[i])>2
            if (v[far].min()-v[i])/(v[far].std() or 1)>.55 and max(abs(gx[i]),abs(gy[i]))<R-.4: P.append(p[k].mean(0)+[gx[i],gy[i]]); Q.append(met[k].mean(0))
    P=np.array(P).reshape(-1,2); Q=np.array(Q).reshape(-1,2); off=Q-(P@base+o0); n0=len(P)
    # the shifts that agree with one another: the thickest cluster within 3.5 m
    if n0:
        near=np.hypot(*(off[:,None]-off[None]).transpose(2,0,1))<3.5; keep=near[near.sum(1).argmax()]; P,Q,off=P[keep],Q[keep],off[keep]
    good=len(P)>=5 and len(P)>=.4*n0
    def fit(P,Q,off):
        d=np.median(off,0)
        if len(P)<8: return base,o0+d
        T=np.array([[a,t],[b,t],[a,l],[b,l]],float); X=np.r_[P,T]; Y=np.r_[Q,T@base+o0+d]; W=np.r_[np.ones(len(P)),np.full(4,.8)][:,None]
        F=np.linalg.lstsq(np.c_[X,np.ones(len(X))]*W,Y*W,rcond=None)[0]; return F[:2],F[2]
    e=[]
    if good:
        for i in range(len(P)):
            o=np.hypot(*(P-P[i]).T)>half*1.1
            if o.sum()>=4: B,z=fit(P[o],Q[o],off[o]); e.append(np.hypot(*(P[i]@B+z-Q[i])))
        B,z=fit(P,Q,off)
    else: B,z=base,o0
    alle+=e; F=np.r_[B,z[None]]
    out.append({'col':c,'row':q,'x':[a,b],'y':[t,l],'blocks':len(P) if good else 0,'left_out_m':round(float(np.median(e)),1) if e else None,'to_metres':F.round(6).tolist()})
    print(f'sheet {c},{q}: {n0} blocks clear, {len(P)} agree{"" if good else ": NOT USED, laid by the grid alone"}; shift {np.round(np.median(off,0),1) if len(P) else "-"} m; left out: '+(f'middle {np.median(e):.1f}, worst {max(e):.1f} m' if e else '-'))
alle=np.array(alle); print(f'all: {len(alle)} blocks left out in turn: middle {np.median(alle):.1f}, nine of ten under {np.percentile(alle,90):.1f}, worst {alle.max():.1f} m')
json.dump({'what':'Goullart 1873-74, joined copy of the owner: pixel -> metres, [x,y,1] @ to_metres, sheet by sheet','error':{'blocks':len(alle),'median_m':round(float(np.median(alle)),1),'p90_m':round(float(np.percentile(alle,90)),1),'worst_m':round(float(alle.max()),1)},'sheets':out},open(H+'fit/goullart.json','w'),indent=1)
