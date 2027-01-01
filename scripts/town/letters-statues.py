"""The four statues before the Faculty of Letters, by Salvador Barata Feyo, 1951: Demosthenes (Eloquence), Aristotle (Philosophy),
Thucydides (History), Sappho (Poetry). In mm from the middle of each one's own plinth, +Z to the front, +X to the viewer's right.
Run python scripts/town/letters-statues.py dem-body dem-head ... write, or dem for all of one.

Carved at the size of a living man and built SIZE times as big. The points of the bodies are found in space from two or three photographs
each, whose cameras were solved on the corners of the pedestals, to some 10 mm. See dossiers/letters-statues.md.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

c = import_module('santa-cruz-front')
g_ = import_module('aguiar')
e, m, w, s, a = c.e, c.m, c.w, c.s, c.a
oval, cord, spline, unit, crease, wrap, mesh, head, put = c.oval, c.cord, c.spline, c.unit, c.crease, c.wrap, c.mesh, c.head, c.put
ease, tower = m.ease, g_.tower
KEEP = Path('output/letters')
w.KEEP = KEEP
PLINTH = (241, 231, 62)  # half width and half depth of the own plinth, its height


# ---- tools ----

def ray(az, y, mid=(0., 0.)):
    """The skin of what is being modelled, seen level from the direction az (0 in front, 90 at the viewer's right) of an upright axis."""
    d = np.array([np.sin(np.radians(az)), np.cos(np.radians(az))])
    r = np.arange(0, 420, s.step*.5)
    i = np.rint((mid[0]+d[0]*r-s.origin[0])/s.step).astype(int)
    k = np.rint((mid[1]+d[1]*r-s.origin[2])/s.step).astype(int)
    j = int(round((y-s.origin[1])/s.step))
    ok = (i >= 0) & (k >= 0) & (i < s.field.shape[0]) & (k < s.field.shape[2]) & (0 <= j < s.field.shape[1])
    if not ok.any():
        return None
    f = s.field[i[ok], j, k[ok]]
    q = np.where(f < 0)[0]
    return None if not len(q) else (mid[0]+d[0]*r[ok][q[-1]], y, mid[1]+d[1]*r[ok][q[-1]])


def front(x, y):
    """The foremost skin at x, y."""
    i, j = int(round((x-s.origin[0])/s.step)), int(round((y-s.origin[1])/s.step))
    q = np.where(s.field[i, j] < 0)[0]
    return (x, y, float(s.coord[2][q[-1]])) if len(q) else None


def fold(rows, high, mid=(0., 0.), by=ray):
    """A ridge, or a valley if high is negative, drawn on the skin. rows: direction (or x), height, half width."""
    p = [(*q, r) for a_, y, r in spline([tuple(map(float, u)) for u in rows], 5) for q in [by(a_, y, mid) if by is ray else by(a_, y)] if q]
    if len(p) > 2:
        q = np.array(p, float)
        for _ in range(3):  # a fold does not jump into what lies under it
            q[1:-1, :3] = (q[:-2, :3]+2*q[1:-1, :3]+q[2:, :3])/4
        crease(None, [tuple(u) for u in q], high)


def about(*points):
    """A line round a body for hem and top, in degrees that may run past 180 behind."""
    return m.line(*sorted([(q-360, h) for q, h in points if q > 90]+[(q, h) for q, h in points if q <= 180 or True]))


def rear(angles, gather=.9):
    """Valleys of cloth that hangs down a back, for pleats: 90 at his left, 180 behind, 270 at his right."""
    return [(a_-360*(a_ > 180), 180+(a_-180)*gather-360*(a_ > 180)) for a_ in angles]


def lip(rows, high, mid=(0., 0.), drop=1.5, deep=.75):
    """A fold that hangs over: round above, undercut below. rows as for fold, half width as the third number."""
    fold(rows, high, mid)
    fold([(q, y-r*drop, r*.72) for q, y, r in rows], -high*deep, mid)


def soften(box, times):
    """Rubs one place smooth. box: low and high corner."""
    sl = tuple(slice(max(1, int((lo-o)/s.step)), int((hi-o)/s.step)) for lo, hi, o in zip(*box, s.origin))
    part = s.field[sl]
    edge = np.ones(1)
    for n in part.shape:
        t = np.minimum(np.arange(n), np.arange(n)[::-1])
        edge = edge[..., None]*ease(t/max(4., n*.15))
    edge = edge.reshape(part.shape)
    for _ in range(times):
        q = part.copy()
        q[1:-1, 1:-1, 1:-1] = (part[:-2, 1:-1, 1:-1]+part[2:, 1:-1, 1:-1]+part[1:-1, :-2, 1:-1]+part[1:-1, 2:, 1:-1]+part[1:-1, 1:-1, :-2]+part[1:-1, 1:-1, 2:])/6
        part = part+(q-part)*.8*edge
    s.field[sl] = part


class Frame:
    """The turned trunk of a body: points and axes of a body that stands straight, carried to where it stands. rows: height, x, z, turn to his left, rise of his left side."""
    def __init__(self, rows):
        self.r = np.array(sorted(rows), float)

    def at(self, y):
        return [float(np.interp(y, self.r[:, 0], self.r[:, i])) for i in range(1, 5)]

    def __call__(self, x, y, z=0., *more):
        x0, z0, t, up = self.at(y)
        k, n = np.cos(np.radians(t)), np.sin(np.radians(t))
        return (x0+x*k+z*n, y+x*up/100, z0-x*n+z*k, *more)

    def axes(self, y):
        t = np.radians(self.at(y)[2])
        k, n = np.cos(t), np.sin(t)
        return np.array([[k, 0, -n], [0, 1, 0], [n, 0, k]])

    def oval(self, q, r, k=15, cut=False):
        oval(self(*q), r, k, cut, self.axes(q[1]))


def torso(F, rows, k=10):
    """Level sections of the trunk: height, half width, half depth, and how far it bulges forward."""
    out = []
    for y, wide, deep, fore in rows:
        x0, z0, t, _ = F.at(y)
        q = F(0, y, fore)
        out.append((y, q[0], q[2], wide, deep, t))
    tower(out, k)


def paw(middle, along, up, scale=1.1, flip=False, pose='flat', k=14):
    """A hand put into what is being modelled, so that no joint shows at the wrist. along: to the fingers; up: out of the palm. flip: a right hand."""
    turn = np.array([-1., 1, 1]) if flip else np.ones(3)
    mid, d, n = np.array(middle, float)*turn, unit(np.array(along, float)*turn), np.array(up, float)*turn
    n = unit(n-d*(n@d))
    f_ = np.array([d, np.cross(d, n), n])
    to = lambda q: (*((np.array(q[:3], float)*scale@f_+mid)*turn), q[3]*scale)
    for q_, r_ in m.PALM:
        oval(to((*q_, 0))[:3], np.array(r_, float)*scale, k, axes=f_*turn)
    fingers, thumb = m.FLEX[pose]
    for g in fingers:
        cord(spline([to(u) for u in g], 4), 3.2)
    cord(spline([to(u) for u in thumb], 4), 7)
    cord(spline([to((-70, 0, 0, 25)), to((-50, 0, 0, 23)), to((-26, 0, 0, 22))], 4), k)


def limb(rows, k=18):
    cord(spline([tuple(map(float, u)) for u in rows], 6), k)


def man(F, top=1400, mid=1090, strong=1.):
    """The muscles of a strong man on his trunk: chest plates, collar bones, the arch of the ribs, three pairs of cushions."""
    for q in (-1, 1):
        F.oval((q*70, top-88, 64), (78, 56, 38), 24)
        F.oval((q*124, top-90, 14), (48, 78, 62), 32)
        F.oval((q*118, top-250, -12), (40, 110, 72), 40)  # the broad muscle of the back
        cord(spline([F(q*6, top+52, 0, 46), F(q*72, top+32, -14, 50), F(q*140, top-4, -22, 54)], 5), 34)
        cord(spline([F(q*12, top+20, 72, 7), F(q*78, top+30, 60, 8), F(q*146, top+16, 20, 8)], 5), 13)
    on = lambda x, y, r: (*(front(*F(x, y)[:2]) or F(x, y, 90)), r)
    k = strong
    crease(None, [on(0, top-4, 12), on(0, top-80, 13), on(0, top-140, 15)], -14*k)
    crease(None, [on(0, top-160, 16), on(0, mid+60, 16), on(0, mid-50, 16), on(0, mid-130, 14)], -8*k)
    for q in (-1, 1):
        crease(None, [on(q*8, top-142, 12), on(q*60, top-152, 14), on(q*112, top-126, 15), on(q*136, top-90, 13)], -15*k)
        crease(None, [on(q*8, top-162, 12), on(q*46, top-216, 15), on(q*86, top-286, 17), on(q*100, mid-40, 16), on(q*84, mid-120, 14)], -14*k)
        for y in (top-224, top-282, top-338):
            crease(None, [on(0, y-2, 15), on(q*22, y, 17), on(q*46, y+4, 17), on(q*66, y+8, 14)], -4.6*k)
        for i in range(4):  # the ribs along the side
            y = top-176-36*i
            crease(None, [on(q*(92+5*i), y-14, 9), on(q*(112+3*i), y+2, 10), on(q*(128+1*i), y+22, 9)], 4.6*k)
        oval(on(q*72, top-116, 0)[:3], (7, 7, 5), 4)
    oval(on(0, mid-6, 0)[:3], (7, 10, 9), 7, True)


EYE = np.array([0, 118, -6.])  # the middle of a head, from which its skin is found


def cast_out(az, el):
    """The skin of a head in a direction, 0 in front, and its normal."""
    a_, b_ = np.radians(az), np.radians(el)
    d = np.array([np.sin(a_)*np.cos(b_), np.sin(b_), np.cos(a_)*np.cos(b_)])
    r = np.arange(20, 190, .8)
    i = np.rint((EYE+d*r[:, None]-s.origin)/s.step).astype(int)
    ok = ((i >= 1) & (i < np.array(s.field.shape)-1)).all(1)
    i, r = i[ok], r[ok]
    k = np.where(s.field[i[:, 0], i[:, 1], i[:, 2]] < 0)[0]
    if not len(k):
        return None
    q = i[k[-1]]
    n = np.array([s.field[tuple(q+u)]-s.field[tuple(q-u)] for u in np.eye(3, dtype=int)*2 if True]) if (q > 2).all() and (q < np.array(s.field.shape)-3).all() else d
    return EYE+d*r[k[-1]], unit(unit(n)+.6*d)


def tufts(seats, seed=1, long=17, r=9.5, lift=3., curl=1.):
    """Chiselled locks, each a small comma. seats: direction about the head, height over its middle, the way it lies in degrees (0 down, 90 to the viewer's right as one faces it), size."""
    rng = np.random.default_rng(seed)
    there = [(cast_out(az, el), lie, size) for az, el, lie, size in seats]
    for hit, lie, size in there:
        if hit is None:
            continue
        q, n_ = hit
        side = np.cross([0, 1, 0], n_)
        side = unit(side) if np.linalg.norm(side) > .05 else np.array([1., 0, 0])
        down = -np.cross(n_, side)
        o = np.radians(lie+rng.uniform(-12, 12))
        bend = curl*(1 if rng.random() < .5 else -1)*rng.uniform(.6, 1.1)
        p = np.cumsum([(down*np.cos(o+bend*(u+1)*.75)+side*np.sin(o+bend*(u+1)*.75))*long*size*.42 for u in np.linspace(-1, 1, 6)], 0)
        p = p-p[2]+q
        cord(spline([(*(x+n_*(lift+5.5*np.sin(np.pi*(i+.7)/6.2)-(i == 5)*3)), r*size*(.62+.5*np.sin(np.pi*(i+1)/6.6))*(1-.5*(i == 5))) for i, x in enumerate(p)], 3), 2.2)


def waves(ends, locks=15, pole=(.12, .93, -.3), thick=1., swirl=.3, ripple=1., strands=3, seed=3.1, deep=9.):
    """One head of hair in thick locks that run from the crown and curl at their ends. ends: for directions about the head, how low the hair comes."""
    x, y, z = np.ix_(*s.coord)
    mid = np.array([0, 138, -8.])
    d = [(x-mid[0])/80, (y-mid[1])/100, (z-mid[2])/96]
    r_ = np.sqrt(d[0]**2+d[1]**2+d[2]**2)+1e-6
    P = unit(np.array(pole))
    U = unit(np.cross(P, [0, 0, 1]))
    V = np.cross(P, U)
    far = np.arccos(np.clip((d[0]*P[0]+d[1]*P[1]+d[2]*P[2])/r_, -1, 1))
    turn = np.arctan2(d[0]*V[0]+d[1]*V[1]+d[2]*V[2], d[0]*U[0]+d[1]*U[1]+d[2]*U[2])
    u = locks*(turn+swirl*far+ripple*(.16*np.sin(far*7.2+turn*3)+.07*np.sin(far*13-turn*4)))/(2*np.pi)
    n = np.floor(u) % locks
    own = lambda q: np.modf(np.abs(np.sin((n+seed)*q)*437.58))[0]
    f_ = u-np.floor(u)
    lock_ = np.sin(np.pi*f_)**.6
    strand = np.abs(np.sin(np.pi*(f_*strands+.3*np.sin(far*8+7*own(5.3)))))**.7
    swell = .5+.5*np.sin(far*(9+2*own(2.9))+6.3*own(7.7))
    az = np.degrees(np.arctan2(x, z-mid[2]))
    a_, b_ = zip(*ends)
    low = np.interp(az, a_, b_)+12*(1-lock_)-5+11*own(8.7)
    hair = ease((y-low)/7+.5)
    bulk = np.interp(y, [20, 90, 150, 200, 226, 246], [13, 15, 15, 13, 9, 2])*(.45+.55*ease((y-low)/30))*thick
    s.field -= (hair*(bulk*(.55+.45*swell)+(deep*lock_*(.4+.6*swell)+2.4*strand*lock_)*ease((far-.06)/.5))).astype('f')
    s.field = np.maximum(s.field, y-250).astype('f')


def shout(wide=1., tall=1.):
    """An open mouth: the lips stand apart over a dark hollow."""
    oval([0, 57, 66], [31, 17, 20], 9)
    oval([0, 54, 84], [16*wide, 7.4*tall, 19], 3, True)
    ring_ = lambda rows: [(q*u*wide, 54+(h-54)*tall**.6, z, r) for q, part in ((-1, rows[:0:-1]), (1, rows)) for u, h, z, r in part]
    cord(ring_([(0, 64, 86, 3.8), (7, 65.6, 85.5, 4.2), (16, 63, 80.5, 3.6), (26, 56, 70, 2.4)]), 2.5)
    cord(ring_([(0, 43.6, 84, 4.8), (9, 44, 82.6, 4.6), (18, 48, 77, 3.8), (26, 55, 69, 2.4)]), 2.5)


def seats(low, gap=17, lie=None, size=1., top=86, seed=3, keep=None):
    """Staggered places for locks over the hair. low(az): where the hair begins; lie(az, el): which way a lock lies."""
    rng = np.random.default_rng(seed)
    out = []
    for i, el in enumerate(np.arange(-62, top, gap*.82)):
        n = max(3, int(round(360*np.cos(np.radians(el))/gap)))
        for k in range(n):
            az = (k+.5*(i % 2))*360/n-180+rng.uniform(-.14, .14)*360/n
            e_ = el+rng.uniform(-2, 2)
            if (e_ > low(az)) if keep is None else keep(az, e_):
                out.append((az, e_, lie(az, e_) if lie else 0, size*rng.uniform(.88, 1.14)))
    return out


def sandal(q, out, left, scale=1., lift=0., limit=1500, high=True):
    """A bare foot on a thick sole, straps over the instep and about the ankle. q: under the ankle; out: degrees to the viewer's right; left: his left foot."""
    u = 1 if left else -1  # the little toe is on this side
    s.reset([-64, -4, -78], [64, 176, 214], 2.8)
    if high:
        cord([(0, 124, -14, 33), (0, 78, -10, 36)], 10)
    oval((0, 28, -32), (30, 32, 34), 14)
    cord(spline([(0, 120, -24, 24), (0, 78, -30, 23), (0, 40, -36, 27)], 4), 12)  # the tendon runs into the heel
    cord(spline([(0, 84, -12, 33), (0, 46, -6, 33), (0, 32, 34, 32)], 4), 12)
    cord([(0, 24, -34, 29), (0, 24, 40, 33)], 14)
    oval((-u*33, 84, -8), (10, 15, 14), 9)
    oval((u*33, 76, -14), (10, 15, 14), 9)
    cord(spline([(0, 84, 2, 35), (u*1, 64, 42, 33), (u*2, 44, 86, 29), (u*3, 29, 122, 23)], 5), 16)
    cord(spline([(-u*22, 26, 60, 20), (-u*27, 22, 112, 20), (-u*26, 18, 138, 17)], 4), 12)
    cord(spline([(u*18, 22, 20, 22), (u*28, 19, 76, 19), (u*32, 16, 112, 16)], 4), 12)
    for i, (x, z, r) in enumerate(((-28, 192, 14.5), (-7, 196, 11.5), (9, 186, 11), (23, 172, 10.5), (36, 155, 10))):
        z0 = 134-7*i
        cord(spline([(u*x*.94, 20, z0, r*.94), (u*x, 21, (z0+z)/2+4, r*.84), (u*x, 13, z-4, r), (u*x, 10, z+2, r*.85)], 4), 3.2)
        oval((u*x, 13+r*.9, z+1), (r*.52, 2.4, r*.5), 1.5, True)
    straps = []
    for side, top in ((84, 92), (18, 30)):  # two straps lie on the foot, from sole to sole
        rows = []
        for o in np.radians(np.linspace(-104, 104, 17)):
            d, mid = np.array([np.sin(o), np.cos(o), 0]), np.array([0, 16, top+(side-top)*abs(o/1.8)**1.5])
            far = np.arange(0, 100, .8)
            i = np.rint((mid+d*far[:, None]-s.origin)/s.step).astype(int)
            i = np.clip(i, 0, np.array(s.field.shape)-1)
            k = np.where(s.field[i[:, 0], i[:, 1], i[:, 2]] < 0)[0]
            rows.append((*(mid+d*(far[k[-1]]+2.2 if len(k) else 30)), 5.6))
        straps.append([(rows[0][0], -2, rows[0][2], 5.6)]+rows+[(rows[-1][0], -2, rows[-1][2], 5.6)])
    v, f = mesh(limit, 1)
    edge = [(-28, -72), (28, -72), (40, -40), (37, 10), (46, 70), (53, 120), (50, 158), (38, 184), (16, 204), (-14, 212), (-38, 206), (-48, 176), (-46, 120), (-38, 60), (-38, 0), (-40, -44)]
    k = np.array([(u*x, z) for x, z in edge], float)
    n = len(k)
    sole_v = np.array([(x, 4, z) for x, z in k]+[(x, -15, z) for x, z in k])
    sole_f = [(0, i, i+1) for i in range(1, n-1)]+[(n, n+i+1, n+i) for i in range(1, n-1)]+[q_ for i in range(n) for q_ in ((i, n+i, n+(i+1) % n), (i, n+(i+1) % n, (i+1) % n))]
    sole_f = np.array(sole_f)
    p = sole_v[sole_f]
    if np.einsum('ij,ij', p[:, 0], np.cross(p[:, 1], p[:, 2])) < 0:
        sole_f = sole_f[:, ::-1]
    bands = [w.tube(rows) for rows in straps]
    c_, n_ = np.cos(np.radians(out)), np.sin(np.radians(out))
    return [(v_@np.array([[c_, 0, -n_], [0, 1, 0], [n_, 0, c_]])*scale+[q[0], q[1]+15*scale+lift, q[2]], f_) for v_, f_ in [(v, f), (sole_v, sole_f)]+bands]


def gaze(knit=0., deep=1.):
    """Deep eyes under a strong brow, a straight nose that runs on from the forehead."""
    for q in (-1, 1):
        oval([q*17, 101, 97], [5, 13, 9], 7, True)
        oval([q*31, 121, 94], [20, 9.5, 13*deep], 6, True)
        oval([q*32, 121, 62.5], [16.5, 11.5, 17.5], 2)
        cord(spline([(q*8, 137-4*knit, 92, 4.4), (q*22, 143-1*knit, 89.5, 5.8), (q*42, 144+1*knit, 78, 5.4), (q*59, 134, 57, 2.6)], 4), 8)
        cord(spline([(q*14, 120, 75, 2), (q*23, 130.5, 82, 3), (q*37, 130.5, 80, 3), (q*51, 120, 66, 2.2)], 4), 2)
        cord(spline([(q*14, 117, 75, 1.6), (q*25, 109.5, 78.5, 2.3), (q*38, 110, 76.6, 2.3), (q*50, 117, 67, 1.6)], 4), 2)
        cord(spline([(q*15, 120.5, 83, 1.6), (q*24, 126.6, 84.6, 2.1), (q*36, 126.6, 82.6, 2.1), (q*50, 120, 69, 1.6)], 4), 1, True)
        cord(spline([(q*16, 117.5, 83, 1.2), (q*25, 112.8, 84, 1.5), (q*37, 113.2, 82, 1.5), (q*49, 117.5, 69, 1.2)], 4), 1, True)
    cord(spline([(0, 150, 84, 7), (0, 132, 89, 5.6), (0, 108, 97, 5.8), (0, 93, 101, 6.4)], 4), 8)


def neckless(part, low=-6, keep=60):
    """A head without its own neck: that of the body reaches up into it."""
    v, f = part[0].copy(), part[1]
    t = ease((keep-np.hypot(v[:, 0], v[:, 2]+21))/10)*(v[:, 1] < low)
    v[:, 1] += t*(low-v[:, 1])*.9
    v[:, 0] *= 1-.55*t
    v[:, 2] = (v[:, 2]+21)*(1-.55*t)-21
    return v, f


def slab(corners, top, low, under=None):
    """A flat block over four corners, x and z, going round."""
    p = np.array(corners, float)
    q = np.array(under, float) if under is not None else p
    v = np.array([(x, top, z) for x, z in p]+[(x, low, z) for x, z in q])
    f = [(0, 1, 2), (0, 2, 3), (4, 6, 5), (4, 7, 6)]
    for i in range(4):
        j = (i+1) % 4
        f += [(i, i+4, j+4), (i, j+4, j)]
    f = np.array(f)
    p = v[f]-v.mean(0)
    return (v, f[:, ::-1]) if np.einsum('ij,ij', p[:, 0], np.cross(p[:, 1], p[:, 2])) < 0 else (v, f)


def plinth():
    x, z, h = PLINTH
    return slab([(-x, z), (x, z), (x, -z), (-x, -z)], 0, -h)


# ---- Demosthenes ----

DEM = Frame([(0, 0, -20, 0, 0), (700, -8, -24, -4, 0), (880, -12, -26, -8, 0), (1060, -12, -30, -12, 0), (1250, 0, -38, -17, 1), (1400, 4, -46, -18, 1), (1500, -4, -34, -10, 0)])


def dem_body():
    """The bare trunk of the speaker with both arms: the left one across the chest, the right one down and open."""
    s.reset([-290, 890, -262], [262, 1624, 250], 3.8)
    torso(DEM, [(880, 148, 102, 0), (960, 146, 100, 0), (1040, 134, 94, 2), (1110, 130, 95, 4), (1180, 139, 101, 4), (1250, 152, 108, 2), (1320, 158, 106, 0), (1380, 142, 88, -4), (1430, 106, 66, -6), (1468, 62, 52, -4)])
    cord(spline([(-4, 1440, -44, 58), (-5, 1490, -34, 49), (-3, 1560, -18, 47)], 5), 22)
    man(DEM, 1394, 1096, 1.35)
    for q in (-1, 1):  # the two cords of the neck
        cord(spline([DEM(q*10, 1422, 58, 8), (q*24-4, 1480, 2, 10), (q*42-3, 1560, -24, 11)], 5), 12)
    # his left arm
    limb([(160, 1392, -38, 52), (168, 1350, -8, 50), (156, 1290, 44, 43), (132, 1240, 88, 37), (104, 1204, 130, 32), (84, 1196, 150, 33), (44, 1226, 158, 36), (-8, 1276, 156, 31), (-62, 1328, 150, 25), (-96, 1358, 148, 23)], 20)
    for rows, k in (([(180, 1398, -30, 32), (192, 1346, 2, 34), (176, 1292, 40, 19)], 16), ([(146, 1332, 30, 22), (128, 1284, 70, 29), (104, 1242, 112, 16)], 12), ([(168, 1290, 26, 24), (142, 1226, 72, 28), (112, 1192, 114, 14)], 12), ([(84, 1218, 158, 20), (40, 1250, 168, 25), (-10, 1292, 163, 12)], 12), ([(96, 1186, 144, 13), (36, 1208, 150, 21), (-30, 1276, 146, 12)], 12)):
        limb(rows, k)
    oval((92, 1184, 142), (15, 13, 15), 9)
    paw((-150, 1392, 169), (-.786, .473, .401), (-.3, .1, -.95), 1.1)
    # the right one, its elbow behind him
    limb([(-142, 1392, -92, 54), (-152, 1330, -118, 47), (-160, 1250, -154, 39), (-166, 1160, -190, 33), (-168, 1128, -182, 34), (-171, 1102, -130, 35), (-178, 1080, -60, 30), (-184, 1060, 0, 25), (-190, 1044, 34, 24)], 20)
    for rows, k in (([(-156, 1394, -96, 36), (-170, 1344, -108, 36), (-170, 1280, -126, 18)], 16), ([(-150, 1316, -84, 21), (-156, 1250, -114, 30), (-162, 1180, -152, 16)], 12), ([(-154, 1320, -146, 24), (-162, 1250, -178, 28), (-168, 1180, -202, 15)], 12), ([(-178, 1154, -172, 19), (-184, 1122, -116, 25), (-182, 1088, -50, 12)], 12), ([(-156, 1114, -170, 15), (-162, 1082, -106, 21), (-174, 1062, -40, 11)], 12)):
        limb(rows, k)
    oval((-170, 1138, -206), (14, 15, 12), 9)
    paw((-203, 1012, 79), (-.35, -.61, .71), (.75, .35, .55), 1.1, True)
    # the collar bones over the shoulders and the hollow of the arm
    for q in (-1, 1):
        crease(None, [(*(front(*DEM(q*u, h)[:2]) or DEM(q*u, h, 90)), r) for u, h, r in ((20, 1400, 11), (74, 1408, 13), (124, 1394, 12))], -8)
    return mesh(12500)


def ring(mid, half, rows, k=7):
    """A strand of cloth about the body. rows: direction, height, how far it stands out, radius."""
    cord([(mid[0]+(half[0]+o)*np.sin(np.radians(q)), y, mid[1]+(half[1]+o)*np.cos(np.radians(q)), r) for q, y, o, r in spline([tuple(map(float, u)) for u in rows], 5)], k)


def dem_cloth():
    """The cloak: from behind it is rolled about the hips and falls over both legs to the ankles."""
    s.reset([-330, 40, -330], [330, 1130, 220], 4.8)
    tower([(50, -10, -46, 180, 120, 0), (200, -10, -40, 172, 97, 0), (350, -9, -34, 164, 82, 0), (520, -8, -32, 160, 76, 0), (700, -10, -34, 158, 84, -4), (850, -12, -32, 162, 97, -8), (960, -14, -30, 156, 101, -9), (1060, -12, -30, 140, 98, -12)], 8)
    # the legs press through it
    cord(spline([(-84, 930, -28, 92), (-98, 760, 6, 84), (-116, 590, 36, 62), (-122, 520, 44, 55), (-132, 330, 14, 57), (-143, 150, 6, 53), (-146, 60, 6, 57)], 6), 30)
    cord(spline([(76, 930, -30, 94), (102, 740, -6, 82), (130, 570, 10, 60), (137, 505, 9, 53), (140, 330, -26, 55), (158, 170, -66, 50), (172, 60, -98, 54)], 6), 30)
    oval((-121, 540, 86), (32, 40, 22), 20)
    oval((136, 526, 50), (30, 38, 20), 20)
    # it trails behind his right leg, and behind the left one
    cord(spline([(-108, 640, -84, 26), (-136, 440, -104, 31), (-146, 260, -128, 34), (-150, 50, -158, 40)], 6), 34)
    cord(spline([(112, 640, -84, 20), (132, 380, -96, 25), (146, 50, -122, 30)], 6), 34)
    mid = (-10, -36)
    # between the legs it falls straight down, in deep folds
    for rows, high in (([(-22, 930, 13), (-16, 720, 15), (-12, 480, 17), (-14, 240, 20), (-18, 50, 24)], 24), ([(-2, 900, 12), (4, 660, 14), (10, 380, 17), (10, 50, 22)], 22), ([(-36, 600, 12), (-31, 320, 15), (-33, 50, 20)], 20), ([(26, 680, 12), (30, 380, 15), (28, 50, 19)], 20),
                       ([(-11, 860, 10), (-5, 560, 12), (-2, 300, 14), (-3, 50, 16)], -18), ([(-28, 760, 10), (-22, 420, 13), (-25, 50, 16)], -18), ([(16, 740, 10), (20, 400, 13), (19, 50, 16)], -18)):
        fold(rows, high, mid)
    # at the back, from the hips to the ground
    for i, az in enumerate((104, 117, 131, 145, 158, 171, 184, 197, 210, 222, 233, 244)):
        k = 1 if i % 2 == 0 else -.9
        fold([(180+(az-180)*.84, 920, 12), (180+(az-180)*.95, 560, 15), (180+(az-180)*1.03, 50, 21)], 19*k, mid)
    # his right thigh: the swag that comes round from the back and dips under the knee, two creases on the shin
    lip([(-142, 900, 15), (-126, 740, 17), (-100, 638, 18), (-70, 604, 16), (-44, 634, 11), (-30, 700, 9)], 26, mid)
    lip([(-132, 960, 13), (-108, 892, 15), (-80, 850, 14), (-52, 842, 10)], 13, mid)
    lip([(-136, 780, 15), (-118, 690, 15), (-98, 652, 13), (-80, 640, 10)], 10, mid)
    lip([(-118, 560, 11), (-98, 440, 13), (-76, 414, 13), (-54, 436, 10), (-42, 480, 8)], 17, mid)
    lip([(-122, 400, 11), (-100, 262, 12), (-76, 236, 12), (-54, 250, 9)], 14, mid)
    lip([(-92, 486, 10), (-72, 500, 11), (-52, 540, 9)], 9, mid)
    fold([(-124, 560, 13), (-118, 320, 15), (-112, 60, 18)], 17, mid)
    fold([(-113, 480, 11), (-107, 260, 13), (-102, 60, 15)], -15, mid)
    # his left leg stays plain, with two long lines beside it
    fold([(50, 700, 11), (55, 440, 12), (54, 220, 14), (52, 60, 16)], -13, mid)
    fold([(88, 860, 12), (93, 560, 13), (96, 280, 15), (96, 60, 17)], 13, mid)
    fold([(80, 640, 11), (85, 360, 12), (87, 60, 15)], -11, mid)
    for q in (40, 62, 82):  # gathered under the belt
        lip([(q, 1000, 9), (q-3, 900, 11), (q-5, 800, 8)], 8, mid, .9)
    # the hem turns out over the feet, lower behind
    x, y, z = np.ix_(*s.coord)
    az = np.degrees(np.arctan2(x-mid[0], z-mid[1]))
    hem = np.interp(az, [-180, -130, -90, -50, -20, 10, 40, 90, 140, 180], [58, 66, 80, 104, 84, 84, 98, 88, 62, 58])+6*np.sin(az/6.3)
    s.field = np.maximum(s.field-20*np.exp(-((y-hem)/34)**2)*(.6+.4*np.sin(az/6.3)), hem-y).astype('f')
    return mesh(11000)


def along(mid, half, rows, high, k=1.):
    """A crease about the body. rows: direction, height, how far out, half width."""
    crease(None, [(mid[0]+(half[0]+o)*np.sin(np.radians(q)), y, mid[1]+(half[1]+o)*np.cos(np.radians(q)), r*k) for q, y, o, r in spline([tuple(map(float, u)) for u in rows], 5)], high)


def dem_roll():
    """The edge of the cloak rolled about his hips: gathered at the left one, it spreads over the belly and hangs over the right one."""
    s.reset([-240, 800, -230], [240, 1150, 200], 3.8)
    mid, half = (-13, -30), (143, 99)
    tower([(950, -14, -30, 156, 104, -9), (1000, -13, -30, 153, 104, -10), (1084, -12, -30, 139, 99, -12)], 8)
    a_ = [(-182, 1066, 6, 24), (-120, 1074, 9, 24), (-84, 1074, 9, 23), (-48, 1052, 7, 21), (-10, 1046, 6, 21), (28, 1068, 8, 23), (70, 1090, 11, 26), (112, 1090, 11, 27), (178, 1066, 6, 24)]
    b_ = [(-182, 1026, 9, 24), (-122, 1032, 13, 25), (-90, 1030, 16, 25), (-58, 1000, 13, 23), (-22, 990, 9, 21), (16, 1022, 10, 22), (58, 1060, 12, 25), (112, 1058, 12, 26), (178, 1026, 9, 24)]
    c_ = [(-182, 988, 8, 23), (-126, 992, 14, 24), (-98, 984, 19, 26), (-70, 946, 16, 23), (-38, 936, 9, 18), (0, 966, 8, 17), (46, 1026, 9, 20), (112, 1030, 8, 22), (178, 988, 8, 23)]
    for rows in (a_, b_, c_):
        ring(mid, half, rows, 12)
    # the end that is tucked in slants down over the right hip
    ring(mid, half, [(-126, 1076, 12, 14), (-102, 1056, 24, 22), (-80, 1000, 27, 24), (-58, 938, 20, 20), (-34, 906, 9, 11)], 9)
    for p, q in ((a_, b_), (b_, c_)):
        along(mid, half, [(u[0], (u[1]+v[1])/2+1, (u[2]+v[2])/2+14, 8) for u, v in zip(p, q)], -13)
    for rows, high in (([(-96, 1086, 34, 8), (-70, 1040, 32, 9), (-44, 984, 28, 9), (-14, 950, 24, 9), (14, 956, 20, 7)], -12), ([(-112, 1046, 40, 7), (-92, 1000, 46, 8), (-70, 942, 40, 8), (-48, 908, 28, 7)], -10), ([(-60, 1066, 26, 7), (-34, 1036, 25, 8), (0, 1030, 25, 8), (30, 1060, 28, 7)], -7),
                       ([(40, 1092, 32, 7), (70, 1104, 36, 8), (100, 1102, 36, 8), (130, 1096, 32, 7)], -8), ([(-40, 960, 24, 7), (-8, 972, 22, 8), (26, 1012, 24, 8), (60, 1046, 30, 7)], 8)):
        along(mid, half, rows, high)
    return mesh(4600)


def dem_mantle():
    """What goes up behind his back and comes over the left shoulder in two thick rolls."""
    s.reset([-240, 980, -260], [270, 1540, 170], 4.6)
    wrap([(980, -8, -32, 150, 112), (1100, -8, -34, 142, 112), (1200, 0, -40, 150, 118), (1300, 4, -50, 146, 112), (1400, 14, -56, 134, 98), (1450, 36, -54, 108, 80)], span=(112, 236), k=8, hollow=20,
         folds=m.pleats(rear((112, 130, 145, 164, 178, 196, 212, 229), 1.05), lambda h: float(np.interp(h, [990, 1250, 1440], [22, 20, 12])), 990, 1440),
         top=about((106, 1440), (130, 1456), (176, 1400), (236, 1180)))
    for rows, k in (([(96, 1040, -128, 18), (112, 1150, -144, 23), (136, 1290, -152, 26), (144, 1390, -124, 29), (106, 1464, -56, 31), (66, 1460, 10, 29), (24, 1424, 60, 27), (-20, 1376, 88, 25), (-54, 1328, 96, 18)], 6),
                    ([(128, 1040, -108, 17), (146, 1150, -122, 22), (174, 1290, -124, 25), (184, 1388, -88, 28), (162, 1444, -28, 31), (118, 1438, 36, 31), (70, 1398, 80, 29), (20, 1346, 102, 26), (-18, 1302, 102, 17)], 5)):
        cord(spline(rows, 6), k)
    crease(None, [(120, 1060, -142, 8), (136, 1180, -154, 9), (160, 1320, -152, 9), (164, 1438, -98, 8), (126, 1476, -40, 8), (88, 1468, 30, 8), (40, 1424, 84, 8), (-4, 1366, 108, 7)], -11)
    crease(None, [(196, 1420, -56, 7), (162, 1466, 0, 7), (114, 1454, 66, 7), (60, 1396, 112, 7)], -7)
    crease(None, [(112, 1494, -50, 7), (70, 1486, 14, 7), (26, 1448, 70, 7)], -6)
    return mesh(3600)


def dem_pillar():
    """A slim square pillar with a spreading head, on it a sheet and a half opened scroll."""
    def turn(part):
        k, n = np.cos(np.radians(9)), np.sin(np.radians(9))
        v, f = part
        return v@np.array([[k, 0, -n], [0, 1, 0], [n, 0, k]])+[24, 0, 96], f
    out = []
    out.append(turn(frustum([(-2, 51, 64, 14, 0), (654, 50, 61, 14, 2), (758, 73, 88, 16, 18), (758.5, 76, 92, 1, 20), (836, 77, 93, 1, 20)])))
    # the sheet hangs over its front and its left edge
    g = []
    for u in np.linspace(0, 1, 9):
        row = []
        for v in np.linspace(0, 1, 9):
            x = -112+u*176
            z = 30+v*130
            drop = 52*max(0, (.38-u)/.38)**1.5+30*max(0, (v-.72)/.28)**1.6+14*max(0, .3-v)*max(0, .5-u)*4
            row.append((x+18*max(0, .38-u), 850-drop+5*np.sin(u*9+v*3), z-10*max(0, v-.8)))
        g.append(row)
    out.append(turn(a.leaf(np.array(g, float), 20)))
    roll = [(x, y, z) for x, y, z in ((-62, 914, 66), (122, 890, 92))]
    out.append(w.rod(roll[0], roll[1], [(18, 16), (20, 0), (31, 0), (33, 6), (33, 90), (31, 178), (29, 184), (18, 184), (17, 168)], 16))
    return out


def dem_feet():
    return sandal((-165, 0, 40), -11, False, .98)+sandal((170, 0, -90), 17, True, .95)


def on_skin(base, d):
    """The skin of a head in a direction from its middle, and the way out of it. base: the field before any lock was laid."""
    r = np.arange(20, 190, .6)
    i = np.rint((EYE+d*r[:, None]-s.origin)/s.step).astype(int)
    ok = ((i >= 2) & (i < np.array(base.shape)-3)).all(1)
    i, r = i[ok], r[ok]
    k = np.where(base[i[:, 0], i[:, 1], i[:, 2]] < 0)[0]
    if not len(k):
        return None
    q = i[k[-1]]
    n = np.array([base[tuple(q+u)]-base[tuple(q-u)] for u in np.eye(3, dtype=int)*2])
    return EYE+d*r[k[-1]], unit(unit(n)+.5*d)


LOCK, CURL = (.5, .8, .97, 1, .95, .8, .5), (.45, .75, .95, 1.06, 1.12, 1.04, .7)


def lay(base, az, el, lie, long, r, bend=0., lift=.3, form=LOCK, k=1.6, tip=.25):
    """One lock that follows the head. lie: 0 down, 90 to the viewer's right; bend: how far it turns on its way; tip: how much its end stands off."""
    o, b = np.radians(az), np.radians(el)
    hit = on_skin(base, np.array([np.sin(o)*np.cos(b), np.sin(b), np.cos(o)*np.cos(b)]))
    o, rows = np.radians(lie)-bend/2, []
    for i, wide in enumerate(form):
        if hit is None:
            return
        q, n_ = hit
        rows.append((*(q+n_*r*(lift+tip*(i/6)**2)), r*wide))
        side = np.cross([0, 1, 0], n_)
        side = unit(side) if np.linalg.norm(side) > .05 else np.array([1., 0, 0])
        q = q+(-np.cross(n_, side)*np.cos(o)+side*np.sin(o))*long/6
        o += bend/6
        hit = on_skin(base, unit(q-EYE))
    cord(spline(rows, 3), k)


def about_head():
    """For every point: the direction from the middle of the head, round it and above it, in degrees."""
    x, y, z = np.ix_(*s.coord)
    x, y, z = x-EYE[0], y-EYE[1], z-EYE[2]
    return np.degrees(np.arctan2(x, z)), np.degrees(np.arctan2(y, np.sqrt(x*x+z*z)))


UPPER = ([0, 13, 21, 30, 42, 58, 74, 92], [-43, -42, -38, -33, -30, -25, -13, 2])  # the beard: its upper edge by the direction, and the lower one
LOWER = ([0, 30, 60, 80, 92], [-67, -65, -57, -48, -40])


def beard(rows, gap, lie, long, r, bend=0., thick=8., form=LOCK, last=1., seed=3, tip=.25):
    """A close beard: a bed that stands off the cheek, and on it short locks in even rows along the jaw, each row over the next one down."""
    rng = np.random.default_rng(seed)
    az, el = about_head()
    far = np.abs(az)
    s.field -= (thick*ease((np.interp(far, *UPPER)-el)/6+.5)*ease((el-np.interp(far, *LOWER))/8+.5)*ease((95-far)/8+.5)).astype('f')
    base = s.field.copy()
    for j_ in range(rows)[::-1]:
        t = (j_+.35)/rows
        o = .5*(j_ % 2)*gap/60
        o = np.degrees(o)
        big = last if j_ == rows-1 else 1
        while o < 91:
            up, low = np.interp(o, *UPPER), np.interp(o, *LOWER)
            h = up+(low-up)*t
            for q in ((-1, 1) if o else (1,)):
                lay(base, q*o, h+rng.uniform(-.8, .8), q*lie(o, t)+rng.uniform(-5, 5), long*rng.uniform(.92, 1.08)*big, r*rng.uniform(.94, 1.06)*big, q*bend*(1 if j_ % 2 else -1), .25, form, 1.3, tip)
            o += np.degrees(gap*big/(74*np.cos(np.radians(h))))


def scalp(line, thick):
    """The bed of the hair. line: how high above the middle of the head it begins, by the direction."""
    az, el = about_head()
    s.field -= (thick*ease((el-np.interp(np.abs(az), *line))/7+.5)).astype('f')
    return s.field.copy()


def sage(mouth, knit, lids=1., over=None, lean=1.):
    """The bare face of a lean bearded man: high cheekbones, deep eyes under a strong brow, the mouth open. mouth: half width, half height, how far the corners hang. over: what is laid on."""
    s.reset([-122, -112, -146], [122, 290, 136], 1.5)
    s.section([(-112, 0, -24, 44, 44), (-50, 0, -21, 42, 44), (-10, 0, -9, 40, 48), (6, 0, 2, 42, 54), (24, 0, 6, 50, 63), (46, 0, 6, 59, 71), (76, 0, 4, 68, 79),
               (110, 0, 0, 74, 87), (150, 0, 0, 77, 93), (188, 0, -3, 75, 91), (216, 0, -6, 62, 77), (236, 0, -8, 40, 49), (247, 0, -9, 10, 13)], 1, 6)
    oval([0, 204, -9], [46, 52, 58], 14)
    oval([0, 57, 56], [36, 30, 25], 24)
    oval([0, 15, 60], [24, 17, 18], 20)
    for q in (-1, 1):
        oval([q*46, 101, 54], [22, 12, 24], 20)
        crease(None, [(q*62, 92, 56, 11), (q*52, 76, 66, 13), (q*42, 58, 66, 11)], -7*lean)
        cord(spline([(q*7, 135-4*knit, 90, 4.4), (q*20, 141.5-knit, 91, 5.6), (q*39, 144, 82, 5.6), (q*57, 136, 61, 3)], 4), 12)
        oval([q*31, 121, 97], [21, 11.5, 17], 6, True)
        oval([q*15.5, 114, 97], [5.5, 13, 10], 7, True)
        oval([q*32, 120, 63.5], [17.5, 12.5*lids, 18.5], 1)
        cord(spline([(q*14, 117, 77, 2), (q*23, 120+9*lids, 83, 3), (q*36, 120+9.8*lids, 81.5, 3.2), (q*52, 118, 66.5, 2.4)], 4), 1.2)
        cord(spline([(q*14, 116.5, 77, 1.8), (q*24, 120-9*lids, 80.5, 2.5), (q*38, 120-9*lids, 78.5, 2.5), (q*51, 117, 67, 1.8)], 4), 1.2)
    cord(spline([(0, 151, 84, 6.4), (0, 131, 90, 6), (0, 109, 98, 6.3), (0, 95, 103, 7.2), (0, 88, 100, 6.2)], 4), 8)
    a_, b_, hang = mouth
    both = lambda rows: [(q*u, *k) for q, part in ((-1, rows[:0:-1]), (1, rows)) for u, *k in part]
    oval([0, 55, 88], [a_, b_, 24], 2, True)
    cord(spline(both([(0, 56+b_, 86, 3.2), (a_*.5, 56.5+b_, 84.5, 3.5), (a_*.98, 55+b_*.5, 78, 3.2), (a_*1.4, 52-hang, 69, 2.2)]), 4), 2)
    cord(spline(both([(0, 51-b_, 86.5, 5.2), (a_*.52, 51.5-b_, 84.5, 5), (a_, 53-b_*.6-hang*.4, 77.5, 4), (a_*1.4, 51-hang, 69, 2.4)]), 4), 2)
    for q in (-1, 1):
        oval([q*9.8, 88, 92], [6.4, 6.6, 9.5], 3.5)
        oval([q*5.4, 81.5, 96], [2.9, 2.6, 5], 1.2, True)
        crease(None, [(q*15, 88, 86, 4), (q*25, 76, 82, 5), (q*32, 62, 74, 4.5)], -4)
    over()
    return mesh(16000, 1, [((0, 90, 80), 62, 4.)])


def youth(over, knit=0., lids=1., jaw=1., open_=0., nose=1., limit=14000, firm=0.):
    """A smooth face without a beard. jaw: how broad and how far forward the chin is; open_: how far the lips are parted; firm: how far chin and lips stand out in profile."""
    s.reset([-122, -112, -160], [122, 290, 136], 1.5)
    s.section([(-112, 0, -24, 42, 42), (-50, 0, -21, 41, 43), (-10, 0, -9, 41, 48), (4, 0, 3, 40*jaw, 54), (20, 0, 7, 51*jaw, 65), (46, 0, 6, 60*jaw**.7, 73), (76, 0, 4, 67, 80),
               (110, 0, 0, 72, 87), (150, 0, 0, 76, 93), (188, 0, -3, 75, 91), (216, 0, -6, 62, 77), (236, 0, -8, 40, 49), (247, 0, -9, 10, 13)], 1, 6)
    oval([0, 204, -9], [46, 52, 58], 14)
    oval([0, 57, 58], [33, 26, 25], 22)
    oval([0, 14, 66+firm*1.6], [21*jaw, 15, 17*jaw], 16)
    for q in (-1, 1):
        oval([q*42, 98, 55], [23, 14, 23], 22)
        oval([q*36, 70, 56], [20, 22, 22], 22)
        cord(spline([(q*8, 136-3*knit, 89, 4), (q*21, 141.5-knit, 89.5, 4.8), (q*39, 143, 80.5, 4.6), (q*57, 135, 60, 2.4)], 4), 12)
        oval([q*31, 121, 97], [21, 11, 17], 6, True)
        oval([q*15.5, 115, 97], [5, 12, 9], 7, True)
        oval([q*32, 120, 63.5], [17.5, 12.5*lids, 18.5], 1)
        cord(spline([(q*14, 117, 77, 2), (q*23, 120+9*lids, 83, 2.8), (q*36, 120+9.8*lids, 81.5, 3), (q*52, 118, 66.5, 2.2)], 4), 1.2)
        cord(spline([(q*14, 116.5, 77, 1.8), (q*24, 120-9*lids, 80.5, 2.3), (q*38, 120-9*lids, 78.5, 2.3), (q*51, 117, 67, 1.8)], 4), 1.2)
    cord(spline([(0, 151, 84, 6.2*nose), (0, 131, 90, 5.4*nose), (0, 109, 98, 5.6*nose), (0, 95, 103.5, 6.3*nose), (0, 88.5, 101, 5.4*nose)], 4), 8)
    both = lambda rows: [(q*u, *k) for q, part in ((-1, rows[:0:-1]), (1, rows)) for u, *k in part]
    up, low = 61+open_*.6, 51.5-open_*.5
    cord(spline(both([(0, up, 85+firm, 3.3), (7, up+1.4, 84.2+firm, 3.5), (17, up-.6, 78+firm*.5, 2.9), (26, 56, 69.5, 1.6)]), 4), 2.5)
    cord(spline(both([(0, low, 84+firm, 4.4), (9, low+.2, 82.4+firm, 4.2), (18, low+2, 76+firm*.5, 3.1), (26, 55, 69, 1.6)]), 4), 2.5)
    if open_:
        oval([0, 56.3, 92], [17, 2.4+open_*.42, 16], 1.5, True)
    cord(spline(both([(0, 56, 92+firm*.8, 1.8), (9, 56.8, 89.6+firm*.8, 1.8), (18, 56, 82, 1.6), (28, 53.4, 69, 1.5)]), 4), 1.2, True)
    oval([0, 38.5, 95], [15, 5, 8], 9, True)
    for q in (-1, 1):
        oval([q*9.2*nose, 88.5, 92], [5.8*nose, 6.2, 9.5], 3.5)
        oval([q*5.2, 82, 96], [2.7, 2.4, 5], 1.2, True)
        crease(None, [(q*4, 75, 89, 2.6), (q*4.4, 67, 88, 2.6)], 1.6)
        crease(None, [(q*15, 88, 86, 3.6), (q*25, 75, 82, 4.6), (q*31, 62, 75, 4)], -2)
    over()
    return mesh(limit, 1, [((0, 90, 80), 62, 4.)])


def dem_head():
    """A furrowed brow, the mouth wide open in speech, thick wavy hair and a short beard in fine rows."""
    def over():
        for y, high in ((158, -4), (169, -4.2), (180, -3.2)):
            crease(None, [(-44, y-6, 74, 3), (-22, y+2, 88, 3.4), (0, y-1, 92, 3.4), (22, y+2, 88, 3.4), (44, y-6, 74, 3)], high)
        for q in (-1, 1):
            crease(None, [(q*5, 134, 94, 3), (q*6.5, 145, 93, 3.2), (q*11, 154, 91, 3)], -5)
        beard(5, 9.4, lambda o, t: -min(24, o*.5), 16, 4.4, .7, 7, last=1.35)
        base = s.field.copy()
        for q in (-1, 1):  # the moustache runs from under the nose into the beard
            for i, (x_, y_, lie_) in enumerate(((7, 74, 42), (15, 72, 50), (23, 66, 40), (30, 57, 22))):
                az, el = np.degrees(np.arctan2(x_, 88-i*3.5)), np.degrees(np.arctan2(y_-118, np.hypot(x_, 88-i*3.5)))
                lay(base, q*az, el, q*lie_, 14, 3.4, 0, .2)
        line = ([0, 30, 48, 60, 72, 86, 100, 124, 150, 180], [49, 46, 36, 16, 6, 0, -30, -44, -54, -56])
        base = scalp(line, 9)
        low = lambda az: float(np.interp(abs(az), *line))
        for az, el, lie_, size in sorted(seats(lambda az: low(az)-1, 17, lambda az, el: (-1 if az < 0 else 1)*(74 if abs(az) < 44 and el < 66 else 40 if abs(az) < 100 else 14), 1., 84, 5), key=lambda k: k[1]):
            lay(base, az, el, lie_, 38*size, 8.6*size*(1 if el < 50 else .8), (1.5 if int(el/13) % 2 else -1.5), .25, LOCK, 2, .2)
        for q in (-1, 1):
            ear(q, 77, 112, -6, .86)
        for i, az in enumerate(np.arange(-76, 77, 9.5)):  # the fringe: thick curls that turn aside
            lay(base, az, low(az)+7+3*(i % 2), np.sign(az+.1)*(58-abs(az)*.35), 30, 8.4, (1.7, -1.3)[i % 2], .45, CURL, 1.8, .3)
    return sage((18.5, 13, 1), 1.3, 1., over)


# ---- Aristotle ----

ARI = Frame([(0, 0, -10, 0, 0), (700, -4, 6, -3, 0), (900, -10, 12, -5, 0), (1060, -12, 16, -6, 0), (1250, -4, 16, -7, 1), (1400, 8, 8, -7, 1), (1520, 4, 0, -4, 0)])


def prism(a_, b_, sides=6, phase=0., k=3, cut=False):
    """A hewn stick with flat faces. a_, b_: points with a radius."""
    p, q = np.array(a_[:3], float), np.array(b_[:3], float)
    v = q-p
    n = np.linalg.norm(v)
    d = v/n
    u = unit(np.cross(d, [0, 0, 1]) if abs(d[2]) < .9 else np.cross(d, [0, 1, 0]))
    w_ = np.cross(d, u)
    r = max(a_[3], b_[3])
    sl, (x, y, z) = s.box((p+q)/2, abs(v)*.5+r*1.3+k+10)
    x, y, z = x-p[0], y-p[1], z-p[2]
    along_ = x*d[0]+y*d[1]+z*d[2]
    g, h = x*u[0]+y*u[1]+z*u[2], x*w_[0]+y*w_[1]+z*w_[2]
    rad = a_[3]+np.clip(along_/n, 0, 1)*(b_[3]-a_[3])
    f = np.maximum(-along_, along_-n)
    for i in range(sides):
        o = phase+2*np.pi*i/sides
        f = np.maximum(f, g*np.cos(o)+h*np.sin(o)-rad)
    s.blend(sl, f, k, cut)


def ari_body():
    """A broad bare chest, the right arm down to the manuscript, the left one hanging."""
    s.reset([-290, 750, -190], [290, 1560, 260], 3.9)
    torso(ARI, [(900, 150, 108, 0), (980, 146, 106, 0), (1060, 138, 104, 2), (1120, 140, 108, 4), (1190, 152, 116, 4), (1260, 164, 120, 2), (1320, 164, 114, 0), (1372, 146, 92, -4), (1420, 108, 68, -6), (1456, 62, 52, -4)], 10)
    cord(spline([(6, 1420, -6, 60), (4, 1470, 0, 51), (4, 1540, 8, 48)], 5), 22)
    man(ARI, 1378, 1096, 1.6)
    for q in (-1, 1):
        cord(spline([ARI(q*10, 1410, 60, 8), (q*26+5, 1462, 34, 10), (q*42+4, 1530, 4, 11)], 5), 12)
    # his right arm
    limb([(-152, 1374, 4, 56), (-176, 1310, -4, 50), (-192, 1220, -16, 42), (-204, 1120, -26, 35), (-206, 1086, -16, 36), (-202, 1040, 20, 37), (-190, 970, 66, 31), (-177, 906, 100, 26), (-174, 884, 114, 25)], 20)
    for rows, k in (([(-172, 1384, 8, 36), (-196, 1330, 6, 38), (-206, 1262, -4, 19)], 16), ([(-178, 1300, 30, 23), (-186, 1230, 26, 31), (-196, 1150, 6, 17)], 12), ([(-184, 1300, -36, 24), (-198, 1222, -48, 28), (-208, 1140, -52, 15)], 12), ([(-216, 1106, -14, 20), (-220, 1056, 24, 25), (-200, 970, 74, 12)], 12), ([(-188, 1090, 0, 16), (-182, 1032, 26, 22), (-176, 950, 70, 11)], 12)):
        limb(rows, k)
    oval((-208, 1100, -56), (14, 16, 12), 9)
    paw((-172, 838, 156), (.0, -.72, .69), (.25, -.62, -.72), 1.1, True, 'hold')
    # the left one
    limb([(158, 1370, 6, 54), (180, 1306, 6, 48), (195, 1218, 4, 41), (204, 1120, 0, 34), (204, 1080, -8, 35), (199, 1030, -34, 34), (191, 960, -76, 29), (186, 912, -98, 25)], 20)
    for rows, k in (([(176, 1376, 10, 35), (196, 1326, 12, 37), (204, 1260, 4, 19)], 16), ([(180, 1300, 38, 23), (188, 1230, 38, 30), (197, 1140, 22, 16)], 12), ([(190, 1300, -30, 24), (201, 1222, -36, 28), (210, 1140, -34, 15)], 12), ([(216, 1096, 2, 20), (216, 1040, -26, 24), (200, 950, -76, 12)], 12), ([(200, 1080, 6, 16), (194, 1020, -24, 21), (186, 940, -74, 11)], 12)):
        limb(rows, k)
    paw((179, 856, -116), (-.16, -.94, -.3), (-.86, .1, .3), 1.08, False, 'hold')
    return mesh(12500)


def ari_cloth():
    """The lower half of the cloak: over the hips in two layers, the upper one cut slantwise; the left knee forward under thin cloth."""
    s.reset([-300, 40, -260], [300, 1110, 280], 4.8)
    tower([(50, -6, -48, 160, 92, 0), (180, -4, -36, 156, 84, 0), (350, -2, -26, 152, 80, 0), (560, 0, -12, 152, 88, 0), (740, 0, 2, 156, 102, -3), (880, -4, 10, 158, 114, -5), (1000, -8, 14, 148, 114, -6), (1080, -10, 16, 140, 108, -6)], 8)
    cord(spline([(-84, 900, 14, 92), (-104, 740, 20, 84), (-116, 580, 22, 66), (-120, 530, 20, 58), (-136, 330, -26, 58), (-156, 160, -58, 52), (-166, 50, -70, 56)], 6), 30)
    cord(spline([(82, 900, 10, 94), (106, 740, 40, 84), (126, 590, 78, 64), (130, 545, 84, 55), (142, 330, 34, 57), (156, 150, 6, 53), (160, 50, 0, 60)], 6), 30)
    oval((130, 560, 122), (32, 42, 20), 20)
    mid = (-4, -10)
    # straight folds between the legs, under the edge of the upper layer
    for rows, high in (([(8, 900, 13), (10, 640, 15), (8, 380, 17), (4, 50, 22)], 26), ([(-16, 800, 12), (-14, 560, 14), (-16, 300, 17), (-20, 50, 21)], 24), ([(-38, 680, 12), (-36, 420, 15), (-40, 50, 20)], 20), ([(28, 860, 12), (32, 600, 13), (32, 330, 15), (30, 50, 19)], 20),
                       ([(-4, 860, 10), (-3, 560, 12), (-6, 50, 17)], -19), ([(19, 880, 10), (22, 560, 12), (18, 50, 16)], -19), ([(-27, 740, 10), (-26, 480, 12), (-30, 50, 16)], -19), ([(42, 800, 10), (44, 560, 12), (44, 300, 13), (42, 50, 16)], -17)):
        fold(rows, high, mid)
    for i, az in enumerate((108, 121, 135, 149, 162, 175, 188, 201, 214, 227, 240)):
        fold([(180+(az-180)*.86, 900, 12), (180+(az-180)*.96, 540, 15), (180+(az-180)*1.03, 50, 20)], (18 if i % 2 == 0 else -17), mid)
    # the upper layer: its edge runs from the belt down across the right thigh and round to the back
    lip([(22, 950, 12), (4, 880, 15), (-20, 800, 17), (-46, 726, 18), (-74, 672, 18), (-104, 650, 17), (-134, 680, 16), (-160, 760, 15)], 26, mid, 1.5, 1.1)
    for rows, high in (([(0, 940, 11), (-28, 850, 13), (-58, 776, 14), (-88, 742, 14), (-118, 764, 13), (-146, 850, 12)], 15), ([(-20, 946, 10), (-46, 880, 12), (-76, 842, 13), (-106, 846, 13), (-138, 930, 12)], 14), ([(-46, 950, 9), (-72, 912, 11), (-98, 912, 11), (-126, 980, 10)], 10)):
        lip(rows, high, mid)
    # the thin cloth over the left leg: an arched opening over the thigh, two long lines down
    lip([(40, 760, 9), (46, 850, 11), (58, 900, 13), (74, 892, 13), (88, 830, 11), (94, 740, 9)], 15, mid, 1.3, 1.2)
    fold([(92, 800, 11), (94, 560, 13), (98, 300, 15), (98, 50, 18)], 16, mid)
    fold([(80, 760, 10), (82, 520, 11), (84, 280, 13), (84, 50, 15)], -11, mid)
    lip([(52, 440, 9), (66, 410, 10), (82, 424, 9)], 7, mid)
    for rows, high in (([(-112, 530, 11), (-98, 462, 13), (-80, 440, 12), (-58, 462, 10)], 9), ([(-110, 340, 11), (-96, 282, 12), (-78, 262, 11), (-58, 280, 9)], 8)):
        lip(rows, high, mid)
    fold([(-116, 560, 12), (-112, 320, 14), (-108, 50, 17)], 15, mid)
    x, y, z = np.ix_(*s.coord)
    az = np.degrees(np.arctan2(x-mid[0], z-mid[1]))
    hem = np.interp(az, [-180, -130, -90, -50, -20, 10, 40, 90, 140, 180], [58, 62, 78, 92, 70, 66, 102, 92, 66, 58])+6*np.sin(az/6.3)
    s.field = np.maximum(s.field-20*np.exp(-((y-hem)/34)**2)*(.6+.4*np.sin(az/6.3)), hem-y).astype('f')
    return mesh(11000)


def ari_knot():
    """The edge of the cloak, drawn round the right hip, bunches before the belly and goes under what hangs from the shoulder."""
    s.reset([-240, 840, -190], [180, 1150, 250], 4)
    mid, half = (-10, 14), (144, 112)
    tower([(950, -8, 14, 150, 112, -5), (1000, -9, 15, 147, 112, -6), (1060, -10, 16, 138, 106, -6)], 8)
    a_ = [(-178, 1066, -26, 18), (-122, 1066, -2, 22), (-86, 1066, 12, 28), (-52, 1046, 20, 36), (-16, 1030, 24, 40), (18, 1036, 16, 32), (52, 1040, 4, 20)]
    c_ = [(-178, 1010, -26, 18), (-126, 1008, 0, 22), (-92, 1008, 16, 28), (-60, 984, 28, 36), (-24, 970, 28, 36), (6, 980, 16, 26), (36, 994, 4, 17)]
    for rows in (a_, c_):
        ring(mid, half, rows, 26)
    # its folds fan out from the right hip and go under the loop
    for rows, high in (([(-100, 1064, 8), (-76, 1060, 10), (-46, 1034, 11), (-12, 996, 11), (12, 980, 8)], -24), ([(-102, 1040, 8), (-80, 1020, 10), (-54, 984, 11), (-28, 952, 9)], -22), ([(-90, 1086, 7), (-54, 1074, 9), (-22, 1048, 10), (10, 1026, 8)], -20), ([(-104, 1012, 7), (-84, 984, 8), (-62, 950, 8)], -16), ([(-60, 1096, 7), (-30, 1078, 8), (4, 1060, 8)], -14),
                       ([(-92, 1050, 10), (-60, 1014, 12), (-26, 974, 11), (0, 960, 8)], 14), ([(-74, 1078, 9), (-36, 1056, 11), (0, 1020, 10)], 14), ([(-96, 1026, 9), (-72, 988, 10), (-46, 948, 9)], 11)):
        fold(rows, high, mid)
    return mesh(4000)


def ari_mantle():
    """Over the left shoulder: in front a long loop with a thick rim, behind it all falls to the ground."""
    s.reset([-250, 860, -190], [260, 1560, 240], 4.6)
    left = spline([(74, 1482, 14), (66, 1436, 74), (58, 1380, 122), (52, 1260, 160), (50, 1130, 184), (56, 1020, 194), (74, 938, 184), (106, 896, 164)], 6)
    right = spline([(206, 1372, 8), (214, 1336, 48), (206, 1262, 72), (192, 1180, 76), (178, 1090, 76), (166, 1000, 90), (144, 930, 128), (106, 896, 164)], 6)
    n = 8
    for i in range(1, n-1):
        u = i/(n-1)
        bow = np.sin(np.pi*u)
        rows = []
        for j, (p, q) in enumerate(zip(left, right)):
            h = j/(len(left)-1)
            x, y, z = p*(1-u)+q*u
            hollow = bow*(30*ease((.45-h)/.45)-20*np.sin(np.pi*min(1, max(0, (h-.3)/.7)))**.7+8)
            rows.append((x, y+bow*12*(1-h)**2, z+hollow, (22, 13, 19, 12, 20, 14)[i-1]*(1-.2*h)))
        cord(rows, 9)
    cord([(*q, 19) for q in left], 6)
    cord([(*q, 15) for q in right], 6)
    for rows, high in (([(92, 1470, 8), (84, 1400, 9), (76, 1280, 10), (74, 1150, 10), (84, 1030, 10), (100, 960, 8)], -17), ([(176, 1390, 8), (168, 1310, 9), (152, 1220, 9), (140, 1150, 7)], -11)):
        fold(rows, high, by=front)
    # over the shoulder and down behind it
    for p, q, r in ((74, 1480, 24), (108, 1470, 26), (144, 1438, 27), (180, 1398, 27)):
        cord(spline([(p, q-10, 20, r), (p+4, q-6, -40, r), (p+6, q-70, -88, r), (p-2, q-190, -100, r*.8), (p-14, q-330, -92, r*.5)], 6), 12)
    return mesh(5200)


def ari_back():
    """The fall of the cloak behind him, away from the legs, its corner out at his left; from it deep swags come round to the right hip."""
    s.reset([-290, 20, -290], [300, 1500, 200], 5.6)
    wrap([(36, 14, -64, 236, 150), (200, 10, -52, 222, 140), (450, 8, -40, 200, 122), (700, 4, -26, 184, 116), (860, 0, -14, 176, 132), (1000, 0, -8, 170, 132), (1200, 2, 2, 166, 124), (1340, 8, 4, 156, 108), (1430, 30, 0, 126, 90)], span=(96, 250), k=8, hollow=22,
         folds=m.pleats(rear((100, 117, 128, 147, 160, 177, 190, 209, 221, 238, 247), .96), lambda h: float(np.interp(h, [60, 500, 1000, 1400], [34, 28, 20, 11])), 50, 1420),
         hem=about((96, 64), (120, 42), (160, 50), (210, 46), (250, 64)), top=about((96, 1400), (130, 1430), (176, 1400), (214, 1280), (250, 1080)))
    for rows in ([(-104, 1046, -104, 10), (-150, 940, -92, 24), (-184, 832, -44, 33), (-180, 802, 16, 32), (-156, 860, 72, 24), (-118, 950, 106, 13)], [(-112, 890, -116, 10), (-158, 774, -98, 24), (-186, 672, -50, 31), (-176, 642, 8, 28), (-148, 674, 64, 20), (-112, 740, 106, 12)]):
        cord(spline(rows, 6), 34)
    for rows in ([(-140, 1000, -118, 9), (-188, 890, -80, 11), (-208, 842, -18, 12), (-194, 850, 36, 11), (-156, 920, 96, 8)], [(-146, 850, -124, 9), (-190, 724, -82, 11), (-208, 686, -22, 11), (-190, 690, 28, 10), (-150, 744, 92, 8)], [(-150, 920, -116, 8), (-196, 800, -66, 10), (-204, 772, -10, 10), (-176, 800, 50, 9), (-136, 880, 106, 7)]):
        crease(None, rows, -14)
    return mesh(11000)


def ari_tree():
    """A lopped tree before him: two hewn limbs, stubs of boughs, a small niche low on the stem."""
    s.reset([-310, -6, 90], [180, 740, 280], 3.2)
    def bough(rows, phase=.5, sides=6):
        for p, q in zip(rows, rows[1:]):
            prism(p, q, sides, phase, 2.5)
    prism((-38, -6, 166, 58), (-40, 270, 176, 56), 8, .39, 2)
    prism((-40, 236, 176, 54), (-36, 300, 180, 50), 8, .39, 2)
    bough([(-46, 262, 178, 50), (-128, 350, 166, 43), (-204, 436, 152, 38)])
    bough([(-204, 420, 152, 38), (-172, 560, 164, 34)], .2)
    bough([(-160, 548, 164, 35), (-262, 640, 168, 37)], .5)
    bough([(-34, 262, 178, 50), (44, 352, 190, 45), (112, 446, 200, 43)])
    bough([(112, 430, 200, 43), (62, 588, 206, 36)], .2)
    bough([(58, 572, 206, 36), (112, 706, 228, 34)], .4)
    bough([(-166, 388, 160, 24), (-142, 476, 176, 21)], .3, 8)
    bough([(-136, 344, 168, 26), (-130, 334, 244, 23)], .3, 8)
    bough([(26, 352, 196, 20), (-4, 424, 204, 15)], .3)
    # the niche
    sl, (x, y, z) = s.box(np.array([-40., 78, 232]), np.array([24., 52, 22]))
    arch = np.maximum(abs(x+40)-22, np.where(y > 102, np.sqrt((x+40)**2+(y-102)**2)-22, 34-y))
    s.field[sl] = np.maximum(s.field[sl], -np.maximum(arch, 212-z))
    return mesh(2600)


def ari_sheet():
    """The manuscript under his hand: a stiff sheet that bends over the bough and falls in waves."""
    g = []
    for v in np.linspace(0, 1, 23):
        y = 806-296*v
        z = np.interp(v, [0, .05, .14, .28, .42, .56, .7, .84, 1], [170, 192, 204, 172, 196, 222, 190, 164, 150])
        row = []
        for u in np.linspace(0, 1, 9):
            x = -236+u*136+26*v**1.4
            row.append((x, y+8*np.sin(u*3.1)*(1-v)-10*v*u, z+12*u+7*np.sin(u*5+v*6)))
        g.append(row)
    return [a.leaf(np.array(g, float), 15)]


def ari_feet():
    return sandal((-174, 0, -70), -12, False, .88)+sandal((158, 0, 4), 8, True, .92)


def ari_head():
    """A thick roll of curls over the brow and round curls all over the head, a close beard in even rows of ringlets, the eyes lifted."""
    def over():
        for q in (-1, 1):
            crease(None, [(q*6, 137, 93, 3.2), (q*8, 150, 92, 3.4), (q*12, 162, 90, 3.2)], -4.5)
        beard(4, 11.4, lambda o, t: 8+o*.12 if o < 30 else 11-(o-30)*.55, 19, 5.5, .12, 8, CURL, 1.1, tip=.45)
        base = s.field.copy()
        for q in (-1, 1):  # the moustache: the same ringlets in an arch over the mouth
            for i, (x_, y_, lie_) in enumerate(((5, 75, 8), (14, 73.5, 24), (23, 68, 42), (30.5, 59, 50), (35.5, 48, 40))):
                z_ = (90, 88, 82, 75, 70)[i]
                lay(base, q*np.degrees(np.arctan2(x_, z_+6)), np.degrees(np.arctan2(y_-118, np.hypot(x_, z_+6))), q*lie_, 13, 4.7, 0, .35, CURL, 1.3, .2)
        line = ([0, 30, 48, 60, 72, 86, 100, 124, 150, 180], [43, 41, 33, 18, 10, 6, -28, -42, -52, -56])
        base = scalp(line, 11)
        low = lambda az: float(np.interp(abs(az), *line))
        for az, el, lie_, size in sorted(seats(lambda az: low(az)+17, 17.5, lambda az, el: 50*np.sin(az*.11+el*.3), 1., 86, 3), key=lambda k: k[1]):
            lay(base, az, el, lie_, 30*size, 8.6*size, (3. if (int(az/14)+int(el/14)) % 2 else -3.), .3, CURL, 1.8, .3)
        for i, az in enumerate(np.arange(-84, 85, 8.4)):  # the roll over the brow
            lay(base, az, low(az)+17+2*(i % 2), 5*np.sign(az), 36, 7.8, (.7, -.5)[i % 2], .45, LOCK, 1.6, .1)
        for q in (-1, 1):
            ear(q, 77, 112, -6, .86)
    return sage((16, 8.5, 11), .6, 1.05, over, .6)


# ---- Thucydides ----

THU = Frame([(0, 4, -20, 0, 0), (700, 6, -14, 0, 0), (900, 6, -14, 0, 0), (1060, 8, -16, -3, 0), (1250, 12, -20, -5, 0), (1380, 12, -28, -5, 0), (1500, 2, -6, -2, 0)])


def ear(q, x=75., y=118., z=-10., k=1.):
    """An ear with its rim and lobe."""
    oval((q*(x-1), y, z), (7, 27*k, 15*k), 5)
    cord(spline([(q*(x+2), y-22*k, z+9*k, 4.6), (q*(x+6), y-8*k, z-7*k, 3.6), (q*(x+10), y+14*k, z-13*k, 3.8), (q*(x+7), y+27*k, z-3*k, 3.6), (q*(x+2), y+20*k, z+10*k, 3.2), (q*(x+1), y+6*k, z+11*k, 3)], 5), 2)
    oval((q*(x+10), y+3, z-1), (6, 12*k, 6*k), 3, True)


m.FLEX['aim'] = ([[(38, -27, 2, 12), (76, -29, 0, 11), (108, -30, 2, 10), (127, -30, 5, 8.5)], [(38, -8, 2, 12.5), (76, -8, 4, 11.5), (104, -8, 18, 10.5), (106, -8, 34, 9)],
                  [(36, 11, 2, 12), (70, 12, 8, 11), (86, 11, 30, 10.5), (70, 10, 44, 9)], [(30, 30, 2, 11), (55, 31, 8, 10), (64, 29, 30, 9.5), (45, 26, 40, 8.5)]],
                 [(-8, -28, 6, 15), (16, -46, 16, 13), (35, -57, 22, 11.5), (48, -65, 24, 9.5)])


def thu_body():
    """The young man's bare chest, his left arm over the edge of the block, the right hand out of the sleeve."""
    s.reset([-250, 760, -170], [300, 1530, 340], 3.9)
    torso(THU, [(900, 150, 100, 0), (980, 144, 98, 0), (1060, 134, 94, 2), (1120, 134, 98, 4), (1190, 146, 104, 4), (1260, 160, 108, 2), (1310, 164, 102, 0), (1352, 150, 84, -4), (1396, 108, 62, -6), (1424, 56, 48, -4)], 10)
    cord(spline([(8, 1376, -34, 56), (4, 1420, -18, 42), (2, 1470, 0, 30)], 5), 22)
    man(THU, 1352, 1084, 1.2)
    for q in (-1, 1):
        cord(spline([THU(q*9, 1384, 54, 7), (q*20+4, 1428, 18, 7), (q*26+3, 1470, 0, 5)], 5), 12)
    # his left arm, the hand hangs over the block
    limb([(184, 1344, -28, 54), (212, 1280, -34, 47), (228, 1196, -42, 40), (236, 1112, -46, 34), (233, 1076, -28, 34), (220, 1040, 20, 34), (196, 990, 82, 28), (170, 946, 134, 23)], 20)
    for rows, k in (([(202, 1350, -22, 35), (230, 1300, -24, 36), (238, 1236, -34, 18)], 16), ([(212, 1276, 0, 22), (222, 1206, -6, 29), (230, 1130, -18, 15)], 12), ([(222, 1276, -66, 23), (236, 1196, -78, 27), (244, 1116, -78, 14)], 12), ([(252, 1086, -26, 20), (242, 1042, 24, 24), (206, 974, 96, 11)], 12), ([(218, 1080, -16, 15), (206, 1032, 26, 21), (182, 966, 92, 10)], 12)):
        limb(rows, k)
    oval((240, 1086, -66), (14, 15, 12), 9)
    paw((157, 872, 164), (-.1, -.95, .24), (-.8, .0, -.6), 1.05, False, 'flat')
    # the right forearm and the pointing hand
    limb([(-150, 1016, 0, 30), (-156, 1026, 70, 28), (-163, 1036, 148, 24)], 16)
    paw((-122, 1024, 198), (.5, -.22, .84), (.8, .1, -.56), 1.08, True, 'aim', 9)
    return mesh(12500)


def thu_toga():
    """The cloak over his back and the right shoulder: a wide sleeve, its edge down the breast, the cuff hangs deep below the forearm."""
    s.reset([-280, 650, -210], [270, 1480, 210], 4.6)
    wrap([(660, 6, -24, 204, 138), (760, 6, -22, 199, 133), (900, 6, -18, 187, 123), (1040, 8, -20, 172, 118), (1200, 12, -24, 178, 122), (1300, 12, -28, 172, 110), (1372, 10, -30, 148, 91), (1420, 6, -28, 104, 66), (1446, 4, -24, 78, 52)], span=(100, 322), k=10, hollow=24,
         folds=m.pleats(rear((108, 130, 148, 170, 190, 208, 226), 1.06), lambda h: float(np.interp(h, [760, 1100, 1420], [15, 16, 8])), 660, 1440), hem=about((100, 838), (140, 818), (180, 778), (226, 728), (262, 704), (322, 720)),
         top=about((100, 1330), (128, 1410), (160, 1440), (200, 1446), (250, 1440), (290, 1424), (322, 1400)))
    cord(spline([(-8, 1424, -46, 36), (-74, 1404, -60, 50), (-128, 1352, -70, 50), (-150, 1260, -72, 46), (-152, 1160, -70, 44)], 6), 30)  # over the shoulder blade
    # the sleeve: full at the elbow, from there it hangs in a point below the cuff
    cord(spline([(-84, 1376, -36, 44), (-126, 1318, -38, 56), (-146, 1230, -42, 58), (-154, 1120, -44, 58), (-156, 1030, -26, 57), (-154, 1000, 36, 48), (-154, 1012, 100, 38), (-154, 1026, 126, 30)], 6), 28)
    cord(spline([(-162, 1020, -50, 40), (-158, 940, -6, 44), (-140, 872, 48, 32), (-110, 822, 88, 15)], 6), 30)
    cord(spline([(-110, 822, 90, 14), (-112, 890, 120, 17), (-126, 964, 136, 19), (-146, 1012, 138, 20)], 6), 18)
    cord(spline([(-146, 980, 20, 46), (-142, 930, 62, 38), (-130, 900, 90, 26)], 4), 26)
    cord(spline([(-96, 1370, 20, 26), (-124, 1290, 56, 34), (-132, 1180, 66, 36), (-130, 1080, 72, 34)], 5), 30)
    # its edge beside the bare breast
    cord(spline([(-50, 1410, 10, 16), (-78, 1376, 50, 17), (-96, 1310, 82, 18), (-104, 1220, 98, 18), (-102, 1130, 104, 18), (-92, 1050, 108, 17)], 6), 24)
    mid = (0, -30)
    for rows, high in (([(-118, 1366, 11), (-100, 1260, 14), (-92, 1140, 15), (-96, 1040, 13)], -11), ([(-70, 1370, 10), (-66, 1270, 12), (-62, 1160, 13), (-62, 1070, 11)], -14), ([(-140, 1300, 12), (-126, 1180, 15), (-116, 1070, 15), (-106, 990, 13)], 12), ([(-128, 1080, 12), (-106, 990, 14), (-82, 940, 13), (-62, 950, 10)], 13), ([(-122, 1010, 11), (-100, 920, 13), (-76, 880, 12), (-58, 900, 9)], -12)):
        fold(rows, high, mid)
    return mesh(7200)


def thu_band():
    """Three broad folds from the right hip across the body and over the left shoulder."""
    s.reset([-220, 880, -190], [280, 1470, 220], 4.6)
    lines = ([(-150, 1000, 70, 16), (-104, 1030, 100, 26), (-30, 1086, 116, 32), (48, 1172, 112, 34), (106, 1270, 92, 34), (140, 1356, 56, 33), (146, 1394, 0, 30), (130, 1380, -62, 29), (114, 1310, -112, 25), (102, 1180, -128, 21), (92, 1040, -126, 15), (86, 930, -104, 8)],
             [(-130, 950, 84, 16), (-70, 976, 112, 28), (6, 1030, 122, 36), (84, 1112, 114, 38), (146, 1216, 90, 36), (180, 1306, 50, 33), (184, 1348, 0, 30), (172, 1336, -66, 28), (152, 1270, -108, 24), (136, 1140, -118, 20), (122, 1000, -114, 14), (114, 900, -92, 8)],
             [(-96, 920, 98, 14), (-30, 938, 118, 24), (44, 976, 120, 30), (118, 1044, 98, 30), (172, 1140, 60, 27), (208, 1232, 26, 24), (220, 1286, -14, 22), (206, 1280, -66, 20), (184, 1200, -98, 18), (166, 1080, -106, 15), (150, 960, -98, 9)])
    for rows in lines:
        cord(spline(rows, 7), 24)
    # its upper edge is turned over, below it the cloth lies in long flat folds that open towards the shoulder
    cord(spline([(-120, 1040, 110, 9), (-34, 1108, 132, 14), (38, 1196, 128, 15), (92, 1294, 108, 15), (122, 1372, 64, 15), (124, 1408, 10, 14)], 6), 9)
    for rows, high in (([(-96, 1014, 7), (-22, 1072, 9), (56, 1160, 10), (112, 1260, 9), (142, 1350, 8)], -15), ([(-70, 966, 7), (6, 1012, 9), (88, 1094, 10), (150, 1200, 9), (180, 1300, 8)], -14), ([(-10, 930, 7), (60, 968, 8), (130, 1044, 9), (180, 1150, 8)], -11), ([(-50, 1026, 8), (30, 1094, 10), (100, 1190, 10), (156, 1296, 8)], 8), ([(-20, 968, 8), (60, 1016, 10), (128, 1098, 10), (176, 1200, 8)], 8)):
        fold(rows, high, by=front)
    return mesh(4200)


def thu_cloth():
    """From the hips to the ground: broad curved folds over the right leg, the left knee forward, a wide tail behind."""
    s.reset([-310, 30, -290], [310, 1060, 240], 4.9)
    tower([(40, -2, -58, 176, 126, 0), (200, 0, -40, 164, 96, 0), (350, 2, -30, 160, 86, 0), (560, 6, -24, 162, 92, 0), (740, 6, -20, 168, 102, 0), (880, 6, -16, 166, 110, 0), (1020, 8, -14, 154, 110, 0)], 8)
    cord(spline([(-82, 900, -14, 92), (-98, 740, -4, 82), (-108, 590, 4, 64), (-112, 530, 2, 56), (-122, 330, -36, 56), (-136, 160, -66, 52), (-142, 50, -78, 58)], 6), 32)
    cord(spline([(94, 900, -16, 94), (116, 740, 16, 82), (136, 600, 54, 62), (140, 550, 60, 54), (146, 340, 22, 55), (154, 160, -8, 52), (158, 50, -18, 57)], 6), 30)
    oval((140, 566, 96), (32, 42, 22), 20)
    cord(spline([(-96, 620, -88, 26), (-120, 420, -98, 32), (-134, 240, -118, 38), (-146, 110, -152, 42), (-152, 40, -178, 46)], 6), 38)
    cord(spline([(124, 700, -86, 22), (156, 460, -96, 28), (174, 240, -114, 32), (190, 40, -152, 38)], 6), 36)
    mid = (0, -30)
    for rows, high in (([(-22, 900, 13), (-14, 660, 15), (-10, 400, 17), (-12, 40, 23)], 24), ([(6, 880, 12), (14, 640, 14), (18, 380, 17), (18, 40, 22)], 23), ([(-38, 620, 12), (-32, 360, 15), (-34, 40, 20)], 19), ([(34, 700, 12), (38, 420, 15), (38, 40, 19)], 19),
                       ([(-9, 860, 10), (0, 560, 12), (3, 300, 14), (3, 40, 17)], -19), ([(-30, 760, 10), (-22, 440, 13), (-24, 40, 17)], -18), ([(25, 760, 10), (28, 420, 13), (28, 40, 16)], -18), ([(47, 760, 10), (50, 480, 12), (49, 240, 14), (48, 40, 16)], -16)):
        fold(rows, high, mid)
    for i, az in enumerate((106, 122, 135, 152, 166, 183, 197, 213, 226, 240)):
        fold([(180+(az-180)*.9, 760, 13), (180+(az-180)*.96, 540, 17), (180+(az-180)*1.03, 40, 24)], (21 if i % 2 == 0 else -19), mid)
    # the cloth is drawn up to the belly: long folds sink from there over the hip and the thigh to the back
    for rows, high in (([(-30, 960, 10), (-54, 850, 15), (-84, 752, 18), (-116, 708, 18), (-150, 728, 16), (-178, 790, 12)], 19), ([(-34, 890, 9), (-58, 740, 14), (-86, 620, 17), (-116, 566, 17), (-150, 582, 15), (-178, 640, 12)], 17), ([(-40, 780, 9), (-62, 610, 13), (-88, 480, 16), (-116, 420, 16), (-148, 430, 14), (-176, 480, 12)], 14), ([(-50, 590, 9), (-70, 440, 12), (-92, 330, 14), (-116, 284, 13), (-144, 298, 12), (-172, 340, 10)], 11),
                       ([(40, 860, 10), (60, 800, 12), (84, 800, 12), (104, 850, 10)], 9), ([(50, 470, 9), (68, 436, 10), (88, 452, 9)], 8)):
        lip(rows, high, mid, 1.3, .6)
    fold([(-128, 520, 14), (-126, 300, 17), (-122, 40, 21)], 17, mid)
    fold([(-106, 420, 12), (-108, 240, 15), (-106, 40, 18)], -13, mid)
    fold([(-84, 380, 11), (-88, 200, 14), (-86, 40, 17)], 10, mid)
    fold([(86, 760, 11), (88, 520, 13), (88, 260, 15), (86, 40, 17)], 14, mid)
    fold([(78, 700, 10), (79, 440, 12), (78, 40, 15)], -11, mid)
    x, y, z = np.ix_(*s.coord)
    az = np.degrees(np.arctan2(x-mid[0], z-mid[1]))
    hem = np.interp(az, [-180, -130, -90, -50, -20, 10, 40, 64, 90, 140, 180], [46, 52, 66, 84, 66, 62, 96, 104, 80, 54, 46])+6*np.sin(az/6.3)
    s.field = np.maximum(s.field-20*np.exp(-((y-hem)/34)**2)*(.6+.4*np.sin(az/6.3)), hem-y).astype('f')
    return mesh(11000)


def frustum(rows, yaw=0., at=(0., 0.), lip_=2.5):
    """A hewn block. rows: height, half width, half depth, chamfer of its upright edges, middle z. A narrow strip along every edge keeps the faces flat in the light."""
    rows = np.array(rows, float)
    fine = [rows[0]]
    for p, q in zip(rows, rows[1:]):
        h = abs(q[0]-p[0])
        if h > 3*lip_:
            fine += [p+(q-p)*lip_/h, q+(p-q)*lip_/h]
        fine.append(q)
    g = []
    for y, x, z, b_, o in fine:
        c_ = np.array([(u*(x-b_*i), y, o+q*(z-b_*(1-i))) for u, q, i in ((1, 1, 1), (1, 1, 0), (1, -1, 0), (1, -1, 1), (-1, -1, 1), (-1, -1, 0), (-1, 1, 0), (-1, 1, 1))])
        ring_ = []
        for p, q in zip(c_, np.roll(c_, -1, 0)):
            n = max(np.linalg.norm(q-p), 1e-6)
            k = min(lip_/n, .3)
            ring_ += [p, p+(q-p)*k, q+(p-q)*k]
        g.append(ring_)
    g = np.array(g)
    n, k = g.shape[:2]
    v = np.vstack([g.reshape(-1, 3), g[0].mean(0)[None], g[-1].mean(0)[None]])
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
    c_, n_ = np.cos(np.radians(yaw)), np.sin(np.radians(yaw))
    return v@np.array([[c_, 0, -n_], [0, 1, 0], [n_, 0, c_]])+[at[0], 0, at[1]], f


def thu_pillar():
    """An eight-sided pillar with a spreading head; on it stands a thick block with the first letters of his name, theta and rho."""
    out = [frustum([(-2, 43, 46, 26, 0), (650, 43, 46, 26, 0), (742, 90, 64, 14, 18), (742.5, 98, 68, 1, 20), (790, 98, 68, 1, 20)], 0, (11, 130))]
    lean = lambda part: (np.stack([part[0][:, 0], part[0][:, 1], part[0][:, 2]-.07*(part[0][:, 1]-790)+.03*part[0][:, 0]], 1), part[1])
    z0 = 196
    out.append(lean(frustum([(788, 120, 23, 1, 0), (986, 120, 23, 1, 0)], 0, (0, z0-23))))
    bar = lambda x0, x1, y0, y1: lean(frustum([(y0, (x1-x0)/2, 7, .5, 0), (y1, (x1-x0)/2, 7, .5, 0)], 0, ((x0+x1)/2, z0+3)))
    out += [bar(-70, -50, 902, 913), bar(-12, 8, 902, 913), bar(-50, -12, 903, 912)]
    ring_ = [(-31+21*np.cos(o), 907.5+21*np.sin(o), z0+3, 7.5) for o in np.linspace(0, 2*np.pi, 21)]
    ring_[-1] = ring_[0]
    out.append(lean(w.tube(ring_)))
    out += [bar(42, 53, 872, 940), bar(53, 92, 929, 940), bar(81, 92, 900, 929), bar(66, 81, 900, 910)]
    return out


def thu_feet():
    return sandal((-164, 0, -94), -12, False, .87)+sandal((188, 0, -30), 12, True, .87)


def thu_head():
    """A young clean-shaven face with a firm chin, the brow drawn a little; short hair combed forward from the crown, its ends in an even fringe."""
    def over():
        for q in (-1, 1):
            crease(None, [(q*60, 92, 56, 12), (q*51, 72, 66, 13), (q*43, 50, 64, 11)], -3.5)
            crease(None, [(q*6, 137, 93, 3), (q*8, 148, 92, 3.2)], -3)
        line = ([0, 30, 50, 60, 66, 72, 80, 90, 102, 112, 124, 150, 180], [39, 38, 34, 24, 2, -6, 8, 20, 8, -20, -34, -42, -44])
        base = scalp(line, 3)
        low = lambda az: float(np.interp(abs(az), *line))
        way = lambda az, el: np.sign(az)*float(np.interp(abs(az), [0, 40, 70, 110, 150, 180], [4, -6, -46, -58, -34, 0]))*(1 if el < 62 else .5)
        for az, el, lie_, size in sorted(seats(lambda az: low(az)+8, 12.5, way, 1., 86, 8), key=lambda k: k[1]):
            lay(base, az, el, lie_, 30*size, 6.2*size*(1 if el < 50 else .75), (1.1 if int(el/10) % 2 else -1.1), .25, LOCK, 1.6, .2)
        for i, az in enumerate(np.arange(-58, 59, 6.6)):  # the fringe
            lay(base, az, low(az)+12, way(az, 40)+4*(-1)**i, 27, 5.8, .35*np.sign(az+.1), .4, LOCK, 1.3, .1)
        for q in (-1, 1):
            ear(q, 76, 115, -8)
    return youth(over, .8, .95, 1., 0., 1., firm=2.6)


# ---- Sappho ----

SAP = Frame([(0, 20, 0, 0, 0), (700, 10, -18, -4, 0), (900, 14, -4, -8, 0), (1060, 20, 4, -11, 0), (1250, 24, 2, -14, 0), (1400, 24, -20, -14, 0), (1500, -4, -6, -12, 0)])
m.FLEX['cup'] = ([[(34, -28, 2, 12), (52, -31, 12, 11.5), (62, -33, 46, 10.5), (63, -33, 78, 9.5), (59, -33, 94, 8)], [(36, -9, 2, 12.5), (55, -10, 12, 12), (66, -11, 50, 11), (67, -11, 88, 10), (62, -11, 106, 8)],
                   [(35, 11, 2, 12), (53, 12, 12, 11.5), (63, 13, 47, 10.5), (63, 13, 82, 9.5), (58, 13, 98, 8)], [(30, 29, 2, 11), (46, 32, 11, 10.5), (54, 34, 38, 9.5), (54, 35, 64, 8.5), (50, 35, 78, 7.5)]],
                  [(-8, -28, 6, 15), (12, -46, 18, 13), (26, -52, 42, 11), (30, -50, 62, 9)])


def sap_body():
    """Her bare breast, the right forearm raised with an open hand, the left arm down to the lyre."""
    s.reset([-240, 700, -180], [270, 1590, 320], 3.9)
    torso(SAP, [(900, 156, 104, 0), (980, 142, 98, 0), (1060, 124, 90, 2), (1120, 120, 89, 3), (1190, 128, 92, 3), (1260, 138, 92, 0), (1320, 142, 86, -2), (1370, 124, 72, -5), (1408, 82, 54, -7), (1434, 50, 42, -6)], 10)
    cord(spline([(20, 1386, -28, 50), (8, 1428, -6, 44), (-4, 1448, 4, 40), (-8, 1474, 8, 26)], 5), 24)
    for q in (-1, 1):
        SAP.oval((q*64, 1256, 84), (52, 54, 50), 22)
        SAP.oval((q*66, 1290, 70), (50, 54, 36), 30)
        SAP.oval((q*68, 1250, 133), (9, 9, 8), 5)
        cord(spline([SAP(q*6, 1446, -2, 34), SAP(q*64, 1422, -12, 40), SAP(q*120, 1388, -16, 44)], 5), 30)
        cord(spline([SAP(q*10, 1412, 56, 6), SAP(q*66, 1420, 46, 7), SAP(q*128, 1400, 12, 7)], 5), 13)
        cord(spline([SAP(q*8, 1410, 50, 6), (q*17+1, 1432, 24, 7), (q*22-6, 1466, 16, 5)], 5), 12)
    crease(None, [(*(front(*SAP(0, h)[:2]) or SAP(0, h, 90)), 14) for h in (1330, 1260, 1190)], -6)
    # her right arm
    limb([(-108, 1380, -44, 48), (-128, 1320, -20, 43), (-140, 1230, 24, 37), (-146, 1150, 62, 31), (-144, 1122, 84, 31), (-136, 1146, 112, 32), (-116, 1214, 148, 29), (-92, 1294, 186, 21)], 18)
    limb([(-128, 1356, -22, 32), (-142, 1290, 6, 32), (-146, 1220, 38, 20)], 14)
    oval((-152, 1100, 88), (14, 13, 14), 10)
    paw((-112, 1334, 217), (-.84, .1, .5), (.05, 1., -.1), .9, True, 'cup')
    # the left one
    limb([(158, 1384, -24, 48), (176, 1320, -24, 43), (186, 1230, -20, 37), (190, 1140, -12, 31), (190, 1100, 0, 31), (188, 1050, 22, 31), (184, 970, 58, 27), (179, 900, 86, 20)], 18)
    limb([(176, 1356, -20, 32), (192, 1290, -18, 32), (194, 1220, -14, 20)], 14)
    paw((172, 838, 110), (-.1, -.94, .32), (-.82, .0, -.57), 1.0, False, 'flat')
    return mesh(12500)


def sap_belt():
    """The cloak is twisted under her breasts: folds from both sides cross and wind round one another; over the hips lies a second roll."""
    s.reset([-200, 860, -190], [240, 1220, 200], 3.9)
    mid, half = (20, 4), (124, 92)
    tower([(1004, 18, 2, 140, 99, -10), (1060, 20, 4, 132, 98, -11), (1150, 21, 4, 128, 96, -12)], 8)
    ring(mid, half, [(-178, 1136, 2, 15), (-120, 1140, 6, 16), (-76, 1136, 10, 18), (-40, 1116, 17, 20), (-8, 1080, 20, 20), (26, 1052, 14, 17), (70, 1044, 6, 13)], 7)
    ring(mid, half, [(-178, 1108, 2, 15), (-120, 1108, 6, 16), (-80, 1102, 10, 18), (-48, 1078, 16, 19), (-18, 1044, 16, 18), (12, 1020, 10, 14)], 7)
    for q, h in enumerate((1160, 1132, 1104)):
        ring(mid, half, [(184, h-26, 3, 14), (150, h-12, 6, 14), (100, h+2, 9, 16), (56, h+2, 12, 17), (22, h-12-5*q, 17+2*q, 18), (-10, h-48-6*q, 24-3*q, 18), (-44, h-80-5*q, 15, 16), (-84, h-98-4*q, 8, 14), (-130, h-96-4*q, 4, 12)], 6)
    # the second roll climbs from the right hip to the left side
    for h, r, o in ((1014, 24, 0), (968, 31, 2), (926, 17, 2)):
        ring((16, 0), (140, 99), [(-178, h+14, 3, r*.9), (-130, h-10, 8, r), (-86, h-16, 13+o, r), (-46, h, 12+o, r), (-8, h+28, 10+o, r*.95), (30, h+56, 10, r*.9), (70, h+66, 9, r*.85), (120, h+50, 6, r*.85), (182, h+14, 3, r*.9)], 13)
    for rows, high in (([(-90, 1118, 7), (-56, 1098, 8), (-24, 1064, 8), (4, 1034, 7)], -13), ([(90, 1146, 7), (50, 1146, 8), (18, 1126, 8), (-14, 1086, 8), (-50, 1052, 7)], -12), ([(90, 1116, 7), (48, 1118, 8), (16, 1096, 8), (-20, 1054, 7)], -12), ([(-90, 974, 8), (-46, 988, 9), (-4, 1018, 9), (40, 1046, 8)], -13), ([(-90, 936, 8), (-46, 950, 9), (-4, 980, 9), (40, 1010, 8)], -13)):
        fold(rows, high, mid)
    return mesh(4600)


def sap_strap():
    """Three rolls of cloth over the left shoulder, their end spread above the breast, behind they fall to the belt."""
    s.reset([-60, 960, -190], [240, 1490, 180], 4)
    for rows in ([(20, 1316, 94, 16), (44, 1366, 86, 24), (80, 1424, 50, 26), (104, 1452, -18, 27), (102, 1408, -94, 25), (84, 1286, -118, 21), (66, 1140, -114, 17), (56, 1000, -100, 10)],
                 [(44, 1304, 104, 18), (82, 1346, 92, 26), (120, 1402, 52, 27), (140, 1430, -18, 27), (136, 1380, -90, 25), (114, 1244, -108, 20), (98, 1110, -102, 15), (90, 980, -88, 9)],
                 [(74, 1300, 106, 16), (114, 1326, 90, 23), (158, 1376, 46, 24), (176, 1402, -20, 24), (166, 1340, -84, 21), (144, 1210, -96, 16), (128, 1080, -88, 9)]):
        cord(spline(rows, 7), 20)
    # its end lies spread over the breast
    cord(spline([(4, 1312, 92, 13), (26, 1292, 112, 17), (62, 1284, 124, 17), (100, 1290, 112, 14), (122, 1304, 92, 9)], 5), 18)
    for rows, high in (([(34, 1306, 7), (60, 1350, 9), (98, 1412, 9), (122, 1444, 8)], -13), ([(72, 1302, 7), (100, 1336, 9), (140, 1390, 9), (158, 1418, 8)], -13), ([(18, 1302, 5), (52, 1290, 6), (92, 1294, 5)], 5)):
        fold(rows, high, by=front)
    return mesh(3000)


def sap_cloth():
    """A thin dress, both legs stand out under it behind the strings; the cloak falls over the right hip and in steep folds at the left one."""
    s.reset([-310, 30, -300], [330, 1060, 190], 4.8)
    tower([(40, 24, -66, 190, 118, 0), (200, 18, -58, 170, 84, 0), (350, 10, -58, 156, 66, 0), (560, 2, -54, 160, 64, 0), (740, -6, -36, 174, 86, -3), (850, 0, -14, 176, 106, -6), (960, 14, -2, 156, 106, -8), (1050, 18, 2, 136, 98, -10)], 8)
    cord(spline([(-56, 900, -8, 88), (-54, 740, 14, 76), (-50, 600, 36, 58), (-50, 540, 38, 51), (-66, 340, 2, 55), (-100, 160, -60, 50), (-120, 50, -90, 54)], 6), 15)
    cord(spline([(84, 900, -4, 88), (82, 740, 30, 76), (78, 600, 60, 58), (80, 545, 64, 51), (102, 340, 46, 55), (158, 160, 28, 50), (184, 50, 24, 54)], 6), 15)
    oval((-44, 566, 84), (30, 40, 18), 18)
    oval((74, 570, 112), (30, 40, 18), 18)
    cord(spline([(-90, 640, -84, 26), (-124, 420, -98, 32), (-140, 240, -124, 38), (-150, 40, -152, 46)], 6), 36)
    cord(spline([(120, 800, -60, 26), (168, 560, -76, 30), (200, 320, -84, 34), (226, 40, -96, 42)], 6), 36)
    mid = (12, -20)
    fold([(12, 930, 9), (9, 800, 12), (6, 660, 14), (4, 480, 15), (6, 300, 15), (8, 60, 20)], -27, mid)  # between the legs
    for rows, high in (([(-56, 480, 12), (-52, 280, 15), (-52, 40, 19)], 17), ([(-40, 440, 10), (-37, 260, 13), (-38, 40, 17)], -14), ([(36, 420, 10), (26, 240, 13), (22, 40, 17)], 15), ([(-24, 380, 10), (-18, 220, 13), (-16, 40, 17)], 14)):
        fold(rows, high, mid)
    for i, az in enumerate((98, 112, 127, 140, 157, 171, 188, 201, 216, 229, 243)):
        fold([(180+(az-180)*.86, 900, 13), (180+(az-180)*.96, 540, 17), (180+(az-180)*1.03, 40, 24)], (21 if i % 2 == 0 else -19), mid)
    # the edge of the cloak, from the knot down over the right thigh and round
    lip([(8, 950, 11), (-8, 880, 14), (-28, 800, 17), (-52, 726, 18), (-80, 672, 18), (-112, 660, 17), (-146, 700, 16), (-176, 770, 12)], 34, mid, 1.5, 1.1)
    for rows, high in (([(-12, 950, 10), (-34, 860, 13), (-60, 790, 15), (-90, 750, 15), (-124, 764, 13), (-152, 810, 13), (-178, 880, 10)], 24), ([(-32, 950, 9), (-58, 880, 12), (-90, 840, 13), (-126, 850, 12)], 18), ([(-30, 700, 11), (-60, 590, 17), (-90, 480, 21), (-118, 420, 21), (-148, 420, 19), (-176, 460, 16)], 16), ([(-36, 520, 11), (-64, 380, 17), (-92, 280, 20), (-120, 236, 19), (-150, 240, 17), (-176, 280, 14)], 14)):
        lip(rows, high, mid, 1.3, .7)
    # steep turned folds beside it, at the left hip
    for rows, high in (([(14, 1040, 11), (25, 870, 13), (28, 760, 13), (24, 690, 10)], 33), ([(32, 1040, 11), (42, 860, 13), (47, 730, 13), (44, 640, 10)], 33), ([(50, 1040, 11), (62, 850, 13), (68, 690, 14), (70, 560, 12)], 30), ([(70, 1040, 11), (82, 810, 14), (88, 600, 15), (90, 320, 17), (90, 40, 20)], 20),
                       ([(23, 1040, 9), (34, 850, 11), (38, 740, 10)], -18), ([(41, 1040, 9), (53, 840, 11), (58, 700, 11)], -18), ([(60, 1040, 9), (73, 810, 11), (79, 600, 13), (80, 320, 14), (79, 40, 16)], -17)):
        fold(rows, high, mid)
    lip([(14, 720, 9), (24, 680, 11), (40, 640, 12), (58, 560, 11), (70, 500, 9)], 17, mid, 1.3, 1.2)
    x, y, z = np.ix_(*s.coord)
    az = np.degrees(np.arctan2(x-mid[0], z-mid[1]))
    hem = np.interp(az, [-180, -130, -95, -60, -30, 0, 40, 75, 100, 140, 180], [46, 54, 66, 92, 110, 90, 92, 84, 60, 48, 46])+6*np.sin(az/6.3)
    s.field = np.maximum(s.field-22*np.exp(-((y-hem)/36)**2)*(.6+.4*np.sin(az/6.3)), hem-y).astype('f')
    return mesh(11000)


def sap_crown():
    whole, leaves = sap_head()
    return [put(q_, .845, (-12, 1538, 8), -12, -13, 0) for q_ in (whole, leaves)]


def sap_lyre():
    """The tall lyre before her: two bowed arms with a double ridge, a cross bar, a body like a shield on a small foot."""
    s.reset([-204, -2, -40], [204, 800, 40], 3.1)
    left = [(-104, 774), (-92, 736), (-84, 690), (-92, 636), (-118, 568), (-141, 490), (-148, 410), (-141, 330), (-127, 262), (-114, 200), (-95, 138), (-62, 78), (-12, 26)]
    x, y, z = np.ix_(*s.coord)
    line_ = spline([(u, v, 0) for u, v in left], 8)[:, :2]
    inner = np.interp(y, line_[::-1, 1], line_[::-1, 0])
    # the body: what lies between the arms up to a bowed edge
    top = 300-.0016*np.maximum(0, abs(x)-10)**2
    f = np.maximum(np.maximum(abs(x)+inner, y-top), np.maximum(z-10, -z-20))
    f = np.maximum(f, 20-y)
    s.field = np.minimum(s.field, f).astype('f')
    rim = np.maximum(np.maximum(np.maximum(abs(x)+inner, y-top), (top-9)-y), np.maximum(z-15, -z))
    s.field = np.minimum(s.field, np.maximum(rim, 250-y)).astype('f')
    for q in (-1, 1):
        for off, r, d in ((-15, 12, 13), (13, 12.5, 15), (0, 20, -6)):
            g = np.gradient(line_, axis=0)
            n = np.stack([-g[:, 1], g[:, 0]], 1)/np.maximum(np.linalg.norm(g, axis=1), 1e-6)[:, None]
            k = np.interp(line_[:, 1], [20, 80, 160, 700, 774], [.5, .8, 1, 1, .7])
            p = line_+n*(off*k)[:, None]
            cord([(-q*a_, b_, d, r*u) for (a_, b_), u in zip(p, k)], 2.5)
        oval((q*110, 772, 4), (20, 13, 15), 5)  # the ends turn outward
    for h in (694,):
        sl, (x_, y_, z_) = s.box(np.array([0., h, 6]), np.array([136., 18, 24]))
        s.blend(sl, np.maximum(np.maximum(abs(x_)-132, abs(y_-h)-14), np.maximum(z_-24, -z_-10)), 2)
        s.field[sl] = np.maximum(s.field[sl], -np.maximum(np.maximum(abs(y_-h)-2.5, 18-z_), abs(x_)-140)).astype('f')
    for h, half in ((96, 44), (76, 34)):
        sl, (x_, y_, z_) = s.box(np.array([0., h, 12]), np.array([half+4., 12, 16]))
        s.blend(sl, np.maximum(np.maximum(abs(x_)-half, abs(y_-h)-7), np.maximum(z_-21, -z_)), 1.5)
    v, f = mesh(4600)
    v = np.array(v, float)
    c_, n_ = np.cos(np.radians(-10.2)), np.sin(np.radians(-10.2))
    x, y, z = v[:, 0].copy(), v[:, 1].copy(), v[:, 2].copy()
    return np.stack([44+x*c_+z*n_, y+.042*z, 186-x*n_+z*c_-.042*(y-23)], 1), f


def sap_feet():
    return sandal((-132, 0, -106), -10, False, .84)+sandal((190, 0, 26), 12, True, .84)


def sap_head():
    """Lifted and turned to her right: two rows of small curls about the brow, laurel leaves that stand like points, the hair rolled at the nape."""
    seats_ = []
    def more():
        rim = lambda az: float(np.interp(abs(az), [0, 30, 50, 66, 82, 96], [41, 38, 28, 16, 8, -4]))
        base = scalp(([0, 30, 50, 66, 82, 96, 112, 130, 180], [43, 40, 30, 18, 12, 2, -30, -44, -50]), 9)
        for az, el, lie_, size in sorted(seats(lambda az: rim(az)+27, 13, lambda az, el: np.sign(az)*(180-abs(az)), 1., 86, 6), key=lambda k: -abs(k[0])):  # combed back from the curls to the knot
            lay(base, az, el, lie_, 44*size, 6.4*size, (.5 if int(el/12) % 2 else -.5), .1, LOCK, 2.5, .1)
        for row in (2, 1, 0):
            for i, az in enumerate(np.arange(-94, 95, 8.2)):
                lay(base, az+4.1*(row % 2), rim(az)+5+row*9.5, 70*np.sign(az+.1), 19, 6.2, (3.6, -3.6)[i % 2], .55, CURL, 1.5, .25)
        # the hair behind is rolled into one long soft knot down to the shoulders
        cord(spline([(0, 112, -84, 46), (0, 70, -102, 46), (0, 26, -100, 39), (0, -10, -84, 27)], 5), 22)
        for q in (-1, 1):  # it lies close behind the jaw
            cord(spline([(q*47, 82, -48, 15), (q*43, 46, -62, 17), (q*35, 8, -70, 18)], 4), 9)
        for row, el in enumerate(range(4, -76, -7)):
            turn_ = [hit[0] for az in range(118, 243, 5) if (hit := cast_out(az, el+2.6*np.sin(np.radians(az*9+70*row))))]
            crease(None, [(*q_, 3.3) for q_ in turn_], -4)
        for q in (-1, 1):
            ear(q, 82, 101, -2, 1.05)
        for az, el, k in ((-142, 4, 1), (-112, 27, .98), (-74, 44, .94), (-30, 60, .88), (26, 60, .88), (72, 44, .94), (110, 27, .98), (142, 4, 1)):  # the laurel rises from the nape to the brow
            hit = cast_out(az, el)
            if hit is not None:
                seats_.append((az, el, k, *hit))
    v, f = youth(more, -.3, 1.08, .88, 5., .9, 15500)
    k = ease((v[:, 2]+10)/30)
    v[:, 0] *= 1-k*(1-np.interp(v[:, 1], [0, 24, 60, 96], [.9, .85, .88, .98]))  # a woman's narrower jaw
    s.reset([-190, 60, -215], [190, 330, 175], 2.6)
    for az, el, k, p, n_ in seats_:
        out = np.array([np.sin(np.radians(az)), 0, np.cos(np.radians(az))])
        up = unit(out*(.95-el/80)+np.array([0, .45+el/90, 0]))
        side = np.cross(up, n_)
        side = unit(side) if np.linalg.norm(side) > .15 else unit(np.cross([0, 1, 0], out))
        thin = np.cross(side, up)
        ax = np.array([side, up, thin])
        oval(p+up*13*k, np.array((19, 26, 8))*k, 4, axes=ax)
        oval(p+up*31*k, np.array((14, 21, 6.5))*k, 6, axes=ax)
        cord([(*(p+up*40*k), 7.5), (*(p+up*57*k), 2.6)], 5)
        crease(None, [(*(p+up*q_*k+thin*7), 3) for q_ in (4, 18, 32, 46)], -3.5)
    return [(v, f), mesh(1500)]


PARTS = {'dem-body': lambda: [dem_body()], 'dem-cloth': lambda: [dem_cloth()], 'dem-roll': lambda: [dem_roll()], 'dem-mantle': lambda: [dem_mantle()], 'dem-pillar': dem_pillar, 'dem-feet': dem_feet,
         'dem-head': lambda: [put(neckless(dem_head()), .9, (-3, 1577, -8), -1, 2, 0)], 'dem-plinth': lambda: [plinth()],
         'ari-body': lambda: [ari_body()], 'ari-cloth': lambda: [ari_cloth()], 'ari-knot': lambda: [ari_knot()], 'ari-mantle': lambda: [ari_mantle()], 'ari-back': lambda: [ari_back()],
         'ari-tree': lambda: [ari_tree()], 'ari-sheet': ari_sheet, 'ari-feet': ari_feet, 'ari-head': lambda: [put(neckless(ari_head()), .88, (-5, 1536, 22), -6, -9, 0)], 'ari-plinth': lambda: [plinth()],
         'thu-body': lambda: [thu_body()], 'thu-toga': lambda: [thu_toga()], 'thu-band': lambda: [thu_band()], 'thu-cloth': lambda: [thu_cloth()], 'thu-pillar': thu_pillar, 'thu-feet': thu_feet, 'thu-head': lambda: [put(thu_head(), .92, (2, 1478, 24), -5, 0, 0)], 'thu-plinth': lambda: [plinth()],
         'sap-body': lambda: [sap_body()], 'sap-belt': lambda: [sap_belt()], 'sap-strap': lambda: [sap_strap()], 'sap-cloth': lambda: [sap_cloth()], 'sap-lyre': lambda: [sap_lyre()], 'sap-feet': sap_feet, 'sap-head': sap_crown, 'sap-plinth': lambda: [plinth()]}


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    v, f = m.closed(*s.join(PARTS[name]()))
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), v.min(0).round(), v.max(0).round())


SIZE = 1.95  # a unit in mm: the pedestals of the LiDAR of 2024, and its points on Sappho's hand and on the shoulders of Thucydides
NEAR = {'body': 10600, 'cloth': 9600, 'feet': 4000, 'mantle': 3600, 'roll': 3800, 'knot': 3600, 'back': 7800, 'band': 3800, 'toga': 6400, 'belt': 4200, 'strap': 2800, 'lyre': 4400}
FAR = {'body': 420, 'cloth': 420, 'head': 320, 'feet': 120, 'mantle': 130, 'roll': 130, 'knot': 110, 'back': 260, 'band': 150, 'toga': 260, 'belt': 130, 'strap': 90, 'lyre': 220, 'tree': 220, 'sheet': 60, 'pillar': 420, 'plinth': 12}
MASS = {'body': 90, 'cloth': 90, 'head': 60, 'toga': 60, 'back': 60, 'lyre': 50, 'tree': 60, 'pillar': 40, 'plinth': 12}


def plain(v, f, limit):
    """A part with fewer faces. Its seams are joined first, or they would come apart."""
    if len(f) <= limit:
        return v, f
    _, one, same = np.unique(np.rint(v*4).astype('i8'), axis=0, return_index=True, return_inverse=True)
    f = same.ravel()[f]
    f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0])]
    u, g = v[one]*.01, f.astype('i')
    for agg in (3, 5, 7.5, 9, 10):
        if len(g) > limit:
            u, g = s.simplify(u.astype('f'), g, target_count=limit, agg=agg)
    return np.asarray(u, float)*100, np.asarray(g).astype(int)


def write():
    """Each statue, mm at its true size from the middle of the top of its plinth: the figure, its head by itself and whole, and two coarse ones for the distance."""
    data = ''
    for fig, name in (('dem', 'demosthenes'), ('ari', 'aristotle'), ('thu', 'thucydides'), ('sap', 'sappho')):
        own = [(n[4:], np.load(KEEP/(n+'.npz'))) for n in PARTS if n.startswith(fig+'-')]
        own = [(n, d['v'].astype(float), d['f'].astype(int)) for n, d in own]
        for tail, share in (('', NEAR), ('Head', {'head': 10**9}), ('Far', FAR), ('Mass', MASS)):
            use = [q for q in own if (q[0] in share if tail else q[0] != 'head')]
            k = 1 if tail else min(1, 31800/sum(min(len(f), share.get(n, 10**9)) for n, v, f in use))
            v, f = s.join([plain(v, f, int(share.get(n, 10**9)*k)) for n, v, f in use])
            assert len(f) <= 32767 and len(v) <= 32767 and np.isfinite(v).all(), (name, len(f), len(v))
            data += f"  {name+tail}: '{s.pack(v*SIZE, f)}',\n"
            np.savez(KEEP/('_'+fig+(tail or 'Near')+'.npz'), v=v, f=f)
            print(name+tail, len(f), end='  ')
    Path('lib/town/monuments/lettersCast.ts').write_text('// Generated by scripts/town/letters-statues.py. The four statues before the Faculty of Letters, Salvador Barata Feyo, about 1950; mm at the true size from the middle of the top of the plinth of each.\nexport const lettersCast = {\n'+data+'} as const;\n', encoding='utf-8', newline='\n')


if __name__ == '__main__':
    for q in sys.argv[1:]:
        for n in PARTS:
            if n == q or n.startswith(q+'-'):
                make(n)
    if 'write' in sys.argv:
        write()
