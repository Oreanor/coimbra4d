"""King Dinis by Francisco Franco, Praça de D. Dinis. Millimetres from the soles, +Z to his front, +X to his left.

Run python scripts/town/dom-dinis.py with numpy and fast-simplification 0.2.0.
The front is drawn over coimbra-31 through its own camera, found together with the postcard
delcampe-2677193642 and four panoramas. The sides and the back follow the profiles seen from
the north, west and south. What is read and what is guessed: dossiers/dom-dinis.md.
"""
from importlib import import_module
from pathlib import Path
import subprocess
import sys
import numpy as np

s = import_module('camoes-lion')
j = import_module('joao-iii')
oval, cord, section, spline, flow, tubes, tube, band, solid, slab, unit = s.oval, s.cord, s.section, j.spline, j.flow, j.tubes, j.tube, j.band, j.solid, j.slab, j.unit
SOLE = 5.35  # over the level that the cameras are counted from; the paving lies .35 above it
# The camera of coimbra-31: where it stands (m), its focal length and middle (pixels), how far it looks up.
EYE = np.array([3.4153076812605705, .9306920017147982, 23.33168193279364])
FOCAL, MID, UP = 3558.959252905021, (743.520591625598, -283.040329747439), .58341074005174
ahead = -EYE*[1, 0, 1]/np.hypot(EYE[0], EYE[2])
RIGHT = np.cross(ahead, [0, 1., 0])
LOOK = ahead*np.cos(UP)+np.array([0, np.sin(UP), 0])
OVER = np.array([0, np.cos(UP), 0])-ahead*np.sin(UP)


def at(px, py, z, *r):
    """The point z mm forward that is seen at px, py of the enlarged crop (490, 270) x 2."""
    d = LOOK+RIGHT*(490+px/2-MID[0])/FOCAL-OVER*(270+py/2-MID[1])/FOCAL
    p = EYE+d*(z/1000-EYE[2])/d[2]
    return (p[0]*1000, (p[1]-SOLE)*1000, z, *r)


def seen(x, y, z):
    """Where the photograph shows a point of the figure."""
    x, y, z = x/1000-EYE[0], y/1000+SOLE-EYE[1], z/1000-EYE[2]
    a, b, c = (x*v[0]+y*v[1]+z*v[2] for v in (RIGHT, OVER, LOOK))
    return (MID[0]+FOCAL*a/c-490)*2, (MID[1]-FOCAL*b/c-270)*2


# The drapery of the front is a map over the photograph: how far every point stands off the plain body, mm.
WIDE, TALL, CELL = 960, 1900, 2
U, V = np.meshgrid(np.arange(0, WIDE, CELL, dtype='f'), np.arange(0, TALL, CELL, dtype='f'))


def along(points, n=5, reach=230):
    """Signed distance to a line (positive to the right of its way down) and the place along it, 0 to 1."""
    a = spline(points, n)
    best, sign, place, extra = np.full(U.shape, 1e9, 'f'), np.ones(U.shape, 'f'), np.zeros(U.shape, 'f'), np.zeros(U.shape, 'f')
    lo, hi = np.maximum((a[:, :2].min(0)-reach)/CELL, 0).astype(int), ((a[:, :2].max(0)+reach)/CELL).astype(int)
    sl = slice(lo[1], hi[1]), slice(lo[0], hi[0])
    u, v, best_, sign_, place_, extra_ = (m[sl] for m in (U, V, best, sign, place, extra))
    step = np.linalg.norm(np.diff(a[:, :2], axis=0), axis=1)
    run = np.concatenate([[0], np.cumsum(step)])
    for i in range(len(a)-1):
        d = a[i+1, :2]-a[i, :2]
        t = np.clip(((u-a[i, 0])*d[0]+(v-a[i, 1])*d[1])/max(d@d, 1e-6), 0, 1)
        x, y = u-a[i, 0]-t*d[0], v-a[i, 1]-t*d[1]
        q = np.hypot(x, y)
        m = q < best_
        best_[m], sign_[m], place_[m] = q[m], np.sign(d[1]*x-d[0]*y)[m], ((run[i]+t*step[i])/run[-1])[m]
        if a.shape[1] > 2:
            extra_[m] = (a[i, 2]+t*(a[i+1, 2]-a[i, 2]))[m]
    return best*sign, place, extra


ease = lambda t: (lambda c: c*c*(3-2*c))(np.clip(t, 0, 1))


def lap(points, high, rise=34, fall=80, ends=(.12, .12), power=1.7):
    """One fold: from a sharp valley up to a round crest on its line, then a long gentle fall to the right."""
    d, t, _ = along(points)
    k = ease(t/ends[0])*ease((1-t)/ends[1])
    up = np.where(d < 0, np.sin(np.pi/2*np.clip(1+d/rise, 0, 1)), 1-np.clip(d/fall, 0, 1)**power)
    return high*k*up


def blur(m, n):
    """Takes the grain off a map, twice a box of 2n+1."""
    for _ in range(2):
        for ax in (0, 1):
            c = np.cumsum(np.pad(m, [(n+1, n) if i == ax else (0, 0) for i in (0, 1)], 'edge'), ax, dtype='f8')
            k = m.shape[ax]
            m = ((np.take(c, np.arange(2*n+1, 2*n+1+k), ax)-np.take(c, np.arange(0, k), ax))/(2*n+1)).astype('f')
    return m


def sheet(points, high, round_=16, power=.6):
    """A layer of cloth with an outline of its own."""
    from PIL import Image, ImageDraw
    im = Image.new('1', U.shape[::-1])
    ImageDraw.Draw(im).polygon([(float(a)/CELL, float(b)/CELL) for a, b in points], fill=1)
    p = np.array(points, dtype='f')
    near = np.full(U.shape, 1e9, 'f')
    for a, b in zip(p, np.roll(p, -1, 0)):
        e = b-a
        t = np.clip(((U-a[0])*e[0]+(V-a[1])*e[1])/max(e@e, 1e-6), 0, 1)
        np.minimum(near, np.hypot(U-a[0]-t*e[0], V-a[1]-t*e[1]), out=near)
    return np.where(np.array(im), high*np.clip(near/round_+.15, 0, 1)**power, -1e3)


def smooth(points, n=6):
    return spline(points, n)[:, :2]


# The front edges of the mantle: from the neck over the right shoulder and round the arm, and over the left one to the elbow.
OPEN_R = [(420, 362), (388, 384), (354, 424), (322, 452), (296, 482), (268, 526), (236, 586), (202, 642), (160, 694), (142, 760), (136, 850), (137, 950), (152, 1000), (200, 1030), (262, 1040)]
OPEN_L = [(562, 362), (600, 400), (628, 436), (655, 496), (688, 544), (714, 592), (745, 616), (775, 645), (800, 680), (813, 716), (813, 748)]


# The hem of the tunic.
HEM = [112, 150, 188, 225, 280, 310, 420, 640, 700, 760, 800, 830, 850], [1900, 1868, 1836, 1812, 1788, 1784, 1777, 1772, 1776, 1784, 1792, 1804, 1818]


def stretched(outline, lines):
    """Cloth drawn by its crests and valleys. A line is a list of px, py, mm off the body; between the lines the cloth lies as taut as a skin."""
    from PIL import Image, ImageDraw
    im = Image.new('1', U.shape[::-1])
    ImageDraw.Draw(im).polygon([(float(a)/CELL, float(b)/CELL) for a, b in outline], fill=1)
    mask = np.array(im)
    total, count = np.zeros(U.shape), np.zeros(U.shape)
    for line in lines:
        a = spline([tuple(map(float, q)) for q in line], 8)
        step = np.linalg.norm(np.diff(a[:, :2], axis=0), axis=1)
        run = np.concatenate([[0], np.cumsum(step)])
        at_ = np.arange(0, run[-1], CELL/3)
        x, y, z = (np.interp(at_, run, a[:, k]) for k in range(3))
        m, n = np.rint(y/CELL).astype(int), np.rint(x/CELL).astype(int)
        ok = (m >= 0) & (m < U.shape[0]) & (n >= 0) & (n < U.shape[1])
        np.add.at(total, (m[ok], n[ok]), z[ok])
        np.add.at(count, (m[ok], n[ok]), 1)
    lo, hi = np.maximum(np.argwhere(mask).min(0)-3, 0), np.argwhere(mask).max(0)+4
    box = slice(lo[0], hi[0]), slice(lo[1], hi[1])
    levels = [tuple(q[box].astype('f4') for q in (total, count, mask))]
    while min(levels[-1][0].shape) > 12:
        a, b, c = (np.pad(q, [(0, q.shape[0] % 2), (0, q.shape[1] % 2)]) for q in levels[-1])
        half = lambda q: q[::2, ::2]+q[1::2, ::2]+q[::2, 1::2]+q[1::2, 1::2]
        levels.append((half(a), half(b), (half(c) > 0).astype('f4')))
    u = np.full(levels[-1][0].shape, total.sum()/count.sum(), 'f4')
    for a, b, c in reversed(levels):
        u = np.repeat(np.repeat(u, 2, 0), 2, 1)[:a.shape[0], :a.shape[1]] if u.shape != a.shape else u
        fixed, known = b > 0, a/np.maximum(b, 1)
        near = np.pad(np.maximum(c, fixed), 1).astype('f4')
        weight = np.maximum(near[:-2, 1:-1]+near[2:, 1:-1]+near[1:-1, :-2]+near[1:-1, 2:], 1)
        for _ in range(90):
            q = np.pad(u, 1)*near
            u = np.where(fixed, known, (q[:-2, 1:-1]+q[2:, 1:-1]+q[1:-1, :-2]+q[1:-1, 2:])/weight)
    whole = np.zeros(U.shape, 'f')
    whole[box] = u
    return whole, mask


# How the mantle lies across him, line by line from his right hip to the hem: where its crests and valleys run and how high.
SWEPT = [
    # Its upper edge over the tunic, a roll under it, then the second roll from the hand to the hip.
    [(560, 664, 60), (500, 674, 62), (440, 722, 62), (400, 754, 62), (360, 780, 62), (316, 802, 64)],
    [(560, 676, 100), (504, 686, 118), (446, 734, 120), (404, 766, 116), (362, 792, 112), (316, 818, 106)],
    [(552, 686, 52), (520, 714, 46), (487, 758, 44), (456, 804, 46), (424, 853, 50), (394, 890, 56), (356, 932, 70), (318, 968, 84)],
    [(566, 702, 120), (542, 738, 138), (505, 797, 144), (470, 844, 142), (438, 884, 138), (404, 924, 130), (374, 960, 118), (342, 996, 108)],
    # The plain cloth over the thigh breaks at the knee and turns down along the shin.
    [(196, 1090, 6), (178, 1180, 8), (160, 1300, 8), (143, 1450, 10), (131, 1596, 30)],
    [(222, 1100, 26), (206, 1190, 62), (190, 1310, 78), (172, 1450, 80), (152, 1590, 96)],
    [(268, 1066, 16), (268, 1150, 98), (238, 1290, 124), (214, 1400, 124), (186, 1500, 124), (160, 1580, 122)],
    [(334, 1050, 60), (362, 1130, 110), (392, 1196, 134), (342, 1234, 146), (303, 1263, 150), (285, 1335, 150), (263, 1420, 148), (246, 1494, 142), (200, 1546, 134)],
    # The deep valley beside the leg.
    [(540, 880, 44), (506, 934, 40), (478, 968, 36), (458, 1020, 34), (437, 1100, 34), (412, 1186, 38), (395, 1250, 40), (383, 1300, 42), (360, 1352, 46), (333, 1404, 54), (298, 1448, 66), (258, 1492, 84), (203, 1550, 104), (148, 1604, 114)],
    # A short fold that runs out at the knee.
    [(540, 936, 104), (500, 990, 116), (472, 1055, 122), (454, 1110, 120), (430, 1190, 108), (407, 1256, 84), (391, 1296, 58)],
    [(552, 940, 48), (513, 1000, 44), (485, 1100, 46), (463, 1152, 48), (446, 1198, 48), (421, 1258, 48), (398, 1302, 48)],
    # The long ridge from the hand down to the right side.
    [(556, 1000, 140), (512, 1100, 158), (473, 1198, 166), (428, 1300, 170), (398, 1352, 170), (364, 1402, 170), (324, 1446, 170), (274, 1500, 168), (218, 1553, 160), (153, 1606, 120), (122, 1626, 74)],
    [(562, 1090, 60), (508, 1200, 52), (480, 1300, 48), (431, 1400, 46), (415, 1450, 46), (393, 1500, 46), (349, 1550, 48), (297, 1600, 52), (241, 1650, 58), (212, 1690, 66), (170, 1722, 66), (134, 1744, 52)],
    [(566, 1120, 96), (524, 1200, 112), (496, 1300, 120), (464, 1400, 126), (436, 1440, 130), (408, 1500, 134), (388, 1550, 138), (348, 1600, 140), (312, 1650, 138), (238, 1702, 132), (208, 1750, 124), (172, 1792, 104), (128, 1840, 74)],
    [(568, 1140, 52), (537, 1200, 44), (516, 1300, 40), (492, 1400, 38), (478, 1440, 38), (437, 1500, 38), (408, 1550, 40), (388, 1600, 42), (367, 1650, 46), (350, 1690, 54), (302, 1711, 62), (228, 1741, 72), (196, 1762, 84)],
    # The lowest cloth: one broad face up to a turned hem.
    [(590, 1390, 150), (577, 1480, 168), (556, 1528, 174), (522, 1560, 176), (500, 1588, 174), (470, 1618, 172), (430, 1658, 168), (390, 1690, 162), (350, 1713, 156), (300, 1737, 150), (240, 1764, 144), (194, 1790, 136), (140, 1834, 124)],
    [(606, 1400, 112), (596, 1490, 122), (577, 1546, 126), (542, 1578, 126), (520, 1594, 124), (490, 1623, 122), (455, 1660, 120), (420, 1690, 116), (380, 1724, 112), (340, 1750, 108), (280, 1784, 102), (225, 1808, 96), (160, 1842, 90)],
]
SWEPT_EDGE = [(612, 640)]+[q[:2] for q in SWEPT[0]]+[(316, 860), (318, 990), (262, 1034), (200, 1070), (40, 1110), (40, 1890), (250, 1890)]+[q[:2] for q in SWEPT[-1][-2::-1]]  # at his side it goes on down to the plinth

# The mantle on his left: it fans out from the cord over the shoulder, loops round the elbow and falls behind the arm.
SIDE = [
    [(562, 362, 70), (600, 400, 74), (628, 436, 80), (655, 496, 82), (688, 544, 84), (714, 592, 86), (745, 616, 90), (775, 645, 92), (800, 680, 92), (813, 716, 92), (813, 748, 90)],
    [(634, 442, 92), (660, 486, 112), (698, 526, 118), (732, 574, 116), (766, 612, 112), (798, 650, 108), (822, 700, 104)],
    [(642, 452, 78), (682, 492, 72), (722, 543, 68), (757, 590, 74), (788, 634, 88)],
    [(636, 432, 90), (668, 458, 108), (703, 490, 116), (746, 542, 116), (788, 598, 108), (820, 660, 100)],
    [(640, 424, 84), (700, 452, 72), (752, 494, 68), (790, 548, 72), (816, 604, 84)],
    [(604, 384, 86), (660, 408, 92), (730, 436, 92), (780, 480, 90), (812, 540, 88)],
    # Below the arm.
    [(600, 660, 40), (600, 900, 40), (610, 1200, 30), (640, 1400, -20), (640, 1700, -45)],
    [(652, 690, 44), (664, 742, 34), (690, 800, 32), (708, 850, 36), (724, 920, 38), (738, 1000, 38), (752, 1100, 36)],
    [(690, 706, 76), (706, 752, 84), (727, 800, 88), (746, 836, 84)],
    [(752, 730, 56), (762, 780, 56), (776, 826, 60), (796, 858, 74)],
    [(712, 840, 92), (729, 862, 104), (752, 879, 108), (790, 893, 106), (812, 882, 94), (826, 860, 72), (834, 820, 60), (834, 750, 72)],
    [(712, 868, 46), (740, 902, 48), (786, 920, 54), (822, 912, 58)],
    [(742, 924, 74), (754, 1000, 92), (774, 1100, 92), (788, 1200, 84)],
    [(766, 930, 44), (777, 1000, 36), (794, 1100, 34), (804, 1200, 26), (805, 1300, 6), (804, 1400, -20), (804, 1500, -38), (804, 1700, -45)],
    [(794, 940, 78), (812, 1040, 88), (822, 1200, 84), (826, 1340, 78), (832, 1500, 76), (842, 1700, 74), (850, 1830, 74)],
]
SIDE_EDGE = [q[:2] for q in SIDE[0]]+[(786, 716), (700, 700), (640, 680), (600, 650), (600, 1890), (950, 1890), (950, 330), (600, 330)]

# The cloth gathered under his forearm: an open roll and a pleat before it.
BUNCH_EDGE = [(546, 576), (543, 548), (550, 532), (600, 514), (642, 508), (668, 514), (690, 546), (696, 580), (688, 608), (668, 640), (560, 640)]
BUNCH = [
    [(546, 580, 74), (544, 548, 84), (551, 533, 110), (600, 515, 128), (642, 509, 132), (668, 516, 116), (690, 548, 84), (695, 580, 72), (686, 610, 70)],
    # The ridge above, the shadow under it on his right side, and the hole of the roll.
    [(551, 543, 150), (586, 529, 174), (627, 517, 188), (654, 514, 190)],
    [(557, 588, 66), (566, 568, 56), (582, 549, 60)],
    [(603, 545, 34), (618, 543, 22), (631, 544, 34)],
    # The flat face of the roll before the hole.
    [(561, 597, 150), (577, 571, 164), (591, 554, 168), (612, 557, 170), (634, 556, 164)],
    [(590, 606, 160), (606, 582, 166)],
    # A deep valley, then the cloth comes round in one thick fold.
    [(640, 562, 110), (635, 586, 104), (628, 614, 104)],
    [(646, 526, 196), (662, 548, 214), (661, 580, 212), (647, 614, 196)],
]


def drapery():
    """All of the front in the order in which the cloth lies."""
    off = np.zeros(U.shape, 'f')
    put = lambda *m: [np.maximum(off, q, out=off) for q in m]
    # Tunic over the chest: a few quiet folds that fall from the shoulder to the girdling mantle.
    put(lap([(346, 470), (354, 560), (357, 660), (380, 752), (420, 806)], 84, 26, 120, (.3, .15)), lap([(456, 600), (444, 690), (414, 780)], 48, 30, 80, (.4, .2)),
        lap([(566, 440), (556, 520), (548, 600)], 30, 24, 70, (.4, .3)))
    # Behind the pleats, which hang free, the stone lies deeper.
    off -= 45*ease((V-1180)/300)*ease((U-200)/30)*ease((815-U)/10)
    # The mantle lies over his right shoulder with a clear edge.
    put(sheet(np.vstack([smooth(OPEN_R), [(262, 1120), (40, 1120), (40, 380), (300, 330)]]), 78, 14, .6)*ease((1090-V)/300))
    for outline, lines in ((SIDE_EDGE, SIDE), (BUNCH_EDGE, BUNCH), (SWEPT_EDGE, SWEPT)):
        high, mask = stretched(outline, lines)
        k = np.clip(blur(mask.astype('f'), 2)*1.6-.3, 0, 1)  # the edge of a layer is a short slope, not a step
        off[:] = off*(1-k)+high*k
    off = blur(off, 2)
    # Under the hem there is only shadow.
    hem = np.interp(U, *HEM)-40*ease((U-330)/50)*ease((800-U)/40)  # in front of it hang the pleats
    gone = ease((V-hem)/4)*ease((U-112)/16)*ease((852-U)/6)
    return off, gone


# How much narrower the photograph shows him than the plain body, mm by height: his right side and his left.
SLIM_R = [-200, 0, 250, 565, 900, 1300, 1800, 2125, 2460, 2700, 2950, 3290, 3640, 3980, 4340, 4590, 5100], [30, 34, 42, 84, 12, -24, -16, 12, 38, 0, 8, 22, 50, 82, 64, 86, 60]
SLIM_L = [-200, 64, 500, 900, 1300, 1700, 2040, 2690, 2853, 3190, 3360, 3530, 3700, 3870, 4046, 4187, 4399, 4542, 4660, 4760, 5100], [85, 82, 76, 70, 90, 106, 104, 60, 46, 66, 80, 100, 98, 70, 66, 74, 106, 160, 188, 204, 160]


# The photograph shows only the outline. Behind it the narrowing runs on evenly and leaves no step across the folds.
BEHIND_R = [-200, 565, 1300, 1900, 2460, 3290, 3980, 4590, 5100], [74, 84, 24, 6, 38, 34, 82, 86, 60]


def slim(h, row):
    """The narrowing at this height, without a crease at the measured points."""
    u = h+np.linspace(-110, 110, 23)
    w = np.cos(np.linspace(-np.pi/2, np.pi/2, 25)[1:-1])
    return (np.interp(u, *row)*w).sum()/w.sum()


# Height over the paving (m): right and left edge, back and front of the plain body.
HULL = np.array([
    (5.20, -1.12, 1.13, -.93, .72), (5.60, -1.11, 1.12, -.88, .72), (5.95, -1.09, 1.11, -.79, .73), (6.50, -1.07, 1.10, -.72, .76), (7.00, -1.04, 1.08, -.68, .77), (7.40, -1.02, 1.06, -.65, .76),
    (7.90, -.99, 1.04, -.61, .71), (8.40, -.97, 1.02, -.57, .64), (8.80, -.96, 1.00, -.53, .59), (9.10, -.95, .98, -.50, .55), (9.54, -.94, .92, -.44, .51),
    (9.80, -.93, .87, -.38, .47), (9.95, -.88, .82, -.33, .43), (10.05, -.74, .69, -.29, .38), (10.15, -.54, .50, -.25, .33), (10.25, -.38, .35, -.20, .28), (10.36, -.25, .23, -.16, .24), (10.5, -.2, .18, -.14, .22)])
# Valleys of the mantle round his sides and back, in degrees from the front, below and above.
LOW = [58, 82, 116, 142, 178, -147, -121, -100, -77, -54]
HIGH = [76, 96, 110, 148, 187, -144, -132, -122, -112, -100]


FINE = '--draft' not in sys.argv


# The mantle about his right arm hangs like a bag that opens to the front, on the left one it covers the elbow.
# Height, middle in x and z, half width, half depth.
BAG_R = [(2160, -600, 420, 60, 60), (2280, -690, 490, 140, 150), (2380, -745, 530, 190, 190), (2460, -790, 550, 250, 240), (2560, -840, 520, 330, 300), (2700, -865, 460, 395, 370), (2950, -868, 390, 408, 410), (3250, -860, 320, 412, 425), (3550, -845, 260, 412, 425), (3800, -805, 215, 385, 400),
         (4040, -755, 170, 340, 370), (4335, -675, 125, 290, 310), (4500, -600, 95, 235, 250), (4590, -520, 70, 140, 150)]
BAG_L = [(1450, 700, 10, 60, 90), (1900, 736, 60, 100, 130), (2350, 768, 116, 170, 190), (2600, 788, 156, 200, 240), (2850, 800, 200, 240, 300), (3118, 800, 235, 322, 360), (3450, 795, 250, 372, 390), (3798, 760, 220, 350, 385),
         (4135, 680, 160, 322, 345), (4360, 610, 120, 285, 300), (4500, 545, 95, 240, 250), (4590, 470, 70, 140, 150)]


def bag(rows, h, x, z, n=2.7):
    a = np.array(rows, dtype='f')
    t = np.clip(h, a[0, 0], a[-1, 0])
    cx, cz, w, d = s.cubic(a, np.array([t], dtype='f'))[0]
    return np.maximum(((abs((x-cx)/w)**n+abs((z-cz)/d)**n)**(1/n)-1)*min(w, d), abs(h-t) if h != t else -1e3)


def valley(t):
    """The same round folds, but the groove between two of them is an open V and not a slit."""
    return 1.25*t*t/(t+.25)


def hang(h, x, z, low, high, deep, foot=2360):
    """Folds that hang from the shoulder and drift forward on the way down, with sharp valleys."""
    k = np.clip((h-2500)/1900, 0, 1)
    ang = np.degrees(np.arctan2(x, z))
    return deep*(valley(tubes(ang, [a+(b-a)*k for a, b in zip(low, high)]))-.6)*ease((4560-h)/420)*ease((h-foot)/260)


def both(a, b, k):
    e = np.maximum(0, k-abs(a-b))
    return np.minimum(a, b)-.25/k*e*e


def skin(limit):
    """Takes the surface off and irons the grain of the grid out before it is thinned, most of all on the shoulders."""
    s.field[s.field == 0] = .01
    v, f = s.surface()
    s.field = None
    v, f = v.astype('f8'), f.astype('i8')
    n = len(v)
    e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])  # closed: every edge comes once each way
    e = e[np.argsort(e[:, 0], kind='stable')]
    count = np.bincount(e[:, 0], minlength=n)
    first, count = np.concatenate([[0], np.cumsum(count)[:-1]]), count[:, None]
    v = v.astype('f4')
    iron = lambda v, w: v+w*(np.add.reduceat(v[e[:, 1]], first, 0)/count-v)
    high = ease((v[:, 1:2]-3900)/300)
    for k in range(10):
        w = np.where(k < 8, 1, high).astype('f4')
        v = iron(iron(v, .5*w), -.53*w)
    v, f = v*.01, f.astype('i')
    for agg in (2.5, 5, 7.5):
        if len(f) > limit*1.02:
            v, f = s.simplify(v.astype('f'), f, target_count=limit, agg=agg)
    return v*100, f


def body():
    """Mantle and tunic in one: they are of one stone."""
    s.reset([-1420, -120, -1010], [1320, 5140, 1330], 10.5 if FINE else 17)
    real, z = s.coord[0][:, None].astype('f4'), s.coord[2][None].astype('f4')
    way = np.maximum(sheet(np.vstack([smooth(OPEN_R[3:]), [(330, 1036), (420, 980), (420, 440)]]), 1, 1), 0)
    off, gone = drapery()
    ys = HULL[:, 0]*1000-SOLE*1000
    hs = np.arange(ys[0], ys[-1], 8.)
    table = [hs]+[np.array([flow(h, ys, HULL[:, k]*1000) for h in hs]) for k in range(1, 5)]
    def layer(i):
        h = s.coord[1][i]
        back = ease((60-z)/300)
        x = (real-(slim(h, SLIM_R)*(1-back)+flow(h, *BEHIND_R)*back)*ease((-real-350)/500)+slim(h, SLIM_L)*ease((real-300)/450)).astype('f4')
        # The collar stands high at the nape and falls away to the front.
        rise = h+.3*z*ease((h-4000)/450)
        l, r, b, f = (np.interp(rise, table[0], table[k]).astype('f4') for k in range(1, 5))
        cx, w, cz, d = (l+r)/2, (r-l)/2, (b+f)/2, (f-b)/2
        p, q = (x-cx)/w, (z-cz)/d
        dist = ((abs(p)**2.35+abs(q)**2.35)**(1/2.35)-1)*np.minimum(w, d)
        ang = np.degrees(np.arctan2(p, q))
        up = float(np.clip((h+100)/4400, 0, 1))
        fold = 92*np.clip(1.08-up, 0, 1)**.7*ease((4700-h)/1300)
        side = fold*(valley(tubes(ang, [(a+(c-a)*up+180) % 360-180 for a, c in zip(LOW, HIGH)]))-.62)*ease((abs(ang)-46)/16)
        px, py = (q.astype('f4') for q in seen(real, h, z))
        u, v = np.clip(px/CELL, 0, U.shape[1]-1.01), np.clip(py/CELL, 0, U.shape[0]-1.01)
        m, n = u.astype(int), v.astype(int)
        a, c = u-m, v-n
        see = lambda t: (t[n, m]*(1-a)+t[n, m+1]*a)*(1-c)+(t[n+1, m]*(1-a)+t[n+1, m+1]*a)*c
        # The tunic ends at the neck in a clear hem.
        bare = ease((60-see(off))/20)  # the mantle hides the hem of the tunic
        dist = dist-side-24*np.maximum(np.clip((4884-rise)/12, 0, 1), 1-bare)-12*bare*np.clip((4884-rise)/12, 0, 1)*np.clip((rise-4838)/10, 0, 1)
        if 1400 < h < 4700:
            # A shell some 10 cm thick, open where the photograph looks in. Its lower edge climbs to the back.
            plain = bag(BAG_R, h, x, z)
            crease = np.minimum(np.maximum(plain, (2400+.95*np.clip(760-z, 0, 1100)-h)*.72), plain+54*ease((z+400)/600))
            right = np.maximum(crease-hang(h, x+830, z-330, [-128, -92, -56, -22, 60, 150], [-172, -134, -100, -70, 50, 140], 52),
                               np.minimum.reduce([(see(way)-.5)*400, np.maximum(-128-plain, z-520), np.broadcast_to(z-60, plain.shape)]))
            # Where the opening under his forearm faces the viewer the cloth is plain, the folds start behind it.
            calm = 1-ease((h-2350)/150)*ease((3500-h)/200)*ease((78-abs(np.degrees(np.arctan2(x-770, z-230))-10))/22)
            left = bag(BAG_L, h, x, z)-hang(h, x-770, z-230, [34, 70, 112, 150, -40, -130], [58, 88, 122, 160, -40, -130], 34, 1500)*calm
            dist = both(both(dist, right, np.interp(h, [2450, 2800], [190, 50])), left, float(np.interp(h, [1500, 2850], [200, 60])))
        # At the sides and behind the mantle hangs a little over the edge of the plinth.
        end = -h-30*ease((abs(x)-1080)/40)*ease((350-z)/200)
        deep, cut = see(off), see(gone)*ease((q-.6)/.17)  # only the front is cut away under the hem, at his side the cloth reaches the plinth
        s.field[:, i, :] = np.maximum(dist-deep*(1-cut)*np.where(deep < 0, ease((q-.35)/.2), ease((q+.02)/.42))+620*cut, np.maximum(end, h-5060))
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(layer, range(len(s.coord[1]))))
    # The turned edge of the mantle runs round the neck, down both sides.
    cord(spline([at(330, 458, 344, 10), at(342, 434, 326, 23), at(354, 412, 284, 27), at(366, 395, 238, 28), at(384, 381, 186, 29), at(403, 372, 124, 31), (-300, 4950, 0, 34), (-216, 4966, -90, 36), (0, 5000, -160, 36), (206, 4960, -90, 36), (212, 4984, 60, 34), (246, 4916, 196, 32), (281, 4868, 252, 32), (314, 4826, 280, 31), (346, 4780, 298, 29), (384, 4706, 320, 24), (424, 4630, 340, 10)], 5), 34)
    # The rolled edge of the sleeve under his left elbow.
    cord(spline([at(712, 838, 655, 8), at(717, 852, 648, 22), at(728, 867, 640, 30), at(746, 880, 622, 33), at(768, 889, 592, 33), at(788, 892, 562, 32), at(804, 887, 524, 30), at(815, 874, 482, 28), at(821, 856, 450, 26), at(823, 834, 424, 24), at(823, 808, 396, 20)], 5), 22)
    s.soften()
    # Narrow slits between the shell of the mantle and his side are closed.
    sl = slice(*np.searchsorted(s.coord[0], [-1300, -420])), slice(*np.searchsorted(s.coord[1], [2250, 3500])), slice(None)
    whole, w = s.field, [ease(np.minimum(c-c[0], c[-1]-c)/90) for c in (s.coord[0][sl[0]], s.coord[1][sl[1]])]
    s.field = whole[sl].copy()
    for _ in range(4):
        s.soften()
    whole[sl] += (w[0][:, None, None]*w[1][None, :, None]*(s.field-whole[sl])).astype(whole.dtype)
    s.field = whole
    out = skin(37000 if FINE else 26000)
    return out


def arms():
    """Sleeves: the right forearm comes down to the sceptre, the left one lies across the body."""
    s.reset([-1250, 2380, -60], [-480, 4640, 980], 7.5)
    # A wide sleeve of the tunic ends at the elbow, the narrow one goes on.
    j.sleeve([at(262, 560, 330, 150), at(212, 680, 420, 152), at(186, 770, 520, 150), at(196, 850, 640, 134), at(232, 908, 765, 112)],
             [at(262, 560, 330, 150), at(178, 770, 500, 150), at(234, 916, 770, 110)], k=16, wave=12, pitch=250, gather=8, lip=0)
    cord(spline([at(200, 934, 775, 18), at(219, 911, 836, 20), at(243, 899, 850, 20), at(262, 903, 822, 16)], 5), 24)
    inner = s.field.copy()
    s.field[:] = 1e4
    cord(spline([at(296, 486, 236, 76), at(268, 550, 366, 144), at(232, 640, 470, 178), at(206, 716, 530, 186), at(196, 800, 560, 186)], 5), 40)
    wide = s.field.copy()
    s.field[:] = 1e4
    cord(spline([at(272, 520, 430, 60), at(240, 600, 560, 80), at(234, 690, 640, 74), at(234, 850, 650, 68)], 5), 20)
    cord(spline([at(288, 520, 430, 50), at(274, 600, 570, 64), at(268, 690, 655, 62), at(271, 850, 668, 58)], 5), 36)
    # Its hem goes round the arm, the flat hanging fold at the front ends lower.
    h = s.coord[1][None, :, None]
    def hemmed(cloth, open_, *marks):
        hem = np.interp(s.coord[0], [m[0] for m in marks], [m[1] for m in marks])[:, None, None]
        cut = np.maximum(cloth, hem-h)
        return np.maximum(cut, -np.maximum(cloth+30, h-hem-90)) if open_ else cut
    fold = both(hemmed(wide, True, at(150, 714, 560), at(230, 728, 640), at(300, 740, 640)), hemmed(s.field, False, at(212, 764, 660), at(240, 774, 660), at(300, 778, 640)), 30)
    s.field = both(inner, fold, 8).astype('f')
    a = j.finish(6000, 1)
    s.reset([0, 3180, 60], [1320, 4420, 1080], 7.5)
    j.sleeve([at(730, 575, 60, 110), at(762, 634, 180, 150), at(768, 690, 350, 172), at(744, 690, 536, 192), at(680, 678, 690, 174), at(600, 650, 782, 146), at(540, 621, 812, 124), at(490, 602, 826, 116)],
             [at(760, 545, 40, 150), at(786, 700, 340, 170), at(490, 602, 826, 116)], k=16, wave=12, pitch=260, gather=6, slant=-.2, lip=0)
    # It ends in an open cuff with a hem.
    a_, b_ = (np.array(at(*q)[:3]) for q in ((600, 638, 790), (506, 606, 822)))
    way = unit(b_-a_)
    past = sum((c.reshape([-1 if i == k else 1 for i in range(3)])-b_[k])*way[k] for k, c in enumerate(s.coord))
    cloth = s.field-13*ease((past+64)/9)
    s.field = np.maximum(np.maximum(cloth, past), -np.maximum(cloth+30, -past-90)).astype('f')
    # The gathered cloth that he presses to his side with that arm.
    return s.join([a, j.finish(7500, 1)])


def feet():
    s.reset([-1000, -10, 150], [980, 260, 1120], 6)
    for px, turn, z in ((238, -.28, 830), (690, .3, 740)):
        x = at(px, 1804, z)[0]
        c, n = np.cos(turn), np.sin(turn)
        ax = np.array([[c, 0, -n], [0, 1, 0], [n, 0, c]])
        q = lambda a, h, b: (x+c*a+n*b, h, z-n*a+c*b)
        oval(q(0, 42, 30), (128, 74, 190), 20, axes=ax)
        oval(q(0, 66, -120), (110, 120, 200), 40, axes=ax)
        oval(q(4, 14, 40), (138, 22, 200), 10, axes=ax)
    return j.finish(2600, 1)


def hand(fingers, thumb, palm, scale, axes, middle):
    """A plain natural hand in its own frame: x across, y along the fingers, z off the back of it."""
    s.reset([-90, -150, -90], [90, 110, 90], 2.4)
    for m, r in palm:
        oval(m, r, 14)
    for line in fingers:
        cord(spline(line, 3), 3)
    cord(spline(thumb, 3), 7)
    v, f = j.finish(2300, 2)
    return v@np.array(axes)*scale+middle, f


def hands():
    turn = lambda a: np.array([[np.cos(a), np.sin(a), 0], [-np.sin(a), np.cos(a), 0], [0, 0, 1]])
    tip = lambda a: np.array([[1, 0, 0], [0, np.cos(a), np.sin(a)], [0, -np.sin(a), np.cos(a)]])
    # The right one hangs over the foot of the sceptre, the forefinger along it.
    right = hand([[(-30, 0, 10, 11.5), (-33, -30, 18, 11), (-34, -56, 6, 9.5), (-32, -72, -8, 8)], [(-10, 4, 14, 12.5), (-11, -34, 24, 11.5), (-11, -66, 12, 10), (-10, -84, -4, 8.5)],
                  [(11, 4, 14, 12.5), (13, -36, 24, 11.5), (13, -70, 14, 10), (12, -90, 0, 8.5)], [(31, 2, 10, 12), (36, -34, 20, 11), (37, -66, 14, 9.5), (36, -86, 6, 8)]],
                 [(30, 34, -4, 15), (50, 8, -8, 13), (56, -20, -12, 11), (54, -40, -16, 9)], [((0, 20, 0), (43, 38, 21)), ((0, 50, -6), (28, 26, 19))],
                 2.95, turn(.38)@tip(-.12), np.array(at(242, 950, 812)[:3]))
    # The left one, bent at the knuckles, its back to us: thumb and forefinger hold the cord, the fingers slant down to his right.
    s.reset([*at(396, 660, 800)[:2], 640], [*at(560, 474, 800)[:2], 950], 4)
    knuckle = [(486, 526, 806, 38), (483, 545, 812, 39), (475, 563, 806, 38), (465, 580, 792, 37)]
    for (px, py, z, r), (a, b) in zip(knuckle, ((509, 588), (510, 598), (508, 608), (503, 616))):
        cord([at(a, b, 798, 50), at(px, py, z, r)], 30)
    cord([at(503, 626, 786, 46), at(472, 604, 778, 40)], 30)
    cord([at(556, 612, 806, 66), at(512, 596, 796, 62)], 24)
    cord([at(552, 624, 806, 66), at(506, 612, 794, 60)], 24)
    palm = s.field.copy()
    for m, line in zip(knuckle, (((463, 526, 852, 38), (438, 534, 840, 35), (420, 541, 812, 30)), ((458, 541, 862, 39), (437, 555, 844, 36), (423, 566, 810, 30)),
                                 ((453, 557, 864, 38), (438, 572, 838, 35), (428, 583, 802, 29)), ((448, 573, 834, 36), (441, 586, 810, 33), (437, 597, 776, 28)))):
        s.field[:] = 1e4
        cord(spline([at(*q) for q in (m, *line)], 4), 4)
        palm = both(palm, s.field, 14)
    s.field[:] = 1e4
    cord(spline([at(508, 580, 766, 48), at(484, 521, 776, 38), at(457, 507, 824, 32), at(429, 521, 826, 24)], 4), 8)
    s.field = both(palm, s.field, 12).astype('f')
    left = j.finish(4200, 1)
    return s.join([right, left])


def head():
    """A calm long face with a short beard, the hair falls to the neck in large waves. In mm of a living man, from the chin."""
    s.reset([-150, -100, -178], [150, 232, 135], 1.75)
    section([(-98, 0, -20, 74, 66), (-45, 0, -14, 66, 60), (-5, 0, -6, 52, 58), (18, 0, 0, 54, 72), (45, 0, 1, 62, 81), (75, 0, 0, 68, 86), (110, 0, -3, 72, 91), (148, 0, -5, 75, 95),
             (185, 0, -8, 74, 90), (212, 0, -10, 56, 72), (226, 0, -10, 26, 30)], 1, 6)
    oval([0, 62, 66], [36, 30, 26], 18)
    oval([0, 16, 66], [22, 16, 20], 16)
    for q in (-1, 1):
        oval([q*46, 104, 58], [22, 16, 24], 24)
        oval([q*35, 80, 60], [22, 26, 22], 22)
        # The eye lies deep under a straight brow, between two plain lids.
        cord([(q*9, 141, 91, 5), (q*26, 144, 91, 5.6), (q*44, 143, 81, 5.6), (q*58, 137, 65, 4)], 16)
        oval([q*31, 129, 95], [18, 9.5, 11], 9, True)
        oval([q*31, 127, 72], [13.5, 10.5, 13], 2)
        cord([(q*16, 126.5, 80, 1.8), (q*24, 133, 85.5, 2.6), (q*36, 133.5, 84.5, 2.6), (q*46, 126.5, 75, 2)], 2.5)
        cord([(q*16, 126, 80, 1.6), (q*26, 120.5, 84, 2), (q*36, 120.5, 83, 2), (q*46, 126, 75, 1.8)], 2.5)
    cord(spline([(0, 148, 88, 7), (0, 126, 97, 6.5), (0, 100, 109, 7.5), (0, 85, 114.5, 8.2), (0, 77, 107, 7)], 4), 7)
    for q in (-1, 1):
        oval([q*10, 79, 101], [6.3, 6.3, 9], 5)
        oval([q*5.6, 72.5, 106], [2.8, 2.6, 4.5], 2, True)
    lip = lambda rows: [(q*a, h, z, r) for q, part in ((-1, rows[:0:-1]), (1, rows)) for a, h, z, r in part]
    cord(lip([(0, 60.5, 94.5, 2.8), (10, 61.5, 92, 3), (20, 59.5, 85.5, 2.6), (30, 57, 76, 1.8)]), 3)
    cord(lip([(0, 52.5, 93, 4.4), (12, 53, 90, 4), (25, 55, 80, 2.4)]), 4)
    cord(lip([(0, 57.3, 96, 1.3), (10, 57.8, 94, 1.3), (20, 57, 87.5, 1.2), (31, 56, 76, .9)]), 1.5, True)
    for q in (-1, 1):
        cord([(q*2, 68.5, 96.5, 3), (q*16, 67, 92, 4), (q*30, 60.5, 79.5, 4.4), (q*39, 46, 69, 5)], 4)
        cord([(q*67, 86, 12, 3), (q*61, 57, 33, 6), (q*45, 28, 54, 7), (q*24, 10, 70, 9), (0, 4, 75, 11)], 14)
        cord([(0, 34, 86, 6), (q*12, 30, 83, 6)], 8)
    x, y, z = np.ix_(*s.coord)
    on = lambda v, w: np.clip(v/w, 0, 1)
    # Short curls in the beard.
    turn = np.arctan2(x, z+20)
    low = 38+22*on(abs(x)-30, 20)+20*on(abs(x)-52, 14)
    beard = on(low-y, 10)*on(y-2, 8)*on(z-4, 20)
    s.field -= 1.5*beard*(np.sin(19*turn+1.2*np.sin(.2*y))*np.sin(.4*y+1.2*np.sin(9*turn))+.2)
    # Hair in broad locks, each a wave that curls outward at the neck.
    n = 22
    for i in range(n):
        a = np.radians(64+(296-64)*i/(n-1))
        sx, sz = np.sin(a), np.cos(a)
        t = np.array([sz, -sx])*(1 if i < n//2 else -1)*(.8, 1.2, .5, 1.)[i % 4]
        down = (0, -13, 9, -6, 14)[i % 5]
        rows = []
        for h, k, w, r in ((200, 1.04, 0, 9), (160, 1.14, 7, 13.5), (124, 1.24, -8, 15.5), (88, 1.31, 9, 15.5), (58, 1.38, -8, 15), (32, 1.42, 7, 14), (10, 1.44, -5, 12), (-6, 1.52, 2, 9), (-9, 1.64, 6, 4.5)):
            rows.append((sx*76*k+t[0]*w, h+down*(196-h)/200, sz*92*k-8+t[1]*w, r))
        # Three strands twisted together make a lock.
        a = spline(rows, 4)
        for q in range(3):
            turn = 2*np.pi*q/3+np.arange(len(a))*.24+i*1.7
            b = a.copy()
            b[:, 0] += .58*a[:, 3]*(np.cos(turn)*sz+np.sin(turn)*sx)
            b[:, 2] += .58*a[:, 3]*(-np.cos(turn)*sx+np.sin(turn)*sz)
            b[:, 3] *= .62
            cord(b, 2.2)
    ang = np.arctan2(x, z+8)
    hair = on(np.hypot(x/76, (z+8)/92)-1.08, .08)*np.maximum(on(abs(x)-66, 6), on(-z-10, 16))*on(200-y, 16)*on(y+44, 14)
    s.field -= 1.9*hair*(abs(np.sin(26*ang+1.3*np.sin(.07*y)))**.6-.6)
    v, f = j.finish(31000 if FINE else 26000, 1)
    return place(v, 3.15, [-30, 4995, 195]), f


YAW, PITCH = .35, .02


def place(v, scale, middle):
    """The head turned a little to his left, chin slightly up."""
    c, n = np.cos(YAW), np.sin(YAW)
    e, m = np.cos(PITCH), np.sin(PITCH)
    v = np.asarray(v)@np.array([[1, 0, 0], [0, e, -m], [0, m, e]])
    return v@np.array([[c, 0, -n], [0, 1, 0], [n, 0, c]])*scale+middle


def crown():
    """An open crown: a beaded band, a row of stones, eight leaves on a waved rim."""
    out = []
    n = 96
    t = np.linspace(0, 2*np.pi, n+1)
    wave = .5+.5*np.cos(8*t)
    def ring(r, h, waved=0.):
        r = r+(h-206)*.13
        return np.column_stack([np.sin(t)*r, h+waved*wave, np.cos(t)*r*1.04-6])
    P = [(120, 204, 0), (128, 204, 0), (128, 214, 0), (124.5, 215, 0), (124.5, 240, 0), (128, 241, 0), (128, 247, 0), (124.5, 248, 12), (124.5, 256, 18), (128, 256, 18), (128, 262, 18), (118, 262, 18), (112, 250, 10), (112, 204, 0), (120, 204, 0)]
    for a, b in zip(P, P[1:]):  # every arris stays sharp
        out.append(np.stack([ring(*a), ring(*b)]))
    # Closed inside: from the foot of the pedestal one looks up into it.
    parts = [solid(out), solid([np.stack([ring(*a), ring(*b)]) for a, b in (((.5, 212), (116, 212)), ((116, 212), (116, 216)), ((116, 216), (.5, 232)))])]
    def on(deg):
        a0 = np.radians(deg)
        def f(u, h, d):
            r = 124.5+(h-206)*.13+d
            a = a0+np.asarray(u)/126
            return np.stack([np.sin(a)*r, np.broadcast_to(h, np.shape(a)), np.cos(a)*r*1.04-6], -1)
        return f
    def leaf(f, pts, d0, d1, ridge):
        p = np.array(pts, dtype='f')
        m = p.mean(0)
        g = np.array([f(u, h, d1) for u, h in np.vstack([p, p[:1]])])
        b = np.array([f(u, h, d0) for u, h in np.vstack([p, p[:1]])])
        tip = np.repeat(np.array(f(*m, d1+ridge))[None], len(g), 0)
        return solid([np.stack([b, g])]+[np.stack([g[i:i+2], tip[i:i+2]]) for i in range(len(p))], [b[::-1]])
    ball = lambda f, u, h, d, r: tube([(*(f(u, h, d)-[0, r, 0]), r*.3), (*(f(u, h, d)-[0, r*.6, 0]), r*.85), (*f(u, h, d), r), (*(f(u, h, d)+[0, r*.6, 0]), r*.85), (*(f(u, h, d)+[0, r, 0]), r*.3)], 8, 1)
    for k in range(8):
        f = on(45*k)
        parts.append(leaf(f, [(-5, 270), (5, 270), (13, 296), (8, 316), (0, 332), (-8, 316), (-13, 296)], -7, 4, 6))
        for q in (-1, 1):
            parts.append(leaf(f, [(q*3, 272), (q*16, 276), (q*30, 288), (q*33, 303), (q*22, 306), (q*10, 292)], -7, 5, 7))
            parts.append(ball(f, q*27, 311, 0, 7.5))
        parts.append(ball(f, 0, 290, 9, 6))
        g = on(45*k+22.5)
        parts.append(leaf(g, [(-6, 262), (6, 262), (7, 272), (0, 284), (-7, 272)], -6, 3, 4))
        # Stones: a long one under every leaf, four small ones between.
        parts.append(leaf(f, [(-13, 224), (13, 224), (13, 233), (-13, 233)], -1, 4, 2))
        for u in (-6, 6):
            for h in (222, 234):
                parts.append(ball(g, u, h, 1, 4.6))
    for k in range(40):
        parts.append(ball(on(9*k), 0, 209.5, 4.5, 5.2))
    v, f = s.join(parts)
    return place(v, np.array([2.36, 2.82, 2.4]), [-30, 5030, 205]), f


def on(px, py):
    """How far forward the finished body is where the photograph shows px, py."""
    if not SKIN:
        d = np.load(KEEP/'body.npz')
        v, f = d['v'].astype('f8'), d['f']
        SKIN.extend([np.stack(seen(*v.T), 1)[f], v[:, 2][f]])
    a, b, c = np.moveaxis(SKIN[0], 1, 0)
    area = (b[:, 0]-a[:, 0])*(c[:, 1]-a[:, 1])-(b[:, 1]-a[:, 1])*(c[:, 0]-a[:, 0])
    part = lambda m, n: ((m[:, 0]-px)*(n[:, 1]-py)-(m[:, 1]-py)*(n[:, 0]-px))/np.where(area == 0, 1, area)
    w = np.stack([part(b, c), part(c, a), part(a, b)], 1)
    hit = (w > -1e-6).all(1) & (area != 0)
    return (w[hit]*SKIN[1][hit]).sum(1).max()


SKIN = []


def staff(plain=False):
    """The sceptre with its cross, the cord of the mantle, the edge of the neck and the small cross on it."""
    out = []
    # The shadow of the cross falls close by: it stands a hand's breadth before the shoulder.
    near = on(314, 440)+85
    top, foot = np.array(at(317, 462, near)), np.array(at(299, 1046, on(299, 1034)+48))
    v = unit(foot-top)
    if plain:
        return s.join([tube([(*top, 46), (*foot, 44)], 5, 1), slab([at(px, py, near)[:2] for px, py in ((300, 372), (333, 372), (322, 412), (356, 400), (356, 432), (322, 424), (324, 470), (304, 470), (312, 424), (272, 432), (272, 402), (312, 412))], near, 24, 4)])
    side = unit(np.cross(v, [0, 0, 1.]))
    axes = side, np.cross(side, v), v
    long = np.linalg.norm(foot-top)
    out.append(j.turned(lambda d: top+v*d, axes, [[(-4, 0), (-4, 40)], [(-4, 40), (10, 44)], [(10, 44), (long*.5, 43), (long-70, 42)], [(long-70, 42), (long-70, 50)], [(long-70, 50), (long-52, 50)], [(long-52, 50), (long-52, 34)],
                                                       [(long-52, 34), (long-20, 40), (long, 30)], [(long, 30), (long+4, 0)]], 20))
    # Cross with widening arms.
    c = np.array(at(314, 416, near))
    arm = [(-26, 0), (-26, 26), (-50, 146), (50, 146), (26, 26), (26, 0)]
    for q in range(4):
        a = q*np.pi/2
        t = [(c[0]+x*np.cos(a)+y*np.sin(a), c[1]-x*np.sin(a)+y*np.cos(a)) for x, y in ([(x, y*(1.16 if q == 2 else .94)) for x, y in arm])]
        out.append(slab(t, near, 26, 7))
    # The cord runs from one edge of the mantle to the other, held between his thumb and forefinger.
    line = []
    for (a, b), (c, d), z in (((330, 456), (415, 520), 836), ((640, 433), (486, 507), 842)):
        t = np.linspace(0, 1, 13)
        lie = np.array([on(a+(c-a)*q, b+(d-b)*q) for q in t])+9
        lie[0] -= 40  # it comes out from under the edge of the mantle
        lie = np.maximum(lie, lie[0]+(z-lie[0])*t)
        line.append([at(a+(c-a)*q, b+(d-b)*q, w, 13) for q, w in zip(t, lie)])
    out.append(tube([*line[0], at(438, 527, 826, 13), at(464, 517, 846, 13), *line[1][::-1]], 8, 4))
    return s.join(out)


def front(px, py):
    """How far forward the plain body is there, without folds, from its table."""
    z = 700.
    for _ in range(8):
        x, y = at(px, py, z)[:2]
        r, l, b, f = (np.interp(y/1000+SOLE, HULL[:, 0], HULL[:, k])*1000 for k in range(1, 5))
        p = min(abs(x-(l+r)/2)/((l-r)/2), .93)
        z = (b+f)/2+(f-b)/2*(1-p**2.35)**(1/2.35)
    return z


def ribbon(hem, top, rows, grow=1., thick=22, n=4, round_=3):
    """Cloth hanging from a line above down to its hem, with a full round edge. A hem point is px, py and how far it stands before the body, top gives where it comes from."""
    low = np.array([at(px, py, front(px, py)+z) for px, py, z in hem])
    high = np.array([at(*top(*q)) for q in hem])
    low, high = spline(low, n), spline(high, n)
    t = np.array(rows)[:, None, None]
    m = low+(high-low)*t**grow  # a gathered fold keeps its width for long and narrows only near its beginning
    m[..., 1] = low[:, 1]+(high[:, 1]-low[:, 1])*t[..., 0]
    along, up = np.gradient(m, axis=1), np.gradient(m, axis=0)
    one = lambda q: q/np.maximum(np.linalg.norm(q, axis=-1)[..., None], 1e-6)
    out = one(np.cross(along, up))
    # Once round the border of the sheet; there the thickness turns from the face to the back in a half circle.
    r, c = m.shape[:2]
    ring = [(0, k) for k in range(c)]+[(k, c-1) for k in range(1, r)]+[(r-1, k) for k in range(c-2, -1, -1)]+[(k, 0) for k in range(r-2, 0, -1)]
    i, k = np.array(ring).T
    side = one(np.where((i == 0)[:, None], -one(up[i, k]), 0)+np.where((i == r-1)[:, None], one(up[i, k]), 0)+np.where((k == 0)[:, None], -one(along[i, k]), 0)+np.where((k == c-1)[:, None], one(along[i, k]), 0))
    v = [(m+out*thick).reshape(-1, 3), (m-out*thick).reshape(-1, 3)]+[m[i, k]+thick*(np.cos(a)*out[i, k]+np.sin(a)*side) for a in np.pi*np.arange(1, round_+1)/(round_+1)]
    q = np.arange((r-1)*c).reshape(r-1, c)[:, :-1].ravel()
    sheet_ = np.vstack([np.stack([q, q+1, q+c], 1), np.stack([q+1, q+c+1, q+c], 1)])
    loops = [i*c+k, *(2*r*c+len(ring)*e+np.arange(len(ring)) for e in range(round_)), r*c+i*c+k]
    f = [sheet_, sheet_[:, ::-1]+r*c]
    for a, b in zip(loops, loops[1:]):
        a_, b_ = np.roll(a, -1), np.roll(b, -1)
        f += [np.stack([a, b, a_], 1), np.stack([a_, b, b_], 1)]
    v, f = np.vstack(v), np.vstack(f)
    a, b, d = (v[f[:, e]] for e in range(3))
    return v.astype('f'), (f if (a*np.cross(b, d)).sum() > 0 else f[:, ::-1]).astype('i')


def pleats(plain):
    """The tunic below the mantle: broad quiet pleats with narrow valleys down to a clear hem."""
    valley = [206, 300, 405, 519, 668, 766, 812]
    line = [(a+(b-a)*q, z*min(1, (b-a)/105)) for a, b in zip(valley, valley[1:]) for q, z in (((0, 8), (.5, 58)) if plain else ((0, 4), (.06, 28), (.2, 48), (.5, 58), (.8, 48), (.94, 28)))]+[(814, 0)]
    return ribbon([(u, np.interp(u, *HEM)-6, z) for u, z in line], lambda px, py, z: (px+(520-px)*.12, 1170, front(px+(520-px)*.12, 1170)+z*.5-40-110*(px > 740)), [0, 1] if plain else [0, .15, .4, .7, 1], thick=16, n=1 if plain else 3, round_=1 if plain else 3)


def fall(plain=False):
    """The end of the mantle falls from his arm in turned folds: two pipes, under them two steps with their edges rolled back."""
    def pipes(px, py, z):
        u = 571+(px-580)*.33 if px < 640 else 616+(px-706)*.3
        return u, 684, front(u, 684)+96+(z-330)*.4
    step = lambda px, py, z: (640+(px-680)*.5, 760, front(640+(px-680)*.5, 760)+52+(z-180)*.15)
    last = lambda px, py, z: (686+(px-690)*(.9 if px < 690 else .62), 1130, front(686+(px-690)*(.9 if px < 690 else .62), 1130)+z*.42+6-min(max(px-740, 0), 60)*2)
    rows, n, e = ([0, .3, 1], 1, 1) if plain else ([0, .04, .12, .26, .44, .7, 1], 4, 3)
    return s.join([
        ribbon([(566, 1204, 170), (543, 1194, 236), (533, 1174, 306), (543, 1151, 366), (571, 1139, 408), (601, 1135, 416), (626, 1140, 382), (642, 1154, 318), (664, 1172, 266), (700, 1177, 252), (738, 1168, 262), (759, 1152, 294), (765, 1136, 336),
                (754, 1119, 384), (728, 1106, 414), (697, 1100, 420), (668, 1101, 398), (651, 1106, 348), (640, 1114, 290)], pipes, rows, 1.6, n=n, round_=e),
        ribbon([(592, 1458, 40), (566, 1454, 84), (547, 1438, 142), (537, 1412, 192), (545, 1386, 226), (568, 1364, 246), (602, 1350, 246), (632, 1344, 224), (668, 1350, 190), (710, 1351, 182), (752, 1346, 186), (790, 1339, 196), (815, 1327, 212),
                (824, 1310, 240), (814, 1293, 268), (793, 1281, 272), (772, 1277, 240), (754, 1277, 184), (738, 1279, 116), (722, 1282, 40)], step, rows, 1.5, n=n, round_=e),
        ribbon([(576, 1494, 40), (562, 1480, 96), (565, 1466, 158), (584, 1465, 200), (612, 1477, 216), (641, 1497, 206), (664, 1524, 178), (680, 1555, 142), (690, 1580, 108), (703, 1596, 100), (723, 1598, 130), (747, 1604, 166), (769, 1621, 180),
                (786, 1646, 168), (798, 1682, 138), (806, 1722, 104), (811, 1762, 70), (814, 1794, 36)], last, rows, n=n, round_=e), pleats(plain)])


def neck():
    """A small square jewel at the hem of the tunic."""
    z = on(470, 410)
    x, y = at(470, 410, z)[:2]
    square = lambda r: [(x-r, y-r*1.08), (x+r, y-r*1.08), (x+r, y+r*1.08), (x-r, y+r*1.08)]
    return s.join([slab(square(56), z, 28, 10), slab(square(30), z+28, 14, 10)])


PARTS = dict(body=body, arms=arms, feet=feet, hands=hands, head=head, crown=crown, staff=staff, neck=neck, fall=fall, plain=lambda: s.join([staff(True), fall(True)]))
KEEP = Path('output/dom-dinis')


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    v, f = PARTS[name]()
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), np.round(v.min(0)), np.round(v.max(0)), flush=True)


def halves(v, f, level):
    """One surface in two pieces. They share a strip of faces so that the light runs on across the seam."""
    y = v[f, 1]
    for m in (y.min(1) < level, y.max(1) > level):
        used, g = np.unique(f[m], return_inverse=True)
        yield v[used], g.reshape(-1, 3).astype('i')


def cast():
    got = {n: (lambda d: (d['v'], d['f']))(np.load(KEEP/(n+'.npz'))) for n in PARTS}
    low, high = halves(*got['body'], 2150)
    parts = [low, high, s.join([got[n] for n in ('arms', 'feet', 'hands')]), got['head'], s.join([got[n] for n in ('crown', 'staff', 'neck', 'fall')])]
    whole = s.join([got[n] for n in ('body', 'arms', 'feet', 'head', 'crown', 'hands')])
    pipes = [tube([(*at(*a), 60), (*at(*b), 170)], 4, 1) for a, b in (((571, 690, 700), (580, 1150, 1040)), ((614, 700, 700), (702, 1130, 960)))]
    parts += [s.join([s.reduce_mesh(*whole, 2000), got['plain']]), s.join([s.reduce_mesh(*whole, 390), *pipes])]
    for v, f in parts:
        v[:, 1] = np.maximum(v[:, 1], np.where(abs(v[:, 0]) > 1060, -40, 0))
        assert np.isfinite(v).all() and len(f) < 32768 and len(v) < 32768 and abs(v).max() < 8000
        print(len(v), len(f), np.round(v.min(0)), np.round(v.max(0)))
        yield s.pack(v, f)


def write():
    line = '// Generated by scripts/town/dom-dinis.py. Near: mantle below and above, arms, head, then crown, sceptre and the falling end of the mantle. Then mid and far.\nexport const dinisCast = [\n'
    data = ''.join("  '"+part+"',\n" for part in cast())
    Path('lib/town/monuments/dinisCast.ts').write_text(line+data+'] as const;\n', encoding='utf8')


if __name__ == '__main__':
    if [a for a in sys.argv[1:] if a != '--draft']:
        for name in sys.argv[1:]:
            None if name == '--draft' else write() if name == 'write' else make(name)
        sys.exit()
    KEEP.mkdir(parents=True, exist_ok=True)
    run = lambda *names: subprocess.Popen([sys.executable, __file__, *names])
    if any([p.wait() for p in [run('body'), run('arms'), run('head'), run('feet', 'hands', 'crown')]]) or run('staff', 'neck', 'plain', 'fall').wait():  # these lie on the finished body
        sys.exit(1)
    write()
