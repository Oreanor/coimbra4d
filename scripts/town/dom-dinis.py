"""King Dinis by Francisco Franco, Praça de D. Dinis. Millimetres from the soles, +Z to his front, +X to his left.

Run python scripts/town/dom-dinis.py with numpy and fast-simplification 0.2.0.
The front is drawn over coimbra-31 through its own camera, found together with the postcard
delcampe-2677193642 and four panoramas. The sides and the back follow the profiles seen from
the north, west and south. What is read and what is guessed: dossiers/dom-dinis.md.
"""
from importlib import import_module
from pathlib import Path
import subprocess
import sys
import numpy as np

s = import_module('camoes-lion')
j = import_module('joao-iii')
oval, cord, section, spline, flow, tubes, tube, band, solid, slab, unit = s.oval, s.cord, s.section, j.spline, j.flow, j.tubes, j.tube, j.band, j.solid, j.slab, j.unit
SOLE = 5.35  # over the level that the cameras are counted from; the paving lies .35 above it
# The camera of coimbra-31: where it stands (m), its focal length and middle (pixels), how far it looks up.
EYE = np.array([3.4153076812605705, .9306920017147982, 23.33168193279364])
FOCAL, MID, UP = 3558.959252905021, (743.520591625598, -283.040329747439), .58341074005174
ahead = -EYE*[1, 0, 1]/np.hypot(EYE[0], EYE[2])
RIGHT = np.cross(ahead, [0, 1., 0])
LOOK = ahead*np.cos(UP)+np.array([0, np.sin(UP), 0])
OVER = np.array([0, np.cos(UP), 0])-ahead*np.sin(UP)


def at(px, py, z, *r):
    """The point z mm forward that is seen at px, py of the enlarged crop (490, 270) x 2."""
    d = LOOK+RIGHT*(490+px/2-MID[0])/FOCAL-OVER*(270+py/2-MID[1])/FOCAL
    p = EYE+d*(z/1000-EYE[2])/d[2]
    return (p[0]*1000, (p[1]-SOLE)*1000, z, *r)


def seen(x, y, z):
    """Where the photograph shows a point of the figure."""
    x, y, z = x/1000-EYE[0], y/1000+SOLE-EYE[1], z/1000-EYE[2]
    a, b, c = (x*v[0]+y*v[1]+z*v[2] for v in (RIGHT, OVER, LOOK))
    return (MID[0]+FOCAL*a/c-490)*2, (MID[1]-FOCAL*b/c-270)*2


# The drapery of the front is a map over the photograph: how far every point stands off the plain body, mm.
WIDE, TALL, CELL = 960, 1900, 2
U, V = np.meshgrid(np.arange(0, WIDE, CELL, dtype='f'), np.arange(0, TALL, CELL, dtype='f'))


def along(points, n=5, reach=230):
    """Signed distance to a line (positive to the right of its way down) and the place along it, 0 to 1."""
    a = spline(points, n)
    best, sign, place, extra = np.full(U.shape, 1e9, 'f'), np.ones(U.shape, 'f'), np.zeros(U.shape, 'f'), np.zeros(U.shape, 'f')
    lo, hi = np.maximum((a[:, :2].min(0)-reach)/CELL, 0).astype(int), ((a[:, :2].max(0)+reach)/CELL).astype(int)
    sl = slice(lo[1], hi[1]), slice(lo[0], hi[0])
    u, v, best_, sign_, place_, extra_ = (m[sl] for m in (U, V, best, sign, place, extra))
    step = np.linalg.norm(np.diff(a[:, :2], axis=0), axis=1)
    run = np.concatenate([[0], np.cumsum(step)])
    for i in range(len(a)-1):
        d = a[i+1, :2]-a[i, :2]
        t = np.clip(((u-a[i, 0])*d[0]+(v-a[i, 1])*d[1])/max(d@d, 1e-6), 0, 1)
        x, y = u-a[i, 0]-t*d[0], v-a[i, 1]-t*d[1]
        q = np.hypot(x, y)
        m = q < best_
        best_[m], sign_[m], place_[m] = q[m], np.sign(d[1]*x-d[0]*y)[m], ((run[i]+t*step[i])/run[-1])[m]
        if a.shape[1] > 2:
            extra_[m] = (a[i, 2]+t*(a[i+1, 2]-a[i, 2]))[m]
    return best*sign, place, extra


ease = lambda t: (lambda c: c*c*(3-2*c))(np.clip(t, 0, 1))


def lap(points, high, rise=34, fall=80, ends=(.12, .12), power=1.7):
    """One fold: from a sharp valley up to a round crest on its line, then a long gentle fall to the right."""
    d, t, _ = along(points)
    k = ease(t/ends[0])*ease((1-t)/ends[1])
    up = np.where(d < 0, np.sin(np.pi/2*np.clip(1+d/rise, 0, 1)), 1-np.clip(d/fall, 0, 1)**power)
    return high*k*up


def blur(m, n):
    """Takes the grain off a map, twice a box of 2n+1."""
    for _ in range(2):
        for ax in (0, 1):
            c = np.cumsum(np.pad(m, [(n+1, n) if i == ax else (0, 0) for i in (0, 1)], 'edge'), ax, dtype='f8')
            k = m.shape[ax]
            m = ((np.take(c, np.arange(2*n+1, 2*n+1+k), ax)-np.take(c, np.arange(0, k), ax))/(2*n+1)).astype('f')
    return m


def pipe(points, high, start=.12):
    """A round hanging fold, each point with half its width."""
    d, t, w = along(points)
    k = ease(t/start)
    inside = (V < np.interp(U, *MOUTH)) if MOUTH else True
    return np.where(inside & (abs(d) < w), k*high*w*np.sqrt(np.clip(1-(d/np.maximum(w, 1))**2, 0, 1)), -1e3)


MOUTH = None


def sheet(points, high, round_=16, power=.6):
    """A layer of cloth with an outline of its own."""
    from PIL import Image, ImageDraw
    im = Image.new('1', U.shape[::-1])
    ImageDraw.Draw(im).polygon([(float(a)/CELL, float(b)/CELL) for a, b in points], fill=1)
    p = np.array(points, dtype='f')
    near = np.full(U.shape, 1e9, 'f')
    for a, b in zip(p, np.roll(p, -1, 0)):
        e = b-a
        t = np.clip(((U-a[0])*e[0]+(V-a[1])*e[1])/max(e@e, 1e-6), 0, 1)
        np.minimum(near, np.hypot(U-a[0]-t*e[0], V-a[1]-t*e[1]), out=near)
    return np.where(np.array(im), high*np.clip(near/round_+.15, 0, 1)**power, -1e3)


def smooth(points, n=6):
    return spline(points, n)[:, :2]


# The front edges of the mantle: from the neck over the right shoulder and round the arm, and over the left one to the elbow.
OPEN_R = [(420, 362), (388, 384), (354, 424), (322, 452), (296, 482), (268, 526), (236, 586), (202, 642), (160, 694), (142, 760), (136, 850), (137, 950), (152, 1000), (200, 1030), (262, 1040)]
OPEN_L = [(562, 362), (590, 388), (622, 432), (656, 502), (706, 562), (762, 594), (812, 628), (837, 690), (832, 768), (810, 846), (772, 888), (738, 884), (716, 850)]


def drapery():
    """All of the front in the order in which the cloth lies."""
    off = np.zeros(U.shape, 'f')
    put = lambda *m: [np.maximum(off, q, out=off) for q in m]
    # Tunic over the chest: a few quiet folds that fall from the shoulder to the girdling mantle.
    put(lap([(346, 470), (354, 560), (357, 660), (380, 752), (420, 806)], 84, 26, 120, (.3, .15)), lap([(456, 600), (444, 690), (414, 780)], 48, 30, 80, (.4, .2)),
        lap([(566, 440), (556, 520), (548, 600)], 30, 24, 70, (.4, .3)))
    # The mantle lies over both shoulders with a clear edge.
    put(sheet(np.vstack([smooth(OPEN_R), [(262, 1120), (40, 1120), (40, 380), (300, 330)]]), 78, 14, .6)*ease((1090-V)/300), sheet(np.vstack([smooth(OPEN_L), [(722, 900), (752, 1000), (790, 1160), (930, 1160), (930, 380), (640, 330)]]), 84, 16, .6)*ease((1150-V)/220))
    # Pleats of the tunic below the mantle. The valleys are sharp.
    valley = [(300, 1785), (405, 1785), (516, 1785), (672, 1785), (766, 1785), (838, 1785)]
    k = np.clip(np.searchsorted([v[0] for v in valley], U)-1, 0, len(valley)-2)
    a, b = (np.array([v[0] for v in valley], dtype='f')[k+i] for i in (0, 1))
    skirt = 62*np.maximum(0, np.sin(np.pi*np.clip((U-a)/(b-a), 0, 1)))**.6
    put(np.where((V > 1440) & (V < 1800) & (U > 300) & (U < 850), skirt, 0))
    # The mantle swept across him. First its plain field over the right leg.
    field = smooth([(200, 1024), (175, 1200), (150, 1400), (122, 1590), (118, 1690), (106, 1800), (98, 1890), (166, 1890), (178, 1796), (190, 1774), (250, 1744), (350, 1698), (430, 1650), (500, 1596), (556, 1540), (592, 1512)])
    top = np.vstack([field, [(640, 1400), (640, 1100), (640, 690), (545, 668), (505, 668)], smooth([(500, 676), (440, 726), (370, 776), (318, 804)]), [(316, 860), (318, 990), (262, 1022)]])
    put(sheet(top, 118, 13, .6))
    inside = off > 100
    folds = np.zeros(U.shape, 'f')
    for q in (
        # Up to the left hand.
        lap([(508, 690), (440, 742), (372, 792), (316, 824)], 40, 22, 80, (.05, .2)),
        lap([(556, 690), (520, 752), (474, 832), (420, 916), (352, 1000), (318, 1040)], 104, 46, 120, (.05, .3), 1.5),
        # The long sweeps from the hand to the hem.
        lap([(546, 880), (500, 968), (470, 1050), (440, 1170), (414, 1290), (388, 1370)], 104, 44, 60, (.3, .25)),
        lap([(548, 990), (506, 1120), (460, 1216), (412, 1312), (360, 1402), (288, 1486), (206, 1572), (128, 1626)], 150, 44, 130, (.25, .1), 1.5),
        lap([(560, 1130), (528, 1310), (466, 1434), (418, 1510), (330, 1610), (256, 1694), (190, 1756)], 136, 46, 84, (.3, .12)),
        lap([(566, 1200), (538, 1376), (488, 1492), (430, 1590), (394, 1660), (352, 1706), (268, 1734), (180, 1776)], 146, 48, 170, (.25, .1), 1.4),
        # The cloth breaks over the knee, below it one long ridge.
        lap([(402, 1186), (340, 1230), (296, 1276), (286, 1380), (262, 1500)], 74, 130, 90, (.2, .3), 1.4),
        lap([(214, 1180), (198, 1370), (172, 1560)], 40, 60, 60, (.5, .15)),
        ):
        np.maximum(folds, q, out=folds)
    thigh = 60*np.exp(-((U-306)/84)**2-((V-1120)/150)**2)
    off[:] = np.where(inside, 118+np.maximum(folds, thigh)+.35*np.minimum(folds, thigh), off)
    # The end of the mantle falls from his arm in three steps, every one with its scalloped edge.
    ripple = lambda points, h, w: h*np.exp(-(along(points)[0]/w)**2)
    low = np.vstack([[(600, 1040), (562, 1378)], [(560, 1482)], smooth([(566, 1484), (622, 1500), (664, 1546), (682, 1592), (720, 1600), (762, 1612), (792, 1660), (802, 1730), (822, 1790)]), [(858, 1800), (858, 1040)]])
    third = sheet(low, 150, 12, .6)*ease((V-1060)/220)
    third = np.where(third > 0, third*np.clip((846-U)/70, 0, 1)**.55+ripple([(622, 1340), (640, 1520)], 50, 40)+ripple([(746, 1340), (746, 1620)], 58, 38)-ripple([(692, 1340), (696, 1620)], 50, 16), third)
    put(third)
    edge = smooth([(532, 1340), (528, 1412), (546, 1452), (560, 1462), (562, 1392), (612, 1348), (664, 1352), (716, 1358), (776, 1342), (816, 1322), (828, 1286), (812, 1250)])
    second = sheet(np.vstack([[(532, 1120)], edge, [(816, 1100), (780, 900), (700, 860), (560, 860)]]), 236, 14, .6)*ease((V-880)/260)
    far = lambda x: np.clip((x-U)/74, 0, 1)**.55
    second = np.where(second > 0, far(806)*(second+ripple([(570, 1190), (560, 1380)], 34, 34)+ripple([(720, 1120), (780, 1310)], 48, 40)-ripple([(648, 1160), (656, 1350)], 40, 26)), second)
    put(second)
    # Cloth between the forearm and the side: long folds that hang from the elbow.
    put(lap([(668, 730), (736, 900), (772, 1080), (786, 1200)], 170, 40, 60, (.2, .3)), lap([(740, 760), (786, 920), (812, 1120), (822, 1400)], 100, 40, 40, (.25, .3)))
    # He presses a gathered bunch of it to his side with the forearm.
    bunch = sheet(smooth([(536, 640), (540, 580), (556, 534), (596, 512), (646, 506), (682, 532), (696, 580), (690, 640), (620, 680), (536, 640)]), 112, 14, .55)
    folds = [lap([(556, 636), (570, 576), (606, 536), (656, 514)], 66, 20, 60, (.1, .1)), lap([(622, 644), (640, 592), (668, 552), (700, 536)], 92, 24, 64, (.1, .1))]
    put(np.where(bunch > 0, bunch+np.maximum.reduce(folds), bunch))
    # Two round folds hang free over them, open below.
    global MOUTH
    MOUTH = ([500, 526, 552, 590, 616, 650, 668, 700, 740, 764, 790], [1158, 1162, 1172, 1170, 1160, 1118, 1140, 1148, 1144, 1124, 1106])
    put(118+pipe([(570, 684, 18), (574, 800, 34), (577, 960, 48), (580, 1190, 56)], 5.6, .2), 100+pipe([(614, 706, 16), (636, 820, 32), (670, 980, 48), (706, 1180, 61)], 5.3, .2))
    MOUTH = None
    off = blur(off, 1)
    # Hollows under the edges of the cloth.
    def hollow(x, y, a, b, deep, turn=0.):
        c, n = np.cos(turn), np.sin(turn)
        p, q = ((U-x)*c+(V-y)*n)/a, ((V-y)*c-(U-x)*n)/b
        off[:] -= deep*np.clip(1.25*(1-p*p-q*q), 0, 1)**.7
    hollow(580, 1172, 44, 13, 190, -.12)
    hollow(704, 1146, 46, 18, 170, .1)
    hollow(552, 1422, 7, 32, 110)
    # Under the hem there is only shadow.
    hem = np.interp(U, [180, 300, 420, 640, 700, 760, 850], [1786, 1784, 1777, 1772, 1776, 1784, 1806])
    gone = ease((V-hem)/4)*ease((U-176)/14)*ease((846-U)/10)
    off[:] = off*(1-gone)-620*gone
    return off


# Height over the paving (m): right and left edge, back and front of the plain body.
HULL = np.array([
    (5.20, -1.12, 1.13, -.93, .72), (5.60, -1.11, 1.12, -.88, .72), (5.95, -1.09, 1.11, -.79, .73), (6.50, -1.07, 1.10, -.72, .76), (7.00, -1.04, 1.08, -.68, .77), (7.40, -1.02, 1.06, -.65, .76),
    (7.90, -.99, 1.04, -.61, .71), (8.40, -.97, 1.02, -.57, .64), (8.80, -.96, 1.00, -.53, .59), (9.10, -.95, .98, -.50, .55), (9.54, -.94, .92, -.44, .51),
    (9.80, -.93, .87, -.38, .47), (9.95, -.88, .82, -.33, .43), (10.05, -.74, .69, -.29, .38), (10.15, -.54, .50, -.25, .33), (10.25, -.38, .35, -.20, .28), (10.36, -.25, .23, -.16, .24), (10.5, -.2, .18, -.14, .22)])
# Valleys of the mantle round his sides and back, in degrees from the front, below and above.
LOW = [58, 82, 116, 142, 178, -147, -121, -100, -77, -54]
HIGH = [76, 96, 110, 148, 187, -144, -132, -122, -112, -100]


FINE = '--draft' not in sys.argv


# The mantle about his right arm hangs like a bag that opens to the front, on the left one it covers the elbow.
# Height, middle in x and z, half width, half depth.
BAG_R = [(2160, -600, 420, 60, 60), (2280, -690, 490, 140, 150), (2380, -745, 530, 190, 190), (2460, -790, 550, 250, 240), (2560, -840, 520, 330, 300), (2700, -865, 460, 395, 370), (2950, -868, 390, 408, 410), (3250, -860, 320, 412, 425), (3550, -845, 260, 412, 425), (3800, -805, 215, 385, 400),
         (4040, -755, 170, 340, 370), (4335, -675, 125, 290, 310), (4500, -600, 95, 235, 250), (4590, -520, 70, 140, 150)]
BAG_L = [(2350, 770, 130, 100, 140), (2600, 790, 160, 160, 230), (2850, 800, 200, 240, 300), (3118, 800, 235, 322, 360), (3450, 795, 250, 372, 390), (3798, 760, 220, 350, 385),
         (4135, 680, 160, 322, 345), (4360, 610, 120, 285, 300), (4500, 545, 95, 240, 250), (4590, 470, 70, 140, 150)]


def bag(rows, h, x, z, n=2.7):
    a = np.array(rows, dtype='f')
    t = np.clip(h, a[0, 0], a[-1, 0])
    cx, cz, w, d = s.cubic(a, np.array([t], dtype='f'))[0]
    return np.maximum(((abs((x-cx)/w)**n+abs((z-cz)/d)**n)**(1/n)-1)*min(w, d), abs(h-t) if h != t else -1e3)


def hang(h, x, z, low, high, deep):
    """Folds that hang from the shoulder and drift forward on the way down, with sharp valleys."""
    k = np.clip((h-2500)/1900, 0, 1)
    ang = np.degrees(np.arctan2(x, z))
    return deep*(tubes(ang, [a+(b-a)*k for a, b in zip(low, high)])-.6)*ease((4560-h)/420)*ease((h-2360)/260)


def both(a, b, k):
    e = np.maximum(0, k-abs(a-b))
    return np.minimum(a, b)-.25/k*e*e


def skin(limit):
    """Takes the surface off and irons the grain of the grid out before it is thinned, most of all on the shoulders."""
    s.field[s.field == 0] = .01
    v, f = s.surface()
    s.field = None
    v, f = v.astype('f8'), f.astype('i8')
    n = len(v)
    e = np.unique(np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1), axis=0)
    count = np.maximum(np.bincount(e.ravel(), minlength=n), 1)[:, None]
    def iron(v, w):
        mean = np.stack([np.bincount(e[:, 0], v[e[:, 1], i], n)+np.bincount(e[:, 1], v[e[:, 0], i], n) for i in range(3)], 1)/count
        return v+w*(mean-v)
    high = ease((v[:, 1:2]-3900)/300)
    for k in range(9):
        w = np.where(k < 3, 1, high)
        v = iron(iron(v, .5*w), -.53*w)
    v, f = v*.01, f.astype('i')
    for agg in (2.5, 5, 7.5):
        if len(f) > limit*1.02:
            v, f = s.simplify(v.astype('f'), f, target_count=limit, agg=agg)
    return v*100, f


def body():
    """Mantle and tunic in one: they are of one stone."""
    s.reset([-1420, -120, -1010], [1320, 5140, 1330], 10.5 if FINE else 17)
    x, z = s.coord[0][:, None], s.coord[2][None]
    way = np.maximum(sheet(np.vstack([smooth(OPEN_R[3:]), [(330, 1036), (420, 980), (420, 440)]]), 1, 1), 0)
    off = drapery()
    ys = HULL[:, 0]*1000-SOLE*1000
    hs = np.arange(ys[0], ys[-1], 8.)
    table = [hs]+[np.array([flow(h, ys, HULL[:, k]*1000) for h in hs]) for k in range(1, 5)]
    for i, h in enumerate(s.coord[1]):
        # The collar stands high at the nape and falls away to the front.
        rise = h+.3*z*ease((h-4000)/450)
        l, r, b, f = (np.interp(rise, table[0], table[k]) for k in range(1, 5))
        cx, w, cz, d = (l+r)/2, (r-l)/2, (b+f)/2, (f-b)/2
        p, q = (x-cx)/w, (z-cz)/d
        dist = ((abs(p)**2.35+abs(q)**2.35)**(1/2.35)-1)*np.minimum(w, d)
        ang = np.degrees(np.arctan2(p, q))
        up = np.clip((h+100)/4400, 0, 1)
        fold = 92*np.clip(1.08-up, 0, 1)**.7*ease((4700-h)/1300)
        side = fold*(tubes(ang, [(a+(c-a)*up+180) % 360-180 for a, c in zip(LOW, HIGH)])-.62)*ease((abs(ang)-46)/16)
        px, py = seen(x, h, z)
        u, v = np.clip(px/CELL, 0, U.shape[1]-1.01), np.clip(py/CELL, 0, U.shape[0]-1.01)
        m, n = u.astype(int), v.astype(int)
        a, c = u-m, v-n
        see = lambda t: (t[n, m]*(1-a)+t[n, m+1]*a)*(1-c)+(t[n+1, m]*(1-a)+t[n+1, m+1]*a)*c
        # The tunic ends at the neck in a clear hem.
        dist = dist-side-24*np.clip((4884-rise)/12, 0, 1)-12*np.clip((4884-rise)/12, 0, 1)*np.clip((rise-4838)/10, 0, 1)
        if 2150 < h < 4700:
            # A shell some 10 cm thick, open where the photograph looks in. Its lower edge climbs to the back.
            plain = bag(BAG_R, h, x, z)
            crease = np.minimum(np.maximum(plain, (2400+.95*np.clip(760-z, 0, 1100)-h)*.72), plain+54*ease((z+400)/600))
            right = np.maximum(crease-hang(h, x+830, z-330, [-128, -92, -56, -22, 60, 150], [-172, -134, -100, -70, 50, 140], 52),
                               np.minimum.reduce([(see(way)-.5)*400, np.maximum(-128-plain, z-520), np.broadcast_to(z-60, plain.shape)]))
            left = bag(BAG_L, h, x, z)-hang(h, x-770, z-230, [34, 70, 112, 150, -40, -130], [58, 88, 122, 160, -40, -130], 34)
            dist = both(both(dist, right, np.interp(h, [2450, 2800], [190, 50])), left, 60)
        # At the sides and behind the mantle hangs a little over the edge of the plinth.
        end = -h-30*ease((abs(x)-1080)/40)*ease((350-z)/200)
        s.field[:, i, :] = np.maximum(dist-see(off)*ease((q+.02)/.42), np.maximum(end, h-5060))
    # A low collar at the nape.
    cord(spline([(-352, 4740, 250, 26), (-318, 4860, 90, 34), (-216, 4960, -90, 36), (0, 5000, -160, 36), (206, 4960, -90, 36), (300, 4860, 90, 34), (330, 4740, 260, 26)], 5), 30)
    s.soften()
    # Narrow slits between the shell of the mantle and his side are closed.
    sl = slice(*np.searchsorted(s.coord[0], [-1300, -420])), slice(*np.searchsorted(s.coord[1], [2250, 3500])), slice(None)
    whole, w = s.field, [ease(np.minimum(c-c[0], c[-1]-c)/90) for c in (s.coord[0][sl[0]], s.coord[1][sl[1]])]
    s.field = whole[sl].copy()
    for _ in range(4):
        s.soften()
    whole[sl] += (w[0][:, None, None]*w[1][None, :, None]*(s.field-whole[sl])).astype(whole.dtype)
    s.field = whole
    return skin(43000 if FINE else 30000)


def arms():
    """Sleeves: the right forearm comes down to the sceptre, the left one lies across the body."""
    s.reset([-1250, 2380, -60], [-480, 4640, 980], 7.5)
    # A wide sleeve of the tunic ends at the elbow, the narrow one goes on.
    j.sleeve([at(262, 560, 330, 150), at(212, 680, 420, 152), at(186, 770, 520, 150), at(196, 850, 640, 134), at(232, 908, 765, 112)],
             [at(262, 560, 330, 150), at(178, 770, 500, 150), at(234, 916, 770, 110)], k=16, wave=12, pitch=250, gather=8, lip=0)
    cord(spline([at(200, 934, 775, 18), at(219, 911, 836, 20), at(243, 899, 850, 20), at(262, 903, 822, 16)], 5), 24)
    inner = s.field.copy()
    s.field[:] = 1e4
    cord(spline([at(300, 462, 230, 95), at(268, 550, 370, 150), at(232, 640, 470, 178), at(206, 716, 530, 186), at(196, 800, 560, 186)], 5), 40)
    wide = s.field.copy()
    s.field[:] = 1e4
    cord(spline([at(272, 520, 430, 60), at(240, 600, 560, 80), at(234, 690, 640, 74), at(234, 850, 650, 68)], 5), 20)
    cord(spline([at(288, 520, 430, 50), at(274, 600, 570, 64), at(268, 690, 655, 62), at(271, 850, 668, 58)], 5), 36)
    # Its hem goes round the arm, the flat hanging fold at the front ends lower.
    h = s.coord[1][None, :, None]
    def hemmed(cloth, open_, *marks):
        hem = np.interp(s.coord[0], [m[0] for m in marks], [m[1] for m in marks])[:, None, None]
        cut = np.maximum(cloth, hem-h)
        return np.maximum(cut, -np.maximum(cloth+30, h-hem-90)) if open_ else cut
    fold = both(hemmed(wide, True, at(150, 714, 560), at(230, 728, 640), at(300, 740, 640)), hemmed(s.field, False, at(212, 764, 660), at(240, 774, 660), at(300, 778, 640)), 30)
    s.field = both(inner, fold, 8).astype('f')
    a = j.finish(6000, 1)
    s.reset([0, 3180, 60], [1320, 4420, 1080], 7.5)
    j.sleeve([at(730, 570, 60, 110), at(776, 630, 170, 145), at(786, 684, 340, 166), at(752, 684, 540, 164), at(680, 664, 700, 148), at(600, 638, 790, 124), at(528, 606, 830, 98)],
             [at(770, 540, 40, 150), at(806, 690, 340, 170), at(528, 606, 830, 98)], k=16, wave=12, pitch=260, gather=6, slant=-.2, lip=0)
    cord([at(560, 616, 815, 70), at(516, 584, 845, 66), at(490, 552, 850, 62)], 10)
    cord([at(500, 612, 800, 22), at(512, 586, 850, 24), at(524, 570, 830, 24)], 8)
    # The gathered cloth that he presses to his side with that arm.
    return s.join([a, j.finish(6000, 1)])


def feet():
    s.reset([-1000, -10, 150], [980, 260, 1120], 6)
    for px, turn, z in ((238, -.28, 830), (690, .3, 740)):
        x = at(px, 1804, z)[0]
        c, n = np.cos(turn), np.sin(turn)
        ax = np.array([[c, 0, -n], [0, 1, 0], [n, 0, c]])
        q = lambda a, h, b: (x+c*a+n*b, h, z-n*a+c*b)
        oval(q(0, 42, 30), (128, 74, 190), 20, axes=ax)
        oval(q(0, 66, -120), (110, 120, 200), 40, axes=ax)
        oval(q(4, 14, 40), (138, 22, 200), 10, axes=ax)
    return j.finish(2600, 1)


def hand(fingers, thumb, palm, scale, axes, middle):
    """A plain natural hand in its own frame: x across, y along the fingers, z off the back of it."""
    s.reset([-90, -150, -90], [90, 110, 90], 2.4)
    for m, r in palm:
        oval(m, r, 14)
    for line in fingers:
        cord(spline(line, 3), 3)
    cord(spline(thumb, 3), 7)
    v, f = j.finish(2300, 2)
    return v@np.array(axes)*scale+middle, f


def hands():
    turn = lambda a: np.array([[np.cos(a), np.sin(a), 0], [-np.sin(a), np.cos(a), 0], [0, 0, 1]])
    tip = lambda a: np.array([[1, 0, 0], [0, np.cos(a), np.sin(a)], [0, -np.sin(a), np.cos(a)]])
    # The right one hangs over the foot of the sceptre, the forefinger along it.
    right = hand([[(-30, 0, 10, 11.5), (-33, -30, 18, 11), (-34, -56, 6, 9.5), (-32, -72, -8, 8)], [(-10, 4, 14, 12.5), (-11, -34, 24, 11.5), (-11, -66, 12, 10), (-10, -84, -4, 8.5)],
                  [(11, 4, 14, 12.5), (13, -36, 24, 11.5), (13, -70, 14, 10), (12, -90, 0, 8.5)], [(31, 2, 10, 12), (36, -34, 20, 11), (37, -66, 14, 9.5), (36, -86, 6, 8)]],
                 [(30, 34, -4, 15), (50, 8, -8, 13), (56, -20, -12, 11), (54, -40, -16, 9)], [((0, 20, 0), (43, 38, 21)), ((0, 50, -6), (28, 26, 19))],
                 2.95, turn(.38)@tip(-.12), np.array(at(242, 950, 812)[:3]))
    # The left one is closed over the cord of the mantle, its back to us, the knuckles towards his right shoulder.
    row = unit(np.array([-.15, -.92, .35]))
    back = np.array([.8, 0, .6])
    back = unit(back-row*(back@row))
    left = hand([[(-31+21*k, -12, 9, 11.5), (-32+21*k, -26, -32, 10.6), (-31+20*k, -4, -46, 9.6), (-29+19*k, 14, -38, 8.4)] for k in range(4)],
                [(-34, 28, -8, 15), (-50, 4, -12, 12.5), (-46, -16, -26, 11), (-36, -20, -42, 9)], [((0, 14, 0), (42, 34, 20)), ((2, 60, -3), (29, 48, 21))],
                2.75, np.array([row, np.cross(back, row), back]), np.array(at(464, 560, 830)[:3]))
    return s.join([right, left])


def head():
    """A calm long face with a short beard, the hair falls to the neck in large waves. In mm of a living man, from the chin."""
    s.reset([-150, -100, -178], [150, 232, 135], 1.75)
    section([(-98, 0, -20, 74, 66), (-45, 0, -14, 66, 60), (-5, 0, -6, 52, 58), (18, 0, 0, 54, 72), (45, 0, 1, 62, 81), (75, 0, 0, 68, 86), (110, 0, -3, 72, 91), (148, 0, -5, 75, 95),
             (185, 0, -8, 74, 90), (212, 0, -10, 56, 72), (226, 0, -10, 26, 30)], 1, 6)
    oval([0, 62, 66], [36, 30, 26], 18)
    oval([0, 16, 66], [22, 16, 20], 16)
    for q in (-1, 1):
        oval([q*46, 104, 58], [22, 16, 24], 24)
        oval([q*35, 80, 60], [22, 26, 22], 22)
        # The eye lies deep under a straight brow, between two plain lids.
        cord([(q*9, 141, 91, 5), (q*26, 144, 91, 5.6), (q*44, 143, 81, 5.6), (q*58, 137, 65, 4)], 16)
        oval([q*31, 129, 95], [18, 9.5, 11], 9, True)
        oval([q*31, 127, 72], [13.5, 10.5, 13], 2)
        cord([(q*16, 126.5, 80, 1.8), (q*24, 133, 85.5, 2.6), (q*36, 133.5, 84.5, 2.6), (q*46, 126.5, 75, 2)], 2.5)
        cord([(q*16, 126, 80, 1.6), (q*26, 120.5, 84, 2), (q*36, 120.5, 83, 2), (q*46, 126, 75, 1.8)], 2.5)
    cord(spline([(0, 148, 88, 7), (0, 126, 97, 6.5), (0, 100, 109, 7.5), (0, 85, 114.5, 8.2), (0, 77, 107, 7)], 4), 7)
    for q in (-1, 1):
        oval([q*10, 79, 101], [6.3, 6.3, 9], 5)
        oval([q*5.6, 72.5, 106], [2.8, 2.6, 4.5], 2, True)
    lip = lambda rows: [(q*a, h, z, r) for q, part in ((-1, rows[:0:-1]), (1, rows)) for a, h, z, r in part]
    cord(lip([(0, 60.5, 94.5, 2.8), (10, 61.5, 92, 3), (20, 59.5, 85.5, 2.6), (30, 57, 76, 1.8)]), 3)
    cord(lip([(0, 52.5, 93, 4.4), (12, 53, 90, 4), (25, 55, 80, 2.4)]), 4)
    cord(lip([(0, 57.3, 96, 1.3), (10, 57.8, 94, 1.3), (20, 57, 87.5, 1.2), (31, 56, 76, .9)]), 1.5, True)
    for q in (-1, 1):
        cord([(q*2, 68.5, 96.5, 3), (q*16, 67, 92, 4), (q*30, 60.5, 79.5, 4.4), (q*39, 46, 69, 5)], 4)
        cord([(q*67, 86, 12, 3), (q*61, 57, 33, 6), (q*45, 28, 54, 7), (q*24, 10, 70, 9), (0, 4, 75, 11)], 14)
        cord([(0, 34, 86, 6), (q*12, 30, 83, 6)], 8)
    x, y, z = np.ix_(*s.coord)
    on = lambda v, w: np.clip(v/w, 0, 1)
    # Short curls in the beard.
    turn = np.arctan2(x, z+20)
    low = 38+22*on(abs(x)-30, 20)+20*on(abs(x)-52, 14)
    beard = on(low-y, 10)*on(y-2, 8)*on(z-4, 20)
    s.field -= 1.5*beard*(np.sin(19*turn+1.2*np.sin(.2*y))*np.sin(.4*y+1.2*np.sin(9*turn))+.2)
    # Hair in broad locks, each a wave that curls outward at the neck.
    n = 22
    for i in range(n):
        a = np.radians(64+(296-64)*i/(n-1))
        sx, sz = np.sin(a), np.cos(a)
        t = np.array([sz, -sx])*(1 if i < n//2 else -1)*(.8, 1.2, .5, 1.)[i % 4]
        down = (0, -13, 9, -6, 14)[i % 5]
        rows = []
        for h, k, w, r in ((200, 1.04, 0, 9), (160, 1.14, 7, 13.5), (124, 1.24, -8, 15.5), (88, 1.31, 9, 15.5), (58, 1.38, -8, 15), (32, 1.42, 7, 14), (10, 1.44, -5, 12), (-6, 1.52, 2, 9), (-9, 1.64, 6, 4.5)):
            rows.append((sx*76*k+t[0]*w, h+down*(196-h)/200, sz*92*k-8+t[1]*w, r))
        # Three strands twisted together make a lock.
        a = spline(rows, 4)
        for q in range(3):
            turn = 2*np.pi*q/3+np.arange(len(a))*.24+i*1.7
            b = a.copy()
            b[:, 0] += .58*a[:, 3]*(np.cos(turn)*sz+np.sin(turn)*sx)
            b[:, 2] += .58*a[:, 3]*(-np.cos(turn)*sx+np.sin(turn)*sz)
            b[:, 3] *= .62
            cord(b, 2.2)
    ang = np.arctan2(x, z+8)
    hair = on(np.hypot(x/76, (z+8)/92)-1.08, .08)*np.maximum(on(abs(x)-66, 6), on(-z-10, 16))*on(200-y, 16)*on(y+44, 14)
    s.field -= 1.9*hair*(abs(np.sin(26*ang+1.3*np.sin(.07*y)))**.6-.6)
    v, f = j.finish(31000 if FINE else 26000, 1)
    return place(v, 3.15, [-30, 4995, 195]), f


YAW, PITCH = .35, .02


def place(v, scale, middle):
    """The head turned a little to his left, chin slightly up."""
    c, n = np.cos(YAW), np.sin(YAW)
    e, m = np.cos(PITCH), np.sin(PITCH)
    v = np.asarray(v)@np.array([[1, 0, 0], [0, e, -m], [0, m, e]])
    return v@np.array([[c, 0, -n], [0, 1, 0], [n, 0, c]])*scale+middle


def crown():
    """An open crown: a beaded band, a row of stones, eight leaves on a waved rim."""
    out = []
    n = 96
    t = np.linspace(0, 2*np.pi, n+1)
    wave = .5+.5*np.cos(8*t)
    def ring(r, h, waved=0.):
        r = r+(h-206)*.13
        return np.column_stack([np.sin(t)*r, h+waved*wave, np.cos(t)*r*1.04-6])
    P = [(120, 204, 0), (128, 204, 0), (128, 214, 0), (124.5, 215, 0), (124.5, 240, 0), (128, 241, 0), (128, 247, 0), (124.5, 248, 12), (124.5, 256, 18), (128, 256, 18), (128, 262, 18), (118, 262, 18), (112, 250, 10), (112, 204, 0), (120, 204, 0)]
    for a, b in zip(P, P[1:]):  # every arris stays sharp
        out.append(np.stack([ring(*a), ring(*b)]))
    # Closed inside: from the foot of the pedestal one looks up into it.
    parts = [solid(out), solid([np.stack([ring(*a), ring(*b)]) for a, b in (((.5, 212), (116, 212)), ((116, 212), (116, 216)), ((116, 216), (.5, 232)))])]
    def on(deg):
        a0 = np.radians(deg)
        def f(u, h, d):
            r = 124.5+(h-206)*.13+d
            a = a0+np.asarray(u)/126
            return np.stack([np.sin(a)*r, np.broadcast_to(h, np.shape(a)), np.cos(a)*r*1.04-6], -1)
        return f
    def leaf(f, pts, d0, d1, ridge):
        p = np.array(pts, dtype='f')
        m = p.mean(0)
        g = np.array([f(u, h, d1) for u, h in np.vstack([p, p[:1]])])
        b = np.array([f(u, h, d0) for u, h in np.vstack([p, p[:1]])])
        tip = np.repeat(np.array(f(*m, d1+ridge))[None], len(g), 0)
        return solid([np.stack([b, g])]+[np.stack([g[i:i+2], tip[i:i+2]]) for i in range(len(p))], [b[::-1]])
    ball = lambda f, u, h, d, r: tube([(*(f(u, h, d)-[0, r, 0]), r*.3), (*(f(u, h, d)-[0, r*.6, 0]), r*.85), (*f(u, h, d), r), (*(f(u, h, d)+[0, r*.6, 0]), r*.85), (*(f(u, h, d)+[0, r, 0]), r*.3)], 8, 1)
    for k in range(8):
        f = on(45*k)
        parts.append(leaf(f, [(-5, 270), (5, 270), (13, 296), (8, 316), (0, 332), (-8, 316), (-13, 296)], -7, 4, 6))
        for q in (-1, 1):
            parts.append(leaf(f, [(q*3, 272), (q*16, 276), (q*30, 288), (q*33, 303), (q*22, 306), (q*10, 292)], -7, 5, 7))
            parts.append(ball(f, q*27, 311, 0, 7.5))
        parts.append(ball(f, 0, 290, 9, 6))
        g = on(45*k+22.5)
        parts.append(leaf(g, [(-6, 262), (6, 262), (7, 272), (0, 284), (-7, 272)], -6, 3, 4))
        # Stones: a long one under every leaf, four small ones between.
        parts.append(leaf(f, [(-13, 224), (13, 224), (13, 233), (-13, 233)], -1, 4, 2))
        for u in (-6, 6):
            for h in (222, 234):
                parts.append(ball(g, u, h, 1, 4.6))
    for k in range(40):
        parts.append(ball(on(9*k), 0, 209.5, 4.5, 5.2))
    v, f = s.join(parts)
    return place(v, np.array([2.36, 2.82, 2.4]), [-30, 5030, 205]), f


def on(px, py):
    """How far forward the finished body is where the photograph shows px, py."""
    if not SKIN:
        d = np.load(KEEP/'body.npz')
        v, f = d['v'].astype('f8'), d['f']
        SKIN.extend([np.stack(seen(*v.T), 1)[f], v[:, 2][f]])
    a, b, c = np.moveaxis(SKIN[0], 1, 0)
    area = (b[:, 0]-a[:, 0])*(c[:, 1]-a[:, 1])-(b[:, 1]-a[:, 1])*(c[:, 0]-a[:, 0])
    part = lambda m, n: ((m[:, 0]-px)*(n[:, 1]-py)-(m[:, 1]-py)*(n[:, 0]-px))/np.where(area == 0, 1, area)
    w = np.stack([part(b, c), part(c, a), part(a, b)], 1)
    hit = (w > -1e-6).all(1) & (area != 0)
    return (w[hit]*SKIN[1][hit]).sum(1).max()


SKIN = []


def staff(plain=False):
    """The sceptre with its cross, the cord of the mantle, the edge of the neck and the small cross on it."""
    out = []
    # The shadow of the cross falls close by: it stands a hand's breadth before the shoulder.
    near = on(314, 440)+85
    top, foot = np.array(at(317, 462, near)), np.array(at(299, 1046, on(299, 1034)+48))
    v = unit(foot-top)
    if plain:
        return s.join([tube([(*top, 46), (*foot, 44)], 5, 1), slab([at(px, py, near)[:2] for px, py in ((300, 372), (333, 372), (322, 412), (356, 400), (356, 432), (322, 424), (324, 470), (304, 470), (312, 424), (272, 432), (272, 402), (312, 412))], near, 24, 4)])
    side = unit(np.cross(v, [0, 0, 1.]))
    axes = side, np.cross(side, v), v
    long = np.linalg.norm(foot-top)
    out.append(j.turned(lambda d: top+v*d, axes, [[(-4, 0), (-4, 40)], [(-4, 40), (10, 44)], [(10, 44), (long*.5, 43), (long-70, 42)], [(long-70, 42), (long-70, 50)], [(long-70, 50), (long-52, 50)], [(long-52, 50), (long-52, 34)],
                                                       [(long-52, 34), (long-20, 40), (long, 30)], [(long, 30), (long+4, 0)]], 20))
    # Cross with widening arms.
    c = np.array(at(314, 416, near))
    arm = [(-26, 0), (-26, 26), (-50, 146), (50, 146), (26, 26), (26, 0)]
    for q in range(4):
        a = q*np.pi/2
        t = [(c[0]+x*np.cos(a)+y*np.sin(a), c[1]-x*np.sin(a)+y*np.cos(a)) for x, y in ([(x, y*(1.16 if q == 2 else .94)) for x, y in arm])]
        out.append(slab(t, near, 26, 7))
    # The cord runs from one edge of the mantle to the other through his left hand.
    for (a, b), (c, d), z in (((330, 456), (434, 534), 850), ((476, 520), (630, 437), 880)):
        t = np.linspace(0, 1, 13)
        lie = np.array([on(a+(c-a)*q, b+(d-b)*q) for q in t])+9
        end, q = (0, t) if z == 850 else (-1, 1-t)
        lie = np.maximum(lie, lie[end]+(z-lie[end])*np.clip(q, 0, 1))
        out.append(tube([at(a+(c-a)*q, b+(d-b)*q, w, 13) for q, w in zip(t, lie)], 8, 6))
    return s.join(out)


def neck():
    """A small square jewel at the hem of the tunic."""
    z = on(470, 410)
    x, y = at(470, 410, z)[:2]
    square = lambda r: [(x-r, y-r*1.08), (x+r, y-r*1.08), (x+r, y+r*1.08), (x-r, y+r*1.08)]
    return s.join([slab(square(56), z, 28, 10), slab(square(30), z+28, 14, 10)])


PARTS = dict(body=body, arms=arms, feet=feet, hands=hands, head=head, crown=crown, staff=staff, neck=neck, plain=lambda: staff(True))
KEEP = Path('output/dom-dinis')


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    v, f = PARTS[name]()
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), np.round(v.min(0)), np.round(v.max(0)), flush=True)


def halves(v, f, level):
    """One surface in two pieces. They share a strip of faces so that the light runs on across the seam."""
    y = v[f, 1]
    for m in (y.min(1) < level, y.max(1) > level):
        used, g = np.unique(f[m], return_inverse=True)
        yield v[used], g.reshape(-1, 3).astype('i')


def cast():
    got = {n: (lambda d: (d['v'], d['f']))(np.load(KEEP/(n+'.npz'))) for n in PARTS}
    low, high = halves(*got['body'], 2150)
    parts = [low, high, s.join([got[n] for n in ('arms', 'feet', 'hands')]), got['head'], s.join([got[n] for n in ('crown', 'staff', 'neck')])]
    whole = s.join([got[n] for n in ('body', 'arms', 'feet', 'head', 'crown', 'hands')])
    parts += [s.join([s.reduce_mesh(*whole, 3000), got['plain']]), s.reduce_mesh(*whole, 420)]
    for v, f in parts:
        v[:, 1] = np.maximum(v[:, 1], np.where(abs(v[:, 0]) > 1060, -40, 0))
        assert np.isfinite(v).all() and len(f) < 32768 and len(v) < 32768 and abs(v).max() < 8000
        print(len(v), len(f), np.round(v.min(0)), np.round(v.max(0)))
        yield s.pack(v, f)


def write():
    line = '// Generated by scripts/town/dom-dinis.py. Near: mantle below and above, arms, head, crown and sceptre. Then mid and far.\nexport const dinisCast = [\n'
    data = ''.join("  '"+part+"',\n" for part in cast())
    Path('lib/town/monuments/dinisCast.ts').write_text(line+data+'] as const;\n', encoding='utf8')


if __name__ == '__main__':
    if [a for a in sys.argv[1:] if a != '--draft']:
        for name in sys.argv[1:]:
            None if name == '--draft' else write() if name == 'write' else make(name)
        sys.exit()
    KEEP.mkdir(parents=True, exist_ok=True)
    run = lambda *names: subprocess.Popen([sys.executable, __file__, *names])
    if any([p.wait() for p in [run('body'), run('arms'), run('head'), run('feet', 'hands', 'crown', 'staff', 'neck', 'plain')]]):
        sys.exit(1)
    write()
