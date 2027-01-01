"""Sculpt the Camões lion in mm. Run from repository root with numpy; node thins the mesh (meshReduce.mjs).
The browser reads only the reduced cast. See sites/coimbra-timeline/dossiers/camoes.md.
X from rump to head, Z out from the column, Y up. Standing on a sloping bronze rock.
The joints were set out from two street views of June 2026, crossed by rays (dossier, ticket 192).
"""
import base64
from pathlib import Path
import zlib
import numpy as np
import subprocess
import tempfile
try:
    from fast_simplification import simplify  # the other sculptures take it, and reduce_mesh, from here
except ImportError:
    def simplify(*_,**__):
        raise ImportError('This sculpture is thinned by fast-simplification, which is not installed; only the lion does without it')


def unit(v):
    return v / np.linalg.norm(v)


def blend(sl, d, k, cut=False):
    a = field[sl]
    if cut:
        a *= -1
    if k:
        t = np.maximum(0, k - np.abs(a-d))
        a[:] = np.minimum(a,d) - (.25/k)*t*t
    else:
        np.minimum(a,d,out=a)
    if cut:
        a *= -1


def box(mid, ext):
    lo = np.maximum(0, ((mid-ext-origin)/step).astype(int))
    hi = np.ceil((mid+ext-origin)/step).astype(int)+1
    sl = tuple(slice(i,j) for i,j in zip(lo,hi))
    return sl, np.ix_(*(coord[i][s] for i,s in enumerate(sl)))


def dot(xyz, v):
    return sum(c*a for c,a in zip(xyz, v) if a != 0)


I = np.eye(3)


def oval(mid, r, k=15, cut=False, axes=I):
    mid, r = np.array(mid), np.array(r)
    sl, xyz = box(mid, np.abs(axes.T)@(r*(1+(k+10)/min(r))))
    delta = [a-c for a,c in zip(xyz, mid)]
    d = (np.sqrt(sum((dot(delta,v)/s)**2 for v,s in zip(axes,r)))-1)*min(r)
    blend(sl, d, k, cut)


def pipe(a,b,k=10,cut=False):
    p,q = np.array(a[:3]),np.array(b[:3])
    v = q-p
    sl, xyz = box((p+q)/2, abs(v)*.5+max(a[3],b[3])+k+10)
    r = [x-c for x,c in zip(xyz,p)]
    t = np.clip(dot(r,v)/v.dot(v),0,1)
    d = np.sqrt(sum((x-t*c)**2 for x,c in zip(r,v))) - (a[3]+t*(b[3]-a[3]))
    blend(sl,d,k,cut)


def cord(rows,k=8,cut=False):
    for a,b in zip(rows,rows[1:]):
        pipe(a,b,k,cut)


def roll(angle):
    c,s = np.cos(angle),np.sin(angle)
    return np.array([[c,s,0],[-s,c,0],[0,0,1]])


def reset(lo, hi, pitch):
    global step, origin, coord, field
    step, origin = pitch, np.array(lo)
    coord = [np.arange(a,b,step,dtype='f') for a,b in zip(origin,hi)]
    field = np.full([len(c) for c in coord],1000,dtype='f')


def cubic(nodes, t):
    """Cardinal interpolation with the first column as parameter."""
    a = np.asarray(nodes,dtype='f')
    u, v = a[:,0], a[:,1:]
    m = np.gradient(v,u,axis=0)
    i = np.clip(np.searchsorted(u,t)-1,0,len(a)-2)
    d = (u[i+1]-u[i])[:,None]
    p = np.clip((t-u[i])[:,None]/d,0,1)
    return (v[i] + (v[i+1]-v[i])*p*p*(3-2*p) +
            d*p*(1-p)*((1-p)*m[i]-p*m[i+1]))


def muscle(top, bottom, across, deep, k=25):
    """Ellipsoid between two anatomical landmarks."""
    a,b = np.array(top),np.array(bottom)
    h = unit(b-a)
    w = unit(np.cross(h,[0,0,1]))
    oval((a+b)/2, (across, np.linalg.norm(a-b)/2, deep), k,
         axes=np.array([w,h,np.cross(w,h)]))


def section(rows,axis,k):
    # Vertical / longitudinal profiles. Abscissa, centre across the section,
    # offset in Z and the two half widths. Cap the ends inside the joints.
    nodes=np.asarray(rows)
    j=1-axis
    lo = [nodes[0,0],min(nodes[:,1]-nodes[:,3]),min(nodes[:,2]-nodes[:,4])]
    hi = [nodes[-1,0],max(nodes[:,1]+nodes[:,3]),max(nodes[:,2]+nodes[:,4])]
    sl = tuple(slice(*np.searchsorted(coord[a],[lo[i]-k-8,hi[i]+k+8]))
               for i,a in enumerate((axis,j,2)))
    sub = (sl[axis],sl[j],sl[2])
    t,a,b = np.ix_(*(coord[i][sub[i]] for i in [axis,j,2]))
    ac,bc,w,d = cubic(rows,t.ravel()).T[:,:,None,None]
    r = np.sqrt(((a-ac)/w)**2+((b-bc)/d)**2)
    field_d = np.maximum((r-1)*np.minimum(w,d),np.maximum(nodes[0,0]-t,t-nodes[-1,0]))
    blend(sub,field_d.swapaxes(0,axis),k)


def relief(lines):
    # Shallow, tapering tool marks. Keep them on the visible outer surfaces.
    xx,yy = np.ix_(coord[0],coord[1])
    sculpt = np.zeros(field.shape[:2],dtype='f')
    for points,width,deep in lines:
        ps = np.array(points,dtype='f')
        low, high = ps.min(0)-4*width, ps.max(0)+4*width
        a,b = (np.searchsorted(coord[i],[low[i],high[i]]) for i in range(2))
        u,v = slice(*a),slice(*b)
        x,y = xx[u,:],yy[:,v]
        d2 = np.full((len(x),y.shape[1]),1e8,dtype='f')
        loc = np.zeros_like(d2)
        for j,((ax,ay),(bx,by)) in enumerate(zip(ps,ps[1:])):
            dx,dy=bx-ax,by-ay
            t=np.clip(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1)
            dist=(x-ax-t*dx)**2+(y-ay-t*dy)**2
            loc[dist<d2]=(j+t[dist<d2])/(len(ps)-1)
            np.minimum(dist,d2,out=d2)
        d2 /= width*width
        taper = np.maximum(0, np.sin(np.pi*loc))**.8
        sculpt[u,v] += deep*taper*(1.4*np.exp(-d2)-.45*np.exp(-.205*d2))
    for i,z in enumerate(coord[2]):
        field[:,:,i] += sculpt * min(1,max(0,(z-62)/95))


def soften():
    # One narrow filter pass over each axis to remove grid-scale burrs.
    for i in range(3):
        v=np.moveaxis(field,i,0)
        for j in range(0,len(v[0]),36):
            piece=v[:,j:j+36]
            piece[1:-1] = piece[1:-1]*.6 + (piece[:-2]+piece[2:])*.2


def rock():
    # An uneven ledge rising under both forefeet. The underside sits flush on the step.
    sl,(x,y,z) = box(np.array([0,125,0]),np.array([765,176,355]))
    top = 149+59*np.tanh((x-34)/167) + 5*np.cos(x/57+z/61)*np.sin(z/32) + 2*np.sin(x/23-z/37)
    top = top - 46*np.clip((x-470)/210,0,1)**2 - 30*np.clip((-x-450)/230,0,1)**2
    side = (np.abs(x/704)**2.9+np.abs(z/322)**2.9)**(1/2.9)
    d = (side-1)*330 + np.maximum(0,y-38)*.42 + 4*np.sin(x/57-z/21+y/39)+1.2*np.sin(x/22+z/46)
    # upper edge rounded against the tilted surface
    d2 = y-top
    d = np.maximum(d,d2)+np.maximum(0,64-abs(d-d2))**2/256
    blend(sl, np.maximum(-y-3,d),0)
    oval((112,126,173),(99,60,78),20)
    oval((440,104,176),(140,70,66),44)
    oval((313,150,-186),(132,50,59),20)


# The line of the back lies a little out from the middle of the rock.
MID = 48


def paw(x,y,z,fore):
    # Two lobes behind the four toes. The paired middle toes lead.
    m = .84 if fore else .70
    def at(dx,dy,dz=0): return (x+dx*m,y+dy*m,z+dz*m)
    def of(*r): return tuple(v*m for v in r)
    oval(at(22,45),of(80,55,68),16)
    oval(at(58,49),of(74,41,74),13)
    oval(at(44,19),of(86,38,70),12)
    for i in [-1.5,-.5,.5,1.5]:
        w = abs(i)-.5
        oval(at(113-w*19,40-w*6,i*40),of(58-w*8,52-w*6,23),3,axes=roll(-.39))
        oval(at(147-w*19,17,i*40),of(24,17,17),4)
    for j in [-1,0,1]:
        zz=j*40
        tip=156-abs(j)*16
        cord([(*at(57,87,zz),5*m),(*at(94,77,zz),7*m),
              (*at(tip-13,54,zz),7*m),(*at(tip,29,zz),6*m),(*at(tip+13,14,zz),3*m)],3,True)


def body():
    # A continuous back, rising from the sacrum to the withers. Smooth full
    # flanks, the belly level and lowest between the elbows.
    c=MID
    section([(-548,800,c,20,30),(-526,797,c,80,90),(-474,792,c,130,142),
             (-400,786,c,158,160),(-310,782,c,178,162),(-203,784,c,214,164),
             (-72,800,c,236,178),(40,818,c,250,188),(130,832,c,254,190),
             (230,842,c,258,180),(330,852,c,250,160),(430,864,c,210,138),
             (510,884,c,146,104),(552,900,c,50,58)],0,16)
    # Neck below the mane and the keel of the chest.
    # The nape is read off the street view: 230 mm at 1226 high, 196 at 1113.
    muscle((322,900,c),(456,1400,c-6),122,112,34)
    oval((392,1150,c),(182,270,138),34,axes=roll(-.3))
    oval((480,905,c),(104,230,112),34,axes=roll(-.16))
    oval((432,1330,c-14),(132,140,122),31)
    oval((470,1436,c-4),(96,80,92),31)
    # Close the chest beneath the pendant and merge the shoulders at the neck.
    muscle((470,1050,c),(516,690,c),96,108,30)
    oval((502,770,c),(84,128,98),24)
    for s in (-1,1):
        near=s==1
        q=s*114
        z=c+q
        a=392 if near else 246
        # The near forefoot stands on the high part of the rock. A broad
        # triceps tapers into the elbow, with the wrist just behind the paw.
        shoulder=348 if near else 300
        muscle((shoulder-118,1040,c+q*.80),(a+6,742,z),96,84,42)
        muscle((shoulder+20,990,c+q*.98),(a-20,668,z+s*3),84,72,36)
        muscle((shoulder-66,930,z),(a-84,664,z),70,58,34)
        elbow = a-66 if near else a-34
        # On the street view from the side the near legs are a fifth stouter than the far ones.
        stout = lambda rows,top: [(y,x,w,(1+.2*near*np.clip((top-y)/150,0,1))*g,(1+.2*near*np.clip((top-y)/150,0,1))*h) for y,x,w,g,h in rows]
        section(stout([(226,a+6,z,40,40),(262,a+6,z,55,51),
                 (306,a-4,z,56,53),(352,a-10,z,57,52),
                 (400,a-12,z,54,48),(470,a-11,z,58,52),
                 (545,a-12,z,68,59),(610,a-16,z,79,66),
                 (662,(elbow+a-8)*.5,z,92,70),(722,a-26,z,96,76),
                 (800,shoulder+22,z,74,58),(860,shoulder,z,40,38)],640),1,24)
        # the tuft of hair behind the elbow
        oval((elbow-44,672,z),(46,34,42),14)
        oval((a-54,338,z),(20,20,22),7)
        muscle((a,640,z+48*s),(a-16,396,z+30*s),30,22,17)
        paw(a,207 if near else 193,z,True)
        # Pelvis, full thigh, a shallow hollow above the stifle. Below the
        # hocks the legs are thin and slope forward to the paw.
        h = -392 if near else -626
        k = -232 if near else -396
        b = -318 if near else -560
        hip = -384 if near else -364
        muscle((hip-28,880,c+q*.84),(k-6,566,z),138,108,40)
        muscle((hip-36,850,c+q*.90),(h+52,510,c+q*.97),116,80,42)
        muscle((hip-20,830,z),(k+12,560,z),98,70,26)
        section(stout([(112,b+14,z,34,32),(160,b-4,z,37,31),
                 (215,b*.62+h*.38,z,36,28),(272,b*.25+h*.75,z,38,29),(312,h-2,z,43,32),
                 (350,h+6,z,45,34),(402,h*.78+k*.22,z,47,39),(460,h*.5+k*.5-6,z,64,52),
                 (522,k-44,z,90,70),(578,k-32,z,104,78),
                 (640,k-36,z,100,74),(700,k-62,z,70,56),(752,hip+60,z,46,38)],520),1,26)
        oval((h-24,332,z),(30,32,24),12)
        paw(b,96 if near else 84,z,False)

    # A tail continuous with the spine. It falls along the far hind leg to the
    # ground, where the brush lies over the edge of the rock.
    tail=[(-386,872,c,50),(-448,874,c-4,50),(-502,852,c-9,49),(-536,806,c-15,48),
          (-554,744,c-22,46),(-564,660,c-33,43),(-572,570,c-46,39),(-582,480,c-62,34),
          (-598,390,c-82,30),(-618,300,c-106,27),(-650,216,c-136,25),(-694,150,c-172,23),
          (-746,112,c-208,22),(-796,96,c-238,23)]
    cord(tail,8)
    oval((-838,88,c-262),(56,38,42),12,axes=roll(.1))
    cord([(-824,90,c-254,34),(-866,84,c-278,27),(-896,74,c-296,9)],8)
    relief([
        ([(-388,842),(-350,806),(-306,750),(-262,700),(-214,668),(-180,650)],16,7),
        ([(-250,600),(-290,570),(-318,530),(-336,470),(-346,410)],17,5),
        ([(-240,880),(-170,884),(-90,905),(-20,915),(50,905)],42,9),
        ([(70,1010),(140,985),(200,935),(246,880),(270,820),(300,765)],27,12),
        ([(180,770),(232,756),(280,732),(306,700),(330,660)],14,8),
        ([(372,610),(362,540),(358,440),(372,370)],8,5),
    ])


# X across the face, Y up, Z forward along the raised palate.
# The nose lies some 30 degrees out from the line of the back, and the bridge
# is almost level: in profile from behind, full face from down the avenue.
yaw, pitch = 1.02, .21
HEAD = .74
c,s = np.cos(yaw),np.sin(yaw)
cp,sp = np.cos(pitch),np.sin(pitch)
frame = HEAD*np.array([[c,0,-s],[-s*sp,cp,-c*sp],[s*cp,sp,c*cp]])
pivot = np.array([574,1411,70])


def skull():
    # Keep a much finer grid around the lips, eyes and ears than on the body.
    reset([-264,-308,-251],[265,188,316],3)
    section([(-153,0,9,66,79),(-87,0,-31,132,133),(-46,0,-40,164,151),
             (17,0,-28,159,153),(71,0,-29,142,146),(109,0,-43,105,107),
             (126,0,-47,59,57),(134,0,-50,14,12)],1,15)
    oval((0,-75,-43),(138,105,146),23)
    # Plane of the forehead, nose bridge and palate. Point the lip corners
    # backwards to leave a large wedge of daylight in profile.
    oval((0,43,59),(89,66,92),19)
    muscle((0,47,83),(0,11,220),50,51,13)
    oval((0,-19,153),(83,51,89),13)
    oval((0,-48,159),(86,22,80),12)
    for t in [-1,1]:
        def line(path,k=5,cut=False):
            cord([(x*t,y,z,w) for x,y,z,w in path],k,cut)
        def slant(mid,r,angle,k=10,cut=False):
            oval((t*mid[0],mid[1],mid[2]),r,k,cut,axes=roll(angle*t))
        # Zygomatic arch and broad triangular cheek, with a plane below the eye
        slant((103,-33,34),(68,86,75),-.26,22)
        slant((125,-16,48),(44,46,74),.17,10)
        line([(138,1,86,23),(120,-26,105,24),(96,-48,122,19)],10)
        # Each half of the lip has a broad whisker pad, a swept-back fold
        # and a distinct lower edge. The pads stop short of the nostrils.
        slant((48,-25,192),(59,41,60),.04,13)
        slant((76,-35,145),(38,34,65),.23,9)
        line([(15,-55,230,13),(47,-54,225,17),(83,-50,199,15),
              (94,-59,164,14),(84,-74,108,14),(79,-94,79,13)],6)
        line([(94,-61,177,6),(108,-40,166,6),(106,-27,146,6),(99,-22,127,7)],3,True)
        # The lower jaw pivots below the cheek, narrower at the chin.
        line([(89,-69,20,47),(81,-113,61,36),(74,-170,86,27),
              (66,-216,133,26),(43,-230,157,24)],11)
        line([(75,-90,83,12),(69,-131,90,12),(63,-171,115,12),
              (57,-202,153,13),(36,-205,185,12)],5)
        slant((55,-143,42),(40,64,43),.36,9)
        slant((65,-188,66),(32,64,47),.32,11)
        slant((69,-221,110),(24,28,47),.36,13)
        # Folded ear with a raised helix and an undercut concha.
        slant((167,55,-70),(60,51,37),-.49,11)
        slant((176,53,-45),(43,34,32),-.44,4,True)
        line([(141,37,-31,12),(155,31,-43,9),(174,35,-58,7),(193,55,-61,8)],4)
        line([(133,75,-40,12),(154,90,-43,11),(187,86,-49,10),(206,65,-54,8)],3)
        # Raised inner brow, corrugator and crease over the orbit. Carve the
        # eye socket after the mass of the brow is in place.
        slant((64,54,94),(70,37,42),.2,15)
        line([(22,42,142,18),(43,48,141,25),(65,52,134,25),
              (94,62,114,22),(126,57,79,17),(143,44,55,9)],8)
        line([(28,56,146,6),(24,75,124,5),(21,92,95,5),(24,108,58,4)],4)
        line([(36,71,139,8),(57,80,128,8),(84,87,104,8),(128,76,58,5)],5)
        slant((81,17,122),(48,24,44),.24,5,True)
        line([(51,-1,136,9),(65,-10,131,10),(85,-12,120,11),(109,1,101,9),(124,15,87,6)],4)
        line([(61,-12,143,6),(82,-21,128,6),(109,-24,119,6),(124,-40,102,4)],4,True)
        line([(46,14,166,10),(64,19,166,9),(75,21,153,6)],3)
        line([(43,29,157,5),(61,28,155,5),(80,25,142,4)],3,True)
        # Snarl wrinkles on either side of the nasal bridge
        for j in range(3):
            z = 159+j*18
            line([(25,52-j*3,z+2,4),(43,42-j*4,z,6),(59,24-j*4,z-3,5),(67,9-j*3,z-7,3)],2,True)
    # The philtrum separates the upper lip. Flat-topped nose, broad at its
    # corners, with an inset comma on either wing.
    cord([(0,3,259,5),(0,-26,246,5),(0,-53,240,6),(0,-70,222,4)],2,True)
    section([(-13,0,250,10,9),(-5,0,247,26,19),(10,0,244,51,26),
             (20,0,240,61,27),(35,0,232,51,21),(40,0,227,29,18)],1,5)
    for t in [-1,1]:
        cord([(t*22,0,263,4),(t*34,9,257,8),(t*43,15,254,12),(t*51,24,262,6)],2,True)
        cord([(t*13,-10,253,5),(t*37,-3,241,4),(t*61,5,229,6),(t*88,11,211,4)],2,True)
    oval((0,-222,147),(72,45,56),12)
    oval((0,-194,40),(67,49,78),15)
    oval((0,-214,162),(65,29,49),9)
    oval((0,-197,133),(56,12,62),5)
    # Floor of the mouth runs back into the throat. The lifted tongue
    # leaves room for the bottom incisors in front.
    oval((0,-203,97),(58,17,73),5)
    oval((0,-185,103),(44,14,60),6)
    cord([(0,-172,95,4),(0,-172,139,3)],2,True)
    # Lips follow the gums. Kept in the same surface as the muzzle.
    for t in [-1,1]:
        cord([(t*3,-53,227,11),(t*26,-58,226,16),(t*54,-54,223,13),
              (t*81,-50,200,13),(t*95,-48,171,10),(t*101,-59,124,9)],7)
        cord([(t*34,-38,247,4),(t*53,-33,247,4),(t*75,-29,244,4),
              (t*99,-23,229,4)],3,True)
        cord([(t*22,-19,249,3),(t*51,-15,247,4),(t*79,-12,240,4),
              (t*92,-7,221,4)],3,True)
    v,f=reduce_skin(6420)
    return pivot+jaw(v)@frame,f


def jaw(v):
    """The mouth is modelled wide open and then half closed, the chin drawn back."""
    v = np.array(v,dtype=float)
    t = np.clip((-v[:,1]-62)/105,0,1)
    v[:,1] += 42*t*t*(3-2*t)
    v[:,2] -= 20*t*np.clip(v[:,2]/150,0,1)
    return v


def sweep(path, outside, profile, radii, count):
    """Sweep a closed section along a measured guide, from root to tip.
    The path is cubic in arc length. Project each outer normal to the plane
    perpendicular to the guide so the profile follows the turn of the lock.
    """
    pts = np.asarray(path)
    steps = np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]
    line = cubic(np.column_stack((steps,pts)),np.linspace(0,steps[-1],count))
    tangent = np.gradient(line,axis=0)
    tangent /= np.linalg.norm(tangent,axis=1)[:,None]
    right = np.cross(outside,tangent)
    right /= np.linalg.norm(right,axis=1)[:,None]
    normal = np.cross(tangent,right)
    u,v = np.array(profile).T
    rings = line[:,None,:]+right[:,None,:]*(radii[:,0,None,None]*u[None,:,None])+normal[:,None,:]*(radii[:,1,None,None]*v[None,:,None])
    n = len(u)
    ids = np.arange(n*count).reshape(count,n)
    i,j = ids[:-1].ravel(), np.roll(ids[:-1],-1,axis=1).ravel()
    f = np.column_stack((i,i+n,j+n,i,j+n,j)).reshape(-1,3)
    caps = np.array([(0,l,l+1) for l in range(1,n-1)])
    faces = np.vstack((f,caps,(n*(count-1)+caps[:,::-1])))
    return rings.reshape(-1,3),faces


def reed(path,normal,sizes,sides=8):
    angle = np.arange(sides)*np.pi*2/sides
    profile=np.array([np.sin(angle),np.cos(angle)]).T
    return sweep(path,normal,profile,np.array(sizes),len(path))


def mane(core=False):
    pieces=[]
    # Section of the collar, in order from the low chest to the crown.
    # y, x and z of centre, longitudinal and transverse radii. Seen from the
    # front the mane is a narrow wedge between the forelegs.
    c=MID
    collar=[(570,530,c,46,44),(630,532,c,70,80),(740,530,c,102,114),
            (846,514,c-4,132,132),(928,478,c-6,164,144),(1005,444,c,196,150),
            (1110,418,c,196,154),(1200,432,c,170,151),(1296,426,c-10,172,150),
            (1410,438,c-26,146,142),(1485,446,c-46,104,112),
            (1515,446,c-56,80,86),(1540,444,c-62,50,54),(1562,442,c-64,12,13)]

    def mantle(theta,y,relief):
        x,z,a,b=cubic(collar,y).T
        return np.column_stack((x+(a+relief)*np.cos(theta),y,z+(b+relief)*np.sin(theta)))

    def limits(theta):
        # It hangs lower over the far shoulder than over the near one.
        low = 590+480*(1-np.exp(-np.where(theta>0,1.9,1.05)*(theta-.02)**2))
        high = 1150+370*np.clip(1.5*(1.03-np.cos(theta-.68)),0,1)
        return low,high

    # A continuous fluted undercoat. Roll both free edges under the skin.
    n=56
    theta=np.arange(-n//2,n//2)*2*np.pi/n
    low,high=limits(theta)
    rings=[]
    for w in np.linspace(-.075,1.014,13):
        y=low+w*(high-low)
        y=np.clip(y,584,1524)
        a=theta+.31*w*np.sin(theta)+.063*np.sin(w*9+1.6*theta)
        radius = -9+3*np.cos(17*a)+5*np.sin(29*a)
        radius -= np.clip(y-600,0,56)*max(0,-w)*12 + np.clip(1550-y,0,54)*max(0,w-1)*11
        radius -= max(0,w-.78)*185*np.maximum(0,np.cos(theta-.61))**2
        rings.append(mantle(theta,y,radius))
    ids=np.arange(len(rings)*n).reshape(-1,n)
    i,j = ids[:-1].ravel(),np.roll(ids[:-1],-1,axis=1).ravel()
    f = np.column_stack((i,i+n,j+n,i,j+n,j)).reshape(-1,3)
    pieces.append((np.vstack(rings),f))

    if core:
        return join(pieces)

    # Ribbon-like curls, folded into the cast at root and point.
    def curl(path,outer,w,d,fine=True):
        if fine:
            profile=[(-1,-.28),(-.78,.51),(-.46,1),(-.13,.91),(.11,.47),
                     (.46,.99),(.86,.51),(1,-.28),(0,-1.15)]
            sizes=[(.39,.55),(.78,.76),(.99,1),(.98,.94),
                   (.8,.92),(.54,.65),(.32,.44),(.074,.10)]
        else:
            profile=[(-1,-.24),(-.69,.67),(-.18,1),(.54,.82),(1,-.24),(0,-1.2)]
            sizes=[(.44,.55),(.92,.94),(1,1),(.76,.83),(.42,.52),(.08,.15)]
        pieces.append(sweep(path,outer,profile,np.array(sizes)*[w,d],len(sizes)))

    # Curls set round the head in its first pose move and shrink with it.
    def headed(path, grow=1.08):
        c0,s0,cq,sq = np.cos(1.21),np.sin(1.21),np.cos(.37),np.sin(.37)
        first = np.array([[c0,0,-s0],[-s0*sq,cq,-c0*sq],[s0*cq,sq,c0*cq]])
        return pivot+grow*((np.asarray(path)-[535,1382,46])@first.T)@frame

    def lock(t0,t1,y0,y1,w,d,phase,fine=True):
        t=np.linspace(0,1,7)
        a=t0+t*(t1-t0)+np.sin(np.pi*t)*(.12*np.sin(5.3*t+phase))
        y=y0+t*(y1-y0)
        w,d = w*.94,d*.86
        p=mantle(a,y, (d*.89+5)*np.sin(t*np.pi)**.72 - np.array([32,11,8,7,4,6,14]))
        angle=(t0+t1)/2
        curl(p,[np.cos(angle),.1,np.sin(angle)],w,d,fine)
    # From the ridge of the neck to the top of the scapula. Leave a
    # scalloped gap for the folded-back ear, above the temple curls.
    for side in (-1,1):
        for j in range(10):
            t=(1.73 if side==1 else .45)+.204*j
            if t>3.18: break
            angle=t*side
            low,high=limits(angle)
            y0=high-24+16*np.sin(1.7*j)
            lock(angle,angle-side*(.48+.12*np.sin(j*3)),y0,
                 max(low-49,y0-236+38*np.cos(j*2.7)),49,24,j*.8,side==1)
        # Scallops flowing out behind and across the shoulder.
        for j in range(11):
            a=side*(.74+j*.221)
            y0=1166+167*np.sin(j*.19)+16*np.cos(j*2.1)
            y1=limits(a)[0]-20+37*np.sin(j*3.7)
            lock(a,a-side*(.24+.17*np.sin(j*2.1)),y0,y1,44+6*np.sin(j),22,j*.56,side==1)
        # Down the nape to the withers, the last of them flicked out on the back.
        for j in range(6):
            a=side*(2.08+.2*j)
            lock(a,a-side*(.16+.1*np.sin(j*2.3)),1302+22*np.sin(j*1.9),1074+15*np.cos(j*2.2),45,27,j*.9,side==1)
        # Descending pendant between the forelegs. Alternate the parting
        # and vary the length so that there is no seam along the midline.
        for j in range(5):
            a=(.13+j*.245)*side
            lock(a+.08*side,a-.21*side,1187+11*j,800+40*j+19*np.cos(2*j),46,23,1+j,side==1)
        for j in range(5):
            a=(.112+j*.252)*side
            lock(a+.16*side,a+.16*side,960+19*j,618+j*44+18*np.sin(4*j),36,22,1.7+j,side==1)

    # The crest is swept back over the poll, not a row of vertical spikes.
    for j in range(7):
        z=-104+j*27
        y=1560-abs(z+20)*.62+8*np.sin(1.7*j)
        curl([(520,y-46,z+25),(476,y-10,z+8),(432,y+8,z-16),
              (396,y-6,z-7),(356,y-54,z+12),(326,y-112,z-4),(292,y-176,z-4)],[-.3,1,z*.003],30,15,j>=2)
    # A deeper ruff tracing the visible cheek from just under the ear.
    for i in range(5):
        x,y,z=319+32*i,1383-i*12,155+i*15
        curl(headed([(x+10,y+6,z-22),(x-10,y-35,z+6),(x+18,y-96,z+29),
              (x+77,y-147,z+27),(x+108,y-188,z+30-5*i),
              (x+123,y-233+9*i,z-6)]), [.26,0,1],32-i,19)
    # Long broken sweep from the temple over the shoulder, and tufts
    # at the lower end where the undercoat touches the muscular chest.
    for j in range(5):
        a=1.48-.194*j
        lock(a,a-.31,1213-25*j,1001-48*j-17*np.cos(j*2.7),39,33,.98+2*j,True)
    # Tuft beneath the chin. Separate from the hair that reaches the legs.
    for j in range(3):
        x,y,z = 624+27*j,1196-6*j,168-44*j
        curl(headed([(x-26,y+43,z-39),(x,y,z-5),(x-9,y-45,z+9),
              (x-36,y-77,z),(x-59,y-108,z-14),
              (x-84,y-124,z-23)],.95), [.72,0,.7],29,13)
    return join(pieces)


def details():
    # The lip edge, teeth and eyelids need sharper edges than the underlying
    # cheek. Make them in the head frame so the two sides track its attitude.
    forms,shadow,worn=[],[],[]
    for sign in (-1,1):
        def draw(target,guide,sizes,normal=(0,0,1),n=8):
            v,f=reed(guide,normal,sizes,n)
            if sign < 0:
                v[:,0] *= -1
                f = f[:,::-1]
            target.append((pivot+jaw(v)@frame,f))
        # Unsheathed upper canines have broad roots, slightly hooked tips.
        draw(worn,[(62,-55,209),(61,-65,210),(60,-77,210),(59,-88,207),
                   (58,-97,203),(57,-101,200)],
                  [(9,12),(8,11),(7,9),(5,6),(3,4),(1.4,2)],n=10)
        draw(worn,[(48,-210,170),(48,-195,172),(48,-184,172),(47,-176,170),(46,-172,169)],
                  [(10,12),(9,11),(7,8),(3,4),(1.3,1.4)])
        for k in range(3):
            x = 7+13*k
            z = 218-1.6*k*k
            draw(worn,[(x,-62,z),(x,-73,z-1),(x,-81-3*k,z-3),(x,-85-3*k,z-5)],
                      [(7.2,12),(7.2,10),(6.3,7),(4.5,4)],n=6)
            draw(worn,[(x,-205,z-45),(x,-184,z-48),(x,-176-k*2,z-48)],
                      [(7,10),(7,10),(4,5)],n=6)
        # Recessed eye, upper lid overhanging a short incision. Widen
        # the base of each lid where it disappears into the cheek.
        draw(forms,[(45,18,119),(63,16,118),(81,16,114),(99,23,105),(118,27,90),(132,30,65)],
                   [(6,11),(18,21),(20,23),(17,18),(11,10),(4,6)],(.52,0,.85),10)
        draw(shadow,[(57,11,140),(68,14,140),(81,17,139),
                     (95,20,132),(111,27,118),(118,30,104)],
                    [(1.8,3),(5.5,4),(7,5),(5,6),(3,3),(1.6,2)],(.46,0,.9))
        draw(forms,[(41,13,135),(57,21,139),(74,27,136),(89,31,129),
                    (109,34,111),(122,32,97),(134,31,83)],
                   [(13,10),(10,9),(10,9),(11,12),(9,9),(7,7),(4,6)],(.52,0,.85))
        draw(forms,[(45,-2,134),(65,2,134),(82,5,129),(99,11,118),
                    (114,20,102),(126,25,90)],
                   [(11,9),(10,9),(8,9),(9,9),(8,9),(6,7)],(.52,0,.85))
        # Thin edge around the nostril leads back into the side of the nose.
        draw(shadow,[(21,3,259),(29,8,255),(37,14,254),(43,18,249),(52,21,243)],
                   [(3,3),(6,7),(7,7),(7,5),(2,3)])
        draw(forms,[(19,6,261),(27,17,261),(37,23,260),(50,24,251),(59,21,239)],
                   [(2,3),(4,4),(5,5),(4,4),(3,5)])
        draw(shadow,[(0,-65,221),(24,-67,223),(55,-66,216),(83,-62,190),
                     (91,-66,152),(89,-74,114),(84,-87,77)],
                    [(6,10),(6,11),(5,11),(5,10),(5,8),(4,8),(2,3)])
        # A low ridge leading from the tear duct to the jaw hinge.
        draw(forms,[(51,-2,132),(69,-21,130),(94,-30,124),(118,-35,107),
                    (135,-52,84),(138,-71,59)],
                   [(6,8),(10,10),(12,14),(11,10),(8,11),(4,6)],(.6,0,.8))
    # A recessed dark palate across the back of the open jaw.
    v,f=reed([(0,-201,130),(0,-174,122),(0,-134,114),(0,-102,125),(0,-80,142),(0,-47,149)],
             (0,0,1),[(49,29),(60,31),(70,32),(74,30),(72,32),(71,31)],18)
    shadow.append((pivot+jaw(v)@frame,f))
    return join(forms),join(shadow),join(worn)


def surface():
    # Place a vertex at the mean of a cell's crossings, wind the quads
    # towards increasing distance. Only surface cells need XYZ storage.
    stride = np.array(field.strides)//field.itemsize
    inside = field < 0
    qrows, cuts = [], []
    for i in range(3):
        at = np.array(np.where(np.diff(inside,axis=i))).T
        a = at@stride
        d = field.ravel()[a]
        t = d/(d-field.ravel()[a+stride[i]])
        cuts.append(at+t[:,None]*I[i])
        u,v = stride[(i+1)%3],stride[(i+2)%3]
        q = a[:,None]-np.array([u+v,v,0,u])
        q[d>0] = q[d>0,::-1]
        qrows.append(q)
    _,idx = np.unique(np.concatenate(qrows),return_inverse=True)
    idx = idx.ravel().astype('i')
    vs = np.concatenate(cuts)
    pts = np.stack([np.bincount(idx,weights=np.repeat(k,4)) for k in vs.T],1)/np.bincount(idx)[:,None]
    faces = idx.reshape(-1,4)[:,[0,1,2,2,3,0]].reshape(-1,3)
    return pts*step+origin, faces.astype(np.int32)


def pack(points,faces):
    # Morton order, integer coordinates in quarter millimetres. Delta encode
    # positions and the two edges from the first corner of each triangle.
    pts = np.rint(points*4).astype('i')
    a,b,c = pts[faces].transpose(1,0,2)
    faces = faces[(np.cross(b-a,c-a)!=0).any(1)]
    key = np.zeros(len(pts),dtype='int64')
    for axis,values in enumerate((pts-pts.min(0)).T):
        for j in range(13):
            key |= ((values.astype('int64')>>j)&1)<<(3*j+axis)
    order = np.argsort(key)
    f = np.argsort(order)[faces]
    i = np.argmin(f,axis=1)
    f = f[np.arange(len(f))[:,None],(i[:,None]+[0,1,2])%3]
    f = f[np.lexsort((f[:,1],f[:,0]))]
    f[:,1:] -= f[:,:1]
    f[1:,0] -= f[:-1,0]
    dp = np.diff(pts[order],axis=0,prepend=[[0,0,0]])
    data = np.concatenate(([[len(pts),len(f),0]],dp.T.reshape(-1,3),f.T.reshape(-1,3))).astype('<i2')
    return base64.b64encode(zlib.compress(data.tobytes(),9)).decode()


def reduce_skin(limit):
    global field
    soften()
    assert np.isfinite(field).all()
    assert all(min(face.min() for face in (s[0],s[-1]))>0
               for s in (np.moveaxis(field,i,0) for i in range(3)))
    pts,faces = surface()
    field = None
    return reduce_mesh(pts,faces,limit)


def reduce_mesh(points,faces,limit):
    v,f = simplify(points*.01,faces.astype('i'),target_count=limit,agg=7.5)
    assert len(f)<=limit
    return v*100,f


def thin(points,faces,limit):
    # The lion's own way, needs only node.
    with tempfile.TemporaryDirectory() as folder:
        a,b = Path(folder)/'a.bin',Path(folder)/'b.bin'
        a.write_bytes(np.array([len(points),len(faces)],'<u4').tobytes()+np.asarray(points,'<f4').tobytes()+np.asarray(faces,'<u4').tobytes())
        subprocess.run(['node','scripts/town/meshReduce.mjs',str(a),str(b),str(limit)],check=True)
        data = b.read_bytes()
    n,m = np.frombuffer(data,'<u4',2)
    v = np.frombuffer(data,'<f4',n*3,8).reshape(-1,3).astype(float)
    f = np.frombuffer(data,'<u4',m*3,8+n*12).reshape(-1,3).astype('i')
    assert len(f)<=limit
    return v,f


def join(parts):
    offsets=np.cumsum([0]+[len(v) for v,_ in parts])
    return np.vstack([v for v,_ in parts]),np.vstack([f+n for n,(_,f) in zip(offsets,parts)])


def base():
    reset([-930,-45,-372],[780,1610,384],6)
    rock()
    body()
    return reduce_skin(8050)


def cast():
    trunk, head = base(), skull()
    trim, shadow, polished = details()
    fine = join([trunk, head, reduce_mesh(*mane(),6200), trim])
    # At a distance the undercoat gives the full outline. Reducing the
    # individual curls to a handful of faces would leave floating spikes.
    silhouette = join([trunk, head, mane(core=True)])
    return [fine, reduce_mesh(*silhouette,1370), reduce_mesh(*silhouette,350),
            shadow, polished]


if __name__ == '__main__':
    reduce_mesh = thin
    data = cast()
    content = '// Generated by scripts/town/camoes-lion.py. Near, mid, far, recessed bronze, worn bronze.\nexport const cast = [\n'
    for points,faces in data:
        print(len(points), len(faces), flush=True)
        assert np.isfinite(points).all() and len(faces)<32768 and len(points)<32768
        content += "  '"+pack(points,faces)+"',\n"
    Path("lib/town/monuments/camoesCast.ts").write_text(content+'] as const;\n', encoding='utf8')
