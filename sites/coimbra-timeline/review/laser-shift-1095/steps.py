# where the roof steps along a party wall: raw laser points of July 2024, metres south of the wall the model has
import numpy as np,json,gzip,sys
P='node_modules/.cache/coimbra-lidar/roof-points/'
pts=np.concatenate([np.load(P+n+'.laz.npy') for n in ('LO-174361-07-2024_v01','LO-174360-07-2024_v01')]).astype(float)
pts=pts[(pts[:,0]>-330)&(pts[:,0]<-240)&(pts[:,1]>-40)&(pts[:,1]<120)]
H={h['seed']:h for h in json.load(gzip.open('public/today/town.json.gz'))['houses']}
near=[h for h in H.values() if h.get('outline') and -330<h['at'][0]<-250 and -40<h['at'][1]<115]
NO={}
for a in json.load(open('sites/coimbra-timeline/next/codex-centre/audit.json',encoding='utf8'))['houses']:
    for h in near:
        r=h['outline'];c=False;x,z=a['at']
        for i in range(len(r)):
            p,q=r[i],r[i-1]
            if (p[1]>z)!=(q[1]>z) and x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0]: c=not c
        if c: NO.setdefault(h['seed'],a['no'])
def shared(a,b):
    A,B=a['outline'],b['outline'];best=None
    for i in range(len(A)):
        p,q=np.array(A[i]),np.array(A[(i+1)%len(A)]);L=np.hypot(*(q-p))
        if L<4: continue
        d=(q-p)/L;n=np.array([-d[1],d[0]])
        for j in range(len(B)):
            s,t=np.array(B[j]),np.array(B[(j+1)%len(B)])
            if max(abs((s-p)@n),abs((t-p)@n))>.8: continue
            u=sorted([(s-p)@d,(t-p)@d]);lo,hi=max(0,u[0]),min(L,u[1])
            if hi-lo>4 and (best is None or hi-lo>best[1]-best[0]): best=(lo,hi,p,d,n)
    return best
def step(p,d,n,u,w=3):
    q=pts[:,:2]-p;a=q@d;m=abs(a-u)<1.1;s=(q@n)[m];y=pts[m,2];k=abs(s)<w;s,y=s[k],y[k]
    if len(s)<12: return None
    o=np.argsort(s);s,y=s[o],y[o];best=None
    for c in np.arange(-2.2,2.21,.1):
        l,r=y[s<c],y[s>=c]
        if len(l)<4 or len(r)<4: continue
        ml,mr=np.median(l),np.median(r);e=np.minimum(abs(l-ml),1.5).sum()+np.minimum(abs(r-mr),1.5).sum()
        if best is None or e<best[0]: best=(e,c,ml,mr)
    return None if best is None or abs(best[3]-best[2])<.7 else best[1:]
if __name__=='__main__':
    done=set()
    for a in near:
        for b in near:
            if a['seed']>=b['seed'] or np.hypot(a['at'][0]-b['at'][0],a['at'][1]-b['at'][1])>25: continue
            e=shared(a,b)
            if not e: continue
            lo,hi,p,d,n=e
            if n[1]<0: n=-n
            r=[(round(float((p+d*u)[0]),1),step(p,d,n,u)) for u in np.arange(lo+1,hi-.5,1.5)]
            g=[v for _,v in r if v]
            if len(g)<3: continue
            c=np.array([v[0] for v in g]);print(f"№{NO.get(a['seed'])}/{NO.get(b['seed'])} x {p[0]:.0f} z {p[1]:.0f} · скачков {len(g)}/{len(r)} · сдвиг медиана {np.median(c):+.1f} · "+' '.join(f"{x}:{v[0]:+.1f}({v[1]:.1f}→{v[2]:.1f})" if v else f"{x}:—" for x,v in r))
