from fitlib import *
from PIL import Image,ImageDraw
# first a rough fit by four things, then today's houses are drawn over the plan to read the corners by
KX=111320*np.cos(np.radians(40.208)); KY=111050
m=lambda lat,lng:((lng+8.4257)*KX,(lat-40.2091)*KY)
P=np.array([(556,-457),(470,-257),(613,-566),(843,-612)],float); Q=np.array([m(40.208778,-8.426996),m(40.210941,-8.428735),(-17,-190),(279,-235)])
f,s,r=sim(P,Q); print('rough: scale',round(s,3),'turn',round(r,2),'errors',err(f,P,Q).round(1)); fi,_,_=sim(Q,P)
im=Image.open('img/baedeker.jpg').convert('RGB'); k=4
def draw(box,name):
    x0,y0,x1,y1=box; c=im.crop(box).resize(((x1-x0)*k,(y1-y0)*k),Image.LANCZOS); d=ImageDraw.Draw(c)
    for q in B:
        if q['l']!='building': continue
        pts=[((a-x0)*k,(-b-y0)*k) for a,b in fi(np.array(q['m'],float))]
        if any(0<=a<c.size[0] and 0<=b<c.size[1] for a,b in pts): d.line(pts+[pts[0]],fill=(0,60,230),width=1)
    for x in range((x0//50+1)*50,x1,50): d.text(((x-x0)*k,0),str(x),fill=(200,0,0)); d.line([((x-x0)*k,0),((x-x0)*k,12)],fill=(200,0,0),width=2)
    for y in range((y0//50+1)*50,y1,50): d.text((14,(y-y0)*k-5),str(y),fill=(200,0,0)); d.line([(0,(y-y0)*k),(12,(y-y0)*k)],fill=(200,0,0),width=2)
    c.save(name)
draw((520,440,900,680),'img/b-univ.png'); draw((650,290,870,440),'img/b-se.png'); draw((1020,540,1240,810),'img/b-east.png')
