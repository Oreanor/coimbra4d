# crown radius of each mapped tree off the 2025 and 2023 air photographs
import json,os,sys
import numpy as np
from PIL import Image
D='library/coimbra/orthophotos/today26-dgt-ortos/'; im={}
def px(year,x,z,r):
    i,j=int((x+1850)//925),int((z+1850)//925); k=(year,i,j)
    if k not in im:
        q=f'{D}{year}-{i}{j}.img'; q=q if os.path.exists(q) else q.replace('/orthophotos/','/images/'); im[k]=np.asarray(Image.open(q).convert('RGB')).astype(np.float32)
    a=im[k]; u=(x+1850-925*i)*2; v=(z+1850-925*j)*2; R=int(r*2)+1; y0,y1,x0,x1=max(0,int(v)-R),min(a.shape[0],int(v)+R+1),max(0,int(u)-R),min(a.shape[1],int(u)+R+1); c=a[y0:y1,x0:x1]; yy,xx=np.mgrid[y0:y1,x0:x1]; return c,np.hypot(xx-u,yy-v)/2,(xx-u)/2,(yy-v)/2
def green(c,year=2025): r,g,b=c[...,0],c[...,1],c[...,2]; return ((g-r>7)&(g-b>-7)&((r+g+b)/3<135)) if year==2025 else ((g-r>-2)&(g-b>8)&((r+g+b)/3<105))
def crown(year,x,z):
    # the middle of the green within 2.5 m, then the widest disc that is green for 60 %
    best=(0,x,z,0)
    for dx in np.arange(-2.5,2.6,.5):
        for dz in np.arange(-2.5,2.6,.5):
            c,d,_,_=px(year,x+dx,z+dz,9); G=green(c,year); r=0
            for q in np.arange(1,9,.5):
                ring=(d<=q)&(d>q-1)
                if G[ring].mean()<.62: break
                r=q
            s=r-.25*np.hypot(dx,dz)
            if s>best[3] or best[0]==0 and r>0: best=(r,x+dx,z+dz,s)
    return best[:3]
t=json.load(open('tmp/y1960/osm26.json',encoding='utf8'))['tree']; out=[]
for x,z,k in t:
    a=crown(2025,x,z); b=crown(2023,x,z); out.append([x,z,round(float(a[0]),1),round(float(a[1]),1),round(float(a[2]),1),round(float(b[0]),1),k.get('genus') or k.get('species') or k.get('leaf_type') or ''])
json.dump(out,open('tmp/y1960/measured.json','w'))
import collections; print(len(out),'без зелени 2025:',sum(o[2]==0 for o in out),'и 2023:',sum(o[2]==0 and o[5]==0 for o in out)); print(sorted(collections.Counter(o[2] for o in out).items()))
