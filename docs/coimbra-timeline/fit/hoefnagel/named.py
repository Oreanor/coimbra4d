# The chief streets by name on the view: python -I named.py <out.png>
import json,sys,os,numpy as np
from PIL import Image,ImageDraw,ImageFont
H=os.path.dirname(os.path.abspath(__file__)); exec(open(H+'/fit.py',encoding='utf8').read().split("if __name__")[0].replace('__file__','H+"/fit.py"'))
Image.MAX_IMAGE_PIXELS=None; Q=np.c_[at,y*3]; A=aff(Q,px); rest=tps(at,px-A(Q),.02)
f=lambda l:(lambda q:A(q)+rest(q[:,:2]))(np.c_[l[:,0],l[:,1],l[:,2]*3])
X0,Y0,X1,Y1,K=1150,1650,5150,3350,.47
im=Image.open(H+'/../../images/world/c1598-icgc-braun-hogenberg-world-70.jpg').crop((X0,Y0,X1,Y1)).convert('RGB').resize((int((X1-X0)*K),int((Y1-Y0)*K)),Image.LANCZOS); im=Image.blend(im,Image.new('RGB',im.size,'white'),.25)
d=ImageDraw.Draw(im); font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',19); S={r['id']:np.array(r['line']) for r in json.load(open(H+'/streets-1570.json',encoding='utf8'))}
N=[('rua-da-sofia-1535','Rua da Sofia',.35,0,-2),('rua-direita-1530','Rua Direita',.5,0,0),('rua-da-moeda-1400','Rua da Moeda',.45,0,0),('rua-da-louca-1300','Rua da Louça',.72,0,0),('rua-adelino-veiga-1210','Rua Adelino Veiga',.5,0,0),('rua-das-azeiteiras-1300','Rua das Azeiteiras',.75,30,0),('rua-do-sargento-mor-1200','Rua do Sargento-Mor',.6,40,0),('rua-visconde-da-luz-1210','Rua de Coruche',.45,-20,0),('rua-ferreira-borges-1392','Calçada',.55,0,0),('rua-do-corpo-de-deus-1400','Rua do Corpo de Deus',.55,0,0),('arco-de-almedina-1400','',.5,0,0),('rua-de-quebra-costas-1400','Quebra Costas',.45,0,0),('rua-fernandes-tomas-1400','Rua Fernandes Tomás',.5,0,0),('couraca-de-lisboa-1400','Couraça de Lisboa',.5,30,0),('couraca-da-estrela-1400','Couraça da Estrela',.7,60,0),('praca-do-comercio-1500','Praça do Comércio',.5,0,30)]
lab=[]
for i,(k,n,t,dx,dy) in enumerate(N):
    q=(f(S[k])-[X0,Y0])*K; c=['#c2185b','#1565c0','#2e7d32','#e65100','#6a1b9a','#00838f'][i%6]; p=[tuple(v) for v in q]; d.line(p,fill='white',width=9,joint='curve'); d.line(p,fill=c,width=5,joint='curve')
    if n: m=q[min(len(q)-1,int(t*len(q)))]; lab.append((m[0]+dx,m[1]+dy,n,c))
for x,v,n,c in lab:
    w=d.textlength(n,font=font); d.rounded_rectangle((x-w/2-7,v-14,x+w/2+7,v+14),6,fill='white',outline=c,width=2); d.text((x,v),n,fill=c,font=font,anchor='mm')
im.save(sys.argv[1]); print(im.size)
