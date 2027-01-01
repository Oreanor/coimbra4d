# camera of portugal-516 (1935, Sievers) in the forum frame, off the loggia: its near columns z=4.48, 2.8 m apart, the far ones at a depth of their own (q[9]); the camera stood in a window of the far range, z about -24; heights over 88.9
import numpy as np
near,far=4.48,9.3
FAR=[2,3,4]
P=[ # picture point, where it is
 ((1791.5,721),(23.5,4.0,near)),((2085,738),(20.7,4.0,near)),((1729,690),(26.03,4.0,far)),((1970,696),(23.5,4.0,far)),((2247,708),(20.7,4.0,far)),
 ((1791,1070),(23.5,1.1,near)),((2088,1106),(20.7,1.1,near)),
 ((1791,442),(23.5,6.6,near)),((2086,443.5),(20.7,6.6,near)),((1791,545),(23.5,5.65,4.45)),((2085,550),(20.7,5.65,4.45)),
 ((1645,595),(24.9,5.15,4.7)),((1934,599),(22.1,5.15,4.7)),((1779.4,616),(23.5,4.92,4.7)),((2074,624.5),(20.7,4.92,4.7)),((1477.4,532),(26.3,5.65,4.7)),((1477.4,750),(26.3,3.95,4.7))]
px=np.array([p for p,_ in P],float);W=np.array([w for _,w in P])
def axes(q):
    y,t,r=q[3:6];f=np.array([np.sin(y)*np.cos(t),np.sin(t),-np.cos(y)*np.cos(t)]);h=np.array([np.cos(y),0,np.sin(y)]);u=np.cross(h,f)
    return f,np.cos(r)*h+np.sin(r)*u,-np.sin(r)*h+np.cos(r)*u
def proj(q,X):
    f,r,v=axes(q);D=np.atleast_2d(X)-q[:3];d=D@f;F=q[6]*1000;return np.stack([q[7]*1000+F*(D@r)/d,q[8]*1000-F*(D@v)/d],-1)
prior=np.array([1.264,.6])
def world(q):
    w=W.copy();w[FAR,2]=q[9];return w
def res(q):return np.concatenate([(proj(q,world(q))-px).ravel(),(q[7:9]-prior)*20,[(q[2]+24)*3,(q[9]-8.5)*3]])
best=None
for F in (1.8,2.6,3.6):
  for x in (18.,12.):
    for yaw in (2.6,3.0,3.4):
      q=np.array([x,5.,-24.,yaw,-.02,0,F,*prior,8.5]);lam=1.;r=res(q)
      for _ in range(300):
        J=np.array([(res(q+np.eye(10)[i]*1e-6)-r)/1e-6 for i in range(10)]).T;H=J.T@J;s=np.linalg.solve(H+lam*np.diag(np.diag(H)+1e-9),-J.T@r);n=res(q+s)
        if np.isfinite(n).all() and n@n<r@r:q,r,lam=q+s,n,max(lam/3,1e-9)
        else:lam=min(lam*4,1e9)
      if best is None or r@r<best[0]:best=(r@r,q)
q=best[1];e=(proj(q,world(q))-px)
def on(p,ax,val):
    f,r,v=axes(q);F=q[6]*1000;d=f+r*(p[0]-q[7]*1000)/F-v*(p[1]-q[8]*1000)/F;return np.round(q[:3]+d*(val-q[ax])/d[ax],2).tolist()
if __name__=='__main__':
    print('camera',np.round(q,3),'mean error',round(float(np.hypot(*e.T).mean()),1));print(np.round(e,1).tolist())
    print('beam of the gallery',on((1791,200),2,near),on((2085,183),2,near))
    S=lambda x,y:(230+x*.604,150+y*.604) # the enlargement of the left half
    R=lambda x,y:(1000+x*.5968,150+y*.5968)
    print('corner of the wall by the loggia',on(R(800,640),2,4.7));print('window under the landing',on(R(527,783),2,4.7),on(R(662,985),2,4.7));print('landing door',on(R(268,310),2,4.7),on(R(440,310),2,4.7),'foot',on(R(440,530),2,4.7))
    print('landing edge at the wall (right end, floor)',on(R(520,655),2,4.7),'rail top',on(R(520,527),2,4.7))
    print('lower door',on(R(487,1145),2,4.7),on(R(640,1145),2,4.7),'foot of the wall',on(R(800,1540),2,4.7))
    # the block by the stair comes out to x 29.6 (laser survey of 2024: its eaves at 29.0), the flight to 27.6
    for x in (29.4,29.6,29.8):print('wall of the stair x',x,'small window',on(R(118,188),0,x),on(R(233,372),0,x),'tall window',on(S(865,218),0,x),on(S(1012,512),0,x),'frame',on(S(845,185),0,x),on(S(1040,560),0,x),'end of the wall',on(S(583,420),0,x),'panel',on(S(605,575),0,x),on(S(1030,925),0,x),'round lights',on(S(740,245),0,x),on(S(1133,260),0,x))
    for x in (27.4,27.6,27.8,28.0):print('front of the flight x',x,'top step',on(R(285,745),0,x),'lowest foot',on(S(275,1865),0,x),'arch: crown',on(R(487,765),0,x),'left',on(R(65,1550),0,x),'post',on(R(268,530),0,x),on(R(268,715),0,x),'column top',on(R(305,190),0,x))
    for z in (-6.5,-6,-5.5):print('niche house front z',z,'left',on(S(197,800),2,z),'right',on(S(560,790),2,z),'niche',on(S(395,875),2,z),on(S(395,1040),2,z),'roof top',on(S(260,625),2,z+1))
    print('end wall z -4.6: pipe',on(S(325,400),2,-4.6));print('long wall x 31.2: tiles end',on(S(274,263),0,31.2),'door',on(S(120,1205),0,31.2),on(S(50,1205),0,31.2))
    for z in (1.2,0.5,0):print('fountain rim at z',z,on(R(880,1605),2,z),on(R(460,1605),2,z))
