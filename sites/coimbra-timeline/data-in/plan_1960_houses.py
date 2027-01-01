# every house of today on the plan of 1960: is the place brown there, and does our data have it by then
import json,gzip,numpy as np
from PIL import Image,ImageDraw
M=np.array(json.load(open('sites/coimbra-timeline/data-in/plan-1960-fit.json'))); A=np.linalg.inv(M[:2]); im=Image.open('library/coimbra/plans/images/coimbra/1960-ascensao-town-plan-upper-town-coimbra-46.png').convert('RGB'); a=np.asarray(im).astype(int)
brown=((a[:,:,0]<215)&(a[:,:,0]-a[:,:,2]>28)&(a[:,:,0]>=a[:,:,1]-3))|(a.sum(2)<230)
D=json.loads(gzip.open('data/outlines.json.gz').read()); stood=D.get('stood',{}); mons=[m for m in json.load(open('data/monuments.json',encoding='utf8')) if (m.get('from') or -9e9)<=1960<(m.get('to') or 9e9)]
yes=[];no=[];n=0
for i,h in enumerate(D['houses']):
    f=h[3:]; r=np.array([(f[k]/10,f[k+1]/10) for k in range(0,len(f),2)]); q=(r-M[2])@A
    if q[:,0].min()<6 or q[:,1].min()<6 or q[:,0].max()>1033 or q[:,1].max()>773: continue
    m=Image.new('1',im.size); ImageDraw.Draw(m).polygon([tuple(p) for p in q],fill=1); k=np.asarray(m); area=k.sum()
    if area<25: continue
    n+=1; share=brown[k].mean(); ages=(D.get('ages') or [None]*len(D['houses']))[i]; since=ages[3] if ages and len(ages)>3 and ages[3] else 0
    there=h[0]<=1960 or 0<since<=1967 or (str(i) in stood and stood[str(i)][0]<=1960)
    c=r.mean(0).round().astype(int).tolist()
    if there and share<.35: no.append((round(float(share),2),i,h[0],since,int(area*.59),c))
    if not there and share>.65: yes.append((round(float(share),2),i,h[0],since,int(area*.59),c))
print('houses on the sheet',n); print('ours by 1960 but the sheet is bare:',len(no)); print(*sorted(no)[:45],sep='\n'); print('brown on the sheet but ours is later and nothing stood:',len(yes)); print(*sorted(yes,reverse=True)[:60],sep='\n')
