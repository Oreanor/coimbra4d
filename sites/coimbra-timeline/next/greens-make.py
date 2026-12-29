# Writes data/greens.json anew from the traced plans (t16, t11), today's map (today-green.json) and what was read off the others by hand. python -I make.py out.json
import json, math, sys
from collections import Counter
J=lambda f: json.load(open(f,encoding='utf8'))
S={
 '34':'town plan of 1934 by J. Baptista Lopes, 1:1000, sheet 16 (library/coimbra/plans/images/alta/1934-town-plan-sheet-16-river-and-park-alta-422.jpg, laid on 8 corners, 6 m off): the trees as drawn; which kinds they were is a guess',
 '34b':'town plan of 1934 by J. Baptista Lopes, 1:1000, sheet 11 (library/coimbra/plans/images/coimbra/1934-town-plan-sheet-11-coimbra-47.png, 5 m off): the trees as drawn; which kinds they were is a guess',
 '84':'A. A. da Costa Simões, plan of the slope and the gardens under the hospitals, 1:1000, 1884 (library/coimbra/plans/images/coimbra/c1870-1884-costa-simoes-slope-and-gardens-plan-coimbra-450.jpg, 1 m off)',
 '80':'plan of the whole town with its trees, about 1880 (library/coimbra/plans/images/portugal/c1870-1930-plan-of-coimbra-photographed-portugal-591.jpg, 3 m off)',
 '75':'plan of the Botanic Garden with the closes of S. Bento and the Ursulines, about 1875 (library/coimbra/plans/images/coimbra/c1850-1900-botanical-garden-plan-coimbra-253.jpg, some 10 m off)',
 '67':'A. M. Simões de Castro, Guia historico do viajante em Coimbra (1867)',
 '86':'A. C. Borges de Figueiredo, Coimbra antiga e moderna (1886)',
 'un':'University of Coimbra, Alta and Sofia, UNESCO nomination (2012), book 1',
 'uc':'uc.pt/en/botanicgarden/the-garden',
 'cal':'M. Calmeiro, on the avenues and parks of Coimbra (2021)',
 'osm':"today's map (OpenStreetMap, by the tiles of OpenFreeMap); the kinds are a guess",
 'chp':'Plano de Gestão Florestal da Mata Nacional do Choupal (ICNF): planted from 1791, 79 ha',
}
out=[]
def put(id,kind,species,frm,to,trust,source,**k):
    e={'id':id,'kind':kind}
    for q in('ring','line','streets','sides','at'):
        if k.get(q) is not None: e[q]=k[q]
    e['species']=[[a,b] for a,b in species.items()] if isinstance(species,dict) else species
    for q in('spacing','size','turn','share','onSquare'):
        if k.get(q) is not None: e[q]=k[q]
    e['from']=frm
    if to: e['to']=to
    e['trust']=trust; e['source']=source; out.append(e)
def area(r): return abs(sum(r[i-1][0]*r[i][1]-r[i][0]*r[i-1][1] for i in range(len(r))))/2
def mid(r): return sum(p[0] for p in r)/len(r), sum(p[1] for p in r)/len(r)
def inside(p,r):
    c=False
    for i in range(len(r)):
        a,b=r[i-1],r[i]
        if (a[1]>p[1])!=(b[1]>p[1]) and p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]: c=not c
    return c
def thin(r,most):
    if r[0]==r[-1]: r=r[:-1]
    if len(r)<5: return r
    def cut(a,b):
        ax,ay=r[a]; bx,by=r[b%len(r)]; dx,dy=bx-ax,by-ay; l=math.hypot(dx,dy) or 1; best=most; at=-1
        for i in range(a+1,b):
            d=abs((r[i][0]-ax)*dy-(r[i][1]-ay)*dx)/l
            if d>best: best=d; at=i
        return cut(a,at)+cut(at,b) if at>0 else [a]
    far=max(range(len(r)),key=lambda i:math.hypot(r[i][0]-r[0][0],r[i][1]-r[0][1])); return [r[i] for i in cut(0,far)+cut(far,len(r))]
whole=lambda r:[[round(x),round(z)] for x,z in r]
circle=lambda x,z,r,n=16,shut=False:[[round(x+math.cos(i/n*6.28318)*r,1),round(z+math.sin(i/n*6.28318)*r,1)] for i in range(n+(1 if shut else 0))]

# ── the kinds that stand together ──
ORCHARD={'olive':5,'orange':3,'cherry':3}; OLIVES={'olive':9,'cherry':1}
CLOSE={'olive':5,'orange':3,'cherry':2,'evergreenOak':1,'cypress':0.4}
PARK={'plane':3,'lime':4,'cedar':2,'cherry':2,'palm':0.6,'oak':1}
OLDPARK={'evergreenOak':5,'lime':2,'oak':3,'cedar':1,'ash':1,'plane':1}   # (the evergreen ones stand for its old laurels)
BOTANIC={'evergreenOak':3,'oak':3,'eucalyptus':2,'cedar':2,'pine':1,'lime':1,'ash':2,'strawberryTree':2,'palm':0.3}
BANK={'poplar':4,'willow':4,'ash':2,'candlePoplar':2}
WOOD26={'eucalyptus':5,'pine':4,'oak':4,'evergreenOak':3,'strawberryTree':3}
YARDS={'orange':4,'olive':2,'cherry':3,'lime':0.6,'palm':0.4,'cedar':0.4}

# ── today's woods, scrub, parks and orchards ──
T=1955  # (what is of our own day is dated so in all the base)
green=J('today-green.json'); n=Counter(); choupal=[]; lagrimas=[]; penedo=[]; santacruz=[]
for f in green:
    if f['type']!=3 or f['layer'] not in('landcover','landuse'): continue
    c,s=f['props'].get('class'),f['props'].get('subclass') or ''
    if not f['rings'] or len(f['rings'][0])<4: continue
    r=f['rings'][0]; a=area(r); x,z=mid(r)
    if math.hypot(x,z)>3450: continue
    r=whole(thin(r,2.5 if a<20000 else 4))
    if len(r)<3: continue
    if c=='wood':
        if a<250: continue
        if x<-1180 and -1700<z<-700: choupal.append(r); continue
        if -1000<x<-600 and 1050<z<1550: lagrimas.append(r); continue
        n['wood']+=1; low=False
        put(f'osm-wood-{n["wood"]}','wood',WOOD26,T,None,'known',S['osm'],ring=r,spacing=8.6,share=0.8)
    elif s=='scrub':
        if a<900: continue
        n['scrub']+=1; put(f'osm-scrub-{n["scrub"]}','scrub',{'strawberryTree':4,'evergreenOak':3,'oak':3,'olive':2,'pine':1},T,None,'known',S['osm'],ring=r,spacing=11,share=0.42,size=0.72)
    elif s in('park','garden','village_green','shrubbery'):
        if a<(1500 if s=='garden' else 400): continue
        if s=='park' and 560<x<950 and -240<z<110: santacruz.append(r); continue
        if s=='park' and 760<x<1070 and 290<z<570: penedo.append(r); continue
        n['park']+=1; big=s=='park'
        put(f'osm-{s.replace("_","-")}-{n["park"]}','garden',PARK if big else {'cherry':3,'lime':2,'olive':2,'cedar':1,'cypress':1,'orange':1,'phillyrea':3},T,None,'known',S['osm'],ring=r,spacing=11 if big else 7,share=0.62 if big else 0.5,size=0.8 if big else 0.7)
    elif c=='wetland' and a>800:
        n['wetland']+=1; put(f'osm-wetland-{n["wetland"]}','marsh',{'reed':12,'willow':1},T,None,'known',S['osm'],ring=r,spacing=2.6,share=0.5)
    elif s=='orchard':
        n['orchard']+=1; put(f'osm-orchard-{n["orchard"]}','orchard',ORCHARD,T,None,'known',S['osm'],ring=r,spacing=7,turn=round((x*7+z*3)%90),share=0.85)
    elif c=='cemetery' and a>1500:
        old=x<-300 and z<-800; n['cemetery']+=1
        put('conchada-cemetery' if old else f'osm-cemetery-{n["cemetery"]}','garden',{'cypress':6,'cedar':1},1860 if old else T,None,'known' if old else 'guess',("the town's burial ground from 1860; " if old else '')+S['osm'],ring=r,spacing=9,share=0.3,size=0.9)
print(n,'choupal',len(choupal),'lagrimas',len(lagrimas),'penedo',len(penedo),'santa cruz',len(santacruz))

# ── the Choupal ──
for k,r in enumerate(choupal):
    if area(r)<1500: continue
    put(f'choupal-1791-{k+1}','wood',{'poplar':6,'willow':3,'ash':2,'candlePoplar':1},1791,1866,'known',S['chp']+"; its outline is today's",ring=r,spacing=8.6,share=0.8)
    put(f'choupal-1866-{k+1}','wood',{'poplar':5,'willow':2,'ash':2,'eucalyptus':1.5,'plane':1.5,'evergreenOak':1,'candlePoplar':1},1866,1900,'known',S['chp']+'; '+S['86']+', pp. 350-351, names its kinds',ring=r,spacing=10,share=0.8)
    put(f'choupal-1900-{k+1}','wood',{'eucalyptus':4,'plane':3,'poplar':3,'ash':1,'evergreenOak':1.5,'willow':0.7},1900,T,'known',S['chp']+': great eucalypts, poplars and planes ruled it till the river was put in order',ring=r,spacing=10,share=0.8)
    put(f'choupal-{k+1}','wood',{'plane':3,'oak':3,'evergreenOak':3,'ash':2,'poplar':1.5,'eucalyptus':1.2},T,None,'known',S['chp']+': planes, maples, ash and laurel follow the eucalypts (the oak stands for the maples, the evergreen for the laurels)',ring=r,spacing=10,share=0.8)
# ── Quinta das Lágrimas ──
put('lagrimas-spring-1326','grove',{'evergreenOak':3,'cypress':2,'oak':1,'ash':1},1326,1810,'guess','the spring and its trees, in all that is told of the farm since Camões; where they stood is a guess',ring=circle(-838,1352,38),spacing=8)
for k,r in enumerate(lagrimas):
    if area(r)<600: continue
    put(f'lagrimas-wood-1810-{k+1}','wood',{'evergreenOak':4,'cedar':3,'oak':2,'lime':1,'strawberryTree':2},1810,1860,'known',"the wood of the Quinta das Lágrimas, planted in the 19th century (its cedars and sequoias from about 1810); its outline is today's",ring=r,spacing=8,share=0.82)
    put(f'lagrimas-wood-{k+1}','wood',{'evergreenOak':4,'cedar':3,'oak':2,'eucalyptus':1,'lime':1,'strawberryTree':2},1860,None,'known',"the wood of the Quinta das Lágrimas, planted in the 19th century (its cedars and sequoias from about 1810); its outline is today's",ring=r,spacing=8,share=0.82)
# ── Penedo da Saudade ──
for k,r in enumerate(penedo):
    put(f'penedo-da-saudade-1840-{k+1}','grove',{'pine':3,'olive':3,'cypress':1,'evergreenOak':2},1840,1920,'restored',S['67']+", p. 120: the students' walk and its trees; its outline is today's, the kinds are a guess",ring=r,spacing=12,share=0.6)
    put(f'penedo-da-saudade-{k+1}','garden',{'cedar':3,'cypress':3,'lime':3,'cherry':1,'pine':2,'evergreenOak':1},1920,None,'known',S['cal']+': bought in 1890, laid out as the quarter was built; '+S['osm'],ring=r,spacing=8.5,share=0.75)
put('penedo-da-meditacao-1800','grove',{'pine':3,'olive':3,'evergreenOak':2},1800,None,'restored',S['67']+", p. 135: over the valley of Coselhas, among olives and pines; its size is a guess",ring=circle(1383,-1505,46),spacing=9,share=0.7)

# ── the closes of convents and colleges ──
CERCA=[[69,287],[136,258],[213,246],[223,237],[272,289],[300,320],[318,335],[322,425],[285,445],[233,447],[200,454],[204,534],[200,592],[136,590],[112,571],[126,559],[128,554],[116,507],[63,401],[33,381],[4,398],[-134,304],[-125,293],[-107,312],[-55,317],[-27,314]]
FORMAL=[[300,300],[322,247],[338,241],[445,279],[506,561],[395,578],[372,500],[334,466],[322,425],[318,335]]
put('sao-bento-close-1576','grove',CLOSE,1576,1868,'restored','the close of the college of S. Bento, to the Rua da Alegria; '+S['75']+', '+S['80']+': scattered trees all over it; what they were is a guess',ring=CERCA,spacing=11.5,share=0.62)
put('sao-bento-upper-1576','orchard',ORCHARD,1576,1774,'guess','the part of the close that the Benedictines gave to the university for its garden in 1773-74: that it was an orchard is a guess',ring=FORMAL,spacing=9,turn=75,share=0.7)
put('ursulinas-close-1603','orchard',OLIVES,1603,1925,'restored','the close of the Marianos, from 1851 of the Ursulines; '+S['75']+' names it; its trees by the plan of 1934',ring=[[210,470],[285,455],[330,480],[358,540],[348,640],[300,662],[243,635],[206,590]],spacing=9,turn=12,share=0.66)
put('seminary-close-1765','orchard',OLIVES,1765,1925,'restored','the close of the seminary down to the Beira road; its trees by the plan of 1934',ring=[[345,700],[388,800],[408,900],[345,990],[300,880],[250,800],[205,730],[240,672],[300,690]],spacing=10,turn=62,share=0.66)
put('santa-ana-close-1610','grove',CLOSE,1610,1893,'known','plan of 1874 of the convent and its grounds (library/coimbra/plans/images/coimbra/1873-1874-convent-of-santa-ana-and-grounds-coimbra-304.jpg): trees strewn all over; the ring is read off by eye',ring=[[545,430],[650,395],[760,420],[800,520],[640,600],[548,560]],spacing=16,share=0.75)
put('santa-clara-nova-close-1677','orchard',ORCHARD,1677,1930,'guess','the walled close behind the convent on its hill: that it held an orchard and olives is a guess',ring=[[-1075,600],[-1180,560],[-1262,680],[-1200,800],[-1050,800],[-1040,700]],spacing=9,turn=20,share=0.7)
put('sao-francisco-close-1609','orchard',ORCHARD,1609,1888,'guess','the close of the convent of S. Francisco: a guess',ring=[[-905,560],[-960,520],[-1010,575],[-965,640],[-925,625]],spacing=8,turn=35,share=0.75)
put('sofia-closes-1560','orchard',CLOSE,1560,1890,'restored',"the closes of the colleges of the Sofia up the hill, on the plans of 1845 and "+S['80']+'; what grew there is a guess',ring=[[-395,-470],[-325,-540],[-290,-690],[-400,-770],[-500,-650],[-462,-540]],spacing=9,turn=50,share=0.66)
put('celas-close-1213','orchard',ORCHARD,1213,1900,'guess',"the close of the nuns of Celas; where it ended is a guess",ring=[[1062,-770],[1000,-690],[1016,-600],[1095,-615],[1118,-700]],spacing=9,turn=30,share=0.7)
put('olivais-1217','orchard',OLIVES,1217,1910,'guess',"Santo António dos Olivais has its name of the olive groves round it; how far they went is a guess",ring=circle(1640,-815,135,14),spacing=9,turn=15,share=0.8)
# ── Santa Cruz: the farm, the garden of the Sereia, the Horta, the slope of the Jesuits ──
put('santa-cruz-orchard-1540','orchard',{'orange':5,'cherry':3,'olive':2},1540,1889,'restored',S['80']+': rows of trees along the valley of the farm; the oranges of Santa Cruz are in all the guides',ring=[[150,-262],[230,-272],[330,-240],[430,-165],[450,-110],[400,-95],[330,-150],[290,-185],[220,-225]],spacing=9,turn=35,share=0.7)
put('santa-cruz-olives-1540','orchard',OLIVES,1540,1895,'known',S['80']+': a close grove of small trees in rows',ring=[[415,-400],[520,-400],[535,-280],[445,-272],[425,-330]],spacing=8,turn=8,share=0.9)
WALKS=[[470,-92],[560,-80],[565,-20],[478,-8]]
put('santa-cruz-walks-1730','grove',{'evergreenOak':4,'oak':2,'lime':2,'ash':1},1730,1889,'restored',S['67']+', pp. 247-249: wide walks roofed over by their trees, before the farm was cut up for the new quarter in 1889; where they ran is a guess',ring=WALKS,spacing=8,share=0.85)
for k,r in enumerate(santacruz):
    if area(r)<2000: continue
    put(f'sereia-1730-{k+1}','wood',OLDPARK,1730,None,'known',S['67']+', pp. 247-249: laurels hundreds of years old, walks, the lake; laid out under D. Gaspar da Encarnação, 1723-52; the park of the town from 1885; its outline is today\'s',ring=r,spacing=7.6,share=0.86)
LAKE=(717,-38)
put('sereia-lake-1730','open',{},1730,None,'known',S['34b']+': the round lake',ring=circle(*LAKE,25))
put('sereia-lake-hedge-1730','row',{'cypress':1},1730,1950,'known',S['67']+', p. 248: high clipped walls of cedar all round the lake',line=circle(*LAKE,22.5,24,True),spacing=2.1,size=0.42,share=1)
put('sereia-stairs-1730','open',{},1730,None,'known',S['34b']+': the way in with its towers, the cascade and the stairs',ring=[[572,-60],[640,-52],[660,-42],[658,-22],[572,-26]])
put('sereia-football-1920','open',{},1920,None,'known',S['34b']+': the football ground',ring=[[697,-128],[800,-170],[815,-112],[704,-88]])
MATA_W=[[47,-229],[85,-233],[127,-226],[172,-217],[189,-203],[238,-175],[264,-136],[275,-125],[251,-133],[227,-157],[188,-188],[156,-186],[156,-162],[117,-165],[83,-157],[43,-167],[34,-170],[43,-204]]
MATA_E=[[204,-131],[212,-138],[238,-117],[277,-100],[285,-78],[301,-57],[312,-17],[306,-25],[285,-62],[262,-62],[269,-31],[254,-62],[238,-91],[209,-120]]
MATA_T=[[333,-38],[354,-52],[351,-15],[338,40],[332,38],[330,1]]
HORTA=[[172,-217],[200,-214],[240,-192],[290,-155],[318,-130],[302,-104],[275,-125],[264,-136],[238,-175],[189,-203]]
SLOPE=[[40,-240],[127,-232],[200,-216],[260,-182],[318,-130],[356,-50],[342,40],[330,42],[310,-15],[268,-28],[236,-88],[200,-125],[150,-160],[34,-164]]
put('jesuits-close-1547','grove',CLOSE,1547,1835,'guess','the close of the Jesuits under their colleges; what stood there before the plan of 1884 is a guess',ring=SLOPE,spacing=10,share=0.62)
put('jesuits-slope-1835','grove',{'evergreenOak':2,'oak':2,'olive':2,'lime':1,'cherry':1},1835,1945,'known',S['84']+': single trees between the strips of the wood',ring=SLOPE,spacing=13,share=0.4)
for i,r in enumerate((MATA_W,MATA_E,MATA_T)): put(f'jesuits-wood-1835-{i+1}','wood',{'evergreenOak':4,'oak':3,'lime':1,'ash':1,'strawberryTree':2,'cypress':0.5},1835,1945,'known',S['84']+': the wood in strips between its walks (Mata dos Jesuítas); '+S['86']+', pp. 296-297',ring=r,spacing=7,share=0.88)
put('hospital-garden-1835','open',{},1835,1892,'known',S['84']+': the kitchen garden of the hospital',ring=HORTA)
put('hospital-garden-fruit-1835','row',{'cherry':2,'orange':2},1835,1892,'known',S['84'],line=[[238,-183],[262,-168],[293,-133]],spacing=6)
put('hospital-garden-cypress-1835','row',{'cypress':1},1835,1892,'known',S['84']+': tall slim trees, taken for cypresses',line=[[206,-196],[240,-168],[268,-138],[300,-110]],spacing=9,share=0.8)
put('hospital-slope','grove',{'lime':2,'evergreenOak':3,'ash':2,'cedar':1,'plane':1},T,None,'guess','the slope is still green between the houses of the avenue and the university; how thick is a guess',ring=SLOPE,spacing=9,share=0.6,size=0.8)
put('horta-rows-1850','row',{'plane':2,'lime':2,'ash':1},1850,1907,'known',S['84']+': rows of trees round the Horta de Santa Cruz, the market ground from 1867',line=[[-25,-294],[-88,-285],[-144,-270],[-141,-246],[-109,-250]],spacing=8.5,size=0.65)
for i,z in enumerate((-258,-253)): put(f'horta-walk-1850-{i+1}','row',{'plane':2,'lime':2},1850,1907,'known',S['84']+': the walk on its south side',line=[[-83,z],[-15,z-10]],spacing=7.5,size=0.65)
put('manga-oranges-1533','trees',{'orange':1},1533,None,'restored',S['84']+': four beds edged with box; that oranges stood at their corners is told of the garden',at=[[-199.5,-255],[-168.5,-259.5],[-195.5,-220],[-164.5,-224.5],[-183.5,-258.5],[-179.5,-221]])

# ── the Botanic Garden ──
put('botanico-formal-1774','garden',{'cherry':3,'cedar':2,'lime':2,'orange':2,'evergreenOak':1,'phillyrea':3},1774,1800,'restored',S['un']+', pp. 40-55; plans of 1795 and 1807: terraces with beds; what trees is a guess; three years old in 1777',ring=FORMAL,spacing=12,share=0.35,size=0.32)
put('botanico-formal-1800','garden',{'cherry':3,'cedar':2,'lime':2,'orange':2,'evergreenOak':1,'phillyrea':3},1800,1855,'restored',S['un']+', pp. 40-55; plans of 1795 and 1807: terraces with beds; what trees is a guess',ring=FORMAL,spacing=12,share=0.35,size=0.7)
put('botanico-formal-1855','garden',{'cedar':3,'palm':2.5,'lime':2,'cherry':2,'orange':1,'eucalyptus':1,'phillyrea':3},1855,None,'known',S['67']+', pp. 109-112; '+S['86']+', pp. 306-308: araucarias, palms, cedars of Lebanon, tulip trees; photograph of 1877 (library/coimbra/photos/images/coimbra/1877-botanical-garden-in-1877-coimbra-298.jpg)',ring=FORMAL,spacing=11,share=0.5,size=0.85)
put('botanico-square-1790','open',{},1790,None,'known',S['uc']+': the central square with its pool, done in 1791; '+S['34'],ring=[[312,340],[394,325],[409,413],[327,428]])
put('botanico-north-grove-1860','grove',{'cedar':3,'palm':3,'plane':1,'lime':2,'eucalyptus':1,'oak':1},1860,None,'known',S['75']+': a grove in rows between the glasshouse and the aqueduct',ring=[[312,268],[330,244],[398,264],[392,292],[308,292]],spacing=7.6,share=0.85)
put('botanico-shrubbery-1860','wood',{'evergreenOak':3,'lime':3,'cedar':1,'oak':1,'ash':1},1860,None,'known',S['75'],ring=[[362,452],[381,446],[414,580],[392,583],[376,520]],spacing=7,share=0.88)
for i,d in enumerate((0,7.5)): put(f'botanico-lime-avenue-1850-{i+1}','row',{'lime':1},1850,None,'known',S['uc']+': the avenue of limes to the gate of the Ursulines; '+S['75']+'; a card of 1902',line=[[384+d,436-d*0.25],[418+d,574-d*0.25]],spacing=8,size=0.95)
put('botanico-south-end-1850','grove',{'lime':1,'plane':1},1850,None,'known',S['75']+': four rows of trees at the end by the seminary',ring=[[492,532],[430,578],[436,590],[503,556]],spacing=8,share=0.95)
for i,(a,b,c,e) in enumerate(((424,300,476,516),(436,297,488,513),(412,304,462,512))): put(f'botanico-terrace-hedge-1791-{i+1}','hedge',{'box':1},1791,None,'restored','the beds of the upper terraces edged with clipped box, on the plans of 1807 and 1875',line=[[a,b],[c,e]],spacing=1.42,share=0.94)
put('botanico-close-1868','grove',{'olive':3,'cherry':2,'oak':2,'eucalyptus':2,'cedar':1,'pine':1,'orange':1},1868,1892,'known',S['75']+' and '+S['80']+': the close, now of the garden, with single trees; '+S['67']+', p. 112, on trials with forest trees; which kinds is a guess',ring=CERCA,spacing=11.5,share=0.62,size=0.8)
put('botanico-nursery-1868','wood',{'pine':2,'oak':2,'eucalyptus':2,'cedar':2,'ash':1},1868,1892,'known',S['75']+': a close plantation in rows west of S. Bento',ring=[[217,240],[250,284],[237,303],[170,303],[126,287],[140,264]],spacing=6,share=0.9,size=0.5)
for i,(a,b,c,e) in enumerate(((242,349,112,408),(244,355,115,415))): put(f'botanico-lane-1868-{i+1}','row',{'plane':1,'ash':1,'lime':1},1868,1892,'known',S['75']+': the lane down the valley between two rows',line=[[a,b],[c,e]],spacing=9,size=0.7)
put('alegria-oranges-1576','orchard',{'orange':1},1576,1900,'known',S['75']+' and '+S['80']+': a close orchard in rows by the Rua da Alegria; that they were oranges is a guess',ring=[[7,423],[40,407],[88,492],[52,512]],spacing=5,turn=61,share=0.92)
put('botanico-wood','wood',BOTANIC,T,None,'known',S['uc']+': some two thirds of its 13 ha are wood; its outline is that of today\'s map',ring=CERCA,spacing=8.2,share=0.8)
put('botanico-wood-lawn','garden',{'cedar':1,'palm':1,'cherry':1,'oak':1},T,None,'restored','plan of about 1940 (library/coimbra/plans/images/coimbra/c1880-1950-botanical-garden-plan-coimbra-299.jpg): the open part of the valley',ring=[[172,300],[240,286],[290,296],[262,318],[186,328]],spacing=13,share=0.4,size=0.7)
put('botanico-bamboo-1890','wood',{'bamboo':1},1890,None,'known',S['uc']+': the thicket of bamboo in the valley',ring=[[176,338],[196,328],[214,334],[204,348],[182,352]],spacing=3.4,share=0.8)

# ── 1934: every tree of the plan ──
A,B=1925,T
def kindOf34(x,z,big):
    if -62<x<30 and 115<z<250: return ('grove',{'lime':2,'cedar':1,'palm':1,'orange':3},0.55,'university-court')
    if x<-100 and z>640: return ('wood',BANK,0.95,'left-bank')
    if x<130 and z>625: return ('wood',BANK,0.95,'right-bank')
    if x<10 and z>280: return ('grove',{'plane':1},0.8,'city-park-planes')
    if z<298: return ('grove',{'lime':3,'cedar':2,'plane':2,'palm':1,'eucalyptus':1},0.9,'botanic-north')
    if x>362 and z<620: return ('wood',{'lime':4,'evergreenOak':2,'cedar':1,'oak':1},0.95,'botanic-limes')
    if z<620: return ('wood',BOTANIC,0.95,'botanic-wood')
    return ('grove',{'oak':2,'poplar':2,'ash':2,'eucalyptus':1},0.9,'slope')
n=Counter()
for q in J('t16-rings.json'):
    r=q['ring']; x,z=mid(r); xs=[p[0] for p in r]; zs=[p[1] for p in r]
    if min(zs)<140 and x<-60: continue
    k,sp,size,name=kindOf34((min(xs)+max(xs))/2,(min(zs)+max(zs))/2,q['area']>3000); n[name]+=1
    keep=name in('city-park-planes','botanic-limes','botanic-north')
    put(f'1934-{name}-{n[name]}',k,sp,A,None if name=='city-park-planes' else B,'known',S['34'],ring=r,spacing=9 if name=='city-park-planes' else 7.4,share=0.92,size=size)
for q in J('t11-rings.json'):
    r=q['ring']; xs=[p[0] for p in r]; zs=[p[1] for p in r]; x,z=(min(xs)+max(xs))/2,(min(zs)+max(zs))/2
    if inside((x,z),santacruz[0]) or any(inside(tuple(mid(r)),t) for t in santacruz): continue
    obs=1000<x<1160 and 40<z<160; name='observatory' if obs else 'celas-valley' if z<-300 else 'cumeada'; n[name]+=1
    put(f'1934-{name}-{n[name]}','wood' if q['area']>500 else 'grove',{'pine':3,'cedar':2,'eucalyptus':2,'evergreenOak':2} if obs else {'oak':3,'ash':2,'poplar':2,'willow':1},A,B,'known',S['34b'],ring=r,spacing=7.4,share=0.92)
PARKRING=[[-300,280],[4,540],[-112,630],[-262,345]]
def spotOf34(x,z):
    if inside((x,z),PARKRING): return 'city-park',PARK,0.62
    if x<-255 and z<300: return 'portagem',{'plane':1},0.6
    if -62<x<30 and 115<z<250: return 'university-court',{'orange':2,'lime':1},0.5
    if 312<x<410 and 325<z<430: return 'botanic-square',{'phillyrea':3,'orange':1,'palm':0.2},0.7
    if x>-40 and 765<z<1200 and x<245 and x<(z-560)*0.42: return 'river-orchard',{'orange':1},1
    if x<-150 and z>430: return 'left-bank',{'olive':3,'poplar':2,'cherry':2,'orange':2},0.95
    if z>560 and x<(z-560)*0.42+80: return 'river-bank',{'candlePoplar':2,'willow':3,'poplar':2},0.8
    if x<230 and z<430: return 'yards',YARDS,0.8
    if z<330: return 'arches',{'lime':3,'cedar':1,'cherry':2,'palm':1},0.7
    return 'closes',{'olive':6,'cherry':2,'orange':2,'oak':1,'cypress':0.5},0.95
tx,tz,fx,fy,re,ii=J('t16-fit.json'); q0=re*re+ii*ii; spots={}
for x,z,s in J('t16.json')['trees']:
    px=fx+(re*(x-tx)+ii*(z-tz))/q0; py=fy+(re*(z-tz)-ii*(x-tx))/q0
    if not(46<px<1216 and 138<py<1606): continue
    name,sp,size=spotOf34(x,z); spots.setdefault((name,'34'),(sp,size,[]))[2].append([round(x,1),round(z,1)])
tx,tz,fx,fy,re,ii=J('t11-fit.json'); q0=re*re+ii*ii
for x,z,s in J('t11.json')['trees']:
    px=fx+(re*(x-tx)+ii*(z-tz))/q0; py=fy+(re*(z-tz)-ii*(x-tx))/q0
    if px<48 and py>800 or px>880 or py>1160: continue
    if any(inside((x,z),t) for t in santacruz): continue
    square=470<x<560 and -100<z<0; name='praca-da-republica' if square else 'celas-valley' if z<-560 or z<-480 and x<1000 else 'santa-cruz-quarter' if x<760 else 'cumeada'
    sp={'plane':1} if square else {'olive':4,'oak':2,'cherry':2,'orange':1} if name=='celas-valley' else {'lime':4,'plane':1,'cherry':2,'orange':1,'olive':1} if name=='santa-cruz-quarter' else {'olive':4,'cherry':3,'orange':2,'lime':1,'cypress':0.5}
    spots.setdefault((name,'34b'),(sp,0.7,[]))[2].append([round(x,1),round(z,1)])
for (name,src),(sp,size,at) in spots.items(): put(f'1934-{name}-trees'+('-11' if src=='34b' else ''),'trees',sp,A,B,'known',S[src],at=at,size=size)

# ── the court of the university: plan of 1873, south at the top. Align it with the Paço.
# Coordinates in the palace frame, as in lib/town/monuments/escolas.ts.
angle=math.radians(11.8)
def at(u,v):
    x,z=1.5+u,-48+v
    return [round(-18+math.cos(angle)*x+math.sin(angle)*z,1),round(234-math.sin(angle)*x+math.cos(angle)*z,1)]
COURT='plan of the garden in the courtyard, 1873 (library/coimbra/plans/images/coimbra/1873-garden-in-the-university-courtyard-coimbra-335.jpg); '+S['80']
quarters=((-1,-1),(1,-1),(1,1),(-1,1))
arc=math.asin(3/10.5)
corner=[(10.5*math.cos(t),10.5*math.sin(t)) for t in (arc+(math.pi/2-2*arc)*i/6 for i in range(7))]
for i,(a,b) in enumerate(quarters):
    line=corner+[(3,34.4),(19,34.4),(20,33.4),(20,3),corner[0]]
    put(f'court-hedge-1870-{i+1}','hedge',{'box':1},1870,1945,'known',COURT,line=[at(a*u,b*v) for u,v in line],spacing=1.28,share=1,size=1.05)
# The circles on sheet 16 of 1934 are displaced by several metres. Register the trees with
# the clipped beds, leaving the walks through the centre and the library steps unobstructed.
row=[(11.5,5.3),(17.9,5.3),(5.1,12.4),(11.5,12.4),(17.9,12.4),(5.1,18.6),(17.9,18.6),
     (5.1,25.0),(11.5,25.0),(17.9,25.0),(5.1,32.1),(11.5,32.1),(17.9,32.1)]
put('court-trees-1870','trees',{'orange':1},1870,1925,'restored',COURT+'; positions and kinds approximate',at=[at(a*u,b*v) for a,b in quarters for u,v in row+[(11.5,18.6)]]+[at(0,0)],size=0.74,onSquare=True)
for entry in out:
    if entry['id']=='1934-university-court-trees':
        entry.update(at=[at(a*u,b*v) for a,b in quarters for u,v in ((18.9,6.6),(18.9,13),(18.9,19.5),(18.9,26.1),(18.9,32.4),(5,11.3),(5,19.5),(5,26.1),(5,32.4))],
                     species=[['plane',3],['lime',1]],size=0.31,onSquare=True,to=1945,trust='restored',
                     source=S['34']+'; registered with the four beds of 1873; see gaps2-108 for the pruned trees')
central_tree=at(0,0)
pedro=[at(u,v) for u in (22.5,26.8) for v in (-14,-6,2,10,18,26,34,42)]
topiary=[at(a*u,b*v) for a,b in quarters for u,v in ((11.5,18.6),(11.5,28.9),(13.9,8))]

# ── avenues, the river side ──
put('beira-road-rows-1857','row',{'plane':2,'ash':1,'poplar':2},1857,1888,'known',S['80']+': the road along the river between two rows',streets=['estrada-da-beira-cais'],spacing=8,size=0.6)
put('river-triangle-1857','row',{'poplar':2,'willow':1,'ash':1},1857,1925,'known',S['80']+': a row round the tongue of land where the park was laid out later',line=[[-262,306],[-240,380],[-200,480],[-150,585]],spacing=8,size=0.7)
put('navarro-planes-1888','row',{'plane':1},1888,None,'known',S['cal']+': planted under Júlio Henriques, late 1880s',streets=['avenida-emidio-navarro','avenida-emidio-navarro-oeste'],spacing=9,size=0.75)
put('sa-da-bandeira-planes-1890','row',{'plane':1},1890,None,'known',S['cal']+'; planes there still, report of the municipal gardens, 2023',streets=['avenida-sa-da-bandeira-sul','avenida-sa-da-bandeira-norte'],spacing=9,size=0.72)
SQ=[[488,-86],[538,-88],[541,-22],[490,-20],[488,-86]]
put('praca-da-republica-planes-1955','row',{'plane':1},T,None,'known','planes round the square: report of the municipal gardens, 2023; '+S['34b'],line=SQ,spacing=8,size=0.8)
put('alameda-limes-1840','row',{'lime':3,'plane':1},1840,None,'known',S['75']+' and '+S['80']+': the alameda beside the garden between rows of trees; which kinds is a guess',streets=['alameda-do-jardim-botanico-1790','alameda-do-jardim-botanico'],spacing=8,size=0.85)
put('alameda-outer-row-1840','row',{'lime':3,'plane':1},1840,1925,'known',S['75']+': a second row on its east side',line=[[483,262],[516,460],[528,560]],spacing=8,size=0.85)
for i,d in enumerate((8,14)): put(f'arches-rows-1850-{i+1}','row',{'lime':2,'plane':1,'ash':1},1850,1925,'known',S['75']+': rows of trees along the aqueduct',line=[[round(308+0.464*d,1),round(191-0.886*d,1)],[round(400+0.464*d,1),round(239-0.886*d,1)]],spacing=8,size=0.8)
put('river-poplars-1850','row',{'candlePoplar':3,'poplar':1},1850,1925,'known','photograph over the Beira road and the river, about 1905 (library/coimbra/photos/images/books/c1895-1905-seroes-estrada-da-beira-and-mondego-books-130.jpg): slim trees in a row along the bank',line=[[-104,642],[-40,790],[30,960],[88,1165]],spacing=9,size=0.8)
put('river-oranges-1860','orchard',{'orange':1},1860,1925,'known','the same photograph: a great dark orchard in close rows on the river field; '+S['86']+' has orange groves all round the town; that these were oranges is a guess',ring=[[-8,800],[120,775],[236,1120],[104,1160],[40,960]],spacing=6.6,turn=68,share=0.92)
put('left-bank-poplars-1850','grove',{'poplar':4,'willow':3,'candlePoplar':2},1850,1925,'restored','photographs of 1858-65 over young poplars on the left bank (library/coimbra/photos/images/makers/c1855-1866-vam-anon-albumen-print-of-a-view-of-coimbra-portu-46257-makers-17.jpg); how far they went is a guess',ring=[[-420,470],[-388,460],[-300,690],[-150,1080],[-172,1096],[-318,760]],spacing=8,share=0.7,size=0.75)
BANK73=[[-489,163],[-571,75],[-645,-21],[-717,-119],[-787,-218],[-854,-321],[-919,-425],[-985,-529],[-1055,-629],[-1132,-721],[-1209,-814],[-1299,-894],[-1391,-971],[-1494,-1038]]
put('right-bank-poplars-1850','grove',{'poplar':8,'willow':3,'candlePoplar':1},1850,1885,'known','photographs from the railway bridge, November 1869 (library/coimbra/photos/images/portugal/1869-view-from-the-railway-bridge-portugal-778.jpg): a belt of poplars all along the bank below the town, before the quays and the railway branch of 1885; since when is a guess',ring=[[round(x+3*.707),round(z-3*.707)] for x,z in BANK73]+[[round(x+27*.707),round(z-27*.707)] for x,z in reversed(BANK73)],spacing=6,share=0.8,size=0.85)
LIMES=['rua-alexandre-herculano','rua-castro-matoso','rua-venancio-rodrigues','rua-lourenco-de-almeida-azevedo','avenida-marnoco-e-sousa','rua-dos-combatentes','avenida-afonso-henriques','rua-augusta','rua-doutor-henriques-seco','calcada-martim-de-freitas']
have={s['id']:s for s in J('C:/work/coimbra/data/streets.json')}
for i in LIMES+['alameda-do-jardim-botanico','estrada-da-beira-cais','avenida-emidio-navarro']: assert i in have,i
put('street-trees','row',{'lime':3,'plane':1,'cherry':2,'ash':1},T,None,'guess','the avenues of the quarters on the heights have trees in their pavements; '+S['34b']+' has them already in some; which streets and kinds is a guess',streets=LIMES,spacing=10,size=0.6,share=0.8)
wide=[s['id'] for s in have.values() if s['kind']=='street' and s['width']>=14 and (s.get('to') is None) and s['from']>=1942]
put('street-trees-wide','row',{'lime':2,'ash':2,'plane':2,'cherry':1},T,None,'guess',"a rule: today's wide avenues have a row on each pavement",streets=wide,spacing=11,size=0.6,share=0.72)
put('court-araucaria','trees',{'araucaria':1},1925,1945,'restored','Pátio das Escolas from the observatory, alta-380 and alta-92 (1942); dates bracket the model snapshots, height estimated against the tower',at=[central_tree],size=1,onSquare=True)
put('court-topiary','trees',{'orange':1},1925,1945,'restored','Trimmed shrubs in the formal beds of the university court, based on alta-279 and alta-380; kind and exact locations conjectural',at=topiary,size=0.56,onSquare=True)
put('court-sao-pedro','trees',{'lime':1},2012,None,'restored','BB Arquitectos and Gonçalo Byrne, Pátio das Escolas (2012), two short rows along São Pedro; spacing from the aerial view and walks, species approximate',at=pedro,size=0.32,onSquare=True)
ids=[e['id'] for e in out]; assert len(ids)==len(set(ids)),[k for k,v in Counter(ids).items() if v>1]
open(sys.argv[1],'w',encoding='utf8',newline='\n').write('[\n'+',\n'.join(json.dumps(e,ensure_ascii=False,separators=(', ',': ')) for e in out)+'\n]\n')
print(len(out),'entries',round(len(json.dumps(out))/1024),'KB; areas now',Counter(e['kind'] for e in out),'spots',{k[0]:len(v[2]) for k,v in spots.items()}, dict(n), 'wide', len(wide))
