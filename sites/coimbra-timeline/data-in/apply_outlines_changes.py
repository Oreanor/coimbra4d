# Puts outlines-changes.json and the ages into today's outlines: takes out what was pulled down, adds what is missing, sets the floors, and keeps the list of ages in step.
#   python -I apply_outlines_changes.py <outlines.json.gz> <new outlines.json.gz> <new house-ages.json> [--ages [--heights]]
# --ages also writes the likeliest year of house-ages.json in place of the old guess `built`, and its floors (a guess stays below 0) where the map has none.
# The ages and floors written are those got without the municipality's heights (house-ages-open.json), which carry no licence; --heights takes the others, once the town has said yes.
# Never writes over its input. Other lists by number (tall.json, house-heights.json, ...) and ages.py itself go by the old order: keep the old outlines beside them (outlines-base.json.gz), which ages.py then reads.
import json,gzip,sys,os,hashlib
sys.stdout.reconfigure(encoding='utf8'); HERE=os.path.dirname(os.path.abspath(__file__))+'/'; a=[v for v in sys.argv[1:] if v[:2]!='--']
if len(a)!=3 or os.path.abspath(a[0]) in map(os.path.abspath,a[1:]): sys.exit('three files, please, and the new ones not the old one')
load=lambda n:json.load(open(HERE+n,encoding='utf8')); d=json.loads(gzip.open(a[0]).read()); H=d['houses']; C=load('outlines-changes.json'); G=load('house-ages.json' if '--heights' in sys.argv else 'house-ages-open.json'); sha=lambda h:hashlib.sha1(json.dumps(h,separators=(',',':')).encode()).hexdigest()
if not sha(H)==C['houses_sha1']==G['houses_sha1']: sys.exit('these are not the outlines the lists were made for')
R=G['houses']; assert len(R)==len(H)
def middle(h): x,z=h[3::2],h[4::2]; return sum(x)/len(x)/10,sum(z)/len(z)/10
for r in C['remove']+C['floors']: x,z=middle(H[r['no']]); assert abs(x-r['at'][0])+abs(z-r['at'][1])<.3,r
for r in C['floors']: H[r['no']][1]=r['floors']; R[r['no']][5]=r['floors']
if '--ages' in sys.argv:
    free={} if '--heights' in sys.argv else G['floorsWithoutHeights']
    for i,(h,r) in enumerate(zip(H,R)): h[0]=r[2]; h[1]=h[1] if h[1]>0 else -free.get(str(i),r[5])
out={r['no'] for r in C['remove']}; keep=[i for i in range(len(H)) if i not in out]; to={i:k for k,i in enumerate(keep)}; H2=[H[i] for i in keep]; R2=[R[i] for i in keep]
for n in C['add']: H2.append([n['age'][2],n['floors'],d['zones'].index(n['zone']),*n['ring']]); R2.append(n['age'])
# last: the floors set by hand since (floors-by-hand.json), by the place of the house, for the order may have changed
byhand={}
for x,z,f,*_ in load('floors-by-hand.json')['houses']:
    k=[i for i,h in enumerate(H2) if abs(middle(h)[0]-x)<.2 and abs(middle(h)[1]-z)<.2]; assert len(k)==1,(x,z,k); H2[k[0]][1]=f; R2[k[0]][5]=abs(f); byhand[str(k[0])]=abs(f)
d['houses']=H2
# beside each house its age, for the filter and the choice of what stood when: [from (null: not known), to, grade, the oldest plan or photo with a house here or 0, INE's epoch or 0]
if '--ages' in sys.argv: d['ages']=[[None if r[0]==-9999 else r[0],r[1],r[3],r[7] or 0,r[8] or 0] for r in R2]; d['agesNote']='Ages: sites/coimbra-timeline/data-in/AGES.md. OpenStreetMap contributors, ODbL; INE, census 2011 and 2021, CC BY 4.0; Direcao-Geral do Territorio, air photos, CC BY 4.0'
move=lambda v:{str(to[int(i)]):x for i,x in v.items() if int(i) in to}
G.update(houses=R2,houses_sha1=sha(H2),named=move(G['named']),floorsWithoutHeights={**move(G['floorsWithoutHeights']),**{k:v for k,v in byhand.items() if k in move(G['floorsWithoutHeights'])}})
with open(a[1],'wb') as f: f.write(gzip.compress(json.dumps(d,ensure_ascii=False,separators=(',',':')).encode(),9,mtime=0))
json.dump(G,open(a[2],'w',encoding='utf8'),ensure_ascii=False,separators=(',',':')); print('taken out',len(out),'added',len(C['add']),'floors set',len(C['floors']),'by hand',len(byhand),'| houses',len(H),'->',len(H2),'| ages',len(R2))
