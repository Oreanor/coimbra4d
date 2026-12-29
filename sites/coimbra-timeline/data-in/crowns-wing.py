# Crowns of trees in the wing to Portela (lib/reach.ts), as crowns.py takes them in the old town: off the air photographs of 2023, those still there in 2025
# (library/step5-dgt-ortos, Fonte: Direcao-Geral do Territorio; 2023 without conditions, 2025 CC BY 4.0). A square of 925 m at a time, with a rim of its neighbours.
#   python -I crowns-wing.py      -> data/crowns-wing.json.gz: `squares` x0, z0, x1, z1 in metres from the forum, `at` x, z, radius in tenths of a metre. Two minutes: `<n> <of>` after it does one part of the squares, and the last one, `join`, puts the parts together.
import json,gzip,os,re,sys,time,numpy as np
from PIL import Image,ImageDraw
L='C:/work/coimbra/sites/coimbra-timeline/library/';NEW=L+'step5-dgt-ortos/';OLD=L+'today26-dgt-ortos/';M=40;P=1850+2*M;t0=time.time()
SQ=sorted(tuple(map(int,m.groups())) for m in (re.fullmatch(r'2023-(\d)(-?\d)\.img',f) for f in os.listdir(NEW)) if m and os.path.exists(NEW+m.group(0).replace('2023','2025')))
def picture(y,i,j):
    G=np.zeros((P,P,3),np.uint8);G[:]=128
    for a in (-1,0,1):
        for b in (-1,0,1):
            f=next((d+f'{y}-{i+a}{j+b}.img' for d in (NEW,OLD) if os.path.exists(d+f'{y}-{i+a}{j+b}.img')),None)
            if not f: continue
            q=np.asarray(Image.open(f).convert('RGB'));x,z=M+a*1850,M+b*1850;x0,z0,x1,z1=max(0,x),max(0,z),min(P,x+1850),min(P,z+1850);G[z0:z1,x0:x1]=q[z0-z:z1-z,x0-x:x1-x]
    return G
def blur(a,r):
    k=2*r+1
    for ax in (0,1):
        p=np.concatenate([np.repeat(np.take(a,[0],ax),r+1,ax),a,np.repeat(np.take(a,[-1],ax),r,ax)],ax);c=np.cumsum(p,ax,dtype=np.float64);n=c.shape[ax];a=((c[k:]-c[:n-k])/k if ax==0 else (c[:,k:]-c[:,:n-k])/k).astype(np.float32)
    return a
PARTS=os.environ.get('TEMP','.')+'/crowns-wing-';A=sys.argv[1:]
O=json.loads(gzip.open('C:/work/coimbra/data/outlines.json.gz').read())['houses'];every=[]
for I,J_ in ([] if A==['join'] else SQ[int(A[0])::int(A[1])] if A else SQ):
    X0,Z0=I*925-1850,J_*925-1850;G,N=picture('2023',I,J_),picture('2025',I,J_)
    r,g,b=(blur(G[...,i].astype(np.float32),2) for i in range(3));L0=G.mean(-1).astype(np.float32);m=blur(L0,4);sd=np.sqrt(np.maximum(0,blur(L0*L0,4)-m*m))
    green=(g-r>4)&(g-b>9)&(m<88)&(g/(b+1)>1.22)
    tree=green&((sd>9)|(m<58))
    r5,g5,b5=(blur(N[...,i].astype(np.float32),3) for i in range(3));still=(g5-r5>6)&((r5+g5+b5)/3<124);tree&=still
    im=Image.new('L',(P,P),0);dr=ImageDraw.Draw(im)
    for h in O: q=h[3:];dr.polygon([((q[k]/10-X0)*2+M,(q[k+1]/10-Z0)*2+M) for k in range(0,len(q),2)],fill=1)
    tree&=np.asarray(im)==0;tree=blur(tree.astype(np.float32),2)>.52
    d=np.zeros(tree.shape,np.uint8);e=tree.copy()
    for i in range(13):
        d+=e;f=e.copy();f[1:]&=e[:-1];f[:-1]&=e[1:];f[:,1:]&=e[:,:-1];f[:,:-1]&=e[:,1:]
        if i%2: f[1:,1:]&=e[:-1,:-1];f[:-1,:-1]&=e[1:,1:];f[1:,:-1]&=e[:-1,1:];f[:-1,1:]&=e[1:,:-1]
        e=f
    sm=blur(d.astype(np.float32),2)+0.02*blur(G[...,1].astype(np.float32),3);free=np.ones(tree.shape,bool);J,K=np.nonzero(d>=3);o=np.argsort(-sm[J,K],kind='stable');out=[]
    for j,i in zip(J[o].tolist(),K[o].tolist()):
        if not free[j,i]:continue
        R=min(float(d[j,i])*1.1,10.5);q=int(R*1.7)+1;y0=max(0,j-q);u0=max(0,i-q);yy,xx=np.ogrid[y0-j:min(P,j+q+1)-j,u0-i:min(tree.shape[1],i+q+1)-i];free[y0:j+q+1,u0:i+q+1]&=(yy*yy+xx*xx)>(R*1.7)**2
        X,Z=(i-M)/2,(j-M)/2
        if 0<=X<925 and 0<=Z<925: out.append((round((X+X0)*10),round((Z+Z0)*10),round((R/2+.4)*10)))
    every+=out;print(I,J_,len(out),round(time.time()-t0),'s',flush=True)
if len(A)==2: json.dump(every,open(PARTS+A[0]+'.json','w'));sys.exit()
if A: every=[v for k in range(99) if os.path.exists(PARTS+f'{k}.json') for v in json.load(open(PARTS+f'{k}.json'))]
# a pond and a green carpet on a sports pitch look like leaves from above: none stands in them (next/greens-wing-map.json)
# one place the State's photographs (and its laser survey) leave out: what is there is not looked for
MASKED=[[1862,-1098],[1945,-1178],[2036,-1232],[2077,-1240],[2143,-1172],[2110,-1105],[2106,-1022],[2063,-943],[1985,-960],[1916,-968],[1898,-1040]]
for what,_,r in [['pond','masked',MASKED]]+json.load(open('C:/work/coimbra/sites/coimbra-timeline/next/greens-wing-map.json')):
    if what not in('pond','lake','pitch'): continue
    xs=[p[0]*10 for p in r];zs=[p[1]*10 for p in r];b=(min(xs),min(zs),max(xs),max(zs))
    def on(x,z):
        c=False
        for k in range(len(r)):
            if (zs[k-1]>z)!=(zs[k]>z) and x<(xs[k]-xs[k-1])*(z-zs[k-1])/(zs[k]-zs[k-1])+xs[k-1]: c=not c
        return c
    every=[v for v in every if not(b[0]<=v[0]<=b[2] and b[1]<=v[1]<=b[3] and on(v[0],v[1]))]
text=json.dumps({'note':'crowns of trees off the air photographs of 2023 and 2025, x, z, radius in tenths of a metre; Fonte: Direção-Geral do Território; made by sites/coimbra-timeline/data-in/crowns-wing.py','squares':[[i*925-1850,j*925-1850,i*925-925,j*925-925] for i,j in SQ],'masked':[MASKED],'at':[q for v in every for q in v]},ensure_ascii=False,separators=(',',':'))
open('C:/work/coimbra/data/crowns-wing.json.gz','wb').write(gzip.compress(text.encode(),9,mtime=0));print(len(every),'crowns')
