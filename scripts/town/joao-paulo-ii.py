"""Cabral Antunes, João Paulo II. Dimensions in mm from the bronze footplate.
Run from the root with numpy and fast-simplification 0.2.0. See the dossier
joao-paulo-ii for Delso's two views and the limits of the reconstruction.
"""
from importlib import import_module
from pathlib import Path
import numpy as np

sculpt = import_module("camoes-lion")
oval, cord, section = sculpt.oval, sculpt.cord, sculpt.section
unit = sculpt.unit
# Shoulder, elbow and wrist. The raised right palm is on the viewer's left.
arms = [
    [(-320,2760,0),(-606,2995,322),(-808,3270,611)],
    [(326,2750,0),(627,2910,338),(825,3160,676)],
]


def cassock():
    # Keep the trailing hem and the folds free of the shoes. The pleats
    # gather below a broad, smooth sash. The front opening carries buttons.
    xs,ys,zs = sculpt.coord
    x,z = np.ix_(xs,zs)
    for i,y in enumerate(ys):
        if y < 118 or y > 2350:
            continue
        flare = np.clip((2150-y)/1960,0,1)
        w = 352+195*flare**.71
        d = 283+206*flare**.8
        u,v = (x+24*flare)/w, (z+60*flare)/d
        a = np.arctan2(u,v)
        ripple = (.53*np.cos(13*a+.0006*y)+.34*np.cos(21*a-.00053*y)
                  +.27*np.cos(8*a+.0004*y)-.18*np.cos(17*a))
        crease = (16+49*flare**.7)*ripple*np.minimum(1,abs(a)*4.3)
        opening = 14*np.exp(-((x+15*flare)/49)**2)*np.maximum(0,v)
        radius = (np.hypot(u,v)-1)*d-crease-opening
        hem = 203-17*np.sin(3*a)+13*ripple+11*np.sin(9*a)
        core = np.maximum(radius, np.minimum(hem-y,-radius-46))
        np.minimum(sculpt.field[:,i,:],np.maximum(core,y-2280),out=sculpt.field[:,i,:])
    for s in (-1,1):
        oval((s*173,140,51),(119,78,242),14)
        oval((s*176,120,56),(124,34,243),7)
    section([(2100,0,0,375,309),(2111,0,0,376,310),(2319,0,1,372,308),
             (2328,0,0,371,307)],1,2)


def cape():
    # Mozzetta blown back behind the sleeves, shorter and parted in front.
    x,z = np.ix_(sculpt.coord[0],sculpt.coord[2])
    for i,y in enumerate(sculpt.coord[1]):
        if not 2230 < y < 3030:
            continue
        t = np.clip((2945-y)/550,0,1)
        w,d = 180+391*np.sin(t**.84*1.86), 166+290*np.sin(t*1.73)
        u,v = x/w,(z+73*t)/d
        a = np.arctan2(u,-v)
        fold = t*(43*np.cos(9*a+.002*y)+32*np.sin(6*a-.001*y))
        r = (np.hypot(u,v)-1)*d+fold
        hem = 2360+87*(1-np.cos(a))+fold*1.13
        gap = (abs(a)-(2.59+.29*(1-t)))*w
        sheet = np.maximum(np.maximum(abs(r)-19,hem-y),np.maximum(gap,y-2940))
        np.minimum(sculpt.field[:,i,:],sheet,out=sculpt.field[:,i,:])


def sleeve(arm):
    shoulder,elbow,wrist = map(np.array,arm)
    d = unit(wrist-elbow)
    # A wider outer cuff cut square to the sleeve. The inner cuff and
    # narrow wrist can be seen in the opening even from street level.
    cord([(*shoulder,195),(*(.55*shoulder+.45*elbow),175),(*elbow,142),
          (*(wrist-132*d),130)],32)
    sl,xyz = sculpt.box(wrist-156*d,np.array([336]*3))
    pos = [a-c for a,c in zip(xyz,wrist)]
    h = sculpt.dot(pos,d)
    r = np.sqrt(np.maximum(0,sum(a*a for a in pos)-h*h))
    for start,end,radius in [(-350,-78,154),(-145,-30,98)]:
        lip = np.maximum(np.maximum(h-end,start-h),r-radius)
        sculpt.blend(sl,np.maximum(lip,np.minimum(radius-r-19,h-end+70)),3)
    cord([(*(wrist-132*d),78),(*wrist,64),(*(wrist+33*d),60)],8)
    # Folds on the underside of the elbow and the join of the two sleeves.
    a = unit(np.cross(d,[0,0,1]))
    b = np.cross(a,d)
    for j in range(3):
        cord([(*(elbow+(45*j-75+24*np.cos(t))*d+
                 (141+5*j)*(np.sin(t)*a+np.cos(t)*b)),13-j*2)
              for t in np.linspace(-1.6,1.3,13)],6,True)


def body():
    sculpt.reset([-1120,25,-788],[1120,3490,895],8)
    cassock()
    section([(2180,0,0,334,267),(2320,0,0,351,281),(2460,0,7,372,288),
             (2665,0,7,412,307),(2780,0,5,423,275),(2860,0,9,359,237),
             (2930,0,19,183,146),(3040,0,17,139,145)],1,14)
    cape()
    for arm in arms:
        sleeve(arm)
    section([(2895,0,21,169,168),(2904,0,21,170,169),(2977,0,21,169,167),
             (2981,0,21,168,166)],1,3)
    for s in (-1,1):
        cord([(s*111,2893,170,7),(s*189,2760,263,18),(s*218,2635,272,16),
              (s*203,2570,267,7)],6)
        cord([(s*313,2627,203,7),(s*266,2466,215,16),(s*211,2330,226,6)],7,True)
        cord([(s*90,2587,300,6),(s*101,2424,274,11),(s*142,2327,256,7)],7,True)
    return sculpt.reduce_skin(16300)


def head():
    # Chin to zucchetto. The cheek, rounded jaw and compressed mouth are
    # most apparent against the sky in the three-quarter photograph.
    sculpt.reset([-250,-50,-280],[250,577,303],2.65)
    section([(2,0,85,47,63),(26,0,58,105,118),(72,0,26,151,145),
             (128,0,1,157,169),(221,0,-12,171,193),(291,0,-12,173,201),
             (346,0,-20,170,203),(409,0,-20,156,182),(459,0,-29,115,127),
             (486,0,-32,45,57),(490,0,-32,10,12)],1,8)
    oval([0,47,163],[81,49,49],22)
    oval([0,115,156],[112,62,47],20)
    for s in (-1,1):
        oval([s*83,155,125],[60,60,37],19)
        oval([s*104,191,111],[47,42,38],20)
        oval([s*66,238,167],[63,41,38],10,True)
        oval([s*66,226,147],[45,21,24],5)
        for k in (-1,1):
            cord([(s*25,229,169,4),(s*52,234+k*9,169,5),
                  (s*77,236+k*11,161,5),(s*103,229,146,4)],3)
        cord([(s*8,256,180,17),(s*47,275,178,19),(s*82,281,163,18),
              (s*117,269,133,14),(s*142,249,102,7)],10)
        cord([(s*29,215,164,5),(s*60,202,165,10),(s*96,208,154,6),
              (s*128,223,135,2)],5)
        for j in range(3):
            cord([(s*97,228-j*4,153,3),(s*126,236-j*14,139,4),
                  (s*144,235-j*22,112,3)],3,True)
        # Receding hair sweeps from the temple behind the rim of the ear.
        for j in range(6):
            cord([(s*(89+11*j),431-19*j,109-10*j,10),
                  (s*(149+6*j),373-15*j,40-13*j,16),
                  (s*163,323-16*j,-77-j*6,20),
                  (s*(117+6*j),220-j*13,-146+7*j,25),
                  (s*99,134-6*j,-136+6*j,17)],10)
        oval([s*169,210,-6],[37,68,46],9)
        oval([s*195,214,-1],[21,47,31],6,True)
        cord([(s*194,185,-20,6),(s*184,216,7,10),(s*189,236,-12,7)],5)
        cord([(s*34,165,199,5),(s*63,148,192,7),(s*88,111,179,6),
              (s*92,82,164,4)],5,True)
        cord([(s*12,278,193,5),(s*19,299,188,5),(s*15,319,183,3)],2,True)
    for y in (324,349):
        cord([(x,y+5*np.cos(x*.054),185-0.0039*x*x-(y-336)*.20,3.8)
              for x in range(-115,116,15)],2,True)
    cord([(0,266,185,21),(0,217,201,23),(0,182,224,28),(0,161,226,25)],10)
    for s in (-1,1):
        oval([s*29,163,211],[24,18,24],7)
        oval([s*25,151,226],[12,8,11],3,True)
        cord([(0,113,202,9),(s*21,117,204,10),(s*52,112,198,8),
              (s*75,104,181,4)],5)
    oval([0,92,200],[57,13,12],4)
    cord([(-81,103,179,5),(-47,105,202,5),(0,102,213,6),
          (41,106,205,5),(79,105,182,5)],3,True)
    # Low cap with a raised band, sloping to the back.
    tilt = .29
    axes = np.array([[1,0,0],[0,np.cos(tilt),-np.sin(tilt)],[0,np.sin(tilt),np.cos(tilt)]])
    oval([0,413,-49],[168,105,195],3,axes=axes)
    for a in np.arange(8)*np.pi/4:
        cord([(*(np.array([169*np.sin(t)*np.sin(a),105*np.cos(t),196*np.sin(t)*np.cos(a)])@axes+
                 [0,413,-49]),5) for t in np.linspace(.08,1.56,13)],2)
    cord([(*(np.array([167*np.sin(a),-6,195*np.cos(a)])@axes+[0,413,-49]),10)
          for a in np.linspace(0,np.pi*2,53)],3)
    oval([0,515,-80],[11,12,10],4)
    v,f = sculpt.reduce_skin(8850)
    return v@sculpt.roll(-.032)+[-10,2943,64],f


def hand(side):
    # Palm local +Z, separated fingertips and thumb turned towards the face.
    sculpt.reset([-131,-102,-110],[181,396,125],2.6)
    section([(-55,0,0,59,48),(22,1,0,63,45),(92,0,0,90,42),
             (157,-8,2,91,34),(193,9,3,69,26),(200,10,3,50,19)],1,11)
    for j,(x,dx,h) in enumerate([(-78,-24,288),(-34,-13,341),(12,4,363),(58,17,344)]):
        y = 172 if j else 150
        cord([(x,y-28,0,25),(x+.34*dx,y+45,4,22),(x+.74*dx,h-50,16,19),
              (x+dx,h,31-4*j,16)],6)
        cord([(x-15,y+29,20,3),(x+14,y+33,22,4)],2,True)
    oval([41,84,21],[49,71,30],9)
    cord([(46,77,18,43),(86,119,38,33),(113,167,47,26),(128,219,57,20)],10)
    cord([(-85,133,22,4),(-35,124,43,5),(8,138,41,4),(39,159,36,3)],3,True)
    cord([(44,42,37,5),(14,66,42,5),(8,112,43,4),(49,147,35,3)],3,True)
    v,f = sculpt.reduce_skin(2070)
    wrist = arms[int(side>0)][2]
    up = unit(np.array([-.38,.916,.10]) if side<0 else np.array([.59,.77,.24]))
    across = unit(np.cross(up,[.24,0,1] if side<0 else [-.63,0,1]))
    if side>0:
        v[:,0] *= -1
        f = f[:,::-1]
    return v@np.array([across,up,np.cross(across,up)])+wrist,f


def cast():
    core = sculpt.join([body(),head(),hand(-1),hand(1)])
    for limit in [None,1650,265]:
        v,f = core if limit is None else sculpt.reduce_mesh(*core,limit)
        v[:,1] = np.clip(v[:,1],75,3600)
        assert np.isfinite(v).all() and len(f) < 32768 and len(v) < 32768
        print(len(v),len(f),v.min(0),v.max(0))
        yield sculpt.pack(v,f)


if __name__ == '__main__':
    header = '// Generated by scripts/town/joao-paulo-ii.py. Near, mid, far.\nexport const papaCast = [\n'
    data = ''.join("  '"+part+"',\n" for part in cast())
    Path('lib/town/monuments/papaCast.ts').write_text(header+data+'] as const;\n', encoding='utf8')
