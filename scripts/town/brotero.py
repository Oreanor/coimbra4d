"""Felix de Avelar Brotero by Soares dos Reis, 1887, Botanic Garden: he sits in an armchair in the gown of a doctor, the cap in his left hand.
In mm from the top of the pedestal and its axis, +Z to his front, +X to his left, at the true size.
Run python scripts/town/brotero.py NAME... write

Read through the cameras of three photographs solved on the pedestal: 1902 from his left, 1931 and the colour one from his right; the
plaster in Porto shows him from the front and gives the size, 1540 mm with its plate. See dossiers/brotero-henriques.md. Folds are made sense of simply.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

c = import_module('santa-cruz-front')
n_ = import_module('se-nova')
relief = import_module('bas-relief')
e, m, w, s, j = c.e, c.m, c.w, c.s, c.m.j
a = import_module('aguiar')
oval, cord, spline, unit, crease, pleats, wrap, mesh, head, put, hit = c.oval, c.cord, c.spline, c.unit, c.crease, c.pleats, c.wrap, c.mesh, c.head, c.put, a.hit
hand, other, bare_arm, limb = c.hand, c.other, c.bare_arm, n_.limb
KEEP = Path('output/brotero')
ease = a.ease
w.KEEP = KEEP
# place, focal length, middle and turn of the photographs
SEEN = {
    'left': ([4152.5, -1025.6, 8590.3], 1817.5, (952, 787.7), [[.888314, -.004434, -.459215], [.024595, .998978, .03793], [.458577, -.044988, .887515]]),
    'right': ([-4351.9, -748.9, 9196.5], 3434.4, (620, 856.2), [[.906264, .008055, .422635], [-.022188, .999347, .02853], [-.42213, -.035233, .905851]]),
    'side': ([-7621.6, -891.3, 7266.5], 1369.4, (270, 299.5), [[.695757, .006718, .718246], [-.065402, .996395, .054034], [-.715294, -.084569, .693688]])}
m.LOOK.update(SEEN)
# enlarged pieces in which the lines were traced: camera, corner, scale
A, B, C = ('left', 880, 420, 5), ('right', 380, 230, 3.6), ('side', 120, 90, 3.4)
import_module('sofia-saints')  # brings the hand at rest
w.KEEP = KEEP


def loop(points, n=72):
    """A closed smooth line through points of the plan."""
    g = np.array([*points[-3:], *points, *points[:3]], float)
    k = len(points)
    return s.cubic(np.column_stack([np.arange(-3, k+3), g]).astype('f'), np.linspace(0, k, n, endpoint=False).astype('f'))


def tower(rows, k=14, top=None, edge=40):
    """A body told by its plans at some heights, each through the same points in the same order. top(x, z): where it is closed above, its edge rounded."""
    ys = np.array([q[0] for q in rows], float)
    g = np.array([loop(q[1]) for q in rows])
    flat = np.column_stack([ys, g.reshape(len(ys), -1)])
    x, z = s.coord[0][:, None], s.coord[2][None]
    lo, hi = np.searchsorted(s.coord[1], [ys[0]-k, ys[-1]+k])
    for i in range(lo, hi):
        y = float(s.coord[1][i])
        q = s.cubic(flat.astype('f'), np.array([np.clip(y, ys[0], ys[-1])], 'f'))[0].reshape(-1, 2)
        near, inside = np.full((x.shape[0], z.shape[1]), 1e9), np.zeros((x.shape[0], z.shape[1]), bool)
        for (ax, az), (bx, bz) in zip(q, np.roll(q, -1, 0)):
            dx, dz = bx-ax, bz-az
            t = np.clip(((x-ax)*dx+(z-az)*dz)/max(dx*dx+dz*dz, 1e-6), 0, 1)
            near = np.minimum(near, (x-ax-t*dx)**2+(z-az-t*dz)**2)
            if dz:
                inside ^= ((az > z) != (bz > z)) & (x < ax+(z-az)*dx/dz)
        r = np.sqrt(near)*np.where(inside, -1, 1)
        if top:
            u = y-top(x, z)
            t = np.maximum(0, edge*2-abs(r-u))
            r = np.maximum(r, u)+t*t/(8*edge)
        r = np.maximum(r, max(ys[0]-y, y-ys[-1]))
        f = s.field[:, i, :]
        t = np.maximum(0, k-abs(f-r))
        f[:] = np.minimum(f, r)-.25/k*t*t


ARMS = {  # shoulder, elbow and wrist inside the sleeves
    -1: [(-250, 1068, -445, 90), (-326, 960, -490, 94), (-385, 860, -478, 90), (-418, 815, -400, 82), (-398, 838, -310, 74), (-360, 860, -240, 62)],
    1: [(86, 1062, -484, 82), (168, 960, -480, 83), (238, 886, -412, 79), (294, 862, -306, 71), (328, 866, -190, 64), (338, 872, -122, 56)]}
BODY = [(590, -15, -190, 250, 205), (680, -15, -200, 245, 200), (760, -20, -228, 238, 198), (870, -40, -308, 236, 190), (960, -60, -345, 236, 196), (1080, -84, -385, 226, 190),
        (1140, -88, -392, 208, 176), (1195, -70, -375, 166, 146), (1235, -48, -345, 100, 96)]
SKIRT = [(0, [(-415, 70), (-385, 190), (-250, 275), (-120, 345), (20, 415), (100, 395), (180, 230), (235, 20), (60, -70), (-200, -30)]),
         (150, [(-405, 45), (-365, 185), (-250, 320), (-90, 420), (50, 468), (115, 430), (200, 240), (250, 10), (60, -80), (-200, -50)]),
         (300, [(-405, 40), (-350, 175), (-230, 350), (-80, 430), (60, 455), (135, 400), (215, 210), (250, 0), (60, -90), (-210, -60)]),
         (450, [(-410, 35), (-325, 170), (-210, 320), (-70, 395), (80, 405), (150, 350), (215, 190), (245, -20), (50, -120), (-235, -90)]),
         (560, [(-415, 20), (-320, 150), (-205, 285), (-60, 350), (90, 360), (165, 300), (215, 170), (240, -20), (40, -160), (-260, -120)]),
         (690, [(-400, 0), (-310, 130), (-200, 260), (-60, 325), (90, 335), (165, 280), (210, 160), (235, -20), (40, -160), (-260, -120)])]
lap = lambda x, z: 648-.11*np.clip(z+80, 0, 500)-16*np.exp(-((x+60)/80)**2)


def raised(line, depth=26):
    """The cloth ends above the floor: line gives its height over x and z. Inside it is hollow for a hand's breadth."""
    x, y, z = np.ix_(*s.coord)
    s.field = np.maximum(s.field, np.minimum(line(x, z)-y, 30)).astype('f')


def shrunk(rows, by):
    """The same plans drawn in towards their middle."""
    out = []
    for y, q in rows:
        g = np.array(q, float)
        d = g-g.mean(0)
        r = np.linalg.norm(d, axis=1)[:, None]
        out.append((y, [tuple(u) for u in g.mean(0)+d*(1-by/r)]))
    return out


def gown():
    """The gown over the knees down to the floor, the body above the lap, the mantle on his back, the two arms in wide sleeves."""
    s.reset([-570, -4, -700], [470, 1260, 560], 7)
    tower(SKIRT, top=lap)
    # the hem: lifted by the shoe, drawn up between the folds
    raised(lambda x, z: 20+62*np.exp(-((x+166)/74)**2-((z-345)/120)**2)+9*np.sin(x/31+z/47))
    tower([(-4, shrunk(SKIRT[:1], 58)[0][1]), (120, shrunk(SKIRT[1:2], 70)[0][1])], k=4)
    # the mantle hangs from the shoulders over the back of the chair and ends on the seat
    tower([(440, [(-262, -60), (-268, -290), (-205, -415), (-10, -440), (190, -415), (252, -290), (246, -60), (0, -20)]), (620, [(-258, -60), (-266, -300), (-205, -432), (-10, -458), (186, -432), (248, -300), (242, -60), (0, -20)]),
           (800, [(-240, -120), (-262, -330), (-215, -478), (-30, -512), (160, -478), (222, -330), (206, -120), (-20, -80)]), (960, [(-230, -240), (-270, -390), (-215, -515), (-60, -548), (100, -512), (160, -390), (120, -240), (-50, -190)])], k=40)
    s.section(BODY, 1, 40)
    right, left = (limb(ARMS[q], r, 30) for q, r in ((-1, [(.5, -80, 80, 16, 15), (.62, -95, 95, 13, 13), (.76, -95, 95, 12, 12)]), (1, [(.42, -80, 80, 16, 15), (.58, -95, 95, 13, 13), (.74, -95, 95, 11, 12)])))
    for cam, q, high in FOLDS:
        crease(cam, q, high)
    for x, high in ((-176, -24), (-96, -30), (-14, -24), (70, -30), (140, -22)):  # the back is not seen on any picture
        crease(None, [(-60+(x+60)*.55, 1010, -560, 16), (x*.95, 860, -535+abs(x+30)*.14, 24), (x*1.1, 700, -480+abs(x+10)*.12, 28), (x*1.2, 560, -452+abs(x+10)*.12, 30), (x*1.25, 440, -440+abs(x+10)*.12, 30)], high)
    right(.72)
    left(.72)
    return [mesh(11000, 1)]


# folds of the gown as the photographs show them: camera, points and half width there, height over the cloth
FOLDS = [
    (B, [(500, 905, 14), (535, 1000, 19), (600, 1110, 22), (645, 1230, 23), (700, 1345, 23), (770, 1460, 23), (850, 1580, 23), (905, 1670, 21), (925, 1730, 21)], -55),  # from the right hand to the toe
    (B, [(550, 950, 14), (625, 1080, 20), (680, 1230, 23), (720, 1380, 26), (775, 1530, 29), (840, 1680, 27)], 30),
    (B, [(480, 940, 14), (530, 1100, 19), (570, 1270, 22), (600, 1440, 25), (625, 1600, 26), (640, 1740, 26)], -52),
    (B, [(470, 1040, 13), (520, 1230, 18), (550, 1420, 20), (585, 1600, 21), (600, 1740, 21)], 28),
    (B, [(575, 915, 11), (660, 985, 15), (725, 1080, 18), (765, 1190, 21), (830, 1310, 22), (900, 1430, 20)], -38),
    (B, [(640, 900, 11), (760, 985, 14), (850, 1080, 18), (900, 1190, 19)], -22),
    (B, [(1225, 1060, 16), (1215, 1230, 24), (1185, 1390, 27), (1130, 1540, 27), (1060, 1690, 26)], 30),
    (B, [(1000, 1070, 19), (1050, 1220, 24), (1080, 1380, 26), (1080, 1540, 26), (1040, 1700, 24)], -35),
    (B, [(880, 1480, 21), (930, 1600, 24), (980, 1730, 24)], 20),
    (A, [(636, 650, 13), (560, 790, 19), (470, 920, 24), (380, 1050, 27), (318, 1160, 27)], 42),  # the ridge from his left knee to the toe
    (A, [(300, 740, 16), (292, 900, 21), (268, 1040, 22), (236, 1190, 22)], -32),
    (A, [(470, 980, 24), (530, 1080, 27), (560, 1200, 26)], -25),
    (A, [(625, 690, 10), (600, 800, 14), (590, 900, 18), (600, 1020, 19), (610, 1180, 19)], -32),
    # the sleeves
    (B, [(330, 590, 12), (372, 640, 16), (420, 700, 15), (455, 745, 12)], -22),
    (B, [(262, 650, 12), (300, 690, 15), (350, 690, 14), (400, 712, 11)], -24),
    (B, [(228, 740, 12), (275, 760, 15), (340, 770, 15), (410, 760, 12)], 14),
    (B, [(200, 800, 12), (250, 838, 15), (320, 835, 15), (400, 800, 12)], -20),
    (B, [(215, 865, 12), (270, 880, 14), (340, 862, 13)], 12),
    (A, [(905, 330, 11), (945, 380, 15), (985, 440, 16), (1000, 520, 14)], -22),
    (A, [(895, 400, 10), (930, 445, 14), (955, 500, 15), (965, 555, 12)], -20),
    (A, [(970, 350, 11), (1005, 400, 14), (1022, 460, 14), (1020, 530, 12)], -18),
    # the sash across the belly
    (B, [(640, 820, 10), (720, 838, 12), (800, 842, 12), (870, 838, 10)], -31),
    (B, [(700, 905, 10), (790, 925, 12), (880, 938, 12), (950, 940, 10)], -31),
    (B, [(820, 790, 10), (910, 825, 12), (980, 880, 12), (1020, 940, 10)], -31),
    (B, [(600, 960, 12), (700, 1000, 14), (800, 1022, 14), (900, 1020, 12)], -23),
    (B, [(585, 800, 13), (680, 815, 15), (790, 812, 16), (900, 850, 16), (985, 905, 13)], -43),
    (B, [(600, 765, 15), (700, 775, 17), (800, 778, 17), (900, 805, 16), (1000, 870, 13)], 29),
    (B, [(585, 850, 13), (690, 872, 16), (800, 885, 16), (900, 905, 15), (975, 925, 12)], -39),
    (B, [(600, 828, 14), (700, 845, 17), (800, 848, 17), (900, 878, 15)], 27),
    (B, [(600, 905, 14), (700, 945, 17), (800, 968, 18), (900, 975, 16), (990, 965, 13)], -51),
    (A, [(460, 560, 13), (530, 600, 15), (620, 598, 15), (690, 575, 12)], -35)]


def chair():
    """An armchair with bowed sides, open under the seat, a low box below it, the end of the mantle on the plinth."""
    s.reset([-480, -4, -500], [480, 840, 130], 6)
    def block(x0, x1, y0, y1, z0, z1, r=10, k=3):
        x, y, z = np.ix_(*s.coord)
        q = [np.maximum(0, np.abs(u-(a_+b_)/2)-(b_-a_)/2+r) for u, a_, b_ in ((x, x0, x1), (y, y0, y1), (z, z0, z1))]
        d = np.sqrt(q[0]**2+q[1]**2+q[2]**2)-r
        t = np.maximum(0, k-abs(s.field-d))
        s.field = (np.minimum(s.field, d)-.25/k*t*t).astype('f')
    block(-312, 312, 418, 496, -428, 40, 16)
    for q in (-1, 1):
        cord(spline([(q*318, 470, -400, 30), (q*330, 450, -270, 36), (q*326, 440, -130, 38), (q*300, 430, 10, 34)], 6), 12)  # the bowed side of the seat
        cord(spline([(q*306, 430, -392, 25), (q*300, 340, -380, 21), (q*310, 250, -392, 23), (q*318, 190, -400, 27)], 5), 10)  # leg
        cord(spline([(q*316, 490, -352, 24), (q*326, 600, -346, 20), (q*334, 720, -352, 22), (q*340, 772, -350, 26)], 5), 10)  # what carries the arm
        cord(spline([(q*330, 782, -430, 26), (q*342, 788, -330, 28), (q*342, 786, -230, 28), (q*336, 762, -176, 30), (q*334, 726, -170, 24)], 5), 10)  # arm
    block(-322, 322, 46, 222, -410, 20, 14)  # the box
    return [mesh(2600, 1), heap()]


def heap():
    """The end of the mantle that lies on the plinth, in flat folds. Modelled twice as high as it is."""
    s.reset([-480, -4, -490], [480, 190, 130], 6)
    for rows in ([(-236, 20, -440, 40), (-380, 24, -404, 52), (-414, 26, -250, 56), (-414, 24, -90, 54), (-380, 20, 30, 40)], [(-226, 74, -420, 34), (-352, 86, -380, 44), (-384, 92, -240, 48), (-380, 84, -100, 44), (-340, 66, 0, 32)],
                 [(-220, 110, -400, 24), (-320, 126, -350, 32), (-340, 128, -230, 34), (-336, 116, -110, 30)], [(236, 16, -440, 30), (372, 20, -392, 44), (414, 22, -280, 46), (410, 16, -170, 32)], [(250, 52, -420, 24), (360, 60, -370, 34), (384, 58, -280, 32)]):
        cord(spline(rows, 6), 22)
    for q, h_ in (([(-250, 60, -500, 12), (-400, 70, -440, 16), (-474, 70, -250, 18), (-470, 60, -60, 15)], -16), ([(-240, 104, -470, 10), (-376, 116, -424, 14), (-434, 122, -240, 15), (-426, 110, -80, 12)], -14)):
        crease(None, q, h_)
    x, y, z = np.ix_(*s.coord)
    s.field = np.maximum(s.field, -y).astype('f')
    v, f = mesh(1500, 1)
    return v*[1, .5, 1], f


def coat():
    """The upper layer over his left leg and the end of the mantle that falls over the arm of the chair."""
    flat = lambda x, y, z=0., *r: (x, y, z, *r)
    front = w.drape([[(120, 606, 190), (182, 572, 292), (200, 420, 320), (198, 265, 320), (190, 130, 314)], [(170, 610, 130), (254, 574, 214), (276, 420, 236), (276, 270, 232), (262, 150, 236)],
                     [(190, 612, 60), (284, 574, 122), (314, 420, 138), (320, 270, 132), (322, 134, 124)], [(200, 614, -30), (304, 580, 0), (338, 420, 6), (352, 270, -6), (360, 150, -26)]],
                    see=flat, thick=15, n=15, k=7, deep=.24, cap=22, seed=4, gains=[1., .55, .9], drawn=.02)
    back = w.drape([[(250, 640, -10), (334, 590, 18), (364, 480, 14), (404, 350, 0), (456, 206, -14)], [(326, 850, -150), (366, 760, -110), (374, 640, -76), (402, 480, -62), (448, 335, -62), (490, 222, -52)],
                    [(300, 850, -290), (372, 770, -236), (384, 660, -208), (396, 510, -188), (428, 360, -180), (456, 234, -176)], [(262, 860, -390), (352, 770, -366), (370, 660, -338), (372, 520, -312), (388, 360, -300), (404, 250, -296)]],
                   see=flat, thick=15, n=15, k=7, deep=.24, cap=22, seed=7, gains=[.9, .5, 1.], drawn=.02)
    return [front, back]


def shoe():
    """The tip of the right shoe under the hem."""
    s.reset([-290, -4, 180], [-50, 130, 440], 4)
    cord(spline([(-196, 46, 220, 44), (-178, 42, 290, 45), (-164, 32, 345, 37), (-154, 24, 384, 25)], 5), 12)
    s.section([(-2, -174, 290, 52, 104), (9, -174, 290, 52, 104)], 1, 3)
    x, y, z = np.ix_(*s.coord)
    s.field = np.maximum(s.field, -y).astype('f')
    return [mesh(700, 1)]


def skin_at(point, way):
    """Where a ray meets the cloth that is being modelled, and the way out of it there."""
    o, d = np.array(point, float), unit(np.array(way, float))
    t_ = np.arange(0, 900, s.step*.5)
    i = np.rint((o+t_[:, None]*d-s.origin)/s.step).astype(int)
    ok = np.all((i > 1) & (i < np.array(s.field.shape)-2), 1)
    v = np.where(ok, s.field[tuple(np.clip(i, 0, np.array(s.field.shape)-1).T)], 9)
    n = int(np.argmax(v < 0))
    if v[n] >= 0:
        return None
    a_ = i[n]
    g = np.array([s.field[tuple(a_+2*u)]-s.field[tuple(a_-2*u)] for u in np.eye(3, dtype=int)])
    return o+d*t_[n], unit(g)


def rosette(h, r=24):
    """A flower of lace: a scalloped ring, six petals and a knob."""
    q, n = h
    u = unit(np.cross(n, [0, 1, .1]))
    v = np.cross(n, u)
    ring = lambda o, k: q+n*2.5+(u*np.cos(o)+v*np.sin(o))*k
    cord([(*ring(o, r*(1+.05*np.cos(7*o))), 4.6) for o in np.linspace(0, 2*np.pi, 22)], 1.5)
    for o in np.linspace(0, 2*np.pi, 8)[:-1]:
        oval(ring(o, r*.58), [6.4]*3, 1)
    oval(q+n*5, [8.4]*3, 1)


EDGE = c.smooth([(-180, 905), (-140, 945), (-116, 1066), (-96, 1062), (-78, 985), (-62, 905), (-42, 878), (-20, 866), (0, 862), (22, 866), (44, 880), (62, 908), (80, 985), (98, 1050), (114, 1052), (140, 945), (180, 905)])  # the hem of the cape round him


def cape():
    """The short cape of the doctors: smooth on the shoulders, covered with lace in front, the wide collar stands round the neck."""
    s.reset([-480, 830, -660], [330, 1330, -40], 4.5)
    s.section([(y, x_, z, w_+15, d+15) for y, x_, z, w_, d in BODY[2:]], 1, 40)
    for q in (-1, 1):
        cord([(*u[:3], u[3]+15) for u in spline(ARMS[q][:4], 9)], 30)
    s.soften()
    x, y, z = np.ix_(*s.coord)
    ang = np.degrees(np.arctan2(x+70, z+385))
    shell = np.maximum(s.field, -(s.field+26))
    s.field = np.maximum(s.field, EDGE(ang).astype('f')-y+3*np.sin(ang/4.1)).astype('f')
    # soft folds from the shoulders
    for q in ([(-215, 1150, -395, 14), (-300, 1080, -380, 20), (-352, 1020, -400, 22)], [(-190, 1160, -330, 12), (-262, 1080, -290, 18), (-300, 1000, -300, 20)], [(-240, 1120, -520, 16), (-310, 1040, -560, 20), (-330, 960, -570, 20)],
              [(-130, 1130, -575, 16), (-140, 1040, -590, 22), (-150, 920, -560, 22)], [(0, 1130, -575, 16), (10, 1040, -590, 22), (20, 920, -560, 22)], [(95, 1120, -530, 14), (150, 1040, -550, 20), (185, 950, -530, 20)],
              [(100, 1130, -350, 12), (160, 1060, -340, 18), (205, 1000, -350, 20)]):
        crease(None, q, -12)
    # the slit in front and the seam to his right, as if of two halves tied with cords
    for q in ([(780, 540, 9), (778, 640, 10), (774, 745, 10)], [(715, 520, 8), (690, 590, 9), (650, 640, 9), (625, 700, 9), (612, 742, 9)]):
        crease(B, q, -16)
    s.soften()
    flowers = []
    for k_, spots in ((B, [(540, 480), (600, 462), (588, 530), (648, 500), (523, 560), (560, 598), (625, 560), (668, 545), (505, 660), (566, 668), (628, 640), (690, 690), (735, 620), (735, 560), (745, 690), (505, 610), (600, 712), (670, 725),
                           (840, 560), (905, 545), (835, 625), (895, 610), (958, 590), (835, 695), (895, 675), (955, 655), (1005, 640), (870, 745), (935, 725), (990, 705), (1030, 690), (1035, 735)]),
                      (A, [(742, 295), (790, 340), (730, 355), (845, 395)])):
        for u in spots:
            h = hit(k_, *u)
            if h is not None:
                g = skin_at(h[0]-h[1]*60, h[1])
                if g and all(np.linalg.norm(g[0]-f_[0]) > 38 for f_ in flowers):
                    flowers.append(g)
    flowers = [f_ for i_, f_ in enumerate(flowers) if f_[0][1] > 20+EDGE(np.array(np.degrees(np.arctan2(f_[0][0]+70, f_[0][2]+385)))) and all(np.linalg.norm(f_[0]-g_[0]) > 47 for g_ in flowers[:i_])]
    for gap, size in ((51, 24), (33, 0)):  # the ground between them is filled, last with single knobs
        for h_ in np.arange(890, 1100, 9.):
            for o in np.arange(-54, 54, 3.):
                r_ = np.radians(o)
                if h_ > 1096-.5*abs(o) or abs(o+2) < (7 if size else 3):
                    continue
                g = skin_at((-70+500*np.sin(r_), h_, -385+500*np.cos(r_)), (-np.sin(r_), 0, -np.cos(r_)))
                if g and all(np.linalg.norm(g[0]-f_[0]) > gap-(0 if len(f_) < 3 or f_[2] else 12) for f_ in flowers):
                    flowers.append((*g, size))
        flowers = [f_ if len(f_) == 3 else (*f_, 24) for f_ in flowers]
    for h in flowers:
        if h[2]:
            rosette(h[:2])
        else:
            oval(h[0]+h[1]*2, [6.5]*3, 2)
    low = [skin_at((-70+600*np.sin(np.radians(o)), float(EDGE(np.array(o)))+13, -385+600*np.cos(np.radians(o))), (-np.sin(np.radians(o)), 0, -np.cos(np.radians(o)))) for o in np.arange(-50, 56, 4.)]
    for h in low:  # the scalloped border
        if h:
            oval(h[0]+h[1]*1, [9, 9, 6], 2)
    # the knot of the cords at the throat
    for u in ((742, 520), (765, 548), (720, 545), (770, 500)):
        if (h := hit(B, *u)) is not None:
            oval(h[0]-h[1]*4, [11, 9, 8], 4)
    return [mesh(13500, 0)]


def collar():
    """The wide standing collar: its two ends run down to a point on the breast, a white band and its two tabs show between them."""
    s.reset([-300, 1010, -570], [240, 1330, -90], 5)
    mid = np.array([-52, 0, -345])
    # round the neck: angle, height and radius at the foot and at the rim
    g = np.array([(-180, 1168, 142, 1258, 130), (-140, 1168, 148, 1266, 140), (-100, 1158, 160, 1274, 152), (-64, 1128, 172, 1252, 164), (-40, 1096, 180, 1190, 174), (-20, 1066, 188, 1124, 184), (-7, 1044, 194, 1066, 192),
                  (4, 1044, 192, 1064, 190), (18, 1066, 184, 1120, 180), (40, 1096, 166, 1172, 154), (64, 1124, 150, 1222, 132), (100, 1152, 144, 1250, 130), (140, 1166, 146, 1260, 138), (180, 1168, 142, 1258, 130)], float)
    o = np.linspace(-180, 180, 97)
    f = s.cubic(g.astype('f'), o.astype('f'))
    at_ = lambda a_, y, r: (mid[0]+r*np.sin(np.radians(a_)), y, mid[2]+r*.98*np.cos(np.radians(a_)))
    for side in (-1, 1):
        part = [(a_, q) for a_, q in zip(o, f) if (a_ <= -6 if side < 0 else a_ >= 3)]
        for u in np.linspace(0, 1, 10):
            cord([(*at_(a_, q[0]+(q[2]-q[0])*u, q[1]+(q[3]-q[1])*u+7*np.sin(np.pi*u)), float(np.interp(abs(a_), [4, 40], [6, 9.5]))) for a_, q in part], 7)
        cord([(*at_(a_, q[2], q[3]+4), float(np.interp(abs(a_), [4, 40], [6.5, 11]))) for a_, q in part], 5)
    cord([(-46, 1232, -322, 72), (-44, 1180, -316, 82), (-50, 1116, -296, 96)], 20)  # the neck in its white band
    cord([(-50+95*np.sin(r_), 1168-44*np.exp(-(r_/.9)**2), -318+92*np.cos(r_), 9) for r_ in np.radians(np.arange(-150, 151, 12))], 5)
    for q in (-1, 1):
        oval([-51+q*15, 1094, -186], [13, 27, 8], 5, axes=np.array([[np.cos(.12), q*np.sin(.12), 0], [-q*np.sin(.12), np.cos(.12), .1], [0, -.1, 1]]))
    return [mesh(2600, 1)]


def borla():
    """The cap of a doctor: a drum hung with rows of knotted cords, he holds it by the knob."""
    top, low = np.array([264., 786, 94]), np.array([226., 618, 94])
    w_ = unit(top-low)
    u = unit(np.cross(w_, [0, 0, 1]))
    v = np.cross(u, w_)
    s.reset([60, 540, -60], [420, 960, 250], 4)
    at_ = lambda t_, o, r: low+(top-low)*t_+(u*np.cos(o)+v*np.sin(o))*r
    rad = lambda t_: np.interp(t_, [0, .5, 1], [120, 108, 92])
    for a_, b_ in zip(np.linspace(0, .94, 9), np.linspace(.12, 1, 9)):
        cord([(*(low+(top-low)*a_), rad(a_)-12), (*(low+(top-low)*b_), rad(b_)-12)], 6)
    x, y, z = np.ix_(*s.coord)
    along = (x-low[0])*w_[0]+(y-low[1])*w_[1]+(z-low[2])*w_[2]
    s.field = np.maximum(s.field, np.maximum(-along, along-np.linalg.norm(top-low)-6)).astype('f')
    for i, o in enumerate(np.linspace(0, 2*np.pi, 27)[:-1]):  # the cords, knotted at every row
        cord([(*at_(t_, o, rad(t_)-7), 7.4) for t_ in (.02, .5, .97)], 3)
        for n, t_ in enumerate(np.linspace(.06, .94, 8)):
            oval(at_(t_, o+.03*np.sin(i*2.3+n), rad(t_)-1), [9.4]*3, 2)
    oval(at_(1, 0, 0), [82, 24, 82], 12)
    knob = np.array([352., 926, 110])
    cord(spline([(*(top+w_*10), 34), (*(top*.72+knob*.28), 22), (*(top*.35+knob*.65), 17), (*(knob-[9, 18, 2]), 17)], 5), 12)
    oval(knob, [25, 27, 25], 8)
    for o in np.linspace(0, 2*np.pi, 10)[:-1]:  # the silk tuft
        q_ = u*np.cos(o)+v*np.sin(o)
        cord([(*(knob-w_*19+q_*15), 5), (*(knob+q_*23), 6.6), (*(knob+w_*19+q_*14), 5.4)], 2.5)
    return [mesh(6200, 0)]


m.FLEX['hang'] = ([[(36, -28, 2, 12.4), (72, -31, 7, 11.4), (98, -32, 24, 10.4), (110, -32, 40, 9)], [(38, -9, 2, 12.8), (78, -9, 7, 11.8), (108, -9, 26, 10.6), (120, -9, 44, 9.2)],
                   [(37, 10, 2, 12.4), (74, 12, 7, 11.4), (100, 13, 27, 10.4), (110, 13, 44, 9)], [(31, 29, 2, 11.4), (60, 33, 8, 10), (80, 35, 24, 9.2), (88, 35, 37, 8)]],
                  [(-8, -30, 6, 15), (18, -50, 12, 12.5), (46, -62, 16, 11), (68, -66, 18, 9)])


def hands():
    """The right one hangs over the arm of the chair, the left one holds the cap."""
    right = bare_arm((-346, 806, -160), (.02, -.66, .62), (-.06, -.62, -.78), [(-368, 856, -262, 44), (-358, 862, -228, 41)], scale=1.28, flip=True, limit=2100, pose='hang')
    left = bare_arm((341, 886, 38), (-.12, .1, .98), (-.96, .05, -.2), [(338, 872, -140, 42), (341, 876, -92, 39)], scale=1.24, limit=1700)
    return [right, left]


def old_head():
    """Brotero at about eighty: a long stern face, the brows drawn together, the closed mouth turned down at its corners, thick hair combed
    from the crown over the brow and the ears. In mm of a living man, from the chin."""
    s.reset([-122, -70, -150], [122, 290, 132], 1.9)
    s.section([(-98, 0, -26, 54, 54), (-45, 0, -20, 52, 54), (-8, 0, -6, 48, 58), (16, 0, 7, 58, 69), (45, 0, 7, 67, 79), (75, 0, 3, 72, 85), (110, 0, 0, 73, 92), (150, 0, -1, 76, 96), (186, 0, -4, 74, 93), (206, 0, -7, 62, 79), (221, 0, -9, 44, 58), (231, 0, -10, 20, 28)], 1, 8)
    oval([0, 166, -8], [66, 71, 84], 20)
    oval([0, 62, 66], [36, 30, 24], 24)  # the round of the mouth
    oval([0, 15, 73], [25, 18, 19], 20)  # chin
    for q in (-1, 1):
        oval([q*44, 99, 57], [23, 15, 23], 26)  # cheekbone
        oval([q*45, 38, 42], [20, 21, 25], 20)  # jowl
        oval([q*61, 76, 28], [11, 26, 24], 20)
        cord([(q*6, 139, 93, 5.4), (q*22, 144.5, 94, 7), (q*42, 145, 82, 6.4), (q*59, 137, 61, 3.4)], 13)  # the brows come down to the nose
        oval([q*31, 128, 96], [18, 10.5, 14], 8, True)
        oval([q*31, 126, 71], [13.5, 11, 13], 2)
        cord([(q*16, 124, 80, 2.2), (q*24, 129.6, 85, 3.2), (q*36, 129.4, 83.6, 3.2), (q*47, 123, 74, 2.4)], 4)
        cord([(q*16, 121, 80, 1.6), (q*26, 117, 82, 2.2), (q*36, 117, 81, 2.2), (q*46, 120.6, 73.6, 1.8)], 2.5)
        crease(None, [(q*18, 106, 86, 4), (q*30, 103, 80, 5), (q*44, 108, 69, 4)], -2.4)  # the bag under the eye
        crease(None, [(q*17, 88, 92, 4), (q*29, 75, 86, 5), (q*38, 58, 76, 5), (q*40, 42, 68, 4)], -4)
        crease(None, [(q*5, 136, 96, 3), (q*6, 147, 95, 3.4), (q*5, 158, 92, 3)], -2.6)
    cord(spline([(0, 149, 88, 7.4), (0, 128, 97, 6.6), (0, 107, 106, 7.2), (0, 91, 111.5, 7.8), (0, 81, 106, 6.4)], 4), 7)
    for q in (-1, 1):
        oval([q*10, 83, 97], [6, 6.4, 9], 5)
        oval([q*5.6, 75.5, 102], [2.6, 2.5, 4.4], 2, True)
    lip = lambda rows: [(q*a_, h, z, r) for q, part in ((-1, rows[:0:-1]), (1, rows)) for a_, h, z, r in part]
    cord(lip([(0, 62.5, 93.5, 3.2), (10, 63, 91.6, 3.2), (20, 59.6, 85.5, 2.8), (33, 51, 75.5, 2)]), 4)
    cord(lip([(0, 54.5, 91, 3.8), (12, 54, 88.4, 3.4), (27, 48.5, 78.5, 2.3)]), 5)
    crease(None, lip([(0, 58.6, 97, 2.2), (10, 59, 94.5, 2.2), (20, 55.4, 88, 2.4), (37, 44, 73, 3)]), -3.8)
    crease(None, lip([(0, 39, 90, 5), (14, 38, 86, 5), (26, 36, 76, 4)]), -2.6)
    for h_ in (165, 176):
        crease(None, [(-38, h_-2, 80, 3), (0, h_+2, 91, 3), (38, h_-2, 80, 3)], -1.8)
    for q in (-1, 1):  # the lower half of the ear shows under the hair
        cord(spline([(q*75, 128, -2, 4), (q*81, 128, -14, 4.6), (q*82, 112, -20, 4.6), (q*77, 96, -10, 4.4), (q*73, 89, 0, 4.6)], 4), 4)
        oval([q*73, 108, -4], [7, 13, 9], 5)
    # Hair: every lock starts at the crown, a little behind and to his left, and turns as it goes down.
    x, y, z = np.ix_(*s.coord)
    mid = np.array([0, 136, -10.])
    d = [(x-mid[0])/80, (y-mid[1])/100, (z-mid[2])/96]
    r_ = np.sqrt(d[0]**2+d[1]**2+d[2]**2)+1e-6
    P = unit(np.array([.3, .82, -.48]))
    U = unit(np.cross(P, [0, 0, 1]))
    V = np.cross(P, U)
    far = np.arccos(np.clip((d[0]*P[0]+d[1]*P[1]+d[2]*P[2])/r_, -1, 1))
    turn = np.arctan2(d[0]*V[0]+d[1]*V[1]+d[2]*V[2], d[0]*U[0]+d[1]*U[1]+d[2]*U[2])
    LOCKS = 21
    u = LOCKS*(turn+.55*far+.1*np.sin(far*6.5+turn*2)+.05*np.sin(far*13-turn*3))/(2*np.pi)
    n = np.floor(u) % LOCKS
    own = lambda q: np.modf(np.abs(np.sin((n+3.1)*q)*437.58))[0]
    f_ = u-np.floor(u)
    lock_ = np.sin(np.pi*f_)**.65
    strand = np.abs(np.sin(np.pi*(f_*3+.25*np.sin(far*9+7*own(5.3)))))**.7
    swell = .5+.5*np.sin(far*(6+2*own(2.9))+6.3*own(7.7))  # each lock rises and falls on its way
    az = np.degrees(np.arctan2(x, z-mid[2]))
    ends = np.interp(az, [-180, -130, -108, -96, -84, -74, -66, -54, -38, -18, 0, 20, 40, 54, 66, 74, 84, 96, 108, 130, 180],
                     [44, 50, 84, 122, 120, 104, 130, 170, 196, 203, 199, 188, 174, 156, 124, 104, 120, 122, 84, 50, 44])
    ends = ends+13*(1-lock_)-4+9*own(8.7)
    hair = ease((y-ends)/7+.5)
    bulk = np.interp(y, [40, 90, 150, 200, 240], [5, 8, 9.5, 11, 10])*(.5+.5*ease((y-ends)/38))
    s.field -= (hair*(bulk*(.72+.28*swell)+(5*lock_*(.55+.45*swell)+1.5*strand*lock_)*ease((far-.12)/.5))).astype('f')
    return mesh(9000, 1)


def face():
    """Turn, size and place are solved on the eyes, the nose, the mouth and the outline of the head in the three photographs."""
    v, f = old_head()
    up = np.clip((v[:, 1]-60)/60, 0, 1)
    side = np.clip((v[:, 1]-90)/50, 0, 1)*np.clip((60-v[:, 2])/50, 0, 1)
    v = np.column_stack([v[:, 0]*(1+.023*side), np.where(v[:, 1] > 150, 150+(v[:, 1]-150)*1.045, v[:, 1]), np.where(v[:, 2] < -10, -10+(v[:, 2]+10)*(1+.031*up), v[:, 2])])
    return [put((v, f), 1.126, (-37, 1181, -305), 0, 21.6, 5.9)]


PARTS = {'gown': gown, 'chair': chair, 'coat': coat, 'shoe': shoe, 'cape': cape, 'collar': collar, 'borla': borla, 'hands': hands, 'face': face}


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    v, f = s.join([c.thin(q, .8) for q in PARTS[name]()])
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), v.min(0).round(), v.max(0).round())


def write():
    """One mesh for each part, mm."""
    data, count, all_ = '', 0, []
    for name in PARTS:
        d = np.load(KEEP/(name+'.npz'))
        assert len(d['f']) <= 32767 and len(d['v']) <= 32767 and np.isfinite(d['v']).all(), (name, len(d['f']), len(d['v']))
        count += len(d['f'])
        all_.append((d['v'].astype(float), d['f'].astype(int)))
        data += f"  '{name}': '{s.pack(d['v'], d['f'])}',\n"
    for name, limit, none in (('far', 1800, 'hands'), ('mass', 340, 'hands chair shoe collar')):  # from across the garden and from afar
        whole = s.join([q for q, part in zip(all_, PARTS) if part not in none.split()])
        v, f = s.reduce_mesh(np.asarray(whole[0], float), np.asarray(whole[1]), limit)
        data += f"  '{name}': '{s.pack(v, f)}',\n"
        np.savez(KEEP/(name+'.npz'), v=v, f=f)
    Path('lib/town/monuments/broteroCast.ts').write_text('// Generated by scripts/town/brotero.py. Brotero by Soares dos Reis, 1887, mm from the middle of the top of his pedestal, at the true size.\nexport const brotero: Readonly<Record<string, string>> = {\n'+data+'};\n', encoding='utf-8', newline='\n')
    print('triangles', count)


if __name__ == '__main__':
    for q in sys.argv[1:]:
        if q in PARTS:
            make(q)
    if 'write' in sys.argv:
        write()
