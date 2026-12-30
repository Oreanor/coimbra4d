import sys,glob,json,math,collections,xml.etree.ElementTree as ET
LNG0,LAT0=-8.4257,40.2091;C=40075016.7*math.cos(math.radians(LAT0));my=lambda a:0.5-math.log(math.tan(math.pi/4+math.radians(a)/2))/(2*math.pi)
deg=lambda lon,lat:(round((lon-LNG0)/360*C,1),round((my(lat)-my(LAT0))*C,1))
N={};out={};ways=[]
for f in sorted(glob.glob(sys.argv[1]+'/*.xml')):
    for _,e in ET.iterparse(f):
        if e.tag=='node':
            N[e.get('id')]=(float(e.get('lon')),float(e.get('lat')));t={x.get('k'):x.get('v') for x in e.findall('tag')}
            if 'addr:housenumber' in t: out['n'+e.get('id')]=dict(street=t.get('addr:street') or t.get('addr:place'),num=t['addr:housenumber'],at=deg(*N[e.get('id')]),kind='node',name=t.get('name'))
            e.clear()
        elif e.tag=='way':
            t={x.get('k'):x.get('v') for x in e.findall('tag')}
            if 'addr:housenumber' in t: ways.append((e.get('id'),[n.get('ref') for n in e.findall('nd')],t))
            e.clear()
for i,nd,t in ways:
    p=[deg(*N[n]) for n in nd if n in N]
    if p: out['w'+i]=dict(street=t.get('addr:street') or t.get('addr:place'),num=t['addr:housenumber'],at=(round(sum(a for a,_ in p)/len(p),1),round(sum(b for _,b in p)/len(p),1)),kind='way',ring=p,levels=t.get('building:levels'))
json.dump(out,open(sys.argv[2],'w',encoding='utf8'),ensure_ascii=False)
c=collections.Counter(v['street'] for v in out.values() if abs(v['at'][0])<420 and abs(v['at'][1])<420);print(len(out));print(c.most_common(70))
