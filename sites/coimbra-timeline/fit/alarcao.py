from fitlib import *
import random
KX=111320*np.cos(np.radians(40.208)); KY=111050
m=lambda lat,lng:((lng+8.4257)*KX,(lat-40.2091)*KY)
# plan pixel (2332-wide copy), today's place of the same thing
D=[('Se Velha',(1319,778),m(40.208778,-8.426996)),('Santa Cruz',(1043,293),m(40.210941,-8.428735)),('S. Tiago',(937,616),m(40.209512,-8.429250)),('S. Bartolomeu',(869,890),m(40.208270,-8.429587)),
('S. Salvador',(1602,610),m(40.209548,-8.425371)),('S. Joao de Almedina',(1621,714),m(40.209122,-8.425167)),('Porta de Almedina',(1024,768),m(40.208909,-8.428895)),('Porta de Belcouce',(1035,1192),m(40.207365,-8.428718)),('castle, keep',(1994,967),m(40.20798,-8.42309)),('pentagonal tower',(2068,978),m(40.20784,-8.42266))]
P=np.array([(p[0],-p[1]) for _,p,_ in D],float);Q=np.array([q for *_,q in D]); n=[d[0] for d in D]
for t,k in (('similarity',sim),('affine',aff),('rubber sheet',tps)):
    e=loo(k,P,Q); print(line('leave one out, '+t,e)); print('   ',', '.join(f'{a} {b:.0f}' for a,b in zip(n,e)))
f,s,r=sim(P,Q); print('scale',round(s,4),'m/px, turn',round(r,2),'; by the bar',round(100/201,4))
rng=random.Random(1)
for q in (3,4):
    E=[];W=[]
    for c in itertools.combinations(range(len(D)),q):
        c=list(c); z=P[c]; 
        if np.linalg.svd(z-z.mean(0))[1][-1]<60: continue
        o=[i for i in range(len(D)) if i not in c]; e=err(sim(P[c],Q[c])[0],P[o],Q[o]); E.append(e.mean());W.append(e.max())
    print(q,'points, all',len(E),'choices: mean usually',round(np.median(E),1),', 9 of 10 under',round(np.percentile(E,90),1),'; worst point usually',round(np.median(W),1))
G=[('Porta do Sol',2038,900),('Porta Nova',1203,366),('Porta da Traicao',1786,1227),('Belcouce tower',980,1137),('S. Cristovao',1096,1018),('Alcacova',1410,1053)]
for a,x,y in G:
    v=f(np.array([[x,-y]],float))[0]; print(f'{a:18s} {40.2091+v[1]/KY:.6f}, {-8.4257+v[0]/KX:.6f}')
