"""Saint Sebastian and Saint Roch in the little temple on the arch of honour of the aqueduct (1570), in mm from the soles, +Z out of the niche,
+X to the viewer's right. Run python scripts/town/aqueduct-saints.py sebastian roch write

Read off the photographs of 2011, 2012, 2024 and 2025 on Wikimedia Commons, whose cameras were worked out together with the temple.
See dossiers/aqueduct-saints.md. Where weather and plants hide the form it is made sense of simply.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

n_ = import_module('sofia-saints')
c = n_.c
e, m, w, s, a = c.e, c.m, c.w, c.s, c.a
oval, cord, spline, unit, crease, wrap, mesh, head, put = c.oval, c.cord, c.spline, c.unit, c.crease, c.wrap, c.mesh, c.head, c.put
front = n_.front
KEEP = Path('output/aqueduct-saints')
w.KEEP = KEEP
IT = lambda *q: q


def crop(part):
    """The head with its own neck drawn in, so that it stays inside that of the body."""
    v, f = part[0].copy(), part[1]
    k = .62*m.ease((-4-v[:, 1])/34)*m.ease((70-np.hypot(v[:, 0], v[:, 2]+21))/26)
    v[:, 0] *= 1-k
    v[:, 2] = (v[:, 2]+21)*(1-k)-21-14*k
    v[:, 1] *= 1-k*.9
    return v, f


# ---- to the south: Sebastian, one arm bound up to the tree, the other behind his back ----
def nude():
    """His weight is on the left leg, the hip thrown out above it; the chest is broad, the ribs show."""
    s.reset([-370, -4, -240], [460, 1560, 250], 6)
    s.section([(742, 4, 4, 150, 98), (800, 6, 4, 166, 108), (860, 8, 2, 164, 110), (930, 8, 2, 150, 102), (1000, 6, 6, 138, 94), (1060, 4, 12, 132, 94), (1140, 2, 20, 138, 103), (1220, 0, 24, 150, 112),
               (1300, -2, 24, 158, 112), (1370, -2, 18, 149, 97), (1420, 0, 10, 116, 75), (1456, 2, 4, 74, 58)], 1, 14)
    cord(spline([(2, 1430, -6, 62), (4, 1478, 8, 55), (10, 1540, 26, 53)], 5), 24)
    for q in (-1, 1):
        oval((q*67-2, 1318+q*6, 96), (74, 56, 34), 32)
        oval((q*118-2, 1300+q*6, 34), (46, 74, 60), 40)
        cord(spline([(4+q*6, 1462, -8, 44), (q*70, 1454, -18, 52), (q*140, 1420+q*8, -12, 56)], 5), 34)
        cord(spline([(q*12, 1420, 70, 7), (q*66, 1432, 66, 9), (q*128, 1444, 36, 9)], 5), 16)
    # his right arm goes down and behind him, the left one out to the side and up to the branch
    cord(spline([(-136, 1400, -8, 54), (-174, 1318, -16, 51), (-208, 1206, -34, 45), (-246, 1104, -56, 37)], 6), 24)
    cord(spline([(-246, 1104, -56, 37), (-216, 1074, -106, 40), (-170, 1054, -150, 34), (-122, 1044, -176, 26)], 6), 14)
    cord(spline([(150, 1416, 0, 52), (226, 1400, 42, 44), (308, 1382, 80, 38), (376, 1374, 100, 33)], 6), 24)
    oval((-250, 1098, -66), (24, 26, 24), 14)
    oval((380, 1371, 97), (23, 23, 23), 14)
    # thighs and knees
    cord(spline([(-82, 850, 2, 90), (-82, 740, 10, 82), (-76, 610, 20, 66), (-70, 500, 22, 51)], 6), 26)
    cord(spline([(90, 850, 6, 93), (98, 740, 34, 84), (92, 606, 56, 67), (84, 494, 62, 52)], 6), 26)
    for x, y, z in ((-70, 482, 46), (82, 476, 88)):
        oval((x, y, z), (38, 44, 32), 22)
    cord(spline([(-70, 478, 14, 49), (-80, 390, -14, 52), (-90, 290, -36, 43), (-96, 160, -46, 28), (-98, 84, -50, 31)], 6), 16)
    cord(spline([(-70, 462, 38, 31), (-82, 310, 4, 26), (-96, 120, -32, 21)], 5), 18)
    cord(spline([(82, 474, 56, 50), (102, 388, 28, 53), (118, 292, 8, 44), (134, 160, 2, 29), (140, 78, 0, 32)], 6), 16)
    cord(spline([(82, 458, 82, 31), (106, 306, 50, 27), (134, 114, 16, 21)], 5), 18)
    oval((-98, 66, -54), (31, 40, 36), 12)
    oval((141, 62, -4), (32, 40, 36), 12)
    # the middle line, the arch of the ribs and the ribs themselves, three pairs of cushions on the belly
    crease(None, [front(0, 1396, 16), front(-1, 1330, 16), front(0, 1272, 18)], -12)
    crease(None, [front(1, 1246, 20), front(3, 1130, 20), front(5, 1030, 20), front(6, 940, 18)], -8)
    for q in (-1, 1):
        crease(None, [front(q*14, 1272, 16), front(q*70, 1262, 18), front(q*122, 1284, 18)], -12)
        crease(None, [front(q*10, 1244, 14), front(q*52, 1196, 17), front(q*92, 1120, 19), front(q*112, 1056, 18)], -14)
        for i, y in enumerate((1232, 1196, 1158)):
            crease(None, [front(q*(66+i*12), y-12, 9), front(q*(104+i*5), y+2, 11), front(q*(140-i*4), y+22, 10)], -7)
        for y in (1160, 1088):
            crease(None, [front(3+q*6, y, 19), front(4+q*34, y+3, 19), front(4+q*62, y+5, 18)], -5)
    oval(front(4, 1062, lift=2), (7, 9, 8), 8, True)
    for x, z, q in ((-70, 48, -1), (83, 90, 1)):  # kneecaps, the hollows beside them, the long muscle over them
        oval((x, 486, z+12), (25, 30, 20), 10)
        for u in (-1, 1):
            crease(None, [(x+u*30, 530, z+20, 10), (x+u*33, 488, z+18, 11), (x+u*24, 446, z+14, 10)], -7)
            cord(spline([(x+u*34+q*6, 700, z-2, 34), (x+u*30+q*3, 600, z+2, 30), (x+u*24, 536, z+4, 18)], 4), 22)
    for x, y in ((-46, 1336), (62, 1260), (-34, 1150)):  # where the arrows stood
        oval(front(x, y, lift=-2), (7, 7, 14), 3, True)
    return mesh(7600)


def loins():
    """A cloth drawn round the hips to a knot at the left one: folds run from there like a fan."""
    s.reset([-270, 640, -190], [330, 1120, 240], 5)
    rows = [(690, 2, 12, 196, 136), (760, 4, 10, 195, 134), (830, 6, 6, 190, 130), (900, 8, 4, 178, 124), (970, 6, 8, 157, 110), (1070, 4, 12, 143, 99)]
    wrap(rows, hem=m.smooth([(-180, 740), (-120, 738), (-84, 742), (-50, 744), (-22, 716), (4, 690), (24, 708), (48, 764), (70, 824), (92, 850), (130, 800), (180, 740)]),
         top=m.smooth([(-180, 1050), (-100, 1034), (-50, 1022), (0, 1018), (40, 1028), (80, 1046), (120, 1054), (180, 1050)]), k=5)
    on = lambda ang, y, r, lift=0.: (float(np.interp(y, [q[0] for q in rows], [q[1]+(q[3]+lift)*np.sin(np.radians(ang)) for q in rows])), y, float(np.interp(y, [q[0] for q in rows], [q[2]+(q[4]+lift)*np.cos(np.radians(ang)) for q in rows])), r)
    fan = lambda pts, r0=10, r1=17: [on(g, y, r0+(r1-r0)*np.sin(np.pi*i/(len(pts)-1))) for i, (g, y) in enumerate(pts)]
    for pts, high in (([(74, 1000), (40, 974), (0, 962), (-44, 972), (-90, 990)], 11), ([(74, 984), (42, 938), (4, 912), (-40, 916), (-88, 940)], -15), ([(74, 974), (44, 908), (8, 868), (-34, 862), (-84, 886)], 13), ([(74, 962), (46, 876), (12, 818), (-28, 800), (-76, 826)], -15),
                      ([(74, 952), (50, 858), (18, 782), (-12, 752), (-52, 764)], 13), ([(76, 944), (56, 868), (28, 790), (4, 736)], -12)):
        crease(None, spline(fan(pts), 5), high)
    cord([on(g, y+6, 9, -2) for g, y in zip(range(-176, 181, 16), m.smooth([(-180, 740), (-120, 738), (-84, 742), (-50, 744), (-22, 716), (4, 690), (24, 708), (48, 764), (70, 824), (92, 850), (130, 800), (180, 740)])(np.arange(-176, 181, 16.)))], 5)
    cord([on(g, y-7, 10, -3) for g, y in zip(range(-176, 181, 16), m.smooth([(-180, 1050), (-100, 1034), (-50, 1022), (0, 1018), (40, 1028), (80, 1046), (120, 1054), (180, 1050)])(np.arange(-176, 181, 16.)))], 6)
    return mesh(3000)


def knot():
    """A turned loop of cloth, its two ends."""
    s.reset([50, 880, -60], [310, 1140, 190], 4.5)
    cord(spline([(112, 1022, 92, 24), (164, 1060, 96, 33), (214, 1068, 84, 34), (228, 1030, 74, 30), (180, 1008, 88, 27), (124, 1012, 92, 20)], 6), 9)
    oval((140, 1014, 84), (40, 34, 34), 14)
    crease(None, [(150, 1074, 130, 8), (192, 1060, 120, 10), (228, 1042, 104, 9)], -13)
    crease(None, [(138, 1048, 130, 7), (172, 1038, 124, 9), (212, 1022, 106, 8)], -11)
    return mesh(900)


def tree():
    """The trunk stands behind his left side; a lopped branch beside his head, another carries the hand."""
    s.reset([60, -4, -260], [440, 1740, 110], 6.5)
    cord(spline([(204, -6, -130, 74), (196, 160, -132, 60), (206, 420, -136, 54), (194, 720, -134, 52), (206, 1020, -134, 50), (204, 1300, -130, 48), (214, 1490, -120, 44), (240, 1620, -104, 38)], 6), 12)
    cord(spline([(222, 1540, -112, 38), (190, 1600, -84, 34), (152, 1640, -60, 30)], 5), 14)  # the lopped branch
    cord(spline([(232, 1580, -106, 38), (290, 1626, -66, 33), (344, 1668, -36, 27), (372, 1700, -22, 20)], 5), 14)
    for o, x0 in ((-60, .2), (-20, .9), (22, 1.7), (60, 2.4)):
        q = np.radians(o)
        cord(spline([(204+70*np.sin(q), 20, -130+70*np.cos(q), 12), (202+56*np.sin(q+.2), 400, -134+56*np.cos(q+.2), 9), (200+53*np.sin(q-.1), 800, -134+53*np.cos(q-.1), 10), (206+48*np.sin(q+.15), 1250, -130+48*np.cos(q+.15), 8)], 6), 9)
    oval((196, 560, -84), (17, 24, 12), 8)
    return mesh(1500)


def short_beard(long=-20, wide=.66):
    """A close beard: a soft mass on the jaw, waved locks laid on it from the cheeks to two points, the moustache over it."""
    cord(spline([(-60, 84, 30, 7), (-51, 46, 44, 11), (-32, 16, 56, 14), (0, 0, 62, 17), (32, 16, 56, 14), (51, 46, 44, 11), (60, 84, 30, 7)], 5), 16)
    for i, u in enumerate(np.linspace(-1, 1, 11)):
        x_, hi = u*55, 34+50*abs(u)**1.6
        z_ = 84-46*abs(u)**2
        lo = long+44*abs(u)**1.5
        o = i*1.9
        cord(spline([(x_+1.5*np.sin(o), hi, z_-3, 4), (x_*.98+2.6*np.sin(o+2), hi*.62+lo*.38, z_, 7.6), (x_*.86+2.6*np.sin(o+4), hi*.28+lo*.72, z_-3, 8.4), (x_*wide+2*np.sin(o+5), lo, z_-10, 5)], 4), 4)
    for q in (-1, 1):
        cord(spline([(q*2, 73, 89, 3.6), (q*13, 71.5, 86.5, 5), (q*26, 62, 78, 5.4), (q*37, 43, 69, 4)], 4), 4)


def wavy():
    """Hair parted over the brow, that falls in long waves behind the ears to the shoulders; a short beard."""
    def more():
        for q in (-1, 1):
            oval([q*31, 121, 92], [19, 8, 9], 6, True)
            oval([q*32, 121, 64.5], [16, 11.5, 17.5], 2)
            cord([(q*13, 139, 87, 4.6), (q*27, 148, 86, 5.4), (q*45, 145, 74, 4.8), (q*58, 135, 57, 2.6)], 12)
            crease(None, [(q*36, 92, 76, 9), (q*40, 72, 68, 10), (q*38, 54, 62, 8)], -4)  # lean cheeks
        short_beard()
        oval([0, 57.5, 77], [25, 6, 9], 6)  # the lips are shut
        oval([0, 60, -66], [58, 104, 44], 26)
        rng = np.random.default_rng(4)
        for q in (-1, 1):  # from the parting down: the front lock first, each ends lower than the one before
            for i, (x0, y0, z0, x1, z1, x2, z2, low) in enumerate(((4, 236, 46, 72, 26, 62, -14, 34), (5, 242, 26, 82, 4, 62, -30, -22), (5, 244, -4, 85, -20, 60, -44, -58), (4, 242, -34, 76, -48, 46, -66, -74), (3, 236, -60, 50, -76, 20, -80, -80))):
                o = rng.uniform(0, 6.28)
                rows = []
                for t in np.linspace(0, 1, 11):
                    u, d = np.sin(min(1, t*(2.6 if i < 2 else 2.1))*np.pi/2), m.ease((t-.45)/.55)
                    wave = (8 if i else 4)*np.sin(o+t*12)*min(1, t*3)
                    rows.append((q*(x0+(x1-x0)*u+(x2-x1)*d+wave), y0+(low-y0)*t**1.1, z0+(z1-z0)*u+(z2-z1)*d+7*np.cos(o+t*12)*min(1, t*3), (11 if i == 0 else 15)+5*np.sin(np.pi*t)-20*max(0, t-.86)))
                cord(spline(rows, 4), 6)
                for off in (-5, 5):
                    crease(None, [(x_*1.05+q*4, y_, z_+9+off, 3) for x_, y_, z_, r_ in rows[1:-1]], -3.6)
    return head(5600, 'back', None, end=20, more=more)


def sebastian():
    parts = [w.kept('seb-body', nude), loins(), knot(), tree()]
    parts += [m.foot((-100, 10, -24), -20, 1.08), m.foot((146, 10, 30), 16, 1.08)]
    hand_ = np.array([334., 1622, 34])
    d, u = unit(np.array([-.30, .86, -.34])), unit(np.array([-.35, .22, -.9]))
    parts.append(c.bare_arm(tuple(hand_), tuple(d), tuple(u), [(376, 1374, 100, 33), (380, 1428, 92, 36), (370, 1500, 74, 32), (352, 1566, 54, 26)], scale=1.04, limit=1400, pose='rest'))
    parts.append(c.bare_arm((-68, 1036, -186), (.98, -.1, -.1), (.05, .1, -.99), [(-216, 1074, -106, 40), (-170, 1054, -150, 34), (-122, 1044, -176, 27)], scale=1.02, flip=True, limit=900, pose='rest'))
    parts.append(put(crop(c.tall(w.kept('head-sebastian', wavy), 1.08, .95)), 1.05, (10, 1534, 62), 9, -12, 5))
    # the cord that binds the hand to the branch
    for k in (-1, 1):
        mid, x_, z_ = np.array([347, 1588+k*9, 30]), unit(np.array([.96, .2, -.1])), unit(np.array([.1, .1, 1.]))
        parts.append(w.tube([(*(mid+x_*36*np.cos(o)+z_*(-14+52*np.sin(o))), 6.5) for o in np.linspace(0, 2*np.pi, 17)]))
    # the end of the cloth hangs from the knot and turns outwards
    parts.append(w.drape([[(128, 1010, 90), (150, 900, 92), (156, 776, 96), (172, 690, 116)], [(150, 1016, 92), (186, 896, 112), (212, 770, 132), (206, 640, 128)], [(176, 1020, 76), (222, 908, 82), (262, 800, 86), (262, 690, 74)], [(192, 1024, 54), (248, 920, 62), (298, 816, 84), (326, 716, 104)]],
                         thick=15, n=18, k=8, see=IT, seed=11, gains=[1.1, .7, 1.], cap=42))
    v, f = n_.base(-190, 236, -170, 168, 30)
    parts.append((v-[0, 30, 0], f))
    return parts


# ---- to the town: Roch, a pilgrim's cape over his tunic, the sore on his thigh bared; an angel tends it, the dog sits by ----
def gown():
    """The girt tunic, its hem drawn up over the right thigh; the cloak comes down behind him to the ground."""
    s.reset([-330, -4, -240], [330, 1600, 280], 6.5)
    # the bared leg, a little forward, and the one that carries him, half hidden by the cloak
    cord(spline([(-26, 850, 14, 96), (4, 740, 44, 88), (20, 610, 66, 70), (26, 500, 72, 54)], 6), 26)
    cord(spline([(26, 486, 64, 52), (22, 396, 38, 56), (20, 292, 18, 46), (20, 160, 6, 29), (20, 76, 4, 32)], 6), 16)
    cord(spline([(26, 468, 94, 30), (22, 310, 60, 26), (20, 116, 26, 21)], 5), 18)
    oval((26, 488, 88), (28, 32, 22), 12)
    for q in (-1, 1):
        crease(None, [(26+q*32, 530, 92, 10), (26+q*35, 488, 90, 11), (26+q*25, 446, 84, 10)], -7)
    cord(spline([(104, 850, 0, 94), (116, 700, 4, 84), (122, 500, -6, 56), (126, 300, -26, 48), (128, 90, -36, 32)], 6), 20)
    oval((20, 60, 0), (31, 40, 36), 12)
    oval((128, 60, -40), (31, 40, 36), 12)
    rows = [(700, 34, 14, 186, 132), (780, 32, 14, 182, 130), (880, 26, 10, 166, 122), (960, 18, 10, 148, 110), (1020, 12, 12, 140, 104), (1090, 6, 16, 150, 110), (1180, 0, 18, 162, 114), (1280, -6, 14, 166, 108), (1350, -8, 6, 146, 90), (1400, -8, 0, 104, 70), (1440, -8, -4, 72, 58)]
    wrap(rows, m.pleats([(-150, -140), (-104, -92), (-66, -54), (-34, -30), (-8, -12), (16, 6), (38, 24), (62, 46), (92, 80), (136, 128)], lambda q: float(np.interp(q, [700, 850, 1000, 1020, 1060, 1220], [26, 22, 7, 5, 12, 4])), 700, 1300),
         hem=m.smooth([(-180, 716), (-110, 726), (-70, 756), (-40, 800), (-14, 822), (12, 812), (36, 776), (60, 742), (90, 722), (180, 716)]), k=7)
    cord(spline([(-8, 1410, -14, 62), (-12, 1456, 10, 60), (-18, 1500, 34, 57)], 5), 24)
    # the hem turned up over the thigh
    cord(spline([(-116, 752, 100, 10), (-74, 792, 128, 15), (-20, 822, 146, 18), (30, 812, 146, 17), (84, 776, 128, 14), (126, 752, 104, 10)], 6), 9)
    for q in ([(-36, 980, 9), (-42, 900, 14), (-28, 840, 12)], [(20, 985, 9), (24, 900, 14), (14, 842, 12)], [(70, 985, 9), (90, 900, 14), (104, 800, 14)], [(-84, 970, 9), (-112, 880, 14), (-122, 790, 13)]):
        crease(None, [front(x, y, r) for x, y, r in q], -12)
    # the girdle
    cord([(12+x*142, 1020+3*np.sin(3*o), 12+z*106, 11) for o in np.linspace(0, 2*np.pi, 25) for x, z in ((np.sin(o), np.cos(o)),)], 5)
    for x, y in ((-50, 1120), (30, 1130), (80, 1110)):
        crease(None, [front(x, y, 8), front(x*.9, y-44, 12), front(x*.86+4, 1034, 8)], -9)
    return mesh(8200)


CAPE = [(930, 26, -2, 282, 156), (1010, 24, -2, 278, 156), (1110, 16, -2, 264, 150), (1210, 6, -2, 242, 140), (1300, -4, -2, 212, 124), (1370, -8, -2, 164, 100), (1420, -8, -4, 98, 76), (1452, -10, -4, 74, 64)]


def cape():
    """The short cape: open before, it parts from the neck to the hips and lies over both shoulders; the lifted arm pushes it up on his right."""
    s.reset([-350, 880, -230], [340, 1500, 230], 5.5)
    wrap(CAPE, m.pleats([(-158, -150), (-128, -120), (-100, -94), (-76, -66), (38, 30), (62, 50), (88, 76), (116, 106), (146, 138)], lambda q: float(np.interp(q, [940, 1150, 1330], [20, 13, 3])), 940, 1400),
         hem=m.smooth([(-180, 950), (-140, 960), (-110, 1040), (-84, 1150), (-58, 1204), (-34, 1216), (0, 1200), (18, 1040), (30, 968), (52, 990), (80, 1000), (110, 1010), (180, 950)]), span=(15, 337), k=6, hollow=17)
    cord(spline([(-128, 1372, -8, 72), (-196, 1300, 12, 74), (-252, 1226, 32, 76)], 5), 30)  # lifted with the arm
    cord([(-252, 1222, 32, 62), (-330, 1100, 60, 82)], 6, True)
    for g in ([(-96, 1390, 70, 8), (-150, 1310, 84, 13), (-196, 1226, 92, 12)], [(-120, 1380, 50, 8), (-186, 1312, 76, 13), (-246, 1244, 92, 12)]):
        crease(None, g, -12)
    # its two edges and the turned collar
    at_ = lambda g, y, lift: (*(lambda q: (q[1]+(q[3]+lift)*np.sin(np.radians(g)), y, q[2]+(q[4]+lift)*np.cos(np.radians(g))))([y, *[np.interp(y, [r[0] for r in CAPE], [r[i] for r in CAPE]) for i in (1, 2, 3, 4)]]),)
    cord(spline([(*at_(14, 1436, 0), 9), (*at_(15, 1340, 0), 10), (*at_(16, 1220, 0), 10), (*at_(17, 1100, 0), 10), (*at_(20, 1010, 0), 9)], 5), 6)
    cord(spline([(*at_(-22, 1436, 0), 9), (*at_(-24, 1360, 0), 10), (*at_(-28, 1280, 0), 10), (*at_(-36, 1222, 0), 9)], 5), 6)
    cord(spline([(*at_(g, 1434-10*np.cos(np.radians(g)), 5), 15) for g in (20, 60, 110, 180, 250, 300, 332)], 5), 8)
    return mesh(3600)


def scallop(mid, k=1.):
    """A pilgrim's shell sewn on the cape."""
    x, y, z = mid
    s.reset([x-46*k, y-46*k, z-26], [x+46*k, y+46*k, z+26], 2.6)
    oval((x, y, z), (30*k, 28*k, 9), 3)
    for o in np.linspace(-62, 62, 7):
        q = np.radians(o)
        cord([(x+4*np.sin(q), y+24*k, z+5, 3.4), (x+33*k*np.sin(q), y+20*k-46*k*np.cos(q), z+5, 5.6*k)], 2)
    cord([(x-13*k, y+26*k, z+3, 5), (x+13*k, y+26*k, z+3, 5)], 2)
    return mesh(420, 1)


def mantle():
    """The long cloak behind him, down to the ground."""
    s.reset([-280, -4, -270], [330, 1460, 120], 7.5)
    wrap([(0, 50, -44, 214, 142), (300, 46, -44, 210, 140), (700, 36, -40, 204, 136), (1000, 18, -32, 196, 128), (1200, 2, -26, 190, 118), (1340, -6, -20, 158, 96), (1420, -8, -16, 96, 70)],
         m.pleats([(-168, -166), (-142, -140), (-114, -112), (-88, -88), (84, 84), (108, 106), (136, 134), (164, 162)], lambda q: float(np.interp(q, [0, 700, 1100, 1400], [30, 26, 14, 4])), 0, 1420), span=(74, 288), k=8, hollow=24)
    return mesh(1900)


def sleeve(pts, rings, mouth=.74, limit=1500):
    """An arm in its sleeve."""
    g = np.array(pts, float)
    s.reset(list((g[:, :3]-g[:, 3:]).min(0)-26), list((g[:, :3]+g[:, 3:]).max(0)+26), 5)
    n_.limb(pts, rings, 12)(mouth)
    return mesh(limit)


def pilgrim():
    """A balding head over a ring of short hair, a full beard in soft waves."""
    o_ = import_module('se-nova')
    kept = []
    head(400, 'none', more=lambda: kept.append(s.field.copy()))

    def more():
        x, y, z = np.ix_(*s.coord)
        ang = np.arctan2(x, z+14)
        t = m.ease((y-150-10*np.cos(ang)-6*np.cos(3*ang))/16)
        s.field = (s.field*(1-t)+kept[0]*t).astype('f')
        for q in (-1, 1):
            oval([q*31, 121, 92], [19, 8, 9], 6, True)
            oval([q*32, 121, 64.5], [16, 11.5, 17.5], 2)
            cord([(q*13, 138, 88, 4.8), (q*27, 146, 87, 5.6), (q*45, 143, 75, 5), (q*58, 133, 57, 2.6)], 12)
            crease(None, [(q*36, 92, 76, 9), (q*40, 72, 68, 10)], -4)
        cord([(0, 14, 56, 34), (0, -20, 52, 28)], 18)
        oval([0, 2, 52], [50, 34, 30], 16)
        short_beard(-46, .74)
        oval([0, 57.5, 77], [25, 6, 9], 6)  # the lips are shut
    return head(5200, 'crop', None, end=40, more=more)


def lad():
    """A child's round head; smooth hair with curled ends, held by a fillet."""
    def more():
        for u in (-1, 1):
            oval([u*41, 72, 60], [33, 31, 30], 14)
        oval([0, 30, 62], [30, 20, 24], 16)
        oval([0, 168, 62], [58, 44, 29], 24)  # a round forehead, no frown
        for u in (-1, 1):
            oval([u*31, 121, 92], [18, 8, 8], 6, True)
            oval([u*31, 120, 64], [15, 11, 17], 3)
            cord(spline([(u*6, 58, 80, 4), (u*18, 59, 76, 3.6), (u*29, 64, 66, 3)], 3), 4)
        oval([0, 168, -16], [82, 76, 92], 20)
        for o in np.arange(-150, 151, 23.):
            g = np.radians(o)
            lo = np.interp(abs(o), [0, 30, 60, 100, 150], [186, 178, 130, 62, 30])
            cord(spline([(30*np.sin(g), 246, -14+34*np.cos(g), 10), (76*np.sin(g), 210, -14+84*np.cos(g), 13), (86*np.sin(g+.08), (lo+200)/2, -12+96*np.cos(g+.08), 13), (88*np.sin(g-.05), lo, -12+98*np.cos(g-.05), 14), (80*np.sin(g+.12), lo-12, -12+90*np.cos(g+.12), 7)], 4), 5)
        cord(spline([(89*np.sin(g), 196+14*np.cos(g), -14+99*np.cos(g), 6.5) for g in np.linspace(0, 2*np.pi, 21)], 2), 2)
    return head(2200, 'crop', more=more)


def angel():
    """A child in a girt tunic stands at his right side, turned to the sore, and lays a hand by it."""
    body = n_.small([(-262, 470, 30, 84), (-262, 560, 42, 78), (-256, 668, 44, 80), (-250, 744, 42, 46), (-246, 786, 54, 38)],
                    [[(-300, 440, 28, 66), (-306, 262, 44, 48), (-312, 92, 24, 31), (-318, 34, 92, 22)], [(-218, 440, 34, 66), (-204, 262, 60, 48), (-202, 92, 20, 31), (-190, 34, 88, 22)]],
                    [([(-160, 704, 50, 36), (-122, 686, 134, 31), (-74, 720, 178, 24)], (-42, 744, 190), (.84, .5, .05), (.1, .1, -.98), False), ([(-344, 704, 40, 36), (-352, 610, 104, 32), (-290, 590, 172, 24)], (-256, 594, 192), (.92, .1, .3), (-.1, -.3, -.95), True)],
                    (17, (-244, 796, 74), 34, -14, 6), limit=2200)[:-1]
    face = put(crop(w.kept('head-lad', lad)), .9, (-238, 778, 74), 32, -12, 6)
    # a sleeveless tunic, drawn through its girdle; the skirt clings to the leg that is set forward
    s.reset([-430, 130, -110], [-90, 800, 190], 5.5)
    wrap([(160, -262, 28, 128, 100), (280, -262, 30, 122, 100), (400, -262, 32, 106, 92), (470, -262, 36, 92, 86)], m.pleats([(-150, -140), (-112, -98), (-74, -54), (-44, -24), (-18, -2), (52, 34), (84, 62), (118, 102), (150, 142)], lambda q: float(np.interp(q, [160, 470], [28, 8])), 160, 470),
         hem=m.smooth([(-180, 180), (-110, 168), (-60, 176), (-20, 160), (14, 206), (40, 214), (70, 176), (120, 170), (180, 180)]), k=6)
    cord(spline([(-216, 430, 60, 64), (-202, 300, 84, 56), (-200, 210, 74, 44)], 5), 26)
    crease(None, [(-236, 400, 128, 9), (-248, 300, 134, 12), (-250, 196, 128, 12)], -14)
    wrap([(440, -262, 38, 112, 98), (478, -262, 40, 124, 106), (524, -261, 42, 112, 98), (600, -258, 44, 94, 90), (680, -254, 42, 96, 84), (742, -250, 40, 76, 62)], m.pleats([(-140, -130), (-90, -76), (-48, -36), (-14, -8), (20, 14), (56, 42), (100, 84), (146, 136)], lambda q: float(np.interp(q, [450, 540, 740], [13, 12, 3])), 440, 742), k=8)
    for x0, y0 in ((-344, 704), (-160, 704)):  # the short sleeves
        cord([(x0*.8-254*.2, y0+4, 42, 44), (x0, y0-8, 52, 46)], 16)
    dress = mesh(3000)
    wings = [n_.plume((-330, 690, -24), (-392, 850, -34), (-400, 380, -40), (0, 0, 1)), n_.plume((-190, 700, -40), (-140, 850, -74), (-120, 460, -90), (0, 0, 1), 420)]
    return [*body, face, dress, *wings]


def dog():
    """It sits at his left foot and looks up to him."""
    s.reset([90, -6, -60], [340, 440, 260], 4.5)
    cord(spline([(232, 56, 10, 62), (228, 130, 30, 60), (218, 210, 74, 50), (212, 264, 98, 38), (208, 312, 112, 34)], 6), 18)  # the back and the neck
    oval((206, 338, 128), (38, 34, 42), 14)
    cord([(204, 340, 150, 24), (198, 346, 196, 15)], 12)  # the muzzle
    oval((197, 352, 208), (8, 7, 7), 3)
    for q in (-1, 1):
        cord(spline([(206+q*26, 362, 118, 13), (206+q*42, 340, 112, 15), (206+q*46, 302, 116, 9)], 4), 6)  # the ears hang
        cord(spline([(216+q*26, 200, 96, 28), (214+q*26, 110, 116, 19), (212+q*26, 24, 120, 16)], 4), 12)
        oval((212+q*26, 12, 132), (19, 13, 26), 8)
        oval((232+q*46, 64, 46), (30, 52, 56), 16)
        oval((230+q*50, 14, 84), (20, 14, 38), 10)
        oval((204+q*15, 352, 160), (5, 5, 5), 2, True)
    cord(spline([(238, 30, -40, 15), (282, 16, -30, 13), (306, 16, 20, 9)], 5), 10)
    crease(None, [(198, 336, 212, 3), (200, 332, 180, 3), (204, 330, 156, 3)], -5)
    return mesh(2000)


def roch():
    parts = [gown(), mantle(), cape()]
    parts += [m.foot((20, 10, 34), -8, 1.08), m.foot((130, 10, -4), 18, 1.08)]
    parts.append(put(crop(w.kept('head-roch', pilgrim)), 1.2, (-26, 1482, 86), -16, 5, -3))
    # his right arm: lifted under the cape, the forearm rises in a tight sleeve, the hand once held the staff
    parts.append(sleeve([(-150, 1372, -10, 62), (-232, 1262, 22, 62), (-306, 1140, 52, 54), (-318, 1124, 84, 48), (-314, 1180, 104, 48), (-300, 1280, 120, 44), (-288, 1384, 122, 38)], [(.3, -90, 90, 9, 13), (.5, -130, 40, 10, 11), (.62, -150, 20, 8, 12), (.8, -60, 110, 6, 12)], limit=2200))
    parts.append(c.bare_arm((-256, 1458, 134), (.42, .9, .1), (.72, -.4, .56), [(-294, 1310, 120, 32), (-284, 1380, 121, 30), (-277, 1408, 125, 28)], scale=1.06, flip=True, limit=900, pose='rest'))
    # his left arm comes out of the cape and lifts the hem
    parts.append(sleeve([(110, 1340, -8, 52), (170, 1230, -2, 54), (222, 1110, 14, 53), (240, 1030, 36, 51), (236, 960, 74, 45), (220, 904, 104, 39)], [(.34, -90, 80, 11, 13), (.6, -100, 80, 12, 12), (.8, -80, 90, 9, 10)], limit=2000))
    parts.append(c.bare_arm((178, 800, 150), (-.44, -.86, .26), (-.5, -.05, -.86), [(232, 940, 86, 37), (218, 884, 112, 34), (200, 846, 134, 30)], scale=1.04, limit=900))
    # what it holds: the edge of the cloak falls from the hand to the ground
    parts.append(w.drape([[(150, 776, 158), (142, 600, 130), (146, 380, 104), (150, 120, 92)], [(168, 780, 164), (184, 590, 142), (196, 360, 126), (206, 60, 118)], [(188, 786, 158), (224, 590, 112), (242, 350, 84), (258, 20, 70)], [(206, 800, 140), (252, 600, 64), (276, 350, 24), (294, 8, 0)]], thick=16, n=16, k=8, see=IT, seed=5, gains=[.9, 1.1, .8], cap=44))
    for x, y, lift in ((98, 1300, 4), (-98, 1316, 4)):
        q = [np.interp(y, [r[0] for r in CAPE], [r[i] for r in CAPE]) for i in range(5)]
        parts.append(scallop((x, y, q[2]+q[4]*np.sqrt(max(.05, 1-((x-q[1])/q[3])**2))+lift), .9))
    v, f = n_.base(-360, 320, -170, 190, 30)
    parts.append((v-[0, 30, 0], f))
    return parts


def face_only():
    """The child's head without its neck, which is drawn up into the skull."""
    v, f = w.kept('head-lad', lad)[:2]
    k = m.ease((2-v[:, 1])/10)[:, None]
    return v*(1-k)+(v*[.25, 0, .25]+[0, 34, -14])*k, f


def cherub():
    """A child's head between two low wings, one spread outwards, one downwards: the left of each pair in the frame to the town."""
    s.reset([-290, -290, -16], [90, 70, 44], 4)
    for edge, tips in (([(-30, -12, 8, 13), (-76, 36, 10, 15), (-150, 44, 9, 13), (-236, 10, 5, 8)], [(-66, -84), (-100, -96), (-138, -94), (-174, -80), (-206, -56), (-232, -28), (-248, 2)]),
                       ([(14, -44, 8, 13), (48, -76, 10, 15), (48, -152, 9, 13), (10, -240, 5, 8)], [(-52, -118), (-62, -152), (-60, -186), (-46, -216), (-20, -240), (6, -254)])):
        line = np.array(spline(edge, 6))
        for i, (x, y) in enumerate(tips[:-1]):  # the skin under the feathers
            q = line[int((.1+.86*(i+.5)/(len(tips)-1))*(len(line)-1))]
            u, t = (x+tips[i+1][0])/2, (y+tips[i+1][1])/2
            cord(spline([(q[0], q[1], -5, 13), ((q[0]+u)/2, (q[1]+t)/2, -5, 14), (q[0]*.15+u*.85, q[1]*.15+t*.85, -5, 9)], 4), 6)
        for i, (x, y) in enumerate(tips):
            q = line[int((.1+.86*i/(len(tips)-1))*(len(line)-1))]
            cord(spline([(q[0], q[1], 4, 9), ((q[0]+x)/2-4, (q[1]+y)/2, 6, 12), (x, y, 2, 8)], 4), 4)
        cord([tuple(q) for q in line], 5)
    face = put(face_only(), .5, (0, -62, 22), 0, -6, 4)
    v, f = s.simplify((face[0]*.01).astype('f'), face[1].astype('i'), target_count=700, agg=4)
    return [mesh(1000, 1), (v*100., f)]


def mask():
    """A face on the brackets, no more than a hand high."""
    face = put(face_only(), .42, (0, -50, 0), 0, 0, 0)
    v, f = s.simplify((face[0]*.01).astype('f'), face[1].astype('i'), target_count=360, agg=5)
    return [(v*[100., 100., 70.], f)]


FIGURES = {'cherub': cherub, 'mask': mask, 'sebastian': sebastian, 'roch': roch, 'angel': lambda: [*angel(), dog()]}


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    parts = FIGURES[name]()
    print([len(q[1]) for q in parts])
    v, f = m.closed(*s.join(parts))
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), v.min(0).round(), v.max(0).round())


def write():
    """One near mesh for each saint."""
    data = ''
    for name in FIGURES:
        d = np.load(KEEP/(name+'.npz'))
        assert len(d['f']) <= 32767 and len(d['v']) <= 32767 and np.isfinite(d['v']).all(), (name, len(d['f']), len(d['v']))
        data += f"  '{name}': '{s.pack(d['v'], d['f'])}',\n"
    for name, parts, limit in (('sebastian-far', ('sebastian',), 900), ('roch-far', ('roch', 'angel'), 1300)):  # their mass from across the street
        d = [np.load(KEEP/(q+'.npz')) for q in parts]
        v, f = s.join([(q['v'], q['f']) for q in d])
        v, f = s.simplify((v*.01).astype('f'), f.astype('i'), target_count=limit, agg=9)
        data += f"  '{name}': '{s.pack(v*100., f)}',\n"
    Path('lib/town/monuments/aqueductCast.ts').write_text('// Generated by scripts/town/aqueduct-saints.py. Saint Sebastian and Saint Roch, a near mesh each, mm from the soles.\nexport const aqueductCast: Record<string, string> = {\n'+data+'};\n', encoding='utf8')


if __name__ == '__main__':
    for q in sys.argv[1:]:
        if q in FIGURES:
            make(q)
    if 'write' in sys.argv:
        write()
