"""The saints in the niches of Colégio Novo (ticket 208): Augustine as a bishop, and a canon with a book.
In mm from the soles, +Z out of the wall, +X to the viewer's right, at the size of life; each is smaller on its front, see novoFigures.ts.
Run python scripts/town/novo-saints.py NAME... write

Augustine after the photograph of 1973 (gaps1-95): a tall mitre, the beard, the right hand raised, a staff in the left, a cape to the hip over
two skirts. The head of his staff was gone by then: drawn whole, a guess. The canon after the photograph of 2007 (azulejaria-colegios-2007-2.pdf,
PDF page 479) and the street view of 2022, both from the side: a flat cap, long folds, both hands before him with something dark held out. That
it is a book, and who he is, are guesses. See dossiers/novo-brief.md. Folds are made sense of simply.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

c = import_module('santa-cruz-front')
n_ = import_module('se-nova')
m, w, s, j = c.m, c.w, c.s, c.j
cord, spline, oval, wrap, pleats, mesh, put, base, cuffed = c.cord, c.spline, c.oval, c.wrap, c.pleats, c.mesh, c.put, c.base, c.cuffed
KEEP = Path('output/novo')
w.KEEP = KEEP
BOX = ([-430, -4, -270], [430, 1500, 330], 7)
# two fingers up, the others closed under the thumb; and a hand that lies still
m.FLEX['bless'] = ([[(36, -28, 2, 12), (70, -31, 4, 11), (98, -32, 9, 10), (112, -32, 13, 8.5)], [(38, -9, 2, 12.5), (76, -10, 3, 11.5), (107, -11, 9, 10), (122, -11, 13, 8.5)],
                    [(36, 10, 2, 12), (66, 10, 10, 11), (74, 9, 36, 10.5), (50, 8, 46, 9)], [(30, 28, 2, 11), (54, 29, 9, 10), (62, 27, 32, 9.5), (42, 24, 40, 8.5)]],
                   [(-8, -28, 6, 15), (18, -42, 22, 13), (42, -30, 38, 11.5), (58, -10, 44, 9.5)])
m.FLEX['rest'] = ([[(36, -27, 2, 12), (66, -27, 5, 11.5), (92, -25, 15, 10.5), (107, -23, 27, 9)], [(38, -9, 2, 12.5), (72, -9, 5, 12), (102, -8, 16, 11), (118, -7, 29, 9.5)],
                   [(36, 9, 2, 12), (70, 9, 5, 11.5), (98, 9, 16, 10.5), (111, 9, 28, 9)], [(31, 26, 2, 11), (58, 25, 5, 10.5), (80, 24, 14, 9.5), (91, 23, 24, 8.5)]],
                  [(-8, -28, 6, 15), (18, -40, 14, 13), (42, -41, 20, 11.5), (62, -37, 24, 9.5)])
deep = lambda *q: lambda h: float(np.interp(h, *zip(*q)))
same = lambda *q: [(a, a*.94) for a in q]


def slab(x0, x1, z0, z1, high=44):
    v, f = base(x0, x1, z0, z1, high)
    return v+[0, -high, 0], f


def collar(y, wide, far, r=13):
    """The roll of linen about the neck."""
    cord([(wide*np.sin(o), y+10*np.cos(o)-(22 if abs(o) < .5 else 0), far*np.cos(o)-10, r) for o in np.linspace(0, 2*np.pi, 25)], 8)


def skin(x0, h, z0, ang):
    """Where the cloth ends, seen outwards from a line inside it: ang 0 in front, 90 at the viewer's right."""
    o = np.radians(ang)
    i = [int(np.clip(np.searchsorted(s.coord[k], q), 0, len(s.coord[k])-1)) for k, q in ((1, h),)][0]
    for r in np.arange(420, 20, -4.):
        x, z = x0+r*np.sin(o), z0+r*np.cos(o)
        a_, b_ = np.searchsorted(s.coord[0], x), np.searchsorted(s.coord[2], z)
        if 0 < a_ < len(s.coord[0]) and 0 < b_ < len(s.coord[2]) and s.field[a_, i, b_] < 0:
            return x, h, z
    return x0, h, z0


def falls(rows, deep):
    """Valleys that run down over the cloth. rows: for each one its angle and height from the neck to the hem, and its half width."""
    for line_ in rows:
        fine = spline([tuple(map(float, (*q, 0))) for q in line_], 4)
        m.crease(None, [(*skin(0, q[1], 0, q[0]), q[2]) for q in fine], -deep)


def bishop():
    # the long gown: the weight on his left leg, the other knee a little forward
    s.reset(*BOX)
    wrap([(0, 12, 0, 300, 190), (200, 12, 0, 290, 184), (420, 12, 0, 270, 174), (620, 11, 0, 248, 162), (800, 9, 0, 226, 150), (980, 5, -2, 204, 134), (1120, 2, -6, 192, 120), (1240, 0, -10, 172, 102), (1330, 0, -12, 134, 84), (1400, 0, -14, 82, 66)],
         pleats(same(-164, -138, -113, -92, -73, -55, -38, -23, -8, 8, 24, 41, 59, 78, 98, 120, 146, 172), deep((0, 36), (480, 24), (900, 8), (1250, 0)), 0, 1250, .7), k=8)
    oval((-86, 520, 92), (78, 200, 84), 60)
    cord([(0, 1330, -14, 68), (0, 1450, 0, 54)], 30)
    for x_, o_ in ((-92, -16), (96, 14)):
        m.shoe(x_, 104, o_, 128)
    gown = mesh(5200)
    # the rochet over it ends in even folds under the knee
    s.reset(*BOX)
    wrap([(500, 12, 2, 300, 196), (680, 11, 2, 272, 180), (860, 8, 2, 242, 163), (1000, 5, 0, 222, 148), (1110, 2, -4, 210, 134)],
         pleats(same(-170, -140, -116, -94, -75, -58, -40, -24, -7, 10, 26, 44, 62, 82, 104, 128, 156), deep((500, 26), (760, 17), (1000, 7)), 500, 1110, .66),
         hem=m.smooth([(-180, 545), (-120, 530), (-60, 556), (-24, 542), (10, 530), (60, 548), (120, 528), (180, 545)]), hollow=32, k=6)
    oval((-88, 640, 98), (70, 150, 84), 60)
    rochet = mesh(4200)
    # the cape: drawn up over both arms, it hangs in a bow before him
    s.reset(*BOX)
    wrap([(900, -6, 14, 318, 208), (1030, -6, 12, 314, 202), (1140, -5, 8, 292, 186), (1230, -3, 2, 250, 158), (1310, -2, -6, 190, 118), (1380, 0, -12, 122, 86), (1440, 0, -10, 80, 72)],
         pleats([(-168, -160), (-130, -128), (-96, -100), (-70, -72), (-48, -40), (-27, -17), (-6, 2), (15, 20), (37, 42), (62, 70), (92, 98), (128, 126), (164, 158)], deep((920, 30), (1120, 22), (1290, 9), (1420, 1)), 920, 1420, .7),
         hem=m.smooth([(-180, 985), (-130, 1000), (-84, 985), (-50, 938), (-14, 915), (20, 935), (52, 1000), (90, 1030), (130, 1000), (180, 985)]), hollow=22, k=7)
    # the arms lift it: a hollow fold runs from each shoulder to the elbow
    cord(spline([(-150, 1318, 10, 48), (-222, 1180, 58, 58), (-262, 1060, 104, 62)], 5), 62)
    cord(spline([(150, 1318, 0, 48), (228, 1176, 30, 58), (280, 1052, 66, 62)], 5), 62)
    falls([[(-44, 1350, 6), (-57, 1240, 13), (-64, 1120, 17), (-60, 985, 19)], [(-70, 1340, 6), (-80, 1230, 13), (-84, 1110, 17), (-84, 990, 18)], [(-98, 1320, 6), (-103, 1220, 13), (-106, 1100, 16), (-108, 1000, 18)],
           [(40, 1320, 5), (50, 1230, 9), (56, 1130, 13), (56, 1030, 17)], [(72, 1300, 6), (78, 1220, 13), (82, 1120, 17), (82, 1000, 19)], [(96, 1320, 6), (100, 1220, 13), (104, 1110, 16), (106, 1000, 18)]], 20)
    collar(1420, 88, 84)
    cape = mesh(4600)
    # his right hand blesses
    cuff = cuffed((-272, 1046, 112), (-322, 1244, 186), 60, 66)
    right = c.bare_arm((-334, 1344, 200), (.03, .99, .10), (.16, -.10, .98), [(-286, 1120, 138, 38), (-316, 1226, 174, 33), (-326, 1272, 188, 29)], scale=1.02, flip=True, limit=1300, pose='bless')
    # the left holds the staff
    low, top = (130, 4, 246), (176, 1500, 222)
    sleeve = cuffed((292, 1032, 72), (222, 1122, 200), 62, 64)
    fist = m.grasp(low, top, .765, (-.72, .1, .6), 1, scale=1.02, limit=800)
    arm = w.rod((280, 1048, 92), (176, 1150, 236), [(38, 0), (29, 150), (26, 190), (14, 200)], 12)
    staff = w.rod(low, top, [(14, 0), (14, 1130), (14, 1440), (24, 1448), (28, 1462), (24, 1476), (15, 1486), (14, 1496)], 12)
    s.reset([110, 1470, 170], [330, 1810, 270], 4)
    turn = [(176, 1480, 222, 14), (179, 1560, 221, 14), (184, 1640, 220, 14)]
    for t in np.linspace(0, 1, 22):
        o, r = np.pi-t*np.radians(560), 66*(1-.72*t)
        turn.append((184+66+r*np.cos(o), 1660+r*np.sin(o), 220, 14-5*t))
    cord(spline(turn, 3), 6)
    crook = mesh(900)
    face = c.topped('head-bishop', tall(), 158, 1.06, (-2, 1432, 50), 5, 9, 2, limit=3400, hair='short', beard='full')
    return [gown, rochet, cape, cuff, right, sleeve, fist, arm, staff, crook, face, slab(-306, 318, -206, 284)]


def prism(edge_, place):
    """A bar with sharp corners. edge_: its closed outline; place(x, y, t): a point of it, t 0 at the near end and 1 at the far one."""
    v, f = [], []
    g = np.array([[place(x, y, t) for x, y in edge_] for t in (0, 1)], float)
    mid = g.reshape(-1, 3).mean(0)
    def tile(*q):
        n = np.cross(q[1]-q[0], q[2]-q[0])
        q = q if n@(np.mean(q, 0)-mid) > 0 else q[::-1]
        k = len(v)
        v.extend(q)
        f.extend([(k, k+i, k+i+1) for i in range(1, len(q)-1)])
    for i in range(len(edge_)):
        k = (i+1) % len(edge_)
        tile(g[0, i], g[0, k], g[1, k], g[1, i])
    for e_ in g:
        for i in range(1, len(edge_)-1):
            tile(e_[0], e_[i], e_[i+1])
    return np.array(v), np.array(f)


def tall():
    """The mitre of Santa Cruz, higher, its band standing out from the plates."""
    v, f = m.hoop(104, 36, 16, mid=(0, 10, 0), turn=26)
    return s.join([c.mitre(262, 92, 104, .42), (v*[1, 1, 115/104], f)])


def biretta():
    """The square cap of a canon: it widens upwards, three ridges on its flat top."""
    o = np.linspace(0, 2*np.pi, 33)
    e = lambda t: np.sign(t)*abs(t)**.45
    g = np.array([[(a_*e(np.sin(t)), y, b_*e(np.cos(t))-4) for t in o] for y, a_, b_ in ((-12, 78, 92), (-10, 96, 112), (0, 97, 113), (34, 99, 113), (70, 103, 115), (76, 100, 112), (74, 66, 78))])
    out = [j.solid([g], [g[0][::-1], g[-1]])]
    # three low rounded ridges meet at a knob
    for k in (90, 210, 330):
        q = np.radians(k)
        out.append(w.rod((0, 74, -4), (84*np.cos(q), 74, -4+84*np.sin(q)), [(2, -2), (17, 2), (19, 40), (16, 76), (9, 84), (2, 86)], 8))
    out.append(w.rod((0, 70, -4), (0, 108, -4), [(20, 0), (15, 20), (17, 28), (12, 36), (2, 38)], 10))
    return s.join(out)


def canon():
    s.reset(*BOX)
    wrap([(0, 4, 0, 252, 182), (260, 4, 0, 244, 176), (520, 3, 0, 232, 166), (780, 2, 0, 218, 152), (980, 1, -2, 206, 136), (1120, 0, -6, 198, 122), (1240, 0, -10, 176, 102), (1330, 0, -12, 134, 84), (1400, 0, -14, 82, 66)],
         pleats(same(-160, -128, -100, -76, -54, -34, -14, 8, 27, 47, 70, 96, 126, 160), deep((0, 32), (420, 22), (900, 8), (1250, 0)), 0, 1250, .7), k=8)
    oval((74, 540, 92), (72, 200, 80), 60)
    cord([(0, 1330, -14, 68), (0, 1450, 0, 54)], 30)
    for x_, o_ in ((-82, -12), (84, 16)):
        m.shoe(x_, 100, o_, 128)
    gown = mesh(4600)
    # the surplice
    s.reset(*BOX)
    wrap([(330, 4, 4, 282, 210), (560, 3, 4, 264, 197), (800, 2, 2, 240, 174), (980, 1, 0, 218, 150), (1110, 0, -4, 208, 134)],
         pleats(same(-166, -136, -112, -90, -70, -52, -35, -18, -2, 15, 32, 50, 69, 90, 113, 140, 168), deep((330, 28), (660, 20), (980, 8)), 330, 1110, .66),
         hem=m.smooth([(-180, 372), (-110, 360), (-56, 384), (-12, 366), (34, 388), (90, 362), (180, 372)]), hollow=34, k=6)
    oval((76, 620, 98), (66, 150, 82), 60)
    surplice = mesh(4400)
    # a short cape closed on the breast
    s.reset(*BOX)
    wrap([(1000, 0, 4, 282, 184), (1110, 0, 2, 272, 176), (1210, 0, -2, 240, 152), (1300, 0, -8, 184, 116), (1375, 0, -12, 122, 86), (1440, 0, -10, 78, 72)],
         pleats([(-150, -146), (-104, -106), (-66, -70), (-30, -34), (0, 0), (30, 34), (66, 70), (104, 106), (150, 146)], deep((1010, 18), (1200, 12), (1400, 1)), 1010, 1410, .74),
         hem=m.smooth([(-180, 1035), (-90, 1060), (-40, 1030), (0, 1012), (40, 1030), (90, 1060), (180, 1035)]), hollow=20, k=7)
    for y in range(1050, 1380, 46):
        z = float(np.interp(y, [1000, 1110, 1210, 1300, 1375], [184, 172, 146, 106, 74]))
        cord([(0, y, z-4, 9), (0, y, z+6, 8)], 4)
    collar(1422, 86, 82, 11)
    cape = mesh(3600)
    # wide sleeves, both hands before him under an open book
    out = []
    for q in (-1, 1):
        out.append(cuffed((q*238, 1040, 40), (q*120, 1086, 226), 70, 82, .2, 5))
        mid = np.array([q*58, 1122, 312.])
        out.append(c.bare_arm(mid, (-q*.52, .10, .85), (q*.30, .94, .10), [(q*176, 1064, 130, 36), (q*116, 1092, 226, 32), (q*84, 1108, 272, 28)], scale=1.0, flip=q < 0, limit=1000, pose='rest'))
    # the open book lies on both palms, tipped towards his eyes: two boards, and the leaves swelling from the fold
    place = lambda near, far: lambda x, y, t: np.array([0, 1146, 226.])+np.array([x, 0, 0])+np.array([0, .93, -.36])*y+np.array([0, .36, .93])*(near+(far-near)*t)
    for q in (-1, 1):
        out.append(prism([(0, 0), (q*12, 0), (q*152, 34), (q*152, 42), (q*12, 8), (0, 8)], place(-7, 212)))
        out.append(prism([(0, 7), (q*12, 9), (q*145, 41), (q*142, 54), (q*112, 62), (q*72, 58), (q*32, 42), (q*10, 24), (0, 14)], place(0, 205)))
    face = c.topped('head-canon', biretta(), 184, 1.06, (2, 1432, 46), -3, 15, -1, limit=3400, hair='short', beard='short')
    return [gown, surplice, cape, *out, face, slab(-262, 268, -196, 266)]


FIGURES = {'bishop': bishop, 'canon': canon}


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    parts = [c.thin(q, .62) for q in FIGURES[name]()]
    print([len(q[1]) for q in parts])
    v, f = m.closed(*s.join(parts))
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), v.min(0).round(), v.max(0).round())


def write():
    """One near mesh for each figure."""
    data = ''
    for name in FIGURES:
        d = np.load(KEEP/(name+'.npz'))
        assert len(d['f']) <= 32767 and len(d['v']) <= 32767 and np.isfinite(d['v']).all(), (name, len(d['f']), len(d['v']))
        data += f"  '{name}': '{s.pack(d['v'], d['f'])}',\n"
    Path('lib/town/monuments/novoCast.ts').write_text('// Generated by scripts/town/novo-saints.py. One near mesh for each figure, at the size of life.\nexport const novoCast: Record<string, string> = {\n'+data+'};\n', newline='\n')


if __name__ == '__main__':
    for q in sys.argv[1:]:
        if q in FIGURES:
            make(q)
    if 'write' in sys.argv:
        write()
