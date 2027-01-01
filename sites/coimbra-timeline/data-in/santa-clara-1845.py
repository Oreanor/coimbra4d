# Ticket 372. Houses by the Rossio of Santa Clara that the plan of 1845 (Baptista) already has, and a photograph of 1860 (portugal-592) shows: they stand in 1873 too.
# Writes `since` and `stood` in data/outlines.json.gz; run again, it changes nothing. Dossier: dossiers/faianca-de-vandelli.
import gzip, json, os
F=os.path.join(os.path.dirname(__file__),'../../../data/outlines.json.gz')
raw=gzip.open(F,'rb').read(); O=json.loads(raw)
PLACES=[(-693,697),(-694,689),(-695,680),(-687,654),(-679,652),(-696,653)]
def mid(h): r=h[3:]; x=r[0::2]; y=r[1::2]; return sum(x)/len(x)/10,sum(y)/len(y)/10
n=0
for p in PLACES:
    hit=[i for i,h in enumerate(O['houses']) if abs(mid(h)[0]-p[0])<1.2 and abs(mid(h)[1]-p[1])<1.2]
    assert len(hit)==1,(p,hit)
    i=hit[0]; a=O['ages'][i]
    if a[3]!=1845 or O['stood'].get(str(i))!=[1845,'plan']: a[3]=1845; O['stood'][str(i)]=[1845,'plan']; n+=1
    print(i,O['houses'][i][:2],a,O['stood'][str(i)])
if n:
    out=json.dumps(O,ensure_ascii=False,separators=(',',':')).encode()
    with open(F,'wb') as f: f.write(gzip.compress(out,9,mtime=0))
print('changed',n,'bytes',len(raw))
