# The municipal study of 2013 (library/owner-2026-12-25/../library/coimbra/books/cmc-2013-estudos-caracterizacao-pdm-coimbra.pdf): printed page 104 (PDF 106), built-up area in 1947, 1982, 1999, 2011,
# and printed page 103 (PDF 105), growth of the town since the Middle Ages, both laid on our metres from the forum (x east, z south).
#   python -I built_up.py <folder with study-2013-maps-58-692x733.jpg, A58.npy, grow.npz, growfit.npz>  ->  built-up.json
# study-2013-maps-58-692x733.jpg is the picture of page 104 taken out of the PDF; A58.npy its affine to PT-TM06, fitted to the parish borders of INE's BGRI 2011 (27 m rms, a pixel is 39 m);
# grow.npz the colour areas of page 103; growfit.npz their similarity, fitted to the parish border that runs down the Mondego (16 m rms).
import numpy as np,sys,json,gzip,math,os,collections
from PIL import Image
sys.stdout.reconfigure(encoding='utf8'); H=os.path.dirname(os.path.abspath(__file__)); T=sys.argv[1]
exec(open(H+'/census.py',encoding='utf8').read().split('def rings')[0].replace('__file__','"'+H.replace('\\','/')+'/census.py"'))
H=os.path.dirname(os.path.abspath(sys.argv[0]))
def fwd(lon,lat):
    p=math.radians(lat); l=math.radians(lon)-lon0; n=a/math.sqrt(1-e2*math.sin(p)**2); t=math.tan(p)**2; cc=ep*math.cos(p)**2; Q=l*math.cos(p); M=arc(p)-arc(lat0)
    return n*(Q+(1-t+cc)*Q**3/6+(5-18*t+t*t+72*cc-58*ep)*Q**5/120), M+n*math.tan(p)*(Q*Q/2+(5-t+9*cc+4*cc*cc)*Q**4/24)
def unm(x,z): yy=my(LAT0)+z/C; return LNG0+x/C*360,math.degrees(2*math.atan(math.exp((0.5-yy)*2*math.pi))-math.pi/2)
im=np.asarray(Image.open(T+'/study-2013-maps-58-692x733.jpg').convert('RGB')).astype(float); A=np.load(T+'/A58.npy'); inv=np.linalg.inv(A[:2])
topx=lambda x,z:(np.array(fwd(*unm(x,z)))-A[2])@inv
SW=np.array([[255,255,255],[255,236,174],[117,179,255],[154,230,0],[232,0,4]],float) # none, 1947, 1982, 1999, 2011: the legend's own swatches
line=(im.max(2)<130)|((im.max(2)-im.min(2)<45)&(im.max(2)<232)) # parish borders and their grey rims hide what is under them: left out of the averages
STEP=20; R=2000; n=2*R//STEP
def soft(px,py): # share of each class round a point, bilinear on pixel centres
    w=np.zeros(5); x,y=px-.5,py-.5; i,j=int(math.floor(x)),int(math.floor(y))
    for a_ in (0,1):
        for b in (0,1):
            if line[j+b,i+a_]: continue
            v=(1-abs(x-i-a_))*(1-abs(y-j-b)); w[int(np.linalg.norm(SW-im[j+b,i+a_],axis=1).argmin())]+=v
    return w/w.sum() if w.sum()>0 else None
rows=[]; un=0
for r in range(n):
    s=''
    for c in range(n):
        w=soft(*topx(-R+(c+.5)*STEP,-R+(r+.5)*STEP))
        if w is None: s+='?'; un+=1; continue
        k=int(w.argmax()); s+='.1234'[k] if w[k]>=.75 else '.abcd'[k]
    rows.append(s)
print('grid',n,'x',n,collections.Counter(''.join(rows)))
# growth of the town: rings of the outer edge, each age with all that is older
Z=np.load(T+'/grow.npz'); g=np.load(T+'/growfit.npz'); S,Tt=g['S'],g['T']; at=lambda x,y:(S[0]*x-S[1]*y+Tt[0],S[1]*x+S[0]*y+Tt[1])
def flood(m): # what is joined to the edge of the picture
    o=np.zeros_like(m); o[0]=m[0]; o[-1]=m[-1]; o[:,0]=m[:,0]; o[:,-1]=m[:,-1]
    while True:
        k=o.copy()
        for s,ax in ((1,0),(-1,0),(1,1),(-1,1)): k|=np.roll(k,s,ax)&m
        k&=m
        if (k==o).all(): return o
        o=k
def trace(m): # outer edges of the patches as closed rings of pixel corners
    E={}
    for y,x in zip(*np.nonzero(m)):
        for p,q,(dy,dx) in (((x,y),(x+1,y),(-1,0)),((x+1,y),(x+1,y+1),(0,1)),((x+1,y+1),(x,y+1),(1,0)),((x,y+1),(x,y),(0,-1))):
            if not m[y+dy,x+dx]: E.setdefault(p,[]).append(q)
    out=[]
    while E:
        p=next(iter(E)); ring=[p]; q=E[p].pop()
        if not E[p]: del E[p]
        while q!=ring[0]:
            ring.append(q); nx=E[q].pop()
            if not E[q]: del E[q]
            q=nx
        out.append(ring)
    return out
def thin(p,t): # Douglas-Peucker
    if len(p)<3: return p
    a_,b=np.array(p[0],float),np.array(p[-1],float); v=np.array(p,float)-a_; L=np.hypot(*(b-a_)); d=np.hypot(*v.T) if L==0 else abs(v[:,0]*(b-a_)[1]-v[:,1]*(b-a_)[0])/L; i=int(d.argmax())
    return [p[0],p[-1]] if d[i]<t else thin(p[:i+1],t)[:-1]+thin(p[i:],t)
area=lambda r:abs(sum(r[i-1][0]*r[i][1]-r[i][0]*r[i-1][1] for i in range(len(r))))/2
AGES=[('medieval','Middle Ages',26),('xvi','16th century',44.5),('xix','19th century, the Goullard survey of 1873',120.7),('1940','1940, De Gröer’s plan',1106),('1990','1990, the municipal plan',3000)]
Z={k:Z[k].copy() for k in Z.files}
for k,x0,x1,y0,y1 in (('medieval',1218,1332,1248,1296),('xvi',1138,1281,1161,1215),('xix',1338,1506,1161,1215)): Z[k][y0:y1,x0:x1]=True # the white labels of hectares
cum=None; grow=[]; F=4
for k,name,ha in AGES:
    cum=Z[k] if cum is None else cum|Z[k]; m0=cum[:cum.shape[0]//F*F,:cum.shape[1]//F*F].reshape(cum.shape[0]//F,F,cum.shape[1]//F,F).mean((1,3))>.4
    for _ in range(3): # close the black outlines between the areas
        g2=m0.copy()
        for s,ax in ((1,0),(-1,0),(1,1),(-1,1)): g2|=np.roll(m0,s,ax)
        m0=g2
    for _ in range(3):
        g2=m0.copy()
        for s,ax in ((1,0),(-1,0),(1,1),(-1,1)): g2&=np.roll(m0,s,ax)
        m0=g2
    m0=~flood(~m0); R2=[]
    for r in trace(m0):
        far=max(range(len(r)),key=lambda i:math.dist(r[0],r[i])); q=thin(r[:far+1],1.2)[:-1]+thin(r[far:]+r[:1],1.2)[:-1]
        q=[tuple(round(v) for v in at(x*F,y*F)) for x,y in q]
        if len(q)>2 and area(q)>5000: R2.append([list(p) for p in q])
    R2.sort(key=area,reverse=True); mine=sum(area(r) for r in R2)/1e4; grow.append({'age':k,'name':name,'hectaresPrinted':ha,'hectaresMeasured':round(mine,1),'rings':R2}); print(k,name,'printed',ha,'ha, measured',round(mine,1),'rings',[len(r) for r in R2])
d=json.loads(gzip.open(H+'/../../../data/outlines.json.gz').read())['houses']; cnt=collections.Counter()
for h in d:
    q=h[3:]; x,z=sum(q[::2])/len(q[::2])/10,sum(q[1::2])/len(q[1::2])/10; cnt[rows[int((z+R)//STEP)][int((x+R)//STEP)]]+=1
print('our houses by cell',dict(cnt))
json.dump({'source':'Câmara Municipal de Coimbra, Plano Diretor Municipal, 1ª revisão, Estudos de caracterização, August 2013','terms':'no licence stated in the document: for our own reckoning, do not show the maps; see STUDY.md, Terms',
 'builtUp':{'page':'printed 104, PDF 106','name':'Área edificada em 1947, 1982, 1999 e 2011','drawnFrom':'military maps of 1947 for the first date (printed page 101); the sources of the other dates are not named','fit':'affine to the parish borders of BGRI 2011: 27 m rms over 7680 dark pixels, 99 % within 60 m; a pixel is 39 m','cell':STEP,'from':[-R,-R],'size':[n,n],
  'key':{'.':'not built up in 2011','1':'built up by 1947','2':'by 1982','3':'by 1999','4':'by 2011','a':'most likely by 1947, on an edge','b':'most likely by 1982, on an edge','c':'most likely by 1999, on an edge','d':'most likely by 2011, on an edge','?':'hidden under a parish border'},
  'how':'rows go south, columns east. A house in a cell of 2, 3 or 4 is hardly older than the date before (1947, 1982, 1999); a house in a cell of 1 may be of any later year, for the 1947 patch is drawn whole, gardens and all','rows':rows},
 'growth':{'page':'printed 103, PDF 105','name':'Evolução da Mancha Urbana da Cidade de Coimbra, presented by Santiago Faria','fit':'similarity to the parish border in the Mondego: 16 m rms; scale 0.6 % off the drawing’s own bar; the drawing itself is coarse, straight pieces of 50-300 m','how':'outer edge of the town at each age, all older areas included; the river is not cut out','ages':grow}},
 open(H+'/built-up.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print(os.path.getsize(H+'/built-up.json')//1024,'KB')
