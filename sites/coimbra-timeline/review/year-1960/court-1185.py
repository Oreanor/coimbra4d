# camera of arquin-26378 (1952) in the forum frame: the back wall z=-24.4, the left wall x=6.9; heights over 88.9 from the survey of 1971
import numpy as np
C=np.array([1552.,2240.]);B=-24.4;Lx=6.9
def proj(c,P):
    ex,ey,ez,yaw,pit,rol,F=c;P=np.atleast_2d(P)-np.array([ex,ey,ez])
    f=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-np.cos(yaw)*np.cos(pit)]);h=np.array([np.cos(yaw),0,np.sin(yaw)]);u=np.cross(h,f)
    r=np.cos(rol)*h+np.sin(rol)*u;v=-np.sin(rol)*h+np.cos(rol)*u;d=P@f
    return np.stack([C[0]+F*(P@r)/d,C[1]-F*(P@v)/d],-1)
win=[[(1380,2598),(1473,2605),(1377,2422),(1468,2420)],[(1830,2610),(1938,2614),(1826,2418),(1933,2418)],[(2340,2616),(2460,2618),(2332,2414),(2453,2414)]]
door=[[(1352,2088),(1462,2088)],[(1803,2068),(1927,2063)],[(2306,2043),(2448,2038)]]
rectA=[(387,2223),(492,2219),(397,2482),(502,2466)];rectB=[(641,2235),(705,2229),(648,2397),(711,2390)]
az=[(785,1933),(793,2143),(210,2158),(200,1890)]
def unpack(q):
    c=q[:7].copy();c[6]*=1000;return c,q[7:]
def res(q):
    c,o=unpack(q);x1,d,hw,hd=o[:4];a=o[4:8];b=o[8:12];t=o[12:16];out=[]
    for k in range(3):
        x=x1+k*d;out.append(proj(c,[[x-hw,3.75,B],[x+hw,3.75,B],[x-hw,5,B],[x+hw,5,B]])-win[k])
        out.append(proj(c,[[x-hd,7.78,B],[x+hd,7.78,B]])-door[k])
    for r,p in ((rectA,a),(rectB,b)): out.append(proj(c,[[Lx,p[2],p[0]],[Lx,p[2],p[1]],[Lx,p[3],p[0]],[Lx,p[3],p[1]]])-r)
    out.append(proj(c,[[Lx,t[2],t[0]],[Lx,t[3],t[0]],[Lx,t[3],t[1]],[Lx,t[2],t[1]]])-az)
    e=proj(c,[[Lx,6.5,B]])[0];return np.concatenate([np.concatenate(out).ravel(),[2*(e[0]-1018)]])
best=None
for F in (3.0,4.0,5.5):
  for ex in (18.,24.):
    q=np.array([ex,8.,1.,-.35,-.1,0,F,9.9,3.95,.5,.6,-14,-15.4,7.2,5.4,-17.5,-18.3,7,5.6,-20,-14,9.1,8.05]);lam=1.
    r=res(q)
    for it in range(400):
        J=np.array([(res(q+np.eye(len(q))[i]*1e-5)-r)/1e-5 for i in range(len(q))]).T;H=J.T@J
        s=np.linalg.solve(H+lam*np.diag(np.diag(H)+1e-6),-J.T@r);n=res(q+s)
        if np.isfinite(n).all() and n@n<r@r:
            done=abs(r@r-n@n)<1e-9*(r@r);q=q+s;r=n;lam=max(lam/3,1e-9)
            if done:break
        else: lam=min(lam*4,1e9)
    e=np.sqrt(r@r/len(r));print(F,ex,'rms',round(e,2),np.round(q[:11],3))
    if best is None or e<best[0]: best=(e,q)
e,q=best;c,o=unpack(q);print('camera',np.round(c,3),'x1 d hw hd',np.round(o[:4],2));print('A z',np.round(o[4:6],2),'y',np.round(o[6:8],2),'B z',np.round(o[8:10],2),'y',np.round(o[10:12],2),'tiles z',np.round(o[12:14],2),'y',np.round(o[14:],2))
def ray(p):
    ex,ey,ez,yaw,pit,rol,F=c;f=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-np.cos(yaw)*np.cos(pit)]);h=np.array([np.cos(yaw),0,np.sin(yaw)]);u=np.cross(h,f)
    r=np.cos(rol)*h+np.sin(rol)*u;v=-np.sin(rol)*h+np.cos(rol)*u;return c[:3],f+r*(p[0]-C[0])/F-v*(p[1]-C[1])/F
def on(p,ax,val):
    e,d=ray(p);return np.round(e+d*(val-e[ax])/d[ax],2)
L=lambda x,y:(x+180,y+1850);R=lambda x,y:(x+1500,y+1750)
print('back wall foot',on(R(300,1235),2,B),on(R(1100,1290),2,B));print('door in the back wall',on(R(52,852),2,B),on(R(258,856),2,B),on(R(262,1215),2,B),on(R(68,1213),2,B))
print('landing meets the back wall',on(L(1066,520),2,B),on(L(1072,1090),2,B));print('top step at the wall',on(L(705,522),0,Lx),' lowest step at the wall',on(L(92,1400),0,Lx))
for w in (1.5,1.7,1.9,2.1,2.3): print('front',w,'top nosing',on(L(893,552),0,Lx+w),'lowest',on(L(345,1420),0,Lx+w),'arch',on(L(860,1195),0,Lx+w),on(L(1028,1090),0,Lx+w),on(L(935,705),0,Lx+w),'corner',on(L(1072,1090),0,Lx+w),'column',on(L(915,395),0,Lx+w),on(L(908,130),0,Lx+w),'rail',on(L(895,400),0,Lx+w),on(L(1055,395),0,Lx+w),'eaves',on(L(715,100),0,Lx+w))
print('--- porch: door',on(L(880,235),2,B),on(L(1010,390),2,B),'small window',on(L(740,130),0,Lx),on(L(800,215),0,Lx))
for z in (-23.2,-23.6,-24): print('apex at z',z,on((1026,1730),2,z))
for p in ((0,328),(765,297),(0,128),(850,75),(905,253),(905,70),(1260,55),(1262,272)): print('tiles back',p,on(R(*p),2,B))
print('tiles back left end',on(L(1128,205),2,B),on(L(1126,45),2,B))
print('eaves of the back wall',on(R(0,112),2,B),on(R(1400,18),2,B),' medallion',on(R(1164,676),2,B),on(R(1236,676),2,B),' W4',on(R(1396,875),2,B))
print('fountain: top',on((1740,3000),2,-11),' kerb of the walk along the back wall',on(R(1000,1390),1,1.1))
