"""Saint John the Evangelist, his eagle and the arms that stood on the gable of the Lóios college (ticket 209).
In mm, +Z out of the wall, +X to the viewer's right. John and the eagle from their soles at the size of life, the arms from the foot of their
middle at true size; how large each stood is told in lib/town/monuments/loiosSites.ts.
Run python scripts/town/loios-john.py NAME... write

All three still exist: since 1945-47 they stand in Largo de São João, Bairro de Celas. Read from the photographs of 2018
(library bairro-de-celas-2018.pdf, PDF page 106, figs. 169 and 170) and the street panoramas of 2009 and 2026 from his front, his right side and
his back; on the college from alta-113 and alta-53. What is broken off today (the lower edge of the arms, what his right hand held) is told in
dossiers/loios-brief.md. Folds are made sense of simply.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np
import mesh_thin  # noqa: F401  (before the sculpture scripts)

c = import_module('santa-cruz-front')
n_ = import_module('novo-saints')
m, w, s, j, a = c.m, c.w, c.s, c.j, c.w.a
cord, spline, oval, wrap, pleats, mesh, put, unit, crease = c.cord, c.spline, c.oval, c.wrap, c.pleats, c.mesh, c.put, c.unit, c.crease
deep, same, prism, falls, slab = n_.deep, n_.same, n_.prism, n_.falls, n_.slab
KEEP = Path('output/loios')
w.KEEP = KEEP
BOX = ([-430, -4, -290], [430, 1560, 400], 7)
see = lambda *q: np.array(q[:3], float)


def young():
    """Hair parted over the brow, in long waves that turn outward on the shoulders."""
    for q in (-1, 1):
        cord(spline([(q*6, 236, 44, 13), (q*36, 226, 50, 16), (q*64, 190, 42, 17), (q*78, 150, 26, 18), (q*80, 104, 12, 20)], 5), 15)
        # five locks side by side from the temple down, each waved
        for k_, (x0, z0, x1, z1, r_) in enumerate(((68, 40, 76, 30, 10), (78, 26, 94, 14, 12), (82, 4, 108, -8, 13), (80, -20, 106, -32, 14), (70, -46, 92, -56, 14))):
            rows = []
            for t_ in np.linspace(0, 1, 9):
                wave = 9*np.sin(2*np.pi*(1.9*t_+.13*k_))
                rows.append((q*(x0+(x1-x0)*t_**1.5+wave*.6), 168-t_*236+5*k_, z0+(z1-z0)*t_+wave*.7, r_*(1.06-.62*t_**2)))
            cord(spline(rows, 4), 11)
        for k_ in (0, 1, 2):
            crease(None, [(q*(13+k_*5), 246-k_*13, 58, 5), (q*(48+k_*5), 224-k_*12, 66, 6), (q*(84+k_*3), 172-k_*6, 48-k_*8, 6)], -4.2)
    oval([0, 120, -70], (76, 90, 52), 22)
    cord([(0, 70, -84, 54), (0, 0, -92, 56), (0, -58, -98, 52)], 26)  # the hair lies down the nape
    for k_ in range(-3, 4):  # parted into long locks
        crease(None, [(k_*17+7*np.sin(h/19+k_), h, -84-float(np.interp(h, [-60, 0, 70, 130, 190], [62, 62, 56, 44, 20]))+abs(k_)*6, 7) for h in np.linspace(186, -66, 10)], -7)


def john():
    # the gown falls straight from a yoke to the bare feet, girt under the hands; his left knee shows a little
    s.reset(*BOX)
    wrap([(70, -6, 8, 232, 176), (300, -6, 8, 214, 172), (600, -4, 8, 196, 166), (860, -2, 6, 178, 156), (1060, 0, 4, 160, 142), (1120, 0, 4, 154, 136), (1200, 0, 6, 168, 148), (1310, 0, 2, 168, 138), (1390, 0, -4, 140, 110), (1450, 0, -4, 92, 84)],
         pleats(same(-164, -130, -98, -74, -56, -40, -25, -11, 3, 17, 31, 47, 64, 84, 108, 138, 168), deep((70, 34), (420, 26), (900, 20), (1090, 13), (1122, 4), (1160, 13), (1290, 13), (1326, 5), (1332, 0), (1380, 0)), 70, 1380, .66),
         hem=m.smooth([(-180, 70), (-60, 64), (-34, 98), (-8, 52), (22, 92), (60, 64), (180, 70)]), k=7)
    oval((72, 560, 108), (46, 170, 62), 36)
    falls([[(-26, 1334, 7), (0, 1330, 7), (26, 1334, 7)]], 7)  # the yoke
    cord([(0, 1400, 8, 66), (0, 1470, 44, 57), (0, 1520, 70, 54)], 30)
    cord([(92*np.sin(o), 1432+12*np.cos(o)-(20 if abs(o) < .5 else 0), 92*np.cos(o), 11) for o in np.linspace(0, 2*np.pi, 25)], 8)
    wrap([(-4, -4, -16, 206, 128), (60, -4, -16, 204, 128), (130, -4, -14, 190, 120)], k=5)  # the stone left standing under the hem
    gown = mesh(5600)
    # The mantle: over both shoulders, open before him from the neck to the hem, drawn up over the forearms.
    s.reset(*BOX)
    wrap([(0, -4, -6, 278, 216), (300, -6, -6, 264, 214), (600, -6, -6, 254, 212), (860, -6, -6, 246, 210), (1060, -4, -8, 240, 204), (1200, -2, -8, 212, 190), (1310, 0, -10, 192, 170), (1390, 0, -14, 164, 138), (1436, 0, -6, 112, 104), (1462, 0, 12, 80, 74)],
         pleats([(-172, -170), (-140, -146), (-112, -122), (-86, -94), (-64, -66), (-46, -44), (-31, -26), (-16, -10), (34, 18), (50, 38), (68, 62), (90, 90), (114, 120), (142, 146), (168, 170)], deep((0, 34), (500, 27), (950, 17), (1250, 9), (1420, 1)), 0, 1420, .68),
         hem=m.smooth([(-180, -20), (-110, -10), (-60, 50), (-30, 88), (-20, 96), (30, 330), (48, 262), (70, 190), (96, 92), (130, 0), (180, -20)]), span=(28, 336), hollow=30, k=7)
    # his right arm: the cloth goes round the elbow and is rolled back over the forearm; every roll begins and ends inside the cloth
    roll = lambda line_, k: cord(spline(line_, 5), k)
    roll([(-126, 1356, -14, 58), (-172, 1268, 4, 62), (-224, 1164, 58, 66), (-228, 1132, 146, 64), (-204, 1150, 222, 54)], 46)
    for line_ in ([(-120, 1250, 130, 12), (-206, 1276, 136, 22), (-272, 1232, 90, 25), (-298, 1150, 64, 24), (-282, 1060, 62, 20), (-236, 980, 40, 14)],
                  [(-120, 1214, 170, 12), (-200, 1246, 192, 22), (-268, 1208, 144, 26), (-296, 1128, 114, 25), (-286, 1030, 104, 22), (-240, 930, 90, 14)],
                  [(-130, 1170, 200, 12), (-194, 1208, 236, 20), (-256, 1174, 194, 25), (-280, 1098, 168, 24), (-276, 1010, 150, 20), (-236, 930, 130, 14)]):
        roll(line_, 13)
    # under it the cloth hangs in bows
    for line_ in ([(-270, 1086, 80, 20), (-274, 990, 118, 24), (-238, 926, 172, 26), (-190, 920, 214, 24), (-150, 984, 226, 20), (-130, 1090, 200, 16)],
                  [(-262, 1060, 138, 18), (-254, 1000, 176, 21), (-222, 966, 214, 22), (-186, 974, 238, 20), (-156, 1036, 238, 17), (-136, 1110, 210, 14)]):
        roll(line_, 15)
    # his left arm
    roll([(126, 1356, -14, 58), (172, 1264, 4, 62), (220, 1150, 48, 66), (224, 1096, 138, 60), (194, 1078, 218, 50)], 46)
    for line_ in ([(124, 1270, 110, 12), (196, 1244, 128, 20), (252, 1182, 90, 24), (272, 1096, 70, 23), (264, 1000, 60, 18), (236, 900, 40, 12)],
                  [(120, 1216, 150, 12), (192, 1196, 180, 19), (248, 1138, 140, 23), (268, 1054, 116, 22), (262, 950, 100, 16), (236, 860, 90, 12)]):
        roll(line_, 24)
    falls([[(-34, 1400, 6), (-38, 1320, 11), (-36, 1250, 12)], [(-62, 1390, 6), (-66, 1310, 12), (-64, 1240, 13)], [(-96, 1360, 7), (-98, 1260, 14), (-94, 1180, 14)],
           [(36, 1400, 6), (42, 1320, 11), (42, 1230, 12)], [(64, 1390, 6), (70, 1300, 12), (70, 1210, 13)], [(98, 1360, 7), (100, 1250, 14), (98, 1150, 14)]], 15)
    # behind, the end thrown over the shoulder hangs in a long bow, a shorter one over it
    falls([[(126, 1330, 11), (136, 1180, 11), (150, 1000, 12), (170, 890, 13), (190, 874, 13), (208, 960, 12), (220, 1140, 11), (232, 1330, 11)], [(138, 1390, 10), (152, 1290, 11), (176, 1220, 11), (200, 1240, 11), (220, 1340, 10)]], -13)
    mantle = mesh(8000)
    # one edge of it falls from the right hand in a long narrow fold
    edge = w.drape([[(-180, 1150, 236), (-200, 900, 236), (-214, 500, 226), (-222, 104, 214)], [(-158, 1160, 262), (-166, 900, 258), (-170, 500, 244), (-176, 92, 232)],
                    [(-118, 1164, 268), (-122, 900, 254), (-124, 500, 238), (-128, 100, 226)], [(-88, 1160, 250), (-88, 900, 222), (-86, 500, 206), (-86, 112, 196)]], thick=20, n=18, k=7, see=see, seed=2, gains=[.8, .55, .7])
    # the other is laid over the left wrist and hangs under the book in a folded end
    tail = w.drape([[(44, 1096, 236), (34, 1010, 250), (30, 880, 226)], [(78, 1096, 300), (72, 1000, 296), (62, 850, 250)], [(124, 1092, 330), (120, 1000, 312), (112, 906, 272)],
                    [(172, 1086, 316), (174, 990, 296), (170, 930, 262)], [(206, 1090, 262), (216, 980, 244), (222, 860, 222)], [(232, 1090, 200), (246, 960, 186), (254, 780, 180)]], thick=19, n=13, k=7, see=see, seed=5, gains=[.9, .6, 1., .7, .8])
    # the closed right hand
    hand_ = c.bare_arm((-146, 1190, 312), (.50, .06, .86), (.62, -.66, -.42), [(-222, 1168, 150, 42), (-200, 1176, 214, 36), (-180, 1182, 254, 30)], scale=1.06, flip=True, limit=1300)
    # the left palm lies under the book
    under = c.bare_arm((126, 1086, 330), (-.34, .10, .93), (.22, .94, -.10), [(218, 1076, 150, 42), (186, 1078, 226, 36), (160, 1080, 272, 31)], scale=1.06, limit=1300, pose='rest')
    lean = np.radians(-7)
    x_, y_, z_ = np.array([np.cos(lean), np.sin(lean), .12]), np.array([-np.sin(lean), np.cos(lean), -.20]), np.array([-.10, .18, .96])
    place = lambda near, far: lambda x, y, t: np.array([104, 1118, 262.])+x_*x+y_*y+z_*(near+(far-near)*t)
    book = []
    for q in (-1, 1):
        book.append(prism([(0, 0), (q*12, 0), (q*150, 26), (q*150, 34), (q*12, 8), (0, 8)], place(-7, 212)))
        book.append(prism([(0, 7), (q*12, 9), (q*143, 33), (q*140, 48), (q*110, 58), (q*72, 56), (q*32, 42), (q*10, 24), (0, 14)], place(0, 205)))
    face = put(w.kept('head-loios-3', lambda: m.head(6400, 'long', None, end=-84, more=young)), 1.0, (2, 1490, 92), -2, 5, 1)
    feet = [w.foot(np.array([x, 0, z]), o, 1.26) for x, z, o in ((-112, 148, -14), (78, 166, 10))]
    return [gown, mantle, edge, tail, hand_, under, *book, face, *feet, slab(-300, 300, -240, 312, 26)]


def halo():
    """The iron glory behind his head: a flat ring and waved rays, long and short by turns. From the same soles as John."""
    mid, thick, out = np.array([2, 1650, 84.]), 12, []
    o = np.radians(np.linspace(-38, 218, 49))
    ring = lambda r: np.stack([r*np.cos(o), r*np.sin(o)], 1)
    def plate(left, right):
        """A flat strip between two lines, closed on every side."""
        g = [np.column_stack([q, np.full(len(q), z)])+mid for z in (thick/2, -thick/2) for q in (left, right)]
        n = len(left)
        v = np.vstack(g)
        f = []
        for i in range(n-1):
            for p, q in ((0, n), (n, 3*n), (3*n, 2*n), (2*n, 0)):
                f += [(p+i, q+i, q+i+1), (p+i, q+i+1, p+i+1)]
        f += [(0, 2*n, 3*n), (0, 3*n, n), (n-1, 2*n-1, 4*n-1), (n-1, 4*n-1, 3*n-1)]
        f = np.array(f)
        area = np.einsum('ij,ij->i', v[f[:, 0]]-v.mean(0), np.cross(v[f[:, 1]]-v.mean(0), v[f[:, 2]]-v.mean(0))).sum()
        return v, f if area > 0 else f[:, ::-1]
    out.append(plate(ring(102), ring(142)))
    for i, e in enumerate(np.radians(np.linspace(-32, 212, 19))):
        far = 330 if i % 2 else 246
        r = np.linspace(134, far, 15)
        t = (r-134)/(far-134)
        swing = 11*np.sin(t*2.6*np.pi*far/300)*ramp(t)
        half = 13*(1-t)**.7+1.6
        u, v = np.array([np.cos(e), np.sin(e)]), np.array([-np.sin(e), np.cos(e)])
        out.append(plate(*(u*r[:, None]+v*(swing+k*half)[:, None] for k in (-1, 1))))
    return out


ramp = lambda t: np.minimum(1, t*4)


# ---- the eagle ----
def eagle():
    """It stands upright, the folded wings like two high shields at its sides, and looks down to its right."""
    s.reset([-260, -4, -240], [260, 900, 210], 5)
    cord(spline([(0, 250, -6, 100), (0, 400, 6, 114), (0, 520, 4, 108), (0, 610, -8, 84), (-6, 690, -4, 62), (-14, 750, 8, 58)], 5), 30)  # breast and neck
    oval((-20, 796, 22), (55, 54, 66), 22)
    for q in (-1, 1):
        cord(spline([(q*56, 300, 18, 72), (q*62, 200, 38, 56), (q*60, 110, 48, 34), (q*60, 50, 54, 24)], 5), 26)  # the feathered thighs
        # a wing: a thick shell from the breast round to the back, highest at its shoulder
        wrap([(96, 0, -40, 118, 96), (220, 0, -34, 160, 118), (360, 0, -26, 188, 128), (480, 0, -18, 200, 128), (570, 0, -12, 200, 116), (620, 0, -10, 186, 98), (650, 0, -10, 158, 76)], k=10,
             hem=m.smooth([(-180, 60), (-140, 90), (-104, 130), (-66, 330), (66, 330), (104, 130), (140, 90), (180, 60)]), top=m.smooth([(-180, 600), (-140, 622), (-96, 648), (-60, 610), (60, 610), (96, 648), (140, 622), (180, 600)]),
             span=(58, 179) if q > 0 else (-179, -58), hollow=54)
        for o in (-44, -16, 12, 40):  # the toes
            cord(spline([(q*60, 40, 56, 19), (q*60+o*.9, 32, 94, 15), (q*60+o*1.5, 14, 124, 12), (q*60+o*1.6, 2, 140, 7)], 4), 7)
    cord([(0, 300, -96, 70), (0, 130, -140, 52), (0, 60, -150, 44)], 24)
    # the long quills, two rows of rounded coverts over them
    for q in (-1, 1):
        falls([[(q*(70+13*i), 420-6*i, 8), (q*(74+13*i), 300, 9), (q*(80+13*i), 150, 7)] for i in range(7)], 11)
        for h, shift in ((548, 0), (486, 7), (424, 0)):
            falls([[(q*(62+15*i+shift), h+34, 6), (q*(64+15*i+shift), h+6, 7), (q*(69.5+15*i+shift), h-12, 7), (q*(75+15*i+shift), h+6, 7), (q*(77+15*i+shift), h+34, 6)] for i in range(6)], 10)
        falls([[(q*(18+15*i), 250, 8), (q*(20+14*i), 180, 9), (q*(22+12*i), 110, 6)] for i in range(4)], 7)  # the thighs
    falls([[(-60+20*i, 745-8*(i % 2), 6), (-64+21*i, 690, 8), (-66+22*i, 640, 6)] for i in range(7)], 7)  # the neck
    # brow, and the hooked beak
    d = unit(np.array([-.58, -.26, .78]))
    at = lambda f_, up, side=0.: np.array([-20, 796, 22])+d*f_+np.array([0, 1, 0])*up+np.array([.78, 0, .58])*side
    for q in (-1, 1):
        cord([(*at(20, 28, q*40), 13), (*at(58, 24, q*22), 11)], 10)
        oval(at(44, 8, q*38), (11, 10, 11), 2, True)
        oval(at(42, 8, q*34), (9, 8, 9), 2)
    cord(spline([(*at(52, 2), 28), (*at(86, -2), 22), (*at(110, -16), 14), (*at(114, -40), 6)], 5), 9)
    cord([(*at(50, -20), 20), (*at(84, -24), 11)], 8)
    # the breast is shaggy: pointed locks of feathers, each row over the one below it, no two alike
    rng, placed = np.random.default_rng(7), []
    for i, h in enumerate(np.arange(300, 660, 44)):
        for k in range(6):
            o = -50+20*k+(10 if i % 2 else 0)+rng.uniform(-4, 4)
            long = rng.uniform(74, 104)
            top, tip = (np.array(n_.skin(0, y, 0, e)) for y, e in ((h+rng.uniform(-8, 8), o), (h-long, o+rng.uniform(-5, 5))))
            out = np.array([np.sin(np.radians(o)), .1, np.cos(np.radians(o))])
            if np.linalg.norm(tip-top) < long*1.5:
                placed.append(plumelet(top, tip+out*5, rng.uniform(21, 27), out))
    parts = [mesh(8200), *placed]
    for k in range(-2, 3):
        parts.append(plumelet((k*20, 240, -176), (k*30, 20, -196), 26, (k*.14, 0, -1)))
    return [*parts, slab(-165, 165, -190, 165, 34)]


def plumelet(top, tip, wide, out):
    """One feather with a ridged shaft; out: the way it faces."""
    a_, b_, o = np.array(top, float), np.array(tip, float), unit(np.array(out, float))
    d = b_-a_
    side = unit(np.cross(d, o))
    rows = [[a_+d*t_+o*(4+7*np.sin(np.pi*t_))+side*wide*k*e-o*6*abs(e) for e in (-1, 0, 1)] for t_, k in ((0, .6), (.25, .9), (.6, 1.), (.85, .8), (.96, .45), (1., .08))]
    return a.leaf(np.array(rows), 7)


# ---- the arms: read from the photograph of 2018, 1.435 mm to a point of its enlargement; the axis at x 955 ----
K, FOOT = 1.435, 540  # the college shows it 2 m high (alta-113), today its foot is broken off
Q = lambda x, y, z=0.: ((x-955)*K, (1255-y)*K+FOOT, z)


def sweep(path, half, prof, back=60, closed=False):
    """A moulding along x, y, z points. half: its half width, one number or one a point; prof: across from -1 to 1 and the height there."""
    p = np.array(path, float)
    n = len(p)
    half = np.broadcast_to(np.array(half, float), n)
    d = (np.roll(p, -1, 0)-np.roll(p, 1, 0)) if closed else np.gradient(p, axis=0)
    d = d[:, :2]/np.maximum(np.linalg.norm(d[:, :2], axis=1), 1e-6)[:, None]
    side = np.column_stack([d[:, 1], -d[:, 0], np.zeros(n)])
    line_ = [(-1, -back), *prof, (1, -back)]
    g = np.array([p+side*(half*u)[:, None]+np.array([0, 0, h]) for u, h in line_])  # across, along
    k = len(line_)
    f = []
    for i in range(n if closed else n-1):
        o = (i+1) % n
        for q in range(k):
            w_ = (q+1) % k
            f += [(q*n+i, w_*n+i, w_*n+o), (q*n+i, w_*n+o, q*n+o)]
    if not closed:
        for i in (0, n-1):
            f += [(i, q*n+i, (q+1)*n+i) if i else (i, (q+1)*n+i, q*n+i) for q in range(1, k-1)]
    return outward(g.reshape(-1, 3), np.array(f))


def outward(v, f):
    t = v[f]-v.mean(0)
    return v, f if np.einsum('ij,ij->i', t[:, 0], np.cross(t[:, 1], t[:, 2])).sum() > 0 else f[:, ::-1]


def plate(edge, z0, z1):
    """A board with the given outline, x and y."""
    p = np.array(edge, float)[:, :2]
    area = lambda q: (q[:, 0]*np.roll(q[:, 1], -1)-np.roll(q[:, 0], -1)*q[:, 1]).sum()
    if area(p) < 0:
        p = p[::-1]
    left, tri = list(range(len(p))), []
    cr = lambda a_, b_, c_: (b_[0]-a_[0])*(c_[1]-a_[1])-(b_[1]-a_[1])*(c_[0]-a_[0])
    while len(left) > 3:
        for i in range(len(left)):
            x, y, z = left[i-1], left[i], left[(i+1) % len(left)]
            if cr(p[x], p[y], p[z]) > 1e-9 and not any(min(cr(p[x], p[y], p[o]), cr(p[y], p[z], p[o]), cr(p[z], p[x], p[o])) >= 0 for o in left if o not in (x, y, z)):
                tri.append((x, y, z))
                left.pop(i)
                break
        else:
            raise ValueError('the outline crosses itself')
    tri.append(tuple(left))
    n = len(p)
    v = np.vstack([np.column_stack([p, np.full(n, z)]) for z in (z0, z1)])
    f = [(x+n, y+n, z+n) for x, y, z in tri]+[(z, y, x) for x, y, z in tri]
    for i in range(n):
        o = (i+1) % n
        f += [(i, o, o+n), (i, o+n, i+n)]
    return v, np.array(f)


def curved(points, z=0., n=5):
    """A smooth line through points of the photograph."""
    g = np.array(spline([(x, y, float(z), 0.) for x, y in points], n))
    return [Q(*q[:3]) for q in g]


RIM = [(-1, 0), (-1, 14), (-.55, 19), (.55, 19), (1, 14), (1, 0)]
STRAP = [(-1, 0), (-1, 22), (-.86, 27), (-.66, 27), (-.56, 15), (0, 20), (.56, 15), (.66, 27), (.86, 27), (1, 22), (1, 0)]
RING = [(-1, 0), (-1, 22), (-.86, 30), (-.56, 30), (-.5, 20), (-.1, 27), (.2, 44), (.42, 52), (.5, 44), (.62, 50), (.86, 46), (1, 34), (1, 0)]


def swirl(mid, r0, r1, a0, a1, half, high, z, n=30, prof=STRAP):
    """A strap rolled up, seen from its edge: round mid from the angle a0 to a1, 0 to the right and up positive."""
    o, t = np.radians(np.linspace(a0, a1, n)), np.linspace(0, 1, n)
    r = r0+(r1-r0)*t
    return sweep([Q(mid[0]+q*np.cos(e), mid[1]-q*np.sin(e), z) for q, e in zip(r, o)], half*K*(1-.25*t), [(u, h/27*high if h else 0) for u, h in prof])


def boss(x, y, r, z0, z1):
    return w.rod(Q(x, y, z0), Q(x, y, z1), [(r*K*1.1, 0), (r*K, (z1-z0)*.3), (r*K*.96, (z1-z0)*.8), (r*K*.72, z1-z0), (2, z1-z0+2)], 12)


def side():
    """The left half of the arms; the right one is its mirror, see loiosFigures.ts."""
    out = [plate([Q(955, 420), Q(700, 410), Q(412, 400), Q(330, 405), Q(235, 440), Q(160, 530), Q(118, 650), Q(92, 760), Q(84, 900), Q(80, 1060), Q(64, 1250), Q(70, 1470), Q(100, 1600), Q(955, 1620)], -60, 60)]
    tab = [(755, 285), (560, 283), (470, 280), (425, 340), (405, 440), (412, 520), (372, 560), (340, 640), (326, 760), (318, 870), (350, 960), (405, 1012), (380, 1062), (394, 1130), (384, 1240), (386, 1370), (396, 1470), (462, 1480), (452, 1370), (448, 1240),
           (444, 1110), (472, 1002), (540, 1042), (700, 1060), (700, 980), (560, 880), (512, 770), (560, 640), (660, 570), (755, 548), (755, 475), (700, 486), (640, 500), (604, 455), (604, 400), (650, 348), (755, 335)]
    scoop = [q[:2] for q in spline([(x, y, 0., 0.) for x, y in tab[-7:]], 4)]
    tab = tab[:-7]+scoop
    out.append(plate([Q(*q) for q in tab], 50, 112))
    for line_, r in (([(752, 296), (560, 294), (478, 291), (436, 345), (416, 440), (423, 520)], 9), ([(x+(9 if y > 360 and y < 470 else 3), y+(9 if y < 400 else -9)) for x, y in scoop], 8), ([(329, 872), (360, 952), (419, 1010), (392, 1062), (406, 1130), (396, 1240), (398, 1370), (406, 1450)], 8),
                    ([(444, 1450), (440, 1370), (436, 1240), (432, 1108), (466, 986), (545, 1028), (640, 1036)], 8)):
        out.append(sweep([Q(x, y, 110) for x, y in line_], r*K, RIM))
    eye = [(474, 346), (582, 360), (560, 448), (590, 512), (492, 562), (476, 470)]  # an opening with a sprig in it
    out.append(sweep([Q(x, y, 110) for x, y in eye], 8*K, RIM, closed=True))
    out.append(w.acanthus([Q(530, 535, 112), Q(528, 470, 136), Q(486, 430, 128)], 30, 1, 8))
    out += [w.ball(np.array(Q(470, 452, 128)), 30, 8), w.ball(np.array(Q(540, 384, 128)), 26, 8)]
    # from here down a guess: the legs end in volutes that roll inwards, a moulding closes the foot, a third drop hangs at the edge
    out.append(swirl((478, 1500), 84, 30, 165, 165+440, 15, 60, 74, 42))
    out.append(boss(478, 1500, 24, 70, 128))
    out.append(sweep([Q(104, 1598, 40), Q(955, 1606, 40)], 16*K, RING))
    out.append(sweep(curved([(955, 1420), (880, 1440), (800, 1500), (700, 1540), (610, 1512), (600, 1450), (640, 1424), (676, 1450)], 62), np.interp(np.linspace(0, 1, 36), [0, .6, 1], [20, 24, 11])*K, STRAP))
    # the lower ribbon leaves the knot and curls outwards
    out.append(sweep(curved([(858, 1092), (760, 1078), (660, 1052), (585, 1072), (548, 1130), (566, 1184), (622, 1212), (668, 1200)], 82), np.interp(np.linspace(0, 1, 36), [0, .4, .7, 1], [22, 26, 34, 12])*K, STRAP))
    # the bracket at the side: a rolled strap with a pin in it, under it a volute
    out.append(sweep([Q(396, 600, 110), Q(396, 704, 110)], 75*K, [(-1, 0), (-1, 34), (-.8, 66), (-.4, 86), (0, 92), (.4, 86), (.8, 66), (1, 34), (1, 0)]))
    for y in (612, 690):
        out.append(sweep([Q(396, y-7, 116), Q(396, y+7, 116)], 78*K, [(-1, 0), (-1, 36), (-.8, 70), (-.4, 90), (0, 96), (.4, 90), (.8, 70), (1, 36), (1, 0)]))
    out.append(w.rod(Q(400, 604, 148), Q(402, 552, 148), [(52, 0), (54, 30), (40, 44), (42, 62), (26, 74), (4, 78)], 12))
    out.append(sweep([Q(396, 704, 112), Q(394, 736, 112)], [34*K, 52*K], STRAP))
    out.append(swirl((394, 828), 72, 30, 120, 120-500, 15, 66, 112, 44))
    out.append(boss(396, 836, 27, 100, 196))
    # the bar to the edge, its two straps curl apart
    out.append(sweep(curved([(330, 748), (240, 748), (168, 736), (130, 706), (138, 682), (160, 690)], 60), 13*K, STRAP))
    out.append(sweep(curved([(330, 786), (240, 786), (168, 792), (122, 818), (126, 848), (152, 842)], 60), 13*K, STRAP))
    out.append(sweep([Q(330, 767, 40), Q(96, 764, 40)], 12*K, RIM))
    # the drops under it
    out.append(w.ball(np.array(Q(142, 882, 84)), 32, 9))
    for y0, y1, half in ((902, 1052, 48), (1070, 1222, 62), (1242, 1400, 52)):
        for k, z in ((-1, 84), (1, 84), (0, 110)):
            out.append(w.acanthus([Q(150, y0, 76), Q(150+k*half*.62, (y0+y1)/2-16, z+16), Q(154+k*half*1.12, y1-(0 if k else 22), z-6)], 40, 3, 10))
        out.append(w.ball(np.array(Q(154, y1-16, 88)), 34, 8, (1, 1.3, 1)))
    # the bunch of fruit over it
    g = np.array(spline([(396, 424, 0., 0.), (300, 440, 0., 0.), (222, 500, 0., 0.), (172, 580, 0., 0.), (150, 662, 0., 0.)], 8))[:, :2]
    way = np.gradient(g, axis=0)
    way /= np.linalg.norm(way, axis=1)[:, None]
    rng = np.random.default_rng(4)
    for i, t_ in enumerate(np.linspace(0, 1, 15)):
        q = np.array([np.interp(t_*(len(g)-1), np.arange(len(g)), c_) for c_ in g.T])
        e = np.array([np.interp(t_*(len(g)-1), np.arange(len(g)), c_) for c_ in way.T])
        full = np.interp(t_, [0, .3, .8, 1], [16, 27, 29, 18])
        for k, z in ((-1, 76), (1, 78), (0, 108)):
            r = rng.uniform(27, 35)
            o = q+np.array([e[1], -e[0]])*k*full+rng.uniform(-5, 5, 2)
            out.append(w.ball(np.array(Q(*o, z)), r, 8, (1, rng.uniform(.9, 1.1), 1)))
        if i % 3 == 1:
            for k in (-1, 1):
                o = q+np.array([e[1], -e[0]])*k*(full+34)
                out.append(w.acanthus([Q(*q, 100), Q(*((q+o)/2), 122), Q(*o, 84)], 26, 1, 8))
    # half of the knot under the child: a strap rolled into a ring about a pin
    out.append(swirl((838, 474), 68, 62, 40, 400, 12, 84, 112, 34))
    out.append(w.rod(Q(772, 458, 150), Q(892, 462, 150), [(4, 0), (18, 6), (26, 100), (30, 172)], 10))
    out.append(sweep(curved([(922, 408), (912, 456), (890, 506), (862, 548)], 172), 19*K, STRAP))
    # and of the one below
    out.append(swirl((848, 1012), 56, 46, 20, 400, 12, 84, 104, 34))
    out.append(w.rod(Q(800, 1018, 140), Q(880, 1012, 140), [(4, 0), (16, 6), (24, 70), (28, 114)], 10))
    out.append(sweep(curved([(878, 952), (906, 1000), (902, 1050), (868, 1100)], 150), 24*K, STRAP))
    # the wing of the child behind the strapwork
    for row, (n, length, lift) in enumerate(((6, 1., 66), (5, .6, 80), (4, .34, 92))):
        for k in range(n):
            u = k/(n-1)
            tip = np.array([955-(345-60*u*u)*length-60*(1-length), 388+u*92*(.6+.4*length)])
            out.append(plumelet(Q(872, 384+u*38, lift), Q(*tip, lift-4), 17*K*(1.1 if row else 1), (0, 0, 1)))
    return out


def curls():
    """A plump child, as the lad in aqueduct-saints.py: full cheeks and a round brow; thick curls on both sides."""
    for q in (-1, 1):
        oval([q*41, 72, 60], (33, 31, 30), 14)
    oval([0, 30, 62], (30, 20, 24), 16)
    oval([0, 168, 62], (58, 44, 29), 24)
    for q in (-1, 1):
        oval([q*31, 121, 92], (18, 8, 8), 6, True)
        oval([q*31, 120, 64], (15, 11, 17), 3)
        cord(spline([(q*6, 58, 80, 4), (q*18, 59, 76, 3.6), (q*29, 64, 66, 3)], 3), 4)
    oval([0, 176, -16], (80, 74, 88), 20)
    for q in (-1, 1):
        for x0, y0, z0, r in ((92, 168, 22, 31), (108, 122, 10, 34), (102, 74, -2, 31), (64, 214, 30, 30), (26, 236, 40, 27)):
            oval([q*x0, y0, z0], (r, r, r), 12)
            cord([(q*(x0+r*(.72-.1*e)*np.cos(e)), y0+r*(.72-.1*e)*np.sin(e), z0+r*(.72+.05*e), 4) for e in np.linspace(.4, 5.6, 11)], 3, True)


def arms():
    o = np.linspace(0, 2*np.pi, 61)[:-1]
    ring = sweep([((437*K)*np.cos(e), Q(0, 772)[1]+201*K*np.sin(e), 96) for e in o], 41*K, RING, closed=True)
    # the smooth field swells out of its ring; on it nothing is carved
    r = np.array([0, .25, .5, .7, .85, .95, 1.02])
    g = np.array([[(404*K*q*np.cos(e), Q(0, 772)[1]+168*K*q*np.sin(e), 98+62*np.sqrt(max(0, 1-min(q, 1)**2))) for e in np.linspace(0, 2*np.pi, 65)] for q in r[1:]])
    top = np.array([0, Q(0, 772)[1], 160.])
    v = np.vstack([top, g[:, :-1].reshape(-1, 3)])
    n = 64
    f = [(0, 1+i, 1+(i+1) % n) for i in range(n)]
    for k in range(len(g)-1):
        for i in range(n):
            p, q = 1+k*n+i, 1+k*n+(i+1) % n
            f += [(p, p+n, q+n), (p, q+n, q)]
    field = (v, np.array(f))
    face = put(ch(w.kept('head-loios-child2', lambda: m.head(2800, 'crop', None, more=curls))), 1.16, (0, Q(0, 432)[1], 132), 0, 6, 3)
    bar = sweep([Q(905, 458, 140), Q(1005, 458, 140)], 17*K, STRAP)
    low_ = sweep([Q(900, 1024, 124), Q(1010, 1024, 124)], 22*K, STRAP)
    drop = [w.acanthus([Q(955, 1090, 96), Q(955+k*52, 1230, 124 if k else 140), Q(955+k*96, 1340 if k else 1420, 92)], 58, 3, 10) for k in (-1, 1, 0)]  # a guess, the middle of the foot is lost
    return [ring, field, face, bar, low_, *drop]


def ch(part):
    """Without its own neck."""
    v, f = part
    k = m.ease((2-v[:, 1])/10)[:, None]
    return v*(1-k)+(v*[.25, 0, .25]+[0, 34, -14])*k, f


FIGURES = {'john': john, 'halo': halo, 'eagle': eagle, 'arms': arms, 'armsSide': side}


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    parts = FIGURES[name]()
    if name == 'john':
        parts = [q if len(q[1]) > 6000 else c.thin(q, .7) for q in parts]
    print([len(q[1]) for q in parts][:40])
    if name == 'armsSide':
        parts = [c.thin(q, .5, 120) if len(q[1]) == 416 else q for q in parts]  # the leaves
    v, f = m.closed(*s.join(parts)) if name == 'john' else s.join(parts)
    if name in ('arms', 'armsSide', 'halo'):
        v, f = w.creased(v, f)
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), v.min(0).round(), v.max(0).round())


def write():
    """One near mesh for each piece."""
    data = ''
    for name in FIGURES:
        d = np.load(KEEP/(name+'.npz'))
        assert len(d['f']) <= 32767 and len(d['v']) <= 32767 and np.isfinite(d['v']).all(), (name, len(d['f']), len(d['v']))
        data += f"  '{name}': '{s.pack(d['v'], d['f'])}',\n"
    Path('lib/town/monuments/loiosCast.ts').write_text('// Generated by scripts/town/loios-john.py. One near mesh for each piece.\nexport const loiosCast: Record<string, string> = {\n'+data+'};\n', newline='\n')


if __name__ == '__main__':
    for q in sys.argv[1:]:
        if q in FIGURES:
            make(q)
    if 'write' in sys.argv:
        write()
