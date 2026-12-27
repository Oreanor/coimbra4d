import xml.etree.ElementTree as ET,glob,json,math,sys,collections
sys.stdout.reconfigure(encoding='utf8')
LNG0,LAT0=-8.4257,40.2091; C=40075016.7*math.cos(math.radians(LAT0)); my=lambda a:0.5-math.log(math.tan(math.pi/4+math.radians(a)/2))/(2*math.pi)
xy=lambda lo,la:(round((lo-LNG0)/360*C,1),round((my(la)-my(LAT0))*C,1))
N={};W={};R={};P={}
for f in glob.glob('osm/*.xml'):
    for e in ET.parse(f).getroot():
        t={k.get('k'):k.get('v') for k in e.findall('tag')}
        if e.tag=='node':
            N[e.get('id')]=xy(float(e.get('lon')),float(e.get('lat')))
            if t: P[e.get('id')]=(t,e.get('timestamp')[:10],int(e.get('version')))
        elif e.tag=='way': W[e.get('id')]=(t,[n.get('ref') for n in e.findall('nd')],e.get('timestamp')[:10],int(e.get('version')))
        elif e.tag=='relation': R[e.get('id')]=(t,[(m.get('type'),m.get('ref'),m.get('role')) for m in e.findall('member')],e.get('timestamp')[:10],int(e.get('version')))
json.dump({'N':N,'W':W,'R':R,'P':P},open('osm.json','w',encoding='utf8'))
b=[(i,w) for i,w in W.items() if 'building' in w[0] or 'building:part' in w[0]]
print('nodes',len(N),'ways',len(W),'buildings',len(b))
print('last edit of buildings by year',sorted(collections.Counter(w[2][:4] for _,w in b).items()))
print('levels',sum('building:levels' in w[0] for _,w in b),'height',sum('height' in w[0] for _,w in b),'start_date',sum('start_date' in w[0] for _,w in b))
print('newest ids (created):',max(int(i) for i,_ in b))
al=[w for w in W.values()]; print('all ways last edit',sorted(collections.Counter(w[2][:4] for w in al).items())); print('latest',max(w[2] for w in al))
