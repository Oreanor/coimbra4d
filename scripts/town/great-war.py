"""The soldier of the monument to the fallen of the Great War in Coimbra, 1932: the same man stands on all four sides of the pillar.
In mm from the slab under his boots and the axis of his body, +Z to his front, +X to his left, at the true size.
Run python scripts/town/great-war.py NAME... write

Read through two cameras solved on the pillar and the plinth: the north-west and south-west men from the market below, the same from the
avenue. The pack is seen from the sides only. See dossiers/great-war.md. Cloth is made sense of simply.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

c = import_module('santa-cruz-front')
m, s, w = c.m, c.s, c.w
import_module('sofia-saints')  # brings the hand at rest
oval, cord, spline, unit, crease, mesh, put, bare_arm = c.oval, c.cord, c.spline, c.unit, c.crease, c.mesh, c.put, c.bare_arm
leaf = import_module('aguiar').leaf
ease = c.relief.ease
KEEP = Path('output/great-war')
w.KEEP = KEEP


def grid():
    return np.ix_(*s.coord)


def most(a, b, k):
    """The larger of two distances, rounded where they meet."""
    t = np.maximum(0, k-np.abs(a-b))
    return np.maximum(a, b)+(.25/k)*t*t


def on(at, way, r):
    """Where a line that comes in along way first meets what is being modelled, near the point at."""
    way = unit(np.array(way, float))
    p = np.array(at, float)+way*np.arange(-700, 700, 4)[:, None]
    i = np.rint((p-s.origin)/s.step).astype(int)
    ok = np.all((i >= 0) & (i < s.field.shape), 1)
    d = np.full(len(p), 99.)
    d[ok] = s.field[tuple(i[ok].T)]
    q = np.where(d < 0)[0]
    return (*(p[q[0]] if len(q) else np.array(at, float)), r)


def fold(points, high, way=(0, 0, -1)):
    """A fold drawn on the skin as it is seen along way: a valley if high is negative. points: two places across that view, half width."""
    way = np.array(way, float)
    side = abs(way[0]) > .8
    crease(None, [on((0, h, u) if side else (u, h, 0), way, r) for u, h, r in points], high)


def brick(mid, half, r=6., turn=None, k=3., cut=False, taper=None):
    """A block with its edges rounded. turn: its own axes as rows. taper: how much narrower it is at its top, across and deep."""
    t = np.eye(3) if turn is None else np.array(turn, float)
    half = np.array(half, float)
    sl, (x, y, z) = s.box(np.array(mid, float), np.abs(t.T)@half+k+r+12)
    d = [x-mid[0], y-mid[1], z-mid[2]]
    q = [d[0]*t[i, 0]+d[1]*t[i, 1]+d[2]*t[i, 2] for i in range(3)]
    h = list(half)
    if taper:
        up = q[1]/half[1]
        h[0], h[2] = half[0]*(1-taper[0]*up), half[2]*(1-taper[1]*up)
    u = [np.abs(a)-b+r for a, b in zip(q, h)]
    s.blend(sl, (np.sqrt(sum(np.maximum(a, 0)**2 for a in u))+np.minimum(np.maximum(np.maximum(u[0], u[1]), u[2]), 0)-r).astype('f'), k, cut)


def turned(yaw=0., pitch=0., roll=0.):
    """Own axes of a block as rows: turned about the upright, then nodded, then rolled."""
    a, b, g = np.radians([yaw, pitch, roll])
    ry = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    rx = np.array([[1, 0, 0], [0, np.cos(b), -np.sin(b)], [0, np.sin(b), np.cos(b)]])
    rz = np.array([[np.cos(g), -np.sin(g), 0], [np.sin(g), np.cos(g), 0], [0, 0, 1]])
    return (ry@rx@rz).T


def web(points, out, half, pitch=17., high=7., deep=10.):
    """A woven strap with its ribs across. points: along its middle on the skin, out: which way it faces at each of them."""
    p, o = np.array(points, float), np.array(out, float)
    way = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
    n = max(2, int(round(way[-1]/pitch)))
    t = np.linspace(0, way[-1], 2*n+1)
    q = np.stack([np.interp(t, way, p[:, i]) for i in range(3)], 1)
    u = np.stack([np.interp(t, way, o[:, i]) for i in range(3)], 1)
    d = np.gradient(q, axis=0)
    side = np.cross(d, u)
    side /= np.linalg.norm(side, axis=1)[:, None]
    u = np.cross(side, d)
    u /= np.linalg.norm(u, axis=1)[:, None]
    h = np.where(np.arange(len(t)) % 2, high, high*.3)[:, None]
    wide = np.interp(t, way, np.broadcast_to(half, len(p)))[:, None]
    v = np.stack([q-side*wide-u*deep, q-side*wide+u*h, q+side*wide+u*h, q+side*wide-u*deep], 1)
    f = []
    for i in range(len(t)-1):
        for k in range(3):
            a, b = 4*i+k, 4*i+k+1
            f += [(a, b, b+4), (a, b+4, a+4)]
    e = 4*(len(t)-1)
    f += [(0, 2, 1), (0, 3, 2), (e, e+1, e+2), (e, e+2, e+3)]
    return facing(v.reshape(-1, 3), np.array(f), side[0]*0+u[0])


def facing(v, f, way):
    """Turn a mesh right side out: its volume must be positive."""
    q = v[f]-v.mean(0)
    return (v, f) if np.einsum('ij,ij->i', q[:, 0], np.cross(q[:, 1], q[:, 2])).sum() > 0 else (v, f[:, ::-1])


def turn_about(rows, mid, n=48, wave=None):
    """A body of ellipses about an upright axis. rows: half width, half depth, height; closed if the last row meets the first."""
    o = np.linspace(0, 2*np.pi, n, endpoint=False)
    v = np.concatenate([np.stack([a*np.sin(o), np.full(n, h)+(wave(o, i) if wave else 0), b*np.cos(o)], 1) for i, (a, b, h) in enumerate(rows)])+np.array(mid, float)
    k = np.arange(n)
    nx = np.roll(k, -1)
    f = []
    for i in range(len(rows)-1):
        a, b = i*n, (i+1)*n
        f += [np.stack([a+k, a+nx, b+nx], 1), np.stack([a+k, b+nx, b+k], 1)]
    f = np.concatenate(f)
    for i, last in ((0, False), (len(rows)-1, True)):
        v = np.vstack([v, v[i*n:(i+1)*n].mean(0)])
        g = np.stack([i*n+k, i*n+nx, np.full(n, len(v)-1)], 1)
        f = np.vstack([f, g if last else g[:, ::-1]])
    return facing(v, f, None)


# ---- the greatcoat ----
# the skirt is cut in broad flat planes: height, half width, half depth, its middle
SKIRT = np.array([(560, 474, 402, 0), (800, 452, 384, 8), (1000, 430, 362, 14), (1250, 394, 330, 18), (1450, 366, 300, 20), (1640, 344, 272, 22), (1760, 340, 262, 22)], float)
TORSO = [(1560, 0, 20, 336, 262), (1700, 0, 22, 336, 262), (1850, 0, 20, 346, 262), (2000, 0, 12, 350, 254), (2130, 0, 2, 336, 232), (2220, 0, -8, 296, 196), (2290, 0, -14, 208, 150), (2350, 0, -16, 140, 128), (2420, 0, -14, 120, 118)]
RIGHT = [(-312, 2160, -14, 112), (-350, 2030, 12, 120), (-362, 1850, 66, 124), (-358, 1690, 138, 132), (-326, 1540, 224, 142), (-270, 1410, 306, 148), (-190, 1276, 386, 148)]
LEFT = [(312, 2160, -14, 112), (352, 2030, 6, 114), (362, 1880, 40, 118), (350, 1770, 112, 134), (300, 1716, 190, 150), (226, 1708, 270, 156), (130, 1708, 340, 156)]


def sleeve(rows, end, way, hollow):
    """A wide sleeve cut off at end square to way, open there."""
    way = unit(np.array(way, float))
    s.reset([-600, 1040, -230], [600, 2330, 640], 7)
    line = spline(rows, 7)
    cord(line, 40)
    x, y, z = grid()
    cut = (x-end[0])*way[0]+(y-end[1])*way[1]+(z-end[2])*way[2]
    near = ((x-end[0])**2+(y-end[1])**2+(z-end[2])**2) < 330**2
    s.field = np.where(near, most(s.field, cut, 10), s.field).astype('f')
    inside = s.field.copy()
    s.field[:] = 1000
    cord([(*(np.array(end)+np.array(at)), r) for *at, r in hollow], 14)
    s.field = np.maximum(inside, -s.field)
    return s.field


def skirt():
    """Flat planes of cloth about the legs, with a few deep folds."""
    x, y, z = grid()
    g = [s.cubic(SKIRT.astype('f'), np.clip(s.coord[1], SKIRT[0, 0], SKIRT[-1, 0]).astype('f'))[:, i][None, :, None] for i in range(3)]
    wide, deep, cz = g
    zz = z-cz
    d = most(np.abs(x)-wide, np.abs(zz)-deep, 60)
    d = most(d, (np.abs(x)*.80+np.abs(zz)*.60)-(wide*.80+deep*.60)*.80, 60)
    return np.maximum(d, np.maximum(HEM(x, z)-y, y-1760)).astype('f')


HEM = lambda x, z: 590+12*np.cos(x/120)-6*np.abs(x)/300


def coat():
    """Coat and sleeves in one body."""
    a = sleeve(RIGHT, (-192, 1296, 384), (.80, -.58, .12), [(-82, 138, -82, 70), (-40, 66, -40, 104), (44, -74, 46, 122)])
    b = sleeve(LEFT, (182, 1708, 306), (-.97, .02, .22), [(118, 6, -84, 84), (50, 0, -40, 112), (-70, 0, 60, 138)])
    arms = np.minimum(a, b)
    s.reset([-600, 500, -460], [600, 2460, 640], 7)
    s.field = skirt()
    s.section(TORSO, 1, 50)
    x, y, z = grid()
    waist = np.maximum((np.sqrt((x/346)**2+((z-22)/272)**2)-1)*272, np.abs(y-1716)-84)  # the belt draws the coat in
    s.field = np.where(np.abs(y-1716) < 84, np.maximum(s.field, waist), s.field).astype('f')
    lo = [int(round((q-o)/s.step)) for q, o in zip((-600, 1040, -230), s.origin)]
    sl = tuple(slice(i, i+n) for i, n in zip(lo, arms.shape))
    body = s.field[sl]
    arms = arms[:body.shape[0], :body.shape[1], :body.shape[2]]
    y = s.coord[1][sl[1]][None, :, None]
    k = np.interp(y, [1500, 1900, 2050], [10, 14, 70])
    t = np.maximum(0, k-np.abs(body-arms))
    s.field[sl] = np.minimum(body, arms)-(.25/k)*t*t
    s.soften()
    # the skirt: a deep fold on each side of the broad front plane, the edge of the lap to the left of the rifle
    fold([(-330, 1180, 14), (-336, 1000, 22), (-344, 780, 26), (-350, 585, 28)], -84)
    fold([(-286, 1180, 12), (-284, 980, 18), (-282, 760, 20), (-280, 585, 20)], 16)
    fold([(-392, 1000, 16), (-402, 780, 20), (-410, 585, 20)], 14)
    fold([(66, 1560, 10), (92, 1420, 16), (104, 1240, 20), (104, 1020, 22), (88, 800, 20), (76, 585, 16)], -44)
    fold([(128, 1500, 12), (146, 1300, 18), (150, 1020, 22), (136, 780, 22), (126, 585, 20)], 20)
    fold([(330, 1380, 10), (340, 1100, 16), (346, 800, 20), (350, 585, 22)], -58)
    fold([(372, 1360, 10), (388, 1100, 15), (396, 800, 18), (402, 585, 18)], 12)
    fold([(240, 1380, 20), (250, 1000, 34), (250, 585, 40)], -12)
    for q in (-1, 1):
        turn = (-q, 0, 0)
        fold([(176, 1100, 18), (190, 800, 30), (200, 585, 34)], -20, turn)
        fold([(-96, 1100, 20), (-112, 800, 34), (-124, 585, 40)], -18, turn)
        fold([(q*120, 1440, 16), (q*132, 1040, 30), (q*140, 585, 40)], -18, (0, 0, 1))
        fold([(q*230, 1440, 18), (q*250, 1040, 32), (q*264, 585, 40)], 10, (0, 0, 1))
    fold([(0, 1440, 18), (0, 1040, 30), (0, 585, 36)], 9, (0, 0, 1))
    # the right sleeve hangs in long quiet folds from the elbow to its mouth
    fold([(-448, 1900, 14), (-430, 1700, 22), (-380, 1500, 26), (-316, 1320, 22)], -24)
    fold([(-392, 1900, 14), (-378, 1700, 24), (-316, 1510, 28), (-236, 1370, 22)], 15)
    fold([(-340, 1740, 12), (-300, 1610, 20), (-226, 1490, 20), (-176, 1424, 12)], -18)
    fold([(-470, 1560, 12), (-440, 1400, 20), (-370, 1280, 22), (-310, 1210, 14)], 13)
    fold([(-20, 2040, 14), (40, 1840, 24), (150, 1600, 30), (290, 1380, 28)], -20, (1, 0, 0))
    fold([(70, 1960, 16), (150, 1760, 26), (260, 1540, 30), (360, 1340, 26)], 14, (1, 0, 0))
    fold([(-90, 1960, 12), (-40, 1760, 18), (60, 1560, 20), (170, 1400, 16)], 10, (1, 0, 0))
    # the left one is pushed up against the elbow and breaks over it
    fold([(330, 1872, 9), (376, 1862, 16), (430, 1838, 19), (476, 1790, 12)], -34)
    fold([(330, 1926, 10), (390, 1920, 18), (450, 1880, 16)], 14)
    fold([(356, 1990, 10), (410, 1968, 18), (462, 1920, 14)], -18)
    fold([(250, 1846, 8), (286, 1770, 16), (300, 1670, 20), (286, 1586, 14)], -20)
    fold([(310, 1838, 8), (350, 1760, 16), (366, 1660, 20), (352, 1580, 14)], 14)
    fold([(372, 1822, 8), (414, 1740, 16), (426, 1640, 18), (408, 1570, 12)], -20)
    fold([(200, 1846, 8), (226, 1760, 14), (232, 1660, 16), (222, 1580, 12)], 9)
    fold([(-40, 2040, 14), (-30, 1900, 20), (10, 1760, 20), (60, 1640, 14)], -18, (-1, 0, 0))
    fold([(60, 1990, 14), (90, 1880, 20), (150, 1780, 18)], -16, (-1, 0, 0))
    # where the sleeves are set in
    for q in (-1, 1):
        fold([(q*334, 2120, 10), (q*330, 2030, 14), (q*322, 1930, 12)], -20)
    # the skirt is hollow: its edge is a thumb thick
    x, y, z = grid()
    hole = most(most(np.abs(x)-424, np.abs(z)-352, 60), (np.abs(x)*.80+np.abs(z)*.60)-(424*.80+352*.60)*.80, 60)
    s.field = np.maximum(s.field, -np.maximum(hole, y-690)).astype('f')
    return [mesh(9600, 1), flap()]


def flap():
    """The flap of the coat pocket stands out under his left elbow."""
    u = [(222, 268, 1462, 318), (296, 246, 1438, 308), (372, 196, 1428, 258), (428, 110, 1404, 176), (446, 20, 1398, 70)]
    g = np.array([[(x*.93, 1572, z), (x*.96, 1520, z+.35*(d-z)), (x, 1470 if i < 3 else 1456, z+.75*(d-z)), (x*1.01, h, d)] for i, (x, z, h, d) in enumerate(u)], float)
    k = np.linspace(0, 4, 17)
    a = s.cubic(np.column_stack([np.arange(5), g.reshape(5, -1)]).astype('f'), k.astype('f')).reshape(17, 4, 3)
    b = np.stack([s.cubic(np.column_stack([np.arange(4), q]).astype('f'), np.linspace(0, 3, 7).astype('f')) for q in a])
    v, f = leaf(b, 30, True)
    return facing(np.array(v, float), np.array(f), None)


SOLE = -61  # the soles stand here against the nought the cameras were read from


def puttee(q):
    """A cloth band wound up the shin in flat turns from the inner side to the outer, each lapping thinly over the one below. Widths and edges off the photograph."""
    n, turns, high = 24, 7, 72.
    rows = np.array([(40, q*122, -24, 88, 108), (200, q*125, -27, 87, 112), (262, q*131, -31, 91, 120), (330, q*137, -36, 102, 130), (400, q*141, -41, 114, 138), (480, q*143, -44, 125, 144), (560, q*144, -43, 132, 149), (720, q*145, -40, 133, 150)], 'f')
    k = np.arange(n*turns+1)
    o = np.pi+k*2*np.pi/n  # it begins and ends behind
    low = 119+high*k/n+10*np.sin(o)
    v = []
    for up, r in ((0, 3.4), (.05, 4.6), (.05, 4.6), (1.03, -.6)):  # the lip keeps its edge: two rows on one line
        y = low+up*high
        cx, cz, a, b = s.cubic(rows, np.clip(y, 40, 719).astype('f')).T
        v.append(np.stack([cx+q*(a+r)*np.sin(o), y, cz+(b+r)*np.cos(o)], 1))
    v = np.stack(v, 1)
    at = lambda i, j: i*4+j
    f = []
    for i in range(len(k)-1):
        for j in (0, 2):
            f += [(at(i, j), at(i+1, j), at(i+1, j+1)), (at(i, j), at(i+1, j+1), at(i, j+1))]
        if i+n < len(k)-1:
            f += [(at(i, 3), at(i+1, 3), at(i+1+n, 0)), (at(i, 3), at(i+1+n, 0), at(i+n, 0))]
    v = v.reshape(-1, 3)
    for ring, mid in ((([at(i, 0) for i in range(n+1)]+[at(0, 3), at(0, 1)]), 0), (([at(i, 3) for i in range(len(k)-1-n, len(k))]+[at(len(k)-1, 1), at(len(k)-1, 0)])[::-1], 1)):
        v = np.vstack([v, v[ring].mean(0)])
        f += [(len(v)-1, b, a) for a, b in zip(ring, ring[1:]+ring[:1])]
    return facing(v, np.array(f), None)


def sole(plan_, q, k):
    """The outer sole and the block of the heel under one boot, cut along the outline of the foot seen from above, 7 mm outside it."""
    way, side = np.array([q*.389, .921]), np.array([.921, -q*.389])
    mid, far = np.array([q*84., -112.]), np.linspace(-130, 560, 346)
    off = np.linspace(-130, 130, 261)
    at = mid+far[:, None, None]*way+off[:, None]*side
    i = np.clip(np.rint((at-[s.coord[0][0], s.coord[2][0]])/s.step).astype(int), 0, np.array(plan_.shape)-1)
    inside = plan_[i[..., 0], i[..., 1]] < 7
    rows = np.nonzero(inside.any(1))[0]
    a_, b_ = far[rows[0]], far[rows[-1]]
    lo, hi = off[inside[rows].argmax(1)], off[inside.shape[1]-1-inside[rows][:, ::-1].argmax(1)]
    blur = lambda u: np.convolve(np.pad(u, 9, 'edge'), np.hanning(21)[1:-1]/np.hanning(21).sum(), 'valid')
    lo, hi = blur(lo), blur(hi)

    def block(t0, t1, y0, y1):
        """A plate between two places along the sole; an end in the middle of the foot is cut straight across."""
        u = (1-np.cos(np.linspace(0, np.pi, 15)))/2
        t = t0+(t1-t0)*u
        l, r = np.interp(t, far[rows], lo), np.interp(t, far[rows], hi)
        g = np.concatenate([np.stack([t, l], 1), np.stack([t, r], 1)[::-1]])
        c, n = np.array([(t0+t1)/2, 0]), len(g)
        ring = lambda y, cut: np.array([(*(mid+way*p[0]+side*p[1]), y) for p in c+(g-c)*(1-cut/np.maximum(40, np.abs(g-c)))])[:, [0, 2, 1]]
        v = np.concatenate([ring(y0, 2.5), ring(y0+2, 0), ring(y1-2, 0), ring(y1, 2.5), [[*(mid+way*c[0]), y0]], [[*(mid+way*c[0]), y1]]])
        v[-2:] = v[-2:][:, [0, 2, 1]]
        f = []
        for m_ in range(n):
            o = (m_+1) % n
            f += [q_ for h in range(3) for q_ in ((h*n+m_, h*n+o, h*n+n+o), (h*n+m_, h*n+n+o, h*n+n+m_))]
            f += [(4*n, o, m_), (4*n+1, 3*n+m_, 3*n+o)]
        f = np.array(f)
        w_ = v[f]
        if np.einsum('ij,ij->i', w_[:, 0], np.cross(w_[:, 1], w_[:, 2])).sum() < 0:
            f = f[:, ::-1]
        return v, f
    return [block(a_, b_, k+13, k+27), block(a_, 62, k, k+14), block(150, b_, k, k+14)]


def legs():
    """Puttees wound in flat turns and the boots, the toes turned out."""
    out = []
    for q in (-1, 1):
        out.append(puttee(q))
        lo = [-380, SOLE-8, -250] if q < 0 else [10, SOLE-8, -250]
        s.reset(lo, [lo[0]+370, 300, 440], 4)
        k = SOLE
        cord(spline([(q*125, 222, -14, 64), (q*124, 172, -14, 73), (q*118, k+120, -18, 82)], 5), 16)
        cord(spline([(q*125, 212, -49, 66), (q*124, 172, -52, 83), (q*114, k+80, -52, 84)], 5), 18)
        foot = spline([(q*84, k+52, -112, 54), (q*108, k+56, -20, 66), (q*156, k+58, 90, 64), (q*208, k+50, 196, 60), (q*252, k+40, 290, 48), (q*276, k+34, 342, 34)], 6)
        cord(foot, 30)
        cord(spline([(q*121, k+206, -4, 62), (q*138, k+156, 74, 62), (q*178, k+108, 158, 52), (q*216, k+76, 226, 40)], 5), 30)
        oval((q*126, k+112, 20), (80, 74, 92), 26)
        y = grid()[1]
        s.field = most(s.field, k-y, 2)
        s.field = most(s.field, y-191, 2)  # the leather ends even under the last turn of the puttee
        for u in (56, 98, 138):
            fold([(q*(66+u*.45), k+70, 7), (q*(122+u*.45), k+150-u*.3, 8), (q*(184+u*.45), k+70, 7)], -6, (0, -.75, -.66))
        plan_ = np.min(s.field[:, (s.coord[1] > k+18) & (s.coord[1] < k+72)], axis=1)
        out.append(mesh(1900, 1))
        out += sole(plan_, q, k)
    return out


# ---- head, helmet and collar ----
def young():
    """A firm young face in mm of a living man from the chin: level brow, straight nose, shut mouth, hair clipped short under the helmet."""
    def more():
        oval([0, 12, 60], [26, 17, 20], 16)
        for q in (-1, 1):
            oval([q*46, 40, 22], [22, 20, 34], 20)  # a square jaw
            oval([q*31, 122, 92], [19, 9, 10], 7, True)
            oval([q*32, 121, 64.5], [16, 11.5, 17.5], 2)
            cord([(q*12, 138, 88, 5), (q*28, 142, 88, 6.2), (q*46, 140, 75, 5.4), (q*59, 131, 57, 3)], 12)
            cord([(q*15, 120, 76, 2), (q*23, 126, 82, 3), (q*36, 126.4, 80.6, 3), (q*49, 119.5, 68, 2.2)], 3)
            cord([(q*16, 117, 76, 1.5), (q*26, 113.6, 79, 2.2), (q*38, 114, 77.6, 2.2), (q*48, 117.5, 69, 1.6)], 2.5)
            crease(None, [(q*17, 84, 84, 6), (q*29, 64, 74, 7), (q*33, 46, 64, 6)], -3)
        oval([0, 55, 71], [31, 17, 16], 12)
        oval([0, 39, 73], [22, 11, 9], 14)
        oval([0, 15, 75], [19, 14, 12], 14)  # the chin stands out
        both = lambda rows: [(q*u, h, z, r) for q, part in ((-1, rows[:0:-1]), (1, rows)) for u, h, z, r in part]
        cord(both([(0, 62.5, 89.5, 4), (8, 64, 88.6, 4.6), (19, 61.5, 81.5, 3.8), (31, 57.4, 67, 2)]), 3)
        cord(both([(0, 50, 88, 5.6), (10, 50.4, 86, 5.4), (20, 53.4, 79, 4.2), (31, 57, 67, 2)]), 3)
        crease(None, both([(0, 56.6, 92, 3), (9, 57.4, 90.5, 3), (20, 57.6, 83, 2.8), (32, 56.6, 68, 2.6)]), -4)
        crease(None, [(-16, 38, 78, 6), (0, 37, 83, 7), (16, 38, 78, 6)], -2)
        for q in (-1, 1):  # lean cheeks
            crease(None, [(q*50, 92, 62, 20), (q*50, 68, 58, 24), (q*42, 46, 56, 18)], -3.4)
        oval([0, 84, 108], [20, 16, 9], 9, True)  # the tip of the nose is not heavy
        oval([0, 88, 92], [11.5, 9, 13], 6)
        cord([(0, 128, 84, 7), (0, 108, 92, 7.4), (0, 92, 98, 8)], 6)
        for q in (-1, 1):
            oval([q*9.5, 84, 89], [6, 5.6, 8], 4)
        oval([0, 150, -20], [79, 94, 92], 20)
        for q in (-1, 1):  # the ears
            cord(spline([(q*74, 132, 2, 4.6), (q*83, 139, -8, 5.4), (q*88, 129, -18, 5.4), (q*85, 112, -20, 5), (q*78, 98, -10, 4.8), (q*74, 92, 0, 5)], 4), 4)
            oval([q*76, 114, -4], [8, 16, 11], 5)
            oval([q*83, 115, -5], [5, 10, 6], 2.5, True)
    return m.head(4300, 'none', more=more)


HEAD = (1.86, (0, 2306, 4), 0, 3, 0)


def head():
    """The head, the steel helmet with its strap."""
    v, f = c.w.kept('head-1', young)
    v = v*[.94, 1, 1]
    top = v[:, 1].max()
    face = put((v, f), *HEAD)
    # the helmet: a low dome with a brim all round, its edge a little lower at the sides
    dome = [(0, 0, 157), (46, 50, 154), (90, 98, 144), (128, 142, 126), (156, 172, 100), (174, 192, 68), (182, 200, 38), (190, 209, 18), (212, 236, -4), (232, 264, -24), (236, 270, -33), (230, 263, -39), (196, 220, -24), (168, 184, 2), (150, 166, 30), (120, 130, 74)]
    o = np.radians([0, 7, 17, 30, 45, 60, 75, 90])
    dome = [(184*np.sin(u)**.86, 202*np.sin(u)**.86, 30+127*np.cos(u)) for u in o]+dome[7:]
    steel = turn_about(dome[::-1], (0, 2622, -10), 40, lambda o, i: -9*np.sin(o)**2*min(1, dome[::-1][i][0]/190)**2)
    s.reset([-170, 2260, -60], [170, 2660, 240], 4)
    for q in (-1, 1):
        cord(spline([(q*140, 2630, 62, 13), (q*141, 2530, 70, 13), (q*130, 2430, 84, 13), (q*96, 2346, 104, 13), (q*46, 2302, 124, 13), (0, 2290, 130, 13)], 6), 2)
    strap = mesh(620, 0)
    s.reset([-170, 2200, -190], [170, 2440, 150], 6)
    s.section([(2210, 0, -24, 150, 140), (2300, 0, -22, 126, 126), (2400, 0, -26, 118, 124), (2430, 0, -28, 116, 122)], 1, 10)
    return [face, steel, strap, mesh(500, 0)]


def collar():
    """The wide collar lies turned down over the shoulders, its points stand off the breast."""
    # from the middle of the back round his left side: the roll at the neck, the crest, the outer edge
    half = [  # degrees from the back, then the four lines of it
        (0, (0, 2330, -170), (0, 2445, -195), (0, 2435, -235), (0, 2350, -240)),
        (40, (94, 2330, -140), (104, 2432, -158), (140, 2412, -192), (168, 2330, -204)),
        (85, (120, 2320, -30), (130, 2400, -28), (184, 2358, -34), (252, 2292, -38)),
        (120, (112, 2290, 60), (120, 2356, 70), (180, 2312, 90), (262, 2276, 106)),
        (145, (96, 2262, 112), (106, 2322, 126), (160, 2274, 158), (212, 2216, 176)),
        (165, (70, 2234, 132), (78, 2288, 154), (126, 2256, 188), (156, 2206, 196)),
        (180, (34, 2196, 140), (44, 2262, 168), (86, 2246, 200), (114, 2208, 206))]
    g = np.array([q[1:] for q in half], float)
    g = np.concatenate([g[:0:-1]*[-1, 1, 1], g])
    u = np.linspace(0, len(g)-1, 49)
    a = s.cubic(np.column_stack([np.arange(len(g)), g.reshape(len(g), -1)]).astype('f'), u.astype('f')).reshape(len(u), 4, 3)
    k = np.linspace(0, 3, 9)
    b = np.stack([s.cubic(np.column_stack([np.arange(4), q]).astype('f'), k.astype('f')) for q in a])
    v, f = leaf(b, 22, True)
    v, f = np.array(v, float), np.array(f)
    return [facing(v, f, None)]


# ---- what he carries ----
FRONT = lambda x, y: 20+np.sqrt(max(0, 1-(x/345)**2))*np.interp(y, [1560, 1850, 2000, 2130, 2220], [264, 264, 254, 232, 196])


def belt_at(o, y, lift=0.):
    """A point of the coat at the height of the belt, o degrees from the front to his left, and which way it faces."""
    d = np.array([np.sin(np.radians(o)), 0, np.cos(np.radians(o))])
    r = 1/np.sqrt((d[0]/340)**2+(d[2]/266)**2)
    n = unit(np.array([d[0]/340**2, 0, d[2]/266**2]))
    return np.array([0, y, 22])+d*r+n*lift, n


def kit():
    """Satchel of the gas mask on the breast, cartridge pouches, haversack and bottle on his right, scabbard on his left, all of one block each."""
    out = []
    s.reset([-370, 1560, 120], [370, 2150, 400], 5)
    brick((0, 1946, 288), (186, 158, 66), 10, taper=(0, .06))
    brick((0, 2100, 290), (192, 9, 74), 5)  # the edge of its lid
    brick((0, 1800, 292), (190, 13, 70), 5)
    for q in (-1, 1):
        crease(None, [(q*64, 2080, 356, 7), (q*64, 1950, 358, 8), (q*64, 1820, 358, 7)], -8)
        brick((q*192, 2160, 218), (17, 70, 13), 5, turned(0, 27, 0))
        for h, half in ((1872, 88), (1686, 80)):  # two pouches over each other, the flap drawn to a point over its button
            brick((q*277, h, 236), (51, half, 50), 9, turned(q*13))
            brick((q*277, h+half*.5, 246), (53, half*.48, 50), 8, turned(q*13))
            oval((q*284, h-8, 292), (12, 12, 12), 3)
            crease(None, [(q*228, h+8, 308, 5), (q*282, h-14, 296, 6), (q*334, h+8, 284, 5)], -6)
    out.append(mesh(1900, 0))
    # the haversack with its flap, its two straps and the bottle before it
    s.reset([-650, 1030, -370], [-320, 1780, 250], 5)
    brick((-420, 1262, -60), (66, 198, 232), 22, taper=(.12, .03))
    brick((-430, 1322, -60), (66, 142, 236), 16, taper=(.16, .04))  # the flap
    for z_ in (-182, 82):
        brick((-484, 1172, z_), (16, 62, 30), 5)
        brick((-494, 1150, z_), (12, 16, 36), 4)
        crease(None, [(-500, 1450, z_*.7-16, 8), (-506, 1330, z_*.95, 12), (-500, 1220, z_, 9)], -8)
    cord(spline([(-512, 1150, -62, 40), (-522, 1230, -62, 74), (-524, 1300, -62, 72), (-514, 1370, -62, 54), (-508, 1412, -62, 40), (-506, 1480, -62, 38)], 6), 14)
    oval((-520, 1236, -62), (54, 118, 102), 24)
    for h in (1416, 1438, 1460):
        cord([(-506+40*np.sin(o), h, -62+44*np.cos(o), 8.5) for o in np.linspace(0, 2*np.pi, 17)], 2)
    oval((-506, 1492, -62), (26, 18, 28), 6)
    # the mess pouch above it and the helve of his spade behind
    lean = turned(0, -9, 0)
    brick((-384, 1628, -112), (48, 84, 78), 8, lean)
    brick((-394, 1668, -106), (46, 44, 82), 8, lean)
    crease(None, [(-440, 1650, -186, 6), (-444, 1616, -108, 6), (-440, 1634, -28, 6)], -8)
    for z_, high in ((-210, 1410), (110, 1420)):  # the sack sags between its corners
        crease(None, [(-492, high, z_, 14), (-500, high-60, z_*.6-20, 20), (-500, high-80, z_*.2-30, 14)], -12)
    cord(spline([(-392, 1540, -330, 26), (-410, 1510, -290, 30), (-412, 1440, -296, 22), (-404, 1340, -300, 20), (-396, 1200, -300, 20)], 5), 8)
    out.append(mesh(2500, 0))
    # his left: the scabbard in its frog with the hilt above it, the helve of the spade and a pouch behind
    s.reset([280, 780, -400], [540, 1780, 40], 5)
    lean = lambda y: (np.interp(y, [800, 1500, 1720], [478, 412, 396]), y, np.interp(y, [800, 1500, 1720], [-112, -132, -138]))
    cord([(*lean(850), 20), (*lean(1460), 28)], 4)
    oval(lean(836), (21, 28, 21), 8)
    brick(lean(1428), (36, 82, 46), 12)
    brick(np.array(lean(1428))+[6, 0, 0], (36, 16, 50), 5)
    cord([(*lean(1500), 21), (*lean(1690), 19)], 4)
    oval(lean(1704), (23, 25, 27), 6)
    brick(lean(1530), (20, 10, 60), 5)
    brick((376, 1540, -262), (40, 84, 84), 12)
    brick((386, 1580, -262), (40, 44, 88), 12)
    cord([(440, 1010, -250, 15), (414, 1440, -246, 16)], 4)
    oval((440, 1000, -250), (22, 26, 30), 6)
    oval((424, 1430, -246), (16, 30, 30), 5)
    out.append(mesh(1300, 0))
    return out


def webbing():
    """Braces and belt, woven in ribs."""
    out = []
    for q in (-1, 1):
        ps = [(q*276, 1950, 276), (q*275, 2050, 256), (q*272, 2130, 226), (q*262, 2210, 166), (q*250, 2270, 90)]
        out.append(web(ps, [(q*.35, .1, .9), (q*.35, .15, .9), (q*.35, .4, .8), (q*.3, .8, .5), (q*.3, 1, .2)], 43, 17, 9, 24))
    rows = [belt_at(o, 1716, 12) for o in np.linspace(-180, 180, 61)]
    out.append(web([q[0] for q in rows], [q[1] for q in rows], 74, 24, 8, 18))
    return out


def pack():
    """The rolled blanket stands upright on his back, tied with two straps. Its width is not seen: taken by its depth."""
    s.reset([-250, 1540, -450], [250, 2570, -160], 7)
    for lo, hi, a, b in ((1590, 1822, 196, 108), (1790, 2202, 204, 113), (2170, 2520, 200, 111)):
        mid, h = (lo+hi)/2, (hi-lo)/2
        x, y, z = grid()
        r = np.sqrt((x/a)**2+((z+322)/b)**2)
        t = np.clip(np.abs(y-mid)/h, 0, 1)
        s.blend(tuple(slice(None) for _ in range(3)), np.maximum((r-(1-t**5)**.30)*b*.9, np.abs(y-mid)-h).astype('f'), 10)
    roll = mesh(1700, 2)
    out = [roll]
    o = np.linspace(-np.pi, np.pi, 33)
    for h in (1806, 2186):
        p = np.stack([184*np.sin(o), np.full(33, h+0.), -322+98*np.cos(o)], 1)
        out.append(web(p, np.stack([np.sin(o)/196, o*0, np.cos(o)/107], 1)*100, 34, 24, 7, 14))
    return out


# ---- the rifle ----
BORE = lambda y: np.interp(y, [700, 1400, 1800, 2640], [452, 412, 398, 366])


def shaft(rows, n=20):
    """A stick of rounded squares. rows: height, half width, back, front, its middle across."""
    k = np.linspace(0, 2*np.pi, n, endpoint=False)
    box = lambda a: np.sign(a)*np.abs(a)**.62
    v = np.concatenate([np.stack([x+a*box(np.sin(k)), np.full(n, h+0.), (b+f)/2+(f-b)/2*box(np.cos(k))], 1) for h, a, b, f, x in rows])
    f = [t for i in range(len(rows)-1) for j in range(n) for t in ((i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n), (i*n+j, (i+1)*n+(j+1) % n, (i+1)*n+j))]
    v = np.vstack([v, v[:n].mean(0), v[-n:].mean(0)])
    e = (len(rows)-1)*n
    f += [(j, len(v)-2, (j+1) % n) for j in range(n)]+[(e+j, e+(j+1) % n, len(v)-1) for j in range(n)]
    return facing(v, np.array(f), None)


def rifle():
    """A short rifle held upright, its sling to the front, the butt forward over the coat."""
    rows = [  # height, half width, back, front, its middle across
        (758, 70, 326, 644, 10), (776, 72, 328, 640, 10), (1000, 64, 330, 560, 10), (1200, 52, 346, 496, 9), (1400, 46, 358, 456, 8), (1560, 46, 356, 446, 7), (1740, 46, 354, 440, 6), (2104, 47, 340, 440, 4), (2112, 54, 334, 448, 4),
        (2124, 54, 334, 448, 4), (2132, 46, 340, 444, 4), (2176, 46, 340, 446, 4), (2180, 52, 334, 452, 4), (2194, 52, 334, 452, 4), (2198, 47, 338, 448, 4), (2600, 48, 330, 446, 2), (2632, 46, 332, 442, 2), (2650, 30, 346, 428, 2)]
    cut_ = next(i for i, r in enumerate(rows) if r[0] == 2198)
    stock, barrel = shaft(rows[:cut_]+[(2262, 47, 337, 448, 4)]), shaft([(2256, 46, 338, 447, 4)]+rows[cut_+1:])
    s.reset([-70, 2380, 310], [80, 2700, 500], 4)
    brick((2, 2664, 380), (16, 20, 18), 6)
    for q in (-1, 1):  # the swivel of the sling
        cord([(2+q*6, 2478, 446, 7), (2+q*27, 2474, 456, 8), (2+q*29, 2448, 458, 8), (2+q*14, 2438, 456, 7)], 3)
    small = mesh(420, 0)
    front = lambda y: np.interp(y, [960, 1000, 1200, 1400, 1560, 1740, 1900, 2096], [576, 562, 498, 458, 448, 442, 439, 434])
    ys = np.concatenate([np.linspace(962, 2090, 60)])
    sling = web([(np.interp(y, [960, 2090], [10, 4]), y, front(y)) for y in ys], [(0, .12, 1)]*len(ys), 33, 17, 8, 12)
    s.reset([-50, 890, 540], [66, 980, 640], 4)
    brick((9, 952, 580), (38, 12, 10), 4)
    brick((9, 926, 588), (18, 14, 10), 4)
    return [stock, sling, mesh(260, 0)], [barrel, small]


def hands():
    """The left one holds the rifle before the breast, the right one hangs by its stock."""
    left = bare_arm((122, 1778, 384), (-.62, .02, .78), (-.78, 0, -.62), [(330, 1750, 240, 58), (270, 1764, 282, 54), (214, 1772, 320, 50)], scale=2.42, limit=1700)
    right = bare_arm((-124, 1250, 432), (.30, -.94, .10), (.46, .0, -.88), [(-236, 1500, 300, 50), (-202, 1434, 352, 47), (-170, 1380, 394, 44)], scale=1.86, flip=True, limit=1600, pose='rest')
    return [left, right]


# ---- the arms of Coimbra ----
def arms():
    """The arms over the dedication: a crowned lady in a chalice between a serpent and a lion, two small shields, a crown of towers.
    In mm from the lowest point of the shield and the ground of its field, as enlarged from the photograph."""
    P = lambda u, v, d, r: ((u-350)*.463, (1395-v)*.5, d, r*.48)
    L = lambda rows, k=3, n=5: cord(spline([P(*q) for q in rows], n), k)
    s.reset([-285, 40, -14], [285, 700, 124], 3.3)
    brick((0, 80, 8), (80, 10, 22), 4)
    L([(350, 1215, 6, 78), (350, 1180, 8, 52)], 4)
    brick((0, 123, 8), (24, 10, 24), 3)
    L([(350, 1135, 8, 42), (350, 1080, 8, 26), (350, 1000, 8, 34), (350, 985, 8, 52)], 4)
    for i in range(7):  # the bowl in lobes
        o = np.radians(-72+24*i)
        u = lambda r: 350+r*np.sin(o)
        d = lambda r: 4+r*.3*np.cos(o)
        L([(u(40), 985, d(40), 24), (u(104), 940, d(104), 34), (u(128), 868, d(128), 36)], 4)
    L([(210, 848, 14, 20), (280, 846, 44, 20), (350, 845, 54, 20), (420, 846, 44, 20), (490, 848, 14, 20)], 3)
    # the lady
    L([(212, 756, 12, 34), (280, 740, 28, 46), (350, 742, 36, 52), (420, 740, 28, 46), (492, 756, 12, 34)], 6)
    L([(350, 740, 30, 50), (350, 650, 26, 34)], 8)
    oval(P(350, 585, 32, 0)[:3], (23, 35, 23), 5)
    cord([P(350, 562, 51, 5), P(350, 606, 55, 8)], 4)
    oval(P(350, 630, 48, 0)[:3], (8, 4, 5), 4)
    for q in (-1, 1):
        L([(350+q*30, 522, 34, 24), (350+q*58, 570, 26, 24), (350+q*60, 640, 22, 22), (350+q*84, 706, 22, 18)], 4)
        L([(350+q*84, 500, 22, 15), (350+q*50, 512, 46, 17), (350, 516, 56, 18)], 3)
    for q in (-62, -24, 24, 62):
        oval(P(350+q, 484, 44-abs(q)*.3, 0)[:3], (8, 9, 8), 3)
    # the lion on her left, his paws to the cup
    L([(742, 800, 10, 62), (760, 880, 14, 74), (748, 980, 12, 62), (722, 1070, 10, 54)], 8)
    L([(700, 742, 18, 50), (668, 766, 24, 34), (640, 778, 22, 24)], 6)
    for u, v in ((700, 720), (745, 722), (785, 752), (806, 806), (800, 866), (772, 920), (716, 836), (728, 896)):
        oval(P(u, v, 22, 0)[:3], (15, 16, 15), 5)
    L([(716, 860, 20, 34), (640, 852, 24, 26), (584, 812, 20, 22), (548, 790, 16, 22)], 4)
    L([(730, 930, 20, 34), (650, 946, 26, 28), (590, 912, 22, 24), (530, 892, 18, 24)], 4)
    L([(722, 1066, 16, 52), (640, 1076, 24, 36), (560, 1072, 22, 26), (500, 1098, 16, 24), (452, 1090, 12, 22)], 5)
    L([(744, 1074, 12, 50), (690, 1124, 20, 36), (620, 1160, 18, 24), (590, 1216, 12, 22), (556, 1232, 12, 20)], 5)
    L([(778, 1040, 6, 18), (826, 1000, 6, 16), (818, 940, 8, 16), (838, 880, 8, 22)], 3)
    # the winged serpent on her right, its tail in a ring
    L([(190, 1110, 10, 20), (150, 1068, 12, 24), (84, 1076, 12, 28), (56, 1136, 12, 28), (92, 1196, 12, 26), (160, 1184, 12, 24), (190, 1120, 20, 24), (150, 1040, 22, 30), (70, 1006, 18, 42),
       (20, 950, 16, 54), (22, 880, 16, 50), (64, 830, 18, 38), (70, 770, 20, 30), (40, 724, 20, 28), (80, 704, 24, 30), (126, 720, 22, 20)], 4, 7)
    L([(60, 960, 18, 30), (130, 976, 22, 24), (200, 992, 18, 22), (226, 1010, 12, 18)], 4)
    L([(64, 880, 18, 26), (120, 888, 22, 22), (170, 856, 16, 18)], 4)
    for u, v in ((-96, 720), (-110, 790), (-100, 860), (-70, 920)):
        L([(20, 880, 10, 26), ((u+20)/2-14, v*.5+430, 12, 24), (u, v, 6, 14)], 4)
    # the small shields of the corners
    for u in (-20, 720):
        edge = [(-92, 470), (-92, 560), (-70, 620), (0, 670), (70, 620), (92, 560), (92, 470), (0, 462), (-92, 470)]
        L([(u+a, v, 4, 11) for a, v in edge], 2, 3)
        oval(P(u, 556, -2, 0)[:3], (38, 44, 7), 3)
        for a, v in ((-80, 600), (80, 600), (0, 660), (-76, 480), (76, 480)):
            L([(u, 560, 6, 9), (u+a, v, 4, 9)], 2, 2)
    # the crown of towers stands out before the cornice
    o = np.linspace(-90, 90, 25)
    ring = lambda a: (122*np.sin(np.radians(a)), 12+80*np.cos(np.radians(a)))
    for h, r in ((548, 9), (560, 7), (576, 7), (592, 7), (606, 7)):
        cord([(ring(a)[0], h-10*abs(np.sin(np.radians(a))), ring(a)[1], r) for a in o], 5)
    for a in (-62, 0, 62):
        x_, z_ = ring(a)
        t_ = turned(a*.8)
        brick((x_, 612, z_), (25, 42, 15), 3, t_)
        brick((x_, 648, z_), (28, 6, 18), 2, t_)
        for k in (-20, 0, 20):
            brick(np.array((x_, 661, z_))+np.array([k, 0, 0])@t_, (6, 10, 15), 2, t_)
    for a in (-38, -24, 24, 38):
        x_, z_ = ring(a)
        brick((x_, 618, z_), (8, 12, 10), 2, turned(a*.8))
    for q in (-1, 1):
        cord(spline([(q*116, 530, 22, 11), (q*138, 566, 20, 11), (q*156, 594, 18, 13), (q*142, 608, 18, 11)], 4), 3)
    return [mesh(6000, 0)]


PARTS = {'coat': coat, 'legs': legs, 'head': head, 'collar': collar, 'kit': kit, 'webbing': webbing, 'pack': pack, 'rifle': lambda: rifle()[0], 'muzzle': lambda: rifle()[1], 'hands': hands}


MORE = {'arms': arms}


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    v, f = s.join([(np.asarray(q[0], float), np.asarray(q[1])) for q in {**PARTS, **MORE}[name]()])
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), v.min(0).round(), v.max(0).round())


def write():
    """One mesh for each part, mm from the slab under his boots."""
    data, count, all_ = '', 0, []
    for name in PARTS:
        d = np.load(KEEP/(name+'.npz'))
        v, f = d['v'].astype(float)-[0, SOLE, 0], d['f'].astype(int)
        assert len(f) <= 32767 and len(v) <= 32767 and np.isfinite(v).all(), (name, len(f), len(v))
        count += len(f)
        all_.append((v, f))
        data += f"  '{name}': '{s.pack(v, f)}',\n"
    d = np.load(KEEP/'arms.npz')
    data += f"  'arms': '{s.pack(d['v'].astype(float), d['f'].astype(int))}',\n"
    whole = s.join([q for q, part in zip(all_, PARTS) if part not in ('muzzle', 'webbing')])
    v, f = s.reduce_mesh(*[np.asarray(q) for q in all_[list(PARTS).index('muzzle')]], 60)  # the barrel, which one of the four has lost
    data += f"  'barrel': '{s.pack(v, f)}',\n"
    _, one, back = np.unique(np.rint(whole[0]*10).astype('i8'), axis=0, return_index=True, return_inverse=True)  # the double rows of the lips close again
    whole = whole[0][one], back.ravel()[whole[1]]
    v, f = s.reduce_mesh(np.asarray(whole[0], float), np.asarray(whole[1]), 1300)  # from across the avenue
    data += f"  'far': '{s.pack(v, f)}',\n"
    few = []  # from afar each part by itself, so that none of them tears
    d = np.load(KEEP/'coat.npz')
    v, one, back = np.unique(np.rint(d['v'].astype(float)).astype('i8'), axis=0, return_index=True, return_inverse=True)
    few.append(s.reduce_mesh(v.astype(float)-[0, SOLE, 0], back.ravel()[d['f'].astype(int)], 130))
    box = np.array([(0, 1, 2), (0, 2, 3), (4, 6, 5), (4, 7, 6), (0, 4, 5), (0, 5, 1), (1, 5, 6), (1, 6, 2), (2, 6, 7), (2, 7, 3), (3, 7, 4), (3, 4, 0)])
    for name in ('pack', 'rifle'):  # a block through the outlines of its foot and its head
        v = np.load(KEEP/(name+'.npz'))['v'].astype(float)-[0, SOLE, 0]
        y0, y1 = v[:, 1].min(), v[:, 1].max()
        a = []
        for y, near in ((y0, v[:, 1] < y0+(y1-y0)*.2), (y1, v[:, 1] > y1-(y1-y0)*.3)):
            lo, hi = np.percentile(v[near], 8, 0), np.percentile(v[near], 92, 0)
            a += [(lo[0], y, lo[2]), (hi[0], y, lo[2]), (hi[0], y, hi[2]), (lo[0], y, hi[2])]
        few.append(facing(np.array(a), box, None))
    few.append(turn_about([(236, 270, -35), (188, 206, 20), (148, 164, 104), (58, 64, 152)], (0, 2622-SOLE, -10), 8))
    few.append(turn_about([(74, 96, 2250), (118, 142, 2420), (122, 150, 2620)], (0, -SOLE, 10), 6))
    for q in (-1, 1):
        few.append(turn_about([(86, 108, 0), (90, 112, 250), (130, 148, 760)], (q*130, 0, -36), 6))
        a = np.array([(60, 0, 0), (190, 0, 0), (270, 0, 380), (170, 0, 380), (60, 170, 0), (170, 170, 0), (250, 45, 380), (180, 45, 380)], float)*[q, 1, 1]  # a boot in eight points
        few.append(facing(a, box, None))
    v, f = s.join(few)
    data += f"  'mass': '{s.pack(np.asarray(v, float), np.asarray(f))}',\n"
    print('far 1300, mass', len(f))
    Path('lib/town/monuments/greatWarCast.ts').write_text('// Generated by scripts/town/great-war.py. The soldier of the monument to the fallen of the Great War, 1932, mm from the slab under his boots and the axis of his body, at the true size.\nexport const soldier: Readonly<Record<string, string>> = {\n'+data+'};\n', encoding='utf-8')
    print('triangles', count)


if __name__ == '__main__':
    for q in sys.argv[1:] if len(sys.argv) > 1 else [*PARTS, *MORE]:
        if q in PARTS or q in MORE:
            make(q)
    if 'write' in sys.argv:
        write()
