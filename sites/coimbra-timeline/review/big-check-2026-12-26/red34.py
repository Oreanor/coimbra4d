import json,sys,numpy as np,math
from PIL import Image,ImageDraw,ImageFilter
S=sys.argv[1];D=json.load(open(S+'/dump.json'))['y1934'];R='C:/work/coimbra/sites/coimbra-timeline/';O=json.load(open(R+'data-in/old-plans.json',encoding='utf-8'))['sheets']
crop={'1934-11':(30,97,855,1130),'1934-16':(46,138,1215,1604),'1934-alta':(3,3,768,621)}
rng=np.random.default_rng(2)
for n in crop:
    s=O[n];im=Image.open(R+'images/'+s['file']).convert('RGB').filter(ImageFilter.GaussianBlur(1));a=np.asarray(im).astype(float);M=np.vstack([np.array(s['matrix']),[0,0,1]]);I=np.linalg.inv(M)
    red=((a[...,0]-(a[...,1]+a[...,2])/2)>(75 if n!='1934-11' else 88))&(a[...,0]>120);x0,y0,x1,y1=crop[n];mpp=abs(M[0,0]);print(n,'red share',red[y0:y1,x0:x1].mean().round(3))
    H=[[tuple((I@[q[0],q[1],1])[:2]) for q in h['r']] for h in D['h']];ours=Image.new('L',im.size,0);d=ImageDraw.Draw(ours);res=[]
    def share(p):
        xs=[q[0] for q in p];ys=[q[1] for q in p]
        if min(xs)<x0 or max(xs)>x1 or min(ys)<y0 or max(ys)>y1:return None
        bx=(int(min(xs)),int(min(ys)));m=Image.new('L',(int(max(xs))-bx[0]+2,int(max(ys))-bx[1]+2),0);ImageDraw.Draw(m).polygon([(u-bx[0],v-bx[1]) for u,v in p],fill=1);m=np.asarray(m).astype(bool);r=red[bx[1]:bx[1]+m.shape[0],bx[0]:bx[0]+m.shape[1]]
        return r[m[:r.shape[0],:r.shape[1]]].mean() if m.any() else None
    fake=[]
    for h,p in zip(D['h'],H):
        d.polygon(p,fill=255);v=share(p)
        if v is None:continue
        res.append((v,h));q=np.array(p);t=rng.uniform([x0,y0],[x1,y1]);f=share([tuple(z) for z in q-q.mean(0)+t]);fake.append(f) if f is not None else 0
    v=np.array([q[0] for q in res]);print('  houses',len(v),'share of red under them, median',np.median(v).round(2),'by chance',np.median(fake).round(2));
    for t in(.1,.25):print('   under',t,(v<t).sum(),'| by chance',(np.array(fake)<t).mean().round(2))
    print('   none:',[(round(np.mean([z[0] for z in h['r']])),round(np.mean([z[1] for z in h['r']])),h['f']) for q,h in res if q<.05][:40])
    for m in D['m']:
        A=math.radians(m['turn']);f=(math.sin(A),-math.cos(A));r=(-f[1],f[0]);w,dp=m['size'][:2];d.polygon([tuple((I@[m['at'][0]+r[0]*u-f[0]*g,m['at'][1]+r[1]*u-f[1]*g,1])[:2]) for u,g in((-w/2,0),(w/2,0),(w/2,dp),(-w/2,dp))],fill=255)
    k=int(3/mpp)*2+1;free=red&(np.asarray(ours.filter(ImageFilter.MaxFilter(max(3,k))))==0);free[:y0]=0;free[y1:]=0;free[:,:x0]=0;free[:,x1:]=0
    f=np.asarray(Image.fromarray((free*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3)))>0
    lab=np.zeros(f.shape,int);c=0;blobs=[]
    for y,x in zip(*np.nonzero(f)):
        if lab[y,x]:continue
        c+=1;st=[(y,x)];lab[y,x]=c;px=[]
        while st:
            b,e=st.pop();px.append((b,e))
            for g,h2 in((b+1,e),(b-1,e),(b,e+1),(b,e-1)):
                if 0<=g<f.shape[0] and 0<=h2<f.shape[1] and f[g,h2] and not lab[g,h2]:lab[g,h2]=c;st.append((g,h2))
        ar=len(px)*mpp**2
        if ar>90:my,mx=np.mean(px,0);w=M@[mx,my,1];blobs.append((round(ar),round(w[0]),round(w[1])))
    blobs.sort(reverse=True);print('   built on the plan, not ours:',len(blobs),'pieces,',sum(b[0] for b in blobs),'m2; largest (m2,x,z):',blobs[:22])
