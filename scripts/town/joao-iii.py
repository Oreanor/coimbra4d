"""King João III by Francisco Franco, 1950. Millimetres from the soles, facing +Z.

Run python scripts/town/joao-iii.py with numpy and fast-simplification 0.2.0.
Portugal-95 was taken some 22 degrees to his left, commons-224 some 45. The other
side is on the postcard delcampe-2529287600. Modelled as portugal-95 shows him, then turned.
What is read from them and what is guessed: dossiers/joao-iii.md.
The aim is a calm natural figure. Few broad folds, no copying of stains.
"""
from importlib import import_module
from pathlib import Path
import json
import subprocess
import sys
import numpy as np

s = import_module("camoes-lion")
oval, cord, section = s.oval, s.cord, s.section
K = 2.35  # the head and hands are modelled at a man's size


def finish(limit, passes=1):
    """Smooth, take the skin off and thin it gently, so that light runs evenly over it."""
    for _ in range(passes):
        s.soften()
    s.field[s.field == 0] = .01  # a face just on a node of the grid would be turned inside out
    walls = [w for i in range(3) for w in (np.moveaxis(s.field, i, 0)[0], np.moveaxis(s.field, i, 0)[-1])]
    whole = all(w.min() > 0 for w in walls)
    v, f = s.surface()
    s.field = None
    v, f = v*.01, f.astype('i')
    for agg in (2.5, 5, 7.5):
        if len(f) > limit*1.02:
            v, f = s.simplify(v, f, target_count=limit, agg=agg)
    edge = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]).astype('i8')*[len(v), 1]
    torn = np.setdiff1d(edge.sum(1), (edge//[len(v), 1]*[1, len(v)]).sum(1)).size
    assert not whole or torn < 8, f'{torn} torn edges'  # a sleeve is cut where it goes under the gown
    return v*100, f


def spline(rows, n=9):
    a = np.array(rows, dtype='f')
    u = np.arange(len(a), dtype='f')
    return s.cubic(np.column_stack([u, a]), np.linspace(0, u[-1], (len(a)-1)*n+1))


def P(px, py):
    """A point of portugal-95 enlarged four times, crop at (225, 160), to mm."""
    return (px-575)*2.757, (1750-py)*2.757


def at(px, py, z, r):
    return (*P(px, py), z, r)


def tubes(ang, valleys):
    """Unequal round folds between sharp valleys, given in degrees from the front. 0 in a valley, up to 1."""
    v = np.array(sorted(valleys), dtype='f')
    v = np.concatenate([[v[-1]-360], v, [v[0]+360]])
    i = np.clip(np.searchsorted(v, ang)-1, 0, len(v)-2)
    w = v[i+1]-v[i]
    return np.maximum(0, np.sin(np.pi*np.clip((ang-v[i])/w, 0, 1)))**.62*np.minimum(1, w/30)


def sleeve(rows, bend, k=20, wave=56, pitch=150, gather=40, slant=.3, lip=0):
    """A full soft tube gathered at the armhole. Its folds spread like a fan from the crook of the elbow and
    run on across the forearm, deep in the crook and dying away on the outer side. bend: shoulder, elbow, wrist."""
    a = spline(rows, 6)
    p, r = a[:, :3], a[:, 3]
    lo, hi = (p-r[:, None]).min(0)-90, (p+r[:, None]).max(0)+90
    sl, (x, y, z) = s.box((lo+hi)/2, (hi-lo)/2)
    best = np.full(np.broadcast_shapes(x.shape, y.shape, z.shape), 1e4, dtype='f')
    for i in range(len(p)-1):
        v = p[i+1]-p[i]
        q = [c-o for c, o in zip((x, y, z), p[i])]
        t = np.clip(sum(c*e for c, e in zip(q, v))/v.dot(v), 0, 1)
        np.minimum(best, np.sqrt(sum((c-t*e)**2 for c, e in zip(q, v)))-(r[i]+t*(r[i+1]-r[i])), out=best)
    on = np.nonzero(abs(best) < 130)
    q = np.stack([c.ravel()[i] for c, i in zip((x, y, z), on)], 1)
    top, elbow, wrist = (np.array(b[:3]) for b in bend)
    full = bend[1][3]
    unit = lambda v: v/np.linalg.norm(v)
    down, fore = unit(elbow-top), unit(wrist-elbow)
    crook = elbow+unit(fore-down)*full*.95
    out, over = -unit(fore-down*down.dot(fore)), unit(np.cross(down, fore))
    c = q-crook
    most = np.arccos(down.dot(fore))
    ahead, past = c@down, c@fore
    run = np.where(past > 0, most*full+past, np.where(ahead < 0, ahead, np.clip(np.arctan2(ahead, c@out), 0, most)*full))
    away = np.hypot(np.hypot(c@down, c@out), .5*(c@over))/full
    g = np.clip((run-most*full*.25)/110, 0, 1)  # above the elbow the sleeve is smooth
    f = (run+slant*(c@over))/pitch
    f = (f+.13*np.sin(2.1*f)) % 1
    # Every fold rises gently towards the hand and laps over the next one with a clear edge.
    lap = np.where(f < .74, (f/.74)**1.2, .5+.5*np.cos(np.pi*(f-.74)/.26))
    deep = np.clip(1.35-.5*away, .3, 1)*np.clip(away/.3, 0, 1)
    rolls = g*g*(3-2*g)*deep*wave*(lap-.45)
    e1 = unit(np.array([0, 0, 1.])-down*down[2])
    m = (q-top)@down/np.linalg.norm(elbow-top)
    turn = np.arctan2((q-top)@np.cross(down, e1), (q-top)@e1)
    # The full upper part hangs over the gathered forearm with one clear edge.
    edge = run-most*full*.42
    rolls += lip*np.where(edge < 0, np.exp(edge/170), 0)*np.clip((14-edge)/28, 0, 1) if lip else 0
    best[on] -= rolls+gather*np.clip((.85-m)/.6, 0, 1)*(abs(np.sin(turn*3.5+.5))**.7-.6)
    s.blend(sl, best, k)


def flow(h, xs, ys):
    """A profile through the given heights without a crease at any of them."""
    return float(s.cubic(np.column_stack([xs, ys]), np.array([np.clip(h, xs[0], xs[-1])], dtype='f'))[0, 0])


def cloth(low, top, wide, deep, mid, fold, valleys, k, thick=None, gap=None, fur=None):
    """A garment hung about a vertical axis, folds deepening to the hem.
    low(x): its hem. gap(h): the open front between two x. fur(h): widths of its two borders."""
    x, y, z = np.ix_(*s.coord)
    x, z = x[:, 0], z[0]
    base = low(x)
    for i, h in enumerate(y.ravel()):
        if not base.min()-60 < h < top+60:
            continue
        w, d, cx, cz = flow(h, *wide), flow(h, *deep), flow(h, *mid[0]), flow(h, *mid[1])
        a, b = (x-cx)/w, (z-cz)/d
        rad = np.hypot(a, b)
        ang = np.degrees(np.arctan2(a, b))+np.sin(.003*h)
        drop = .12+.88*np.clip((top-h)/(top-base), 0, 1)
        g = tubes(ang, valleys)-.6
        r = (rad-1)*min(w, d)-fold*drop*g
        hem = np.broadcast_to(base-h, r.shape)
        if thick is None:
            q = np.maximum.reduce([r, hem, np.full_like(r, h-top)])
        else:
            t = np.full_like(r, thick)
            q0 = np.full_like(r, -1e4)
            l, m = gap(h)
            fl, fr = fur(h)
            rag = 9*np.sin(.0105*h)  # the edge of a pelt, gently uneven
            front = np.clip((z-cz)/90, 0, 1)
            left = np.clip((x-(l-fl+rag))/20+.5, 0, 1)*(x < (l+m)/2)
            right = np.clip(((m+fr+rag)-x)/20+.5, 0, 1)*(x > (l+m)/2)
            border = front*(left+right)
            r = r+np.clip(border*1.3, 0, 1)*((rad-1)*min(w, d)-r)
            t = t+border*44
            q0 = np.minimum(np.minimum(x-l, m-x), z-cz+40)
            q = np.maximum.reduce([abs(r)-t, hem, np.full_like(r, h-top), q0])
        plane = s.field[:, i, :]
        e = np.maximum(0, k-abs(plane-q))
        plane[:] = np.minimum(plane, q)-.25/k*e*e


def skin(x, y):
    """How far forward the figure comes at x, y."""
    i, j = (int(round((v-o)/s.step)) for v, o in zip((x, y), s.origin))
    inside = np.nonzero(s.field[i, j] < 0)[0]
    return s.coord[2][inside[-1]] if len(inside) else np.nan


def lay(points, k=5, lift=0., cut=False):
    """A cord laid on the front. x, y, radius of each point."""
    a = spline(points, 6)
    a = [(x, y, skin(x, y)+lift, r) for x, y, r in a]
    a = [q for q in a if np.isfinite(q[2])]  # a line may run off the edge of the cloth
    if len(a) > 1:
        cord(a, k, cut)


def shoe(x, z, out, bow=False, k=22):
    """A low broad shoe on a thin sole, open over the instep, a strap across."""
    c, n = np.cos(out), np.sin(out)
    ax = np.array([[c, 0, -n], [0, 1, 0], [n, 0, c]])
    put = lambda u, h, w: np.array([x+c*u+n*w, h, z-n*u+c*w])
    for w, r in [(-50, (96, 34, 104)), (90, (112, 34, 180)), (215, (132, 34, 140))]:
        oval(put(0, 16, w), r, 12, axes=ax)
    for w, h, r in [(-58, 74, (88, 100, 98)), (70, 78, (100, 82, 170)), (200, 58, (122, 66, 128))]:
        oval(put(0, h, w), r, k, axes=ax)
    # Open instep with a turned edge.
    cord([(*put(-84, 128, -30), 15), (*put(-74, 124, 70), 15), (*put(0, 128, 140), 16), (*put(74, 124, 70), 15), (*put(84, 128, -30), 15)], 6)
    cord([(*put(-104, 84, 44), 20), (*put(-60, 140, 66), 20), (*put(0, 172, 76), 21), (*put(60, 140, 66), 20), (*put(104, 84, 44), 20)], 7)
    if bow:
        for q in (-1, 1):
            cord([(*put(0, 188, 82), 20), (*put(q*52, 214, 92), 32), (*put(q*96, 196, 104), 24)], 8)


def feet():
    s.reset([-480, -30, -420], [760, 330, 520], 5)
    shoe(-150, -190, -.72)
    shoe(405, 70, .7, True)
    return finish(5200, 1)


# Of the tunic: half width, half depth, middle in x and z at each height, depth of the folds and where the valleys run.
TUNIC = (([1400, 2100, 2700, 2860], [600, 556, 458, 430]), ([1400, 2100, 2700, 2860], [470, 460, 436, 420]), ([1400, 2200, 2860], [-200, -170, -118]), ([1400, 2860], [-30, 70]),
         92, [-62, -42, -17, 9, 31, 58, 95, 135, 180, -130, -90])


def trunk():
    """Legs, tunic and doublet."""
    s.reset([-840, 40, -640], [640, 4100, 660], 8.5)
    # Weight on his right leg. The left knee is loose and comes forward.
    section([(90, -142, -200, 84, 98), (180, -140, -204, 78, 91), (330, -150, -212, 88, 106), (520, -200, -232, 138, 158), (744, -243, -250, 182, 200),
             (900, -254, -226, 170, 186), (1010, -258, -184, 164, 178), (1120, -262, -168, 160, 174), (1300, -270, -160, 172, 190), (1620, -262, -140, 210, 220)], 1, 26)
    section([(90, 400, 42, 84, 98), (180, 398, 46, 75, 89), (330, 380, 48, 86, 106), (550, 352, 44, 120, 146), (772, 336, 56, 170, 192),
             (930, 326, 98, 172, 184), (1060, 314, 158, 172, 176), (1170, 290, 178, 172, 180), (1300, 254, 140, 180, 190), (1620, 180, 80, 200, 200)], 1, 26)
    # Knee-caps.
    oval([-262, 1050, -22], [88, 100, 40], 50)
    oval([322, 1085, 318], [92, 105, 40], 50)
    # Tunic below the sash, then the stout trunk.
    cloth(lambda x: 0*x+1412, 2860, TUNIC[0], TUNIC[1], TUNIC[2:4], TUNIC[4], TUNIC[5], 14)
    section([(2660, -110, 60, 432, 402), (2900, -112, 84, 462, 436), (3130, -116, 92, 482, 448), (3400, -112, 58, 496, 410),
             (3640, -98, 10, 470, 320), (3800, -88, 0, 330, 240), (3900, -82, 34, 200, 196), (4060, -78, 60, 180, 184)], 1, 24)
    mark('trunk')
    return finish(15000, 1)


def gown():
    """The fur-lined gown, one clean shell with its collar."""
    s.reset([-1130, 1030, -1010], [1110, 4190, 960], 9)
    # The gown: open in front, his right side swept back by the arm, longer behind.
    gap = lambda h: (flow(h, [1100, 2300, 2560, 2760, 3000, 3300, 3600, 3800], [-800, -790, -770, -640, -560, -520, -420, -320]),
                     flow(h, [1100, 2700, 3300, 3600, 3800], [212, 196, 160, 146, 126]))
    fur = lambda h: (flow(h, [1100, 2600, 3000, 3450, 3700], [150, 150, 300, 300, 250]), flow(h, [1240, 2100, 3060, 3500, 3840], [318, 310, 350, 455, 560]))
    cloth(lambda x: 1240-165*np.clip((150-x)/700, 0, 1), 3830, ([1100, 2000, 2700, 3300, 3600, 3830], [925, 880, 850, 800, 690, 470]),
          ([1100, 2000, 2700, 3300, 3600, 3830], [820, 750, 690, 620, 500, 300]),
          (([1100, 3800], [-15, -45]), ([1100, 2700, 3300, 3800], [-110, -90, -60, -40])), 118,
          [33, 47, 57, 88, 112, 131, 160, -178, -150, -128, -104, -84, -62, -40], 18, 40, gap, fur)
    # Shoulders under the gown and the fur collar rolled round the neck.
    for q in (-1, 1):
        oval([q*400-45, 3500, -60], [350, 250, 300], 90)
    oval([-45, 3790, -130], [470, 170, 200], 60)
    cord(spline([(-470, 3480, 360, 92), (-400, 3700, 260, 112), (-330, 3880, 70, 118), (-225, 3960, -120, 116), (-75, 3990, -185, 112),
          (75, 3985, -130, 118), (165, 3945, 40, 126), (225, 3790, 220, 130), (290, 3580, 380, 112)], 4), 40)
    # Tails of ermine sewn into the fur, each a clean drop.
    for px, py in ((692, 356), (768, 374), (702, 465), (672, 575), (748, 590), (698, 695), (738, 848), (680, 930), (724, 995), (690, 1100), (738, 1240),
                   (432, 395), (352, 455), (392, 560), (318, 590)):
        x, y = P(px, py)
        lay([(x-5, y+52, 5), (x, y+4, 24), (x+3, y-26, 20), (x+7, y-52, 9)], 3, 3, True)
    mark('gown')
    return finish(23000, 1)


def sleeves():
    """His right elbow goes straight out at the side, a little behind the fist and well above it (two photographs
    give its depth). His left one goes out and back."""
    s.reset([-1640, 2160, -480], [-420, 3880, 600], 8)
    sleeve([at(385, 445, -220, 226), at(302, 500, -190, 230), at(222, 590, -110, 230), at(168, 672, -30, 230), at(174, 728, 50, 220),
            at(196, 774, 185, 200), at(226, 800, 270, 160), at(246, 811, 325, 118)], [at(385, 445, -220, 226), at(165, 688, -20, 230), at(250, 812, 330, 118)], lip=30)
    a = finish(8600, 1)
    s.reset([420, 2160, -1000], [1660, 3900, 320], 8)
    sleeve([at(775, 445, -50, 230), at(850, 480, -130, 246), at(930, 560, -300, 268), at(990, 665, -500, 272), at(998, 735, -490, 236),
            at(988, 792, -380, 176), at(976, 838, -290, 128), at(968, 862, -240, 98)], [at(775, 445, -50, 230), at(1000, 720, -500, 262), at(968, 868, -240, 98)], slant=-.3, lip=26)
    return s.join([a, finish(8600, 1)])


def mark(part):
    """Where this part lies foremost under the things that hang on it."""
    see = lambda *points: [float(skin(*P(px, py))) for px, py in points]
    (KEEP/(part+'.json')).write_text(json.dumps(dict(
        sash=see((385, 722), (440, 735), (520, 742), (590, 735), (640, 724), (385, 760), (440, 786), (500, 800), (560, 780), (640, 765)),
        chest=see((509, 440), (509, 525)), seam=see(*((511, py) for py in range(530, 731, 25))), neck=see((475, 385), (500, 425), (545, 425), (590, 380)),
        tail=see((515, 810), (485, 880), (458, 950), (525, 880), (526, 940), (526, 1000)),
        guard=see((515, 1060)), tip=see(*((px, 1060+(px-515)*140/230) for px in range(560, 786, 15))), ring=see((593, 858)))))




# Small things are not cast from the grid but built edge by edge: a crease stays a crease.
unit = lambda v: np.asarray(v, dtype='f')/np.linalg.norm(v)


def solid(grids, caps=()):
    """Sheets of points (rows, columns, 3), each with its own sharp edge, and flat caps, closed into one body."""
    v, faces, n = [], [], 0
    for g in grids:
        a, b = g.shape[:2]
        i = (np.arange((a-1)*b).reshape(a-1, b)[:, :-1]).ravel()+n
        faces.append(np.vstack([np.stack([i, i+b, i+1], 1), np.stack([i+1, i+b, i+b+1], 1)]))
        v.append(g.reshape(-1, 3))
        n += a*b
    for c in caps:
        v.append(np.vstack([c.mean(0)[None], c]))
        k = np.arange(1, len(c))
        faces.append(np.stack([np.zeros_like(k), k, k+1], 1)+n)
        n += len(c)+1
    v = np.vstack(v).astype('f')
    # Turn every sheet the way of its neighbours: along a common edge two faces run in opposite directions.
    same = np.unique(np.rint(v*8).astype('i8'), axis=0, return_inverse=True)[1].ravel()
    edges = [{(same[a], same[b]) for f in fs for a, b in ((f[0], f[1]), (f[1], f[2]), (f[2], f[0])) if same[a] != same[b]} for fs in faces]
    todo, ready = set(range(1, len(faces))), [0]
    while ready:
        i = ready.pop()
        for j in list(todo):
            along, against = len(edges[i] & edges[j]), len({(b, a) for a, b in edges[i]} & edges[j])
            if along+against:
                if along > against:
                    faces[j] = faces[j][:, ::-1]
                    edges[j] = {(b, a) for a, b in edges[j]}
                todo.remove(j)
                ready.append(j)
    assert not todo, 'a loose sheet'
    f = np.vstack(faces).astype('i')
    a, b, c = (v[f[:, j]]-v.mean(0) for j in range(3))
    f = f[np.linalg.norm(np.cross(b-a, c-a), axis=1) > .5]
    return v, f if (a*np.cross(b, c)).sum() > 0 else f[:, ::-1]


def frames(a, side):
    """Along, across and off a band at every point of its line."""
    v = np.gradient(a[:, :3], axis=0)
    v /= np.linalg.norm(v, axis=1)[:, None]
    u = np.broadcast_to(np.asarray(side, dtype='f'), v.shape)
    u = u-v*(u*v).sum(1)[:, None]
    u = u/np.linalg.norm(u, axis=1)[:, None]
    w = np.cross(u, v)
    return v, u, w if w[:, 2].mean() > 0 else -w  # off the body, towards the viewer


def band(rows, side, thick=16, fold=0., pleats=3, n=6):
    """A ribbon with sharp edges and clean pleats. rows: x, y, z, half width."""
    a = spline(rows, n)
    v, u, w = frames(a, side)
    t = np.linspace(-1, 1, pleats*6+1 if fold else 3)
    lift = fold*abs(np.sin(np.pi*pleats*(t+1)/2))**.8
    at_ = lambda h: a[:, None, :3]+u[:, None]*(a[:, 3, None]*t)[..., None]+w[:, None]*(h*np.ones(len(a))[:, None])[..., None]
    top, low = at_(lift+thick/2), at_(np.zeros_like(t)-thick/2)
    pair = lambda p, q: np.stack([p, q], 1)
    return solid([top, low[:, ::-1], pair(low[:, 0], top[:, 0]), pair(top[:, -1], low[:, -1]), np.stack([low[0], top[0]]), np.stack([top[-1], low[-1]])])


def tube(rows, sides=10, n=5, flat=1.):
    """A round cord or a tapering finger. rows: x, y, z, radius."""
    a = spline(rows, n) if len(rows) > 2 else np.array(rows, dtype='f')
    v = np.gradient(a[:, :3], axis=0)
    side = np.cross(v[len(v)//2], [.13, .2, 1.])
    v, u, w = frames(a, side)
    t = np.linspace(0, 2*np.pi, sides+1)
    g = a[:, None, :3]+a[:, 3, None, None]*(u[:, None]*np.cos(t)[None, :, None]+flat*w[:, None]*np.sin(t)[None, :, None])
    return solid([g], [g[0, ::-1], g[-1]])


def turned(put, axes, rows, sides=20):
    """Turned on a lathe. rows: runs of (place, radius), a new run begins at every sharp edge."""
    side, up, _ = axes
    t = np.linspace(0, 2*np.pi, sides+1)
    ring = lambda px, r: put(px)+r*(np.cos(t)[:, None]*side+np.sin(t)[:, None]*up)
    return solid([np.stack([ring(*q) for q in run]) for run in rows])


def slab(poly, z, half, bevel=5):
    """A flat plate facing forward with a narrow bevelled edge."""
    q = np.array(poly, dtype='f')
    c = q.mean(0)
    small = c+(q-c)*(1-bevel/np.linalg.norm(q-c, axis=1).mean())
    ring = lambda p, h: np.column_stack([np.vstack([p, p[:1]]), np.full(len(p)+1, h)])
    lines = [ring(q, z-half), ring(q, z+half-bevel), ring(small, z+half)]
    faces = [np.stack([a[i:i+2], b[i:i+2]]) for a, b in zip(lines, lines[1:]) for i in range(len(q))]
    return solid(faces, [lines[-1], lines[0][::-1]])


def girdle(plain=False):
    """The sash with its bow, the dagger on two cords, the chain and the cross, the border of the tunic.
    plain: only what is seen from across the court."""
    a, b = (json.loads((KEEP/(n+'.json')).read_text()) for n in ('trunk', 'gown'))
    m = {k: [np.fmax(p, q) for p, q in zip(a[k], b[k])] for k in a}
    out = []
    # The sash lies on the tunic and goes under the gown.
    row = [(*q, z) for q, z in zip(((385, 722), (440, 735), (520, 742), (590, 735), (640, 724), (385, 760), (440, 786), (500, 800), (560, 780), (640, 765)), a['sash'])]
    for part, w in ((row[:5], 50), (row[5:], 54)):
        line = [(*P(px, py), z+20, w) for px, py, z in part]
        ends = [(line[0][0]-90, line[0][1]+20, line[0][2]-70, w)], [(line[-1][0]+90, line[-1][1]+20, line[-1][2]-40, w)]
        out.append(band(ends[0]+line+ends[1], (0, 1, .05), 16, 15))
    if plain:
        g, e = np.array([*P(410, 996), m['guard'][0]+40]), np.array([*P(790, 1227), m['tip'][-1]+40])
        ends = [(*P(516, 760), a['sash'][2]+40, 40), (*P(484, 880), m['tail'][1]+30, 76), (*P(457, 985), m['tail'][2]+30, 92)]
        return s.join([band([(*q[:3], 60) for q in (line[0], line[2], line[-1])], (0, 1, 0), 40, n=2), band(ends, (1, .2, 0), 24, n=1),
                       tube([(*g, 24), (*(g+(e-g)*.35), 60), (*(g+(e-g)*.75), 50), (*e, 6)], 5, 1)])
    k = row[2][2]
    # Two ribbon ends with their fringe, a loop to his left and the knot over them.
    for pts, zs, r in (([(516, 780), (484, 880), (457, 958)], m['tail'][:3], (44, 76, 92)), ([(528, 790), (528, 900), (526, 992)], m['tail'][3:], (38, 56, 66))):
        line = [(*P(px, py), z+34, w) for (px, py), z, w in zip(pts, zs, r)]
        out.append(band(line, (1, .25 if pts[-1][0] < 500 else 0, 0), 14, 12, 3, 9))
        last, before = np.array(line[-1]), np.array(line[-2])
        v = unit(last[:3]-before[:3])
        u = np.array([1, .25 if pts[-1][0] < 500 else 0, 0], dtype='f')
        u = unit(u-v*u.dot(v))
        for j in np.linspace(-.92, .92, 9):
            c = last[:3]+u*j*last[3]-v*6
            out.append(tube([(*c, 8.5), (*(c+v*92+u*j*7), 5)], 6))
    out.append(band([(*P(px, py), k+dz, 44) for px, py, dz in ((522, 752, 50), (556, 758, 78), (577, 796, 86), (572, 842, 78), (553, 858, 66), (540, 832, 56), (532, 780, 50))], (.55, .1, .83), 12, 0, 1, 8))
    out.append(band([(*P(510, 722), k+22, 46), (*P(516, 740), k+78, 50), (*P(520, 768), k+84, 50), (*P(516, 800), k+26, 44)], (1, .1, 0), 18, 11, 3, 8))
    # The dagger lies across the skirt, its point over the fur of the gown.
    gz = m['guard'][0]+70
    slope = max((z+44-24*(px > 690)-gz)/(px-515) for px, z in zip(range(560, 786, 15), m['tip']) if np.isfinite(z))  # clear of the fur all along
    g, e = np.array([*P(515, 1060), gz]), np.array([*P(745, 1200), gz+slope*230])
    v = unit(e-g)
    far = lambda px: g+v*((px-515)*2.757/v[0])
    side = unit(np.cross(v, [0, 0, 1.]))
    axes = side, np.cross(side, v), v
    out.append(turned(far, axes, [
        [(399, 0), (400, 20), (405, 29), (413, 32), (420, 27), (424, 18)], [(424, 18), (426, 24)],
        [(426, 24), (440, 30), (458, 33), (478, 29), (494, 24)], [(494, 24), (494, 38)], [(494, 38), (503, 38)], [(503, 38), (503, 30)], [(503, 30), (528, 30)]]))
    for px, r in ((440, 34), (458, 37), (476, 33)):
        out.append(turned(far, axes, [[(px-2.5, 27), (px-1.5, r), (px+1.5, r), (px+2.5, 27)]], 16))
    # The guard: a ring with the grip passing across it, so that two openings remain.
    t = np.linspace(0, 2*np.pi, 33)
    out.append(solid([np.stack([far(515)+(98+15*np.cos(q))*(np.cos(t)[:, None]*side+np.sin(t)[:, None]*axes[1])+15*np.sin(q)*v for q in np.linspace(0, 2*np.pi, 9)])]))
    for q in (-1, 1):
        out.append(band([(*(far(515)+axes[1]*q*20), 30), (*(far(515)+axes[1]*q*92), 40)], side, 20))
    out.append(turned(far, axes, [
        [(528, 0), (528, 58)], [(528, 58), (536, 58)], [(536, 58), (536, 66)], [(536, 66), (545, 66)], [(545, 66), (545, 60)],
        [(545, 60), (600, 58), (664, 50)], [(664, 50), (664, 58)], [(664, 58), (671, 58)], [(671, 58), (671, 50)], [(671, 50), (682, 49)], [(682, 49), (682, 57)], [(682, 57), (689, 57)],
        [(689, 57), (689, 46)], [(689, 46), (720, 36), (760, 21), (786, 8), (793, 0)]], 24))
    # Its two cords come from one ring on the sash.
    hook = np.array([*P(593, 858), m['ring'][0]+42])
    out.append(tube([(*P(648, 806), m['ring'][0]+20, 15), (*P(618, 838), m['ring'][0]+38, 15), (*hook, 15)], 8))
    t = np.linspace(0, 2*np.pi, 17)
    out.append(solid([np.stack([hook+(24+8*np.cos(q))*(np.cos(t)[:, None]*[1, 0, 0]+np.sin(t)[:, None]*[0, 1, 0])+[0, 0, 8*np.sin(q)] for q in np.linspace(0, 2*np.pi, 7)])]))
    for px in (558, 676):
        end = far(px)+side*np.sign(side[1])*(58 if px < 600 else 50)+axes[1]*12
        out.append(tube([(*(hook-[0, 22, 0]), 12), (*end, 12)], 8))
        out.append(tube([(*(end+side*np.sign(side[1])*16), 17), (*(end-side*np.sign(side[1])*26), 17)], 8))
    # Chain and the cross of the Order of Christ, its arms widening.
    n = m['neck']
    out.append(tube([(*P(456, 325), n[0]-90, 17), (*P(466, 385), n[0]+8, 18), (*P(498, 428), n[1]+14, 19), (*P(545, 422), n[2]+14, 19), (*P(588, 382), n[3]+10, 18), (*P(616, 322), n[3]-100, 17)], 10, 7))
    cx, cy = P(508, 482)
    high, low = m['chest']
    arm = [(-13, -3), (-13, 13), (-62, 118), (62, 118), (13, 13), (13, -3)]
    turn = lambda x, y, q: (cx+x*np.cos(q)+y*np.sin(q), cy-x*np.sin(q)+y*np.cos(q))
    for q in range(4):
        v, f = slab([turn(x, y, q*np.pi/2) for x, y in arm], 0, 22, 17)
        v[:, 2] += low+30+(high-low)*(v[:, 1]-P(0, 525)[1])/(P(0, 440)[1]-P(0, 525)[1])  # it lies along the slope of his chest
        out.append((v, f))
    out.append(tube([(cx, cy+110, high+32, 11), (*P(509, 430), n[1]+16, 13)], 8))
    # The closing of the doublet.
    line = np.arange(530, 731, 25)
    out.append(tube([(*P(511, py), z+3, 6) for py, z in zip(line, np.polyval(np.polyfit(line-630, a['seam'], 3), line-630))], 8))
    # The woven border of the tunic: two lines and a zigzag between them.
    def on(deg, h, off=0):
        w, d, x0, z0 = (flow(h, *c) for c in TUNIC[:4])
        q = np.radians(deg)
        r = 1+(TUNIC[4]*(.12+.88*(2860-h)/(2860-1412))*(tubes(np.array([deg+np.sin(.003*h)]), TUNIC[5])[0]-.6)+off)/min(w, d)
        k = r/np.hypot(np.sin(q), np.cos(q))
        return x0+w*k*np.sin(q), h, z0+d*k*np.cos(q)
    for h in (1434, 1508):
        out.append(tube([(*on(q, h, 1), 6) for q in np.arange(-100, 74, 1.5)], 6, 1))
    out.append(tube([(*on(q, (1449, 1493)[i % 2], 0), 4.5) for i, q in enumerate(np.arange(-100, 74, 1.5))], 5, 1))
    return s.join(out)


def head():
    s.reset([-205, -120, -205], [205, 372, 215], 2.1)
    section([(-100, 0, -6, 66, 62), (20, 0, 8, 78, 80), (70, 0, 12, 98, 106), (125, 0, 6, 110, 118), (180, 0, 0, 114, 124),
             (235, 0, -5, 110, 120), (285, 0, -8, 84, 92), (312, 0, -8, 30, 34)], 1, 8)
    oval([0, 45, 88], [60, 42, 40], 20)
    oval([0, 100, 100], [66, 44, 30], 20)
    for q in (-1, 1):
        oval([q*62, 128, 80], [40, 36, 30], 34)
        oval([q*68, 96, 70], [36, 46, 40], 36)
        # Sockets, the ball of the eye and two plain lids.
        oval([q*46, 170, 118], [35, 18, 18], 14, True)
        oval([q*45, 166, 96], [24, 15, 17], 4)
        for k, h in ((1, 10), (-1, -8)):
            cord([(q*20, 165, 109, 3), (q*34, 166+h, 113, 4.5), (q*54, 166+h, 109, 4.5), (q*70, 163, 95, 3)], 4)
        cord([(q*14, 185, 117, 6), (q*36, 193, 115, 8), (q*62, 193, 102, 8), (q*82, 183, 84, 5)], 12)
        oval([q*114, 148, -6], [16, 38, 25], 7)
        oval([q*126, 150, 2], [9, 22, 13], 5, True)
        # Short hair below the cap, then the full beard along the jaw.
        cord([(q*104, 222, 38, 18), (q*110, 190, 22, 16), (q*106, 172, -44, 19), (q*82, 142, -90, 22), (q*40, 126, -116, 24), (0, 122, -122, 24)], 26)
        cord([(q*106, 178, 32, 9), (q*100, 130, 44, 17), (q*86, 82, 66, 27), (q*52, 40, 98, 32), (0, 22, 112, 34)], 18)
        cord([(q*3, 99, 137, 8), (q*24, 95, 133, 11.5), (q*44, 80, 121, 11), (q*55, 56, 109, 7)], 8)
    cord([(0, 186, 119, 12), (0, 154, 135, 12), (0, 130, 150, 14.5), (0, 119, 145, 12)], 9)
    for q in (-1, 1):
        oval([q*15, 119, 132], [11, 9, 13], 6)
        oval([q*9, 111, 138], [5, 4, 6], 3, True)
    oval([0, 79, 127], [20, 6, 7], 7)
    cord([(-24, 86, 127, 1.2), (0, 87.5, 134, 1.8), (24, 86, 127, 1.2)], 3, True)
    # A flat cap, a little lower over his right brow.
    x, y, z = np.ix_(*s.coord)
    h = y-.07*x-.13*z
    r = np.sqrt(x*x+(z+6)**2)
    def disc(low, high, rad, soft):
        a, b = r-rad+soft, abs(h-(low+high)/2)-(high-low)/2+soft
        d = np.minimum(np.maximum(a, b), 0)+np.hypot(np.maximum(a, 0), np.maximum(b, 0))-soft
        s.blend((slice(None),)*3, d.astype('f'), 5)
    disc(222, 246, 162, 11)
    disc(240, 292, 146, 14)
    disc(262, 294, 163, 13)
    disc(284, 308, 120, 11)
    put = lambda a, r, h: np.array([r*np.sin(a), h+.07*r*np.sin(a)+.13*(r*np.cos(a)-6), r*np.cos(a)-6])
    for j in range(9):
        # The upper brim is slashed, a knot of cord in every slash.
        a = j*2*np.pi/9+.12
        cord([(*put(a, 128, 306), 8), (*put(a, 170, 298), 14), (*put(a, 175, 262), 14)], 3, True)
        cord([(*put(a, 150, 240), 6), (*put(a, 156, 254), 8), (*put(a, 151, 270), 6)], 3)
    for j in range(36):
        a = j*np.pi/18
        oval(put(a, 147, 252), (8, 5, 8), 3)
    for _ in range(3):
        s.soften()
    # The beard is combed in even locks that spread from under the nose, the hair falls straight.
    on = lambda v, w: np.clip(v/w, 0, 1)
    lock = abs(np.sin(15*np.arctan2(x, 178-y)+.5*np.sin(.045*y)))**.7-.6
    chin = on(90+on(abs(x)-44, 40)*18-y, 26)*on(z-10, 40)*on(y-2, 18)*(1-np.exp(-(x/30)**2-((y-80)/10)**2))
    hair = abs(np.sin(.115*z+.02*y))**.6-.6
    side = on(abs(x)-92, 12)*on(214-y, 14)*on(y-128, 14)*on(26-z, 16)
    s.field -= 3.4*chin*lock+2.6*side*hair
    v, f = finish(17000, 0)
    # He looks a little to his right.
    c, n = np.cos(-.24), np.sin(-.24)
    v = v@np.array([[1, 0, 0], [0, np.cos(.06), -np.sin(.06)], [0, np.sin(.06), np.cos(.06)]])  # chin a little up
    return v@np.array([[c, 0, -n], [0, 1, 0], [n, 0, c]])*[2.2, 2.42, 2.34]+[-78, 3895, 62], f


def fist():
    """His right hand, closed about the gloves, knuckles forward."""
    s.reset([-160, -130, -130], [160, 130, 130], 2.6)
    oval((-6, 0, -4), (58, 50, 38), 12)
    cord([(-58, 2, -52, 30), (-22, 0, -20, 37)], 18)
    for j in range(4):
        y = 34-22*j
        cord([(-8, y, 24, 12.5), (36, y-3, 39, 13), (68-j*4, y-7, 24, 11.5), (66-j*4, y-9, -8, 10.5)], 3)
    cord([(-14, 40, 14, 17), (22, 56, 26, 14), (52, 52, 24, 11)], 7)
    v, f = finish(1650, 2)
    c, n = np.cos(-.34), np.sin(-.34)  # the knuckles slope to his left
    return v@np.array([[c, n, 0], [-n, c, 0], [0, 0, 1]])*2.75+[*P(300, 806), 415], f


def gloves():
    """A pair of gloves: two flaring cuffs above his fist, the empty fingers below."""
    out = []
    for dx, z, dy in ((10, 476, 4), (-24, 428, 0)):
        out.append(band([at(300+dx*.4, 806, z-30, 50), at(326+dx*.8, 752, z, 58), at(346+dx, 706+dy, z+14, 92)], (1, .45, .1), 24, 26, 1, 10))
    for j, (px, py) in enumerate(((250, 936), (268, 952), (287, 944), (304, 918))):
        out.append(tube([at(288+j*4, 838, 385, 30), at(px+12, 885, 372-j*6, 28), at(px+3, py-14, 352-j*5, 22), at(px, py, 350-j*5, 9)], 10, 5, .6))
    return s.join(out)


def resting():
    """His left hand lies on the support, the fingers hang over its edge."""
    s.reset([-130, -150, -150], [130, 130, 150], 2.6)
    oval((0, 6, -4), (50, 27, 56), 12)
    cord([(6, 52, -74, 34), (3, 26, -40, 33)], 16)
    for j in range(4):
        x = -34+23*j
        n = (0, 8, 5, -8)[j]
        cord([(x*.86, 12, 30, 13), (x*1.03, 12, 64, 13), (x*1.1, -20-n*.4, 84, 11.5), (x*1.08+2, -68-n, 80, 9)], 3)
    cord([(-34, 4, 0, 16), (-60, -4, 30, 14), (-66, -24, 56, 11)], 8)
    v, f = finish(1650, 2)
    return v*2.95+[*P(956, 893), -110], f


PARTS = dict(trunk=trunk, gown=gown, sleeves=sleeves, girdle=girdle, feet=feet, head=head, hands=lambda: s.join([fist(), resting()]), gloves=gloves, plain=lambda: girdle(True))
KEEP = Path('output/joao-iii')


def make(name):
    """One part on its own, so that a change does not rebuild the rest."""
    KEEP.mkdir(parents=True, exist_ok=True)
    v, f = PARTS[name]()
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), flush=True)


def cast():
    """Near in four pieces, then the whole for the middle and far distance."""
    got = {n: (lambda d: (d['v'], d['f']))(np.load(KEEP/(n+'.npz'))) for n in PARTS}
    parts = [got['gown'], s.join([got['trunk'], got['sleeves']]), s.join([got['girdle'], got['feet']]), s.join([got['head'], got['hands'], got['gloves']])]
    whole = s.join([got[n] for n in ('gown', 'trunk', 'sleeves', 'feet', 'head', 'hands')])
    parts += [s.join([s.reduce_mesh(*whole, 2850), got['plain']]), s.reduce_mesh(*whole, 420)]
    c, n = np.cos(.26), np.sin(.26)  # from the camera of portugal-95 to the axis of the pedestal
    turn = 1.07*np.array([[c, 0, -n], [0, 1, 0], [n, 0, c]])
    parts = [(v@turn, f) for v, f in parts]
    for v, f in parts:
        v[:, 1] = np.maximum(v[:, 1], 0)
        assert np.isfinite(v).all() and len(f) < 32768 and len(v) < 32768 and abs(v).max() < 8000
        print(len(v), len(f), np.round(v.min(0)), np.round(v.max(0)))
        yield s.pack(v, f)


def write():
    head_line = '// Generated by scripts/town/joao-iii.py. Near: gown, trunk and sleeves, girdle and shoes, head and hands. Then mid and far.\nexport const joaoCast = [\n'
    data = ''.join("  '"+part+"',\n" for part in cast())
    Path('lib/town/monuments/joaoCast.ts').write_text(head_line+data+'] as const;\n', encoding='utf8')


if __name__ == '__main__':
    if sys.argv[1:]:
        for name in sys.argv[1:]:
            write() if name == 'write' else make(name)
        sys.exit()
    # The girdle lies on the trunk and the gown. The rest does not wait.
    KEEP.mkdir(parents=True, exist_ok=True)
    run = lambda *names: subprocess.Popen([sys.executable, __file__, *names])
    for names in ((('trunk',), ('gown',), ('sleeves',), ('head',), ('hands', 'feet', 'gloves')), (('girdle', 'plain'),)):
        if any([p.wait() for p in [run(*n) for n in names]]):
            sys.exit(1)
    write()
