# Ticket 1328. Where two photographs of the first Hotel Bragança were taken from, and where the wall, the pier and the pillars of its garden stand on them.
#   python -I -X utf8 hotel_braganca_camera.py
# The points are corners, courses and windows of the hotel (lib/town/navarro1934.ts) on the plan of 1934; the plate is taken to stand upright, the picture to be shifted on it.
# Pixels are those of enlarged cuts: `o` the corner of a cut, `dy` its place on the sheet, K the scale. Dossier: dossiers/1934/hotel-braganca-garden.md.
import numpy as np
A=np.array([-540.01,-20.87]);B=np.array([-522.61,-1.4]);C=np.array([-513.35,-9.68])
e1=(B-A)/np.linalg.norm(B-A); e2=(C-B)/np.linalg.norm(C-B)
W=lambda u:A+e1*u
E=lambda u:B+e2*u
LONG=[2.45,5.2,10,13.05,16.15,20.95,23.6]; END=[2.65,6.1,9.5]; K=520/1520
def pts(T):
    o=[]
    for u,x,t,b in zip(LONG,*T['w']): o+=[((*W(u),10.85),(x,t)),((*W(u),8.8),(x,b))]
    for u,x,t,b in zip(END,*T['s']): o+=[((*E(u),10.85),(x,t)),((*E(u),8.8),(x,b))]
    for (p,h),q in T['c']: o.append(((*p,h),q))
    return np.array([a for a,_ in o],float),np.array([(T['o'][0]+x*K,T['o'][1]+(y-T['dy'])*K) for _,(x,y) in o],float)
ph1=dict(o=(120,120),dy=0,size=(901,559),w=([125,181,287,365,450,592,682],[487,467,437,417,393,357,328],[585,572,545,528,510,477,458]),s=([930,1113,1287],[330,352,370],[458,472,490]),c=[((B,3.8),(757,803)),((B,8.7),(757,452)),((A,3.8),(65,856)),((C,3.8),(1435,840))])
ph2=dict(o=(130,60),dy=1111,size=(958,594),w=([119,172,269,343,425,556,641],[1435,1426,1410,1397,1383,1358,1344],[1545,1535,1522,1515,1507,1493,1483]),s=([893,1079,1254],[1341,1352,1363],[1478,1485,1491]),c=[((A,3.8),(73,1802)),((C,3.8),(1405,1823)),((B,3.8),(770,1834))])
# view camera: the plate stands upright, the picture is shifted: c = x,y,z,yaw,y0,roll,f
def proj(c,P,size):
    x,y,z,yaw,y0,rol,f=c; d=P-np.array([x,z,y]); cy,sy=np.cos(yaw),np.sin(yaw); fw=d[:,0]*sy-d[:,1]*cy; rt=d[:,0]*cy+d[:,1]*sy
    X=rt/fw*f; Y=-d[:,2]/fw*f; cr,sr=np.cos(rol),np.sin(rol); return np.c_[size[0]/2+X*cr-Y*sr,y0+X*sr+Y*cr]
def fit(T,starts):
    P,Q=pts(T); best=None
    for s in starts:
        c=np.array(s,float); lam=1e-2; r=lambda c:np.r_[(proj(c,P,T['size'])-Q).ravel(),c[5]*200]; R=r(c); cost=R@R
        for _ in range(300):
            J=np.empty((len(R),7))
            for i,h in enumerate([1e-3,1e-3,1e-3,1e-6,1e-2,1e-6,1e-2]): q=c.copy();q[i]+=h;J[:,i]=(r(q)-R)/h
            H=J.T@J; st=np.linalg.solve(H+lam*np.diag(np.diag(H)+1e-9),-J.T@R); n=c+st; Rn=r(n)
            if np.isfinite(Rn).all() and Rn@Rn<cost:
                d=cost-Rn@Rn; c,R,cost=n,Rn,Rn@Rn; lam*=.3
                if d<1e-10: break
            else: lam*=4
            if lam>1e12: break
        if best is None or cost<best[1]: best=(c,cost,R)
    c,cost,R=best; return c,np.sqrt(cost/len(Q)/2),R[:-1].reshape(-1,2).round(1)
def hit(c,px,size,a,b):
    """where a pixel's ray crosses the upright plane over the plan line a-b: x, z, height"""
    x,y,z,yaw,y0,rol,f=c; X,Y=px[0]-size[0]/2,px[1]-y0; cr,sr=np.cos(rol),np.sin(rol); X,Y=X*cr+Y*sr,-X*sr+Y*cr
    d=np.array([np.sin(yaw)+X/f*np.cos(yaw),-np.cos(yaw)+X/f*np.sin(yaw)]); a,b=np.array(a,float),np.array(b,float)
    t,s=np.linalg.solve(np.c_[d,a-b],a-np.array([x,z])); return (x+d[0]*t).round(2),(z+d[1]*t).round(2),round(y-Y/f*t,2),round(s*np.linalg.norm(b-a),2)
P0,P1,P2,P3=(-542.5,-19),(-519.5,5.3),(-512.4,21.7),(-498.6,15.5)

if __name__=='__main__':
    c1,r1,_=fit(ph1,[(x,1,z,y,466,0,f) for x,z in [(-540,35),(-520,40),(-510,45)] for y in (-.1,.15) for f in (700,1100)]); S1=ph1['size']
    print('after 1931: x %.2f, over the floor %.2f, z %.2f, bearing %.3f, eye at %.1f, tilt %.3f, focus %.0f'%tuple(c1),'rms',round(float(r1),2))
    for nm,px,l in [('bend, top',(430,481),(P0,P1)),('bend, foot',(430,521),(P0,P1)),('pier, top',(595,481),(P2,P3)),('pier, foot',(600,553),(P2,P3)),('plinth, top',(660,518),(P2,P3)),('points of the railing',(655,473),(P2,P3)),('pillar, cap',(828,441),(P2,P3)),('pillar, foot',(828,554),(P2,P3)),('urn, top',(827,408),(P2,P3))]: print('  ',nm,*map(float,hit(c1,px,S1,*l)))
    # the older one does not show enough of the hotel by itself: the pier and the near pillar of the first tie it down
    inv=lambda p:((p[0]-ph2['o'][0])/K,(p[1]-ph2['o'][1])/K+ph2['dy']); T=dict(ph2); T['c']=[q for q in ph2['c'] if q[1][0]!=770]+[((np.array([-512.85,21.9]),.28),inv((577,466))),((np.array([-507.16,19.35]),1.36),inv((815,426)))]*2
    c2,r2,_=fit(T,[(x,h,z,y,259,0,f) for x,z in [(-514,45),(-514,52),(-520,50)] for h in (4,7) for y in (-.1,.1) for f in (900,1300)]); S2=ph2['size']
    print('1910-25: x %.2f, over the floor %.2f, z %.2f, bearing %.3f, eye at %.1f, tilt %.3f, focus %.0f'%tuple(c2),'rms',round(float(r2),2))
    for nm,px,l in [('pier, top',(577,466),(P2,P3)),('pier, foot',(570,546),(P2,P3)),('far pillar, cap',(925,422),(P2,P3)),('far pillar, foot',(925,545),(P2,P3))]: print('  ',nm,*map(float,hit(c2,px,S2,*l)))
