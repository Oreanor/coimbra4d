# Outlines for data/gone-houses.json off the town plan of 1934 in lines: the places of gaps-1934.json that are houses we lack (ticket 1063).
#   python -X utf8 gap_outlines_1934.py lower|upper|middle|out|4,5,15   ->   gap-outlines-<name>.json { no: { outline, area, floors, near } } and a picture beside it when a second argument names one
# The ground the plan has built and we do not, a quarter metre to a cell, traced, straightened (.6 m) and laid on the plan's own corners and on the walls of our houses beside it. The first side is the front:
# the longest one with four metres of open ground before it, a street of ours counting twice. floors: the middle of the neighbours' (40 m), at most 3: a guess.
import json,gzip,os,sys,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
HERE=os.path.dirname(os.path.abspath(__file__)); src=open(HERE+'/missing_1934.py',encoding='utf8').read(); what=sys.argv[1]; pic=sys.argv[2] if len(sys.argv)>2 else None; sys.argv=[sys.argv[0]]; exec(src[:src.index('free=plan&~')])
G_=json.load(open(HERE+'/gaps-1934.json'))['places']; pick=[g for g in G_ if (str(g['no']) in what.split(',') if what[0].isdigit() else g['zone']==what and g['why']=='gap')]
gone=[g for g in json.load(open(ROOT+'data/gone-houses.json',encoding='utf8')) if g['from']<=1934<g['to'] and not g.get('yard') and not g['id'].startswith('plan34-')]
P=[q@A[:,:2].T+A[:,2] for q in G]; OUR=[np.array(o,float) for o in ours]+[np.array(g['outline'],float) for g in gone]; F=4
box=lambda q:(q[:,0].min(),q[:,1].min(),q[:,0].max(),q[:,1].max()); PB=np.array([box(q) for q in P]); OB=np.array([box(q) for q in OUR])
streets=[np.array(s['line'] if 'line' in s else s.get('points',[]),float) for s in town_streets] if 'town_streets' in globals() else []
def hit(B,x0,z0,x1,z1): return np.nonzero((B[:,0]<x1)&(B[:,2]>x0)&(B[:,1]<z1)&(B[:,3]>z0))[0]
def raster(polys,x0,z0,w,h):
    im=Image.new('L',(w,h),0); d=ImageDraw.Draw(im)
    for q in polys: d.polygon([((x-x0)*F-.5,(z-z0)*F-.5) for x,z in q],fill=255)
    return im
mx=lambda im,r:im.filter(ImageFilter.MaxFilter(2*r+1)); mn=lambda im,r:im.filter(ImageFilter.MinFilter(2*r+1)); arr=lambda im:np.asarray(im)>0; img=lambda m:Image.fromarray((m*255).astype('uint8'))
def part(m,seed): # the piece of the mask that holds the seed, or its largest piece near it
    lab=np.zeros(m.shape,int); n=0; best=(0,None)
    for i,j in zip(*np.nonzero(m)):
        if lab[i,j]: continue
        n+=1; st=[(i,j)]; lab[i,j]=n; c=0; s=0
        while st:
            a,b=st.pop(); c+=1; s+=seed[a,b]
            for y,x in((a+1,b),(a-1,b),(a,b+1),(a,b-1)):
                if 0<=y<m.shape[0] and 0<=x<m.shape[1] and m[y,x] and not lab[y,x]: lab[y,x]=n; st.append((y,x))
        if s>best[0]: best=(s,n)
    return lab==best[1] if best[1] else None
def trace(m): # the outer edge of the mask, corner to corner of its cells
    nxt={}; H_,W_=m.shape; g=lambda i,j:0<=i<H_ and 0<=j<W_ and m[i,j]
    for i,j in zip(*np.nonzero(m)):
        if not g(i-1,j): nxt.setdefault((j,i),[]).append((j+1,i))
        if not g(i,j+1): nxt.setdefault((j+1,i),[]).append((j+1,i+1))
        if not g(i+1,j): nxt.setdefault((j+1,i+1),[]).append((j,i+1))
        if not g(i,j-1): nxt.setdefault((j,i+1),[]).append((j,i))
    loops=[]
    while nxt:
        s=next(iter(nxt)); p=s; l=[]
        while True:
            l.append(p); q=nxt[p].pop(); 
            if not nxt[p]: del nxt[p]
            p=q
            if p==s or p not in nxt: break
        loops.append(l)
    return np.array(max(loops,key=lambda l:abs(area(np.array(l,float)))),float)
def area(q): x,z=q[:,0],q[:,1]; return float((x*np.roll(z,-1)-np.roll(x,-1)*z).sum()/2)
def dp(p,e):
    if len(p)<3: return p
    a,b=p[0],p[-1]; d=b-a; l=math.hypot(*d); v=np.abs((p[:,0]-a[0])*d[1]-(p[:,1]-a[1])*d[0])/l if l>1e-6 else np.hypot(*(p-a).T); k=v.argmax()
    return np.array([a,b]) if v[k]<=e else np.vstack([dp(p[:k+1],e)[:-1],dp(p[k:],e)])
def ring(p,e): i=((p-p.mean(0))**2).sum(1).argmax(); p=np.roll(p,-i,0); j=((p-p[0])**2).sum(1).argmax(); return np.vstack([dp(p[:j+1],e)[:-1],dp(np.vstack([p[j:],p[:1]]),e)[:-1]])
out={}; bad=[]
for g in pick:
    x,z=g['at']; r=max(30,1.6*math.sqrt(g['area'])+25)
    x0,z0=math.floor(x-r),math.floor(z-r); w=h=int(2*r*F); pl=arr(mn(mx(raster([P[k] for k in hit(PB,x0,z0,x0+w/F,z0+h/F)],x0,z0,w,h),1),1)); near=[OUR[k] for k in hit(OB,x0,z0,x0+w/F,z0+h/F)]; near+=[np.array(o['outline'],float) for o in out.values() if np.hypot(*(np.mean(o['outline'],0)-[x,z]))<r+30]; us=arr(raster(near,x0,z0,w,h)) # (with what the larger places have taken already)
    fr=pl&~us; core=arr(mx(mn(img(fr),6),6))&fr # (what is thinner than three metres is how far the two drawings lie apart)
    seed=np.zeros(fr.shape,bool); cx,cy=int((x-x0)*F),int((z-z0)*F); k=int(max(6,math.sqrt(g['area'])*F*.7)); seed[max(0,cy-k):cy+k,max(0,cx-k):cx+k]=True; m=part(core,seed)
    if m is None: bad.append((g['no'],'nothing left')); continue
    full=m.copy(); 
    for _ in range(7): full=arr(mx(img(full),1))&fr # corners the opening has rounded
    full=arr(mn(mx(img(full),2),2))&~us; full=part(full,m)
    # a hall of many hundred metres had its roof in bays (air photographs): cut across, a bay some 13 m wide, square to its longest side
    bays=[(str(g['no']),full)]
    if full.sum()/F/F>650:
        q=ring(trace(full),.6*F)/F; e=np.roll(q,-1,0)-q; k=np.hypot(*e.T).argmax(); u=e[k]/np.hypot(*e[k]); I,J=np.nonzero(full); t=(J*u[0]+I*u[1])/F; t-=t.min(); n=max(1,round(t.max()/13)); b=np.minimum((t/t.max()*n).astype(int),n-1); bays=[]
        for c in range(n):
            mm=np.zeros_like(full); mm[I[b==c],J[b==c]]=True; c2=0
            while mm.sum()/F/F>35 and c2<4:
                one=part(mm,mm); bays.append((f"{g['no']}{'abcdefghijkl'[c]}{c2 or ''}",one)); mm&=~one; c2+=1
    done=[]
    for name,full in bays:
        p=ring(trace(full),.6*F)/F+[x0,z0]
        corners=np.vstack([P[k] for k in hit(PB,x0,z0,x0+w/F,z0+h/F)]+near) 
        # flush with the walls beside: a corner goes to a corner of theirs, else straight onto their wall
        walls=[(o[k],o[(k+1)%len(o)]) for o in near+done for k in range(len(o))]; own=np.vstack([o for o in near+done]) if near+done else np.zeros((0,2))
        for i,v in enumerate(p):
            d=np.hypot(*(own-v).T) if len(own) else np.array([9.])
            if d.min()<1.2: p[i]=own[d.argmin()]; continue
            c=(1.4,None)
            for a,b in walls:
                e=b-a; l=e@e
                if l<.04: continue
                t=(v-a)@e/l
                if 0<=t<=1:
                    q=a+e*t; r2=np.hypot(*(q-v))
                    if r2<c[0]: c=(r2,q)
            if c[1] is not None: p[i]=c[1]; continue
            d=np.hypot(*(corners-v).T); k=d.argmin()
            if d[k]<.9: p[i]=corners[k]
        keep=[i for i in range(len(p)) if np.hypot(*(p[i]-p[i-1]))>.4]; p=p[keep]; p=p[[i for i in range(len(p)) if np.hypot(*(p[i]-p[i-1]))>.05]]
        turn=lambda a,b,c:abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/(np.hypot(*(c-a))+1e-9); p=p[[i for i in range(len(p)) if turn(p[i-1],p[i],p[(i+1)%len(p)])>.2]]
        if len(p)<3 or abs(area(p))<35: bad.append((name,'too small')); continue
        if area(p)>0: p=p[::-1]
        # a short slanting side between two long ones is a corner the tracing has cut: they are drawn on till they meet
        k=0
        while k<len(p) and len(p)>4:
            a,b,c,d=(p[(k+t)%len(p)] for t in range(4)); u,v=b-a,c-d; l=np.hypot(*(c-b)); q=u[0]*v[1]-u[1]*v[0]
            if l<3.2 and np.hypot(*u)>1.5*l and np.hypot(*v)>1.5*l and abs(q)>.8*np.hypot(*u)*np.hypot(*v):
                t=((d-a)[0]*v[1]-(d-a)[1]*v[0])/q; m2=a+u*t
                if max(np.hypot(*(m2-b)),np.hypot(*(m2-c)))<3.2: p[(k+1)%len(p)]=m2; p=np.delete(p,(k+2)%len(p),0); k=0; continue
            k+=1
        # which side is the front: open ground outside it; the outlines run as those of the register do, with a negative area
        taken=pl|us; best=(-1,0)
        for i in range(len(p)):
            a,b=p[i],p[(i+1)%len(p)]; l=np.hypot(*(b-a)); n=np.array([a[1]-b[1],b[0]-a[0]])/l; s=0; t=0
            for f in np.linspace(.1,.9,9):
                ok=True
                for q in(1,2,3,4):
                    c=((a+(b-a)*f+n*q-[x0,z0])*F).astype(int); ok&=0<=c[0]<w and 0<=c[1]<h and not taken[c[1],c[0]]
                s+=ok
            v=min(l,16)*s/9
            if v>best[0]: best=(v,i)
        p=np.roll(p,-best[1],0); d=[(np.hypot(*(np.mean(hh.get('outline') or [hh['at']],0)-[x,z])),hh['floors']) for hh in town]; d=[f for v,f in d if v<40]
        o=raster([p],x0,z0,w,h); lap=(arr(o)&us).sum()/F/F
        out[name]={'outline':[[round(float(a),2),round(float(b),2)] for a,b in p],'area':round(abs(area(p))),'plan':g['area'],'floors':int(min(3,sorted(d)[len(d)//2])) if d else 1,'near':len(d),'front':round(best[0],1),'lap':round(float(lap),1),'sheet':g.get('sheet')}
        done.append(p)
json.dump(out,open(HERE+f'/gap-outlines-{what if not what[0].isdigit() else "some"}.json','w'),separators=(',',':')); print(len(out),'outlines; left out:',bad)
for k,v in out.items(): print(k,v['area'],'of',v['plan'],'corners',len(v['outline']),'floors',v['floors'],'open front',v['front'],'over ours',v['lap'])
if pic:
    c=np.vstack([v['outline'] for v in out.values()]); x0,z0=c.min(0)-15; x1,z1=c.max(0)+15; f=min(4,4000/max(x1-x0,z1-z0)); im=Image.new('RGB',(int((x1-x0)*f),int((z1-z0)*f)),'white'); d=ImageDraw.Draw(im); t=lambda q:[((x-x0)*f,(z-z0)*f) for x,z in q]
    for q in P: d.polygon(t(q),fill=(210,210,210))
    for q in OUR: q=t(q); d.line(q+q[:1],fill=(110,160,255))
    for k,v in out.items():
        q=t(v['outline']); d.line(q+q[:1],fill=(210,30,30),width=3); d.line(q[:2],fill=(0,140,40),width=6); d.text(np.mean(q,0),str(k),fill=(0,0,0))
    im.save(pic)
