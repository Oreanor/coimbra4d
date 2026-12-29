# Lay Mantas's wall sketch on today's map by known points and say how far off it lands.
import numpy as np, json
KX,KY=111320*np.cos(np.radians(40.208)),111050; O=(40.208,-8.4257)
m=lambda la,lo:np.array([(lo-O[1])*KX,(la-O[0])*KY])
back=lambda p:[round(p[0]/KX+O[1],6),round(p[1]/KY+O[0],6)]
ctrl={'Almedina gate':((356,376),(40.208950,-8.428902)),'keep':((966,497),(40.20798,-8.42309)),'five-sided tower':((1011,515),(40.20784,-8.42266))}
wall=[(337,612),(338,535),(346,482),(364,398),(359,322),(392,289),(407,233),(419,184),(441,152),(460,143),(501,128),(559,130),(710,150),(744,168),(847,151),(866,155),(1027,325),(996,455)]
south=[(337,612),(369,634),(443,670),(480,678),(525,686),(555,698),(636,717),(812,664),(906,620),(990,532)]
seen={'Couraca de Lisboa':(40.206547,-8.427007),'mirante tower':(40.206473,-8.426884),'Couraca da Estrela':(40.206594,-8.427159),'Trabuquete tower':(40.208777,-8.428626),'Anto tower':(40.209869,-8.428254),'Couraca dos Apostolos':(40.210668,-8.427123)}
def fit(P,Q):  # similarity: x'=a x - b y + c, y' = b x + a y + d, picture y goes down
    A=[];B=[]
    for (x,y),(u,v) in zip(P,Q): y=-y; A+=[[x,-y,1,0],[y,x,0,1]]; B+=[u,v]
    return np.linalg.lstsq(np.array(A,float),np.array(B,float),rcond=None)[0]
ap=lambda s,p:np.array([s[0]*p[0]+s[1]*p[1]+s[2],s[1]*p[0]-s[0]*p[1]+s[3]])
P=[v[0] for v in ctrl.values()]; Q=[m(*v[1]) for v in ctrl.values()]; s=fit(P,Q)
print('metres per px %.4f (bar: %.4f), turn %.2f deg'%(np.hypot(s[0],s[1]),100/121,np.degrees(np.arctan2(s[1],s[0]))))
for n,p,q in zip(ctrl,P,Q): print('control %-18s %.1f m'%(n,np.linalg.norm(ap(s,p)-q)))
def dist(q,line):
    L=[ap(s,p) for p in line]; r=1e9
    for a,b in zip(L,L[1:]): t=np.clip(np.dot(q-a,b-a)/np.dot(b-a,b-a),0,1); r=min(r,np.linalg.norm(q-a-t*(b-a)))
    return r
d=[]
for n,c in seen.items(): e=min(dist(m(*c),wall),dist(m(*c),south)); d.append(e); print('independent %-22s %.1f m from the drawn wall'%(n,e))
print('independent mean %.1f, worst %.1f'%(np.mean(d),max(d)))
forum=[(653,324),(704,307),(727,381),(678,398)]; F=[ap(s,p) for p in forum]
print('forum',back(np.mean(F,0)),'sides',[round(float(np.linalg.norm(F[i]-F[(i+1)%4])),1) for i in range(4)])
roman=[(692,149),(641,162),(630,186),(606,207),(601,258),(497,350),(452,394),(399,474),(366,577),(377,632)]
ring=[(692,149),(710,150),(744,168),(847,151),(866,155),(1027,325),(996,455),(990,532),(906,620),(812,664),(636,717),(555,698),(525,686),(480,678),(443,670),(377,632)]+roman[::-1][1:]
med=wall+[(990,532)]+south[::-1][1:]
def area(R): X=np.array([ap(s,p) for p in R]); x,y=X.T; return abs(np.dot(x,np.roll(y,-1))-np.dot(y,np.roll(x,-1)))/2e4
print('inside medieval wall %.1f ha, inside probable Roman wall %.1f ha'%(area(med),area(ring)))
feat=lambda n,g,t='LineString':{'type':'Feature','properties':{'name':n,'source':'Mantas, 1CHI vol 2, fig. 6','laid_by':'Almedina gate, keep, five-sided tower'},'geometry':{'type':t,'coordinates':g}}
c=lambda L:[back(ap(s,p)) for p in L]
json.dump({'type':'FeatureCollection','features':[feat('medieval wall',c(med+med[:1])),feat('probable Roman wall, west side',c(roman)),feat('forum',[c(forum+forum[:1])],'Polygon'),
 feat('Olisipo-Bracara road',c([(140,0),(183,43),(260,227),(272,270),(287,376),(291,440),(283,520),(273,570),(245,614),(218,650),(0,955)])),feat('street, north',c([(265,227),(430,234),(540,253),(601,258),(696,276)])),feat('street, forum to the west wall',c([(481,374),(662,369)])),feat('aqueduct, probable',c([(823,368),(1011,515),(1082,625),(1113,636)]))]},open('mantas.geojson','w'),indent=1)
