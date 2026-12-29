# Fits of an old plan's pixels to today's metres (x east, y north, from the forum). Pixel y is turned up first.
import numpy as np, json, itertools
def sim(P,Q):
    # complex a*z+b
    z=P[:,0]+1j*P[:,1]; w=Q[:,0]+1j*Q[:,1]; A=np.c_[z,np.ones(len(z))]; s=np.linalg.lstsq(A,w,rcond=None)[0]
    return lambda R:(lambda v:np.c_[v.real,v.imag])(s[0]*(R[:,0]+1j*R[:,1])+s[1]), abs(s[0]), np.degrees(np.angle(s[0]))
def aff(P,Q):
    A=np.c_[P,np.ones(len(P))]; M=np.linalg.lstsq(A,Q,rcond=None)[0]
    return (lambda R:np.c_[R,np.ones(len(R))]@M), M, None
def tps(P,Q,reg=0.0):
    n=len(P); c=P.mean(0); s=P.std(); p=(P-c)/s
    U=lambda r2: np.where(r2>0,r2*np.log(np.maximum(r2,1e-30)),0.0)
    K=U(((p[:,None]-p[None])**2).sum(-1))+reg*np.eye(n); L=np.zeros((n+3,n+3)); L[:n,:n]=K; L[:n,n:]=np.c_[np.ones(n),p]; L[n:,:n]=L[:n,n:].T
    W=np.linalg.solve(L,np.r_[Q,np.zeros((3,2))])
    def f(R):
        r=(R-c)/s; return U(((r[:,None]-p[None])**2).sum(-1))@W[:n]+np.c_[np.ones(len(r)),r]@W[n:]
    return f,None,None
def err(f,P,Q): return np.hypot(*(f(P)-Q).T)
def loo(kind,P,Q,groups=None,**k):
    g=np.arange(len(P)) if groups is None else np.array(groups); e=np.zeros(len(P))
    for v in set(g.tolist()):
        m=g!=v; e[~m]=err(kind(P[m],Q[m],**k)[0],P[~m],Q[~m])
    return e
def line(name,e): return f'{name:34s} mean {e.mean():5.1f}  median {np.median(e):5.1f}  90% {np.percentile(e,90):5.1f}  worst {e.max():5.1f} m'
B=json.load(open('blds.json')); V=np.array([p for q in B if q['l']=='building' for p in q['m']])
def snap(x,y):
    d=np.hypot(V[:,0]-x,V[:,1]-y); i=d.argmin(); return V[i],d[i]
def flip(px,py): return (-330+(1185-px)/1.5, 180-(900-py)/1.5)
