"""The sculpture of the Fonte da Nogueira: the triton, the fish whose jaws he parts, the two tails, the Virgin of the niche and the rocks of the grotto.
Run from the root with numpy and node: python -X utf8 scripts/town/nogueira-figures.py [piece ...]  -> lib/town/monuments/nogueiraCast.ts

In mm from the axis of the wall (to the viewer's right), up from the floor of the court and out from the wall. The group is drawn in the pixels of the
close-up with the head still on (kafekultura, 2008) and carried to its depth by q(): that camera agrees with the telephoto of April 2009 and the photograph
of March 2015 to 2-3 cm. What lies behind, and the thickness of the relief, is a guess. See dossiers/triton.md.
"""
from importlib import import_module
from multiprocessing import Pool
from pathlib import Path
import base64, sys, zlib
import numpy as np

s = import_module("camoes-lion")
s.reduce_mesh = s.thin
cord, oval, section = s.cord, s.oval, s.section


def plane(point, normal, lo, hi):
    """Cut flat what stands before a plane, inside a box."""
    n = s.unit(np.array(normal, float)); a = [np.searchsorted(s.coord[i], [lo[i], hi[i]]) for i in range(3)]; sl = tuple(slice(*t) for t in a)
    x, y, z = np.ix_(*(s.coord[i][sl[i]] for i in range(3))); np.maximum(s.field[sl], (x-point[0])*n[0]+(y-point[1])*n[1]+(z-point[2])*n[2], out=s.field[sl])


def skin(limit):
    """The mesh of the field; what reaches the edge of the block, always the side in the rock, is closed there."""
    for i in range(3):
        f = np.moveaxis(s.field, i, 0)
        for j in (0, 1, -1, -2): np.maximum(f[j], 1, out=f[j])
    return s.reduce_skin(limit)


def smooth(rows, n=6):
    """A cord through the given stations without corners."""
    return s.cubic([(i, *r) for i, r in enumerate(rows)], np.linspace(0, len(rows)-1, n*(len(rows)-1)+1))


CAM,F=np.array([43.,1000.,1500.]),1275.
def q(px,py,z,*r):
    """A pixel of the close-up with the head still on (1240 px wide) at a distance from the wall, radii with it."""
    k=(CAM[2]-z)/F
    return (CAM[0]+(px-620)*k, CAM[1]-(py-443)*k, z, *(a*k for a in r))


def line(rows,n=5): return smooth([q(*r) for r in rows],n)


def tube(rows,pattern=None,k=14,n=26,flat=1.):
    """A body swept along a line; `pattern(along, round, r)` raises its skin in mm: along in mm from the start, round in radians from the side of the visitor, clockwise along the way."""
    p=line(rows,n); c,r=p[:,:3],p[:,3]; t=np.gradient(c,axis=0); t/=np.linalg.norm(t,axis=1)[:,None]
    run=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]
    front=np.array([0,0,1.])-t*t[:,2:3]; front/=np.linalg.norm(front,axis=1)[:,None]; side=np.cross(t,front)
    lo,hi=c.min(0)-r.max()-k-8,c.max(0)+r.max()+k+8
    sl=tuple(slice(*np.searchsorted(s.coord[i],[lo[i],hi[i]])) for i in range(3)); X,Y,Z=np.meshgrid(*(s.coord[i][sl[i]] for i in range(3)),indexing='ij')
    P=np.stack([X,Y,Z],-1).reshape(-1,3).astype('f'); best=np.full(len(P),1e9,'f'); who=np.zeros(len(P),'i4')
    for i in range(len(c)):
        # within reach of this station only
        b=[np.searchsorted(s.coord[a][sl[a]],[c[i,a]-r[i]-k-16,c[i,a]+r[i]+k+16]) for a in range(3)]
        g=np.ix_(*(np.arange(*b[a]) for a in range(3))); d=sum((s.coord[a][sl[a]][g[a]]-c[i,a])**2 for a in range(3))**.5-r[i]
        box=best.reshape(X.shape)[tuple(slice(*b[a]) for a in range(3))]; w=who.reshape(X.shape)[tuple(slice(*b[a]) for a in range(3))]; m=d<box; box[m]=d[m]; w[m]=i
    near=best<60; i=who[near]; v=P[near]-c[i]; a=np.einsum('ij,ij->i',v,t[i]); d=best[near]
    # between two stations: slide along the axis
    al=run[i]+a; rr=np.interp(al,run,r); cc=np.stack([np.interp(al,run,c[:,j]) for j in range(3)],1); v=P[near]-cc; R=np.linalg.norm(v,axis=1); cap=(al<0)|(al>run[-1]); d=np.where(cap,d,R-rr)
    if pattern is not None:
        ang=np.arctan2(np.einsum('ij,ij->i',v,side[i]),np.einsum('ij,ij->i',v,front[i])); band=abs(d)<14; h=np.zeros_like(d); h[band]=pattern(al[band],ang[band],rr[band],run[-1]); d=d-h
    out=best.copy(); out[near]=d; s.blend(sl,out.reshape(X.shape),k)


def scales(pitch,around,lift=4.,shrink=None):
    """Rows of round scales lying over each other, the free edges away from the head, a groove round each."""
    def f(al,an,r,L):
        g=np.linspace(0,L,300); w=np.interp(g,*shrink) if shrink else np.ones(300); n=np.r_[0,np.cumsum(np.diff(g)/(pitch*(w[1:]+w[:-1])/2))]
        v=np.interp(al,g,n); size=np.interp(al,g,w); u=an/(2*np.pi)*around; row=np.floor(v)
        def one(j):
            k=row-j; x=u-.5*(k%2); x=np.abs(x-np.round(x))*2; t=v-k; return t,.72+.72*np.sqrt(np.maximum(0,1-x**2))
        t0,e0=one(0); t1,e1=one(1); low=.10+.75*t0/e0; top=.10+.90*t1/e1; near=np.clip((t1-e1)/.10,0,1); fall=np.clip((e1-t1)/.10,0,1)**.5
        h=np.where(t1<e1,top*(.25+.75*fall),low*near-.55*(1-near)); return lift*np.clip(size*1.15,.35,1)*h
    return f


def flutes(n,lift,phase=0.,window=None):
    """Long hollows along the body; `window`: where scales show between them, (from, to, middle, half width) with a pattern."""
    def f(al,an,r,L):
        c=np.cos(n*an/2+phase); h=lift*(np.abs(c)**.6-.5)
        if window:
            a,b,m,w,inner=window; t=al/L; mid=np.interp(t,[a,b],m); wide=w*np.clip(np.minimum(t-a,b-t)/.10,0,1)**.5; q=np.abs((an-mid+np.pi)%(2*np.pi)-np.pi); k=np.clip((wide-q)/.10,0,1); h=h*(1-k)+k*inner(al,an,r,L)
        return h*np.clip(np.minimum(al,L-al)/40,0,1)
    return f


def on(px,py,lift=0.):
    """The point of the field's front face under a pixel."""
    z=300.
    for _ in range(4):
        x,y,_z=q(px,py,z); i,j=[int(round((c-s.origin[a])/s.step)) for a,c in ((0,x),(1,y))]; col=s.field[i,j]; k=np.flatnonzero(col<0)
        if not len(k): return q(px,py,z)
        k=k[-1]; z=float(s.coord[2][k]-s.step*col[k]/(col[k+1]-col[k]))
    return q(px,py,z+lift)


def draw(rows,k=3,cut=False,lift=0.,n=7):
    """A cord or a groove laid on the surface: (px, py, radius in px)."""
    p=smooth(rows,n); pts=[(*on(x,y,lift),r*(CAM[2]-280)/F) for x,y,r in p]; cord(pts,k,cut)


def palm(root,tips,z0,z1,thick=17,notch=.16,rise=.34,k=5,curl=0.,stem=.16):
    """A ribbed leaf opened from its root: a rib to every tip, hollows and notches between them. Pixels; z at the root and at the tips."""
    o=np.array(q(*root,z0)[:2]); T=np.array([q(*p,z1)[:2] for p in tips])-o; a=np.unwrap(np.arctan2(T[:,1],T[:,0])); R=np.hypot(*T.T)
    if a[-1]<a[0]: a,R=a[::-1],R[::-1]
    m=R.max()+14; sl=tuple(slice(*np.searchsorted(s.coord[i],[c-w,c+w])) for i,(c,w) in enumerate(((o[0],m),(o[1],m),((z0+z1)/2,abs(z1-z0)/2+abs(curl)+thick+14))))
    X,Y,Z=np.meshgrid(*(s.coord[i][sl[i]] for i in range(3)),indexing='ij'); x,y=X-o[0],Y-o[1]; rr=np.hypot(x,y); mid=(a[0]+a[-1])/2; an=(np.arctan2(y,x)-mid+np.pi)%(2*np.pi)-np.pi+mid
    u=np.interp(an,a,np.arange(len(a))); c=1-np.abs(np.sin(np.pi*u)); edge=s.cubic(list(zip(range(len(a)),R)),u.ravel()).reshape(u.shape)*(1-notch*(1-c)); g=np.clip(rr/np.maximum(edge,1),0,1.3)
    off=np.maximum(a[0]-an,an-a[-1]); side=rr*np.sin(np.clip(off,0,1.5))-R.mean()*stem*np.clip(1-g,0,1)**.6
    zc=z0+(z1-z0)*g+curl*np.sin(np.pi*np.clip(g,0,1)); t=thick*(1-.45*g)*(1-rise*(1-c)*np.clip(g*3,0,1))
    s.blend(sl,np.maximum(np.maximum(rr-edge,side),np.abs(Z-zc)-t).astype('f'),k)


def outline(poly,X,Y):
    """Signed distance to a closed outline, mm, below zero inside."""
    P=np.array(poly,float); d=np.full(X.shape,1e9); odd=np.zeros(X.shape,bool)
    for (ax,ay),(bx,by) in zip(P,np.roll(P,-1,0)):
        ex,ey=bx-ax,by-ay; w=np.clip(((X-ax)*ex+(Y-ay)*ey)/(ex*ex+ey*ey),0,1); d=np.minimum(d,np.hypot(X-ax-w*ex,Y-ay-w*ey))
        odd^=((ay>Y)!=(by>Y))&(X<(bx-ax)*(Y-ay)/((by-ay) or 1e-9)+ax)
    return np.where(odd,-d,d)


def spiral(cx,cy,z,r,turns,start,thick,way=1):
    a=np.linspace(0,turns*2*np.pi,int(22*turns)); w=r*(1-a/a[-1]*.82); return [q(cx+w[i]*np.cos(start+way*a[i]),cy+w[i]*np.sin(start+way*a[i]),z+14*a[i]/a[-1],thick*(1-.45*a[i]/a[-1])) for i in range(len(a))]


def dolphin():
    s.reset([-615,380,-20],[255,1315,370],2.1)
    body=[(540,660,170,64),(470,695,165,100),(395,735,155,120),(290,742,150,124),(206,700,148,121),(172,620,146,111),(200,520,146,90),(245,445,148,66),(262,395,150,50),(236,362,154,42),(196,362,158,40),(166,395,158,37),(156,438,148,30),(160,475,128,18)]
    tube(body,scales(33,18,5.,([0,420,760,1000,1250],[1.,1.05,.95,.58,.40])),14)
    # the head: a high smooth brow, a full cheek
    oval(q(482,612,192)[:3],(110,112,112),22); oval(q(528,655,206)[:3],(78,76,90),30); oval(q(548,572,214)[:3],(66,62,84),28)
    # the snout and the upper lip drawn up by his right hand
    cord(line([(552,575,252,50),(596,542,284,40),(628,512,304,28)]),24)
    # the gape between them
    cord(line([(668,566,352,18),(666,610,350,36),(668,665,345,52),(668,740,335,64),(668,820,330,70)]),10,True); oval(q(668,606,268)[:3],(38,62,66),14,True)
    # the lips rolled over its edge
    cord(line([(652,520,318,13),(646,556,322,15),(624,594,318,16),(596,634,308,16),(566,672,290,15),(530,708,268,11)]),7)
    # the eye close to the corner of the mouth, half under its heavy lid
    c=on(536,594); oval((c[0],c[1],c[2]-15),(30,25,20),22); oval((c[0],c[1],c[2]-11),(13,10,12),6)
    draw([(510,606,1.5),(520,588,2.6),(536,580,3.4),(553,586,2.6),(563,602,1.5)],6,lift=-1.2)
    # folds of the drawn-up snout
    draw([(560,560,2.5),(588,532,4),(616,508,3)],4,True); draw([(584,574,2.5),(606,542,4.5),(630,512,3)],4,True); draw([(606,584,2),(624,550,3.5),(640,522,2.5)],4,True)
    # the gill behind the cheek
    draw([(462,520,3),(450,560,5),(450,610,6),(462,660,5),(486,704,3)],5,True)
    # two smooth fins folded at the breast
    cord(line([(276,868,258,13),(312,842,272,27),(356,818,278,31),(398,798,262,20)]),8); draw([(300,856,2.5),(345,832,4),(392,806,3)],4,True)
    cord(line([(556,704,250,13),(514,726,262,19),(486,768,262,22),(482,822,250,20)]),8); draw([(545,714,2),(510,742,4),(500,786,4),(502,826,3)],4,True); draw([(530,712,2),(492,738,3.5),(474,786,3)],4,True)
    # the fluke behind the coil
    cord(line([(290,400,122,11),(308,372,128,13),(318,344,132,15)]),8)
    palm((316,376),[(250,290),(246,232),(286,184),(330,180),(364,226),(360,300)],128,152,19,.17,.55,curl=26,stem=.05)
    return skin(17000)


def tails():
    s.reset([150,420,-40],[680,1420,360],2.5)
    oval(q(896,700,168)[:3],(92,96,96),20); oval(q(884,800,150)[:3],(92,104,86),34)
    near=[(900,730,170,86),(985,742,172,92),(1056,690,166,84),(1108,610,160,68),(1126,530,156,54),(1112,455,158,48),(1068,428,166,42),(1032,452,172,37),(1032,498,168,33),(1054,526,158,24)]
    tube(near,flutes(22,5.,window=(.24,.80,(-.35,-.1),.62,scales(26,16,4.5,([0,500,900],[1.1,.9,.6])))),16)
    far=[(950,660,110,52),(972,580,112,54),(992,490,116,54),(978,400,122,52),(930,345,128,46),(893,378,134,38),(897,430,136,28),(906,455,128,18)]
    tube(far,flutes(20,4.5,window=(.52,.90,(.3,.1),.7,scales(20,14,4.,([0,500,900],[1.1,.9,.6])))),10)
    # a small ribbed fin on the hip
    palm((898,732),[(950,862),(980,862),(1006,848),(1026,826)],254,236,14,.10,.6,stem=.06)
    # the two tips over them: one rolled in two volutes, one a leaf on a stout stem
    cord(line([(946,290,118,11),(938,258,126,12),(918,226,132,14),(892,204,134,16)]),8)
    palm((916,204),[(836,196),(802,152),(806,108),(862,98),(918,118)],128,140,22,.13,.45,curl=20,stem=.05)
    for a,b in (((846,196),0),((880,160),1)): pass
    cord(spiral(878,186,158,31,1.9,2.6,8.5,-1),3); cord(spiral(918,148,154,28,1.9,2.6,8.5,-1),3); oval(q(880,186,146)[:3],(26,24,10),5); oval(q(917,149,142)[:3],(24,22,10),5)
    cord(line([(1092,410,118,17),(1122,365,128,18),(1138,308,134,18),(1124,258,138,17),(1096,232,138,17)]),8)
    palm((1100,242),[(1020,246),(958,196),(952,136),(1002,106),(1060,128)],136,150,22,.15,.55,curl=22,stem=.05)
    cord(line([(1076,218,150,11),(1092,184,154,11),(1108,142,150,8)]),5); cord(line([(1056,206,150,9),(1062,172,154,9),(1078,150,148,7)]),5); cord(spiral(1090,196,154,20,1.2,-.6,8,-1),3)
    return skin(13000)


def triton():
    s.reset([-220,690,40],[345,1235,400],2.3)
    section([(690,134,186,60,46),(760,124,192,76,56),(830,114,198,92,64),(900,106,203,108,70),(970,100,207,126,75),(1040,97,209,144,80),(1095,96,207,156,80),(1138,97,200,146,68),(1166,98,190,96,52),(1184,98,182,56,38)],1,14)
    for px,py,rx in ((628,372,62),(748,372,60)): oval(q(px,py,252)[:3],(rx,48,34),24)
    oval(q(742,560,232)[:3],(62,92,42),30); oval(q(735,470,262)[:3],(30,60,14),16)
    # shoulders, neck and collar bones up to the break
    oval(q(540,308,198)[:3],(62,60,56),22); oval(q(824,330,194)[:3],(62,62,56),22)
    cord(line([(560,290,190,44),(640,272,182,56),(700,262,180,60),(770,284,182,56),(820,320,188,48)]),22)
    for k,x in ((-1,-40),(1,205)): cord([(88+k*26,1158,196,34),(x,1124,196,42)],22); cord([(88+k*20,1122,266,8),(x+k*4,1138,240,10)],12)
    # the neck, short: the head hides its end, and after 2007 the stump() does
    cord([(94,1130,186,62),(90,1126,214,50)],18)
    # his right arm across, the hand drawing up the lip
    cord(line([(545,308,196,50),(512,372,212,48),(480,432,236,43),(458,470,256,42)]),12); cord(line([(458,470,256,42),(500,472,276,46),(556,468,298,36),(612,462,316,27)]),12); oval(q(520,372,222)[:3],(36,56,30),14)
    oval(q(648,466,326)[:3],(38,22,19),9,axes=s.roll(-.10))
    for (x0,y0),(x1,y1),(x2,y2) in (((650,470),(650,500),(656,530)),((672,466),(677,497),(676,531)),((692,464),(701,491),(697,523)),((708,462),(720,482),(715,510))):
        cord(line([(x0-22,y0-4,332,12),(x0,y0,344,12.5),(x1,y1,354,11.5),(x2,y2,338,9.5)],5),3)
    cord(line([(618,470,318,16),(624,494,334,12),(636,516,338,10)]),6)
    k=(1500-270)/F; poly=[(43+(x-620)*k,1000-(y-443)*k) for x,y in ((560,1100),(560,640),(630,556),(690,540),(728,566),(776,640),(800,690),(810,1100))]
    X,Y=np.meshgrid(s.coord[0],s.coord[1],indexing='ij'); d=outline(poly,X,Y)[:,:,None]; s.field[:]=np.maximum(s.field,np.minimum(-d,s.coord[2][None,None]-196)).astype('f')
    # his left arm down to the lower jaw
    cord(line([(826,326,192,58),(838,400,204,52),(842,468,218,47),(842,532,240,45)]),14)
    # the forearm turns in at the elbow and narrows to the wrist; the fingers close over the edge of the jaw
    cord(line([(844,532,240,45),(842,584,262,42),(828,628,280,35),(812,660,292,28)]),14); oval(q(842,560,262)[:3],(30,50,26),14)
    cord(line([(812,660,292,27),(803,680,297,27),(794,700,297,23)]),10)
    for a,b,c in (((786,674),(764,680),(748,697)),((789,689),(766,696),(751,713)),((793,703),(772,711),(759,727)),((799,715),(781,724),(771,738))): cord(line([(*a,306,10.5),(*b,312,10.5),(*c,300,8.5)],7),5)
    return skin(8000)


def stump():
    """The face where the head was struck off in 2007: an oval of fresh stone standing out of the chest, ends of the beard under it."""
    s.reset([-10,990,150],[205,1232,390],1.8)
    for a,c in (((94,1150,206,66),(97,1130,318,61)),((94,1118,210,66),(97,1098,330,59))): cord([a,c],12)
    box=((-12,985,236),(208,1236,392)); plane((97,1116,300),(-.05,.5,.86),*box); plane((146,1120,290),(.42,.40,.81),*box); plane((70,1050,338),(-.28,-.10,.95),*box)
    for k,(x,w) in enumerate(((62,8),(79,10),(97,11),(115,10),(131,8))): cord(smooth([(x,1062,314,w),(x+2*(k-2),1040,313,w),(x+(2-k)*3,1020+abs(k-2)*5,304,w*.5)]),4)
    return skin(1500)


def front(x,y,lift=0.):
    i,j=[int(round((c-s.origin[a])/s.step)) for a,c in ((0,x),(1,y))]; col=s.field[i,j]; k=np.flatnonzero(col<0)
    if not len(k): return None
    k=k[-1]; return (x,y,float(s.coord[2][k]-s.step*col[k]/(col[k+1]-col[k]))+lift)


def groove(rows,k=3,cut=True,lift=0.,n=6):
    p=[(front(x,y,lift),r) for x,y,r in smooth(rows,n)]; cord([(*c,r) for c,r in p if c],k,cut)


def beard():
    """In its own frame: origin between the ears, the face to +z; then bowed. He smiles down at the fish, the mouth a little open under a hanging moustache."""
    s.reset([-105,-170,-125],[105,150,150],1.5)
    oval((0,40,-10),(74,84,97),10); oval((0,36,24),(63,60,66),20); oval((0,-22,26),(56,58,58),24)
    section([(-130,0,80,15,14),(-123,0,78,27,26),(-110,0,75,38,36),(-92,0,70,46,42),(-70,0,61,51,48),(-44,0,46,56,55),(-16,0,26,62,60)],1,18)
    for k in (-1,1):
        oval((k*33,-22,66),(24,20,27),18)
        # the brow low over the lids, knit at the nose
        cord(smooth([(k*5,10,89,4.5),(k*17,16,85,5.5),(k*33,16,76,4.5),(k*50,7,60,3)]),9); oval((k*27,1,103),(17,6.5,13),9,True); oval((k*28,-4,80),(18,11,15),8)
        groove([(k*13,-7,.9),(k*20,-11.5,1.6),(k*28,-13.5,1.9),(k*36,-11.5,1.6),(k*41,-7,.9)],2); groove([(k*15,0,.7),(k*28,3.5,1.2),(k*40,-1,.7)],2)
        oval((k*8.5,-25,106),(7,6,9),5); oval((k*71,0,-8),(9,27,18),5); oval((k*79,2,-4),(6,17,9),4,True)
        # the cheek lifted by the smile, the whiskers running from the temple into the beard
        oval((k*28,-31,88),(14,10,12),12); cord(smooth([(k*56,-20,40,5),(k*53,-44,48,7),(k*43,-78,64,7)]),16)
        cord(smooth([(k*2,-36,110,4.5),(k*13,-36,111,6.5),(k*27,-38,106,7.5),(k*41,-47,92,7),(k*48,-66,80,5.5),(k*44,-86,80,3)]),5)
    cord([(0,15,93,7),(0,-6,105,8.5),(0,-20,115,10)],8)
    # the open mouth, the lower lip and the tuft under it
    cord(smooth([(-32,-49,101,2),(-17,-57,112,5),(0,-61,116,6.5),(17,-57,112,5),(32,-49,101,2)]),3,True)
    cord(smooth([(-25,-60,95,3.5),(-12,-70,103,5.5),(0,-73,105,6),(12,-70,103,5.5),(25,-60,95,3.5)]),4); oval((0,-90,101),(12,10,10),7)
    for k in (-1,1):
        cord(smooth([(k*4,-84,111,.8),(k*6,-91,111,1.4),(k*3,-98,110,.8)]),2,True)
    # hardly any hair: a curl at his right temple, one long lock thrown over the brow, thin strands by the ear
    curl=[(-22,97,2),(-37,91,4.6),(-48,76,5.6),(-43,60,5.4),(-30,58,4.6),(-27,69,3)]; lock=[(-20,92,2.5),(-12,80,6),(2,68,7.6),(16,59,6.8),(27,47,4.6),(25,35,2.5)]
    for w in (curl,lock): groove(w,3,False,-2.6,6)
    groove([(-31,74,1.5),(-37,70,2.6),(-37,65,2)],2.5)
    groove([(-6,84,.8),(8,73,1.5),(22,63,1.5),(32,50,.8)],2.5)
    for x,y0,y1 in ((-50,88,34),(-56,74,14),(-61,56,-4),(55,70,22),(61,52,0)): groove([(x,y0,.7),(x-2.5,(y0+y1)/2+9,1.5),(x+2,(y0+y1)/2-9,1.5),(x-1,y1,.7)],3)
    groove([(-4,27,.8),(-5,18,1.5),(-3,9,.8)],3)
    # the beard: clean waved locks side by side from the cheeks and from under the lip, each ending in its own point on a rounded edge
    for j,x in enumerate(np.linspace(-1,1,9)):
        top,end=-102+52*abs(x),-132+19*x*x; w=[(x*(51-22*u**1.5)+2.6*np.sin(u*5.2+j*.9),top+(end-top)*u,1.5+5*np.sin(np.pi*min(1,(u+.12)/1.08))**.7) for u in np.linspace(0,1,8)]
        groove(w,2,False,-2.4,4); abs(x)<.9 and groove([(a+.8,b,.5+.17*c) for a,b,c in w[1:-1]],2,True,0,4)
    v,f=skin(9000)
    R=lambda a,i,j:(lambda m:(m.__setitem__((i,i),np.cos(a)),m.__setitem__((j,j),np.cos(a)),m.__setitem__((i,j),-np.sin(a)),m.__setitem__((j,i),np.sin(a)),m)[-1])(np.eye(3))
    bow,turn,lean=R(np.radians(31),1,2).T,R(np.radians(7),0,2).T,R(np.radians(-5),0,1)
    bow=np.array([[1,0,0],[0,np.cos(.50),-np.sin(.50)],[0,np.sin(.50),np.cos(.50)]]); turn=np.array([[np.cos(.22),0,np.sin(.22)],[0,1,0],[-np.sin(.22),0,np.cos(.22)]]); lean=np.array([[np.cos(-.12),-np.sin(-.12),0],[np.sin(-.12),np.cos(-.12),0],[0,0,1]])
    v=v@(lean@turn@bow).T*1.05
    return v+[109,1333-v[:,1].max(),256],f


def moss():
    s.reset([-420,380,20],[490,925,390],4.)
    k=(1500-250)/F; poly=[(43+(x-620)*k,1000-(y-443)*k) for x,y in ((682,548),(716,566),(744,612),(770,664),(806,706),(842,716),(854,790),(872,842),(930,858),(985,852),(1030,872),(1046,1040),(236,1040),(252,905),(300,884),(360,880),(420,868),(462,838),(498,790),(560,736),(594,690),(612,640),(640,612),(664,590))]
    X,Y,Z=np.meshgrid(*s.coord,indexing='ij'); d=outline(poly,X[:,:,0],Y[:,:,0])[:,:,None]; low=np.clip((800-Y)/330,0,1)
    side=np.clip((np.abs(X-75)-150)/110,0,1); face=182+(100+42*low)*(1-.22*side)*(1-np.exp(np.minimum(d,0)/(15+22*low))); f=np.maximum(d,Z-face); f=np.maximum(f,60-Z); s.field[:]=np.minimum(s.field,f.astype('f')); s.field+=(4.2*np.sin(X/15+Y/27)*np.cos(Y/19-Z/17)+2.4*np.sin(X/6.3-Z/9)*np.sin(Y/7.1+X/13)).astype('f')
    behind=outline([(43+(x-620)*k,1000-(y-443)*k) for x,y in ((560,1040),(560,640),(630,552),(690,534),(734,562),(782,640),(806,690),(806,1040))],X[:,:,0],Y[:,:,0])[:,:,None]; s.field[:]=np.minimum(s.field,np.maximum(np.maximum(behind,Z-200),60-Z).astype('f'))
    oval(q(660,594,272)[:3],(30,40,58),8,True); s.field+=(1.8*np.sin(X/9+Y/12)*np.cos(Y/10-Z/9)).astype('f')
    cord(line([(646,610,272,26),(656,660,284,25),(672,740,298,25),(690,820,312,25),(702,900,324,25),(706,1010,330,25)]),10,True)
    return skin(4400)


def virgin():
    # Hands crossed on the breast under a wide shawl, the mantle drawn over the hips and hanging at both sides, long folds down to a crumpled hem.
    s.reset([-290,-20,-190],[290,975,235],3.1)
    section([(0,0,0,204,122),(50,0,0,190,118),(130,-8,0,160,110),(260,-16,2,136,104),(400,-14,2,140,106),(540,-4,0,152,108),(620,4,0,146,102),(690,6,2,128,90),(740,6,2,128,88),(800,2,0,120,84),(880,-8,-6,70,62),(925,-20,-8,46,42),(950,-26,-8,42,38)],1,20)
    section([(700,-2,14,168,92),(716,-2,16,192,108),(762,0,16,188,112),(812,0,10,164,104),(856,0,4,128,86),(890,-10,-2,84,68),(912,-16,-6,56,52)],1,16)
    oval((-66,330,74),(64,130,46),30,axes=s.roll(.12))
    # the forearms cross under the shawl, the hands come up to the throat
    cord(smooth([(-182,742,40,42),(-118,736,98,38),(-44,764,126,30),(10,792,132,21)],4),16); cord(smooth([(190,752,40,42),(122,742,100,37),(66,776,126,28),(34,814,128,19)],4),16)
    oval((16,798,140),(22,17,12),8,axes=s.roll(.5)); oval((28,832,132),(13,26,11),8,axes=s.roll(-.2))
    for k in (-1,1):
        for j in range(3): cord(smooth([(k*(40+j*34),872-j*18,60-j*14,9),(k*(74+j*34),812-j*12,92-j*24,13),(k*(92+j*32),768-j*6,100-j*28,11)],5),12)
    # the dove Craveiro names (2011, p. 56) held to the breast: on the photograph of 2015 a stub stands there over the left hand
    oval((40,836,148),(23,32,20),6,axes=s.roll(.25)); oval((47,876,154),(13,15,14),7); oval((40,879,167),(4,4,9),3)
    for k in (-1,1): oval((40+k*19,826,146),(9,30,15),4,axes=s.roll(.25-k*.18))
    cord([(33,808,146,11),(26,776,138,13)],6)
    # the mantle over the hips
    for a,b,c,d in (((178,676,40,22),(74,650,112,24),(-54,604,120,26),(-164,566,46,26)),((184,634,44,24),(80,602,118,26),(-44,552,126,27),(-168,518,48,26)),((170,590,56,20),(90,556,118,20),(6,508,126,18),(-70,470,118,14))): cord(smooth([a,b,c,d],5),16)
    # its ends: a broad lobe over the knee at her right, a longer one from her left arm
    section([(330,-142,66,26,18),(356,-140,68,58,30),(410,-134,66,74,40),(480,-128,58,76,46),(560,-128,48,66,50)],1,16)
    section([(322,146,64,22,18),(350,148,62,50,30),(420,156,52,58,42),(520,162,42,56,48),(620,166,34,50,50),(700,172,30,40,46)],1,16)
    for l in ([(-112,540,100,10),(-136,440,104,15),(-136,350,92,13)],[(-82,520,112,9),(-98,430,112,14),(-96,360,98,11)],[(134,660,86,9),(128,520,98,14),(128,370,90,12)],[(176,680,54,9),(178,530,72,14),(168,370,78,12)]): cord(smooth(l,6),12)
    # four long oblique folds of the skirt, gathered under the knot and spreading over the feet
    for l in ([(20,500,112,13),(-44,300,118,24),(-100,130,116,28),(-150,24,96,32)],[(52,500,112,12),(8,290,118,23),(-36,130,122,27),(-62,20,126,32)],[(82,480,104,12),(58,270,112,22),(34,120,118,27),(22,20,134,32)],[(104,450,92,11),(108,250,90,20),(114,120,92,26),(122,24,104,32)]): cord(smooth(l,7),20)
    for a,h,q in ((-1.4,22,40),(-1.0,34,30),(-.62,18,38),(-.2,30,28),(.2,20,40),(.62,36,30),(.98,20,38),(1.4,30,32)): oval((198*np.sin(a),h,112*np.cos(a)+10),(q,h*.9,q*.9),14)
    return skin(7600)


def veil():
    s.reset([-150,-100,-150],[150,175,150],2.0)
    oval([0,52,2],[58,74,60],10); oval([0,4,30],[35,33,33],14); cord([(0,-70,-8,38),(0,10,-6,34)],14)
    for k in (-1,1):
        oval([k*22,49,61],[16,7,9],6,True); oval([k*22,46,55],[12,6,7],3); cord([(k*8,60,61,3),(k*25,63,57,3.5),(k*39,57,46,2.5)],5)
        # the veil falls from the brow behind the ears to the shoulders
        cord(smooth([(0,122,24,24),(k*46,104,14,24),(k*62,50,-4,27),(k*64,-10,-18,27),(k*66,-70,-26,22)],5),16); cord(smooth([(k*4,106,48,8),(k*34,92,46,10),(k*52,54,32,8),(k*50,14,22,6)],4),7)
    cord([(0,60,58,6),(0,32,70,6.5)],8); oval((0,29,69),(8.5,6,7),4); cord([(-13,13,62,3.5),(0,13,67,4.5),(13,13,62,3.5)],5)
    v,f=skin(2800); a,b=.20,.22
    tilt=np.array([[1,0,0],[0,np.cos(a),np.sin(a)],[0,-np.sin(a),np.cos(a)]]); turn=np.array([[np.cos(b),0,-np.sin(b)],[0,1,0],[np.sin(b),0,np.cos(b)]])
    return (v@tilt@turn@s.roll(-.10))*.97+[-30,982,8],f


def lattice(rng, x, y):
    """Smooth value noise of unit cell, 0..1."""
    g=rng.random((64,64)); i,j=np.floor(x).astype(int),np.floor(y).astype(int); u,v=x-i,y-j; u,v=u*u*(3-2*u),v*v*(3-2*v); q=lambda a,b: g[(i+a)%64,(j+b)%64]
    return (q(0,0)*(1-u)+q(1,0)*u)*(1-v)+(q(0,1)*(1-u)+q(1,1)*u)*v


def stones(rng, x, y):
    """Rounded stones of unit cell grown together: -1 in the cracks, up to 1 on the stones, each at a height of its own."""
    o=rng.random((64,64,3)); i,j=np.floor(x).astype(int),np.floor(y).astype(int); first=np.full(x.shape,9.); second=first.copy(); own=first*0
    for a in (-1,0,1):
        for b in (-1,0,1):
            c=o[(i+a)%64,(j+b)%64]; d=np.hypot(i+a+c[...,0]-x,j+b+c[...,1]-y); near=d<first; second=np.where(near,first,np.minimum(second,d)); own=np.where(near,c[...,2],own); first=np.where(near,d,first)
    crack=np.clip((second-first)/.28,0,1)**.5; return crack*(1.15-.9*first**2+.9*(own-.5))-.75


def grotto():
    """The rocks as one relief over the wall: an outcrop of tall fretted stones on either side, roots at their feet, boulders hanging under the niche."""
    step=10.; X=np.arange(-1500,1501,step); Y=np.arange(-60,2215,step); x,y=np.meshgrid(X,Y,indexing='ij'); rng=np.random.default_rng(354); k=np.sign(x+1e-6); a=abs(x); left=x<0
    ragged=(40*(lattice(rng,x/110+9,y/110+9)-.5)+14*(lattice(rng,x/45+9,y/45+9)-.5))*np.clip(y/420,.15,1)
    edge=ragged+np.where(left,np.interp(y,[0,350,560,700,850,1150,1500,1780,1900,1960],[1190,1210,1235,1315,1290,1330,1290,1240,1190,1110]),np.interp(y,[0,200,400,520,680,800,1000,1220,1600,1800,1900,1960],[1030,1060,1130,1330,1430,1430,1330,1230,1260,1230,1180,1110]))
    inner=ragged*.8+np.where(left,np.interp(y,[0,300,540,750,1120,1330,1560],[540,600,720,690,735,740,560]),np.interp(y,[0,300,530,790,1060,1330,1500],[560,610,740,750,735,730,520]))
    mid,half=(edge+inner)/2,(edge-inner)/2
    body=np.clip(1-abs((a-mid)/half)**2.6,0,None)**.5; top=np.clip((1985-y+ragged*.6-(np.abs(a-1040)/330)**2*120)/190,0,1)**.5; column=body*top*np.interp(y,[0,150,420,620,1000,1500,1900],[520,500,400,335,300,245,165])
    hang=np.clip((y-1345+ragged*1.6-60*np.cos(x/230))/170,0,1)**.6*np.clip((1690+ragged+np.where(a<430,455,0)-y)/110,0,1)**.5*np.clip((1230-a)/120,0,1)**.5; hang=hang*np.interp(y,[1300,1500,1750,2000,2150],[190,245,275,235,150])
    base=np.maximum(np.maximum(column,hang),42)
    # the stones of the outcrops stand on end, leaning inwards as they rise, and run out over the ground like roots
    lean=np.where(y<600,-.6*(y-600),.19*(y-600)); u=x+k*lean+60*(lattice(rng,x/210+5,y/260+5)-.5); tall=stones(rng,u/132+30,y/400+20)+.30*stones(rng,u/62+30,y/190+20)+.06*np.clip((y-300)/200,0,1)*stones(rng,u/27+30,y/70+20)
    wx,wy=x+120*(lattice(rng,x/240+5,y/240+5)-.5)+.25*y,y+120*(lattice(rng,x/240+35,y/240+5)-.5)-.3*x; round_=stones(rng,wx/190+30,wy/165+20)+.33*stones(rng,wx/84+30,wy/76+20)+.08*stones(rng,wx/34+30,wy/31+20)
    w=np.clip((a-470)/220,0,1)*np.clip((1560-y)/220+.25,0,1); face=w*tall+(1-w)*round_
    for _ in range(2): face[1:-1,1:-1]=.4*face[1:-1,1:-1]+.15*(face[:-2,1:-1]+face[2:,1:-1]+face[1:-1,:-2]+face[1:-1,2:])
    z=base+np.interp(base,[42,120,260],[30,88,124])*face
    out=(a>edge)|(y>2150)|((y>1690)&(a>425)&(a<1250)&(y>1985+ragged*.5-((a-1040)/225)**2*300))
    z=np.where(out,-40,np.maximum(z,14)); n,m=x.shape
    v=np.stack([x+6*(lattice(rng,x/30,y/30)-.5),y,z],-1).reshape(-1,3); i=np.arange(n*m).reshape(n,m); q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4); q=q[~out.reshape(-1)[q].all(1)]
    f=np.vstack([q[:,[0,1,2]],q[:,[0,2,3]]]); used,idx=np.unique(f,return_inverse=True); return s.reduce_mesh(v[used],idx.reshape(-1,3).astype('i'),20500)


PIECES={'triton':(triton,700,90),'beard':(beard,420,50),'stump':(stump,160,24),'dolphin':(dolphin,930,110),'tails':(tails,880,120),'moss':(moss,220,40),'virgin':(virgin,420,60),'veil':(veil,160,30),'grotto':(grotto,900,120)}


def levels(name):
    make,medium,far=PIECES[name]; mesh=make(); parts=[]
    for limit in (None,medium,far):
        v,f=mesh if limit is None else s.thin(*mesh,limit)
        assert np.isfinite(v).all() and len(f)<32768 and len(v)<32768
        parts.append(s.pack(v,f))
        if limit is None: note=f'{name} {len(f)} {np.round(v.min(0))} {np.round(v.max(0))}'
    return name,parts,note


if __name__=='__main__':
    target=Path('lib/town/monuments/nogueiraCast.ts'); wanted=sys.argv[1:] or list(PIECES); old={}
    if target.exists():
        for part in target.read_text(encoding='utf8').split('export const ')[1:]: old[part.split(' ')[0]]=part.split('[\n')[1].split('] as const')[0]
    with Pool(4) as pool:
        for name,parts,note in pool.imap_unordered(levels,wanted): print(note,flush=True); old[name]=''.join("  '"+p+"',\n" for p in parts)
    target.write_text('// Generated by scripts/town/nogueira-figures.py. Near, mid, far.\n'+''.join(f'export const {n} = [\n{old[n]}] as const;\n' for n in PIECES if n in old),encoding='utf8',newline='\n')
