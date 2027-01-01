"""Pope John Paul II by the aqueduct in Coimbra, bronze of 1985. In mm from the underside of the bronze and the middle of the granite,
+Z to the face with his name, +X to his left, at the true size. Run python scripts/town/joao-paulo-ii.py NAME... write

Read through four panoramas of June and September 2026 (front, back, west, east), solved together on the joints and corners of the granite,
the photograph by Diego Delso of 10 May 2012 (DD 02, CC BY-SA 3.0)
and the postcards Delcampe 2677199132 and 417448565. See dossiers/joao-paulo-ii.md. The cape is hung as a real cloth over his shoulders and
arms and caught at the places where the photographs show its edge; everything else is drawn from the lines of the photographs.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

c = import_module('santa-cruz-front')
m, s, w = c.m, c.s, c.w
import_module('sofia-saints')
g_ = import_module('great-war')
oval, cord, spline, unit, mesh, put, bare_arm, crease = c.oval, c.cord, c.spline, c.unit, c.mesh, c.put, c.bare_arm, c.crease
most, brick, turned, turn_about = g_.most, g_.brick, g_.turned, g_.turn_about
leaf = import_module('aguiar').leaf
ease = c.relief.ease
KEEP = Path('output/papa')
w.KEEP = KEEP
# eye of each photograph, focal length, middle and turn; the upright plane into which it was laid for drawing
SEEN = {
    'front1': ([1838.4, -1290.8, 12723.0], 3448.5, (605.5, 454), [[0.99053, 0.000336, -0.137293], [0.042, 0.951315, 0.305345], [0.130711, -0.30822, 0.942292]]),
    'front2': ([1838.4, -1290.8, 12723.0], 3448.5, (605.5, 454), [[0.990523, 0.000349, -0.137346], [0.021031, 0.987819, 0.15418], [0.135727, -0.155607, 0.97845]]),
    'front3': ([1838.4, -1290.8, 12723.0], 2574.8, (605.5, 454), [[0.990515, 0.000353, -0.137407], [-0.002863, 0.999833, -0.018068], [0.137377, 0.01829, 0.99035]]),
    'back1': ([-322.1, 776.6, -12127.4], 3448.5, (605.5, 454), [[-0.999739, -0.005903, 0.02209], [-0.011942, 0.958657, -0.284314], [-0.019499, -0.284504, -0.958477]]),
    'back2': ([-322.1, 776.6, -12127.4], 3448.5, (605.5, 454), [[-0.999762, -0.006128, 0.020932], [-0.008115, 0.995328, -0.096206], [-0.020245, -0.096353, -0.995141]]),
    'back3': ([-322.1, 776.6, -12127.4], 2574.8, (605.5, 454), [[-0.999777, -0.006155, 0.020181], [-0.005634, 0.999652, 0.025787], [-0.020333, 0.025668, -0.999464]]),
    'west': ([26814.8, -330.0, -417.7], 3448.5, (605.5, 454), [[-0.008064, -0.008183, -0.999934], [0.099957, 0.994951, -0.008948], [0.994959, -0.100023, -0.007205]]),
    'east': ([-30135.1, -899.8, 6640.4], 3448.5, (605.5, 454), [[0.219125, -0.007003, 0.975672], [-0.084674, 0.996065, 0.026166], [-0.972016, -0.088348, 0.21767]]),
    'delso': ([9359.6, -1913.6, 12539.0], 10126.1, (3247.8, 2345.7), [[0.91916, -0.027433, -0.392929], [0.072047, 0.992451, 0.099245], [0.38724, -0.119532, 0.914198]])}
PLANE = {'delso': (2, 250), 'front1': (2, 150), 'front2': (2, 200), 'front3': (2, 300), 'back1': (2, -100), 'back2': (2, -250), 'back3': (2, -250), 'west': (0, 250), 'east': (0, -250)}


def grid():
    return np.ix_(*s.coord)


def place(view, a, y):
    axis, v = PLANE[view]
    return np.array([a, y, v], float) if axis == 2 else np.array([v, y, a], float)


def met(eye, way):
    """Where a line of sight first meets what is being modelled."""
    eye, way = np.array(eye, float), unit(np.array(way, float))
    lo, hi = np.array([q[1] for q in s.coord]), np.array([q[-2] for q in s.coord])
    with np.errstate(divide='ignore'):
        a, b = (lo-eye)/way, (hi-eye)/way
    first, last = np.minimum(a, b).max(), np.maximum(a, b).min()
    if last <= first:
        return None
    t = np.arange(max(first, 0), last, s.step*.5)
    i = np.rint((eye+t[:, None]*way-s.origin)/s.step).astype(int)
    v = s.field[tuple(i.T)]
    k = int(np.argmax(v < 0))
    if v[k] >= 0 or k == 0:
        return None
    return eye+way*(t[k-1]+(t[k]-t[k-1])*v[k-1]/(v[k-1]-v[k]))


def stroke(view, points, high, fade=(160, 0), sharp=1.8):
    """A fold along a line of a photograph: across, height and half width in the plane of that photograph. A valley if high is negative.
    fade: over what length it comes out of the cloth at its two ends."""
    p = spline(points, 8)
    if view in SEEN:
        e = np.array(SEEN[view][0])
        p = [(*h, q[2]) for q in p if (h := met(e, place(view, q[0], q[1])-e)) is not None]
    elif view:  # seen from along a level direction
        d = np.array(view, float)
        side = np.cross([0, 1, 0], -d)
        p = [(*h, q[2]) for q in p if (h := met(-d*2500+side*q[0]+[0, q[1], 0], d)) is not None]
    p = np.array(p)
    if len(p) < 3:
        return print('lost', view, points[0], high)
    way = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p[:, :3], axis=0), axis=1))])
    lo, hi = p[:, :3].min(0)-2.4*p[:, 3].max(), p[:, :3].max(0)+2.4*p[:, 3].max()
    sl, _ = s.box((lo+hi)/2, (hi-lo)/2)
    best = np.full(s.field[sl].shape, 9., 'f')
    along = np.zeros_like(best)
    o = [q[k] for q, k in zip(s.coord, sl)]
    for i in range(len(p)-1):
        a, d = p[i], p[i+1]-p[i]
        if d[:3]@d[:3] > 140**2:
            continue
        far = 2.4*max(a[3], a[3]+d[3])
        k = tuple(slice(*np.searchsorted(u, [min(a[j], a[j]+d[j])-far, max(a[j], a[j]+d[j])+far])) for j, u in enumerate(o))
        x, y, z = np.ix_(*(u[q] for u, q in zip(o, k)))
        t = np.clip(((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/max(d[:3]@d[:3], 1e-6), 0, 1)
        r = np.sqrt((x-a[0]-t*d[0])**2+(y-a[1]-t*d[1])**2+(z-a[2]-t*d[2])**2)/(a[3]+t*d[3])
        near = r < best[k]
        best[k][near] = r[near]
        along[k][near] = (way[i]+t*(way[i+1]-way[i]))[near]
    near = best < 2.4
    u = along[near]
    gain = np.ones_like(u)
    for k, q in enumerate(fade):
        if q:
            gain = gain*ease((u if k == 0 else way[-1]-u)/q)
    s.field[sl][near] -= (high*np.exp(-1.1*best[near]**sharp)*gain).astype('f')


def plan(rows, n=2.3, hem=None, k=8):
    """A body of flattened rings: height, middle x and z, half width and half depth."""
    r0 = np.array(rows, 'f')
    x, y, z = grid()
    q = s.cubic(r0, np.clip(s.coord[1], r0[0, 0], r0[-1, 0]).astype('f'))
    cx, cz, a, b = (q[:, i][None, :, None] for i in range(4))
    r = (np.abs((x-cx)/a)**n+np.abs((z-cz)/b)**n)**(1/n)
    d = np.maximum((r-1)*np.minimum(a, b), np.maximum((hem(x, z) if hem else r0[0, 0])-y, y-r0[-1, 0]))
    t = np.maximum(0, k-np.abs(s.field-d))
    s.field = (np.minimum(s.field, d)-.25/k*t*t).astype('f')


# ---- the cassock ----
BODY = [(150, 56, -160, 590, 480), (260, 60, -159, 583, 471), (500, 50, -155, 562, 442), (1000, 49, -135, 536, 387), (1500, 42, -140, 493, 359), (1800, 42, -142, 447, 331), (2100, 62, -116, 372, 286), (2250, 57, -115, 352, 285)]
CHEST = [(2150, 58, -115, 352, 283), (2250, 57, -115, 350, 285), (2400, 58, -118, 352, 290), (2550, 60, -125, 366, 298), (2700, 62, -135, 376, 300), (2820, 66, -148, 362, 282), (2910, 84, -150, 280, 222), (2965, 104, -134, 190, 164), (2988, 107, -112, 124, 142)]
HEM = lambda x, z: 205-.062*(z+150)*(-1)+7*np.sin(x/52+.4)+4*np.sin(z/37)+38*np.exp(-((x-640)/150)**2-((z+110)/190)**2)
ARMS = {-1: [(-100, 2868, -175, 138, 138), (-260, 2910, -165, 132, 132), (-420, 2968, -125, 126, 126), (-530, 3048, -55, 121, 121), (-585, 3130, 10, 116, 116), (-640, 3225, 90, 110, 110), (-688, 3325, 172, 100, 102)],
        1: [(300, 2850, -185, 136, 136), (440, 2815, -50, 128, 134), (560, 2795, 95, 114, 130), (626, 2810, 230, 104, 126), (667, 2848, 365, 98, 124), (698, 2900, 500, 96, 120), (740, 2982, 672, 92, 112)]}


def ring(o, y):
    """How far the plain cassock reaches from its axis: o the angle from the front to his left, at the height y."""
    q = s.cubic(np.array(BODY, 'f'), np.clip(np.ravel(y), BODY[0][0], BODY[-1][0]).astype('f')).reshape(*np.shape(y), 4).astype(float)
    cx, cz, a, b = (q[..., i] for i in range(4))
    r = (np.abs(np.sin(o)/a)**2.3+np.abs(np.cos(o)/b)**2.3)**(-1/2.3)
    way = .53*np.sin(o)+.85*np.cos(o)  # it lies flat under the end of the sash
    flat = np.where(way > .2, (309-(y-690)*.0436-.53*cx-.85*cz)/np.maximum(way, .2), 9e3)
    k = np.maximum(0, 110-np.abs(r-flat))
    return slim(np.minimum(r, flat)-.25/110*k*k, o, y, cx, cz, BODY), cx, cz


def slim(r, o, y, cx, cz, rows):
    """Behind his left side the body falls away more than the views from before and from the side can tell: the photograph of 2012 shows it."""
    a, b = .9195, -.393
    q = np.array(rows, float)
    w_ = np.linspace(0, np.pi, 200)[:, None]
    e = (np.abs(np.sin(w_)/q[:, 3])**2.3+np.abs(np.cos(w_)/q[:, 4])**2.3)**(-1/2.3)
    most_ = (a*(q[:, 1]+e*np.sin(w_))+b*(q[:, 2]+e*np.cos(w_))).max(0)
    far = np.interp(y, q[:, 0], most_)-np.interp(y, [200, 900, 1700, 2150, 2450, 2800], [50, 12, -6, 12, 12, -160])
    way = a*np.sin(o)+b*np.cos(o)
    flat = np.where(way > .15, (far-a*cx-b*cz)/np.maximum(way, .15), 9e3)
    k = np.maximum(0, 150-np.abs(r-flat))
    return np.minimum(r, flat)-.25/150*k*k


# Folds of the cassock as the photographs show them: view, across and height and half width in its plane, height over the cloth, over what
# length they come out of it and go back. A valley if the height is negative.
LINES = [
    ('front2', [(-262, 2140, 12), (-296, 1900, 18), (-312, 1600, 22), (-322, 1250, 24), (-332, 800, 26), (-346, 400, 27), (-352, 150, 28)], -84, (120, 0)),
    ('front2', [(-225, 2150, 12), (-228, 1800, 20), (-228, 1500, 27), (-186, 1150, 34), (-128, 850, 40), (-96, 500, 42), (-90, 150, 44)], -50, (160, 0)),
    ('front2', [(-150, 2150, 14), (-156, 1800, 24), (-150, 1500, 28), (-122, 1250, 26), (-90, 1050, 20)], 14, (160, 300)),
    ('front2', [(-58, 2150, 8), (-55, 1700, 10), (-50, 1200, 12), (-40, 800, 13), (-28, 400, 14), (-22, 150, 14)], -34, (40, 0)),
    ('front2', [(186, 2120, 13), (186, 1900, 19), (200, 1650, 23), (220, 1350, 24)], -34, (80, 500)),
    ('front2', [(112, 1100, 22), (126, 800, 30), (134, 500, 34), (140, 150, 36)], -24, (420, 0)),
    ('front2', [(270, 1500, 34), (270, 1000, 44), (290, 500, 48), (296, 150, 50)], 12, (500, 0)),
    ('front2', [(360, 1000, 20), (384, 680, 27), (396, 400, 29), (402, 150, 30)], -64, (260, 0)),
    ('front2', [(530, 1000, 20), (540, 640, 25), (548, 400, 27), (552, 150, 28)], -58, (260, 0)),
    ('front2', [(-420, 1700, 30), (-412, 900, 40), (-416, 150, 44)], 12, (600, 0)),
    ('back3', [(-4, 2150, 11), (4, 1900, 18), (12, 1650, 24), (28, 1350, 30), (42, 1100, 34), (44, 850, 42), (30, 550, 48), (10, 250, 48)], -72, (60, 800)),
    ('back3', [(-262, 2150, 11), (-268, 1850, 17), (-276, 1500, 22), (-290, 1200, 25), (-304, 900, 27), (-318, 600, 28), (-328, 300, 28), (-332, 60, 28)], -82, (60, 0)),
    ('back3', [(290, 2150, 14), (284, 1850, 22), (272, 1600, 27), (252, 1300, 30), (218, 1000, 32), (172, 750, 34), (110, 500, 36), (60, 330, 34)], 26, (160, 360)),
    ('back3', [(232, 2150, 14), (228, 1800, 22), (212, 1500, 28), (186, 1200, 32), (146, 900, 36), (96, 650, 38), (52, 450, 36)], -46, (100, 420)),
    ('back3', [(392, 1900, 16), (390, 1500, 22), (384, 1100, 26), (368, 800, 28), (350, 500, 29), (338, 250, 28), (336, 60, 28)], 18, (200, 0)),
    ('back3', [(-112, 2150, 14), (-112, 1800, 24), (-106, 1400, 30), (-98, 1100, 32), (-84, 800, 34), (-66, 500, 36), (-30, 250, 36)], 22, (160, 260)),
    ('back3', [(-62, 2150, 9), (-60, 1850, 14), (-56, 1550, 16)], -20, (40, 300)),
    ('back3', [(-180, 2150, 14), (-188, 1700, 26), (-192, 1200, 36), (-190, 700, 42), (-180, 60, 46)], -20, (100, 0)),
    ('back3', [(292, 1000, 26), (286, 600, 36), (270, 300, 40), (262, 60, 42)], -24, (500, 0)),
    ('west', [(-24, 2150, 12), (-34, 1800, 20), (-52, 1400, 26), (-76, 1000, 28), (-98, 600, 30), (-112, 150, 30)], -34, (80, 0)),
    ('west', [(-66, 2050, 18), (-84, 1800, 26), (-112, 1450, 32), (-150, 1050, 38), (-184, 650, 46), (-205, 150, 50)], 22, (160, 0)),
    ('west', [(-130, 2150, 12), (-150, 1800, 20), (-190, 1450, 26), (-236, 1100, 30), (-286, 800, 34), (-334, 560, 34)], -54, (80, 420)),
    ('west', [(-262, 2150, 12), (-292, 1800, 20), (-342, 1450, 26), (-388, 1150, 29), (-430, 850, 31), (-466, 550, 31), (-488, 150, 31)], -76, (80, 0)),
    # his right side is far off and hazy on the panorama: the same manner
    ('east', [(-116, 2150, 12), (-134, 1700, 22), (-158, 1200, 30), (-184, 700, 33), (-206, 80, 34)], -54, (80, 0)),
    ('east', [(-40, 1500, 30), (-44, 900, 40), (-48, 80, 44)], -18, (600, 0))]


GUIDES = [('front2', -262), ('front2', -225), ('front2', -58), ('front2', 360), ('front2', 530), ('west', -130), ('west', -262), ('back3', 232), ('back3', -4), ('back3', -262), ('east', -116)]  # the net runs along these


def skirt():
    """The cassock from the sash to the feet: broad quiet planes between a few deep folds. An even net runs along them."""
    rows, fine = 64, 1440
    ts = np.linspace(-np.pi, np.pi, fine+1)
    mid = lambda y: [np.interp(y, [b_[0] for b_ in BODY], [b_[i] for b_ in BODY]) for i in (1, 2)]
    # each line as the angle at which it stands at a height
    lines = []
    for view, pts, high, fade in LINES:
        e = np.array(SEEN[view][0])
        q = []
        for a, h, k in spline(pts, 8):  # where the line of sight enters the plain cassock
            g = e+(place(view, a, h)-e)*np.linspace(.8, 1.2, 1600)[:, None]
            x0, z0 = mid(g[:, 1])
            rr, x0, z0 = ring(np.arctan2(g[:, 0]-x0, g[:, 2]-z0), g[:, 1])
            inside = np.hypot(g[:, 0]-x0, g[:, 2]-z0) < rr
            if inside.any():
                i = int(np.argmax(inside))
                q.append((g[i, 1], np.arctan2(g[i, 0]-x0[i], g[i, 2]-z0[i]), k))
        q = np.array(q)[::-1]
        assert len(q) > 4, (view, pts[0])
        turn = np.polyval(np.polyfit(q[:, 0]/1000, np.unwrap(q[:, 1]), 3), q[:, 0]/1000)  # without kinks
        lines.append((q[:, 0], turn, q[:, 2], high, fade, (view, pts[0][0]) in GUIDES))
    mark = [q for q in lines if q[5]]
    assert len(mark) == len(GUIDES)
    at = lambda q, y: (np.interp(y, q[0], q[1])+np.pi) % (2*np.pi)-np.pi
    mark.sort(key=lambda q: at(q, 1200.))
    net = []
    for i in range(rows+1):
        u = (i/rows)**1.06
        y = 200+(2235-200)*u
        rr, x0, z0 = ring(ts, np.full(fine+1, y))
        run = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x0+rr*np.sin(ts)), np.diff(z0+rr*np.cos(ts))))])
        q = np.interp([at(m_, y) for m_ in mark], ts, run)
        q = np.concatenate([q, [q[0]+run[-1]]])
        q[1:-1] = q[0]+(q[1:-1]-q[0]) % run[-1]
        assert (np.diff(q) > 20).all(), (y, np.diff(q).round())
        net.append((y, u, run, q))
    gap = np.mean([np.diff(q)/r_[-1] for _, _, r_, q in net], 0)
    count = np.maximum(8, np.rint(gap*340)).astype(int)
    p, out, add = [], [], []
    for y, u, run, q in net:
        pos = np.concatenate([q[k]+(q[k+1]-q[k])*(lambda v: v-.10*np.sin(2*np.pi*v))(np.arange(c_)/c_) for k, c_ in enumerate(count)])
        o = np.interp(pos % run[-1], run, ts)
        rr, x0, z0 = ring(o, np.full(len(o), y))
        low = HEM(x0+rr*np.sin(o), z0+rr*np.cos(o))
        yy = low+(2235-low)*u
        rr, x0, z0 = ring(o, yy)
        p.append(np.stack([x0+rr*np.sin(o), yy, z0+rr*np.cos(o)], 1))
        out.append(np.stack([np.sin(o), 0*o, np.cos(o)], 1))
        d_ = np.zeros(len(o))
        for h, turn, k, high, fade, _ in lines:
            gain = ease((h[-1]-y)/fade[0])
            if fade[1]:
                gain = gain*ease((y-h[0])/fade[1])
            here = np.interp((np.interp(y, h, turn)+np.pi) % (2*np.pi)-np.pi, ts, run)
            d = np.abs(pos % run[-1]-here)
            d = np.minimum(d, run[-1]-d)/np.interp(y, h, k)
            form = np.exp(-1.1*d**1.7)
            if high < 0:  # the cloth swells on both sides of a valley
                form = form-.24*np.exp(-((d-2.1)/.95)**2)
            d_ += high*gain*form
        add.append(d_)
    p, out, add = np.array(p), np.array(out), np.array(add)
    for _ in range(5):  # the net crosses some of the folds at a slant
        add = (np.roll(add, 1, 1)+np.roll(add, -1, 1)+2*add)/4
        add[1:-1] = (add[:-2]+add[2:]+2*add[1:-1])/4
    close = lambda q: np.concatenate([q, q[:, :1]], 1)
    g, o = (q[::2, np.r_[np.arange(0, q.shape[1]-1, 2), q.shape[1]-1]] for q in (close(p+out*add[..., None]), close(out)))
    inner = np.stack([g[i]-o[i]*q for i, q in ((0, 16), (1, 44), (4, 66))])  # the hem is a thumb thick, hollow above it
    return [import_module('joao-iii').solid([g, np.stack([g[0], inner[0]]), inner], [g[-1], inner[-1]])]


def body(p):
    """How far a point is from the cassock over the chest and the arms."""
    q = s.cubic(np.array(CHEST, 'f'), np.clip(p[..., 1].ravel(), CHEST[0][0], CHEST[-1][0]).astype('f')).reshape(*p.shape[:-1], 4)
    r = (np.abs((p[..., 0]-q[..., 0])/q[..., 2])**2.3+np.abs((p[..., 2]-q[..., 1])/q[..., 3])**2.3)**(1/2.3)
    d = np.maximum((r-1)*np.minimum(q[..., 2], q[..., 3]), p[..., 1]-CHEST[-1][0])
    for k in (-1, 1):
        for a, e in zip(AXIS[k], AXIS[k][1:]):
            v = e[:3]-a[:3]
            u = np.clip(((p-a[:3])@v)/(v@v), 0, 1)
            g = np.linalg.norm(p-a[:3]-u[..., None]*v, axis=-1)-(a[3]+u*(e[3]-a[3]))
            w_ = np.maximum(0, 46-np.abs(d-g))
            d = np.minimum(d, g)-.25/46*w_*w_
    return d


AXIS = {k: spline(v, 3).astype(float) for k, v in ARMS.items()}


def clear(g, least, turns=14):
    """Lift a sheet where it would sink into the body."""
    for _ in range(turns):
        d = body(g)
        if d.min() > least-.5:
            break
        n = np.stack([body(g+e)-body(g-e) for e in np.eye(3)*4], -1)
        n /= np.maximum(np.linalg.norm(n, axis=-1), 1e-6)[..., None]
        g = g+n*np.maximum(0, least-d)[..., None]*.9
    return g


def normals(g):
    n = np.cross(np.gradient(g, axis=1), np.gradient(g, axis=0))
    return n/np.maximum(np.linalg.norm(n, axis=2), 1e-6)[..., None]


def press(g, view, points, high, fade=(120, 120), out=None, near=None, sharp=1.8, plane=None):
    """A fold on a net along a line of a photograph: across, height and half width in its plane. Only where the cloth faces that eye.
    near: a place and how far round it the cloth may move."""
    eye = np.array(SEEN[view][0])
    axis, v = PLANE[view]
    v = v if plane is None else plane
    n = normals(g) if out is None else out
    d = g-eye
    q = eye+d*((v-eye[axis])/d[..., axis])[..., None]
    a, y = q[..., 2 if axis == 0 else 0], q[..., 1]
    p = spline(points, 8).astype(float)
    way = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p[:, :2], axis=0).T))])
    best, along = np.full(a.shape, 9.), np.zeros(a.shape)
    for i in range(len(p)-1):
        e = p[i+1]-p[i]
        u = np.clip(((a-p[i, 0])*e[0]+(y-p[i, 1])*e[1])/max(e[:2]@e[:2], 1e-6), 0, 1)
        r = np.hypot(a-p[i, 0]-u*e[0], y-p[i, 1]-u*e[1])/(p[i, 2]+u*e[2])
        m_ = r < best
        best[m_], along[m_] = r[m_], (way[i]+u*(way[i+1]-way[i]))[m_]
    face = -(n*d).sum(2)/np.linalg.norm(d, axis=2)
    gain = ease(np.clip((face+.05)/.3, 0, 1))
    if fade[0]:
        gain = gain*ease(along/fade[0])
    if fade[1]:
        gain = gain*ease((way[-1]-along)/fade[1])
    if near is not None:
        gain = gain*(np.linalg.norm(g-np.array(near[0], float), axis=2) < near[1])
    form = np.exp(-1.1*best**sharp)
    if high < 0:
        form = form-.22*np.exp(-((best-2.1)/.95)**2)
    return g+n*(high*gain*form)[..., None]


def even(rows, n):
    """A line through points, its new points evenly apart."""
    q = spline([tuple(map(float, u)) for u in rows], 12).astype(float)
    w_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q[:, :3], axis=0), axis=1))])
    t_ = np.linspace(0, w_[-1], n)
    return np.stack([np.interp(t_, w_, q[:, i]) for i in range(q.shape[1])], 1)


# The cape: from the neck to its edge, one line after the other, from the front edge on his right over the back to the front edge on his left.
# The edge was found in space from pairs of photographs; on his right arm it lies over the sleeve and hangs as a corner before and behind it.
COLLAR, ROUND = (107, -90), (122, 165)  # the middle of the collar and its half width and depth, solved on two photographs
NECK = lambda o: 2934+.41*ROUND[1]*(1-np.cos(o))  # its lower edge over the angle from the front
CAPE = [
    [(-10, 2915, 70), (-40, 2905, 84), (-92, 2842, 108), (-122, 2738, 130), (-130, 2616, 155), (-138, 2480, 186)],
    [(-25, 2930, 50), (-85, 2900, 76), (-138, 2845, 98), (-160, 2740, 118), (-168, 2620, 142), (-196, 2498, 170)],
    [(-35, 2945, 30), (-100, 2910, 44), (-160, 2850, 52), (-190, 2761.8, 58), (-208, 2643.6, 84), (-250, 2538, 142)],
    [(-42, 2965, 5), (-125, 2945, 60), (-198, 2880, 98), (-228, 2790, 116), (-245, 2690, 116), (-250, 2653.1, 90), (-272, 2616.2, 82), (-304, 2599, 100)],
    [(-47, 2985, -25), (-150, 2965, 40), (-245, 2880, 82), (-290, 2780, 102), (-310, 2700, 98), (-318, 2673.2, 74), (-334, 2656.4, 62), (-358, 2658, 70)],
    [(-50, 3000, -50), (-160, 2990, 5), (-270, 2890, 56), (-330, 2800, 74), (-360, 2730, 68), (-376, 2703.4, 48), (-387, 2694.8, 38), (-398, 2692, 40)],
    [(-50, 3012, -75), (-160, 3010, -30), (-270, 2920, 25), (-330, 2833.6, 46), (-375, 2777.2, 42), (-423, 2725, 17)],
    [(-50, 3022, -95), (-160, 3025, -60), (-250, 2960, 5), (-300, 2885, 26), (-325, 2840, 26), (-352, 2800, 24)],
    [(-50, 3030, -115), (-150, 3045, -90), (-240, 3000, -20), (-295, 2930, 5), (-306, 2870, 12)],
    [(-49, 3038, -135), (-150, 3060, -120), (-250, 3055, -80), (-320, 3020, -25), (-352, 2975, -14)],
    [(-45, 3046, -155), (-140, 3072, -150), (-250, 3082, -140), (-340, 3090, -125), (-400, 3094, -116)],
    [(-38, 3052, -175), (-130, 3068, -190), (-250, 3070, -210), (-340, 3065, -215), (-408, 3050, -205)],
    [(-30, 3056, -192), (-120, 3055, -235), (-230, 3030, -275), (-330, 2990, -285), (-405, 2960, -268)],
    [(-20, 3060, -207), (-105, 3040, -268), (-210, 2985, -320), (-310, 2920, -330), (-385, 2870, -305)],
    [(-8, 3062, -220), (-90, 3025, -290), (-190, 2950, -350), (-275, 2870, -360), (-335, 2800, -338)],
    [(5, 3064, -230), (-72, 3010, -305), (-160, 2935, -372), (-230, 2880, -375), (-290, 2822, -352)],
    [(15, 3065, -236), (-55, 3000, -315), (-135, 2930, -385), (-200, 2880, -392), (-250, 2858, -375)],
    [(25, 3066, -240), (-38, 2990, -325), (-110, 2910, -395), (-180, 2800, -415), (-238, 2700, -405)],
    [(35, 3067, -243), (-20, 2985, -330), (-80, 2880, -405), (-140, 2740, -440), (-195, 2570, -440)],
    [(45, 3067, -245), (5, 2980, -335), (-40, 2860, -415), (-75, 2680, -460), (-105, 2478, -480)],
    [(55, 3068, -246), (28, 2980, -338), (5, 2860, -420), (0, 2680, -470), (0, 2428, -500)],
    [(65, 3068, -247), (55, 2980, -338), (50, 2860, -415), (65, 2680, -462), (90, 2447, -505)],
    [(75, 3068, -247), (82, 2980, -337), (105, 2860, -415), (140, 2680, -455), (155, 2484, -482)],
    [(85, 3068, -247), (110, 2980, -340), (145, 2860, -425), (190, 2680, -455), (212, 2494, -452)],
    [(97, 3067, -246), (140, 2980, -340), (185, 2860, -408), (235, 2665, -448), (255, 2428, -418)],
    [(110, 3066, -243), (170, 2975, -335), (235, 2850, -388), (300, 2650, -405), (335, 2420, -368)],
    [(123, 3064, -239), (200, 2970, -325), (290, 2835, -362), (380, 2650, -365), (425, 2434, -330)],
    [(136, 3061, -232), (232, 2960, -310), (340, 2815, -360), (442, 2645, -328), (490, 2446, -275)],
    [(150, 3057, -222), (265, 2950, -290), (385, 2800, -330), (500, 2620, -300), (530, 2386, -192)],
    [(163, 3052, -210), (295, 2940, -268), (420, 2780, -300), (520, 2610, -275), (563, 2396, -165)],
    [(175, 3046, -196), (320, 2930, -242), (450, 2770, -268), (565, 2640, -240), (622, 2462, -178)],
    [(186, 3038, -178), (345, 2925, -212), (485, 2785, -225), (600, 2690, -215), (722, 2580, -205)],
    [(195, 3030, -160), (365, 2930, -178), (505, 2800, -168), (600, 2680, -165), (680, 2548, -135)],
    [(203, 3020, -140), (385, 2945, -140), (540, 2830, -95), (615, 2690, -90), (622, 2526, -98)],
    [(210, 3010, -118), (395, 2965, -110), (555, 2870, -40), (630, 2740, -40), (638, 2610, -40)],
    [(214, 3000, -95), (400, 2985, -80), (560, 2905, 0), (632, 2810, 5)],
    [(217, 2988, -72), (395, 3000, -45), (540, 2955, 50), (592, 2900, 45)],
    [(218, 2976, -48), (385, 3005, -10), (500, 2985, 60), (545, 2958, 100)],
    [(217, 2964, -25), (370, 2990, 30), (470, 2935, 115), (505, 2890, 170)],
    [(215, 2952, 0), (350, 2960, 60), (430, 2870, 125), (452, 2800, 168)],
    [(212, 2940, 22), (330, 2925, 80), (390, 2810, 122), (405, 2715, 140)],
    [(208, 2928, 42), (305, 2890, 92), (350, 2760, 125), (345, 2620, 118)],
    [(203, 2915, 60), (275, 2850, 110), (305, 2700, 145), (302, 2540, 165)],
    [(197, 2902, 74), (245, 2820, 128), (270, 2660, 165), (270, 2502, 195)],
    [(190, 2888, 85), (203, 2800, 135), (215, 2660, 172), (236, 2505, 207)]]


HANGS = [  # the folds of the cape: the photograph, the plane of the drawing, the line with its half widths, height
    ('back2', -350, [(8, 3010, 26), (48, 2890, 36), (94, 2780, 42), (146, 2660, 40), (184, 2560, 34), (198, 2480, 30)], 27, (110, 0)),
    ('back2', -350, [(5, 2850, 46), (22, 2700, 60), (48, 2600, 58), (66, 2440, 54)], -15, (150, 0)),
    ('back2', -350, [(405, 2860, 26), (352, 2750, 32), (292, 2665, 32), (228, 2590, 26)], 17, (130, 110)),
    ('back2', -350, [(392, 2750, 22), (330, 2650, 26), (285, 2570, 26), (272, 2470, 24)], -14, (90, 40)),
    ('back2', -350, [(520, 2830, 16), (560, 2700, 18), (578, 2600, 18), (566, 2480, 16)], 11, (110, 30)),
    ('back2', -350, [(450, 2850, 16), (425, 2700, 20), (395, 2580, 20), (372, 2420, 20)], 11, (120, 0)),
    ('back2', -350, [(480, 2790, 16), (492, 2640, 20), (482, 2450, 18)], -11, (110, 0)),
    ('back2', -350, [(232, 2800, 13), (226, 2690, 14), (226, 2620, 12)], 8, (80, 60)),
    ('back2', -350, [(-58, 2760, 14), (-60, 2620, 16), (-78, 2480, 16)], 8, (100, 0)),
    ('back2', -350, [(-128, 2800, 14), (-140, 2660, 16), (-132, 2530, 16)], 8, (100, 0)),
    ('back2', -350, [(-206, 3000, 14), (-200, 2920, 15), (-238, 2840, 13)], -13, (60, 0)),
    ('delso', 0, [(-30, 2985, 12), (-130, 2930, 17), (-215, 2840, 19), (-265, 2740, 18), (-292, 2680, 16)], -15, (60, 30)),
    ('delso', 0, [(-262, 3020, 14), (-245, 2920, 17), (-285, 2830, 15)], 9, (60, 50)),
    ('delso', 0, [(-170, 3000, 14), (-190, 2940, 15), (-250, 2880, 14)], 8, (50, 50)),
    ('delso', 0, [(215, 2860, 16), (235, 2760, 18), (190, 2660, 18), (140, 2600, 16)], -8, (70, 40))]


def cape():
    """The short cape of the cassock in one piece: open before, thrown back over the shoulders by the raised arms."""
    rows, k = 44, 8
    way = np.radians(np.interp(np.arange(len(CAPE)), [0, 10, 14, 21, 26, 33, 36, 42, 43], [-70, -100, -120, -172, -200, -250, -270, -322, -326]))
    lines = []
    for i, q in enumerate(CAPE):
        q = np.array(q, float)
        q[0] = COLLAR[0]+(ROUND[0]-5)*np.sin(way[i]), NECK(way[i])+14, COLLAR[1]+(ROUND[1]-5)*np.cos(way[i])
        low = 48*ease(np.clip((q[1:-1, 1]-2870)/110, 0, 1))*ease(np.clip((q[1:-1, 0]+330)/130, 0, 1))  # the shoulders
        q[1:-1, 1] -= low
        lines.append(q)
    g = np.stack([even(q, rows) for q in lines], 1)
    n = g.shape[1]
    t_ = np.linspace(0, n-1, (n-1)*k+1)
    g = np.stack([s.cubic(np.column_stack([np.arange(n), g[i]]).astype('f'), t_.astype('f')) for i in range(rows)]).astype(float)
    edge = g[0].copy()
    g = clear(g, 17)
    for view, plane, points, high, fade in HANGS:
        g = press(g, view, points, high, fade, plane=plane)
    for _ in range(6):  # where the columns crowd together under the arms
        g[1:-1, 1:-1] += .5*((g[:-2, 1:-1]+g[2:, 1:-1]+g[1:-1, :-2]+g[1:-1, 2:])/4-g[1:-1, 1:-1])
    g = clear(g, 21)
    for i in range(6):  # it leaves the collar in an even line
        g[i] = edge+(g[6]-edge)*i/6
    some = lambda r_, c_: g[np.linspace(0, len(g)-1, r_).round().astype(int)][:, np.linspace(0, g.shape[1]-1, c_).round().astype(int)]
    for name, r_, c_ in (('far', 7, 40), ('mass', 4, 18)):  # a thin sheet is thinned along its own net, or its two sides would meet
        v, f = leaf(some(r_, c_), 20, True)
        np.savez(KEEP/('_cape_'+name+'.npz'), v=v, f=f)
    return [leaf(some(23, g.shape[1]//2+1), 16, True)]


def chest():
    """The cassock over the chest."""
    n, rows = 130, 26
    o = np.linspace(-np.pi, np.pi, n+1)
    y = np.linspace(2150, 2988, rows+1)[:, None]*np.ones_like(o)
    q = s.cubic(np.array(CHEST, 'f'), y.ravel().astype('f')).reshape(*y.shape, 4)
    r = trunk(o*np.ones_like(y), y)[0]
    g = np.stack([q[..., 0]+r*np.sin(o), y, q[..., 1]+r*np.cos(o)], 2).astype(float)
    for points, high in (([(560, 2640, 18), (530, 2500, 22), (490, 2380, 20)], -11), ([(480, 2620, 18), (440, 2500, 22), (390, 2400, 20)], 10), ([(360, 2640, 16), (345, 2500, 20), (300, 2410, 18)], -9), ([(240, 2580, 14), (185, 2490, 17), (140, 2425, 15)], 8),
                         ([(85, 2560, 14), (25, 2470, 16), (-30, 2425, 14)], 7), ([(-190, 2540, 14), (-205, 2450, 16), (-215, 2400, 14)], -7)):
        g = press(g, 'delso', points, high, (90, 20), plane=0)
    for points, high in (([(120, 2500, 20), (110, 2420, 24), (120, 2340, 20)], -9), ([(-60, 2480, 18), (-50, 2420, 22), (-60, 2340, 20)], 8), ([(260, 2440, 18), (250, 2380, 20), (240, 2330, 18)], 8)):
        g = press(g, 'back2', points, high, (60, 0), plane=-350)
    return [import_module('joao-iii').solid([g], [g[0], g[-1]])]


def tube(rows, n=56, lip=12, deep=80, folds=(), cut=0.):
    """A sleeve about its axis x, y, z and radius, open at its last end: its edge turned in and hollow for the hand."""
    p = np.array(rows, float)
    way = np.gradient(p[:, :3], axis=0)
    way /= np.linalg.norm(way, axis=1)[:, None]
    e = unit(np.cross(way[0], [0, 1, .2]))
    o = np.linspace(0, 2*np.pi, n+1)
    frame = []
    for d in way:
        e = unit(e-d*(e@d))
        frame.append((e, np.cross(d, e)))
    lean = cut*np.linspace(0, 1, len(p))**.7  # the mouth is cut more upright than the arm
    circle = lambda i, less=0., at=0.: p[i, :3]+way[i]*(at+lean[i]*np.sin(o)*p[i, 4])[:, None]+np.cos(o)[:, None]*frame[i][0]*(p[i, 3]-less)+np.sin(o)[:, None]*frame[i][1]*(p[i, 4]-less)
    g = np.stack([circle(i) for i in range(len(p))])
    for fold_ in folds:
        g = press(g, *fold_[:3], **fold_[3] if len(fold_) > 3 else {})
    inner = np.stack([circle(-1, lip*.12, lip*.34), circle(-1, lip*.5, lip*.5), circle(-1, lip*.9, lip*.3), circle(-1, lip*1.1, -lip*.3), circle(-1, lip*1.25, -deep*.4), circle(-1, lip*1.4, -deep)])
    return import_module('joao-iii').solid([np.concatenate([g, inner[:1]]), inner], [g[0], inner[-1]])


def mouthed(rows, loop, lean, thick, start=None, grow=1.3, folds=(), n=72, deep=110, roll=0., wave=1.6):
    """A sleeve whose mouth has an outline of its own: x, y, z and radii along it, the outline in mm across the arm (sideways, downwards), how far its upper, its
    lower half and its two sides lean back along the arm, and how thick the cloth is above and below. roll: a soft second fold so high, a thumb behind the edge."""
    p = np.array(rows, float)
    way = np.gradient(p[:, :3], axis=0)
    way /= np.linalg.norm(way, axis=1)[:, None]
    e = unit(np.cross(way[0], [0, 1, .2])) if start is None else start
    frame = []
    for d in way:
        e = unit(e-d*(e@d))
        frame.append((e, np.cross(d, e)))
    o = np.linspace(0, 2*np.pi, n+1)
    q = np.array(loop, float)
    at, far = np.arctan2(q[:, 1], q[:, 0]) % (2*np.pi), np.hypot(q[:, 0], q[:, 1])
    k = np.argsort(at)
    at, far = at[k], far[k]
    line = np.interp(o[:-1], np.r_[at-2*np.pi, at, at+2*np.pi], np.r_[far, far, far])
    for _ in range(9):  # cloth has no sharp corners
        line = .5*line+.25*(np.roll(line, 1)+np.roll(line, -1))
    line = np.r_[line+wave*(1.5*np.sin(3*o[:-1]+.7)+np.sin(5*o[:-1]+2)), 0]
    line[-1] = line[0]
    down = np.sin(o)
    cloth = thick[0]+(thick[1]-thick[0])*ease((down+1)/2)
    way_ = np.linspace(0, 1, len(p))
    run = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p[:, :3], axis=0), axis=1))])

    def circle(i, less=0., ahead=0.):
        share = way_[i]**grow
        own = 1/np.sqrt((np.cos(o)/p[i, 3])**2+(down/p[i, 4])**2)
        r = own*(1-share)+line*share
        back = run[-1]-run[i]  # from the edge
        r = r+roll*np.exp(-((back-16)/15)**2)*(.6+.4*down)-roll*.8*np.exp(-((back-46)/13)**2)
        hang = r*down
        r = r-less*cloth
        side_ = np.cos(o)*r
        slope = share*(np.where(hang < 0, lean[0], lean[1])*hang+lean[2]*np.minimum(side_, 0)**2/100+lean[3]*np.maximum(side_, 0)**2/100)
        return p[i, :3]+way[i]*(ahead*cloth+slope)[:, None]+np.cos(o)[:, None]*frame[i][0]*r[:, None]+down[:, None]*frame[i][1]*r[:, None]
    g = np.stack([circle(i) for i in range(len(p))])
    for fold_ in folds:
        g = press(g, *fold_[:3], **fold_[3] if len(fold_) > 3 else {})
    inner = np.stack([circle(-1, .05, .07), circle(-1, .16, .12), circle(-1, .55, .14), circle(-1, .88, .1), circle(-1, 1., -.06), circle(-1, 1.04, -.7), circle(-1, 1.06, -deep/cloth.mean())])
    return import_module('joao-iii').solid([np.concatenate([g, inner[:1]]), inner], [g[0], inner[-1]])


def sleeves():
    """Both sleeves with their broad turned-back cuffs, heavy and hanging; in each stands a second sleeve, close to the wrist, its edge rolled and folded below."""
    out = []
    for q in (-1, 1):
        g = even(ARMS[q], 44)
        far = np.linalg.norm(g[:, :3]-g[-1, :3], axis=1)
        cut = int(np.argmin(np.abs(far-270)))  # where the cuff is sewn on
        main, cuff = g[:cut+1].copy(), g[cut:].copy()
        cuff[:, 3:] += 7
        first = cuff[:1].copy()
        first[0, 3:] = main[-1, 3:]-4
        first[0, :3] -= (cuff[1, :3]-cuff[0, :3])*.05
        d = np.gradient(g[:, :3], axis=0)
        d /= np.linalg.norm(d, axis=1)[:, None]
        e = unit(np.cross(d[0], [0, 1, .2]))
        for i in range(cut+1):
            e = unit(e-d[i]*(e@d[i]))
        out += [tube(main, folds=SLEEVE[q]), mouthed(np.vstack([first, cuff]), CUFF[q], *CUT[q], start=e, folds=DENT[q])]
        for i in range(cut+1, len(g)):
            e = unit(e-d[i]*(e@d[i]))
        loop, lean, thick, ahead = INNER[q]
        out.append(mouthed([(*(g[-1, :3]+d[-1]*u), 74, 74) for u in np.linspace(-150, ahead, 26)], loop, lean, thick, start=e, grow=1.5, n=60, deep=90, roll=7, wave=.8))
    return out


# The mouths of the cuffs and of the sleeves in them, in mm from the axis of the arm: to the side, and down. Read off the photograph of 2012.
CUFF = {-1: [(98, 0), (90, -56), (52, -94), (0, -103), (-56, -94), (-97, -56), (-108, 0), (-103, 62), (-66, 122), (0, 150), (60, 124), (93, 62)],
        1: [(-100, 0), (-99, -25), (-81, -61), (-26, -88), (12, -62), (46, 4), (78, 66), (100, 120), (88, 150), (27, 144), (-30, 118), (-78, 72)]}
CUT = {-1: ((-.5, -.23, -.42, 0), (15, 21)), 1: ((-.35, -.35, 0, 0), (15, 21))}
INNER = {-1: ([(62, 0), (56, -48), (32, -82), (0, -92), (-48, -84), (-88, -52), (-104, 0), (-98, 50), (-60, 88), (0, 102), (38, 88), (58, 50)], (-.3, -.2, -.12, 0), (15, 31), 62),
         1: ([(-86, 4), (-82, -48), (-26, -72), (16, -42), (45, 16), (48, 58), (27, 84), (-14, 74), (-52, 54)], (-.35, -.3, 0, 0), (15, 27), 14)}
DENT = {-1: [('delso', [(-640, 3330, 20), (-600, 3240, 30), (-560, 3190, 24)], -5, {'plane': 0, 'fade': (70, 90)})], 1: []}
SLEEVE = {  # the cloth gathers in the bend of the elbow
    -1: [('delso', [(-560, 3132, 12), (-520, 3070, 16), (-505, 3000, 14)], -9, {'plane': 0, 'fade': (50, 60)}), ('delso', [(-500, 3110, 12), (-455, 3050, 16), (-440, 2960, 16)], -11, {'plane': 0, 'fade': (50, 70)}),
         ('delso', [(-480, 3085, 12), (-425, 3020, 15), (-400, 2940, 14)], 8, {'plane': 0, 'fade': (50, 70)}), ('back1', [(-420, 3060, 14), (-455, 2985, 17), (-470, 2910, 15)], -9, {'fade': (60, 60)}), ('back1', [(-370, 3050, 14), (-395, 2960, 17), (-400, 2890, 15)], -8, {'fade': (60, 60)})],
    1: [('delso', [(430, 2850, 14), (500, 2800, 18), (585, 2800, 16)], -9, {'plane': 0, 'fade': (60, 60)}), ('delso', [(425, 2920, 14), (500, 2880, 18), (590, 2890, 15)], -8, {'plane': 0, 'fade': (60, 60)}),
        ('front1', [(560, 2900, 14), (600, 2830, 17), (640, 2740, 15)], -8, {'fade': (50, 60)})]}


def hoop(rows, mid, half, low, n=96, cut=None):
    """A band about the upright axis. rows: how far out and up, a closed section; half: its half width and depth; low: its lower edge over the angle from the front."""
    o = np.linspace(-np.pi, np.pi, n+1)
    g = np.stack([np.stack([mid[0]+(half[0]+a+(cut(o, i) if cut else 0))*np.sin(o), low(o)+h, mid[1]+(half[1]+a+(cut(o, i) if cut else 0))*np.cos(o)], 1) for i, (a, h) in enumerate([*rows, rows[0]])])
    return import_module('joao-iii').solid([g])


def collar():
    """The standing collar with its opening in front."""
    slit = lambda o, i: -7*np.exp(-(o/.035)**2)*(i in (1, 2, 3))
    return [hoop([(-16, 0), (0, 0), (1, 20), (2, 54), (-1, 60), (-7, 59), (-14, 40)], COLLAR, ROUND, NECK, 120, slit)]


def trunk(o, y):
    """How far the cassock reaches about the waist."""
    q = s.cubic(np.array(CHEST, 'f'), np.clip(np.ravel(y), CHEST[0][0], CHEST[-1][0]).astype('f')).reshape(*np.shape(y), 4).astype(float)
    r = (np.abs(np.sin(o)/q[..., 2])**2.3+np.abs(np.cos(o)/q[..., 3])**2.3)**(-1/2.3)
    return slim(r, o, y, q[..., 0], q[..., 1], CHEST), q[..., 0], q[..., 1]


def about(o, y, out):
    """A place on the cassock, out from its surface: the chest above the sash, the skirt below."""
    r1, x1, z1 = trunk(o, y)
    r2, x2, z2 = ring(o, y)
    k = ease(np.clip((np.asarray(y, float)-2100)/90, 0, 1))
    r, x, z = r2+(r1-r2)*k, x2+(x1-x2)*k, z2+(z1-z2)*k
    return np.stack([x+(r+out)*np.sin(o), np.broadcast_to(y, np.shape(r)), z+(r+out)*np.cos(o)], -1)


SASH = lambda o: (2151-11*np.cos(o), 2349-18*np.cos(o))  # its lower and upper edge


def sash():
    o = np.linspace(-np.pi, np.pi, 121)
    low, high = SASH(o)
    rows = [(.0, -12), (.0, 11), (.015, 15), (.27, 16), (.30, 14.4), (.33, 16), (.55, 16), (.58, 14.2), (.61, 16), (.78, 15.5), (.81, 13.8), (.84, 15), (.985, 13), (1., 9), (1., -12)]
    g = np.stack([about(o, low+(high-low)*k, a) for k, a in [*rows, rows[0]]])
    return [import_module('joao-iii').solid([g])]


def arms_of(u, v):
    """His arms in low relief at the end of the sash, mm over the cloth: u across, v up. Read off the photograph of 2012."""
    u = u-np.interp(v, [-100, 230], [2, 14])
    soft = lambda d, w=1.8: ease(np.clip(.5-d/(2*w), 0, 1))

    def seg(a, b, r, end=None):
        k = np.clip(((u-a[0])*(b[0]-a[0])+(v-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2), 0, 1)
        return np.hypot(u-a[0]-k*(b[0]-a[0]), v-a[1]-k*(b[1]-a[1]))-(r+((end or r)-r)*k)

    def blade(x, y, way, long, wide):
        """A pointed leaf with its rib."""
        a, b = (u-x)*way[0]+(v-y)*way[1], -(u-x)*way[1]+(v-y)*way[0]
        edge = np.abs(b)-wide*np.sqrt(np.clip(1-(np.abs(a-long)/long)**1.6, 0, 1))
        return np.where((a > 0) & (a < 2*long), 5.4*soft(edge)*(.66+.34*np.clip(np.abs(b)/2.4, 0, 1)), 0)
    h = np.zeros(u.shape)
    put_ = lambda d, high, w=1.8: np.maximum(h, high*soft(d, w))
    for q in (-1, 1):
        # a branch of laurel, from the bow out under the keys and up the edge of the cloth
        stem = spline([(q*12, -92, 1), (q*58, -92, 1), (q*100, -72, 1), (q*119, -34, 1), (q*124, 16, 1), (q*123, 66, 1), (q*119, 112, 1)], 5)[:, :2].astype(float)
        way = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(stem, axis=0), axis=1))])
        for c_, d_ in zip(stem, stem[1:]):
            h = put_(seg(c_, d_, 1.7), 3.6)
        for i, k in enumerate(np.linspace(26, way[-1], 15)):
            x, y = (np.interp(k, way, stem[:, j]) for j in (0, 1))
            d = unit(np.array([np.interp(k, way, stem[:, j])-np.interp(k-9, way, stem[:, j]) for j in (0, 1)]+[0.]))[:2]
            for side in (-1, 1) if i < 14 else (0,):
                w_ = d*np.cos(.48)+side*np.array([-d[1], d[0]])*np.sin(.48) if side else d
                h = np.maximum(h, blade(x, y, w_, 14.5, 5.2))
        # the keys of Peter: shafts out from behind the shield, wards below them, bows beside the foot of the shield
        h = put_(seg((q*8, 86), (q*84, 158), 4.2), 6.5)
        a, b = (u-q*88)*.69*q+(v-122)*.72, -(u-q*88)*.72*q+(v-122)*.69
        ward = np.minimum(np.maximum(np.abs(a)-15, np.abs(b)-4.6), np.maximum(np.abs(a)-4.6, np.abs(b)-15))
        h = put_(np.minimum(ward, np.maximum(np.abs(np.abs(a)-10)-3, np.abs(b)-10)), 6.2)
        h = put_(seg((q*76, 146), (q*84, 132), 4), 6)
        h = put_(seg((q*50, -8), (q*70, -12), 4), 6)
        h = put_(np.abs(np.maximum(np.abs(u-q*82), np.abs(v+14))-10)-3.2, 6.5)
        for x, y in ((70, -2), (94, -2), (70, -26), (94, -26)):
            h = put_(np.hypot(u-q*x, v-y)-5, 6.5)
        h = np.maximum(h, blade(q*80, -42, np.array([0, -1.]), 9, 6))  # the tassel
        # the fringed bands of the tiara
        band = spline([(q*50, 30, 9), (q*74, 36, 9), (q*92, 50, 9.5), (q*104, 70, 10.5)], 4).astype(float)
        for c_, d_ in zip(band, band[1:]):
            h = put_(seg(c_[:2], d_[:2], c_[2], d_[2]), 4.2)
        for k in (-7, 0, 7):
            h = put_(seg((q*(97+k*.85), 64-k*.5), (q*(106+k*.85), 80-k*.5), 2.2), 6)
        # the bow
        h = put_(np.abs(np.hypot((u-q*21)/19, (v+87-q*(u-q*21)*.16)/9)-1)*9-3, 6)
        h = put_(seg((q*3, -92), (q*34, -106), 3, 2), 5)
    h = put_(np.hypot(u, v+88)-6, 7)
    h = np.where((np.abs(v-108) < 27) & (np.abs(u) < 14), np.maximum(h, 4*soft(np.abs(np.abs(u)-7)-4)), h)  # the lappets
    half = 52*np.where(v > -6, 1., np.sqrt(np.clip(1-(np.abs(v+6)/47)**2.1, 0, 1)))
    shield = np.maximum(np.abs(u)-half, np.maximum(v-85, -54-v))
    h = np.where(shield < 1.5, 5.5*soft(shield), h)
    h = np.where(shield < -2, np.maximum(h, 9.5*soft(np.minimum(np.abs(u+6)-9, np.abs(v-27)-9))), h)
    for a, b in (((13, -34), (13, -2)), ((13, -2), (24, -22)), ((24, -22), (35, -2)), ((35, -2), (35, -34))):  # M for Mary
        h = np.maximum(h, 8.5*soft(seg(a, b, 2)))
    top = np.interp(v, [130, 158, 181, 200, 212, 218], [42, 37, 31, 18, 8, 3])
    dome = np.where((v > 131) & (v < 216), np.abs(u)-top, 9)
    h = np.where(dome < 1.5, 6.5*soft(dome), h)
    for y, w_ in ((140, 42), (163, 38), (184, 31)):  # the three crowns
        h = np.maximum(h, 10*soft(np.maximum(np.abs(u)-w_, np.abs(v-y+.003*u*u)-3.6)))
        h = np.maximum(h, 9*soft(np.maximum(np.abs(u)-w_, np.abs(v-y-8+.003*u*u)-2.4+2.4*np.sin(u*.5))))
    return np.maximum(h, 10*soft(np.hypot(u, v-222)-6))


def arms():
    """The relief lies on the tail as a thin plate that shows only where it rises."""
    ys, n = np.linspace(1294, 948, 150), 128
    g, U = drape(ys, np.full_like(ys, 14.2), n)
    o = normals(g)
    o *= np.sign((o*(g-[58, 0, -130])*[1, 0, 1]).sum(2))[..., None]
    h = arms_of(U, ys[:, None]*np.ones(n)-1062)
    h[[0, -1]] = h[:, [0, -1]] = 0
    return [s.reduce_mesh(*[np.asarray(x) for x in leaf(g+o*(h/2+2.2)[..., None], h+2)], 15000)]


def drape(ys, outs, cols):
    """A strip of cloth down his left side: points and how far each is from its middle."""
    edge = lambda y: np.interp(y, [690, 900, 1300, 1800, 2140, 2335], [345, 320, 290, 245, 230, 180])
    wide = lambda y: np.interp(y, [690, 2335], [294, 262])
    o = np.linspace(-.2, 2.2, 1900)
    g = []
    for y, out in zip(ys, outs):
        line_ = about(o, np.full_like(o, y), out)
        way = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(line_, axis=0), axis=1))])
        t_ = np.interp(edge(y), line_[:, 0], way)+np.linspace(0, wide(y), cols)
        g.append(np.stack([np.interp(t_, way, line_[:, i]) for i in range(3)], 1))
    g = np.array(g)
    g[:, :, 1] += 7*np.linspace(-1, 1, cols)*np.interp(ys, [690, 1100], [1, 0])[:, None]
    return g, np.linspace(-.5, .5, cols)*np.array([wide(y) for y in ys])[:, None]


def tail():
    """The end of the sash: over its upper edge and down his left side to the fringe."""
    ys = np.concatenate([[2331, 2343, 2344, 2336], np.linspace(2310, 956, 26), [944, 939, 934, 929, 924], np.linspace(917, 700, 10)])
    outs = np.interp(ys, [690, 2080, 2140, 2336], [14, 15, 22, 22])
    outs[:3] = 2, 11, 18
    cols = 61
    g, U = drape(ys, outs, cols)
    n = normals(g)
    n *= np.sign((n*(g-[58, 0, -130])*[1, 0, 1]).sum(2))[..., None]
    V = ys[:, None]*np.ones(cols)-1068
    bead = 5*np.exp(-((ys[:, None]-936)/8.)**2)*(.6+.4*np.sin(2*np.pi*U/13.5))
    strand = np.abs(np.sin(np.pi*(U/19.6+.16*np.sin(V/37+U/40))))**.6
    h = bead+np.where(ys[:, None] < 927, 7*strand-3, 0)
    h[:, [0, -1]] *= .3
    g = g+n*h[..., None]
    for k in range(cols):  # the threads end unevenly
        g[-4:, k, 1] += np.array([.2, .45, .7, 1])*3.5*np.sin(k*.9+np.sin(k*.37)*2)
    return [(lambda q: (q[0], q[1]))(s.reduce_mesh(*[np.asarray(x) for x in leaf(g, 10)], 7500))]


def chain():
    """A twisted cord about the neck under the collar, in two loops to the ring of the cross."""
    line_ = spline([(8, 3016, -118, 8.5), (-14, 2988, -60, 8.5), (-28, 2938, 22, 8.5), (-48, 2864, 92, 8.5), (-72, 2779, 128, 8.5), (-50, 2726, 148, 8.5), (-5, 2717, 160, 8.5), (38, 2744, 166, 8.5), (58, 2759, 168, 8.5), (78, 2742, 168, 8.5), (118, 2714, 166, 8.5),
                    (165, 2722, 166, 8.5), (205, 2764, 166, 8.5), (252, 2832, 158, 8.5), (290, 2904, 122, 8.5), (296, 2965, 60, 8.5), (280, 3000, -10, 8.5), (252, 3025, -75, 8.5), (205, 3050, -135, 8.5)], 8).astype(float)
    way = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(line_[:, :3], axis=0), axis=1))])
    t_ = np.linspace(0, way[-1], int(way[-1]/7.5))
    p = np.stack([np.interp(t_, way, line_[:, i]) for i in range(3)], 1)
    free = ease(np.clip(np.minimum(t_/110, (way[-1]-t_-150)/90), 0, 1))  # before he wears it on the chest
    p[:, 2] += free*(touch(p.copy(), 8)[:, 2]-p[:, 2])
    v = worn()
    for i in np.nonzero((t_ > way[-1]-240))[0]:  # on his left shoulder it lies from above and slips under the collar
        near = (np.hypot(v[:, 0]-p[i, 0], v[:, 2]-p[i, 2]) < 24) & (np.abs(v[:, 1]-p[i, 1]) < 90)
        if near.sum() > 2:
            p[i, 1] += (1-free[i])*(v[near, 1].max()+5-p[i, 1])
    for _ in range(12):
        p[1:-1] += .5*((p[:-2]+p[2:])/2-p[1:-1])
    d = np.gradient(p, axis=0)
    d /= np.linalg.norm(d, axis=1)[:, None]
    o = np.linspace(0, 2*np.pi, 9)
    e, g = unit(np.cross(d[0], [0, 0, 1.])), []
    for i in range(len(p)):
        e = unit(e-d[i]*(e@d[i]))
        b = np.cross(d[i], e)
        r = 7.5*(1+.30*np.cos(2*o-2*np.pi*t_[i]/34))
        g.append(p[i]+np.cos(o)[:, None]*e*r[:, None]+np.sin(o)[:, None]*b*r[:, None])
    g = np.array(g)
    return [import_module('joao-iii').solid([g], [g[0], g[-1]])]


def worn():
    """What the chain lies on: the chest and the cape."""
    v = [np.load(KEEP/(k+'.npz'))['v'].astype(float) for k in ('chest', 'cape')]
    return np.vstack(v)


def touch(p, over):
    """Lay a line on the cloth under it: the foremost of the near points, smoothed along the line."""
    v = worn()
    z = []
    for q in p:
        near = np.hypot(v[:, 0]-q[0], v[:, 1]-q[1]) < 26
        near &= np.abs(v[:, 2]-q[2]) < 75
        z.append(v[near, 2].max() if near.sum() > 2 else np.nan)
    z = np.array(z)
    k = np.arange(len(z))
    z = np.interp(k, k[np.isfinite(z)], z[np.isfinite(z)])
    z = np.convolve(np.pad(z, 4, 'edge'), np.ones(9)/9, 'valid')
    return np.column_stack([p[:, :2], np.maximum(z+over, p[:, 2]-40)])


def cross():
    """The cross on his breast with the small figure of Christ."""
    s.reset([-62, 2372, 110], [176, 2780, 232], 2.9)
    z0 = lambda y: float(trunk(np.zeros(1), np.array([y]))[0][0]+trunk(np.zeros(1), np.array([y]))[2][0])
    top, bottom = np.array([56, 2714, z0(2714)+7]), np.array([66, 2414, z0(2414)+7])
    up = unit(top-bottom)
    side = unit(np.cross(up, [0, 0, 1.]))
    axes = np.array([side, up, np.cross(side, up)])
    mid = bottom+(top-bottom)*.545
    brick((top+bottom)/2, [15, np.linalg.norm(top-bottom)/2, 8], 4, axes)
    brick(mid, [80, 14, 8], 4, axes)
    for at_, half in ((top-up*8, [21, 11, 10]), (bottom+up*8, [23, 12, 10]), (mid-side*74, [12, 21, 10]), (mid+side*74, [12, 21, 10])):
        brick(at_, half, 6, axes)
    f_ = lambda a, b, z: tuple(mid+side*a+up*b+axes[2]*z)
    oval(f_(3, 34, 17), [11, 14, 11], 4)
    oval(f_(0, 2, 14), [15, 26, 9], 6)
    oval(f_(1, -32, 14), [14, 14, 10], 6)
    for q in (-1, 1):
        cord(spline([(*f_(q*10, 18, 13), 7), (*f_(q*40, 20, 12), 5.5), (*f_(q*68, 26, 11), 4.5)], 5), 5)
    cord(spline([(*f_(2, -42, 14), 11), (*f_(6, -72, 17), 9), (*f_(1, -106, 12), 6), (*f_(0, -122, 12), 5)], 5), 6)
    o = np.linspace(0, 2*np.pi, 13)
    cord([(*(np.array(top)+up*26+(side*np.cos(k)+up*np.sin(k))*14), 4.6) for k in o], 2)
    return [mesh(4600, 0)]


def ball(at_, r, flat=.8, n=10):
    k = np.linspace(-np.pi/2, np.pi/2, 7)[1:-1]
    return turn_about([(r*np.cos(a), r*flat*np.cos(a), r*np.sin(a)) for a in k], at_, n)


def buttons():
    """One row from the sash to the hem, and two over the chain."""
    d = np.load(KEEP/'skirt.npz')
    tri = d['v'].astype(float)[d['f']]
    eye, far, mid, turn = (np.array(q, float) for q in SEEN['delso'])
    e1, e2, to = tri[:, 1]-tri[:, 0], tri[:, 2]-tri[:, 0], eye-tri[:, 0]
    out = []
    for a, b in ((195, 35), (194, 80), (193, 133), (191, 177), (190, 222), (189, 262), (188, 305), (187, 347), (184, 393), (183, 437), (182, 486), (182, 538), (179, 580), (176, 628), (172, 671)):
        way = unit(np.array([(380+a/.594-mid[0])/far, -(1000+b/.594-mid[1])/far, -1])@turn)
        h = np.cross(way, e2)
        k = (e1*h).sum(1)
        k = np.where(np.abs(k) < 1e-9, 1e-9, k)
        u_, q = (to*h).sum(1)/k, np.cross(to, e1)
        w_, far_ = (q@way)/k, (e2*q).sum(1)/k
        hit = far_[(u_ >= 0) & (w_ >= 0) & (u_+w_ <= 1)].min()
        out.append(ball(tuple(eye+way*(hit-8)), 12.5))
    for y in (2905, 2835):
        r, _, z = (float(q[0]) for q in trunk(np.array([.05]), np.array([y])))
        out.append(ball((88, y, z+r+4), 11))
    return [s.join(out)]


def shoes():
    s.reset([-440, 150, -60], [390, 300, 380], 4.2)
    x, y, z = np.ix_(*s.coord)
    cord(spline([(-262, 222, 60, 74), (-296, 214, 160, 66), (-340, 200, 250, 56), (-368, 189, 310, 42)], 6), 12)
    cord(spline([(258, 220, -10, 74), (268, 210, 80, 66), (274, 196, 160, 54), (277, 188, 212, 40)], 6), 12)
    s.field[...] = np.maximum(s.field, 158-y)
    return [mesh(2600, 1)]


def plinth():
    """The flat bronze foot."""
    rows = [(0, 0), (0, 148), (4, 158), (14, 164)]
    g = []
    for a, h in rows:
        x0, x1, z0_, z1 = -440+a, 435-a, -450+a, 410-a
        c_ = 14
        q = [(x0+c_, z1), (x1-c_, z1), (x1, z1-c_), (x1, z0_+c_), (x1-c_, z0_), (x0+c_, z0_), (x0, z0_+c_), (x0, z1-c_), (x0+c_, z1)]
        g.append([(px, h, pz) for px, pz in q])
    g = np.array(g, float)
    return [import_module('joao-iii').solid([g], [g[0], g[-1]])]


HEAD = 2.17, np.array([91, 3253, -42.]), (-14.5, 4, -3)  # size of a living head, place of the line between his ears, turn: solved on his features


def nod(v):
    return ((np.asarray(v, float)-[0, 110, 0])*[.935, 1, 1]@turned(*HEAD[2]))*HEAD[0]+HEAD[1]


def head():
    """In mm of a living man from under the chin, drawn from the photograph of 2012: a broad brow and a narrower jaw, deep-set eyes under thin brows, lips closed in a slight smile."""
    s.reset([-106, -102, -126], [106, 236, 136], 1.45)
    low, throat = ((np.array(q, float)-HEAD[1])@turned(*HEAD[2]).T/HEAD[0]+[0, 110, 0] for q in ((COLLAR[0], 2950, -125), (COLLAR[0], 2920, -25)))
    s.section([(14, 0, 8, 32, 46), (27, 0, 7, 44, 62), (47, 0, 4, 56, 73), (74, 0, 1, 67, 82), (105, 0, 0, 74, 89), (140, 0, -3, 78, 97), (176, 0, -7, 78, 96), (204, 0, -12, 68, 84), (226, 0, -16, 44, 58)], 1, 14)
    cord([(0, 46, -26, 55), tuple(low)+(50,)], 20)
    cord([(0, 34, 18, 32), tuple(throat)+(38,)], 20)
    cord([(0, 100, -44, 56), (0, 54, -48, 52)], 20)  # the back of the head over the neck
    oval([0, 158, 8], [66, 54, 90], 22)
    oval([0, 62, 68], [34, 27, 27], 22)  # the round of the mouth
    oval([0, 24, 80], [25, 15, 22], 15)  # chin
    oval([0, 19, 36], [33, 12, 32], 20)
    for q in (-1, 1):
        oval([q*41, 152, 40], [34.5, 36, 39], 20)  # the broad brow
        oval([q*46, 97, 52], [23, 15, 25], 22)  # cheekbone
        oval([q*40, 70, 54], [20, 24, 26], 18)  # cheek
        oval([q*42, 36, 42], [15, 17, 27], 20)  # the jaw
        oval([q*55, 70, 20], [14, 32, 28], 20)
        oval([q*32, 116, 97], [20, 11, 15], 8, True)  # the socket
        cord(spline([(q*10, 129, 97, 4.2), (q*22, 134, 96.5, 4.8), (q*40, 134, 88.5, 4.8), (q*54, 128.5, 74.5, 3.6), (q*62, 121, 61, 1.8), (q*67, 112, 49, .4)], 4), 11)  # brow
        oval([q*31.5, 113.5, 74.5], [14.5, 12.5, 13.5], 1.5)  # the ball
        oval([q*31.5, 114, 88.6], [4.6, 4.8, 2.4], .5, True)  # the iris
        cord(spline([(q*15, 111, 82, 1.8), (q*22, 120, 88, 2.8), (q*33, 122.5, 88.5, 3.4), (q*44, 119, 81.5, 3.8), (q*52, 110.5, 71, 2.6)], 4), 2.5)  # the upper lid, heavy to its outer end
        cord(spline([(q*15, 110, 82, 1.5), (q*24, 104.5, 86.2, 2.1), (q*35, 103.6, 85.4, 2.1), (q*48, 108, 74, 1.6)], 4), 1.5)
        oval([q*32, 96, 80], [15, 7, 7], 6)
        skin([(q*17, 99, 2.4), (q*26, 91.5, 2.8), (q*37, 90.5, 2.8), (q*47, 96, 2.4)], -2)  # the bag under the eye
        for a, b, c_, d in ((54, 112, 61.5, 113.5), (54, 108, 62, 106.5), (52.5, 104.5, 59.5, 101)):  # laughing lines at its corner
            skin([(q*a, b, 1.8), (q*(a+c_)/2, (b+d)/2, 2), (q*c_, d, 1.8)], -1.3)
    cord(spline([(0, 134, 92, 7), (0, 117, 95, 5.8), (0, 101, 101, 6.6), (0, 90, 105.5, 7.4), (0, 84.5, 107, 7.8)], 4), 9)
    oval([0, 83.5, 106], [12.5, 7.8, 9], 5)
    oval([0, 79, 97], [8, 4.5, 11], 5)
    for q in (-1, 1):
        oval([q*14, 81.5, 95.5], [8.8, 7.6, 12], 4.5)
        oval([q*18.5, 80, 88.5], [5.5, 7, 8], 4)
        cord(spline([(q*21, 90, 88, 5), (q*31, 77, 80, 6.5), (q*38, 63, 72, 6.5), (q*41, 49, 63, 5.5)], 4), 11)  # the cheek rolls over the fold
        skin([(q*15, 92.5, 2.2), (q*22.5, 89.5, 2.4), (q*26.5, 82, 2.4), (q*26, 74, 2)], -2.6)  # the wing of the nose set off
        skin([(q*10, 89, 2.2), (q*12, 83, 2.6), (q*11.5, 77, 2.2)], -1.3)
        skin([(q*19, 86, 2.6), (q*27, 75, 3.4), (q*34, 62, 3.6), (q*38, 50, 3.2), (q*38.5, 40, 2.4)], -3.6)
        oval([q*9.5, 73.2, 97.5], [4.6, 2.4, 6.5], 1.5, True)
        skin([(q*6, 133, 2), (q*7.5, 141, 2.2), (q*13, 147, 1.8)], -1.8)
    row = lambda rows: [(-a_, *q_) for a_, *q_ in rows[:0:-1]]+list(rows)
    cord(row([(0, 55.6, 95.4, 2.6), (8, 57.2, 94.4, 2.8), (19, 56.6, 89, 2.4), (29, 55.6, 82, 1.6)]), 3)
    cord(row([(0, 46.4, 94.6, 4), (11, 47, 92.6, 3.8), (23, 50.6, 85, 2.6)]), 4)
    skin(row([(0, 51.6, 2), (8, 52.4, 2), (19, 53, 2), (29, 53.8, 2.3), (34, 52.4, 2.2)]), -4.4)
    skin(row([(0, 38, 4.5), (11, 37.6, 4.5), (20, 39, 3.5)]), -2.6)
    skin([(0, 67, 2.6), (0, 60, 2.8)], -1.6)
    for y, q, high in ((143, 3, -1.7), (153, 4, -1.9), (164.5, 2, -1.3)):  # the brow is drawn up in waves, more over his left eye
        skin([(-53, y-4, 1.8), (-29, y+2.5, 2.7), (-11, y-2, 2.6), (1, y-3.5, 2.5), (13, y-1, 2.6), (30, y+q, 2.7), (56, y-3, 1.8)], high)
    # Hair: straight, combed from a parting on his left across the brow, and back over the ears.
    x, y, z = np.ix_(*s.coord)
    az = np.degrees(np.arctan2(x, z+14))
    far = np.abs(az)
    side_ = np.interp(far, [0, 48, 56, 63, 70, 77, 84, 92, 104, 118, 140, 180], [230, 196, 168, 138, 112, 102, 122, 128, 110, 74, 56, 52])
    over = np.interp(az, [-64, -56, -42, -25, 0, 24, 36, 44], [140, 166, 184, 192, 199, 205, 210, 230])  # the sweep hangs lower to his right
    end = np.minimum(side_, over)
    front = ease(np.clip((over-side_)/-14+.5, 0, 1))
    drift = 1.3*np.sin(far/21+y/29)+.9*np.sin(y/15-far/9+1)
    flow = (1-front)*((far*.92-.34*(y-120))/10.5+.30*drift)+front*(y*1.02-.30*x+3*np.sin(x/19))/8.5
    lock = np.abs(np.sin(np.pi*flow))**.8
    fine = np.abs(np.sin(np.pi*flow*2.3+.9*drift))
    edge = ease(np.clip((y-end-3*(lock-.5))/7+.5, 0, 1))
    bulk = np.interp(y, [40, 80, 150, 200], [3, 6, 6, 6])
    s.field -= (edge*(bulk+front*1.5+(2.6*(lock-.4)+.8*fine))).astype('f')
    for q in (-1, 1):  # the locks of the temple, combed back
        for i in range(3):
            cord(spline([(q*(63+4.5*i), 202-6*i, 42-16*i, 4), (q*(71+3*i), 184-5*i, 40-18*i, 5), (q*(76.5+1.8*i), 160-4*i, 30-18*i, 5), (q*(79+1*i), 138-2*i, 16-17*i, 3)], 5), 4)
    soften((y > 84) & (y < 117) & (np.abs(x) > 41) & (np.abs(x) < 70) & (z > 30), 6)
    soften((y > 84) & (y < 103) & (np.abs(x) > 24) & (np.abs(x) < 48) & (z > 50), 4)
    soften((far > 92) & (far < 128) & (y > 98) & (y < 152) & (np.abs(x) < 82), 8)
    soften((y > 172) & (far < 60) & (z > 20), 5)
    soften((far > 34) & (far < 92) & (y > 112) & (y < 214) & (z > -40), 9)
    for q in (-1, 1):  # the ears lie close, set on last so that no lock runs over them
        e = np.array([[.22*q, 0, -.975], [0, 1, 0], [.975*q, 0, .22]])
        oval([q*78, 106, -14], [14.5, 25, 6.5], 5, False, e)
        oval([q*84.5, 106, -11], [7.5, 14, 4.2], 2.5, True, e)
        cord(spline([(q*77, 108, 0, 2.4), (q*80, 121, -3, 3), (q*85, 130, -12, 3.4), (q*90.5, 126, -24, 3.8), (q*91.5, 112, -28, 3.8), (q*86, 97, -22, 3.4), (q*79, 89, -14, 3)], 4), 3)
        oval([q*77, 84.5, -9], [4.2, 8, 7], 4)
        oval([q*77.5, 103, -1], [3, 5, 3.4], 3)
    v, f = mesh(21000, 2)
    # under the cap the skull is out of sight: let it stay inside
    over = v[:, 1]-(189+.417*v[:, 2])
    v = np.where((over > 3)[:, None], v+([0, 150, -12]-v)*np.minimum(.05+over/700, .13)[:, None], v)
    return [(nod(v), f)]


def soften(where, times):
    """Rubs the clay smooth in one place, as one does with a thumb: every point takes the mean of its neighbours."""
    where = np.broadcast_to(where, s.field.shape)
    i = np.argwhere(where.any((1, 2)))[[0, -1], 0], np.argwhere(where.any((0, 2)))[[0, -1], 0], np.argwhere(where.any((0, 1)))[[0, -1], 0]
    box = tuple(slice(max(1, a), b+1) for a, b in i)
    on, part = where[box], s.field[box].copy()
    for _ in range(times):
        mean = part.copy()
        mean[1:-1, 1:-1, 1:-1] = (part[:-2, 1:-1, 1:-1]+part[2:, 1:-1, 1:-1]+part[1:-1, :-2, 1:-1]+part[1:-1, 2:, 1:-1]+part[1:-1, 1:-1, :-2]+part[1:-1, 1:-1, 2:])/6
        part = np.where(on, .5*part+.5*mean, part)
    s.field[box] = part


def skin(rows, high):
    """A line drawn on the face from the front, x, y and half width: it finds the skin by itself."""
    p = spline([tuple(map(float, q)) for q in rows], 5).astype(float)
    i, j = (np.clip(((p[:, k]-s.coord[k][0])/s.step).round().astype(int), 0, len(s.coord[k])-1) for k in (0, 1))
    f = s.field[i, j][:, ::-1] < 0
    z = s.coord[2][::-1][f.argmax(1)]
    crease(None, [(a, b, c_, r) for (a, b, r), c_ in zip(p, z)], high)


def cap():
    """The white skull-cap, sewn of eight pieces, with its hem and the little stalk on top."""
    fore = np.array([(78, 220), (77.5, 223.5), (72, 229), (61, 234.5), (46, 239.5), (26, 243), (8, 245), (-8, 245.5)])
    back = np.array([(-112, 141.5), (-114, 146), (-116, 158), (-112, 178), (-100, 203), (-76, 226), (-44, 240), (-16, 245)])
    half = np.array([88, 88.5, 87, 81, 68, 48, 22, 2.])
    for q in (fore, back):
        q[:, 1] -= 5.5*ease(np.clip((q[:, 1]-205)/38, 0, 1))
    k = np.linspace(0, 7, 15)
    row = lambda q: np.stack([s.cubic(np.column_stack([np.arange(8), q[:, i]]).astype('f'), k.astype('f'))[:, 0] for i in range(2)], 1).astype(float)
    fore, back, half = row(fore), row(back), s.cubic(np.column_stack([np.arange(8), half]).astype('f'), k.astype('f'))[:, 0].astype(float)
    o = np.linspace(0, 2*np.pi, 97)
    g = []
    for i in range(len(k)):
        mid, d = (fore[i]+back[i])/2, (fore[i]-back[i])/2
        c_, q = np.sign(np.cos(o))*np.abs(np.cos(o))**.94, np.sign(np.sin(o))*np.abs(np.sin(o))**.94
        seam = 1-.014*np.exp(-(np.abs((o/(np.pi/4)+.5) % 1-.5)/.055)**2)*(i > 1)*(i < len(k)-1)
        g.append(np.stack([half[i]*q*seam, mid[1]+d[1]*c_*seam+(0), mid[0]+d[0]*c_*seam], 1))
    g = np.array(g)
    hem = g[0]+(g[0]-g[0].mean(0))*.008-(g[1]-g[0])*.3
    inner = g[0]*1-(g[0]-g[0].mean(0))*.05
    g = np.concatenate([inner[None], hem[None], g])
    v, f = import_module('joao-iii').solid([g], [g[0], g[-1]])
    knob = turn_about([(3.4, 3.4, 0), (3, 3, 4), (3.6, 3.6, 7), (2.4, 2.4, 9.4)], (0, 237.5, -12), 12)
    return [(nod(v), f), (nod(knob[0]), knob[1])]


def open_hand(mid, along, up, scale, tips, arm, flip, big=1., ball=1.):
    """An open hand with its own finger ends and the arm down into the sleeve. tips: index to little finger and the thumb, mm of a living hand."""
    turn = np.array([-1., 1, 1]) if flip else np.ones(3)
    mid, d, n = np.array(mid, float)*turn, unit(np.array(along, float)*turn), np.array(up, float)*turn
    n = unit(n-d*(n@d))
    f_ = np.array([d, np.cross(d, n), n])
    own = (f_@(np.array(arm, float)*turn-mid)/scale)
    s.reset(np.minimum([-150, -106, -72], own-34).tolist(), np.maximum([156, 66, 66], own+34).tolist(), 2.3)
    oval([-2, 0, -1], [42, 38, 15], 14)
    oval([-32, 0, 0], [32, 28, 18], 16)
    oval([-16, -27, 9], [30, 17, 14], 12)  # the ball of the thumb
    oval([-12, 22, 7], [33, 14, 12], 12)
    oval([20, 2, 5], [14, 34, 11], 12)
    for (a, b, r), (x, y, z) in zip(((34, -27, .77), (38, -9, .79), (36, 10.5, .77), (28, 29, .69)), tips[:4]):
        p, e = np.array([a, b, 0.]), np.array([x, y, z], float)
        on = lambda t, lift=0.: p+(e-p)*t+np.array([0, 0, 1.])*(-3.5*np.sin(np.pi*t)+lift)
        e = e-unit(e-p)*7  # the round of the tip comes on top
        cord(spline([(*on(t), r*q) for t, q in ((0, 12.6), (.20, 11.8), (.38, 11.6), (.42, 12), (.60, 10.7), (.68, 10.5), (.72, 10.8), (.90, 9.6), (1, 8.2))], 4), 3.2)
        side = unit(np.cross(e-p, [0, 0, 1.]))
        for t in (.04, .40, .70):  # the lines of the joints
            q = on(t, r*11.4)
            crease(None, [tuple(q-side*9*r)+(2.2,), tuple(q+[0, 0, .6])+(2.4,), tuple(q+side*9*r)+(2.2,)], -1.9)
    e = np.array(tips[4], float)-unit(np.array(tips[4], float)-[16, -60, 12])*6
    cord(spline([(-38, -16, 4, 17*ball**.7), (-10, -42, 9, 13.4*ball**1.4), (16, -60, 12, 10.4*big*ball), (*(np.array([16, -60, 12.])*.4+e*.6), 9.4*big), (*(np.array([16, -60, 12.])*.15+e*.85), 9*big), (*e, 6.8*big)], 5), 5)
    for line_ in ([(24, 32, 15), (30, 12, 17), (34, -8, 17), (40, -20, 14)], [(20, -32, 15), (12, -12, 17), (0, 8, 17), (-10, 22, 17)], [(18, -36, 16), (4, -18, 19), (-16, -9, 20), (-38, -8, 18)]):  # the palm
        crease(None, spline([(*q, 2.6) for q in line_], 4), -2.2)
    cord(spline([(-36, 0, 0, 22.5), (-60, 0, -1, 23.5), (*(np.array([-60, 0, -1.])*.5+own*.5), 25), (*own, 27)], 5), 14)
    v, f = mesh(5200, 0)
    v = (v@f_*scale+mid)*turn
    return v, f if np.linalg.det(f_)*turn[0] > 0 else f[:, ::-1]


def hands():
    """Placed by the ends of the fingers, each found in space from three photographs."""
    return [open_hand((-742, 3485, 259), (-.32, .94, -.116), (.021, .129, .991), 1.73, [(129, -28, 2), (132, -7, 4), (127, 19, 7), (109, 43, 12), (57, -75, 15)], (-625, 3195, 65), True, .86),
            open_hand((812, 3084, 727), (.604, .466, .646), (-.764, .108, .636), 1.68, [(127, -28, 2), (139, -8, 1), (128, 22, 6), (92, 43, 17), (50, -86, 20)], (698, 2905, 505), False, 1.06, 1.5)]


PARTS = {'head': head, 'cap': cap, 'hands': hands, 'plinth': plinth, 'skirt': skirt, 'shoes': shoes, 'chest': chest, 'sleeves': sleeves, 'cape': cape, 'collar': collar, 'sash': sash, 'tail': tail, 'arms': arms, 'chain': chain, 'cross': cross, 'buttons': buttons}


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    v, f = s.join([(np.asarray(q[0], float), np.asarray(q[1])) for q in PARTS[name]()])
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), v.min(0).round(), v.max(0).round())


def write():
    """One mesh for each part, mm, and two coarse ones of the whole for the distance."""
    data, count, all_ = '', 0, []
    for name in PARTS:
        d = np.load(KEEP/(name+'.npz'))
        v, f = d['v'].astype(float), d['f'].astype(int)
        v, f = plain((v, f), THIN[name]) if name in THIN else (v, f)
        assert len(f) <= 32767 and len(v) <= 32767 and np.isfinite(v).all(), (name, len(f), len(v))
        count += len(f)
        all_.append((np.asarray(v, float), np.asarray(f).astype(int)))
        data += f"  '{name}': '{s.pack(np.asarray(v), np.asarray(f))}',\n"
    for name, share in FAR.items():
        own = {'cape': np.load(KEEP/('_cape_'+name+'.npz'))}
        whole = s.join([(own[part]['v'].astype(float), own[part]['f'].astype(int)) if part in own else plain(q, share[part]) for q, part in zip(all_, PARTS) if part in share])
        data += f"  '{name}': '{s.pack(whole[0], whole[1])}',\n"
        np.savez(KEEP/('_'+name+'.npz'), v=whole[0], f=whole[1])
        print(name, len(whole[1]))
    Path('lib/town/monuments/papaCast.ts').write_text('// Generated by scripts/town/joao-paulo-ii.py. John Paul II by the aqueduct, bronze of 1985, mm from the underside of the bronze and the middle of the granite, at the true size.\nexport const papa: Readonly<Record<string, string>> = {\n'+data+'};\n', encoding='utf-8', newline='\n')
    print('triangles', count)


def plain(part, limit):
    """Each part has its own count. Its seams are joined first, or they would come apart."""
    v, f = part
    if len(f) <= limit:
        return part
    _, one, same = np.unique(np.rint(v*2).astype('i8'), axis=0, return_index=True, return_inverse=True)
    f = same.ravel()[f]
    f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0])]
    u, g = v[one]*.01, f.astype('i')
    for agg in (3, 5, 7.5, 9, 10):
        if len(g) > limit:
            u, g = s.simplify(u.astype('f'), g, target_count=limit, agg=agg)
    return np.asarray(u, float)*100, np.asarray(g).astype(int)


FAR = {'far': {'head': 420, 'cap': 60, 'hands': 420, 'plinth': 64, 'skirt': 520, 'shoes': 60, 'chest': 160, 'sleeves': 360, 'cape': 420, 'collar': 40, 'sash': 110, 'tail': 90, 'cross': 60},
       'mass': {'shoes': 24, 'head': 80, 'hands': 80, 'plinth': 64, 'skirt': 130, 'chest': 40, 'sleeves': 110, 'cape': 80, 'sash': 40}}
THIN = {'chest': 4200, 'arms': 13000}


if __name__ == '__main__':
    todo = [q for q in sys.argv[1:] if q != 'write'] or ([] if 'write' in sys.argv else list(PARTS))
    for name in todo:
        make(name)
    if 'write' in sys.argv:
        write()
