"""Our Lady of the bridge, for bridge-plate.py: she sits on a low throne, crowned, the Child on her left arm. Modelled a grown person's size in
mm from the soles, then drawn down to the stone: points come from the photograph 1521, x and y in its pixels."""
from importlib import import_module
import numpy as np

g_ = import_module('sereia-figures')
n_, c, m, w, s = g_.n_, g_.c, g_.m, g_.w, g_.s
oval, cord, spline, crease, mesh, put, front = g_.oval, g_.cord, g_.spline, g_.crease, g_.mesh, g_.put, g_.front
SIZE, FLAT, BACK = .5617, .84, 110.  # to the stone, how much flatter than round, how far the floor lies behind the middle of her seat


def q(x, y, *more):
    return (4.415*(x-342), 4.387*(525-y), *more)


HEM = [(262, 527), (276, 525), (286, 518), (296, 500), (309, 491), (322, 498), (332, 514), (343, 523), (357, 525), (368, 518), (379, 500), (393, 489), (406, 497), (415, 515), (424, 527)]


def gown():
    s.reset([-430, -8, -120], [430, 1090, 300], 6.5)
    s.section([(330, 10, -10, 236, 128), (440, 8, -10, 226, 130), (560, 4, -10, 206, 120), (680, 0, -12, 188, 114), (790, -4, -14, 186, 108), (880, -6, -18, 190, 96), (926, -8, -20, 168, 78), (968, -9, -16, 84, 60), (1030, -9, 6, 52, 50)], 1, 12)
    for hip, knee, sole in ((-92, (-148, 424, 142), (-140, 0, 150)), (104, (214, 432, 150), (222, 0, 158))):
        cord(spline([(hip, 410, 20, 92), ((hip+knee[0])/2, 440, 84, 92), (*knee, 84)], 5), 30)
        cord(spline([(*knee, 83), ((knee[0]+sole[0])/2, 220, (knee[2]+sole[2])/2+4, 80), (sole[0], 40, sole[2], 84)], 5), 34)
    oval((34, 330, 74), (190, 120, 92), 60)  # the cloth between the knees
    oval((40, 150, 82), (236, 210, 86), 60)
    # the mantle lies on the shoulders and round both arms down to the elbows
    for g in ([(326, 314, -24, 50), (312, 325, -14, 60), (298, 344, 10, 70), (287, 366, 46, 72), (293, 384, 92, 64)], [(358, 314, -24, 50), (378, 325, -14, 60), (397, 346, 4, 68), (408, 374, 40, 68), (408, 396, 76, 60)]):
        cord(spline([q(*u) for u in g], 5), 44)
    s.soften()
    # the skirt hangs in pipes: a round one beside a deep hollow
    for x0, x1, x2, r in ((297, 295, 293, 19), (330, 330, 331, 21), (350.5, 351, 352, 21), (371, 370, 371, 19), (391, 392, 393, 17)):
        cord(spline([front(*q(x0, 424)[:2], r*.7, -r*.5), front(*q(x1, 455)[:2], r, -r*.5), front(*q(x2, 494)[:2], r*1.05, -r*.5), front(*q(x2, 524)[:2], r*.9, -r*.5)], 5), 12)
    for x0, x1, x2, r in ((318, 320, 322, 12), (340, 341, 342, 12), (361, 361, 362, 12), (381.5, 380, 379, 11), (286, 285, 286, 10), (403, 403, 404, 9)):
        cord(spline([front(*q(x0, 421)[:2], r*.5, 4), front(*q(x1, 452)[:2], r, 1), front(*q(x2, 492)[:2], r*1.1, 0), front(*q(x2, 524)[:2], r*1.1, 0)], 5), 9, True)
    # the long folds run down from the lap, the middle ones deepest
    for g, h in (([(276, 440, 7), (277, 470, 11), (277, 514, 10)], 13), ([(285, 430, 7), (285, 465, 11), (286, 512, 10)], -14), ([(296, 420, 7), (295, 458, 11), (294, 496, 10)], 15), ([(307, 424, 6), (307, 458, 9), (306, 486, 8)], -12),
                 ([(317, 416, 7), (320, 455, 12), (322, 505, 11)], -18), ([(329, 420, 8), (330, 460, 12), (331, 512, 11)], 24), ([(339, 422, 7), (341, 462, 11), (342, 518, 10)], -18), ([(350, 422, 8), (351, 462, 12), (352, 520, 11)], 24),
                 ([(361, 420, 7), (361, 462, 11), (362, 518, 10)], -18), ([(371, 420, 7), (370, 460, 11), (371, 506, 10)], 22), ([(382, 416, 7), (380, 455, 11), (379, 496, 9)], -14), ([(391, 424, 6), (392, 458, 9), (393, 484, 8)], 12),
                 ([(401, 424, 6), (402, 458, 9), (402, 488, 8)], -16), ([(411, 434, 7), (411, 462, 11), (412, 508, 10)], 12),
                 # the mantle is drawn from the shoulder to the elbow
                 ([(312, 318, 7), (296, 336, 12), (286, 362, 11)], -20), ([(318, 326, 7), (306, 344, 12), (298, 370, 11)], 15), ([(322, 334, 7), (313, 352, 11), (308, 374, 10)], -18), ([(300, 322, 7), (284, 342, 11), (274, 366, 10)], 11),
                 ([(276, 378, 7), (288, 390, 11), (304, 394, 9)], -14), ([(372, 318, 7), (392, 336, 11), (402, 360, 10)], -16)):
        crease(None, [front(*q(x, y)[:2], r) for x, y, r in g], h)
    # the gown over the breast, the edges of the mantle on both sides of it
    for g, h in (([(331, 330, 8), (330, 352, 12), (328, 376, 11)], -9), ([(343, 332, 8), (343, 354, 12), (342, 378, 11)], 8), ([(354, 330, 8), (355, 352, 12), (356, 374, 11)], -9)):
        crease(None, [front(*q(x, y)[:2], r) for x, y, r in g], h)
    line = np.array([(x, y) for x, y in ((*q(u, v),) for u, v in HEM)], float)
    x, y, z = np.ix_(*s.coord)
    from importlib import import_module as load
    fine = load('bas-relief').curve(line, 6)
    hem = np.interp(s.coord[0], fine[:, 0], fine[:, 1]).reshape(-1, 1, 1)
    s.field = np.maximum(s.field, hem-y).astype('f')
    cord([front(a, b+13, 11, -6) for a, b in fine[6:-6:2]], 6)  # its border
    for side in (((316, 330), (316, 350), (320, 378)), ((366, 328), (367, 342), (364, 360))):
        cord([front(*q(u, v)[:2], 11, -3) for u, v in [tuple(t[:2]) for t in spline([(u, v, 0, 1) for u, v in side], 4)]], 8)
    return mesh(5600)


def throne():
    """A low back between two posts, arms that roll over in front."""
    parts = []
    for x in (279, 398):
        a, b = q(x, 420, -84), q(x, 262, -84)
        parts.append(w.rod(a, b, [(19, 0), (19, 470), (25, 478), (25, 494), (19, 502), (19, 590), (26, 598), (26, 612), (20, 620), (31, 668), (31, 690), (10, 694)], 10))
    (x0, y0), (x1, y1) = q(279, 440), q(398, 268)
    parts.append(m.block(np.array([(x0+x1)/2, (y0+y1)/2, -96.]), np.eye(3), ((x1-x0)/2, (y1-y0)/2, 16)))
    s.reset([-420, -8, -124], [400, 720, 150], 7)
    for g in ([(287, 372, -70, 30), (270, 384, -30, 34), (266, 408, 30, 34), (272, 430, 74, 36)], [(405, 372, -70, 30), (423, 384, -30, 34), (427, 408, 30, 34), (420, 430, 74, 36)]):
        cord(spline([q(*u) for u in g], 5), 12)
        u = g[-1]
        oval(q(u[0], u[1]+1, 92), (46, 44, 42), 10)
    for x in (273, 420):
        a, b = q(x, 440), q(x, 527)
        cord([(a[0], a[1], 74, 31), (b[0], b[1]+20, 74, 31)], 8)
        cord([(a[0], a[1], -60, 34), (b[0], b[1]+20, -60, 34)], 8)
        cord([(b[0], b[1]+18, -60, 42), (b[0], b[1]+18, 78, 42)], 8)
    parts.append(mesh(1500, 1))
    return parts


def crown():
    """A band with eight leaves; only its stump is left on the stone."""
    s.reset([-130, -20, -130], [130, 110, 130], 4)
    at = lambda o, y, r, *k: (r*np.sin(o), y, r*1.1*np.cos(o), *k)
    for y, r in ((0, 8), (24, 7)):
        cord([at(o, y, 92, r) for o in np.linspace(0, 2*np.pi, 33)], 2)
    cord([at(o, 12, 89, 12) for o in np.linspace(0, 2*np.pi, 33)], 4)
    for i in range(8):
        o = i*np.pi/4
        cord([at(o, 24, 94, 11), at(o, 52, 98, 9)], 4)
        oval(at(o, 76, 102), (13, 20, 13), 4)
        for u in (-.2, .2):
            oval(at(o+u, 56, 99), (13, 12, 13), 4)
        oval(at(o+np.pi/8, 34, 95), (10, 12, 10), 4)
    return mesh(1500, 1)


def crowned():
    """Her head: parted hair, a veil that spreads on the shoulders, an open crown."""
    v, f = n_.shawl('shawl-plate')
    v = (v-[0, 1366, 46])*[.86, .74, .84]
    up = v[:, 1] > 0  # over the chin it keeps the measure of the head
    v[up, 1] *= .93/.74
    veil = (v+[*q(341, 298)[:1], q(341, 298)[1], 40], f)
    a, b = crown()
    x, y = q(341, 306)
    s.reset([x-130, y-90, -60], [x+130, y+60, 190], 4)
    for k in range(3):  # the collar of her gown
        cord([(x+(64+15*k)*np.sin(o), y+18-13*k-(20+6*k)*np.cos(o), 24+(56+12*k)*np.cos(o), 8) for o in np.linspace(0, 2*np.pi, 29)], 4)
    collar = mesh(900, 1)
    return [*(put(u, 1.0, q(341, 298, 44), -4, 5, 0) for u in (n_.lady(), n_.locks())), veil, collar, (a*.98+[*q(341, 245), 30], b)]


def arms():
    """The forearms come out of wide sleeves that hang down in folds."""
    parts = [g_.arm([q(286, 366, 60, 62), q(290, 380, 96, 64), q(306, 387, 150, 60), q(324, 389, 190, 54)], [(.4, -110, 90, 12, 12), (.62, -110, 80, 13, 12), (.8, -100, 80, 11, 12)], mouth=.88, limit=1500)]
    parts.append(w.drape([[q(284, 384, 110), q(290, 394, 128), q(297, 401, 112), q(300, 408, 84)], [q(298, 386, 152), q(303, 397, 168), q(309, 405, 148), q(312, 413, 110)], [q(313, 389, 186), q(318, 399, 190), q(322, 406, 164), q(324, 412, 126)], [q(326, 392, 200), q(331, 399, 194), q(333, 404, 168), q(334, 408, 140)]],
                         **n_.FLAT, thick=14, n=12, k=7, deep=.6, cap=30, seed=7, drawn=.05))
    parts.append(c.bare_arm(q(345, 390, 226), (.94, -.1, .2), (.1, -.62, -.78), [q(306, 386, 150, 38), q(320, 388, 190, 34), q(331, 388.6, 210, 28)], limit=800, scale=.98, flip=True, pose='rest'))
    parts.append(g_.arm([q(411, 378, 44, 60), q(418, 394, 78, 60), q(412, 408, 126, 56), q(404, 415, 160, 48)], [(.36, -90, 110, 12, 12), (.66, -80, 110, 13, 12)], mouth=.9, limit=1300))
    parts.append(c.bare_arm(q(388, 417, 200), (-.9, .06, .36), (.05, .92, -.36), [q(414, 406, 120, 36), q(408, 413, 150, 33), q(400, 416, 176, 28)], limit=700, scale=.94, pose='rest'))
    return parts


def child():
    """He sits on her arm, bare to the hips, a fruit in his right hand, the left on his knee."""
    body = n_.small([q(398, 394, 132, 60), q(397, 374, 138, 62), q(395, 354, 130, 60), q(394, 340, 124, 34), q(394, 333, 128, 29)],
                    [[q(389, 393, 176, 50), q(366, 381, 236, 41), q(355, 400, 240, 23), q(350, 407, 262, 17)], [q(401, 395, 172, 50), q(387, 388, 242, 41), q(376, 409, 240, 23), q(372, 417, 262, 17)]],
                    [(q(378, 347, 126, 27)[:4] and [q(379, 346, 122, 27), q(365, 359, 168, 24), q(361, 350, 204, 18)], q(361, 342, 214), (-.1, .9, .42), (.9, .1, -.3), True),
                     ([q(411, 346, 116, 27), q(414, 367, 150, 24), q(402, 374, 202, 18)], q(396, 376, 218), (-.7, -.3, .6), (-.2, -.9, -.3), False)], (4, (0, 0, 0), 0, 0, 0), limit=2600)[:-1]
    s.reset([-60, 640, 160], [140, 900, 300], 5)
    oval(q(361, 338, 236), (27, 27, 27), 2)
    parts = [*body, mesh(160, 1)]
    # the cloth about his hips falls over her hand
    parts.append(w.drape([[q(378, 380, 196), q(381, 394, 226), q(384, 404, 214), q(388, 412, 190)], [q(392, 377, 200), q(398, 392, 224), q(402, 405, 206), q(404, 418, 176)], [q(408, 378, 166), q(414, 394, 176), q(415, 410, 150), q(415, 424, 120)]], **n_.FLAT, thick=13, n=12, k=7, deep=.5, cap=26, seed=3, drawn=.05))
    parts.append(put(g_.tuck(w.kept('head-plate-tot', g_.tot)), .7, q(394, 334, 146), -10, 2, -3))
    return parts


def feet():
    return [m.foot(q(310, 521, 176), -8, 1.16), m.foot(q(393, 520, 182), 8, 1.16)]


def lady():
    parts = [gown(), *throne(), *crowned(), *arms(), *child(), *feet()]
    print([len(u[1]) for u in parts])
    v, f = m.closed(*s.join(parts))
    return v, f


def make(keep, at):
    w.KEEP = keep
    keep.mkdir(parents=True, exist_ok=True)
    v, f = lady()
    v = v*SIZE*[1, 1, FLAT]
    x, y = at(342, 525)
    v = v+[x, y, BACK*SIZE*FLAT]
    v[:, 2] = np.maximum(v[:, 2], -4)
    np.savez(keep/'lady.npz', v=v, f=f)
    d = v*.01
    a, b = s.simplify(d.astype('f'), f.astype('i'), target_count=1100, agg=9)
    np.savez(keep/'ladyFar.npz', v=a*100., f=b)
    print('lady', len(f), len(b), v.min(0).round(), v.max(0).round())
