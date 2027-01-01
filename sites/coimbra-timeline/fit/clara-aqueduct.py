# The old aqueduct of Santa Clara (1650) on our metres: Gomes 2018 fig. 1 (what stands, on an air photo) and Macomboa's map of 1789 (plate 1), laid on the State's air photos.
# Run from the root: python -X utf8 -I sites/coimbra-timeline/fit/clara-aqueduct.py out.jpg [year]
import sys,numpy as np
from PIL import Image,ImageDraw
D='library/coimbra/orthophotos/today26-dgt-ortos/';Y=sys.argv[2] if len(sys.argv)>2 else '2023'
def similar(a,b):
    a,b=np.array(a,float),np.array(b,float);r=[];t=[]
    for (x,y),(u,v) in zip(a,b): r+=[[x,-y,1,0],[y,x,0,1]];t+=[u,v]
    s=np.linalg.lstsq(np.array(r),np.array(t),rcond=None)[0];f=lambda p:(s[0]*p[0]-s[1]*p[1]+s[2],s[1]*p[0]+s[0]*p[1]+s[3])
    return f,np.hypot(s[0],s[1]),[round(float(np.hypot(*(np.array(f(p))-q))),1) for p,q in zip(a,b)]
# fig. 1: crossings of streets known in data/streets.json
FIG=[((803,443),(-1053.7,995.2)),((684,443),(-1193.9,999.9))]
AIR={'wall':[(740,385),(680,425),(680,445),(705,540),(735,603)],'south':[(862,625),(838,780),(780,830)]}
# the wall itself, read off the air photos of 2004, 2018 and 2023: north of the street, south of it
WALL=[[(-1142,942),(-1155,953),(-1172,965),(-1192,974),(-1188.5,996)],[(-1187,1003),(-1175,1050),(-1165,1097),(-1152,1125),(-1141,1145),(-1133,1165)]]
# plate 1, pixels of the file (1899 by 1251 in the PDF), from the convent's wall to the second inspection house: 1650's line, yellow
MAP=[(26,1135),(64,1108),(128,1104),(154,1017),(165,947),(103,917),(78,867),(115,814),(170,763),(188,753),(245,737),(304,733),(308,719),(298,698),(281,688),(273,665),(275,627),(288,592),(300,577)]
if __name__=='__main__':
    g,m,r=similar([MAP[2],MAP[4],MAP[6]],[(-1192,974),(-1133,1165),(-977,1207.3)]);print('map 1789: m a pixel',round(m,2),'misses',r);OLD=[g(p) for p in MAP]
    print('old line',[tuple(round(float(v),1) for v in p) for p in OLD])
    X0,Z0,X1,Z1=-1330,850,-880,1500;K=2.6
    W=Image.new('RGB',(3700,3700))
    for i in (2,3):
        for j in (0,1): W.paste(Image.open(f'{D}{Y}-{j}{i}.img').convert('RGB').resize((1850,1850)),(1850*j,1850*(i-2)))
    c=W.crop(((X0+1850)*2,Z0*2,(X1+1850)*2,Z1*2)).resize((int((X1-X0)*K),int((Z1-Z0)*K)),3);d=ImageDraw.Draw(c)
    f,s,e=similar(*zip(*FIG));print('fig 1: m a pixel',s,e)
    P=lambda p:((p[0]-X0)*K,(p[1]-Z0)*K)
    for l in AIR.values():
        q=[f(p) for p in l];print([tuple(round(v,1) for v in p) for p in q]);d.line([P(p) for p in q],fill=(255,0,0),width=2)
    for k in range(-1300,-880,50): d.text((P((k,Z0))[0],2),str(k),fill=(255,255,0));d.line([P((k,Z0)),P((k,Z0+4))],fill=(255,255,0))
    for k in range(850,1500,50): d.text((2,P((X0,k))[1]),str(k),fill=(255,255,0))
    d.line([P(p) for p in OLD],fill=(0,220,255),width=2)
    for w in WALL: d.line([P(p) for p in w],fill=(255,255,0),width=2)
    c.save(sys.argv[1],quality=90)
