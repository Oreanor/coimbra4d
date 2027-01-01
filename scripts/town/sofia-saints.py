"""The saints on the fronts of Rua da Sofia: the group over the door of Graca, two statues of the Terceiros, Our Lady on the gable of Carmo.
In mm from the soles, +Z to the street, +X to the viewer's right, at the size of life; each is smaller on its front, see sofiaSites.ts.
Run python scripts/town/sofia-saints.py NAME... write

Read through the street panoramas of 2026, those of Graca from two sides. See dossiers/sofia-sculpture.md. Folds are made sense of simply.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

c = import_module('santa-cruz-front')
n_ = import_module('se-nova')
relief = import_module('bas-relief')
e, m, w, s = c.e, c.m, c.w, c.s
oval, cord, spline, unit, crease, edges, pleats, wrap, mesh, head, put = c.oval, c.cord, c.spline, c.unit, c.crease, c.edges, c.pleats, c.wrap, c.mesh, c.head, c.put
hand, other, places, base, sleeve, bare_arm = c.hand, c.other, c.places, c.base, c.sleeve, c.bare_arm
limb = n_.limb
KEEP = Path('output/sofia')
w.KEEP = KEEP
FOCAL, MIDDLE = 454/np.tan(np.radians(7.5)), (605.5, 454)  # a screen of 1211 x 908 at 15 degrees


def street(name, eye, heading, tilt, normal, feet, k, roll=0.):
    """A panorama: eye and feet in metres in the frame of the front; k: how much larger the figure is carved."""
    return c.sight(name, (tuple(q*k for q in eye), FOCAL, MIDDLE, (np.radians(normal-heading), np.radians(tilt-90), np.radians(roll))), tuple(q*k for q in feet))


BIG = 1.7/1.14
FRIAR = street('friar', (0, 0, 6.48), 68.8, 129.6, 56., (1.546, 4.872, -.2), BIG)
PETER = street('peter', (0, 0, 6.48), 75.3, 127.5, 56., (2.352, 4.814, -.2), BIG)
GROUP = 1.7/1.24
MARY = street('mary', (-6.572, -6.799, 10.166), 87.921, 122.192, 55.3, (0, 0, 0), GROUP, 1.768)
street('mary-2', (5.486, -5.524, 9.646), 25.669, 119.429, 55.3, (0, 0, 0), GROUP, 1.135)
FLAT = dict(see=lambda *u: u)
# a hand at rest: the fingers lie together, a little bent
m.FLEX['rest'] = ([[(36, -27, 2, 12), (66, -27, 5, 11.5), (92, -25, 15, 10.5), (107, -23, 27, 9)], [(38, -9, 2, 12.5), (72, -9, 5, 12), (102, -8, 16, 11), (118, -7, 29, 9.5)],
                   [(36, 9, 2, 12), (70, 9, 5, 11.5), (98, 9, 16, 10.5), (111, 9, 28, 9)], [(31, 26, 2, 11), (58, 25, 5, 10.5), (80, 24, 14, 9.5), (91, 23, 24, 8.5)]],
                  [(-8, -28, 6, 15), (18, -40, 14, 13), (42, -41, 20, 11.5), (62, -37, 24, 9.5)])


def rows_of(p, rows):
    """Sections of a body between its outlines: y, left and right on the photograph, half depth, z."""
    out = []
    for y, l, r, d, z in rows:
        u, v = p(l, y, z), p(r, y, z)
        out.append(((u[1]+v[1])/2, (u[0]+v[0])/2, z, abs(v[0]-u[0])/2, d))
    return sorted(out)


def standing(rows, folds, deep, high, foot=0):
    """A gown that reaches the floor, or the top of the plinth at the height foot."""
    s.reset([-420, -4, -230], [420, 1620, 270], 7)
    low = rows[0]
    wrap([(foot, *low[1:]), *[q for q in rows[1:] if q[0] > foot+20]], pleats(folds, lambda q: float(np.interp(q, [0, high*.45, high*.8, high], deep)), 0, high, .7), k=8)


def yoke(a_, b_, neck, r=60, z=-14):
    """The shoulders and the neck."""
    for q in (a_, b_):
        cord(spline([(*q, z, r*.9), ((q[0]+neck[0])/2, (q[1]+neck[1])/2-4, z, r*.94), (neck[0], neck[1]-44, z, r)], 5), 40)
    cord([(neck[0], neck[1]-60, z, r), (neck[0], neck[1]+24, -2, r*.86)], 30)


def cloth(lines, over, lift, fall=.8, **kw):
    """A sheet of cloth laid on a body: its folds as lines x, y, and a depth where it hangs free."""
    return w.drape(relief.lay(lines, over, lift, fall), **FLAT, **kw)


def hood(name, sections, hole, limit=2400, hem=None):
    """A cloth over the head, open round the face and closed under the chin. sections: y over the chin, x, z, half width, half depth;
    hole: half width, middle and half height of the opening; hem: how high its lower edge runs at x."""
    def carve():
        s.reset([-245 if hem else -200, sections[0][0]-20, -190], [245 if hem else 200, 300, 150], 4.5)
        s.section(sections, 1, 7)
        g = np.array(sections, float)
        a_, b_, h_ = hole
        rim = []
        for o in np.linspace(0, 2*np.pi, 29):  # the edge lies on the cloth itself
            x_, y_ = a_*np.sin(o), b_+h_*np.cos(o)
            w_, d_, c_ = (np.interp(y_, g[:, 0], g[:, i]) for i in (3, 4, 2))
            rim.append((x_, y_, c_+d_*np.sqrt(max(.04, 1-(x_/w_)**2))-3, 8.5))
        x, y, z = np.ix_(*s.coord)
        inner = s.field+(16 if hem else 24)  # a cloth of even thickness
        face = np.maximum((np.sqrt((x/a_)**2+((y-b_)/h_)**2)-1)*a_, 6-z)
        s.field = np.maximum(s.field, -np.minimum(inner, face)).astype('f')
        if hem:
            s.field = np.maximum(s.field, hem(x)-y).astype('f')
        cord(rim, 6)
        for q in (-1, 1):  # long folds run down from the crown behind it
            crease(None, [(q*80, 205, 24, 8), (q*94, 130, 24, 11), (q*96, 40, 20, 12), (q*100, -50, 10, 12)], -7)
            crease(None, [(q*70, 226, -40, 8), (q*92, 120, -58, 12), (q*94, 10, -66, 13), (q*104, -80, -70, 13)], -7)
        return mesh(limit, 1)
    return w.kept(name, carve)


def plain():
    """A bare head whose neck is drawn in, so that it stays under the cloth."""
    def carve():
        v, f = head(3600, 'none')
        k = np.clip((-v[:, 1]-6)/50, 0, 1)*.55
        v = v.copy()
        v[:, 0] *= 1-k
        v[:, 2] = v[:, 2]*(1-k)-30*k
        return v, f
    return w.kept('head-hooded', carve)


def drawn(L, points, deep):
    """A fold pressed into the cloth where the street sees it. points: x, y of the photograph and half width."""
    crease(None, [m.on(L, x, y, 0, r) for x, y, r in points], deep)


COWL = [(-120, 0, -80, 130, 62), (-76, 0, -62, 108, 72), (-24, 0, -36, 95, 88), (20, 0, -20, 95, 98), (60, 0, -12, 97, 108), (110, 0, -9, 98, 117), (165, 0, -9, 95, 113), (210, 0, -11, 78, 96), (240, 0, -13, 51, 64), (259, 0, -14, 16, 20)]

# the same over a woman's head, spread on the shoulders
VEIL = [(-205, 0, -40, 228, 122), (-172, 0, -40, 226, 124), (-140, 0, -41, 210, 126), (-106, 0, -48, 168, 108), (-66, 0, -54, 118, 82), *COWL[2:]]


ease = lambda v: np.clip(v, 0, 1)**2*(3-2*np.clip(v, 0, 1))
# the same cloth from a woman's crown over the shoulders to her elbows, in mm of the figure: y, z, half width, half depth, half width of its
# opening and how far back that is cut
SHAWL = [(1020, -10, 340, 160, 244, -26), (1080, -12, 332, 154, 214, -27), (1140, -14, 308, 144, 176, -28), (1196, -18, 264, 132, 136, -31), (1244, -20, 208, 118, 106, -24), (1290, -12, 152, 106, 92, 2), (1340, 8, 114, 106, 98, 30),
         (1390, 24, 104, 113, 96, 52), (1450, 35, 102, 121, 96, 66), (1510, 42, 101, 124, 93, 86), (1550, 46, 95, 117, 82, 108), (1580, 48, 84, 104, 60, 126), (1602, 50, 69, 86, 26, 134), (1620, 52, 50, 64, -14, 140), (1642, 53, 18, 24, -40, 140)]


def shawl(name, turn=0., limit=3600):
    """A veil that lies on the hair and spreads over both shoulders; face, neck and breast are free. turn: degrees she looks to the viewer's right."""
    def carve():
        s.reset([-350, 1000, -170], [350, 1640, 190], 5)
        g = np.array(SHAWL, float)
        at_ = lambda y: [q[:, 0] for q in (s.cubic(g[:, [0, k]].astype('f'), np.ravel(y).astype('f')) for k in (1, 2, 3, 4, 5))]
        x, y, z = np.ix_(*s.coord)
        zc, w_, d_, e_, b_ = (q.reshape(1, -1, 1) for q in at_(s.coord[1]))
        a_ = np.radians(turn)*ease((y-1250)/130)
        X, Z = x*np.cos(a_)-(z-20)*np.sin(a_), x*np.sin(a_)+(z-20)*np.cos(a_)+20
        r = np.sqrt((X/w_)**2+((Z-zc)/d_)**2)+1e-6
        o = np.arctan2(X, Z-zc)
        full = (r-1)*np.minimum(w_, d_)*(.55+.45*np.abs(np.cos(o)))
        # quiet folds run from the crown over the shoulders
        fold = np.zeros_like(full)
        for at, deep, wide in ((62, 7, 9), (88, 9, 10), (116, 7, 10), (146, 8, 11), (178, 8, 12)):
            for q in (-1, 1):
                fold += deep*np.exp(-((np.degrees(o)-q*at)/wide)**2)
        full = full+fold*ease((1560-y)/180)-3
        full = np.maximum(full, y-1646)
        body = np.maximum(full, -(full+15))
        free = np.minimum(e_-np.abs(X), Z-b_)  # open in front
        hem = 1052+30*np.abs(x)/300+7*np.sin(x/19)
        s.field = np.maximum(np.maximum(body, free), hem-y).astype('f')
        for q in (-1, 1):  # its edge is turned over
            rim = []
            for h in (1068, 1110, 1160, 1210, 1260, 1310, 1360, 1410, 1460, 1510, 1540, 1565, 1585, 1600, 1610):
                zc_, w1, d1, e1, b1 = (float(u[0]) for u in at_(np.array([h])))
                e1 = max(e1, 0.)
                x1 = w1*np.sqrt(max(0, 1-((b1-zc_)/d1)**2))
                X1, Z1 = (q*(x1-3), b1) if x1 < e1 else (q*e1, zc_+d1*np.sqrt(max(.02, 1-(e1/w1)**2))-5)
                a1 = np.radians(turn)*float(ease((h-1250)/130))
                rim.append((X1*np.cos(a1)+(Z1-20)*np.sin(a1), h, -X1*np.sin(a1)+(Z1-20)*np.cos(a1)+20, 9-2.5*float(ease((h-1400)/150))))
            cord(spline(rim, 4), 7)
        return mesh(limit, 1)
    return w.kept(name, carve)


def locks():
    """Hair parted over the brow, drawn back under the veil; in mm of the head."""
    def carve():
        s.reset([-100, 60, -20], [100, 240, 130], 2.6)
        for q in (-1, 1):
            for k, r in enumerate((10, 9.5, 8.5)):
                cord(spline([(q*3, 204-7*k, 76+2*k, r*.7), (q*30, 196-9*k, 73+2*k, r), (q*54, 172-9*k, 55+2*k, r), (q*68, 138-6*k, 26+2*k, r), (q*73, 104, 4, r), (q*70, 66, -12, r*.8)], 4), 4)
        return mesh(900, 1)
    return w.kept('locks', carve)


def lady():
    """A young woman's quiet face: an oval with full cheeks, lowered eyes, a straight fine nose, closed lips, a small round chin; mm from the chin."""
    def carve():
        s.reset([-100, -130, -120], [100, 240, 132], 2)
        s.section([(-128, 0, -24, 60, 56), (-90, 0, -24, 50, 50), (-45, 0, -19, 47, 49), (-10, 0, -6, 44, 54), (12, 0, 6, 50, 65), (40, 0, 8, 58, 75), (72, 0, 4, 66, 84), (110, 0, 0, 71, 91), (150, 0, -2, 74, 95), (186, 0, -5, 71, 91), (208, 0, -8, 58, 76), (222, 0, -10, 40, 54), (231, 0, -11, 11, 15)], 1, 6)
        oval([0, 56, 68], [30, 26, 21], 24)  # the round of the mouth
        oval([0, 15, 70], [19, 16, 17], 18)
        for q in (-1, 1):
            oval([q*36, 88, 58], [21, 20, 22], 28)
            cord([(q*10, 140, 86.5, 3.4), (q*24, 145.5, 87, 4), (q*43, 143.5, 74.5, 3.8), (q*60, 133, 54, 2.4)], 19)  # the edge of the brow
            oval([q*31, 126, 97], [19, 10.5, 15], 8, True)
            oval([q*31, 124, 70], [14, 11, 13], 2)
            cord([(q*16, 121, 79, 2.2), (q*24, 125.4, 84.5, 3.4), (q*36, 125, 83, 3.4), (q*47, 120, 73, 2.4)], 4)  # the lids are lowered
            cord([(q*17, 118.6, 79, 1.6), (q*26, 115.4, 81.5, 2.2), (q*36, 115.4, 80.5, 2.2), (q*46, 118.4, 73, 1.8)], 2.5)
        cord(spline([(0, 146, 86, 7), (0, 126, 94, 6.4), (0, 106, 102, 6.8), (0, 93, 107, 7.6), (0, 85, 101, 5.6)], 4), 7)
        for q in (-1, 1):
            oval([q*8.6, 87, 95], [5.4, 5.4, 8], 5)
        cord([(-24, 62.5, 81, 2.2), (-11, 67.6, 90, 4.2), (0, 66, 92, 4), (11, 67.6, 90, 4.2), (24, 62.5, 81, 2.2)], 3.5)
        cord([(-20, 57.6, 82, 2.4), (-9, 54.4, 89.5, 4.8), (0, 54, 91, 5.2), (9, 54.4, 89.5, 4.8), (20, 57.6, 82, 2.4)], 3.5)
        crease(None, [(-27, 61.5, 82, 2), (-11, 61, 95, 2.4), (0, 60.2, 97, 2.4), (11, 61, 95, 2.4), (27, 61.5, 82, 2)], -2.6)
        crease(None, [(-13, 44, 86, 4.6), (0, 43, 90, 5), (13, 44, 86, 4.6)], -3)
        crease(None, [(0, 78, 93, 2.6), (0, 71, 94, 3)], -1.4)
        return mesh(4200, 1)
    return w.kept('head-lady', carve)


def front(x, y, r=None, lift=0.):
    """The front of what is being modelled."""
    i, k = int(round((x-s.origin[0])/s.step)), int(round((y-s.origin[1])/s.step))
    q = np.where(s.field[i, k] < 0)[0]
    z = float(s.coord[2][q[-1]]) if len(q) else 0.
    return (x, y, z+lift) if r is None else (x, y, z+lift, r)


def inside(pts):
    """How far inside an outline each x, y of the model lies."""
    x, y = np.meshgrid(s.coord[0], s.coord[1], indexing='ij')
    q = np.array(pts, float)
    far, odd = np.full(x.shape, 1e9), np.zeros(x.shape, bool)
    for (a0, b0), (a1, b1) in zip(q, np.roll(q, -1, 0)):
        u = np.clip(((x-a0)*(a1-a0)+(y-b0)*(b1-b0))/((a1-a0)**2+(b1-b0)**2+1e-9), 0, 1)
        far = np.minimum(far, np.hypot(x-a0-u*(a1-a0), y-b0-u*(b1-b0)))
        odd ^= ((b0 > y) != (b1 > y)) & (x < (a1-a0)*(y-b0)/(b1-b0+1e-9)+a0)
    return np.where(odd, far, -far)[:, :, None]


def chin(p, x, y, z, k=1.):
    """Where a head belongs, if its chin is seen there from the street."""
    return tuple(np.array(p(x, y, z))-[0, 0, 62*k])


# ---- Terceiros, right tower: a friar in his hood, the arms crossed on the breast, the left hand in the right sleeve ----
def friar():
    L, p = FRIAR, places(FRIAR)
    standing(rows_of(p, [(655, 550, 657, 150, 0), (620, 550, 655, 148, 0), (580, 551, 652, 142, 0), (540, 552, 643, 134, 0), (515, 556, 638, 128, 0), (490, 566, 633, 120, 0), (460, 566, 633, 116, 0), (440, 562, 634, 108, -4), (428, 568, 632, 88, -8), (419, 582, 622, 60, -10)]),
             [(-150, -130), (-112, -90), (-78, -56), (-50, -34), (-29, -18), (-12, -7), (9, 5), (23, 15), (46, 30), (80, 56), (118, 96)], [30, 26, 12, 2], 1120, 36)
    yoke(p(561, 433)[:2], p(630, 433)[:2], p(602, 417)[:2], 56)
    # the arms are crossed on the breast: both elbows hang by the sides, and the forearms rise from them
    left = limb([p(629, 436, -10, 54), p(643, 458, 4, 52), p(655, 479, 40, 53), p(646, 470, 96, 51), p(630, 455, 150, 46), p(613, 443, 176, 40)], [(.22, -80, 70, 12, 13), (.72, -95, 95, 12, 12)])
    cord(spline([p(655, 484, 36, 42), p(648, 480, 84, 42), p(633, 465, 138, 38), p(618, 453, 166, 30)], 5), 50)
    right = limb([p(562, 437, -10, 54), p(556, 452, 2, 56), p(557, 468, 42, 57), p(569, 464, 112, 55), p(586, 455, 170, 50), p(604, 445, 208, 43)], [(.2, -70, 80, 12, 13)])
    cord(spline([p(559, 475, 38, 44), p(571, 474, 104, 48), p(588, 464, 160, 44), p(602, 454, 192, 34)], 5), 50)
    for q in ([(563, 446, 8), (562, 462, 15), (565, 482, 14)], [(573, 443, 8), (573, 460, 15), (576, 477, 13)], [(583, 441, 8), (584, 455, 14), (587, 470, 12)], [(593, 440, 7), (595, 450, 12), (597, 461, 10)],
              [(651, 462, 8), (645, 472, 14), (643, 486, 12)], [(641, 453, 8), (635, 462, 13), (633, 475, 11)], [(631, 445, 7), (626, 453, 11), (624, 464, 9)]):
        drawn(L, q, -22)  # the wide sleeves hang in a few folds
    left(0)
    right(.72)
    body = mesh(7000)
    arm = bare_arm(p(619, 440, 226), (.95, .12, -.18), (-.16, -.16, -.97), [p(588, 453, 176, 30), p(604, 445, 206, 29)], scale=.98, flip=True, limit=800, pose='rest')
    cap = hood('hood-friar', COWL, (60, 91, 91))
    face = [put(q, 1.1, chin(p, 604, 411, 122, 1.1), 8, -2, 2) for q in (plain(), cap)]
    return [body, arm, *face, slab(p, 556, 668, 664)]


def slab(p, x0, x1, y, high=54):
    """The low plinth, its front edge between two points of the photograph."""
    a_, b_ = p(x0, y, 180)[0], p(x1, y+8, 180)[0]
    return base(min(a_, -248), max(b_, 248), -186, 190, high)


# ---- Terceiros, left tower: a bearded apostle, his mantle gathered in the left hand ----
def peter():
    L, p = PETER, places(PETER)
    standing(rows_of(p, [(604, 562, 648, 146, 0), (560, 570, 648, 142, 0), (520, 573, 650, 136, 0), (480, 576, 652, 130, 0), (440, 574, 654, 124, 0), (405, 564, 656, 120, 0), (385, 554, 660, 112, 0), (370, 554, 656, 98, -4), (359, 566, 642, 76, -8), (351, 586, 624, 56, -10)]),
             [(-150, -150), (-108, -104), (-70, -64), (-40, -36), (-16, -14), (4, 2), (20, 16), (36, 30), (54, 46), (78, 70), (112, 106), (150, 150)], [34, 22, 9, 0], 1100, 36)
    yoke(p(556, 369)[:2], p(654, 369)[:2], p(606, 351)[:2], 55)
    # the wide sleeve of the tunic ends below the elbow
    limb([p(556, 371, -8, 54), p(545, 400, 2, 54), p(543, 424, 40, 56), p(555, 433, 104, 54)], [(.34, -90, 80, 13, 15), (.62, -100, 70, 14, 14)])(.84)
    limb([p(654, 371, -8, 54), p(670, 402, 4, 58), p(670, 420, 56, 58), p(648, 404, 128, 48), p(632, 393, 160, 40)], [(.4, -60, 110, 13, 13), (.64, -60, 100, 11, 12)])(.8)
    for q in ([(570, 360, 9), (580, 388, 15), (592, 420, 14)], [(584, 358, 9), (592, 384, 15), (602, 410, 13)], [(560, 376, 9), (569, 402, 14), (580, 434, 13)], [(598, 364, 8), (605, 384, 12), (612, 402, 11)], [(628, 360, 8), (622, 374, 12), (618, 390, 11)]):
        drawn(L, q, -24)  # the shirt drawn to the girdle
    for q in ([(580, 352, 50, 9), (596, 362, 92, 10), (609, 366, 102, 10), (618, 361, 92, 10), (626, 352, 50, 9)],):  # the edge at the neck
        cord(spline([p(*u) for u in q], 5), 8)
    body = mesh(7000)
    over = relief.shadow(body)
    q_ = lambda x, y, *z: (*p(x, y, *(z or (118,)))[:2], *z)
    # the mantle: drawn from behind his right hip up into the left hand, a fan of long folds
    fan = cloth([[q_(630, 394, 160), q_(606, 412), q_(584, 448), q_(571, 478, 40), q_(561, 530, -10), q_(550, 594, -30)], [q_(631, 397, 166), q_(611, 418), q_(592, 462), q_(573, 508), q_(558, 556, 90), q_(550, 600, 80)],
                 [q_(632, 400, 170), q_(615, 424), q_(600, 474), q_(584, 526), q_(572, 570), q_(564, 604)], [q_(633, 403, 172), q_(619, 430), q_(608, 484), q_(596, 532), q_(585, 568), q_(578, 592)],
                 [q_(634, 406, 172), q_(623, 436), q_(617, 486), q_(609, 526), q_(601, 554), q_(596, 572)], [q_(636, 408, 170), q_(628, 440), q_(627, 486), q_(624, 524), q_(620, 546), q_(617, 558)], [q_(640, 408, 160), q_(636, 440), q_(640, 486), q_(641, 522), q_(641, 544), q_(640, 556)]],
                over, 20, thick=17, n=18, k=7, deep=.42, cap=30, seed=4, gains=[.5, 1., .7, 1., .8, .7], drawn=.02)
    # its end falls from the hand in a cascade: each fold ends lower than the last
    bells = []
    for x0, x1, low, z, seed in ((630, 644, 470, 214, 8), (635, 655, 508, 192, 3), (640, 663, 546, 160, 12), (652, 671, 486, 116, 5)):
        bells.append(cloth([[q_(637+(u-.5)*12, 398+4*u, z-16), q_(x0+(x1-x0)*u, 398+(low-398)*.5, z-6), q_(x0-3+(x1-x0+6)*u, low-8*abs(2*u-1), z+(8 if i % 2 else -14))] for i, u in enumerate((0, .33, .67, 1))],
                           over, 30, thick=14, n=12, k=7, deep=.6, cap=30, seed=seed, gains=[1., .8, 1.], drawn=.02))
    # over the shoulder and the arm it lies close
    cape = n_.sheet(p, [[(628, 352, 44), (644, 364, 66), (660, 384, 84), (668, 404, 96), (664, 424, 120), (660, 446, 124)], [(634, 352, 6), (654, 366, 30), (671, 388, 42), (678, 410, 52), (676, 432, 64), (672, 462, 60)], [(634, 353, -36), (656, 368, -24), (674, 392, -20), (681, 416, -16), (679, 446, -16), (675, 480, -20)],
                        [(630, 354, -70), (652, 372, -76), (668, 396, -80), (675, 424, -84), (673, 454, -86), (669, 486, -88)]], 5, gains=(.6, .8, .5), n=14, root=[(618, 352, 20), (616, 352, 0), (616, 352, -20), (614, 352, -40)])
    right = bare_arm(p(577, 453, 186), (.74, -.46, .3), (.5, .1, -.8), [p(538, 430, 44, 40), p(553, 441, 110, 40), p(566, 448, 152, 35)], scale=1.0, flip=True, limit=900)
    left = bare_arm(p(624, 386, 210), (-.66, .5, .3), (-.2, .3, -.93), [p(660, 412, 90, 40), p(646, 402, 140, 38), p(635, 394, 180, 33)], scale=1.0, limit=800)
    face = put(w.kept('head-apostle-2', lambda: n_.balding(4300, 34)), 1.2, chin(p, 613, 334, 128, 1.2), 6, -2, 3)
    return [body, fan, *bells, cape, right, left, face, slab(p, 552, 668, 604)]


# ---- Graca: Our Lady with the Child on her left arm ----
# the end of the mantle that is drawn across her: from the right hip, down to a hanging corner, up to the left hand
DRAWN = [(-262, 900), (-262, 640), (-246, 512), (-176, 420), (-92, 338), (-6, 276), (84, 232), (120, 262), (150, 372), (184, 520), (222, 690), (250, 850), (150, 890), (40, 842), (-80, 850), (-180, 892)]


def mary():
    standing([(0, -2, 6, 212, 146), (300, 4, 8, 200, 142), (560, 12, 4, 194, 136), (760, 14, -2, 188, 130), (900, 8, -8, 166, 118), (1000, 0, -10, 146, 104), (1100, -6, -12, 166, 106), (1190, -8, -16, 160, 88), (1250, -6, -18, 112, 70), (1300, -4, -18, 62, 54)],
             [(-150, -140), (-116, -104), (-86, -76), (-62, -54), (-44, -38), (6, 6), (24, 20), (48, 40), (78, 66), (118, 104)], [38, 28, 12, 2], 1140)
    yoke((-158, 1196), (152, 1196), (-4, 1284), 54)
    for x in (-66, 56):
        oval([x, 1138, 58], [66, 58, 46], 40)
    cord(spline([(-90, 880, 30, 92), (-104, 590, 84, 84), (-116, 330, 66, 70), (-124, 60, 62, 62)], 5), 50)  # the free leg
    oval([104, 840, 50], [104, 96, 80], 60)  # the cloth gathered under the Child
    s.soften()
    # the gown is girt below the breast
    for x, high in ((-92, -12), (-44, 9), (8, -12), (64, 8)):
        crease(None, [front(x*.8, 1086, 10), front(x*.92, 1036, 17), front(x, 984, 11)], high)
    cord([front(x, 962+4*np.cos(x/60), 10, 2) for x in range(-132, 133, 22)], 3)
    cord(spline([(36, 850, 30, 100), (42, 610, 44, 94), (48, 390, 44, 84)], 5), 50)
    # the mantle drawn across: a step forward from the gown, its folds run together under the Child
    x, y, z = np.ix_(*s.coord)
    lap = inside(DRAWN)
    s.field -= (26*ease(lap/16+.5)*ease((z+70)/70)).astype('f')
    for q, high in (([(-212, 896, 16), (-110, 852, 24), (10, 784, 27), (112, 738, 24), (170, 780, 16), (196, 846, 10)], 26), ([(-216, 874, 14), (-116, 800, 22), (0, 716, 27), (106, 662, 24), (172, 716, 15), (202, 826, 9)], -38),
                    ([(-222, 848, 16), (-130, 746, 26), (-10, 642, 33), (100, 582, 28), (176, 650, 17), (208, 806, 9)], 30), ([(-228, 816, 14), (-150, 690, 24), (-30, 572, 31), (90, 502, 27), (178, 590, 16), (212, 786, 8)], -46),
                    ([(-234, 776, 16), (-170, 622, 28), (-62, 502, 36), (78, 424, 30), (178, 530, 17), (216, 766, 9)], 32), ([(-240, 716, 14), (-192, 560, 22), (-92, 434, 29), (60, 348, 26), (172, 460, 15), (220, 740, 8)], -42),
                    ([(-240, 640, 12), (-206, 506, 18), (-112, 388, 24), (34, 300, 20)], 24), ([(224, 700, 8), (190, 540, 13), (142, 390, 15), (112, 296, 11)], -22)):
        crease(None, [front(u, v, r) for u, v, _, r in spline([(u_, v_, 0, r_) for u_, v_, r_ in q], 4)], high)
    low = spline([(u, v, 0, 1) for u, v in DRAWN[2:11]], 4)[:, :2]
    cord([front(u, v+5, 10, -7) for u, v in low], 6)  # its edge
    limb([(-162, 1190, -8, 54), (-236, 1082, 14, 58), (-256, 1012, 70, 58), (-150, 1038, 142, 50), (-20, 1076, 182, 39)], [(.34, -110, 80, 14, 13), (.6, -100, 80, 10, 11)], 20)(.8)
    limb([(154, 1190, -8, 54), (252, 1060, 10, 58), (272, 960, 70, 62), (232, 906, 170, 52)], [(.3, -60, 100, 15, 11), (.5, -60, 100, 16, 11)], 20)(.8)
    body = mesh(9000)
    # the mantle hangs behind her from the shoulders, its two sides pass over the arms
    s.reset([-400, 290, -260], [400, 1460, 200], 7)
    wrap([(310, 0, -30, 276, 136), (560, 0, -30, 300, 142), (800, 0, -30, 306, 140), (1000, 0, -30, 290, 130), (1120, 0, -30, 244, 114), (1210, 0, -30, 176, 92), (1290, 0, -28, 96, 74)],
         pleats([(-172, -168), (-142, -138), (-112, -108), (112, 108), (142, 138), (172, 168)], lambda q: float(np.interp(q, [320, 750, 1150], [26, 18, 5])), 320, 1300), span=(78, 282), k=8, hollow=26,
         hem=c.smooth([(-180, 320), (-130, 330), (-96, 440), (-76, 560), (76, 560), (96, 440), (130, 330), (180, 320)]))
    back = mesh(2000)
    flat = lambda x, y, z=0., *r: (x, y, z, *r)
    right_side = n_.sheet(flat, [[(-74, 1286, 0), (-138, 1206, 38), (-196, 1118, 80), (-246, 1020, 124), (-264, 912, 90), (-262, 790, 56), (-276, 650, 40), (-262, 500, 30)], [(-84, 1280, -20), (-170, 1200, 8), (-252, 1114, 40), (-304, 1012, 54), (-318, 884, 24), (-312, 744, 6), (-322, 590, 0), (-300, 420, -4)],
                                 [(-80, 1282, -34), (-182, 1198, -26), (-280, 1100, -20), (-338, 980, -22), (-350, 840, -34), (-344, 690, -42), (-346, 530, -46), (-306, 350, -50)], [(-70, 1276, -66), (-172, 1188, -84), (-262, 1086, -94), (-318, 960, -100), (-330, 810, -106), (-326, 650, -110), (-318, 480, -112), (-270, 290, -112)]],
                          5, gains=(.7, .9, .6), n=22, root=[(-30, 1290, 10), (-34, 1290, 0), (-34, 1290, -20), (-30, 1290, -40)])
    left_side = n_.sheet(flat, [[(64, 1286, 0), (128, 1206, 38), (196, 1118, 80), (252, 1030, 120), (284, 930, 130), (282, 760, 112), (292, 580, 96), (278, 400, 84)], [(74, 1280, -20), (162, 1202, 8), (246, 1114, 38), (304, 1016, 50), (326, 890, 46), (322, 730, 36), (330, 560, 26), (306, 360, 20)],
                                [(70, 1282, -34), (176, 1200, -28), (272, 1100, -26), (326, 980, -30), (344, 840, -40), (340, 690, -44), (340, 530, -50), (304, 330, -50)], [(60, 1276, -66), (164, 1190, -84), (254, 1086, -94), (308, 960, -100), (322, 810, -106), (318, 650, -110), (310, 480, -112), (268, 290, -112)]],
                         9, gains=(.6, .9, .6), n=22, root=[(20, 1290, 10), (24, 1290, 0), (24, 1290, -20), (20, 1290, -40)])
    right = bare_arm((70, 1092, 214), (.95, .12, .16), (.1, .1, -.98), [(-120, 1046, 152, 34), (-50, 1068, 176, 33), (0, 1082, 196, 30)], scale=.96, flip=True, limit=800, pose='rest')
    left = bare_arm((158, 868, 250), (-.86, .12, .42), (.2, .62, -.74), [(262, 940, 110, 36), (232, 900, 180, 34), (206, 880, 222, 31)], scale=.96, limit=800, pose='rest')
    face = [put(q, 1.1, (0, 1366, 46), 17, 7, 3) for q in (lady(), locks())]
    v, f = base(-256, 256, -150, 196, 54)
    return [body, back, right_side, left_side, shawl('shawl-graca', 15), right, left, *face, *babe(), (v-[0, 50, 0], f)]


def babe():
    """The Child sits on her arm in a short shirt and lays a hand on her breast."""
    s.reset([30, 720, 40], [360, 1170, 340], 4.5)
    cord(spline([(190, 1118, 160, 42), (194, 1050, 168, 56), (196, 970, 180, 64), (192, 912, 196, 68)], 5), 20)
    cord([(154, 1100, 162, 29), (232, 1100, 154, 29)], 22)
    cord(spline([(168, 912, 212, 54), (146, 884, 272, 44), (143, 826, 276, 33), (148, 790, 266, 25)], 5), 14)
    cord(spline([(222, 912, 206, 54), (224, 886, 264, 44), (224, 828, 262, 33), (222, 796, 250, 25)], 5), 14)
    for x, y, z in ((145, 776, 284), (221, 782, 270)):
        oval([x, y, z], [19, 15, 33], 10)
    oval([192, 960, 216], [50, 56, 34], 30)
    for g in ([(158, 1070, 206, 7), (154, 990, 240, 9), (150, 926, 262, 8)], [(224, 1070, 202, 7), (232, 990, 236, 9), (232, 926, 256, 8)], [(190, 922, 250, 8), (186, 890, 300, 9), (186, 850, 306, 8)]):
        crease(None, g, -11)
    trunk = mesh(1700)
    near = bare_arm((84, 1136, 214), (-.94, .3, .1), (-.1, -.75, -.65), [(152, 1098, 168, 28), (116, 1086, 206, 26), (100, 1118, 214, 20)], scale=.56, flip=True, limit=420, pose='rest')
    far = bare_arm((212, 1000, 274), (-.7, .1, .7), (-.6, .3, -.7), [(238, 1094, 158, 28), (290, 1000, 168, 27), (252, 992, 236, 21)], scale=.56, limit=420, pose='rest')
    face = put(m.child('head-graca-child', 5), .7, (189, 1158, 174), -10, 2, -4)
    return [trunk, near, far, face]


# ---- Graca: four small angels, carved a metre high ----
def plume(root, top, tip, k, limit=560):
    """A small open wing: a rolled edge from its root over the top to the tip, the feathers hang from it to the back."""
    root, top, tip = (np.array(q, float) for q in (root, top, tip))
    edge = spline([(*root, 17), (*(root*.5+top*.5+(top-tip)*.06), 20), (*top, 20), (*(top*.55+tip*.45+(top-root)*.16), 17), (*tip, 10)], 6)
    n = len(edge)
    lo, hi = edge[:, :3].min(0)-50, edge[:, :3].max(0)+50
    s.reset(list(lo), list(hi), 5)
    for i, t_ in enumerate(np.linspace(.12, 1, 9)):
        a_ = np.array([np.interp(t_*(n-1), np.arange(n), edge[:, q]) for q in range(3)])
        b_ = root*(1-t_)*.8+tip*(1-(1-t_)*.8)
        cord(spline([(*a_, 13), (*((a_+b_)/2+np.array(k)*9), 19), (*b_, 12)], 4), 7)
    cord([tuple(q) for q in edge], 6)
    return mesh(limit, 1)


def small(trunk, legs, arms, skull, creases=(), limit=2400):
    """The body of a child. trunk: pelvis, belly, breast and neck; legs: hip, knee, ankle, toes; arms: shoulder, elbow, above the wrist, the hand,
    its way and the way of the palm; skull: seed, chin, yaw, nod, tilt."""
    every = np.array([q[:4] for g in (trunk, *legs, *(a_[0] for a_ in arms)) for q in g], float)
    s.reset(list((every[:, :3]-every[:, 3:]).min(0)-24), list((every[:, :3]+every[:, 3:]).max(0)+24), 5.5)
    cord(spline(trunk, 5), 20)
    for leg in legs:
        cord(spline(leg[:3], 5), 22)
        cord([leg[2], leg[3]], 12)
    for g in creases:
        crease(None, g[0], g[1])
    out = []
    for (up_, elbow, wrist), mid, way, palm, flip in arms:
        cord([(*up_[:3], up_[3]+5), (*(np.array(up_[:3])*.6+np.array(elbow[:3])*.4), elbow[3])], 24)
        out.append((mid, way, palm, [up_, elbow, wrist], flip))
    body = mesh(limit)
    hands = [bare_arm(mid, way, palm, g, scale=.62, flip=flip, limit=520, pose='rest') for mid, way, palm, g, flip in out]
    seed, o, *turn = skull
    return [body, *hands, put(m.child(f'head-angel-{seed}', seed), .9, o, *turn)]


def kilt(rows, folds, limit=1700):
    """A cloth about the hips."""
    s.reset([-240, rows[0][0]-20, -200], [240, rows[-1][0]+40, 230], 5.5)
    wrap(rows, pleats(folds, lambda q: float(np.interp(q, [rows[0][0], rows[-1][0]], [26, 7])), rows[0][0], rows[-1][0], .7), k=6, hem=c.smooth([(-180, rows[0][0]), (-60, rows[0][0]+10), (10, rows[0][0]+50), (60, rows[0][0]+6), (180, rows[0][0])]))
    cord([(x*rows[-1][3]*1.02, rows[-1][0]-4+5*np.sin(3*o), rows[-1][2]+z*rows[-1][4]*1.04, 15) for o in np.linspace(0, 2*np.pi, 19) for x, z in ((np.sin(o), np.cos(o)),)], 8)
    return mesh(limit)


def stander(q):
    """An angel on the cornice beside the niche: he holds both hands out before him, what they bore is lost. q: -1 to the left of Our Lady."""
    body = small([(0, 470, 0, 88), (0, 560, 14, 84), (0, 668, 4, 84), (0, 752, -4, 46), (0, 800, 10, 42)],
                 [[(-50, 440, 4, 72), (-58, 262, 34, 52), (-62, 96, 4, 34), (-70, 40, 74, 24)], [(50, 440, 4, 72), (64, 262, 20, 52), (70, 96, -14, 34), (84, 40, 54, 24)]],
                 [([(-104, 712, 0, 36), (-132, 606, 74, 31), (-84, 560, 170, 24)], (-50, 548, 218), (.5, -.16, .85), (.5, -.7, -.3), False), ([(104, 712, 0, 36), (134, 612, 70, 31), (70, 588, 176, 24)], (30, 582, 224), (-.6, -.1, .8), (-.4, -.8, -.3), True)],
                 (11 if q < 0 else 14, (-q*4, 800, 32), -q*16, 6, -q*4))
    skirt = kilt([(128, 6, -4, 150, 108), (260, 4, 6, 138, 110), (400, 0, 6, 116, 102), (510, 0, 6, 94, 92)], [(-150, -140), (-106, -96), (-64, -46), (-26, -14), (8, 10), (34, 30), (70, 58), (112, 100), (150, 142)])
    wings = [plume((u*46, 690, -62), (u*178, 860, -104), (u*196, 470, -120), (0, 0, 1)) for u in (-1, 1)]
    return [*body, skirt, *wings, base(-150, 150, -90, 130, 30)]


def flyer_left():
    """He comes flying from the left above Our Lady, the arms stretched out over her head."""
    body = small([(-196, -14, 66, 78), (-96, -20, 84, 82), (26, 6, 104, 84), (112, 34, 122, 48), (150, 56, 132, 42)],
                 [[(-214, -40, 96, 66), (-292, -136, 124, 48), (-318, -250, 84, 32), (-326, -300, 104, 22)], [(-226, -6, 42, 66), (-356, -40, 50, 48), (-466, -96, 36, 31), (-520, -112, 44, 21)]],
                 [([(62, -34, 176, 36), (176, -96, 216, 31), (272, -52, 250, 24)], (318, -30, 262), (.9, .4, .16), (.2, -.8, .5), False), ([(70, 70, 60, 36), (186, 112, 96, 31), (288, 92, 150, 24)], (334, 82, 170), (.9, -.2, .36), (-.1, -.9, -.3), True)],
                 (17, (186, 42, 168), 24, 16, 14))
    sash = w.drape([[(-120, 66, 40), (-150, 20, 140), (-190, -70, 168), (-262, -120, 190), (-330, -110, 176)], [(-160, 74, 30), (-196, 24, 136), (-240, -50, 158), (-320, -84, 164), (-404, -66, 140)], [(-206, 74, 20), (-246, 30, 118), (-292, -16, 130), (-372, -44, 134), (-462, -20, 104)], [(-246, 66, 8), (-290, 36, 90), (-340, 10, 100), (-418, -6, 100), (-500, 30, 70)]],
                   **FLAT, thick=14, n=14, k=7, deep=.45, cap=24, seed=4, gains=[.9, .7, 1.], drawn=.05)
    return [*body, sash, plume((20, 74, 60), (-6, 320, 74), (-250, 262, 40), (0, 0, 1)), plume((40, 70, 24), (90, 290, 20), (-130, 330, 6), (0, 0, 1))]


def flyer_right():
    """His fellow hovers upright on the right, one arm raised to her, a cloth about the hips."""
    body = small([(6, -96, 84, 80), (-72, -28, 130, 82), (-140, 54, 134, 84), (-176, 116, 118, 48), (-190, 146, 120, 42)],
                 [[(4, -124, 112, 66), (76, -232, 142, 48), (170, -318, 84, 32), (210, -352, 92, 22)], [(36, -104, 54, 66), (134, -190, 66, 48), (232, -286, 36, 31), (276, -318, 42, 21)]],
                 [([(-226, 50, 128, 36), (-300, -12, 186, 31), (-346, 64, 222, 24)], (-366, 106, 234), (-.3, .9, .2), (-.7, -.2, -.6), False), ([(-76, 112, 108, 36), (28, 92, 168, 31), (74, 8, 212, 24)], (88, -36, 226), (.3, -.9, .2), (-.8, -.2, .5), True)],
                 (21, (-196, 138, 158), -22, 12, -10))
    sash = w.drape([[(-96, -96, 60), (-72, -104, 180), (-10, -168, 206), (60, -262, 204), (100, -336, 164)], [(-64, -58, 60), (-34, -66, 190), (34, -132, 204), (108, -226, 190), (160, -306, 150)], [(-24, -26, 50), (10, -34, 172), (76, -100, 180), (160, -186, 156), (232, -262, 116)], [(14, -8, 30), (54, -14, 130), (118, -70, 140), (206, -140, 118), (296, -196, 76)]],
                   **FLAT, thick=14, n=14, k=7, deep=.45, cap=24, seed=9, gains=[.9, 1., .7], drawn=.05)
    return [*body, sash, plume((-96, 120, 62), (60, 316, 70), (196, 90, 40), (0, 0, 1)), plume((-120, 128, 26), (-40, 356, 14), (150, 260, 4), (0, 0, 1))]


# ---- Carmo: Our Lady on a round bracket in the gable, the hands joined ----
def carmo():
    standing([(0, 0, 10, 216, 150), (280, 0, 8, 200, 140), (560, 0, 4, 184, 130), (780, 0, 0, 170, 122), (940, 0, -6, 142, 108), (1060, 0, -10, 146, 104), (1150, 0, -12, 160, 100), (1210, 0, -16, 148, 84), (1262, 0, -18, 104, 68), (1304, 0, -18, 62, 54)],
             [(-150, -140), (-112, -98), (-76, -62), (-46, -34), (-18, -12), (10, 8), (34, 26), (66, 52), (104, 90), (146, 134)], [34, 24, 10, 1], 1160)
    yoke((-150, 1204), (150, 1204), (0, 1290), 54)
    cord(spline([(-58, 860, 40, 88), (-62, 580, 84, 76), (-70, 300, 72, 66), (-76, 60, 66, 60)], 5), 50)
    for q in (-1, 1):
        limb([(q*154, 1198, -8, 54), (q*250, 1092, 20, 60), (q*246, 1012, 92, 62), (q*132, 1056, 168, 54), (q*52, 1112, 196, 42)], [(.36, -90*q, 90*q, 14, 14), (.62, -90*q, 80*q, 12, 13)], 20)(.8)
    body = mesh(6000)
    flat = lambda x, y, z=0., *r: (x, y, z, *r)
    sides = []
    for q in (-1, 1):
        sides.append(n_.sheet(flat, [[(q*x, y, z) for x, y, z in g] for g in ([(70, 1290, 0), (134, 1214, 40), (204, 1126, 80), (262, 1022, 118), (270, 900, 104), (246, 720, 92), (256, 480, 92), (238, 240, 96)], [(80, 1284, -20), (168, 1208, 10), (256, 1120, 40), (312, 1006, 50), (318, 860, 40), (292, 680, 30), (300, 440, 26), (280, 190, 28)],
                                                                         [(76, 1286, -34), (180, 1204, -28), (280, 1104, -26), (332, 974, -30), (336, 820, -40), (314, 640, -44), (320, 400, -48), (300, 150, -48)], [(66, 1280, -66), (168, 1192, -84), (262, 1088, -94), (312, 956, -100), (318, 800, -106), (298, 620, -110), (304, 380, -112), (284, 130, -112)])],
                                 5 if q < 0 else 9, gains=(.7, .9, .6), n=22, root=[(q*26, 1294, 10), (q*30, 1294, 0), (q*30, 1294, -20), (q*26, 1294, -40)]))
    s.reset([-400, 116, -260], [400, 1460, 200], 7)
    wrap([(140, 0, -30, 276, 130), (560, 0, -30, 286, 136), (800, 0, -30, 300, 138), (1000, 0, -30, 290, 130), (1120, 0, -30, 244, 114), (1210, 0, -30, 176, 92), (1290, 0, -28, 96, 74)],
         pleats([(-172, -168), (-142, -138), (-112, -108), (112, 108), (142, 138), (172, 168)], lambda h: float(np.interp(h, [140, 700, 1150], [26, 18, 5])), 140, 1300), span=(78, 282), k=8, hollow=26)
    back = mesh(1600)
    along, hands = unit(np.array([0, .84, .54])), []
    for q in (-1, 1):
        mid = np.array([q*17, 1176, 236.])
        hands.append(bare_arm(mid, along, (-q, 0, 0), [(q*110, 1064, 172, 34), (q*64, 1092, 190, 32), (q*30, 1124, 204, 29)], scale=.94, flip=q < 0, limit=600, pose='rest'))
    face = [put(q, 1.08, (0, 1368, 44), 0, 8, 0) for q in (lady(), locks())]
    return [body, back, *sides, shawl('shawl-carmo'), *hands, *face]


FIGURES = {'mary': mary, 'angel-left': lambda: stander(-1), 'angel-right': lambda: stander(1), 'flyer-left': flyer_left, 'flyer-right': flyer_right, 'friar': friar, 'peter': peter, 'carmo': carmo}
CAST = list(FIGURES)


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    parts = [c.thin(q, .8) for q in FIGURES[name]()]
    print([len(q[1]) for q in parts])
    v, f = m.closed(*s.join(parts))
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), v.min(0).round(), v.max(0).round())


def write():
    """One near mesh for each figure."""
    data = ''
    for name in CAST:
        d = np.load(KEEP/(name+'.npz'))
        assert len(d['f']) <= 32767 and len(d['v']) <= 32767 and np.isfinite(d['v']).all(), (name, len(d['f']), len(d['v']))
        data += f"  '{name}': '{s.pack(d['v'], d['f'])}',\n"
    Path('lib/town/monuments/sofiaCast.ts').write_text('// Generated by scripts/town/sofia-saints.py. One near mesh for each figure, at the size of life.\nexport const sofiaCast: Record<string, string> = {\n'+data+'};\n', encoding='utf8')


if __name__ == '__main__':
    for q in sys.argv[1:]:
        if q in FIGURES:
            make(q)
    if 'write' in sys.argv:
        write()
