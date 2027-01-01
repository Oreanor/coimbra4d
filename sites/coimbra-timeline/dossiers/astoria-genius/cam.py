import numpy as np
from types import SimpleNamespace
def least_squares(fun,x0,loss=None,x_scale=None):
    x=np.array(x0,float); S=np.array(x_scale,float)*1e-4; lam=1e-2
    def w(r): return r/np.sqrt(1+np.abs(r)/2)
    r=w(fun(x)); c=r@r
    for _ in range(300):
        J=np.stack([(w(fun(x+np.eye(len(x))[i]*S[i]))-r)/1e-4 for i in range(len(x))],1)
        A=J.T@J; step=np.linalg.solve(A+lam*np.diag(np.diag(A)+1e-9),-J.T@r)*S*1e4
        n=w(fun(x+step)); 
        if np.isfinite(n).all() and n@n<c:
            done=c-n@n<1e-10*c; x=x+step; r=n; c=n@n; lam=max(lam/4,1e-9)
            if done: break
        else:
            lam*=4
            if lam>1e9: break
    return SimpleNamespace(x=x,cost=c)
D=np.pi/180
def P(r,phi,y): return (r*np.sin(phi*D),y,r*np.cos(phi*D))
low=[(P(3.78,0,8.13),3585,2822),(P(3.78,-47.5,8.13),3215,2868),(P(3.78,47.5,8.13),3992,2808),
(P(3.78,0,12.15),3547,2257),(P(3.78,-47.5,12.15),3157,2313),(P(3.78,47.5,12.15),3953,2262),
(P(3.78,0,15.42),3516,1762),(P(3.78,-47.5,15.42),3122,1830),(P(3.78,47.5,15.42),3930,1775),(P(4.88,0,6.17),3600,3117)]
pts=low
sil=[(3.85,11,3052,4112),(3.85,18.2,3006,4004)]
def cam(q):
    x,y,z,f,p,t,r=q; c,s=np.cos,np.sin
    R=np.array([[c(p),0,s(p)],[0,1,0],[-s(p),0,c(p)]])@np.array([[1,0,0],[0,c(t),-s(t)],[0,s(t),c(t)]])@np.array([[c(r),-s(r),0],[s(r),c(r),0],[0,0,1]])
    return np.array([x,y,z]),f,R
def proj(q,X):
    e,f,R=cam(q); v=(np.atleast_2d(X)-e)@R; return np.stack([3549+f*v[:,0]/-v[:,2],2362-f*v[:,1]/-v[:,2]],1)
a=np.linspace(0,2*np.pi,361)
def res(q):
    o=[]
    u=proj(q,[p[0] for p in pts]); 
    for k,(X,x,y) in enumerate(pts): o+=[(u[k,0]-x)/8,(u[k,1]-y)/8]
    for r,y,l,h in sil:
        w=proj(q,np.stack([r*np.sin(a),0*a+y,r*np.cos(a)],1))[:,0]; o+=[(w.min()-l)/8,(w.max()-h)/8]
    return np.array(o)

for F in (5600,6510,7500,None):
    fun=(lambda q:res(np.array([*q[:3],F,*q[3:]]))) if F else res
    best=None
    for d in (40,50,60):
        x0=[0,5,d,.0,.2,0] if F else [0,5,d,6500,0,.2,0]; sc=[5,2,20,.1,.1,.1] if F else [5,2,20,3000,.1,.1,.1]
        b=least_squares(fun,x0,x_scale=sc); best=b if best is None or b.cost<best.cost else best
    q=np.array([*best.x[:3],F,*best.x[3:]]) if F else best.x
    e,f,R=cam(q)
    def back(x,y,z):
        d=np.array([(x-3549)/f,-(y-2362)/f,-1])@R.T; return e+d*(z-e[2])/d[2]
    r=res(q)*8
    print('f',round(f),'eye',e.round(1),'deg',np.degrees(q[4:]).round(1),'rms',np.sqrt(np.mean(r**2)).round(1),r.round(0).astype(int).tolist())
    print('  drum window top',back(3481,1232,3.78)[1].round(2),'cornice edge',back(3600,1008,4.37)[1].round(2),'ped top',back(3441,812,4.28).round(2),'cap',back(3368,830,4.3)[0].round(2),back(3515,830,4.3)[0].round(2),'tip',back(3426,190,0)[1].round(2),'lantern belly',back(3441,400,1.08)[1].round(2))
    for n,x,y,z in [('sole',3443,810,3.95),('head top',3440,515,3.85),('fist',3385,447,3.85),('wingR',3305,548,3.0),('wingL',3583,505,3.0),('pole low',3595,722,4.2),('pole top',3413,484,3.6),('toe L',3390,815,4.0),('mass R',3497,770,3.85),('sh R',3412,580,3.85),('sh L',3482,585,3.85),('panel bottom',3514,692,3.6),('cloak L',3386,715,3.7)]: print('   ',n,back(x,y,z).round(2),end='')
    print()
    if F==6510: np.save('C:/work/coimbra/tmp/genio/cam905.npy',q)
