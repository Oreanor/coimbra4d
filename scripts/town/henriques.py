"""Julio Henriques by Barata Feyo, carved in lioz by 1946 and set up before Sao Bento in 1951: he stands in the gown of a doctor and holds
the cap with its tassels before him. In mm from the top of his own plate and its axis, +Z to his front, +X to his left, at the true size.
Run python scripts/town/henriques.py NAME... write

Heights and widths are read off a photograph taken square to the front (Rosmaninho 2006), the depth off views from his left and from below.
The stone is 2.5 m high with its plate by A. N. Rosmaninho, 2.25 m without it by the laser survey. The back is not seen on any picture.
See dossiers/brotero-henriques.md. Folds are made sense of simply.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

b = import_module('brotero')
c, s, m = b.c, b.s, b.m
oval, cord, spline, unit, crease, mesh, put, bare_arm = c.oval, c.cord, c.spline, c.unit, c.crease, c.mesh, c.put, c.bare_arm
ease = b.ease
KEEP = Path('output/henriques')
c.w.KEEP = KEEP


def P(px, py):
    """A point of the photograph of 2006, as it was enlarged for tracing, in mm."""
    return (px-410)*5.14, (580-py)*5.14


def on_skin(x, y, lift=0., r=None):
    """The front of what is being modelled at x, y."""
    i, k = int(round((x-s.origin[0])/s.step)), int(round((y-s.origin[1])/s.step))
    q = np.where(s.field[i, k] < 0)[0]
    z = float(s.coord[2][q[-1]]) if len(q) else 0.
    return (x, y, z+lift) if r is None else (x, y, z+lift, r)


def on_back(x, y, r):
    """The back of what is being modelled at x, y."""
    i, k = int(round((x-s.origin[0])/s.step)), int(round((y-s.origin[1])/s.step))
    q = np.where(s.field[i, k] < 0)[0]
    return (x, y, float(s.coord[2][q[0]]) if len(q) else 0., r)


def about(o, y, r):
    """The body seen from its axis at o degrees from the front, height y."""
    d = np.array([np.sin(np.radians(o)), 0, np.cos(np.radians(o))])
    g = b.skin_at(np.array([0, y, 0.])+d*700, -d)
    return (*g[0], r)


def groove(points, high, lift=0.):
    """A fold along points x, y, half width on the front of the body: a valley if high is negative."""
    crease(None, [on_skin(x, y, lift, r) for x, y, r in points], high)


# the plan at each height: middle x, z, half width, half depth
CLOAK = [(0, 5, 0, 416, 292), (257, -10, 0, 409, 292), (514, 0, 0, 419, 300), (720, -6, 0, 444, 296), (880, -10, -6, 470, 280), (1028, -12, -10, 486, 262), (1234, -3, -20, 462, 244), (1440, 0, -26, 396, 222), (1620, 0, -28, 326, 192),
         (1740, 0, -28, 268, 166), (1830, 0, -30, 205, 138), (1880, 0, -30, 140, 112)]
ARMS = {-1: [(-258, 1570, -10, 98), (-346, 1390, 20, 108), (-384, 1215, 96, 106), (-338, 1156, 216, 94), (-262, 1146, 306, 84)],
        1: [(258, 1570, -10, 98), (346, 1390, 20, 110), (388, 1235, 96, 110), (330, 1200, 220, 98), (200, 1176, 300, 84)]}
# the lower edge of the mantle, drawn across from his right foot to his left arm
EDGE = np.array([(-620, -90), (-300, -90), (-140, -60), (-50, 36), (100, 176), (230, 318), (350, 462), (424, 606), (470, 740), (620, 900)], float)
edge = lambda x: s.cubic(EDGE.astype('f'), np.clip(np.ravel(x), EDGE[0, 0], EDGE[-1, 0]).astype('f'))[:, 0].reshape(np.shape(x))


def cloak():
    """Gown, mantle and sleeves in one body, with their large folds."""
    s.reset([-620, -6, -400], [620, 1900, 490], 7)
    s.section(CLOAK, 1, 30)
    # the shins and the knee of the leg set forward press through the cloth
    cord(spline([(-150, 900, 130, 120), (-172, 640, 176, 108), (-190, 300, 204, 90), (-196, 60, 226, 76)], 6), 90)
    cord(spline([(150, 900, 120, 120), (170, 600, 150, 104), (176, 200, 160, 92)], 6), 90)
    for q in ARMS.values():
        cord(spline(q, 7), 46)
    cord(spline([(190, 1396, 48, 74), (234, 1326, 112, 96), (236, 1260, 184, 104), (196, 1204, 236, 92)], 6), 70)
    cord(spline([(318, 1390, 4, 76), (370, 1306, 52, 94), (378, 1236, 104, 100)], 6), 70)
    s.soften()
    x, y, z = np.ix_(*s.coord)
    for q in (ARMS[-1],):  # the wide sleeve is cut off straight at the wrist
        end, way = np.array(q[-1][:3]), unit(np.subtract(q[-1][:3], q[-2][:3]))
        near = np.sqrt((x-end[0])**2+(y-end[1])**2+(z-end[2]-40)**2) < 128
        s.field = np.where(near & (z > 240), np.maximum(s.field, (x-end[0])*way[0]+(y-end[1])*way[1]+(z-end[2])*way[2]+30), s.field).astype('f')
    # the mantle lies over the gown: all that is above its edge stands a step forward
    over = ease((y-edge(x))/15+.5)*ease((z+110)/90)
    s.field -= (30*over*ease((1120-y)/170)).astype('f')
    # long folds of the gown below the edge
    for at, r, high in ((18, 20, -30), (84, 22, 16), (140, 20, -42), (214, 30, 26), (286, 20, -44), (346, 26, 22), (384, 15, -22)):
        top = float(edge(np.array([at+14.]))[0])-12
        groove([(at+14, top, r*.75), (at+6, top*.55, r), (at, 14, r*1.15)], high)
    # the mantle itself: it falls straight on his right side and is drawn up to the left hand
    groove([(-395, 1010, 20), (-380, 760, 32), (-372, 420, 38), (-384, 30, 38)], 16)
    groove([(-300, 980, 24), (-326, 740, 36), (-318, 420, 42), (-322, 40, 40)], -40)
    groove([(-214, 800, 20), (-232, 560, 28), (-240, 280, 30), (-250, 50, 28)], -52)
    groove([(-56, 760, 20), (-62, 520, 26), (-72, 280, 26), (-96, 60, 20)], -44)
    groove([(-146, 700, 20), (-150, 480, 26), (-158, 240, 26)], 16)
    for q, high in (([(17, 1064, 14), (30, 1000, 20), (50, 930, 23), (72, 880, 20), (94, 860, 12)], 30), ([(19, 1036, 12), (34, 940, 17), (52, 866, 20), (74, 816, 18), (96, 800, 10)], -44),
                    ([(16, 1024, 13), (28, 900, 19), (46, 806, 22), (70, 752, 20), (94, 740, 11)], 32), ([(13, 1000, 14), (21, 850, 20), (30, 748, 20), (35, 700, 13)], -36)):
        crease(None, [about(*u) for u in q], high)
    for q, high in (([(50, 980, 16), (84, 800, 26), (120, 620, 30), (190, 470, 26)], 26), ([(20, 960, 18), (38, 760, 28), (70, 540, 34), (150, 340, 28)], -34)):
        groove(q, high)
    # where it is turned over at his left side the inside shows as a hollow under a round lip
    A, B, C = np.array([168., 716]), np.array([436., 626]), np.array([306., 392])
    below = lambda p_, q_: ((x-p_[0])*(q_[1]-p_[1])-(y-p_[1])*(q_[0]-p_[0]))/np.hypot(*(q_-p_))
    ab, ca = below(A, B), below(C, A)
    s.field += (np.minimum(28, 14+.2*np.maximum(0, 200-ab))*ease(ab/14+.5)*ease(ca/14+.5)*ease((z+120)/60)*ease((y-edge(x))/15+.5)).astype('f')
    s.field -= (22*np.exp(-((ab+24)/22)**2)*ease(ca/30+.3)*ease((z+120)/60)).astype('f')  # its rolled edge
    # the sleeves: the fold in the crook of each elbow and the deep shade below the forearms
    groove([(-470, 1030, 20), (-380, 1012, 34), (-270, 1030, 36), (-190, 1060, 22)], -58)
    groove([(440, 1196, 18), (372, 1120, 32), (270, 1082, 34), (150, 1064, 22)], -66)
    for q, high in (([(-380, 1470, 20), (-430, 1380, 28), (-420, 1290, 30), (-340, 1230, 20)], -24), ([(-320, 1420, 18), (-352, 1330, 26), (-330, 1250, 26), (-270, 1210, 16)], 18), ([(-470, 1290, 16), (-462, 1200, 26), (-390, 1120, 26), (-320, 1096, 16)], -20),
                    ([(160, 1440, 16), (196, 1330, 24), (210, 1200, 22)], -12), ([(300, 1450, 18), (346, 1330, 28), (350, 1200, 24)], -16)):
        groove(q, high)
    # from both shoulders the mantle falls past the elbows to the ground, over all these folds
    for q, line in ((-1, [(346, 1296, -70, 92), (384, 1200, -74, 106), (398, 1040, -66, 104), (362, 760, -50, 96), (334, 420, -36, 88), (326, -60, -30, 84)]),
                    (1, [(346, 1296, -70, 92), (382, 1200, -74, 106), (388, 1040, -70, 102), (350, 740, -70, 94), (322, 420, -100, 86), (314, -60, -110, 82)])):
        cord(spline([(q*u[0], *u[1:]) for u in line], 7), 26)
    # the breast between the two edges of the mantle
    left, right = np.interp(y, [1080, 1200, 1500], [-120, -140, -168]), np.interp(y, [1080, 1200, 1500], [104, 100, 92])
    inside = ease((x-left)/14+.5)*ease((right-x)/14+.5)*ease((y-1090)/70)*ease((1560-y)/40)*(z > 0)
    deep = np.interp(x, [-140, -60, 40, 100], [36, 44, 70, 84])
    s.field += (deep*inside).astype('f')
    for v in (1440, 1388, 1336, 1284):  # the vest draws into small folds at the buttons
        groove([(-130, v+20, 10), (-60, v+4, 15), (6, v-4, 13)], -22)
        groove([(-120, v-8, 9), (-60, v-20, 12), (2, v-26, 10)], 9)
    groove([(16, 1490, 8), (18, 1380, 9), (22, 1250, 9)], -14)
    for v in np.arange(1230, 1500, 40):
        oval(on_skin(34, v, 1), [9, 9, 7], 3)
    # the back falls from the shoulders in quiet folds
    for u, high in ((-330, -24), (-230, 20), (-140, -34), (-40, 22), (60, -36), (150, 20), (244, -30), (336, 18)):
        crease(None, [on_back(u*np.interp(v, [20, 600, 1100, 1480], [1, .95, .82, .62]), v, np.interp(v, [20, 600, 1100, 1480], [40, 36, 30, 18])) for v in (1480, 1290, 1100, 850, 600, 320, 20)], high)
    return [mesh(15500, 1)]


def shoe():
    """The toe of the right shoe under the hem."""
    s.reset([-330, -4, 90], [-60, 150, 430], 4)
    cord(spline([(-176, 34, 170, 60), (-196, 32, 250, 58), (-206, 26, 306, 50), (-210, 20, 334, 40)], 5), 12)
    x, y, z = np.ix_(*s.coord)
    s.field = np.maximum(s.field, 2-y).astype('f')
    crease(None, [(-262, 62, 268, 8), (-204, 92, 286, 8), (-146, 62, 276, 8)], -7)
    return [mesh(700, 0)]


def rosette(at, n, size):
    """A knot of silk cord: two turns of it about a button."""
    u = unit(np.cross(n, [0, 1, 0]))
    v = np.cross(u, n)
    for r, lift, thick in ((.8, .05, .25), (.42, .34, .2)):
        g = [(*(at+n*(lift*size+.07*size*np.sin(3*o))+(u*np.cos(o)+v*np.sin(o))*r*size), thick*size) for o in np.linspace(0, 2*np.pi, 15)]
        cord(g, 2.5)
    oval(at+n*.5*size, [.23*size]*3, 2)


HEM = lambda o: np.interp(abs(o), [0, 30, 60, 90, 130, 180], [1484, 1474, 1446, 1410, 1384, 1380])


def cape():
    """The short cape of the doctors: three rows of silk knots from shoulder to shoulder, plain behind."""
    s.reset([-560, 1350, -330], [560, 1930, 370], 5)
    s.section([(y, x_, z-4, w_+30, d+44) for y, x_, z, w_, d in CLOAK if y > 1100], 1, 30)
    for q in (-1, 1):
        cord(spline([(q*170, 1700, -20, 112), (q*258, 1570, -6, 124), (q*338, 1400, 16, 130), (q*352, 1290, 34, 128)], 7), 50)
    oval((0, 1560, 150), (190, 170, 110), 60)
    s.soften()
    x, y, z = np.ix_(*s.coord)
    o = np.degrees(np.arctan2(x, z+20))
    s.field = np.maximum(s.field, HEM(o).astype('f')-y+4*np.sin(o/5.)).astype('f')
    for q in (-1, 1):  # soft folds over the shoulders and down the back
        for u in ([(q*210, 1800, -60, 14), (q*350, 1660, -70, 22), (q*450, 1500, -60, 24), (q*480, 1380, -50, 22)], [(q*170, 1800, -130, 14), (q*280, 1640, -190, 24), (q*340, 1500, -210, 28), (q*360, 1380, -215, 26)],
                  [(q*300, 1740, -20, 10), (q*372, 1640, -10, 14), (q*420, 1540, 0, 15), (q*444, 1420, 10, 15)], [(q*270, 1740, -70, 10), (q*340, 1640, -80, 14), (q*396, 1540, -84, 15), (q*420, 1420, -84, 15)],
                  [(q*80, 1780, -190, 14), (q*120, 1640, -230, 24), (q*146, 1500, -262, 28), (q*150, 1380, -275, 26)]):
            crease(None, u, -18)
    s.soften()

    def skin_at(h, o):
        d = np.array([-np.sin(np.radians(o)), 0, -np.cos(np.radians(o))])
        return b.skin_at(np.array([0, h, -20.])-d*560, d)
    spots, knobs = [], []
    for row, h in enumerate((1752, 1640, 1526)):  # knots at even steps along each row, those of the middle row between the others
        line = [(o, g) for o in np.arange(-80, 81, 2.) if (g := skin_at(h-.006*o*o, o))]
        way = np.concatenate([[0], np.cumsum([np.linalg.norm(line[i+1][1][0]-line[i][1][0]) for i in range(len(line)-1)])])
        n = int(round(way[-1]/94))
        for k in range(n+1-row % 2):
            i = int(np.argmin(abs(way-(k+.5*(row % 2))*way[-1]/n)))
            spots.append((*line[i][1], 47-3*(k % 3 == 1)))
        for k in range(n):
            i = int(np.argmin(abs(way-(k+.5-.5*(row % 2)+.02)*way[-1]/n)))
            if row and (g := skin_at(h-.006*line[i][0]**2+58, line[i][0]+1)):
                knobs.append(g)
    for g in knobs:
        oval(g[0]+g[1]*5, [17]*3, 4)
    for at, n, size in spots:
        rosette(at+n*6, n, size)
    for k, h in enumerate(np.arange(1436, 1740, 26)):  # a cord with knots closes the field of silk on either side
        for q in (-1, 1):
            g = skin_at(h, q*(87-2*np.sin(k)))
            if g:
                oval(np.asarray(g[0])+np.asarray(g[1])*3, [12, 15, 12], 3)
    for o in np.arange(-84, 85, 5.5):  # the scalloped border
        g = skin_at(float(HEM(np.array(o)))+12, o)
        if g:
            oval(np.asarray(g[0])+np.asarray(g[1])*2, [20, 14, 12], 4)
    return [mesh(13500, 0)]


def collar():
    """The wide collar stands round the neck like a fallen hood, its two ends cross on the breast; the white neckcloth shows between them."""
    s.reset([-290, 1660, -250], [290, 2010, 290], 5)
    # angle from his front, then height and radius at the foot, at the rim and where the rim has turned over
    half = [(6, 1700, 236, 1806, 196), (28, 1730, 232, 1856, 188), (55, 1756, 226, 1918, 196), (90, 1780, 218, 1950, 186), (130, 1796, 204, 1966, 164), (180, 1800, 192, 1968, 152)]
    g = np.array([(-a_, *q) for a_, *q in half[::-1]]+half, float)
    o = np.linspace(-180, 180, 97)
    f = s.cubic(g.astype('f'), o.astype('f'))
    at_ = lambda a_, y, r: (r*np.sin(np.radians(a_)), y, -16+r*.92*np.cos(np.radians(a_)))
    for side in (-1, 1):
        part = [(a_, q) for a_, q in zip(o, f) if (a_ <= 1 if side < 0 else a_ >= 4)]
        for u in np.linspace(0, 1, 9):
            cord([(*at_(a_, q[0]+(q[2]-q[0])*u, q[1]+(q[3]-q[1])*u+16*np.sin(np.pi*u)), 11) for a_, q in part], 8)
        cord([(*at_(a_, q[2], q[3]+7), 15) for a_, q in part], 6)
        for a0, a1 in ((36, 58), (96, 118)):  # the cloth breaks where it turns
            crease(None, [(*at_(side*a0, 1750, 222), 12), (*at_(side*(a0+a1)/2, 1830, 208), 18), (*at_(side*a1, 1905, 180), 12)], -13)
    cord([(0, 1856, 4, 84), (0, 1800, 0, 122)], 20)
    for q in (-1, 1):  # the neckcloth: two folds to the throat, two tabs
        cord(spline([(q*104, 1930, -10, 13), (q*92, 1888, 66, 15), (q*44, 1850, 126, 15), (q*4, 1828, 150, 13)], 5), 7)
        cord(spline([(q*8, 1826, 152, 15), (q*18, 1790, 172, 18), (q*24, 1752, 190, 16)], 4), 6)
    return [mesh(3000, 1)]


TOP, LOW = np.array([-112., 968, 398]), np.array([-130., 738, 508])


def borla():
    """The cap of a doctor hangs from his right hand with its mouth to the front and down: a drum of knotted cords, hollow."""
    w_ = unit(TOP-LOW)
    u = unit(np.cross(w_, [0, 0, 1]))
    v = np.cross(u, w_)
    s.reset([-320, 620, 200], [90, 1150, 710], 4.2)
    long = float(np.linalg.norm(TOP-LOW))
    rad = lambda t_: np.interp(t_, [0, .5, 1], [150, 138, 120])
    at_ = lambda t_, o, r: LOW+(TOP-LOW)*t_+(u*np.cos(o)+v*np.sin(o))*r
    x, y, z = np.ix_(*s.coord)
    d = [x-LOW[0], y-LOW[1], z-LOW[2]]
    along = d[0]*w_[0]+d[1]*w_[1]+d[2]*w_[2]
    r = np.sqrt(np.maximum(0, d[0]**2+d[1]**2+d[2]**2-along**2))
    drum = np.maximum(r-rad(along/long)+9, np.maximum(-along, along-long-4))
    well = np.maximum(r-122, along-15)
    s.field = np.minimum(s.field, np.maximum(drum, -well)).astype('f')
    for i, o in enumerate(np.linspace(0, 2*np.pi, 31)[:-1]):
        cord([(*at_(t_, o, rad(t_)-6), 8) for t_ in (.0, .5, .99)], 3)
        for n, t_ in enumerate(np.linspace(.03, .97, 9)):
            oval(at_(t_, o, rad(t_)), [12.5, 11.5, 12.5], 2)
    oval(at_(1, 0, 0), [112, 26, 112], 12)
    cord(spline([(*(TOP+w_*8), 44), (*(TOP+w_*60), 28), (*(TOP+w_*130), 25)], 4), 12)
    return [mesh(7800, 0)]


def hands():
    """The right one holds the cap by its knob, the left one lies beside it and holds the gloves."""
    right = bare_arm((-198, 1128, 384), (.74, -.58, .33), (0, -.55, -.83), [(-316, 1154, 256, 50), (-286, 1153, 298, 46), (-254, 1147, 336, 41)], scale=1.36, flip=True, limit=1900, pose='hang')
    left = bare_arm((70, 1150, 404), (-.9, -.34, .26), (-.1, -.35, -.93), [(236, 1196, 290, 50), (192, 1184, 334, 46), (150, 1172, 368, 41)], scale=1.38, limit=1900)
    # the shirt is gathered in rings at the wrist
    s.reset([-420, 1030, 180], [-160, 1290, 440], 4.5)
    q0, q1 = np.array((-318, 1153, 252.)), np.array((-250, 1148, 340.))
    d = unit(q1-q0)
    u = unit(np.cross(d, [0, 1, 0]))
    v = np.cross(u, d)
    for t_, r in ((0, 76), (.34, 72), (.67, 67), (1, 60)):
        cord([(*(q0+(q1-q0)*t_+(u*np.cos(o)+v*np.sin(o))*(r-11)), 13) for o in np.linspace(0, 2*np.pi, 25)], 4)
    cord([(*q0, 58), (*(q0+(q1-q0)*.9), 52)], 5)
    return [right, left, mesh(1500, 0)]


def gloves():
    """A pair of gloves folded over the left hand."""
    s.reset([-110, 1180, 260], [220, 1360, 500], 4.2)
    for q in ([(134, 1214, 356, 28), (82, 1236, 404, 35), (20, 1242, 426, 33), (-36, 1228, 428, 20)], [(128, 1254, 334, 28), (82, 1286, 378, 35), (28, 1298, 398, 31), (-16, 1286, 400, 19)]):
        cord(spline(q, 5), 16)
    oval((70, 1262, 374), (86, 44, 36), 20)
    for q in ([(104, 1262, 396, 7), (50, 1270, 424, 9), (-20, 1262, 430, 8)], [(70, 1236, 440, 5), (16, 1236, 460, 6), (-46, 1224, 448, 6)], [(70, 1250, 436, 5), (20, 1252, 456, 6), (-36, 1244, 446, 6)], [(76, 1292, 412, 5), (24, 1302, 430, 6), (-26, 1292, 418, 6)]):
        crease(None, q, -9)
    return [mesh(1100, 1)]


def old_head():
    """Henriques in old age, in mm of a living man from the chin: a broad brow, deep eyes, a heavy moustache over the mouth, a bare round chin,
    short hair combed across from the left that rolls above the brow and curls at the ears."""
    s.reset([-122, -70, -150], [122, 290, 132], 1.9)
    s.section([(-98, 0, -26, 56, 56), (-45, 0, -20, 54, 56), (-8, 0, -6, 50, 58), (16, 0, 6, 60, 69), (45, 0, 7, 69, 79), (75, 0, 3, 74, 86), (110, 0, 0, 75, 92), (150, 0, -1, 78, 97), (186, 0, -4, 75, 94), (206, 0, -7, 62, 80), (221, 0, -9, 44, 58), (231, 0, -10, 12, 16)], 1, 6)
    oval([0, 160, -10], [72, 76, 86], 24)
    oval([0, 62, 66], [37, 30, 24], 24)
    oval([0, 15, 72], [27, 19, 20], 20)
    for q in (-1, 1):
        oval([q*45, 98, 57], [23, 15, 23], 26)
        oval([q*46, 40, 40], [20, 22, 25], 20)
        oval([q*62, 76, 28], [11, 26, 24], 20)
        cord([(q*9, 139, 92, 5.8), (q*23, 144, 93, 7.4), (q*42, 142.5, 82, 6.8), (q*60, 133, 60, 3.6)], 12)
        oval([q*31, 127, 97], [19, 11, 16], 8, True)
        oval([q*31, 125, 70], [13.5, 11, 13], 2)
        cord([(q*16, 123, 79, 2.2), (q*24, 128.6, 84, 3.4), (q*36, 128.2, 82.6, 3.4), (q*47, 122, 73, 2.4)], 4)
        cord([(q*16, 120, 79, 1.6), (q*26, 116, 81, 2.2), (q*36, 116, 80, 2.2), (q*46, 119.6, 72.6, 1.8)], 2.5)
        crease(None, [(q*18, 105, 86, 4), (q*30, 102, 80, 5), (q*44, 107, 69, 4)], -2.2)
        crease(None, [(q*19, 90, 92, 4), (q*33, 78, 84, 5), (q*43, 62, 73, 5), (q*45, 44, 64, 4)], -3.6)
    crease(None, [(-5, 138, 96, 3), (-6, 148, 95, 3.4), (-5, 158, 92, 3)], -2.2)
    crease(None, [(5, 138, 96, 3), (6, 148, 95, 3.4), (5, 158, 92, 3)], -2.2)
    cord(spline([(0, 148, 88, 7.6), (0, 128, 97, 7.2), (0, 107, 106, 8), (0, 92, 111, 8.8), (0, 82, 105, 7)], 4), 7)
    for q in (-1, 1):
        oval([q*11, 84, 96], [6.6, 6.6, 9], 5)
    # the moustache hangs over both lips, the lower lip just shows
    for q in (-1, 1):
        for h, x1, y1, r in ((74, 46, 48, 9.6), (69, 42, 39, 9.4), (64, 32, 36, 8.6)):
            cord(spline([(q*3, h, 99, r*.8), (q*15, h-3, 98, r), (q*29, (h+y1)/2+2, 88, r*.95), (q*x1, y1, 73, r*.45)], 5), 3.2)
        for k, (x1, y1) in enumerate(((46, 47), (38, 41), (24, 46))):
            crease(None, [(q*6, 72-2*k, 107, 1.8), (q*18, 66-3*k, 104, 2.2), (q*(x1-6), y1+8, 86, 2)], -2.2)
    cord([(-15, 44, 86, 3.4), (0, 43, 90, 4.2), (15, 44, 86, 3.4)], 5)
    crease(None, [(-18, 33, 84, 5), (0, 33, 89, 5), (18, 33, 84, 5)], -3.4)
    for h_ in (164, 175):
        crease(None, [(-40, h_-2, 80, 3), (0, h_+2, 91, 3), (40, h_-2, 80, 3)], -1.6)
    for q in (-1, 1):  # the ears are free
        cord(spline([(q*77, 130, 0, 4.4), (q*85, 136, -10, 5), (q*89, 126, -20, 5), (q*86, 110, -22, 4.8), (q*79, 96, -12, 4.6), (q*75, 90, -2, 5)], 4), 4)
        oval([q*77, 112, -6], [8, 15, 10], 5)
        oval([q*84, 113, -7], [5, 9, 5.5], 2.5, True)
    x, y, z = np.ix_(*s.coord)
    mid = np.array([0, 136, -10.])
    d = [(x-mid[0])/80, (y-mid[1])/100, (z-mid[2])/96]
    r_ = np.sqrt(d[0]**2+d[1]**2+d[2]**2)+1e-6
    Q = unit(np.array([.42, .8, -.3]))
    U = unit(np.cross(Q, [0, 0, 1]))
    V = np.cross(Q, U)
    far = np.arccos(np.clip((d[0]*Q[0]+d[1]*Q[1]+d[2]*Q[2])/r_, -1, 1))
    turn = np.arctan2(d[0]*V[0]+d[1]*V[1]+d[2]*V[2], d[0]*U[0]+d[1]*U[1]+d[2]*U[2])
    LOCKS = 19
    u = LOCKS*(turn+.6*far+.11*np.sin(far*6.5+turn*2)+.05*np.sin(far*13-turn*3))/(2*np.pi)
    n = np.floor(u) % LOCKS
    own = lambda q: np.modf(np.abs(np.sin((n+4.7)*q)*437.58))[0]
    f_ = u-np.floor(u)
    lock_ = np.sin(np.pi*f_)**.65
    strand = np.abs(np.sin(np.pi*(f_*3+.25*np.sin(far*9+7*own(5.3)))))**.7
    swell = .5+.5*np.sin(far*(6+2*own(2.9))+6.3*own(7.7))
    az = np.degrees(np.arctan2(x, z-mid[2]))
    ends = np.interp(az, [-180, -130, -112, -100, -90, -80, -68, -56, -38, -18, 0, 20, 40, 56, 68, 80, 90, 100, 112, 130, 180],
                     [44, 52, 72, 132, 142, 138, 146, 166, 184, 190, 190, 188, 182, 166, 146, 138, 142, 132, 72, 52, 44])
    ends = ends+11*(1-lock_)-4+8*own(8.7)
    hair = ease((y-ends)/7+.5)
    bulk = np.interp(y, [40, 90, 150, 190, 215, 240], [5, 9, 13, 15, 13, 11])*(.5+.5*ease((y-ends)/30))
    s.field -= (hair*(bulk*(.72+.28*swell)+(5*lock_*(.55+.45*swell)+1.5*strand*lock_)*ease((far-.12)/.5))).astype('f')
    return mesh(7600, 1)


def face():
    """The head looks a little to his right and down."""
    return [put(c.w.kept('head-1', old_head), 1.37, (-26, 1927, 62), -5, 5, 0)]


PARTS = {'cloak': cloak, 'shoe': shoe, 'cape': cape, 'collar': collar, 'borla': borla, 'hands': hands, 'gloves': gloves, 'face': face}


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
    for name, limit, none in (('far', 1700, 'hands gloves shoe'), ('mass', 320, 'hands gloves shoe collar')):  # from across the terrace and from afar
        whole = s.join([q for q, part in zip(all_, PARTS) if part not in none.split()])
        v, f = s.reduce_mesh(np.asarray(whole[0], float), np.asarray(whole[1]), limit)
        data += f"  '{name}': '{s.pack(v, f)}',\n"
        np.savez(KEEP/(name+'.npz'), v=v, f=f)
    Path('lib/town/monuments/henriquesCast.ts').write_text('// Generated by scripts/town/henriques.py. Julio Henriques by Barata Feyo, set up in 1951, mm from the middle of the top of his plate, at the true size.\nexport const henriques: Readonly<Record<string, string>> = {\n'+data+'};\n', encoding='utf-8')
    print('triangles', count)


if __name__ == '__main__':
    for q in sys.argv[1:]:
        if q in PARTS:
            make(q)
    if 'write' in sys.argv:
        write()
