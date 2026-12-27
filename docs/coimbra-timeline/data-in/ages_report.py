# Two maps and a table out of house-ages.json: ../shots/house-ages.png, ../shots/house-floors.png and, on the screen, INE's counts beside ours by zone.   python -I ages_report.py
import json,gzip,sys,os,math,numpy as np
from PIL import Image,ImageDraw,ImageFont
sys.stdout.reconfigure(encoding='utf8'); HERE=os.path.dirname(os.path.abspath(__file__))+'/'; base=HERE+'outlines-base.json.gz'
d=json.loads(gzip.open(base if os.path.exists(base) else HERE+'../../../data/outlines.json.gz').read()); H=d['houses']; ZN=d['zones']; G=json.load(open(HERE+'house-ages.json',encoding='utf8')); R=G['houses']; assert len(R)==len(H)
Q=[np.array(h[3:],float).reshape(-1,2)/10 for h in H]; X=np.array([q.mean(0) for q in Q]); streets=json.load(open(HERE+'../../../data/streets.json',encoding='utf8')); streets=streets.get('streets',streets) if isinstance(streets,dict) else streets
EP=[('до 1880',1880,'#5b2333'),('1881–1918',1918,'#9c2f3c'),('1919–1945',1945,'#d1603d'),('1946–1960',1960,'#eda24b'),('1961–1970',1970,'#f2d06b'),('1971–1980',1980,'#c3d36a'),('1981–1990',1990,'#7dbb6e'),('1991–2000',2000,'#3f9e86'),('2001–2011',2011,'#2c7fa6'),('2012–2021',2021,'#3b4fa3'),('2022–2026',2026,'#c02fb0')]
FL=[('1 этаж',1,'#d9cfae'),('2 этажа',2,'#e8bf5c'),('3 этажа',3,'#e08e45'),('4 этажа',4,'#c9553c'),('5 этажей',5,'#97305a'),('6–7 этажей',7,'#5d3585'),('8 и больше',99,'#23286b')]
def pale(c,on): v=[int(c[j:j+2],16) for j in (1,3,5)]; return tuple(round(.52*a+.48*b) for a,b in zip(v,(246,243,236))) if on else tuple(v)
def picture(name,title,sub,rows,value,faint=lambda r:False):
    S=3200; side=1720; k=S/(2*side); im=Image.new('RGB',(S,S),'#f6f3ec'); dr=ImageDraw.Draw(im); at=lambda p:((p[0]+side)*k,(p[1]+side)*k)
    for q,r in zip(Q,R): dr.polygon([at(p) for p in q],fill=pale(next(c for _,u,c in rows if value(r)<=u),faint(r)))
    big=Image.new('RGB',(1960,1600),'#f6f3ec'); big.paste(im.resize((1600,1600),Image.LANCZOS),(360,0)); im=big; dr=ImageDraw.Draw(im); f=lambda s,b=False:ImageFont.truetype('C:/Windows/Fonts/'+('arialbd.ttf' if b else 'arial.ttf'),s); n=[sum(1 for r in R if next(i for i,(_,u,_) in enumerate(rows) if value(r)<=u)==j) for j in range(len(rows))]
    dr.text((18,14),title,fill='#222',font=f(24,True)); dr.multiline_text((18,46),sub,fill='#555',font=f(14),spacing=3)
    for j,(t,_,c) in enumerate(rows): y=96+30*j; dr.rectangle((18,y,46,y+20),fill=c); dr.text((58,y),t,fill='#222',font=f(18 if len(t)<20 else 14)); dr.text((340,y),f'{n[j]}',fill='#555',font=f(16),anchor='ra')
    if (m:=sum(map(faint,R))): y=106+30*len(rows); [dr.rectangle((18+14*j,y,31+14*j,y+20),fill=pale(rows[j][2],True)) for j in range(3)]; dr.multiline_text((70,y-4),'бледнее: INE считает дом\nпозже перестроенным',fill='#222',font=f(14),spacing=3); dr.text((340,y+2),str(m),fill='#555',font=f(16),anchor='ra')
    dr.line((1690,1570,1690+500*1600/3440,1570),fill='#222',width=3); dr.text((1690,1545),'500 м',fill='#222',font=f(16)); dr.text((16,1575),'Контуры: © участники OpenStreetMap, ODbL. Возраст: переписи INE 2011 и 2021, планы 1880–1978, аэрофото DGT (CC BY 4.0)',fill='#555',font=f(13)); im.save(HERE+'../shots/'+name); print(name,dict(zip([r[0] for r in rows],n)))
picture('house-ages.png','Когда построены дома','По лучшему году; у каждого дома есть\nпромежуток и доказательство',EP,lambda r:r[2],lambda r:r[8] is not None)
picture('house-floors.png','Сколько в домах этажей','Карта, высоты 2024 года и счёт по кварталам (INE)\n',FL,lambda r:r[5])
# ---- the table: each block of INE goes to the zone most of its houses are in ----
C=json.load(open(HERE+'census-blocks.json',encoding='utf8'))['blocks2011']; W=np.full(len(H),-1)
for b_,b in enumerate(C):
    on=np.zeros(len(H),bool)
    for r in b['rings']:
        r=np.asarray(r,float)
        for (ax,az),(bx,bz) in zip(r,np.roll(r,1,0)):
            if az!=bz: on^=((az>X[:,1])!=(bz>X[:,1]))&(X[:,0]<(bx-ax)*(X[:,1]-az)/(bz-az)+ax)
    W[on&(W<0)]=b_
Z=np.array([h[2] for h in H]); AG=np.array([b['ages'] for b in C],float); FT=np.array([b['floors'] for b in C],float); cut=[1945,1970,1990]; five=lambda a:np.array([a[0]+a[1],a[2]+a[3],a[4]+a[5],a[6:].sum()])
T={z:[np.zeros(4),np.zeros(4),np.zeros(4),np.zeros(3),np.zeros(3),np.zeros(3)] for z in range(len(ZN))}
for b_ in range(len(C)):
    o=np.flatnonzero((W==b_)); o=o[[(sum(R[i][8])//2 if R[i][8] else R[i][2])<=2011 for i in o]] if len(o) else o
    if not len(o) or not AG[b_].sum(): continue
    z=np.bincount(Z[o]).argmax(); n=AG[b_].sum(); t=T[z]; bins=lambda y,c,m:np.bincount(np.searchsorted(c,y),minlength=m)*n/len(o)
    t[0]+=five(AG[b_]); t[1]+=bins([H[i][0] for i in o],cut,4); t[2]+=bins([sum(R[i][8])//2 if R[i][8] else R[i][2] for i in o],cut,4); t[3]+=FT[b_]; t[4]+=bins([abs(H[i][1]) for i in o],[2,4],3); t[5]+=bins([R[i][5] for i in o],[2,4],3)
p=lambda v:'/'.join(f'{100*x/max(1,v.sum()):.0f}' for x in v)
print('| zone | buildings, INE | before 1946 / 1946-70 / 1971-90 / 1991-2011, % INE | old guess | now | floors 1-2 / 3-4 / 5+, % INE | before | now |\n|---|---|---|---|---|---|---|---|')
for z,t in T.items():
    if t[0].sum(): print(f'| {ZN[z]} | {t[0].sum():.0f} | {p(t[0])} | {p(t[1])} | {p(t[2])} | {p(t[3])} | {p(t[4])} | {p(t[5])} |')
s=[sum(T[z][i] for z in T) for i in range(6)]; print(f'| all | {s[0].sum():.0f} | {p(s[0])} | {p(s[1])} | {p(s[2])} | {p(s[3])} | {p(s[4])} | {p(s[5])} |')
