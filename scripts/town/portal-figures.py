"""The twelve statues of Porta Férrea (1634) and of the São Pedro doorway, in mm from the soles.
+Z to the front, +X to the viewer's right. Run python scripts/town/portal-figures.py NAME... write

Sizes, poses and folds are read through the cameras of the photographs listed in dossiers/portal-closeups.md.
Worn places are made sense of simply, not copied lump by lump. The backs stand in niches and are a guess.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

a = import_module('aguiar')
s, j = a.s, a.j
oval, cord, spline, unit, ease = s.oval, s.cord, j.spline, j.unit, a.ease
crease, draw, hit, LOOK = a.crease, a.draw, a.hit, a.LOOK


def camera(eye, focal, turn, mid, scale=1.):
    """The place of a whole photograph seen from the soles of one statue. eye in metres in the frame of the portal."""
    p, q, r = turn
    c, n, e, m, g, h = np.cos(p), np.sin(p), np.cos(q), np.sin(q), np.cos(r), np.sin(r)
    t = np.array([[c, 0, n], [0, 1, 0], [-n, 0, c]])@np.array([[1, 0, 0], [0, e, -m], [0, m, e]])@np.array([[g, -h, 0], [h, g, 0], [0, 0, 1]])
    return lambda feet: ([1000*(u-v) for u, v in zip(eye, feet)], focal, mid, t.T.tolist())


# Solved from the widths of the portal, scripts and errors in the dossier.
STREET = camera((4.229, .799, 20.287), 8487.5, (.185, .225, .006), (2652, 3976))  # Ray Swi-hymn, 2020
COURT = camera((-.013, 1.4, 22.366), 6407.1, (.013, .256, -.027), (1824, 2736))  # Joseolgon, 2018
PEDRO = camera((0, 1.6, 15), 3580, (0, 0, 0), (1463, 1692))  # Filpo Cabana, 2015, verticals already straightened


def at(look, px, py, z=0.):
    """The point of a photograph at the depth z."""
    cam, x0, y0, k = look
    eye, focal, mid, turn = LOOK[cam]
    d = np.array([(x0+px/k-mid[0])/focal, -(y0+py/k-mid[1])/focal, -1.])@np.array(turn)
    return np.array(eye)+d*(z-eye[2])/d[2]


def edges(look, rows, k=1.):
    """Horizontal sections from the two outlines of a photograph: y, left, right there, then half depth and middle z."""
    out = []
    for y, l, r, d, z in rows:
        p, q = at(look, l, y, z), at(look, r, y, z)
        out.append(((p[1]+q[1])/2, (p[0]+q[0])/2, z, (q[0]-p[0])/2*k, d))
    return sorted(out)


def pleats(lines, deep, low, high, sharp=.62):
    """Round folds between narrow valleys. lines: angle of a valley at the hem and at the top, 0 in front. deep(h): their height."""
    lines = np.array(sorted(lines), dtype='f')
    def fold(ang, h):
        t = np.clip((h-low)/(high-low), 0, 1)
        v = lines[:, 0]*(1-t)+lines[:, 1]*t
        v = np.concatenate([[v[-1]-360], v, [v[0]+360]])
        i = np.clip(np.searchsorted(v, ang)-1, 0, len(v)-2)
        w = np.maximum(v[i+1]-v[i], 1e-3)
        ridge = np.maximum(0, np.sin(np.pi*np.clip((ang-v[i])/w, 0, 1)))**sharp
        return deep(h)*(ridge*np.minimum(1, w/26)-.55)
    return fold


def wrap(rows, folds=None, hem=None, top=None, span=None, k=8, n=2.2, hollow=0):
    """Cloth about an upright axis. rows: height, middle x, z, half width, half depth. hem, top: heights over the angle.
    span: its two free edges in degrees. hollow: the thickness, if only a sheet."""
    r0 = np.array(rows, dtype='f')
    lo, hi = np.searchsorted(s.coord[1], [r0[0, 0]-k-2, r0[-1, 0]+k+2])
    x, z = s.coord[0][:, None], s.coord[2][None]
    for i in range(lo, hi):
        h = float(s.coord[1][i])
        cx, cz, w, d = s.cubic(r0, np.array([np.clip(h, r0[0, 0], r0[-1, 0])], dtype='f'))[0]
        p, q = (x-cx)/w, (z-cz)/d
        rad = (abs(p)**n+abs(q)**n)**(1/n)
        ang = np.degrees(np.arctan2(p, q))
        r = (rad-1)*min(w, d)*(1 if n < 3 else .9)
        if folds:
            near = abs(r) < 90
            f = np.zeros_like(r)
            f[near] = folds(ang[near], h)
            r = r-f
        if hollow:
            r = np.maximum(r, -r-hollow)
        if hem:
            r = np.maximum(r, hem(ang)-h)
        if top:
            r = np.maximum(r, h-top(ang))
        if span:
            mid, half = (span[0]+span[1])/2, (span[1]-span[0])/2
            r = np.maximum(r, (abs((ang-mid+180) % 360-180)-half)*.0175*np.sqrt(w*d)*np.minimum(rad, 1.3))
        r = np.maximum(r, max(r0[0, 0]-h, h-r0[-1, 0]))
        e = s.field[:, i, :]
        t = np.maximum(0, k-abs(e-r))
        e[:] = np.minimum(e, r)-.25/k*t*t


def line(*pairs):
    """A height over the angle through the given points."""
    q = np.array(sorted(pairs), dtype='f')
    return lambda ang: np.interp(ang, q[:, 0], q[:, 1])


def smooth(rows):
    """The same with rounded turns."""
    q = np.array(sorted(rows), dtype='f')
    return lambda ang: s.cubic(q, np.clip(np.ravel(ang), q[0, 0], q[-1, 0]).astype('f'))[:, 0].reshape(np.shape(ang))


def mesh(limit, passes=2, lens=()):
    """The skin of the grid, thinned. lens: middle, reach and gain of places that keep more of the triangles."""
    if not lens:
        return j.finish(limit, passes)
    for _ in range(passes):
        s.soften()
    s.field[s.field == 0] = .01
    v, f = s.surface()
    s.field = None
    v = v.astype('d')
    for mid, reach, gain in lens:  # swell the face, thin all alike, let it go down again
        u = v-mid
        r = np.linalg.norm(u, axis=1)[:, None]
        v = mid+u*(1+gain*reach*np.tanh(r/reach)/np.maximum(r, 1e-6))
    v, f = v*.01, f.astype('i')
    for agg in (2.5, 5, 7.5):
        if len(f) > limit*1.02:
            v, f = s.simplify(v.astype('f'), f, target_count=limit, agg=agg)
    v = v*100.
    for mid, reach, gain in lens[::-1]:
        u = v-mid
        r = np.linalg.norm(u, axis=1)
        table = np.linspace(0, r.max()+1, 6000)
        back = np.interp(r, table+gain*reach*np.tanh(table/reach), table)
        v = mid+u*(back/np.maximum(r, 1e-6))[:, None]
    edge = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]).astype('i8')*[len(v), 1]
    torn = np.setdiff1d(edge.sum(1), (edge//[len(v), 1]*[1, len(v)]).sum(1)).size
    assert torn < 8, f'{torn} torn edges'
    return v, f


# ---- heads, in mm of a living one, from the chin ----

def head(limit, hair='long', beard=None, end=None, worn=0, bush=0., more=None):
    """A calm face of the early seventeenth century, fuller than a living one. hair: long, short, veil or none.
    beard: full or short. end: how far below the chin the hair goes. worn: times the rain has gone over it.
    more: carves into the head before its skin is taken."""
    w = 24 if more else 0
    s.reset([-128-w, -125, -138-w], [128+w, 272+w, 128+w], 1.9)
    man = bool(beard)
    s.section([(-112, 0, -24, 44, 44), (-50, 0, -21, 42, 44), (-10, 0, -9, 43, 50), (6, 0, 2, 45, 56), (24, 0, 6, 54, 65), (46, 0, 6, 64, 73),
               (76, 0, 4, 72, 80), (110, 0, 0, 75, 88), (150, 0, 0, 77, 94), (188, 0, -3, 74, 92), (216, 0, -6, 61, 76), (236, 0, -8, 39, 48), (247, 0, -9, 10, 13)], 1, 6)
    oval([0, 57, 54], [44, 32, 25], 28)
    oval([0, 14, 57], [24, 17, 16], 22)
    for q in (-1, 1):
        oval([q*41, 90, 54], [27, 23, 25], 28)  # full cheeks
        b = 5 if man else 3.4
        cord([(q*12, 139, 84, b), (q*26, 147, 82.5, b), (q*44, 147, 72, b), (q*59, 138, 55, 2.4)], 20)
        oval([q*31.5, 122, 91], [24, 14, 15], 9, True)
        oval([q*32, 121.5, 62.5], [19, 14, 18.5], 2)  # a full eye between two lids
        cord(spline([(q*13, 118, 74, 2.2), (q*22, 129, 80.5, 3.6), (q*36, 130.5, 79.5, 3.8), (q*52, 121, 66, 2.6)], 3), 2.5)
        cord(spline([(q*13, 117, 74, 1.8), (q*24, 110.5, 78, 2.8), (q*38, 110.5, 77, 2.8), (q*51, 118, 67, 1.8)], 3), 2.5)
        cord(spline([(q*15, 119, 83, 1.4), (q*24, 124.5, 85.5, 1.6), (q*36, 125, 84, 1.6), (q*50, 120, 70, 1.4)], 3), 1.5, True)  # the shadow under the upper lid
    w = 1 if man else .86
    cord(spline([(0, 150, 82, 7*w), (0, 128, 89, 6.6*w), (0, 106, 95.5, 7.4*w), (0, 91, 99, 8.4*w), (0, 83, 93, 6.6*w)], 4), 11)
    for q in (-1, 1):
        oval([q*10*w, 86, 90], [6.4*w, 6, 8], 7)
    oval([0, 62, 62], [34, 24, 20], 16)
    lip = lambda rows: [(q*u, h, z, r) for q, part_ in ((-1, rows[:0:-1]), (1, rows)) for u, h, z, r in part_]
    cord(lip([(0, 61.5, 82, 5.6), (8, 63.5, 81.5, 5.8), (17, 62.5, 76.5, 4.8), (28, 60.5, 66.5, 2.8)]), 3)
    cord(lip([(0, 50, 81, 7), (9, 50.5, 79.5, 6.6), (18, 54, 74, 4.8), (28, 59, 66, 2.6)]), 3)
    cord(lip([(0, 56.4, 90, 2.4), (9, 57.8, 88.2, 2.4), (18, 58.8, 81.5, 2.2), (29, 61.5, 70, 1.8)]), 1.5, True)
    oval([0, 38, 92], [20, 7, 12], 10, True)  # the hollow over the chin
    x, y, z = np.ix_(*s.coord)
    c = np.interp(y, [-8, 16, 45, 75, 110, 216], [-6, 6, 6, 3, 0, -5])
    ang = np.degrees(np.arctan2(abs(x), z-c))
    over = lambda u, lo, hi: ease((u-lo)/(hi-lo))
    if beard:
        full = beard == 'full'
        oval([0, (2 if full else 10), 54], (50 if full else 38, 40 if full else 28, 34), 18)
        edge = np.interp(y, [-60, 0, 28, 48, 62, 76, 98, 124, 150], [0, 0, 0, 10, 36, 50, 62, 70, 76])
        lock = abs(np.sin((x*.8+8*np.sin(y/15))/9.5))**.7
        mask = over(ang-edge, -6, 14)*over(y, -46 if full else -22, -20 if full else 0)*(1-over(y, 112, 142))*(1-over(ang, 86, 104))
        s.field -= (mask*(2.5+7*lock)).astype('f')
        for q in (-1, 1):  # the moustache parts under the nose
            cord(spline([(q*2, 72, 88, 4.4), (q*14, 70, 84, 6.4), (q*28, 60, 74, 6), (q*40, 46, 62, 3.4)], 4), 4)
    if hair != 'none':
        low = end if end is not None else {'long': -110, 'short': 14, 'veil': 40, 'back': -6, 'crop': 52}[hair]
        if hair == 'long' and low < 0:  # a mass of waves behind the neck and over the shoulders
            for q in (-1, 1):
                cord(spline([(q*66, 150, 6, 22), (q*74, 96, -10, 25), (q*68, 40, -22, 26), (q*62, -20, -28, 27), (q*66, max(low+16, -80), -26, 24)], 4), 18)
            oval([0, 55, -74], [66, 120, 42], 24)
        if bush:
            for q in (-1, 1):
                cord(spline([(q*(60+bush*.6), 176, 8, 22), (q*(70+bush), 130, 8, 24), (q*(70+bush), 76, 4, 26), (q*(60+bush*.6), 34, -8, 22)], 4), 16)
        if hair == 'short':
            oval([0, 82, -62], [64, 70, 42], 18)
        if hair == 'crop':
            oval([0, 104, -58], [62, 66, 44], 18)
        if hair == 'back':
            oval([0, 78, -72], [58, 84, 44], 22)
        c2 = np.interp(y, [-120, 40, 110], [-26, -12, 0])
        ang2 = np.degrees(np.arctan2(abs(x), z-c2))
        # Combed from the parting back and down in long waves.
        rim = np.interp(y, [-120, 30, 70, 110, 140, 162, 180, 196, 210, 222], [34, 44, 62, 71, 65, 55, 43, 28, 12, 0])
        wave = 15*np.sin(y/21+.8*np.sign(x))+6*np.sin(y/9.4+ang2/13)
        run = np.abs(np.sin((ang2*1.05+.22*(y-120)*(y > 120)+wave*.6)*np.pi/19))**.6
        if hair == 'back':  # drawn off the brow and the temples, fine waves run to the nape
            rim = np.interp(y, [-120, 30, 80, 118, 146, 170, 190, 206, 220, 232], [58, 70, 82, 88, 82, 70, 55, 38, 18, 0])
            run = np.abs(np.sin((y+.34*ang2-10*np.sin(ang2/13+y/40))*np.pi/24))**.8
        mask = over(ang2-rim, -2, 9)*over(y, low, low+16)*(1-.8*over(y, 226, 250))
        s.field -= (mask*(5+dict(veil=3, back=5, crop=4).get(hair, 8)*run)).astype('f')
    if more:
        more()
    for _ in range(worn):
        s.soften()
    return mesh(limit, 1, [((0, 100, 80), 50, 5.)])


def put(part, scale, chin, yaw=0., nod=0., tilt=0.):
    """A head on its neck. yaw to the viewer's right, nod forward, tilt to the viewer's right, degrees."""
    v, f = part
    y, p, r = np.radians([yaw, nod, -tilt])
    c, n, e, m, g, h = np.cos(y), np.sin(y), np.cos(p), np.sin(p), np.cos(r), np.sin(r)
    t = np.array([[c, 0, n], [0, 1, 0], [-n, 0, c]])@np.array([[1, 0, 0], [0, e, -m], [0, m, e]])@np.array([[g, -h, 0], [h, g, 0], [0, 0, 1]])
    pivot = np.array([0, 0, -20.])
    return ((v-pivot)@t.T+pivot)*scale+np.array(chin, float), f


# ---- hands ----

PALM = [((0, 0, 0), (46, 37, 19)), ((-32, 0, 0), (34, 28, 21))]
FLEX = {  # fingers from the index to the little one, then the thumb: along the arm, across, up from the palm
    'hold': ([[(34, -27, 2, 12), (66, -29, 8, 11), (78, -28, 36, 10.5), (52, -26, 50, 9.5)], [(38, -9, 2, 12.5), (72, -9, 8, 11.5), (84, -9, 38, 11), (56, -8, 54, 9.5)],
              [(36, 10, 2, 12), (68, 10, 8, 11), (80, 9, 36, 10.5), (54, 8, 51, 9)], [(30, 28, 2, 11), (56, 29, 8, 10), (66, 27, 32, 9.5), (46, 24, 44, 8.5)]],
             [(-8, -28, 6, 15), (18, -44, 24, 13), (42, -36, 46, 11.5), (62, -20, 58, 9.5)]),
    'flat': ([[(36, -28, 2, 12), (70, -33, 4, 11), (98, -36, 10, 10), (112, -37, 14, 8.5)], [(38, -9, 2, 12.5), (76, -10, 3, 11.5), (107, -11, 9, 10), (122, -11, 13, 8.5)],
              [(37, 11, 2, 12), (72, 13, 3, 11), (101, 14, 9, 10), (115, 15, 13, 8.5)], [(31, 29, 2, 11), (60, 35, 3, 10), (82, 39, 8, 9), (93, 41, 11, 8)]],
             [(-8, -28, 4, 15), (18, -47, 10, 13), (44, -60, 14, 11), (62, -66, 14, 9)]),
    'point': ([[(38, -27, 2, 12), (74, -29, 0, 11), (106, -30, 2, 10), (126, -30, 5, 8.5)], [(38, -9, 2, 12.5), (72, -9, 12, 11.5), (76, -9, 38, 11), (48, -8, 46, 9.5)],
               [(36, 10, 2, 12), (68, 10, 10, 11), (72, 9, 36, 10.5), (46, 8, 44, 9)], [(30, 28, 2, 11), (55, 29, 8, 10), (60, 27, 30, 9.5), (40, 24, 38, 8.5)]],
              [(-8, -28, 6, 15), (18, -42, 22, 13), (44, -32, 40, 11.5), (64, -16, 46, 9.5)]),
}


def hand(middle, along, up, scale=1., pose='hold', limit=900):
    """middle: of the palm. along: to the knuckles. up: out of the palm. The thumb side follows from the two."""
    fingers, thumb = FLEX[pose]
    return a.grip(middle, along, up, scale, fingers, thumb, PALM, limit)


def grasp(tip, end, t, along, side, scale=1., limit=850, flip=False):
    """A fist closed on a stick, t of the way from tip to end. side: 1 or -1, on which side of it the palm lies. flip: the other arm."""
    a_, b_ = np.array(tip[:3], float), np.array(end[:3], float)
    w = unit(b_-a_)
    q = np.array(along, float)
    q = unit(q-w*(q@w))
    up = np.cross(w, q)*side
    mid = a_+(b_-a_)*t-(q*50+up*29)*scale
    return (other if flip else hand)(mid, q, up, scale=scale, limit=limit)


def mirror(part):
    v, f = part
    return v*[-1, 1, 1], f[:, ::-1]


def other(middle, along, up, **k):
    """The same hand of the other arm."""
    flip = lambda q: (-q[0], q[1], q[2])
    return mirror(hand(flip(middle), flip(along), flip(up), **k))


def heel(middle, along, scale=1.):
    """Where the forearm ends inside the heel of a hand, so that the two are one."""
    return tuple(np.array(middle[:3], float)-unit(np.array(along, float))*56*scale)


def cuff(q0, q1, r, thick):
    """A sleeve turned back: a roll round the arm that goes from q0 to q1."""
    q0, w = np.array(q0[:3], float), unit(np.subtract(q1[:3], q0[:3]))
    u = unit(np.cross(w, [0, 0, 1]))
    v = np.cross(w, u)
    cord([(*(q0+(u*np.cos(o)+v*np.sin(o))*(r+.07*r*np.sin(3*o))), thick) for o in np.linspace(0, 2*np.pi, 22)], 9)


def sway(parts, rows):
    """The body bends a little sideways: height and shift."""
    y, d = np.array(sorted(rows), float).T
    out = []
    for v, f in parts:
        v = np.array(v, float)
        v[:, 0] += s.cubic(np.column_stack([y, d]).astype('f'), np.clip(v[:, 1], y[0], y[-1]).astype('f'))[:, 0]
        out.append((v, f))
    return out


def drape(folds, see, **k):
    """A hanging sheet of cloth, x, y and depth of its folds side by side."""
    return import_module('via-latina').drape(folds, see=see, **k)


def foot(q, yaw, scale=1.):
    return import_module('via-latina').foot(q, yaw, scale)


def child(name, seed):
    """A round head with full cheeks and short curls."""
    v = import_module('via-latina')
    def more():
        for u in (-1, 1):
            oval([u*41, 72, 60], [33, 31, 30], 14)
        oval([0, 30, 62], [30, 20, 24], 16)
        oval([0, 176, 60], [56, 36, 28], 20)
        v.curls(0, 24, seed)
    return v.kept(name, lambda: head(900, 'short', more=more))


def lap(look, space, legs, under, turns, hem, ridges, valleys, limit=(1250, 2700)):
    """The lower half of a seated woman. legs: hip, knee and foot with radii. The dress shows below the hem of the mantle. Its folds
    are laid on the thighs along lines of the photograph, the knees between them stay plain."""
    p = places(look)
    limbs = [[p(*q) for q in leg] for leg in legs]
    s.reset(*space, 5.5)
    rows = edges(look, under)
    wrap(rows, pleats(turns, lambda q: 30, rows[0][0], rows[-1][0]), k=10)
    for _, knee, foot_ in limbs:
        cord([(*(np.array(knee[:3])-[0, 0, 26]), knee[3]-16), (*(np.array(foot_[:3])-[0, 0, 10]), foot_[3])], 60)
    dress = mesh(limit[0], 1)
    s.reset(*space, 5)
    for hip, knee, foot_ in limbs:
        cord([hip, knee], 56)
        cord([knee, (*(.5*np.array(knee[:3])+.5*np.array(foot_[:3])), knee[3]-8), foot_], 46)
    (h0, k0, f0), (h1, k1, f1) = limbs
    mid = lambda a_, b, u=.5: (1-u)*np.array(a_[:3])+u*np.array(b[:3])
    span = np.linalg.norm(np.subtract(k1[:3], k0[:3]))
    oval(mid(h0, h1), (120, 70, 110), 56)
    oval(mid(mid(h0, k0, .7), mid(h1, k1, .7))-[0, 14, 0], (.5*span, 60, 90), 66)
    oval(mid(mid(k0, f0, .4), mid(k1, f1, .4))-[0, 0, 24], (.5*span, 120, 60), 60)
    for lines, k in ((ridges, 1), (valleys, -1)):
        for points, wide, high in lines:
            crease(look, [(x, y, wide*(.65 if i in (0, len(points)-1) else 1.1)) for i, (x, y) in enumerate(points)], k*high)
    line_ = np.array(sorted(p(x, y, 150)[:2] for x, y in hem), 'f')
    x, y, z = np.ix_(*s.coord)
    edge = s.cubic(line_, np.clip(s.coord[0], line_[0, 0], line_[-1, 0]))[:, 0][:, None, None]
    f, g = s.field, edge+5*np.sin(x/17+z/29)-y
    f = np.maximum(f, -f-17-np.maximum(0, y-edge-90)*.6)  # thin near its edge, off the dress
    d = np.maximum(0, 7-abs(f-g))
    s.field = (np.maximum(f, g)+d*d/28).astype('f')
    return [dress, mesh(limit[1], 1)]


# ---- solid things ----

def block(mid, axes, half, bevel=4):
    """A bevelled box. axes: rows of its own right, up and front."""
    m = np.array([unit(np.array(q, float)) for q in axes])
    w, h, d = half
    ring = lambda u, v: [(-u, -v), (u, -v), (u, v), (-u, v)]
    g = np.array([[(*p, z) for p in ring(w-c, h-c)] for z, c in ((-d, bevel), (-d+bevel, 0), (d-bevel, 0), (d, bevel))], float)
    g = np.concatenate([g, g[:, :1]], 1)
    v, f = j.solid([g], [g[0][::-1], g[-1]])
    return v@m+np.array(mid, float), f


def book(mid, axes, w, h, thick):
    """Closed: two boards with the pages drawn in between them. axes: across, along the spine, out of the cover."""
    m = np.array([unit(np.array(q, float)) for q in axes])
    t = 7.
    put_ = lambda z: np.array(mid, float)+m[2]*z
    return s.join([block(put_(thick/2-t/2), axes, (w/2, h/2, t/2), 2), block(put_(-thick/2+t/2), axes, (w/2, h/2, t/2), 2),
                   block(put_(0), axes, (w/2-7, h/2-7, thick/2-t+1), 2)])


# ---- the figures ----
LOOK['law'] = STREET((-3.22, 3.29, .633))
LAW = ('law', 889, 4109, 1)


def places(look):
    """Points of one photograph at the given depth, any radius goes along."""
    return lambda x, y, z=0., *r: (*at(look, x, y, z), *r)


def on(look, x, y, lift, r):
    """A ball lying on the surface seen at a point of the photograph."""
    v = hit(look, x, y)[0]
    return (v[0], v[1], v[2]+lift, r)


def drop(name, y0):
    """The height over the soles of a row of the photograph."""
    return lambda y, x=200, z=0.: float(at(name, x, y, z)[1])


def law():
    """Direito: a tunic over a long pleated skirt, the mantle drawn across the hips. The right forearm is broken off."""
    s.reset([-470, -21, -340], [450, 1500, 420], 7)
    L, p = LAW, places(LAW)
    h = lambda y: float(at(L, 200, y)[1])
    skirt = edges(L, [(757, 97, 279, 175, 0), (735, 105, 276, 168, 0), (690, 115, 277, 160, 0), (640, 121, 290, 158, 0), (590, 126, 306, 160, 5), (540, 130, 316, 162, 8)])
    wrap(skirt, pleats([(-168, -160), (-120, -118), (-84, -80), (-58, -52), (-36, -30), (-12, -8), (8, 7), (32, 28), (52, 50), (80, 82), (124, 120), (160, 160)],
                       lambda q: 34-12*ease(q/500), 0, 520))
    tunic = edges(L, [(645, 116, 298, 172, 4), (600, 120, 312, 176, 6), (550, 124, 322, 180, 10), (500, 127, 322, 182, 12), (450, 138, 316, 172, 12), (400, 158, 300, 142, 8), (355, 172, 262, 112, 4), (320, 166, 272, 118, 6)])
    wrap(tunic, pleats([(-150, -150), (-100, -95), (-62, -50), (-28, -18), (5, 2), (100, 95), (150, 150)], lambda q: 16*(1-ease((q-300)/600)), h(640), h(355)),
         hem=smooth([(-180, h(610)), (-90, h(604)), (-30, h(608)), (20, h(618)), (60, h(630)), (110, h(630)), (180, h(610))]), k=5)
    wrap(edges(L, [(362, 170, 262, 112, 4), (340, 170, 264, 116, 8), (310, 165, 278, 124, 10), (285, 160, 292, 122, 6), (264, 160, 300, 108, 0), (246, 176, 294, 88, -6), (232, 196, 288, 72, -10), (218, 212, 284, 62, -8), (200, 218, 280, 58, -4), (180, 220, 280, 58, 0)]), k=14)
    # The mantle: from the right hip across the front to the left one and round the back.
    over = edges(L, [(650, 112, 312, 190, 0), (600, 116, 318, 196, 4), (550, 122, 327, 200, 8), (500, 126, 328, 204, 12), (450, 132, 324, 198, 14), (400, 150, 312, 166, 12), (350, 164, 280, 130, 6)])
    wrap(over, pleats([(-150, -150), (-100, -100), (70, 80), (120, 120), (150, 150)], lambda q: 14, h(640), h(360)),
         hem=smooth([(-180, h(560)), (-120, h(420)), (-80, h(385)), (-52, h(440)), (-20, h(512)), (10, h(560)), (40, h(603)), (65, h(630)), (110, h(632)), (180, h(560))]),
         top=smooth([(-180, h(380)), (-60, h(372)), (-20, h(380)), (20, h(430)), (60, h(440)), (100, h(400)), (180, h(380))]), k=5)
    # The cloak behind, from the shoulders over both arms.
    wrap(edges(L, [(610, 124, 300, 150, -70), (560, 118, 312, 156, -70), (500, 108, 322, 160, -66), (440, 100, 334, 160, -60), (380, 104, 340, 156, -56), (320, 118, 336, 146, -52), (275, 134, 318, 122, -46), (245, 168, 298, 94, -36), (226, 192, 296, 78, -30), (212, 204, 290, 66, -26)]),
         pleats([(-160, -170), (-120, -135), (-95, -110), (100, 110), (130, 140), (165, 170)], lambda q: 22, h(610), h(240)),
         hem=line((-180, h(585)), (180, h(585))), span=(88, 268), k=8)
    # Right arm: the broken forearm looks out of a sleeve that opens like a funnel.
    cord(spline([p(168, 276, -10, 60), p(150, 294, 0, 62), p(138, 316, 16, 60)], 5), 18)
    oval(p(130, 338, 40), (76, 142, 92), 34, axes=np.array([[1, .06, 0], [-.06, .97, .2], [0, -.2, .98]]))
    oval(p(120, 358, 126), (52, 82, 66), 10, True, axes=np.array([[1, .06, 0], [-.06, .94, .34], [0, -.34, .94]]))
    cord([p(130, 322, 20, 46), p(118, 320, 110, 45), p(113, 317, 230, 43)], 8)
    sl, (x, y, z) = s.box(np.array(p(112, 316, 236)), np.array([90, 90, 74]))
    s.field[sl] = np.maximum(s.field[sl], z-196+.25*(x-p(112, 316)[0])+.12*(y-p(112, 316)[1]))  # the break
    # Left arm bent up, its wide sleeve hangs from the forearm.
    cord(spline([p(296, 278, -4, 58), p(322, 326, 10, 58), p(338, 384, 40, 56), p(334, 392, 90, 50), p(330, 362, 140, 40), p(328, 340, 158, 33)], 5), 14)
    oval(p(335, 398, 58), (50, 142, 46), 26)
    oval(p(322, 350, 122), (34, 50, 44), 14, True)
    for pts, high in [  # the roll of the mantle, then the long pulls of it from the right hip to the left knee
            ([(190, 366, 20), (200, 410, 26), (236, 450, 28), (286, 482, 26), (316, 474, 18)], 27), ([(224, 372, 16), (232, 404, 18), (262, 436, 20), (306, 452, 14)], 20),
            ([(208, 380, 8), (216, 408, 9), (246, 440, 9), (300, 464, 8)], -15), ([(192, 408, 9), (228, 452, 10), (280, 490, 10), (316, 492, 9)], -18),
            ([(170, 446, 18), (206, 502, 20), (248, 566, 22), (302, 622, 18)], 20), ([(200, 440, 16), (236, 492, 20), (276, 536, 20), (316, 548, 14)], 15),
            ([(188, 452, 11), (222, 500, 13), (262, 556, 14), (308, 592, 11)], -14), ([(226, 460, 10), (258, 502, 12), (300, 520, 10)], -11),
            ([(238, 368, 14), (248, 404, 15), (268, 428, 11)], -12), ([(272, 376, 13), (278, 416, 14), (294, 438, 10)], 13), ([(288, 380, 9), (292, 424, 9)], -12),
            ([(178, 351, 7), (214, 355, 7), (254, 351, 7)], -14), ([(184, 330, 14), (198, 296, 20), (200, 264, 16)], 9), ([(262, 330, 14), (270, 296, 18), (278, 266, 14)], 11), ([(222, 340, 12), (226, 300, 14)], -5),
            ([(152, 470, 14), (146, 530, 17), (134, 596, 14)], 12), ([(170, 506, 13), (172, 556, 15), (164, 600, 12)], -9), ([(188, 530, 13), (196, 572, 14), (196, 606, 12)], 8),
            ([(140, 280, 11), (154, 316, 14), (154, 372, 11)], 13), ([(132, 278, 8), (144, 320, 10), (142, 384, 8)], -13), ([(160, 292, 9), (167, 330, 11), (160, 376, 9)], -12),
            ([(326, 356, 10), (332, 408, 12), (338, 452, 9)], -15), ([(346, 344, 10), (350, 400, 13), (344, 448, 10)], 12), ([(316, 350, 10), (320, 400, 12), (330, 446, 10)], 10)]:
        crease(L, pts, high)
    for y in (205, 216, 227):  # three strings at the throat
        draw(L, [(q, y-.011*(q-250)**2+8, 9) for q in range(218, 284, 8)], 3, 3)
    cloth = mesh(7750)
    face = put(head(4300, 'back', worn=1), 1.17, p(251, 193, 14), -19, 2, 4)
    n = unit(np.array([.62, .74, .1]))
    lid = book(p(292, 322, 150), [np.cross(n, [-.2, .1, 1]), n, [-.2, .1, 1]], 92, 268, 58)
    grip = hand(p(330, 318, 178), (-.5, .75, -.1), (-.5, -.2, -.8), scale=1.2, limit=800)
    # The mantle hangs behind the forearm, down to the knee.
    hang = drape([[(114, 332, 4), (100, 390, 0), (97, 440, 4), (105, 516, -24), (118, 604, -48)], [(119, 332, 20), (111, 390, 30), (110, 446, 34), (117, 522, 4), (125, 612, -30)], [(130, 332, 24), (128, 390, 40), (128, 446, 42), (129, 506, 18), (131, 588, -26)], [(144, 332, 20), (149, 390, 36), (147, 436, 34), (137, 498, 6), (136, 572, -34)]],
                 p, n=16, k=7, deep=.55, cap=40, thick=15, seed=6)
    return [cloth, face, lid, grip, hang]


LOOK['medicine'] = STREET((3.32, 3.3, .633))
MEDICINE = ('medicine', 3586, 4049, 1)


def medicine():
    """Medicina: long curls, a short gown with full sleeves over a long robe that is open in front. Both hands are lost."""
    s.reset([-450, -21, -340], [450, 1600, 400], 7)
    L, p = MEDICINE, places(MEDICINE)
    h = lambda y: float(at(L, 220, y)[1])
    base = [(790, 128, 330, 180, 0), (740, 132, 324, 172, 0), (690, 134, 320, 162, 0), (620, 134, 320, 158, 0), (560, 136, 320, 158, 4), (500, 140, 320, 160, 6)]
    wrap(edges(L, base), pleats([(-160, -160), (-110, -110), (-70, -70), (-40, -38), (-14, -16), (120, 120), (160, 160)], lambda q: 18, 0, 640), k=6, hem=line((-180, 0), (180, 0)))
    front = [(y, l, r+2, d+13, z) for y, l, r, d, z in base]
    wrap(edges(L, front), pleats([(-12, -20), (22, 14), (50, 44), (78, 80), (112, 112), (150, 150)], lambda q: 26-8*ease(q/500), 0, 640), span=(-13, 178), k=6, hem=line((-180, 0), (180, 0)))
    gown = [(565, 118, 333, 200, 4), (530, 122, 331, 199, 6), (490, 128, 327, 194, 10), (440, 140, 320, 180, 14), (390, 152, 310, 162, 14), (345, 162, 302, 144, 12), (305, 160, 308, 146, 10), (260, 156, 312, 142, 6), (225, 156, 308, 126, 0), (204, 168, 296, 104, -4), (188, 188, 276, 80, -6), (174, 203, 254, 52, -8), (150, 207, 249, 46, -6)]
    wrap(edges(L, gown), pleats([(-165, -170), (-120, -120), (-86, -80), (-52, -40), (-24, -14), (2, 6), (30, 24), (60, 46), (92, 84), (130, 124), (165, 168)], lambda q: 26*(1-ease((q-560)/560)), h(565), h(300)),
         hem=smooth([(-180, h(556)), (-60, h(545)), (-10, h(541)), (8, h(552)), (60, h(556)), (180, h(556))]), k=6)
    # The cloak, seen to his right and behind.
    wrap(edges(L, [(700, 118, 318, 150, -64), (650, 100, 324, 160, -66), (580, 94, 328, 166, -66), (500, 92, 332, 166, -64), (420, 96, 334, 160, -58), (340, 104, 332, 150, -52), (270, 118, 324, 134, -44), (222, 144, 312, 112, -36), (196, 172, 292, 84, -30)]),
         pleats([(-165, -170), (-130, -140), (-102, -115), (104, 112), (134, 142), (168, 172)], lambda q: 22, h(700), h(200)),
         hem=line((-180, h(690)), (-110, h(690)), (-84, h(655)), (180, h(690))), span=(94, 278), k=8)
    # A heavy cape over the shoulders and both arms, crumpled in big folds. The hands are under it.
    cape = [(404, 122, 332, 150, 6), (372, 100, 345, 186, 14), (338, 95, 352, 192, 18), (300, 96, 358, 188, 18), (262, 101, 350, 176, 14), (232, 113, 334, 158, 8), (211, 133, 314, 134, 0), (196, 156, 297, 106, -4), (184, 178, 281, 84, -6), (172, 192, 268, 66, -4)]
    wrap(edges(L, cape), pleats([(-166, -168), (-132, -128), (-104, -96), (-80, -66), (-56, -44), (52, 40), (78, 62), (102, 94), (130, 126), (164, 166)], lambda q: 34*(1-.72*ease((q-h(330))/230)), h(404), h(172), .7),
         hem=smooth([(-180, h(370)), (-110, h(366)), (-84, h(372)), (-58, h(392)), (-30, h(384)), (-4, h(398)), (24, h(386)), (50, h(390)), (78, h(368)), (110, h(364)), (180, h(370))]), k=9)
    for pts, high in [
            ([(146, 204, 11), (166, 246, 16), (204, 274, 18), (250, 262, 15), (290, 216, 11)], 20), ([(158, 212, 9), (186, 250, 11), (222, 258, 11), (262, 236, 9)], -15), ([(148, 236, 10), (180, 286, 13), (226, 300, 13), (270, 280, 10)], -19),
            ([(114, 252, 12), (140, 300, 17), (188, 334, 20), (246, 338, 17), (292, 306, 12)], 24), ([(328, 236, 12), (316, 290, 17), (276, 346, 19), (222, 378, 18), (172, 374, 13)], 21), ([(106, 280, 10), (138, 330, 13), (186, 362, 14), (238, 358, 11)], -21),
            ([(314, 246, 9), (296, 292, 12), (262, 322, 12), (232, 324, 9)], -15), ([(342, 270, 10), (330, 326, 13), (292, 372, 13), (252, 392, 10)], -19), ([(100, 312, 11), (126, 352, 15), (164, 384, 13)], 16), ([(118, 344, 9), (150, 384, 10), (184, 394, 8)], -12),
            ([(166, 420, 14), (160, 470, 16), (150, 530, 14)], 10), ([(196, 416, 12), (192, 470, 14), (186, 532, 12)], -11), ([(236, 414, 13), (240, 470, 15), (244, 530, 13)], 10), ([(268, 414, 12), (274, 470, 14), (278, 530, 12)], -11)]:
        crease(L, pts, high)
    cloth = mesh(7600)
    # What hangs from under the cape at either side.
    left = drape([[(318, 356, 84), (319, 420, 84), (318, 484, 74)], [(329, 352, 92), (332, 420, 102), (330, 498, 94)], [(341, 352, 54), (344, 420, 64), (342, 500, 58)], [(346, 352, 6), (346, 420, 12), (344, 492, 6)]], p, n=12, k=7, deep=.3, cap=18, thick=14, seed=3)
    right = drape([[(96, 356, 0), (92, 420, 6), (84, 464, 4), (92, 520, -16), (94, 600, -36), (102, 652, -44)], [(106, 356, 60), (102, 420, 66), (92, 468, 50), (102, 524, 24), (104, 604, 2), (112, 668, -10)],
                   [(122, 366, 96), (120, 424, 94), (110, 480, 72), (116, 540, 44), (118, 616, 22), (126, 690, 6)]], p, n=16, k=7, deep=.55, cap=36, thick=14, seed=5)
    return [cloth, put(head(4500, 'long', end=-84), 1.2, p(223, 149, 18), -2, 6, -3), left, right]


LOOK['theology'] = COURT((-3.09, 3.535, .633))
THEOLOGY = ('theology', 507, 3171, 1)


def bird(owl=False, limit=1500):
    """The bird at the foot of a statue, in mm from its own claws, its chest to the front."""
    s.reset([-104, -4, -90], [104, 300, 110], 3.4)
    oval([0, 118, 0], [62, 84, 54], 10, axes=np.array([[1, 0, 0], [0, .97, .24], [0, -.24, .97]]))
    if owl:
        oval([0, 82, 8], [60, 66, 48], 16)
    oval([0, 214, 14], [47 if owl else 36, 42 if owl else 40, 40], 22)
    for q in (-1, 1):
        cord(spline([(q*54, 176, -4, 18), (q*66, 126, -8, 24), (q*60, 66, -16, 18), (q*44, 26, -24, 8)], 5), 7)  # the wings
        cord(spline([(q*24, 62, 30, 25), (q*27, 34, 40, 17), (q*27, 14, 46, 10)], 4), 10)
        for d in (-13, 0, 13):
            cord([(q*27+d*.4, 13, 46, 8), (q*27+d, 7, 66, 7)], 4)
        if owl:
            oval([q*19, 218, 46], [15, 15, 9], 3)
            oval([q*19, 218, 55], [6, 6, 5], 1.5, True)
            cord([(q*6, 232, 44, 5), (q*26, 240, 34, 6), (q*38, 246, 20, 5)], 5)
        else:
            cord([(q*8, 224, 46, 5), (q*24, 226, 34, 5)], 5)
    cord([(0, 214, 48, 9), (0, 200, 60, 7), (0, 188, 60, 3)] if owl else [(0, 214, 46, 13), (0, 208, 68, 10), (0, 194, 78, 5), (0, 186, 76, 2.5)], 5)
    x, y, z = np.ix_(*s.coord)
    rows = np.sin(y/8.2+.9*np.cos(x/9.5))*np.clip((190-y)/40, 0, 1)*np.clip((y-50)/40, 0, 1)
    s.field -= (2.2*rows).astype('f')
    return mesh(limit, 1)


def stand(part, scale, feet, yaw=0.):
    v, f = part
    c, n = np.cos(np.radians(yaw)), np.sin(np.radians(yaw))
    return v@np.array([[c, 0, n], [0, 1, 0], [-n, 0, c]]).T*scale+np.array(feet, float), f


def theology():
    """Teologia: the hand with the raised finger, the book on the left arm, a surplice with an embroidered hem and a cope. An eagle at the foot, half gone."""
    s.reset([-440, -21, -340], [440, 1360, 400], 7)
    L, p = THEOLOGY, places(THEOLOGY)
    h = lambda y: float(at(L, 515, y)[1])
    skirt = edges(L, [(607, 458, 554, 150, 0), (590, 460, 552, 146, 0), (550, 462, 550, 138, 0), (510, 464, 552, 136, 2), (470, 466, 556, 138, 4), (430, 468, 556, 138, 6)])
    wrap(skirt, pleats([(-165, -165), (-120, -120), (-82, -80), (-55, -52), (-33, -30), (-8, -6), (22, 18), (50, 46), (84, 84), (125, 125), (165, 165)], lambda q: 34-10*ease(q/500), 0, 600))
    alb = edges(L, [(490, 458, 566, 172, 4), (474, 460, 565, 172, 6), (440, 462, 563, 166, 8), (400, 466, 559, 156, 10), (365, 472, 554, 144, 10), (340, 479, 549, 128, 8), (322, 484, 546, 116, 6), (305, 485, 550, 120, 8), (282, 484, 558, 128, 8), (264, 482, 566, 122, 2), (252, 486, 566, 100, -6), (243, 502, 560, 80, -10), (234, 516, 552, 62, -6), (218, 519, 549, 56, 0)])
    wrap(alb, pleats([(-160, -160), (-112, -108), (-74, -60), (-40, -26), (-14, -8), (18, 10), (46, 30), (78, 62), (115, 110), (160, 160)], lambda q: 15*(1-ease((q-430)/500)), h(490), h(322)),
         hem=smooth([(-180, h(477)), (-60, h(480)), (0, h(478)), (60, h(474)), (180, h(477))]), k=6)
    # The cope: closed at the throat, thrown back over both arms, down to the feet behind.
    wrap(edges(L, [(604, 452, 574, 130, -70), (560, 446, 584, 140, -70), (500, 438, 594, 150, -68), (440, 430, 602, 158, -64), (390, 424, 608, 160, -58), (340, 424, 610, 156, -50), (300, 430, 602, 144, -44), (272, 446, 590, 124, -36), (254, 470, 578, 96, -28), (242, 492, 566, 76, -22)]),
         pleats([(-165, -170), (-135, -142), (-108, -118), (-88, -96), (88, 96), (112, 120), (138, 146), (168, 172)], lambda q: 26, h(604), h(242)), span=(80, 280), k=8)
    wrap(edges(L, [(290, 470, 588, 138, 2), (272, 472, 586, 140, 2), (260, 476, 582, 132, -2), (250, 484, 576, 112, -8), (241, 498, 564, 88, -12), (234, 510, 556, 70, -10)]),
         hem=smooth([(-180, h(276)), (-100, h(280)), (-50, h(276)), (0, h(270)), (50, h(276)), (100, h(280)), (180, h(276))]), k=9)
    # Right arm: raised from the elbow.
    cord(spline([p(486, 264, 0, 60), p(462, 280, 16, 58), p(441, 290, 44, 56), p(437, 272, 88, 48), p(437, 252, 118, 40)], 5), 14)
    cord([p(437, 256, 112, 30), p(438, 232, 140, 25)], 6)
    cord(spline([p(446, 300, 20, 44), p(452, 320, -6, 40), p(442, 350, -30, 44), p(440, 400, -46, 44), p(446, 470, -56, 38), p(456, 560, -60, 34), p(460, 600, -60, 30)], 5), 18)
    # Left arm: bent under the book, the cope hangs over it.
    cord(spline([p(572, 268, -4, 60), p(596, 304, 6, 58), p(604, 344, 34, 54), p(592, 366, 84, 46), p(576, 376, 124, 38)], 5), 14)
    cord(spline([p(602, 356, 30, 50), p(596, 392, 10, 48), p(588, 430, -10, 42), p(584, 476, -20, 34)], 5), 18)
    cord(spline([p(584, 384, 60, 34), p(572, 408, 54, 32), p(566, 440, 40, 26), p(568, 480, 24, 18)], 5), 14)
    cord(spline([p(530, 342, 128, 22), p(546, 356, 142, 30), p(566, 362, 142, 28)], 5), 10)  # cloth gathered under the book
    for y, k, r in ((455, 5, 9), (462, 4, 8)):  # the embroidered border
        draw(L, [(q, y+.0016*(q-512)**2, r) for q in range(464, 566, 6)], 3, 0)
    for i in range(9):
        q = 469+i*10.6
        draw(L, [(q, 473, 6), (q+3, 466, 7), (q+7, 467, 7), (q+7, 472, 6)], 2, 0)
    for pts, high in [
            ([(486, 318, 8), (515, 321, 8), (546, 317, 8)], -13), ([(486, 331, 8), (512, 334, 8), (544, 330, 8)], -11),
            ([(500, 266, 12), (510, 290, 14), (514, 312, 10)], 8), ([(520, 262, 10), (528, 288, 12), (532, 312, 9)], -8), ([(536, 262, 11), (542, 288, 13), (540, 312, 9)], 9),
            ([(430, 268, 13), (446, 276, 15), (460, 268, 11)], 11), ([(428, 280, 10), (446, 290, 12), (464, 282, 10)], -10),
            ([(596, 300, 14), (584, 330, 16), (590, 356, 12)], 12), ([(610, 330, 11), (600, 370, 12), (590, 392, 10)], -11), ([(560, 388, 13), (540, 398, 14), (520, 392, 10)], 9)]:
        crease(L, pts, high)
    cloth = mesh(7300)
    face = put(head(4200, 'crop', worn=1), 1.05, p(533, 229, 16), -4, 2, 0)
    n = unit(np.array([.3, 1, -.12]))
    out = np.array([-.94, .29, .24])
    lid = book(p(560, 318, 172), [np.cross(n, out), n, out], 150, 240, 58)
    right = other(p(439, 218, 156), (.02, 1, .1), (.75, .02, .65), scale=1.02, pose='point', limit=850)
    left = hand(p(575, 372, 150), (-.8, .12, .58), (.25, .93, .2), scale=1.05, limit=750)
    eagle = stand(bird(), 1.16, p(568, 603, 60), -28)
    return [cloth, face, lid, right, left, eagle]


LOOK['canons'] = COURT((3.08, 3.52, .633))
CANONS = ('canons', 2380, 3171, 1)


def ring(rows, mid, turn=20, waved=None):
    """A turned solid about an upright axis: radius and height of its profile."""
    g = np.array([[(r*np.sin(q), y, r*np.cos(q)) for q in np.linspace(0, 2*np.pi, turn+1)] for r, y in rows], float)
    v, f = j.solid([g], [g[0][::-1], g[-1]])
    return v+np.array(mid, float), f


def tiara(mid, scale=1.):
    """The three crowns of the pope, one above the other, under a small dome."""
    out = [ring([(96, 0), (98, 6), (98, 22), (94, 28), (92, 82), (84, 104), (80, 150), (74, 184), (60, 206), (40, 224), (14, 236), (13, 246), (15, 254), (8, 262)], (0, 0, 0), 20)]
    for y, r, n in ((26, 98, 10), (98, 91, 9), (160, 81, 8)):
        for i in range(n):
            q = 2*np.pi*(i+.5)/n
            e = np.array([np.sin(q), 0, np.cos(q)])
            w = np.array([e[2], 0, -e[0]])
            out.append(j.slab(np.array([(-17, 0), (17, 0), (13, 20), (18, 34), (0, 50), (-18, 34), (-13, 20)], float), 0, 6, 2))
            v, f = out[-1]
            out[-1] = (v[:, :1]*w+v[:, 1:2]*[0, 1, 0]+v[:, 2:]*e+e*(r-2)+[0, y, 0], f)
    v, f = s.join(out)
    return v*scale+np.array(mid, float), f


def canons():
    """Cânones: the tiara on a tray, a girdled tunic blown over the belt, the end of it carried up to the left hand."""
    s.reset([-420, -21, -340], [470, 1360, 400], 7)
    L, p = CANONS, places(CANONS)
    h = lambda y: float(at(L, 470, y)[1])
    skirt = edges(L, [(562, 418, 531, 150, 0), (540, 419, 531, 146, 0), (500, 420, 534, 142, 0), (450, 421, 538, 146, 4), (400, 424, 540, 150, 6), (350, 429, 538, 146, 8), (310, 433, 520, 130, 8), (292, 434, 502, 114, 6)])
    wrap(skirt, pleats([(-165, -165), (-120, -120), (-80, -76), (-48, -44), (-16, -14), (10, 12), (28, 32), (46, 50), (66, 68), (92, 92), (125, 125), (165, 165)], lambda q: 36-8*ease(q/500), 0, 960))
    over = edges(L, [(490, 412, 520, 164, 4), (460, 416, 522, 164, 6), (420, 420, 524, 164, 8), (380, 424, 524, 162, 10), (340, 428, 520, 152, 10), (310, 431, 510, 136, 8), (290, 434, 502, 120, 6)])
    wrap(over, pleats([(-165, -165), (-120, -120), (-84, -80), (-50, -40), (150, 150)], lambda q: 15, h(490), h(300)),
         hem=smooth([(-180, h(470)), (-90, h(484)), (-50, h(480)), (-15, h(474)), (12, h(458)), (30, h(420)), (44, h(350)), (60, h(312)), (110, h(330)), (180, h(470))]), k=6)
    blouse = edges(L, [(366, 433, 497, 170, 12), (350, 429, 500, 176, 14), (330, 429, 501, 166, 14), (310, 431, 501, 142, 10), (292, 434, 500, 116, 6), (279, 435, 498, 112, 6), (262, 434, 499, 120, 8), (240, 430, 499, 124, 6), (222, 428, 494, 112, -2), (210, 436, 486, 86, -8), (200, 444, 472, 54, -8), (184, 446, 470, 44, -6)])
    wrap(blouse, pleats([(-150, -150), (-90, -86), (-56, -44), (-30, -22), (-8, -6), (14, 10), (36, 28), (62, 50), (98, 92), (150, 150)], lambda q: 17*(1-ease((q-720)/260)), h(366), h(290)),
         hem=smooth([(-180, h(330)), (-90, h(322)), (-52, h(338)), (-22, h(354)), (0, h(360)), (26, h(355)), (54, h(338)), (90, h(318)), (180, h(330))]), k=6)
    # The cloak behind, wide on the side of the tray.
    wrap(edges(L, [(500, 408, 552, 130, -66), (470, 406, 566, 142, -66), (430, 410, 574, 150, -64), (380, 416, 572, 152, -60), (330, 420, 562, 146, -54), (290, 420, 546, 136, -48), (255, 420, 524, 122, -42), (228, 422, 504, 102, -34), (212, 434, 490, 82, -28)]),
         pleats([(-165, -170), (-132, -140), (-104, -112), (96, 104), (122, 132), (150, 160)], lambda q: 28, h(500), h(212)),
         hem=line((-180, h(486)), (-100, h(492)), (100, h(462)), (130, h(470)), (180, h(486))), span=(82, 276), k=8)
    # Right arm bent sharply up, the wide sleeve has slid down to the elbow.
    cord(spline([p(430, 230, -6, 56), p(412, 256, 10, 54), p(396, 282, 40, 48), p(389, 280, 84, 40), p(389, 262, 110, 34)], 5), 14)
    cord([p(389, 276, 90, 34), p(390, 236, 134, 28), p(392, 226, 142, 27)], 6)
    cord(spline([p(384, 262, 66, 22), p(380, 296, 56, 24), p(388, 322, 58, 22), p(400, 326, 60, 20), p(410, 300, 44, 24), p(410, 268, 40, 22)], 5), 10)
    cord(spline([p(404, 312, 30, 26), p(414, 336, 14, 14)], 4), 12)
    # Left arm: out from the shoulder, the palm under the tray, the mantle hangs from it.
    cord(spline([p(492, 230, -8, 56), p(524, 268, -4, 54), p(552, 306, 20, 50), p(552, 318, 74, 42), p(546, 316, 112, 32)], 5), 14)
    cord(spline([p(556, 322, 10, 44), p(560, 370, 0, 46), p(562, 420, -10, 42), p(554, 464, -20, 24)], 5), 18)
    cord(spline([p(534, 326, 60, 28), p(534, 370, 50, 28), p(536, 420, 34, 26), p(532, 470, 24, 22)], 5), 16)
    for pts, high in [
            ([(434, 279, 8), (464, 282, 8), (500, 278, 8)], -14), ([(434, 292, 8), (464, 296, 8), (498, 291, 8)], -12),
            ([(446, 398, 16), (474, 380, 20), (496, 352, 18), (508, 322, 14)], 17), ([(440, 424, 14), (474, 402, 18), (500, 366, 16), (513, 330, 12)], -10), ([(430, 446, 16), (470, 426, 20), (500, 396, 18), (516, 352, 13)], 14),
            ([(430, 400, 15), (424, 440, 18), (422, 474, 14)], 11), ([(438, 420, 12), (434, 450, 14), (434, 476, 11)], -9),
            ([(440, 236, 14), (452, 256, 16), (456, 274, 11)], 9), ([(464, 230, 11), (468, 254, 13), (468, 274, 10)], -8), ([(488, 236, 13), (482, 256, 15), (476, 274, 10)], 9),
            ([(438, 214, 10), (460, 220, 11), (484, 214, 10)], 8), ([(566, 350, 14), (556, 390, 15), (560, 440, 12)], 11), ([(574, 380, 11), (568, 420, 12), (564, 456, 10)], -11)]:
        crease(L, pts, high)
    cloth = mesh(7600)
    face = put(head(3700, 'long', end=8, worn=1, bush=8), 1.06, p(457, 183, 14), 3, 3, 0)
    c = np.array(p(516, 288, 140))
    tray = ring([(140, -22), (156, -18), (162, -8), (160, 16), (150, 24), (138, 20)], c, 28)
    crowns = tiara(c+[2, 18, 0], 1.12)
    left = hand(p(536, 306, 146), (-.72, .45, .5), (-.2, .9, .35), scale=1.05, pose='flat', limit=700)
    right = other(p(398, 206, 156), (.35, .9, .3), (.85, -.35, .35), scale=1.1, limit=850)
    return [cloth, face, tray, crowns, left, right]


def rod(a_, b_, rows, turn=12):
    """A turned stick: radius and distance from a_ on the way to b_."""
    a_, b_ = np.array(a_[:3], float), np.array(b_[:3], float)
    w = unit(b_-a_)
    u = unit(np.cross(w, [0, 0, 1]))
    v, f = ring(rows, (0, 0, 0), turn)
    return v[:, :1]*u+v[:, 1:2]*w+v[:, 2:]*np.cross(u, w)+a_, f


def hoop(r, w, thick, axes=None, mid=(0, 0, 0), turn=24):
    """A flat band closed into a circle, w wide along its axis."""
    rows = [(r, -w/2), (r, w/2), (r-thick, w/2), (r-thick, -w/2), (r, -w/2)]
    g = np.array([[(q*np.sin(o), y, q*np.cos(o)) for o in np.linspace(0, 2*np.pi, turn+1)] for q, y in rows], float)
    v, f = j.solid([g])
    if axes is not None:
        v = v@np.array(axes, float)
    return v+np.array(mid, float), f


def crown(r, y, high, n, kind, ratio=1.1):
    """A band and its points, in mm of the head it sits on. kind: ball or leaf."""
    out = [hoop(r, 26, 9, turn=24), hoop(r+3, 7, 6, mid=(0, -10, 0), turn=24)]
    for i in range(n):
        q = 2*np.pi*i/n+(0 if n % 2 else np.pi/n)
        e = np.array([np.sin(q), 0, np.cos(q)])
        w = np.array([e[2], 0, -e[0]])
        g = np.pi*r/n
        if kind == 'ball':
            poly = [(-g, 0), (g, 0), (g*.3, high*.5), (4, high*.8), (-4, high*.8), (-g*.3, high*.5)]
            out.append(ring([(1, -10), (7, -7), (10, 0), (7, 7), (1, 10)], e*(r-3)+[0, high*.9+10, 0], 8))
        else:
            poly = [(-g*.55, 0), (g*.55, 0), (g*.4, high*.3), (g*.72, high*.6), (g*.4, high*.74), (0, high), (-g*.4, high*.74), (-g*.72, high*.6), (-g*.4, high*.3)]
        v, f = j.slab(np.array(poly, float), 0, 4.5, 1.5)
        out.append((v[:, :1]*w+(v[:, 1:2]+9)*[0, 1, 0]+v[:, 2:]*e+e*(r-4)+e*(v[:, 1:2]*.1), f))
    v, f = s.join(out)
    return v*[1/ratio**.5, 1, ratio**.5]+[0, y, -8], f


def leg(rows, k=16):
    """A leg: height, middle x, z, half width, half depth."""
    rows = sorted(rows)
    y, x, z, w, d = rows[0]
    s.section([(26, x, z, w*.95, d*.95)]+rows, 1, k)


def shoe(x, z, out, length=150, k=14):
    """The foot of a king. x, z: the ankle. out: how far it turns, degrees to the viewer's right."""
    c, n = np.cos(np.radians(out)), np.sin(np.radians(out))
    g = lambda u, y, v, r: (x+u*c+v*n, y, z-u*n+v*c, r)
    cord([g(0, 44, -20, 42), g(0, 36, 30, 42), g(0, 26, length*.62, 38), g(3, 16, length*.92, 26)], k)
    sl, xyz = s.box(np.array([x, -30, z]), np.array([260, 34, 260]))
    s.field[sl] = np.maximum(s.field[sl], -xyz[1]+0*xyz[0])


LOOK['dinis'] = STREET((.09, 8.61, .847))
DINIS = ('dinis', 2262, 1992, 1)


def dinis():
    """Dom Dinis: crowned, the sceptre slanting from his raised right hand to the hip, slashed breeches, a cloak on the left shoulder."""
    s.reset([-430, -21, -330], [420, 1520, 420], 7)
    L, p = DINIS, places(DINIS)
    h = lambda y: float(at(L, 190, y)[1])
    # The cloak: off the left shoulder and down behind to the ground.
    wrap(edges(L, [(684, 116, 276, 110, -84), (640, 108, 292, 130, -86), (580, 106, 302, 142, -88), (520, 98, 307, 150, -84), (460, 104, 312, 152, -76), (400, 118, 317, 152, -66), (330, 128, 317, 146, -56), (270, 130, 310, 128, -44), (232, 136, 290, 104, -34), (212, 154, 262, 78, -28)]),
         pleats([(-165, -170), (-135, -140), (-108, -112), (-84, -88), (88, 92), (112, 118), (136, 144), (160, 166)], lambda q: 34-10*ease((q-300)/900), 0, h(212)), span=(74, 276), k=8)
    legs = ((150, 26, [(440, 143, 27), (478, 143, 26), (505, 143, 24.5), (532, 145, 21), (554, 146, 20), (572, 148, 23), (598, 149, 24.5), (622, 149, 21), (648, 150, 16.5), (668, 150, 15.5)], -16),
            (225, 6, [(420, 214, 31), (455, 212, 30), (482, 211, 28.5), (508, 213, 25), (534, 217, 20.5), (556, 219, 21), (584, 222, 24.5), (608, 222, 22), (634, 224, 18), (656, 225, 16.5)], 16))
    for x, z, rows, turn in legs:
        leg([(h(y), p(m, y, z)[0], z-(14 if 560 < y < 625 else 6), w*2.33, w*2.4) for y, m, w in rows])
        shoe(p(x, 670, z)[0], z-14, turn, 150)
    for (_, z, rows, _), top, turns in ((legs[0], 562, ((632, 5), (643, -6), (654, 4))), (legs[1], 548, ((618, -5), (631, 6), (643, -4)))):  # boots: a turned edge below the knee, soft wrinkles at the ankle
        q = np.array(rows)
        ring_ = lambda y: (np.interp(y, q[:, 0], q[:, 1]), np.interp(y, q[:, 0], q[:, 2])*2.33)
        for y, lean, thick, off in ((top, 0, 9, 1), (top+9, 0, 7, -2)):
            x0, r = ring_(y)
            cord([(p(x0, y, z)[0]+(r+off)*np.sin(o), h(y)-6*np.cos(o), z-8+(r*1.03+off)*np.cos(o), thick) for o in np.linspace(0, 2*np.pi, 25)], 5)
        for y, lean in turns:
            x0, r = ring_(y)
            cord([(p(x0, y, z)[0]+(r-3)*np.sin(o), h(y)-lean*2.2*np.sin(o)-7*np.cos(o), z-6+(r*1.03-3)*np.cos(o), 7) for o in np.linspace(-2.3, 2.3, 19)], 9)
    # Breeches: two short puffs that open like bells round the thighs, a strip along the edge.
    for u, rows, low in ((-1, ((364, 146, 21, 74), (384, 140, 27, 90), (412, 136, 34, 100), (440, 137, 36, 104), (478, 142, 40, 106)), ((-180, 462), (-60, 468), (0, 474), (60, 472), (180, 462))),
                         (1, ((352, 212, 28, 84), (378, 212, 34, 98), (406, 218, 40, 106), (434, 224, 44, 110), (474, 230, 49, 110)), ((-180, 458), (-60, 458), (0, 447), (50, 452), (100, 470), (180, 462)))):
        z = 12 if u < 0 else 6
        rows = sorted((h(y), p(x, y, z)[0], z, w*2.33, d) for y, x, w, d in rows)
        top = rows[-1][0]
        wrap(rows, pleats([(d, d) for d in range(-168, 180, 24)], lambda q: 5+13*ease((h(436)-q)/60), rows[0][0], top, .6), k=9, hem=smooth([(d, p(200, y, 96*np.cos(np.radians(d)))[1]) for d, y in low]))
    oval(p(178, 384, 66), (46, 74, 40), 26)
    # Doublet with a point at the belly and a short skirt.
    torso = edges(L, [(384, 142, 240, 126, 8), (366, 146, 234, 122, 8), (350, 148, 232, 118, 8), (330, 144, 240, 122, 10), (300, 138, 250, 132, 12), (265, 134, 254, 134, 8), (238, 134, 258, 118, 0), (222, 144, 248, 96, -8), (208, 158, 228, 70, -8), (196, 164, 220, 56, -4), (186, 168, 214, 48, 0)])
    wrap(torso, hem=smooth([(-180, h(376)), (-60, h(370)), (0, h(382)), (60, h(370)), (180, h(376))]), k=8)
    # Right arm: down from the shoulder and up again, the wrist runs into the fist on the sceptre.
    top, end = p(74, 140, 196), p(148, 380, 142)
    n = np.linalg.norm(np.subtract(top, end))
    way = unit(np.subtract(end, top))
    reach = np.array([.05, .5, 1.])
    reach = unit(reach-way*(reach@way))
    fist = np.array(top)+way*n*.3-reach*52-np.cross(way, reach)*-1*30
    wrist = heel(fist, reach, 1.04)
    elbow = p(80, 338, 62)
    low = .72*np.array(wrist)+.28*np.array(elbow)-[4, 0, 6]
    cord(spline([p(142, 238, -6, 58), p(112, 282, 4, 56), p(88, 328, 26, 53), (*elbow, 48)], 5), 14)
    cord(spline([(*elbow, 48), (*(.45*np.array(wrist)+.55*np.array(elbow)), 43), (*low, 36), (*wrist, 27)], 5), 12)
    cuff(low, wrist, 34, 12)
    # Left arm: a full sleeve under the cloak, the fist on the belt.
    cord(spline([p(250, 236, -6, 60), p(284, 262, 4, 62), p(296, 304, 24, 56), p(284, 318, 76, 48), p(262, 324, 122, 38)], 5), 14)
    cord(spline([p(258, 216, 6, 26), p(290, 236, 26, 30), p(308, 284, 40, 30), p(312, 340, 20, 30), p(306, 420, -10, 28), p(300, 500, -40, 24)], 5), 14)
    cord([p(282, 292, 76, 16), p(290, 314, 90, 17), p(282, 334, 96, 16)], 6)
    for x in (150, 214):  # the chain and its cross
        draw(L, [(x+(176-x)*u**.9, 226+86*u, 8) for u in np.linspace(0, 1, 14)], 6, 4)
    for pts, high in [
            ([(140, 330, 8), (190, 344, 9), (246, 368, 9), (290, 396, 8)], 15), ([(196, 236, 6), (190, 280, 7), (184, 330, 6)], -8),
            ([(256, 246, 12), (276, 262, 15), (300, 258, 12)], 13), ([(254, 266, 10), (278, 282, 12), (302, 276, 10)], -12), ([(258, 288, 12), (282, 300, 14), (302, 294, 11)], 11),
            ([(66, 306, 11), (80, 316, 13), (94, 308, 10)], 9), ([(102, 402, 8), (132, 396, 10), (164, 390, 8)], -15), ([(100, 420, 8), (134, 413, 10), (168, 407, 8)], -15), ([(100, 438, 8), (134, 431, 10), (170, 427, 8)], -13), ([(186, 384, 8), (216, 388, 10), (248, 381, 8)], -15),
            ([(182, 402, 8), (220, 401, 10), (258, 406, 8)], -15), ([(180, 420, 8), (222, 415, 10), (264, 422, 8)], -13), ([(262, 218, 12), (284, 244, 14), (298, 286, 12)], 10), ([(256, 232, 10), (274, 258, 12), (284, 290, 10)], -11), ([(292, 232, 10), (306, 262, 12), (308, 300, 10)], -9),
            ([(298, 420, 14), (294, 500, 17), (284, 600, 15)], 14), ([(280, 470, 12), (276, 550, 15), (262, 640, 13)], -14), ([(262, 480, 13), (258, 560, 15), (250, 640, 13)], 13)]:
        crease(L, pts, high)
    cloth = mesh(7600)
    face = put(s.join([head(4100, 'short', 'full'), crown(83, 205, 46, 8, 'leaf')]), 1.13, p(190, 171, 16), -10, 2, 0)
    c = np.array(p(175, 322, 150))
    cross = s.join([block(c+[0, -4, 0], np.eye(3), (8, 34, 8), 3), block(c+[0, 4, 0], np.eye(3), (28, 8, 8), 3)])
    stick = rod(end, top, [(8, -14), (24, -8), (30, 6), (24, 20), (18, 28), (18, n*.5), (22, n*.52), (18, n*.54), (17, n-90), (24, n-84), (24, n-74), (17, n-66), (30, n-44), (33, n-26), (24, n-6), (10, n+4), (10, n+10), (4, n+16)], 12)
    right = other(fist, reach, np.cross(way, reach)*-1, scale=1.04, limit=850)
    left = hand(p(238, 342, 150), (-.88, -.42, .2), (-.25, .1, -.96), scale=1.12, limit=850)
    return [cloth, face, cross, stick, right, left]


LOOK['joao'] = COURT((-.02, 8.745, .847))
JOAO = ('joao', 1360, 1650, 1)


def joao():
    """Dom João III: a short cape with a clasp, breastplate and sash, the palm raised, sceptre and long sword on his left."""
    s.reset([-440, -21, -340], [470, 1500, 420], 7)
    L, p = JOAO, places(JOAO)
    h = lambda y: float(at(L, 510, y)[1])
    wrap(edges(L, [(596, 478, 566, 104, -84), (560, 474, 584, 126, -86), (520, 464, 594, 140, -86), (470, 450, 601, 150, -80), (420, 446, 604, 152, -70), (370, 446, 604, 148, -60), (320, 452, 602, 142, -50), (285, 456, 588, 128, -42), (262, 462, 570, 108, -34), (248, 476, 552, 82, -26)]),
         pleats([(-165, -170), (-135, -140), (-108, -112), (-84, -88), (88, 92), (112, 118), (136, 144), (160, 166)], lambda q: 34-10*ease((q-300)/900), 0, h(248)), span=(76, 280), k=8)
    for z, rows, turn in ((36, [(440, 493, 17.5), (470, 494, 16.5), (488, 493, 15.5), (500, 491, 17.5), (516, 493, 15), (535, 495, 14.5), (560, 493, 11), (580, 492, 9.5)], -26),
                          (2, [(440, 546, 17.5), (470, 545, 17), (492, 544, 16), (505, 544, 17), (530, 544, 15.5), (555, 546, 12), (580, 548, 10)], 14)):
        leg([(h(y), p(m, y, z)[0], z-8, w*4, w*4.05) for y, m, w in rows])
        shoe(p(rows[-1][1], 580, z)[0], z-12, turn, 150)
    # Greaves with a cap on the knee.
    for x, y, z in ((491, 498, 78), (545, 502, 44)):
        oval(p(x, y, z-12), (44, 50, 34), 14)
        oval(p(x, y, z+14), (22, 30, 14), 5)
    for x, z, y0 in ((493, 44, 520), (545, 10, 522)):
        cord([p(x-14, y0, z, 6), p(x, y0+4, z+58, 6), p(x+14, y0, z, 6)], 4)
    # A skirt of broad tabs over the breeches.
    skirt = edges(L, [(452, 456, 566, 158, 6), (436, 455, 567, 166, 8), (416, 460, 564, 156, 8), (396, 468, 558, 138, 8), (376, 476, 550, 122, 6)])
    wrap(skirt, pleats([(d, d*.92) for d in (-150, -120, -92, -66, -43, -21, 0, 21, 43, 66, 92, 120, 150, 180)], lambda q: 22, h(452), h(376), .36), k=6)
    torso = edges(L, [(384, 474, 550, 124, 6), (366, 478, 545, 120, 8), (346, 479, 543, 122, 10), (322, 474, 548, 132, 14), (296, 470, 552, 136, 12), (272, 472, 550, 122, 4), (256, 482, 540, 92, -4), (246, 490, 530, 66, -6), (236, 494, 524, 50, -2)])
    wrap(torso, k=8, n=2.05)
    # The cape: open from the clasp down.
    cape = edges(L, [(312, 456, 564, 158, 2), (294, 456, 566, 156, 0), (276, 460, 566, 144, -4), (260, 468, 558, 116, -10), (249, 480, 544, 90, -10), (240, 488, 534, 70, -8)])
    wrap(cape, pleats([(-150, -150), (-110, -100), (-76, -64), (76, 62), (112, 100), (150, 150)], lambda q: 14, h(312), h(240)),
         hem=smooth([(-180, h(312)), (-90, h(306)), (-52, h(296)), (-30, h(284)), (-9, h(268)), (0, h(264)), (12, h(274)), (32, h(290)), (56, h(300)), (100, h(310)), (180, h(312))]), k=6)
    cord(spline([p(480, 246, 40, 20), p(494, 252, 76, 20), p(511, 256, 88, 19), p(528, 252, 76, 20), p(542, 245, 36, 20)], 5), 10)  # its rolled collar
    # The sash, tied at his right hip.
    cord(spline([p(450, 372, 40, 26), p(464, 382, 96, 26), p(492, 380, 138, 26), p(516, 368, 146, 22), p(530, 356, 140, 16)], 5), 9)
    cord(spline([p(446, 384, 40, 24), p(466, 396, 104, 26), p(494, 392, 146, 24), p(520, 380, 150, 19), p(534, 362, 144, 13)], 5), 7)
    cord(spline([p(448, 380, 30, 30), p(450, 410, 10, 34), p(452, 452, -20, 32), p(456, 500, -44, 26), p(468, 540, -60, 18)], 5), 16)
    # Right arm bent up, the palm to the people.
    cord(spline([p(468, 280, 0, 58), p(446, 312, 14, 58), p(436, 332, 50, 54), p(442, 324, 98, 44), p(450, 308, 128, 33)], 5), 14)
    # Left arm comes forward out of the cape to the sceptre.
    cord(spline([p(556, 284, 0, 60), p(578, 316, 14, 56), p(584, 346, 46, 50), p(572, 350, 96, 42), p(562, 348, 128, 35)], 5), 14)
    for pts, high in [
            ([(456, 378, 5), (480, 388, 6), (514, 376, 5)], -10), ([(452, 392, 5), (482, 400, 6), (516, 386, 5)], -9),
            ([(546, 388, 6), (566, 402, 7), (592, 422, 6)], 13), ([(428, 318, 11), (440, 328, 13), (456, 320, 10)], 10), ([(426, 334, 10), (438, 344, 11), (452, 338, 9)], -8),
            ([(592, 400, 14), (596, 440, 16), (594, 480, 13)], 13), ([(580, 420, 12), (582, 460, 14), (580, 500, 12)], -12), ([(560, 460, 13), (564, 510, 15), (560, 560, 12)], 12)]:
        crease(L, pts, high)
    draw(L, [(x, y, 8) for x, y in ((511, 284), (513, 300), (516, 318), (519, 336), (522, 352))], 7, 2)  # the ridge of the breastplate
    for row in (((483, 300), (492, 316), (504, 331), (517, 344), (528, 352)), ((540, 306), (538, 324), (534, 340), (528, 352))):
        draw(L, [(x, y, 10) for x, y in row], 3, 4)
    cloth = mesh(7200)
    face = put(s.join([head(3900, 'short', 'full'), crown(82, 206, 44, 8, 'ball')]), 1.14, p(507, 236, 16), -4, 4, 0)
    clasp = rod(p(511, 266, 134), p(511, 266, 166), [(22, -6), (32, 0), (32, 14), (26, 20), (14, 20), (12, 26), (4, 28)], 14)
    top, end = p(583, 219, 176), p(531, 398, 176)
    n = np.linalg.norm(np.subtract(top, end))
    stick = rod(end, top, [(8, -4), (22, 6), (26, 20), (18, 38), (16, 50), (26, 62), (26, 72), (17, 84), (18, n*.4), (30, n*.42), (34, n*.47), (30, n*.52), (18, n*.55), (16, n*.7), (26, n*.72), (26, n*.75), (17, n*.77), (30, n*.8), (22, n*.84), (32, n*.88), (36, n*.92), (26, n*.96), (9, n+2)], 12)
    a0, a1 = p(589, 298, 84), p(578, 597, 118)
    n = np.linalg.norm(np.subtract(a0, a1))
    sword = rod(a0, a1, [(6, -4), (18, 4), (14, 14), (30, 26), (34, 50), (30, 74), (15, 88), (17, 120), (17, 190), (15, 236), (26, 244), (26, 262)], 10)
    way = unit(np.subtract(a1, a0))
    side = unit(np.cross(way, [0, .1, 1]))
    q = np.array(a0[:3])+way*268
    guard = block(q, [side, way, np.cross(side, way)], (66, 13, 15), 5)
    blade = block(q+way*(n-268)/2, [side, way, np.cross(side, way)], (25, (n-268)/2, 13), 7)
    right = other(p(455, 296, 144), (-.05, .97, .22), (.25, -.2, .95), scale=.98, pose='flat', limit=750)
    left = grasp(top, end, .68, (-.85, .2, .5), 1, 1.12, 750)
    return [cloth, face, clasp, stick, sword, guard, blade, right, left]


def sphere(mid, r, tilt=18):
    """An armillary sphere: hoops about one axis, open between them."""
    out = []
    c, n = np.cos(np.radians(tilt)), np.sin(np.radians(tilt))
    lean = np.array([[c, n, 0], [-n, c, 0], [0, 0, 1.]])
    for q in (0, 60, 120):  # the meridians
        e = np.radians(q)
        out.append(hoop(r, 11, 8, turn=18, axes=np.array([[np.cos(e), 0, np.sin(e)], [np.sin(e), 0, -np.cos(e)], [0, 1, 0]])@lean))
    for y, w in ((-.62, 9), (0, 20), (.62, 9)):
        out.append(hoop(r*(1-y*y)**.5+1.5, w, 8, turn=18, axes=lean, mid=np.array([0, y*r, 0])@lean))
    v, f = s.join(out)
    return v+np.array(mid, float), f


def owl(feet, yaw, scale=.86):
    """The owl of Minerva on a closed book."""
    x, y, z = feet
    c, n = np.cos(np.radians(yaw)), np.sin(np.radians(yaw))
    return [stand(bird(True, 1000), scale, (x, y+42, z), yaw), book((x, y+21, z), [(c, 0, -n), (n, 0, c), (0, 1, 0)], 176, 150, 42)]


LOOK['university'] = STREET((.03, 12.53, .756))
UNIVERSITY = ('university', 2291, 671, 1)


def university():
    """The crowned University over the street: the book on her right palm, the armillary sphere in the left hand, an owl at her foot."""
    s.reset([-420, -21, -330], [440, 1660, 420], 7)
    L, p = UNIVERSITY, places(UNIVERSITY)
    h = lambda y: float(at(L, 180, y)[1])
    g = lambda y: float(at(L, 180, y, 110)[1])
    skirt = edges(L, [(650, 98, 258, 172, 0), (586, 98, 258, 168, 0), (560, 100, 258, 162, 0), (520, 102, 261, 157, 0), (470, 104, 263, 153, 0), (420, 101, 264, 150, 2), (370, 103, 263, 150, 4), (330, 106, 258, 146, 6), (300, 112, 246, 140, 6), (275, 120, 224, 126, 6), (252, 126, 206, 110, 6)])
    wrap(skirt, pleats([(-160, -160), (-115, -110), (-76, -70), (-46, -36), (-12, -8), (10, 8), (30, 24), (54, 44), (86, 84), (122, 118), (160, 160)], lambda q: 36-16*ease((q-200)/700), 0, h(252)), hem=line((-180, 0), (180, 0)))
    wrap(edges(L, [(262, 125, 206, 114, 6), (252, 125, 208, 114, 6), (236, 126, 222, 124, 10), (216, 128, 236, 128, 6), (200, 130, 246, 112, -2), (187, 138, 242, 88, -8), (177, 152, 224, 58, -10), (160, 156, 210, 49, -8), (150, 156, 208, 48, -8)]),
         pleats([(-90, -80), (-40, -24), (-12, -6), (14, 8), (40, 26), (90, 80)], lambda q: 9*(1-ease((q-h(240))/110)), h(262), h(186)), k=8)
    oval(p(162, 224, 84), (46, 42, 32), 30)
    oval(p(203, 223, 82), (44, 42, 32), 30)
    # The cloak lies on the left shoulder and hangs down the back.
    wrap(edges(L, [(560, 116, 262, 120, -78), (500, 104, 278, 136, -78), (440, 96, 288, 146, -74), (380, 96, 294, 150, -66), (320, 104, 294, 146, -56), (265, 112, 286, 130, -46), (225, 122, 272, 108, -38), (196, 132, 254, 82, -30)]),
         pleats([(-165, -170), (-132, -142), (-104, -114), (100, 104), (126, 134), (150, 158)], lambda q: 28, h(560), h(196)), span=(84, 272), k=8)
    # Left arm: the sleeve ends in a broad hem, a second fall of cloth under it.
    wrap(edges(L, [(480, 256, 290, 96, -26), (440, 254, 292, 104, -16), (400, 253, 294, 106, -6), (360, 254, 293, 98, 4), (330, 256, 292, 80, 0)]), pleats([(-120, -120), (-34, -26), (30, 20), (130, 130)], lambda q: 15, h(480), h(330)), k=14,
         hem=smooth([(-180, h(470)), (-60, h(440)), (0, h(436)), (60, h(424)), (180, h(470))]))
    wrap(edges(L, [(384, 252, 300, 98, 12), (340, 254, 300, 98, 16), (290, 256, 297, 92, 16), (245, 250, 292, 88, 8), (212, 240, 280, 78, -2), (192, 232, 262, 54, -8)]), pleats([(-130, -130), (-50, -40), (0, -4), (50, 36), (120, 120)], lambda q: 15, h(384), h(192)), k=10,
         hem=smooth([(-180, h(366)), (-60, h(366)), (0, h(371)), (60, h(384)), (180, h(376))]))
    cord(spline([p(276, 292, 40, 58), p(264, 284, 92, 48), p(246, 264, 132, 38), p(238, 256, 150, 31)], 5), 14)
    # The bell of the sleeve hangs open under the forearm.
    wrap(edges(L, [(344, 172, 236, 54, 108), (322, 176, 240, 56, 108), (296, 192, 250, 54, 110), (272, 212, 262, 46, 114), (254, 230, 262, 28, 122)]), k=12,
         hem=smooth([(-180, g(332)), (-90, g(322)), (-30, g(334)), (20, g(340)), (90, g(338)), (180, g(332))]))
    cord(spline([p(258, 300, 96, 40), p(250, 344, 90, 34), p(248, 386, 70, 26), p(247, 412, 56, 12)], 5), 14)
    # Right arm: the wide sleeve down to its hem, the forearm straight up under the book.
    cord(spline([p(138, 212, -6, 54), p(116, 262, 0, 56), p(97, 322, 8, 54), p(90, 362, 22, 50)], 5), 16)
    wrap(edges(L, [(414, 71, 99, 60, 14), (380, 70, 101, 66, 24), (344, 71, 104, 62, 44), (312, 75, 103, 46, 58)]), pleats([(-130, -130), (-60, -50), (-10, -8), (40, 30), (110, 110)], lambda q: 13, h(414), h(312)), k=8)
    cord(spline([p(82, 400, 0, 40), p(86, 440, -26, 38), p(92, 474, -40, 20)], 5), 10)
    cord([p(88, 340, 56, 34), p(90, 300, 62, 30), p(93, 284, 62, 28)], 5)
    cord([p(80, 313, 64, 10), p(90, 316, 104, 10), p(102, 312, 64, 10)], 5)
    for pts, high in [
            ([(148, 262, 14), (140, 330, 18), (136, 420, 20), (132, 520, 17)], 12), ([(178, 330, 12), (176, 420, 16), (172, 540, 14)], 10),
            ([(204, 340, 12), (206, 420, 16), (206, 500, 14)], 12), ([(126, 318, 9), (142, 346, 11), (160, 372, 10)], 12), ([(170, 304, 9), (168, 336, 10), (164, 372, 9)], 11),
            ([(284, 236, 14), (274, 290, 16), (264, 350, 14)], 13), ([(290, 280, 12), (288, 330, 14), (284, 366, 12)], -11),
            ]:
        crease(L, pts, high)
    draw(L, [(x, 250-.0006*(x-166)**2, 11) for x in range(127, 205, 6)], 4, 5)  # the girdle and its cord
    draw(L, [(126, 316, 8), (136, 334, 8), (150, 352, 8), (161, 364, 8)], 3, 4)
    cord([on(L, 161, 366, 4, 12), on(L, 163, 378, 6, 13), on(L, 164, 388, 4, 6)], 4)
    cord([p(112, 578, 120, 24), p(118, 578, 176, 24), p(121, 578, 204, 15)], 8)
    cloth = mesh(6000)
    face = put(s.join([head(4000, 'long', end=-104), crown(84, 206, 70, 7, 'leaf')]), 1.06, p(170, 149, 14), -9, 0, 2)
    up = np.array([0, 1., 0])
    one = unit(np.array([.42, .04, .9]))
    lid = book(p(91, 232, 128), [one, np.cross(one, up)*-1, up], 188, 160, 40)
    palm = other(p(94, 265, 74), (.04, .22, .97), (0, .97, -.22), scale=1.04, pose='flat', limit=600)
    top, end = p(238, 135, 178), p(212, 268, 168)
    n = np.linalg.norm(np.subtract(top, end))
    stick = rod(end, top, [(8, -6), (24, 2), (28, 14), (22, 28), (20, n*.42), (24, n*.5), (21, n*.56), (26, n*.66), (38, n*.75), (44, n*.8), (30, n*.83), (9, n*.86), (9, n+66), (15, n+74), (15, n+86), (4, n+94)], 12)
    left = grasp(top, end, .76, (-.75, .1, .65), 1, 1.04, 650)
    return [cloth, face, lid, palm, stick, left, sphere(top, 70), *owl(p(228, 578, 124), 6)]


LOOK['wisdom'] = COURT((.0, 12.75, .756))
WISDOM = ('wisdom', 1360, 740, 1)


def wisdom():
    """The crowned Wisdom over the court: the book on her right hand against the breast, the sphere on the left, a tasselled girdle, the owl."""
    s.reset([-420, -21, -330], [420, 1640, 420], 7)
    L, p = WISDOM, places(WISDOM)
    h = lambda y: float(at(L, 490, y)[1])
    skirt = edges(L, [(530, 440, 546, 176, 0), (486, 440, 546, 172, 0), (460, 439, 546, 166, 0), (430, 438, 547, 160, 0), (390, 437, 548, 156, 0), (350, 438, 548, 154, 2), (310, 440, 545, 150, 6), (280, 445, 534, 142, 8), (255, 450, 520, 126, 8), (236, 455, 512, 112, 6)])
    wrap(skirt, pleats([(-160, -160), (-115, -110), (-76, -70), (-30, -34), (2, -14), (18, 10), (36, 28), (58, 46), (90, 86), (125, 120), (160, 160)], lambda q: 38-16*ease((q-200)/700), 0, h(236)), hem=line((-180, 0), (180, 0)))
    wrap(edges(L, [(246, 454, 512, 116, 6), (237, 454, 512, 114, 6), (222, 452, 516, 124, 10), (206, 448, 522, 128, 6), (192, 444, 526, 112, -2), (180, 446, 522, 88, -8), (170, 454, 508, 60, -10), (156, 460, 500, 50, -8), (142, 460, 499, 48, -8)]),
         pleats([(-90, -80), (-40, -24), (-12, -6), (14, 8), (40, 26), (90, 80)], lambda q: 9*(1-ease((q-h(228))/110)), h(246), h(180)), k=8)
    oval(p(468, 206, 86), (46, 42, 32), 30)
    oval(p(500, 206, 86), (44, 42, 32), 30)
    # The girdle lets the tunic fall over in a rounded flap.
    wrap(edges(L, [(316, 452, 516, 178, 14), (290, 452, 516, 182, 14), (262, 454, 512, 160, 14), (240, 456, 510, 122, 8)]), pleats([(-60, -50), (-14, -10), (16, 12), (60, 50)], lambda q: 9, h(314), h(240)), k=4,
         hem=smooth([(-180, h(250)), (-60, h(268)), (-34, h(294)), (-8, h(312)), (14, h(312)), (36, h(298)), (58, h(262)), (180, h(250))]))
    wrap(edges(L, [(478, 442, 548, 122, -80), (420, 430, 556, 138, -80), (360, 418, 564, 148, -76), (310, 414, 568, 150, -66), (260, 418, 566, 142, -54), (222, 426, 558, 124, -44), (194, 434, 544, 100, -36), (174, 446, 528, 74, -28)]),
         pleats([(-165, -170), (-132, -142), (-104, -114), (100, 104), (126, 134), (150, 158)], lambda q: 28, h(478), h(174)), span=(84, 276), k=8)
    # Left arm: cloak with its hem, the forearm up to the staff.
    wrap(edges(L, [(342, 548, 578, 92, 10), (300, 546, 577, 92, 14), (260, 540, 573, 88, 12), (225, 530, 566, 82, 4), (198, 520, 554, 70, -4), (180, 512, 538, 50, -8)]), pleats([(-130, -130), (-50, -40), (0, -4), (50, 36), (120, 120)], lambda q: 15, h(342), h(180)), k=10,
         hem=smooth([(-180, h(336)), (-40, h(341)), (30, h(339)), (90, h(334)), (180, h(334))]))
    cord(spline([p(560, 268, 40, 50), p(556, 268, 96, 44), p(552, 256, 128, 36), p(550, 248, 140, 30)], 5), 12)
    cord(spline([p(552, 270, 112, 34), p(548, 290, 106, 34), p(542, 318, 90, 28), p(541, 350, 72, 20), p(541, 362, 66, 10)], 5), 10)
    cord(spline([p(562, 330, 0, 46), p(560, 370, -20, 42), p(556, 400, -40, 26)], 5), 12)
    # Right arm bent across to the breast, the cloak hangs from it.
    cord(spline([p(452, 192, -4, 54), p(432, 218, 0, 54), p(414, 248, 24, 52), p(412, 252, 70, 46), p(422, 236, 112, 37), p(430, 226, 130, 31)], 5), 14)
    wrap(edges(L, [(364, 402, 430, 58, 4), (330, 401, 430, 66, 10), (290, 400, 430, 70, 20), (256, 400, 432, 64, 26)]), pleats([(-130, -130), (-40, -34), (28, 20), (120, 120)], lambda q: 12, h(364), h(256)), k=16)
    for pts, high in [
            ([(568, 230, 10), (566, 280, 12), (566, 326, 11)], 12), ([(556, 240, 9), (556, 290, 10), (558, 330, 9)], -10),
            ]:
        crease(L, pts, high)
    draw(L, [(x, 238-.0008*(x-483)**2, 11) for x in range(456, 511, 5)], 4, 5)
    draw(L, [(466, 284, 8), (472, 296, 8), (479, 308, 8), (483, 322, 8)], 3, 4)
    cord([on(L, 483, 324, 4, 12), on(L, 484, 332, 6, 13), on(L, 484, 340, 4, 6)], 4)
    cord([p(462, 478, 122, 24), p(464, 478, 180, 24), p(466, 478, 206, 15)], 8)
    cloth = mesh(5800)
    face = put(s.join([head(4000, 'long', end=-104), crown(84, 208, 50, 9, 'ball')]), 1.07, p(478, 139, 14), 8, 2, 0)
    up = unit(np.array([.1, 1., -.06]))
    one = unit(np.cross(up, np.cross(np.array([.8, 0, .6]), up)))
    lid = book(p(434, 212, 128), [one, np.cross(up, one), up], 188, 190, 40)
    palm = other(p(434, 226, 116), (.55, .3, .78), (-.1, .97, -.3), scale=1.04, pose='flat', limit=600)
    top, end = p(538, 145, 170), p(543, 252, 168)
    n = np.linalg.norm(np.subtract(top, end))
    stick = rod(end, top, [(8, -6), (24, 2), (28, 14), (22, 28), (20, n*.42), (24, n*.5), (21, n*.56), (26, n*.66), (38, n*.72), (42, n*.76), (30, n*.79), (9, n*.82), (9, n+76), (15, n+84), (15, n+96), (4, n+104)], 12)
    left = grasp(top, end, .8, (-.75, .1, .65), 1, 1.04, 650)
    return [cloth, face, lid, palm, stick, left, sphere(top, 80), *owl(p(540, 478, 124), 6)]


def rock(rows, k=10):
    """An uneven base: height, half width and depth."""
    s.section([(y, x, z, w, d) for y, x, z, w, d in rows], 1, k)


LOOK['support-left'] = PEDRO((-1.41, 1.177, .56))
LOOK['support-right'] = PEDRO((1.41, 1.177, .56))
LEFT, RIGHT = ('support-left', 900, 1130, 1), ('support-right', 900, 1130, 1)


def abacus(mid, w=205, d=196):
    """The cushion that a caryatid carries."""
    x, y, z = mid
    return ring([(w*.66, -92), (w*.88, -72), (w, -32), (w*1.01, 0), (w, 34), (w*.97, 54), (w*.82, 62), (w*.8, 74)], (x, y, z), 24)


def support_left():
    """The caryatid left of the São Pedro door: head to the door, the left arm up to the cushion, the right one gathers the mantle at the hip."""
    s.reset([-330, -4, -300], [500, 2470, 340], 7.5)
    L, p = LEFT, places(LEFT)
    h = lambda y: float(at(L, 220, y)[1])
    rock([(-20, *p(226, 640)[::2], 172, 150), (10, *p(226, 640)[::2], 170, 150), (80, *p(226, 640)[::2], 158, 146), (130, *p(226, 640)[::2], 120, 120)])
    under = edges(L, [(640, 184, 264, 160, 0), (612, 184, 267, 156, 0), (570, 184, 270, 146, 0), (520, 184, 274, 140, 0), (470, 184, 279, 140, 4), (420, 184, 282, 144, 6), (370, 180, 285, 146, 6), (330, 180, 288, 138, 6)])
    wrap(under, pleats([(-150, -150), (-100, -100), (-66, -62), (-40, -38), (-18, -10), (8, 14), (30, 30), (56, 50), (88, 88), (125, 125), (160, 160)], lambda q: 34-10*ease(q/900), h(640), h(330)),
         hem=smooth([(-180, h(636)), (-60, h(640)), (0, h(628)), (40, h(622)), (80, h(636)), (180, h(636))]))
    cord(spline([p(240, 400, 40, 80), p(232, 448, 92, 74), p(223, 494, 122, 64), p(224, 550, 96, 55), p(227, 618, 66, 44)], 5), 30)  # the free leg under the cloth
    over = edges(L, [(548, 182, 280, 160, 4), (500, 180, 284, 166, 6), (450, 179, 286, 172, 8), (410, 178, 287, 178, 10), (370, 177, 290, 180, 12), (335, 177, 298, 172, 12), (310, 178, 302, 154, 10), (290, 184, 296, 132, 8)])
    wrap(over, pleats([(-160, -160), (-120, -120), (-88, -84), (-60, -50), (120, 120), (150, 150)], lambda q: 20, h(548), h(290)), k=6,
         hem=smooth([(-180, h(500)), (-110, h(546)), (-80, h(540)), (-56, h(516)), (-36, h(486)), (-18, h(444)), (0, h(428)), (22, h(434)), (46, h(462)), (76, h(486)), (110, h(490)), (180, h(500))]))
    # The mantle hangs from the right hand across the belly to the left hip.
    wrap(edges(L, [(414, 184, 288, 182, 12), (385, 178, 292, 186, 14), (350, 178, 299, 182, 14), (320, 180, 304, 166, 14), (297, 190, 302, 146, 12), (284, 198, 288, 130, 10)]), k=9,
         hem=smooth([(-180, h(360)), (-90, h(345)), (-60, h(360)), (-30, h(388)), (0, h(412)), (28, h(408)), (56, h(376)), (90, h(350)), (180, h(360))]))
    # The shirt with its deep collar, belted under the breast.
    wrap(edges(L, [(300, 196, 268, 118, 6), (284, 194, 266, 116, 6), (268, 190, 266, 122, 8), (244, 180, 268, 132, 10), (222, 172, 268, 134, 6), (204, 172, 262, 118, -2), (190, 184, 248, 84, -8), (180, 194, 232, 58, -8), (164, 196, 226, 54, -6), (150, 198, 224, 52, -6)]),
         pleats([(-90, -80), (-46, -30), (-16, -8), (14, 10), (44, 30), (90, 80)], lambda q: 14*(1-ease((q-h(262))/130)), h(300), h(190)), k=10)
    oval(p(194, 226, 104), (56, 54, 42), 26)
    oval(p(246, 224, 104), (54, 54, 42), 26)
    # The cloak behind.
    wrap(edges(L, [(560, 186, 284, 110, -96), (480, 178, 296, 130, -96), (400, 172, 304, 142, -90), (320, 168, 306, 146, -78), (260, 166, 296, 134, -60), (216, 166, 276, 108, -44), (192, 178, 256, 78, -34)]),
         pleats([(-165, -170), (-132, -142), (-104, -114), (100, 104), (126, 134), (150, 158)], lambda q: 28, h(560), h(192)), span=(84, 274), k=8)
    cord(spline([p(262, 214, 20, 30), p(280, 246, 44, 34), p(297, 282, 50, 36), p(300, 316, 60, 34), p(284, 340, 90, 26)], 5), 14)
    cord(spline([p(266, 226, 60, 20), p(272, 262, 84, 24), p(276, 298, 110, 24)], 5), 12)
    # Left arm up: a full sleeve to the elbow, a tight one to the hand on the cushion.
    cord(spline([p(254, 204, -4, 66), p(278, 182, 0, 70), p(300, 160, 6, 68), p(318, 142, 10, 54)], 5), 14)
    cord(spline([p(318, 134, 8, 46), p(308, 114, 34, 44), p(290, 102, 74, 40), p(272, 93, 108, 34), p(262, 87, 120, 31)], 5), 10)
    for x, y, r in ((272, 190, 74), (288, 175, 77), (303, 161, 74), (316, 149, 62)):  # the sleeve is ringed with folds
        q = np.array(p(x, y, 4)[:3])
        w = unit(np.array(p(318, 142, 10)[:3])-np.array(p(254, 204, -4)[:3]))
        u = unit(np.cross(w, [0, 0, 1]))
        v = np.cross(w, u)
        cord([(*(q+(u*np.cos(o)+v*np.sin(o))*(r-19)), 22) for o in np.linspace(0, 2*np.pi, 17)], 14)
    # Right arm down, the sleeve rolled above the elbow, the hand in the mantle.
    cord(spline([p(178, 210, -4, 62), p(173, 246, -2, 64), p(178, 280, 16, 56), p(188, 298, 60, 46), p(204, 305, 108, 40), p(214, 306, 138, 34)], 5), 14)
    for a0 in (((160, 240, 20), (178, 252, 60), (202, 262, 50)), ((161, 256, 20), (178, 268, 64), (203, 274, 60)), ((163, 272, 20), (178, 284, 70), (200, 284, 76)), ((168, 290, 24), (182, 300, 74), (200, 292, 92))):
        cord(spline([p(q[0], q[1], q[2]-9, 20) for q in a0], 6), 16)
    for pts, high in [
            ([(186, 322, 9), (214, 352, 12), (248, 364, 12), (290, 340, 9)], 20), ([(182, 338, 9), (210, 372, 12), (246, 386, 12), (290, 358, 9)], -16), ([(184, 352, 10), (212, 390, 13), (248, 402, 12), (286, 374, 9)], 18), ([(200, 316, 8), (226, 336, 10), (256, 344, 10), (292, 322, 8)], -15),
            ([(184, 420, 12), (200, 432, 13), (214, 424, 10)], -12), ([(184, 446, 12), (198, 458, 13), (208, 450, 10)], 12), ([(184, 474, 11), (196, 486, 12), (204, 476, 9)], -11), ([(284, 410, 11), (270, 424, 12), (258, 420, 9)], -12), ([(284, 436, 11), (268, 448, 12), (254, 440, 9)], 12), ([(204, 470, 10), (199, 530, 13), (197, 604, 11)], -18), ([(250, 452, 10), (255, 520, 13), (252, 604, 11)], -18), ([(263, 450, 10), (267, 520, 12), (264, 604, 10)], 12)]:
        crease(L, pts, high)
    for row in (((188, 304, 17), (212, 316, 21), (244, 321, 22), (278, 314, 21), (302, 298, 17)), ((184, 316, 15), (210, 332, 19), (246, 340, 20), (282, 330, 19), (304, 312, 15)), ((190, 298, 12), (220, 304, 15), (252, 306, 15), (284, 298, 12))):
        draw(L, row, 14, 2)  # the gathered top of the mantle
    draw(L, [(x, 285-.0012*(x-230)**2, 12) for x in range(198, 264, 6)], 4, 5)
    for x0, x1, yb in ((180, 220, 232), (222, 262, 236)):  # the collar falls in two loops
        draw(L, [(x0+(x1-x0)*u, 196+(yb-196)*np.sin(np.pi*u)**.8, 11) for u in np.linspace(0, 1, 9)], 5, 4)
    cloth = mesh(8400)
    face = put(head(4100, 'long', end=-50, bush=6), 1.2, p(212, 165, 20), 24, -3, -3)
    top = p(203, 78, 0)
    grip = hand(p(251, 79, 136), (-.5, .72, .42), (-.77, -.05, -.64), scale=1.12, pose='flat', limit=750)
    low = other(p(222, 306, 158), (.93, -.02, .3), (.1, .3, -.95), scale=1.14, limit=650)
    bend = sway([cloth, low], [(0, 0), (300, -10), (620, -20), (960, 4), (1180, 16), (1420, 6), (1600, 0), (2500, 0)])
    return [bend[0], face, abacus(top), grip, bend[1], foot(p(224, 634, 132), -6, 1.1)]


def support_right():
    """Her sister on the right: the breast bare, the right arm up, the left hand on the hip holds the mantle."""
    s.reset([-500, -4, -300], [330, 2470, 340], 7.5)
    L, p = RIGHT, places(RIGHT)
    h = lambda y: float(at(L, 912, y)[1])
    rock([(-20, *p(920, 640)[::2], 168, 150), (10, *p(920, 640)[::2], 166, 150), (80, *p(920, 640)[::2], 156, 146), (134, *p(922, 640)[::2], 118, 118)])
    under = edges(L, [(640, 876, 954, 156, 0), (612, 874, 955, 152, 0), (570, 872, 955, 146, 0), (520, 870, 957, 140, 0), (470, 868, 959, 140, 4), (420, 866, 961, 144, 6), (370, 862, 962, 146, 6), (330, 862, 960, 138, 6)])
    wrap(under, pleats([(-160, -160), (-125, -125), (-88, -88), (-56, -52), (-34, -30), (-12, -14), (16, 14), (40, 38), (66, 62), (100, 100), (150, 150)], lambda q: 34-10*ease(q/900), h(640), h(330)),
         hem=smooth([(-180, h(636)), (-80, h(636)), (-40, h(626)), (0, h(620)), (40, h(616)), (80, h(634)), (180, h(636))]))
    cord(spline([p(906, 410, 40, 78), p(902, 460, 94, 72), p(898, 502, 122, 63), p(900, 556, 96, 54), p(902, 618, 66, 44)], 5), 30)
    over = edges(L, [(515, 864, 962, 160, 4), (470, 862, 964, 168, 6), (420, 860, 965, 176, 8), (380, 857, 965, 180, 10), (345, 850, 965, 176, 12), (318, 846, 964, 160, 10), (292, 856, 960, 134, 8)])
    wrap(over, pleats([(-150, -150), (-110, -110), (92, 92), (130, 130), (160, 160)], lambda q: 18, h(515), h(292)), k=6,
         hem=smooth([(-180, h(490)), (-90, h(478)), (-58, h(476)), (-30, h(460)), (-8, h(434)), (4, h(422)), (20, h(446)), (40, h(484)), (62, h(510)), (90, h(504)), (180, h(490))]))
    # The mantle over the belly from the left hand to the right hip.
    wrap(edges(L, [(404, 860, 960, 182, 12), (375, 854, 964, 186, 14), (345, 848, 966, 182, 14), (318, 844, 964, 166, 14), (298, 852, 956, 146, 12), (288, 866, 938, 126, 10)]), k=9,
         hem=smooth([(-180, h(360)), (-90, h(368)), (-60, h(384)), (-34, h(394)), (-6, h(388)), (24, h(362)), (50, h(334)), (90, h(322)), (180, h(360))]))
    wrap(edges(L, [(304, 872, 930, 112, 6), (290, 872, 928, 110, 6), (268, 868, 936, 118, 8), (246, 866, 944, 130, 10), (222, 866, 952, 134, 6), (202, 870, 950, 120, -2), (188, 880, 936, 86, -8), (176, 890, 924, 56, -8), (160, 892, 922, 52, -6), (146, 892, 922, 50, -6)]),
         pleats([(-90, -80), (-46, -30), (-16, -8), (14, 10), (44, 30), (90, 80)], lambda q: 9*(1-ease((q-h(268))/110)), h(304), h(190)), k=10)
    oval(p(884, 222, 108), (52, 52, 42), 18)
    oval(p(932, 222, 108), (52, 52, 42), 18)
    oval(p(884, 222, 150), (9, 9, 8), 6)
    oval(p(932, 222, 150), (9, 9, 8), 6)
    wrap(edges(L, [(560, 862, 958, 110, -96), (480, 852, 964, 130, -96), (400, 844, 968, 142, -90), (320, 838, 970, 146, -78), (260, 850, 968, 134, -60), (216, 866, 964, 108, -44), (192, 882, 950, 78, -34)]),
         pleats([(-165, -170), (-132, -142), (-104, -114), (100, 104), (126, 134), (150, 158)], lambda q: 28, h(560), h(192)), span=(84, 274), k=8)
    cord(spline([p(868, 224, 20, 26), p(862, 256, 44, 30), p(852, 292, 50, 34), p(850, 322, 60, 32), p(864, 346, 96, 24)], 5), 14)
    # Right arm up.
    cord(spline([p(874, 204, -4, 64), p(852, 186, 0, 68), p(828, 168, 6, 66), p(808, 146, 10, 54)], 5), 14)
    cord(spline([p(808, 138, 8, 46), p(818, 120, 34, 44), p(834, 106, 74, 39), p(850, 90, 108, 33), p(858, 82, 120, 30)], 5), 10)
    for x, y, r in ((858, 193, 72), (842, 180, 75), (827, 167, 73), (812, 152, 62)):
        q = np.array(p(x, y, 4)[:3])
        w = unit(np.array(p(808, 146, 10)[:3])-np.array(p(874, 204, -4)[:3]))
        u = unit(np.cross(w, [0, 0, 1]))
        v = np.cross(w, u)
        cord([(*(q+(u*np.cos(o)+v*np.sin(o))*(r-19)), 22) for o in np.linspace(0, 2*np.pi, 17)], 14)
    # Left arm: down in a dark sleeve, the hand on the hip.
    cord(spline([p(944, 208, -4, 60), p(956, 242, -2, 62), p(956, 274, 14, 54), p(950, 290, 60, 44), p(938, 292, 108, 37), p(932, 290, 132, 32)], 5), 14)
    for a0 in (((962, 236, 6), (956, 248, 56), (934, 254, 50)), ((963, 254, 8), (956, 266, 62), (934, 268, 60)), ((962, 272, 10), (954, 284, 66), (936, 280, 80))):
        cord(spline([p(q[0], q[1], q[2]-9, 20) for q in a0], 6), 16)
    cord(spline([p(938, 300, 150, 18), p(956, 316, 120, 22), p(962, 340, 90, 24), p(960, 380, 70, 20)], 5), 12)
    for pts, high in [
            ([(852, 336, 9), (880, 352, 12), (912, 348, 12), (948, 318, 9)], 20), ([(856, 354, 9), (884, 370, 12), (916, 364, 12), (952, 332, 9)], -16), ([(860, 374, 10), (890, 384, 13), (922, 370, 12), (954, 340, 9)], 16),
            ([(866, 408, 11), (890, 420, 13), (918, 404, 13), (948, 366, 10)], 16), ([(866, 428, 11), (888, 438, 13), (912, 420, 12), (944, 390, 10)], -13), ([(866, 448, 10), (884, 456, 12), (902, 442, 10)], 12),
            ([(960, 420, 10), (946, 440, 12), (934, 436, 9)], -12), ([(960, 446, 10), (946, 468, 12), (936, 460, 9)], 12), ([(960, 474, 9), (952, 492, 10), (944, 486, 8)], -10), ([(882, 480, 10), (878, 540, 13), (878, 604, 11)], -18), ([(922, 462, 10), (926, 530, 13), (924, 604, 11)], -18), ([(936, 500, 10), (939, 550, 12), (938, 604, 10)], 12)]:
        crease(L, pts, high)
    for row in (((846, 318, 16), (872, 314, 20), (904, 310, 21), (934, 300, 18)), ((848, 330, 15), (876, 332, 20), (908, 326, 20), (944, 306, 16)), ((856, 306, 12), (884, 302, 14), (916, 298, 12))):
        draw(L, row, 14, 2)
    draw(L, [(x, 291-.0012*(x-900)**2, 12) for x in range(874, 929, 6)], 4, 5)
    cord(spline([p(918, 146, 8, 21), p(927, 164, 46, 20), p(932, 184, 80, 19), p(930, 206, 100, 15), p(925, 228, 108, 8)], 6), 10)  # a lock falls over the shoulder
    cloth = mesh(8400)
    face = put(head(4100, 'long', end=-20, bush=4), 1.2, p(907, 159, 20), -8, 0, 1)
    top = p(910, 74, 0)
    grip = other(p(866, 73, 136), (.42, .78, .42), (.77, -.05, -.64), scale=1.12, pose='flat', limit=750)
    low = hand(p(924, 290, 152), (-.95, -.02, .3), (-.1, .3, -.95), scale=1.12, limit=650)
    bend = sway([cloth, low], [(0, 0), (300, 10), (620, 20), (960, -4), (1180, -16), (1420, -6), (1600, 0), (2500, 0)])
    return [bend[0], face, abacus(top), grip, bend[1], foot(p(901, 634, 132), 6, 1.1)]


LOOK['seated-left'] = PEDRO((-1.62, 4.93, .5))
LOOK['seated-right'] = PEDRO((1.62, 4.93, .5))
SITS, HOLDS = ('seated-left', 860, 460, 1), ('seated-right', 860, 460, 1)


def children(p):
    """The two children of Charity: one stands at her knee, the other sits on her left arm."""
    s.reset([-690, -4, -110], [-250, 720, 300], 4.6)
    mid = lambda *q, k=10: cord(spline([p(*u) for u in q], 5), k)
    mid((74, 262, 62, 26), (74, 272, 60, 44), (72, 288, 64, 50), (70, 308, 66, 54), (70, 326, 60, 58))
    oval(p(71, 304, 92), (44, 48, 36), 18)  # the belly
    for x in (62, 80):
        oval(p(x, 332, 34), (34, 38, 40), 16)
    mid((62, 332, 60, 45), (60, 350, 72, 41), (60, 362, 74, 32), (61, 378, 56, 31), (62, 394, 54, 20))
    mid((80, 332, 60, 45), (82, 350, 84, 41), (83, 362, 86, 32), (84, 378, 66, 31), (85, 394, 64, 20))
    for x, z, o in ((62, 54, -10), (85, 64, 8)):
        cord([p(x, 399, z, 21), p(x+o*.3, 401, z+34, 19), p(x+o*.5, 403, z+66, 14)], 8)
    mid((86, 270, 64, 28), (100, 270, 92, 26), (112, 267, 116, 23), (122, 264, 140, 17))
    mid((58, 270, 58, 28), (50, 288, 58, 26), (50, 306, 78, 22), (55, 318, 100, 16))
    for row in ([(50, 322, 70, 13), (62, 328, 106, 15), (78, 326, 104, 15), (90, 318, 70, 12)], [(49, 332, 60, 13), (62, 340, 112, 15), (80, 339, 112, 15), (92, 330, 70, 12)], [(52, 342, 70, 12), (66, 350, 114, 14), (82, 348, 118, 14), (93, 340, 80, 11)]):
        mid(*row, k=9)  # a cloth about his hips
    standing = mesh(950, 1)
    s.reset([-40, 480, -60], [330, 1010, 330], 4.6)
    mid((246, 176, 70, 24), (246, 186, 70, 40), (245, 204, 78, 48), (244, 224, 84, 52))
    oval(p(244, 212, 116), (40, 44, 30), 16)
    mid((236, 228, 96, 42), (226, 236, 140, 40), (221, 246, 166, 31), (220, 260, 162, 28), (220, 271, 158, 18))
    mid((254, 228, 96, 42), (251, 242, 142, 40), (246, 254, 166, 31), (244, 266, 158, 27), (244, 277, 152, 18))
    for x, y, z in ((220, 275, 158), (244, 281, 152)):
        cord([p(x, y, z, 19), p(x-1, y+3, z+30, 17), p(x-2, y+5, z+54, 12)], 8)
    mid((234, 184, 74, 27), (226, 194, 100, 25), (219, 194, 124, 21), (215, 190, 140, 15))
    mid((258, 186, 70, 27), (267, 202, 80, 25), (264, 218, 104, 21), (256, 224, 124, 15))
    return [standing, mesh(900, 1)]


def seated_left():
    """Charity on the left slope of the pediment: a child on her left arm, her right hand on the head of another."""
    L, p = SITS, places(SITS)
    h = lambda y: float(at(L, 170, y)[1])
    grid = [-560, -21, -300], [440, 1300, 330]
    low = lap(L, [[-500, -21, -290], [330, 800, 330]],
              [[(182, 236, -10, 88), (142, 266, 176, 78), (108, 392, 120, 50)], [(214, 238, -10, 88), (200, 254, 196, 78), (156, 346, 170, 52)]],
              [(410, 92, 150, 124, 40), (384, 90, 152, 132, 44), (352, 96, 164, 142, 46), (322, 102, 188, 146, 44), (292, 116, 212, 140, 34), (264, 138, 236, 124, 14)],
              [(-160, -160), (-112, -108), (-78, -70), (-52, -40), (-28, -12), (-6, 12), (18, 34), (46, 60), (84, 90), (128, 124)],
              [(76, 362), (92, 370), (108, 374), (124, 366), (140, 352), (160, 334), (184, 312), (212, 292), (246, 272)],
              [([(144, 262), (150, 284), (158, 304), (168, 322)], 13, 17), ([(154, 256), (166, 278), (184, 300)], 14, 18), ([(168, 248), (184, 268), (206, 286)], 13, 16), ([(184, 240), (194, 258), (212, 268), (232, 270)], 12, 14),
               ([(134, 274), (122, 306), (112, 344), (104, 368)], 17, 15), ([(150, 292), (146, 324), (134, 354)], 14, 14), ([(124, 284), (108, 318), (98, 352)], 13, 10)],
              [([(148, 260), (158, 284), (174, 312)], 9, 17), ([(160, 252), (176, 274), (196, 294)], 9, 17), ([(176, 244), (190, 264), (216, 278)], 9, 15), ([(196, 238), (206, 250), (228, 256)], 8, 9),
               ([(140, 280), (132, 316), (120, 360)], 10, 17), ([(126, 296), (112, 332), (102, 364)], 9, 11)], (1050, 2350))
    s.reset(*grid, 7)
    wrap(edges(L, [(262, 150, 238, 124, -10), (236, 160, 233, 114, 0), (220, 163, 231, 108, 2), (206, 161, 231, 114, 6), (186, 153, 231, 124, 8), (168, 150, 231, 120, 2), (156, 155, 227, 98, -8), (146, 168, 217, 68, -12), (134, 178, 209, 52, -12), (120, 180, 206, 50, -8), (106, 180, 206, 49, -6)]),
         pleats([(-90, -80), (-46, -30), (-16, -8), (14, 10), (44, 30), (90, 80)], lambda q: 11*(1-ease((q-h(208))/110)), h(262), h(150)), k=10)
    oval(p(176, 182, 104), (54, 50, 38), 24)
    oval(p(214, 182, 104), (52, 50, 38), 24)
    # The mantle falls behind her in folds down to the slope.
    wrap(edges(L, [(330, 136, 256, 74, -112), (290, 146, 268, 92, -104), (254, 154, 272, 108, -92), (222, 158, 270, 116, -78), (194, 150, 260, 112, -60), (168, 146, 242, 98, -42), (152, 158, 226, 74, -32)]),
         pleats([(-168, -170), (-140, -144), (-112, -118), (-88, -92), (88, 92), (112, 118), (140, 146), (166, 170)], lambda q: 30, h(330), h(152)), span=(82, 278), k=8,
         hem=smooth([(-180, h(312)), (-140, h(322)), (-90, h(330)), (0, h(300)), (90, h(268)), (140, h(284)), (180, h(312))]))
    for q in ([(262, 176, -40, 22), (276, 206, -44, 26), (280, 236, -48, 28), (284, 262, -56, 26)], [(268, 200, -80, 24), (270, 236, -90, 28), (272, 270, -96, 26)],
              [(176, 124, -30, 24), (170, 136, -30, 34), (166, 150, -26, 36), (160, 166, -30, 30)], [(208, 112, -26, 20), (209, 132, -30, 26), (206, 150, -30, 24)],
              [(176, 122, -30, 20), (163, 131, -28, 30), (152, 150, -18, 32), (144, 176, -14, 28), (142, 206, -30, 26)], [(212, 96, -14, 20), (216, 116, -20, 20), (213, 136, -26, 22), (208, 152, -24, 18)]):
        cord(spline([p(*u) for u in q], 5), 14)  # the mantle over her shoulder, her hair on the other side
    # Right arm out to the child, the wide sleeve hangs open from the elbow.
    hold, way = p(74, 217, 84), (-.93, -.3, .1)
    cord(spline([p(163, 170, -4, 58), p(148, 190, 8, 60), p(136, 208, 26, 54)], 5), 14)
    wrap(edges(L, [(257, 133, 146, 34, 26), (240, 124, 153, 50, 28), (220, 115, 160, 62, 28), (198, 115, 166, 58, 16)]), pleats([(-140, -130), (-84, -70), (-42, -26), (-6, 6), (30, 36), (72, 66), (130, 124)], lambda q: 22, h(257), h(198)), k=14,
         hem=smooth([(-180, h(252)), (-90, h(232)), (-40, h(244)), (10, h(257)), (50, h(252)), (90, h(246)), (180, h(252))]))
    cuff(p(120, 206, 34), p(108, 208, 50), 44, 13)
    cord(spline([p(134, 210, 28, 38), p(112, 209, 52, 33), p(98, 211, 64, 28), (*heel(hold, way), 25)], 5), 8)
    # Left arm round the smaller child.
    rest, turn = p(244, 247, 146), (-.9, .16, .4)
    cord(spline([p(229, 170, 0, 56), p(256, 194, 4, 56), p(273, 220, 34, 52), p(270, 240, 84, 44), (*heel(rest, turn), 27)], 5), 14)
    for pts, high in [
            ([(228, 174, 11), (250, 190, 14), (266, 212, 12)], 11), ([(236, 200, 9), (254, 208, 12), (272, 210, 9)], -12), ([(244, 218, 9), (260, 226, 12), (280, 222, 9)], 11), ([(120, 200, 9), (128, 222, 11), (137, 248, 9)], 13), ([(132, 199, 8), (138, 222, 10), (142, 246, 8)], -13),
            ([(144, 198, 9), (149, 218, 11), (148, 238, 9)], 12), ([(168, 208, 9), (186, 214, 11), (208, 212, 9)], 7), ([(172, 156, 10), (176, 168, 12), (168, 180, 10)], 8), ([(192, 150, 9), (196, 164, 10), (194, 178, 8)], -8), ([(212, 156, 9), (212, 168, 11), (220, 180, 9)], 7)]:
        crease(L, pts, high)
    draw(L, [(x, 221-.002*(x-198)**2, 12) for x in range(166, 230, 6)], 4, 5)
    draw(L, [(148, 184, 9), (156, 193, 11), (170, 200, 12), (190, 204, 12), (208, 203, 12), (222, 197, 11), (232, 190, 9)], 5, 4)
    cloth = mesh(2950)
    s.reset([-240, 540, -40], [280, 760, 330], 6)  # the mantle is rolled about her hips
    for q in ([(142, 252, 120, 14), (160, 241, 140, 22), (182, 235, 128, 25), (206, 230, 112, 24), (232, 234, 60, 18)], [(150, 260, 146, 11), (170, 249, 160, 18), (194, 243, 156, 20), (218, 240, 128, 18), (236, 246, 70, 13)]):
        cord(spline([p(*u) for u in q], 5), 14)
    roll = mesh(500, 1)
    turn_ = (1.04, p(192, 119, 18), 9, -5, -2)
    face = put(head(2400, 'short'), *turn_)
    one = put(child('head-child1', 5), .7, p(68, 261, 74), 26, -8, 0)
    two = put(child('head-child2', 9), .68, p(247, 178, 84), -22, 2, 4)
    right = other(hold, way, (-.2, -.93, -.25), scale=1., pose='flat', limit=420)
    left = hand(rest, turn, (.1, .55, -.83), scale=1., pose='flat', limit=420)
    small = [hand(p(130, 262, 158), (.9, .12, .42), (0, -.95, -.2), scale=.56, pose='flat', limit=140), other(p(60, 322, 116), (.5, -.62, .6), (.3, -.1, -.95), scale=.56, limit=140),
             other(p(211, 187, 154), (-.72, .3, .6), (-.4, -.3, -.85), scale=.54, pose='flat', limit=140), hand(p(249, 226, 142), (-.8, -.2, .55), (-.3, -.1, -.95), scale=.54, limit=140)]
    knot = put(ring([(48, -20), (48, 0), (44, 14), (34, 26), (14, 34), (3, 35)], (0, 240, -20), 12), *turn_)
    toe = foot(p(116, 408, 150)+np.array([0, 27, 0]), -14, 1.)
    return [cloth, *low, roll, face, one, two, right, left, *small, knot, toe, *children(p)]


def seated_right():
    """Her companion on the right slope: a hand at the breast, the other one rests on an upright shaft."""
    L, p = HOLDS, places(HOLDS)
    h = lambda y: float(at(L, 1020, y)[1])
    low = lap(L, [[-240, -21, -290], [600, 800, 330]],
              [[(980, 236, -10, 88), (1024, 256, 190, 78), (1070, 372, 150, 52)], [(1014, 236, -10, 88), (1062, 266, 180, 78), (1098, 394, 120, 50)]],
              [(410, 1050, 1112, 124, 40), (384, 1046, 1114, 132, 44), (352, 1034, 1112, 142, 46), (322, 1010, 1106, 146, 44), (292, 988, 1094, 140, 34), (262, 958, 1070, 124, 14)],
              [(-128, -124), (-84, -90), (-46, -60), (-18, -34), (6, -12), (28, 12), (52, 40), (78, 70), (112, 108), (160, 160)],
              [(950, 268), (984, 290), (1012, 316), (1036, 342), (1056, 356), (1070, 360), (1084, 376), (1096, 386), (1106, 372), (1122, 366)],
              [([(1046, 242), (1024, 248), (1004, 262), (986, 278)], 12, 15), ([(1058, 256), (1036, 268), (1012, 290)], 14, 18), ([(1066, 276), (1046, 294), (1030, 312)], 14, 17), ([(1072, 298), (1058, 320), (1046, 338)], 13, 15),
               ([(1080, 280), (1086, 312), (1084, 346), (1090, 374)], 16, 17), ([(1094, 294), (1100, 330), (1102, 364)], 13, 13)],
              [([(1052, 248), (1026, 260), (998, 284)], 9, 17), ([(1062, 266), (1040, 282), (1020, 304)], 9, 17), ([(1070, 288), (1052, 308), (1038, 328)], 9, 16), ([(1030, 240), (1008, 248), (990, 262)], 8, 11),
               ([(1074, 304), (1072, 336), (1066, 356)], 10, 18), ([(1090, 300), (1094, 336), (1096, 376)], 9, 15)])
    s.reset([-460, -21, -300], [640, 1300, 330], 7)
    wrap(edges(L, [(262, 954, 1040, 124, -10), (238, 957, 1030, 114, 0), (220, 957, 1027, 106, 2), (206, 955, 1028, 112, 6), (186, 951, 1034, 122, 8), (166, 950, 1043, 122, 2), (150, 955, 1046, 104, -6), (138, 970, 1036, 74, -12), (127, 982, 1023, 54, -10), (112, 985, 1021, 50, -6), (100, 985, 1021, 49, -6)]),
         pleats([(-90, -80), (-46, -30), (-16, -8), (14, 10), (44, 30), (90, 80)], lambda q: 11*(1-ease((q-h(208))/110)), h(262), h(146)), k=10)
    oval(p(980, 180, 102), (52, 48, 38), 24)
    oval(p(1016, 180, 102), (52, 48, 38), 24)
    wrap(edges(L, [(330, 936, 1050, 74, -112), (290, 926, 1042, 92, -104), (254, 922, 1032, 108, -92), (222, 922, 1024, 116, -78), (194, 924, 1040, 112, -60), (164, 936, 1056, 98, -42), (146, 956, 1044, 74, -32)]),
         pleats([(-168, -170), (-140, -144), (-112, -118), (-88, -92), (88, 92), (112, 118), (140, 146), (166, 170)], lambda q: 30, h(330), h(146)), span=(82, 278), k=8,
         hem=smooth([(-180, h(312)), (-140, h(284)), (-90, h(262)), (0, h(300)), (90, h(326)), (140, h(322)), (180, h(312))]))
    for q in ([(938, 168, -44, 22), (920, 196, -40, 26), (914, 226, -40, 28), (908, 254, -48, 26)], [(928, 200, -84, 24), (924, 232, -92, 28), (920, 264, -98, 26)]):
        cord(spline([p(*u) for u in q], 5), 14)  # the free edge of the mantle in two folds
    # Right arm bent to the breast in a turned-back sleeve.
    hold, way = p(976, 154, 146), (.84, .5, .12)
    end = np.array(heel(hold, way, 1.04))
    elbow = p(931, 204, 40)
    cord(spline([p(960, 160, -4, 58), p(938, 184, 4, 60), (*elbow, 55)], 5), 14)
    cord(spline([(*elbow, 55), (*(.55*np.array(elbow)+.45*end), 47), (*(.25*np.array(elbow)+.75*end), 38)], 5), 14)
    cord([(*(.4*np.array(elbow)+.6*end), 34), (*end, 26)], 8)
    cuff(.3*np.array(elbow)+.7*end, end, 40, 14)
    cord(spline([p(918, 196, 30, 22), p(926, 214, 66, 25), p(946, 212, 106, 23), p(958, 194, 124, 16)], 6), 12)
    # Left arm: a big sleeve to the elbow, the bare forearm down to the shaft.
    rest, turn = p(1131, 243, 70), (.02, -.5, .86)
    down = np.array(heel(rest, turn, 1.04))
    cord(spline([p(1040, 154, -4, 62), p(1062, 172, 6, 64), p(1082, 190, 20, 56)], 5), 14)
    wrap(edges(L, [(225, 1066, 1090, 38, 24), (212, 1058, 1095, 52, 24), (194, 1050, 1096, 58, 20), (174, 1046, 1088, 54, 10)]), pleats([(-140, -130), (-84, -70), (-42, -26), (-6, 6), (30, 36), (72, 66), (130, 124)], lambda q: 20, h(225), h(176)), k=14,
         hem=smooth([(-180, h(220)), (-60, h(214)), (0, h(224)), (50, h(224)), (90, h(212)), (180, h(220))]))
    cuff(p(1090, 196, 22), p(1104, 206, 24), 44, 13)
    cord(spline([p(1084, 192, 20, 40), p(1104, 206, 22, 34), p(1122, 224, 22, 29), (*down, 26)], 5), 8)
    for pts, high in [
            ([(1038, 140, 11), (1050, 164, 14), (1056, 190, 11)], 12), ([(1052, 146, 9), (1066, 166, 11), (1072, 194, 9)], -12), ([(1066, 160, 9), (1078, 176, 11), (1080, 206, 9)], 12), ([(946, 150, 10), (934, 172, 12), (928, 192, 10)], 9), ([(958, 164, 9), (946, 182, 11), (940, 198, 9)], -10),
            ([(970, 204, 9), (988, 210, 11), (1008, 208, 9)], 7), ([(986, 138, 9), (992, 156, 11), (984, 172, 9)], 8), ([(1010, 136, 9), (1008, 156, 11), (1016, 172, 9)], -8), ([(976, 190, 8), (978, 206, 9), (984, 216, 7)], -7)]:
        crease(L, pts, high)
    draw(L, [(x, 219-.002*(x-992)**2, 12) for x in range(962, 1025, 6)], 4, 5)
    draw(L, [(962, 184, 11), (980, 194, 12), (996, 196, 12), (1012, 193, 12), (1028, 184, 11)], 5, 4)
    cloth = mesh(4050)
    s.reset([-330, 440, -130], [330, 780, 330], 6)
    oval(p(972, 256, 6), (118, 64, 112), 20)
    for q in ([(1052, 250, 120, 14), (1034, 238, 142, 22), (1010, 232, 130, 25), (984, 230, 112, 25), (962, 236, 76, 24), (948, 247, 30, 21), (941, 256, -40, 17), (940, 264, -110, 12)], [(1046, 258, 146, 11), (1026, 246, 162, 18), (1000, 242, 158, 20), (976, 242, 128, 19), (956, 250, 90, 18), (945, 259, 40, 16), (940, 266, -40, 13)]):
        cord(spline([p(*u) for u in q], 5), 22)
    roll = mesh(600, 1)
    # The end of the mantle falls from the knee beside the shaft, gathered under it: no cut edge on top.
    fall = drape([[(1064, 256, 100), (1082, 284, 122), (1092, 322, 134), (1088, 362, 142), (1086, 384, 140)], [(1067, 256, 94), (1088, 284, 120), (1101, 324, 142), (1098, 364, 146), (1096, 396, 146)], [(1069, 257, 84), (1094, 286, 107), (1109, 326, 130), (1108, 362, 132), (1108, 386, 128)], [(1070, 258, 70), (1098, 289, 82), (1118, 327, 98), (1120, 356, 98), (1121, 374, 94)]],
                 p, n=12, k=7, deep=.55, cap=34, thick=13, seed=4)
    face = put(head(3100, 'long', end=-30), 1.04, p(1003, 114, 18), 0, 0, 0)
    a0, a1 = np.array(p(1130, 254, 62)), np.array(p(1121, 404, 62))
    way_ = unit(a0-a1)
    side = unit(np.cross(way_, [0, 0, 1]))
    n = np.linalg.norm(a0-a1)
    front = np.cross(side, way_)
    shaft = s.join([block((a0+a1)/2, [side, way_, front], (27, n/2, 24), 7), block(a0+way_*6, [side, way_, front], (35, 13, 32), 7),
                    block(a1+way_*n*.72, [side, way_, front], (37, 17, 33), 7), block(a1+way_*22, [side, way_, front], (44, 22, 40), 8)])
    right = other(hold, way, (-.05, .2, -.97), scale=1.04, pose='flat', limit=560)
    left = hand(rest, turn, (-.12, -.88, -.46), scale=1.04, pose='flat', limit=560)
    toe = foot(p(1080, 408, 150)+np.array([0, 27, 0]), 14, 1.)
    return [cloth, *low, roll, fall, face, shaft, right, left, toe]


def heads():
    """All kinds of heads side by side, to look at."""
    out = []
    for i, k in enumerate([dict(hair='long'), dict(hair='long', end=-70, worn=2), dict(hair='veil'), dict(hair='short', beard='full'), dict(hair='short', beard='short')]):
        out.append(put(head(4400, **k), 1., (i*300, 0, 0)))
    return out


FIGURES = dict(law=law, medicine=medicine, theology=theology, canons=canons, dinis=dinis, joao=joao, university=university, wisdom=wisdom)
FIGURES |= {'support-left': support_left, 'support-right': support_right, 'seated-left': seated_left, 'seated-right': seated_right}
KEEP = Path('output/portal')


def closed(v, f):
    """Fill what is left open: soles of feet and the corners of hanging cloth."""
    v = np.array(v, float)
    f = np.array(f)
    _, first, key = np.unique(np.rint(v*4).astype('i8'), axis=0, return_index=True, return_inverse=True)
    g = key.ravel()[f]
    g = g[(g[:, 0] != g[:, 1]) & (g[:, 1] != g[:, 2]) & (g[:, 0] != g[:, 2])]
    ways = [(int(a_), int(b_)) for q in g for a_, b_ in ((q[0], q[1]), (q[1], q[2]), (q[2], q[0]))]
    there = set(ways)
    on_ = {}
    for a_, b_ in ways:
        if (b_, a_) not in there:
            on_.setdefault(b_, []).append(a_)  # the filling runs the other way round
    more, mids = [], []
    while on_:
        start = next(iter(on_))
        loop, q = [], start
        while q in on_:
            loop.append(q)
            after = on_[q].pop()
            if not on_[q]:
                del on_[q]
            q = after
        ring_ = first[loop]
        if q != start or len(loop) < 3:
            continue
        if len(loop) == 3:
            more.append(ring_)
        else:
            mids.append(v[ring_].mean(0))
            more += [(ring_[i], ring_[(i+1) % len(ring_)], len(v)+len(mids)-1) for i in range(len(ring_))]
    return (np.vstack([v, mids]) if mids else v), (np.vstack([f, more]) if more else f)


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    v, f = closed(*s.join(FIGURES[name]() if name in FIGURES else heads()))
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), np.round(v.min(0)), np.round(v.max(0)), flush=True)


def write():
    line_ = '// Generated by scripts/town/portal-figures.py. One near mesh for every statue.\nexport const portalCast: Record<string, string> = {\n'
    data = ''
    for name in FIGURES:
        d = np.load(KEEP/(name+'.npz'))
        assert len(d['f']) <= 15000 and np.isfinite(d['v']).all()
        data += f"  '{name}': '{s.pack(d['v'], d['f'])}',\n"
    Path('lib/town/monuments/portalCast.ts').write_text(line_+data+'};\n', encoding='utf8')


if __name__ == '__main__':
    for n in [q for q in sys.argv[1:] if q in FIGURES or q == 'heads'] or ([] if 'write' in sys.argv else FIGURES):
        make(n)
    if 'write' in sys.argv:
        write()
