# Which of today's houses already stood on the plans of about 1880, 1934, 1960 and 1978: the share of each outline that the plan shows built over.
#   python -I old_plans.py --fit 1934-11     lays one sheet on today's outlines anew (half a minute each) and keeps the matrix in old-plans.json
#   python -I old_plans.py                   reads all sheets under every outline -> old-plans.json {sheets, houses: [[1880, 1934, 1960, 1978], ...]}, null: the plan does not reach the house
# Only facts are read off the plans; no picture of them goes on. Metres from the forum, x east, z south.
import json,gzip,sys,os,math,numpy as np,base64,time
from PIL import Image,ImageDraw,ImageFilter
sys.stdout.reconfigure(encoding='utf8'); HERE=os.path.dirname(os.path.abspath(__file__)); IM=HERE+'/../../../library/coimbra/plans/images/'; OUT=HERE+'/old-plans.json'; t0=time.time()
d=json.loads(gzip.open(HERE+'/../../../data/outlines.json.gz').read()); H=d['houses']; Q=[np.array(h[3:],float).reshape(-1,2)/10 for h in H]
# name: file, part of the picture inside the frame, start of the fit [pixel, its place in metres, metres a pixel across, down], how a house is told from paper
S={'1934-11':('coimbra/1934-town-plan-sheet-11-coimbra-47.png',(30,97,855,1130),(431,1030,824,111,.96,.96),'red'),'1934-16':('alta/1934-town-plan-sheet-16-river-and-park-alta-422.jpg',(46,138,1215,1604),(1138,410,363,369,.68,.68),'red'),
 '1934-alta':('alta/1934-town-plan-of-1934-1-1000-the-whole-alta-before-the-works-alta-1.png',(3,3,768,621),(745,598,363,369,1.09,1.09),'red'),'1960-alta':('alta/1960-town-plan-of-1960-the-alta-while-the-last-blocks-still-alta-2.png',(3,3,768,621),(745,598,363,369,1.09,1.09),'dark'),'1978-low':('coimbra/1978-town-plan-sheet-lower-town-coimbra-48.png',(36,60,1000,636),(733,568,-110,35,.826,.87),'dark')}
keep=json.load(open(OUT,encoding='utf8')) if os.path.exists(OUT) else {'sheets':{}}
def smooth(a,k): return np.asarray(Image.fromarray(np.clip(a,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(k)),float)
def level(name): # each pixel against the paper beside it: well under 1 where a house is drawn
    f,(x0,y0,x1,y1),_,how=S[name]; a=np.asarray(Image.open(IM+f).convert('RGB').filter(ImageFilter.GaussianBlur(.8))).astype(float); v=(a[...,1]+a[...,2])/2/(a[...,0]+1) if how=='red' else a.mean(-1)/255; return v,(x0,y0,x1,y1)
def on_sheet(m): inv=np.linalg.inv(np.vstack([m,[0,0,1]])); return lambda q:(inv@np.c_[q,np.ones(len(q))].T)[:2].T
def paper(v,built,crop,how): # the usual value of the open ground within some 60 pixels
    s=8; h,w=v.shape[0]//s,v.shape[1]//s; ok=~built&(v<1.0 if how=='red' else True)&(v>.55); ok[:crop[1]]=False; ok[crop[3]:]=False; ok[:,:crop[0]]=False; ok[:,crop[2]:]=False; e=np.linspace(.55,1.0,46); acc=np.zeros((45,h,w))
    b=np.digitize(v,e)-1
    for k in range(45): acc[k]=(ok&(b==k))[:h*s,:w*s].reshape(h,s,w,s).sum((1,3))
    r=9
    for ax in (1,2): c=np.cumsum(np.pad(acc,[(0,0)]+[(r+1,r) if a==ax else (0,0) for a in (1,2)],mode='edge' if False else 'constant'),ax); acc=np.take(c,range(2*r+1,c.shape[ax]),ax)-np.take(c,range(0,c.shape[ax]-2*r-1),ax)
    acc=acc+np.roll(acc,1,0)+np.roll(acc,-1,0) if how=='red' else acc+np.roll(acc,1,0); top=e[acc.argmax(0)]+.005
    if how=='dark': c=np.cumsum(acc,0)/np.maximum(1,acc.sum(0)); top=e[(c<.75).sum(0).clip(0,44)]
    im=Image.fromarray((top*250).astype('uint8')).filter(ImageFilter.GaussianBlur(3)).resize((v.shape[1],v.shape[0]),Image.BILINEAR); return np.asarray(im,float)/250
if '--fit' in sys.argv:
    R0=1300; W=2*R0; im=Image.new('L',(W,W),0); dr=ImageDraw.Draw(im)
    for q in Q: dr.polygon([(x+R0,z+R0) for x,z in q],fill=255)
    for name in sys.argv[2:]:
        v,crop=level(name); x0,y0,x1,y1=crop; how=S[name][3]; p=S[name][2]; bg=paper(v,np.zeros(v.shape,bool),crop,how); mask=v/bg<(.88 if how=='red' else .93)
        X,Y=np.meshgrid(np.arange(x0,x1,2),np.arange(y0,y1,2)); X=X.ravel();Y=Y.ravel(); w=mask[Y,X].astype(float); w-=w.mean(); cx,cy,L=(x0+x1)/2,(y0+y1)/2,(x1-x0)/2; U=(X-cx)/L;V=(Y-cy)/L; P=np.array([p[2]+(cx-p[0])*p[4],L*p[4],0,p[3]+(cy-p[1])*p[5],0,L*p[5]])
        def score(P,T): i=(P[0]+P[1]*U+P[2]*V+R0).astype(int).clip(0,W-1); j=(P[3]+P[4]*U+P[5]*V+R0).astype(int).clip(0,W-1); t=T[j,i]; t=t-t.mean(); return float((w*t).sum()/math.sqrt((w*w).sum()*(t*t).sum()+1e-9))
        E=np.eye(6); turn=np.array([0,0,-1.,0,1.,0]); grow=np.array([0,1.,0,0,0,1.])
        for s,steps in ((10,(24,12,6)),(4,(6,3,1.5)),(1.5,(1.5,.75,.4))):
            T=np.asarray(im.filter(ImageFilter.GaussianBlur(s)),float); b=score(P,T)
            for st in steps:
                for n in range(40):
                    was=b
                    for m in [E[0],E[3],turn,grow]+([E[1],E[2],E[4],E[5]] if s<10 else []):
                        for sg in (1,-1):
                            c=score(P+m*sg*st,T)
                            if c>b+1e-5: P=P+m*sg*st;b=c
                    if b==was: break
        M=[[P[1]/L,P[2]/L,P[0]-P[1]*cx/L-P[2]*cy/L],[P[4]/L,P[5]/L,P[3]-P[4]*cx/L-P[5]*cy/L]]; keep['sheets'][name]={'file':S[name][0],'matrix':M,'corr':round(b,3)}; print(name,'corr %.3f'%b,'m/px %.4f %.4f turn %.2f'%(math.hypot(M[0][0],M[1][0]),math.hypot(M[0][1],M[1][1]),math.degrees(math.atan2(M[1][0],M[0][0]))),round(time.time()-t0),'s')
    json.dump(keep,open(OUT,'w',encoding='utf8'),separators=(',',':')); sys.exit()
def inside(r,x,z):
    on=np.zeros(x.shape,bool)
    for (ax,az),(bx,bz) in zip(r,np.roll(r,1,0)):
        if az!=bz: on^=((az>z)!=(bz>z))&(x<(bx-ax)*(z-az)/(bz-az)+ax)
    return on
def cells(u,w,h,f=1): # middles of the pixels in a ring, or a few points where it is tiny
    x0,y0=u.min(0);x1,y1=u.max(0); s=max(.5,min(1,(x1-x0)/6,(y1-y0)/6)); X,Y=np.meshgrid(np.arange(x0+s/2,x1,s),np.arange(y0+s/2,y1,s)); X=X.ravel();Y=Y.ravel(); on=inside(u,X,Y); return X[on],Y[on]
R=[[None]*4 for _ in H]; b=d['blocks']; bits=np.unpackbits(np.frombuffer(base64.b64decode(b['bits']),np.uint8),bitorder='little')[:b['w']*b['h']].reshape(b['h'],b['w'])
for i,q in enumerate(Q):
    x,z=cells(q,0,0)
    if not len(x): x,z=q.mean(0)[:,None]
    a=(x-b['x0']).astype(int);c=(z-b['z0']).astype(int); ok=(a>=0)&(c>=0)&(a<b['w'])&(c<b['h'])
    if ok.mean()>.7: R[i][0]=round(float(bits[c[ok],a[ok]].mean()),2)
for name,col in (('1934-alta',1),('1934-11',1),('1934-16',1),('1960-alta',2),('1978-low',3)):
    v,crop=level(name); how=S[name][3]; to=on_sheet(np.array(keep['sheets'][name]['matrix'])); U=[to(q) for q in Q]; built=Image.new('L',(v.shape[1],v.shape[0]),0); dr=ImageDraw.Draw(built)
    own=[i for i,u in enumerate(U) if u[:,0].min()>=crop[0] and u[:,1].min()>=crop[1] and u[:,0].max()<=crop[2] and u[:,1].max()<=crop[3]]
    for i in own: dr.polygon([tuple(p) for p in U[i]],fill=1)
    B=np.asarray(built)>0; r=v/paper(v,B,crop,how); drawn=(r<.9 if how=='red' else r<.945 if name[:4]=='1978' else r<.85).astype(float)
    # the paper has stretched: the best shift, up to 4 m, for every patch of some 100 m
    sc=math.hypot(*np.array(keep['sheets'][name]['matrix'])[:,0]); st=100/sc; far=int(round(4/sc)); fine=smooth(drawn*255,.7)/255; shift={}; F=B.astype(float)
    for gy in range(int(crop[3]/st)+1):
        for gx in range(int(crop[2]/st)+1):
            ax,ay=int(max(crop[0]+far,(gx-.3)*st)),int(max(crop[1]+far,(gy-.3)*st)); bx,by=int(min(crop[2]-far,(gx+1.3)*st)),int(min(crop[3]-far,(gy+1.3)*st))
            if bx-ax<20 or by-ay<20: continue
            f=F[ay:by,ax:bx]; f=f-f.mean(); best=(-9,0,0)
            for sy in range(-far,far+1):
                for sx in range(-far,far+1): g=fine[ay+sy:by+sy,ax+sx:bx+sx]; best=max(best,(float((f*g).sum())-1e-3*(sx*sx+sy*sy),-abs(sx)-abs(sy),(sx,sy)))
            shift[gx,gy]=best[2] if best[0]>0 else (0,0)
    n=[0,0,0]
    for i in own:
        u=U[i]; m=u.mean(0); sx,sy=shift.get((int(m[0]/st),int(m[1]/st)),(0,0)); x,y=cells(u,0,0)
        if not len(x): continue
        s=float(drawn[(y+sy).astype(int).clip(0,v.shape[0]-1),(x+sx).astype(int).clip(0,v.shape[1]-1)].mean()); s=round(s,2)
        if R[i][col] is None or name!='1934-alta': R[i][col]=s
        n[0 if s<.25 else 1 if s<.5 else 2]+=1
    print(name,'houses',len(own),'free ground',n[0],'in part',n[1],'built over',n[2],'| usual shift px',np.abs(np.array(list(shift.values()))).mean(0).round(1).tolist(),round(time.time()-t0),'s',flush=True)
keep.update({'note':'share of the outline of each house of data/outlines.json.gz that is built over on the plans of about 1880 (blocks of outlines.json.gz), 1934, 1960 and 1978; null: not on the sheets we have','order':['1880','1934','1960','1978'],'houses':R}); json.dump(keep,open(OUT,'w',encoding='utf8'),separators=(',',':'))
