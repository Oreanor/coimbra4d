# Where the Belcouce gate and tower stood: Alarcao's plan laid without the information board, against Mantas's wall and today's streets.
import io,contextlib
src=open('alarcao.py').read()
with contextlib.redirect_stdout(io.StringIO()): exec(src)
D2=[d for d in D if d[0]!='Porta de Belcouce']; P2=np.array([(p[0],-p[1]) for _,p,_ in D2],float); Q2=np.array([q for *_,q in D2]); n2=[d[0] for d in D2]
for t,k in (('similarity',sim),('affine',aff)):
    e=loo(k,P2,Q2); print(line('without the board, '+t,e)); print('   ',', '.join(f'{a} {b:.0f}' for a,b in zip(n2,e)))
E3=[]; W3=[]
for c in itertools.combinations(range(len(D2)),3):
    c=list(c); z=P2[c]
    if np.linalg.svd(z-z.mean(0))[1][-1]<60: continue
    o=[i for i in range(len(D2)) if i not in c]; e=err(sim(P2[c],Q2[c])[0],P2[o],Q2[o]); E3.append(e.mean()); W3.append(e.max())
print('3 points: mean usually',round(np.median(E3),1),'worst usually',round(np.median(W3),1))
f2,s2,r2=sim(P2,Q2); print('scale',round(s2,4),'turn',round(r2,2))
ll=lambda v:(40.2091+v[1]/KY,-8.4257+v[0]/KX)
board=np.array(m(40.207365,-8.428718)); ring=json.load(open('C:/work/coimbra/sites/coimbra-timeline/aeminium-walls-mantas.geojson',encoding='utf8'))
lines={}
for g in ring['features']:
    c=g['geometry']['coordinates']; c=c[0] if g['geometry']['type']=='Polygon' else c
    if g['geometry']['type'] in('Polygon','LineString'): lines[str(list(g['properties'].values())[:2])]=np.array([m(b,a) for a,b in c])
def away(p,L):
    best=1e9
    for a,b in zip(L[:-1],L[1:]):
        d=b-a; t=np.clip(np.dot(p-a,d)/max(np.dot(d,d),1e-9),0,1); best=min(best,np.hypot(*(a+t*d-p)))
    return best
for name,x,y in [('gate (gap in the wall)',1035,1192),('tower',980,1137),('Porta do Sol',2038,900),('Porta Nova',1203,366),('Traicao',1786,1227),('S. Cristovao',1096,1018),('Alcacova',1410,1053)]:
    v=f2(np.array([[x,-y]],float))[0]; spread=[]
    for i in range(len(D2)): k=[j for j in range(len(D2)) if j!=i]; spread.append(np.hypot(*(sim(P2[k],Q2[k])[0](np.array([[x,-y]],float))[0]-v)))
    print(f'{name:24s} {ll(v)[0]:.6f}, {ll(v)[1]:.6f}  shifts by up to {max(spread):.0f} m; board {np.hypot(*(v-board)):.0f} m;',' '.join(f'{k[:34]} {away(v,L):.0f}' for k,L in lines.items() if away(v,L)<60))
for name,la,lo in [('Rua da Estrela',40.207194,-8.428613),('Couraca da Estrela',40.206837,-8.428525),('bus stop Couraca',40.206886,-8.428574)]:
    v=f2(np.array([[1035,-1192]],float))[0]; print(name,'is',round(float(np.hypot(*(np.array(m(la,lo))-v)))),'m from the gate')
