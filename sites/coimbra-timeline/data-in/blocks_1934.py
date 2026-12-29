# The ground that was built over in 1934, square metre by square metre, off the large sheets of the town plan of 1:1000 (J. Baptista Lopes, 1932-34) that we have.
#   python -I blocks_1934.py --fit gaps1-515 alta-423   lays these two details on today's outlines and keeps the matrices in blocks-1934.json (some 20 seconds each)
#   python -I blocks_1934.py [picture.png]              -> data/plan-1934.json.gz { x0, z0, w, h, known, bits }: known, the sheets reach the place; bits, it is built over
# WHY: made-up houses of 1934 were set by the plan of about 1880 (blocks of outlines.json.gz), for the plan of 1934 had only been asked about houses that still stand. So they stood in streets
# and squares that had been cleared in the fifty years between, before the Hotel Astoria too. scripts/town/plots.mjs asks this file first and that of 1880 only where no sheet reaches.
# The small map of about 1934 (Calmeiro 2021, fig. 13) is NOT used: it calls 39 of 48 places built that the large sheets show empty (27.12.2026).
# Only facts are read off the plans; no picture of them goes on. Metres from the forum, x east, z south.
import json,sys,os,math,gzip,base64,numpy as np
from PIL import Image,ImageDraw,ImageFilter
HERE=os.path.dirname(os.path.abspath(__file__)); FITS=HERE+'/blocks-1934.json'; args=sys.argv[1:]
src=open(HERE+'/old_plans.py',encoding='utf8').read(); own=json.load(open(FITS,encoding='utf8')) if os.path.exists(FITS) else {'sheets':{}}
MORE={'gaps1-515':('gaps1/1932-1934-town-plan-baptista-lopes-santa-cruz-detail-colour-gaps1-515.jpg',(2,2,950,430),(410,386,-229,-236,.267,.267),'red'),'alta-423':('alta/1934-town-plan-detail-santa-cruz-and-corpo-de-deus-alta-423.jpg',(2,2,1198,798),(437,130,-225,-237,.212,.212),'red')}
G={'__file__':HERE+'/old_plans.py','__name__':'old_plans'}; sys.argv=['old_plans.py']+(args if '--fit' in args else [])
a=src.index("if '--fit' in sys.argv:"); b=src.index('def inside(r,x,z):'); exec(compile(src[:a],'old_plans','exec'),G); G['S'].update(MORE)
if '--fit' in args:
    G['keep']={'sheets':{}}; G['OUT']=FITS+'.new'
    try: exec(compile(src[a:b],'old_plans','exec'),G)
    except SystemExit: pass
    os.remove(FITS+'.new'); own['sheets'].update(G['keep']['sheets']); json.dump(own,open(FITS,'w',encoding='utf8'),indent=1); sys.exit()
sheets={**G['keep']['sheets'],**own['sheets']}; Q=G['Q']; H=G['H']; X0,Z0,W,HT=-460,-920,1800,1700
known=np.zeros((HT,W),bool); bits=np.zeros((HT,W),bool); xs,zs=np.meshgrid(np.arange(W)+X0+.5,np.arange(HT)+Z0+.5)
early=[i for i in range(len(H)) if H[i][0]<=1934]; report={}
for name in ('1934-alta','1934-11','1934-16','alta-423','gaps1-515'): # (the finer goes over the coarser)
    if name not in sheets: continue
    v,crop=G['level'](name); M=np.array(sheets[name]['matrix']); to=G['on_sheet'](M); U=[to(q) for q in Q]; built=Image.new('L',(v.shape[1],v.shape[0]),0); dr=ImageDraw.Draw(built)
    for i in early:
        u=U[i]
        if u[:,0].max()>crop[0] and u[:,1].max()>crop[1] and u[:,0].min()<crop[2] and u[:,1].min()<crop[3]: dr.polygon([tuple(p) for p in u],fill=1)
    F=(np.asarray(built)>0).astype(float); r=v/G['paper'](v,F>0,crop,'red'); drawn=(r<.9).astype(float); sc=math.hypot(*M[:,0]); far=int(round(5/sc)); st=100/sc; fine=G['smooth'](drawn*255,.7)/255
    # the paper has stretched: the best shift, up to 5 m, for every patch of some 100 m, and evenly from one patch to the next
    nx,ny=max(1,int(round((crop[2]-crop[0])/st))),max(1,int(round((crop[3]-crop[1])/st))); SX,SY=np.zeros((ny,nx)),np.zeros((ny,nx)); step=max(1,far//10)
    for gy in range(ny):
        for gx in range(nx):
            cx,cy=crop[0]+(gx+.5)*(crop[2]-crop[0])/nx,crop[1]+(gy+.5)*(crop[3]-crop[1])/ny; ax,ay,bx,by=(int(t) for t in (max(crop[0]+far,cx-.8*st),max(crop[1]+far,cy-.8*st),min(crop[2]-far,cx+.8*st),min(crop[3]-far,cy+.8*st))); f=F[ay:by,ax:bx]
            if f.size<400 or f.mean()<.03: continue
            f=f-f.mean(); SX[gy,gx],SY[gy,gx]=max((float((f*fine[ay+sy:by+sy,ax+sx:bx+sx]).sum())/f.size-2e-4*(sx*sx+sy*sy)*sc*sc,sx,sy) for sy in range(-far,far+1,step) for sx in range(-far,far+1,step))[1:]
    inv=np.linalg.inv(np.vstack([M,[0,0,1]])); px=inv[0,0]*xs+inv[0,1]*zs+inv[0,2]; py=inv[1,0]*xs+inv[1,1]*zs+inv[1,2]; ok=(px>crop[0]+3)&(px<crop[2]-3)&(py>crop[1]+3)&(py<crop[3]-3)
    gx=np.clip((px-crop[0])/(crop[2]-crop[0])*nx-.5,0,nx-1); gy=np.clip((py-crop[1])/(crop[3]-crop[1])*ny-.5,0,ny-1); i0,j0=np.minimum(gy.astype(int),max(0,ny-2)),np.minimum(gx.astype(int),max(0,nx-2)); i1,j1=np.minimum(i0+1,ny-1),np.minimum(j0+1,nx-1); t,s=gy-i0,gx-j0
    even=lambda V:(V[i0,j0]*(1-s)+V[i0,j1]*s)*(1-t)+(V[i1,j0]*(1-s)+V[i1,j1]*s)*t; px,py=px+even(SX),py+even(SY)
    soft=np.asarray(Image.fromarray((drawn*255).astype('uint8')).filter(ImageFilter.GaussianBlur(max(.6,.5/sc))),float)/255; on=soft[np.clip(py.round().astype(int),0,v.shape[0]-1),np.clip(px.round().astype(int),0,v.shape[1]-1)]>.42
    bits[ok]=on[ok]; known|=ok; print(name,'metres to a pixel %.3f'%sc,'known m2',int(ok.sum()),'built %.2f'%on[ok].mean(),'shift, m: usual %.1f %.1f'%(np.abs(SX).mean()*sc,np.abs(SY).mean()*sc),flush=True)
# thin lines (tram rails, borders, letters) go, and the white joints between two houses close
im=lambda m:Image.fromarray((m*255).astype('uint8')); bits=np.asarray(im(bits).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3)))>0; bits=np.asarray(im(bits).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3)))>0; bits&=known
def share(q):
    x,z=G['cells'](q,0,0) if 'cells' in G else (None,None); a=(x-X0).astype(int); c=(z-Z0).astype(int); k=(a>=0)&(c>=0)&(a<W)&(c<HT)
    return float(bits[c[k],a[k]].mean()) if k.any() and known[c[k],a[k]].mean()>.9 else None
exec(compile(src[b:src.index('R=[[None]*4')],'old_plans','exec'),G)
for label,test in (('stood by 1930',lambda y:y<=1930),('built after 1965',lambda y:y>1965)):
    v=[s for s in (share(Q[i]) for i in range(len(H)) if test(H[i][0])) if s is not None]; print(label,len(v),'built over .5 and more: %.2f'%np.mean([s>=.5 for s in v]),'under .25: %.2f'%np.mean([s<.25 for s in v]))
pack=lambda m:base64.b64encode(np.packbits(m.ravel(),bitorder='little').tobytes()).decode()
out={'note':'By sites/coimbra-timeline/data-in/blocks_1934.py: ground built over in 1934 by the large sheets of the town plan 1:1000 (J. Baptista Lopes, 1932-34), squares of a metre from x0, z0','x0':X0,'z0':Z0,'w':W,'h':HT,'known':pack(known),'bits':pack(bits)}
TO=os.environ.get('PLAN34') or HERE+'/../../../data/plan-1934.json.gz'; open(TO,'wb').write(gzip.compress(json.dumps(out).encode(),9,mtime=0)); print('written',TO,os.path.getsize(TO)//1024,'KB')
if args:
    p=np.full((HT,W,3),200,'uint8'); p[known]=(250,245,235); p[bits]=(205,90,70); I=Image.fromarray(p); d=ImageDraw.Draw(I)
    for i in early: d.polygon([(x-X0,z-Z0) for x,z in Q[i]],outline=(0,60,160))
    I.save(args[0])
