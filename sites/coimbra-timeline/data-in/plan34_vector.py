# The town of 1934 in lines: J. Calmeiro drew the 24 sheets of the town plan 1:1000 (J. Baptista Lopes, 1934, AHMC) anew for her thesis; the PDF keeps her drawing as shapes, not as a picture.
#   python -X utf8 plan34_vector.py   ->   plan34-vector.json { matrix, reach, shares: { no. in data/outlines.json.gz: share of the outline on a drawn house }, then: { no.: ring in 1934, metres } }
# Source: library/coimbra/dissertations/uc/calmeiro-2015-urbanismo-antes-dos-planos-coimbra-1834-1934-uc-27732-2.pdf, page 95 ("escala 1/1000, 1934"). Needs pypdf, numpy, Pillow; three minutes.
# WHY: the picture of the same map (fig. 13 of the book of 2021, 4.7 m to a pixel; plan34_round.py) called many empty places built. In lines it lies within a metre of today's old houses.
# `then`: where today's outline is only in part on the drawn house (a wing or a yard built over later), the outline is cut back, always along its own walls. Only facts are read off the plan.
import json,gzip,math,os,sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from numpy.fft import rfft2,irfft2
import pypdf
from pypdf.generic import ContentStream
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=HERE+'/../../../'; PDF=ROOT+'library/coimbra/dissertations/uc/calmeiro-2015-urbanismo-antes-dos-planos-coimbra-1834-1934-uc-27732-2.pdf'
# ---- the grey shapes of the page (houses), in points of the page ----
doc=pypdf.PdfReader(PDF); page=doc.pages[94]; mul=lambda a,b:(a[0]*b[0]+a[1]*b[2],a[0]*b[1]+a[1]*b[3],a[2]*b[0]+a[3]*b[2],a[2]*b[1]+a[3]*b[3],a[4]*b[0]+a[5]*b[2]+b[4],a[4]*b[1]+a[5]*b[3]+b[5])
ctm=(1,0,0,1,0,0); kept=[]; fill=None; cur=[]; paths=[]; G=[]; at=lambda x,y:(x*ctm[0]+y*ctm[2]+ctm[4],x*ctm[1]+y*ctm[3]+ctm[5])
for a,o in ContentStream(page.get_contents(),doc).operations:
    o=o.decode()
    if o=='q': kept.append((ctm,fill))
    elif o=='Q': ctm,fill=kept.pop()
    elif o=='cm': ctm=mul([float(v) for v in a],ctm)
    elif o=='rg': fill=tuple(round(float(v),2) for v in a)
    elif o=='m': cur=[at(*map(float,a))]; paths.append(cur)
    elif o=='l': cur.append(at(*map(float,a)))
    elif o in('f','f*','F','B','B*','b','b*','S','s','n'):
        if fill==(.73,.73,.73) and o not in('S','s','n'): G+=[np.array(q) for q in paths if len(q)>2]
        paths=[]
H=json.loads(gzip.open(ROOT+'data/outlines.json.gz').read())['houses']; R=[np.array(h[3:],float).reshape(-1,2)/10 for h in H]
# ---- laid on today's houses that are older: first by scale and place, then evenly over the sheet, then place by place ----
X0,Z0,W,HT=-1700,-1700,4000,3000; old=[r for r,h in zip(R,H) if h[0]<=1930 and -1200<r[:,0].mean()<2000 and -1500<r[:,1].mean()<1000]
def drawn(polys,d,blur):
    im=Image.new('L',(W//d,HT//d),0); dr=ImageDraw.Draw(im)
    for q in polys: dr.polygon([((x-X0)/d,(z-Z0)/d) for x,z in q],fill=255)
    return np.asarray(im.filter(ImageFilter.GaussianBlur(blur)),float)/255
put=lambda A,q:q@A[:,:2].T+A[:,2]
T=drawn(old,4,3); T-=T.mean(); FT=np.conj(rfft2(T)); best=(-1,)
for s in np.arange(2.6,3.9,.05):
    M=np.array([[s,0,X0],[0,-s,Z0+s*842]]); g=drawn([put(M,q) for q in G],4,3); g-=g.mean(); c=irfft2(rfft2(g)*FT,s=g.shape); k=np.unravel_index(c.argmax(),c.shape); v=c.max()/(g.std()*T.std()*g.size)
    if v>best[0]: dz,dx=[i if i<n//2 else i-n for i,n in zip(k,c.shape)]; M[:,2]-=[dx*4,dz*4]; best=(v,M)
A=best[1]; T=drawn(old,1,1.2)
def shifts(A,sq,step,far):
    g=drawn([put(A,q) for q in G],1,1.2); han=np.hanning(sq)[:,None]*np.hanning(sq)[None]; res=[]
    for i in range(0,HT-sq,step):
        for j in range(0,W-sq,step):
            a=g[i:i+sq,j:j+sq]; b=T[i:i+sq,j:j+sq]
            if a.mean()<.015 or b.mean()<.015: continue
            a=(a-a.mean())*han; b=(b-b.mean())*han; c=np.roll(irfft2(rfft2(b)*np.conj(rfft2(a)),s=(sq,sq)),(far,far),(0,1))[:2*far+1,:2*far+1]; k=c.argmax(); res.append((X0+j+sq/2,Z0+i+sq/2,k%(2*far+1)-far,k//(2*far+1)-far,c.max()/(np.linalg.norm(a)*np.linalg.norm(b)+1e-9)))
    return np.array(res)
for sq,st,far in((500,250,60),(400,200,30),(300,150,20)):
    r=shifts(A,sq,st,far); r=r[r[:,4]>.45]; P=np.c_[r[:,:2],np.ones(len(r))]; w=r[:,4]
    for _ in range(4): S=np.linalg.lstsq(P*w[:,None],r[:,2:4]*w[:,None],rcond=None)[0]; w=r[:,4]/(1+(np.hypot(*(P@S-r[:,2:4]).T)/5)**2)
    L=S[:2].T+np.eye(2); A=np.c_[L@A[:,:2],L@A[:,2]+S[2]]
S=shifts(A,240,120,20); print('left over, m, tenths',np.percentile(np.hypot(S[:,2],S[:,3]),(25,50,75)).round(1)); S=S[(S[:,4]>.5)&(np.hypot(S[:,2],S[:,3])<8)]
def near(x,z): w=np.exp(-((S[:,0]-x)**2+(S[:,1]-z)**2)/(2*110**2))*S[:,4]; return (w@S[:,2:4])/(w.sum()+.05)
P=[(lambda q:q+near(*q.mean(0)))(put(A,q)) for q in G]; F=4; im=Image.new('L',(W*F,HT*F),0); dr=ImageDraw.Draw(im)
for q in P: dr.polygon([((x-X0)*F,(z-Z0)*F) for x,z in q],fill=1)
ON=np.asarray(im)>0; e=np.concatenate(G); e=put(A,np.array([e.min(0),e.max(0)])); BOX=[float(v) for v in(e[:,0].min(),e[:,1].min(),e[:,0].max(),e[:,1].max())]
# ---- how much of each outline is on a drawn house, and the outline cut back to it ----
def within(r,x,z):
    on=np.zeros(x.shape,bool)
    for (a,b),(c,d) in zip(r,np.roll(r,-1,0)):
        if b!=d: on^=((b>z)!=(d>z))&(x<a+(z-b)*(c-a)/(d-b))
    return on
def cells(r): # the middles of its squares of a quarter metre, and which are built over
    i0,j0=((r.min(0)-[X0,Z0])*F).astype(int); i1,j1=((r.max(0)-[X0,Z0])*F).astype(int)+1; i,j=np.meshgrid(np.arange(i0,i1),np.arange(j0,j1)); x,z=X0+(i+.5)/F,Z0+(j+.5)/F; m=within(r,x,z); return x[m],z[m],ON[j[m],i[m]]
size=lambda r:abs(float(np.sum(r[:,0]*np.roll(r[:,1],-1)-np.roll(r[:,0],-1)*r[:,1])))/2
def half(r,n,c): # the part of a ring with n·p <= c
    out=[]; v=r@n-c
    for k in range(len(r)):
        p,q,a,b=r[k-1],r[k],v[k-1],v[k]
        if (a>0)!=(b>0): out.append(p+(q-p)*a/(a-b))
        if b<=0: out.append(q)
    out=np.array(out)
    if len(out)<3: return None
    keep=[k for k in range(len(out)) if np.hypot(*(out[k]-out[k-1]))>.05]; out=out[keep]
    turn=lambda a,b,c:abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/(np.hypot(*(c-a))+1e-9)
    keep=[k for k in range(len(out)) if turn(out[k-1],out[k],out[(k+1)%len(out)])>.05]; return out[keep] if len(keep)>2 else None
def cut(r):
    x,z,on=cells(r); full=on.sum(); fit=on.mean()
    for _ in range(4):
        top=None
        for a,b in zip(r,np.roll(r,-1,0)):
            e=b-a; l=np.hypot(*e)
            if l<2.5: continue
            for n in((e[1]/l,-e[0]/l),(-e[1]/l,e[0]/l)):
                n=np.array(n); h=x*n[0]+z*n[1]
                for c in np.arange(h.min()+2,h.max()-1.5,.25): # (a thinner strip is only how far the two drawings lie apart)
                    k=h<=c; v=on[k].sum()/(k.sum()+full-on[k].sum())
                    if v>fit+.04 and (top is None or v>top[0]): top=(v,n,c)
        if top is None: break
        s=half(r,top[1],top[2])
        if s is None: break
        r=s; k=x*top[1][0]+z*top[1][1]<=top[2]; x,z,on=x[k],z[k],on[k]; fit=top[0]
    return r,fit
shares,then={},{}
for n,r in enumerate(R):
    if r[:,0].min()<BOX[0] or r[:,1].min()<BOX[1] or r[:,0].max()>BOX[2] or r[:,1].max()>BOX[3]: continue
    x,z,on=cells(r)
    if len(on)<8: continue
    v=float(on.mean()); shares[n]=round(v,3)
    if H[n][0]>1934 and .25<=v<.93:
        s,fit=cut(r)
        if size(s)<size(r)*.97: then[n]=[round(fit,3)]+[round(float(t),1) for t in s.ravel()]
told=lambda f:(lambda v:(len(v),round(float(np.mean([t>=.5 for t in v])),2),round(float(np.mean([t<.25 for t in v])),2)))([shares[n] for n in shares if f(H[n][0])])
print('houses, share .5 and more, under .25 | by 1930',told(lambda y:0<y<=1930),'| after 1965',told(lambda y:y>1965),'| cut back',len(then))
json.dump({'note':'By plan34_vector.py: the town plan of 1934, 1:1000, as drawn anew in lines by M. R. Calmeiro (thesis, 2015, vol. 2, PDF 95). shares: of each outline of data/outlines.json.gz, on a drawn house; then: outline cut back to the drawn house [how well it fits, x, z, ...]','matrix':A.round(5).tolist(),'reach':[round(v) for v in BOX],'shares':shares,'then':then},open(HERE+'/plan34-vector.json','w',encoding='utf8'),separators=(',',':'))
