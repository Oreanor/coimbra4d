# Houses drawn on the town plan of 1934 where the slice of 1934 has open ground (found with ticket 1061; the reverse of empty-1934.mjs).
#   python -X utf8 missing_1934.py [town.json.gz]   ->   missing-1934.json { places: [[x, z, square metres, metres to the nearest house of ours]] }, largest first. Some twenty seconds.
# The plan as in plan34_vector.py, by the matrix kept in plan34-vector.json. Covered: houses of the slice and monuments standing in 1934, both widened by 1.5 m. A place under 45 m2 or thinner than 4 m is left out.
import json,gzip,os,sys,math,numpy as np,pypdf
from pypdf.generic import ContentStream
from PIL import Image,ImageDraw,ImageFilter
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=HERE+'/../../../'; PDF=ROOT+'library/coimbra/dissertations/uc/calmeiro-2015-urbanismo-antes-dos-planos-coimbra-1834-1934-uc-27732-2.pdf'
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
V=json.load(open(HERE+'/plan34-vector.json')); A=np.array(V['matrix']); X0,Z0,X1,Z1=V['reach']; W,H=X1-X0,Z1-Z0
def drawn(polys,line=0):
    im=Image.new('L',(W,H),0); dr=ImageDraw.Draw(im)
    for q in polys:
        p=[(float(x)-X0,float(z)-Z0) for x,z in q]; dr.polygon(p,fill=255)
        if line: dr.line(p+[p[0]],fill=255,width=line)
    return im
plan=np.asarray(drawn([q@A[:,:2].T+A[:,2] for q in G]))>0
town=json.loads(gzip.open(sys.argv[1] if len(sys.argv)>1 else ROOT+'public/y1934/town.json.gz').read())['houses']
# (houses that come from this very plan, plan34-… of data/gone-houses.json, do not count as ours: by their middle, which moves little when they are traced anew)
size_=lambda o:abs(sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(o,o[1:]+o[:1])))/2; traced=[(np.mean(g['outline'],0),size_(g['outline'])) for g in json.load(open(ROOT+'data/gone-houses.json',encoding='utf8')) if g['id'].startswith('plan34-')]
town=[h for h in town if not (h.get('outline') and not h.get('built') and any(np.hypot(*(np.mean(h['outline'],0)-m))<2.5 and .7<size_(h['outline'])/a<1.4 for m,a in traced))]
mon=[m for m in json.load(open(ROOT+'data/monuments.json',encoding='utf8')) if m.get('from',-9999)<=1934<=m.get('to',9999)]
def box(at,turn,w,d,front):
    a=math.radians(turn); x,z=math.sin(a),-math.cos(a); r=lambda u,v:(at[0]-z*u-x*v,at[1]+x*u-z*v)
    return [r(-w/2,0),r(w/2,0),r(w/2,d),r(-w/2,d)] if front else [r(-w/2,-d/2),r(w/2,-d/2),r(w/2,d/2),r(-w/2,d/2)]
ours=[h.get('outline') or box(h['at'],h['turn'],h['w'],h['d'],True) for h in town]+[m.get('outline') or box(m['at'],m.get('turn',0),m['size'][0],m['size'][1],True) for m in mon if m.get('at') and m.get('size')]
free=plan&~(np.asarray(drawn(ours,3))>0)
im=Image.fromarray((free*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3)); free=np.asarray(im)>0
C=np.array([np.mean(o,axis=0) for o in ours]); seen=np.zeros_like(free); out=[]
for i,j in zip(*np.nonzero(free)):
    if seen[i,j]: continue
    st=[(i,j)]; seen[i,j]=True; got=[]
    while st:
        p,q=st.pop(); got.append((p,q))
        for a,b in((p+1,q),(p-1,q),(p,q+1),(p,q-1)):
            if 0<=a<H and 0<=b<W and free[a,b] and not seen[a,b]: seen[a,b]=True; st.append((a,b))
    if len(got)<45: continue
    g=np.array(got,float); g-=g.mean(0); thin=4*math.sqrt(max(np.linalg.eigvalsh(np.cov(g.T))[0],0))
    if thin<4: continue
    x,z=X0+np.mean([b for _,b in got])+.5,Z0+np.mean([a for a,_ in got])+.5; out.append([round(x,1),round(z,1),len(got),round(float(np.hypot(*(C-[x,z]).T).min()),1)])
out.sort(key=lambda p:-p[2]); json.dump({'note':'missing_1934.py: x, z, square metres, metres to the middle of the nearest house or monument of ours','places':out},open(HERE+'/missing-1934.json','w'),separators=(',',':'))
print('застроено на плане',int(plan.sum()),'м2, из них у нас пусто',int(free.sum()),'| мест',len(out),'площадью',sum(p[2] for p in out),'| от 100 м2:',sum(p[2]>=100 for p in out)); print(out[:14])
old=[-900,-500,400,900]; print('в старом городе:',sum(old[0]<p[0]<old[2] and old[1]<p[1]<old[3] for p in out))
