"""The reliefs of the Faculty of Medicine: the portraits on the slanting sides of the stair niches on the Rua Larga, two figures in the porch of the
pavilion, the bronze panels beside the door of the Rua dos Estudos. Run python scripts/town/medicine-reliefs.py one two ... write.

Carved like the group (scripts/town/medicine-group.py), then pressed flat against the wall. Views: Street View of June 2026 (addj8vTIRJH-eue6cp3cUg,
ZL48SX02oH4wYAqynP9xDw) for the portraits, of September 2026 for the porch (LxkyCHcJwTwXzq86xN4w5Q) and the door (nwn5SiTtpuvfjuuL3bnlFg). See dossiers/medicine-group.md.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

g = import_module('medicine-group')
l, m, s, a = g.l, g.m, g.s, g.a
oval, cord, spline, unit, crease, mesh, put, tower = l.oval, l.cord, l.spline, l.unit, l.crease, l.mesh, l.put, l.tower
limb, paw, lay, ease, sash, up_front, over_front = l.limb, l.paw, l.lay, l.ease, g.sash, g.up_front, g.over_front
KEEP = g.KEEP


def against(back=-30):
    """Nothing is carved behind the wall."""
    z = np.ix_(*s.coord)[2]
    s.field = np.maximum(s.field, back-z).astype('f')


def head(beard=0, hair='short', limit=5000):
    """beard: 0 shaven, 1 short, 2 long. hair: short, long to the shoulders, bald with a ring, cap."""
    def over():
        if beard:
            l.beard(5, 12, lambda o, t: -o*.3, 20+8*beard, 6.5, .2, 9, l.LOCK, 1.4, tip=.25)
            base = s.field.copy()
            for q in (-1, 1):
                for x_, y_, z_, lie_ in ((7, 75, 90, 30), (17, 72, 86, 46), (27, 64, 79, 40)):
                    lay(base, q*np.degrees(np.arctan2(x_, z_+6)), np.degrees(np.arctan2(y_-118, np.hypot(x_, z_+6))), q*lie_, 19, 5.6, 0, .25, l.LOCK, 1.5, .2)
        line = {'short': [44, 42, 34, 18, 4, -4, -30, -44, -54, -56], 'long': [46, 42, 30, 14, 0, -14, -40, -50, -56, -58], 'bald': [95, 94, 70, 24, 6, -4, -30, -44, -54, -56], 'cap': [34, 33, 28, 18, 6, -4, -30, -44, -54, -56]}[hair]
        line = ([0, 30, 48, 60, 72, 86, 100, 124, 150, 180], line)
        low = lambda az: float(np.interp(abs(az), *line))
        if hair == 'cap':
            cord([(*(70*np.sin(o), 176+10*np.cos(o), 84*np.cos(o)-6), 13) for o in np.radians(np.arange(-180, 181, 15))], 5)
            oval((0, 206, -8), (76, 46, 88), 8)
        else:
            base = l.scalp(line, 11 if hair != 'bald' else 6)
            for az, el, lie_, size in sorted(l.seats(lambda az: low(az)+4, 23, lambda az, el: np.sign(az)*(40 if hair != 'long' else 22), 1., 86, 5), key=lambda k: k[1]):
                lay(base, az, el, lie_, 44*size, 11.5*size, .6, .2, l.LOCK, 2.6, .15)
        if hair == 'long':
            for q in (-1, 1):
                for x_, r in ((74, 20), (62, 22)):
                    cord(spline([(q*x_, 150, -20, r), (q*(x_+8), 96, -12, r), (q*(x_+6), 40, -14, r), (q*(x_-4), -4, -14, r*.8)], 5), 8)
        else:
            for q in (-1, 1):
                l.ear(q, 78, 112, -6, .9)
    v, f = l.youth(over, .3, 1.05, 1., .5, 1., limit)
    return l.neckless((v, f))


# the persons, as the street sees them: from the top down on the left side, then on the right
WHO = {'one': dict(beard=1, hair='long', yaw=34, dress='doublet', arms='belt'), 'two': dict(beard=0, hair='long', yaw=28, dress='coat', arms='low'), 'three': dict(beard=2, hair='short', yaw=24, dress='gown', arms='breast'),
       'four': dict(beard=1, hair='bald', yaw=-20, dress='gown', arms='pray'), 'five': dict(beard=1, hair='short', yaw=-12, dress='cape', arms='folded'), 'six': dict(beard=1, hair='short', yaw=-10, dress='hood', arms='none')}


def frame():
    """A flat strap bent into a cartouche, and under the half figure a ledge with curled ends on a cushion of stone."""
    s.reset([-390, 690, -40], [390, 1620, 210], 6)
    for q in (-1, 1):
        for d, r in ((0, 15), (26, 15), (13, 17)):
            cord(spline([(q*(60+d*.3), 1560+d, 6, r), (q*(140+d), 1580+d*.8, 8, r), (q*(196+d), 1520+d*.5, 8, r), (q*(206+d), 1440, 8, r), (q*(270+d), 1370, 8, r), (q*(316+d), 1240, 8, r), (q*(312+d), 1090, 8, r), (q*(258+d), 960, 10, r), (q*(200+d), 890, 14, r)], 6), 3)
    rows = [(-330, 880, 30), (-262, 856, 60), (-180, 890, 90), (-90, 926, 110), (0, 938, 116), (90, 926, 110), (180, 890, 90), (262, 856, 60), (330, 880, 30)]
    sash([[(x, y, z, 24) for x, y, z in rows], [(x*.97, y-36, z, 20) for x, y, z in rows]], 6)
    for q in (-1, 1):
        cord(spline([(q*300, 880, 34, 30), (q*346, 850, 34, 30), (q*330, 800, 30, 26), (q*284, 806, 36, 20)], 6), 8)
        cord(spline([(q*262, 800, 30, 24), (q*190, 752, 40, 26), (q*90, 722, 44, 26), (0, 716, 46, 26)], 6), 10)
    oval((0, 806, 22), (262, 92, 62), 16)  # solid: a cushion of stone under the ledge
    against()
    return mesh(2600)


def body(dress, arms):
    s.reset([-330, 850, -40], [330, 1600, 250], 5)
    wide = {'cape': 1.1, 'hood': 1.14}.get(dress, 1.)
    tower([(850, 0, 20, 160*wide, 92, 0), (1000, 0, 20, 158*wide, 96, 0), (1120, 0, 22, 168*wide, 104, 0), (1260, 0, 20, 194*wide, 108, 0), (1350, 0, 14, 196*wide, 96, 0), (1410, 0, 6, 156*wide, 76, 0), (1450, 0, 2, 92, 62, 0)], 8)
    cord(spline([(0, 1430, 0, 62), (0, 1490, 8, 54), (0, 1560, 18, 48)], 5), 20)
    near = {'belt': [(1116, 60, 1010, 150)], 'low': [(1100, 46, 960, 150)], 'breast': [(1110, 20, 1190, 160)], 'pray': [(1130, 34, 1290, 170)], 'folded': [(1110, 60, 1040, 165)], 'none': []}[arms]
    for elbow, x_, y_, z_ in near:
        for q in (-1, 1):
            hand = (q*x_+(0 if arms != 'breast' else q*22), y_+(0 if arms != 'belt' or q > 0 else -60)-(90 if arms == 'breast' and q < 0 else 0), z_)
            k = (68, 66, 64, 60, 50, 42) if dress != 'coat' else (62, 58, 54, 50, 42, 36)
            pts = [(q*182*wide, 1360, 10), (q*222*wide, 1260, 20), (q*236*wide, elbow+30, 44), (q*214*wide, elbow-30, 84), ((q*214*wide+hand[0])/2, (elbow-30+hand[1])/2, 134), (hand[0]+q*52, hand[1]-8, z_+4)]
            limb([(*p, r) for p, r in zip(pts, k)], 20)
            cord([(hand[0]+q*50, hand[1]-8, z_+4, k[-1]+8), (hand[0]+q*36, hand[1]-5, z_+5, k[-1]+6)], 5)  # the cuff
            way = unit(np.array([-q, .15 if arms in ('pray', 'breast') else -.2, .1]))
            paw((hand[0]-q*6, hand[1], z_+12), tuple(way), (0, .25, -.97) if arms != 'pray' else (-q*.2, -.1, -.97), 1.12, q < 0, 'flat' if arms in ('folded', 'belt', 'breast') else 'hold')
            for t in (.25, .5, .75):  # folds round the sleeves
                p, d = np.array(pts[3])*(1-t)+np.array(pts[5])*t, 46
                crease(None, [(p[0]-q*8, p[1]+d, p[2]+20, 7), (p[0]+q*4, p[1], p[2]+56, 9), (p[0]-q*2, p[1]-d, p[2]+20, 7)], -9)
    if dress in ('gown', 'cape'):
        for q in (-1, 1):  # the open gown falls in straight lines from the neck
            over_front([(q*52, 1440, 11), (q*66, 1300, 13), (q*70, 1120, 14), (q*84, 880, 15)], 20)
            for x0, x1, high in ((104, 116, -16), (134, 146, 15), (160, 170, -14)):
                up_front([(q*x0, 1380, 9), (q*(x0+x1)/2, 1120, 12), (q*x1, 870, 13)], high)
        up_front([(0, 1400, 9), (4, 1150, 11), (0, 880, 12)], -13)
    if dress == 'coat':
        up_front([(0, 1420, 8), (4, 1150, 9), (0, 880, 9)], -12)
        for y in range(900, 1400, 42):
            oval((20, y, 128 if y < 1330 else 104), (11, 11, 12), 3)
            up_front([(-54, y+8, 6), (-28, y, 7), (-6, y-2, 6)], 8)
        for q in (-1, 1):
            over_front([(q*40, 1430, 10), (q*96, 1330, 12), (q*84, 1120, 13), (q*96, 880, 13)], 16)
    if dress == 'doublet':
        for x_ in (-84, -42, 0, 42, 84):
            up_front([(x_*.9, 1380, 9), (x_*1.1, 1220, 11), (x_*.84, 1040, 9)], 11 if x_ % 84 else -12)
        cord([(np.sin(np.radians(o))*170, 1000-8*np.cos(np.radians(o)), 20+np.cos(np.radians(o))*104, 14) for o in range(-96, 97, 12)], 4)
        for x_ in range(-130, 131, 37):
            up_front([(x_, 984, 11), (x_*1.08, 870, 13)], 15 if (x_//37) % 2 else -13)
    if dress == 'hood':  # the short cape of a doctor: one smooth cloth to the elbows, sewn with small rosettes, the gown under it
        tower([(1128, 0, 18, 250, 124, 0), (1180, 0, 18, 246, 124, 0), (1280, 0, 18, 226, 118, 0), (1360, 0, 14, 190, 102, 0), (1420, 0, 8, 128, 80, 0), (1458, 0, 4, 84, 66, 0)], 6)
        cord([(np.sin(o)*250, 1136-10*np.cos(o), 18+np.cos(o)*122, 9) for o in np.radians(np.arange(-96, 97, 8))], 3)
        for k, (y0, w_, d_) in enumerate(((1172, 246, 124), (1216, 239, 122), (1260, 230, 119), (1304, 216, 114), (1348, 196, 104))):
            for o in np.radians(np.arange(-72+9*(k % 2), 73, 18)):
                oval((np.sin(o)*w_, y0-8*np.cos(o), 18+np.cos(o)*d_), (13, 13, 9), 4)
        for x0, x1 in ((-26, -40), (26, 40)):  # where it meets in front
            up_front([(x0, 1420, 8), (x1, 1280, 9), (x1*1.1, 1140, 9)], 9)
        for x_ in range(-150, 151, 30):
            up_front([(x_, 1108, 10), (x_*1.04, 860, 13)], 12 if (x_//30) % 2 else -12)
    if dress == 'cape':
        sash([[(-190, 1380, 50, 26), (-120, 1340, 104, 30), (0, 1300, 124, 28), (110, 1350, 104, 28), (184, 1386, 50, 24)]], 12)
    against()
    return mesh(5200)


def portrait(name):
    w = WHO[name]
    v, f = put(head(w['beard'], w['hair']), .98, (0, 1492, 26), w['yaw'], 4, 0)
    return [(v, f), body(w['dress'], w['arms']), frame()]


PANEL = (1180, 1450)  # the slabs in the porch, half the size in mm: across and up


def giant(name):
    """Half naked figures over the edge of their slabs, the cloth in hard slanting folds. man: a staff over his shoulder and a vessel on his left hand; woman: hair in the wind, an arm behind her head."""
    man = name == 'man'
    s.reset([-322, 690, -30], [322, 1492, 250], 5)
    F = l.Frame([(0, 0, 0, 0, 0), (900, -10 if man else 12, 0, 0, 0), (1180, 0, 0, 0, 0), (1420, 10 if man else -8, 0, 0, 0)])
    l.torso(F, [(760, 166, 92, 0), (900, 158, 88, 0), (1000, 150, 88, 2), (1100, 158, 96, 2), (1210, 180, 104, 2), (1280, 182, 98, 0), (1330, 150, 74, -4), (1370, 92, 58, -6)], 10)
    cord(spline([(0, 1350, -4, 60), (4, 1400, 10, 54), (6, 1440, 20, 50)], 5), 22)
    if man:
        l.man(F, 1330, 1030, 1.7)
        limb([(-170, 1310, 10, 62), (-226, 1230, 30, 54), (-256, 1130, 50, 46), (-262, 1190, 90, 42), (-258, 1270, 110, 36)], 18)
        limb([(176, 1310, 10, 62), (232, 1210, 20, 54), (250, 1080, 40, 46), (216, 980, 80, 44), (160, 920, 116, 34)], 18)
        paw((-252, 1322, 118), (.3, .9, .1), (.5, 0, -.8), 1.2, True, 'hold')
        paw((110, 896, 128), (-.9, -.1, .2), (-.1, .9, -.2), 1.2, False, 'flat')
    else:
        for q in (-1, 1):
            oval((q*80, 1180, 86), (62, 60, 50), 22)
        limb([(-166, 1310, 6, 54), (-232, 1380, 20, 50), (-258, 1428, 34, 44), (-206, 1438, 44, 40), (-120, 1430, 34, 32)], 18)
        limb([(168, 1310, 8, 54), (222, 1200, 24, 48), (236, 1080, 46, 42), (176, 1010, 96, 38), (80, 986, 124, 30)], 18)
        paw((24, 980, 134), (-.96, -.1, .1), (0, .5, -.86), 1.1, False, 'flat')
    against(-20)
    top = mesh(4200)
    s.reset([-326, 620, -30], [326, 1492, 250], 5.6)
    u = 1 if man else -1  # the cloth runs across from the far hip up to the other side
    X = lambda rows: [(u*q[0], *q[1:]) for q in rows]
    edge = np.array(spline([(-316, 1060, 16, 30), (-226, 1000, 66, 34), (-110, 912, 108, 37), (20, 826, 124, 37), (150, 748, 108, 35), (316, 660, 50, 30)], 8))
    for k in range(9):  # the cloth lies in hard slanting folds from side to side of the slab
        row = edge+[-4*k, -60*k, 10*(k % 2), -3-3*(k % 2)]
        row[:, 1] += 9*k*(row[:, 0]/316+1)*.5  # they spread towards the foot
        cord(X([tuple(q) for q in row if q[1] > 540]), 4)
    if man:  # the staff, and the jar with medicine
        cord([(-288, 1420, 84, 26), (-232, 1200, 92, 25), (-120, 940, 100, 22)], 4)
        sl, (x, y, z) = s.box(np.array([112., 1006, 150]), np.array([60., 92, 50]))  # a square jar with its lid
        o = np.radians(6)
        x, y = (x-112)*np.cos(o)+(y-1006)*np.sin(o), (y-1006)*np.cos(o)-(x-112)*np.sin(o)
        s.blend(sl, np.maximum(np.maximum(abs(x)-46, abs(y)-72), abs(z-150)-34), 2, False)
        s.blend(sl, np.maximum(np.maximum(abs(x)-54, abs(y-62)-9), abs(z-150)-42), 2, False)
        s.blend(sl, np.maximum(np.maximum(abs(x)-30, abs(y+10)-44), abs(z-190)-14), 2, True)
    else:  # her hair and a fold of the cloak round the bent arm
        for rows in ([(60, 1400, 30, 34), (150, 1412, 30, 34), (226, 1380, 30, 28), (286, 1390, 26, 14)], [(60, 1350, 20, 30), (150, 1350, 22, 30), (230, 1316, 22, 24), (290, 1330, 20, 12)]):
            sash([rows], 14)
    against(-20)
    low = mesh(2600)
    v, f = put(head(0, 'cap' if man else 'long', 4200), 1.02, (10 if man else -6, 1404, 34), -28 if man else 24, 14 if man else 6, 8 if man else -6)
    return [top, low, (v, f)]


def press(parts, scale, flat, mid, lift):
    """Set in real mm: the middle of the panel is the origin, out of the wall is +Z."""
    v, f = s.join([(np.asarray(v, float), np.asarray(f, int)) for v, f in parts])
    return (v-[mid[0], mid[1], 0])*[scale, scale, scale*flat]+[0, 0, lift], f


def little(parts, at, size, lean=0., flip=False, arms=None, robe=True):
    """One small person of the bronze panels: some eighty lines high, leaning by degrees. arms: the ends of both hands."""
    x0, y0 = at
    o, k = np.radians(lean), size/100*(-1 if flip else 1)
    P = lambda x, y, z, r: (x0+(x*np.cos(o)+y*np.sin(o))*k, y0+(y*np.cos(o)-x*np.sin(o))*size/100, z*size/100, r*size/100)
    if robe:
        cord([P(0, 0, 8, 17), P(0, 30, 9, 14), P(0, 48, 9, 11)], 5)
        for x in (-9, 0, 9):
            crease(None, [P(x*1.3, 2, 24, 2.6), P(x, 26, 23, 2.4), P(x*.6, 44, 21, 2)], -3)
    else:
        for x, d in ((-6, 3), (6, 8)):
            cord([P(x*1.3, 0, 8, 4), P(x*1.2+d*.3, 24, 9+d*.4, 6), P(x*.8, 48, 9, 8.5)], 3)
    cord([P(0, 46, 9, 11), P(0, 62, 10, 12.5), P(0, 76, 10, 12), P(0, 80, 9, 7)], 5)
    oval(P(1.5, 93, 12, 0)[:3], tuple(np.array([7.5, 9.6, 8.5])*size/100), 2)
    for q, hand in zip((-1, 1), arms or ((-10, 44), (12, 46))):
        elbow = ((q*17+hand[0])/2+q*5, (74+hand[1])/2-6)
        cord([P(q*13, 76, 10, 5), P(*elbow, 14, 4.4), P(*hand, 18, 3.4)], 2.5)


def plate(draw):
    """One bronze panel, 200 lines square."""
    s.reset([-102, -102, -4], [102, 102, 42], 1.9)
    sl, (x, y, z) = s.box(np.array([0., 0, 0]), np.array([100., 100, 6]))
    s.blend(sl, np.maximum(np.maximum(abs(x)-97, abs(y)-97), abs(z)-4), 1, False)
    draw()
    return mesh(760, 1)


def tree(x, y, high):
    cord(spline([(x, y, 6, 6), (x+4, y+high*.5, 8, 5), (x-2, y+high*.8, 8, 4)], 4), 3)
    for dx, dy, r in ((-22, .86, 18), (4, 1., 21), (26, .88, 17), (2, .78, 18)):
        oval((x+dx, y+high*dy, 9), (r, r*.8, 11), 4)


def bed(x0, x1, y):
    cord([(x0, y, 14, 9), (x1, y+2, 14, 9)], 3)
    cord([(x0+8, y+14, 20, 8), (x1-34, y+15, 21, 9), (x1-22, y+17, 20, 7)], 4)
    oval((x1-8, y+20, 20), (9, 9, 9), 2)
    for x in (x0+6, x1-6):
        cord([(x, y, 10, 4), (x, y-30, 10, 4)], 2)


# from the threshold up, beside the right leaf five as they are seen there (retorts and scales, three standing before one on her knees, a naked figure by a tree, people at a bed,
# two talking); beside the left leaf, seen aslant, and in the top row under the scaffold the motifs are ours
DOOR = [
    lambda: [little(0, (-46, -90), 168, 4, arms=((-8, 60), (24, 56))), little(0, (40, -90), 160, -4, True, arms=((-8, 52), (22, 58))), tree(4, -88, 150)],
    lambda: [little(0, (-58, -92), 165, 6, arms=((4, 52), (30, 50))), little(0, (-4, -74), 158, 0, arms=((-6, 48), (14, 46))), little(0, (56, -92), 165, -6, True, arms=((4, 52), (30, 50))), bed(-60, 62, -44)],
    lambda: [little(0, (-34, -92), 178, -3, robe=False, arms=((-18, 112), (20, 108))), tree(48, -92, 150)],
    lambda: [little(0, (-52, -92), 120, 14, arms=((6, 54), (28, 60))), little(0, (-4, -92), 172, 0, arms=((-12, 54), (18, 50))), little(0, (38, -92), 170, -2, True), little(0, (74, -92), 164, -4, True)],
    lambda: [oval((-46, -50, 12), (26, 26, 18), 3), cord([(-46, -30, 12, 9), (-40, 10, 12, 7), (-8, 30, 12, 5), (16, 6, 12, 4)], 3), oval((40, -58, 12), (22, 28, 17), 3), cord([(40, -36, 12, 8), (40, 0, 12, 7)], 2), cord([(-70, 60, 10, 4), (70, 60, 10, 4)], 2), cord([(0, 88, 10, 5), (0, 44, 10, 4)], 2),
             oval((-62, 34, 12), (19, 7, 13), 2), oval((62, 34, 12), (19, 7, 13), 2), cord([(-90, -86, 10, 8), (90, -86, 10, 8)], 3)],
    lambda: [little(0, (-8, -92), 178, 0, arms=((-22, 60), (20, 96)))],
    lambda: [little(0, (-30, -92), 128, 8, arms=((8, 50), (26, 56))), little(0, (42, -92), 170, -6, True, arms=((6, 56), (30, 50)))],
    lambda: [little(0, (-52, -92), 168, 8, arms=((6, 56), (34, 52))), little(0, (48, -92), 168, -8, True, arms=((6, 56), (34, 52))), oval((0, -46, 14), (18, 20, 13), 3)],
    lambda: [little(0, (4, -92), 176, 0, arms=((-6, 56), (10, 54))), tree(-62, -92, 120)],
    lambda: [little(0, (-44, -92), 166, 5, arms=((2, 54), (26, 50))), little(0, (10, -92), 172, 0), cord([(64, -90, 10, 6), (64, 60, 12, 6)], 2), cord([(64+14*np.cos(t), -80+t*22, 14+6*np.sin(t), 5) for t in np.arange(0, 6.3, .4)], 2)],
]


def figure(name):
    if name in WHO:
        return press(portrait(name), 1.62, .62, (0, 1210), 0)
    if name in ('man', 'woman'):
        return press(giant(name), 3.3, .46, (0, 1105), 20)
    return press([plate(DOOR[int(name[4:])])], 2.05, .8, (0, 0), 0)


NAMES = [*WHO, 'man', 'woman', *(f'door{i}' for i in range(len(DOOR)))]
NEAR = {**{n: 3000 for n in WHO}, 'man': 5600, 'woman': 5600}
FAR = {**{n: 90 for n in WHO}, 'man': 180, 'woman': 180}


def write():
    text = '// Generated by scripts/town/medicine-reliefs.py. Portraits, porch figures and bronze panels of the Faculty of Medicine, 1951-56; mm from the middle of each relief, +Z out of the wall.\nexport const medicineReliefs: Record<string, readonly string[]> = {\n'
    for n in NAMES:
        d = np.load(KEEP/('relief-'+n+'.npz'))
        v, f = d['v'].astype(float), d['f'].astype(int)
        out = [l.plain(v, f, NEAR.get(n, 10**9))]+([l.plain(v, f, FAR[n])] if n in FAR else [])
        text += f"  {n}: [{', '.join(repr(s.pack(*q)) for q in out)}],\n"
        print(n, [len(q[1]) for q in out], v.min(0).round(), v.max(0).round())
    Path('lib/town/monuments/medicineReliefs.ts').write_text(text+'};\n', encoding='utf-8', newline='\n')


if __name__ == '__main__':
    for q in sys.argv[1:]:
        for n in NAMES:
            if n == q or q == 'door' and n.startswith('door') or q == 'who' and n in WHO:
                v, f = figure(n)
                np.savez(KEEP/('relief-'+n+'.npz'), v=v, f=f)
                print(n, len(f), v.min(0).round(), v.max(0).round(), flush=True)
    if 'write' in sys.argv:
        write()
