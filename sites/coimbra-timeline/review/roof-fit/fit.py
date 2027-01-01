# python -X utf8 sites/coimbra-timeline/review/roof-fit/fit.py tmp/roofs.json tmp/fit.json SEED...   about ten houses a minute. ONE=1: no cut across the front.
# Slopes [a,b,c]: height = a*(x-x0) + b*(z-z0) + c from the first corner of the outline, the roof is the lowest of them: lidar.compound.slopes in lib/town/ribelaRoofs.ts
# Volumes and slopes of a roof out of the laser cells of top.mjs: cuts along the walls, a lower envelope of planes in each volume.
import json,sys,math,numpy as np
from multiprocessing import Pool
CAP=2.0
import os
ONE=os.environ.get('ONE')
def lad(X,y,w=None):
    p=np.linalg.lstsq(X,y,rcond=None)[0]
    for _ in range(6):
        r=abs(X@p-y);k=1/np.maximum(r,.12);k[r>1.6]*=.1;p=np.linalg.lstsq(X*k[:,None],y*k,rcond=None)[0]
    return p
def tame(p,X,y):
    g=math.hypot(p[0],p[1])
    if g<.07:return np.array([0,0,np.median(y)])
    if g>.8:q=p.copy();q[:2]*=.8/g;q[2]=np.median(y-X[:,:2]@q[:2]);return q
    return p
def leaf(X,y,rng,kmax=4,tries=14):
    best=None;n=len(y)
    for k in range(1,kmax+1):
        if n<k*9:break
        for t in range(1 if k==1 else tries):
            if k==1:own=np.zeros(n,int)
            else:
                a=rng.uniform(0,6.283);c=X[rng.integers(0,n,k),:2]
                own=((X[:,None,:2]-c[None])**2).sum(2).argmin(1)
            P=None
            for it in range(9):
                Q=[]
                for i in range(k):
                    m=own==i
                    if m.sum()<7:break
                    Q.append(tame(lad(X[m],y[m]),X[m],y[m]))
                if len(Q)<k:P=None;break
                P=np.array(Q);V=X@P.T;new=V.argmin(1)
                if (new==own).all():break
                own=new
            if P is None:continue
            r=abs((X@P.T).min(1)-y);c=np.minimum(r,CAP).sum()+3.2*(k-1)
            if best is None or c<best[0]:best=(c,P)
    return best
def run(h):
    if len(h['cells'])<14:return h['seed'],None
    o=np.array(h['outline']);org=o[0];C=np.array([c for c in h['cells'] if c[2]>5 and c[4]>=.6])
    if len(C)<14:return h['seed'],None
    xy=C[:,:2]-org;y=C[:,2];X=np.c_[xy,np.ones(len(y))];rng=np.random.default_rng(h['seed']%99991)
    front=o[1]-o[0];L=np.linalg.norm(front);d=front/L;dirs=[(np.array([-d[1],d[0]]),'back'),(d,'side')]
    for i in range(1,len(o)):
        e=o[(i+1)%len(o)]-o[i];l=np.linalg.norm(e)
        if l>5:
            u=e/l
            if min(abs(u@q) if abs(u@q)<.5 else 1-abs(u@q) for q,_ in dirs)>.02:dirs.append((np.array([-u[1],u[0]]),'edge'))
    dirs=dirs[:5]
    def grow(ix,depth):
        b=leaf(X[ix],y[ix],rng);best=(b[0],('leaf',b[1])) if b else (1e9,None)
        if depth==0 or len(ix)<34 or b[0]<9:return best
        opts=[]
        for q,k in dirs:
            s=xy[ix]@q;lo,hi=np.percentile(s,[0,100])
            for t in np.arange(lo+2.2,hi-2.2,1.0):
                a=ix[s<t];c=ix[s>=t]
                if min(len(a),len(c))<11:continue
                if ONE and ((o[0]-org+d*.3)@q<t)!=((o[1]-org-d*.3)@q<t):continue
                # a quick look: one or two slopes on either side
                g=0
                for z in (a,c):g+=leaf(X[z],y[z],rng,2 if len(z)>18 else 1,3)[0]
                opts.append((g,q.tolist(),t,a,c))
        opts.sort(key=lambda v:v[0])
        for g,q,t,a,c in opts[:3]:
            if g>best[0]+6:continue
            A=grow(a,depth-1);B=grow(c,depth-1);v=A[0]+B[0]+8
            if v<best[0]:best=(v,('cut',q,t,A[1],B[1]))
        return best
    c,tree=grow(np.arange(len(y)),3)
    return h['seed'],dict(cost=round(float(c),1),n=len(y),tree=json.loads(json.dumps(tree,default=lambda a:a.tolist())))
if __name__=='__main__':
    want=set(map(int,sys.argv[3:]));H=[h for h in json.load(open(sys.argv[1])) if not want or h['seed'] in want]
    with Pool(2) as p:R=dict(p.map(run,H,1))
    json.dump(R,open(sys.argv[2],'w'))
    def show(t,i=1):
        if t[0]=='leaf':return ' '*i+'скаты '+' '.join(f"[{a:.2f},{b:.2f},{c:.1f}]" for a,b,c in t[1])
        return ' '*i+f"раздел {np.round(t[1],2)} на {t[2]:.1f}\n"+show(t[3],i+1)+'\n'+show(t[4],i+1)
    for s,r in R.items():
        if r:print(s,'клеток',r['n'],'средняя цена',round(r['cost']/r['n'],2));print(show(r['tree']))
