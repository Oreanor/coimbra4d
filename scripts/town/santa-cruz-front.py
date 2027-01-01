"""The figures of the west front of Santa Cruz (1520s-30s, the angels of the gate 1858-61), in mm from the soles, +Z to the front of
each figure, +X to the viewer's right. Run python scripts/town/santa-cruz-front.py NAME... write

Read through the cameras of the photographs of 2017 and 2026, see dossiers/santa-cruz-sculpture.md. Folds are made sense of simply.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np
from fast_simplification import simplify

e = import_module('porta-especiosa')
m, w = e.m, e.w
s, j, a, LOOK = m.s, m.j, m.a, m.LOOK
s.simplify = simplify  # the tools of the lion no longer bring it
oval, cord, spline, unit, ease, crease = m.oval, m.cord, m.spline, m.unit, m.ease, m.crease
at, edges, pleats, wrap, line, smooth, mesh, head, put = m.at, m.edges, m.pleats, m.wrap, m.line, m.smooth, m.mesh, m.head, m.put
hand, other, places, book = m.hand, m.other, m.places, m.book
relief = import_module('bas-relief')
KEEP = Path('output/santa-cruz')
w.KEEP = KEEP

# The frame of the front: metres from its axis, over the sill, out of the towers' wall. Cameras solved on the bases and ledges of the niches.
NICHES = ((-1.373, 1.706, 29.091), 10228., (960, 640), (-.0447, .2583, -.0078))  # Goncalves, 2017: rest 3 px of 359 to a metre
FRONT = ((0, 2.7, 28.7), 5522., (2177, 4890), (0, 0, 0))  # Wang, 2026, straightened


def sight(name, cam, feet, yaw=0.):
    """A photograph seen by one statue. yaw: how far it has turned to the viewer's right in its place."""
    LOOK[name] = e.niche((*cam[0], *cam[3]), cam[1], cam[2], np.array(feet, float), yaw)
    return name, 0, 0, 1


# ---- sleeves ----
def loop(points, n):
    """A closed line through a few points, n steps of equal length, beginning at the first."""
    q = np.array(points, float)
    k = len(q)
    q = np.concatenate([q[-3:], q, q[:4]])
    g = s.cubic(np.column_stack([np.arange(len(q)), q]).astype('f'), np.linspace(3, 3+k, 24*k+1).astype('f'))
    far = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(g, axis=0), axis=1))])
    t = np.linspace(0, far[-1], n+1)[:-1]
    return np.stack([np.interp(t, far, c) for c in g.T], 1)


def sleeve(rings, folds=(), hoops=(), deep=(.2, 1.), thick=13, n=52, steps=22, inside=.45, roll=1., top=.0, even=0.):
    """A wide sleeve lofted over closed lines from the shoulder to its mouth, each told by a few points from the inner side of the elbow
    over the front down and back. It is hollow: the cloth turns at the mouth and goes back in. folds: valleys, their place on the line
    at the shoulder and at the mouth, 0 to 1, and how deep each is. hoops: valleys that hang from the arm like the mouth itself: their place
    along the sleeve at the arm and below, and how deep; even: how much of it is left on top of the arm. top: where on the line the arm lies."""
    g = np.array([loop(q, n) for q in rings])
    k = len(g)
    t = np.linspace(0, k-1, steps)
    g = s.cubic(np.column_stack([np.arange(k), g.reshape(k, -1)]).astype('f'), t.astype('f')).reshape(steps, n, 3)
    u = np.arange(n)/n
    for i in range(steps):
        x = t[i]/(k-1)
        d = np.zeros(n)
        for a_, b_, high in folds:
            c = a_*(1-x)+b_*x
            o = (u-c+.5) % 1-.5
            d -= high*np.exp(-(o/.026)**2)-.42*high*(np.exp(-((o-.06)/.034)**2)+np.exp(-((o+.06)/.034)**2))
        hang = np.sin(np.pi*np.abs((u-top) % 1))**.8
        for a_, b_, high in hoops:
            o = x-(a_+(b_-a_)*hang)
            d -= (even+(1-even)*hang)*(high*np.exp(-(o/.045)**2)-.45*high*(np.exp(-((o-.095)/.05)**2)+np.exp(-((o+.095)/.05)**2)))
        mid = g[i].mean(0)
        way = np.gradient(np.concatenate([g[i][-1:], g[i], g[i][:1]]), axis=0)[1:-1]
        axis = unit(np.cross(g[i]-mid, way).sum(0))
        out = np.cross(way, axis)
        out /= np.linalg.norm(out, axis=1)[:, None]+1e-9
        if ((g[i]-mid)*out).sum() < 0:
            out = -out
        g[i] += out*(d*(deep[0]+(deep[1]-deep[0])*ease(x)))[:, None]
    # the lining, back from the mouth
    last = g[-1]
    way = np.gradient(g[-4:], axis=0)[-1]
    way /= np.linalg.norm(way, axis=1)[:, None]
    rows = [*g]
    def shrunk(q, by):
        c = q.mean(0)
        r = np.linalg.norm(q-c, axis=1)[:, None]
        return c+(q-c)*np.maximum(.12, 1-by/r)
    rows.append(last+way*thick*.35*roll+(shrunk(last, thick*.3)-last))
    rows.append(last+way*thick*.35*roll+(shrunk(last, thick*.75)-last))
    back = int(steps*inside)
    for i in range(steps-1, steps-1-back, -1):
        rows.append(shrunk(g[i], thick*(1+.5*(steps-1-i)/back)))
    grid = np.array(rows)
    grid = np.concatenate([grid, grid[:, :1]], 1)
    return j.solid([grid], [grid[0][::-1], grid[-1]])


def bar(points, wide, deep, up=(0, 0, 1)):
    """A squared stick along a line: x, y, z; wide across, deep towards up."""
    g = spline([tuple(map(float, q)) for q in points], 6)
    way = np.gradient(g[:, :3], axis=0)
    way /= np.linalg.norm(way, axis=1)[:, None]
    n = np.array(up, float)-way*(way@np.array(up, float))[:, None]
    n /= np.linalg.norm(n, axis=1)[:, None]
    b = np.cross(way, n)
    c = 3.
    prof = [(-1, -1, c, 0), (-1, 1, 0, 0), (1, 1, 0, 0), (1, -1, 0, 0)]
    pts = []
    for sb, sn in ((-1, -1), (-1, 1), (1, 1), (1, -1)):
        first = (sb*(wide/2-c), sn*deep/2) if sb*sn > 0 else (sb*wide/2, sn*(deep/2-c))
        second = (sb*wide/2, sn*(deep/2-c)) if sb*sn > 0 else (sb*(wide/2-c), sn*deep/2)
        pts += [first, second]
    pts.append(pts[0])
    grid = np.array([[q[:3]+b[i]*x+n[i]*y for x, y in pts] for i, q in enumerate(g)])
    return j.solid([grid], [grid[0][::-1], grid[-1]])


def brim(L, rows, points):
    """The edge of a cloth told in the photograph: x, y, depth; as heights over the angle about the given sections."""
    q = np.array(sorted(rows), float)
    out = []
    for x, y, z in points:
        h = at(L, x, y, z)
        cx, cz, hw, hd = (np.interp(h[1], q[:, 0], q[:, i]) for i in range(1, 5))
        out.append((float(np.degrees(np.arctan2((h[0]-cx)/hw, (h[2]-cz)/hd))), float(h[1])))
    return out


def lay(L, rows):
    """Points of the photograph laid on a body of the given sections: x, y and how far over it."""
    q = np.array(sorted(rows), float)

    def on(x, y, lift=0.):
        z = 80.
        for _ in range(6):
            h = at(L, x, y, z)
            cx, cz, hw, hd = (np.interp(h[1], q[:, 0], q[:, i]) for i in range(1, 5))
            u = min(abs((h[0]-cx)/hw), .985)
            z = cz+hd*(1-u**2.2)**(1/2.2)+lift
        return tuple(map(float, at(L, x, y, z)))
    return on


def ground(rows, y=1.):
    """The lowest section goes straight down to the floor."""
    rows = [q for q in sorted(rows) if q[0] > y+30]
    return [(y, *rows[0][1:]), *rows]


def base(x0, x1, z0, z1, high=26, n=22):
    """The thin slab a statue is carved with."""
    o = np.linspace(0, 2*np.pi, n+1)
    c = lambda t: np.sign(np.cos(t))*abs(np.cos(t))**.5
    d = lambda t: np.sign(np.sin(t))*abs(np.sin(t))**.5
    g = np.array([[((x0+x1)/2+c(t)*((x1-x0)/2-r), y, (z0+z1)/2+d(t)*((z1-z0)/2-r)) for t in o] for r, y in ((0, 0), (0, high-6), (5, high))])
    return j.solid([g], [g[0][::-1], g[-1]])


def high_head(more_room, *k, **kw):
    """A head with a tall hat: the grid reaches higher."""
    old = s.reset
    s.reset = lambda lo, hi, pitch: old(lo, [hi[0], hi[1]+more_room, hi[2]], pitch)
    try:
        return head(*k, **kw)
    finally:
        s.reset = old


def locks(low, wide=40, tips=((0, 1.),), n=8, r=9.5, wave=5., seed=1):
    """A long beard of waved locks. low: where it ends, under the chin; tips: the points it runs to, x and how much of the length."""
    rng = np.random.default_rng(seed)
    for x_, k_ in tips:
        cord(spline([(x_*.4, 14, 46, 34), (x_*.8, low*.4, 48, 27), (x_, low*.8*k_, 50, 13), (x_, low*k_+8, 50, 6)], 5), 18)
    for i, u in enumerate(np.linspace(-1, 1, n)):
        x_, k_ = min(tips, key=lambda t: abs(t[0]-u*wide*.6))
        o, l = rng.uniform(0, 6.28), low*k_*(1-.22*abs(u)**2-rng.uniform(0, .12))
        rows = []
        for t in np.linspace(0, 1, 7):
            y = (34-16*abs(u)**2+22*abs(u)**4)*(1-t)+l*t
            x = u*wide*(1.04-.18*t)*(1-.45*t**2)+x_*.5*t+wave*np.sin(o+5.2*t)*(.4+t)
            rows.append((x, y, 50+(39-10*t)*np.sqrt(max(.05, 1-(u*.93)**2))+3*np.sin(o+6*t), r*(1-.5*t**3)))
        cord(spline(rows, 4), 1.5)
        if i:  # drilled between the locks
            crease(None, [((c_[0]+d_[0])/2, (c_[1]+d_[1])/2, max(c_[2], d_[2])+4, 4.6) for c_, d_ in zip(rows[1:], last_[1:])], -7)
        last_ = rows
    for q in (-1, 1):  # it climbs before the ear
        cord(spline([(q*34, 36, 66, 17), (q*51, 60, 50, 15), (q*63, 92, 30, 13), (q*69, 132, 10, 9)], 5), 14)
        cord(spline([(q*2, 72, 91, 5), (q*14, 69, 89, 7.5), (q*27, 56, 82, 7.5), (q*37, 36, 74, 6.5), (q*40, 14, 72, 4.5)], 5), 4)  # the moustache


def tall(part, up, wide=1., deep=1.):
    """A long face: stretched from the chin."""
    v, f = part
    return v*[wide, up, deep], f


# ---- the three of the niches over the gate ----
DAVID = sight('david', NICHES, (-1.385, 9.195, .60))


def bonnet():
    """A tall round cap, wider above than at its band; long hair falls on both sides."""
    s.section([(150, 0, -6, 88, 100), (156, 0, -6, 97, 108), (176, 0, -7, 106, 116), (206, 0, -9, 115, 124), (226, 0, -10, 114, 122), (240, 0, -11, 100, 108), (250, 0, -12, 66, 74), (256, 0, -12, 20, 24)], 1, 5)
    for q in (-1, 1):
        for x, z, r, y in ((70, 30, 11, -40), (80, 8, 14, -84), (84, -20, 18, -96)):
            cord(spline([(q*x, 158, z, r), (q*(x+3), 110, z-2, r), (q*(x-3), 60, z-6, r), (q*(x+5), 6, z-6, r), (q*(x+1), (y+6)*.6, z, r*.95), (q*(x+9), y, z+6, r*.6)], 5), 9)
    locks(-96, 42, ((-13, 1.), (14, .97)), 8, 10.5, 6, 4)


def david():
    """David with the tall cap: he rests his right hand on the harp; the left was raised, its hand is broken off."""
    L, p = DAVID, places(DAVID)
    s.reset([-420, -4, -300], [420, 1500, 330], 7)
    gown = ground(edges(L, [(652, 424, 600, 150, 0), (610, 428, 599, 150, 2), (560, 440, 599, 148, 6), (500, 450, 603, 146, 10), (450, 456, 602, 142, 10), (400, 460, 595, 134, 8), (350, 460, 582, 124, 4), (300, 454, 576, 122, 2), (262, 444, 578, 126, 0), (236, 436, 586, 122, -6), (214, 446, 588, 100, -14), (198, 470, 572, 74, -20)]))
    wrap(gown, pleats([(-160, -150), (-118, -112), (-84, -78), (-56, -50), (-33, -26), (-13, -10), (17, 27), (62, 78), (104, 108), (140, 140)], lambda q: float(np.interp(q, [0, 420, 760, 1040], [36, 30, 15, 2])), 0, 1000, .66), k=8)
    # the shoulders slope from the neck
    cord([p(436, 246, -20, 60), p(520, 206, -26, 62), p(600, 238, -20, 58)], 46)
    cord([p(516, 214, -22, 62), p(517, 186, -10, 56), p(517, 160, -4, 50)], 26)
    # the thigh and the knee push the cloth forward
    oval(p(578, 474, 78), (74, 190, 66), 60)
    # long soft folds that begin on the breast
    for q, h_ in (([(521, 300, 9), (520, 380, 13), (521, 470, 15)], -9), ([(546, 262, 8), (547, 330, 12), (543, 420, 14)], -9), ([(563, 366, 10), (552, 430, 15), (541, 520, 18)], -24), ([(499, 430, 9), (497, 500, 12), (495, 580, 14)], -16), ([(520, 470, 9), (519, 540, 12), (518, 610, 12)], 9), ([(585, 392, 9), (570, 450, 14), (560, 540, 14)], -7), ([(505, 262, 8), (504, 330, 11), (503, 400, 12)], -6)):
        crease(L, q, h_)
    crease(L, [(586, 594, 10), (572, 606, 13), (560, 622, 11)], -12)
    crease(L, [(507, 440, 9), (505, 520, 12), (506, 620, 13)], 10)
    crease(L, [(492, 214, 6), (489, 250, 8), (487, 300, 8), (486, 360, 6)], -7)
    # his shoes come out from under the hem
    for x_, z_, o_ in ((566, 70, 34), (466, 56, -20)):
        m.shoe(p(x_, 640, 60)[0], z_, o_, 150)
    body = mesh(4600)
    # the shoulder cape with its two points
    s.reset([-420, 900, -300], [420, 1500, 330], 7)
    rows = edges(L, [(300, 440, 590, 150, 6), (262, 430, 594, 146, 4), (238, 426, 598, 138, -2), (222, 434, 597, 120, -8), (206, 454, 586, 98, -12), (192, 478, 562, 76, -14), (180, 488, 550, 66, -12)])
    wrap(rows, pleats([(-150, -150), (-60, -70), (40, 60), (150, 150)], lambda q: 4, 1000, 1300),
         hem=smooth([(-180, 1150), (-110, 1165), *brim(L, rows, [(424, 236, 20), (450, 240, 90), (474, 245, 122), (484, 238, 124), (490, 214, 118), (520, 196, 100), (553, 206, 104), (566, 228, 112), (584, 240, 96), (598, 232, 40)]), (120, 1165), (180, 1150)]), k=4, hollow=15)
    cape = mesh(1300)
    face = put(tall(w.kept('head-david-4', lambda: head(4600, 'long', 'full', end=-100, more=bonnet)), 1.14), 1.06, p(520, 181, 52), -9, 6, 0)
    # the sleeves
    q = lambda *u: [p(*r) for r in u]
    right = sleeve([q((452, 236, 40), (436, 240, 84), (416, 250, 60), (408, 254, 10), (420, 246, -40), (440, 238, -30)),
                    q((462, 254, 96), (440, 262, 128), (412, 286, 104), (402, 312, 44), (414, 286, -10), (440, 260, 20)),
                    q((462, 257, 128), (442, 280, 158), (424, 334, 146), (416, 366, 92), (418, 340, 40), (440, 280, 52)),
                    q((464, 259, 138), (452, 296, 164), (446, 344, 156), (440, 381, 112), (464, 356, 70), (480, 290, 76))],
                   [(.12, .16, 8), (.74, .76, 8)], [(.60, .16, 16), (.74, .42, 24), (.88, .68, 22)])
    left = sleeve([q((588, 228, 10), (578, 250, 50), (576, 288, 40), (586, 300, -10), (596, 276, -50), (596, 240, -40)),
                   q((606, 224, 40), (590, 256, 88), (582, 310, 82), (590, 346, 30), (602, 316, -30), (610, 250, -30)),
                   q((628, 212, 70), (608, 250, 120), (604, 306, 120), (616, 341, 74), (640, 320, 16), (644, 244, 4)),
                   q((650, 206, 84), (628, 246, 132), (634, 296, 136), (655, 321, 98), (682, 296, 46), (674, 236, 40))],
                  [(.44, .45, 9)], [(.42, .14, 16), (.66, .34, 26), (.80, .54, 26), (.92, .74, 22)])
    fist = other(p(486, 266, 150), (.96, -.1, .22), (.14, -.94, -.3), scale=1.06, limit=640)
    wrist = e.forearm(fist, p(486, 266, 150), (.96, -.1, .22), (.14, -.94, -.3), [p(424, 286, 60, 40), p(446, 274, 100, 36), p(462, 269, 126, 32)])
    q0, q1 = p(622, 300, -30), p(653, 223, 90)
    long_ = float(np.linalg.norm(np.subtract(q1, q0)))
    stump = w.rod(q0, q1, [(40, 0), (38, long_*.5), (35, long_-4), (32, long_), (11, long_), (10, long_-18)], 16)
    # the harp: a bowed pillar, the straight body behind the strings, the neck under his hand
    pillar = bar([p(494, 282, 142), p(492, 340, 146), p(484, 400, 146), p(467, 470, 142), p(440, 540, 134), p(412, 592, 126), p(385, 626, 118)], 50, 62, (.35, 0, .94))
    foot_ = bar([p(388, 604, 116), p(385, 651, 112)], 46, 60, (.35, 0, .94))
    back = bar([p(409, 330, 60), p(400, 440, 66), p(389, 540, 76), p(380, 651, 86)], 46, 74, (.5, 0, .87))
    # the stone left standing between them
    board = a.leaf(np.array([[p(x0+(x1-x0)*t, y, z0+(z1-z0)*t) for t in np.linspace(0, 1, 7)] for y, x0, z0, x1, z1 in ((330, 410, 40, 492, 96), (400, 402, 44, 484, 100), (470, 395, 50, 467, 98), (540, 389, 56, 440, 92), (592, 384, 62, 412, 88), (640, 381, 66, 392, 80))]), 22)
    neck_ = bar([p(496, 284, 138), p(466, 300, 116), p(436, 318, 88), p(408, 334, 60)], 40, 48, (.35, 0, .94))
    strings = []
    for i in range(8):
        t = (i+.7)/8.4
        x0 = 418+(486-418)*t
        y1 = float(np.interp(x0-14*(1-t), [385, 412, 440, 467, 484, 492], [622, 590, 540, 470, 400, 340]))-4
        strings.append(w.rod(p(x0, 330-30*t, 76+44*t), p(x0-14*(1-t)-8*t, y1, 104+24*t), [(4.2, 0), (4.2, float(np.linalg.norm(np.subtract(p(x0, 330-30*t, 76+44*t), p(x0-14*(1-t)-8*t, y1, 104+24*t)))))], 5))
    shoe_ = [base(p(384, 640, 0)[0], p(606, 640, 0)[0], -150, 215, 14)]
    cordlet = [m.rod(p(556, 214, 84), p(562, 262, 122), [(4.5, 0), (4.5, 150)], 6)]
    return [body, cape, face, right, left, fist, wrist, stump, pillar, foot_, back, neck_, board, *strings, *shoe_, *cordlet]


VIRGIN = sight('virgin', NICHES, (-.005, 9.195, .60))


def parted():
    """Smooth hair parted over the brow, full at the ears, gathered behind."""
    for q in (-1, 1):
        cord(spline([(q*6, 232, 42, 14), (q*34, 224, 50, 15), (q*61, 190, 44, 17), (q*73, 146, 24, 20), (q*76, 100, 8, 22), (q*72, 60, -4, 19), (q*58, 34, -16, 13)], 5), 14)
        for k_, h_ in ((0, -3.4), (1, -3)):
            crease(None, [(q*(12+k_*4), 238-k_*16, 60+k_*2, 5), (q*(46+k_*3), 214-k_*12, 66, 6), (q*(76+k_*3), 168-k_*6, 52, 7), (q*(92-k_*4), 112, 34, 7), (q*(86-k_*4), 62, 18, 6)], h_)
    oval([0, 120, -70], (74, 86, 52), 22)
    oval([0, 66, -92], (44, 40, 34), 14)


def virgin():
    """Our Lady: smooth parted hair, a close bodice, the mantle gathered across the hips. Her hands were carved apart and are lost."""
    L, p = VIRGIN, places(VIRGIN)
    s.reset([-360, -4, -300], [360, 1520, 330], 7)
    gown = ground(edges(L, [(640, 902, 1062, 134, 6), (600, 910, 1052, 132, 8), (540, 917, 1046, 130, 10), (470, 917, 1050, 130, 10), (420, 916, 1052, 130, 8), (380, 918, 1054, 128, 6), (345, 924, 1048, 116, 4), (318, 928, 1030, 104, 2), (290, 926, 1020, 106, 2),
                            (260, 922, 1014, 110, 4), (230, 920, 1012, 114, 2), (205, 918, 1014, 108, -4), (190, 922, 1012, 92, -12), (176, 936, 1004, 66, -18)]))
    wrap(gown, pleats([(-160, -150), (-116, -110), (-74, -70), (-46, -40), (34, 58), (56, 84), (90, 108), (132, 134)], lambda q: float(np.interp(q, [0, 500, 700, 830], [26, 20, 8, 0])), 0, 860, .68), k=8)
    cord([p(918, 206, -16, 48), p(970, 184, -24, 54), p(1028, 204, -16, 48)], 40)
    cord([p(972, 196, -20, 74), p(973, 170, -8, 62), p(973, 148, 0, 58)], 26)
    for x_ in (944, 988):
        oval(p(x_, 226, 78), (54, 50, 34), 34)
    # the free leg shows through the cloth
    cord(spline([p(948, 410, 70, 74), p(944, 480, 92, 62), p(948, 550, 82, 52), p(950, 610, 74, 50)], 5), 44)
    # from the hip long soft folds sweep down across the leg
    for q, h_ in (([(1030, 372, 10), (1012, 412, 15), (984, 446, 17), (948, 464, 12)], -15), ([(1034, 392, 10), (1018, 446, 16), (990, 492, 18), (952, 516, 13)], -13), ([(1034, 440, 10), (1022, 510, 15), (1004, 570, 17), (980, 612, 13)], -13),
                  ([(1032, 382, 10), (1016, 428, 15), (988, 468, 17), (950, 488, 12)], 11), ([(1034, 414, 10), (1020, 474, 15), (998, 532, 17), (966, 566, 12)], 10)):
        crease(L, q, h_)
    for q, h_ in (([(926, 416, 10), (948, 408, 13), (972, 420, 10)], 7), ([(930, 500, 8), (946, 496, 11), (962, 504, 8)], 6), ([(924, 560, 9), (944, 572, 12), (968, 566, 9)], -7), ([(920, 590, 9), (946, 602, 13), (978, 592, 9)], 9), ([(1006, 470, 9), (998, 540, 13), (992, 620, 14)], -13)):
        crease(L, q, h_)
    # the hem lies in folds on the floor
    for rows in ([(904, 646, 60, 17), (930, 636, 124, 20), (962, 640, 150, 20), (996, 646, 146, 18)], [(912, 624, 84, 13), (944, 622, 126, 17), (980, 628, 138, 15)]):
        cord(spline([p(*q) for q in rows], 6), 12)
    crease(L, [(936, 180, 6), (956, 192, 7), (980, 190, 7), (1000, 174, 6)], 6)  # the edge of the bodice
    body = mesh(5200)
    s.reset([-360, -4, -300], [360, 1520, 330], 7)
    cloak = ground(edges(L, [(640, 892, 1078, 126, -34), (560, 890, 1080, 126, -34), (480, 891, 1082, 126, -32), (430, 893, 1084, 124, -32), (380, 893, 1088, 122, -32), (330, 888, 1090, 118, -34), (290, 882, 1084, 112, -36), (255, 886, 1070, 106, -36), (225, 896, 1056, 98, -36), (200, 910, 1040, 88, -34), (182, 926, 1022, 74, -32), (168, 940, 1006, 60, -28)]))
    wrap(cloak, pleats([(-172, -168), (-146, -150), (-118, -124), (-92, -96), (92, 96), (118, 122), (146, 150)], lambda q: float(np.interp(q, [0, 700, 1250], [34, 24, 5])), 0, 1260), span=(66, 296), k=9, hollow=30)
    cord([p(920, 204, -20, 44), p(899, 262, -20, 46), p(900, 296, 0, 42)], 30)
    cord([p(1026, 204, -20, 44), p(1050, 262, -20, 46), p(1050, 296, 4, 42)], 30)
    mantle = mesh(2300)
    q = lambda *u: [p(*k_) for k_ in u]
    on = lay(L, gown)
    # the mantle drawn across the hips to her left side, where its end falls to the floor
    swag = w.drape([[(917, 314, 6), (930, 328, 16), (954, 338, 22), (984, 340, 26), (1012, 332, 26), (1034, 322, 26), (1048, 318, 10)], [(916, 330, 6), (932, 350, 20), (956, 366, 28), (986, 368, 32), (1016, 352, 32), (1038, 334, 32), (1050, 328, 14)],
                    [(916, 348, 6), (930, 376, 20), (954, 394, 28), (986, 396, 32), (1018, 370, 34), (1042, 344, 34), (1052, 336, 14)], [(916, 366, 4), (926, 394, 10), (948, 416, 14), (982, 418, 18), (1016, 390, 26), (1042, 356, 28), (1053, 346, 10)]],
                   thick=15, n=20, k=8, edge=.2, see=on, seed=3, gains=[.62, .8, .5], drawn=.0)
    fall = w.drape([[(1026, 336, 18), (1026, 420, 24), (1020, 520, 24), (1016, 640, 22)], [(1036, 332, 24), (1038, 420, 34), (1034, 520, 34), (1032, 642, 32)], [(1044, 330, 26), (1048, 410, 36), (1046, 520, 36), (1044, 642, 36)], [(1050, 334, 16), (1054, 410, 26), (1053, 520, 26), (1052, 642, 28)]],
                   thick=15, n=18, k=8, edge=.3, see=on, seed=8, gains=[.6, .8, .6])
    left = w.drape([[(946, 164, 34), (934, 196, 92), (927, 226, 116), (924, 246, 118)], [(936, 168, 26), (916, 208, 76), (906, 244, 90), (902, 282, 84), (904, 322, 66)], [(924, 180, 0), (898, 226, 40), (887, 272, 46), (890, 326, 34)],
                    [(916, 190, -40), (890, 234, -14), (880, 282, -10), (886, 324, -10)]], thick=17, n=12, k=7, edge=.3, see=p, seed=4, gains=[.55, .7, .5])
    right = w.drape([[(998, 160, 34), (1003, 192, 92), (1006, 222, 118), (1008, 240, 118)], [(1010, 166, 24), (1026, 200, 78), (1034, 226, 96), (1040, 244, 96), (1046, 290, 40), (1050, 330, 20)], [(1026, 180, 0), (1052, 216, 40), (1064, 250, 50), (1072, 300, 34), (1076, 400, 16), (1072, 520, 6), (1066, 640, 4)],
                     [(1036, 190, -36), (1066, 232, -4), (1090, 284, -6), (1099, 340, -14), (1093, 420, -26), (1086, 520, -34), (1080, 640, -36)]], thick=17, n=14, k=7, edge=.3, see=p, seed=6, gains=[.5, .75, .6])
    s_l = sleeve([q((908, 250, 0), (898, 262, 26), (893, 292, 34), (898, 318, 16), (912, 308, -34), (914, 268, -34)), q((920, 240, 84), (906, 256, 116), (902, 290, 122), (910, 318, 104), (926, 306, 62), (930, 262, 56)),
                  q((940, 231, 166), (928, 248, 186), (928, 276, 190), (938, 298, 180), (950, 286, 158), (951, 254, 152))], [(.42, .44, 7)], [(.36, .16, 10), (.60, .42, 15), (.82, .70, 14)])
    s_r = sleeve([q((1044, 246, 6), (1056, 262, 34), (1062, 296, 40), (1054, 330, 24), (1038, 318, -26), (1034, 268, -26)), q((1008, 233, 102), (1022, 254, 138), (1024, 296, 142), (1014, 326, 122), (998, 312, 78), (998, 262, 74)),
                  q((972, 227, 168), (985, 244, 188), (987, 274, 192), (980, 300, 182), (968, 288, 158), (967, 250, 152))], [(.42, .44, 7)], [(.24, .10, 12), (.46, .32, 18), (.66, .56, 18), (.86, .80, 13)])
    stubs = []
    for q0, q1 in ((p(904, 296, 20), p(941, 243, 178)), (p(1046, 296, 20), p(966, 240, 180))):
        l_ = float(np.linalg.norm(np.subtract(q1, q0)))
        stubs.append(w.rod(q0, q1, [(34, 0), (30, l_*.5), (27, l_-4), (24, l_), (9, l_), (8, l_-16)], 14))
    face = put(tall(w.kept('head-virgin-2', lambda: head(4300, 'none', more=parted)), .95, 1.03), 1.0, p(972, 147, 34), 1, -4, 1)
    return [body, mantle, swag, fall, left, right, s_l, s_r, *stubs, face, base(p(896, 640, 0)[0], p(1076, 640, 0)[0], -140, 190, 14)]


def virgin_hands():
    """A guess: joined in prayer, as in every Conception and Assumption of these years."""
    p = places(VIRGIN)
    c = np.array(p(954, 218, 206))
    along = unit(np.array([0, .86, .5]))
    return [hand(c+[17, 0, 0], along, (-1, 0, 0), scale=.86, pose='flat', limit=620), other(c-[17, 0, 0], along, (1, 0, 0), scale=.86, pose='flat', limit=620),
            w.rod(p(941, 243, 172), c-[15, 0, 0]-along*44, [(25, 0), (22, 44)], 12), w.rod(p(966, 240, 174), c+[15, 0, 0]-along*44, [(25, 0), (22, 44)], 12)]


PROPHET = sight('prophet', NICHES, (1.375, 9.195, .60))


def coil_hat():
    """A cloth wound about a tall soft cap: the thick roll hangs lower on his left, the folds climb to the point."""
    s.section([(156, 0, -8, 82, 94), (190, 2, -10, 112, 122), (222, 5, -12, 108, 118), (254, 9, -15, 95, 104), (286, 12, -18, 74, 82), (312, 11, -18, 52, 58), (332, 6, -16, 34, 38), (344, 2, -14, 14, 17)], 1, 9)
    o = np.linspace(0, 2*np.pi, 19)  # the roll: thin over the brow, heavy on his left and behind
    cord([(87*np.sin(q), 182-15*np.sin(q)+5*np.cos(q), -8+92*np.cos(q), 34+8*np.sin(q)-3*np.cos(q)) for q in o], 12)
    cord([(84*np.sin(q), 222+14*np.sin(q)+4*np.cos(q), -10+90*np.cos(q), 27+3*np.sin(q)) for q in o], 14)
    for i, (y, up_) in enumerate(((190, 56), (218, 60), (250, 56), (282, 44))):  # folds that climb about the cap from his right to the left
        for lead in (0, 180):
            q = [np.radians(lead-150+i*22+40*t) for t in range(6)]
            rad = lambda h: float(np.interp(h, [156, 190, 222, 254, 286, 312, 332, 344], [128, 130, 110, 97, 76, 54, 36, 16]))
            crease(None, [((rad(y+up_*t/5)+2)*np.sin(u), y+up_*t/5, -12+(rad(y+up_*t/5)+8)*np.cos(u), 9) for t, u in enumerate(q)], -9)
    cord(spline([(-26, 322, -4, 10), (-8, 336, 6, 15), (12, 332, 0, 13)], 4), 8)
    # its end hangs beside the cheek
    cord(spline([(82, 138, 30, 10), (90, 96, 22, 9), (88, 44, 14, 9), (84, 0, 8, 7)], 5), 5)
    locks(-78, 38, ((4, 1.),), 7, 10, 4, 7)


def prophet():
    """A prophet in eastern dress: turban, a loose shirt girt low, an open coat to the knee, breeches; a long scroll sags between his hands."""
    L, p = PROPHET, places(PROPHET)
    s.reset([-430, -4, -300], [430, 1520, 330], 7)
    # the legs
    cord(spline([p(1424, 470, 30, 84), p(1414, 530, 46, 64), p(1409, 566, 34, 58), p(1407, 600, 14, 44), p(1408, 624, 6, 38)], 5), 18)
    cord(spline([p(1512, 440, 40, 84), p(1510, 500, 74, 74), p(1510, 530, 78, 64), p(1512, 566, 50, 60), p(1516, 596, 30, 44), p(1520, 616, 24, 36)], 5), 18)
    for x_, z_, o_, y_ in ((1404, 20, -26, 640), (1520, 36, 42, 620)):
        m.shoe(p(x_, y_, 30)[0], z_, o_, 150)
    # breeches: full, bound under the knee
    wrap(edges(L, [(522, 1478, 1540, 82, 60), (506, 1474, 1542, 88, 58), (470, 1470, 1542, 92, 48), (430, 1466, 1540, 94, 34), (390, 1462, 1532, 94, 20), (330, 1460, 1522, 88, 8), (300, 1462, 1516, 80, 4)]), pleats([(-150, -150), (-70, -60), (-24, -14), (26, 18), (80, 70), (150, 150)], lambda q: 13, 330, 640), k=8)
    crease(L, [(1476, 520, 9), (1508, 526, 11), (1540, 518, 9)], -12)
    # the coat below the belt
    coat = edges(L, [(552, 1342, 1462, 118, -4), (520, 1344, 1470, 122, 0), (470, 1350, 1484, 126, 2), (420, 1366, 1500, 124, 4), (370, 1384, 1516, 118, 4), (330, 1396, 1524, 112, 4), (302, 1402, 1522, 108, 4)])
    wrap(coat, pleats([(-150, -140), (-112, -104), (-78, -70), (-50, -44), (-20, -18), (8, 6), (30, 26), (60, 50), (150, 150)], lambda q: float(np.interp(q, [260, 520, 900], [34, 26, 6])), 260, 930, .6), hem=smooth([(-180, 200), (-90, 262), (0, 270), (40, 282), (58, 420), (74, 620), (100, 560), (140, 330), (180, 200)]), k=7)
    # the shirt, blown over the belt
    shirt = edges(L, [(312, 1404, 1520, 112, 4), (300, 1398, 1526, 124, 8), (284, 1396, 1528, 132, 10), (260, 1398, 1526, 134, 8), (235, 1400, 1524, 128, 4), (215, 1402, 1524, 112, -4), (200, 1412, 1516, 90, -14), (188, 1428, 1500, 68, -18)])
    wrap(shirt, pleats([(-150, -150), (-86, -70), (-52, -40), (-24, -16), (10, 4), (36, 28), (66, 52), (150, 150)], lambda q: float(np.interp(q, [880, 930, 1010], [15, 9, 0])), 880, 1060), k=9)
    cord([p(1412, 222, -20, 60), p(1464, 198, -26, 62), p(1522, 222, -20, 60)], 44)
    cord([p(1462, 206, -22, 60), p(1462, 182, -8, 54), p(1461, 160, 0, 48)], 24)
    oval(p(1424, 244, 84), (72, 62, 40), 40)
    for rows in ([(1398, 298, 40, 12), (1432, 296, 122, 13), (1466, 300, 138, 13), (1500, 306, 118, 13), (1526, 308, 40, 12)],):
        cord(spline([p(*q) for q in rows], 6), 7)
    crease(L, [(1456, 212, 5), (1460, 232, 6), (1457, 250, 6), (1462, 272, 5)], -11)
    for q, h_ in (([(1410, 276, 10), (1440, 284, 14), (1474, 280, 10)], -8), ([(1408, 258, 10), (1430, 272, 13), (1452, 270, 9)], -7), ([(1478, 230, 8), (1486, 262, 11), (1482, 290, 9)], -6), ([(1384, 440, 9), (1378, 490, 12), (1374, 540, 12)], -10), ([(1440, 440, 8), (1446, 490, 11), (1448, 530, 11)], -10)):
        crease(L, q, h_)
    # the turned collar
    for rows in ([(1440, 176, 30, 13), (1428, 194, 74, 17), (1440, 208, 104, 17), (1454, 212, 116, 11)], [(1484, 176, 34, 14), (1496, 192, 66, 18), (1486, 208, 102, 18), (1466, 216, 118, 12)]):
        cord(spline([p(*q) for q in rows], 6), 9)
    body = mesh(5600)
    q = lambda *u: [p(*k_) for k_ in u]
    # the coat above: its back and its wide half sleeves
    s.reset([-430, 60, -300], [430, 1520, 330], 7)
    wrap(edges(L, [(560, 1352, 1530, 112, -44), (480, 1356, 1532, 118, -42), (400, 1376, 1534, 118, -40), (330, 1390, 1536, 114, -38), (270, 1386, 1540, 110, -38), (230, 1392, 1534, 100, -38), (205, 1410, 1518, 82, -34), (190, 1428, 1500, 66, -30)]),
         pleats([(-168, -166), (-138, -142), (-108, -114), (108, 112), (136, 140), (164, 166)], lambda q_: float(np.interp(q_, [200, 700, 1250], [32, 22, 5])), 200, 1250), hem=smooth([(-180, 250), (-90, 250), (80, 300), (180, 250)]), span=(72, 284), k=9, hollow=28)
    cord([p(1414, 222, -20, 72), p(1382, 256, -4, 70), p(1354, 290, 34, 56)], 34)
    cord([p(1524, 220, -20, 64), p(1540, 268, -22, 56), p(1540, 304, -6, 46)], 30)
    coat_back = mesh(2300)
    s_r = sleeve([q((1420, 212, 40), (1398, 226, 74), (1376, 246, 60), (1366, 252, 0), (1384, 238, -50), (1412, 214, -44)), q((1400, 262, 92), (1376, 262, 108), (1346, 278, 86), (1330, 300, 30), (1348, 304, -24), (1388, 280, 20)),
                  q((1380, 288, 120), (1354, 282, 130), (1326, 300, 106), (1312, 344, 56), (1326, 362, 14), (1360, 326, 50)), q((1370, 304, 124), (1346, 291, 136), (1322, 302, 118), (1303, 372, 76), (1318, 404, 44), (1352, 366, 70))],
                 [(.52, .50, 9), (.68, .66, 8)], [(.62, .30, 14), (.80, .58, 18), (.92, .82, 14)])
    s_l = sleeve([q((1504, 208, 20), (1522, 222, 60), (1544, 246, 50), (1548, 244, -10), (1536, 226, -50), (1516, 210, -40)), q((1494, 256, 66), (1530, 262, 100), (1556, 278, 70), (1562, 276, 0), (1546, 262, -56), (1518, 252, -30)),
                  q((1492, 304, 78), (1530, 310, 116), (1554, 296, 88), (1566, 290, 10), (1552, 292, -46), (1524, 304, -20))], [(.18, .16, 9), (.30, .30, 11), (.44, .46, 9)], [])
    # the end of the mantle that hangs below his right arm
    tail = w.drape([[(1366, 318, 84), (1356, 370, 96), (1342, 420, 92), (1336, 438, 86)], [(1378, 322, 104), (1370, 372, 116), (1354, 416, 110), (1346, 430, 102)], [(1392, 324, 116), (1388, 366, 128), (1378, 402, 122), (1368, 416, 114)], [(1406, 326, 122), (1406, 358, 134), (1400, 386, 130), (1392, 398, 124)]], thick=13, n=10, k=7, see=p, seed=2, gains=[.4, .5, .4])
    # the shirt again below the belt, between the wings of the coat
    apron = w.drape([[(1434, 302, 118), (1438, 340, 128), (1442, 386, 134), (1446, 424, 134)], [(1452, 304, 128), (1458, 340, 140), (1464, 380, 146), (1470, 410, 146)], [(1472, 306, 130), (1480, 340, 142), (1490, 380, 148), (1498, 408, 146)], [(1492, 308, 122), (1504, 344, 134), (1516, 384, 138), (1524, 412, 134)], [(1508, 308, 96), (1522, 346, 104), (1534, 386, 106), (1540, 414, 102)]], thick=14, n=11, k=8, edge=.3, see=p, seed=9, gains=[.3, .42, .3, .4])
    pouches = [rope_ for rope_ in (e.rope([p(1500, 306, 132, 6), p(1503, 330, 146, 8), p(1507, 356, 152, 15), p(1512, 376, 150, 13), p(1515, 388, 146, 5)]), e.rope([p(1508, 306, 126, 6), p(1514, 338, 138, 9), p(1520, 364, 142, 15), p(1526, 384, 138, 12), p(1529, 394, 134, 5)]))]
    # long ends of the lining behind the legs down to the slab
    ends = [w.drape([[(1368, 540, 6), (1370, 590, 12), (1368, 646, 14)], [(1378, 540, 30), (1380, 590, 36), (1376, 646, 36)], [(1388, 540, 10), (1390, 590, 14), (1388, 646, 12)]], thick=14, n=7, k=5, see=p, seed=1, gains=[.4, .4]),
            w.drape([[(1440, 520, 36), (1442, 580, 34), (1438, 644, 40)], [(1452, 520, 70), (1454, 580, 62), (1452, 644, 66)], [(1466, 520, 40), (1466, 580, 32), (1468, 644, 34)]], thick=15, n=8, k=5, see=p, seed=2, gains=[.5, .4]),
            w.drape([[(1482, 524, 60), (1486, 566, 40), (1500, 604, 44)], [(1488, 526, 90), (1494, 572, 78), (1514, 606, 74)], [(1500, 528, 104), (1508, 580, 94), (1530, 604, 84)]], thick=13, n=8, k=5, see=p, seed=5, gains=[.6, .6]),
            w.drape([[(1532, 440, 40), (1540, 486, 40), (1536, 552, 34)], [(1544, 450, 10), (1562, 500, 14), (1546, 556, 10)], [(1540, 450, -30), (1552, 500, -26), (1542, 552, -28)]], thick=14, n=8, k=5, see=p, seed=3, gains=[.6, .5])]
    scroll = e.ribbon([(1478, 322, 168), (1481, 352, 166), (1482, 382, 168), (1488, 398, 174), (1508, 410, 184), (1524, 414, 188), (1540, 411, 188), (1556, 409, 184), (1574, 402, 178), (1592, 387, 168)],
                      [(1437, 306, 176), (1446, 346, 172), (1451, 382, 172), (1463, 408, 180), (1484, 426, 192), (1502, 430, 198), (1520, 439, 200), (1542, 435, 198), (1562, 436, 192), (1584, 424, 184), (1603, 398, 172)], p, thick=10, n=30)
    face = put(tall(w.kept('head-cruz-prophet-5', lambda: high_head(70, 4600, 'crop', 'full', more=coil_hat)), 1.05), 1.06, p(1457, 173, 54), -24, 0, -4)
    right = other(p(1412, 318, 172), (.9, -.36, .2), (.1, -.7, -.7), scale=1.02, limit=640)
    left = hand(p(1576, 388, 150), (.72, -.6, .34), (-.3, -.5, -.8), scale=1.02, limit=640)
    arms_ = [e.forearm(right, p(1412, 318, 172), (.9, -.36, .2), (.1, -.7, -.7), [p(1340, 288, 54, 42), p(1364, 296, 100, 38), p(1386, 306, 142, 33)]),
             e.forearm(left, p(1576, 388, 150), (.72, -.6, .34), (-.3, -.5, -.8), [p(1534, 284, -10, 50), p(1544, 324, 40, 50), p(1552, 352, 84, 44), p(1560, 370, 112, 36)], .06)]
    return [body, coat_back, s_r, s_l, tail, apron, *pouches, *ends, scroll, face, right, left, *arms_, base(p(1376, 640, 0)[0], p(1552, 640, 0)[0], -130, 200, 14)]


# ---- the four doctors of the Church, on corbels beside the great window ----
def mitre(high=205, wide=92, deep=104, lean=.42):
    """Two stiff pointed plates over the brow and the nape, the cloth between them, a band and a stripe."""
    out = []
    u = np.linspace(-1, 1, 15)
    for back in (0, 1):
        rows = []
        for t in np.linspace(0, 1, 8):
            o = np.radians(u*88)
            h = high*(.40+.60*(1-abs(u)**1.25))*t
            k = h/high
            rows.append(np.stack([wide*np.sin(o)*(1+.10*np.sin(np.pi*min(1, 1))*k), h, (deep*np.cos(o)*(1-lean*k)-6*k)*(-1 if back else 1)], 1))
        out.append(a.leaf(np.array(rows), 10, True))
    s.reset([-130, -14, -140], [130, high, 140], 6)
    s.section([(0, 0, 0, wide-9, deep-9), (high*.2, 0, 0, wide-9, deep-16), (high*.38, 0, 0, wide-12, deep-34), (high*.5, 0, 0, wide-30, deep-58)], 1, 6)
    out.append(mesh(500))
    out.append(m.hoop(wide+4, 30, 9, mid=(0, 12, 0), turn=26))
    v, f = out[-1]
    out[-1] = (v*[1, 1, deep/wide], f)
    stripe = np.array([[(x, y, (deep*(1-lean*y/high)-6*y/high)+7) for x in (-13, 0, 13)] for y in np.linspace(20, high*.9, 7)])
    out.append(a.leaf(stripe, 7))
    v, f = s.join(out)
    return v, f


def topped(name, hat, up, scale, chin, yaw, nod, tilt, limit=3200, **kw):
    """A head and the hat that goes with it. up: how far over the chin the hat begins."""
    v, f = w.kept(name, lambda: head(limit, **kw))
    h, g = hat
    q = s.join([(v, f), (h+[0, up, -6], g)])
    return put(q, scale, chin, yaw, nod, tilt)


def cuffed(q0, q1, r0, r1, wave=.12, n=4):
    """A sleeve of heavy cloth from the elbow nearly to the wrist, a little wider at its mouth."""
    l_ = float(np.linalg.norm(np.subtract(q1, q0)))
    return w.funnel(q0, q1, [(r0*.8, 0), (r0, l_*.12), (r0*.97, l_*.4), (r1*.92, l_*.74), (r1, l_*.95), (r1*.97, l_), (r1*.84, l_+3), (r1*.7, l_*.9), (r1*.58, l_*.7)], wave, n)


def swags(on, lines, gains, n=16, thick=15, seed=1, edge=.25):
    """Cloth that sags between two points of a body: every line x, y of the photograph and how far over the body."""
    return w.drape(lines, thick=thick, n=n, k=7, edge=edge, see=on, seed=seed, gains=gains, drawn=.0)


GREGORY = sight('gregory', FRONT, (-4.045, 10.53, .58))


def gregory():
    """Saint Gregory: the tiara, a bell chasuble gathered in deep hollows over the arms, a book on his left hand."""
    L, p = GREGORY, places(GREGORY)
    s.reset([-330, -4, -230], [330, 1500, 300], 7)
    alb = ground(edges(L, [(3346, 1340, 1430, 122, 0), (3316, 1340, 1429, 122, 0), (3280, 1341, 1427, 122, 0), (3240, 1341, 1426, 122, 0), (3200, 1339, 1427, 122, 0), (3160, 1337, 1428, 122, 0), (3130, 1336, 1428, 118, 0), (3106, 1337, 1422, 108, -4), (3090, 1344, 1410, 88, -10), (3079, 1352, 1400, 66, -14)]))
    wrap(alb, pleats([(-150, -150), (-104, -104), (-66, -66), (-40, -40), (-15, -15), (12, 12), (36, 36), (62, 62), (98, 98), (140, 140)], lambda q: 20, 0, 400), k=7)
    dalm = [q for q in edges(L, [(3318, 1333, 1435, 134, 2), (3280, 1335, 1432, 132, 2), (3240, 1337, 1430, 128, 2), (3200, 1337, 1428, 124, 0)])]
    wrap(dalm, pleats([(-150, -150), (-90, -90), (-52, -50), (-22, -20), (20, 18), (50, 48), (92, 92), (150, 150)], lambda q: 15, 180, 700), k=6)
    bell = edges(L, [(3300, 1338, 1430, 134, 4), (3260, 1335, 1431, 140, 6), (3220, 1332, 1432, 132, 6), (3180, 1329, 1434, 128, 4), (3150, 1328, 1433, 122, 2), (3124, 1328, 1431, 116, 0), (3104, 1330, 1426, 116, -4), (3090, 1340, 1412, 92, -10), (3079, 1350, 1401, 70, -14)])
    wrap(bell, None, hem=smooth([(-180, 420), (-130, 560), (-96, 830), (-70, 760), (-40, 520), (-14, 330), (4, 262), (20, 322), (44, 520), (70, 760), (96, 840), (130, 560), (180, 420)]), k=7)
    cord([p(1342, 3096, -6, 60), p(1331, 3142, 4, 72), p(1337, 3180, 74, 62)], 45)  # the arms lie under it and lift it
    cord([p(1418, 3096, -6, 60), p(1431, 3140, 4, 72), p(1428, 3160, 100, 60)], 45)
    # its hollows: soft bows from arm to arm
    for q, h_ in (([(1337, 3140, 11), (1354, 3172, 14), (1384, 3190, 15), (1412, 3178, 14), (1428, 3150, 11)], -20), ([(1334, 3166, 12), (1352, 3206, 16), (1386, 3230, 17), (1414, 3210, 16), (1431, 3172, 12)], -24), ([(1338, 3200, 12), (1358, 3246, 16), (1388, 3268, 17), (1412, 3244, 15), (1428, 3204, 12)], -22),
                  ([(1346, 3100, 9), (1356, 3134, 11), (1374, 3158, 12), (1386, 3164, 12), (1398, 3156, 12), (1412, 3130, 11), (1418, 3100, 9)], -15), ([(1352, 3096, 8), (1364, 3120, 10), (1384, 3136, 11), (1402, 3118, 10), (1412, 3096, 8)], -12), ([(1349, 3098, 9), (1360, 3128, 10), (1384, 3150, 11), (1405, 3126, 10), (1415, 3098, 9)], 9),
                  ([(1338, 3154, 11), (1354, 3190, 14), (1385, 3210, 15), (1413, 3194, 14), (1430, 3161, 11)], 13), ([(1336, 3184, 12), (1355, 3227, 15), (1387, 3250, 16), (1413, 3228, 15), (1430, 3188, 12)], 13), ([(1348, 3096, 9), (1343, 3118, 12), (1343, 3150, 12), (1348, 3176, 10)], -10), ([(1410, 3096, 9), (1417, 3118, 12), (1420, 3142, 12), (1418, 3160, 10)], -10),
                  ([(1344, 3222, 11), (1362, 3266, 14), (1389, 3286, 15), (1410, 3262, 13), (1424, 3224, 11)], 12)):
        crease(L, q, h_)
    o = np.linspace(0, 2*np.pi, 18)  # the amice about the neck
    c = np.array(p(1377, 3077, -2))
    cord([(*(c+[88*np.sin(t), 4-20*np.cos(t), 80*np.cos(t)]), 23) for t in o], 10)
    cord([p(1376, 3084, -14, 50), p(1378, 3062, -4, 45)], 16)
    for x_, o_ in ((1364, -14), (1410, 18)):
        m.shoe(p(x_, 3340, 60)[0], 66, o_, 120)
    body = mesh(4200)
    wide_r = cuffed(p(1339, 3170, 56), p(1342, 3197, 118), 44, 46)
    wide_l = cuffed(p(1426, 3158, 74), p(1426, 3166, 144), 44, 48)
    right = other(p(1350, 3207, 142), (.52, -.72, .45), (.5, -.1, -.85), scale=1.02, pose='flat', limit=460)
    left = hand(p(1424, 3166, 176), (-.5, .1, .86), (0, .98, -.1), scale=1.02, pose='flat', limit=460)
    arms_ = [e.forearm(right, p(1350, 3207, 142), (.52, -.72, .45), (.5, -.1, -.85), [p(1339, 3172, 60, 34), p(1341, 3182, 82, 33), p(1342, 3194, 108, 31)]),
             e.forearm(left, p(1424, 3166, 176), (-.5, .1, .86), (0, .98, -.1), [p(1426, 3158, 70, 34), p(1426, 3161, 92, 33), p(1427, 3166, 120, 31)])]
    tome = m.block(p(1423, 3151, 180), [(.92, 0, -.38), (0, 1, 0), (.38, 0, .92)], (98, 26, 74), 5)
    pages = m.block(np.array(p(1423, 3151, 180))+[5, 0, 3], [(.92, 0, -.38), (0, 1, 0), (.38, 0, .92)], (99, 18, 75), 2)
    v, f = m.tiara((0, 0, 0), 1.)
    face = topped('head-gregory-1', (v*[1.02, .80, 1.12], f), 150, 1.0, p(1373, 3072, 46), 26, 5, -4, hair='short')
    return [body, wide_r, wide_l, right, left, *arms_, tome, pages, face]


AMBROSE = sight('ambrose', FRONT, (-3.085, 10.53, .58))


def ambrose():
    """Saint Ambrose: mitre, a cope caught up under the arms, the staff in his right hand and a book against his breast."""
    L, p = AMBROSE, places(AMBROSE)
    s.reset([-370, -4, -240], [370, 1500, 310], 7)
    alb = ground(edges(L, [(3346, 1524, 1624, 126, 0), (3310, 1524, 1624, 126, 0), (3270, 1522, 1624, 126, 2), (3220, 1520, 1624, 124, 2), (3170, 1518, 1624, 122, 2), (3130, 1518, 1622, 118, 0), (3106, 1522, 1616, 106, -4), (3088, 1530, 1604, 88, -12), (3074, 1542, 1590, 66, -16)]))
    wrap(alb, pleats([(-150, -150), (-108, -108), (-72, -70), (-44, -40), (-20, -16), (6, 8), (30, 32), (58, 60), (98, 98), (140, 140)], lambda q: 21, 0, 900), k=7)
    cord([p(1534, 3108, -20, 60), p(1566, 3080, -26, 62), p(1602, 3104, -20, 60)], 36)
    cord([p(1564, 3086, -18, 52), p(1562, 3062, -4, 46)], 18)
    for x_, o_ in ((1552, -14), (1602, 18)):
        m.shoe(p(x_, 3340, 60)[0], 70, o_, 120)
    body = mesh(3600)
    s.reset([-370, -4, -240], [370, 1500, 310], 7)
    cope = ground(edges(L, [(3340, 1510, 1636, 124, -20), (3280, 1510, 1636, 126, -18), (3220, 1508, 1636, 130, -14), (3170, 1506, 1637, 132, -10), (3130, 1506, 1636, 128, -8), (3104, 1512, 1628, 114, -12), (3086, 1524, 1610, 92, -18), (3072, 1540, 1592, 70, -20)]))
    wrap(cope, pleats([(-168, -166), (-138, -142), (-108, -112), (-80, -84), (80, 84), (108, 112), (138, 142), (166, 168)], lambda q: float(np.interp(q, [0, 700, 1250], [32, 24, 5])), 0, 1300), span=(58, 302), k=8, hollow=26)
    mantle = mesh(2300)
    on = lay(L, alb)
    q = lambda *u: [p(*k_) for k_ in u]
    # its broad edges over the shoulders
    left = w.drape([[(1546, 3076, 60), (1542, 3102, 116), (1541, 3128, 130), (1542, 3152, 134)], [(1538, 3078, 40), (1530, 3108, 92), (1526, 3136, 104), (1526, 3166, 100)], [(1530, 3082, 0), (1516, 3112, 40), (1509, 3144, 48), (1510, 3178, 40)]], thick=17, n=9, k=6, see=p, seed=3, gains=[.5, .6])
    right = w.drape([[(1586, 3074, 60), (1594, 3100, 116), (1598, 3126, 130), (1600, 3152, 134)], [(1594, 3076, 40), (1608, 3106, 92), (1616, 3136, 104), (1618, 3164, 100)], [(1602, 3080, 0), (1624, 3112, 40), (1635, 3144, 48), (1636, 3180, 40)]], thick=17, n=9, k=6, see=p, seed=5, gains=[.5, .6])
    swag = swags(on, [[(1517, 3150, 10), (1542, 3176, 22), (1574, 3188, 28), (1606, 3176, 26), (1626, 3150, 12)], [(1517, 3164, 10), (1543, 3200, 28), (1576, 3216, 34), (1608, 3200, 30), (1627, 3164, 12)], [(1518, 3182, 10), (1545, 3230, 26), (1579, 3250, 32), (1610, 3230, 30), (1628, 3182, 12)],
                      [(1519, 3202, 8), (1548, 3262, 22), (1582, 3284, 26), (1612, 3264, 26), (1628, 3202, 10)]], [.7, .9, .7], seed=4)
    wide_r = cuffed(p(1514, 3136, -20), p(1522, 3152, 112), 58, 58)
    wide_l = cuffed(p(1631, 3150, -10), p(1603, 3167, 126), 60, 60)
    staff = w.rod(p(1523, 3346, 152), p(1525, 3052, 152), [(15, 0), (15, 720), (19, 726), (19, 742), (15, 748), (15, 1480), (4, 1486)], 9)
    fist = m.grasp(p(1523, 3346, 152), p(1525, 3052, 152), .655, (.8, .1, .5), -1, scale=1.02, limit=460, flip=True)
    left_ = hand(p(1586, 3164, 168), (-.92, .2, .25), (.1, .5, -.85), scale=1.02, limit=460)
    arms_ = [e.forearm(left_, p(1586, 3164, 168), (-.92, .2, .25), (.1, .5, -.85), [p(1628, 3168, 20, 40), p(1618, 3168, 80, 36), p(1606, 3167, 128, 31)]), w.rod(p(1514, 3152, 10), p(1518, 3152, 130), [(38, 0), (30, 122)], 12)]
    tome = book(p(1583, 3136, 172), [(.97, .05, -.2), (-.06, .99, .06), (.2, -.05, .97)], 150, 200, 44)
    face = topped('head-ambrose-1', mitre(), 158, 1.0, p(1560, 3070, 46), -14, 7, 0, hair='short', beard='full')
    return [body, mantle, left, right, swag, wide_r, wide_l, staff, fist, left_, *arms_, tome, face]


JEROME = sight('jerome', FRONT, (3.03, 10.53, .58))


def cowl(high=1.):
    """The hood drawn over the head and open round the face, with the low cap of a cardinal over it."""
    s.reset([-140, -110, -150], [140, 290, 130], 5)
    s.section([(-104, 0, -34, 112, 92), (-50, 0, -32, 96, 88), (0, 0, -26, 92, 94), (60, 0, -18, 95, 106), (120, 0, -14, 97, 112), (170, 0, -14, 92, 106), (206, 0, -15, 74, 88), (228, 0, -17, 36, 44)], 1, 8)
    x, y, z = np.ix_(*s.coord)
    inner = np.maximum(np.sqrt((x/80)**2+((y-90)/118)**2+((z-10)/104)**2)-1, -1)*80
    hole = np.maximum((np.sqrt((x/70)**2+((y-78)/112)**2)-1)*70, 18-z)
    s.field = np.maximum(s.field, -np.minimum(inner, hole)).astype('f')
    for q in (-1, 1):  # its edge falls in a fold beside the cheek
        cord(spline([(q*30, 200, 74, 9), (q*62, 168, 62, 10), (q*76, 110, 46, 11), (q*76, 50, 40, 12), (q*66, -4, 40, 13), (q*40, -50, 46, 13), (q*12, -80, 52, 11)], 5), 6)
        crease(None, [(q*92, 170, 10, 7), (q*98, 100, -6, 8), (q*96, 30, -10, 8), (q*100, -50, -6, 7)], -7)
        crease(None, [(q*70, 200, -50, 7), (q*82, 110, -70, 9), (q*78, 20, -70, 9), (q*88, -60, -60, 7)], -7)
    return mesh(1900, 1)


def lion(p):
    """The lion sits at his feet: a small head raised over a mane that falls in long wavy locks almost to the floor, like a bell."""
    c = np.array(p(2806, 3334, 128))*[1, 0, 1]
    s.reset([c[0]-160, -4, c[2]-160], [c[0]+160, 470, c[2]+150], 4)
    g = lambda x, y, z, *r_: (c[0]+x, y, c[2]+z, *r_)
    cord([g(0, 74, -56, 92), g(0, 160, -36, 84), g(0, 244, -12, 66), g(0, 300, -2, 54)], 24)
    for q in (-1, 1):
        oval(g(q*74, 62, -34), (46, 60, 78), 16)
        cord([g(q*40, 120, 44, 28), g(q*42, 44, 60, 25), g(q*43, 17, 80, 25)], 10)
        for x_ in (-10, 0, 10):
            crease(None, [g(q*43+x_, 30, 98, 3), g(q*43+x_, 16, 106, 3), g(q*43+x_, 5, 103, 3)], -3)
    # the mane: two rows of locks about the head, the lower ones the longest
    for row, (n, y0, r0, y1, r1, thick) in enumerate(((13, 372, 44, 62, 118, 19), (10, 396, 42, 190, 88, 17))):
        for i in range(n):
            t = np.radians(np.linspace(-138, 138, n)[i])
            low = y1+(26 if i % 2 else 0)+(34 if abs(t) < .35 and not row else 0)
            line = []
            for j, u in enumerate(np.linspace(0, 1, 7)):
                r = r0+(r1-r0)*u**.8
                o = t+.10*np.sin(j*1.9+i*1.3)*min(1, u*2)
                line.append(g(np.sin(o)*r, y0+(low-y0)*u, np.cos(o)*r*.86-4, thick*(.72+.5*np.sin(np.pi*min(u*.9+.12, 1)))*(1 if u < .99 else .45)))
            cord(spline(line, 4), 3)
    # round the face it stands as a thick ruff, parted into locks that run outwards
    oval(g(0, 372, -2), (72, 68, 46), 16)
    for t in np.radians(np.arange(-165, 180, 30)):
        u = (np.sin(t), np.cos(t))
        crease(None, [g(u[0]*44, 374+u[1]*42, 44, 3), g(u[0]*62, 372+u[1]*58, 30, 5), g(u[0]*76, 370+u[1]*70, 2, 5), g(u[0]*72, 370+u[1]*66, -26, 4)], -7)
    # the head: a broad brow, a blunt muzzle with the mouth a little open
    oval(g(0, 380, 34), (44, 42, 40), 10)
    cord([g(0, 404, 58, 20), g(0, 388, 82, 20), g(0, 376, 98, 20)], 9)
    for q in (-1, 1):
        oval(g(q*15, 360, 92), (19, 15, 20), 8)
    oval(g(0, 340, 78), (23, 12, 26), 7)
    oval(g(0, 381, 117), (15, 8, 6), 3)
    crease(None, [g(-30, 346, 84, 3), g(-16, 349, 102, 4), g(0, 352, 108, 4), g(16, 349, 102, 4), g(30, 346, 84, 3)], -7)
    crease(None, [g(0, 374, 120, 2.5), g(0, 354, 114, 2.5)], -4)
    for q in (-1, 1):
        cord([g(q*9, 410, 70, 6), g(q*22, 413, 66, 8), g(q*35, 402, 52, 6)], 5)
        oval(g(q*22, 395, 76), (11, 7, 8), 4, True)
        oval(g(q*22, 394, 70), (8, 6, 7), 2)
        oval(g(q*48, 428, 20), (15, 14, 9), 5)
    return mesh(4200, 1)


def jerome():
    """Saint Jerome as a cardinal: hood and short cape, the cloak gathered on his right arm, an open book on the left; the lion below."""
    L, p = JEROME, places(JEROME)
    s.reset([-330, -4, -240], [330, 1500, 300], 7)
    robe = ground(edges(L, [(3336, 2736, 2830, 124, 0), (3290, 2738, 2828, 124, 2), (3250, 2738, 2826, 122, 4), (3200, 2738, 2824, 120, 4), (3160, 2735, 2822, 118, 2), (3130, 2730, 2818, 114, 0), (3106, 2726, 2816, 106, -4), (3088, 2736, 2810, 88, -12), (3074, 2752, 2800, 66, -16)]))
    wrap(robe, pleats([(-150, -150), (-104, -100), (-62, -70), (-34, -46), (-8, -20), (22, 14), (48, 44), (84, 84), (130, 130)], lambda q: float(np.interp(q, [0, 700, 1000], [28, 22, 6])), 0, 1000), k=7)
    cord([p(2736, 3110, -20, 58), p(2775, 3082, -26, 60), p(2808, 3104, -20, 58)], 36)
    m.shoe(p(2762, 3340, 60)[0], 70, -12, 120)
    body = mesh(3600)
    s.reset([-330, -4, -240], [330, 1500, 300], 7)
    cloak = ground(edges(L, [(3338, 2716, 2838, 122, -26), (3280, 2714, 2838, 124, -24), (3220, 2712, 2836, 126, -20), (3170, 2710, 2832, 126, -16), (3130, 2712, 2826, 118, -14), (3106, 2718, 2820, 106, -14), (3088, 2732, 2812, 88, -18), (3074, 2750, 2800, 68, -20)]))
    wrap(cloak, pleats([(-168, -166), (-138, -142), (-108, -112), (-80, -84), (90, 92), (118, 120), (150, 150)], lambda q: float(np.interp(q, [0, 700, 1250], [32, 24, 5])), 0, 1300), span=(74, 302), k=8, hollow=26)
    cloak_ = mesh(2200)
    on = lay(L, robe)
    # the cloak drawn up from his right arm across the body
    swag = swags(on, [[(2736, 3146, 26), (2752, 3160, 32), (2776, 3176, 32), (2800, 3190, 28), (2822, 3196, -14)], [(2735, 3160, 26), (2752, 3182, 34), (2776, 3206, 34), (2800, 3224, 28), (2824, 3230, -16)], [(2735, 3176, 24), (2750, 3212, 32), (2772, 3246, 32), (2796, 3266, 26), (2825, 3272, -16)],
                      [(2736, 3196, 20), (2748, 3244, 26), (2766, 3286, 24), (2788, 3304, 18), (2820, 3308, -14)]], [.7, .9, .7], seed=6)
    fall = w.drape([[(2714, 3150, 30), (2716, 3210, 40), (2718, 3270, 40), (2720, 3338, 42)], [(2722, 3148, 64), (2726, 3210, 72), (2728, 3270, 70), (2730, 3338, 70)], [(2732, 3148, 84), (2736, 3210, 88), (2738, 3270, 84), (2740, 3338, 82)]], thick=15, n=12, k=6, see=p, seed=2, gains=[.7, .8])
    # the short cape, buttoned in front
    s.reset([-330, 900, -240], [330, 1500, 300], 6)
    rows = edges(L, [(3142, 2708, 2829, 146, 0), (3124, 2708, 2828, 144, -2), (3108, 2712, 2826, 134, -8), (3092, 2724, 2819, 112, -16), (3078, 2742, 2808, 88, -22), (3064, 2752, 2802, 72, -24)])
    lo = float(at(L, 2770, 3134, 60)[1])
    wrap(rows, pleats([(-150, -150), (-96, -80), (-54, -40), (-22, -14), (4, 3), (32, 24), (66, 50), (110, 100), (150, 150)], lambda q: float(np.interp(q, [lo, lo+120, lo+230], [11, 7, 0])), lo-40, lo+240), hem=smooth([(-180, lo-10), (-70, lo), (-10, lo+4), (4, lo-6), (40, lo+16), (80, lo+40), (130, lo+10), (180, lo-10)]), k=6, hollow=0)
    o = np.linspace(0, 2*np.pi, 18)
    c = np.array(p(2777, 3080, -14))
    cord([(*(c+[70*np.sin(t), -12*np.cos(t), 74*np.cos(t)]), 20) for t in o], 10)
    crease(L, [(2776, 3090, 5), (2775, 3110, 5), (2774, 3134, 5)], -10)
    cape = mesh(1900)
    wide_r = cuffed(p(2716, 3122, -10), p(2734, 3158, 116), 54, 54)
    wide_l = cuffed(p(2820, 3132, -20), p(2824, 3143, 122), 52, 52)
    right = other(p(2741, 3168, 158), (.5, -.55, .66), (.6, -.3, -.74), scale=1.02, limit=460)
    left = hand(p(2822, 3142, 172), (-.3, .1, .95), (-.1, .98, -.1), scale=1.02, pose='flat', limit=460)
    arms_ = [e.forearm(right, p(2741, 3168, 158), (.5, -.55, .66), (.6, -.3, -.74), [p(2720, 3138, 16, 38), p(2727, 3148, 66, 34), p(2734, 3158, 112, 30)]), e.forearm(left, p(2822, 3142, 172), (-.3, .1, .95), (-.1, .98, -.1), [p(2821, 3142, 6, 38), p(2823, 3143, 60, 34), p(2823, 3143, 112, 30)])]
    tome = w.open_book(p(2814, 3128, 186), -14, 26, (124, 168))
    s_, g_ = m.ring([(74, 0), (82, 5), (84, 14), (76, 22), (50, 30), (14, 34), (4, 34)], (0, 0, 0), 22)
    bare_ = w.kept('head-jerome-2', lambda: head(3200, 'none'))
    hood = w.kept('cowl-2', cowl)
    face = put(s.join([bare_, hood, (s_*[.94, .9, 1.1]+[0, 212, -14], g_)]), 1.0, p(2780, 3072, 44), 18, 5, 0)
    return [body, cloak_, swag, fall, cape, wide_r, wide_l, right, left, *arms_, *(tome if isinstance(tome, list) else [tome]), face, lion(p)]


AUGUSTINE = sight('augustine', FRONT, (4.04, 10.53, .58))


def chapel(mid, axes, size):
    """The little church he carries: walls, a gabled roof that oversails, a door and a round window."""
    (w_, h_, d_), ax = size, [unit(np.array(q, float)) for q in axes]
    mid = np.array(mid, float)
    at_ = lambda x, y, z: mid+ax[0]*x+ax[1]*y+ax[2]*z
    out = [m.block(at_(0, 0, 0), ax, (w_/2, h_*.32, d_/2), 3)]
    roof = np.array([[at_(x, y, z) for x, y in ((-w_/2-10, h_*.27), (-w_/2-10, h_*.32), (0, h_*.62), (w_/2+10, h_*.32), (w_/2+10, h_*.27), (-w_/2-10, h_*.27))] for z in (-d_/2-10, d_/2+10)])
    out.append(j.solid([roof], [roof[0][::-1], roof[1]]))
    door = np.array([[-20, -h_*.31], [20, -h_*.31], [20, -h_*.06], [12, h_*.02], [0, h_*.05], [-12, h_*.02], [-20, -h_*.06]], float)
    v, f = j.slab(door, 0, 4, 1)
    out.append((np.array([at_(x, y, d_/2+1+z) for x, y, z in v]), f))
    for z in (-d_*.28, 0, d_*.28):
        for side in (-1, 1):
            out.append(m.block(at_(side*(w_/2+3), -h_*.02, z), ax, (7, h_*.29, 9), 2))
    out.append(m.block(at_(0, h_*.62, d_/2-14), ax, (7, h_*.16, 7), 2))
    return out


def augustine():
    """Saint Augustine: mitre and cope, the church on his right hand, his left on the staff, one knee through the cloth."""
    L, p = AUGUSTINE, places(AUGUSTINE)
    s.reset([-370, -4, -240], [370, 1500, 310], 7)
    alb = ground(edges(L, [(3342, 2926, 3026, 124, 0), (3306, 2926, 3026, 124, 0), (3266, 2922, 3024, 124, 2), (3220, 2918, 3018, 120, 2), (3180, 2916, 3012, 116, 0), (3140, 2916, 3008, 112, -2), (3112, 2920, 3004, 104, -6), (3094, 2930, 3000, 86, -12), (3080, 2944, 2994, 66, -16)]))
    wrap(alb, pleats([(-150, -150), (-104, -104), (-68, -68), (-40, -40), (-12, -10), (14, 16), (40, 40), (70, 70), (110, 110)], lambda q: 20, 0, 900), k=7)
    cord([p(2932, 3116, -20, 56), p(2968, 3088, -26, 60), p(2998, 3112, -20, 56)], 36)
    cord([p(2970, 3092, -18, 52), p(2971, 3066, -4, 46)], 18)
    oval(p(2998, 3254, 92), (66, 150, 62), 50)
    for x_, o_ in ((2952, -14), (3002, 16)):
        m.shoe(p(x_, 3340, 60)[0], 72, o_, 120)
    body = mesh(3700)
    s.reset([-370, -4, -240], [370, 1500, 310], 7)
    cope = ground(edges(L, [(3336, 2912, 3036, 122, -22), (3280, 2910, 3036, 124, -20), (3220, 2908, 3032, 126, -16), (3170, 2906, 3028, 126, -12), (3136, 2906, 3022, 120, -10), (3110, 2914, 3014, 108, -14), (3092, 2926, 3004, 88, -18), (3078, 2942, 2994, 68, -20)]))
    wrap(cope, pleats([(-168, -166), (-138, -142), (-108, -112), (-80, -84), (80, 84), (108, 112), (138, 142), (166, 168)], lambda q: float(np.interp(q, [0, 700, 1250], [32, 24, 5])), 0, 1300), span=(60, 300), k=8, hollow=26)
    mantle = mesh(2300)
    on = lay(L, alb)
    left = w.drape([[(2952, 3080, 56), (2946, 3104, 108), (2944, 3130, 118), (2944, 3158, 122)], [(2944, 3082, 36), (2932, 3110, 84), (2926, 3140, 94), (2924, 3170, 90)], [(2936, 3086, 0), (2918, 3116, 36), (2909, 3148, 42), (2909, 3184, 34)]], thick=17, n=9, k=6, see=p, seed=3, gains=[.5, .6])
    right = w.drape([[(2990, 3080, 56), (2996, 3104, 108), (2998, 3130, 118), (3000, 3158, 122)], [(2996, 3082, 36), (3006, 3108, 84), (3012, 3136, 94), (3014, 3166, 92)], [(3002, 3086, 0), (3018, 3114, 36), (3028, 3144, 42), (3032, 3184, 34)]], thick=17, n=9, k=6, see=p, seed=5, gains=[.5, .6])
    swag = swags(on, [[(2915, 3164, 12), (2936, 3188, 26), (2962, 3202, 32), (2990, 3190, 28), (3014, 3162, -12)], [(2915, 3178, 12), (2937, 3208, 32), (2964, 3225, 38), (2992, 3210, 32), (3016, 3176, -12)], [(2915, 3192, 12), (2939, 3226, 28), (2966, 3244, 34), (2994, 3228, 30), (3018, 3190, -14)]], [.55, .5], seed=4)
    low = swags(on, [[(2922, 3258, 10), (2940, 3274, 20), (2966, 3282, 24), (2996, 3270, 50), (3014, 3252, 36), (3026, 3236, -10)], [(2922, 3272, 12), (2942, 3290, 26), (2970, 3298, 32), (3000, 3284, 54), (3016, 3266, 38), (3027, 3248, -10)], [(2923, 3286, 12), (2944, 3304, 24), (2973, 3310, 30), (3003, 3298, 46), (3017, 3282, 34), (3028, 3262, -12)]], [.5, .5], seed=9)
    wide_r = cuffed(p(2912, 3144, -20), p(2921, 3168, 122), 56, 58)
    wide_l = cuffed(p(3016, 3126, -30), p(3028, 3141, 98), 56, 56)
    staff = w.rod(p(3031, 3334, 140), p(3030, 3098, 140), [(14, 0), (14, 760), (18, 766), (18, 782), (14, 788), (14, 1190), (4, 1194)], 9)
    fist = m.grasp(p(3031, 3334, 140), p(3030, 3098, 140), .83, (-.7, .1, .6), 1, scale=1.02, limit=460)
    right_ = other(p(2928, 3166, 176), (.35, .05, .93), (.05, .99, -.05), scale=1.05, pose='flat', limit=460)
    arms_ = [e.forearm(right_, p(2928, 3166, 176), (.35, .05, .93), (.05, .99, -.05), [p(2914, 3164, 6, 38), p(2919, 3167, 60, 34), p(2923, 3168, 116, 30)]), w.rod(p(3018, 3142, 0), p(3026, 3140, 116), [(38, 0), (28, 122)], 12)]
    church = chapel(p(2937, 3140, 172), [(.86, 0, -.5), (0, 1, 0), (.5, 0, .86)], (146, 300, 214))
    face = topped('head-augustine-1', mitre(), 158, 1.0, p(2972, 3076, 46), -8, 9, -3, hair='short', beard='short')
    return [body, mantle, left, right, swag, low, wide_r, wide_l, staff, fist, right_, *arms_, *church, face]


# ---- the apostles of the two round piers ----
JAMES = sight('james', FRONT, (5.65, 10.58, .74))
PETER = sight('peter', FRONT, (-5.62, 10.60, .74))
INNER = sight('inner', FRONT, (4.44, 2.75, .60))
OUTER = sight('outer', FRONT, (6.07, 2.81, .58))


def shins(p, rows):
    """Bare legs: for each the knee, the calf and the ankle on the photograph."""
    for pts in rows:
        cord(spline([p(*q) for q in pts], 5), 14)


def old_curls():
    """A bald crown, a ring of curls about it and a round curled beard."""
    v = import_module('via-latina')
    rng = np.random.default_rng(5)
    for o in np.arange(-168, 169, 21):
        if abs(o) < 50:
            continue
        for y, k in ((150, 1.), (118, 1.02), (86, .98)):
            t = np.radians(o+rng.uniform(-6, 6))
            x, z = 80*k*np.sin(t), -14+98*k*np.cos(t)
            q = rng.uniform(0, 6.28)
            cord(spline([(x+9*np.cos(q+u)*np.cos(t), y+11*np.sin(q+u), z-9*np.cos(q+u)*np.sin(t), 8-u*.7) for u in np.linspace(0, 4.4, 6)], 3), 5)
    locks(-34, 44, ((0, 1.),), 8, 10.5, 7, 6)


def james():
    """Saint James on the upper south pier: long hair, the cloak wound across his breast, a wide sleeve; his left hand held the pilgrim's staff."""
    L, p = JAMES, places(JAMES)
    s.reset([-360, -4, -260], [400, 1560, 310], 7)
    shins(p, [[(3282, 3240, 20, 70), (3281, 3272, 24, 56), (3281, 3300, 4, 44), (3281, 3318, -4, 36)], [(3314, 3236, 40, 72), (3315, 3268, 52, 58), (3317, 3296, 26, 44), (3318, 3316, 14, 36)]])
    tunic = edges(L, [(3264, 3242, 3344, 118, 0), (3240, 3240, 3344, 124, 2), (3200, 3242, 3342, 124, 4), (3160, 3243, 3338, 122, 4), (3126, 3246, 3334, 116, 2), (3096, 3244, 3336, 112, 0), (3072, 3248, 3336, 104, -4), (3056, 3260, 3332, 88, -10), (3044, 3284, 3326, 64, -14)])
    lo = float(at(L, 3290, 3262, 60)[1])
    wrap(tunic, pleats([(-150, -150), (-104, -104), (-66, -70), (-38, -44), (-12, -20), (14, 6), (38, 34), (66, 64), (98, 98), (140, 140)], lambda q: float(np.interp(q, [lo, 700, 960], [28, 22, 8])), lo-20, 1000), hem=smooth([(-180, lo+10), (-60, lo), (0, lo+16), (60, lo-4), (120, lo+20), (180, lo+10)]), k=7)
    cord([p(3262, 3074, -14, 56), p(3300, 3046, -20, 60), p(3330, 3072, -14, 56)], 36)
    cord([p(3303, 3052, -14, 52), p(3308, 3028, -2, 46)], 18)
    body = mesh(3900)
    on = lay(L, tunic)
    # the cloak behind, down to the slab
    s.reset([-360, -4, -260], [400, 1560, 310], 7)
    wrap(ground(edges(L, [(3312, 3234, 3350, 112, -36), (3240, 3232, 3350, 118, -34), (3160, 3236, 3346, 116, -30), (3100, 3240, 3340, 108, -28), (3068, 3250, 3336, 92, -28), (3048, 3276, 3328, 66, -26)])), pleats([(-168, -166), (-138, -142), (-108, -112), (108, 112), (138, 142), (166, 168)], lambda q: float(np.interp(q, [0, 700, 1150], [32, 24, 5])), 0, 1200), span=(80, 280), k=8, hollow=26)
    cloak = mesh(1900)
    # wound like a scarf about the shoulders and across the breast
    scarf = swags(on, [[(3262, 3046, 14), (3272, 3056, 26), (3292, 3068, 34), (3312, 3066, 34), (3332, 3056, 14)], [(3250, 3056, 16), (3264, 3074, 32), (3290, 3088, 42), (3316, 3084, 38), (3338, 3070, 14)], [(3244, 3070, 14), (3258, 3092, 26), (3288, 3104, 34), (3318, 3100, 32), (3340, 3086, 12)]], [.8, .7], seed=3, thick=17)
    # the lap of the cloak: from under his right arm over to the left hip, then its hanging end
    lap = swags(on, [[(3246, 3150, 14), (3262, 3166, 28), (3286, 3172, 36), (3308, 3158, 38), (3324, 3134, 30)], [(3244, 3176, 14), (3260, 3198, 32), (3284, 3204, 40), (3308, 3184, 42), (3326, 3150, 30)], [(3243, 3200, 12), (3258, 3226, 28), (3280, 3236, 36), (3304, 3216, 40), (3327, 3170, 28)]], [.8, .8], seed=5)
    fall = w.drape([[(3312, 3122, 124), (3310, 3170, 146), (3304, 3214, 148), (3298, 3258, 144)], [(3322, 3120, 114), (3322, 3170, 134), (3318, 3214, 136), (3314, 3262, 134)], [(3331, 3122, 88), (3334, 3170, 106), (3334, 3214, 106), (3332, 3264, 104)], [(3337, 3126, 48), (3343, 3170, 60), (3345, 3214, 58), (3345, 3262, 56)]], thick=15, n=10, k=7, see=p, seed=4, gains=[.5, .55, .5])
    right_s = sleeve([[p(3262, 3066, 60), p(3248, 3074, 90), p(3238, 3092, 60), p(3236, 3104, 0), p(3246, 3084, -40), p(3258, 3068, -30)], [p(3274, 3092, 118), p(3260, 3094, 134), p(3250, 3112, 112), p(3246, 3140, 60), p(3250, 3128, 20), p(3262, 3106, 40)], [p(3296, 3104, 150), p(3282, 3100, 164), p(3266, 3110, 156), p(3252, 3146, 122), p(3258, 3158, 92), p(3280, 3134, 104)]], [(.50, .48, 8), (.68, .66, 8)], [(.55, .30, 10), (.82, .66, 12)], thick=11)
    left_s = sleeve([[p(3322, 3062, 40), p(3336, 3070, 60), p(3344, 3088, 40), p(3345, 3098, -10), p(3338, 3080, -44), p(3326, 3066, -36)], [p(3328, 3086, 70), p(3344, 3082, 88), p(3354, 3096, 70), p(3354, 3122, 20), p(3346, 3118, -20), p(3334, 3100, 0)], [p(3336, 3096, 112), p(3350, 3086, 122), p(3361, 3096, 108), p(3360, 3134, 66), p(3352, 3142, 40), p(3340, 3118, 70)]], [(.3, .3, 8), (.55, .55, 8)], [(.6, .4, 8)], thick=11)
    right = other(p(3309, 3118, 176), (.9, -.2, .3), (.15, -.35, -.92), scale=1.04, limit=560)
    staff_ = (p(3362, 3330, 168), p(3359, 3040, 168))
    left = m.grasp(*staff_, .80, (.2, .2, .95), 1, scale=1.04, limit=560)
    arms_ = [e.forearm(right, p(3309, 3118, 176), (.9, -.2, .3), (.15, -.35, -.92), [p(3256, 3112, 80, 40), p(3276, 3114, 126, 37), p(3294, 3116, 156, 31)]), w.rod(p(3345, 3104, 20), p(3357, 3098, 136), [(40, 0), (29, 130)], 12)]
    feet = [m.foot((p(3281, 3320, 0)[0], 26, -4), -18, 1.), m.foot((p(3318, 3320, 14)[0], 26, 14), 24, 1.)]
    face = put(tall(w.kept('head-cruz-james-2', lambda: head(4600, 'long', 'full', end=-70, more=lambda: locks(-58, 38, ((0, 1.),), 7, 9.5, 5, 11))), 1.06), 1.06, p(3311, 3036, 50), 12, 4, 3)
    return [body, cloak, scarf, lap, fall, right_s, left_s, right, left, *arms_, *feet, face, base(p(3240, 3330, 0)[0], p(3346, 3330, 0)[0], -130, 170, 14)]


def peter():
    """Saint Peter on the upper north pier: bald, a round curly beard, the cloak over his shoulder and the great open book on his right hand."""
    L, p = PETER, places(PETER)
    s.reset([-420, -4, -260], [380, 1560, 310], 7)
    gown = ground(edges(L, [(3316, 1024, 1114, 112, 0), (3280, 1020, 1112, 116, 0), (3240, 1016, 1112, 120, 2), (3200, 1016, 1114, 122, 4), (3160, 1020, 1116, 120, 4), (3124, 1026, 1116, 114, 2), (3096, 1024, 1113, 110, 2), (3076, 1022, 1106, 102, 2), (3060, 1024, 1094, 88, 0), (3046, 1028, 1078, 66, -2)]))
    wrap(gown, pleats([(-150, -150), (-104, -104), (-68, -68), (-40, -40), (-14, -14), (12, 12), (38, 38), (66, 66), (100, 100), (140, 140)], lambda q: float(np.interp(q, [0, 640, 960], [26, 20, 6])), 0, 1000), k=7)
    cord([p(1034, 3078, -4, 54), p(1052, 3050, -12, 58), p(1094, 3074, -14, 56)], 40)
    cord([p(1052, 3058, -8, 56), p(1042, 3030, 12, 50)], 22)
    for x_, o_ in ((1042, -20), (1082, 10)):
        m.shoe(p(x_, 3320, 40)[0], 60, o_, 128)
    body = mesh(3700)
    on = lay(L, gown)
    s.reset([-420, -4, -260], [380, 1560, 310], 7)
    wrap(ground(edges(L, [(3312, 1010, 1120, 112, -36), (3240, 1010, 1120, 118, -34), (3160, 1014, 1122, 116, -30), (3100, 1018, 1120, 108, -26), (3072, 1020, 1108, 94, -22), (3050, 1026, 1084, 70, -18)])), pleats([(-168, -166), (-138, -142), (-108, -112), (108, 112), (138, 142), (166, 168)], lambda q: float(np.interp(q, [0, 700, 1150], [32, 24, 5])), 0, 1200), span=(80, 280), k=8, hollow=26)
    cloak = mesh(1900)
    # the cloak over his left shoulder, its folds over the raised forearm
    over = w.drape([[(1054, 3042, 76), (1062, 3076, 110), (1064, 3110, 130), (1070, 3140, 138)], [(1064, 3040, 66), (1080, 3080, 104), (1084, 3114, 128), (1086, 3142, 134)], [(1078, 3044, 40), (1100, 3086, 74), (1104, 3118, 98), (1104, 3146, 102)], [(1090, 3054, 6), (1116, 3096, 26), (1120, 3126, 44), (1120, 3158, 44)]], thick=17, n=11, k=7, see=p, seed=3, gains=[.6, .6, .5])
    front = w.drape([[(1046, 3050, 92), (1044, 3076, 110), (1043, 3100, 118), (1043, 3126, 118)], [(1036, 3052, 80), (1032, 3078, 88), (1031, 3104, 96), (1031, 3130, 94)], [(1028, 3058, 40), (1020, 3084, 42), (1018, 3110, 48), (1018, 3136, 44)]], thick=16, n=8, k=6, see=p, seed=2, gains=[.5, .5])
    # the great bow across the thighs
    bow = swags(on, [[(1022, 3166, 14), (1040, 3178, 26), (1066, 3182, 34), (1092, 3168, 34), (1114, 3146, 16)], [(1018, 3184, 14), (1036, 3208, 32), (1062, 3218, 40), (1092, 3200, 40), (1116, 3164, 16)], [(1015, 3206, 14), (1034, 3236, 30), (1060, 3248, 38), (1092, 3228, 38), (1117, 3186, 16)], [(1015, 3228, 10), (1036, 3258, 22), (1062, 3270, 28), (1092, 3254, 28), (1117, 3212, 12)]], [.8, .85, .7], seed=6)
    fall = w.drape([[(1100, 3148, 92), (1100, 3200, 104), (1100, 3256, 100), (1100, 3314, 100)], [(1110, 3150, 70), (1112, 3200, 78), (1112, 3256, 74), (1112, 3314, 76)], [(1118, 3152, 30), (1121, 3200, 36), (1121, 3256, 34), (1121, 3314, 34)]], thick=15, n=12, k=6, see=p, seed=8, gains=[.6, .6])
    # his right arm carries the book, the left lies on its edge
    right_s = cuffed(p(1026, 3118, -20), p(1021, 3162, 112), 60, 54)
    left_s = cuffed(p(1108, 3126, 10), p(1070, 3146, 146), 58, 54)
    right = other(p(1012, 3172, 168), (-.55, .12, .83), (.12, .98, .06), scale=1.05, pose='flat', limit=560)
    left = hand(p(1052, 3146, 186), (-.95, .1, .28), (-.1, -.2, -.97), scale=1.05, limit=560)
    arms_ = [e.forearm(right, p(1012, 3172, 168), (-.55, .12, .83), (.12, .98, .06), [p(1025, 3134, 10, 40), p(1023, 3150, 66, 37), p(1020, 3165, 118, 31)]),
             e.forearm(left, p(1052, 3146, 186), (-.95, .1, .28), (-.1, -.2, -.97), [p(1104, 3130, 40, 40), p(1088, 3140, 96, 36), p(1070, 3146, 146, 31)])]
    tome = m.block(p(1007, 3134, 186), [unit(np.array([.90, -.06, -.42])), unit(np.array([.06, .99, -.02])), unit(np.array([.42, 0, .90]))], (112, 150, 32), 5)
    leaves_ = m.block(np.array(p(1007, 3134, 186))+[-6, 0, 3], [unit(np.array([.90, -.06, -.42])), unit(np.array([.06, .99, -.02])), unit(np.array([.42, 0, .90]))], (114, 142, 23), 2)
    face = put(w.kept('head-cruz-peter-3', lambda: head(4600, 'none', 'full', more=old_curls)), 1.08, p(1036, 3040, 62), -26, 7, -3)
    return [body, cloak, over, front, bow, fall, right_s, left_s, right, left, *arms_, tome, leaves_, face, base(p(1012, 3328, 0)[0], p(1120, 3328, 0)[0], -130, 170, 14)]


def inner():
    """The apostle of the lower south pier beside the great arch. Head, right hand and what he held are nearly gone: made whole and plain."""
    L, p = INNER, places(INNER)
    s.reset([-420, -4, -250], [330, 1500, 300], 7)
    gown = ground(edges(L, [(4868, 3006, 3088, 112, 0), (4830, 3004, 3088, 114, 2), (4790, 3002, 3088, 116, 4), (4750, 3003, 3088, 114, 2), (4712, 3005, 3087, 108, 0), (4684, 3006, 3087, 106, -2), (4656, 3006, 3087, 100, -6), (4636, 3014, 3080, 84, -12), (4622, 3026, 3068, 60, -14)]))
    wrap(gown, pleats([(-150, -150), (-104, -104), (-68, -66), (-40, -34), (-14, -8), (12, 14), (38, 34), (66, 58), (100, 98), (140, 140)], lambda q: float(np.interp(q, [0, 640, 1000], [26, 19, 6])), 0, 1040), k=7)
    cord([p(3014, 4656, -14, 54), p(3046, 4628, -20, 58), p(3078, 4654, -14, 54)], 36)
    cord([p(3045, 4634, -14, 52), p(3036, 4608, 2, 48)], 18)
    for x_, o_ in ((3028, -16), (3064, 14)):
        m.shoe(p(x_, 4874, 40)[0], 58, o_, 122)
    crease(L, [(3044, 4618, 5), (3043, 4650, 8), (3042, 4690, 9)], -13)
    crease(L, [(3030, 4640, 6), (3026, 4670, 8), (3024, 4696, 8)], -9)
    body = mesh(3500)
    on = lay(L, gown)
    # the cloak: over the left arm, across the thighs, down behind
    s.reset([-420, -4, -250], [330, 1500, 300], 7)
    wrap(ground(edges(L, [(4868, 2998, 3098, 110, -36), (4790, 2996, 3098, 114, -34), (4720, 2998, 3096, 112, -30), (4670, 3000, 3092, 102, -28), (4640, 3010, 3082, 86, -28), (4624, 3024, 3070, 62, -26)])), pleats([(-168, -166), (-138, -142), (-108, -112), (108, 112), (138, 142), (166, 168)], lambda q: float(np.interp(q, [0, 700, 1100], [30, 22, 5])), 0, 1160), span=(80, 280), k=8, hollow=26)
    cloak = mesh(1700)
    lap = swags(on, [[(3006, 4722, 14), (3020, 4738, 28), (3040, 4742, 36), (3060, 4728, 40), (3074, 4706, 34)], [(3003, 4746, 14), (3018, 4768, 32), (3040, 4774, 40), (3062, 4756, 44), (3078, 4722, 34)], [(3002, 4770, 12), (3018, 4796, 28), (3040, 4804, 36), (3062, 4786, 42), (3080, 4742, 32)], [(3002, 4790, 9), (3018, 4814, 20), (3040, 4822, 28), (3063, 4812, 34), (3081, 4764, 28)]], [.8, .85, .7], seed=6)
    fall = w.drape([[(3070, 4694, 132), (3073, 4750, 150), (3072, 4810, 146), (3074, 4866, 142)], [(3080, 4690, 104), (3084, 4750, 118), (3084, 4810, 114), (3084, 4870, 112)], [(3089, 4694, 60), (3094, 4750, 66), (3095, 4810, 62), (3096, 4872, 62)], [(3091, 4700, 6), (3097, 4750, 10), (3098, 4810, 8), (3099, 4872, 10)]], thick=16, n=11, k=7, see=p, seed=4, gains=[.7, .7, .5])
    over = w.drape([[(3056, 4628, 66), (3058, 4660, 112), (3060, 4688, 132)], [(3068, 4630, 44), (3074, 4664, 88), (3076, 4690, 108)], [(3080, 4642, 6), (3089, 4672, 34), (3091, 4700, 44)]], thick=16, n=8, k=6, see=p, seed=3, gains=[.6, .5])
    right_s = cuffed(p(3006, 4682, -6), p(2994, 4706, 104), 56, 50)
    left_s = cuffed(p(3086, 4696, 10), p(3070, 4694, 126), 54, 48)
    staff_ = (p(2989, 4870, 146), p(2986, 4600, 146))
    right = m.grasp(*staff_, .61, (.2, .1, .97), -1, scale=1.02, limit=500, flip=True)
    left = hand(p(3052, 4692, 168), (-.85, .15, .5), (-.1, .5, -.86), scale=1.02, limit=500)
    arms_ = [w.rod(p(3004, 4688, 20), p(2992, 4704, 116), [(38, 0), (28, 118)], 12), e.forearm(left, p(3052, 4692, 168), (-.85, .15, .5), (-.1, .5, -.86), [p(3084, 4696, 40, 39), p(3076, 4695, 90, 35), p(3066, 4694, 132, 30)])]
    staff = w.rod(p(2989, 4870, 146), p(2986, 4600, 146), [(12, 0), (12, 1350), (4, 1354)], 8)
    face = put(w.kept('head-cruz-inner-1', lambda: head(3600, 'crop', 'full', more=lambda: locks(-50, 38, ((0, 1.),), 7, 9.5, 5, 3))), 1.0, p(3034, 4620, 48), -22, 10, -5)
    return [body, cloak, lap, fall, over, right_s, left_s, right, left, *arms_, staff, face, base(p(2998, 4878, 0)[0], p(3100, 4878, 0)[0], -130, 170, 14)]


def outer():
    """The outer apostle of the lower south pier, bald and bearded, the lap of his cloak falls in a point between bare legs; the staff's end is left."""
    L, p = OUTER, places(OUTER)
    s.reset([-330, -4, -250], [360, 1560, 300], 7)
    shins(p, [[(3354, 4800, 20, 66), (3353, 4826, 24, 52), (3352, 4850, 4, 41), (3352, 4862, -4, 33)], [(3386, 4796, 36, 66), (3387, 4824, 44, 52), (3389, 4848, 20, 41), (3390, 4862, 10, 33)]])
    gown = edges(L, [(4818, 3334, 3408, 112, 0), (4790, 3332, 3408, 116, 2), (4750, 3332, 3407, 116, 4), (4716, 3334, 3405, 110, 2), (4690, 3335, 3405, 106, 0), (4660, 3334, 3407, 104, -2), (4636, 3336, 3406, 96, -8), (4622, 3344, 3398, 78, -12), (4612, 3354, 3388, 58, -14)])
    lo = float(at(L, 3370, 4818, 60)[1])
    wrap(gown, pleats([(-150, -150), (-104, -104), (-68, -68), (-40, -40), (-14, -14), (12, 10), (38, 36), (66, 66), (100, 100), (140, 140)], lambda q: float(np.interp(q, [lo, 700, 950], [26, 20, 7])), lo-20, 1000), hem=smooth([(-180, lo), (-50, lo-6), (0, lo+14), (50, lo-4), (120, lo+16), (180, lo)]), k=7)
    cord([p(3344, 4640, -14, 54), p(3371, 4614, -20, 58), p(3398, 4636, -14, 54)], 36)
    cord([p(3372, 4622, -14, 52), p(3376, 4598, 4, 48)], 18)
    body = mesh(3300)
    on = lay(L, gown)
    s.reset([-330, -4, -250], [360, 1560, 300], 7)
    wrap(ground(edges(L, [(4862, 3326, 3416, 108, -36), (4790, 3324, 3416, 112, -34), (4720, 3326, 3414, 110, -30), (4660, 3328, 3411, 100, -28), (4630, 3340, 3402, 82, -28), (4614, 3352, 3390, 60, -26)])), pleats([(-168, -166), (-138, -142), (-108, -112), (108, 112), (138, 142), (166, 168)], lambda q: float(np.interp(q, [0, 700, 1100], [30, 22, 5])), 0, 1200), span=(80, 280), k=8, hollow=26)
    cloak = mesh(1700)
    lap = swags(on, [[(3336, 4696, 14), (3350, 4708, 28), (3368, 4712, 36), (3386, 4704, 36), (3402, 4692, 18)], [(3334, 4718, 14), (3348, 4736, 32), (3368, 4744, 40), (3388, 4732, 40), (3404, 4710, 18)], [(3334, 4738, 12), (3349, 4766, 30), (3370, 4782, 38), (3389, 4762, 38), (3405, 4730, 16)], [(3335, 4756, 9), (3352, 4794, 22), (3371, 4818, 30), (3389, 4792, 30), (3405, 4750, 13)]], [.8, .85, .7], seed=8)
    fall = w.drape([[(3394, 4690, 104), (3398, 4730, 124), (3398, 4780, 118), (3396, 4826, 110)], [(3403, 4690, 80), (3408, 4730, 92), (3410, 4780, 86), (3407, 4832, 80)], [(3410, 4694, 36), (3416, 4730, 42), (3418, 4780, 38), (3416, 4830, 36)]], thick=15, n=9, k=7, see=p, seed=4, gains=[.6, .6])
    front = [w.drape([[(3362, 4618, 66), (3358, 4648, 112), (3357, 4680, 120)], [(3352, 4618, 46), (3344, 4650, 90), (3343, 4682, 98)], [(3344, 4626, 8), (3333, 4656, 38), (3332, 4690, 40)]], thick=15, n=8, k=6, see=p, seed=3, gains=[.55, .5]),
             w.drape([[(3382, 4618, 66), (3385, 4648, 112), (3386, 4680, 120)], [(3391, 4618, 46), (3398, 4650, 90), (3399, 4682, 98)], [(3398, 4626, 8), (3408, 4656, 38), (3410, 4690, 40)]], thick=15, n=8, k=6, see=p, seed=5, gains=[.55, .5])]
    right_s = cuffed(p(3332, 4686, -6), p(3340, 4706, 112), 54, 46)
    left_s = cuffed(p(3408, 4680, -6), p(3405, 4696, 104), 54, 46)
    right = other(p(3352, 4706, 158), (.72, .1, .68), (.05, .6, -.8), scale=1.02, limit=500)
    staff_ = (p(3404, 4866, 148), p(3402, 4590, 148))
    left = m.grasp(*staff_, .62, (-.1, .1, .98), 1, scale=1.02, limit=500)
    arms_ = [e.forearm(right, p(3352, 4706, 158), (.72, .1, .68), (.05, .6, -.8), [p(3332, 4690, 20, 39), p(3336, 4698, 70, 35), p(3342, 4704, 118, 30)]), w.rod(p(3408, 4684, 10), p(3405, 4695, 116), [(38, 0), (28, 118)], 12)]
    staff = w.rod(*staff_, [(12, 0), (12, 1380), (4, 1384)], 8)
    feet = [m.foot((p(3352, 4866, 0)[0], 26, -4), -16, .98), m.foot((p(3390, 4866, 10)[0], 26, 10), 18, .98)]
    face = put(w.kept('head-cruz-outer-2', lambda: head(3600, 'none', 'full', more=old_curls)), 1.0, p(3376, 4612, 50), -12, 8, -2)
    return [body, cloak, lap, fall, *front, right_s, left_s, right, left, *arms_, staff, *feet, face, base(p(3328, 4870, 0)[0], p(3416, 4870, 0)[0], -130, 170, 14)]


# ---- the angels on the arch of the gate, 1858-61 ----
# The photograph of 2017 looks at them from the left and below; its depth here is set by eight points of the straight one of 2026.
ANGEL_LEFT = sight('angel-left', NICHES, (-1.201, 6.538, 3.6))
ANGEL_RIGHT = sight('angel-right', NICHES, (1.34, 6.538, 3.6))


def bare_arm(middle, along, up, rows, scale=1.2, flip=False, limit=1300, pose='hold'):
    """A hand and its bare arm in one piece, so that no joint shows at the wrist. rows: from the shoulder to above the wrist, x, y, z, r."""
    turn = np.array([-1., 1, 1]) if flip else np.ones(3)
    mid, d, n = np.array(middle, float)*turn, unit(np.array(along, float)*turn), np.array(up, float)*turn
    n = unit(n-d*(n@d))
    f_ = np.array([d, np.cross(d, n), n])
    own = [(*(f_@(np.array(u[:3], float)*turn-mid)/scale), u[3]/scale) for u in rows]
    line_ = np.array([*own, (-62, 0, 0, 27), (-34, 0, 0, 22)])
    lo, hi = (line_[:, :3]-line_[:, 3:]).min(0)-14, (line_[:, :3]+line_[:, 3:]).max(0)+14
    s.reset(list(np.minimum(lo, [-90, -90, -100])), list(np.maximum(hi, [150, 90, 100])), 3.2)
    for q_, r_ in m.PALM:
        oval(q_, r_, 16)
    fingers, thumb = m.FLEX[pose]
    for g_ in fingers:
        cord(spline(g_, 4), 3.5)
    cord(spline(thumb, 4), 7)
    cord(spline([tuple(map(float, u)) for u in line_], 6), 16)
    v, f = mesh(limit)
    v = (v@f_*scale+mid)*turn
    return v, f if np.linalg.det(f_)*turn[0] > 0 else f[:, ::-1]


def wreath():
    """Two rows of laurel leaves that lie along the hair, their tips to the back and a little up."""
    for q in (-1, 1):
        for row in (0, 1):
            for o in range(6, 168, 23):
                t, u = np.radians(q*(o+11*row)), np.radians(q*(o+11*row+27))
                y = 188-22*(o/170)+row*19-4
                k = 1-.1*row
                cord(spline([(80*k*np.sin(t), y, -12+101*k*np.cos(t), 7), (91*k*np.sin(.55*t+.45*u), y+9, -12+113*k*np.cos(.55*t+.45*u), 13), (93*k*np.sin(u), y+20, -12+113*k*np.cos(u), 4)], 4), 3)
    for q in (-1, 1):  # the locks beside the brow, drawn back
        for y, x, z in ((166, 30, 86), (150, 52, 72), (132, 66, 52)):
            cord(spline([(q*x*.6, y+14, z+12, 8), (q*x, y+4, z+4, 11), (q*(x+16), y-10, z-24, 11), (q*(x+22), y-6, z-56, 8)], 4), 6)


def pinion(top, tip, wide, lift, bow=0., face=1):
    """One feather: narrow at its quill, round at its end, a ridge along the shaft. lift: how far over the plate; face: 1 to the front, -1 behind."""
    a_, b_ = np.array(top, float), np.array(tip, float)
    d = b_-a_
    side = unit(np.cross(d, [0, 0, 1.]))
    rows = []
    for t, k in ((0, .55), (.2, .8), (.5, 1.), (.84, .88), (.96, .5), (1., .12)):
        c = a_+d*t+side*bow*np.sin(np.pi*t)+np.array([0, 0, face*(lift+10*np.sin(np.pi*t))])
        rows.append([c-side*wide*k-[0, 0, 5*face], c, c+side*wide*k-[0, 0, 5*face]])
    return a.leaf(np.array(rows), 8)


def wing(q):
    """A folded wing behind the shoulder: a rolled edge that bends over at the top, short feathers, then two rows of long ones. q: its side."""
    edge = spline([(q*95, 1250, -96, 20), (q*150, 1420, -118, 25), (q*250, 1535, -140, 27), (q*370, 1545, -162, 27), (q*462, 1450, -180, 25), (q*492, 1290, -186, 21), (q*496, 1130, -186, 14)], 6)
    n = len(edge)
    on = lambda t: np.array([np.interp(t*(n-1), np.arange(n), edge[:, i]) for i in range(3)])
    out = []
    v = []
    for t in np.linspace(0, 1, 13):
        c = on(t)
        end = np.array([q*np.interp(t, [0, .5, 1], [150, 330, 480]), np.interp(t, [0, .3, .6, 1], [1000, 900, 840, 800]), -150-30*t])
        v.append([c+(end-c)*k for k in (0, .33, .66, 1)])
    out.append(a.leaf(np.array(v)[:, ::q], 14))
    for t, x, y in ((.46, 236, 800), (.55, 286, 745), (.64, 334, 690), (.73, 380, 640), (.82, 424, 600), (.91, 462, 585), (1., 494, 610)):
        c = on(t)
        out.append(pinion(c+(np.array([q*x, y, -176])-c)*.35, (q*x, y, -180), 33, 4, q*8))
    for i, t in enumerate(np.linspace(.12, .98, 8)):
        c = on(t)
        end = np.array([q*np.interp(t, [0, .5, 1], [165, 330, 486]), np.interp(t, [0, .4, 1], [1010, 940, 900])+8*(i % 2), -160])
        out += [pinion(c+(end-c)*.2, end, 31, 18, q*5, o) for o in (1, -1)]
    for i, t in enumerate(np.linspace(.1, .95, 8)):
        c = on(t)
        end = np.array([q*np.interp(t, [0, .5, 1], [160, 320, 480]), np.interp(t, [0, .4, 1], [1150, 1190, 1120])+10*(i % 2), -150])
        out += [pinion(c+(end-c)*.05, end, 29, 32, q*4, o) for o in (1, -1)]
    s.reset([min(q*70, q*540)-20, 1080, -260], [max(q*70, q*540)+20, 1600, -40], 7)
    cord(edge, 8)
    out.append(mesh(420, 1))
    return out


def angel(k):
    """An angel sits on the arch, one knee up, the other leg along the moulding; one hand holds the trumpet, the other the scroll of the shield.
    k: -1 on the viewer's left, 1 on the right. Both are told in the pixels of the left one, the right one is turned over at the end."""
    p0 = places(ANGEL_LEFT if k < 0 else ANGEL_RIGHT)

    def q(x, y, z, *r_):
        if k < 0:
            return p0(x, y, z, *r_)
        t = p0(2192-x, y+float(np.interp(y, [690, 815, 955, 1000, 1205], [-5, -7, 3, 10, 20])), z, *r_)
        return (-t[0], *t[1:])

    def sections(rows):
        out = []
        for y, l, r_, d, z in rows:
            u, v = q(l, y, z), q(r_, y, z)
            out.append(((u[1]+v[1])/2, (u[0]+v[0])/2, z, (v[0]-u[0])/2, d))
        return sorted(out)
    low = float(q(602, 957, 0)[1])
    s.reset([-420, 520, -240], [420, 1560, 300], 7)
    gown = sections([(1060, 532, 690, 150, 0), (1030, 536, 688, 152, 8), (1000, 546, 678, 146, 10), (975, 553, 664, 130, 6), (957, 558, 651, 114, 0), (940, 554, 656, 124, 4), (915, 549, 668, 134, 6), (890, 546, 680, 134, 2), (868, 551, 688, 122, -4), (850, 566, 686, 100, -10), (836, 588, 670, 74, -14)])
    wrap(gown, pleats([(-150, -150), (-104, -90), (-70, -56), (-42, -32), (-18, -13), (6, 4), (30, 22), (56, 44), (90, 80), (140, 140)], lambda y: float(np.interp(y, [low-280, low-60, low-6, low+6, low+70, low+300], [24, 20, 5, 5, 14, 3])), low-280, low+320, .7), k=7)
    cord([q(548, 872, -10, 58), q(618, 838, -16, 62), q(694, 866, -10, 58)], 42)
    cord([q(620, 850, -14, 62), q(611, 806, 6, 56)], 22)
    cord([q(554, 956, 16, 13), q(574, 960, 98, 14), q(602, 961, 120, 14), q(632, 959, 106, 14), q(655, 955, 16, 13)], 5)
    body = mesh(2700)
    # the gown is open to the waist: its two edges and the folds beside them come from the shoulders together at the girdle
    over = relief.shadow(body)
    flat = lambda rows: [[q(x, y, 70)[:2] for x, y in g_] for g_ in rows]
    open_r = w.drape(relief.lay(flat([[(586, 836), (594, 872), (605, 912), (611, 948)], [(570, 838), (577, 878), (592, 920), (606, 950)], [(556, 846), (561, 888), (577, 928), (600, 954)], [(546, 862), (549, 900), (562, 936), (588, 958)]]), over, 20, .6), see=lambda *u: u, thick=13, n=10, k=4, deep=.34, cap=20, seed=2, gains=[.9, .6, .8], drawn=.02)
    open_l = w.drape(relief.lay(flat([[(646, 835), (637, 872), (623, 912), (613, 948)], [(662, 838), (652, 878), (635, 920), (618, 950)], [(676, 846), (669, 888), (650, 928), (624, 954)], [(686, 862), (681, 900), (664, 936), (636, 958)]]), over, 20, .6), see=lambda *u: u, thick=13, n=10, k=4, deep=.34, cap=20, seed=5, gains=[.9, .7, .8], drawn=.02)
    s.reset([-200, 1180, -120], [330, 1620, 260], 5)
    for side_, wide_ in ((0, 1.), (7, .8)):  # a long lock from behind the ear over the shoulder
        for g_ in relief.lay([[(*q(x+side_, y, 40)[:2], *z_) for x, y, *z_ in ((634, 792, -34), (646, 810, 6), (662, 832, 40), (668, 852), (665, 870), (678, 890))]], over, 9, .8):
            cord([(*u, wide_*float(np.interp(t_, [0, .5, 1], [15, 14, 6]))) for t_, u in zip(np.linspace(0, 1, len(g_)), g_)], 5)
    for g_ in relief.lay(flat([[(597, 861), (612, 866), (631, 861)]]), over, 2, .8):  # the hem of the shirt
        cord([(*u, 6) for u in g_], 4)
    lock = mesh(420)
    # hips, thighs and shins under the skirt; it lies on the stone behind and below
    shin = [(690, 1110, 292, 74), (684, 1176, 270, 58)] if k < 0 else [(664, 1110, 292, 74), (606, 1180, 268, 58)]
    s.reset([-640, -40, -240], [480, 1040, 460], 8)
    oval(q(610, 1030, 0), (188, 150, 164), 40)
    oval(q(596, 1130, -40), (170, 190, 120), 70)
    cord([q(570, 1040, 30, 120), q(520, 1088, 190, 98)], 50)
    cord([q(520, 1088, 190, 96), q(452, 1180, 130, 86), q(385, 1262, 70, 58)], 50)
    cord([q(660, 1040, 40, 114), q(694, 1022, 292, 84)], 50)
    cord([q(694, 1024, 292, 82), *[q(*u) for u in shin]], 40)
    cord([q(600, 1090, 110, 120), q(586, 1200, 130, 110)], 60)
    cord([q(690, 1130, 60, 100), q(560, 1240, 100, 95), q(420, 1290, 50, 74)], 60)
    # the skirt goes round both legs down to the stone; the folds in front are laid over it
    wrap(sections([(1270, 372, 712, 176, -20), (1230, 396, 730, 206, 0), (1180, 430, 744, 226, 22), (1130, 462, 752, 236, 36), (1080, 496, 746, 226, 34), (1040, 520, 722, 192, 16), (1000, 544, 684, 150, 2), (984, 552, 670, 128, 0)]),
         pleats([(-168, -166), (-140, -146), (-112, -122), (-84, -96), (-58, -70), (58, 66), (84, 92), (112, 118), (140, 142), (168, 170)], lambda y: float(np.interp(y, [500, 800, 1000], [26, 20, 5])), 180, 1040), k=16, hollow=40)
    lap_ = mesh(2700)
    dx = 0 if k < 0 else -60  # the shin of the right one slants to the middle
    f_ = lambda x, y, z: (x+dx*np.interp(y, [1000, 1200], [0, 1]), y, z)
    skirt = w.drape([[f_(636, 1012, 150), f_(630, 1040, 250), f_(616, 1110, 290), f_(604, 1180, 280), f_(592, 1228, 262)], [f_(654, 1002, 170), f_(664, 1002, 312), f_(650, 1070, 392), f_(638, 1150, 376), f_(632, 1200, 350)], [f_(676, 996, 180), f_(692, 990, 330), f_(692, 1060, 406), f_(686, 1130, 392), f_(680, 1174, 366)],
                     [f_(700, 1000, 170), f_(722, 998, 306), f_(732, 1064, 370), f_(732, 1130, 348), f_(724, 1168, 322)], [f_(708, 1012, 120), f_(742, 1018, 210), f_(764, 1080, 264), f_(772, 1130, 246), f_(772, 1172, 230)], [f_(706, 1014, 40), f_(744, 1030, 70), f_(766, 1090, 100), f_(772, 1140, 90), f_(770, 1186, 76)]], thick=17, n=14, k=6, see=q, seed=3, gains=[.9, .8, .8, .9, .7])
    train = w.drape([[(546, 1022, 20), (498, 1076, 60), (444, 1156, 40), (384, 1234, 0), (344, 1270, -20)], [(552, 1020, 120), (512, 1062, 236), (462, 1140, 226), (398, 1226, 160), (352, 1272, 126)], [(584, 1024, 170), (552, 1080, 296), (512, 1170, 270), (458, 1244, 226), (414, 1284, 196)], [(612, 1030, 200), (592, 1094, 310), (562, 1184, 296), (518, 1248, 260), (478, 1290, 230)], [(636, 1040, 216), (620, 1106, 290), (600, 1186, 286), (578, 1236, 262), (548, 1280, 236)]],
                    thick=18, n=13, k=6, see=q, seed=6, gains=[.8, .9, .8, .7])
    # the arm with the trumpet is bent up: the wide sleeve has slid to the elbow and hangs from it in rings
    c = lambda *u: [q(*g) for g in u]

    def b_(*u, far=0.):  # the elbow of the right one is a little lower and further out
        o = [0. if k < 0 else float(ease((572-g[0])/95)) for g in u]
        return [q(g[0]-15*t-26*far*t*t, g[1]+22*t+6*far*t, g[2]+20*far*t) for g, t in zip(u, o)]
    s_r = sleeve([b_((570, 834, -16), (577, 862, 64), (580, 902, 80), (580, 942, 56), (568, 946, 6), (558, 920, -44), (556, 880, -60), (562, 846, -44), far=0),
                  b_((546, 837, 40), (558, 862, 118), (563, 905, 138), (562, 956, 124), (548, 964, 62), (532, 936, 10), (530, 886, -16), (538, 848, 8), far=0.1),
                  b_((522, 842, 112), (536, 862, 190), (546, 906, 212), (544, 964, 186), (524, 974, 130), (503, 950, 70), (503, 895, 50), (511, 855, 76), far=0.3),
                  b_((496, 846, 174), (516, 864, 254), (525, 900, 276), (519, 946, 246), (495, 950, 190), (472, 930, 136), (470, 890, 116), (481, 858, 138), far=0.65),
                  b_((470, 850, 232), (492, 860, 292), (505, 882, 314), (495, 909, 300), (468, 925, 262), (445, 925, 206), (436, 900, 178), (447, 867, 190), far=1)],
                 [], [(.22, .2, 15), (.4, .38, 19), (.58, .56, 20), (.75, .74, 17)], deep=(.5, 1.), thick=14, n=30, steps=24, inside=.3, even=.5)
    s_l = sleeve([c((672, 836, -12), (668, 866, 66), (666, 905, 84), (668, 942, 62), (676, 944, 2), (684, 916, -50), (686, 875, -66), (680, 847, -50)),
                  c((702, 836, 20), (700, 862, 96), (695, 910, 118), (694, 958, 98), (706, 962, 30), (716, 926, -22), (716, 880, -40), (710, 849, -22)),
                  c((740, 826, 62), (739, 854, 132), (726, 910, 154), (716, 960, 130), (731, 964, 74), (748, 930, 20), (751, 880, 0), (747, 848, 14)),
                  c((782, 817, 112), (791, 844, 172), (781, 892, 190), (751, 940, 172), (733, 954, 132), (757, 930, 74), (783, 880, 46), (789, 838, 56))],
                 [], [(.24, .2, 15), (.46, .4, 19), (.68, .6, 19), (.86, .8, 13)], deep=(.5, 1.), thick=14, n=30, steps=21, inside=.3, even=.5)
    lips, bell = (np.array(u, float) for u in TRUMPET[k])
    mid = lips+(bell-lips)*.5
    elbow = np.array(b_((470, 899, 226))[0])
    way_ = unit(bell-lips)
    d_ = unit(mid-elbow)
    d_ = unit(d_-way_*(d_@way_))
    up_ = -np.cross(way_, d_)
    palm = mid-(d_*50+up_*29)*1.2
    wrist = palm-d_*80
    near_ = lambda t_, r_: (*(elbow+(wrist-elbow)*t_), r_)
    right = bare_arm(palm, d_, up_, [(*b_((548, 866, 40))[0], 64), (*b_((512, 886, 130))[0], 68), (*elbow, 68), near_(.24, 67), near_(.55, 55), near_(.85, 40)], flip=True, limit=1150)
    left = bare_arm(q(836, 808, 150), (.74, .6, .3), (.1, -.5, .86), [q(706, 872, 20, 48), q(746, 880, 64, 48), q(780, 864, 106, 48), q(806, 838, 128, 40)], limit=900)
    feet = [m.foot((q(shin[1][0]-2, 1207, 220)[0], q(682, 1207, 220)[1], 216), -6, 1.3), m.foot((-470, 84, 70), -68, 1.3)]
    face = put(w.kept('head-cruz-angel-5', lambda: head(3000, 'back', None, more=wreath)), 1.2, q(597 if k < 0 else 621, 813, 78), -24, 3, 3)
    parts = [body, open_r, open_l, lock, lap_, skirt, train, s_r, s_l, right, left, *feet, face, *wing(-1), *wing(1)]
    return parts if k < 0 else [m.mirror(u) for u in parts]


TRUMPET = {-1: ((-30, 1478, 200), (-740, 1240, 830)), 1: ((-33, 1462, 200), (-800, 1200, 880))}  # lips and bell; of the right one turned over
angel_left, angel_right = lambda: angel(-1), lambda: angel(1)
FIGURES = {'david': david, 'virgin': virgin, 'virgin-hands': virgin_hands, 'prophet': prophet, 'gregory': gregory, 'ambrose': ambrose, 'jerome': jerome, 'augustine': augustine, 'james': james, 'peter': peter, 'inner': inner, 'outer': outer, 'angel-left': angel_left, 'angel-right': angel_right}
CAST = [*FIGURES]


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    parts = [thin(q, .8 if 2900 < len(q[1]) < 3100 and name.startswith('angel') else .5 if name.startswith('angel') else .62) for q in FIGURES[name]()]  # the heads of the angels stay whole
    print([len(q[1]) for q in parts])
    v, f = m.closed(*s.join(parts))
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), v.min(0).round(), v.max(0).round())


def thin(part, keep=.62, least=1300):
    """Fewer triangles for the big parts where they are plain. Feathers, strings, hands and sticks stay as they are."""
    v, f = part
    limit = max(least, int(len(f)*keep))
    if len(f) <= least:
        return part
    u, g = v*.01, f.astype('i')
    for agg in (2.5, 5, 7.5):
        if len(g) > limit*1.02:
            u, g = s.simplify(u.astype('f'), g, target_count=limit, agg=agg)
    edge = np.vstack([g[:, [0, 1]], g[:, [1, 2]], g[:, [2, 0]]]).astype('i8')*[len(u), 1]
    torn = np.setdiff1d(edge.sum(1), (edge//[len(u), 1]*[1, len(u)]).sum(1)).size
    return (u*100., g) if not torn else part


def write():
    """One near mesh for each part."""
    data = ''
    for name in CAST:
        d = np.load(KEEP/(name+'.npz'))
        assert len(d['f']) <= 32767 and len(d['v']) <= 32767 and np.isfinite(d['v']).all(), (name, len(d['f']), len(d['v']))
        data += f"  '{name}': '{s.pack(d['v'], d['f'])}',\n"
    Path('lib/town/monuments/cruzCast.ts').write_text('// Generated by scripts/town/santa-cruz-front.py. One near mesh for each figure.\nexport const cruzCast: Record<string, string> = {\n'+data+'};\n', encoding='utf8')


if __name__ == '__main__':
    for q in sys.argv[1:]:
        if q in FIGURES:
            make(q)
    if 'write' in sys.argv:
        write()
