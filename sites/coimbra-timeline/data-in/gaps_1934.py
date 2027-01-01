# Why the slice of 1934 has open ground where the town plan of 1934 draws houses (ticket 1063): each place of missing-1934.json sorted by its cause.
#   python -X utf8 gaps_1934.py [town.json.gz]   ->   gaps-1934.json { places: [{ no, at, area, zone, why, left, shift, house, iou, beside }] }. A minute or two. Runs missing_1934.py's own reading of the plan.
# why: 'join'     - the plan lies aside here: moved as its neighbours ask (6 m at most, 12 m outside the town), under 40 % of the place is left open
#      'moved'    - a house of ours stands beside, on ground the plan leaves open, about as large and under 12 m away (25 m outside the town): most likely the same house
#      'dated'    - today's house has the very shape of the place (overlap .6 of both together), but our register puts it after 1934. NOT a proof that it stood: where the original sheets reach, they confirm 31 such houses and deny 52 (none of 20 dated 1935-44)
#      'monument' - the place leans on a building of its own (data/monuments.json) with half of its touching edge or more: that building's outline differs from the plan
#      'later'    - the original sheets of 1934 (plan-1934.json.gz, by blocks_1934.py) reach the place and show open ground: the lines of the thesis have a house built after them
#      'gap'      - none of these: a house of 1934 that we lack
import json,gzip,os,sys,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
HERE=os.path.dirname(os.path.abspath(__file__)); src=open(HERE+'/missing_1934.py',encoding='utf8').read(); exec(src[:src.index('free=plan&~')])
gone=[g for g in json.load(open(ROOT+'data/gone-houses.json',encoding='utf8')) if g['from']<=1934<g['to'] and not g.get('yard')]
nh=len(town); houses=ours[:nh]+[g['outline'] for g in gone]; mons=ours[nh:]
grow=lambda m,r:np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(2*r+1)))>0
hm=np.asarray(drawn(houses))>0; mm=np.asarray(drawn(mons))>0; our=hm|mm
free=plan&~(np.asarray(drawn(houses+mons,3))>0); im=Image.fromarray((free*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3)); free=np.asarray(im)>0
O=json.loads(gzip.open(ROOT+'data/outlines.json.gz').read()); T=[(n,h[0],np.array(h[3:],float).reshape(-1,2)/10) for n,h in enumerate(O['houses'])]; Tc=np.array([t[2].mean(0) for t in T])
def cells(poly):
    p=np.array(poly,float)-[X0,Z0]; a=np.floor(p.min(0)).astype(int)-1; b=np.ceil(p.max(0)).astype(int)+2
    if a[0]<0 or a[1]<0 or b[0]>W or b[1]>H: return None
    im=Image.new('L',tuple(int(v) for v in b-a),0); ImageDraw.Draw(im).polygon([tuple(map(float,q-a)) for q in p],fill=1); i,j=np.nonzero(np.asarray(im)); return i+a[1],j+a[0]
import base64
K=json.loads(gzip.open(HERE+'/plan-1934.json.gz').read()); un=lambda b:np.unpackbits(np.frombuffer(base64.b64decode(b),'uint8'),bitorder='little')[:K['w']*K['h']].reshape(K['h'],K['w'])>0; known,bits=un(K['known']),un(K['bits'])
near2=grow(plan,1); lone=[]
for o in houses:
    c=cells(o)
    if c and len(c[0]) and near2[c].mean()<.35: lone.append((*np.mean(o,axis=0),len(c[0])))
lone=np.array(lone); seen=np.zeros_like(free); out=[]
def zone(x,z): return 'lower' if -720<x<-300 and -480<z<230 else 'upper' if -300<=x<330 and -190<z<330 else 'middle' if -760<x<620 and -760<z<560 else 'out'
for i,j in zip(*np.nonzero(free)):
    if seen[i,j]: continue
    st=[(i,j)]; seen[i,j]=True; got=[]
    while st:
        p,q=st.pop(); got.append((p,q))
        for a,b in((p+1,q),(p-1,q),(p,q+1),(p,q-1)):
            if 0<=a<H and 0<=b<W and free[a,b] and not seen[a,b]: seen[a,b]=True; st.append((a,b))
    n=len(got)
    if n<45: continue
    g=np.array(got); f=g-g.mean(0)
    if 4*math.sqrt(max(np.linalg.eigvalsh(np.cov(f.T))[0],0))<4: continue
    cz,cx=g.mean(0); x,z=X0+cx+.5,Z0+cz+.5; zo=zone(x,z); far=12 if zo=='out' else 6; R=70
    i0,j0=max(far,int(g[:,0].min())-R),max(far,int(g[:,1].min())-R); i1,j1=min(H-far,int(g[:,0].max())+R),min(W-far,int(g[:,1].max())+R)
    p=plan[i0:i1,j0:j1].copy(); k=(g[:,0]>=i0)&(g[:,0]<i1)&(g[:,1]>=j0)&(g[:,1]<j1); p[g[k,0]-i0,g[k,1]-j0]=False; best=(-1,0,0); size=p.sum()
    if size>300:
        for a in range(-far,far+1):
            for b in range(-far,far+1):
                v=(p&our[i0+a:i1+a,j0+b:j1+b]).sum()/size-.004*math.hypot(a,b)
                if v>best[0]: best=(v,a,b)
    _,a,b=best; wide=grow(our[i0-far:i1+far,j0-far:j1+far],1); q=g[k]+[a-i0+far,b-j0+far]; left=float((~wide[q[:,0],q[:,1]]).mean()) if len(q) else 1.
    rec={'no':0,'at':[round(x,1),round(z,1)],'area':n,'zone':zo,'why':'gap','left':round(left,2),'shift':[int(b),int(a)]}
    me=np.zeros((g[:,0].ptp()+9,g[:,1].ptp()+9),bool) if hasattr(g,'ptp') else np.zeros((np.ptp(g[:,0])+9,np.ptp(g[:,1])+9),bool); s=g.min(0)-4; me[g[:,0]-s[0],g[:,1]-s[1]]=True
    rim=grow(me,3)&~me; I,J=np.nonzero(rim); I=np.clip(I+s[0],0,H-1); J=np.clip(J+s[1],0,W-1); th,tm=hm[I,J].mean(),mm[I,J].mean(); rec['beside']=[round(float(th),2),round(float(tm),2)]
    for t in np.nonzero(np.hypot(*(Tc-[x,z]).T)<40)[0]:
        num,built,poly=T[t]; c=cells(poly)
        if built<=1934 or not c: continue
        y,u=c[0]-s[0],c[1]-s[1]; ok=(y>=0)&(u>=0)&(y<me.shape[0])&(u<me.shape[1]); both=me[y[ok],u[ok]].sum(); v=both/(n+len(c[0])-both)
        if v>rec.get('iou',.25): rec['iou'],rec['house'],rec['built']=round(float(v),2),num,built
    u,v=g[:,0]+Z0-K['z0'],g[:,1]+X0-K['x0']; ok=(u>=0)&(v>=0)&(u<K['h'])&(v<K['w']); ok[ok]=known[u[ok],v[ok]]
    if ok.mean()>.9: rec['sheet']=round(float(bits[u[ok],v[ok]].mean()),2)
    if left<.4: rec['why']='join'
    elif rec.get('sheet',1)<.25: rec['why']='later'
    elif rec.get('iou',0)>=.6: rec['why']='dated'
    elif tm>=.5*(tm+th) and tm>.12: rec['why']='monument'
    else:
        d=np.hypot(*(lone[:,:2]-[x,z]).T); ok=np.nonzero((d<(25 if zo=='out' else 12))&(lone[:,2]/n>.55)&(lone[:,2]/n<1.8))[0]
        if len(ok): rec['why']='moved'; m=ok[d[ok].argmin()]; rec['beside_house']=[round(float(v),1) for v in lone[m]]
    out.append(rec)
out.sort(key=lambda r:-r['area'])
for k,r in enumerate(out): r['no']=k+1
json.dump({'note':'gaps_1934.py: see there. at: x, z in metres; left: share still open once the plan is moved by shift; beside: share of its edge on our houses, on monuments','places':out},open(HERE+'/gaps-1934.json','w'),separators=(',',':'))
from collections import Counter
c=Counter(); m=Counter()
for r in out: c[r['zone'],r['why']]+=1; m[r['zone'],r['why']]+=r['area']
print(len(out),'мест')
for zo in('lower','upper','middle','out'): print(zo,{w:(c[zo,w],m[zo,w]) for w in('gap','later','dated','monument','moved','join')})
