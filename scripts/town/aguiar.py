"""Joaquim António de Aguiar by Costa Mota, Largo da Portagem. Millimetres from the top of the pedestal, +Z to his front, +X to his left.

Run python scripts/town/aguiar.py with numpy and fast-simplification 0.2.0.
Size, pose and folds are read through the cameras of four photographs (portugal-796, -266, -645 and the
front of 2020), solved together with the pedestal over the LiDAR. What is read and what is guessed: dossiers/aguiar-celas.md.
"""
from importlib import import_module
from pathlib import Path
import subprocess
import sys
import numpy as np

s = import_module('camoes-lion')
j = import_module('joao-iii')
oval, cord, spline, tubes, unit = s.oval, s.cord, j.spline, j.tubes, j.unit
ease = lambda t: (lambda c: c*c*(3-2*c))(np.clip(t, 0, 1))

# The cameras of portugal-796 (his front), -266 and -645 (from his left): place in mm from the soles, focal length, middle, turn.
LOOK = {
    'front': ([-2244.8, -6192.1, 12300.1], 2416.60, (1381.59, 2262.00),
               [[0.973011, -0.010902, 0.2305], [0.011265, 0.999937, -0.000258], [-0.230483, 0.002848, 0.973072]]),
    'side': ([18943.5, -6068.3, 11208.9], 3237.14, (640.93, 876.48),
              [[0.511893, -0.00206, -0.859047], [0.168923, 0.980714, 0.098307], [0.842277, -0.195435, 0.502369]]),
    'west': ([22852.2, -6564.8, 11243.8], 3842.37, (1612.59, 1334.98),
              [[0.331656, 0.00444, -0.94339], [0.120115, 0.991652, 0.046894], [0.935723, -0.128868, 0.328354]])}
# Enlarged pieces of them in which the folds were traced: camera, corner of the piece in the photograph, scale.
CHEST, SKIRT, PLATE, FRONT = ('front', 1130, 500, 4.231), ('front', 1130, 660, 4.583), ('front', 1040, 390, 2.9), ('front', 0, 0, 1)
FLAP, SIDE, WEST = ('side', 560, 350, 5.238), ('side', 0, 0, 1), ('west', 0, 0, 1)


def hit(look, px, py):
    """Where the line of sight of a photograph meets the surface that is being modelled."""
    cam, x0, y0, k = look
    eye, focal, mid, turn = LOOK[cam]
    d = unit(np.array([(x0+px/k-mid[0])/focal, -(y0+py/k-mid[1])/focal, -1.])@np.array(turn))
    lo, hi = np.array([c[1] for c in s.coord]), np.array([c[-2] for c in s.coord])
    a, b = (lo-eye)/d, (hi-eye)/d
    first, last = np.minimum(a, b).max(), np.maximum(a, b).min()
    if last <= first:
        return None
    t = np.arange(first, last, s.step*.5)
    i = np.rint((np.array(eye)+t[:, None]*d-s.origin)/s.step).astype(int)
    v = s.field[tuple(i.T)]
    m = np.argmax(v < 0)
    if v[m] >= 0 or m == 0:
        return None
    return np.array(eye)+d*(t[m-1]+(t[m]-t[m-1])*v[m-1]/(v[m-1]-v[m])), d


def draw(look, points, k=6, lift=0., cut=False):
    """A line of the photograph laid on the cloth: its x, y there and the radius. lift: out of the cloth."""
    rows = [(hit(look, a, b), r) for a, b, r in spline([tuple(map(float, q)) for q in points], 6)]
    rows = [(*(h[0]-h[1]*lift), r) for h, r in rows if h]
    for a, b in zip(rows, rows[1:]):
        if np.linalg.norm(np.subtract(a, b)[:3]) < 90:
            s.pipe(a, b, k, cut)


def crease(look, points, high):
    """A soft fold along a line of the photograph, a valley if high is negative. points: x, y, half width."""
    p = spline([tuple(map(float, q)) for q in points], 6)
    if look:
        p = np.array([(*h[0], q[2]) for q in p if (h := hit(look, q[0], q[1]))])
    if len(p) < 3:
        return
    way = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p[:, :3], axis=0), axis=1))])
    lo, hi = p[:, :3].min(0)-2.4*p[:, 3].max(), p[:, :3].max(0)+2.4*p[:, 3].max()
    sl, (x, y, z) = s.box((lo+hi)/2, (hi-lo)/2)
    best = np.full(s.field[sl].shape, 9., 'f')
    along = np.zeros_like(best)
    for i in range(len(p)-1):
        a, d = p[i], p[i+1]-p[i]
        if d[:3]@d[:3] > 90**2:
            continue
        w = np.clip(((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/max(d[:3]@d[:3], 1e-6), 0, 1)
        r = np.sqrt((x-a[0]-w*d[0])**2+(y-a[1]-w*d[1])**2+(z-a[2]-w*d[2])**2)/(a[3]+w*d[3])
        near = r < best
        best[near] = r[near]
        along[near] = (way[i]+w*(way[i+1]-way[i]))[near]
    s.field[sl] -= high*np.exp(-1.1*best**1.8)*np.sin(np.pi*np.clip(along/way[-1], 0, 1))**.7


def tower(rows, k, n=2.2):
    """Horizontal sections: height, middle x, z, half width, half depth, turn to his left in degrees."""
    a = np.array(rows, dtype='f')
    lo, hi = np.searchsorted(s.coord[1], [a[0, 0]-k, a[-1, 0]+k])
    x, z = s.coord[0][:, None], s.coord[2][None]
    for i in range(lo, hi):
        h = s.coord[1][i]
        cx, cz, w, d, t = s.cubic(a, np.array([np.clip(h, a[0, 0], a[-1, 0])], dtype='f'))[0]
        c, m = np.cos(np.radians(t)), np.sin(np.radians(t))
        p, q = (x-cx)*c-(z-cz)*m, (x-cx)*m+(z-cz)*c
        r = ((abs(p/w)**n+abs(q/d)**n)**(1/n)-1)*min(w, d)
        r = np.maximum(r, max(a[0, 0]-h, h-a[-1, 0]))
        e = s.field[:, i, :]
        t = np.maximum(0, k-abs(e-r))
        e[:] = np.minimum(e, r)-.25/k*t*t


def shell(rows, thick, folds, hem, top, k=10):
    """An open coat. Every row is its plan at one height, from the right front edge round the back to the left one."""
    hs = np.array([h for h, _ in rows], dtype='f')
    plan = np.array([p for _, p in rows], dtype='f')
    n = plan.shape[1]
    nodes = np.column_stack([hs, plan.reshape(len(hs), -1)])
    x, z = s.coord[0][:, None], s.coord[2][None]
    def layer(i):
        h = float(s.coord[1][i])
        p = s.cubic(nodes, np.array([np.clip(h, hs[0], hs[-1])], dtype='f'))[0].reshape(n, 2)
        t = np.linspace(0, n-1, (n-1)*12+1)
        v = seams(h)
        t = np.unique(np.concatenate([t, v-.03, v, v+.03]).clip(0, n-1))  # a sample in every valley, else they come out toothed
        c = s.cubic(np.column_stack([np.arange(n), p]), t.astype('f'))
        way = np.gradient(c, axis=0)
        way /= np.linalg.norm(way, axis=1)[:, None]
        out = np.stack([way[:, 1], -way[:, 0]], 1)  # to the outside
        c = c+out*(folds(t, h)-17)[:, None]
        best, place = np.full((len(x), z.shape[1]), 1e9, 'f'), np.zeros((len(x), z.shape[1]), 'f')
        for m in range(len(c)-1):
            a, d = c[m], c[m+1]-c[m]
            lo, hi = np.minimum(c[m], c[m+1])-90, np.maximum(c[m], c[m+1])+90
            u, v = (slice(*np.searchsorted(s.coord[q], [lo[g], hi[g]])) for g, q in ((0, 0), (1, 2)))
            px, pz = x[u]-a[0], z[:, v]-a[1]
            w = np.clip((px*d[0]+pz*d[1])/max(d@d, 1e-6), 0, 1)
            r = np.hypot(px-w*d[0], pz-w*d[1])
            b = best[u, v]
            near = r < b
            b[near] = r[near]
            place[u, v][near] = (t[m]+w*(t[m+1]-t[m]))[near]
        dist = best-thick(place, h)
        dist = np.maximum(dist, np.maximum(hem(place)-h, h-top(place)))
        e = s.field[:, i, :]
        q = np.maximum(0, k-abs(e-dist))
        e[:] = np.minimum(e, dist)-.25/k*q*q
    from concurrent.futures import ThreadPoolExecutor
    lo, hi = np.searchsorted(s.coord[1], [hs[0]-90, hs[-1]+90])
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(layer, range(lo, hi)))


STAND = 85  # the bronze plate under the soles
# Legs: the weight is on the left one, the right one is set forward and out.
LEGS = [[(110, -270, 214, 118, 146), (320, -262, 206, 112, 128), (480, -250, 188, 112, 121), (650, -227, 170, 128, 128), (870, -205, 155, 144, 138), (1100, -165, 126, 165, 160), (1300, -110, 84, 188, 185), (1500, -56, 48, 186, 186), (1620, -20, 40, 130, 130)],
        [(110, 178, -142, 116, 146), (330, 178, -143, 113, 129), (550, 174, -145, 120, 134), (700, 190, -128, 130, 134), (876, 200, -107, 134, 140), (1100, 185, -66, 154, 165), (1300, 150, -12, 182, 195), (1500, 112, 14, 184, 190), (1620, 80, 20, 130, 130)]]
BODY = [(1090, -8, 40, 34, 60, 12), (1190, -10, 46, 88, 118, 12), (1330, 2, 44, 222, 196, 12), (1500, 28, 42, 288, 220, 12), (1700, 42, 58, 280, 252, 13), (1890, 54, 72, 270, 264, 14), (2060, 57, 72, 272, 276, 15), (2200, 53, 52, 280, 280, 16), (2350, 43, 18, 296, 268, 18), (2480, 42, -26, 322, 246, 20),
        (2600, 30, -66, 306, 206, 21), (2690, 18, -76, 226, 160, 22), (2760, 10, -60, 140, 124, 22)]
# The outside of the coat at some heights: the right front edge, the right side, the back, the left corner, the left front edge.
COAT = [(1100, [(-150, 436), (-285, 360), (-418, 284), (-520, 100), (-440, -130), (-205, -305), (105, -366), (400, -318), (640, -236), (775, -112), (357, 52)]),
        (1330, [(-140, 436), (-280, 350), (-396, 256), (-474, 100), (-410, -122), (-196, -298), (98, -350), (386, -294), (586, -212), (694, -122), (356, 74)]),
        (1600, [(-127, 424), (-258, 338), (-352, 236), (-424, 96), (-374, -112), (-186, -286), (86, -334), (330, -258), (490, -170), (612, -76), (354, 94)]),
        (1880, [(-126, 430), (-236, 332), (-306, 216), (-346, 88), (-310, -110), (-152, -272), (74, -322), (274, -248), (412, -146), (500, -30), (346, 122)]),
        (2080, [(-130, 434), (-218, 342), (-276, 220), (-314, 80), (-282, -110), (-142, -268), (60, -318), (262, -250), (398, -138), (424, 20), (327, 160)]),
        (2400, [(-134, 320), (-212, 268), (-286, 182), (-334, 46), (-312, -118), (-172, -258), (42, -306), (254, -296), (404, -212), (400, 10), (312, 160)]),
        (2560, [(-160, 190), (-232, 162), (-298, 98), (-330, -6), (-306, -120), (-176, -224), (30, -268), (234, -274), (372, -238), (376, -40), (298, 112)]),
        (2660, [(-120, 60), (-160, 50), (-196, 20), (-210, -20), (-196, -90), (-110, -150), (28, -190), (150, -210), (240, -200), (250, -120), (212, -30)])]
# Where the pleats meet, counted along the plan of the coat: at the hem and at the waist, where they start close together at the seams.
LOW = [-.7, .8, 1.8, 3.1, 3.8, 4.45, 5.02, 5.55, 6.2, 6.9, 7.6, 8.45, 9.15, 9.62, 10.5]
HIGH = [-.7, 1.1, 1.75, 3.4, 4.1, 4.6, 5.02, 5.4, 5.8, 6.5, 7.5, 8.5, 9.1, 9.5, 10.5]
SKEW = [1, .9, 1.2, .85, 1.15, .9, 1, 1, 1.1, .85, 1.2, 1.3, 1.1, 1]
DEEP = [.6, 1.1, .8, 1, .75, .95, .8, .8, 1, .85, 1, 1.05, 1.2, .75]
HEM = ([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 9.5, 10], [1062, 1030, 1062, 1168, 1190, 1132, 1100, 1112, 1176, 1200, 1150, 1232])


def seams(h):
    k = ease((h-1050)/900)
    return np.array(LOW)*(1-k)+np.array(HIGH)*k


def pleats(t, h):
    v = seams(h)
    i = np.clip(np.searchsorted(v, t)-1, 0, len(v)-2)
    w = (t-v[i])/(v[i+1]-v[i])
    r = np.sin(np.pi*np.clip(w, 0, 1)**np.array(SKEW)[i])
    deep = (70*ease((2040-h)/820)**.75+2.5)*np.minimum(1, (v[i+1]-v[i])/.85)*np.array(DEEP)[i]
    return deep*(1.2*r*r/(r+.2)-.92)


def calm(weight, r):
    """Irons out everything smaller than about r where the weight is one."""
    near = np.ix_(*[np.flatnonzero(weight.max(tuple(q for q in range(3) if q != i)) > 0) for i in range(3)])
    lo = [int(max(0, i.ravel()[0]-3*r//s.step-1)) for i in near]
    hi = [int(i.ravel()[-1]+3*r//s.step+2) for i in near]
    box = tuple(slice(a, b) for a, b in zip(lo, hi))
    v, n = np.clip(s.field[box], -3*r, 3*r).astype('f8'), int(round(r/s.step))
    for _ in range(3):
        for i in range(3):
            q = np.moveaxis(v, i, 0)
            c = np.cumsum(np.concatenate([np.repeat(q[:1], n+1, 0), q, np.repeat(q[-1:], n, 0)]), 0)
            q[:] = (c[2*n+1:]-c[:-2*n-1])/(2*n+1)
    w = np.broadcast_to(weight, s.field.shape)[box]
    s.field[box] = (s.field[box]*(1-w)+v*w).astype('f')


def fill(rows, low, high):
    """Makes the coat solid behind the waistcoat, so that the back is ironed and joined to the shoulders as one body."""
    hs = np.array([h for h, _ in rows], dtype='f')
    nodes = np.column_stack([hs, np.array([p for _, p in rows], dtype='f').reshape(len(hs), -1)])
    x, z = s.coord[0][:, None], s.coord[2][None]
    for i in range(*np.searchsorted(s.coord[1], [low, high])):
        p = s.cubic(nodes, s.coord[1][i:i+1])[0].reshape(-1, 2)
        c = s.cubic(np.column_stack([np.arange(len(p)), p]), np.linspace(2, len(p)-2, 40, dtype='f'))
        best, odd = np.full((len(x), z.shape[1]), 1e9), np.zeros((len(x), z.shape[1]), bool)
        for a, b in zip(c, np.roll(c, -1, 0)):
            d = b-a
            w = np.clip(((x-a[0])*d[0]+(z-a[1])*d[1])/max(d@d, 1e-6), 0, 1)
            best = np.minimum(best, np.hypot(x-a[0]-w*d[0], z-a[1]-w*d[1]))
            odd ^= ((a[1] > z) != (b[1] > z)) & (x < a[0]+(z-a[1])*d[0]/(d[1] or 1e-6))
        e = s.field[:, i, :]
        e[:] = np.minimum(e, np.where(odd, -best, best)+4)


def legs():
    s.reset([-440, 120, -420], [440, 1960, 440], 7 if FINE else 10)
    for rows in LEGS:
        tower([(*r, 0) for r in rows], 30)
    tower([(h, x, z, w-14, d-14, t) for h, x, z, w, d, t in BODY[:6]]+[(1970, 55, 72, 256, 250, 14)], 46, 2.3)
    x, y, z = np.ix_(*s.coord)
    calm(ease((y-1010)/90)*ease((1700-y)/120)*ease((z+60)/60), 40)
    trousers()
    return skin(14000 if FINE else 12000)


def vest():
    s.reset([-330, 1880, -70], [450, 2790, 440], 5 if FINE else 7)
    tower(BODY[4:], 30, 2.3)
    waistcoat()
    s.field = np.maximum(s.field, (1912-s.coord[1]).reshape(1, -1, 1)).astype('f')
    return skin(15000 if FINE else 12000)


def coat():
    s.reset([-900, 960, -470], [880, 2860, 520], 7 if FINE else 11)
    hem = lambda t: np.interp(t, *HEM)
    shell(COAT, lambda t, h: np.interp(t, [0, .25, 9.75, 10], [14, 16, 16, 14])+5*np.exp(-((h-hem(t)-16)/20)**2), pleats, hem, lambda t: 2660+0*t, 8)
    # The skirt is pulled from the hip to the front edge.
    crease(SKIRT, [(286, 60, 20), (316, 140, 34), (366, 222, 42), (430, 330, 36), (456, 440, 20)], 24)
    # At his left the edge of the coat turns out under the lapel, a fold hangs from the shoulder.
    crease(WEST, [(2079, 486, 18), (2079, 508, 30), (2078, 526, 34), (2074, 560, 24)], 20)
    fill(COAT, 2060, 2640)
    shoulders()
    body = s.origin, s.coord, s.field
    for side in sleeves():
        # One cloth: over the shoulder the sleeve runs on into the coat, under the arm it only touches it.
        at = tuple(slice(*(np.rint((np.array([c[0], c[-1]+s.step])-o)/s.step).astype(int))) for c, o in zip(side[1], body[0]))
        k = (34+34*ease((side[1][1]-2260)/200)).reshape(1, -1, 1)
        e = body[2][at]
        q = np.maximum(0, k-abs(e-side[2]))
        e[:] = np.minimum(e, side[2])-.25/k*q*q
    s.origin, s.coord, s.field = body
    x, y, z = np.ix_(*s.coord)
    calm(ease((y-2260)/110)*ease((-90-z)/90), 42)  # the back of the shoulders is one plain cloth
    armholes()
    s.soften()
    s.soften()
    return skin(46000 if FINE else 26000)


def trousers():
    # Right leg: the cloth is pulled from the crotch over the thigh.
    for row, h in (([(276, 400, 26), (226, 436, 40), (160, 500, 30)], 13), ([(292, 476, 26), (252, 540, 42), (200, 630, 32)], 15), ([(298, 570, 24), (264, 642, 40), (222, 740, 30)], 12)):
        crease(FLAP, row, h)
    # The slack over the boot.
    for row, h in (([(508, 1290, 18), (492, 1390, 26), (470, 1480, 30), (438, 1570, 28), (410, 1636, 18)], 15), ([(550, 1390, 16), (532, 1480, 24), (494, 1560, 28), (446, 1618, 24), (408, 1652, 16)], 14), ([(526, 1430, 10), (502, 1510, 16), (466, 1580, 17), (424, 1630, 12)], -11), ([(542, 1540, 14), (516, 1596, 22), (476, 1636, 22), (436, 1656, 14)], 11)):
        crease(PLATE, row, h)
    # Left leg: one long round fold down the front, soft creases at the hip.
    crease(SKIRT, [(706, 180, 34), (702, 420, 46), (688, 640, 50), (682, 860, 46), (684, 1060, 34)], 16)
    crease(SKIRT, [(600, 60, 16), (596, 340, 26), (636, 620, 28), (634, 900, 20)], -9)
    for row in ([(712, 84, 12), (766, 68, 17), (822, 96, 13)], [(716, 176, 12), (770, 180, 18), (826, 222, 13)], [(730, 292, 12), (778, 318, 17), (826, 370, 13)]):
        crease(SKIRT, row, 7)
    crease(SKIRT, [(492, -60, 5), (496, 200, 6), (516, 290, 5)], -4)  # the fly
    for x, z, q in ((178, -143, 1), (-265, 205, -1)):  # slack behind, over the heels
        for h, w, up in ((290, 24, 9), (372, 22, 7), (470, 26, 5)):
            crease(None, [(x+q*100, h+44, z-64, w), (x+q*30, h+6, z-124, w), (x-q*70, h-14, z-92, w)], up)
    # The hem lies on the instep and drops behind.
    left, z = s.coord[0].reshape(-1, 1, 1) > -40, s.coord[2].reshape(1, 1, -1)
    s.field = np.maximum(s.field, np.where(left, 192+.48*(z+143), 172+.36*(z-205))-s.coord[1].reshape(1, -1, 1)).astype('f')


def waistcoat():
    x, y, z = np.ix_(*s.coord)
    # Shirt in the opening, the narrow lapels of the waistcoat on both sides of it.
    up = y-2176
    inside = np.minimum(x-36+.54*up, 36+.3*up-x)
    front_ = ease((z-60)/60)
    s.field += front_*(15*ease(inside/14+.5)-9*(ease((inside+76)/14)-ease(inside/14))*ease((up-14)/60)-4*ease((15-abs(x-36+.1*up))/8)*ease(inside/12)).astype('f')
    # It is pulled tight over the belly to one button: the folds run out from there and down the buttoned edge like a fan.
    for row in ([(400, 352, 7), (470, 374, 23), (528, 395, 9)], [(400, 432, 7), (470, 411, 22), (526, 408, 8)], [(408, 474, 7), (480, 442, 21), (536, 426, 8)], [(416, 512, 7), (490, 478, 23), (542, 450, 8)], [(436, 548, 7), (500, 518, 20), (546, 488, 8)], [(480, 580, 7), (528, 562, 18), (560, 552, 8)],
                [(548, 386, 8), (612, 366, 18), (688, 372, 7)], [(556, 407, 8), (636, 402, 23), (716, 438, 7)], [(560, 446, 8), (642, 447, 25), (726, 500, 7)], [(564, 488, 8), (652, 498, 21), (732, 556, 7)], [(570, 528, 8), (652, 543, 24), (740, 598, 7)], [(576, 570, 8), (662, 588, 21), (744, 640, 7)]):
        draw(CHEST, row, 12, -17.5)
    # The overlapping edge with its buttons and the hem.
    draw(CHEST, [(538, 398, 5), (550, 480, 7), (562, 560, 7), (572, 612, 6)], 5, -1)
    for a, b in ((534, 402), (547, 470), (558, 538), (568, 596)):
        p = hit(CHEST, a+9, b)
        if p:
            oval(p[0], (12, 12, 9), 2)
    s.field -= 4*ease((1942-y)/10).astype('f')


def shoulders():
    """The cut of the coat over the shoulders and the standing collar."""
    cord([(-80, 2640, -104, 112), (-190, 2588, -84, 101), (-268, 2526, -60, 92)], 70)
    cord([(110, 2640, -144, 112), (240, 2600, -172, 105), (352, 2562, -156, 100), (436, 2504, -130, 108)], 70)
    tower([(2300, 40, -70, 240, 130, 20), (2400, 42, -80, 300, 176, 20), (2490, 40, -90, 326, 196, 21), (2600, 34, -110, 300, 168, 21), (2690, 24, -112, 216, 134, 21), (2750, 14, -116, 156, 100, 21), (2800, 10, -146, 118, 62, 21)], 50)


def skin(limit):
    """Takes the surface off and irons the grain of the grid out before it is thinned."""
    s.field[s.field == 0] = .01
    v, f = s.surface()
    s.field = None
    v, f = v.astype('f8'), f.astype('i8')
    n = len(v)
    e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])
    e = e[np.argsort(e[:, 0], kind='stable')]
    count = np.bincount(e[:, 0], minlength=n)
    first, count = np.concatenate([[0], np.cumsum(count)[:-1]]), count[:, None]
    v = v.astype('f4')
    for _ in range(8):
        for w in (.5, -.53):
            v = v+w*(np.add.reduceat(v[e[:, 1]], first, 0)/count-v)
    v, f = v*.01, f.astype('i')
    for agg in (2.5, 5, 7.5):
        if len(f) > limit*1.02:
            v, f = s.simplify(v.astype('f'), f, target_count=limit, agg=agg)
    return v*100, f


def leaf(g, thick, round_edge=False):
    """A sheet of bronze over a grid of points. A rounded edge has a row of its own half the thickness out."""
    off = np.cross(np.gradient(g, axis=1), np.gradient(g, axis=0))
    off /= np.maximum(np.linalg.norm(off, axis=2), 1e-6)[..., None]
    t = np.broadcast_to(thick, g.shape[:2])[..., None]/2
    top, low = g+off*t, g-off*t
    pair = lambda p, q: np.stack([p, q], 1)
    if round_edge:
        lip = [g[:, k]+(lambda d: d/np.maximum(np.linalg.norm(d, axis=1), 1e-6)[:, None])(g[:, k]-g[:, m])*t[:, k]*.8 for k, m in ((0, 1), (-1, -2))]
        return j.solid([top, low[:, ::-1], np.stack([low[:, 0], lip[0], top[:, 0]], 1), np.stack([top[:, -1], lip[1], low[:, -1]], 1), np.stack([low[0], top[0]]), np.stack([top[-1], low[-1]])])
    return j.solid([top, low[:, ::-1], pair(low[:, 0], top[:, 0]), pair(top[:, -1], low[:, -1]), np.stack([low[0], top[0]]), np.stack([top[-1], low[-1]])])


def edge(*parts):
    """Lines that meet at a corner, a number of points for each."""
    out = []
    for line, n in parts:
        a = spline(line, 6)
        w = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(a, axis=0), axis=1))])
        out.append(np.stack([np.interp(np.linspace(0, w[-1], n+1), w, c) for c in a.T], 1)[1 if out else 0:])
    return np.vstack(out)


def fold(inner, outer, thick=22, high=26):
    """A turned lapel: it leaves the roll line, swells and lies down at its outer edge."""
    a, b = inner, outer
    t = np.linspace(0, 1, 9)[None, :, None]
    g = a[:, None]*(1-t)+b[:, None]*t
    off = np.cross(np.gradient(g, axis=1), np.gradient(g, axis=0))
    off /= np.maximum(np.linalg.norm(off, axis=2), 1e-6)[..., None]
    side = np.sign((off*(g-np.array([20, 2300, -60]))).sum(2).mean())
    wide = np.linalg.norm(b-a, axis=1)[:, None, None]
    g = g+side*off*np.minimum(high, .22*wide)*np.sin(np.pi*t**.7)
    thick = np.interp(t[0, :, 0], [0, .6, 1], [thick, thick, .5*thick])[None]
    return leaf(g, thick, True) if side > 0 else leaf(g[:, ::-1], thick[:, ::-1], True)


def collar():
    """Collar and lapels are one sheet: from the button up over the right lapel, behind the neck and down to the left front edge.
    On both sides a short notch parts the collar from the sharp corner of the lapel, which lies on the shoulder."""
    inner = edge(([(-124, 1790, 414), (-126, 2000, 438), (-128, 2180, 426), (-133, 2330, 360), (-140, 2440, 296)], 24), ([(-140, 2440, 296), (-152, 2560, 218), (-164, 2640, 168)], 10),
                 ([(-164, 2640, 168), (-160, 2760, 80), (-136, 2880, -12), (-76, 2952, -88), (4, 2968, -118), (92, 2954, -102), (168, 2886, -44), (205, 2784, 50), (222, 2700, 140)], 36),
                 ([(222, 2700, 140), (250, 2606, 170), (270, 2530, 178)], 10), ([(270, 2530, 178), (289, 2440, 184), (304, 2350, 180), (318, 2275, 164), (327, 2205, 146)], 24))
    outer = edge(([(-128, 1790, 413), (-172, 2020, 374), (-214, 2186, 316), (-274, 2316, 246), (-346, 2378, 172)], 24), ([(-346, 2378, 172), (-314, 2450, 148), (-262, 2494, 158)], 5), ([(-262, 2494, 158), (-292, 2548, 90)], 5),
                 ([(-292, 2548, 90), (-266, 2616, 0), (-204, 2684, -122), (-112, 2700, -216), (4, 2706, -258), (146, 2692, -262), (280, 2676, -212), (386, 2650, -94), (424, 2512, 34)], 36),
                 ([(424, 2512, 34), (376, 2546, 96)], 5), ([(376, 2546, 96), (424, 2510, 40), (470, 2476, -20)], 5), ([(470, 2476, -20), (430, 2442, 40), (395, 2411, 92), (368, 2364, 132), (348, 2300, 148), (336, 2250, 148), (330, 2200, 142)], 24))
    return fold(inner, outer)


def sleeves():
    """Each in a corner of the grid of the coat, so that it can be laid into it."""
    step, home = s.step, s.origin
    def corner(lo, hi):
        lo = [home[i]+round((v-home[i])/step)*step for i, v in enumerate(lo)]
        s.reset(lo, hi, step)
    corner([-893, 1500, -260], [-140, 2680, 290])
    j.sleeve([(-250, 2516, -60, 92), (-312, 2424, -52, 106), (-354, 2310, -48, 106), (-402, 2130, -42, 98), (-470, 1946, -14, 98), (-600, 1786, 66, 94), (-742, 1656, 140, 92)], [(-276, 2530, -56, 116), (-462, 1950, -20, 100), (-742, 1656, 140, 92)], k=16, wave=7, pitch=170, gather=0, slant=.9)
    # Small sharp folds cross the sleeve from the crook of the elbow down to its outer side.
    for row in ([(1160, 561, 11), (1166, 570, 16), (1175, 582, 11)], [(1150, 588, 11), (1155, 601, 16), (1162, 614, 11)], [(1142, 616, 10), (1148, 621, 14), (1156, 630, 10)], [(1131, 632, 11), (1140, 635, 16), (1153, 640, 11)], [(1133, 639, 12), (1146, 648, 18), (1158, 664, 12)],
                [(1123, 651, 12), (1136, 655, 18), (1148, 662, 17), (1158, 673, 11)], [(1116, 659, 12), (1130, 663, 18), (1142, 672, 16), (1149, 684, 11)], [(1109, 670, 12), (1122, 674, 17), (1133, 682, 15), (1140, 694, 10)], [(1105, 679, 11), (1114, 684, 15), (1123, 698, 10)]):
        crease(FRONT, row, 15)
        crease(FRONT, [(a+.6, b+5, .7*r) for a, b, r in row], -10)
    cuff((-742, 1656, 140), (-.76, -.55, .36), 92)
    yield s.origin, s.coord, s.field
    corner([200, 1680, -380], [800, 2700, 420])
    j.sleeve([(362, 2552, -138, 102), (458, 2480, -118, 119), (494, 2370, -122, 118), (503, 2230, -128, 107), (505, 2112, -112, 98), (570, 2034, 20, 93), (660, 1968, 246, 84)], [(342, 2526, -188, 124), (500, 2116, -118, 102), (660, 1968, 246, 84)], k=16, wave=9, pitch=165, gather=0, slant=-.9, lip=20)
    for row in ([(2106, 513, 11), (2115, 521, 16), (2123, 536, 11)], [(2097, 518, 11), (2106, 527, 16), (2113, 543, 11)], [(2086, 526, 11), (2094, 535, 16), (2099, 551, 11)]):
        crease(WEST, row, 15)
        crease(WEST, [(a-3, b+2, .7*r) for a, b, r in row], -10)
    cuff((660, 1968, 246), (.34, -.24, .9), 84)
    yield s.origin, s.coord, s.field


def armholes():
    """The seam of the sleeve is a shallow line round the shoulder, the cloth is drawn a little at it."""
    for ring in ([(-232, 2440, 90), (-262, 2540, 60), (-258, 2620, -40), (-272, 2560, -130), (-286, 2420, -160)], [(384, 2440, -20), (384, 2560, -50), (372, 2650, -130), (384, 2590, -230), (396, 2430, -262)]):
        crease(None, [(*p, 15) for p in ring], -7)


def cuff(end, way, r):
    """The sleeve is cut off square, the shirt cuff shows under it."""
    end, way = np.array(end, float), unit(np.array(way, float))
    past = sum((c.reshape([-1 if i == k else 1 for i in range(3)])-end[k])*way[k] for k, c in enumerate(s.coord))
    s.field = np.maximum(s.field-7*np.exp(-((past+20)/14)**2), past).astype('f')
    cord([(*(end-way*60), min(r, 82)*.86), (*(end+way*24), min(r, 82)*.8)], 2)


def feet():
    s.reset([-560, 75, -420], [460, 410, 640], 5.5)
    for x, z, out in ((-268, 204, -.54), (178, -146, .4)):
        c, n = np.cos(out), np.sin(out)
        ax = np.array([[c, 0, -n], [0, 1, 0], [n, 0, c]])
        put = lambda u, h, w: np.array([x+c*u+n*w, h+STAND, z-n*u+c*w])
        for w, r in [(-70, (78, 22, 92)), (90, (84, 22, 190)), (232, (86, 22, 118))]:
            oval(put(0, 22, w), r, 16, axes=ax)
        for w, h, r in [(-50, 72, (70, 72, 72)), (60, 92, (78, 80, 156)), (206, 62, (80, 50, 134)), (22, 150, (70, 90, 80))]:
            oval(put(0, h, w), r, 34, axes=ax)
        cord([(*put(-84, 40, 210), 7), (*put(-78, 40, 60), 7), (*put(-78, 40, -90), 7)], 5, True)
        cord([(*put(86, 40, 210), 7), (*put(80, 40, 60), 7), (*put(80, 40, -90), 7)], 5, True)
    s.field = np.maximum(s.field, 91-s.coord[1].reshape(1, -1, 1)).astype('f')  # flat soles
    v, f = j.finish(3600, 1)
    return v-[0, 17, 0], f


def grip(middle, along, up, scale, fingers, thumb, palm, limit):
    """A hand in its own frame: along the arm, across it, up."""
    a = unit(np.array(along, float))
    b = unit(np.array(up, float)-a*np.dot(up, a))
    c = np.cross(a, b)
    s.reset([-90, -90, -100], [150, 90, 100], 2.2)
    for m, r in palm:
        oval(m, r, 16)
    for line in fingers:
        cord(spline(line, 4), 3.5)
    cord(spline(thumb, 4), 7)
    v, f = j.finish(limit, 2)
    m = np.array([a, c, b])
    return (v@m*scale+np.array(middle, float), f) if np.linalg.det(m) > 0 else (v@m*scale+np.array(middle, float), f[:, ::-1])


QUILL = [(-890, 1550, 236), (-898, 1650, 222), (-900, 1760, 196), (-888, 1870, 152), (-862, 1970, 96), (-824, 2064, 26)]


def hands():
    # The right one holds the quill between thumb and two fingers, the others are drawn in.
    right = grip((-790, 1646, 162), (-.76, -.1, .56), (.1, 1, .1), 1.86,
                 [[(24, -26, 14, 12), (54, -30, 16, 11.5), (76, -24, 2, 10.5), (74, -12, -14, 9)], [(26, -8, 17, 12.5), (58, -9, 18, 11.5), (80, -7, 0, 10.5), (74, -2, -18, 9)],
                  [(25, 11, 15, 12), (54, 12, 13, 11.5), (68, 11, -8, 10.5), (50, 9, -22, 9)], [(20, 28, 9, 11), (44, 30, 6, 10.5), (54, 28, -12, 9.5), (38, 25, -23, 8.5)]],
                 [(-8, -26, -8, 15), (22, -40, -14, 13), (50, -38, -14, 11), (72, -22, -20, 9)], [((0, 0, 0), (46, 37, 21)), ((-30, 0, 0), (34, 29, 22))], 3400)
    # The left one carries the sheet: palm up, thumb over the paper.
    left = grip((682, 1922, 314), (.3, -.1, .95), (-.45, .86, .2), 1.86,
                [[(34, -28, -4, 12), (66, -31, -4, 11), (92, -29, 6, 10), (106, -25, 18, 8.5)], [(36, -9, -5, 12.5), (72, -10, -5, 11.5), (101, -9, 7, 10), (114, -7, 20, 8.5)],
                 [(35, 11, -5, 12), (68, 11, -5, 11), (95, 10, 7, 10), (107, 9, 19, 8.5)], [(30, 29, -3, 11), (56, 31, -2, 10), (76, 30, 8, 9), (86, 27, 18, 8)]],
                [(-8, -26, 4, 15), (16, -40, 18, 13), (44, -36, 26, 11), (66, -28, 24, 9)], [((0, 0, 0), (46, 37, 20)), ((-30, 0, 0), (34, 29, 21))], 3400)
    return s.join([right, left])


SHEET = [[(874, 1984, 566), (796, 2004, 500), (704, 1998, 432), (616, 1940, 368), (564, 1838, 326), (547, 1640, 292)],
         [(671, 1772, 826), (600, 1796, 768), (524, 1784, 706), (462, 1726, 640), (440, 1640, 584), (449, 1464, 532)]]


def things():
    """The quill and the sheet of paper, thin bronze."""
    a, b = (spline(q, 5) for q in SHEET)
    t = np.linspace(0, 1, 7)[None, :, None]
    paper = leaf(a[:, None]*(1-t)+b[:, None]*t, 9)
    q = spline(QUILL, 5)
    n = len(q)
    u = np.linspace(0, 1, n)
    wide = 4+38*np.sin(np.pi*np.clip((u-.32)/.7, 0, 1))**.6
    way = unit(np.array([.86, .12, .5]))
    vane = leaf(q[:, None]+way*(np.array([-1, -.5, 0, .5, 1])[None, :, None]*wide[:, None, None])+np.array([.3, 0, -.9])*(abs(np.array([-1, -.5, 0, .5, 1]))[None, :, None]*wide[:, None, None]*.25), 7)
    shaft = j.tube([(*p, 9-5*k) for p, k in zip(q[::3], u[::3])], 6, 1)
    return s.join([paper, vane, shaft])


def tie():
    """A cravat wound twice round the neck, tied in a bow."""
    s.reset([-190, 2480, -150], [230, 2810, 330], 4)
    cord(spline([(-134, 2690, 20, 22), (-84, 2650, 108, 27), (10, 2628, 150, 28), (104, 2652, 118, 27), (160, 2692, 20, 22), (116, 2742, -78, 20), (0, 2758, -112, 20), (-112, 2738, -78, 20), (-134, 2690, 20, 22)], 5), 6)
    cord(spline([(-124, 2728, 20, 20), (-74, 2694, 104, 25), (14, 2676, 140, 26), (98, 2698, 108, 25), (152, 2732, 20, 20), (108, 2778, -78, 18), (0, 2790, -108, 18), (-104, 2774, -78, 18), (-124, 2728, 20, 20)], 5), 6)
    for q in (-1, 1):
        cord(spline([(16, 2590, 178, 15), (16+q*48, 2602, 178, 30), (16+q*98, 2586, 156, 38), (16+q*122, 2572, 128, 24)], 4), 8)
        cord(spline([(16+q*22, 2592, 204, 4), (16+q*60, 2598, 210, 7), (16+q*104, 2586, 196, 4)], 4), 5, True)
        cord(spline([(16+q*10, 2572, 176, 13), (16+q*34, 2546, 186, 19), (16+q*56, 2516, 196, 15)], 4), 6)
    oval((16, 2590, 194), (22, 27, 20), 5)
    return j.finish(5000, 1)


TURN = (27, 11, 4)  # to his left, down, over to his right: solved with the size from nose, eyes, mouth and chin in the four photographs


def head():
    """An old man with a high bald dome, curls behind the temples and whiskers along the jaw, lips and chin shaven. In mm of a living man, from the chin."""
    s.reset([-108, -86, -124], [108, 270, 130], 1.55 if FINE else 1.9)
    s.section([(-98, 0, -26, 52, 54), (-45, 0, -20, 51, 54), (-8, 0, -6, 48, 58), (16, 0, 7, 53, 66), (45, 0, 7, 60, 76), (75, 0, 3, 66, 84), (110, 0, 0, 71, 92), (150, 0, 1, 76, 98), (188, 0, -1, 77, 98), (216, 0, -4, 66, 82), (236, 0, -7, 43, 53), (246, 0, -8, 12, 15)], 1, 6)
    oval([0, 60, 64], [38, 31, 24], 26)  # the round of the mouth
    oval([0, 13, 70], [28, 18, 21], 22)  # the chin comes forward under a sunken mouth
    oval([0, 36, 75], [27, 14, 13], 18)
    for q in (-1, 1):
        oval([q*45, 101, 57], [22, 12, 25], 26)  # cheekbone
        cord([(q*8, 143, 91, 6), (q*25, 147, 92.5, 6.8), (q*44, 145, 80, 6), (q*59, 136, 60, 3)], 15)
        oval([q*31, 128, 95], [18, 11, 14], 9, True)
        oval([q*31, 126, 70.5], [13.5, 11, 13], 2)
        # The heavy lid comes half way down, a fold and a bag under it.
        cord([(q*16, 124, 79, 2.2), (q*24, 128.4, 84.4, 3.3), (q*36, 128.4, 83.2, 3.3), (q*47, 123, 73.4, 2.4)], 4.5)
        cord([(q*16, 121, 79, 1.6), (q*26, 116.5, 81.5, 2.2), (q*36, 116.5, 80.5, 2.2), (q*46, 120, 73, 1.8)], 2.5)
        j.lay([(q*17, 88, 1.4), (q*27, 76, 2.2), (q*37, 60, 2), (q*42, 44, 1)], 7, 1.1, True)
    cord(spline([(0, 150, 87, 7.4), (0, 128, 96.5, 6.6), (0, 107, 104, 7), (0, 89, 107.5, 7.6), (0, 80, 102, 6.2)], 4), 7)
    for q in (-1, 1):
        oval([q*10, 82, 96], [6, 6.2, 8.6], 5)
        oval([q*5.6, 74.5, 100], [2.6, 2.5, 4.4], 2, True)
    lip = lambda rows: [(q*a, h, z, r) for q, part in ((-1, rows[:0:-1]), (1, rows)) for a, h, z, r in part]
    cord(lip([(0, 61, 94, 3.2), (10, 62, 92, 3.4), (20, 60, 86, 2.8), (31, 56.4, 76, 1.8)]), 3)
    cord(lip([(0, 52, 90.5, 3.7), (12, 51.6, 88, 3.4), (26, 51, 78.5, 2.1)]), 4)
    cord(lip([(0, 57, 97, 1.4), (10, 57.4, 94.5, 1.4), (20, 56.6, 87.5, 1.3), (33, 53, 74.5, 1.1)]), 1.5, True)
    j.lay([(-24, 40, .8), (-9, 40, 1.4), (9, 40, 1.4), (24, 40, .8)], 7, .7, True)
    H, C = [-8, 16, 45, 75, 110, 150, 188, 216], [-6, 7, 7, 3, 0, 1, -1, -4]
    x, y, z = np.ix_(*s.coord)
    c = np.interp(y, H, C)
    a = np.degrees(np.arctan2(abs(x), z-c))
    side = np.where(x < 0, 3.7, 0)  # the two halves are not mirrored
    def combed(across, along, seed, band=23.):
        """Hair: broad locks with their own waves, fine strands in each."""
        n = np.floor(across/band)
        own = lambda q: np.modf(np.sin((n+seed)*q)*437.58)[0]
        u = across+6*np.sin(2*np.pi*(along/54+across/170))+2.2*np.sin(2*np.pi*(along/31-across/95+.3))
        m = np.floor(u/band)
        w = u/band-m
        lock_ = np.sin(np.pi*w)**.7
        strand = abs(np.sin(np.pi*(w*2+.2*np.sin(along/15+7*own(5.3)))))**.6
        return lock_, strand, own
    oval([-6, 221, -45], [52, 30, 42], 12)  # the hair stands higher than the dome behind it
    # Behind the bare dome: combed back over the ears, straight down behind, the ends turn up at the nape.
    down = 220-y
    drift = .42*(1-ease((a-95)/75))
    across = 1.42*(a-drift*down)+side+4*np.sin(down/21+a/19)
    lock_, strand, own = combed(across, down, 2.3)
    front_ = np.interp(y, [60, 84, 120, 152, 180, 208, 224, 238, 262], [100, 86, 70, 62, 60, 66, 80, 90, 94])
    end = 74+8*own(8.7)+12*ease((110-a)/20)
    hair = ease((a-front_-12*(1-lock_))/20+.35)*ease((y-end)/14+.5)*(.35+.65*ease((y-72)/46))*(.3+.7*ease((244-y)/22))*ease((248-y)/8)
    s.field -= (hair*(3+(7+2.5*own(6.1))*lock_+1.4*strand*lock_)).astype('f')
    # Whiskers: from the temple along the jaw, meeting under the chin.
    middle_ = np.interp(y, [-10, 4, 20, 45, 80, 120, 150], [30, 40, 53, 62, 68, 71, 72])
    half = np.interp(y, [-10, 4, 20, 45, 80, 120, 150], [34, 26, 13, 12, 12, 10, 7])
    lock_, strand, own = combed(1.3*(a+.16*(150-y))+side, 150-y, 7.1, 12.)
    beard = ease((half-abs(a-middle_))/6+.5)*ease((y+14)/10)*ease((158-y)/14)
    s.field -= (beard*(3+(4.6*lock_+1.2*strand*lock_)*(.25+.75*ease((a-34)/18)))).astype('f')
    v, f = j.finish(23000 if FINE else 18000, 1)
    y, p, r = np.radians(TURN)
    c, n, e, m, a, b = np.cos(y), np.sin(y), np.cos(p), np.sin(p), np.cos(r), np.sin(r)
    turn = np.array([[c, 0, n], [0, 1, 0], [-n, 0, c]])@np.array([[1, 0, 0], [0, e, -m], [0, m, e]])@np.array([[a, -b, 0], [b, a, 0], [0, 0, 1]])
    return v@turn.T*1.93+[-6, 2751, 52], f


PARTS = dict(legs=legs, vest=vest, coat=coat, collar=collar, feet=feet, hands=hands, things=things, tie=tie, head=head)
KEEP = Path('output/aguiar')
FINE = '--rough' not in sys.argv


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    v, f = PARTS[name]()
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), np.round(v.min(0)), np.round(v.max(0)), flush=True)


NEAR = dict(coat=31500, legs=8500, vest=8500, hands=6000, tie=3600, feet=3200, collar=9000, things=1348, head=17500)


def cast():
    got = {n: (lambda d: s.reduce_mesh(d['v'], d['f'], m) if m < len(d['f']) else (d['v'], d['f'].astype('i')))(np.load(KEEP/(n+'.npz'))) for n, m in NEAR.items()}
    parts = [got['coat'], s.join([got[n] for n in ('legs', 'vest')]), s.join([got[n] for n in ('hands', 'feet')]), got['head'], s.join([got[n] for n in ('tie', 'collar', 'things')])]
    whole = s.join([got[n] for n in NEAR if n != 'things'])
    parts += [s.join([s.reduce_mesh(*whole, 2700), s.reduce_mesh(*got['things'], 320)]), s.join([s.reduce_mesh(*whole, 420), s.reduce_mesh(*got['things'], 150)])]
    for v, f in parts:
        assert np.isfinite(v).all() and len(f) < 32768 and len(v) < 32768 and abs(v).max() < 8000
        print(len(v), len(f), np.round(v.min(0)), np.round(v.max(0)))
        yield s.pack(v, f)


def write():
    line = '// Generated by scripts/town/aguiar.py. Near: coat with its sleeves, trousers and waistcoat, hands and shoes, head, then tie, collar, quill and sheet. Then mid and far.\nexport const aguiarCast = [\n'
    data = ''.join("  '"+part+"',\n" for part in cast())
    Path('lib/town/monuments/aguiarCast.ts').write_text(line+data+'] as const;\n', encoding='utf8')


if __name__ == '__main__':
    names = [a for a in sys.argv[1:] if a in PARTS]
    for n in names:
        make(n)
    if 'write' in sys.argv:
        write()
    elif not names:  # everything: the slow parts side by side, the rest lies on them
        run = lambda *n: subprocess.Popen([sys.executable, __file__, *n])
        if any([p.wait() for p in [run('coat'), run('head', 'feet'), run('legs', 'vest')]]) or run('hands', 'collar', 'things', 'tie').wait():
            sys.exit(1)
        write()
