# How well Hoefnagel's view of Coimbra (drawn in the 1560s, printed 1598) lies on the map: camera, plain stretch, bending stretch.
# Each is tried by leaving one point out in turn and asking where the drawing puts it. python -I fit.py
import json,sys,os,numpy as np
sys.stdout.reconfigure(encoding='utf8'); H=os.path.dirname(os.path.abspath(__file__))
P=json.load(open(H+'/points-heights.json',encoding='utf8'))['points']
px=np.array([p['px'] for p in P],float); at=np.array([p['at'] for p in P],float); y=np.array([p['y'] for p in P]); grp=np.array([p['group'] for p in P])
def tps(A,B,reg):
    n=len(A); c=A.mean(0); s=A.std(); a=(A-c)/s; U=lambda r2:np.where(r2>0,r2*np.log(np.maximum(r2,1e-30)),0.)
    K=U(((a[:,None]-a[None])**2).sum(-1))+reg*np.eye(n); L=np.zeros((n+3,n+3)); L[:n,:n]=K; L[:n,n:]=np.c_[np.ones(n),a]; L[n:,:n]=L[:n,n:].T
    W=np.linalg.solve(L,np.r_[B,np.zeros((3,B.shape[1]))])
    return lambda R:(lambda r:U(((r[:,None]-a[None])**2).sum(-1))@W[:n]+np.c_[np.ones(len(r)),r]@W[n:])((R-c)/s)
def aff(A,B): M=np.linalg.lstsq(np.c_[A,np.ones(len(A))],B,rcond=None)[0]; return lambda R:np.c_[R,np.ones(len(R))]@M
def homo(A,B):
    ca,sa,cb,sb=A.mean(0),A.std(),B.mean(0),B.std(); a=(A-ca)/sa; b=(B-cb)/sb; M=[]
    for (u,v),(X,Z) in zip(a,b): M+=[[u,v,1,0,0,0,-X*u,-X*v,-X],[0,0,0,u,v,1,-Z*u,-Z*v,-Z]]
    h=np.linalg.svd(np.array(M))[2][-1].reshape(3,3)
    def f(R): q=np.c_[(R-ca)/sa,np.ones(len(R))]@h.T; return q[:,:2]/q[:,2:]*sb+cb
    return f
def loo(kind,ix): 
    e=np.zeros(len(ix))
    for k,i in enumerate(ix):
        m=ix[ix!=i]; e[k]=np.hypot(*(kind(px[m],at[m])(px[[i]])-at[[i]])[0])
    return e
if __name__=='__main__':
    al=np.arange(len(P)); sets={'whole view':al,'lower town':al[grp=='low'],'hill':al[grp=='hill'],'town without the river':al[grp!='river']}
    kinds={'plain stretch':aff,'perspective':homo,'bending, loose':lambda a,b:tps(a,b,.3),'bending, tight':lambda a,b:tps(a,b,.01)}
    for sn,ix in sets.items():
        for kn,k in kinds.items():
            if kn=='perspective' and len(ix)<8: continue
            e=loo(k,ix); print(f'{sn:24s}{kn:17s} mean {e.mean():6.0f}  middle {np.median(e):6.0f}  worst {e.max():6.0f} m  {P[ix[e.argmax()]]["id"]}')
    e=loo(kinds['bending, loose'],al); print('; '.join(f"{P[i]['id']} {e[i]:.0f}" for i in np.argsort(-e)))
