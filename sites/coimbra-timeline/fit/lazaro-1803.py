# Plan of Macomboa, 1803, laid on the remains of Sao Lazaro (orthophotos 2004, 2007). Run from the root: python sites/coimbra-timeline/fit/lazaro-1803.py -801 -754 223 1
import sys,math
from PIL import Image,ImageDraw
import numpy as np
D='library/coimbra/orthophotos/today26-dgt-ortos/';X0,Z0,X1,Z1=-816,-772,-752,-716;K=13
def crop(y):
    i=Image.open(f'{D}{y}-11.img').convert('RGB');c=i.crop(((X0+925)*2,(Z0+925)*2,(X1+925)*2,(Z1+925)*2)).resize(((X1-X0)*K,(Z1-Z0)*K),3);d=ImageDraw.Draw(c)
    for x in range(X0,X1,5):
        d.line([((x-X0)*K,0),((x-X0)*K,7 if x%10 else 14)],fill='yellow')
        if x%10==0:d.text(((x-X0)*K+2,12),str(x),fill='yellow')
    for z in range(Z0,Z1,1):
        if z%5==0:
            d.line([(0,(z-Z0)*K),(7,(z-Z0)*K)],fill='yellow')
            if z%10==0:d.text((9,(z-Z0)*K-5),str(z),fill='yellow')
    return c,d
# plan px of the 1125-wide view -> metres; o: world place of plan point (349,1369), a: bearing of plan's right
S=.078
RECT={'ward':(349,1271,597,1369),'chapel':(201,1341,280,1473),'porch':(201,1290,280,1341),'com':(164,1341,201,1447),'sac':(280,1381,318,1438),'row':(72,700,141,1435),'women':(338,1003,438,1202),'office':(301,828,440,1006),'kitchen':(430,1121,640,1210),'lour':(761,1292,898,1369)}
if __name__=='__main__':
    ox,oz,ang=map(float,sys.argv[1:4]);r=math.radians(ang);ux,uz=math.cos(r),math.sin(r);vx,vz=-uz,ux   # v = plan down
    sgn=1
    W=Image.new('RGB',(2*(X1-X0)*K+4,(Z1-Z0)*K))
    for n,y in enumerate(('2004','2007')):
        c,d=crop(y)
        if len(sys.argv)>4:
            for k,(a,b,e,f) in RECT.items():
                q=[]
                for p in((a,b),(e,b),(e,f),(a,f)):
                    u,v=(p[0]-597)*S,(p[1]-1271)*S;q.append(((ox+u*ux+v*vx-X0)*K,(oz+u*uz+v*vz-Z0)*K))
                d.line(q+[q[0]],fill='cyan',width=2)
        W.paste(c,(n*((X1-X0)*K+4),0))
    W.save('sites/coimbra-timeline/dossiers/hospital-de-sao-lazaro/plan-on-photo.jpg')
