# The wall of the 11th-12th centuries off Alarcao's fig. 5 (read by eye, 2332 px wide copy), laid on today's map; checked by its area and by Mantas's line.
import sys; sys.path.insert(0,'.')
src=open('belcouce.py').read().split("E3=[]")[0]
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): exec(src)
f2,s2,r2=sim(P2,Q2); inv=lambda v:[round(-8.4257+v[0]/KX,6),round(40.2091+v[1]/KY,6)]
W=[(1203,366),(1243,349),(1320,349),(1412,359),(1600,386),(1638,417),(1767,441),(1940,516),(2095,686),(2096,700),(2038,900),(2035,937),(2069,978),(2030,1025),(1900,1167),(1790,1224),(1740,1250),(1462,1335),(1340,1304),(1290,1283),(1215,1269),(1155,1253),(1120,1236),(1062,1197),(1035,1192),(992,1163),(988,1150),(989,1012),(1010,900),(1031,808),(1022,770),(1029,765),(1026,670),(1085,609),(1087,585),(1101,547),(1120,447),(1156,388),(1203,366)]
w=f2(np.array([(x,-y) for x,y in W],float)); x,y=w.T; area=abs(np.dot(x[:-1],y[1:])-np.dot(x[1:],y[:-1]))/2; long=np.hypot(*np.diff(w,axis=0).T).sum()
print('area',round(area/1e4,1),'ha; length',round(long),'m')
ring=json.load(open('C:/work/coimbra/sites/coimbra-timeline/aeminium-walls-mantas.geojson',encoding='utf8'))
for g in ring['features']:
    if 'medieval' in str(g['properties']): c=g['geometry']['coordinates']; c=c[0] if g['geometry']['type']=='Polygon' else c; M=np.array([m(b,a) for a,b in c])
def away(p,L):
    best=1e9
    for a,b in zip(L[:-1],L[1:]):
        d=b-a; t=np.clip(np.dot(p-a,d)/max(np.dot(d,d),1e-9),0,1); best=min(best,np.hypot(*(a+t*d-p)))
    return best
pts=[]
for a,b in zip(w[:-1],w[1:]):
    n=max(1,int(np.hypot(*(b-a))/10)); pts+= [a+(b-a)*i/n for i in range(n)]
e=np.array([away(p,M) for p in pts]); print(line("from Mantas's medieval wall",e))
G={'Porta do Sol':(2038,900),'Porta Nova, opened about 1160':(1203,366),'Porta de Ibn Bodron, later da Traicao':(1786,1227),'Porta de Belcouce':(1035,1192),'Porta de Almedina':(1024,768)}
O={'Belcouce tower':(980,1137),'castle':(1994,967),'pentagonal tower':(2068,978),'Alcacova':(1410,1053),'Se':(1319,778),'S. Salvador':(1602,610),'S. Joao':(1621,714),'S. Cristovao':(1096,1018),'S. Tiago':(937,616),'S. Bartolomeu':(869,890),'Santa Cruz':(1043,293)}
note='Alarcao 2021, Portvgalia 42, fig. 5, laid by nine known places; mean error 8 m, worst 17 m'
feat=[{'type':'Feature','properties':{'what':'city wall, 11th-12th c.','source':note},'geometry':{'type':'LineString','coordinates':[inv(v) for v in w]}}]
for d,k in ((G,'gate'),(O,'place')):
    for n,(a,b) in d.items(): feat.append({'type':'Feature','properties':{'what':k,'name':n,'source':note},'geometry':{'type':'Point','coordinates':inv(f2(np.array([[a,-b]],float))[0])}})
json.dump({'type':'FeatureCollection','features':feat},open('C:/work/coimbra/sites/coimbra-timeline/walls-alarcao.geojson','w',encoding='utf8'),indent=1,ensure_ascii=False)
