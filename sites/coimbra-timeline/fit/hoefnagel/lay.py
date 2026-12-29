# Our streets of 1570 laid on Hoefnagel's view: python -I lay.py <streets.json> <out folder>
import json,sys,os,numpy as np
from PIL import Image,ImageDraw,ImageFont
H=os.path.dirname(os.path.abspath(__file__)); exec(open(H+'/fit.py',encoding='utf8').read().split("if __name__")[0].replace('__file__','H+"/fit.py"'))
Image.MAX_IMAGE_PIXELS=None
Q=np.c_[at,y*3]                                   # height counts: the hill is drawn as a hill
A=aff(Q,px); rest=tps(at,px-A(Q),.02); f=lambda x,z,h:(lambda q:A(q)+rest(q[:,:2]))(np.c_[x,z,np.asarray(h)*3])
S=json.load(open(sys.argv[1],encoding='utf8')); im=Image.open(H+'/../../images/world/c1598-icgc-braun-hogenberg-world-70.jpg').convert('RGB'); d=ImageDraw.Draw(im); font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',30)
import colorsys
town=[r for r in S if all(-620<x<330 and -700<z<460 for x,z,_ in r['line'])]; key=[]
for i,r in enumerate(town):
    l=np.array(r['line']); q=f(l[:,0],l[:,1],l[:,2]); c=tuple(int(255*v) for v in colorsys.hsv_to_rgb((i*.381)%1,1,.78)); d.line([tuple(p) for p in q],fill=c,width=9,joint='curve')
    m=q[len(q)//2]; t=str(i+1); d.ellipse((m[0]-24,m[1]-24,m[0]+24,m[1]+24),fill='white',outline=c,width=5); d.text((m[0],m[1]),t,fill='black',font=font,anchor='mm'); key.append((i+1,r['id'],[round(v) for v in m]))
for p in P: x,v=p['px']; d.rectangle((x-13,v-13,x+13,v+13),outline=(220,0,0),width=6)
o=sys.argv[2]; im.crop((820,1300,5500,4300)).save(o+'/hoef-full.png')
im.crop((1200,2400,3500,3250)).resize((1840,680)).save(o+'/hoef-low.png'); im.crop((2900,1400,5100,3000)).resize((1760,1280)).save(o+'/hoef-hill.png'); im.crop((2500,2100,4100,3200)).resize((1840,1265)).save(o+'/hoef-mid.png')
print('; '.join(f'{n} {k}' for n,k,_ in key))
