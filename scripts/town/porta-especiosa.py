"""The figures of Porta Especiosa, Sé Velha (João de Ruão, 1530s), in mm from the soles, +Z to the front of each figure, +X to the
viewer's right. Run python scripts/town/porta-especiosa.py NAME... write

Read through the cameras of the photographs of 2019 and 2026, see dossiers/especiosa-sculpture.md. Folds are made sense of simply.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

m = import_module('portal-figures')
low = import_module('bas-relief')
w = import_module('via-latina')
s, j, a, LOOK = m.s, m.j, m.a, m.LOOK
rod = w.rod
oval, cord, spline, unit, ease, crease, draw = m.oval, m.cord, m.spline, m.unit, m.ease, m.crease, m.draw
at, edges, pleats, wrap, line, smooth, mesh, head, put = m.at, m.edges, m.pleats, m.wrap, m.line, m.smooth, m.mesh, m.head, m.put
hand, other, heel, block, book, places = m.hand, m.other, m.heel, m.block, m.book, m.places
KEEP = Path('output/especiosa')
w.KEEP = KEEP


def turned(p, q, r):
    c, n, e, k, g, h = np.cos(p), np.sin(p), np.cos(q), np.sin(q), np.cos(r), np.sin(r)
    return np.array([[c, 0, n], [0, 1, 0], [-n, 0, c]])@np.array([[1, 0, 0], [0, e, -k], [0, k, e]])@np.array([[g, -h, 0], [h, g, 0], [0, 0, 1]])


def niche(pose, focal, mid, feet, yaw):
    """A photograph seen by a statue that has turned by yaw degrees in its niche. pose: eye in metres before the niche, three turns."""
    r = turned(-np.radians(yaw), 0, 0)
    return ((r@(np.array(pose[:3])-feet)*1000).tolist(), focal, mid, (r@turned(*pose[3:])).T.tolist())


FOCAL = 25.7/13.2*5472  # Daderot, 2019, RX100 III at 25.7 mm
EAST = (6.6, -2.39, 8.35, .6877, .3037, 0)
WEST = (-8.08, -3.48, 9.54, -.7069, .3142, .0035)


def ribbon(upper, lower, see, thick=12, n=40):
    """A scroll between two lines of the photograph: x, y and depth."""
    rows = []
    for q in (upper, lower):
        g = spline([see(*u) for u in q], 8)
        t = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(g, axis=0), axis=1))])
        rows.append(np.stack([np.interp(np.linspace(0, t[-1], n), t, c) for c in g.T], 1))
    up, low = rows
    return a.leaf(np.stack([low, low*.67+up*.33, low*.33+up*.67, up]), thick, True)


def flap(see, line_, r, tip=.55):
    """A hanging strip of fleece: its middle line, x, y, depth, and half width in mm."""
    g = spline([see(*q) for q in line_], 6)
    k = np.linspace(0, 1, len(g))
    return [(*q, r*(1-(1-tip)*ease((t-.55)/.45))) for q, t in zip(g, k)]


def beard_curls(rows=6, wide=66, low=-34, top=38, r=10.5, seed=3):
    """A short beard in rows of round locks, each drilled once."""
    rng = np.random.default_rng(seed)
    for i in range(rows):
        y = low+(top-low)*i/max(rows-1, 1)
        n = 5+i % 2
        for u in np.linspace(-wide, wide, n):
            if abs(u) < 34 and y > 12:
                continue
            d = unit(np.array([np.sin(np.radians(u)), -.3 if i == 0 else -.05, np.cos(np.radians(u))]))
            q = w.surface(np.array([0, y+4, 5]), d)
            if q is None:
                continue
            x_, y_ = unit(np.cross([0, 1, .1], d)), np.array([0, 1., 0])
            turn = rng.uniform(-.5, .5)
            cord([(*(q+(x_*np.cos(o+turn)*np.sign(u+.1)+y_*np.sin(o+turn))*r*(1-.09*j)+d*(1+.7*j)), r*.5) for j, o in enumerate(np.linspace(1.6, 6.6, 7))], 3)


def moustache():
    """It parts under the nose and droops past the corners of the mouth."""
    for q in (-1, 1):
        cord(spline([(q*2, 73, 92, 5), (q*13, 71, 91, 7.5), (q*27, 60, 84, 7.5), (q*39, 45, 72, 6), (q*48, 30, 60, 3)], 5), 3)
    oval([0, 50, 86], (15, 6.5, 9), 4)
    cord([(-15, 57.5, 90, 2.6), (0, 57, 97, 3.4), (15, 57.5, 90, 2.6)], 2, True)


def bent(rows, k):
    """An arm: soft where it leaves the body, clean towards the hand."""
    g = spline(rows, 6)
    n = int(len(g)*.55)
    cord(g[:n+1], k)
    cord(g[n:], 4)


def forearm(part, middle, along, up, rows, folds_=0., turned_=False):
    """The last length of an arm: from the round rows x, y, z, r into the very section where the hand was cut off.
    folds_: how much a tight sleeve gathers at the wrist. turned_: the hand is bent back at the wrist, the arm meets its heel from the side."""
    v, mid = part[0], np.array(middle, float)
    d = unit(np.array(along, float))
    n = unit(np.array(up, float)-d*(np.array(up, float)@d))
    b = np.cross(d, n)
    e = v-mid
    t_ = e@d
    t0, k0 = t_.min(), np.ptp(t_)/190
    ring_ = e[(t_ > t0+12*k0) & (t_ < t0+30*k0)]  # behind its rounded end
    (b0, b1), (n0, n1) = ((ring_@c).min() for c in (b, -b)), ((ring_@c).min() for c in (n, -n))
    cut = mid+b*(b0-b1)/2+n*(n0-n1)/2
    hb, hn = -(b0+b1)/2, -(n0+n1)/2
    ends = [(*(cut+d*(t0+20*k0)), hb*1.05), (*(cut+d*(t0+46*k0)), hb*.9)] if turned_ else [(*(cut+d*(t0-8)), hb), (*(cut+d*(t0+24*k0)), hb)]
    g = spline([*rows, *ends], 6)
    way = np.gradient(g[:, :3], axis=0)
    way /= np.linalg.norm(way, axis=1)[:, None]
    far = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(g[:, :3], axis=0), axis=1))])
    left_ = far[-1]-far  # to the end inside the hand
    k_ = 1-ease((left_-30)/60)
    o = np.linspace(0, 2*np.pi, 17)[:-1]
    out = []
    side = b
    for q, w_, u, l in list(zip(g, way, k_, left_))[::-1]:  # the frame is carried back from the hand
        side = unit(side-w_*(side@w_))
        rise = np.cross(side, w_)
        full = 1+folds_*(l > 30)*(.7+.3*np.sin(l/2.6))
        if not folds_:
            full *= 1-.3*float(ease((20-l)/20))  # a bare arm sinks into the hand
        rb, rn = (q[3]+(h_*.97-q[3])*u for h_ in (hb, hn))
        out.append(q[:3]+(side*(np.cos(o)*rb)[:, None]+rise*(np.sin(o)*rn)[:, None])*full)
    v2 = np.concatenate(out)
    m_ = len(o)
    f2 = np.array([q for i in range(len(out)-1) for j_ in range(m_) for q in ((i*m_+j_, i*m_+(j_+1) % m_, (i+1)*m_+j_), (i*m_+(j_+1) % m_, (i+1)*m_+(j_+1) % m_, (i+1)*m_+j_))])
    c = v2[f2]
    axis = np.repeat(g[:-1, :3], 2*m_, 0)
    if (np.cross(c[:, 1]-c[:, 0], c[:, 2]-c[:, 0])*(c.mean(1)-axis)).sum() < 0:
        f2 = f2[:, ::-1]
    return v2, f2


def rope(rows, sides=12, step=5):
    """A soft roll of cloth along a line: x, y, z, r; its ends close."""
    g = spline(rows, step)
    way = np.gradient(g[:, :3], axis=0)
    way /= np.linalg.norm(way, axis=1)[:, None]
    o = np.linspace(0, 2*np.pi, sides+1)[:-1]
    side, out = unit(np.cross([0, 1, 0], way[0])), []
    for q, t_ in zip(g, way):
        side = unit(side-t_*(side@t_))
        out.append(q[:3]+(side*np.cos(o)[:, None]+np.cross(t_, side)*np.sin(o)[:, None])*q[3])
    n_ = len(out)
    v = np.concatenate([*out, [g[0, :3]-way[0]*g[0, 3]*.6], [g[-1, :3]+way[-1]*g[-1, 3]*.6]])
    f = [q for i in range(n_-1) for j_ in range(sides) for q in ((i*sides+j_, i*sides+(j_+1) % sides, (i+1)*sides+j_), (i*sides+(j_+1) % sides, (i+1)*sides+(j_+1) % sides, (i+1)*sides+j_))]
    f += [q for j_ in range(sides) for q in (((j_+1) % sides, j_, n_*sides), ((n_-1)*sides+j_, (n_-1)*sides+(j_+1) % sides, n_*sides+1))]
    f = np.array(f)
    c = v[f]
    mid_ = np.repeat(g[:-1, :3], 2*sides, 0)
    if (np.cross(c[:len(mid_), 1]-c[:len(mid_), 0], c[:len(mid_), 2]-c[:len(mid_), 0])*(c[:len(mid_)].mean(1)-mid_)).sum() < 0:
        f = f[:, ::-1]
    return v, f


def long_curls():
    oval([0, -14, 54], (42, 50, 32), 18)
    oval([0, -46, 52], (30, 30, 24), 16)
    beard_curls(8, 54, -66, 22, 9.5, 3)
    moustache()


# ---- John the Baptist, on the east flank ----
LOOK['john'] = niche(EAST, FOCAL, (1824, 2736), np.array([-.02, .025, -.15]), 39.4)
JOHN = ('john', 0, 0, 1)


def john():
    """He shows the lamb on an open book. A fleece girt round the hips, a mantle open over the bare breast, AGNVS DEI on the scroll."""
    L, p = JOHN, places(JOHN)
    s.reset([-420, -4, -330], [420, 1990, 330], 7)
    # the bare trunk
    s.section([(y, x, d0, wd, d) for y, x, d0, wd, d in edges(L, [
        (2720, 1900, 2170, 128, 4), (2620, 1908, 2140, 118, 6), (2520, 1905, 2128, 112, 10), (2430, 1898, 2120, 114, 10), (2340, 1888, 2124, 122, 8),
        (2260, 1874, 2140, 126, 2), (2190, 1866, 2158, 118, -8), (2140, 1872, 2160, 92, -18), (2105, 1910, 2100, 66, -20)])], 1, 12)
    cord([p(1975, 2140, -24, 72), p(1968, 2080, -6, 64), p(1964, 2010, 0, 60)], 30)
    cord([p(1880, 2150, -40, 50), p(1968, 2104, -30, 66), p(2130, 2140, -40, 54)], 40)  # the slope from the neck to the shoulders
    for x_ in (1950, 2066):
        oval(p(x_, 2236, 78), (74, 54, 40), 30)
    crease(L, [(1968, 2160, 18), (1974, 2260, 18), (1972, 2350, 16)], -10)
    crease(L, [(1902, 2300, 16), (1950, 2300, 20), (1976, 2272, 14)], -9)
    crease(L, [(1984, 2274, 14), (2040, 2306, 20), (2096, 2290, 16)], -9)
    for y in (2340, 2380):
        crease(L, [(1990, y, 14), (2050, y+12, 18), (2100, y, 14)], -5)
    for x_, y in ((1944, 2258), (2042, 2272)):
        draw(L, [(x_, y, 6), (x_+3, y+2, 6)], 4, 2)
    # the fleece about the hips: one skin, its legs and tail hang over the thighs
    skirt = edges(L, [(3130, 1806, 2190, 96, 24), (3040, 1808, 2200, 118, 20), (2960, 1826, 2206, 140, 16), (2860, 1846, 2206, 142, 14), (2760, 1868, 2196, 136, 10), (2670, 1890, 2172, 128, 8), (2600, 1902, 2146, 122, 8)])
    wrap(skirt, pleats([(-150, -150), (-112, -110), (-78, -80), (-38, -40), (-10, -12), (24, 20), (60, 54), (96, 90), (124, 120), (150, 150)], lambda q: float(np.interp(q, [500, 1000], [26, 9])), 540, 1080),
         hem=smooth([(-180, 600), (180, 600)]), k=8)
    # legs
    g = lambda x, y, z, *r_: p(1620+.983*x, 2700+.982*y, z, *r_)  # the lower half is read from its own enlargement
    cord(spline([g(238, 190, 20, 78), g(217, 290, 42, 82), g(206, 385, 58, 68), g(208, 440, 58, 51), g(222, 490, 52, 44), g(256, 560, 38, 46), g(291, 640, 22, 50), g(316, 740, 2, 41), g(326, 820, -6, 30), g(320, 872, -8, 34)], 5), 22)
    cord(spline([g(446, 190, 26, 96), g(438, 290, 58, 86), g(420, 385, 76, 64), g(408, 436, 78, 49), g(417, 505, 68, 46), g(428, 570, 56, 51), g(424, 640, 44, 49), g(408, 735, 26, 39), g(396, 820, 12, 30), g(396, 868, 10, 34)], 5), 22)
    oval(g(405, 424, 104), (30, 34, 26), 18)  # the bare knee looks out of the fleece
    crease(L, [(1620+.983*x, 2700+.982*y, 9) for x, y in ((384, 440), (404, 458), (428, 448))], -6)
    # the rock behind the left leg
    m.rock([(y, *p(x_, 3500, z)[::2], r, d) for y, x_, z, r, d in ((-4, 2120, -80, 92, 84), (50, 2124, -84, 90, 80), (110, 2140, -94, 74, 72), (170, 2146, -100, 78, 66), (230, 2166, -108, 60, 54), (270, 2176, -112, 44, 40))], 14)
    # the right arm bent across, bare
    cord(spline([p(1880, 2190, -34, 66), p(1840, 2290, -54, 58), p(1814, 2400, -56, 52), p(1806, 2490, -44, 50)], 5), 26)
    bent([p(1806, 2492, -42, 50), p(1784, 2486, 14, 46), p(1770, 2458, 66, 36)], 18)
    # the left arm carries the book
    bent([p(2160, 2190, -34, 70), p(2212, 2300, -40, 68), p(2246, 2420, -14, 62), p(2250, 2510, 34, 54), p(2242, 2560, 82, 42)], 22)
    body = mesh(4300)
    # The fleece ends over the knees: flat tongues of skin side by side, each torn off at another height.
    over, torn = low.shadow(body), []
    flat_ = lambda rows, lift, **kw: torn.append(w.drape(low.lay([[(*g(*e[:2], 0)[:2], *e[2:]) for e in row] for row in rows], over, lift, .12, True), **{**dict(thick=18, n=12, k=5, deep=.22, cap=7, see=lambda *u: u, drawn=0.), **kw}))
    flat_([[(163, 200, 10), (150, 300, 16), (149, 400, 30), (160, 470, 30)], [(162, 200), (154, 300), (156, 400), (164, 486)], [(178, 200), (176, 320), (178, 390), (184, 436)], [(200, 200), (200, 320), (202, 390), (206, 442)], [(224, 200), (226, 320), (228, 390), (232, 428)], [(248, 200), (250, 330), (252, 410), (256, 462)], [(266, 200), (268, 340), (272, 430), (276, 520)]], 10, gains=[.4, .5, .9, .4, 1., .6])
    flat_([[(262, 250), (268, 360), (282, 480), (292, 590)], [(286, 250), (290, 360), (302, 500), (308, 642)], [(314, 250), (316, 360), (326, 500), (330, 622)], [(338, 250), (340, 350), (346, 460), (347, 584)], [(354, 250), (356, 340), (360, 430), (364, 534)]], 16, gains=[.8, .4, .9, .6])
    flat_([[(352, 250), (356, 310), (360, 350), (364, 388)], [(384, 250), (386, 300), (388, 340), (390, 374)], [(414, 250), (418, 320), (426, 420), (436, 512)], [(440, 250), (446, 330), (456, 430), (460, 542)], [(470, 250), (474, 330), (480, 430), (486, 518)], [(500, 250), (502, 330), (504, 420), (506, 500)]], 12, gains=[.5, .9, .5, 1., .5])
    flat_([[(506, 205), (508, 360), (508, 500), (506, 618)], [(528, 205), (530, 360), (530, 500), (528, 660)], [(552, 205), (554, 360), (554, 520), (554, 684)], [(578, 205), (582, 360), (584, 500), (580, 650)], [(600, 205), (606, 360), (612, 470), (610, 590)]], 14, gains=[.9, .4, .9, .6])
    # The mantle: a sheet behind him from shoulder to shoulder, over the left arm, and down to the rock.
    s.reset([-420, -4, -330], [420, 1990, 330], 7)
    wrap(edges(L, [(3490, 1990, 2214, 112, -62), (3300, 1916, 2232, 120, -56), (3100, 1850, 2246, 128, -46), (2900, 1828, 2262, 134, -40), (2700, 1834, 2272, 134, -38), (2500, 1822, 2280, 132, -40), (2340, 1806, 2256, 130, -42), (2220, 1826, 2212, 120, -42), (2150, 1866, 2180, 100, -38), (2100, 1892, 2130, 82, -34), (2062, 1910, 2050, 72, -26)]),
         pleats([(-172, -168), (-146, -150), (-118, -128), (84, 92), (104, 114), (126, 132), (156, 152)], lambda q: float(np.interp(q, [150, 900, 1500], [34, 24, 6])), 150, 1520),
         hem=smooth([(-180, 330), (-150, 420), (-120, 520), (90, 170), (120, 150), (150, 230), (180, 330)]), span=(84, 284), k=10, hollow=30)
    cord(spline([p(1884, 2126, -22, 30), p(1900, 2096, -60, 32), p(1966, 2076, -92, 34), p(2060, 2090, -76, 34), p(2146, 2118, -34, 32)], 6), 16)  # its fold about the neck
    q = lambda x_, y, z: p(x_, y, z)
    right_edge = w.drape([[(1906, 2096, 22), (1890, 2190, 78), (1900, 2320, 112), (1922, 2450, 134), (1928, 2590, 136)],
                          [(1878, 2104, 14), (1860, 2210, 66), (1878, 2350, 100), (1904, 2480, 130), (1890, 2640, 142), (1878, 2830, 130)],
                          [(1848, 2124, -8), (1830, 2240, 34), (1848, 2380, 76), (1868, 2530, 108), (1846, 2700, 120), (1812, 2940, 92)]], thick=22, n=13, k=6, see=q, seed=5)
    hip = w.drape([[(1862, 2490, 84), (1838, 2640, 98), (1812, 2810, 84), (1800, 3010, 56)],
                   [(1850, 2476, 26), (1818, 2640, 42), (1796, 2830, 24), (1786, 3070, 4)],
                   [(1850, 2470, -40), (1822, 2620, -30), (1800, 2810, -40), (1796, 3060, -52)]], thick=22, n=11, k=6, see=q, seed=2)
    for rows in ([(2146, 2112, -18, 30), (2150, 2190, 34, 32), (2148, 2280, 58, 32), (2136, 2374, 74, 24)], [(2184, 2146, -44, 38), (2202, 2230, 6, 46), (2228, 2310, 34, 50), (2254, 2400, 40, 50), (2268, 2490, 26, 42)]):
        cord(spline([p(*u) for u in rows], 5), 18)
    # the heavy roll that turns over the left forearm
    for rows in ([(2146, 2310, 70, 20), (2196, 2290, 82, 30), (2240, 2306, 70, 32), (2276, 2350, 40, 34), (2292, 2430, 8, 34), (2290, 2540, -30, 34), (2280, 2680, -60, 34)],
                 [(2136, 2380, 78, 18), (2184, 2340, 102, 28), (2228, 2348, 102, 32), (2264, 2396, 76, 32), (2284, 2470, 40, 32), (2288, 2560, 8, 30), (2280, 2650, -24, 26)],
                 [(2160, 2408, 78, 14), (2200, 2380, 108, 22), (2234, 2400, 110, 24), (2258, 2456, 88, 24), (2272, 2530, 52, 22)]):
        cord(spline([p(*u) for u in rows], 5), 12)
    for u in ([(2150, 2338), (2200, 2316), (2250, 2338), (2280, 2396)], [(2154, 2388), (2196, 2362), (2238, 2374), (2264, 2430)]):
        crease(L, [(x_, y, 9) for x_, y in u], -16)
    crease(L, [(2176, 2180, 10), (2180, 2250, 12), (2176, 2300, 10)], -12)
    mantle = mesh(2130)
    face = put(w.kept('head-john-5', lambda: head(4300, 'long', 'full', end=-70, more=long_curls)), 1.1, p(1968, 2056, 62), 2, -4, -2)
    scroll = ribbon([(2262, 2560, -20), (2266, 2650, 10), (2244, 2740, 60), (2206, 2820, 120), (2120, 2872, 168), (2030, 2900, 182), (1950, 2906, 178), (1890, 2892, 164), (1846, 2862, 144), (1816, 2826, 116)],
                    [(2290, 2540, -40), (2312, 2640, -14), (2314, 2750, 34), (2290, 2846, 92), (2210, 2936, 146), (2100, 2978, 178), (2000, 2994, 186), (1916, 2984, 176), (1850, 2952, 156), (1806, 2914, 124)], p, n=26)
    # the open book, two leaves of it, on the left hand
    n0, n1 = unit(np.array([-.12, -.42, .9])), unit(np.array([.2, -.34, .92]))
    leaves = [book(p(2034, 2614, 170), [(.93, .36, 0), np.cross(n0, unit(np.array([.93, .36, .05]))), n0], 172, 118, 54), book(p(2188, 2484, 160), [(.66, .75, 0), np.cross(n1, unit(np.array([.66, .75, .1]))), n1], 184, 118, 54)]
    left = hand(p(2160, 2596, 196), (-.93, .16, .1), (.1, .3, -.95), scale=1.04, limit=640)
    right = other(p(1808, 2384, 164), (.9, .06, .3), (.24, -.45, -.86), scale=1.02, pose='flat', limit=640)
    arms_ = [forearm(right, p(1808, 2384, 164), (.9, .06, .3), (.24, -.45, -.86), [p(1794, 2492, -14, 44), p(1776, 2470, 44, 40), p(1764, 2436, 96, 33)], turned_=True),
             forearm(left, p(2160, 2596, 196), (-.93, .16, .1), (.1, .3, -.95), [p(2250, 2510, 34, 50), p(2243, 2558, 80, 42), p(2226, 2584, 122, 33)])]
    return [body, *torn, mantle, right_edge, hip, face, scroll, *leaves, left, right, *arms_, lamb(p), w.foot(np.array(p(1916, 3612, 0))*[1, 0, 1], -34, 1.05), w.foot(np.array(p(2008, 3612, 24))*[1, 0, 1], 0, 1.05)]


def lamb(p):
    """It lies on the book and looks out, its fleece in small locks."""
    c = np.array(p(2070, 2440, 190))
    s.reset(c-[196, 134, 110], c+[196, 156, 120], 3.4)
    q = lambda x, y, z, *r: p(x, y, 190+z, *r)
    cord(spline([q(1994, 2456, 2, 56), q(2050, 2446, -8, 62), q(2110, 2448, -10, 63), q(2144, 2462, -8, 54)], 5), 18)
    oval(q(2120, 2470, 26), (54, 48, 38), 14)  # the thigh
    oval(q(1984, 2476, 24), (42, 46, 36), 18)
    cord([q(1980, 2450, 14, 46), q(1975, 2410, 28, 37), q(1973, 2376, 32, 33)], 12)
    x, y, z = np.ix_(*s.coord)
    h = q(1973, 2366, 40)
    far = ease((np.sqrt((x-h[0])**2+(y-h[1])**2+(z-h[2])**2)-44)/16)
    wool = np.abs(np.sin(x/7.6+1.2*np.sin(y/11))*np.sin(y/7.2+1.1*np.sin(x/13)+z/15))**.7
    s.field -= (5*wool*far-1.5*far).astype('f')
    # the head: a broad brow, a blunt muzzle, short ears
    oval(q(1973, 2360, 42), (35, 33, 32), 8)
    cord([q(1974, 2362, 56, 25), q(1980, 2381, 74, 19)], 9)
    for k_ in (-1, 1):
        cord([q(1973+k_*20, 2344, 36, 9), q(1973+k_*27, 2332, 36, 4)], 5)
        oval(q(1974+k_*15, 2361, 76), (6, 5, 8), 3, True)
        oval(q(1974+k_*15, 2361, 71), (5, 4, 5), 1)
        oval(q(1980+k_*5, 2377, 93), (2.6, 2, 4), 1.5, True)
    cord(spline([q(1967, 2389, 82, 2), q(1981, 2387.5, 92, 2.4), q(1994, 2389, 80, 2)], 4), 1.5, True)
    # legs folded under it, the tail
    cord(spline([q(1988, 2490, 30, 18), q(1966, 2510, 42, 13), q(1990, 2521, 50, 11), q(2036, 2518, 52, 10), q(2046, 2520, 54, 9)], 4), 6)
    cord(spline([q(2140, 2490, 30, 20), q(2134, 2508, 42, 14), q(2104, 2520, 50, 11), q(2082, 2528, 54, 10)], 4), 6)
    cord(spline([q(2168, 2446, 0, 14), q(2186, 2434, 6, 12), q(2204, 2423, 8, 9)], 4), 6)
    return mesh(2300, 1)


# ---- the prophet of the west flank ----
LOOK['prophet'] = niche(WEST, FOCAL, (1824, 2736), np.array([.01, .025, -.15]), -40.5)
PROPHET = ('prophet', 0, 0, 1)


def turban():
    """Cloth wound over a soft cap, wider than the head; its folds run from the jewel on the brow round to the nape."""
    x, y, z = np.ix_(*s.coord)
    ang = np.degrees(np.arctan2(abs(x), z+10))
    phi = np.degrees(np.arctan2(y-198, ang*1.1+5))
    fold = np.minimum.reduce([abs(phi-q)/w_ for q, w_ in ((-52, 13), (-22, 11), (10, 12), (42, 13))])
    low = np.sqrt((x/121)**2+((y-166)/np.where(y > 166, 112, 132))**2+((z+16)/122)**2)
    egg = (low-1)*112+9*np.exp(-fold**2)*ease((ang-10)/26)
    face = np.interp(y, [-30, 20, 70, 110, 134, 150, 158, 163], [84, 78, 74, 68, 56, 38, 18, -30])
    egg = np.maximum(egg, (face-ang)*1.5)
    s.field = np.minimum(s.field, np.maximum(egg, 22-y)).astype('f')
    oval([0, 272, -12], (54, 22, 50), 12)
    oval([0, 200, 104], (15, 18, 11), 6)
    oval([0, -14, 52], (48, 46, 34), 20)
    beard_curls(8, 60, -54, 26, 10.5, 5)
    moustache()


def prophet():
    """He lays a hand on his breast and holds the end of a scroll. A long girt tunic, wide sleeves, a mantle on the shoulders, soft boots."""
    L, p = PROPHET, places(PROPHET)
    s.reset([-420, -4, -330], [420, 1990, 330], 7)
    # the tunic, tight above the sash
    s.section([(y, x, d0, wd, d) for y, x, d0, wd, d in edges(L, [
        (2440, 1626, 1888, 140, 6), (2330, 1640, 1880, 126, 8), (2270, 1646, 1876, 124, 8), (2180, 1636, 1880, 130, 6), (2100, 1622, 1884, 134, 0), (2040, 1618, 1886, 126, -8),
        (1990, 1640, 1870, 98, -18), (1958, 1690, 1840, 70, -22)])], 1, 12)
    cord([p(1772, 1990, -20, 74), p(1776, 1940, -4, 68), p(1778, 1890, 0, 62)], 30)
    cord([p(1636, 2020, -34, 62), p(1774, 1966, -30, 72), p(1886, 2030, -40, 60)], 40)
    skirt = edges(L, [(2916, 1590, 1944, 150, 14), (2800, 1586, 1950, 156, 14), (2680, 1584, 1946, 158, 12), (2560, 1592, 1930, 156, 10), (2450, 1610, 1902, 148, 8), (2370, 1634, 1884, 134, 8), (2310, 1642, 1878, 126, 8)])
    wrap(skirt, pleats([(-150, -150), (-104, -108), (-62, -66), (-44, -46), (16, 14), (34, 34), (58, 60), (96, 96), (124, 126), (150, 150)], lambda q: float(np.interp(q, [350, 700, 1000], [26, 20, 7])), 340, 1100),
         hem=smooth([(-180, 330), (-100, 330), (-58, 372), (-46, 350), (-20, 330), (14, 330), (30, 346), (60, 352), (100, 340), (180, 330)]), k=8)
    # the skirt of the jacket under the girdle, the sash over it with its knot
    wrap(edges(L, [(2508, 1566, 1914, 166, 10), (2420, 1592, 1902, 154, 8), (2320, 1636, 1884, 134, 8)]), pleats([(-140, -120), (-70, -60), (-28, -20), (12, 8), (52, 40), (100, 90), (150, 150)], lambda q: 12, 860, 1100), k=6)
    for rows in ([(1640, 2292, 20, 17), (1690, 2296, 106, 17), (1740, 2306, 132, 17), (1788, 2320, 142, 18), (1840, 2330, 128, 19), (1886, 2326, 70, 19), (1896, 2310, 0, 17)],
                 [(1790, 2316, 146, 16), (1836, 2352, 140, 18), (1878, 2358, 90, 18), (1896, 2344, 20, 18)], [(1700, 2284, 110, 13), (1760, 2290, 138, 12), (1800, 2306, 148, 13)]):
        cord(spline([p(*q) for q in rows], 5), 9)
    oval(p(1792, 2312, 158), (26, 20, 17), 8)
    oval(p(1726, 2354, 138), (34, 34, 18), 8)
    for q in ([(1660, 2540), (1652, 2680), (1650, 2840)], [(1772, 2600), (1768, 2740), (1770, 2880)], [(1846, 2620), (1856, 2740), (1862, 2860)], [(1900, 2660), (1916, 2760), (1922, 2850)]):
        crease(L, [(x_, y, 19) for x_, y in q], -24)
    crease(L, [(1660, 2640, 16), (1710, 2704, 22), (1762, 2650, 16)], -10)  # the cloth drawn over the knee
    crease(L, [(1652, 2700, 14), (1712, 2756, 20), (1768, 2716, 14)], -8)
    for y in (2226, 2262):
        crease(L, [(1684, y, 15), (1746, y+18, 20), (1816, y+14, 15)], -16)
    crease(L, [(1690, 1956, 9), (1730, 1996, 11), (1776, 2040, 11), (1812, 2078, 9)], 12)  # the open neck
    crease(L, [(1826, 2010, 8), (1834, 2090, 10), (1840, 2170, 10), (1842, 2262, 8)], 9)
    crease(L, [(1664, 2010, 14), (1690, 2070, 18), (1740, 2110, 15)], -15)
    crease(L, [(1662, 2060, 14), (1690, 2120, 18), (1730, 2146, 14)], -13)
    # boots
    cord(spline([p(1712, 2780, 40, 86), p(1710, 2900, 56, 76), p(1710, 3000, 48, 72), p(1712, 3090, 40, 62), p(1714, 3130, 36, 56), p(1722, 3164, 36, 42)], 5), 18)
    cord(spline([p(1880, 2780, 10, 84), p(1886, 2900, 26, 72), p(1886, 2990, 16, 70), p(1880, 3080, 2, 56), p(1890, 3130, 0, 46), p(1906, 3160, 2, 38)], 5), 18)
    crease(L, [(1650, 3110, 12), (1712, 3122, 15), (1772, 3108, 12)], -12)
    crease(L, [(1846, 3066, 12), (1890, 3090, 15), (1926, 3080, 12)], -12)
    u, v = p(1722, 3170, 40), p(1912, 3170, 0)
    m.shoe(u[0], u[2], 4, 150)
    m.shoe(v[0], v[2], 48, 165)
    # the right arm: down to the elbow and back up across the breast
    bent([p(1622, 2020, -36, 66), p(1586, 2090, -40, 64), p(1562, 2170, -10, 58), p(1576, 2206, 20, 48), p(1606, 2204, 48, 38)], 22)
    # the left arm: hangs down, the forearm comes forward
    bent([p(1894, 2030, -44, 62), p(1930, 2130, -56, 62), p(1956, 2250, -50, 60), p(1982, 2350, -14, 50), p(2002, 2410, 12, 43)], 22)
    body = mesh(4400)
    s.reset([-440, -4, -330], [420, 1990, 330], 7)
    # the mantle behind him
    wrap(edges(L, [(3166, 1520, 1900, 138, -52), (3000, 1512, 1920, 142, -48), (2800, 1520, 1940, 142, -44), (2600, 1536, 1962, 140, -40), (2400, 1550, 2010, 138, -40), (2200, 1566, 1986, 134, -42), (2080, 1582, 1940, 124, -40), (2000, 1612, 1900, 104, -36), (1950, 1660, 1870, 84, -30), (1918, 1700, 1850, 76, -24)]),
         pleats([(-158, -152), (-128, -126), (-106, -108), (-88, -92), (92, 96), (116, 120), (140, 142), (170, 166)], lambda q: float(np.interp(q, [60, 900, 1500], [36, 24, 6])), 60, 1560),
         hem=smooth([(-180, 60), (-120, 40), (-60, 30), (60, 120), (110, 200), (150, 110), (180, 60)]), span=(62, 298), k=10, hollow=30)
    cord(spline([p(1676, 1948, 34, 22), p(1694, 1926, -20, 30), p(1770, 1908, -86, 32), p(1838, 1930, -40, 30), p(1838, 1984, 30, 26)], 6), 16)
    # its edges: a flat collar on the right shoulder, a long rolled hem down the left arm
    for rows in ([(1690, 1940, 44, 15), (1730, 1978, 88, 15), (1776, 2024, 120, 15), (1834, 2082, 128, 12)],
                 [(1832, 1976, 40, 16), (1866, 2034, 90, 20), (1896, 2072, 92, 16)]):
        cord(spline([p(*q) for q in rows], 6), 12)
    # the short upper sleeve
    cord(spline([p(1654, 1998, -24, 60), p(1618, 2036, -30, 70), p(1602, 2096, -26, 74)], 5), 30)
    crease(L, [(1580, 2010, 11), (1606, 2052, 14), (1644, 2076, 11)], -16)
    crease(L, [(1562, 2046, 11), (1590, 2084, 14), (1634, 2100, 11)], -14)
    mantle = mesh(2100)
    q = lambda x_, y, z: p(x_, y, z)
    outer = w.drape([[(1540, 2120, 0), (1524, 2220, 14), (1518, 2320, 8), (1524, 2386, -4)],
                     [(1564, 2110, 74), (1546, 2210, 98), (1540, 2330, 84), (1552, 2436, 60)],
                     [(1602, 2110, 116), (1590, 2210, 136), (1576, 2340, 114), (1580, 2456, 82)],
                     [(1646, 2128, 142), (1636, 2214, 146), (1618, 2330, 124), (1612, 2454, 90)],
                     [(1674, 2146, 146), (1668, 2216, 138), (1654, 2320, 112), (1636, 2436, 78)]], thick=20, n=12, k=6, edge=.3, see=q, seed=7)
    inner = w.drape([[(1692, 2196, 124), (1688, 2270, 112), (1668, 2360, 88), (1648, 2434, 62)], [(1676, 2200, 96), (1668, 2280, 84), (1650, 2370, 58), (1632, 2440, 30)]], thick=18, n=8, k=5, see=q, seed=3)
    sleeve = w.drape([[(1838, 1982, 44), (1872, 2080, 96), (1892, 2200, 78), (1898, 2320, 80), (1906, 2446, 88)], [(1858, 1992, 36), (1904, 2100, 80), (1930, 2220, 68), (1944, 2340, 74), (1952, 2442, 92)],
                      [(1882, 2008, 14), (1932, 2120, 42), (1966, 2240, 40), (1986, 2350, 54), (1998, 2438, 80)], [(1902, 2024, -20), (1956, 2140, -6), (1992, 2260, -2), (2014, 2370, 18), (2024, 2438, 46)]], thick=20, n=13, k=6, edge=.35, see=q, seed=6)
    band = w.drape([[(1784, 2332, 150), (1782, 2460, 166), (1780, 2620, 184), (1778, 2760, 188), (1776, 2896, 186)], [(1806, 2334, 156), (1806, 2460, 174), (1808, 2620, 190), (1806, 2760, 194), (1802, 2900, 192)],
                    [(1826, 2336, 148), (1828, 2460, 164), (1832, 2620, 180), (1832, 2760, 184), (1828, 2894, 182)]], thick=14, deep=.45, n=9, k=4, see=q, seed=3)
    face = put(w.kept('head-prophet-6', lambda: head(4300, 'crop', 'full', more=turban)), 1.1, p(1774, 1934, 46), -2, -3, 1)
    scroll = ribbon([(1676, 2366, 150), (1722, 2412, 186), (1790, 2478, 208), (1850, 2532, 210), (1900, 2580, 200), (1940, 2618, 182), (1962, 2632, 160)],
                    [(1636, 2404, 138), (1684, 2466, 178), (1744, 2530, 202), (1812, 2586, 212), (1868, 2624, 206), (1920, 2652, 188), (1950, 2660, 164)], p, n=18)
    # its end rolled up, seen into, and the hand that holds it
    c, w_ = np.array(p(1960, 2536, 150)), unit(np.array([-.3, -.16, .94]))
    u_ = unit(np.cross([0, 1, 0], w_)); v_ = np.cross(w_, u_)
    turn = np.linspace(-150, 330, 30)
    spiral = np.array([c+(u_*np.cos(np.radians(o))+v_*np.sin(np.radians(o)))*(86-.062*(o+150)) for o in turn])
    roll = a.leaf(np.stack([spiral-w_*58, spiral-w_*20, spiral+w_*20, spiral+w_*58]), 11, True)
    right = other(p(1752, 2174, 176), (.94, -.22, .16), (.12, -.3, -.94), scale=1.08, pose='flat', limit=560)
    left = hand(p(2034, 2524, 112), (-.16, -.42, .9), (-.95, .1, -.12), scale=1.04, limit=560)
    arms_ = [forearm(right, p(1752, 2174, 176), (.94, -.22, .16), (.12, -.3, -.94), [p(1580, 2206, 6, 42), p(1612, 2202, 50, 38), p(1648, 2194, 100, 33)], .07, True),
             forearm(left, p(2034, 2524, 112), (-.16, -.42, .9), (-.95, .1, -.12), [p(1990, 2370, -6, 46), p(2002, 2410, 12, 42), p(2016, 2452, 38, 35)])]
    return [body, mantle, outer, inner, sleeve, band, face, scroll, roll, right, left, *arms_]


# ---- the small carving, in the frame of the portal: metres from its axis, over the sill, out of the church's wall ----
def flat(name, x0, y0, k):
    """A photograph taken square to the wall: the pixel of the origin and millimetres to a pixel."""
    LOOK[name] = ([0, 0, 1e5], 1e5/k, (x0, y0), np.eye(3).tolist())
    return name, 0, 0, 1


def seat(parts, u, y, d, yaw=0.):
    c, n = np.cos(np.radians(yaw)), np.sin(np.radians(yaw))
    return [(np.array(v, float)@np.array([[c, 0, -n], [0, 1, 0], [n, 0, c]])+[u*1000, y*1000, d*1000], f) for v, f in parts]


def trunk(L, rows, k=10):
    s.section([(y, x, d0, wd, d) for y, x, d0, wd, d in edges(L, rows)], 1, k)


def crop(part):
    """A head without its own neck: that of the body reaches up into it."""
    v, f = part
    v = v.copy()
    r = np.hypot(v[:, 0], v[:, 2]+21)
    t = ease((60-r)/10)*(v[:, 1] < -6)
    v[:, 1] += t*(-6-v[:, 1])*.9
    v[:, 0] *= 1-.3*t
    v[:, 2] = (v[:, 2]+21)*(1-.3*t)-21
    return v, f


def neck(base, turn, r=43):
    """From the pit of the neck up into the head that put(part, *turn) sets there."""
    q = put((np.array([[0, -34, -24.], [0, 16, -20]]), None), *turn)[0]
    k = turn[0]
    cord(spline([(*base, r*k*1.16), (*q[0], r*k), (*q[1], r*k*.8)], 5), 16)


def limb(*rows, k=9):
    cord(spline(rows, 6), k)


def arm(shoulder, elbow, wrist, r, k=13):
    """Two straight lengths with a true elbow between them."""
    cord([(*shoulder, r), (*elbow, r*.8)], k)
    cord([(*elbow, r*.8), (*wrist, r*.48)], k*.6)


def skin(rows):
    """The point of a wrapped robe at an angle, a height and a distance over it."""
    q = np.array(sorted(rows), float)

    def on(ang, h, off):
        cx, cz, hw, hd = (np.interp(h, q[:, 0], q[:, i]) for i in range(1, 5))
        o = np.radians(ang)
        return cx+(hw+off)*np.sin(o), h, cz+(hd+off)*np.cos(o)
    return on


def arcade(top, z0, z1, x0, x1, holes):
    """A panel pierced by arches. top: its upper edge over x; holes: middle, half width, spring."""
    out, tri, n = [], [], 0
    row = [(x0, 0.)]
    for c, h, y in holes:
        row += [(c-h, 0.), (c-h, y)]+[(c-h*np.cos(o), y+h*np.sin(o)) for o in np.linspace(0, np.pi, 11)[1:-1]]+[(c+h, y), (c+h, 0.)]
    row.append((x1, 0.))
    low = np.array(row)
    up = np.array([(x, top(x)) for x, _ in row])

    def strip(a_, b_, face):
        nonlocal n
        for i in range(len(a_)-1):
            q = np.array([a_[i], a_[i+1], b_[i+1], b_[i]], float)
            if np.linalg.norm(np.cross(q[2]-q[0], q[3]-q[1])) < 1e-6:
                continue
            turn_ = np.cross(q[2]-q[0], q[3]-q[1])@(face(q.mean(0)) if callable(face) else face) > 0
            out.append(q)
            tri.extend([[n, n+1, n+2], [n, n+2, n+3]] if turn_ else [[n, n+2, n+1], [n, n+3, n+2]])
            n += 4
    d3 = lambda q, z: np.column_stack([q, np.full(len(q), z)])
    strip(d3(low, z1), d3(up, z1), np.array([0, 0, 1.]))
    strip(d3(low, z0), d3(up, z0), np.array([0, 0, -1.]))
    strip(d3(up, z0), d3(up, z1), np.array([0, 1., 0]))

    def inward(q):
        c, h, y = min(holes, key=lambda u: abs(u[0]-q[0]))
        return np.array([c-q[0], min(0, y-q[1]), 0])
    strip(d3(low[1:-1], z0), d3(low[1:-1], z1), inward)
    for x, e in ((x0, -1.), (x1, 1.)):
        strip(np.array([[x, 0, z0], [x, top(x), z0]]), np.array([[x, 0, z1], [x, top(x), z1]]), np.array([e, 0, 0]))
    return np.concatenate(out), np.array(tri)


def folds(L, ridges=(), valleys=(), wide=15, high=7):
    """A few soft folds along lines of the photograph."""
    for lines, a_ in ((ridges, high), (valleys, -high*1.15)):
        for q in lines:
            crease(L, [(*u, wide*(1.25 if a_ > 0 else 1)*(.55 if i in (0, len(q)-1) else 1)) for i, u in enumerate(q)], a_)


def lying(p, *rows, **kw):
    return w.drape([list(q) for q in rows], see=lambda *u: p(*u), **kw)


def cap():
    oval([0, 200, -14], (100, 50, 106), 16)
    ring_ = [(98*np.sin(o), 168+6*np.cos(o), -12+104*np.cos(o), 17) for o in np.linspace(0, 2*np.pi, 20)]
    cord(ring_, 12)
    oval([0, 252, -6], (22, 14, 22), 10)


def capped():
    """The cap, and under it hair that covers the nape and the sides of the neck."""
    cap()
    for q in (-1, 1):
        for x, y, z, a, b, c in ((70, 84, 4, 18, 52, 26), (70, 74, -36, 24, 66, 32), (54, 70, -72, 30, 72, 34), (20, 68, -96, 34, 76, 30)):
            oval([q*x, y, z], (a, b, c), 22)
        for g in ([(88, 128, 4), (92, 84, 6), (84, 34, 2)], [(94, 128, -22), (97, 76, -20), (86, 14, -24)], [(88, 128, -62), (90, 72, -60), (78, 6, -58)], [(46, 128, -106), (48, 70, -108), (40, 0, -102)]):
            crease(None, [(q*x, y, z, 7) for x, y, z in g], -8)


def braids():
    """Two ropes of hair laid round the head like a wreath."""
    way = spline([(0, 214, 74), (52, 205, 60), (86, 178, 16), (84, 150, -40), (54, 134, -88), (0, 130, -104)], 10)
    n = len(way)
    for q in (-1, 1):
        for o in (0, np.pi):
            u = np.linspace(0, 1, n)*2*np.pi*3.5+o
            cord([(q*(x+7*np.cos(e)*(x+20)/106), y+8*np.sin(e), z+4*np.cos(e), 9.5) for (x, y, z), e in zip(way, u)], 3)


def knot():
    """The rest of the hair is rolled up in the nape."""
    oval([0, 74, -104], (52, 40, 38), 16)
    oval([0, 106, -112], (40, 32, 30), 12)
    braids()


def singing():
    """Her lips are parted."""
    knot()
    oval([0, 56, 93], (17, 7.5, 17), 3, True)


def bust_man():
    """The left medallion: a man in a soft cap, his head upright on a thick neck and turned to the door; the cloak lies on both level shoulders and falls behind the arms."""
    L = flat('bust-l', 520, 985, 1.613)
    p = places(L)
    turn = (.9, (8, 374, 66), 46, 8, 2)
    s.reset([-380, -4, -70], [380, 540, 240], 5)
    trunk(L, [(985, 446, 590, 50, 30), (962, 424, 612, 76, 40), (925, 410, 628, 88, 46), (880, 404, 636, 94, 48), (845, 402, 640, 90, 46), (822, 412, 630, 78, 42), (804, 432, 610, 62, 40), (786, 462, 580, 50, 40)], 18)
    for q in (-1, 1):  # short arms under level shoulders
        cord(spline([(-16+q*30, 304, 26, 32), (q*104, 302, 22, 30), (q*170, 282, 18, 32), (q*208, 240, 12, 32), (q*216, 190, 6, 28)], 5), 40)
        oval(p(524+q*52, 874, 100), (70, 50, 38), 36)
    cord(spline([(-14, 246, 24, 76), (-12, 290, 32, 65), (-9, 330, 42, 58), (-7, 366, 50, 54), (-7, 394, 50, 48)], 5), 24)  # the neck goes up under the jaw and the hair
    # the shirt: soft folds from the neck, a slit in the middle
    folds(L, valleys=[[(518, 822), (520, 876), (524, 966)], [(470, 818), (478, 862), (504, 898)], [(566, 818), (560, 862), (536, 898)], [(446, 862), (466, 912), (500, 948)], [(594, 862), (576, 914), (544, 950)]], wide=15, high=6)
    folds(L, ridges=[[(456, 824), (468, 872), (500, 912)], [(582, 824), (572, 872), (540, 912)], [(434, 886), (458, 934), (494, 966)], [(606, 886), (586, 936), (550, 968)]], wide=16, high=5)
    body = mesh(2400)
    front_ = low.shadow(body)
    over = lambda x, y: front_(x, y) if y < 330 else None  # not the neck: the cloak comes from behind it
    cloak = []
    fall = [[(-62, 350, -44), (-88, 348, 30), (-112, 330, 80), (-150, 276, 98), (-174, 196, 72), (-180, 112, 54), (-168, 36, 40)], [(-70, 354, -52), (-112, 350, 24), (-154, 328, 70), (-202, 262, 82), (-220, 172, 50), (-216, 82, 28)],
            [(-78, 356, -58), (-136, 350, 10), (-194, 324, 44), (-242, 260, 56), (-258, 170, 26), (-248, 92, 6)], [(-84, 354, -62), (-154, 346, -14), (-216, 322, 12), (-264, 262, 18), (-282, 178, 0), (-272, 108, -14)],
            [(-90, 352, -96), (-164, 345, -70), (-236, 316, -50), (-286, 254, -42), (-302, 176, -44), (-292, 114, -48)]]
    for q, gains in ((-1, (1., .35, .8, .5)), (1, (.5, 1., .3, .8))):
        rows = [[(x if q < 0 else -x-8, y, z) for x, y, z in g] for g in fall]
        cloak.append(w.drape(low.lay(rows, over, 13, .8), n=15, k=6, deep=.24, cap=15, thick=13, see=lambda *u: u, seed=4+q, gains=gains, drawn=.02))
    return [body, *cloak, put(crop(w.kept('head-cap-3', lambda: head(2300, 'short', 'short', more=capped))), *turn)]


def bust_woman():
    """The right medallion: a woman with a wreath of plaits, her head thrown back to the shoulder, the lips parted; a thin shift leaves one shoulder bare."""
    L = flat('bust-r', 3320, 990, 1.613)
    p = places(L)
    turn = (1.1, p(3340, 786, 74), -48, -30, -27)
    s.reset([-330, -4, -70], [330, 540, 240], 5)
    trunk(L, [(990, 3254, 3400, 46, 28), (968, 3226, 3428, 72, 36), (930, 3210, 3446, 86, 44), (894, 3208, 3448, 86, 44), (862, 3202, 3450, 78, 40), (836, 3216, 3438, 64, 36), (816, 3254, 3410, 52, 34), (800, 3288, 3386, 44, 34)], 18)
    for q in (-1, 1):
        limb(p(3328+q*84, 848, 34, 36), p(3328+q*110, 868, 30, 37), p(3328+q*124, 900, 24, 34), p(3328+q*126, 930, 18, 29), k=30)
        oval(p(3328+q*54, 914, 84), (54, 48, 38), 28)
        limb(p(3334+q*12, 824, 70, 6.5), p(3332+q*56, 824, 66, 7.5), p(3330+q*98, 838, 48, 7), k=14)
    cord(spline([p(3348, 834, 20, 66), p(3349, 808, 28, 55), p(3347, 784, 32, 47), p(3342, 760, 30, 40), p(3336, 736, 26, 30)], 5), 24)
    cord(spline([p(3374, 774, 48, 12), p(3364, 800, 62, 12), p(3340, 828, 72, 10)], 5), 12)  # the strained muscle of the neck
    folds(L, [[(3216, 868), (3258, 930), (3300, 974)], [(3444, 868), (3400, 932), (3352, 976)], [(3290, 896), (3310, 936), (3318, 980)]],
          [[(3236, 866), (3276, 926), (3310, 976)], [(3424, 868), (3384, 926), (3336, 978)], [(3206, 890), (3236, 940), (3272, 978)], [(3452, 890), (3424, 940), (3384, 978)]], 14, 6)
    crease(L, [(x, y, 9) for x, y in ((3214, 868), (3250, 888), (3292, 894), (3330, 890), (3370, 894), (3408, 888), (3442, 868))], 6)
    body = mesh(2400)
    over = low.shadow(body)
    shift = [w.drape(low.lay([[(56, 306, -30), (80, 290, 40), (76, 224, 98), (26, 164, 112), (-46, 132, 108), (-112, 130, 88), (-164, 142, 40)], [(98, 302, -40), (126, 276, 36), (120, 198, 90), (62, 130, 104), (-20, 94, 102), (-102, 88, 84), (-170, 98, 32)],
                              [(138, 290, -46), (172, 252, 26), (166, 166, 68), (106, 92, 82), (16, 54, 86), (-84, 48, 66), (-154, 58, 22)], [(168, 272, -52), (208, 226, 6), (206, 138, 32), (148, 58, 42), (40, 16, 48), (-60, 13, 36), (-124, 22, 8)]], over, 10, .8),
                     n=18, k=8, deep=.3, cap=17, thick=10, see=lambda *u: u, seed=6, gains=[.35, 1., .2], drawn=.02)]
    return [body, *shift, put(crop(w.kept('head-singing', lambda: head(3000, 'back', end=-4, more=singing))), *turn)]


def frame(mid, rows, turn=64):
    """A turned moulding on a wall: radius and height over the wall."""
    g = np.array([[(mid[0]+r*np.sin(u), mid[1]+r*np.cos(u), z) for u in np.linspace(0, 2*np.pi, turn+1)] for r, z in rows], float)
    return j.solid([g])


def small(kind, *turn, limit=420, **kw):
    return put(crop(w.kept(f'head-{kind}-{limit}', lambda: head(limit, kind, **kw))), *turn)


def strap(path, half, lift, prof=((-1, 5), (-.8, 6), (-.66, 0), (0, -3), (.66, 0), (.8, 6), (1, 5))):
    """A flat band with raised rims along a line of the wall: x, y. half: its half width at every point."""
    g = np.array(spline([(*e, h_, z) for e, h_, z in zip(path, half, lift)], 5))
    way = np.gradient(g[:, :2], axis=0)
    way /= np.linalg.norm(way, axis=1)[:, None]
    side = np.stack([-way[:, 1], way[:, 0]], 1)
    return a.leaf(np.array([np.column_stack([g[:, :2]+side*(o*g[:, 2])[:, None], g[:, 3]+h_]) for o, h_ in prof]), 9)


def wing(root, tips, r=7):
    """Feathers side by side from one root, each a long drop."""
    out = []
    for i, t in enumerate(tips):
        u, e = np.array(root, float), np.array(t, float)
        mid = .5*(u+e)+[0, .1*np.linalg.norm(e-u), 7]
        out.append(w.band([tuple(u+[0, 0, 2*i % 3]), tuple(mid), tuple(e*.8+mid*.2+[0, 2, 2]), tuple(e)], [r*.6, r*1.15, r*.9, r*.2], .5, 5))
    return out


def tympanum():
    """The Virgin seated on the ground with the Child who climbs to her neck, two small angels with her crown, in a round frame between trumpeting angels, on two great scrolls."""
    L = flat('tymp', 1188, 1120, .8)
    P = places(L)
    Y = lambda y: 1120-(1120-y)*1.05  # the camera stood low: heights are drawn together
    q = lambda x, y, z, *r: P(x, Y(y), z, *r)
    r_ = import_module('especiosa-relief')
    heads = [small(k_, n_, r_.at(*e, 0), *turn, limit=lim) for k_, n_, e, turn, lim in (
        ('veil', .47, (927, 405), (34, 16, 12), 2000), ('short', .37, (1060, 466), (38, 18, 10), 1100), ('short', .285, (774, 262), (34, 6, 4), 700),
        ('short', .285, (1056, 250), (-46, 4, -2), 700), ('short', .29, (1441, 315), (-50, -4, 2), 700))]
    flat_ = []
    mid = q(1188, 570, 0)
    flat_.append(frame(mid, [(380, 0), (380, 17), (373, 26), (364, 26), (358, 16), (350, 14), (345, 17), (339, 14), (336, 6), (332, 0), (380, 0)]))
    # ---- the figures: one low relief, see especiosa-relief.py. The angel on the left is the mirror of the right one
    field, angel = r_.figures(*heads)
    ang = []
    ang.append(w.band([(*r_.at(x, y), z) for x, y, z in ((1419, 297, 26), (1346, 254, 24), (1250, 198, 20), (1180, 156, 17), (1146, 136, 15))], [4, 5, 6, 9, 17], .9, 7))
    # ---- the great scroll at the right with its leaves
    xy = lambda x, y: q(x, y, 0)[:2]
    round_to = lambda c, rows: [(c[0]+r*np.cos(np.radians(o)), c[1]-r*np.sin(np.radians(o)), h_) for o, r, h_ in rows]
    top_c, low_c = (1692, 870), (2266, 1058)
    way = [*round_to(top_c, [(540, 34, 6), (495, 39, 7), (450, 44, 8), (405, 50, 8.5), (360, 56, 9), (315, 60, 9.5), (270, 62, 10), (225, 64, 11), (180, 67, 13), (145, 75, 18), (110, 88, 27)]), (1738, 772, 39), (1842, 778, 44), (1938, 834, 50), (2018, 928, 52), (2082, 1032, 46),
           *round_to(low_c, [(202, 116, 34), (232, 98, 22), (270, 86, 15), (315, 80, 12), (360, 76, 11), (405, 72, 10), (450, 68, 10), (495, 62, 9), (540, 56, 9), (585, 50, 8), (630, 45, 8), (690, 38, 7)])]
    ang.append(strap([xy(x, y) for x, y, _ in way], [h_*.8 for *_, h_ in way], 14+4*np.sin(np.linspace(0, np.pi, len(way)))))
    for c0 in (xy(*top_c), xy(*low_c)):
        ang.append(w.ball((*c0, 16), 7, 6, (1, 1, .8)))
        ang += [w.ball((c0[0]+12*np.cos(o), c0[1]+12*np.sin(o), 12), 6, 5, (1, 1, .7)) for o in np.arange(6)*np.pi/3]
    leaf = lambda path, wide, **kw: ang.append(w.acanthus([q(*e) for e in path], wide, thick=7, **kw))
    leaf([(2170, 1000, 8), (2116, 920, 16), (2090, 840, 22), (2086, 772, 22)], 30)
    leaf([(2190, 960, 8), (2136, 880, 14), (2152, 792, 20), (2216, 760, 22), (2272, 790, 14)], 26, lobes=6)
    leaf([(2190, 980, 8), (2200, 930, 12), (2240, 896, 16), (2292, 884, 10)], 22, lobes=4)
    curl = []

    def o_(path, r, ends=(1,)):
        e = [q(2376-x, y, z) for x, y, z in path]
        curl.append(w.band(e, np.array(r)*1.45, .75, 6))
        curl.extend(w.ball(e[-i], r[-i]*2.3, 6, (1, 1, .75)) for i in ends)
    o_([(884, 978, 6), (856, 1056, 8), (760, 1086, 8), (656, 1066, 8), (590, 1010, 8)], [3, 5, 6, 5.5, 4], ())
    leaf([(2376-x, y, z) for x, y, z in ((640, 1052, 8), (586, 1006, 14), (560, 954, 14), (556, 916, 8))], 17, lobes=4)
    o_([(752, 1084, 8), (730, 1040, 9), (738, 988, 9), (704, 964, 8), (690, 984, 8)], [4, 5, 5, 4, 3])
    o_([(880, 1046, 8), (870, 960, 10), (822, 900, 11), (768, 912, 11), (764, 950, 11)], [4, 5.5, 5.5, 5, 4])
    ang.append(w.ball((*q(2376-800, 938, 0)[:2], 10), 11, 6, (1, 1, .7)))
    o_([(872, 962, 8), (896, 1014, 8), (952, 1048, 6)], [3, 5, 2], ())
    leaf([(2376-x, y, z) for x, y, z in ((566, 960, 8), (536, 1024, 10), (490, 1062, 10), (430, 1074, 6))], 13, lobes=4)
    o_([(694, 474, 8), (656, 536, 10), (660, 590, 10), (692, 602, 8)], [3, 5, 5, 3], (0, 1))
    o_([(668, 606, 8), (652, 652, 10), (668, 692, 10), (694, 704, 8)], [3, 5, 5, 3], (0, 1))
    o_([(1044, 1046, 6), (1070, 1034, 8), (1104, 1060, 8), (1140, 1086, 8), (1184, 1090, 7)], [3.5, 4, 5, 4.5, 3], (0, 1))
    o_([(1104, 104, 6), (1134, 86, 8), (1164, 92, 8), (1186, 104, 7)], [3, 4.5, 4.5, 3], (0, 1))
    ang = [*w.light(ang, 1.1), *w.light(curl, .3)]
    return [*w.relief([*w.light(flat_, .8), *ang, *[m.mirror(e) for e in ang]], 0), field, angel, m.mirror(angel)]


def saint(L, robe, mantle, hem, arms, limit, extra=None):
    """A small standing figure: a long robe in folds, over it a mantle with a slanting hem, sleeves."""
    p = places(L)
    s.reset([-240, -4, -130], [240, 920, 190], 4.6)
    wrap(edges(L, robe), pleats([(-146, -134), (-100, -88), (-62, -48), (-28, -20), (6, 4), (34, 24), (66, 52), (104, 92), (148, 136)], lambda q: float(np.interp(q, [0, 420, 640], [13, 9, 2])), 0, 700), k=9)
    wrap(edges(L, mantle), None, hem=hem, k=6)
    for q in arms:
        arm(*[p(*u) for u in q], 27)
    if extra:
        extra(p, L)
    return [mesh(limit)]


def jamb_left():
    """An apostle whose head is lost: a rolled scroll in the left hand, the end of the mantle hangs from that arm."""
    L = flat('jamb-l', 826, 3226, 1.66)
    p = places(L)

    def more(p, L):
        limb(p(808, 2958, 28, 50), p(794, 3036, 48, 38), p(792, 3088, 26, 28), k=42)  # the bent knee
        limb(p(828, 2772, -2, 29), p(832, 2748, 2, 27), k=16)  # what is left of the neck
        oval(p(842, 2732, 14), (46, 20, 40), 3, True)
        oval(p(822, 2736, -10), (24, 16, 30), 3, True)
        folds(L, [[(880, 2886), (836, 2920), (780, 2934)], [(884, 2908), (838, 2966), (782, 2992)], [(886, 2936), (846, 3016), (790, 3052)], [(886, 2980), (862, 3044), (826, 3076)]],
              [[(882, 2896), (836, 2944), (778, 2964)], [(886, 2920), (842, 2992), (784, 3024)], [(888, 2956), (856, 3032), (812, 3066)]], 17, 7)
        folds(L, [[(806, 2782), (824, 2826), (858, 2862)], [(852, 2784), (858, 2820), (872, 2852)]], [[(822, 2780), (838, 2824), (866, 2858)]], 13, 5)
    body = saint(L, [(3222, 758, 888, 50, 0), (3120, 758, 888, 52, 0), (2980, 764, 886, 54, 2), (2890, 776, 882, 52, 4), (2810, 782, 880, 46, 2), (2776, 798, 864, 36, 0), (2756, 812, 852, 27, -2)],
                 [(3190, 746, 896, 60, 0), (3060, 750, 896, 62, 2), (2940, 760, 894, 60, 4), (2850, 770, 890, 56, 4), (2800, 778, 884, 48, 2), (2774, 796, 866, 38, 0), (2756, 811, 853, 29, -2)],
                 smooth([(-180, 200), (-95, 240), (-30, 256), (20, 214), (80, 120), (130, 130), (180, 200)]),
                 [[(790, 2796, -2), (760, 2876, 22), (798, 2910, 86)], [(870, 2796, -2), (902, 2872, 22), (888, 2894, 88)]], 4200, more)
    tail = lying(p, [(864, 2766, 22), (902, 2784, 24), (926, 2830, 20), (928, 2900, 14), (922, 2990, 8), (914, 3074, 2)], [(858, 2772, 40), (892, 2800, 58), (916, 2852, 62), (916, 2926, 48), (908, 3020, 36), (902, 3104, 24)],
                 [(848, 2780, 48), (876, 2820, 72), (900, 2880, 84), (900, 2950, 66), (892, 3046, 54), (886, 3136, 44)], [(836, 2790, 48), (858, 2840, 66), (878, 2904, 80), (876, 2974, 70), (868, 3066, 60), (864, 3158, 52)], n=15, k=6, deep=.42, cap=26, thick=10, seed=5, drawn=.02)
    return [*body, w.foot(p(786, 3222, 26), -16, .52), w.foot(p(856, 3222, 24), 20, .52), tail, rod(p(894, 2884, 46), p(888, 2872, 150), [(17, 0), (20, 4), (20, 100), (17, 104)], 14), other(p(806, 2906, 92), (.92, .2, .3), (.1, .3, -.95), scale=.5, limit=260), hand(p(886, 2894, 104), (-.6, .35, .72), (-.3, .85, -.2), scale=.5, limit=260)]


def jamb_right():
    """An apostle with a book, one knee bent, the mantle drawn across the hips and over the arm."""
    L = flat('jamb-r', 2958, 3240, 1.66)
    p = places(L)
    turn = (.51, p(2957, 2774, 10), 8, 4, -2)

    def more(p, L):
        neck(p(2958, 2794, -2), turn, 44)
        limb(p(2982, 2958, 28, 50), p(3002, 3032, 52, 38), p(3008, 3086, 28, 28), k=42)  # the bent knee
        folds(L, [[(2896, 2926), (2938, 2972), (2992, 2962), (3034, 2926)], [(2892, 2968), (2936, 3022), (2984, 3014), (3034, 2958)], [(2890, 3016), (2926, 3070), (2968, 3076)], [(3012, 3060), (3014, 3110), (3008, 3154)]],
              [[(2894, 2946), (2938, 2998), (2990, 2986), (3034, 2940)], [(2890, 2990), (2930, 3048), (2974, 3050)], [(2992, 3064), (2990, 3110), (2982, 3140)], [(3032, 3050), (3036, 3100), (3032, 3160)]], 17, 7)
        folds(L, [[(2934, 2806), (2946, 2850), (2954, 2900)], [(2984, 2806), (2974, 2850), (2966, 2900)]], [[(2922, 2812), (2934, 2860), (2944, 2904)], [(2958, 2816), (2960, 2860), (2960, 2904)], [(2996, 2812), (2986, 2860), (2976, 2904)]], 12, 5)
    body = saint(L, [(3236, 2900, 3042, 50, 0), (3130, 2898, 3036, 52, 0), (2990, 2898, 3024, 54, 2), (2900, 2908, 3010, 52, 4), (2826, 2906, 3012, 46, 2), (2796, 2922, 2994, 36, 0), (2776, 2936, 2980, 27, -2)],
                 [(3210, 2886, 3046, 60, 0), (3080, 2886, 3040, 62, 2), (2960, 2892, 3032, 60, 4), (2918, 2902, 3018, 56, 5), (2904, 2910, 3010, 50, 5)],
                 smooth([(-180, 170), (-95, 226), (-40, 226), (20, 160), (75, 96), (130, 110), (180, 170)]),
                 [[(2918, 2816, -2), (2892, 2896, 18), (2912, 2928, 86)], [(2998, 2816, -2), (3024, 2896, 18), (3006, 2930, 80)]], 4200, more)
    tail = lying(p, [(3052, 2880, 10), (3062, 2940, 8), (3060, 3010, 4), (3052, 3074, 0)], [(3046, 2890, 44), (3056, 2950, 48), (3054, 3026, 36), (3046, 3100, 26)], [(3032, 2904, 72), (3040, 2964, 78), (3036, 3040, 62), (3028, 3112, 46)], [(3014, 2914, 84), (3020, 2966, 90), (3018, 3030, 78), (3014, 3084, 62)], n=12, k=6, deep=.42, cap=24, thick=10, seed=7, drawn=.02)
    return [*body, w.foot(p(2926, 3236, 24), -18, .52), w.foot(p(3018, 3236, 28), 18, .52), tail, book(p(2918, 2896, 112), [(.95, .2, .16), (-.2, .97, .1), (-.16, -.12, .98)], 74, 102, 24), other(p(2912, 2932, 100), (.75, .45, .3), (.25, .3, -.92), scale=.5, limit=260), hand(p(3000, 2930, 92), (-.95, .05, .3), (.1, .3, -.95), scale=.5, limit=260),
            put(crop(w.kept('head-small', lambda: head(900, 'short', 'short'))), *turn)]


JAMB = 21.4  # degrees that each side of the door slants


def lower():
    return [*seat(bust_man(), -2.25, 5.555-.33, 1.55), *seat(bust_woman(), 2.25, 5.555-.33, 1.55),
            *seat(jamb_left(), -1.64, 1.66, .70, JAMB), *seat(jamb_right(), 1.64, 1.66, .70, -JAMB)]


# ---- the third storey, over its floor and before its wall ----
def worn_face():
    """The lines of age: from the nose to the mouth and over the brow."""
    for q in (-1, 1):
        cord(spline([(q*17, 84, 95, 2), (q*29, 68, 88, 3), (q*33, 52, 78, 2)], 4), 6, True)


def old_woman():
    """She stands in the middle niche, bent, in profile to the east. The cloak covers her head and falls from the shoulders; her hand holds its
    edge before the breast, from there the folds run down slantwise and round the hips."""
    L = flat('front-m', 2004, 1322, 4.36)
    p = places(L)
    g = lambda x, y, *z: ((x-408.3)*1.1105, (1060-y)*1.1105, *z)  # read from an enlargement of her niche: 1900, 1052 to 2090, 1332, 1100 high
    turn = (.74, p(1979, 1127, 0), -84, 8, 0)
    old = w.kept('head-worn', lambda: head(2200, 'veil', more=worn_face))
    s.reset([-280, -4, -200], [300, 1110, 230], 5.4)
    robe = [(-4, 12, 0, 186, 138), (140, 14, 0, 180, 138), (289, 24, 0, 170, 138), (400, 24, 0, 164, 136), (555, 8, 0, 150, 130), (677, -4, 0, 132, 122), (760, -22, 0, 108, 110), (820, -40, 0, 82, 92), (870, -58, 0, 58, 66)]
    wrap(robe, pleats([(-168, -150), (-124, -112), (-100, -96), (-76, -80), (-50, -50), (-16, -20), (18, 12), (52, 44), (88, 80), (128, 120)], lambda q: float(np.interp(q, [0, 200, 420, 520], [20, 14, 5, 1])), 0, 620), k=14)
    neck(p(1992, 1142, 0), turn, 60)
    # the near arm: down to the elbow and up again to the breast; the far one likewise
    limb(g(428, 372, 70, 54), g(446, 462, 104, 52), g(440, 556, 122, 46), k=34)
    limb(g(440, 556, 122, 46), g(376, 530, 116, 38), g(318, 496, 84, 26), g(296, 484, 70, 20), k=14)
    limb(g(400, 372, -70, 50), g(424, 540, -100, 42), g(340, 500, -74, 32), g(290, 470, -30, 20), k=20)
    # the hood lies close on the skull and stands off from the face
    c_ = np.array(p(1985, 1099, 0))
    oval(c_+[4, 2, 0], (79, 106, 80), 12)
    limb(p(1992, 1118, 0, 62), p(2000, 1138, 0, 74), k=34)
    oval(c_+[-84, -14, 0], (76, 92, 56), 8, True)
    ring_ = [(*(c_+[-50-10*np.cos(o), -8+98*np.sin(o), 64*np.cos(o)]), 8) for o in np.linspace(-.4*np.pi, 1.4*np.pi, 26)]
    cord(ring_, 10)
    body = mesh(3900)
    over, on = low.shadow(body), skin(robe)
    lie = lambda rows, lift, fall=.8, **kw: w.drape(low.lay([[g(*e) for e in row] for row in rows], over, lift, fall), see=lambda *u: u, **kw)
    # the cloak behind, from the shoulders to the ground; its corner hangs at the back
    fall_ = [(56, 770, 250), (76, 790, 150), (98, 806, 70), (124, 814, 44), (152, 820, 60), (180, 818, 84), (210, 812, 76), (238, 806, 92), (262, 790, 130), (284, 770, 180)]
    back = w.drape([[on(o, h1+(h0-h1)*t, 10+28*t+(30*np.exp(-((t-.46)/.15)**2) if o < 140 else 8)) for t in (0, .2, .34, .46, .6, .8, 1)] for o, h1, h0 in fall_], n=13, k=4, deep=.34, cap=26, thick=14, see=lambda *u: u, seed=5, gains=[.5, 1., .4, .8, .5, 1., .6, .9, .5], drawn=.02)
    # over the shoulder and the arm: the folds run from the hand round to the back, the lower edge from the hand to the elbow
    wrapped = [[(330, 270), (344, 298), (374, 312), (420, 306), (454, 303, 16)], [(324, 280), (338, 308), (370, 322), (420, 316), (456, 312, 16)], [(316, 318), (338, 352), (392, 368), (454, 374), (498, 386, 14)], [(308, 362), (336, 400), (394, 424), (462, 436), (522, 452, 14)], [(292, 396), (328, 444), (392, 478), (458, 500), (540, 524, 14)],
               [(272, 420), (316, 470), (380, 514), (438, 548), (486, 590), (556, 600, 20)]]
    upper_ = w.drape([[*q_, (q_[-1][0]-4, q_[-1][1]+6, -50), (q_[-1][0]-34, q_[-1][1]+14, -108)] for q_ in low.lay([[g(*e) for e in row] for row in wrapped], over, 17, .8)], see=lambda *u: u, n=18, k=5, deep=.3, cap=17, thick=13, seed=2, gains=[.1, .4, .9, .5, 1.], drawn=.01)
    sleeve = lie([[(300, 470), (346, 508), (398, 552), (446, 590)], [(300, 506, 96), (346, 548, 128), (398, 594, 138), (446, 626, 132)], [(306, 540, 84), (350, 590, 112), (398, 634, 122), (440, 656, 118)]], 3, n=9, k=5, deep=.3, cap=16, thick=12, seed=3, drawn=.01)
    # the lower part: it comes from behind, turns over in a thick fold and goes round the hips down to the front
    sweep = [[(566, 560, 10), (606, 622, 14), (582, 664, 70), (510, 674), (440, 682), (376, 704), (332, 752), (312, 830), (306, 920), (304, 1010)], [(584, 640, 8), (610, 700, 12), (566, 730, 84), (498, 740), (430, 754), (376, 790), (344, 850), (330, 930), (326, 1000)],
             [(596, 720, 4), (606, 780, 10), (556, 812, 84), (498, 826), (440, 840), (392, 874), (362, 926), (350, 984)], [(600, 800, 0), (596, 850, 8), (548, 886, 80), (496, 904), (446, 918), (404, 942), (374, 980)]]
    hips = lie(sweep, 20, n=17, k=5, deep=.3, cap=24, thick=14, seed=8, gains=[1., .6, .9], drawn=.01)
    edge_ = low.lay([[g(*e) for e in ((560, 668, 60), (516, 674), (444, 682), (378, 702), (334, 748), (312, 820), (308, 880))]], over, 26, .8)[0]
    roll = rope([(*u, r_) for u, r_ in zip(edge_, np.interp(np.linspace(0, 1, len(edge_)), [0, .3, .6, .85, 1], [18, 21, 17, 12, 8]))])
    # what hangs from the hand
    hang = lie([[(246, 500, 76), (240, 560, 78), (248, 620, 72), (262, 676, 66)], [(266, 510, 88), (262, 580, 88), (270, 660, 80), (280, 740, 72)], [(290, 516, 90), (288, 600, 90), (294, 700, 82), (302, 800, 76)]], 10, n=10, k=5, deep=.35, cap=16, thick=12, seed=4, drawn=.01)
    near = hand(g(272, 478, 74), (-.86, .28, -.42), (.12, .1, -.98), scale=.72, limit=420)
    far = other(g(258, 462, 8), (-.8, .5, .3), (.1, .1, .98), scale=.7, limit=420)
    return [body, back, upper_, sleeve, hips, roll, hang, put(crop(old), *turn), near, far]


def youth():
    """The east niche: a naked youth, his weight on one leg, a hand on the hip; the other holds the cloth that is tied about his loins."""
    L = flat('front-l', 1606, 1318, 4.5)
    p = places(L)
    turn = (.6, (14, 752, 14), 28, 10, 5)
    s.reset([-250, -4, -130], [270, 900, 190], 4.4)
    s.section([(400, -10, 4, 78, 54), (440, -12, 4, 84, 60), (490, -10, 5, 79, 54), (530, -5, 7, 71, 48), (565, 0, 9, 69, 47), (610, 3, 9, 78, 52), (655, 4, 7, 90, 55), (695, 4, 2, 88, 46), (722, 4, -2, 58, 36), (738, 5, -2, 34, 30)], 1, 14)
    for q in (-1, 1):
        oval((4+q*38, 662, 43), (38, 34, 16), 28)
        limb((4+q*66, 706, -2, 28), (4+q*86, 692, -2, 31), k=22)
        limb((6+q*12, 720, 32, 4), (6+q*42, 723, 27, 6), (6+q*72, 720, 8, 6), k=12)
    neck((6, 722, 0), turn, 46)
    limb((-46, 440, 6, 54), (-54, 350, 16, 47), (-60, 268, 22, 34), (-66, 220, 8, 32), (-72, 175, -2, 33), (-76, 100, -6, 23), (-78, 24, -4, 21), k=12)
    limb((30, 440, 6, 53), (54, 350, 42, 46), (70, 272, 64, 34), (71, 224, 48, 31), (69, 178, 30, 32), (67, 100, 14, 22), (66, 24, 8, 21), k=12)
    arm((-88, 696, -4), (-162, 604, -24), (-92, 524, 44), 29)
    arm((96, 692, -2), (142, 592, -8), (186, 478, 30), 29)
    folds(L, valleys=[[(1607, 1168), (1606, 1190), (1604, 1214)], [(1594, 1180), (1600, 1190), (1606, 1196)], [(1620, 1180), (1614, 1190), (1608, 1196)]], wide=10, high=4.5)
    # the cloth about the loins
    wrap([(250, 2, 16, 112, 84), (340, -2, 12, 106, 78), (430, -8, 8, 97, 70), (478, -8, 7, 90, 63), (496, -8, 7, 84, 58)], pleats([(-150, -120), (-104, -70), (-62, -30), (-26, 6), (8, 34), (44, 56), (84, 78), (130, 110)], lambda q: float(np.interp(q, [250, 420, 490], [15, 11, 4])), 240, 500),
         hem=smooth([(-180, 300), (-110, 300), (-50, 330), (0, 290), (50, 250), (100, 262), (180, 300)]), k=5)
    cord([(-8+92*np.sin(o), 486-14*np.sin(o), 7+66*np.cos(o), 11) for o in np.linspace(0, 2*np.pi, 26)], 6)
    body = mesh(5600)
    tail = w.drape([[(190, 474, 38), (196, 420, 26), (202, 340, 14), (196, 250, 4)], [(170, 474, 44), (176, 408, 46), (178, 320, 36), (174, 226, 24)], [(150, 470, 40), (146, 404, 46), (144, 320, 38), (142, 240, 26)], [(128, 474, 34), (124, 410, 34), (112, 340, 24), (110, 276, 14)]], n=12, k=6, deep=.42, cap=24, thick=10, see=lambda *u: u, seed=5, drawn=.02)
    return [body, tail, w.foot((-78, 0, 6), -14, .62), w.foot((66, 0, 18), 24, .62), put(crop(w.kept('head-youth', lambda: head(1400, 'short'))), *turn), hand((190, 456, 38), (.1, -.94, .3), (-.9, 0, .4), scale=.6, limit=260), other((-80, 508, 54), (.72, -.62, .3), (.3, .1, -.95), scale=.6, limit=260)]


def basket():
    """The west niche: a girl in a long robe and a short girt coat, a cloak on one shoulder. Her head and the basket stood there about 1900 and are lost since."""
    L = flat('front-r', 2276, 1318, 4.5)
    p = places(L)
    s.reset([-250, -4, -130], [270, 900, 190], 4.6)
    wrap(edges(L, [(1318, 2242, 2314, 60, 0), (1280, 2246, 2308, 58, 2), (1240, 2252, 2302, 54, 4), (1212, 2258, 2294, 46, 6)]), pleats([(-150, -140), (-104, -96), (-64, -60), (-28, -28), (4, 0), (34, 26), (68, 56), (106, 94), (150, 140)], lambda q: float(np.interp(q, [0, 380, 460], [15, 10, 3])), 0, 480), k=8)
    limb(p(2284, 1240, 10, 44), p(2290, 1268, 26, 34), p(2292, 1284, 14, 24), k=52)  # she steps out
    wrap(edges(L, [(1276, 2240, 2310, 66, 2), (1246, 2246, 2305, 62, 4), (1222, 2254, 2298, 54, 6), (1208, 2258, 2294, 48, 6), (1194, 2255, 2297, 49, 5), (1180, 2256, 2297, 45, 2), (1171, 2264, 2289, 34, 0), (1164, 2270, 2283, 24, -2)]),
         pleats([(-140, -110), (-92, -70), (-50, -36), (-14, -8), (20, 14), (56, 40), (96, 76), (142, 116)], lambda q: float(np.interp(q, [180, 440, 500, 560, 620], [14, 8, 3, 4, 1])), 180, 640), hem=smooth([(-180, 270), (-100, 240), (-30, 268), (30, 250), (90, 232), (180, 270)]), k=5)
    ring_ = [(*(np.array(p(2276, 1208, 6))+[84*np.sin(o), 0, 52*np.cos(o)]), 8) for o in np.linspace(0, 2*np.pi, 26)]
    cord(ring_, 5)
    limb(p(2276, 1172, -2, 28), p(2277, 1163, 2, 25), p(2278, 1157, 6, 18), k=14)
    limb(p(2262, 1178, -2, 25), p(2255, 1200, -6, 22), p(2254, 1220, 2, 18), k=12)
    arm(p(2292, 1178, -2), p(2311, 1217, -4), p(2305, 1232, 74), 25)
    folds(L, [[(2262, 1174), (2268, 1190), (2272, 1206)], [(2291, 1174), (2284, 1190), (2280, 1206)]], [[(2256, 1180), (2262, 1194), (2266, 1206)], [(2276, 1176), (2276, 1190), (2276, 1206)], [(2296, 1180), (2290, 1194), (2286, 1206)]], 10, 4)
    body = mesh(5200)
    cloak = lying(p, [(2268, 1166, -20), (2252, 1186, -30), (2243, 1220, -34), (2240, 1258, -36), (2240, 1290, -40)], [(2267, 1168, 12), (2249, 1190, 14), (2239, 1224, 8), (2235, 1262, 2), (2235, 1294, -4)],
                  [(2269, 1170, 32), (2254, 1194, 46), (2244, 1228, 46), (2239, 1262, 40), (2238, 1290, 34)], [(2273, 1171, 36), (2262, 1196, 60), (2253, 1228, 68), (2248, 1256, 68), (2246, 1278, 66)], n=14, k=6, deep=.42, cap=26, thick=10, seed=6, drawn=.02)
    return [body, cloak, hand(p(2305, 1233, 80), (-.35, -.35, .87), (-.2, .9, .3), scale=.58, limit=260)]


def basket_whole():
    """What is lost since: the head and the basket on the arm."""
    L = flat('front-r', 2276, 1318, 4.5)
    p = places(L)
    turn = (.62, p(2278, 1157.5, 16), -14, 4, 0)
    c_ = np.array(p(2311, 1258, 34))
    hoop_ = m.ring([(34, 0), (42, 6), (45, 20), (48, 22), (48, 40), (52, 42), (52, 58), (56, 60), (56, 68), (50, 70), (44, 64), (20, 74), (.5, 77)], c_, 18)
    loop = w.tube([(*(c_+[0, 66+66*np.sin(o), 52*np.cos(o)]), 5) for o in np.linspace(0, np.pi, 15)], 6)
    return [put(w.kept('head-girl', lambda: head(1400, 'short', end=30)), *turn), hoop_, loop]


def writer():
    """High up in the east: an old man bent over a desk, writing."""
    L = flat('front-u', 1502, 852, 4.0)
    p = places(L)
    turn = (.84, (40, 282, 44), 60, 38, 0)
    bald = w.kept('head-scribe', lambda: head(1600, 'none', 'full', more=worn_face))
    s.reset([-330, -4, -170], [330, 520, 230], 5)
    s.section([(-4, -96, 8, 196, 134), (70, -92, 8, 192, 132), (118, -104, 8, 172, 128), (165, -124, 6, 134, 122), (220, -124, 4, 122, 120), (285, -112, 8, 114, 112), (345, -92, 12, 96, 96), (385, -78, 14, 64, 74), (405, -72, 14, 34, 44)], 1, 22)
    neck((-34, 338, 18), turn, 52)
    limb((-70, 350, 20, 70), (-30, 330, 26, 58), k=36)
    arm((-104, 328, 90), (-62, 192, 146), (92, 207, 134), 44, 20)
    arm((-60, 330, -66), (-6, 200, -84), (102, 211, 0), 42, 20)
    folds(L, [[(1512, 832), (1508, 842), (1506, 851)], [(1494, 826), (1488, 840), (1486, 851)]], [[(1504, 828), (1498, 840), (1496, 851)], [(1516, 836), (1515, 844), (1514, 851)]], 16, 8)
    folds(L, [[(1474, 760), (1474, 786), (1484, 806)], [(1460, 764), (1456, 796), (1454, 842)], [(1488, 762), (1496, 776), (1500, 794)], [(1476, 822), (1478, 836), (1476, 850)]],
          [[(1467, 762), (1465, 790), (1468, 838)], [(1481, 761), (1485, 782), (1492, 800)], [(1448, 772), (1445, 806), (1442, 846)], [(1489, 818), (1489, 834), (1486, 850)]], 17, 7)
    man = mesh(3800)
    cuffs = [w.funnel((-20, 187, 150), (80, 205, 139), [(33, 0), (42, 6), (50, 56), (57, 84), (53, 90), (42, 72), (24, 54)], .07, 4)]
    axes = [(.908, .418, 0), (-.418, .908, 0), (0, 0, 1)]
    slope = lambda x: 126+(x-14)*.46
    desk = [arcade(lambda x: slope(x)-4, 0, 122, 14, 268, [(104, 25, 82), (200, 23, 122)]), block((142, 185, 61), axes, (146, 9, 70), 3), block((141, 10, 61), [(1, 0, 0), (0, 1, 0), (0, 0, 1)], (130, 12, 64), 3)]
    page = block((120, 188, 70), axes, (70, 5, 50), 2)
    return [man, *cuffs, *desk, page, put(crop(bald), *turn), other((118, 211, 128), (.88, .3, -.2), (.3, -.93, 0), scale=.7, limit=260), hand((128, 216, 10), (.88, .3, .15), (.3, -.93, 0), scale=.7, limit=260)]


def reader():
    """High up in the west: a bearded man with thick curls behind a desk, an open book before him."""
    L = flat('front-v', 2376, 868, 4.0)
    p = places(L)
    turn = (.84, p(2384, 786, 30), 6, 6, 0)
    curls_ = w.kept('head-curls', lambda: head(2300, 'short', 'full', more=lambda: w.curls(46, 6)))
    s.reset([-330, -4, -170], [330, 520, 230], 5)
    trunk(L, [(869, 2322, 2438, 106, -20), (840, 2328, 2434, 102, -16), (818, 2334, 2430, 94, -10), (803, 2344, 2422, 80, -6), (794, 2356, 2412, 62, -4), (788, 2368, 2400, 46, -2)], 24)
    neck(p(2384, 800, -2), turn, 48)
    arm(p(2350, 808, 4), p(2331, 848, 50), p(2362, 847, 148), 42, 20)
    arm(p(2418, 806, 4), p(2437, 848, 50), p(2404, 847, 148), 42, 20)
    folds(L, [[(2368, 796), (2374, 818), (2380, 846)], [(2402, 796), (2396, 818), (2388, 846)], [(2350, 802), (2354, 824), (2362, 844)], [(2418, 800), (2414, 824), (2406, 844)]],
          [[(2360, 798), (2365, 820), (2371, 846)], [(2410, 798), (2405, 820), (2397, 846)], [(2384, 806), (2384, 826), (2384, 846)], [(2338, 812), (2338, 830), (2342, 846)], [(2430, 810), (2430, 830), (2426, 846)]], 15, 7)
    man = mesh(3600)
    cuffs = [w.funnel(p(2336, 850, 96), p(2358, 847, 142), [(36, 0), (43, 6), (50, 50), (56, 76), (52, 82), (42, 66), (24, 50)], .07, 4), w.funnel(p(2430, 850, 96), p(2408, 847, 142), [(36, 0), (43, 6), (50, 50), (56, 76), (52, 82), (42, 66), (24, 50)], .07, 4)]
    desk = [block(p(2382, 860, 130), [(1, 0, 0), (0, .94, .34), (0, -.34, .94)], (214, 10, 96), 3), block(p(2382, 866, 60), [(1, 0, 0), (0, 1, 0), (0, 0, 1)], (206, 10, 120), 3)]
    leaves = [block(p(2382+q*18, 853, 134), [(1, q*.16, 0), (-q*.16*.94, .94, .34), (0, -.34, .94)], (70, 8, 78), 2) for q in (-1, 1)]
    return [man, *cuffs, *desk, *leaves, put(crop(curls_), *turn), other(p(2370, 846, 164), (.6, -.2, .6), (.1, -.9, -.3), scale=.7, limit=260), hand(p(2396, 846, 164), (-.6, -.2, .6), (-.1, -.9, -.3), scale=.7, limit=260)]


FLOOR = 13.7  # the casts of the third storey are measured from here


def upper():
    """The three niches of the third storey."""
    return [*seat(old_woman(), .28, .1, .90), *seat(youth(), -1.41, 0, 1.03), *seat(basket(), 1.42, 0, 1.03)]


def high():
    """The two half figures at their desks under the cornice."""
    return [*seat(writer(), -1.9, 2.0, .93), *seat(reader(), 1.9, 2.0, .93)]


# the parts that go to the town; 'lost' is what the photographs of 1895-1903 still show of the girl with the basket
FIGURES = {'john': john, 'prophet': prophet, 'lower': lower, 'tympanum': lambda: seat(tympanum(), 0, 3.335, -.28), 'upper': upper, 'high': high, 'lost': lambda: seat(basket_whole(), 1.42, 0, 1.03),
           # a guess: the lost head of the eastern apostle, made like his fellow's
           'lower-head': lambda: seat([put(crop(w.kept('head-small', lambda: head(900, 'short', 'short'))), .51, (-2, 768, 10), -10, 6, 2)], -1.64, 1.66, .70, JAMB)}
CAST = [*FIGURES]
FIGURES |= {'t-man': bust_man, 't-woman': bust_woman, 't-left': jamb_left, 't-right': jamb_right, 't-old': old_woman, 't-youth': youth, 't-basket': lambda: [*basket(), *basket_whole()], 't-writer': writer, 't-reader': reader}
OPEN = {'tympanum'}  # it grows out of its wall


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    parts = FIGURES[name]()
    print([len(q[1]) for q in parts])
    v, f = s.join(parts) if name in OPEN else m.closed(*s.join(parts))
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), v.min(0).round(), v.max(0).round())


def write():
    """One near mesh for each part."""
    data = ''
    for name in CAST:
        d = np.load(KEEP/(name+'.npz'))
        assert len(d['f']) <= 32767 and len(d['v']) <= 32767 and np.isfinite(d['v']).all(), (name, len(d['f']), len(d['v']))
        data += f"  '{name}': '{s.pack(d['v'], d['f'])}',\n"
    Path('lib/town/monuments/especiosaCast.ts').write_text('// Generated by scripts/town/porta-especiosa.py. One near mesh for each group of figures.\nexport const especiosaCast: Record<string, string> = {\n'+data+'};\n', encoding='utf8')


if __name__ == '__main__':
    for q in sys.argv[1:]:
        if q in FIGURES:
            make(q)
    if 'write' in sys.argv:
        write()
