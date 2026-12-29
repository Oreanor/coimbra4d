# Crowns of trees off the air photographs of 2023, those still there in 2025 (library/today26-dgt-ortos, Fonte: Direcao-Geral do Territorio; 2023 without conditions, 2025 CC BY 4.0, see STUDY.md): one strip of four at a time.
#   python -I crowns.py <folder> <0..3>   -> crowns-N.json: x, z, radius in m. Half a minute each. Put together in data/crowns.json.gz, which lib/town/crowns.ts reads.
# A tree is green, dark and uneven; a lawn is even, a shadow is not green, water is thrown out later by the map of the river.
import sys,json,gzip,time,numpy as np
from PIL import Image,ImageDraw
S,I=sys.argv[1],int(sys.argv[2]);D='C:/work/coimbra/sites/coimbra-timeline/library/today26-dgt-ortos/';t0=time.time();M=40 # a strip of four squares, with a rim of its neighbours
def strip(y):
    a=max(0,I-1);b=min(3,I+1);r=[np.concatenate([np.asarray(Image.open(f'{D}{y}-{i}{j}.img').convert('RGB')) for j in range(4)],0) for i in range(a,b+1)]
    g=np.concatenate(r,1);x0=I*1850-(M if I else 0);x1=(I+1)*1850+(M if I<3 else 0);return g[:,x0-a*1850:x1-a*1850],x0
def blur(a,r):
    k=2*r+1
    for ax in (0,1):
        p=np.concatenate([np.repeat(np.take(a,[0],ax),r+1,ax),a,np.repeat(np.take(a,[-1],ax),r,ax)],ax);c=np.cumsum(p,ax,dtype=np.float64);n=c.shape[ax];a=((c[k:]-c[:n-k])/k if ax==0 else (c[:,k:]-c[:,:n-k])/k).astype(np.float32)
    return a
G,x0=strip('2023');N,_=strip('2025')
r,g,b=(blur(G[...,i].astype(np.float32),2) for i in range(3));L0=G.mean(-1).astype(np.float32);m=blur(L0,4);sd=np.sqrt(np.maximum(0,blur(L0*L0,4)-m*m))
green=(g-r>4)&(g-b>9)&(m<88)&(g/(b+1)>1.22)
tree=green&((sd>9)|(m<58))
r5,g5,b5=(blur(N[...,i].astype(np.float32),3) for i in range(3));still=(g5-r5>6)&((r5+g5+b5)/3<124);tree&=still
O=json.loads(gzip.open('C:/work/coimbra/data/outlines.json.gz').read())['houses'];im=Image.new('L',(tree.shape[1],7400),0);dr=ImageDraw.Draw(im)
for h in O: q=h[3:];dr.polygon([((q[k]/10+1850)*2-x0,(q[k+1]/10+1850)*2) for k in range(0,len(q),2)],fill=1)
tree&=np.asarray(im)==0;tree=blur(tree.astype(np.float32),2)>.52
d=np.zeros(tree.shape,np.uint8);e=tree.copy()
for i in range(13):
    d+=e;f=e.copy();f[1:]&=e[:-1];f[:-1]&=e[1:];f[:,1:]&=e[:,:-1];f[:,:-1]&=e[:,1:]
    if i%2: f[1:,1:]&=e[:-1,:-1];f[:-1,:-1]&=e[1:,1:];f[1:,:-1]&=e[:-1,1:];f[:-1,1:]&=e[1:,:-1]
    e=f
sm=blur(d.astype(np.float32),2)+0.02*blur(G[...,1].astype(np.float32),3);free=np.ones(tree.shape,bool);J,K=np.nonzero(d>=3);o=np.argsort(-sm[J,K],kind='stable');out=[]
for j,i in zip(J[o].tolist(),K[o].tolist()):
    if not free[j,i]:continue
    R=min(float(d[j,i])*1.1,10.5);q=int(R*1.7)+1;y0=max(0,j-q);u0=max(0,i-q);yy,xx=np.ogrid[y0-j:min(7400,j+q+1)-j,u0-i:min(tree.shape[1],i+q+1)-i];free[y0:j+q+1,u0:i+q+1]&=(yy*yy+xx*xx)>(R*1.7)**2
    X=(i+x0)/2-1850
    if I*925-1850<=X<(I+1)*925-1850: out.append((round(X,1),round(j/2-1850,1),round(R/2+.4,1)))
json.dump(out,open(f'{S}/crowns-{I}.json','w'));a=x0-I*1850 # keep own part only
np.save(f'{S}/tree-{I}.npy',tree[:,(M if I else 0):(M if I else 0)+1850]);print(I,len(out),round(time.time()-t0),'s')
