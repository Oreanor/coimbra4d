# camera of gaps2-75 (Marburg fm1300074, 400 x 391, read at 3.9 times its size) in the forum frame: the line to the fountain, the windows of the northern range, the fountain's profile. Review 3 of ticket 1185
import numpy as np
C=np.array([780.,762.]);B=-24.4;N=6.9
def axes(c):
    yaw,pit,rol=c[3:6];f=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-np.cos(yaw)*np.cos(pit)]);h=np.array([np.cos(yaw),0,np.sin(yaw)]);u=np.cross(h,f)
    return f,np.cos(rol)*h+np.sin(rol)*u,-np.sin(rol)*h+np.cos(rol)*u
def proj(c,P):
    f,r,v=axes(c);P=np.atleast_2d(P)-c[:3];d=P@f;return np.stack([C[0]+c[6]*(P@r)/d,C[1]-c[6]*(P@v)/d],-1)
P=[((11.69,3.69,B),(1215,890)),((13.42,3.69,B),(1327,889)),((11.71,.87,B),(1217,1106)),((13.35,.94,B),(1329,1108)),
 ((10.18,5,B),(1127,790)),((11.02,5,B),(1172,789)),((10.18,3.75,B),(1127,896)),((11.02,3.75,B),(1172,896)),
 ((14.02,5,B),(1365,770)),((14.86,5,B),(1425,767)),((14.02,3.75,B),(1365,888)),((14.86,3.75,B),(1425,888)),
 ((10.11,7.78,B),(1118,618)),((11.09,7.78,B),(1175,612)),((13.95,7.78,B),(1352,578)),((14.93,7.78,B),(1423,570)),
 ((N,7,-16.98),(556,619)),((N,5.32,-16.98),(556,746)),((N,7,-17.99),(632,629)),((N,5.32,-17.99),(632,752)),
 ((N,6.85,-19.55),(715,655)),((N,5.68,-19.55),(715,744)),((N,6.85,-20.27),(758,661)),((N,5.68,-20.27),(758,746)),
 ((N,7.46,-21.39),(813,630)),((8.95,8.65,-22.4),(967,545)),((8.95,6.6,-22.4),(967,690))]
X=np.array([p[0] for p in P]);Y=np.array([p[1] for p in P],float)
def solve(q,w):
    lam=1.;s=np.array([1,1,1,.1,.1,.1,1000.]);r=((proj(q,X)-Y)*w[:,None]).ravel()
    for _ in range(500):
        J=np.array([(((proj(q+np.eye(7)[i]*s[i]*1e-5,X)-Y)*w[:,None]).ravel()-r)/1e-5 for i in range(7)]).T;H=J.T@J
        d=np.linalg.solve(H+lam*np.diag(np.diag(H)+1e-9),-J.T@r);n=((proj(q+d*s,X)-Y)*w[:,None]).ravel()
        if np.isfinite(n).all() and n@n<r@r: q,r,lam=q+d*s,n,max(lam/3,1e-9)
        else: lam*=4
        if lam>1e12: break
    return q,np.sqrt(r@r/len(r)/1)
best=None
for F in (1300,1800,2400):
  for e in ((25,2.5,0),(28,2.5,-4),(22,2.5,2)):
    yaw=np.arctan2(10-e[0],-(-22-e[2]));q,e2=solve(np.array([*e,yaw,.05,0,F],float),np.ones(len(X)))
    if best is None or e2<best[0]: best=(e2,q)
e2,c=best;print('ошибка',round(e2,2),'камера',np.round(c[:3],2),'углы',np.round(np.degrees(c[3:6]),2),'F',round(c[6]));d=proj(c,X)-Y;print('невязки',np.round(d,1).tolist())
f,r,v=axes(c)
def ray(p): return f+r*(p[0]-C[0])/c[6]-v*(p[1]-C[1])/c[6]
def on(p,ax,val): d=ray(p);return c[:3]+d*(val-c[ax])/d[ax]
ax=ray((694,1150));print('ось фонтана: при x/z',[np.round((c[:3]+ax*(t))[[0,2]],2).tolist() for t in np.linalg.norm(ax[[0,2]])**-1*np.arange(6,20,2)])
# подножие: ближний край круга и касательные слева и справа на высоте y
for y in (.9,1.0,1.1,1.2):
    near=on((690,1268),1,y)[[0,2]];E=c[[0,2]];L,R=ray((230,1222))[[0,2]],ray((1130,1235))[[0,2]];half=(np.arctan2(*R[::-1])-np.arctan2(*L[::-1]));half=abs((half+np.pi)%(2*np.pi)-np.pi)/2
    D0=np.linalg.norm(near-E);D=D0/(1-np.sin(half));u=ax[[0,2]]/np.linalg.norm(ax[[0,2]]);print('пол',y,'ближний край',np.round(near,2),'радиус',round(D*np.sin(half),2),'центр',np.round(E+u*D,2))
for y in (2.0,2.1,2.2):
    pass
# модельное место
for m in ((20,1.1,-8.8),(20,1.1,-7.9),(20.1,1.1,-9.6)): print('модель',m,np.round(proj(c,m),0))
print('=== северное крыло, x 6,9: z и y углов')
q=lambda p:[round(float(v),2) for v in on(p,0,N)[[2,1]]]
for name,pts in {'верхнее 1':[(0,513),(103,533),(0,672),(97,683)],'верхнее 2':[(333,577),(425,593),(329,714),(417,724)],'верхнее 3':[(556,619),(632,629),(556,746),(632,752)],'нижнее 1':[(0,850),(85,853),(0,997),(77,999)],'нижнее 2':[(318,873),(412,879),(314,1002),(407,1006)],'фриз левый, правый край':[(430,437),(427,555)],'фриз правый, левый край':[(457,447),(455,565)],'фриз правый, правый край':[(815,545),(813,630)],'низ стены':[(200,1100),(370,1092)],'карниз у стены':[(0,335),(430,437)]}.items(): print(name,[q(p) for p in pts])
D=np.array([694-C[0]])
print('=== фонтан, ось x 19,55 z -9,05')
ctr=np.array([19.55,0,-9.05]);u=ax/np.linalg.norm(ax[[0,2]])
dist=np.linalg.norm(ctr[[0,2]]-c[[0,2]])
def hy(py,back=0.): d=ray((694,py));t=(dist-back)/np.linalg.norm(d[[0,2]]);return c[1]+d[1]*t
def rad(px): d=ray((694+px,1000))[[0,2]];a=ax[[0,2]];return dist*np.sin(abs(np.arctan2(d[0]*a[1]-d[1]*a[0],d@a)))
for n,py,b in (('верх вазы',535,0),('низ вазы',640,0),('шар верх',690,0),('низ верхнего стебля',788,0),('край верхней чаши',795,0),('низ верхней чаши',845,0),('узел верх',935,0),('узел низ',985,0),('край бассейна',1049,0),('край бассейна ближний',1055,1.5),('низ стенки',1190,1.5),('ступень верх',1222,2.0),('ступень низ',1262,2.0),('кромка в траве',1270,2.3)): print(n,round(hy(py,b),2),end=' · ')
print()
for n,px in (('ваза',36),('шейка',14),('шар',46),('верхняя чаша',128),('столб',36),('узел',46),('бассейн',302),('ступень',386),('кромка',450)): print(n,round(rad(px),2),end=' · ')
print()
