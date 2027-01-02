"""The bronze "Almedina" (Monumento ao Fado) by Celestino Alves Andre, 2013, on the little square behind the Arco de Almedina, Coimbra.
A woman who is a Portuguese guitar: her head and crossed hands are the scroll, the neck of the guitar her throat, its body her hips; she rises from a
skirt with roses and sheets of music at the waist, its train spread on the cobbles. In mm from the ground under the neck of the guitar, +Z to her front,
+X to her left (the right hand of who looks at her), Y up, at the true size. Run from the repository root: python scripts/town/almedina-fado.py [PART...] [write]

Read off a round panorama of March 2019 whose place was solved on the corners of the square (height 2.51 m, body 0.64 m broad, +-0.05 m) and off
ten photographs of 2018 and 2020 on Wikimedia Commons from all sides. See sites/coimbra-timeline/dossiers/today/arco-de-almedina/fado-1371.md.
The writing on the sheets is left out.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
s = import_module('camoes-lion')
oval, cord, muscle = s.oval, s.cord, s.muscle
KEEP = Path('output/almedina-fado')
rng = np.random.default_rng(7)


def spline(rows, n=5):
    """Catmull-Rom through the rows; every column runs on."""
    q = np.array(rows, float)
    p = np.vstack([2*q[0]-q[1], q, 2*q[-1]-q[-2]])
    t = np.linspace(0, 1, n, endpoint=False)[:, None]
    out = [.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3) for a, b, c, d in zip(p, p[1:], p[2:], p[3:])]
    return [tuple(v) for v in np.vstack(out+[q[-1:]])]


def both(fn):
    for q in (-1, 1):
        fn(q)


def smin(a, b, k):
    t = np.maximum(0, k-np.abs(a-b))
    return np.minimum(a, b)-.25/k*t*t


def smax(a, b, k):
    return -smin(-a, -b, k)


def ease(t):
    t = np.clip(t, 0, 1)
    return t*t*(3-2*t)


def front(rows, high, k=2.5, side=1, rise=0.):
    """A line on the face of the clay, x, y and half width: raised by `high` mm, or cut in. side -1: on the back.
    rise: over what length it comes out of the clay and goes back."""
    p = np.array(spline([tuple(map(float, q)) for q in rows], 6))
    i, j = (np.clip(((p[:, a]-s.coord[a][0])/s.step).round().astype(int), 0, len(s.coord[a])-1) for a in (0, 1))
    col = s.field[i, j] < 0
    keep = col.any(1)
    p, i, j, col = p[keep], i[keep], j[keep], col[keep]
    k0 = len(s.coord[2])-1-col[:, ::-1].argmax(1) if side > 0 else col.argmax(1)
    d0, d1 = s.field[i, j, k0], s.field[i, j, k0+side]
    z = s.coord[2][k0]+side*s.step*d0/(d0-d1)
    z = np.convolve(np.pad(z, 3, 'edge'), np.ones(7)/7, 'valid')
    way = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p[:, :2], axis=0).T))])
    gain = ease(np.minimum(way, way[-1]-way+rise*.4)/rise) if rise else np.ones(len(p))
    cord([(a, b, c+side*((high*g-r) if high > 0 else r+high*g), r) for (a, b, r), c, g in zip(p, z, gain)], k, high < 0)


def clay(low=-9e9, high=9e9):
    """The surface of the clay; cut flat below and above where another part goes on."""
    s.soften()
    y = s.coord[1][None, :, None]
    np.maximum(s.field, np.maximum(low-y, y-high), out=s.field)
    s.field[s.field == 0] = .01
    return s.surface()


# ---- the body of the guitar ----
# half its breadth at a height, off the photographs from the front
OUT = np.array([(900, 128), (930, 160), (955, 183), (978, 205), (1034, 248), (1118, 299), (1180, 317), (1225, 321), (1282, 316), (1350, 296), (1409, 257), (1455, 214), (1499, 171), (1536, 131), (1586, 89), (1634, 63), (1682, 51), (1760, 46), (1830, 44), (2000, 44), (2140, 44)], float)
NECK = 92.  # the plane of the fingerboard


def table(rows, at):
    """A smooth curve through rows of height and values, read at the heights asked."""
    q = np.array(rows, float)
    fine = np.linspace(q[0, 0], q[-1, 0], 700)
    h, m = np.diff(q[:, 0]), np.diff(q[:, 1:], axis=0)/np.diff(q[:, 0])[:, None]
    flat = m[:-1]*m[1:] <= 0
    g = np.where(flat, 0, 2*m[:-1]*m[1:]/np.where(flat, 1, m[:-1]+m[1:]))
    g = np.vstack([m[:1], g, m[-1:]])
    i = np.clip(np.searchsorted(q[:, 0], fine, 'right')-1, 0, len(h)-1)
    k = ((fine-q[i, 0])/h[i])[:, None]
    v = ((1+2*k)*(1-k)**2*q[i, 1:]+k*(1-k)**2*h[i, None]*g[i]+k*k*(3-2*k)*q[i+1, 1:]-k*k*(1-k)*h[i, None]*g[i+1]).T
    n = 25
    w = np.hanning(n+2)[1:-1]/np.hanning(n+2).sum()
    v = [np.convolve(np.r_[2*c[0]-c[n//2:0:-1], c, 2*c[-1]-c[-2:-n//2-1:-1]], w, 'valid') for c in v]
    return [np.interp(at, fine, c)[None, :, None].astype('f') for c in v]


def even(f):
    """Make the field grow by one a millimetre, so that joints stay equally soft."""
    g = np.gradient(f, s.step)
    return f/np.maximum(.35, np.sqrt(g[0]**2+g[1]**2+g[2]**2))


#: the body by its height: the plane of its greatest breadth, how far the front swells before it, the crease behind it and its breadth, the back, the cleft
SHAPE = [(890, -26, 72, 44, .93, -116, .62), (955, -26, 84, 50, .935, -142, .62), (1030, -24, 98, 56, .94, -190, .60), (1110, -22, 108, 60, .945, -236, .58), (1190, -20, 113, 62, .95, -257, .54), (1260, -18, 113, 60, .95, -248, .46), (1330, -14, 110, 54, .95, -212, .33), (1390, -8, 103, 46, .95, -166, .15), (1440, 0, 90, 38, .95, -124, .03), (1500, 12, 70, 30, .95, -76, 0), (1560, 28, 50, 22, .95, -28, 0), (1620, 42, 36, 14, .95, 14, 0), (1690, 54, 26, 8, .95, 36, 0), (1800, 58, 22, 6, .95, 39, 0), (2060, 60, 20, 6, .95, 38, 0)]


def body(pitch=2.5):
    s.reset([-345, 896, -285], [345, 2056, 128], pitch)
    x, y, z = np.ix_(*s.coord)
    yy = s.coord[1]
    w = table(OUT, yy)[0]
    w = w*(1+.022*(x > 0)*ease((z+34)/36)*sum(np.exp(-((y-h)/13)**2) for h in (1207, 1170, 1132, 1096)))  # the folds turn over her left edge
    mid, dome, back, inner, deep, cleft = table(SHAPE, yy)
    u = np.clip(np.abs(x)/w, 0, 1)
    zf = mid+dome*(1-u**2.3)**.72
    low = ease((1192-y)/22)*ease((x+170)/90)  # under the hem of the belly the thighs draw back
    zf = zf-low*(9+30*np.exp(-np.clip(1186-y, 0, None)/46)*np.exp(-((x-10)/120)**2))
    way = np.clip(1196-y, 0, 300)
    zf = zf-ease((1188-y)/40)*86*np.exp(-(np.abs(x+4)/(42-.085*way))**1.3)
    zf = zf+relief(s.coord[0], yy)[:, :, None]
    zc = mid-back
    xc = w*inner
    c = np.clip(np.abs(x)/xc, 0, 1)
    zb = zc-(zc-deep)*(1-c**2.5)**.74*(1-cleft*np.exp(-(np.abs(x)/40)**1.15))
    side = np.abs(x)-(w-np.clip(mid-z, 0, None)*(w-xc)/back)
    f = smax(even(np.broadcast_to(z-zf, s.field.shape).copy()), side, 5)
    f = smax(f, even(np.broadcast_to(zb-z, s.field.shape).copy()), 4)
    s.field[:] = f
    rosette()
    neck(2070)
    return clay(898, 2044)


def relief(xs, ys):
    """The cloth over her left hip: two smooth petals of skin in thin rolled hems, the long hem over the thighs, the folds that run to the edge."""
    X, Y = np.meshgrid(xs, ys, indexing='ij')
    q = np.stack([X.ravel(), Y.ravel()], 1)
    near = (X.ravel() > -210) & (Y.ravel() > 960) & (Y.ravel() < 1460)
    out = np.zeros(len(q))

    def away(rows):
        p = np.array(spline(rows, 6))
        a, b = p[:-1], p[1:]
        e = b[:, :2]-a[:, :2]
        dx, dy = q[near, 0][:, None]-a[:, 0], q[near, 1][:, None]-a[:, 1]
        k = np.clip((dx*e[:, 0]+dy*e[:, 1])/np.maximum((e**2).sum(1), 1e-9), 0, 1)
        d = np.hypot(dx-k*e[:, 0], dy-k*e[:, 1])
        i = d.argmin(1)
        at = np.arange(len(i))
        return d[at, i], a[i]+(b[i]-a[i])*k[at, i][:, None]

    def line(rows, sharp=1.5):  # x, y, height, half width
        d, p = away(rows)
        v = p[:, 2]*np.exp(-(d/np.maximum(p[:, 3]*1.25, .5))**sharp)
        old = out[near]
        out[near] = np.where(p[:, 2] > 0, np.maximum(old, v)+.25*np.minimum(np.maximum(old, 0), v), old+v)

    def patch(rows, high, edge):
        ring = np.array(spline(rows+rows[:1], 8))[:, :2]
        a, b = ring, np.roll(ring, -1, 0)
        px, py = q[near, 0][:, None], q[near, 1][:, None]
        hit = ((a[:, 1] > py) != (b[:, 1] > py)) & (px < (b[:, 0]-a[:, 0])*(py-a[:, 1])/np.where(b[:, 1] == a[:, 1], 1e-9, b[:, 1]-a[:, 1])+a[:, 0])
        d = np.hypot(px-a[:, 0], py-a[:, 1]).min(1)
        out[near] += np.where(hit.sum(1) % 2 == 1, high*(1-np.exp(-d/edge)), 0)

    cloth = [(-20, 1186), (120, 1188), (257, 1176), (326, 1206), (322, 1130), (296, 1070), (252, 1012), (216, 1020), (196, 1092), (150, 1136), (70, 1166)]
    patch(cloth, 8, 14)
    upper = [(122, 1414), (139, 1389), (162, 1372), (187, 1362), (203, 1340), (213, 1309), (220, 1281), (226, 1262), (198, 1256), (167, 1262), (139, 1281), (126, 1306), (121, 1338), (119, 1381)]
    lower = [(104, 1207), (139, 1225), (171, 1231), (203, 1229), (230, 1216), (252, 1194), (221, 1177), (185, 1180), (153, 1192), (124, 1201)]
    patch(upper, 9, 16)
    patch(lower, 9, 12)
    line([(112, 1420, -1, 5), (113, 1380, -6, 7), (116, 1330, -7, 8), (126, 1288, -7, 8), (158, 1254, -7, 8), (200, 1246, -5, 7)])
    line([(118, 1420, 3, 5), (139, 1392, 12, 6), (162, 1375, 14, 7), (187, 1366, 13, 7), (205, 1342, 11, 7), (215, 1309, 11, 7), (222, 1282, 12, 7), (236, 1262, 12, 8), (260, 1250, 11, 8), (286, 1230, 11, 9), (308, 1206, 10, 9), (322, 1188, 8, 9)])
    line([(190, 1366, 9, 6), (204, 1372, 5, 5), (232, 1374, 0, 4)])
    line([(196, 1356, 6, 8), (230, 1312, 8, 10), (270, 1295, 1, 8)])
    line([(228, 1274, 8, 7), (258, 1270, 7, 7), (290, 1262, 1, 7)])
    line([(125, 1400, 0, 3), (143, 1356, 3, 4), (171, 1312, 0, 4)])
    line([(-168, 1203, 0, 5), (-120, 1199, 9, 7), (-40, 1194, 15, 9), (30, 1193, 17, 9), (90, 1205, 16, 9), (139, 1228, 14, 8), (171, 1235, 13, 7), (203, 1233, 12, 7), (231, 1220, 12, 7), (254, 1196, 11, 7), (276, 1184, 9, 8), (308, 1182, 7, 9)])
    line([(70, 1190, 2, 6), (120, 1196, 11, 7), (153, 1186, 12, 7), (190, 1174, 12, 7), (225, 1171, 12, 7), (262, 1172, 11, 8), (316, 1156, 9, 9)])
    line([(110, 1168, 3, 6), (160, 1154, 10, 8), (220, 1148, 11, 9), (310, 1122, 9, 10)])
    line([(168, 1126, 3, 6), (210, 1118, 9, 8), (296, 1086, 9, 10)])
    line([(196, 1086, 2, 5), (236, 1074, 8, 8), (280, 1046, 7, 9)])
    for a, b in ((221, 1134), (262, 1136), (239, 1111), (264, 1108), (262, 1206)):  # five pearls lost in the folds
        line([(a-.4, b, 15, 6), (a+.4, b, 15, 6)], 3)
    X_ = np.abs(X)/np.interp(Y, OUT[:, 0], OUT[:, 1])
    return out.reshape(X.shape)*(1-.75*ease((X_-.86)/.14))


def rosette():
    """The plate round the sound hole, the hole, its moulding, the scrolls under it."""
    cx, cy, R, H = 0, 1412, 112, 62
    ring = lambda r, n=48: [(cx+r*np.sin(a), cy+r*np.cos(a)) for a in np.linspace(0, 2*np.pi, n+1)]
    front([(a, b, 3.2) for a, b in ring(R)], 3, 2)
    oval([cx, cy, 88], [H-3, H-3, 16], 3, True)
    front([(a, b, 3.4) for a, b in ring(H+3)], 3.5, 2)
    for a in np.arange(1.15, 2*np.pi-1.1, .43):  # low scrolls on the plate
        p, r = (cx+86*np.sin(a), cy+86*np.cos(a)), 11
        front([(p[0]+r*np.sin(t+a), p[1]+r*np.cos(t+a), 2.6) for t in np.linspace(0, 5.2, 9)], 2.4, 2)
    for px, py, r, way in ((21, 1293, 15, 1), (61, 1297, 13, 1), (93, 1322, 10, 1), (41, 1265, 11, -1), (15, 1252, 12, 1)):
        both(lambda q: front([(q*(px+way*r*(1-.11*t)*np.sin(t)), py+r*(1-.11*t)*np.cos(t), 3.2) for t in np.linspace(-.6, 7.2, 15)], 4, 2))
    front([(0, 1242, 3), (0, 1230, 5), (0, 1216, 3)], 5, 2)


def neck(top=2040):
    """The fingerboard: a flat slab from the scroll to the sound hole."""
    x, y, z = np.ix_(*s.coord)
    half = np.interp(s.coord[1], [1440, 1700, 2110], [55, 47, 41])[None, :, None]
    back = np.interp(s.coord[1], [1440, 1640, 1760, 2110], [60, 34, 26, 44])[None, :, None]
    hole = 62+4-np.hypot(x, y-1412)  # it ends in the curve of the sound hole
    f = smax(smax(np.abs(x)-half, z-NECK, 6), smax(back-z, np.maximum(1440-y, y-top), 4), 14)
    f = smax(f, hole, 3)
    s.field[:] = smin(s.field, f, 5)


# ---- the head, the throat and the crossed hands ----
FACE = 2318.  # the chin


#: the scroll from behind by its height: half breadth, the back, the front of the sheet, where the hair ends before the ear, how round its back is
SCROLL = [(2010, 44, 38.5, 72, 0, 6), (2040, 44, 38.5, 70, 0, 6), (2056, 54, 31, 67, 0, 8), (2076, 69, 19, 58, 0, 8), (2100, 86, 2, 42, 0, 8), (2130, 107, -26, 16, 0, 8), (2156, 124, -51, -8, 0, 8), (2176, 135, -72, -30, 0, 9), (2190, 135, -87, -46, 0, 10), (2199, 112, -96, -58, -60, 10), (2212, 86, -108, -74, -78, 11), (2226, 66, -120, -90, -94, 12), (2243, 52, -132, -104, -108, 12), (2266, 45, -144, -116, -122, 13), (2292, 43.5, -155, -126, -134, 14), (2327, 46.5, -165, -130, -131, 20), (2360, 54, -168, -124, -124, 34), (2385, 62, -166, -116, -114, 48), (2405, 69, -160, -106, -104, 60), (2422, 71, -152, -92, -90, 68), (2442, 67.5, -139, -60, -56, 70), (2462, 58.5, -121, -30, -26, 66), (2480, 46, -101, -10, -6, 52), (2494, 32, -82, 4, 8, 36), (2504, 17, -64, 2, 2, 20), (2511, 1, -44, -30, -30, 8)]
TILT = np.radians(9)


def face_at(p):
    """From the upright face, chin at the zero, to its place on the throat: bent down a little."""
    x, y, z = p
    y, z = y-90, z+20
    return [x, FACE+90+y*np.cos(TILT)-z*np.sin(TILT), -58+z*np.cos(TILT)+y*np.sin(TILT)]


def f_oval(mid, r, k, cut=False, axes=None):
    turn = np.array([[1, 0, 0], [0, np.cos(TILT), np.sin(TILT)], [0, -np.sin(TILT), np.cos(TILT)]])
    oval(face_at(mid), r, k, cut, axes=turn if axes is None else np.asarray(axes)@turn)


def f_cord(rows, k, cut=False):
    cord([(*face_at(q[:3]), q[3]) for q in rows], k, cut)


def head(pitch=2.):
    s.reset([-160, 2022, -190], [160, 2530, 122], pitch)
    x, y, z = np.ix_(*s.coord)
    W, zb, zf, way, D = table(SCROLL, s.coord[1])
    u = np.clip(np.abs(x)/np.maximum(W, 1), 0, 1)
    strand = 1.4*np.cos(2*np.pi*(2.6*u+.15))*ease((y-2110)/90)*ease((2470-y)/60)*ease((1-u)/.2)  # strands comb down from the crown and open over the shoulders
    zb = zb+D*(1-np.sqrt(1-.97*u*u))+strand
    top = ease((y-2205)/40)
    sheet = even(smax(smax(smax(zb-z, z-(zf*(1-top)+way*top), 5), np.abs(x)-W, 4), y-2446, 20))
    s.field[:] = 1000
    f_oval([0, 102, -44], [62, 84, 84], 10)  # the crown: smooth hair over the skull
    f_oval([0, 126, 0], [49.5, 52, 53], 22)
    cap = s.field+2.2*np.exp(-(x/2.6)**2)*ease((y-2440)/20)
    brow = np.interp(np.abs(s.coord[0]), [0, 5, 11, 18, 28, 39, 48, 54, 57, 60], [2472, 2476.5, 2482, 2484.5, 2482, 2472, 2457, 2438, 2418, 2390])[:, None, None]
    open_ = even(smin(np.broadcast_to(brow-y, s.field.shape), z-np.minimum(way, -62+(y-2450)*.9), 8))  # her face is free to behind the ears, the hair line dips in the middle
    hair = smin(smax(cap, open_, 4), sheet, 12)
    hair = hair+.9*np.cos((way-z)/3.4)*ease((y-2330)/50)*ease((2470-y)/40)*ease((np.abs(x)-30)/14)*ease((way-z)/8)  # and sweep back over the ear
    s.field[:] = 1000
    f_oval([0, 98, -38], [52, 84, 78], 10)
    face()
    s.section([(2206, 0, -82, 52, 12), (2224, 0, -92, 47, 15), (2244, 0, -100, 38, 21), (2274, 0, -101, 32.5, 28), (2312, 0, -92, 32, 32), (2352, 0, -80, 33, 33)], 1, 14)
    both(lambda q: cord([(q*20, 2336, -66, 8), (q*6, 2240, -80, 6)], 12))
    both(lambda q: cord(spline([(q*7, 2226, -70, 4.5), (q*40, 2216, -66, 5), (q*84, 2204, -62, 4)]), 12))  # the collar bones
    s.field[:] = np.where(y < 2300, smin(s.field, hair, 12), smin(s.field, hair, 2))
    neck(2078)
    hands()
    for a, b in ((-4.6, 2150), (4.6, 2150), (0, 2143)):  # the heart
        oval([a, b, 2], [6.6, 7.4, 8], 2)
    v, f = clay(2036)
    t = ease((v[:, 1]-2240)/90)*np.radians(7)  # the head turns a little to her left
    a, b = v[:, 0].copy(), v[:, 2]+90
    v[:, 0], v[:, 2] = a*np.cos(t)+b*np.sin(t), b*np.cos(t)-a*np.sin(t)-90
    return v, f


def face():
    """A young narrow face: high round forehead, arched brows, large lowered lids, a short straight nose, full lips."""
    f_oval([0, 76, -2], [47.5, 75, 52], 14)
    f_oval([0, 128, 2], [45, 46, 48], 16)
    f_oval([0, 31, 9], [34, 31, 38], 18)
    f_oval([0, 13, 36], [12, 11.5, 12], 16)
    def side(q):
        f_oval([q*26, 66, 27], [19, 22, 22], 18)
        f_oval([q*24.5, 93, 63], [17, 11, 10], 14, True)
        f_oval([q*25, 90.5, 37.5], [15.5, 10, 11], 3)  # the lowered lid over the ball of the eye
        f_cord(spline([(q*10, 108, 44.2, 2), (q*22, 113.5, 43.6, 2), (q*35, 113.5, 37, 1.9), (q*46, 105, 25, 1.2)]), 10)
        f_cord(spline([(q*12, 93.5, 47, .8), (q*18, 99.5, 47.8, 1), (q*27, 100.5, 45.4, 1), (q*38, 94, 36.5, .8)]), 1.6, True)
        f_cord(spline([(q*10.5, 88, 47.5, .8), (q*17, 84, 50.4, 1.1), (q*25, 82.5, 49.6, 1.1), (q*34, 85, 43, 1), (q*40, 89, 36, .7)]), 1.2, True)
        f_cord(spline([(q*12, 84, 45.6, 1), (q*19, 79.8, 47.4, 1.2), (q*28, 79.4, 45, 1.2), (q*37, 84, 37.5, .8)]), 4)
        f_oval([q*6.6, 60.5, 62], [5, 4.4, 7], 4)
        f_oval([q*53, 72, -32], [5, 21, 13], 3, axes=s.roll(-q*.10))  # the ear before the hair
        f_oval([q*58.5, 75, -30], [3.4, 12, 7], 2, True)
        f_oval([q*52, 53, -24], [4.5, 7, 6.5], 4)
    both(side)
    f_cord(spline([(0, 112, 47, 3.8), (0, 97, 52.5, 3.9), (0, 80, 60.5, 4.3), (0, 66, 68.5, 4.9)]), 7)
    f_oval([0, 63.5, 69], [5.6, 4.8, 6], 3)
    f_cord([(0, 56, 53, 3), (0, 46, 52, 3)], 8)
    f_cord(spline([(-19.5, 38, 40.6, 1.2), (-10.5, 40.8, 48.8, 2.6), (-3.8, 42.8, 52.6, 3), (0, 42, 53, 2.8), (3.8, 42.8, 52.6, 3), (10.5, 40.8, 48.8, 2.6), (19.5, 38, 40.6, 1.2)]), 4.5)
    f_cord(spline([(-16, 35.2, 42.6, 1.6), (-8, 32.8, 48.8, 3.2), (0, 31.8, 50.6, 3.7), (8, 32.8, 48.8, 3.2), (16, 35.2, 42.6, 1.6)]), 4.5)
    f_cord(spline([(-19.5, 37.6, 42.8, .9), (-9.5, 37.6, 52.4, 1.1), (0, 36.8, 56.2, 1.1), (9.5, 37.6, 52.4, 1.1), (19.5, 37.6, 42.8, .9)]), 1, True)


def hands():
    """The arms rise from the neck of the guitar, cross at the wrists and lie on the shoulders with the fingers over the rim."""
    def hand(q):
        over = 5 if q > 0 else 0
        cord(spline([(q*15, 2050, 66, 20), (q*27, 2082, 73+over, 21.5), (q*46, 2120, 47+over, 18), (q*64, 2152, 14, 15.5)]), 9)
        a, b = np.array([q*58., 2146, 18]), np.array([q*99., 2188, -28])
        d = s.unit(b-a)
        p = s.unit(np.cross([0, .7, .7], d))*(1 if q > 0 else -1)
        n = np.cross(d, p)
        if n[2] < 0:
            n = -n
        oval((a+b)/2, [42, 25, 11.5], 9, axes=np.array([d, p, n]))
        for o, long in ((-18, 33), (-6, 40), (6, 41), (17.5, 34)):
            k = b+p*o*1.05-d*4
            tip = k+d*long+p*o*.36
            cord(spline([(*(k-d*16-n*1), 6), (*(k+n*3), 7.4), (*(k+d*long*.55+n*1), 6.8), (*(tip-n*9), 6.1), (*(tip+d*1-n*24), 4.8)], 4), 2.5)
    hand(-1)
    hand(1)


# ---- the skirt ----
TOP = 940.
AROUND = np.radians([0, 45, 90, 112, 135, 160, 180, 200, 225, 250, 270, 315, 360])
#: how far the skirt stands from the neck's axis at the waist, at the knees (350 mm) and on the ground, by four photographs whose cameras were solved off the guitar (5798, 5936, 11-59-50, 5803):
#: nearly flat before her, all of it swept back and to her left
WAIST = [182, 216, 256, 282, 296, 300, 312, 348, 322, 268, 214, 168, 182]
KNEES = [138, 106, 140, 320, 530, 486, 412, 402, 296, 232, 166, 138, 138]
FLOOR = [184, 150, 190, 455, 745, 700, 570, 450, 298, 220, 186, 150, 184]
#: folds: crest by (angle from her front to her left, height), how far it stands out, half width in mm, the height it starts at. The first four were traced on 11-59-50 and carried onto the cloth along the solved camera
FOLDS = [([(-34, 900), (-27, 808), (-5, 720), (15, 608), (42, 432), (80, 317), (91, 201), (95, 105), (97, 20)], 50, 46, 930),
         ([(-22, 900), (-14, 788), (16, 677), (49, 544), (94, 410), (104, 286), (108, 183), (110, 90), (111, 20)], 58, 50, 930),
         ([(18, 900), (34, 769), (78, 591), (104, 465), (112, 390), (117, 277), (120, 169), (122, 20)], 46, 46, 900),
         ([(92, 860), (112, 690), (120, 578), (126, 300), (130, 20)], 42, 42, 860),
         ([(20, 300), (24, 108), (14, 20)], 14, 30, 300), ([(48, 260), (56, 97), (58, 20)], 15, 28, 260),
         ([(-88, 930), (-84, 20)], 16, 22, 930), ([(-64, 930), (-60, 20)], 16, 24, 930), ([(140, 930), (147, 20)], 34, 46, 930), ([(163, 950), (167, 20)], 44, 40, 950),
         ([(178, 950), (177, 20)], 34, 36, 950), ([(203, 900), (200, 20)], 24, 56, 900), ([(232, 940), (228, 20)], 24, 50, 940)]
#: hollows the same way
DENTS = [([(-40, 900), (-21, 622), (-11, 436), (10, 277), (52, 132), (80, 20)], 13, 40, 880), ([(150, 720), (156, 300), (160, 20)], 40, 62, 720), ([(171, 950), (172, 20)], 24, 26, 950)]
#: where the folds run out over the train, traced the same way: crest on the ground (x, z), height, half width
ROLLS = [([(230, -6), (288, 3), (366, 60), (500, 66), (611, 58), (722, 88)], 44, 40), ([(330, -120), (496, -154), (582, -172), (657, -118)], 54, 46), ([(480, -270), (575, -231), (655, -150)], 34, 40),
         ([(60, 130), (34, 200), (-20, 262)], 26, 24), ([(90, 110), (110, 145), (199, 278)], 28, 26), ([(-120, 60), (-230, 110), (-330, 120)], 16, 34)]


def around(values, a):
    q = np.asarray(a) % (2*np.pi)
    v = np.array(values, float)
    m = (np.roll(v[:-1], -1)-np.roll(v[:-1], 1))/(np.roll(AROUND[:-1], -1)-np.roll(AROUND[:-1], 1)+2*np.pi*np.isin(np.arange(12), (0, 11)))
    m = np.append(m, m[0])
    i = np.clip(np.searchsorted(AROUND, q)-1, 0, 11)
    h = AROUND[i+1]-AROUND[i]
    t = np.clip((q-AROUND[i])/h, 0, 1)
    return (1+2*t)*(1-t)**2*v[i]+t*(1-t)**2*h*m[i]+t*t*(3-2*t)*v[i+1]-t*t*(1-t)*h*m[i+1]


def reach(a, y):
    """How far the skirt stands from the middle at an angle and a height."""
    up = np.interp(y, [350, 420, 500, 600, 730, 800, 940], [1, .8, .58, .38, .18, .09, 0])
    low = np.interp(y, [-60, 0, 40, 90, 125, 167, 207, 270, 350], [1.05, 1.04, 1, .87, .74, .57, .41, .19, 0])
    r = np.where(y > 350, around(WAIST, a)*(1-up)+around(KNEES, a)*up, around(KNEES, a)*(1-low)+around(FLOOR, a)*low)
    base = lambda q: np.where(y > 350, around(WAIST, q)*(1-up)+around(KNEES, q)*up, around(KNEES, q)*(1-low)+around(FLOOR, q)*low)
    lean = np.minimum(np.sqrt(1+((base(a+.03)-base(a-.03))/.06/r)**2), 1.7)  # the cloth does not stand square to the radius everywhere
    add = 0
    for kind, rows in ((1, FOLDS), (-1, DENTS)):
        for crest, high, wide, start in rows:
            b, h = np.array(crest, float).T
            d = ((a-np.radians(np.interp(y, h[::-1], b[::-1]))+np.pi) % (2*np.pi)-np.pi)*r*lean/wide
            rise = np.clip((start-y)/start*1.7, 0, 1)**.8
            if kind > 0:  # steep below, rounded above, a hollow under the steep side
                add = add+high*rise*lean*(np.where(d < 0, np.exp(-(np.abs(d)/.75)**1.9), np.exp(-(np.abs(d)/1.3)**1.5))-.22*np.exp(-((d+1.6)/.8)**2))
            else:
                add = add-high*rise*lean*np.exp(-d*d)
    r = r-6*np.clip((TOP-y)/TOP, 0, 1)+add
    c = PLATE[0]*np.sin(a)+PLATE[1]*np.cos(a)  # never past the hem of the train
    end = c+np.sqrt(np.maximum((PLATE[2]-28)**2-PLATE[0]**2-PLATE[1]**2+c*c, 0))
    return end-16*np.logaddexp(0, (end-r)/16)


def solid(grid, close=True):
    """Triangles of a net of rows, closed round if asked."""
    n, m = grid.shape[:2]
    idx = np.arange(n*m).reshape(n, m)
    if close:
        idx = np.c_[idx, idx[:, 0]]
    a, b, c, d = idx[:-1, :-1], idx[:-1, 1:], idx[1:, 1:], idx[1:, :-1]
    return grid.reshape(-1, 3), np.stack([a, b, c, a, c, d], -1).reshape(-1, 3)


def skirt():
    a = np.linspace(0, 2*np.pi, 720, endpoint=False)
    rows = []
    for y in np.r_[-30, 4, 10, 17, 25, 35, 47, 62, 80, 100, np.linspace(122, TOP, 60)]:
        r = reach(a, np.full_like(a, y))
        rows.append(np.c_[r*np.sin(a), y+0*a, r*np.cos(a)])
    top = np.array(rows[-1])
    rows.append(np.c_[top[:, 0]*.3, top[:, 1]+14, top[:, 2]*.3])
    return s.join([solid(np.array(rows)), ribbon()])


def ribbon():
    """A student's ribbon falls from the waist by her right side to the ground, bent in three places."""
    a = np.radians(-43)
    out, side = np.array([np.sin(a), 0, np.cos(a)]), np.array([np.cos(a), 0, -np.sin(a)])
    rows = []
    for y, off, slip in ((800, 2, 0), (640, 7, 1), (470, 12, 0), (330, 22, -2), (318, 14, 0), (246, 26, 2), (234, 15, 2), (160, 31, -2), (148, 19, 0), (70, 40, 4), (34, 62, 8), (26, 130, 12)):
        q = out*(float(reach(a, np.float64(y)))+off+10)+side*slip+np.array([0, y, 0])
        rows.append([q-side*19, q-side*7+out*2, q+side*7+out*2, q+side*19])
    return slab(np.array(rows)[::-1], out, 7.)


PLATE = (170., 45., 688.)


def train():
    """The train of the skirt on the ground: a round sheet with rays of fine folds and a torn hem."""
    n = 300
    a = np.linspace(0, 2*np.pi, n, endpoint=False)
    hem = PLATE[2]*(1+.03*np.sin(3*a+.6)+.02*np.sin(7*a+2)+.012*np.sin(17*a+1)+.010*np.sin(29*a+2)-.022*(rng.random(n) < .12)-.13*np.exp(-((a-1.5)/.24)**2))
    rows = []
    waves = [(k, rng.uniform(0, 6.28), rng.uniform(.5, 1)) for k in (5, 9, 14, 19, 25, 31, 38)]
    fine = sum(w*np.sin(k*a+o+.9*np.sin(2*a+o)) for k, o, w in waves)
    for u in [0, *np.linspace(.12, .96, 22), 1, 1.004, 1.0001]:
        top = np.interp(u, [0, .32, .52, .88, .95, 1], [20, 22, 24, 24, 22, 19])
        y = np.full(n, 6 if u == 1.004 else -150 if u == 1.0001 else top, float)
        px, pz = PLATE[0]+hem*u*np.sin(a), PLATE[1]+hem*u*np.cos(a)
        if 0 < u <= 1:
            b = np.arctan2(px, pz)
            y += u**2.6*5*(fine+.5*np.sin(44*a+12*u))*(u < 1)+44*np.exp(-np.maximum(np.hypot(px, pz)-reach(b, np.full(n, 30.)), 0)/40)
            for line, high, wide in ROLLS:
                q = np.array(line, float)
                best, part = np.full(n, 1e9), np.zeros(n)
                for k in range(len(q)-1):
                    e = q[k+1]-q[k]
                    s_ = np.clip(((px-q[k, 0])*e[0]+(pz-q[k, 1])*e[1])/(e@e), 0, 1)
                    d = np.hypot(px-q[k, 0]-s_*e[0], pz-q[k, 1]-s_*e[1])
                    part = np.where(d < best, (k+s_)/(len(q)-1), part)
                    best = np.minimum(best, d)
                y += high*(1-.45*part)*np.exp(-(best/wide)**2)
            y *= np.clip((np.hypot(px, pz)-reach(b, np.full(n, 50.))+34)/24, 0, 1)  # under the skirt it stays low
        rows.append(np.c_[px, y, pz])
    v, f = solid(np.array(rows)[::-1])
    return v, f


# ---- roses, leaves and sheets at the waist ----
PACK = [204, 246, 284, 300, 302, 300, 312, 336, 318, 262, 222, 206, 204]


def on(deg, y, lift=0.):
    """A place on the girdle or the skirt under it, and the way out of it there."""
    a = np.radians(deg)
    r = lambda b, h: max(float(around(PACK, b))*(1-.6*abs(h-912)/120) if h > 800 else 0, float(reach(np.array(b), np.array(float(h)))))
    p = np.array([r(a, y)*np.sin(a), y, r(a, y)*np.cos(a)])
    side = np.array([r(a+.12, y)*np.sin(a+.12), y, r(a+.12, y)*np.cos(a+.12)])-p
    n = np.cross(side, [0, 1, 0])
    n = s.unit(n if n@[np.sin(a), 0, np.cos(a)] > 0 else -n)
    return p+n*lift, n


def girdle():
    """Cloth gathered round the waist."""
    s.reset([-360, 780, -412], [372, 1010, 312], 5.)
    a = np.linspace(0, 2*np.pi, 40)
    at = lambda b, k, y, r: (around(PACK, b)*np.sin(b)*k, y, around(PACK, b)*np.cos(b)*k, r)
    cord([at(b, .80, 922+8*np.sin(3*b+1), 30+4*np.sin(5*b)) for b in a], 10)
    oval([0, 912, -6], [200, 40, 186], 20)
    cord([at(b, .60, 950+5*np.sin(3*b), 27+4*np.sin(5*b+1)) for b in a], 24)
    cord(spline([(-150, 932, 126, 24), (-204, 920, 96, 38), (-234, 894, 52, 36), (-226, 860, 4, 22)]), 18)  # the knot on her right
    cord(spline([(206, 930, 84, 22), (258, 912, 52, 30), (280, 884, 14, 27), (272, 850, -24, 18)]), 18)
    x, y, z = np.ix_(*s.coord)  # the cloth is crumpled: slanting ridges of uneven height
    b = np.arctan2(x, z)
    u = 6.5*b+(y-900)/27+.9*np.sin(2*b+.7)+.5*np.sin(y/19+3*b)
    v_ = 10.5*b-(y-900)/21+.8*np.sin(3*b+2)
    s.field -= (13*(1-np.abs(np.sin(u))**.8)*(.6+.4*np.sin(3*b+1))+7*(1-np.abs(np.sin(v_))**.9)-7).astype('f')
    return clay()


def sheet(deg, y, lift, w, h, roll, tip, bend=.0, yaw=0.):
    """A sheet of music, 7 mm thick, as a bent plate: roll in its plane, tip its top back, bend it about its height."""
    p, n = on(deg, y, lift)
    c_, s_ = np.cos(np.radians(yaw)), np.sin(np.radians(yaw))
    n = np.array([n[0]*c_+n[2]*s_, 0, n[2]*c_-n[0]*s_])
    u = np.cross([0, 1., 0], n)
    t = np.radians(tip)
    up, n = np.array([0, np.cos(t), 0])-n*np.sin(t), n*np.cos(t)+np.array([0, np.sin(t), 0])
    r = np.radians(roll)
    u, up = u*np.cos(r)+up*np.sin(r), up*np.cos(r)-u*np.sin(r)
    i, j = np.meshgrid(np.linspace(-1, 1, 5), np.linspace(-1, 1, 3))
    q = p+(i*w/2)[..., None]*u+(j*h/2)[..., None]*up-(bend*(i**2)*w/2+.04*h*(j-1)**2*bend)[..., None]*n
    return slab(q, n, 7.)


def slab(q, n, thick):
    a, b = solid(q+n*thick/2, False), solid(q-n*thick/2, False)
    m, k = q.shape[:2]
    idx = np.arange(m*k).reshape(m, k)
    ring = np.r_[idx[0, :-1], idx[:-1, -1], idx[-1, :0:-1], idx[:0:-1, 0]]
    nxt = np.roll(ring, -1)
    f = np.vstack([a[1], b[1][:, ::-1]+m*k, np.c_[ring, ring+m*k, nxt+m*k], np.c_[ring, nxt+m*k, nxt]])
    v = np.vstack([a[0], b[0]])
    e = v[a[1][:, 1]]-v[a[1][:, 0]], v[a[1][:, 2]]-v[a[1][:, 0]]
    return (v, f) if (np.cross(*e)@n).sum() > 0 else (v, f[:, ::-1])


def sheets():
    return s.join([
        sheet(134, 560, 12, 220, 170, 34, 20, .08), sheet(112, 650, 20, 160, 190, 22, 20, .08), sheet(80, 690, 30, 180, 210, -28, 18, .08), sheet(50, 690, 16, 104, 210, 34, 8, .04), sheet(102, 768, 42, 180, 180, 14, 14, .10),
        sheet(64, 786, 46, 190, 190, -38, 14, .10), sheet(50, 838, 60, 190, 130, -4, 26, .16), sheet(-22, 800, 20, 200, 120, 14, 10, .16), sheet(14, 806, 30, 190, 96, 4, 14, .14), sheet(2, 868, 30, 320, 110, -3, 40, .28)])


def leaf(deg, y, turn, long=90., wide=60., lift=26., tip=24.):
    """A rose leaf: pointed, folded along its rib."""
    k = rng.uniform(.82, 1.2)
    long, wide = long*k, wide*k*rng.uniform(.88, 1.12)
    p, n = on(deg+rng.uniform(-2, 2), y+rng.uniform(-8, 8), lift+rng.uniform(-7, 9))
    u, t, r = np.cross([0, 1., 0], n), np.radians(tip+rng.uniform(-14, 18)), np.radians(turn+rng.uniform(-24, 24))
    up, n = np.array([0, np.cos(t), 0])-n*np.sin(t), n*np.cos(t)+np.array([0, np.sin(t), 0])
    d, w = up*np.cos(r)+u*np.sin(r), u*np.cos(r)-up*np.sin(r)
    at = lambda k, o, e: p+d*long*k+w*wide*o+n*e
    rib = [at(-.5, 0, -6), at(-.2, 0, 3), at(.15, 0, 4), at(.5, 0, -9)]
    left = [at(-.30, -.38, 7), at(-.02, -.50, 7), at(.27, -.31, 1)]
    right = [at(-.30, .38, 7), at(-.02, .50, 7), at(.27, .31, 1)]
    v = np.array(rib+left+right)
    f = [(0, 1, 4), (1, 5, 4), (1, 2, 5), (2, 6, 5), (2, 3, 6), (0, 7, 1), (1, 7, 8), (1, 8, 2), (2, 8, 9), (2, 9, 3)]
    f = np.array(f)
    if (np.cross(v[f[:, 1]]-v[f[:, 0]], v[f[:, 2]]-v[f[:, 0]])@n).sum() < 0:
        f = f[:, ::-1]
    m = len(v)
    under = v-n*9
    rim = np.array([0, 4, 5, 6, 3, 9, 8, 7])
    e = np.c_[rim, np.roll(rim, -1)]
    walls = np.vstack([np.c_[e[:, 0], e[:, 0]+m, e[:, 1]+m], np.c_[e[:, 0], e[:, 1]+m, e[:, 1]]])
    q = np.vstack([v, under])
    c_ = q[walls].mean(1)-p
    out = np.einsum('ij,ij->i', np.cross(q[walls[:, 1]]-q[walls[:, 0]], q[walls[:, 2]]-q[walls[:, 0]]), c_)
    walls = np.where((out < 0)[:, None], walls[:, ::-1], walls)
    return q, np.vstack([f, walls])


def leaves():
    front_ = [(-16, 930, -70), (-8, 942, -25), (-14, 896, -110, 50, 34), (-5, 886, -150, 56, 38), (9, 866, 170, 70, 48), (26, 946, 30), (34, 930, 62), (38, 902, 78), (30, 872, 118), (40, 850, 128), (31, 830, 165), (22, 842, -168), (44, 884, 96), (27, 908, 50), (48, 924, 70)]
    # behind, a branch hangs from the waist to the sheets and another beside the knot
    back = [(128, 934, 30), (140, 940, -20), (152, 934, -50), (120, 905, 70), (133, 900, 110), (146, 902, 160), (158, 896, -95), (124, 872, 95), (137, 866, 140), (150, 864, -160), (130, 836, 120), (143, 832, 170), (155, 830, -130), (126, 802, 110), (138, 798, 150), (149, 796, -165),
            (133, 766, 130), (145, 760, 180), (155, 764, -125), (138, 730, 150), (150, 724, -160), (135, 694, 115), (145, 690, 170), (154, 696, -130), (141, 656, 160), (149, 650, -165), (145, 618, 180),
            (184, 930, 20), (196, 926, -30), (208, 914, -60), (188, 894, 130), (200, 890, -170), (211, 880, -110), (192, 856, 155), (203, 850, -140), (190, 818, 140), (200, 812, -160), (193, 778, 165), (201, 770, -150), (196, 736, 180)]
    spray = [(40, 838, 180, 92, 62, 34), (33, 850, 140, 80, 54, 36), (48, 850, -140, 80, 54, 36), (24, 934, 20, 84, 58, 30), (32, 926, 75, 84, 58, 32), (43, 922, 20, 78, 54, 30), (52, 910, 95, 80, 54, 28), (36, 894, 110, 74, 52, 34), (21, 876, -160, 78, 52, 34), (-22, 938, -40, 74, 50, 24), (-3, 942, 15, 74, 50, 22)]
    return s.join([leaf(*q) for q in front_+spray]+[leaf(*q) for q in back])


def rose(deg, y, size, lift):
    """A full rose: a bud and three rounds of petals that open more and more."""
    p, n = on(deg, y, lift)
    n = s.unit(n+[0, .35, 0])
    u = s.unit(np.cross([0, 1., 0], n))
    w = np.cross(n, u)
    parts = []
    for ring, (count, r0, r1, h0, h1, span) in enumerate(((2, .10, .20, -.1, .62, 2.3), (3, .22, .44, -.15, .56, 1.5), (4, .36, .74, -.25, .44, 1.2), (5, .50, 1.02, -.35, .2, 1.05))):
        for i in range(count):
            a0 = 2*np.pi*i/count+ring*.7
            a, t = np.meshgrid(np.linspace(-span/1.6, span/1.6, 6), np.linspace(0, 1, 4))
            lip = 1-.34*(a/(span/1.6))**2
            r = size*(r0+(r1-r0)*t**1.5*lip+.03*a)
            z = size*(h0+(h1-h0)*np.sin(t*np.pi/2*1.08)*lip)
            q = p+(r*np.cos(a+a0))[..., None]*u+(r*np.sin(a+a0))[..., None]*w+z[..., None]*n
            m = np.gradient(q, axis=0)
            k = np.gradient(q, axis=1)
            nn = np.cross(k, m)
            nn /= np.maximum(np.linalg.norm(nn, axis=2), 1e-6)[..., None]
            parts.append(slab2(q, nn*size*.05))
    return s.join(parts)


def slab2(q, off):
    """A bent sheet with its own way out at each point."""
    a, b = q+off, q-off
    m, k = q.shape[:2]
    va, fa = solid(a, False)
    vb, fb = solid(b, False)
    idx = np.arange(m*k).reshape(m, k)
    ring = np.r_[idx[0, :-1], idx[:-1, -1], idx[-1, :0:-1], idx[:0:-1, 0]]
    nxt = np.roll(ring, -1)
    v = np.vstack([va, vb])
    e = np.cross(v[fa[:, 1]]-v[fa[:, 0]], v[fa[:, 2]]-v[fa[:, 0]])
    ok = np.einsum('ij,ij->i', e, off.reshape(-1, 3)[fa[:, 0]]).sum() > 0
    f = np.vstack([fa, fb[:, ::-1]+m*k, np.c_[ring, ring+m*k, nxt+m*k], np.c_[ring, nxt+m*k, nxt]])
    return v, (f if ok else f[:, ::-1])


def roses():
    return s.join([rose(17, 912, 60, 24), rose(-7, 918, 34, 24), rose(-30, 914, 30, 30)])


PARTS = {'body': body, 'head': head, 'skirt': skirt, 'girdle': girdle, 'sheets': sheets, 'roses': roses, 'leaves': leaves, 'train': train}
#: the metal of each part; how many triangles it keeps near, in the middle distance and far
CAST = {'warm': {'body': (4400, 620, 84)}, 'worn': {'head': (4300, 640, 70), 'train': (1000, 260, 40)}, 'dark': {'skirt': (2150, 480, 70), 'girdle': (320, 110, 0), 'sheets': (0, 140, 0), 'roses': (520, 90, 0)}, 'green': {'leaves': (0, 240, 24)}}


def outward(v, f):
    """Nets may be wound inside out: the volume tells."""
    a, b, c = (v[f[:, i]] for i in range(3))
    return (v, f) if np.einsum('ij,ij->i', a, np.cross(b, c)).sum() > 0 else (v, f[:, ::-1])


def write():
    clay_ = {k: (lambda d: (d['v'], d['f']))(np.load(KEEP/f'{k}.npz')) for k in PARTS}
    out, total = [], [0, 0, 0]
    for metal, parts in CAST.items():
        rows = []
        for level in range(3):
            some = []
            for name, limits in parts.items():
                v, f = clay_[name]
                limit = limits[level]
                if level and not limit:
                    continue
                some.append(s.thin(v, f, limit) if limit and len(f) > limit else (np.asarray(v, float), np.asarray(f)))
            v, f = s.join(some)
            total[level] += len(f)
            rows.append(s.pack(v, f))
        out.append(f"  {metal}: [\n"+''.join(f"    '{q}',\n" for q in rows)+'  ],\n')
    print('triangles', total)
    Path('lib/town/monuments/almedinaFadoCast.ts').write_text(
        '// Generated by scripts/town/almedina-fado.py. "Almedina" by Celestino Alves Andre, bronze of 2013, mm from the ground, at the true size: each metal near, middle, far.\n'
        'export const almedinaFado = {\n'+''.join(out)+'} as const;\n', encoding='utf8', newline='\n')


if __name__ == '__main__':
    KEEP.mkdir(parents=True, exist_ok=True)
    asked = [a for a in sys.argv[1:] if a != 'write']
    for name in asked or ([] if 'write' in sys.argv else PARTS):
        v, f = PARTS[name]()
        v, f = outward(np.asarray(v, float), np.asarray(f))
        np.savez(KEEP/f'{name}.npz', v=v, f=f)
        print(name, len(v), len(f), v.min(0).round(), v.max(0).round())
    if 'write' in sys.argv:
        write()
