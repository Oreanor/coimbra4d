"""The group of Medicine at the south-west corner of the Faculty of Medicine, by Leopoldo de Almeida, 1955-56: Medicine lifts the staff of
Asclepius before a laurel tree, at her sides Hippocrates with his tablet and Galen with his book. Carved against the wall, so it has no backs.
Run python scripts/town/medicine-group.py lad-body hip ... write (numpy, and fast-simplification on the path, as the statues of Letters).

Each figure is carved at the size of a living person, +X to the viewer's right, +Z out of the wall, and set into the group at PLACE.
Places and lines: the plaster of 1955 (makers-112, square to its panel, 94 px to a metre of the wall), the depth and the heights in the
building: portugal-109, gaps1-546 and the photographs of Wikimedia Commons (Category: Sculptural Group of Medicine). See dossiers/medicine-group.md.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

l = import_module('letters-statues')
c, m, s, a = l.c, l.m, l.s, l.a
oval, cord, spline, unit, crease, mesh, put, tower = l.oval, l.cord, l.spline, l.unit, l.crease, l.mesh, l.put, l.tower
front, fold, lip, limb, paw, lay, ease = l.front, l.fold, l.lip, l.limb, l.paw, l.lay, l.ease
KEEP = Path('output/medicine')
# scale in real mm to a unit, and where the middle between the feet stands: across, up, out of the wall
DEEP = {'lad': .86, 'hip': .94, 'gal': .94}  # the group is a little flat: it stands out of the wall by a metre and a third
PLACE = {'lad': (3.075, (140, 450, 620)), 'hip': (2.195, (-1226, 0, 500)), 'gal': (2.195, (1279, 0, 500))}


def up_front(rows, high):
    """A fold told as it is seen: x, height, half width."""
    fold(rows, high, by=front)


def over_front(rows, high, drop=1.4, deep=.8):
    """A fold with a sharp under edge, as it is seen."""
    up_front(rows, high)
    up_front([(x, y-r*drop, r*.7) for x, y, r in rows], -high*deep)


def sash(rows, k=9):
    for r in rows:
        cord(spline([tuple(map(float, q)) for q in r], 6), k)


def foot(q, out, left, scale=1.):
    """A bare foot. q: under the ankle."""
    return l.sandal(q, out, left, scale, -11*scale, 1300)[:1]


def leaf(base, tip, wide, face, k=3):
    """A thick laurel leaf with its rib."""
    p, q = np.array(base, float), np.array(tip, float)
    up = unit(q-p)
    n = unit(np.array(face, float)-up*(up@np.array(face, float)))
    ax, long = np.array([np.cross(up, n), up, n]), np.linalg.norm(q-p)
    oval(p*.5+q*.5, (wide, long*.4, wide*.34), k, axes=ax)
    cord([(*(p*1.1-q*.1), wide*.22), (*(p*.7+q*.3), wide*.3)], k)
    cord([(*(p*.3+q*.7), wide*.5), (*q, wide*.12)], k+2)
    crease(None, [(*(p+(q-p)*t+n*wide*.28), wide*.16) for t in (.08, .35, .65, .92)], -wide*.16)


# ---- Medicine ----
LAD = l.Frame([(0, 0, 0, 0, 0), (700, 0, 0, 0, 0), (900, 10, 0, -2, 0), (1040, 10, 0, -4, 0), (1290, 0, 0, -3, -2), (1410, -6, -12, -2, -3), (1520, 2, 0, 0, 0)])


def lad_body():
    """The bust under thin cloth, both arms bare: the right one lifts the staff, the left one hangs."""
    s.reset([-490, 690, -220], [330, 2030, 260], 4.6)
    torso = [(960, 168, 118, 0), (1036, 154, 110, 2), (1100, 148, 108, 4), (1180, 158, 112, 4), (1260, 170, 112, 2), (1330, 176, 104, 0), (1385, 158, 86, -6), (1424, 104, 64, -8), (1452, 60, 48, -8)]
    l.torso(LAD, torso, 10)
    cord(spline([(0, 1400, -26, 56), (0, 1450, -8, 46), (2, 1490, 4, 42), (2, 1550, 10, 36)], 5), 24)
    for q in (-1, 1):
        LAD.oval((q*80, 1262, 88), (58, 56, 42), 34)
        LAD.oval((q*80, 1302, 76), (60, 62, 38), 30)
        cord(spline([LAD(q*8, 1436, 0, 40), LAD(q*84, 1420, -10, 46), LAD(q*152, 1386, -14, 52)], 5), 30)
    cord(spline([(-7, 1424, 46, 7), (-16, 1456, 38, 8), (-44, 1510, 20, 6)], 5), 12)
    cord(spline([(8, 1424, 46, 7), (18, 1456, 38, 8), (46, 1510, 20, 6)], 5), 12)
    # her right arm, lifted
    limb([(-150, 1384, -10, 62), (-214, 1432, 4, 59), (-300, 1502, 22, 51), (-384, 1584, 34, 42), (-418, 1632, 40, 41), (-404, 1700, 50, 43), (-366, 1790, 60, 36), (-334, 1862, 64, 29), (-322, 1894, 64, 28)], 24)
    limb([(-196, 1462, -2, 34), (-286, 1536, 20, 36), (-370, 1612, 32, 20)], 16)  # its two muscles
    limb([(-206, 1376, 2, 36), (-292, 1450, 18, 36), (-378, 1550, 28, 20)], 16)
    oval((-438, 1618, 34), (16, 18, 18), 12)
    paw((-300, 1928, 44), (.78, .58, .12), (-.1, .0, 1.), 1.16, True, 'hold')
    # the left one, a little bent
    limb([(150, 1374, -12, 60), (190, 1320, -6, 55), (206, 1220, -2, 45), (212, 1120, 2, 38), (216, 1076, 8, 39), (232, 1010, 26, 38), (240, 930, 52, 31), (238, 880, 68, 27)], 24)
    limb([(182, 1364, -2, 40), (208, 1280, -4, 38), (214, 1190, 0, 22)], 16)
    paw((218, 800, 92), (-.34, -.92, .2), (-.5, .0, .86), 1.12, False, 'hold')
    for rows, high in (([(112, 1436, 9), (106, 1390, 11), (100, 1330, 10)], 15), ([(138, 1426, 9), (128, 1380, 10), (116, 1318, 9)], 13), ([(126, 1430, 7), (117, 1380, 8), (108, 1326, 7)], -14), ([(-116, 1426, 9), (-106, 1380, 11), (-92, 1330, 9)], 14), ([(-134, 1410, 9), (-122, 1360, 10), (-106, 1306, 9)], 13)):
        up_front(rows, high)  # gathered on the shoulders
    # the cloth over her breast: a soft collar that hangs from shoulder to shoulder, and lines that run from under it to the belt
    for h, wide, r, high in ((1392, 134, 11, 13), (1362, 126, 11, 11), (1330, 110, 10, 9)):
        up_front([(-wide-6, h+34, r*.8), (-wide*.55, h-2, r), (0, h-22, r*1.1), (wide*.55, h-4, r), (wide, h+28, r*.8)], high)
        up_front([(-wide, h+16, r*.7), (-wide*.52, h-20, r*.8), (0, h-40, r*.85), (wide*.52, h-22, r*.8), (wide-4, h+10, r*.7)], -high*.9)
    for x0, x1, high in ((-132, -124, 9), (-96, -88, -8), (-58, -60, 8), (-22, -26, -8), (14, 12, 8), (50, 48, -8), (88, 82, 8), (124, 118, -8), (148, 146, 8)):
        up_front([(x0, 1214, 7), (x0*.96+x1*.04, 1140, 9), (x1, 1064, 9)], high)
    return mesh(9500)


def lad_dress():
    """The long dress: the right leg shows under it from the hip to the ankle, beside it straight pleats fall from the belt, the hem climbs to her left."""
    s.reset([-330, -4, -240], [330, 1110, 290], 4.8)
    tower([(0, -4, -30, 216, 120, 0), (200, -2, -26, 212, 104, 0), (420, 4, -20, 206, 96, 0), (620, 10, -10, 206, 104, 0), (780, 12, 0, 206, 116, 0), (900, 12, 2, 200, 124, 0), (980, 10, 2, 180, 122, 0), (1040, 10, 2, 160, 114, 0), (1076, 10, 2, 152, 110, 0)], 8)
    # the bent leg under the cloth
    limb([(-92, 900, 20, 108), (-106, 760, 62, 98), (-118, 610, 112, 80), (-122, 520, 138, 68), (-124, 470, 138, 62), (-138, 380, 104, 62), (-156, 280, 72, 56), (-172, 160, 44, 42), (-180, 70, 30, 38)], 26)
    oval((-122, 496, 176), (34, 42, 26), 22)
    limb([(-150, 400, 78, 40), (-172, 300, 46, 42), (-182, 190, 22, 24)], 20)
    oval((-10, 830, 88), (90, 110, 40), 40)
    limb([(96, 900, 20, 100), (104, 640, 40, 78), (106, 420, 34, 62), (80, 120, 20, 56)], 40)
    # the valley beside the leg, and the pleats that fall straight from the belt
    up_front([(-26, 940, 12), (-32, 760, 16), (-36, 560, 20), (-50, 340, 22), (-84, 60, 26)], -40)
    for i, (x0, x1, x2) in enumerate(((-6, -4, -34), (12, 17, -6), (30, 38, 20), (48, 59, 46), (66, 80, 72), (84, 101, 98), (102, 122, 124), (120, 143, 150), (137, 163, 174), (153, 182, 197))):
        up_front([(x0, 1014, 8), (x0*.6+x1*.4, 860, 10), (x1, 560, 12), (x2, 30, 15)], 26 if i % 2 == 0 else -28)
    # a few lines that the knee draws
    for rows, high in (([(-30, 880, 10), (-70, 800, 14), (-124, 740, 15), (-184, 720, 12)], 7), ([(-176, 860, 10), (-184, 700, 13), (-196, 520, 15), (-216, 300, 17), (-236, 60, 20)], 16), ([(-200, 820, 9), (-208, 560, 12), (-238, 60, 17)], -15), ([(-76, 400, 9), (-98, 240, 12), (-120, 60, 15)], 12), ([(-60, 380, 9), (-74, 200, 11), (-98, 40, 14)], -12)):
        up_front(rows, high)
    for d, high in ((0, 24), (34, -22), (66, 20), (98, -16)):  # the cloth swings round her free foot
        up_front([(-206+d*.5, 250+d, 9), (-170+d*.6, 130+d*.8, 12), (-90+d*.7, 62+d*.7, 13), (10+d*.5, 50+d*.5, 11)], high)
    # the cord of the belt, and the blouse that swells over it
    for turn in (0, np.pi):  # two strands twisted together
        cord([(10+np.sin(np.radians(q))*(164+6*np.cos(q*.42+turn)), 1030-5*np.cos(np.radians(q))+9*np.sin(q*.42+turn), 2+np.cos(np.radians(q))*(116+6*np.cos(q*.42+turn)), 9.5) for q in range(-116, 117, 2)], 2)
    x, y, z = np.ix_(*s.coord)
    hem = np.interp(x, [-330, -236, -150, -96, 0, 60, 120, 176, 214, 330], [12, 12, 34, 60, 22, 14, 62, 160, 262, 300])+7*np.sin(x/9.)
    s.field = np.maximum(s.field-14*np.exp(-((y-hem)/30)**2), hem-y).astype('f')
    return mesh(9800)


def lad_belt():
    """The cloth of the cloak: over her right shoulder and down beside the trunk, and behind her to the ground, where its corners turn out."""
    s.reset([-370, -4, -240], [350, 1500, 150], 6)
    # what hangs from the shoulder in three long tubes, cut slantwise at its end
    sash([[(-128, 1424, 14, 30), (-196, 1372, 24, 36), (-232, 1280, 12, 36), (-246, 1160, -4, 34), (-262, 1020, -10, 34), (-270, 930, -12, 26)],
          [(-150, 1444, -30, 30), (-206, 1396, -30, 38), (-262, 1290, -36, 38), (-284, 1150, -40, 36), (-310, 1000, -42, 34), (-322, 926, -44, 24)],
          [(-112, 1412, 24, 24), (-166, 1352, 34, 28), (-196, 1250, 18, 30), (-204, 1120, 0, 30), (-216, 980, -14, 28), (-220, 880, -24, 20)]], 9)
    for rows in ([(-214, 1380, 8), (-252, 1260, 10), (-268, 1100, 10), (-292, 950, 9)], [(-176, 1360, 7), (-214, 1250, 9), (-226, 1100, 9), (-242, 940, 8)]):
        up_front(rows, -22)
    # behind her, down to the block
    tower([(0, -6, -112, 282, 84, 0), (160, -4, -112, 268, 78, 0), (420, 0, -112, 246, 76, 0), (700, 4, -112, 226, 78, 0), (950, 4, -112, 200, 78, 0), (1180, -2, -116, 176, 76, 0), (1380, -6, -124, 150, 66, 0)], 12)
    for q, out in ((-1, 1.), (1, .86)):
        sash([[(q*200, 900, -84, 20), (q*236*out, 640, -66, 30), (q*262*out, 360, -56, 34), (q*286*out, 130, -52, 30), (q*296*out, 20, -50, 26)],
              [(q*190, 820, -60, 14), (q*216*out, 560, -40, 24), (q*232*out, 320, -28, 27), (q*250*out, 90, -24, 24), (q*252*out, 10, -24, 20)]], 14)
        up_front([(q*226*out, 720, 9), (q*246*out, 400, 12), (q*270*out, 40, 14)], -24)
    x, y, z = np.ix_(*s.coord)
    hem = np.where(y < 700, np.interp(x, [-370, -300, -240, -200, 200, 250, 350], [150, 120, 30, 0, 0, 40, 130])+8*np.sin(x/10.), np.interp(x, [-370, -330, -296, -262, -236, -212, -190, -150], [960, 938, 976, 912, 950, 884, 930, 600]))
    s.field = np.maximum(s.field, np.where((y < 700) | (x < -226), hem-y, -1e3)).astype('f')
    return mesh(5200)


def lad_staff():
    """The staff of Asclepius: the serpent winds round it three times, its head at the top."""
    s.reset([-350, 1550, -10], [-190, 2330, 170], 3.6)
    p, q = np.array([-252., 1592, 70]), np.array([-284., 2268, 92])
    way, n = unit(q-p), np.linalg.norm(q-p)
    for i, t in enumerate(np.linspace(0, 1, 9)[:-1]):  # a knotty stick
        cord([(*(p+(q-p)*t), 15.5+1.6*(i % 2)), (*(p+(q-p)*(t+.125)), 15.5+1.6*((i+1) % 2))], 4)
    side = unit(np.cross(way, [0, 0, 1]))
    out = np.cross(side, way)
    rows = []
    for t in np.linspace(.04, .96, 70):
        o = 2*np.pi*(t*4.1+.1)
        rows.append((*(p+(q-p)*t+(side*np.cos(o)+out*np.sin(o))*22), 11*np.interp(t, [0, .12, .8, .9, 1], [.35, .85, 1, .8, .95])))
    cord(rows, 2.5)
    e = np.array(rows[-1][:3])
    oval(e+way*10, (12, 19, 11), 5, axes=np.array([side, way, out]))
    return mesh(2400)


def lad_tree():
    """A lopped laurel behind her: a stump over her right shoulder, one bough to the left, one to the right, with sprays of leaves."""
    s.reset([-480, 560, -240], [390, 1700, 90], 5.2)
    limb([(-60, 600, -150, 70), (-90, 1000, -150, 68), (-140, 1320, -130, 62), (-166, 1480, -112, 58), (-150, 1600, -96, 54)], 12)
    oval((-150, 1660, -60), (110, 40, 110), 2, True, axes=np.array([unit([1, .2, 0]), unit([-.2, 1, .5]), unit(np.cross([1, .2, 0], [-.2, 1, .5]))]))  # the cut
    for y0 in (1560, 1535, 1510):
        crease(None, [(-206, y0+4, -66, 4), (-172, y0-3, -42, 5), (-130, y0-8, -42, 5), (-104, y0-8, -66, 4)], -6)
    limb([(-170, 1180, -128, 44), (-256, 1280, -104, 42), (-336, 1366, -84, 38)], 12)
    oval((-364, 1398, -76), (40, 26, 44), 3, True)
    limb([(60, 1180, -140, 36), (180, 1260, -120, 30), (262, 1290, -96, 20)], 12)
    F = (.1, .1, 1)
    for p, q, w_ in (((-322, 1236, -60), (-470, 1304, -32), 26), ((-306, 1204, -56), (-482, 1216, -28), 26), ((-282, 1176, -52), (-448, 1136, -26), 26), ((-254, 1152, -48), (-388, 1074, -26), 24), ((-226, 1140, -46), (-300, 1046, -26), 21),
                     ((-206, 1566, -70), (-262, 1704, -40), 22), ((-196, 1590, -76), (-206, 1716, -50), 20), ((-214, 1548, -64), (-322, 1634, -34), 20),
                     ((262, 1310, -66), (322, 1456, -38), 27), ((282, 1276, -60), (396, 1400, -32), 27), ((276, 1236, -54), (408, 1318, -26), 26), ((262, 1206, -52), (376, 1226, -28), 24), ((238, 1310, -74), (258, 1452, -50), 22), ((240, 1180, -56), (330, 1150, -36), 21)):
        leaf(p, q, w_, F)
    limb([(-250, 1210, -76, 10), (-310, 1244, -66, 9), (-370, 1262, -56, 6)], 5)
    limb([(236, 1240, -84, 10), (290, 1272, -66, 8), (322, 1300, -56, 5)], 5)
    return mesh(5200)


def lad_branch():
    """The spray of laurel she holds along her left forearm."""
    s.reset([110, 620, 50], [330, 1140, 190], 3.8)
    stem = spline([(166, 676, 120, 8), (206, 780, 132, 8), (240, 900, 126, 7), (262, 1010, 104, 6), (272, 1080, 88, 4)], 5)
    cord(stem, 3)
    for i, t in enumerate((.42, .5, .58, .66, .74, .82, .9, .97)):
        q = stem[int(t*(len(stem)-1))]
        d = -1 if i % 2 else 1
        leaf(q[:3], (q[0]+d*44+6, q[1]+62, q[2]+14), 15, (.1, 0, 1), 2.5)
    return mesh(2200)


def lad_feet():
    return foot((-184, 0, 40), -14, False, .96)+foot((52, 0, 30), 12, True, .96)


def lad_head():
    """A calm full face, a wreath of laurel low over parted hair that blows back to her left."""
    keep = []

    def over():
        line = ([0, 24, 50, 66, 82, 96, 112, 130, 180], [53, 47, 32, 18, 5, -8, -34, -44, -50])
        base = l.scalp(line, 11)
        low = lambda az: float(np.interp(abs(az), *line))
        for row in range(3):  # the hair parted over the brow runs aside in long waves
            for q in (-1, 1):
                for az in (6+row*3, 24+row*3, 44+row*2, 64):
                    lay(base, q*az, low(az)+6+row*11, q*(66+az*.28), 62, 9.5, q*(.5 if row % 2 else -.35), .3, l.LOCK, 2.4, .1)
        for az, el, lie_, size in sorted(l.seats(lambda az: low(az)+30, 18, lambda az, el: np.sign(az)*(150-abs(az)*.5), 1., 86, 4), key=lambda k: -abs(k[0])):
            lay(base, az, el, lie_, 46*size, 9*size, .4, .1, l.LOCK, 2.6, .1)
        cord(spline([(-20, 110, -84, 44), (0, 70, -94, 46), (16, 30, -84, 34)], 5), 22)
        for q in (-1, 1):  # a soft brow and full cheeks, no ears: the hair covers them
            oval((q*25, 153, 62), (30, 12, 20), 14)
            oval((q*34, 62, 52), (20, 24, 20), 18)
            oval((q*12.5, 131, 79), (8, 13, 7), 8)
            cord(spline([(q*6, 128, 88, 4), (q*16, 142, 86, 4), (q*34, 148, 77, 4), (q*54, 139, 58, 3)], 4), 9)
            for az, el, lie_ in ((74, 2, 160), (82, -12, 165), (92, 6, 150), (96, -16, 160), (84, -28, 170)):
                lay(base, q*az, el, q*lie_, 46, 11, .3, .25, l.LOCK, 3, .1)
        for az, el in ((-98, 24), (-74, 42), (-46, 58), (-24, 66), (24, 66), (46, 58), (74, 42), (98, 24)):
            keep.append((az, el, l.cast_out(az, el)))
    v, f = l.youth(over, -2.2, 1.22, .94, .8, .86, 9000)
    t = ease((v[:, 2]+10)/30)
    v[:, 0] *= 1-t*(1-np.interp(v[:, 1], [0, 24, 60, 96], [.95, .92, .94, 1.]))  # an oval face
    # the hair in the wind, and the leaves
    s.reset([-170, 20, -180], [270, 300, 170], 3.2)
    for rows in ([(40, 160, -44, 26), (96, 166, -40, 29), (146, 144, -36, 29), (196, 148, -30, 26), (236, 156, -26, 12)], [(40, 122, -46, 28), (96, 124, -42, 31), (146, 104, -36, 30), (196, 108, -30, 27), (244, 120, -26, 13)], [(40, 92, -46, 22), (92, 84, -42, 25), (138, 66, -38, 23), (182, 70, -32, 18), (222, 84, -28, 8)]):
        cord(spline(rows, 6), 14)
    for y0 in (172, 154, 138, 122, 106, 90):
        crease(None, [(60, y0, -14, 4), (100, y0+3, -11, 5), (146, y0-19, -8, 5), (196, y0-13, -4, 5), (236, y0-4, -8, 4)], -7)
    for az, el, hit in keep:
        if hit is None:
            continue
        p, n_ = hit
        q = np.sign(az)
        out = np.array([np.sin(np.radians(az)), 0, np.cos(np.radians(az))])
        for turn, size in ((.75, 1.), (-.1, .9)):
            way = unit(np.array([0, 1, 0])*(1-.35*turn)+np.cross([0, 1, 0], out)*-q*turn+out*.35)
            leaf(p+n_*2, p+n_*4+way*50*size, 13*size, out+np.array([0, .2, 0]), 2.5)
    return [put((q_*[.86, .87, .86], f_), 1, (2, 1526, 14), -2, 1, 0) for q_, f_ in ((v, f), mesh(3600))]


# ---- the two physicians ----
MAN = l.Frame([(0, 0, 0, 0, 0), (700, 0, 0, 0, 0), (1080, 0, 0, -4, 0), (1290, 0, -6, -6, 1), (1420, 0, -16, -4, 1), (1520, 0, -4, 0, 0)])


def physician(right, left, hands, limit=8500):
    """A bare chest with both arms. right, left: lines of the two arms from the shoulder to above the wrist; hands: what paw() takes."""
    s.reset([-370, 740, -200], [370, 1590, 330], 4.6)
    l.torso(MAN, [(880, 158, 108, 0), (980, 150, 104, 0), (1060, 146, 102, 2), (1140, 150, 106, 4), (1220, 164, 114, 4), (1290, 176, 116, 2), (1350, 176, 104, 0), (1400, 146, 82, -4), (1440, 100, 62, -6), (1470, 62, 52, -4)], 10)
    cord(spline([(0, 1430, -14, 62), (0, 1480, -6, 52), (0, 1550, 4, 49)], 5), 24)
    l.man(MAN, 1404, 1104, 1.5)
    for q in (-1, 1):
        cord(spline([MAN(q*10, 1434, 56, 8), (q*26, 1484, 26, 10), (q*42, 1550, -4, 11)], 5), 12)
    for side, arm in ((-1, right), (1, left)):
        p = np.array(arm, float)
        p[1:5, 3] *= .88
        limb([tuple(q) for q in p], 22)
        for k, (i, r, d) in enumerate(((1, .74, 14), (2, .74, 12))):  # the swelling of the upper arm
            limb([(*(p[i-1][:3]*.5+p[i][:3]*.5+[side*d, 6, 4]), p[i][3]*r), (*(p[i][:3]+[side*d, 0, 6]), p[i][3]*r), (*(p[i][:3]*.35+p[i+1][:3]*.65+[side*d*.6, 0, 2]), p[i][3]*.42)], 16)
    for h in hands:
        paw(*h)
    return mesh(limit)


def hip_body():
    """Hippocrates holds the edge of the tablet with his right hand and lays the left one on it."""
    return physician([(-164, 1392, -6, 62), (-214, 1330, 0, 56), (-240, 1220, 10, 47), (-252, 1120, 24, 40), (-250, 1076, 40, 41), (-222, 1030, 96, 40), (-176, 986, 150, 33), (-150, 966, 176, 28)],
                     [(164, 1392, -6, 62), (214, 1330, 4, 56), (238, 1230, 16, 47), (246, 1142, 40, 41), (236, 1106, 66, 41), (176, 1092, 130, 40), (108, 1088, 176, 32), (78, 1086, 190, 28)],
                     [((-86, 926, 212), (.84, -.46, .26), (.2, .1, -.97), 1.14, True, 'hold'), ((6, 1078, 212), (-.97, -.14, .12), (-.1, -.5, -.86), 1.14, False, 'flat')])


def gal_body():
    """Galen carries the open book on his left hand and holds its upper leaf with the right one."""
    return physician([(-164, 1392, -6, 62), (-212, 1330, 4, 56), (-232, 1230, 20, 47), (-236, 1150, 46, 41), (-226, 1116, 72, 41), (-168, 1100, 136, 40), (-106, 1094, 184, 32), (-78, 1092, 200, 28)],
                     [(164, 1392, -6, 62), (224, 1330, -2, 56), (270, 1222, 6, 47), (300, 1110, 20, 40), (306, 1064, 38, 41), (300, 990, 96, 40), (272, 920, 142, 33), (256, 892, 158, 28)],
                     [((-6, 1086, 224), (.96, -.1, .2), (.1, -.6, -.78), 1.14, True, 'hold'), ((212, 846, 178), (-.84, -.36, .4), (-.3, .86, -.2), 1.14, False, 'hold')])


def cloak(flip):
    """The cloak of a physician, as Galen wears it: round the hips, one leg bent and bare from the thigh, a broad fold from the far hip over the
    thigh to the ground, one end over his left shoulder, the rest behind him. flip: as Hippocrates has it, the legs the other way round."""
    u = -1 if flip else 1
    X = lambda rows: [(u*q[0], *q[1:]) for q in rows]
    s.reset([-370, -4, -230], [370, 1120, 300], 5.6)
    tower([(0, u*14, -40, 196, 112, 0), (200, u*12, -36, 190, 100, 0), (420, u*10, -24, 188, 98, 0), (640, u*6, -10, 186, 108, 0), (820, 0, 0, 182, 122, 0), (940, 0, 2, 170, 122, 0), (1010, 0, 2, 158, 114, 0)], 10)
    # the standing leg under the cloth, the bent one bare
    limb(X([(88, 880, 10, 100), (98, 640, 34, 80), (102, 480, 46, 66), (96, 280, 20, 60), (84, 60, 0, 52)]), 40)
    limb(X([(-88, 880, 24, 102), (-116, 740, 78, 92), (-138, 610, 128, 74), (-144, 540, 146, 64), (-150, 490, 142, 58), (-166, 400, 108, 60), (-184, 300, 78, 54), (-200, 170, 50, 38), (-206, 70, 40, 36)]), 20)
    oval((-u*146, 524, 186), (32, 38, 24), 20)  # the knee
    for dx, r in ((-26, 20), (24, 18)):
        limb(X([(-150+dx, 470, 142, r*.8), (-170+dx, 360, 96, r*1.3), (-188+dx*.6, 240, 62, r*.7)]), 16)
    for dx in (-22, 22):
        crease(None, [(-u*(146+dx), 556, 184, 8), (-u*(146+dx*1.5), 520, 176, 9), (-u*(148+dx), 482, 178, 8)], -6)
    # the roll round the hips
    sash([X([(-176, 1006, -20, 26), (-150, 1000, 64, 32), (-80, 984, 118, 36), (0, 960, 134, 36), (80, 966, 116, 34), (150, 990, 60, 32), (178, 1004, -20, 26)]),
          X([(-180, 956, -20, 24), (-154, 946, 70, 30), (-80, 926, 124, 32), (0, 906, 138, 30), (90, 924, 112, 28), (160, 950, 50, 24)])], 12)
    for rows, high in ((X([(-150, 980, 8), (-90, 958, 10), (-20, 934, 10), (60, 944, 10), (136, 972, 8)]), -24), (X([(-140, 1020, 7), (-70, 1000, 9), (10, 982, 9), (100, 996, 8)]), -14)):
        up_front(rows, high)
    # the edge over the thigh: the cloth is drawn from the far hip across it and falls between the legs
    for k, (rows, high) in enumerate((([(-180, 800, 13), (-130, 752, 16), (-80, 738, 17), (-44, 700, 17), (-26, 600, 16), (-22, 420, 16), (-28, 220, 17), (-30, 50, 19)], 40), ([(-182, 860, 11), (-110, 816, 14), (-40, 772, 15), (-2, 680, 15), (6, 480, 15), (2, 50, 18)], 26), ([(-176, 910, 9), (-90, 868, 12), (-10, 820, 14), (28, 700, 14), (36, 480, 15), (32, 50, 18)], 24))):
        up_front(X(rows), high)
        up_front(X([(x+(-16 if k == 0 else -14), y-12, r*.74) for x, y, r in rows[1:]]), -high*.9)
    for i, (x0, x1, x2) in enumerate(((56, 66, 62), (78, 86, 84), (100, 108, 108), (122, 130, 132), (144, 152, 156), (164, 174, 180))):
        up_front(X([(x0, 880, 9), (x1, 520, 12), (x2, 30, 16)]), 22 if i % 2 else -24)
    x, y, z = np.ix_(*s.coord)
    w_ = u*x
    bare = np.clip((-30-w_)/16, 0, 1)*np.clip((740-y)/24, 0, 1)  # no cloth in front of the bent leg
    leg = np.full(s.field.shape, 9e2, 'f')
    hem = np.interp(w_, [-370, -60, -20, 40, 100, 160, 200, 370], [30, 30, 26, 16, 40, 52, 30, 30])+6*np.sin(x/8.)
    low = np.where(w_ < -48, -1e3, hem-y)
    s.field = np.maximum(s.field-12*np.exp(-((y-hem)/28)**2)*(w_ > -48), low).astype('f')
    del bare, leg
    return mesh(7800)


def shoulder(flip):
    """What hangs from the shoulders: an end over his left one, in front to the roll, and all the rest behind, its corner turned out."""
    u = -1 if flip else 1
    s.reset([-436, -4, -230], [436, 1520, 270], 6)
    tower([(0, 0, -128, 250, 80, 0), (300, 0, -128, 246, 76, 0), (700, 0, -128, 236, 78, 0), (1000, 0, -126, 220, 78, 0), (1280, 0, -124, 206, 72, 0), (1400, 0, -120, 170, 62, 0), (1440, 0, -116, 130, 50, 0)], 12)
    # over the left shoulder, which both have at the viewer's right
    if flip:
        sash([[(88, 1446, -40, 30), (92, 1440, 20, 32), (76, 1370, 92, 32), (40, 1250, 132, 30), (-4, 1130, 138, 30), (-56, 1020, 128, 26)], [(130, 1440, -40, 32), (138, 1428, 20, 34), (124, 1350, 88, 34), (92, 1230, 126, 32), (50, 1110, 138, 30), (0, 1010, 138, 24)],
              [(172, 1424, -40, 34), (186, 1406, 10, 36), (176, 1330, 72, 36), (150, 1220, 108, 34), (112, 1110, 124, 30), (70, 1010, 132, 22)]], 10)
        for rows in ([(110, 1420, 8), (96, 1340, 10), (62, 1230, 10), (16, 1110, 9)], [(158, 1400, 8), (148, 1320, 10), (118, 1210, 10), (78, 1100, 9)]):
            up_front(rows, -24)
    else:
        sash([[(118, 1452, -60, 26), (150, 1446, -20, 27), (186, 1420, -16, 30), (226, 1370, -36, 34), (252, 1270, -56, 36), (262, 1140, -66, 34)], [(150, 1456, -70, 28), (196, 1428, -56, 32), (244, 1370, -66, 36), (276, 1250, -76, 38), (290, 1120, -80, 34)]], 14)
        sash([[(-150, 1430, -50, 30), (-190, 1400, -30, 34), (-216, 1300, -44, 34), (-226, 1180, -60, 30)]], 12)
    # the outer fall: long tubes, the outermost swings out over the elbow
    o = -1 if flip else 1
    for x0, x1, x2, z0, z1, r in ((206, 276, 290, -70, -46, 36), (238, 330, 388, -90, -74, 38), (170, 216, 220, -50, -24, 28), (222, 304, 340, -80, -84, 36)):
        cord(spline([(o*x0, 1330, z0-10, r*.8), (o*(x0*.4+x1*.6), 1120, z0, r), (o*x1, 820, z1-10, r), (o*(x1*.7+x2*.3), 500, z1, r*1.05), (o*x2, 220, z1, r), (o*x2, 70, z1, r*.8)], 6), 12)
    for x, x2 in ((230, 252), (280, 322), (188, 190), (312, 364)):
        up_front([(o*x, 1100, 9), (o*(x+14), 760, 12), (o*x2, 200, 14)], -28)
    for x0, r in ((206, 24), (236, 20)):  # and the plain side
        cord(spline([(-o*x0*.96, 1280, -96, r), (-o*x0, 900, -86, r*1.1), (-o*x0*1.04, 480, -84, r*1.2), (-o*x0*1.06, 30, -84, r*1.2)], 6), 12)
    x, y, z = np.ix_(*s.coord)
    hem = np.interp(o*x, [-436, -200, 150, 200, 236, 250, 292, 306, 346, 360, 436], [0, 0, 10, 24, 70, 150, 176, 290, 312, 420, 470])+5*np.sin(x/9.)
    s.field = np.maximum(s.field, hem-y).astype('f')
    return mesh(5600)


def board(mid, half, lean, thick=16):
    """A flat tablet with sharp edges. lean: turned about the axis out of the wall, tipped back, turned to the side, in degrees."""
    o, b, t = np.radians(lean)
    R = np.array([[np.cos(t), 0, np.sin(t)], [0, 1, 0], [-np.sin(t), 0, np.cos(t)]])@np.array([[1, 0, 0], [0, np.cos(b), -np.sin(b)], [0, np.sin(b), np.cos(b)]])@np.array([[np.cos(o), -np.sin(o), 0], [np.sin(o), np.cos(o), 0], [0, 0, 1]])
    box_ = np.array([(x, y, z) for z in (-thick, thick) for y in (-half[1], half[1]) for x in (-half[0], half[0])], float)
    f = np.array([(4, 5, 7), (4, 7, 6), (1, 0, 2), (1, 2, 3), (0, 4, 6), (0, 6, 2), (5, 1, 3), (5, 3, 7), (6, 7, 3), (6, 3, 2), (0, 1, 5), (0, 5, 4)])
    v = box_[f].reshape(-1, 3)@R.T+np.array(mid, float)
    return v, np.arange(36).reshape(-1, 3)


def hip_book():
    return [board((58, 876, 238), (128, 176), (-4, -6, 2), 14)]


def gal_book():
    """An open book: the page before us, the upper leaf bends over towards him."""
    page = board((116, 938, 244), (120, 134), (3, -8, -4), 15)
    rows = []
    for t in np.linspace(0, 1, 9):
        rows.append([(-10+u*252, 1066+14*np.sin(t*np.pi*.6)+8*u, 250-t*92+6*u) for u in np.linspace(0, 1, 4)])
    return [page, a.leaf(np.array(rows, float), 15)]


def hip_feet():
    return foot((204, 0, 40), 14, True, 1.02)+foot((-82, 0, 0), -12, False, 1.02)


def gal_feet():
    return foot((-206, 0, 40), -14, False, 1.02)+foot((82, 0, 0), 12, True, 1.02)


def hip_head():
    """An old man: short flat curls, a full short beard, a furrowed brow."""
    def over():
        for y, high in ((160, -3.6), (172, -3.2)):
            crease(None, [(-44, y-6, 74, 3), (-22, y+1, 88, 3.4), (0, y-1, 92, 3.4), (22, y+1, 88, 3.4), (44, y-6, 74, 3)], high)
        for q in (-1, 1):
            crease(None, [(q*5, 136, 94, 3), (q*7, 148, 92, 3.2), (q*11, 158, 90, 3)], -4)
        l.beard(5, 11, lambda o, t: 6+o*.1 if o < 30 else 9-(o-30)*.5, 20, 5.6, .3, 9, l.CURL, 1.2, tip=.35)
        base = s.field.copy()
        for q in (-1, 1):
            for i, (x_, y_, lie_) in enumerate(((6, 75, 26), (15, 73, 42), (24, 67, 46), (31, 57, 30))):
                z_ = (90, 88, 82, 75)[i]
                lay(base, q*np.degrees(np.arctan2(x_, z_+6)), np.degrees(np.arctan2(y_-118, np.hypot(x_, z_+6))), q*lie_, 15, 4.6, 0, .25, l.LOCK, 1.5, .2)
        line = ([0, 30, 48, 60, 72, 86, 100, 124, 150, 180], [56, 54, 42, 18, 6, 0, -28, -42, -52, -56])
        base = l.scalp(line, 9)
        low = lambda az: float(np.interp(abs(az), *line))
        for az, el, lie_, size in sorted(l.seats(lambda az: low(az)-1, 18, lambda az, el: 46*np.sin(az*.1+el*.3), 1., 86, 3), key=lambda k: k[1]):
            lay(base, az, el, lie_, 30*size, 8.8*size, (2.6 if (int(az/14)+int(el/14)) % 2 else -2.6), .25, l.CURL, 1.9, .3)
        for q in (-1, 1):
            l.ear(q, 77, 112, -6, .9)
    return [put(l.neckless(sage(over, .35)), .875, (-6, 1512, 16), -4, 7, 0)]


def gal_head():
    """Younger, with thick hair combed aside over the brow and a beard that ends in two soft points."""
    def over():
        for q in (-1, 1):
            crease(None, [(q*5.5, 137, 94, 3), (q*7.5, 149, 92, 3.2), (q*12, 160, 90, 3)], -4)
        l.beard(5, 11.5, lambda o, t: 10 if o < 12 else -o*.3, 24, 5.8, .25, 10, l.LOCK, 1.35, 5, tip=.3)
        base = s.field.copy()
        for q in (-1, 1):
            for i, (x_, y_, lie_) in enumerate(((6, 75, 30), (15, 73, 46), (24, 67, 44), (31, 57, 26))):
                z_ = (90, 88, 82, 75)[i]
                lay(base, q*np.degrees(np.arctan2(x_, z_+6)), np.degrees(np.arctan2(y_-118, np.hypot(x_, z_+6))), q*lie_, 16, 4.6, 0, .25, l.LOCK, 1.5, .2)
        line = ([0, 30, 48, 60, 72, 86, 100, 124, 150, 180], [50, 46, 36, 18, 4, -4, -30, -44, -54, -56])
        base = l.scalp(line, 12)
        low = lambda az: float(np.interp(abs(az), *line))
        for az, el, lie_, size in sorted(l.seats(lambda az: low(az)+2, 19, lambda az, el: (1 if az > -10 else -1)*(70 if abs(az) < 46 and el < 74 else 30), 1., 86, 9), key=lambda k: k[1]):
            lay(base, az, el, lie_, 38*size, 9.6*size, (1.4 if int(el/13) % 2 else -1.1), .25, l.LOCK, 2.2, .2)
        for q in (-1, 1):
            l.ear(q, 78, 112, -6, .88)
    return [put(l.neckless(sage(over, .1)), .875, (6, 1512, 16), 4, 5, 0)]


def sage(over, knit):
    return l.sage((15, 3., 1.5), knit, 1.02, over, .8)


PARTS = {'lad-body': lambda: [lad_body()], 'lad-dress': lambda: [lad_dress()], 'lad-belt': lambda: [lad_belt()], 'lad-staff': lambda: [lad_staff()], 'lad-tree': lambda: [lad_tree()], 'lad-branch': lambda: [lad_branch()], 'lad-feet': lad_feet, 'lad-head': lad_head,
         'hip-body': lambda: [hip_body()], 'hip-cloth': lambda: [cloak(True)], 'hip-back': lambda: [shoulder(True)], 'hip-book': hip_book, 'hip-feet': hip_feet, 'hip-head': hip_head,
         'gal-body': lambda: [gal_body()], 'gal-cloth': lambda: [cloak(False)], 'gal-back': lambda: [shoulder(False)], 'gal-book': gal_book, 'gal-feet': gal_feet, 'gal-head': gal_head}


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    v, f = m.closed(*s.join(PARTS[name]()))
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), v.min(0).round(), v.max(0).round(), flush=True)


NEAR = {'lad': {'body': 7200, 'dress': 8200, 'belt': 3400, 'staff': 1900, 'tree': 3600, 'branch': 1400, 'feet': 1900}, 'hip': {'body': 6000, 'cloth': 6400, 'back': 3600, 'feet': 1900}, 'gal': {'body': 6000, 'cloth': 6400, 'back': 3600, 'feet': 1900}}
FAR = {'body': 300, 'dress': 300, 'belt': 120, 'staff': 70, 'tree': 190, 'branch': 50, 'feet': 60, 'head': 190, 'cloth': 230, 'back': 120}
MASS = {'body': 64, 'dress': 50, 'belt': 24, 'staff': 16, 'tree': 40, 'branch': 8, 'feet': 12, 'head': 34, 'cloth': 40, 'back': 24}
HEAD = 8600


def write():
    """The group in mm from the middle of its plinth at the wall, turned to look down the Rua de Sao Joao side: +X into the house, +Z to the viewer's right."""
    def turned(fig, parts):
        v, f = s.join(parts)
        v = v*PLACE[fig][0]*[1, 1, DEEP[fig]]+np.array(PLACE[fig][1])
        return np.stack([-v[:, 2], v[:, 1], v[:, 0]], 1), f
    data, whole = [], {fig: [(n[4:], *(np.load(KEEP/(n+'.npz'))[q] for q in 'vf')) for n in PARTS if n.startswith(fig)] for fig in PLACE}
    for fig, own in whole.items():
        data.append((fig, turned(fig, [l.plain(v.astype(float), f.astype(int), NEAR[fig].get(n, 10**9)) for n, v, f in own if n != 'head'])))
    for fig, own in whole.items():
        data.append((fig+'Head', turned(fig, [l.plain(v.astype(float), f.astype(int), HEAD) for n, v, f in own if n == 'head'])))
    for name, share in (('far', FAR), ('mass', MASS)):
        data.append((name, s.join([turned(fig, [l.plain(v.astype(float), f.astype(int), share.get(n, 10**9)) for n, v, f in own]) for fig, own in whole.items()])))
    text = '// Generated by scripts/town/medicine-group.py. The group of Medicine, Leopoldo de Almeida, 1955-56; mm from the middle of its plinth at the wall.\nexport const medicineCast = [\n'
    for name, (v, f) in data:
        assert len(f) <= 32767 and len(v) <= 32767 and np.isfinite(v).all(), (name, len(f), len(v))
        print(name, len(f), v.min(0).round(), v.max(0).round())
        np.savez(KEEP/('_'+name+'.npz'), v=v, f=f)
        text += f"  /* {name} */ '{s.pack(v, f)}',\n"
    Path('lib/town/monuments/medicineCast.ts').write_text(text+'] as const;\n', encoding='utf-8', newline='\n')


if __name__ == '__main__':
    for q in sys.argv[1:]:
        for n in PARTS:
            if n == q or n.startswith(q+'-'):
                make(n)
    if 'write' in sys.argv:
        write()
