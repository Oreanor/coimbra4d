# buildings of the plan as the faces its lines close round the hatching: filled from the middle of every line of the hatching, outline traced and made simple
import json,math,numpy as np,time
from PIL import Image,ImageDraw
q=json.load(open('tmp/y1960/p32/parts2.json')); K=5; hat=np.array(q['hatch']); M=hat.mean(1); N=len(M)
segs=[]; [segs.append(l) for l in q['other']]
for r in q['ring']: segs+=list(zip(r,r[1:]+r[:1]))
for r in q['open']: segs+=list(zip(r,r[1:]))
segs=np.array(segs); sm=segs.mean(1); hl=np.hypot(*(hat[:,1]-hat[:,0]).T)
def trace(m):
    # the outer edge of the mask, kept on the left
    h,w=m.shape; p=np.zeros((h+2,w+2),bool); p[1:-1,1:-1]=m; ys,xs=np.nonzero(p); y=ys[0]; x=xs[ys==y][0]; s=(x,y); o=[s]; d=0; D=((1,0),(0,1),(-1,0),(0,-1)); c=s
    while True:
        # corner c, heading d: the filled cell is to the right of the edge
        nx,ny=c[0]+D[d][0],c[1]+D[d][1]; c=(nx,ny); o.append(c)
        cell=lambda a,b:p[b,a]
        R={0:((0,0),(0,-1)),1:((-1,0),(0,0)),2:((-1,-1),(-1,0)),3:((0,-1),(-1,-1))}[d]; right,left=cell(nx+R[0][0],ny+R[0][1]),cell(nx+R[1][0],ny+R[1][1])
        if left: d=(d+3)%4
        elif not right: d=(d+1)%4
        if c==s and d==0: break
        if len(o)>200000: break
    return [(a-1,b-1) for a,b in o[:-1]]
def dp(r,t):
    r=np.array(r,float)
    def go(i,j,out):
        if j<=i+1: return
        a,b=r[i],r[j]; d=b-a; L=math.hypot(*d); v=r[i+1:j]-a; e=np.abs(v[:,0]*d[1]-v[:,1]*d[0])/L if L else np.hypot(*v.T); k=int(e.argmax())
        if e[k]>t: k+=i+1; go(i,k,out); out.append(k); go(k,j,out)
    far=int(np.hypot(*(r-r[0]).T).argmax()); r=np.vstack([r,r[:1]]); out=[0]; go(0,far,out); out.append(far); go(far,len(r)-1,out); return [r[i].tolist() for i in out]
done=np.zeros(N,bool); F=[]; leak=0; t0=time.time(); W=170
order=np.lexsort((M[:,1]//120,M[:,0]//120)); key=None
for i in order:
    if done[i]: continue
    k=(int(M[i,0]//120),int(M[i,1]//120))
    if k!=key:
        key=k; x0,z0=k[0]*120-W,k[1]*120-W; n=(120+2*W)*K; im=Image.new('1',(n,n)); d=ImageDraw.Draw(im); pick=(np.abs(sm[:,0]-x0-n/K/2)<n/K/2+150)&(np.abs(sm[:,1]-z0-n/K/2)<n/K/2+150)
        for a,b in segs[pick]: d.line([((a[0]-x0)*K,(a[1]-z0)*K),((b[0]-x0)*K,(b[1]-z0)*K)],fill=1,width=2)
        wall=np.array(im); wall[0]=wall[-1]=True; wall[:,0]=wall[:,-1]=True; flat=wall.ravel().copy()
    px,pz=int((M[i,0]-x0)*K),int((M[i,1]-z0)*K); s=pz*n+px; 
    if flat[s]:
        c=[s+a*n+b for a in range(-3,4) for b in range(-3,4) if not flat[s+a*n+b]]
        if not c: done[i]=True; continue
        s=c[0]
    st=[s]; seen={s}; cap=12000*K*K
    while st and len(seen)<cap:
        u=st.pop()
        for v in (u-1,u+1,u-n,u+n):
            if not flat[v] and v not in seen: seen.add(v); st.append(v)
    a=np.fromiter(seen,np.int64); ys,xs=a//n,a%n
    near=np.where((np.abs(M[:,0]-M[i,0])<220)&(np.abs(M[:,1]-M[i,1])<220)&~done)[0]; ks=((M[near,1]-z0)*K).astype(int)*n+((M[near,0]-x0)*K).astype(int); ins=near[[int(v) in seen for v in ks]]; done[i]=True; 
    if st: leak+=1; continue
    done[ins]=True; L=float(hl[ins].sum()); A=len(a)/K/K
    m=np.zeros((ys.max()-ys.min()+1,xs.max()-xs.min()+1),bool); m[ys-ys.min(),xs-xs.min()]=True
    r=dp(trace(m),.35*K); F.append(dict(ring=[[round(x0+(p[0]+xs.min())/K,2),round(z0+(p[1]+ys.min())/K,2)] for p in r],area=round(A,1),n=len(ins),line=round(L,1)))
print('faces',len(F),'leaks',leak,'seconds',round(time.time()-t0)); D=np.array([f['line']/f['area'] for f in F]); A=np.array([f['area'] for f in F]); print('density',np.percentile(D,[1,5,10,25,50,75,95]).round(3).tolist(),'area',round(A.sum())); print('big',sorted([(round(f['area']),round(f['line']/f['area'],3),[round(v) for v in f['ring'][0]]) for f in F if f['area']>2500],reverse=True)[:30]); print('corners',np.percentile([len(f['ring']) for f in F],[50,90,99]))
json.dump(F,open('tmp/y1960/p32/faces.json','w'))
