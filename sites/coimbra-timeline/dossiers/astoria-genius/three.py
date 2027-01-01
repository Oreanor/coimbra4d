import numpy as np
src=open('C:/work/coimbra/tmp/genio/cam.py',encoding='utf8').read(); exec(src[:src.index('low=[')])
def solve(mid,pts,sil,f0,d0,az,free=True):
    def cam(q):
        x,y,z,f,p,t,r=q; c,s=np.cos,np.sin
        R=np.array([[c(p),0,s(p)],[0,1,0],[-s(p),0,c(p)]])@np.array([[1,0,0],[0,c(t),-s(t)],[0,s(t),c(t)]])@np.array([[c(r),-s(r),0],[s(r),c(r),0],[0,0,1]])
        return np.array([x,y,z]),f,R
    def proj(q,X):
        e,f,R=cam(q); v=(np.atleast_2d(X)-e)@R; return np.stack([mid[0]+f*v[:,0]/-v[:,2],mid[1]-f*v[:,1]/-v[:,2]],1)
    a=np.linspace(0,2*np.pi,361); w=f0/7000
    def res(q):
        u=proj(q,[p[0] for p in pts]); o=[]
        for k,(X,x,y) in enumerate(pts): o+=[(u[k,0]-x)/(8*w+.3),(u[k,1]-y)/(8*w+.3)]
        for r,y,l,h in sil:
            g=proj(q,np.stack([r*np.sin(a),0*a+y,r*np.cos(a)],1))[:,0]
            if l: o.append((g.min()-l)/(8*w+.3))
            if h: o.append((g.max()-h)/(8*w+.3))
        o.append((q[3]/f0-1)/.15); return np.array(o)
    best=None
    for d in (.75*d0,d0,1.35*d0):
        b=least_squares(res,[d*np.sin(az*D),4,d*np.cos(az*D),f0,az*D,.12,0],x_scale=[10,2,10,f0/3,.1,.1,.1]); best=b if best is None or b.cost<best.cost else best
    q=best.x; e,f,R=cam(q); print('eye',e.round(1),'az',np.degrees(np.arctan2(e[0],e[2])).round(1),'dist',np.hypot(e[0],e[2]).round(1),'f',round(f),'deg',np.degrees(q[4:]).round(1),'px',(res(q)[:-1]*(8*w+.3)).round(1).tolist())
    return lambda x,y:(e,(lambda v:v/np.linalg.norm(v))(np.array([(x-mid[0])/f,-(y-mid[1])/f,-1])@R.T)), lambda X:proj(q,X)
W=lambda y:[P(3.78,0,y),P(3.78,-47.5,y),P(3.78,47.5,y)]
A,pA=solve((3549,2362),[*zip(W(8.13),(3585,3215,3992),(2822,2868,2808)),*zip(W(12.15),(3547,3157,3953),(2257,2313,2262)),*zip(W(15.42),(3516,3122,3930),(1762,1830,1775))],[(3.85,11,3052,4112),(3.85,18.2,3006,4004)],6800,48,0)
B,pB=solve((368,512),[*zip(W(3.95)[:2],(614.5,540),(693,689)),*zip(W(8.13)[:2],(616,539),(579,574.7)),*zip(W(12.15)[:2],(615,538.5),(471,466)),*zip(W(15.42)[:2],(614,537.5),(373,367))],[(3.85,7,None,640),(4.87,5.9,None,654),(3.85,14,None,638.5)],1500,55,-48)
C,pC=solve((620,845),[*zip(W(3.95)[:2],(650,552),(1045,1045)),*zip(W(8.13)[:2],(654,555),(902,903)),*zip(W(12.15)[:2],(654,553),(767,768)),*zip(W(15.42)[:2],(655,555),(644,646.5))],[(3.85,8,None,741),(4.87,5.9,None,757),(3.85,14,None,743)],2000,65,-15)
def tri(*o):
    M=np.zeros((3,3)); v=np.zeros(3)
    for look,x,y in o:
        e,d=look(x,y); m=np.eye(3)-np.outer(d,d); M+=m; v+=m@e
    X=np.linalg.solve(M,v); return X,[np.linalg.norm(np.cross(X-look(x,y)[0],look(x,y)[1])).round(2) for look,x,y in o]
for n,o in {'fist top':[(A,3385,447),(B,632.5,98),(C,659,307)],'chain end':[(A,3402,515),(B,635,113)],'head':[(A,3445,540),(B,627.5,128),(C,667,335)],'star':[(A,3440,512),(B,628.5,121)],
 'wing R':[(A,3305,548),(B,582,124.5),(C,624,328)],'wing L':[(A,3583,505),(B,617,115),(C,687,331)],'wing L no B':[(A,3583,505),(C,687,331)],'pole low':[(A,3595,722),(B,641,182),(C,699,389)],'pole top?B':[(A,3413,484),(B,617,115)],'hand L':[(A,3517,608),(B,632,153),(C,681,357)],
 'wing R low':[(A,3387,655),(B,597,151),(C,641,360)],'cap front L':[(A,3384,812),(B,613,182)],'cap front R':[(A,3500,813),(B,636,194)],'cap2 L':[(A,3364,832),(B,598,190)],'elbow L':[(A,3517,630),(B,632,157),(C,681,362)],
 'cornice edge':[(A,3600,1008),(C,655,457)],'tip':[(A,3426,190),(B,535,88),(C,627,234)],'lantern base':[(A,3441,400),(C,625,290)],'drum win 0':[(A,3481,1232),(B,614,263),(C,658,512)],'drum win -':[(A,3108,1318),(B,537,257),(C,556,515)],'eye -':[(A,3172,765),(B,557,154),(C,583,376)]}.items():
    X,g=tri(*o); print(f'{n:14}',X.round(2),'off',g)
print('cornice in model at axis:',pA([P(4.37,0,20.95)]).round(0),pB([P(4.37,-48,20.95)]).round(0),pC([P(4.37,-15,20.95)]).round(0),' tip model',pA([(0,29.3,0)]).round(0),pB([(0,29.3,0)]).round(0),pC([(0,29.3,0)]).round(0))
