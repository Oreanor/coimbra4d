import json,sys,numpy as np,math
from PIL import Image,ImageDraw
S=sys.argv[1];D=json.load(open(S+'/dump.json'))['y1934'];R='C:/work/coimbra/sites/coimbra-timeline/';O=json.load(open(R+'data-in/old-plans.json',encoding='utf-8'))['sheets']
for n in('1934-alta','1934-16','1934-11'):
    s=O[n];im=Image.open(R+'images/'+s['file']).convert('RGB');M=np.vstack([np.array(s['matrix']),[0,0,1]]);I=np.linalg.inv(M);k=1500/im.size[0];o=im.resize((1500,int(im.size[1]*k)));d=ImageDraw.Draw(o)
    p=lambda q:tuple((I@[q[0],q[1],1])[:2]*k)
    for h in D['h']:d.polygon([p(q) for q in h['r']],outline=(0,90,255))
    for w in D['s']:d.line([p(q) for q in w['l']],fill=(0,170,0),width=2)
    for m in D['m']:
        a=math.radians(m['turn']);f=(math.sin(a),-math.cos(a));r=(-f[1],f[0]);w,dp=m['size'][:2]
        d.polygon([p((m['at'][0]+r[0]*u-f[0]*v,m['at'][1]+r[1]*u-f[1]*v)) for u,v in((-w/2,0),(w/2,0),(w/2,dp),(-w/2,dp))],outline=(200,0,200))
    o.save(f'{S}/o34-{n}.png');print(n,o.size)
