# The plan of zones of the 1950s (library/owner-2026-12-25/plans/plans-195x-plano-regulador-zonamento.jpg: what then stood is in black, what was planned in red) laid on our metres.
#   python -I wing_plan.py --fit      affine by the houses of data/outlines.json.gz that stood by 1952 and by today's roads that are old  ->  wing-plan.json
# Only facts are read off it; the picture goes nowhere.
import json,gzip,sys,os,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
sys.stdout.reconfigure(encoding='utf8'); HERE=os.path.dirname(os.path.abspath(__file__)); PLAN=HERE+'/../library/owner-2026-12-25/plans/plans-195x-plano-regulador-zonamento.jpg'; OUT=HERE+'/wing-plan.json'
def black():
    a=np.asarray(Image.open(PLAN).convert('RGB')).astype(float); hi=a.max(-1); red=a[...,0]-(a[...,1]+a[...,2])/2
    return np.clip((150-hi)/70,0,1)*(red<60)
if __name__=='__main__' and '--fit' in sys.argv:
    d=json.loads(gzip.open(HERE+'/../../../data/outlines.json.gz').read()); H=[(np.array(h[3:],float).reshape(-1,2)/10,h[0],i) for i,h in enumerate(d['houses'][:8491])]; O=json.load(open(sys.argv[2],encoding='utf8'))
    X0,Z0,W,HT=-1900,-2600,5000,5600; K=2
    im=Image.new('L',(W//K,HT//K),0); dr=ImageDraw.Draw(im); t=lambda p:[((x-X0)/K,(z-Z0)/K) for x,z in p]
    for _,kind,name,p,_ in O['roads']:
        if kind in('primary','secondary','tertiary','residential','unclassified') : dr.line(t(p),fill=110,width=5)
        if kind.startswith('rail:'): dr.line(t(p),fill=110,width=4)
    for q,y,i in H:
        if y<=1952: dr.polygon(t(q),fill=255)
    B=black(); ys,xs=np.mgrid[640:1640:2,420:1290:2]; w=B[ys,xs].ravel(); X=xs.ravel().astype(float);Y=ys.ravel().astype(float); on=w>-1; w=w-w.mean()
    cx,cy,L=855.,1140.,430.; U=(X-cx)/L;V=(Y-cy)/L
    s=5.05;a=math.radians(-4.3); c0=np.array([1457.,1163.])-s*np.array([math.cos(a)*(930-cx)-math.sin(a)*(1232-cy),math.sin(a)*(930-cx)+math.cos(a)*(1232-cy)])
    P=np.array([c0[0],s*math.cos(a)*L,-s*math.sin(a)*L,c0[1],s*math.sin(a)*L,s*math.cos(a)*L])
    def score(P,T):
        i=((P[0]+P[1]*U+P[2]*V-X0)/K).astype(int).clip(0,T.shape[1]-1); j=((P[3]+P[4]*U+P[5]*V-Z0)/K).astype(int).clip(0,T.shape[0]-1); v=T[j,i]; v=v-v.mean(); return float((w*v).sum()/math.sqrt((w*w).sum()*(v*v).sum()+1e-9))
    E=np.eye(6); turn=np.array([0,0,-1.,0,1.,0]); grow=np.array([0,1.,0,0,0,1.])
    for sg_,steps in ((20,(80,40,20,10)),(8,(12,6,3)),(3,(4,2,1))):
        T=np.asarray(im.filter(ImageFilter.GaussianBlur(sg_/K)),float); b=score(P,T); print('blur',sg_,'start',round(b,3))
        for st in steps:
            for n in range(60):
                was=b
                for m in [E[0],E[3],turn,grow]+([E[1],E[2],E[4],E[5]] if sg_<20 else []):
                    for q in (1,-1):
                        c=score(P+m*q*st,T)
                        if c>b+1e-5: P=P+m*q*st;b=c
                if b==was: break
        print('  corr',round(b,3),P.round(1).tolist())
    M=[[P[1]/L,P[2]/L,P[0]-P[1]*cx/L-P[2]*cy/L],[P[4]/L,P[5]/L,P[3]-P[4]*cx/L-P[5]*cy/L]]; json.dump({'matrix':M,'corr':round(b,3)},open(OUT,'w')); print(M,'m/px',math.hypot(M[0][0],M[1][0]),math.hypot(M[0][1],M[1][1]),'turn',math.degrees(math.atan2(M[1][0],M[0][0])))
