import json,sys,numpy as np,math
from PIL import Image,ImageDraw
Image.MAX_IMAGE_PIXELS=None
S=sys.argv[1];D=json.load(open(S+'/dump.json'));R='C:/work/coimbra/sites/coimbra-timeline/'
g=json.load(open(R+'fit/goullart.json',encoding='utf-8'));im=Image.open(R+'library/owner-2026-12-25/goullart-1873/goullart-1873-mosaic.jpg').convert('RGB')
k=2;x0,z0,x1,z1=-700,-620,500,520;W,H=(x1-x0)*k,(z1-z0)*k
out=np.full((H,W,3),255,'uint8');src=np.asarray(im)
X,Z=np.meshgrid(np.arange(W)/k+x0,np.arange(H)/k+z0)
for s in g['sheets']:
    M=np.array(s['to_metres']).T;A=np.vstack([M,[0,0,1]]);I=np.linalg.inv(A)
    px=I[0,0]*X+I[0,1]*Z+I[0,2];py=I[1,0]*X+I[1,1]*Z+I[1,2]
    ok=(px>=s['x'][0])&(px<s['x'][1])&(py>=max(0,s['y'][0]))&(py<s['y'][1])&(px<src.shape[1]-1)&(py<src.shape[0]-1)
    out[ok]=src[py[ok].astype(int),px[ok].astype(int)]
o=Image.fromarray(out);o.save(S+'/g73-bare.png');d=ImageDraw.Draw(o);p=lambda q:((q[0]-x0)*k,(q[1]-z0)*k)
for h in D['y1873']['h']: d.polygon([p(q) for q in h['r']],outline=(220,0,0))
for w in D['y1873']['s']: d.line([p(q) for q in w['l']],fill=(0,90,255),width=2)
for m in D['y1873']['m']:
    a=math.radians(m['turn']);f=(math.sin(a),-math.cos(a));r=(-f[1],f[0]) ;w,dp=m['size'][:2]
    d.polygon([p((m['at'][0]+r[0]*u-f[0]*v,m['at'][1]+r[1]*u-f[1]*v)) for u,v in((-w/2,0),(w/2,0),(w/2,dp),(-w/2,dp))],outline=(0,140,0))
o.save(S+'/g73.png');w2,h2=W//2,H//2
for i,(a,b) in enumerate(((0,0),(1,0),(0,1),(1,1))): o.crop((a*w2,b*h2,(a+1)*w2,(b+1)*h2)).resize((1500,int(1500*h2/w2))).save(S+f'/g73-{i}.png')
