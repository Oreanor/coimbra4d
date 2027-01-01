# where the fountain of the court stood: before the works of the 1940s off portugal-516 (camera in court-1185-sw.py), after them off portugal-446 (1963), whose camera is worked out here
import numpy as np
m=__import__('court-1185-sw')
xs=[(500,26.3),(740,23.5),(966,20.7),(1168,17.9),(1359,15.1),(1537,12.3),(1708,9.5)]
cap=[None,793,803,813,823,831,838];foot=[None,1056,1056,1053,1051,None,1042];up=[None,583,591,606,624,636,650] # springing 4.0, walk 1.1, blocks of the gallery 6.6
P=[];W=[]
for (u,x),c,f,g in zip(xs,cap,foot,up):
    for v,y in ((c,4.),(f,1.1),(g,6.6)):
        if v:P.append((u,v));W.append((x,y,4.48))
P.append((500,760));W.append((26.3,4.35,4.7))
P+=[(1875,1062),(1878,478)];W+=[(6.9,1.1,4.7),(6.9,9.3,4.7)] # the corner with the northern wing
P=np.array(P,float);W=np.array(W)
pr=np.array([1.24,.79])
def res(q):return np.concatenate([(m.proj(q,W)-P).ravel(),(q[7:]-pr)*60,[(q[0]-29)*4,(q[1]-2.2)*8,(q[2]+21)*4]])
best=None
for F in (1.8,2.6):
  for x in (28.,20.):
    for yaw in (3.3,3.7):
      q=np.array([x,2.7,-18.,yaw,.03,0,F,*pr]);lam=1.;r=res(q)
      for _ in range(300):
        J=np.array([(res(q+np.eye(9)[i]*1e-6)-r)/1e-6 for i in range(9)]).T;H=J.T@J;s=np.linalg.solve(H+lam*np.diag(np.diag(H)+1e-9),-J.T@r);n=res(q+s)
        if np.isfinite(n).all() and n@n<r@r:q,r,lam=q+s,n,max(lam/3,1e-9)
        else:lam=min(lam*4,1e9)
      if best is None or r@r<best[0]:best=(r@r,q)
q=best[1];e=m.proj(q,W)-P;print('camera of portugal-446',np.round(q,3),'mean error',round(float(np.hypot(*e.T).mean()),1))
def on(q,p,ax,val):
    f,r,v=m.axes(q);F=q[6]*1000;d=f+r*(p[0]-q[7]*1000)/F-v*(p[1]-q[8]*1000)/F;return np.round(q[:3]+d*(val-q[ax])/d[ax],2).tolist()
print('plinth is',round(537/abs(m.proj(q,[[12.3,1,4.48]])-m.proj(q,[[9.5,1,4.48]]))[0,0]*2.8,2),'times the scale of the loggia');print('north wall: corner foot',on(q,(1875,1065),1,1.1),'windows',[on(q,p,0,6.9) for p in ((1965,532),(2018,650),(2128,508),(2196,636),(1965,780),(2018,886),(2128,778),(2196,892),(2410,470),(2395,875))])
for g in (.7,.85,1.1):print('fountain 1963, ground at',g,[on(q,p,1,g) for p in ((1295,1146),(1832,1162),(1565,1176))])
print('1935: lower plinth',[on(m.q,p,1,1.15) for p in ((975,1540),(1817,1540))],'rim',[on(m.q,(p[0]+900,p[1]+1000),1,2.2) for p in ((220,350),(780,345),(440,272),(600,408))])
