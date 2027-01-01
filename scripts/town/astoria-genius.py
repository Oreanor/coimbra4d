"""The Genius of Independence that stood before the dome of the Hotel Astoria until about 2002, in mm from the soles, +Z to the front,
+X to the viewer's right. A bronze after Alberto Nunes's figure of 1886 on the Restauradores in Lisbon.
Run python scripts/town/astoria-genius.py genius wings write

Carved at the size of a man of 1.755 m and cast SIZE times as big. The pose is read off D. Netto's engraving of the Lisbon figure (O Occidente,
11 May 1886), the lean, the wings and the staff off three photographs of the hotel (portugal-905, -125, -269) whose cameras were worked out
together. See dossiers/astoria-genius.md. The bronze is black on them, so the small forms follow Lisbon.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

c = import_module('santa-cruz-front')
e, m, w, s, a = c.e, c.m, c.w, c.s, c.a
oval, cord, spline, unit, crease, wrap, mesh, head, put = c.oval, c.cord, c.spline, c.unit, c.crease, c.wrap, c.mesh, c.head, c.put
hand, other = c.hand, c.other
KEEP = Path('output/astoria-genius')
w.KEEP = KEEP
SIZE = 1.254
IT = lambda *q: q

# the staff, from behind the head over the left shoulder and through the left hand
TOP, LOW = np.array([-74., 2030, -64]), np.array([862., 462, 20])
staff = lambda t: TOP+(LOW-TOP)*t
TURN = (1.06, (70, 1484, 152), -24, -16, 5)  # the head: size, chin, to his right, up, tilt
FIST = np.array([-206., 2032, 386])
GRIP = .43  # where the left hand holds the staff, from its foot


def on_skin(x, y, lift=0.):
    """The front of what is being modelled at x, y."""
    i, k = int(round((x-s.origin[0])/s.step)), int(round((y-s.origin[1])/s.step))
    q = np.where(s.field[i, k] < 0)[0]
    return (x, y, float(s.coord[2][q[-1]])+lift) if len(q) else (x, y, lift)


def body():
    """A youth in full stride: his weight on the left leg, the right foot up on the broken yoke, the right arm thrown up."""
    s.reset([-420, -4, -230], [420, 2010, 420], 6.5)
    # y, middle x, z, half width, half depth
    s.section([(742, 8, 14, 150, 94), (800, 10, 12, 168, 106), (860, 12, 14, 166, 110), (930, 16, 20, 150, 100), (1000, 19, 28, 139, 94), (1070, 20, 36, 138, 96), (1150, 21, 46, 146, 104), (1230, 26, 56, 160, 112),
               (1310, 32, 64, 170, 112), (1380, 40, 68, 156, 98), (1430, 48, 70, 118, 76), (1465, 60, 74, 72, 58)], 1, 14)
    cord(spline([(66, 1440, 70, 66), (70, 1480, 88, 58), (72, 1530, 108, 56)], 5), 24)  # the neck
    # the chest: two plates, the collar bones, the muscle from the neck to each shoulder
    for q, y in ((-1, 1338), (1, 1312)):
        oval((36+q*74, y, 134), (82, 60, 36), 34)
        oval((36+q*126, y-20, 74), (50, 74, 62), 40)
    cord(spline([(58, 1462, 40, 46), (-10, 1470, 26, 56), (-78, 1470, 26, 64)], 5), 34)
    cord(spline([(76, 1452, 44, 42), (140, 1408, 26, 54), (206, 1352, 14, 62)], 5), 34)
    cord(spline([(52, 1432, 136, 7), (-6, 1452, 126, 9), (-66, 1484, 92, 9)], 5), 16)
    cord(spline([(84, 1428, 136, 7), (138, 1404, 118, 9), (196, 1372, 72, 9)], 5), 16)
    # the arms: the right one up and forward, the left one bent, its elbow behind him
    cord(spline([(-84, 1452, 30, 68), (-136, 1536, 62, 66), (-180, 1644, 110, 55), (-206, 1752, 166, 46), (-211, 1812, 210, 49), (-210, 1886, 270, 41), (-208, 1950, 326, 28)], 6), 22)  # (the hands come with their own half of the forearm, on the same axis)
    oval((-132, 1590, 122), (40, 74, 34), 26)
    cord(spline([(206, 1345, 14, 66), (216, 1266, -50, 60), (222, 1176, -120, 52), (226, 1086, -184, 44)], 6), 24)
    cord(spline([(226, 1086, -184, 44), (274, 1098, -150, 48), (334, 1110, -104, 40), (390, 1122, -60, 27)], 6), 14)
    # the thighs and the knees
    cord(spline([(-82, 850, 24, 96), (-92, 740, 66, 90), (-104, 600, 116, 73), (-116, 482, 148, 55)], 6), 26)
    cord(spline([(94, 850, 14, 96), (96, 740, 30, 88), (84, 610, 46, 71), (74, 500, 54, 54)], 6), 26)
    for x, y, z in ((-116, 468, 172), (74, 492, 78)):
        oval((x, y, z), (38, 44, 32), 22)
    # the lower legs: calves behind, a straight shin before
    cord(spline([(-118, 462, 142, 52), (-142, 386, 98, 55), (-176, 288, 48, 43), (-214, 172, -2, 29), (-232, 100, -24, 31)], 6), 16)
    cord(spline([(-118, 450, 166, 32), (-158, 322, 104, 28), (-222, 130, 4, 22)], 5), 18)
    cord(spline([(72, 486, 48, 52), (56, 400, 18, 57), (38, 300, 6, 45), (16, 160, 2, 30), (8, 70, 0, 32)], 6), 16)
    cord(spline([(72, 470, 76, 30), (46, 320, 44, 26), (12, 110, 14, 20)], 5), 18)
    oval((-236, 84, -28), (30, 38, 34), 12)
    oval((7, 58, -2), (32, 40, 36), 12)
    # what is seen on a strong body from below: the middle line, the arch of the ribs, three pairs of cushions
    crease(None, [on_skin(38, 1390, 0)+(16,), on_skin(35, 1320)+(16,), on_skin(31, 1262)+(18,)], -9)
    crease(None, [on_skin(28, 1240)+(20,), on_skin(24, 1130)+(20,), on_skin(20, 1020)+(20,), on_skin(16, 930)+(18,)], -5)
    for q in (-1, 1):
        crease(None, [on_skin(30+q*14, 1262)+(16,), on_skin(34+q*70, 1262+q*-8)+(18,), on_skin(36+q*122, 1296+q*-10)+(18,)], -8)
        crease(None, [on_skin(28+q*10, 1236)+(14,), on_skin(27+q*58, 1178)+(18,), on_skin(24+q*104, 1094)+(20,), on_skin(22+q*118, 1040)+(18,)], -9)
        for y in (1162, 1092):
            crease(None, [on_skin(25+q*6, y)+(19,), on_skin(25+q*36, y+3)+(19,), on_skin(25+q*66, y+5)+(18,)], -3.6)
        crease(None, [on_skin(16+q*138, 964)+(18,), on_skin(14+q*96, 892)+(18,), on_skin(12+q*50, 842)+(16,)], -9)
    oval(on_skin(22, 1000, 2), (7, 9, 8), 8, True)
    # his baldric, from the right shoulder to the left hip
    BELT.extend([(-96, 1452, -66), (-90, 1512, -34), (-76, 1536, 18)])  # it comes up from behind over the shoulder
    for u in ((-52, 1492), (-20, 1452), (40, 1352), (92, 1262), (138, 1160), (166, 1060)):
        BELT.append(on_skin(*u, 4))
    return mesh(7800)


BELT = []


def loins():
    """The cloth about his hips: a roll that slants down from the right hip and is tucked in at the left thigh."""
    s.reset([-260, 660, -190], [290, 1010, 230], 5)
    rows = [(690, 4, 24, 184, 128), (760, 6, 20, 184, 124), (830, 9, 16, 183, 124), (900, 12, 18, 178, 124), (960, 15, 22, 164, 116)]
    wrap(rows, m.pleats([(-160, -172), (-118, -140), (-78, -104), (-40, -62), (-8, -24), (26, 14), (60, 50), (100, 92), (140, 132)], lambda q: float(np.interp(q, [690, 800, 900], [19, 13, 4])), 690, 960),
         hem=m.smooth([(-180, 700), (-110, 730), (-60, 744), (-10, 752), (40, 730), (80, 712), (120, 700), (180, 700)]), top=m.smooth([(-180, 960), (-100, 950), (-50, 914), (0, 872), (45, 832), (85, 824), (130, 880), (180, 960)]), k=5)
    ring = [(-104, 940), (-64, 912), (-24, 882), (16, 850), (52, 824), (80, 812)]
    for lift, dy, r in ((2, -2, 17), (6, -34, 18), (1, -66, 14)):
        cord(spline([(12+(182+lift)*np.sin(np.radians(q)), y+dy*(1-.4*i/5), 18+(125+lift)*np.cos(np.radians(q)), r) for i, (q, y) in enumerate(ring)], 6), 8)
    # its end hangs from the tuck
    oval((146, 800, 116), (34, 30, 24), 12)
    cord(spline([(142, 790, 126, 22), (128, 748, 138, 20), (120, 704, 140, 13)], 5), 9)
    cord(spline([(160, 790, 106, 20), (160, 744, 116, 18), (166, 712, 112, 11)], 5), 9)
    return mesh(2000)


def cloak():
    """It hangs from the right shoulder behind him: long folds to the ground, a bunch at his right side, an end under the left arm."""
    s.reset([-330, -4, -470], [350, 1500, 60], 7.5)
    wrap([(0, 20, -214, 208, 186), (300, 16, -200, 206, 178), (700, 14, -168, 206, 156), (1000, 14, -130, 196, 126), (1250, 14, -84, 188, 104), (1400, 10, -52, 170, 90), (1470, 2, -36, 132, 74), (1520, 4, -20, 96, 62)],
         m.pleats([(-168, -166), (-142, -146), (-116, -122), (-92, -98), (-78, -84), (78, 84), (92, 98), (114, 120), (140, 146), (166, 168)], lambda q: float(np.interp(q, [0, 700, 1100, 1470], [38, 34, 22, 6])), 0, 1470), span=(74, 286), k=8, hollow=26, top=m.smooth([(-180, 1504), (-150, 1492), (-110, 1446), (-74, 1400), (74, 1400), (110, 1446), (150, 1492), (180, 1504)]))
    back = mesh(2300)
    side = w.drape([[(-96, 1462, -60), (-174, 1210, -130), (-188, 960, -150), (-176, 694, -150)], [(-116, 1470, -84), (-206, 1220, -190), (-238, 930, -220), (-228, 664, -215)], [(-132, 1468, -112), (-226, 1200, -240), (-280, 920, -290), (-276, 690, -285)],
                    [(-140, 1456, -140), (-232, 1170, -285), (-300, 930, -350), (-304, 738, -352)]], thick=17, n=14, k=8, see=IT, seed=4, gains=[.8, 1.05, .6])
    end = w.drape([[(196, 1290, -110), (262, 1060, -140), (292, 880, -140), (296, 724, -136)], [(224, 1280, -130), (308, 1050, -166), (348, 880, -164), (356, 716, -158)], [(236, 1262, -156), (336, 1030, -196), (398, 880, -196), (412, 736, -190)]],
                  thick=16, n=12, k=7, see=IT, seed=9, gains=[.8, .9])
    return [back, side, end]


def feather(top, tip, wide, lift, bow, face):
    return c.pinion(top, tip, wide, lift, bow, face)


def wing(q):
    """Spread and thrown back. Laid out flat, u away from the shoulder and v up, then turned about its root. q: its side."""
    bone = np.array(spline([(-30, -40, 0, 30), (40, 66, 0, 34), (130, 160, 0, 34), (235, 208, 0, 30), (380, 252, 0, 24), (560, 303, 0, 17), (760, 350, 0, 11), (910, 380, 0, 6)], 8))
    n = len(bone)
    on = lambda t: np.array([np.interp(t*(n-1), np.arange(n), bone[:, i]) for i in range(3)])
    # the ends of the long feathers from the tip in to the back
    ends = [(985, 384), (950, 282), (906, 184), (862, 90), (812, 4), (752, -76), (684, -150), (652, -226), (604, -306), (540, -372), (460, -412), (372, -424), (284, -410), (200, -376), (124, -320)]
    roots = np.linspace(.86, .04, len(ends))
    out, web = [], []
    for t, end in zip(roots, ends):
        r = on(t)
        web.append([r+(np.array([*end, 0.])-r)*k for k in (0, .3, .6, .86)])
    out.append(a.leaf(np.array(web)[::-1], 13))
    for i, (t, end) in enumerate(zip(roots, ends)):
        r, tip = on(t), np.array([*end, 0.])
        out += [feather(r+(tip-r)*.24, tip, 20 if i == 0 else 40 if i < 7 else 46, 3+(i % 2)*3, 10, f) for f in (1, -1)]
    for row, (reach, lift, wide, count) in enumerate(((.62, 13, 40, 12), (.42, 20, 37, 12), (.24, 27, 33, 11))):  # the coverts
        for i, t in enumerate(np.linspace(.74, .05, count)):
            r = on(t)
            tip = np.array([np.interp(t, roots[::-1], [p[k] for p in ends[::-1]]) for k in (0, 1)]+[0.])
            tip = r+(tip-r)*(reach+.05*(i % 2))
            out += [feather(r+(tip-r)*.04, tip, wide, lift+(i % 2)*3, 6, f) for f in (1, -1)]
    s.reset([-90, -110, -60], [960, 440, 60], 7)
    cord([tuple(p) for p in bone], 8)
    out.append(mesh(620, 1))
    # it is thrown back and its tip leans in a little; the left one stands a hand higher
    back, lean = np.radians(46 if q < 0 else 43), np.radians(1 if q < 0 else 9)
    root = np.array([-92., 1412, -78]) if q < 0 else np.array([150., 1392, -84])
    ax = np.array([q*np.cos(back)*np.cos(lean), np.sin(lean), -np.sin(back)*np.cos(lean)])
    ay = np.array([-q*np.cos(back)*np.sin(lean), np.cos(lean), np.sin(back)*np.sin(lean)])
    az = np.cross(ax, ay)*q
    k = 1.04
    behind = np.array([-q*np.sin(back), 0, -np.cos(back)])  # the feathers trail back as they go down from the bone
    sag = lambda p: np.maximum(0, np.interp(p[:, 0], bone[:, 0], bone[:, 1])-p[:, 1])[:, None]*.5
    return [((p[:, :1]*ax+p[:, 1:2]*ay+p[:, 2:]*az+sag(p)*behind)*k+root, f if q > 0 else f[:, ::-1]) for p, f in out]


def genius_head():
    """A shout, the hair blown back in thick waves, a star over the brow."""
    def more():
        # He calls out: the lips stand apart over the edge of the teeth, the chin is down.
        oval([0, 56, 64], [32, 19, 21], 9)
        oval([0, 12, 62], [24, 15, 17], 16)
        oval([0, 54, 86], [14.5, 5.6, 13], 3.5, True)
        oval([0, 58.5, 70], [15, 3.6, 10], 1.5)
        lip = lambda rows: [(q*u, h, z, r) for q, part in ((-1, rows[:0:-1]), (1, rows)) for u, h, z, r in part]
        cord(lip([(0, 64, 86, 4.4), (7, 65.6, 85.5, 4.8), (16, 63, 80.5, 4.2), (26, 56, 70, 2.6)]), 2.5)
        cord(lip([(0, 44.6, 84, 5.4), (9, 45, 82.6, 5.2), (18, 48.6, 77, 4.2), (26, 55, 69, 2.6)]), 2.5)
        crease(None, [(-15, 34, 77, 5), (0, 33, 82, 6), (15, 34, 77, 5)], -3)
        for q in (-1, 1):
            oval([q*31, 121, 92], [19, 8, 9], 7, True)  # the eyes lie deeper under the brow
            oval([q*32, 121, 64.5], [16, 11.5, 17.5], 2)
            cord([(q*13, 137, 88, 4.6), (q*27, 144, 88, 5.6), (q*45, 142, 75, 5), (q*58, 133, 57, 2.6)], 12)
            cord([(q*15, 120, 76, 2), (q*23, 127.6, 82, 3), (q*36, 128, 80.6, 3), (q*49, 120, 68, 2.2)], 3)
            cord([(q*16, 117, 76, 1.5), (q*26, 112.6, 79, 2.2), (q*38, 113, 77.6, 2.2), (q*48, 117.5, 69, 1.6)], 2.5)
        for q in (-1, 1):
            crease(None, [(q*20, 80, 82, 7), (q*32, 58, 68, 8), (q*32, 36, 58, 7)], -4)
            cord(spline([(q*10, 143, 91, 5.4), (q*30, 151, 86, 6), (q*52, 143, 66, 4)], 4), 7)
        # One thick head of hair: wavy locks run from the crown, blown back off the face, and curl up at their ends.
        oval([0, 148, -24], [76, 96, 86], 34)  # (its wide reach gives the locks room to stand off the skull)
        x, y, z = np.ix_(*s.coord)
        mid = np.array([0, 138, -8.])
        d = [(x-mid[0])/80, (y-mid[1])/100, (z-mid[2])/96]
        r_ = np.sqrt(d[0]**2+d[1]**2+d[2]**2)+1e-6
        P = unit(np.array([.18, .93, .12]))
        U = unit(np.cross(P, [0, 0, 1]))
        V = np.cross(P, U)
        far = np.arccos(np.clip((d[0]*P[0]+d[1]*P[1]+d[2]*P[2])/r_, -1, 1))
        turn = np.arctan2(d[0]*V[0]+d[1]*V[1]+d[2]*V[2], d[0]*U[0]+d[1]*U[1]+d[2]*U[2])
        LOCKS = 15
        u = LOCKS*(turn+.3*far+.2*np.sin(far*5.2+turn*2)+.06*np.sin(far*11-turn*3))/(2*np.pi)
        n = np.floor(u) % LOCKS
        own = lambda q: np.modf(np.abs(np.sin((n+3.1)*q)*437.58))[0]
        f_ = u-np.floor(u)
        lock_ = np.sin(np.pi*f_)**.6
        strand = np.abs(np.sin(np.pi*(f_*3+.3*np.sin(far*8+7*own(5.3)))))**.7
        swell = .5+.5*np.sin(far*(6.5+2*own(2.9))+6.3*own(7.7))
        az = np.degrees(np.arctan2(x, z-mid[2]))
        ends = np.interp(az, [-180, -140, -112, -96, -84, -74, -64, -52, -36, -16, 2, 20, 38, 54, 66, 76, 86, 98, 112, 140, 180],
                         [22, 24, 34, 46, 62, 92, 132, 164, 180, 186, 192, 184, 178, 160, 128, 90, 60, 44, 34, 24, 22])
        ends = ends+16*(1-lock_)-6+13*own(8.7)
        hair = m.ease((y-ends)/9+.5)
        bulk = np.interp(y, [20, 90, 150, 200, 226, 246], [20, 21, 20, 17, 11, 2])*(.5+.5*m.ease((y-ends)/34))
        s.field -= (hair*(bulk*(.6+.4*swell)+(9*lock_*(.5+.5*swell)+2*strand*lock_)*m.ease((far-.06)/.5))).astype('f')
        for i in range(5):  # the star
            o = np.pi/2+i*2*np.pi/5
            cord([(2, 214, 106, 9), (2+27*np.cos(o), 214+27*np.sin(o), 105, 2.5)], 2)
    return head(6600, 'none', more=more)


def crop(part):
    """The head without its own neck: that of the body reaches up into it."""
    v, f = part[0].copy(), part[1]
    t = m.ease((60-np.hypot(v[:, 0], v[:, 2]+21))/10)*(v[:, 1] < -6)
    v[:, 1] += t*(-6-v[:, 1])*.9
    v[:, 0] *= 1-.55*t
    v[:, 2] = (v[:, 2]+21)*(1-.55*t)-21
    return v, f


def flag():
    """Furled round the staff, bound in rings, its end loose under the hand and a fold over the shoulder."""
    way = unit(LOW-TOP)
    u = unit(np.cross(way, [0, 0, 1.]))
    v = np.cross(way, u)
    out = []
    ts = np.linspace(.015, .69, 48)
    grid = []
    for i, t in enumerate(ts):
        r = float(np.interp(t, [.015, .03, .07, .2, .36, .5, .56, .62, .655, .68, .69], [9, 26, 44, 50, 48, 40, 31, 45, 53, 45, 22]))
        row = []
        for o in np.linspace(0, 2*np.pi, 19):
            k = 1+.17*np.sin(4*o+t*26)+.09*np.sin(7*o-t*15)
            q = staff(t)+(u*np.cos(o)+v*np.sin(o))*r*k
            if t > .56:
                q = q+np.array([0, -1., 0])*(t-.56)*340*max(0, np.cos(o-2.2))
            row.append(q)
        grid.append(row)
    g = np.array(grid)
    out.append(s_solid(g))
    # the fold that falls behind the shoulder and the arm
    p0, p1, p2, p3 = staff(.2), staff(.3), staff(.4), staff(.5)
    out.append(w.drape([[tuple(p0+[6, -10, -8]), (150, 1500, -40), (186, 1400, -84)], [tuple(p1+[4, -10, -4]), (232, 1420, -58), (268, 1280, -108)], [tuple(p2+[2, -14, -2]), (318, 1310, -40), (334, 1200, -96)], [tuple(p3+[0, -20, 0]), (388, 1220, 2), (386, 1160, -50)]],
                       thick=14, n=10, k=7, see=IT, seed=3, gains=[.8, .9, .7], cap=40))
    return out


def s_solid(g):
    """A closed roll over rings of points, the first and the last ring filled."""
    v, f = s_join_grid(g)
    return v, f


def s_join_grid(g):
    n, k = g.shape[0], g.shape[1]-1
    v = np.vstack([g[:, :-1].reshape(-1, 3), g[0, :-1].mean(0)[None], g[-1, :-1].mean(0)[None]])
    f = []
    for i in range(n-1):
        for q in range(k):
            a_, b_, c_, d_ = i*k+q, i*k+(q+1) % k, (i+1)*k+(q+1) % k, (i+1)*k+q
            f += [(a_, b_, c_), (a_, c_, d_)]
    for q in range(k):
        f += [(n*k, (q+1) % k, q), (n*k+1, (n-1)*k+q, (n-1)*k+(q+1) % k)]
    f = np.array(f)
    p = v[f]
    if np.einsum('ij,ij', p[:, 0], np.cross(p[:, 1], p[:, 2])) < 0:
        f = f[:, ::-1]
    return v, f


def link(mid, along, across, long=26, wide=15, r=6.):
    """One link of the chain."""
    x_, y_ = unit(np.array(across, float)), unit(np.array(along, float))
    n_ = np.cross(x_, y_)
    g = []
    for o in np.linspace(0, 2*np.pi, 15):
        q = np.array(mid, float)+x_*np.cos(o)*wide+y_*np.sin(o)*long
        way = unit(x_*np.cos(o)*long+y_*np.sin(o)*wide)
        g.append([q+(way*np.cos(k)+n_*np.sin(k))*r for k in np.linspace(0, 2*np.pi, 6)])
    g = np.array(g)
    n, k = g.shape[0]-1, 5
    v = g[:-1, :-1].reshape(-1, 3)
    f = []
    for i in range(n):
        for q in range(k):
            a_, b_, c_, d_ = i*k+q, i*k+(q+1) % k, ((i+1) % n)*k+(q+1) % k, ((i+1) % n)*k+q
            f += [(a_, b_, c_), (a_, c_, d_)]
    f = np.array(f)
    p = v[f]-np.array(mid, float)
    if np.einsum('ij,ij', p[:, 0], np.cross(p[:, 1], p[:, 2])) < 0:
        f = f[:, ::-1]
    return v, f


def shield():
    """The old arms of the kingdom lean behind the standing leg."""
    mid, half = np.array([168., 318, -96]), (128, 306)
    x_, y_ = unit(np.array([.93, .02, -.36])), unit(np.array([-.05, .97, -.22]))
    n_ = np.cross(x_, y_)
    g = []
    for k, lift in ((0, 34), (.4, 30), (.78, 14), (.86, 12), (.9, 22), (1, 18), (1, -2), (.6, -2), (0, -2)):
        g.append([mid+x_*np.cos(o)*half[0]*k+y_*np.sin(o)*half[1]*k*(1-.12*(np.sin(o) < 0)*0)+n_*lift for o in np.linspace(0, 2*np.pi, 27)])
    return s_join_grid(np.array(g))


def ground():
    """Rough ground, the stump that carries him, a low rock under his right foot."""
    s.reset([-400, -36, -250], [340, 380, 210], 7.5)
    s.section([(-20, -10, -20, 316, 190), (-4, -10, -20, 314, 188), (10, -10, -22, 300, 176)], 1, 8)
    for x, y, z, r in ((-250, 10, 70, 70), (170, 8, 90, 80), (-60, 6, 100, 76), (250, 8, -60, 80), (-190, 14, -120, 90)):
        oval((x, y, z), (r, 20, r*.8), 18)
    cord(spline([(-70, 0, -70, 92), (-82, 130, -76, 76), (-70, 260, -84, 70), (-60, 350, -90, 60)], 5), 20)
    for o in (-150, -95, -50, -10, 40, 90):
        q = np.radians(o)
        cord(spline([(-72+90*np.sin(q), 10, -72+90*np.cos(q), 15), (-80+76*np.sin(q+.2), 140, -76+76*np.cos(q+.2), 12), (-66+66*np.sin(q+.1), 320, -88+66*np.cos(q+.1), 9)], 5), 10)
    oval((-240, 0, 10), (112, 26, 96), 18)  # a low rock under the right foot
    return mesh(1700)


def genius():
    BELT.clear()
    parts = [body(), loins(), *cloak()]
    parts += [m.foot((-240, 24, -4), -32, 1.12), m.foot((10, 0, 34), 10, 1.12)]
    d0, u0 = unit(np.array([.04, .8, .6])), unit(np.array([-.1, -.58, .8]))
    # each hand is one piece with its forearm
    right = c.bare_arm(tuple(FIST), tuple(d0), tuple(u0), [(-211, 1812, 210, 46), (-210, 1886, 270, 43.5), (-208, 1950, 326, 33)], scale=1.12, flip=True, limit=1500)
    parts.append(right)
    along = unit(np.array([.76, .2, .6]))
    mid, d1, u1 = grasped(LOW, TOP, GRIP, along, -1, 1.12)
    back = mid-d1*56*1.12
    elbow = np.array([226., 1086, -184])
    parts.append(c.bare_arm(tuple(mid), tuple(d1), tuple(u1), [(274, 1098, -150, 45), (*(elbow*.45+back*.55), 42), (*(elbow*.16+back*.84), 33)], scale=1.12, limit=1500))
    parts.append(put(crop(w.kept('head-9', genius_head)), *TURN))
    parts += flag()
    length = float(np.linalg.norm(LOW-TOP))
    parts.append(w.rod(tuple(TOP), tuple(LOW), [(1, 0), (8, 40), (13, 90), (15, 200), (17, length-60), (19, length-40), (14, length-4), (2, length)], 10))
    # the torn chain from his fist, another on the ground
    k0 = FIST+d0*20+u0*36
    for i in range(6):
        q = k0+np.array([44+5*i, 6-40*i, 14+3*i])
        parts.append(link(q, (.1, -1, .05), (1, .1, 0) if i % 2 else (.1, .05, 1)))
    # baldric and sheath
    parts.append(w.tube([(*q, 9.5) for q in spline([(*q, 1) for q in BELT], 5)[:, :3]]))
    x, y, z = BELT[-1]
    parts.append(w.rod((x+8, y+16, z+4), (x+34, y-330, z-24), [(4, 0), (22, 6), (23, 60), (19, 70), (17, 300), (22, 312), (12, 346)], 8))
    parts += [shield(), ground()]
    return parts


def grasped(tip, end, t, along, side, scale):
    """Where grasp() puts the hand: its middle, along, out of the palm."""
    way = unit(np.array(end, float)-tip)
    q = unit(along-way*(along@way))
    up = np.cross(way, q)*side
    return tip+(np.array(end, float)-tip)*t-(q*50+up*29)*scale, q, up


FIGURES = {'genius': genius, 'wings': lambda: wing(-1)+wing(1)}


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    parts = FIGURES[name]()
    v, f = m.closed(*s.join(parts))
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), v.min(0).round(), v.max(0).round())


def write():
    """Two near meshes: the youth with all he holds, and his wings."""
    data = ''
    for name in FIGURES:
        d = np.load(KEEP/(name+'.npz'))
        assert len(d['f']) <= 32767 and len(d['v']) <= 32767 and np.isfinite(d['v']).all(), (name, len(d['f']), len(d['v']))
        data += f"  '{name}': '{s.pack(d['v'], d['f'])}',\n"
    Path('lib/town/monuments/astoriaCast.ts').write_text('// Generated by scripts/town/astoria-genius.py. The Genius of Independence in two near meshes, mm from his soles, at the size of a man.\nexport const astoriaCast: Record<string, string> = {\n'+data+'};\n', encoding='utf8')


if __name__ == '__main__':
    for q in sys.argv[1:]:
        if q in FIGURES:
            make(q)
    if 'write' in sys.argv:
        write()
