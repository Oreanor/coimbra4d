"""The six statues on the front of the Se Nova: four Jesuits in the niches (about 1640), Peter and Paul on the corners, in mm from the soles,
+Z to the front, +X to the viewer's right. Peter and Paul are twice as large and carved here at half their size.
Run python scripts/town/se-nova.py NAME... write

Read through two cameras: Conway's oblique photograph of 1955-70 (makers-366) for the forms, his frontal one of 1885-1912 (makers-363) for the
widths. See dossiers/se-nova-sculpture.md. The stone is worn and the grain is coarse: folds are made sense of simply.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

c = import_module('santa-cruz-front')
e, m, w, s = c.e, c.m, c.w, c.s
oval, cord, spline, unit, crease, at, edges, pleats, wrap, smooth, mesh, head, put = c.oval, c.cord, c.spline, c.unit, c.crease, c.at, c.edges, c.pleats, c.wrap, c.smooth, c.mesh, c.head, c.put
hand, other, places, lay, ground, base, locks, cuffed, swags, sleeve, tall = c.hand, c.other, c.places, c.lay, c.ground, c.base, c.locks, c.cuffed, c.swags, c.sleeve, c.tall
KEEP = Path('output/se-nova')
w.KEEP = KEEP

# Metres from the axis of the front, over the ground, out of its wall. Both photographs straightened to the wall at 200 px to a metre.
SIDE = ((22.282, -4.594, 50.715), 10142.9, (7856.3, 6118.7), (0, 0, 0))
# A visitor's panorama of June 2019 (Google Maps, David M): where it was taken and how each of six screens of 1211 x 908 looks, solved on the
# capitals, cornices and consoles of the niches. 1 px is about 9 mm; it shows what the old photographs hide, so the four saints follow it.
EYE = (.559, -.349, 27.307)
PLINTH = dict(gonzaga=7.35, borgia=7.43)  # the drum under the two lower ones, as each view of the panorama reads it
SCREEN = dict(ignatius=(3413.0, (.37298, .42592, 0.)), xavier=(3337.1, (5.94792, .43186, 0.)), gonzaga=(3420.6, (.37385, .29068, 0.)),
              borgia=(3327.0, (5.94925, .2952, 0.)), peter=(3157.6, (.50483, .64577, 0.)), paul=(3370.8, (5.81761, .64228, 0.)))


def screen(name, feet, size=1., yaw=0., shift=(0., 0.)):
    """feet: the axis of its place, m; shift: by how many pixels the panorama is torn there."""
    k, (focal, turn) = 1/size, SCREEN[name]
    return c.sight(name, (tuple(q*k for q in EYE), focal, (605.5+shift[0], 454+shift[1]), turn), tuple(q*k for q in feet), yaw)


def stand(name, middle, sole, out, size=1.):
    """middle, sole: the axis of its place and the floor before its feet in the straightened photograph; out: its axis before the wall."""
    eye, focal, mid, turn = SIDE
    x, y = -17+middle/200, 26-sole/200
    y -= (y-eye[1])*(out+.18*size)/eye[2]
    k = 1/size
    return c.sight(name, (tuple(q*k for q in eye), focal, mid, turn), (x*k, y*k, out*k))


def trim(long=0.):
    """A short beard along the jaw and a moustache. long: how much it is drawn to a point."""
    oval([0, 14-long*.4, 60], [42, 34+long*.5, 34], 20)
    for q in (-1, 1):
        cord(spline([(q*10, 6-long*.3, 64, 18), (q*34, 14, 54, 17), (q*53, 38, 34, 14), (q*65, 72, 14, 11), (q*70, 112, 2, 7)], 5), 16)
        cord(spline([(q*2, 72, 90, 4), (q*13, 70, 87, 6.2), (q*26, 61, 79, 5.8), (q*36, 47, 70, 3.6)], 4), 5)
    for x, z in ((-26, 84), (-13, 95), (0, 98), (13, 95), (26, 84)):
        crease(None, [(x*.8, 34, z-2, 4), (x*.95, 12, z-1, 5), (x*.7, -10-long*.6, z-12, 4)], -5)


def balding(limit, long, high=140.):
    """A bald crown over short hair from temple to temple behind, and a short beard."""
    kept = []
    head(400, 'none', more=lambda: kept.append(s.field.copy()))

    def more():
        x, y, z = np.ix_(*s.coord)
        ang = np.arctan2(x, z+14)
        t = c.ease((y-high-7*np.cos(3*ang)-5*np.sin(7*ang))/16)
        s.field = (s.field*(1-t)+kept[0]*t).astype('f')
        trim(long)
    return head(limit, 'crop', end=58, more=more)


def collar(p0, r, high=26):
    """The plain standing collar of the order about the neck."""
    x, y, z = p0
    s.section([(y-high*.2, x, z, r*1.16, r*1.12), (y+high*.5, x, z+2, r*1.03, r*1.02), (y+high, x, z+5, r*1.02, r*1.02), (y+high+4, x, z+5, r*.9, r*.9)], 1, 6)


STRAIGHT = [(-152, -150), (-112, -108), (-78, -72), (-50, -42), (-25, -18), (0, 4), (24, 26), (50, 48), (80, 76), (114, 110), (150, 148)]
BACK = [(-168, -166), (-140, -144), (-112, -116), (-90, -96), (90, 96), (112, 116), (140, 144), (166, 168)]
BOX = [-480, -4, -260], [480, 2110, 330]
TALL = [-560, -4, -260], [600, 2460, 340]


def cassock(L, rows, k, folds, shoes, low, neck, shoulders, r=64, high=1480):
    """The long gown of the order with its standing collar. shoulders: the two ends and the pit of the neck on the photograph."""
    p = places(L)
    s.reset(*BOX, 7.5)
    wrap(ground(edges(L, rows, k)), pleats(folds, lambda q: float(np.interp(q, [0, high*.48, high*.84, high], [40, 32, 20, 5])), 0, high, .7), k=8)
    a_, b_, d_ = shoulders
    cord(spline([p(a_[0]*.8+b_[0]*.2, a_[1]+6, -20, r*.6), p((a_[0]+b_[0]*1.6)/2.6, (a_[1]+b_[1]*1.6)/2.6, -20, r*.84), p(*b_, -20, r*.98), p((d_[0]+b_[0]*1.6)/2.6, (d_[1]+b_[1]*1.6)/2.6, -20, r*.84), p(d_[0]*.8+b_[0]*.2, d_[1]+6, -20, r*.6)], 5), 40)
    cord([p(*b_, -18, r*1.02), p(*neck, -2, r*.9)], 26)
    collar(p(*neck, -2), r*.93, 30)
    for x_, z_, o_ in shoes:
        m.shoe(p(x_, low, z_)[0], z_+34, o_, 140)


def cloak(L, rows, k=1., high=1500, hang=False):
    """The mantle behind, a sheet from the shoulders to the floor; hang: it ends at its hem."""
    s.reset(*BOX, 7.5)
    g = edges(L, rows, k)
    wrap(g if hang else ground(g), pleats(BACK, lambda q: float(np.interp(q, [0, high*.6, high], [36, 26, 5])), 0, high+60), span=(76, 284), k=8, hollow=28)
    return mesh(2200)


def over(p, lines, seed, gains=(.55, .75, .7, .5), n=14):
    """The mantle over a shoulder and an arm: lines from the collar outwards, x, y of the photograph and depth."""
    lines = [[(l[0][0], l[0][1]-5, l[0][2]+10), (l[1][0], l[1][1], l[1][2]+6), *l[2:]] for l in lines]
    # behind the arm the cloth goes on under the sheet of the back, so that nothing gapes at the shoulder
    top = lines[0][0][0]
    lines.append([(x+(top-x)*(.42 if i == 0 else .16), y-(4 if i == 0 else 0), z-(52 if i == 0 else 66)) for i, (x, y, z) in enumerate(lines[-1])])
    for l in lines[2:]:  # the rim sinks into the shoulder
        x, y, z = l[0]
        l[0] = (x+(top-x)*.34, y+3, z)
    return w.drape(lines, thick=18, n=n, k=8, see=p, seed=seed, gains=[*gains[:len(lines)-2], .3])


# ---- the four saints, by the panorama ----
def limb(points, rings=(), k=26):
    """An arm in the wide sleeve of the order, laid into the cloth of the body: from the shoulder over the elbow to the wrist, x, y, z and radius.
    rings: where the cloth is pushed together: how far along, 0 to 1, from which angle to which round the arm (0 towards the viewer), depth, half width."""
    g = spline(points, 9)
    cord([tuple(q) for q in g], k)

    def finish(mouth=.72):
        for t_, a0, a1, deep, wide in rings:
            i = int(np.clip(round(t_*(len(g)-1)), 1, len(g)-2))
            w_ = unit(g[i+1, :3]-g[i-1, :3])
            z_ = np.array([0, 0, 1.]) if abs(w_[2]) < .85 else np.array([0, 1., 0])
            e1 = unit(z_-w_*(z_@w_))
            e2 = np.cross(w_, e1)
            rows = []
            for u in np.linspace(0, 1, 9):
                o = np.radians(a0+(a1-a0)*u)
                rows.append((*(g[i, :3]+(np.cos(o)*e1+np.sin(o)*e2)*g[i, 3]*1.02+w_*22*np.sin(u*3.1+t_*9)), wide*(.7+.5*np.sin(np.pi*u))))
            crease(None, rows, -deep*1.55)
        w_ = unit(g[-1, :3]-g[-3, :3])
        cord([(*(g[-1, :3]-w_*34), g[-1, 3]*mouth*.8), (*(g[-1, :3]+w_*g[-1, 3]), g[-1, 3]*mouth)], 5, True)
    return finish


def sheet(p, lines, seed, gains=(.6, .75, .7, .5), n=30, root=None):
    """The mantle in one piece from the collar over the shoulder to its hem: lines side by side, x, y and depth; the last one lies behind.
    root: where each line begins inside the shoulder, so that no edge of the cloth ends in the open."""
    full = [[a_, *q] for a_, q in zip(root, lines)] if root else [[(q[0][0], q[0][1]-3, q[0][2]+6), *q[1:]] for q in lines]
    return w.drape(full, thick=18, n=n, k=8, see=p, seed=seed, gains=list(gains))


def gown(L, rows, folds, deep, high, hang=False, k=.94):
    """The long gown between the outlines of the photograph. deep: height of its folds at the hem, the middle and the breast. hang: it ends at its hem."""
    s.reset(*(TALL if hang else BOX), 7.5)
    g = edges(L, rows, k)
    low = g[0][0]
    wrap(g if hang else ground(g), pleats(folds, lambda q: float(np.interp(q, [low if hang else 0, high*.45, high*.8, high], deep)), low if hang else 0, high, .7), k=8)


def shoulders(p, a_, b_, neck, r=62, z=-14):
    """The line of the shoulders from one end to the other over the pit of the neck, and the neck with its collar."""
    for q in (a_, b_):
        cord(spline([p(*q, z, r*.9), p((q[0]+neck[0])/2, (q[1]+neck[1])/2+1, z, r*.94), p(neck[0], neck[1]+4, z, r)], 5), 40)
    cord([p(neck[0], neck[1]+6, z, r), p(*neck, -2, r*.9)], 30)
    collar(p(*neck, -2), r*.92, 34)


def heap(mid, half, high, seed, tri=2200):
    """A cloud under the hem: one mass from the floor to the hem, large and small billows side by side without rows. mid: the middle of the hem; half: half its width, mm."""
    rng = np.random.default_rng(seed)
    s.reset([mid-half-110, -4, -190], [mid+half+110, high+150, 440], 7.5)
    oval([mid, high*.44, 0], [half*.98, high*.70, 190], 24)
    done = []
    for _ in range(4000):
        u, y, q = rng.uniform(-.9, .9), rng.uniform(.10, .92), rng.choice([78, 100, 128])
        at = np.array([mid+np.sign(u)*min(abs(u)*half, half+20-q*1.05), high*y])
        if all(np.hypot(*(at-b_)*(1, 1.25)) > .74*(q+c_) for b_, c_ in done):
            done.append((at, q))
            z = 196*np.sqrt(max(.06, 1-u*u))*np.sqrt(max(.2, 1-(2*y-.8)**2*.5))
            oval([at[0], at[1], z-q*.18], [q*1.24, q*.72, q*.74], 46)
    return mesh(tri)


# upper right: his hands open the gown over the burning heart, so Francis Xavier. He wears the gown alone, without a mantle
XAVIER = screen('xavier', (9.98, 11.56, .13))


def xavier():
    L, p = XAVIER, places(XAVIER)
    cloud = heap(p(611, 555, 0)[0], 390, 345, 3)
    gown(L, [(548, 569, 653, 168, 12), (520, 570, 651, 160, 10), (480, 572, 648, 150, 8), (450, 577, 643, 140, 5), (425, 585, 637, 126, 2), (405, 590, 632, 118, 0), (392, 591, 630, 110, -6), (383, 595, 626, 92, -10), (377, 600, 616, 70, -8)],
         [(-152, -150), (-118, -112), (-84, -70), (-54, -38), (-33, -22), (-19, -11), (1, 1), (14, 8), (29, 18), (48, 34), (80, 66), (116, 112), (150, 150)], [46, 32, 22, 4], 1680, True)
    shoulders(p, (587, 389), (632, 390), (606, 375))
    sl = [limb([p(588, 391, -10, 62), p(580, 406, 14, 70), p(575, 422, 60, 76), p(583, 421, 120, 68), p(594, 412, 166, 58), p(602, 405, 192, 50)], [(.16, -70, 60, 12, 12), (.33, -90, 70, 20, 11), (.45, -100, 50, 18, 11), (.57, -100, 50, 20, 11), (.7, -90, 50, 16, 11), (.84, -80, 50, 12, 10)]),
          limb([p(632, 391, -10, 60), p(641, 408, 8, 66), p(646, 426, 46, 70), p(640, 421, 110, 64), p(634, 412, 160, 55), p(629, 406, 188, 48)], [(.2, -60, 80, 14, 12), (.34, -60, 100, 22, 11), (.45, -50, 100, 22, 11), (.56, -50, 100, 22, 11), (.68, -50, 90, 20, 11), (.82, -50, 80, 14, 10)])]
    # the gown drawn open between his hands
    crease(L, [(601, 380, 7), (604, 390, 10), (607, 401, 11)], -15)
    crease(L, [(613, 380, 7), (619, 391, 10), (624, 402, 11)], -15)
    crease(L, [(610, 398, 8), (611, 420, 12), (611, 448, 12)], -14)
    crease(L, [(621, 404, 8), (621, 424, 12), (623, 450, 11)], -12)
    for q in sl:
        q()
    body = mesh(9600)
    d0, u0, d1, u1 = (.62, .66, .34), (.16, .10, -.98), (-.62, .66, .34), (-.16, .10, -.98)
    q0, q1 = p(606, 401, 222), p(627, 402, 218)
    right, left = other(q0, d0, u0, scale=1.08, limit=620), hand(q1, d1, u1, scale=1.08, limit=620)
    arms = [e.forearm(right, q0, d0, u0, [p(590, 415, 140, 34), p(597, 409, 172, 33), p(602, 405, 196, 32)]), e.forearm(left, q1, d1, u1, [p(637, 417, 136, 34), p(632, 410, 170, 33), p(629, 406, 194, 32)])]
    face = put(w.kept('head-xavier-3', lambda: head(4400, 'crop', more=trim)), 1.04, p(605, 372, 46), -8, 2, -2)
    return [cloud, body, right, left, *arms, face, base(p(611, 555, 0)[0]-360, p(611, 555, 0)[0]+360, -170, 205, 18)]


# upper left: bald, one hand held out, the other gathers the mantle at his waist, so Ignatius
IGNATIUS = screen('ignatius', (-9.98, 11.56, .13))


def ignatius():
    L, p = IGNATIUS, places(IGNATIUS)
    cloud = heap(p(601, 555, 0)[0], 375, 345, 8)
    gown(L, [(549, 561, 641, 168, 8), (520, 563, 641, 160, 6), (490, 566, 641, 152, 4), (460, 570, 640, 146, 2), (435, 577, 638, 138, -2), (415, 584, 636, 130, -4), (400, 590, 633, 120, -8), (390, 594, 629, 104, -12), (383, 597, 622, 84, -12), (378, 600, 614, 64, -8)],
         [(-150, -150), (-112, -112), (-78, -70), (-46, -42), (-22, -24), (-4, -9), (13, 7), (31, 22), (56, 44), (84, 74), (114, 112), (150, 150)], [42, 24, 12, 3], 1660, True)
    shoulders(p, (592, 392), (632, 392), (604, 378))
    # the arm he holds out carries the mantle: below it the cloth hangs in a bag
    sl = [limb([p(597, 391, -10, 60), p(587, 402, 26, 62), p(578, 412, 86, 64), p(572, 413, 164, 58), p(566, 410, 236, 48)], [(.44, 20, 140, 13, 12), (.6, 10, 140, 14, 12), (.76, 10, 130, 12, 11)]),
          limb([p(630, 393, -12, 66), p(636, 411, 8, 76), p(635, 428, 56, 78), p(625, 429, 118, 64), p(614, 424, 160, 48)], [(.14, -50, 90, 14, 13), (.28, -50, 100, 22, 12), (.4, -40, 110, 24, 12), (.52, -40, 110, 24, 12), (.64, -40, 110, 22, 12), (.78, -40, 100, 18, 11)])]
    cord(spline([p(588, 412, 30, 50), p(579, 423, 84, 54), p(572, 423, 150, 48), p(567, 418, 208, 36)], 6), 30)
    crease(L, [(601, 381, 7), (590, 391, 11), (578, 400, 12), (568, 405, 10)], 13)
    crease(L, [(600, 388, 7), (590, 399, 11), (580, 407, 12), (570, 410, 9)], -18)
    crease(L, [(588, 408, 8), (580, 419, 12), (572, 424, 10)], -15)
    # from the breast the mantle runs together into his fist
    for a_ in ((592, 394), (600, 390), (609, 388), (618, 389)):
        crease(L, [(*a_, 7), ((a_[0]+608)/2, (a_[1]+424)/2-1, 12), (608+(a_[0]-608)*.2, 421, 9)], 16)
    for a_ in ((596, 393), (604.5, 390), (613.5, 389)):
        crease(L, [(*a_, 6), ((a_[0]+608)/2, (a_[1]+424)/2-1, 8), (608+(a_[0]-608)*.2, 420, 6)], -12)
    for q in sl:
        q()
    body = mesh(9600)
    # what his left hand has gathered falls from it, a fan of folds
    fan = [w.drape([[(605, 424, 168), (601, 450, 200), (597, 476, 194), (596, 498, 188)], [(607, 425, 184), (606, 455, 216), (605, 480, 208), (605, 502, 200)], [(609, 425, 190), (613, 460, 206), (616, 486, 194), (618, 510, 188)],
                    [(611, 425, 186), (620, 465, 190), (625, 505, 182), (627, 544, 182)], [(613, 425, 174), (628, 465, 168), (634, 505, 154), (636, 546, 150)], [(614, 424, 154), (634, 462, 130), (641, 500, 104), (643, 547, 92)]],
                   thick=17, n=26, k=8, see=p, seed=5, gains=[.7, .8, .9, .8, .6])]
    top, end = p(609, 405, 172), p(609, 438, 184)
    left = m.grasp(top, end, .46, (-.94, .05, .22), 1, scale=1.14, limit=720)
    q0, d0, u0 = p(561, 405, 292), (-.26, .20, .95), (.34, .92, -.12)
    right = other(q0, d0, u0, scale=1.08, pose='flat', limit=620)
    arms = [e.forearm(right, q0, d0, u0, [p(572, 414, 140, 36), p(568, 412, 200, 34), p(565, 409, 250, 32)]), w.rod(p(628, 430, 106), p(613, 423, 174), [(38, 0), (31, 130), (29, 170)], 14)]
    face = put(w.kept('head-ignatius-4', lambda: balding(4400, 6., 146.)), 1.04, p(602, 373, 46), -10, 8, -4)
    return [cloud, body, *fan, right, left, *arms, face, base(p(601, 555, 0)[0]-345, p(601, 555, 0)[0]+345, -170, 200, 18)]


# lower left: the young one with full hair, one hand held out, the other before his breast, so Aloysius Gonzaga
GONZAGA = screen('gonzaga', (-9.95, PLINTH['gonzaga'], .13))


def gonzaga():
    L, p = GONZAGA, places(GONZAGA)
    gown(L, [(561, 581, 648, 150, 8), (530, 585, 645, 146, 6), (500, 590, 641, 138, 4), (470, 596, 638, 128, 2), (445, 599, 637, 120, 0), (425, 600, 637, 112, -4), (413, 603, 632, 98, -8), (407, 606, 625, 78, -10), (403, 609, 619, 56, -6)],
         [(-150, -150), (-112, -112), (-78, -70), (-48, -42), (-30, -28), (-14, -11), (8, 6), (30, 24), (54, 44), (82, 72), (114, 112), (150, 150)], [42, 34, 20, 4], 1380)
    shoulders(p, (602, 413), (636, 413), (614, 402), 54)
    sl = [limb([p(603, 415, -10, 50), p(593, 434, 30, 56), p(587, 450, 84, 58), p(582, 455, 150, 52), p(576, 457, 222, 42)], [(.45, -100, 50, 17, 10), (.6, -100, 50, 18, 10), (.76, -90, 50, 14, 10)]),
          limb([p(637, 416, -10, 52), p(643, 435, 20, 58), p(640, 449, 72, 60), p(631, 447, 136, 56), p(622, 435, 200, 46)], [(.42, -50, 90, 18, 10), (.56, -50, 90, 18, 10), (.72, -50, 80, 15, 10)])]
    crease(L, [(611, 408, 6), (612, 424, 9), (613, 440, 9)], -11)
    for q in sl:
        q(.78)
    body = mesh(7600)
    back = cloak(L, [(527, 577, 655, 131, -42), (505, 578, 655, 126, -40), (480, 579, 654, 122, -38), (445, 586, 650, 110, -36), (425, 594, 645, 94, -36), (414, 602, 636, 74, -34), (408, 608, 628, 56, -30)], .94, 1300, True)
    sides = [sheet(p, [[(609, 404, 60), (602, 422, 112), (598, 440, 128), (600, 462, 130), (601, 484, 134), (601, 508, 138), (596, 519, 146), (601, 531, 144)], [(604, 403, 52), (593, 422, 98), (589, 442, 130), (591, 464, 138), (592, 486, 144), (593, 510, 146), (590, 522, 150), (593, 537, 148)],
                       [(601, 404, 20), (586, 424, 64), (581, 444, 108), (583, 466, 122), (583, 488, 122), (583, 514, 124), (582, 527, 126), (583, 542, 126)], [(600, 406, -22), (583, 428, 12), (577, 448, 50), (577, 468, 66), (576, 490, 66), (576, 514, 66), (575, 528, 66), (575, 544, 66)],
                       [(604, 408, -60), (588, 432, -54), (578, 452, -36), (574, 474, -24), (573, 494, -22), (572, 516, -22), (572, 530, -22), (572, 545, -22)]], 3, root=[(611, 405, 10), (609, 406, 0), (607, 408, -12), (605, 410, -25), (607, 410, -40)]),
             sheet(p, [[(618, 404, 60), (624, 420, 116), (633, 437, 190), (635, 458, 180), (633, 482, 136), (634, 500, 138), (640, 512, 146), (634, 523, 144)], [(624, 403, 54), (633, 420, 112), (641, 439, 162), (642, 461, 154), (641, 484, 134), (642, 502, 136), (646, 514, 140), (642, 527, 138)],
                       [(629, 404, 24), (641, 422, 78), (648, 443, 114), (649, 466, 108), (649, 488, 100), (650, 506, 100), (652, 519, 100), (650, 532, 100)], [(631, 406, -20), (646, 426, 10), (651, 448, 24), (652, 470, 28), (654, 492, 28), (655, 510, 28), (657, 522, 26), (656, 537, 24)],
                       [(627, 408, -60), (643, 430, -56), (650, 452, -50), (653, 474, -44), (656, 496, -42), (657, 512, -42), (658, 524, -42), (658, 539, -42)]], 7, root=[(618, 405, 10), (622, 406, 0), (627, 408, -12), (630, 410, -25), (628, 410, -40)])]
    q0, d0, u0 = p(573, 458, 258), (-.30, -.10, .95), (.55, .80, .22)
    q1, d1, u1 = p(619, 427, 214), (-.40, .88, .26), (-.16, .18, -.97)
    right, left = other(q0, d0, u0, scale=.98, pose='flat', limit=620), hand(q1, d1, u1, scale=1., limit=620)
    arms = [e.forearm(right, q0, d0, u0, [p(582, 455, 140, 32), p(578, 457, 184, 30), p(576, 458, 220, 29)]), e.forearm(left, q1, d1, u1, [p(631, 448, 136, 32), p(626, 443, 170, 30), p(622, 437, 198, 29)])]
    face = put(w.kept('head-gonzaga-3', lambda: head(4400, 'crop', end=104)), .93, p(612, 399, 42), 4, 4, -3)
    return [body, back, *sides, right, left, *arms, face, base(-300, 290, -150, 170, 14)]


# lower right: his right hand on his breast, a crowned skull at his foot, so Francis Borgia
BORGIA = screen('borgia', (9.95, PLINTH['borgia'], .13))


def crowned(o, k, yaw):
    """A bare skull with a small open crown."""
    def at_(x, y, z):
        t = np.radians(yaw)
        return [o[0]+k*(x*np.cos(t)+z*np.sin(t)), o[1]+k*y, o[2]+k*(z*np.cos(t)-x*np.sin(t))]
    s.reset([o[0]-130*k, -4, o[2]-130*k], [o[0]+130*k, o[1]+250*k, o[2]+130*k], 3.4)
    oval(at_(0, 118, -10), [68*k, 62*k, 80*k], 8)
    oval(at_(0, 74, 44), [44*k, 44*k, 34*k], 20*k)
    oval(at_(0, 28, 46), [34*k, 26*k, 30*k], 16*k)
    for q in (-1, 1):
        oval(at_(q*46, 78, 40), [15*k, 13*k, 26*k], 12*k)
        oval(at_(q*23, 92, 82), [15*k, 14*k, 20*k], 5*k, True)
        cord(spline([at_(q*42, 60, 26)+[11*k], at_(q*36, 26, 34)+[11*k], at_(q*14, 8, 64)+[11*k]], 4), 8*k)
    oval(at_(0, 66, 84), [8*k, 12*k, 14*k], 3*k, True)
    cord([at_(-20, 40, 76)+[3*k], at_(0, 40, 82)+[3*k], at_(20, 40, 76)+[3*k]], 2*k, True)
    ring = [at_(66*np.sin(t), 158, -10+76*np.cos(t))+[8*k] for t in np.linspace(0, 2*np.pi, 25)]
    cord(ring, 3*k)
    for t in np.arange(8)*np.pi/4:
        cord([at_(68*np.sin(t), 158, -10+78*np.cos(t))+[7*k], at_(72*np.sin(t), 178, -10+82*np.cos(t))+[5*k]], 3*k)
        oval(at_(73*np.sin(t), 184, -10+83*np.cos(t)), [8*k, 8*k, 8*k], 3*k)
    return mesh(1700)


def borgia():
    L, p = BORGIA, places(BORGIA)
    gown(L, [(549, 582, 645, 150, 8), (520, 587, 643, 144, 6), (490, 591, 639, 136, 4), (460, 595, 635, 126, 2), (437, 596, 634, 118, 0), (420, 596, 634, 110, -4), (409, 599, 629, 96, -8), (402, 603, 619, 74, -10), (398, 605, 614, 54, -6)],
         [(-150, -150), (-112, -112), (-78, -70), (-48, -42), (-27, -22), (-10, -8), (6, 4), (24, 20), (46, 38), (78, 70), (112, 112), (150, 150)], [42, 34, 20, 4], 1380)
    shoulders(p, (596, 409), (633, 409), (609, 397), 54)
    for x_ in (600, 618):
        m.shoe(p(x_, 549, 150)[0], 176, (x_-611)/90, 118)
    sl = [limb([p(595, 412, -10, 50), p(590, 428, 30, 54), p(594, 434, 86, 56), p(603, 429, 138, 50), p(613, 420, 182, 42)], [(.45, -90, 70, 16, 10), (.6, -90, 60, 17, 10), (.76, -90, 60, 13, 10)]),
          limb([p(634, 412, -10, 50), p(639, 430, 20, 54), p(637, 440, 70, 54), p(628, 441, 122, 49), p(615, 441, 172, 42)], [(.5, -50, 80, 15, 10), (.7, -50, 80, 13, 10)])]
    for q in sl:
        q(.78)
    body = mesh(7600)
    back = cloak(L, [(512, 572, 650, 130, -42), (492, 572, 650, 126, -40), (470, 573, 650, 122, -38), (440, 577, 647, 110, -36), (420, 584, 642, 94, -36), (409, 595, 633, 74, -34), (403, 602, 624, 56, -30)], .94, 1300, True)
    sides = [sheet(p, [[(604, 400, 60), (600, 415, 108), (598, 432, 128), (599, 450, 132), (599, 472, 132), (598, 494, 132), (591, 508, 144), (597, 517, 142), (590, 527, 138)], [(599, 400, 54), (591, 416, 104), (589, 434, 126), (591, 452, 128), (591, 474, 130), (590, 497, 130), (585, 511, 132), (588, 521, 132), (583, 532, 130)],
                       [(594, 401, 22), (583, 418, 66), (581, 438, 92), (583, 456, 98), (582, 478, 96), (581, 501, 94), (578, 516, 94), (580, 528, 94), (576, 538, 92)], [(592, 403, -20), (578, 422, 8), (576, 442, 24), (577, 462, 28), (575, 484, 26), (574, 505, 22), (573, 520, 20), (573, 532, 20), (572, 542, 18)],
                       [(596, 405, -60), (581, 426, -56), (575, 448, -50), (573, 468, -44), (572, 490, -40), (571, 508, -40), (570, 522, -40), (570, 534, -40), (570, 544, -40)]], 3, root=[(606, 401, 10), (604, 402, 0), (601, 404, -12), (599, 406, -25), (602, 406, -40)]),
             sheet(p, [[(614, 400, 60), (622, 415, 112), (631, 431, 184), (634, 446, 188), (632, 468, 166), (626, 492, 160), (617, 515, 172), (622, 527, 166)], [(620, 400, 54), (631, 416, 108), (639, 433, 160), (640, 451, 160), (636, 472, 142), (633, 496, 150), (627, 514, 158), (630, 526, 152)],
                       [(626, 401, 22), (639, 418, 74), (647, 437, 112), (647, 456, 114), (643, 476, 108), (641, 498, 116), (638, 512, 122), (640, 522, 118)], [(628, 403, -20), (644, 422, 8), (649, 442, 26), (649, 462, 34), (648, 482, 42), (648, 500, 46), (647, 511, 48), (648, 519, 46)],
                       [(624, 405, -60), (641, 426, -56), (649, 448, -50), (650, 468, -44), (651, 488, -40), (652, 502, -40), (651, 512, -40), (652, 520, -40)]], 7, root=[(614, 401, 10), (619, 402, 0), (625, 405, -12), (628, 407, -25), (624, 407, -40)])]
    q0, d0, u0 = p(618, 416, 194), (.82, .50, .26), (.12, .12, -.98)
    q1, d1, u1 = p(609, 441, 184), (-.97, -.06, .20), (.06, .10, -.99)
    right, left = other(q0, d0, u0, scale=.98, pose='flat', limit=620), hand(q1, d1, u1, scale=.98, pose='flat', limit=620)
    arms = [e.forearm(right, q0, d0, u0, [p(598, 433, 118, 32), p(605, 427, 150, 30), p(612, 421, 176, 29)]), e.forearm(left, q1, d1, u1, [p(631, 441, 110, 32), p(623, 441, 142, 30), p(616, 441, 168, 29)])]
    skull = crowned((p(637, 548, 176)[0], 12, 176), 1.06, 14)
    face = put(w.kept('head-borgia-4', lambda: balding(4400, 14., 158.)), .97, p(609, 394, 44), -12, 7, -3)
    return [body, back, *sides, right, left, *arms, skull, face, base(-290, 300, -150, 190, 14)]


# ---- on the corners: Peter with the keys and a book, Paul with the sword ----
PETER = screen('peter', (-14.2, 20.48, -.47), 2., shift=(-21, -7))
PAUL = screen('paul', (14.3, 20.48, -.47), 2., shift=(15, -24))
HALF = [-520, -4, -270], [490, 1760, 360]


def peter():
    """A round curly beard. He holds up the keys and looks over an open book; the mantle crosses him from the left arm to the right hip and hangs down behind the arm."""
    L, p = PETER, places(PETER)
    s.reset(*HALF, 7)
    gown_ = ground(edges(L, [(626, 575, 661, 142, 8), (600, 577, 660, 142, 8), (570, 581, 660, 140, 6), (540, 584, 660, 138, 4), (515, 588, 656, 128, 2), (490, 590, 650, 120, 0), (470, 590, 648, 116, 0), (450, 586, 650, 114, -4), (437, 590, 650, 104, -8), (429, 597, 643, 88, -10), (423, 605, 634, 68, -8)], .94))
    wrap(gown_, pleats([(-150, -150), (-110, -110), (-70, -66), (-38, -36), (-14, -12), (1, 1), (15, 12), (29, 24), (46, 40), (72, 66), (110, 110), (150, 150)], lambda q: float(np.interp(q, [0, 620, 1000, 1300], [40, 32, 14, 4])), 0, 1300, .7), k=8)
    shoulders(p, (589, 438), (650, 438), (619, 421), 60)
    sl = [limb([p(591, 438, -10, 58), p(581, 466, 0, 60), p(572, 491, 34, 62), p(570, 485, 96, 58), p(569, 471, 142, 46)], [(.34, -120, 30, 18, 11), (.48, -130, 30, 22, 11), (.6, -130, 40, 22, 11), (.72, -130, 40, 20, 11), (.85, -120, 40, 15, 10)], 20),
          limb([p(649, 438, -10, 56), p(656, 462, 20, 58), p(655, 480, 70, 57), p(649, 468, 130, 50), p(643, 455, 166, 43)], [(.5, -60, 90, 16, 10), (.66, -60, 90, 17, 10), (.8, -60, 80, 13, 10)], 20)]
    crease(L, [(613, 424, 7), (618, 436, 10), (625, 447, 10)], -14)
    crease(L, [(600, 428, 7), (601, 446, 11), (604, 462, 10)], -12)
    for q in sl:
        q()
    body = mesh(7000)
    s.reset(*HALF, 7)
    wrap(ground(edges(L, [(628, 571, 667, 138, -40), (590, 571, 668, 138, -38), (550, 572, 668, 134, -36), (510, 575, 665, 126, -36), (475, 580, 660, 112, -36), (450, 586, 655, 98, -36), (436, 594, 646, 78, -36), (428, 602, 637, 58, -32)], .95)),
         pleats(BACK, lambda q: float(np.interp(q, [0, 700, 1250], [34, 26, 5])), 0, 1300), span=(78, 282), k=8, hollow=26)
    back = mesh(3000)
    # from the left arm across the body to the right hip: a rolled upper edge, under it broad folds to a slanting hem
    sash = w.drape([[(634, 447, 124), (621, 454, 148), (605, 467, 158), (589, 487, 144), (576, 508, 100), (570, 522, 24), (571, 532, -50)], [(635, 453, 130), (622, 468, 154), (606, 489, 164), (590, 513, 152), (577, 534, 112), (571, 549, 34), (571, 560, -44)],
                    [(634, 463, 130), (625, 489, 156), (610, 516, 166), (593, 544, 158), (579, 564, 118), (572, 577, 46), (571, 586, -34)], [(632, 475, 130), (627, 501, 156), (617, 526, 170), (603, 550, 168), (589, 572, 146), (577, 591, 96), (572, 603, 10)]],
                   thick=22, n=30, k=10, see=p, seed=6, gains=[.75, .42, .40])
    fall = sheet(p, [[(639, 427, 70), (646, 446, 124), (651, 470, 136), (652, 500, 114), (653, 530, 100), (657, 560, 96), (661, 579, 92)], [(645, 426, 50), (655, 445, 100), (660, 472, 110), (661, 502, 92), (663, 532, 82), (664, 560, 76), (665, 581, 74)],
                     [(649, 428, 14), (662, 448, 54), (667, 475, 60), (668, 502, 52), (670, 532, 46), (670, 558, 40), (668, 581, 38)], [(649, 431, -40), (664, 455, -20), (669, 480, -14), (671, 506, -12), (673, 534, -12), (671, 558, -14), (669, 581, -16)],
                     [(641, 433, -74), (658, 458, -66), (667, 482, -60), (670, 508, -58), (672, 534, -58), (671, 558, -58), (669, 580, -58)]], 9, (.7, .7, .6, .5), root=[(634, 430, 10), (640, 433, 0), (645, 436, -10), (647, 438, -25), (646, 440, -40)])
    # the keys stand in his fist, bits up, rings down
    tip, end = np.array(p(565, 437, 196)), np.array(p(568, 478, 196))
    right = m.grasp(tuple(end), tuple(tip), .5, (.1, .25, .96), -1, scale=1.22, limit=720, flip=True)
    arm = w.rod(p(571, 484, 90), p(568, 462, 168), [(40, 0), (32, 120), (30, 175)], 14)
    keys = []
    for q in (-1, 1):
        o = np.array([q*10., 0, q*5.])
        lean = np.array([q*20., 0, 6.])
        a_, b_ = end+o-lean*.5, tip+o+lean
        l_ = float(np.linalg.norm(b_-a_))
        keys.append(w.rod(tuple(a_), tuple(b_), [(10, 0), (10, l_-3), (6, l_)], 10))
        way = unit(b_-a_)
        side = unit(np.cross(way, (0, 0, 1.)))
        keys.append(m.block(tuple(b_-way*32+side*q*24), [side, way, np.cross(side, way)], (23, 27, 8), 2))
        s.reset([a_[0]-62, a_[1]-84, a_[2]-40], [a_[0]+62, a_[1]+40, a_[2]+40], 3.4)
        cord([tuple(a_-way*26+(side*np.cos(t_)+way*np.sin(t_))*29)+(9.5,) for t_ in np.linspace(0, 2*np.pi, 21)], 2)
        keys.append(mesh(420))
    # the open book is seen from below: two boards, the leaves turned up to his face
    o_ = np.array(p(630, 430, 214))
    x_ = unit(np.array([.96, -.10, -.04]))
    n_ = unit(np.cross(x_, unit(np.array([.25, .64, .73]))))  # out of the boards, down and to the viewer
    y_ = np.cross(n_, x_)
    book = []
    for q in (-1, 1):
        a_ = unit(x_*np.cos(.24)-n_*np.sin(.24)*q)
        b_ = unit(np.cross(a_, y_))
        b_ = b_ if b_@n_ > 0 else -b_
        book += [m.block(tuple(o_+a_*q*66), [a_, y_, b_], (68, 92, 5), 3), m.block(tuple(o_+a_*q*62-b_*15), [a_, y_, b_], (60, 85, 11), 4)]
    q1, d1, u1 = tuple(o_+n_*30+x_*26-y_*24), tuple(unit(y_*.86-x_*.5)), tuple(-n_)
    left = hand(q1, d1, u1, scale=1.12, pose='flat', limit=700)
    fore = e.forearm(left, q1, d1, u1, [p(655, 479, 96, 40), p(650, 466, 140, 37), p(644, 454, 180, 33)])
    feet = [m.foot((p(577, 627, 110)[0], 26, 120), -30, 1.1), m.foot((p(645, 627, 60)[0], 26, 84), 18, 1.08)]
    face = put(w.kept('head-peter-1', lambda: head(5000, 'none', 'full', more=c.old_curls)), 1.16, p(619, 418, 58), 6, 8, -3)
    return [body, back, sash, fall, right, arm, *keys, *book, left, fore, *feet, face, base(p(573, 628, 0)[0]-12, p(664, 628, 0)[0]+8, -190, 205, 22)]


def paul():
    """A long beard, to which he lifts his right hand; the mantle hangs from that arm. On his left hand lies a book."""
    L, p = PAUL, places(PAUL)
    s.reset(*HALF, 7)
    wrap(ground(edges(L, [(586, 567, 663, 138, 8), (550, 569, 660, 138, 8), (520, 571, 658, 134, 6), (480, 574, 656, 128, 4), (450, 577, 655, 122, 2), (425, 580, 652, 116, 0), (408, 583, 648, 108, 0), (396, 583, 648, 114, -2), (382, 584, 648, 108, -6), (373, 590, 642, 92, -10), (366, 599, 628, 68, -8)], .94)),
         pleats([(-150, -150), (-110, -110), (-72, -66), (-45, -40), (-29, -25), (-14, -12), (-2, -1), (11, 9), (24, 20), (42, 36), (72, 64), (110, 110), (150, 150)], lambda q: float(np.interp(q, [0, 620, 960, 1040, 1300], [38, 32, 22, 12, 4])), 0, 1300, .7), k=8)
    shoulders(p, (587, 375), (648, 378), (612, 364), 60)
    sl = [limb([p(588, 377, -8, 62), p(574, 381, 46, 70), p(578, 380, 122, 71), p(594, 377, 178, 65), p(610, 372, 206, 51)], [(.28, -60, 110, 16, 11), (.42, -60, 110, 18, 10), (.55, -60, 120, 18, 10), (.68, -60, 120, 17, 10), (.82, -60, 110, 13, 10)], 20),
          limb([p(648, 380, -8, 58), p(660, 405, 10, 60), p(664, 428, 54, 58), p(656, 431, 112, 52), p(648, 428, 150, 44)], [(.5, -60, 90, 16, 10), (.66, -60, 90, 16, 10), (.8, -60, 80, 12, 10)], 20)]
    # girded high under the breast
    crease(L, [(583, 411, 9), (594, 410, 13), (608, 406, 13), (622, 404, 13), (636, 408, 12), (647, 412, 9)], -24)
    crease(L, [(584, 404, 9), (596, 402, 13), (610, 398, 13), (624, 397, 13), (638, 401, 10)], 9)
    for x0, x1 in ((592, 594), (603, 602), (616, 614), (628, 624)):
        crease(L, [(x0, 394, 6), (x1, 400, 8), (x0, 406, 6)], -10)
    for q in sl:
        q()
    body = mesh(7400)
    s.reset(*HALF, 7)
    wrap(ground(edges(L, [(588, 564, 668, 136, -40), (540, 566, 666, 134, -38), (480, 570, 662, 126, -36), (430, 574, 659, 114, -36), (400, 578, 656, 104, -36), (385, 584, 650, 86, -36), (374, 593, 638, 66, -34), (368, 601, 626, 50, -30)], .95)),
         pleats(BACK, lambda q: float(np.interp(q, [0, 700, 1250], [34, 26, 5])), 0, 1300), span=(78, 282), k=8, hollow=26)
    back = mesh(3000)
    # the mantle hangs in long folds from the lifted arm
    wing = sheet(p, [[(599, 368, 90), (592, 373, 186), (586, 391, 198), (581, 413, 158), (578, 440, 126), (577, 480, 108), (576, 528, 100)], [(591, 365, 60), (579, 370, 166), (573, 390, 176), (570, 414, 136), (567, 445, 104), (567, 485, 86), (567, 531, 80)],
                     [(583, 365, 14), (567, 374, 96), (561, 395, 96), (558, 418, 68), (557, 446, 50), (558, 482, 40), (562, 522, 36)], [(580, 367, -36), (561, 381, 16), (554, 401, 12), (552, 421, 0), (551, 446, -6), (555, 478, -10), (561, 513, -10)],
                     [(584, 369, -74), (563, 386, -60), (554, 404, -56), (551, 426, -56), (551, 448, -56), (554, 476, -56), (560, 506, -56)], [(590, 373, -84), (575, 390, -96), (570, 408, -104), (568, 430, -106), (568, 452, -106), (568, 480, -106), (569, 510, -106)]], 7, (.8, .7, .6, .5, .2), root=[(600, 374, 10), (595, 375, 0), (590, 377, -10), (588, 379, -20), (588, 381, -40), (592, 384, -56)])
    shoulder = sheet(p, [[(629, 365, 68), (636, 384, 116), (638, 406, 132), (639, 426, 146)], [(637, 367, 48), (647, 385, 100), (650, 407, 116), (652, 428, 126)], [(641, 370, 8), (656, 389, 54), (662, 411, 70), (665, 433, 70)],
                         [(640, 374, -40), (658, 396, -18), (666, 420, -10), (669, 441, -10)], [(632, 377, -74), (652, 400, -64), (663, 423, -58), (667, 443, -56)], [(628, 381, -88), (641, 403, -100), (650, 425, -106), (653, 446, -106)]], 5, (.9, .6, .6, .5, .2), 20, root=[(626, 370, 10), (632, 372, 0), (638, 375, -10), (642, 378, -25), (644, 381, -40), (636, 384, -56)])
    fall = w.drape([[(644, 424, 70), (640, 444, 130), (635, 472, 142), (633, 500, 148), (635, 522, 152)], [(650, 424, 64), (647, 446, 122), (644, 474, 134), (643, 503, 140), (645, 526, 142)], [(656, 426, 40), (655, 448, 80), (653, 477, 92), (654, 506, 96), (655, 531, 98)],
                    [(660, 428, 0), (660, 450, 10), (659, 480, 14), (660, 511, 16), (662, 541, 18)], [(658, 430, -50), (660, 452, -52), (661, 482, -54), (663, 513, -56), (665, 544, -56)], [(650, 430, -84), (651, 452, -98), (652, 482, -106), (653, 514, -108), (654, 546, -108)]], thick=17, n=22, k=8, see=p, seed=4, gains=[.8, .6, .6, .5, .2])
    q0, d0, u0 = p(620, 369, 216), (.50, .86, .02), (.16, .10, -.98)
    right = other(q0, d0, u0, scale=1.1, limit=700)
    arm = e.forearm(right, q0, d0, u0, [p(593, 378, 170, 40), p(603, 375, 198, 36), p(612, 372, 212, 33)])
    o_ = np.array(p(650, 419, 190))
    x_, n_ = unit(np.array([.95, .02, -.30])), unit(np.array([.05, .97, .22]))
    y_ = np.cross(n_, x_)
    book = [m.block(tuple(o_), [x_, y_, n_], (66, 92, 23), 5), m.block(tuple(o_-x_*5), [x_, y_, n_], (67, 87, 16), 2)]
    # his fingers close over the fore-edge of the book from below
    q1, d1, u1 = tuple(o_-n_*40+x_*10-y_*6), (-.80, .10, .58), (.10, .97, -.06)
    left = hand(q1, d1, u1, scale=1.12, limit=700)
    fore = e.forearm(left, q1, d1, u1, [p(662, 431, 80, 40), p(656, 431, 116, 37), p(650, 430, 150, 33)])
    feet = [m.foot((p(584, 587, 60)[0], 26, 84), -18, 1.08), m.foot((p(656, 587, 100)[0], 26, 116), 34, 1.1)]
    face = put(tall(w.kept('head-paul-1', lambda: head(5000, 'long', 'full', end=-60, more=lambda: locks(-104, 38, ((-8, 1.), (9, .95)), 8, 10, 6, 13))), 1.03), .99, p(611, 362, 54), -10, 6, 3)
    return [body, back, wing, shoulder, fall, right, arm, *book, left, fore, *feet, face, base(p(566, 588, 0)[0]-6, p(664, 588, 0)[0]+10, -190, 205, 22)]


FIGURES = dict(ignatius=ignatius, gonzaga=gonzaga, xavier=xavier, borgia=borgia, peter=peter, paul=paul)
CAST = list(FIGURES)


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    parts = FIGURES[name]()
    parts = [c.thin(q) for q in parts[:-2]]+parts[-2:]  # the face stays as it is
    print([len(q[1]) for q in parts])
    v, f = m.closed(*s.join(parts))
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), v.min(0).round(), v.max(0).round())


def write():
    """One near mesh for each statue."""
    data = ''
    for name in CAST:
        d = np.load(KEEP/(name+'.npz'))
        assert len(d['f']) <= 32767 and len(d['v']) <= 32767 and np.isfinite(d['v']).all(), (name, len(d['f']), len(d['v']))
        data += f"  '{name}': '{s.pack(d['v'], d['f'])}',\n"
    Path('lib/town/monuments/novaCast.ts').write_text('// Generated by scripts/town/se-nova.py. One near mesh for each statue; Peter and Paul at half their size.\nexport const novaCast: Record<string, string> = {\n'+data+'};\n', encoding='utf8')


if __name__ == '__main__':
    for q in sys.argv[1:]:
        if q in FIGURES:
            make(q)
    if 'write' in sys.argv:
        write()
