"""The stone of King Manuel over the gate of the old bridge, 1513 (Museu Machado de Castro 827;E59): Our Lady and the Child between two
crowned shields, two angels with her crown, two more with the scroll, vines in the hollow of the frame.
Run python scripts/town/bridge-plate.py field vine lady write

Every point is read off the museum photograph 1521 in its own pixels, x to the right, y down, and comes out in mm from the middle of the
lower edge; the floor of the plate at 0, the front of its frame at DEEP. See dossiers/bridge-plate.md.
What the photograph leaves unclear is made sense of simply; what broke off is set back where its print of 1841 or the other side shows it.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

bas = import_module('bas-relief')
lib = import_module('library-reliefs')
lion = import_module('camoes-lion')
KEEP = Path('output/bridge-plate')
WIDE, TALL, DEEP = 1715., 1900., 190.
CORNERS = ((18, 76), (698, 96), (699, 867), (7, 852))  # of the whole stone on the photograph, from the upper left clockwise
ROLL, FOOT = 52., 56.  # the roll that runs round it, the lower strip with the name of the mason
HOLLOW = (172., 200., 190.)  # how wide the hollow is at a side, above, below
RIDGE, JAMB = 30., 52.  # the ridge within the hollow, the jamb with its roses
rad = np.radians


def plane(src, dst):
    a = []
    for (x, y), (u, v) in zip(src, dst):
        a += [[x, y, 1, 0, 0, 0, -u*x, -u*y, -u], [0, 0, 0, x, y, 1, -v*x, -v*y, -v]]
    return np.linalg.svd(np.array(a, float))[2][-1].reshape(3, 3)


TO = plane(CORNERS, ((-WIDE/2, TALL), (WIDE/2, TALL), (WIDE/2, 0), (-WIDE/2, 0)))


def P(x, y):
    u, v, w = TO@[x, y, 1]
    return u/w, v/w


K = WIDE/686  # mm to a pixel
# the inner edge of the roll, of the hollow, of the ridge, of the jamb: half width, bottom, top
RIMS = [(WIDE/2-ROLL, FOOT, TALL-ROLL)]
RIMS.append((RIMS[0][0]-HOLLOW[0], FOOT+HOLLOW[2], RIMS[0][2]-HOLLOW[1]))
RIMS.append((RIMS[1][0]-RIDGE, RIMS[1][1]+RIDGE, RIMS[1][2]-RIDGE))
RIMS.append((RIMS[2][0]-JAMB, RIMS[2][1]+JAMB*.5, RIMS[2][2]-JAMB*.5))


class Stone(lib.Plate):
    """A board in mm that takes its points from the photograph: x, y in pixels, heights and radii in mm."""

    def __init__(self, x0, x1, y0, y1, step=2.5):
        bas.Relief.__init__(self, x0, x1, y0, y1, step)

    def near(self, g, room):
        o = super().near(g, room)
        o.__class__ = Stone
        return o

    @staticmethod
    def up(rows):
        return [(*P(q[0], q[1]), *q[2:]) for q in rows]

    def leaf_of(self, root, tip, wide, high, lobes=3, curl=0., rib=True):
        """A vine leaf: lobes on both sides of its rib, hollowed between them. root, tip: pixels; wide: half width in pixels; curl: pixels its middle bows out."""
        a, b = np.array(root, float), np.array(tip, float)
        d = b-a
        l = np.hypot(*d)
        d, o = d/l, np.array([-d[1], d[0]])/l
        a, l, wide = a-d*l*.08, l*1.22, wide*1.34
        at = lambda t, s_: a+d*l*t+o*(curl*np.sin(np.pi*t)+s_)
        edge = []
        for side in (1, -1):
            g = []
            for i in range(lobes):
                t0, t1 = .06+.84*i/lobes, .06+.84*(i+1)/lobes
                k = np.sin(np.pi*(.2+.68*(i+.5)/lobes))
                g += [at(t0, side*wide*.42*k), at(t0+(t1-t0)*.45, side*wide*k), at(t0+(t1-t0)*.8, side*wide*.94*k)]
            edge += g if side == 1 else g[::-1]
            if side == 1:
                edge.append(at(1, 0))
        self.body([tuple(q) for q in edge], high, 9, 2, (0, 0))
        if rib:
            self.line([(*at(t, 0),) for t in (.04, .35, .7, .95)], 4.5, -high*.34)
            for i in range(lobes):
                t = .06+.84*(i+.5)/lobes
                k = np.sin(np.pi*(.2+.68*(i+.5)/lobes))
                for side in (1, -1):
                    self.line([(*at(t-.1, side*wide*.08),), (*at(t, side*wide*.45*k),), (*at(t+.03, side*wide*.8*k),)], 3.6, -high*.24)

    def fruit(self, x, y, r, high, kind='ball', way=90.):
        """r in pixels. ball: a smooth one; cone: with crossed cuts; open: a pomegranate split down its middle; way: where its point looks."""
        self.oval(x, y, r, r*(1.14 if kind != 'ball' else 1.), high, way-90, 2, r*K*.75)
        c, n = np.cos(rad(way)), np.sin(rad(way))
        at = lambda u, v: (x+r*(u*c-v*n), y+r*(u*n+v*c))
        if kind == 'cone':
            for q in np.linspace(-.9, .9, 6):
                for k in (-1, 1):
                    self.line([at(q-.55, -.75*k), at(q, 0), at(q+.55, .75*k)], 3.2, -high*.16)
        if kind == 'open':
            self.line([at(-.7, 0), at(0, .08), at(.8, 0)], 6, -high*.3)
            for k in (-1, 1):
                self.line([at(-.6, .5*k), at(.1, .55*k), at(.8, .25*k)], 3.5, -high*.14)
        if kind != 'ball':
            for k in (-1, 0, 1):
                self.ropes([(*at(1.0, .26*k), high*.5, 6), (*at(1.34, .5*k), high*.4, 4)], 1.5)

    def coil(self, x, y, r, start, sweep, thick, high, end=.32):
        """A tendril that turns in on itself. start: where it comes in, degrees, 90 down; sweep: how far it turns."""
        rows = []
        for t in np.linspace(0, 1, 15):
            o, k = rad(start+sweep*t), r*(1-(1-end)*t**1.35)
            rows.append((x+k*np.cos(o), y+k*np.sin(o), high*(.5+.25*t), thick*(1-.3*t)))
        self.ropes(rows, 2)


def castle(p, x, y, r, high, turn=0.):
    """A tower with three merlons and a door. r: half its width in pixels."""
    c, n = np.cos(rad(turn)), np.sin(rad(turn))
    at = lambda u, v: (x+r*(u*c-v*n), y+r*(u*n+v*c))
    p.flat([at(-.72, -.25), at(.72, -.25), at(.72, .95), at(-.72, .95)], high, 3, .5)
    p.flat([at(-.92, .7), at(.92, .7), at(.92, 1.), at(-.92, 1.)], high+2, 3, .5)
    for u in (-.62, 0, .62):
        t = -1. if u == 0 else -.72
        p.flat([at(u-.23, t), at(u+.23, t), at(u+.23, -.1), at(u-.23, -.1)], high+1, 3, .5)
    p.line([at(0, .3), at(0, .66)], 4.5, -9)


def shield(p, x0, x1, top, mid, tip):
    """The arms of Portugal under a crown: seven castles round the five shields of the quinas."""
    x = (x0+x1)/2
    w = (x1-x0)/2
    p.body([(x0, top), (x-w*.5, top+1), (x, top), (x+w*.5, top+1), (x1, top), (x1+1, (top+mid)/2), (x1-1, mid), (x1-w*.22, mid+(tip-mid)*.62), (x+w*.34, tip-5), (x, tip), (x-w*.34, tip-5), (x0+w*.22, mid+(tip-mid)*.62), (x0+1, mid), (x0-1, (top+mid)/2)], 44, 12, 2)
    iw, it, ib = w*.56, top+(mid-top)*.34, mid+(tip-mid)*.5
    p.body([(x-iw, it), (x-iw*.5, it), (x, it), (x+iw*.5, it), (x+iw, it), (x+iw, (it+mid)/2), (x+iw*.98, mid-6), (x+iw*.62, ib-6), (x, ib), (x-iw*.62, ib-6), (x-iw*.98, mid-6), (x-iw, (it+mid)/2)], 53, 6, 1.2)
    for u, v in ((-.7, top+12), (0, top+12), (.7, top+12), (-.76, (it+mid)/2+4), (.76, (it+mid)/2+4)):
        castle(p, x+u*w, v, 11.5, 53)
    for q in (-1, 1):
        castle(p, x+q*w*.6, mid+(tip-mid)*.52, 11, 53, -q*34)
    c = (it+ib)/2-2
    for u, v in ((0, -27), (-18.5, 0), (0, 0), (18.5, 0), (0, 27)):
        a, b = x+u, c+v
        p.body([(a-8.4, b-11), (a, b-11.4), (a+8.4, b-11), (a+8.8, b), (a+6.4, b+9), (a, b+13), (a-6.4, b+9), (a-8.8, b)], 61, 4, .8)
        for i, k in ((-4.2, -5.8), (4.2, -5.8), (0, 0), (-3.9, 5.6), (3.9, 5.6)):
            p.oval(a+i, b+k, 2.3, 2.3, 67, 0, .5, 3)
    # the crown: a band with stones, leaves and balls on it; it broke away, the print of 1841 still shows one
    p.body([(x-w*.86, top-9), (x-w*.4, top-7.5), (x, top-7), (x+w*.4, top-7.5), (x+w*.86, top-9), (x+w*.9, top-20), (x+w*.45, top-18.5), (x, top-18), (x-w*.45, top-18.5), (x-w*.9, top-20)], 62, 5, 1)
    for i in range(7):
        u = (i-3)/3.3
        p.oval(x+u*w*.9, top-13.4-1.4*u*u, 2.6, 2.2, 67, 0, .6, 3)
    for i in range(5):
        u = (i-2)/2.15
        a, b = x+u*w*.9, top-20-1.6*u*u
        if i % 2:
            p.ropes([(a, b, 46, 7), (a+u*2, b-9, 46, 5)], 1.5)
            p.oval(a+u*3, b-13, 4.2, 4.2, 60, 0, .8)
        else:
            p.ropes([(a, b+2, 46, 9), (a+u*3, b-14, 46, 7)], 1.5)
            p.oval(a+u*4, b-20, 4.6, 7.4, 60, u*10, 1)
            for k in (-1, 1):
                p.oval(a+u*3+k*6, b-12.5, 4.8, 4.2, 58, 0, 1)


def rose(p, x, y, r, high):
    for i in range(6):
        o = rad(i*60+12)
        p.oval(x+r*.62*np.cos(o), y+r*.62*np.sin(o), r*.4, r*.4, high, 0, 1)
    p.oval(x, y, r*.3, r*.3, high+4, 0, .8)


def plumes(p, root, tip, rows, high, bow=0.):
    """Feathers that lie over one another from the shoulder of a wing to its end. rows: how wide it is on either side along its way, pixels."""
    a, b = np.array(root, float), np.array(tip, float)
    l = np.hypot(*(b-a))
    d = (b-a)/l
    o = np.array([-d[1], d[0]])
    t = np.linspace(0, 1, len(rows))
    at = lambda q, s_: tuple(a+d*l*q+o*(s_+bow*np.sin(np.pi*q)))
    p.body([at(q, r[1]) for q, r in zip(t, rows)]+[at(q, -r[0]) for q, r in zip(t[::-1], rows[::-1])], high, 10, 2)
    wide = lambda q: (np.interp(q, t, [r[0] for r in rows]), np.interp(q, t, [r[1] for r in rows]))
    for q in (.16, .3, .44):  # the short ones
        u, v = wide(q)
        n = 4
        for i in range(n):
            s0, s1 = -u+(u+v)*i/n, -u+(u+v)*(i+1)/n
            p.line([at(q-.03, s0), at(q+.06, (s0+s1)/2), at(q-.03, s1)], 3.4, -high*.13)
    for i in range(1, 5):  # the long ones
        k = i/5
        p.line([at(.52, -wide(.52)[0]*(1-k)+wide(.52)[1]*k), at(.75, -wide(.75)[0]*(1-k)+wide(.75)[1]*k), at(.97, -wide(.97)[0]*(1-k)+wide(.97)[1]*k)], 3.6, -high*.15)


def flyer(p, q):
    """One of the two angels who fly in along the top with her crown. q: -1 on the left."""
    X = lambda x: 340+q*(x-340)  # drawn on the right, seen on the photograph on both sides
    R = lambda rows, k=3, **kw: p.ropes([(X(r[0]), *r[1:]) for r in rows], k, **kw)
    B = lambda g, *a, **kw: p.body([(X(x), y) for x, y in g], *a, **kw)
    F = lambda rows, w, h: p.line([(X(x), y) for x, y in rows], w, h)
    # the long robe streams behind him and ends in a wide hem
    B([(402, 234), (430, 222), (470, 216), (505, 213), (530, 209), (543, 213), (538, 223), (547, 231), (540, 240), (546, 250), (530, 256), (500, 252), (460, 256), (425, 258), (404, 250)], 40, 16, 4)
    for g, h in (([(486, 222), (512, 220), (540, 216)], -11), ([(484, 228), (514, 227), (540, 224)], 9), ([(484, 234), (514, 234), (545, 233)], -12), ([(484, 240), (514, 241), (540, 241)], 9), ([(482, 246), (512, 247), (540, 249)], -10)):
        F(g, 6, h)
    R([(540, 226, 18, 8), (552, 224, 15, 6), (558, 221, 12, 4)], 2)  # his feet
    R([(541, 244, 18, 8), (552, 246, 15, 6), (558, 245, 12, 4)], 2)
    plumes(p, (X(404), 250), (X(470), 256), [(4, 3), (8, 6), (8, 6), (6, 4), (2, 2)], 52)
    plumes(p, (X(402), 232), (X(494), 224), [(6, 9), (14, 16), (17, 17), (15, 14), (6, 7)], 60)
    R([(408, 246, 62, 14), (394, 250, 68, 11.5), (380, 247, 72, 9.5)], 3)  # the arms reach to the crown
    R([(380, 247, 74, 7.5), (371, 243, 76, 7.5), (364, 239, 74, 6)], 2)


def holder(p, q):
    """An angel behind the scroll. q: -1 on the left: each grips its rolled end."""
    X = lambda x: 346+q*(x-346)
    R = lambda rows, k=3, **kw: p.ropes([(X(r[0]), *r[1:]) for r in rows], k, **kw)
    B = lambda g, *a, **kw: p.body([(X(x), y) for x, y in g], *a, **kw)
    F = lambda rows, w, h: p.line([(X(x), y) for x, y in rows], w, h)
    plumes(p, (X(557), 512), (X(566), 704), [(9, 7), (14, 9), (15, 9), (13, 8), (10, 6), (3, 3)], 46, q*4)
    plumes(p, (X(512), 524), (X(505), 578), [(5, 5), (9, 9), (9, 9), (7, 7)], 40)
    B([(508, 560), (516, 548), (533, 544), (550, 548), (562, 560), (566, 580), (560, 606), (520, 606), (506, 584)], 92, 26, 5)
    R([(556, 560, 74, 24), (562, 580, 82, 22), (553, 592, 98, 16)], 5)
    for g in ([(520, 556), (526, 572), (524, 590)], [(533, 552), (535, 572), (534, 590)], [(546, 556), (544, 570), (540, 584)], [(560, 566), (556, 578), (548, 586)]):
        F(g, 7, -7)
    for y in (588, 592.5, 597, 601):  # the fingers lie round the roll
        R([(553, y, 104, 6.4), (545, y+1, 112, 6.6), (538, y+2.5, 108, 5.4)], 1.5)


def scroll(p):
    """It hangs a little in the middle and is rolled up at both ends."""
    a, b = (150, 574), (544, 584)
    p.body([a, (250, 577), (346, 580), (450, 582), b, (541, 640), (532, 716), (528, 728), (440, 734), (340, 735), (230, 730), (134, 722), (131, 712), (142, 640)], 100, 9, 1.5)
    for g in ([(149, 578, 84, 22), (142, 640, 84, 23), (134, 690, 84, 24), (126, 732, 84, 25)], [(547, 594, 84, 22), (544, 650, 84, 23), (538, 700, 84, 24), (534, 738, 84, 25)]):
        p.ropes(g, 2)
    p.ropes([(152, 573, 88, 9), (250, 576, 88, 9), (346, 579, 88, 9), (450, 581, 88, 9), (543, 583, 88, 9)], 1.5)
    p.ropes([(133, 724, 88, 10), (230, 731, 90, 10), (340, 736, 92, 10), (440, 735, 90, 10), (531, 730, 88, 10)], 1.5)


def field():
    """All within the ridge but Our Lady, who is cast by herself."""
    w, lo, hi = RIMS[2]
    p = Stone(-w, w, lo, hi)
    j = JAMB
    # the jambs slope to the floor; the roses lie on them
    edge = np.maximum.reduce([np.abs(p.X)-(w-j), (lo+j*.5-p.Y)*2, (p.Y-hi+j*.5)*2])
    jamb = np.clip(edge/j, 0, 1)*96
    for q in (-1, 1):
        flyer(p, q)
        holder(p, q)
        rose(p, 342+q*192, 228, 15, 26)
    shield(p, 152, 253, 346, 452, 494)
    shield(p, 444, 547, 356, 462, 500)
    # the bracket: a slab, a roll of leaves at either end, woven work between them
    p.body([(268, 527), (300, 526), (345, 526), (390, 526), (424, 528), (428, 536), (424, 544), (390, 543), (345, 542), (300, 542), (266, 542), (264, 534)], 176, 8, 2)
    p.body([(282, 542), (345, 543), (408, 543), (402, 560), (386, 580), (345, 582), (304, 580), (288, 562)], 128, 14, 2, (0, -.5))
    for i in range(-4, 5):
        for k in (-1, 1):
            p.line([(345+i*13-k*18, 543), (345+i*13, 561), (345+i*13+k*18, 579)], 3.2, -9)
    for x in (281, 409):
        rose(p, x, 556, 15, 150)
        p.oval(x, 556, 4.5, 4.5, 158, 0, 1)
    scroll(p)
    p.H = np.maximum(p.H, jamb)
    for x, n in ((139, 9), (562, 9)):
        for i in range(n):
            y = 262+i*52.5+(x-139)*.02
            if y < 490:
                a, b = P(x, y)
                g = p.near([(a, b)], 36)
                top = g.H.copy()
                g.H[:] = 0
                rose(g, x, y, 11.5, 17)
                g.H[:] = np.where(g.H > .5, top+g.H, top)
    p.smooth(1)
    return p


def level(x, y):
    """How far forward the hollow of the frame lies, its plain surface."""
    w0, b0, t0 = RIMS[0]
    w1, b1, t1 = RIMS[1]
    t = np.maximum.reduce([(np.abs(x)-w1)/(w0-w1), (b1-y)/(b1-b0), (y-t1)/(t0-t1)])
    return 74+(DEEP-22-74)*np.clip(t, 0, 1)**1.12


def mask(p):
    """A face out of leaves: brows, heavy lids, a broad nose, and a leaf from each corner of its mouth."""
    L, B, R, O = p.line, p.body, p.ropes, p.oval
    B([(300, 766), (316, 758), (348, 756), (380, 758), (396, 766), (400, 790), (396, 812), (378, 830), (348, 838), (318, 830), (300, 812), (296, 790)], 58, 30, 3)
    for q in (-1, 1):
        X = lambda x: 348+q*(x-348)
        O(X(380), 812, 17, 13, 74, 0, 6, 26)  # the cheek
        R([(X(354), 778, 50, 9), (X(368), 772, 50, 11), (X(386), 775, 44, 9), (X(397), 784, 34, 6)], 4)
        O(X(374), 788, 11, 7, 64, q*8, 2, 9)
        L([(X(361), 789), (X(374), 782), (X(388), 788)], 4, 9)
        L([(X(361), 790), (X(374), 795), (X(388), 790)], 4, 7)
        L([(X(374), 786), (X(374), 790)], 5, -9)
        O(X(356), 808, 7.5, 6, 78, 0, 4)
        p.leaf_of((X(352), 824), (X(412), 832), 9, 62, 3, q*-3)
        p.leaf_of((X(350), 766), (X(378), 752), 7, 52, 2)
    R([(348, 776, 46, 11), (348, 792, 56, 13), (348, 806, 66, 16)], 5)
    L([(330, 822), (340, 818), (348, 820), (356, 818), (366, 822)], 4, -12)
    p.leaf_of((348, 772), (348, 750), 8, 56, 2)


def vine():
    """The stem climbs from the mask through the hollow, up both sides, and turns round a fruit or a leaf at every step."""
    w, lo, hi = RIMS[0]
    p = Stone(-w, w, lo, hi)
    S = lambda rows, k=3: p.ropes(rows, k)
    mask(p)
    # ---- below, to the left of the mask ----
    S([(304, 828, 24, 11), (270, 834, 24, 11), (246, 826, 26, 11), (236, 800, 28, 11), (220, 778, 26, 10), (190, 776, 24, 10), (166, 790, 24, 10), (150, 818, 24, 11), (120, 832, 24, 11), (90, 830, 24, 11), (66, 812, 26, 11), (62, 786, 26, 10), (52, 766, 24, 10)])
    p.coil(95, 802, 26, 70, -250, 10, 40)
    p.leaf_of((84, 806), (108, 792), 11, 46, 2)
    p.coil(192, 806, 22, 250, 260, 9, 38)
    p.fruit(190, 808, 10, 52, 'cone', 60)
    p.fruit(170, 822, 12, 46, 'cone', 110)
    p.leaf_of((150, 794), (128, 768), 13, 44, 3)
    p.fruit(139, 806, 13, 50, 'open', 100)
    p.leaf_of((214, 790), (222, 832), 12, 42, 3)
    p.leaf_of((240, 796), (276, 766), 13, 46, 3, -3)
    rose(p, 270, 804, 11, 42)
    p.fruit(54, 800, 11, 48, 'ball')
    # ---- below, to the right ----
    S([(392, 828, 24, 11), (424, 836, 24, 11), (452, 826, 26, 11), (462, 800, 28, 11), (480, 780, 26, 10), (512, 778, 24, 10), (536, 792, 24, 10), (552, 820, 24, 11), (580, 834, 24, 11), (612, 832, 24, 11), (636, 814, 26, 11), (642, 790, 26, 10), (652, 770, 24, 10)])
    p.leaf_of((456, 800), (420, 770), 13, 46, 3, 3)
    rose(p, 428, 806, 11, 42)
    p.coil(507, 808, 22, 290, -260, 9, 38)
    p.fruit(509, 810, 10, 52, 'open', 120)
    p.leaf_of((486, 792), (478, 834), 12, 42, 3)
    p.leaf_of((552, 796), (574, 770), 13, 44, 3)
    p.fruit(563, 808, 13, 50, 'cone', 80)
    p.coil(606, 804, 26, 110, 250, 10, 40)
    p.leaf_of((616, 808), (594, 794), 11, 46, 2)
    p.fruit(652, 804, 11, 48, 'ball')
    # ---- the two sides: what is broken on the left is set back after the right ----
    for q in (-1, 1):
        m = 637 if q > 0 else 66
        X = lambda u: m+u*q*.94*(1 if q > 0 else .8)
        dy = 0 if q > 0 else -18
        Y = lambda v: v+dy*(1-(v-230)/540)
        p.leaf_of((X(4), Y(760)), (X(-26), Y(734)), 12, 46, 3)
        p.fruit(X(14), Y(736), 17, 58, 'cone', -80)
        S([(X(10), Y(764), 24, 10), (X(-16), Y(726), 24, 10), (X(-27), Y(690), 24, 10), (X(-16), Y(660), 26, 10), (X(10), Y(640), 26, 10), (X(27), Y(610), 24, 10), (X(20), Y(574), 24, 10), (X(0), Y(552), 26, 10), (X(0), Y(536), 30, 11)])
        p.coil(X(6), Y(688), 21, 180 if q > 0 else 0, q*280, 9, 40)
        p.fruit(X(7), Y(689), 9.5, 52, 'open', -60)
        p.leaf_of((X(-20), Y(650)), (X(-10), Y(606)), 14, 46, 3, 3)
        p.leaf_of((X(22), Y(628)), (X(30), Y(662)), 10, 40, 2)
        p.leaf_of((X(14), Y(578)), (X(-28), Y(568)), 13, 46, 3, -4)
        p.leaf_of((X(22), Y(580)), (X(30), Y(546)), 10, 40, 2)
        # the ring with the orb of the king in it
        x, y = X(0), Y(502)
        p.ring(x, y, 27, 31, 11, 32)
        for i in range(10):
            o = rad(i*36+18)
            p.oval(x+33*np.cos(o), y+37*np.sin(o), 6, 6, 36, 0, 2)
        p.ropes([(x, y-33, 30, 9), (x, y, 30, 9), (x, y+33, 30, 9)], 2)
        p.oval(x, y, 16.5, 16.5, 74, 0, 2, 32)
        p.line([(x-15, y-6), (x, y-2), (x+15, y-6)], 3, 5)
        # up to the corner
        S([(X(0), Y(468), 30, 11), (X(8), Y(446), 24, 10), (X(27), Y(420), 24, 10), (X(26), Y(384), 26, 10), (X(6), Y(360), 26, 10), (X(-18), Y(336), 24, 10), (X(-22), Y(304), 26, 10), (X(0), Y(280), 26, 10), (X(20), Y(256), 24, 9), (X(18), Y(236), 20, 8)])
        p.coil(X(0), Y(396), 23, 0 if q > 0 else 180, -q*290, 9, 40)
        p.fruit(X(-1), Y(396), 10, 54, 'cone', -100)
        p.leaf_of((X(0), Y(440)), (X(-29), Y(426)), 11, 44, 3, -3)
        p.leaf_of((X(-4), Y(350)), (X(28), Y(330)), 13, 44, 3, 4)
        p.coil(X(3), Y(308), 17, 180 if q > 0 else 0, q*270, 8, 36)
        p.oval(X(4), Y(308), 7, 7, 48, 0, 2)
        p.leaf_of((X(-4), Y(286)), (X(-28), Y(262)), 11, 42, 3)
        p.leaf_of((X(10), Y(262)), (X(-4), Y(226)), 11, 40, 3)
    p.smooth(1)
    return p


def solid(p, base, limit, name, keep=None, gain=None):
    """The carved part only, near and far. base: where the plain surface behind it lies."""
    import fast_simplification as fs
    ny, nx = p.H.shape
    Z = p.H+base(p.X, p.Y)
    v = np.column_stack([p.X.ravel(), p.Y.ravel(), Z.ravel()])
    i = np.arange(ny*nx).reshape(ny, nx)
    a, b, c, d = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(), i[1:, :-1].ravel()
    q = abs(v[a, 2]-v[c, 2]) <= abs(v[b, 2]-v[d, 2])
    f = np.where(np.repeat(q, 2)[:, None], np.stack([np.stack([a, b, c], 1), np.stack([a, c, d], 1)], 1).reshape(-1, 3), np.stack([np.stack([a, b, d], 1), np.stack([b, c, d], 1)], 1).reshape(-1, 3))
    h = p.H.ravel()
    if keep:
        f = f[(h[f] > keep).any(1)]
        v[:, 2] -= np.where(h > keep, 0, 5)  # its foot goes into the stone
    u, back = np.unique(f, return_inverse=True)
    v, f = v[u], back.reshape(-1, 3)
    for tail, count in (('', limit[0]), ('Far', limit[1])):
        o = v.copy()
        if gain is not None and not tail:
            k = gain(o)
            o[:, 2] *= k
        g = f
        for n, agg in ((120000, 3), (count*2, 5), (count, 5)) if not tail else ((9000, 5), (count, 6)):
            if len(g) > n:
                o, g = fs.simplify(np.asarray(o, 'f4'), np.asarray(g, 'i4'), target_reduction=1-n/len(g), agg=agg)
        o = np.asarray(o, float)
        if gain is not None and not tail:
            o[:, 2] /= gain(o)
        KEEP.mkdir(parents=True, exist_ok=True)
        np.savez(KEEP/(name+tail+'.npz'), v=o, f=np.asarray(g))
        print(name+tail, len(g), o.min(0).round(), o.max(0).round(), flush=True)


def heads():
    """The faces of the four angels, in the round."""
    m = import_module('portal-figures')
    s = import_module('camoes-lion')
    out = []
    for q in (-1, 1):
        x, y = P(346+q*188, 543)
        out.append(m.put(m.child(f'head-plate-{3+q}', 3+q), .37, (x, y-4, 98), -q*16, 12, -q*5))
        x, y = P(340+q*56, 243)
        out.append(m.put(m.child(f'head-plate-{8+q}', 8+q), .33, (x-q*4, y-2, 74), -q*48, -6, q*14))
    v, f = s.join(out)
    np.savez(KEEP/'heads.npz', v=v, f=f)
    print('heads', len(f))


def make(name):
    if name == 'field':
        p = field()
        seen = lambda v: 1+1.5*np.clip((v[:, 2]-40)/30, 0, 1)
        solid(p, lambda x, y: 0*x, (17000, 1500), 'field', gain=seen)
    if name == 'vine':
        solid(vine(), level, (16000, 1100), 'vine', keep=1.5)
    if name == 'heads':
        import_module('via-latina').KEEP = KEEP
        heads()
    if name == 'lady':
        import_module('bridge-lady').make(KEEP, P)


if __name__ == '__main__':
    for n in sys.argv[1:]:
        make(n)
