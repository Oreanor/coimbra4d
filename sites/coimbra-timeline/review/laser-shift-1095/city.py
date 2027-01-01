import sys,glob;sys.path.insert(0,'sites/coimbra-timeline/review/laser-shift-1095')
import numpy as np,json,gzip,steps as S
from collections import defaultdict
S.pts=np.concatenate([np.load(f) for f in glob.glob(S.P+'*.laz.npy') if '.bins.' not in f]).astype(float)
allp=S.pts;G=defaultdict(list)
key=(np.floor(allp[:,0]/20).astype(int)*100000+np.floor(allp[:,1]/20).astype(int));o=np.argsort(key,kind='stable');allp=allp[o];key=key[o]
u,i,c=np.unique(key,return_index=True,return_counts=True);at={k:(a,b) for k,a,b in zip(u.tolist(),i.tolist(),c.tolist())}
def around(x,z):
    r=[]
    for a in range(-1,2):
        for b in range(-1,2):
            k=(int(x//20)+a)*100000+int(z//20)+b
            if k in at: q,n=at[k];r.append(allp[q:q+n])
    return np.concatenate(r) if r else np.zeros((0,3))
H=[h for h in json.load(gzip.open('public/today/town.json.gz'))['houses'] if h.get('outline')]
cell=defaultdict(list)
for h in H: cell[(int(h['at'][0]//30),int(h['at'][1]//30))].append(h)
out=[]
for (cx,cz),L in cell.items():
    nb=[h for a in range(-1,2) for b in range(-1,2) for h in cell.get((cx+a,cz+b),[])]
    for a in L:
        for b in nb:
            if a['seed']>=b['seed'] or np.hypot(a['at'][0]-b['at'][0],a['at'][1]-b['at'][1])>25: continue
            e=S.shared(a,b)
            if not e: continue
            lo,hi,p,d,n=e;S.pts=around(*(p+d*(lo+hi)/2))
            if not len(S.pts): continue
            g=[v for v in (S.step(p,d,n,u) for u in np.arange(lo+1,hi-.5,1.5)) if v]
            if len(g)<4: continue
            c=np.array([v[0] for v in g]);m=np.median(c)
            if np.median(abs(c-m))>.3: continue
            up=np.sign(np.median([v[2]-v[1] for v in g]));q=p+d*(lo+hi)/2;out.append([*q,*n,m,up,a['seed'],b['seed']])
out=np.array(out);np.save('node_modules/.cache/coimbra-lidar/shift-1095.npy',out)
def solve(R):
    w=np.ones(len(R));
    for _ in range(15):
        A=R[:,2:4];A=np.c_[A,R[:,5]];x=np.linalg.lstsq(A*w[:,None],R[:,4]*w,rcond=None)[0];r=R[:,4]-A@x;w=1/np.sqrt(np.maximum(abs(r),.1))
    return x,np.median(abs(r))
print('стен',len(out),'весь город dx dz свес',np.round(solve(out)[0],2),'остаток',round(solve(out)[1],2))
for X in range(-1000,1600,200):
    for Z in range(-1200,1400,200):
        R=out[(out[:,0]>=X)&(out[:,0]<X+200)&(out[:,1]>=Z)&(out[:,1]<Z+200)]
        if len(R)>=25: x,r=solve(R);print(X,Z,'стен',len(R),'dx %+.2f dz %+.2f свес %+.2f остаток %.2f'%(*x,r))
