"""The two groups at the front of the General Library, by António Duarte, 1944-1950, in place by April 1951. At the eastern end a woman
with an open book and two youths with laurel and a lyre, at the western one a youth with a roll and two women with laurel.
Run python scripts/town/library-groups.py man-body man-head ... write, or man for all of one.

Every figure is carved by itself from the ground it stands on, 2 mm to the unit, and then set in its group: x to the viewer's right from
the middle of the pedestal, y over its plinth, z from the wall. The points of the bodies are found in space from three photographs of
each group, whose cameras were solved on the pedestals and the courses of the wall, to some 50 mm. See dossiers/general-library.md.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

L = import_module('letters-statues')
c, m, s, w, a = L.c, L.m, L.s, L.w, L.a
oval, cord, spline, unit, crease, wrap, mesh, put, tower, ease = L.oval, L.cord, L.spline, L.unit, L.crease, L.wrap, L.mesh, L.put, L.tower, L.ease
fold, lip, front, limb, paw, torso, man, Frame, ring = L.fold, L.lip, L.front, L.limb, L.paw, L.torso, L.man, L.Frame, L.ring
KEEP = Path('output/library')
SIZE = 2.
BLOCK = 215  # the higher stone the two behind stand on


m.FLEX['fist'] = ([[(36, -27, 2, 13), (66, -28, 8, 12.5), (72, -27, 32, 12.5), (46, -25, 40, 11.5), (26, -24, 32, 10)], [(38, -9, 2, 13.5), (72, -9, 8, 13), (78, -9, 34, 13), (50, -8, 43, 12), (28, -8, 34, 10)],
                     [(36, 10, 2, 13), (68, 10, 8, 12.5), (74, 9, 32, 12.5), (48, 8, 41, 11.5), (27, 8, 32, 10)], [(31, 28, 2, 12), (57, 29, 8, 11.5), (62, 27, 29, 11.5), (42, 24, 37, 10.5), (25, 23, 29, 9)]],
                    [(-10, -28, 6, 16), (14, -42, 24, 14), (38, -36, 46, 12.5), (54, -16, 54, 11)])
m.FLEX['rest'] = ([[(36, -27, 2, 12), (66, -28, 6, 11.5), (92, -27, 18, 10.5), (106, -25, 31, 9)], [(38, -9, 2, 12.5), (72, -9, 6, 12), (101, -8, 19, 11), (116, -7, 33, 9.5)],
                   [(37, 11, 2, 12), (69, 11, 6, 11.5), (96, 11, 18, 10.5), (110, 11, 31, 9)], [(31, 29, 2, 11), (57, 31, 5, 10.5), (77, 32, 15, 9.5), (88, 32, 26, 8.5)]],
                  [(-8, -28, 4, 15), (18, -44, 14, 13), (44, -48, 24, 11.5), (62, -46, 30, 9.5)])


# ---- tools ----

def mesh(*k, **q):
    """What runs out of the box is cut flat there."""
    for i in range(3):
        t = np.moveaxis(s.field, i, 0)
        t[0], t[-1] = np.maximum(t[0], 1.5), np.maximum(t[-1], 1.5)
    return L.mesh(*k, **q)


def turned(part, q, yaw=0.):
    """A part set down at q and turned to the viewer's right."""
    k, n = np.cos(np.radians(yaw)), np.sin(np.radians(yaw))
    return np.asarray(part[0], float)@np.array([[k, 0, -n], [0, 1, 0], [n, 0, k]])+np.array(q, float), part[1]


def leg(hip, knee, ankle, out, side, big=1., low=-40, k=16):
    """A bare leg, modelled into what is there. out: where the knee looks, degrees to the viewer's right; side: 1 if its outer side is at the viewer's right."""
    h, n, e = (np.array(q, float) for q in (hip, knee, ankle))
    f_ = np.array([np.sin(np.radians(out)), 0, np.cos(np.radians(out))])
    o = np.array([np.cos(np.radians(out)), 0, -np.sin(np.radians(out))])*side
    at = lambda p, q, t: p+(q-p)*t
    row = lambda p, r: (*p, r*big)
    limb([row(h, 88), row(at(h, n, .3)+f_*8, 84), row(at(h, n, .68)+f_*10, 67), row(n+f_*2, 54), row(at(n, e, .14)-f_*3, 50), row(at(n, e, .34)-f_*12, 54), row(at(n, e, .62)-f_*6, 41), row(at(n, e, .86), 31), row(e, 31)], k)
    limb([row(at(h, n, .08)+f_*34+o*6, 52), row(at(h, n, .42)+f_*38+o*8, 52), row(at(h, n, .74)+f_*30+o*8, 40), row(at(h, n, .93)+f_*26, 24)], 24)
    limb([row(at(h, n, .66)+f_*18-o*30, 26), row(at(h, n, .83)+f_*20-o*34, 29), row(at(h, n, .96)+f_*18-o*28, 14)], 20)  # above the knee the muscle hangs lower at the inner side
    limb([row(at(h, n, .5)+f_*10+o*36, 30), row(at(h, n, .74)+f_*12+o*36, 27), row(at(h, n, .9)+f_*12+o*28, 14)], 20)
    oval(n+f_*40*big+np.array([0, 6, 0]), np.array((23, 27, 15))*big, 13, axes=np.array([o*side, [0, 1, 0], f_]))
    for q in (-1, 1):
        oval(at(n, e, .11)+f_*36*big+o*q*13, np.array((11, 15, 9))*big, 12)
    limb([row(at(n, e, .1)-f_*22-o*16, 28), row(at(n, e, .3)-f_*30-o*20, 35), row(at(n, e, .52)-f_*20-o*10, 20)], 20)
    limb([row(at(n, e, .08)-f_*20+o*16, 28), row(at(n, e, .26)-f_*26+o*20, 33), row(at(n, e, .46)-f_*16+o*12, 19)], 20)
    cord(spline([row(at(n, e, .16)+f_*34-o*3, 15), row(at(n, e, .45)+f_*27-o*5, 14), row(at(n, e, .86)+f_*18-o*4, 14)], 5), 22)


def foot(ankle, out, side, scale=.9):
    """A bare foot in the same clay as its leg. ankle: the joint, some 65 over the ground; side: 1 if the little toe is at the viewer's right."""
    q0 = np.array([ankle[0], 0, ankle[2]], float)
    k, n = np.cos(np.radians(out)), np.sin(np.radians(out))
    to = lambda x, y, z: q0+np.array([side*x*k+z*n, y, -side*x*n+z*k])*scale
    ax = np.array([[k, 0, -n], [0, 1, 0], [n, 0, k]])
    line_ = lambda rows, kk: cord(spline([(*to(x, y, z), r*scale) for x, y, z, r in rows], 4), kk)
    blob = lambda q, r, kk, cut=False: oval(to(*q), np.array(r, float)*scale, kk, cut, ax)
    blob((0, 29, -30), (30, 30, 33), 14)
    line_([(0, 124, -22, 22), (0, 80, -29, 22), (0, 40, -34, 26)], 12)
    line_([(0, 86, -8, 31), (0, 50, -4, 32), (0, 34, 34, 31)], 12)
    line_([(0, 28, -30, 27), (0, 27, 40, 31)], 14)
    blob((-32, 82, -6), (10, 15, 13), 10)
    blob((32, 73, -12), (10, 15, 13), 10)
    line_([(0, 92, 4, 32), (-1, 68, 42, 32), (-2, 47, 86, 28), (-3, 32, 122, 22)], 16)
    line_([(-20, 28, 60, 22), (-27, 24, 112, 21), (-27, 20, 138, 18)], 12)
    line_([(18, 24, 20, 23), (28, 21, 76, 20), (33, 18, 112, 17)], 12)
    for i, (x, z, r) in enumerate(((-29, 192, 15.5), (-7, 196, 12), (10, 187, 11.5), (24, 173, 11), (37, 156, 10.5))):
        z0 = 132-7*i
        line_([(x*.94, 22, z0, r*.94), (x, 24, (z0+z)/2+4, r*.84), (x, 15, z-6, r), (x, 12, z, r*.88)], 3.4)
        blob((x, 14+r*.9, z), (r*.5, 2.2, r*.46), 1.5, True)


def arm(rows, side, k=18, strong=1.):
    """An arm down to the wrist. rows: shoulder, upper arm, elbow, forearm, wrist with radii. side: 1 at the viewer's right."""
    p = np.array(rows, float)
    limb(p, k)
    sh, el, wr = p[0], p[len(p)//2], p[-1]
    out = np.array([side, 0, 0.])
    at = lambda u, v, t: u[:3]+(v[:3]-u[:3])*t
    back = np.array([0, 0, -1.])
    limb([(*(at(sh, el, .02)+out*16-back*4), 33), (*(at(sh, el, .24)+out*17), 35), (*(at(sh, el, .5)+out*8), 17)], 18)
    limb([(*(at(sh, el, .34)-back*20), 20*strong), (*(at(sh, el, .6)-back*21), 26*strong), (*(at(sh, el, .9)-back*12), 14)], 14)
    limb([(*(at(sh, el, .26)+back*20), 22*strong), (*(at(sh, el, .55)+back*22), 26*strong), (*(at(sh, el, .9)+back*16), 14)], 14)
    f_ = unit(wr[:3]-el[:3])
    o2 = unit(np.cross(f_, np.cross(out, f_))) if abs(out@f_) < .95 else back
    limb([(*(at(el, wr, .04)+o2*9), 22), (*(at(el, wr, .3)+o2*12), 25*strong), (*(at(el, wr, .72)+o2*3), 12)], 14)
    oval(el[:3]+back*25, (14, 15, 12), 10)


def curtain(rows, k=13):
    """Cloth that hangs: one cord for every fold, side by side."""
    for q in rows:
        p = spline([tuple(map(float, u)) for u in q], 6)
        long = float(np.linalg.norm(np.diff(np.array(p)[:, :3], axis=0), axis=1).sum())
        cord(spline([tuple(map(float, u)) for u in q], max(6, int(long/(len(q)-1)/14))), k)


def hair_line(az, line):
    return float(np.interp(abs(az), *line))


# ---- the youth with the roll, before the western group ----

MAN = Frame([(0, 0, 0, 0, 0), (700, 8, 26, 2, 0), (880, 12, 42, 3, -1), (1050, 12, 62, 1, 0), (1200, 12, 84, 0, 0), (1330, 12, 92, -1, 1), (1440, 8, 104, -2, 0), (1540, 2, 112, 0, 0)])


def chest(F, top, mid, k=1.):
    """A man's trunk in large calm planes: two flat plates with a straight lower edge, the arch of the ribs, a smooth belly."""
    for q in (-1, 1):
        F.oval((q*74, top-86, 62), (82, 58, 36), 30)
        F.oval((q*122, top-90, 14), (46, 74, 58), 34)
        F.oval((q*118, top-250, -12), (38, 110, 70), 44)
        cord(spline([F(q*6, top+52, 0, 44), F(q*66, top+22, -14, 46), F(q*132, top-14, -22, 50)], 5), 36)
        cord(spline([F(q*14, top+18, 68, 6), F(q*76, top+18, 56, 7), F(q*140, top-2, 18, 6)], 5), 18)
    on = lambda x, y, r: (*(front(*F(x, y)[:2]) or F(x, y, 90)), r)
    crease(None, [on(0, top-20, 12), on(0, top-84, 13), on(0, top-136, 15)], -9*k)
    crease(None, [on(0, top-166, 17), on(0, mid+70, 18), on(0, mid-20, 17)], -6*k)
    for q in (-1, 1):
        crease(None, [on(q*10, top-138, 10), on(q*58, top-146, 12), on(q*104, top-138, 13), on(q*134, top-108, 12)], -7*k)
        crease(None, [on(q*12, top-164, 13), on(q*50, top-206, 17), on(q*84, top-262, 19), on(q*98, top-318, 18)], -5*k)
        crease(None, [on(q*66, mid+50, 17), on(q*70, mid-20, 18), on(q*62, mid-90, 16)], -5*k)
        oval(on(q*82, top-108, 0)[:3], (7, 7, 5), 4)
    crease(None, [on(-58, top-236, 15), on(0, top-240, 15), on(58, top-236, 15)], -3.5*k)
    oval(on(0, mid-12, 0)[:3], (7, 11, 9), 7, True)


def man_trunk():
    torso(MAN, [(810, 150, 104, 0), (880, 166, 112, 0), (940, 164, 108, 2), (1000, 150, 98, 4), (1050, 143, 95, 5), (1110, 146, 99, 4), (1180, 154, 106, 3), (1244, 160, 107, 0), (1288, 154, 96, -4), (1326, 128, 80, -7), (1358, 92, 62, -8), (1392, 62, 54, -6)], 10)
    cord(spline([(12, 1340, 68, 66), (10, 1406, 90, 54), (6, 1480, 104, 51), (2, 1530, 110, 49)], 5), 24)
    chest(MAN, 1316, 1050)
    for q in (-1, 1):
        cord(spline([MAN(q*10, 1350, 50, 8), (q*26+8, 1410, 142, 8), (q*38+4, 1474, 128, 6)], 5), 15)
        MAN.oval((q*78, 850, -52), (78, 84, 62), 30)  # the seat
        MAN.oval((q*122, 966, 40), (34, 34, 40), 28)  # the crest of the hip
        cord(spline([MAN(q*146, 946, 58, 10), MAN(q*110, 886, 86, 11), MAN(q*66, 832, 94, 10)], 5), 24)


LEGS = {'l': ((-84, 800, 20), (-76, 512, 40), (-52, 66, -10), -7, -1, .97), 'r': ((92, 800, 34), (74, 516, 66), (62, 66, 14), 7, 1, 1.04)}


def man_body():
    """He stands at rest, both arms down, and leans a little forward over the square."""
    s.reset([-300, 346, -150], [320, 1560, 280], 4.2)
    man_trunk()
    for q in LEGS.values():
        leg(*q[:5], big=q[5])
    arm([(-164, 1270, 82, 52), (-185, 1204, 77, 50), (-195, 1130, 68, 46), (-198, 1060, 60, 40), (-197, 1034, 62, 40), (-197, 970, 74, 40), (-194, 890, 86, 32), (-190, 836, 92, 27)], -1)
    paw((-186, 778, 102), (.06, -.98, .14), (.86, .0, -.42), 1.02, True, 'fist')
    arm([(188, 1268, 84, 52), (208, 1202, 79, 50), (216, 1126, 70, 46), (218, 1054, 64, 40), (217, 1028, 66, 40), (213, 962, 78, 40), (205, 886, 92, 32), (199, 834, 98, 27)], 1)
    paw((189, 776, 106), (-.1, -.98, .12), (-.9, .0, -.3), 1.02, False, 'fist')
    return mesh(12500)


def man_shanks():
    """From below the knees to the toes, in finer clay."""
    out = []
    for q in LEGS.values():
        x, z = q[2][0], q[2][2]
        s.reset([x-120, -4, z-110], [x+120, 500, z+230], 3.1)
        leg(*q[:5], big=q[5])
        x_, y_, z_ = np.ix_(*s.coord)
        s.field = np.maximum(s.field, y_-434).astype('f')
        foot((x, 66, z), q[3]*1.6, q[4], .93*q[5])
        out.append(mesh(3600, 1))
    return out


def man_roll():
    """The cloth is twisted into a thick roll from the right hip over the lap and goes in between the thighs."""
    s.reset([-170, 640, -170], [260, 1000, 290], 4.)
    for dy, dz, r in ((44, 2, 27), (4, 22, 31), (-38, 6, 29)):
        cord(spline([(-26, 716+dy*.4, 70+dz, r*.75), (-62, 766+dy*.55, 142+dz, r*.95), (-50, 808+dy*.85, 176+dz, r), (20, 846+dy, 188+dz, r), (104, 868+dy, 172+dz, r), (166, 878+dy, 116+dz*.6, r), (188, 882+dy, 36, r), (158, 884+dy, -50, r*.9), (60, 880+dy, -100, r*.8), (-30, 876+dy, -106, r*.6)], 7), 7)
    return mesh(3600)


def man_fall():
    """The other end of the cloth is rolled up in his left hand and falls behind the leg to the ground."""
    s.reset([-60, -4, -130], [260, 830, 240], 4.4)
    cord(spline([(184, 748, 30, 24), (172, 754, 104, 27), (162, 756, 176, 27)], 4), 8)
    oval((161, 757, 208), (13, 13, 9), 2, True)
    curtain([[(178, 756, 70, 20), (168, 680, 50, 22), (144, 540, 20, 22), (110, 300, -18, 24), (98, 4, -34, 27)], [(190, 752, 40, 20), (186, 650, 26, 24), (160, 520, 0, 24), (128, 300, -30, 24), (116, 4, -44, 26)],
             [(164, 752, 110, 13), (184, 690, 92, 18), (178, 610, 52, 18), (150, 480, 4, 20), (122, 290, -36, 20)], [(140, 740, 24, 20), (110, 560, -40, 26), (84, 300, -70, 28), (76, 4, -76, 32)], [(50, 700, -56, 24), (30, 400, -84, 28), (20, 4, -84, 32)]], 12)
    return mesh(3600)


def swept(ends, locks, pole, thick, swirl, ripple, strands, seed, deep):
    """Hair drawn back from the brow in soft waves. ends: how low it comes, by the direction about the head; pole: where its strands set out."""
    x, y, z = np.ix_(*s.coord)
    mid = np.array([0, 138, -8.])
    d = [(x-mid[0])/80, (y-mid[1])/100, (z-mid[2])/96]
    r_ = np.sqrt(d[0]**2+d[1]**2+d[2]**2)+1e-6
    P = unit(np.array(pole))
    U = unit(np.cross(P, [0, 0, 1]))
    V = np.cross(P, U)
    far = np.arccos(np.clip((d[0]*P[0]+d[1]*P[1]+d[2]*P[2])/r_, -1, 1))
    turn = np.arctan2(d[0]*V[0]+d[1]*V[1]+d[2]*V[2], d[0]*U[0]+d[1]*U[1]+d[2]*U[2])
    u = locks*(turn+swirl*far+ripple*(.13*np.sin(far*6.4+turn*2)+.05*np.sin(far*11-turn*3)))/(2*np.pi)
    n = np.floor(u) % locks
    own = lambda q: np.modf(np.abs(np.sin((n+seed)*q)*437.58))[0]
    f_ = u-np.floor(u)
    lock_ = np.sin(np.pi*f_)**.7
    strand = np.abs(np.sin(np.pi*(f_*strands+.25*np.sin(far*6+7*own(5.3)))))**.8
    swell = .5+.5*np.sin(far*(8+1.5*own(2.9))+6.3*own(7.7))
    a_, b_ = zip(*ends)
    low = np.interp(np.degrees(np.arctan2(x, z-mid[2])), a_, b_)+6*(1-lock_)-3+5*own(8.7)
    hair = ease((y-low)/12+.5)
    bulk = np.interp(y, [20, 90, 150, 200, 232, 262], [12, 15, 16, 15, 13, 11])*(.5+.5*ease((y-low)/26))*thick
    s.field -= (hair*(bulk*(.72+.28*swell)+(deep*lock_*(.5+.5*swell)+1.8*strand*lock_)*ease((far-.05)/.5)*(.25+.75*ease((2.85-far)/.6)))).astype('f')
    s.field = np.maximum(s.field, y-280).astype('f')


def back_hair(line, locks=17, pole=(.3, .5, .81), thick=1., deep=8., seed=3.1, strands=2, ripple=1., swirl=.12):
    """line: the edge of the hair, direction and height about the middle of the head in degrees."""
    d, b = line
    ends = []
    for u, v in zip(d, b):
        hit = L.cast_out(u, v)
        y_ = hit[0][1] if hit is not None else 118
        ends += [(u, y_)] if u == 0 else [(-u, y_), (u, y_)]
    swept(sorted(ends), locks, pole, thick, swirl, ripple, strands, seed, deep)


def neck_off(low=-10, keep=52, back=-50):
    """A head goes without its own neck: that of the body reaches up into it. What hangs behind the neck stays."""
    x, y, z = np.ix_(*s.coord)
    r_ = np.hypot(x, z+18)
    s.field = np.maximum(s.field, -np.maximum(np.maximum(y-low, r_-keep), back-z)).astype('f')


def skull(rows, axis, k):
    """s.section through the whole grid: that one stops 14 units off the skin, and full hair came out with flat discs there."""
    nodes = np.asarray(rows)
    t, a_, b_ = np.ix_(*(s.coord[i] for i in (axis, 1-axis, 2)))
    ac, bc, w_, d = s.cubic(rows, np.clip(t.ravel(), nodes[0, 0], nodes[-1, 0])).T[:, :, None, None]
    r_ = np.sqrt(((a_-ac)/w_)**2+((b_-bc)/d)**2)
    field = np.maximum((r_-1)*np.minimum(w_, d), np.maximum(nodes[0, 0]-t, t-nodes[-1, 0]))
    s.blend(tuple(slice(None) for _ in range(3)), field.swapaxes(0, axis), k)


def face(over, *k, **q):
    """L.youth with room about it for full hair."""
    was = s.reset, s.section
    s.reset = lambda low, high, step: was[0]([-150, -136, -186], [150, 300, 140], 1.7)
    s.section = skull
    try:
        return L.youth(lambda: (over(), neck_off()), *k, **q)
    finally:
        s.reset, s.section = was


def calm(eye=1.):
    """The plane of the brow goes smoothly over into the forehead, the eyes are wide and lie near the surface, the lips are full and go round the jaw in a long line."""
    for q in (-1, 1):
        oval((q*30, 162, 69), (38, 20, 13), 18)
        oval((q*22, 62, 66), (20, 20, 14), 14)
        oval((q*32, 120, 66), (18.5*eye, 13*eye, 19), 1.5)
        cord(spline([(q*13, 117, 79, 1.8), (q*22, 120+11*eye, 86.5, 2.7), (q*36, 120+11.6*eye, 84, 2.9), (q*53, 118, 67.5, 2.1)], 4), 1.2)
        cord(spline([(q*13, 116.5, 79, 1.6), (q*24, 120-10*eye, 83.5, 2), (q*38, 120-10*eye, 81, 2), (q*52, 117, 68, 1.6)], 4), 1.2)
        cord(spline([(0, 60.8, 87, 3.6), (q*10, 62.4, 86, 4), (q*22, 60.4, 81, 3.6), (q*34, 56.8, 72.5, 1.8)], 4), 2.5)
        cord(spline([(0, 50.2, 86, 5), (q*11, 50.6, 84.6, 4.8), (q*23, 52.8, 79, 3.8), (q*33, 56, 72, 1.8)], 4), 2.5)
        cord(spline([(0, 55.8, 94.5, 1.6), (q*10, 56.9, 92, 1.6), (q*22, 56.6, 85.5, 1.5), (q*36, 54.8, 73.5, 1.3)], 4), 1., True)


def man_head(seed=3.1, wave=True, knit=-1.):
    """A broad calm face; the hair waved back from the brow, full at the temple."""
    line = ([0, 30, 48, 62, 74, 88, 100, 124, 150, 180], [43, 42, 36, 24, 8, 2, -20, -32, -36, -36])
    def over():
        back_hair(line, 21, (.08 if seed < 4 else -.1, .26, .96), 1.15, 9. if wave else 11., seed, 2, 1.9, .05)
        calm()
        for q in (-1, 1):
            L.ear(q, 78, 106, -2, 1.05)
    return face(over, knit, 1., 1.1, 0., 1.05, 9000, 2.)


# ---- the two women behind him ----

# what differs in the two, who are else one another's image in a mirror: shift of the trunk over the legs, the bare leg, the head
SHE = {'right': dict(shift=0, knee=(-88, 495, 55), ankle=(-116, 66, 12), out=-34, head=(-24, 1392, 50, -12, 3, 3), seed=3.1), 'left': dict(shift=-22, knee=(-60, 495, 60), ankle=(-66, 66, 22), out=-26, head=(-30, 1390, 48, -13, 3, -2), seed=5.7)}


def she_trunk(who):
    d = SHE[who]['shift']
    F = Frame([(0, 0, 0, 0, 0), (700, 2, 2, 0, 0), (860, 4, 8, 2, 2), (1000, 2+d*.5, 18, 0, 0), (1160, -6+d, 30, -3, -1), (1280, -10+d, 26, -4, -1), (1400, -16+d, 30, 0, 0), (1480, -22+d, 36, 0, 0)])
    torso(F, [(740, 138, 102, 0), (800, 152, 110, 0), (860, 148, 106, 0), (920, 130, 96, 2), (975, 113, 88, 3), (1030, 111, 87, 3), (1090, 121, 90, 2), (1150, 129, 92, 1), (1204, 130, 86, -2), (1246, 112, 71, -5), (1280, 78, 54, -7), (1308, 49, 43, -6)], 10)
    cord(spline([(*F(0, 1240, -14), 58), (*F(0, 1296, -6), 47), (*F(0, 1350, -2), 43), (*F(0, 1400, -2), 42), (*F(0, 1440, -2), 40)], 5), 30)
    for q in (-1, 1):
        F.oval((q*60, 1138, 74), (43, 44, 38), 28)
        F.oval((q*62, 1172, 60), (44, 48, 32), 36)
        F.oval((q*64, 1134, 110), (7, 7, 6), 7)
        cord(spline([F(q*6, 1318, -2, 33), F(q*60, 1294, -12, 37), F(q*116, 1258, -16, 41)], 5), 30)
        cord(spline([F(q*14, 1284, 46, 4), F(q*62, 1284, 40, 5), F(q*118, 1262, 10, 5)], 5), 20)
        F.oval((q*70, 820, -48), (72, 80, 60), 30)
    on = lambda x, y, r: (*(front(*F(x, y)[:2]) or F(x, y, 90)), r)
    crease(None, [on(0, 1210, 14), on(0, 1130, 15), on(0, 1060, 15), on(0, 980, 15)], -5)
    oval(on(0, 952, 0)[:3], (7, 10, 9), 7, True)
    return F


def she_body(who='right'):
    """Her trunk, the bare leg to below the knee, the arm at her side that comes forward to the twigs."""
    q = SHE[who]
    s.reset([-240, 346, -130], [240, 1450, 250], 3.9)
    F = she_trunk(who)
    d = q['shift']
    leg((-68, 790, 14), q['knee'], q['ankle'], q['out']*.6, -1, .93)
    arm([(-136+d, 1216, 18, 45), (-158+d, 1146, 22, 41), (-168+d*.8, 1060, 30, 37), (-168+d*.7, 985, 38, 33), (-164+d*.6, 955, 46, 33), (-146, 890, 84, 32), (-114, 822, 136, 26), (-94, 780, 164, 21)], -1, strong=.8)
    paw((-70, 728, 190), (.34, -.92, .2), (.5, .06, -.86), .92, True, 'rest')
    arm([(132+d, 1214, 12, 45), (164+d, 1146, 8, 41), (188+d*.7, 1060, 6, 37), (194+d*.5, 985, 14, 33), (190, 955, 24, 33), (168, 890, 66, 32), (128, 812, 122, 26), (104, 774, 148, 21)], 1, strong=.8)
    return mesh(10500)


def she_shank(who='right'):
    q = SHE[who]
    (x, _, z), big = q['ankle'], .93
    s.reset([x-120, -4, z-110], [x+120, 490, z+210], 3.1)
    leg((-68, 790, 14), q['knee'], q['ankle'], q['out']*.6, -1, big)
    s.field = np.maximum(s.field, np.ix_(*s.coord)[1]-434).astype('f')
    foot((x, 66, z), q['out'], -1, .84)
    return mesh(3600, 1)


def she_sling(who='right'):
    """A broad band of cloth comes out between arm and body, lies over her other forearm and is gathered in the lap by the hand under it."""
    s.reset([-130, 560, -130], [300, 1080, 270], 3.9)
    way = [((132, 1010, -40), (128, 980, 30), (92, 922, 100), (30, 856, 150), (-28, 800, 172), (-58, 762, 176)), ((160, 1000, 0), (152, 950, 62), (112, 880, 122), (50, 812, 168), (-8, 758, 188), (-36, 730, 184)),
           ((192, 990, 14), (186, 924, 72), (146, 838, 132), (88, 770, 172), (34, 730, 190), (0, 712, 188)), ((206, 976, 6), (214, 900, 50), (184, 806, 108), (128, 742, 152), (74, 712, 172), (36, 700, 176)),
           ((206, 970, -10), (226, 890, 20), (210, 800, 70), (160, 736, 112), (110, 712, 136), (70, 704, 146))]
    wide_ = ((20, 20, 22, 23, 20, 14), (24, 28, 31, 30, 25, 16), (26, 31, 35, 33, 27, 17), (24, 30, 34, 31, 24, 15), (20, 26, 30, 26, 20, 13))
    for q, r in zip(way, wide_):
        cord(spline([(*u, v) for u, v in zip(q, r)], 9), 9)
    p = np.array([[np.array(u, float) for u in q] for q in way])
    for i in range(4):  # the sheet under the folds
        for t in (.3, .7):
            mid = p[i]*(1-t)+p[i+1]*t-np.array([.05, .5, .86])*9
            cord(spline([(*mid[j], wide_[i][j]*(1-t)+wide_[i+1][j]*t) for j in range(6)], 9), 12)
    for q in (((150, 716, 126, 12), (96, 700, 176, 14), (40, 690, 200, 14), (-8, 690, 204, 11)),):  # the lower edge of the pouch turns up over her other hand
        cord(spline(q, 7), 14)
    return mesh(4600)


def she_cloth(who='right'):
    """From the arm the cloth falls behind her to the stone and closes about the other leg, which stands back; a narrow end hangs between the knees."""
    s.reset([-170, -4, -270], [270, 1000, 220], 4.7)
    limb([(70, 790, 0, 86), (72, 640, -4, 76), (70, 500, -26, 58), (58, 330, -84, 54), (36, 160, -142, 44), (22, 60, -176, 40)], 20)
    curtain([[(182, 940, -76, 20), (168, 620, -120, 26), (106, 300, -172, 28), (42, 2, -214, 28)], [(200, 920, -44, 22), (176, 620, -80, 28), (118, 300, -134, 29), (54, 2, -186, 28)], [(196, 860, 0, 22), (168, 620, -38, 28), (112, 300, -96, 29), (54, 2, -152, 27)],
             [(172, 800, 46, 20), (138, 600, 6, 26), (88, 300, -60, 27), (38, 2, -118, 26)], [(130, 780, -90, 30), (86, 400, -150, 32), (20, 2, -204, 32)], [(60, 760, -90, 34), (28, 400, -126, 34), (-6, 2, -160, 34)], [(-30, 740, -80, 32), (-40, 400, -100, 32), (-46, 2, -122, 32)]], 14)
    curtain([[(8, 724, 152, 14), (4, 650, 128, 17), (-4, 540, 92, 17), (-14, 380, 42, 17), (-12, 200, 0, 18), (-10, 2, -44, 21)], [(34, 716, 144, 14), (34, 640, 114, 16), (26, 540, 78, 15), (14, 380, 26, 15), (10, 200, -26, 16), (8, 2, -78, 18)]], 7)
    foot((22, 66, -196), 16, 1, .8)
    mid = (60, -60)
    for rows, high in (([(0, 660, 10), (8, 440, 12), (14, 220, 13), (16, 60, 14)], 11), ([(36, 700, 11), (44, 440, 13), (52, 220, 14), (56, 60, 15)], 11)):
        fold(rows, high, mid)
    return mesh(6800)


def leaf(p, way, up, long=74, wide_=17):
    """One leaf of laurel: thick in the middle, pointed, a groove along its rib."""
    d = unit(np.array(way, float))
    n = np.array(up, float)
    n = unit(n-d*(n@d))
    ax = np.array([np.cross(n, d), d, n])
    p = np.array(p, float)
    oval(p+d*long*.44, (wide_, long*.4, 6), 4, axes=ax)
    cord([(*(p+d*long*.6), wide_*.5), (*(p+d*long), 2.6)], 7)
    cord([(*(p-d*10), 4), (*(p+d*long*.3), 4)], 4)
    crease(None, [(*(p+d*long*t+n*5), 2.6) for t in (.15, .35, .55, .8)], -3)


def she_laurel(who='right'):
    """A branch of laurel lies in the pouch of the cloth, from the hand up to the other forearm."""
    s.reset([-170, 570, 90], [200, 880, 300], 3.)
    cord(spline([(-40, 708, 214, 5), (4, 728, 222, 5), (50, 746, 219, 4.6), (90, 782, 203, 4)], 5), 3)
    for p, way in (((98, 788, 198), (.66, .72, -.25)), ((86, 776, 204), (.98, .1, -.3)), ((66, 760, 212), (.2, .96, -.1)), ((50, 748, 217), (.9, -.38, -.12)), ((26, 734, 220), (.05, .98, -.02)), ((10, 726, 221), (.72, -.68, .0)), ((-16, 716, 219), (-.1, .98, .0)), ((-28, 713, 218), (.25, -.95, -.05))):
        leaf(p, way, (.05, .3, 1), 84, 22)
    return mesh(2400)


def she_head(seed=3.1, long=1., sway=5., deep=9.):
    """A full oval face; the hair is drawn back over the ears in waves and falls behind the neck to the shoulders. long: how far; sway: how wavy."""
    line = ([0, 30, 48, 62, 76, 90, 104, 124, 150, 180], [43, 41, 34, 20, 2, -16, -44, -56, -60, -62])
    def more():
        back_hair(line, 21, (.06, .26, .96), 1.2, deep, seed, 2, 2.1, .04)
        for i, a_ in enumerate(np.arange(-98, 99, 14)):  # strands round the back of the head, from ear to ear; below the ears they draw together behind the neck
            rows = []
            for y_, r_ in ((176, 66), (154, 75), (128, 79), (96, 79), (62, 76), (28, 72), (-6, 68), (-40, 65), (-72, 59), (-98+18*abs(a_)/98+8*(i % 2), 49)):
                y_ = y_ if y_ > 90 else 90-(90-y_)*long
                b_ = np.radians(a_*(1-.34*np.clip((84-y_)/110, 0, 1)))
                o, t = np.array([np.sin(b_), 0, -np.cos(b_)]), np.array([-np.cos(b_), 0, -np.sin(b_)])
                q_ = np.array([0, y_, -16])+o*(r_+.8*sway*np.cos(y_/15+i*1.9))*[1.04, 0, 1]+t*np.sin(y_/17+i*.5+seed)*sway
                rows.append((*q_, 16 if r_ > 60 else 10))
            cord(spline(rows, 6), 9)
        if long < 1:  # combed over the brow in a soft roll
            cord(spline([(-80, 128, 12, 12), (-72, 166, 40, 14), (-44, 192, 66, 15), (0, 201, 76, 15), (44, 192, 66, 15), (72, 166, 40, 14), (80, 128, 12, 12)], 6), 10)
        calm()
    v, f = face(more, -1.5, 1.06, .97, 0., .92, 9000, 1.)
    k = ease((v[:, 2]+10)/30)
    v[:, 0] *= 1-k*(1-np.interp(v[:, 1], [0, 24, 60, 96], [.97, .94, .95, 1.]))  # a woman's softer jaw
    return v, f


def her(part, who):
    """The one at the viewer's left is the mirror image."""
    parts = part if isinstance(part, list) else [part]
    return parts if who == 'right' else [(np.asarray(v, float)*[-1, 1, 1], f[:, ::-1]) for v, f in parts]


def her_head(who):
    x, y, z, yaw, nod, tilt = SHE[who]['head']
    return her([put(wide(she_head(SHE[who]['seed']), 1.05), .9, (x, y, z), yaw, nod, tilt)], who)


# ---- the woman with the open book, before the eastern group ----

READER = Frame([(0, 0, 0, 0, 0), (700, 6, 24, 0, 0), (880, 14, 44, 2, 0), (1040, 26, 58, 0, 0), (1200, 30, 72, -2, 0), (1330, 24, 76, -1, 0), (1440, 10, 82, 0, 0), (1540, 2, 88, 0, 0)])
R_LEGS = ((-58, 830, 24), (-62, 540, 62), (-62, 66, 16)), ((82, 830, 22), (70, 540, 40), (50, 66, 6))


def reader_trunk():
    F = READER
    torso(F, [(800, 154, 112, 0), (870, 164, 118, 0), (930, 158, 114, 0), (985, 138, 104, 2), (1040, 126, 98, 3), (1095, 126, 98, 3), (1160, 138, 102, 2), (1224, 147, 104, 1), (1294, 150, 98, -2), (1342, 130, 79, -5), (1378, 88, 60, -7), (1408, 54, 48, -6)], 10)
    cord(spline([(*F(0, 1330, -14), 62), (*F(0, 1386, -4), 51), (*F(0, 1446, 0), 47), (*F(0, 1500, 0), 45), (*F(0, 1540, 0), 42)], 5), 30)
    for q in (-1, 1):
        F.oval((q*72, 1238, 84), (44, 44, 38), 32)
        F.oval((q*74, 1274, 66), (48, 50, 34), 42)
        F.oval((q*77, 1236, 120), (7, 7, 6), 7)
        cord(spline([F(q*6, 1414, -4, 36), F(q*68, 1388, -14, 42), F(q*138, 1346, -20, 47)], 5), 32)
        cord(spline([F(q*14, 1380, 50, 4), F(q*70, 1382, 44, 5), F(q*136, 1356, 10, 5)], 5), 22)
        F.oval((q*78, 880, -56), (80, 88, 64), 32)
    on = lambda x, y, r: (*(front(*F(x, y)[:2]) or F(x, y, 90)), r)
    crease(None, [on(0, 1310, 15), on(0, 1220, 16), on(0, 1120, 16), on(0, 1050, 16)], -5)


def reader_body():
    """She stands at rest, bare to the waist; both forearms come forward to the book."""
    F = READER
    s.reset([-310, 776, -130], [340, 1560, 300], 4.1)
    reader_trunk()
    arm([(-122, 1304, 52, 50), (-176, 1222, 44, 47), (-205, 1110, 44, 43), (-212, 1030, 52, 39), (-206, 1000, 60, 39), (-190, 930, 122, 38), (-156, 850, 192, 31), (-134, 812, 216, 25)], -1, strong=.85)
    arm([(178, 1304, 52, 50), (232, 1222, 44, 47), (258, 1110, 44, 43), (262, 1030, 50, 39), (256, 1000, 58, 39), (236, 930, 108, 38), (200, 850, 172, 31), (180, 812, 198, 25)], 1, strong=.85)
    return mesh(10500)


def reader_hands():
    """The hands hold the book by its lower corners, their backs to the front."""
    out = []
    for q, rows, at, along, up in ((-1, [(-190, 930, 122, 38), (-156, 850, 192, 31), (-134, 812, 216, 25)], (-110, 752, 250), (.34, -.88, .24), (.62, .1, -.76)), (1, [(236, 930, 108, 38), (200, 850, 172, 31), (180, 812, 198, 25)], (160, 752, 236), (-.3, -.9, .18), (-.7, .06, -.7))):
        s.reset([at[0]-110, 620, 90], [at[0]+110, 885, 320], 3.)
        limb(rows, 14)
        paw(at, along, up, .98, q < 0, 'rest')
        out.append(mesh(2200, 1))
    return out


def reader_book():
    """A thick open book, its pages swell from the back; the lower corners stand out."""
    s.reset([-240, 620, 90], [230, 1000, 330], 3.)
    x, y, z = np.ix_(*s.coord)
    spine = np.array([-26., 0, 282])
    for q, far, drop in ((-1, 158, -44), (1, 176, 34)):
        u = (x-spine[0])*q
        t = np.clip(u/far, 0, 1)
        rise = drop*t
        face_ = spine[2]-(182 if q < 0 else 62)*t**1.2+17*np.sin(np.pi*np.minimum(t*1.5, 1))-6
        up = 852+rise+9*np.sin(np.pi*t)
        face_ = face_+(y-740)*.13
        box = np.maximum(np.maximum(np.abs(u-far/2)-far/2, np.abs(y-up)-126), np.maximum(z-face_, face_-30-z))
        cover = np.maximum(np.maximum(np.abs(u-far/2-2)-far/2-5, np.abs(y-up)-132), np.maximum(z-face_+27, face_-38-z))
        s.field = np.minimum(s.field, np.minimum(box, cover)).astype('f')
    crease(None, [(-26, 732, 282, 7), (-26, 840, 296, 7), (-26, 970, 312, 7)], -7)
    return mesh(2600, 1)


def reader_skirt():
    """Thin cloth from the waist to the ankles: the legs show through, a bundle of folds hangs between them and the sides fall straight."""
    s.reset([-270, -4, -170], [290, 1010, 250], 4.6)
    F = READER
    torso(F, [(700, 150, 104, 0), (800, 168, 120, 0), (870, 172, 124, 0), (930, 163, 118, 0), (985, 142, 108, 2), (1006, 134, 104, 2)], 12)
    for (h, n, e), q in zip(R_LEGS, (-1, 1)):
        limb([(*h, 104), (h[0]*.5+n[0]*.5, 690, 50, 96), (n[0], 560, n[2]+10, 73), (n[0], 500, n[2], 67), (n[0]*.7+e[0]*.3, 380, n[2]*.6-4, 70), (e[0], 220, e[2]+4, 55), (e[0], 100, e[2], 45)], 26)
        oval((n[0], 540, n[2]+46), (40, 46, 30), 24)
    limb([(8, 760, 0, 96), (4, 560, -10, 84), (0, 330, -30, 76), (-4, 120, -46, 66)], 30)  # what fills the space behind
    for rows in ([(-150, 900, 10, 22), (-176, 700, 4, 25), (-164, 480, -10, 25), (-134, 260, -26, 23), (-112, 2, -40, 24)], [(-130, 860, -50, 30), (-158, 620, -60, 31), (-144, 380, -66, 30), (-106, 2, -78, 28)],
                 [(176, 900, 6, 22), (190, 700, -4, 25), (168, 480, -20, 25), (132, 260, -34, 23), (106, 2, -48, 24)], [(160, 860, -50, 30), (170, 620, -64, 31), (144, 380, -72, 30), (96, 2, -84, 28)], [(60, 860, -96, 38), (50, 480, -108, 36), (36, 2, -108, 32)], [(-50, 860, -92, 38), (-50, 480, -104, 36), (-44, 2, -106, 32)]):
        curtain([rows], 15)
    curtain([[(-8, 760, 154, 14), (-10, 620, 144, 18), (-12, 440, 116, 19), (-14, 240, 84, 19), (-18, 2, 62, 22)], [(20, 756, 154, 14), (18, 620, 142, 18), (14, 440, 110, 18), (8, 240, 74, 18), (4, 2, 48, 20)], [(42, 750, 140, 13), (42, 620, 120, 16), (36, 440, 84, 16), (28, 240, 50, 16), (22, 2, 30, 18)]], 6)
    for rows, high in (([(-96, 760, 10), (-52, 690, 12), (-22, 600, 11)], 7), ([(126, 780, 10), (84, 700, 12), (52, 610, 11)], 7), ([(-112, 560, 9), (-104, 340, 11), (-94, 130, 12)], 8), ([(118, 560, 9), (100, 340, 11), (84, 130, 12)], 8), ([(-20, 640, 9), (-40, 560, 11), (-84, 500, 10)], 5), ([(36, 640, 9), (56, 560, 11), (98, 500, 10)], 5)):
        fold(rows, high, by=front)
    s.field = np.maximum(s.field, np.ix_(*s.coord)[1]-996).astype('f')
    return mesh(7600)


def reader_feet():
    out = []
    for (_, _, e), o, q in zip(R_LEGS, (-10, 14), (-1, 1)):
        s.reset([e[0]-110, -4, e[2]-90], [e[0]+110, 190, e[2]+215], 3.1)
        limb([(e[0], 210, e[2]-2, 40), (e[0], 130, e[2]-4, 35), (e[0], 66, e[2], 32)], 14)
        foot((e[0], 66, e[2]), o, q, .88)
        out.append(mesh(2400, 1))
    return out


# ---- the two youths behind her: laurel at the viewer's left, the lyre at the right ----

HE = {'lyre': dict(head=(-20, 1408, 48, -8, 4, 2), seed=5.3), 'laurel': dict(head=(-22, 1408, 48, -10, 5, 2), seed=3.4)}
H_LEG = ((-76, 800, 16), (-86, 500, 58), (-106, 66, 14), -16, -1, .97)
H_LEG2 = ((72, 800, 0), (58, 500, -6), (2, 66, -124), 6, 1, .95)


def he_trunk():
    F = Frame([(0, 0, 0, 0, 0), (700, 2, 2, 0, 0), (860, 2, 8, 2, 1), (1000, 0, 20, 0, 0), (1160, -6, 34, -2, -1), (1290, -10, 32, -3, -1), (1400, -16, 32, 0, 0), (1480, -20, 38, 0, 0)])
    torso(F, [(740, 138, 100, 0), (800, 148, 108, 0), (860, 146, 104, 0), (920, 136, 95, 2), (975, 129, 92, 3), (1030, 132, 95, 3), (1096, 142, 101, 2), (1156, 148, 103, 0), (1206, 144, 93, -3), (1246, 120, 76, -6), (1280, 84, 59, -7), (1312, 56, 50, -6)], 10)
    cord(spline([(*F(0, 1256, -14), 64), (*F(0, 1312, -4), 52), (*F(0, 1372, 0), 48), (*F(0, 1440, 0), 46)], 5), 26)
    chest(F, 1240, 965, .9)
    for q in (-1, 1):
        cord(spline([F(q*10, 1266, 52, 7), F(q*22, 1322, 50, 7), F(q*34, 1382, 30, 6)], 5), 15)
        F.oval((q*72, 820, -50), (74, 80, 60), 30)
        F.oval((q*114, 900, 36), (32, 32, 38), 28)
        cord(spline([F(q*138, 884, 54, 10), F(q*104, 826, 82, 11), F(q*60, 774, 90, 10)], 5), 22)
    return F


def he_body(who):
    s.reset([-250, 346, -130], [260, 1480, 250], 4.)
    he_trunk()
    leg(*H_LEG[:5], big=H_LEG[5])
    if who == 'lyre':
        leg(*H_LEG2[:5], big=H_LEG2[5])
        oval((0, 756, 20), (56, 46, 62), 44)
        arm([(-152, 1200, 22, 49), (-178, 1122, 22, 46), (-190, 1030, 26, 42), (-188, 940, 36, 37), (-180, 910, 48, 37), (-146, 880, 104, 36), (-92, 862, 172, 29), (-60, 860, 204, 24)], -1)
        paw((-8, 852, 226), (.96, -.2, .12), (.05, .12, -.98), .96, True, 'rest')
        arm([(132, 1198, 18, 49), (168, 1120, 14, 46), (190, 1030, 16, 42), (200, 940, 24, 37), (200, 908, 34, 37), (190, 850, 78, 35), (174, 772, 134, 29), (160, 738, 160, 24)], 1)
        paw((116, 714, 186), (-.86, -.08, .48), (.06, .96, .26), .96, False, 'rest')
    else:
        arm([(-152, 1200, 22, 49), (-180, 1122, 24, 46), (-192, 1030, 30, 42), (-190, 940, 40, 37), (-184, 908, 52, 37), (-160, 862, 92, 35), (-122, 800, 144, 28), (-102, 766, 168, 23)], -1)
        paw((-76, 714, 192), (.34, -.92, .2), (.5, .06, -.86), .98, True, 'rest')
        arm([(132, 1198, 16, 49), (172, 1120, 12, 46), (198, 1030, 12, 42), (206, 940, 22, 37), (202, 908, 32, 37), (180, 862, 70, 35), (140, 792, 126, 28), (116, 758, 150, 23)], 1)
    return mesh(12000)


def he_shanks(who):
    out = []
    for q in (H_LEG, H_LEG2)[:2 if who == 'lyre' else 1]:
        x, _, z = q[2]
        s.reset([x-120, -4, z-110], [x+120, 500, z+220], 3.1)
        leg(*q[:5], big=q[5])
        s.field = np.maximum(s.field, np.ix_(*s.coord)[1]-434).astype('f')
        foot((x, 66, z), q[3]*1.5, q[4], .9)
        out.append(mesh(3500, 1))
    return out


def moved(part, x, y, z):
    return [(np.asarray(v, float)+[x, y, z], f) for v, f in (part if isinstance(part, list) else [part])]


def he_cape(who):
    """The cloth hangs from his shoulder behind him to the stone; a narrow end falls from the lyre past the knee."""
    s.reset([-210, -4, -280], [270, 1290, 220], 5.)
    curtain([[(112, 1254, -14, 12), (130, 1236, -54, 22), (176, 1130, -70, 26), (196, 900, -84, 28), (160, 560, -120, 30), (86, 260, -176, 30), (22, 2, -214, 30)], [(64, 1268, -26, 12), (70, 1244, -70, 24), (110, 1100, -100, 30), (136, 860, -118, 32), (108, 500, -160, 34), (26, 2, -226, 34)],
             [(20, 1274, -40, 12), (16, 1220, -84, 26), (40, 1040, -104, 32), (60, 800, -126, 34), (40, 420, -166, 36), (-4, 2, -222, 36)], [(-50, 1120, -92, 28), (-20, 900, -104, 32), (-10, 600, -124, 34), (-20, 300, -140, 36), (-34, 2, -166, 36)], [(160, 1200, -40, 12), (190, 1030, -50, 20), (192, 760, -64, 24), (152, 460, -98, 26), (64, 2, -180, 26)]], 22)
    curtain([[(150, 736, 150, 15), (152, 640, 104, 19), (134, 480, 50, 20), (96, 280, -18, 21), (62, 2, -86, 22)], [(128, 730, 160, 13), (130, 620, 110, 16), (112, 460, 52, 17), (76, 260, -22, 18), (46, 2, -94, 19)], [(168, 740, 120, 14), (172, 600, 62, 18), (148, 420, 2, 19), (106, 200, -64, 20), (72, 2, -116, 21)]], 9)
    curtain([[(6, 700, 30, 18), (2, 520, 26, 20), (-4, 300, -14, 21), (-8, 2, -70, 24)], [(-14, 690, 20, 16), (-18, 520, 10, 18), (-22, 300, -30, 20), (-26, 2, -84, 22)]], 9)
    return mesh(7200)


def he_lyre(who):
    """The lyre stands on his hand, leaning a little to his shoulder."""
    s.reset([-70, 660, 120], [230, 1070, 260], 2.9)
    t = np.radians(-6)
    def at(x, y, z=0, r=None):
        q = (84+x*np.cos(t)-y*np.sin(t), 770+x*np.sin(t)+y*np.cos(t), 206-y*.07+z)
        return q if r is None else (*q, r)
    oval(at(0, 6), (62, 46, 17), 3)
    oval(at(0, 62), (30, 24, 24), 8, True)
    for q in (-1, 1):
        cord(spline([at(q*44, 20, 0, 13), at(q*64, 66, 0, 12), at(q*66, 124, 0, 11), at(q*52, 176, 0, 10), at(q*58, 222, 0, 10), at(q*76, 250, 0, 9)], 6), 5)
        oval(at(q*76, 252), (13, 13, 11), 3)
    cord([at(-70, 204, 0, 9), at(70, 204, 0, 9)], 3)
    for x in (-30, -15, 0, 15, 30):
        cord([at(x*.7, 30, 8, 3.6), at(x, 206, 5, 3.6)], 1)
    cord([at(-34, 34, 12, 7), at(34, 34, 12, 7)], 3)
    return mesh(3200, 1)


def him(part, who):
    return her(part, 'right' if who == 'lyre' else 'left')


def he_head(who):
    x, y, z, yaw, nod, tilt = HE[who]['head']
    return him([put(wide(man_head(HE[who]['seed'], False, -.6), 1.04), .99, (x, y, z), yaw, nod, tilt)], who)


PARTS = {
    'man-body': lambda: [man_body()], 'man-shanks': man_shanks, 'man-roll': lambda: [man_roll()], 'man-fall': lambda: [man_fall()],
    'man-head': lambda: [put(wide(man_head()), .94, (1, 1452, 130), 0, 8, 0)],
}
for who in SHE:
    PARTS |= {f'{who}-{n}': (lambda f=f, who=who: her(f(who), who)) for n, f in (('body', she_body), ('shank', she_shank), ('sling', she_sling), ('cloth', she_cloth), ('laurel', she_laurel))}
    PARTS[who+'-head'] = lambda who=who: her_head(who)
PARTS |= {'reader-body': lambda: [reader_body()], 'reader-hands': reader_hands, 'reader-book': lambda: [reader_book()], 'reader-skirt': lambda: [reader_skirt()], 'reader-feet': reader_feet,
          'reader-head': lambda: [put(wide(she_head(1.7, .62, 1.6, 5.), 1.04), 1.02, (4, 1480, 104), 0, 1, 0)],
          'lyre-body': lambda: him(he_body('lyre'), 'lyre'), 'lyre-shanks': lambda: him(he_shanks('lyre'), 'lyre'), 'lyre-cape': lambda: him(he_cape('lyre'), 'lyre'), 'lyre-lyre': lambda: him(he_lyre('lyre'), 'lyre'), 'lyre-head': lambda: he_head('lyre'),
          'laurel-body': lambda: him(he_body('laurel'), 'laurel'), 'laurel-shanks': lambda: him(he_shanks('laurel'), 'laurel'), 'laurel-cloth': lambda: him(moved(she_cloth('right'), 8, -8, 0), 'laurel'), 'laurel-sling': lambda: him(moved(she_sling(), 10, -24, 6), 'laurel'),
          'laurel-laurel': lambda: him(moved(she_laurel(), 6, -18, 6), 'laurel'), 'laurel-head': lambda: he_head('laurel')}
PLACE = {'man': ((42, 0, 505), 0), 'reader': ((-14, 0, 530), 0), 'laurel': ((-372, BLOCK, 272), -14), 'lyre': ((312, BLOCK, 280), 12), 'right': ((378, BLOCK, 345), 22), 'left': ((-262, BLOCK, 340), -22)}  # where each stands in its group, and its turn


def wide(part, k=1.06):
    return part[0]*[k, 1, 1], part[1]


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    v, f = m.closed(*s.join(PARTS[name]()))
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), v.min(0).round(), v.max(0).round(), flush=True)


NEAR = {'body': 8200, 'shanks': 5200, 'shank': 2600, 'head': 6200, 'cloth': 4600, 'sling': 3000, 'laurel': 2000, 'roll': 2200, 'fall': 2200, 'hands': 3000, 'book': 1400, 'skirt': 5200, 'feet': 3000, 'cape': 4600, 'lyre': 2400}
FAR = {'body': 420, 'shanks': 200, 'shank': 110, 'head': 300, 'cloth': 260, 'sling': 180, 'laurel': 120, 'roll': 130, 'fall': 90, 'hands': 120, 'book': 70, 'skirt': 340, 'feet': 120, 'cape': 260, 'lyre': 160}
MASS = {'body': 90, 'shanks': 50, 'shank': 30, 'head': 60, 'cloth': 60, 'sling': 40, 'skirt': 80, 'cape': 50, 'book': 12, 'roll': 24}


def cut(v, f, y, up, near):
    """What lies above y, or below it, where near says so; the edge runs level."""
    side = (v[:, 1]-y)*(1 if up else -1)
    side = np.where(abs(side) < 1e-6, 1e-6, side)
    inside = side[f] > 0
    there = near(v[f].mean(1))
    keep = [f[inside.all(1) | ~there]]
    new, made = [], {}

    def on(a, b):
        k = (min(a, b), max(a, b))
        if k not in made:
            t = side[a]/(side[a]-side[b])
            made[k] = len(v)+len(new)
            new.append(v[a]+(v[b]-v[a])*t)
        return made[k]
    for q, w in zip(f[there & inside.any(1) & ~inside.all(1)], inside[there & inside.any(1) & ~inside.all(1)]):
        r = []
        for m in range(3):
            a, b = q[m], q[(m+1) % 3]
            if w[m]:
                r.append(a)
            if w[m] != w[(m+1) % 3]:
                r.append(on(a, b))
        keep.append(np.array([[r[0], r[m], r[m+1]] for m in range(1, len(r)-1)]))
    return np.vstack([v, *new]) if new else v, np.concatenate(keep)


def soothe(v, f, at, near, reach=30, times=24):
    """Evens out the skin round a seam. The pull fades to nothing at the edges of the band."""
    key, back = np.unique(np.round(v, 3), axis=0, return_inverse=True)
    back = back.ravel()
    g = back[f]
    g = g[(g[:, 0] != g[:, 1]) & (g[:, 1] != g[:, 2]) & (g[:, 0] != g[:, 2])]
    w = np.where(near(key), np.clip(1-abs(key[:, 1]-at)/reach, 0, 1), 0)
    w = np.minimum(1, w*1.6)[:, None]
    i, j = np.vstack([g[:, [0, 1]], g[:, [1, 2]], g[:, [2, 0]]]).T
    p, n = key.copy(), np.maximum(np.bincount(i, minlength=len(key)), 1)[:, None]
    for t in range(times*2):
        mean = np.stack([np.bincount(i, p[j, c], len(key)) for c in range(3)], 1)/n
        p += (mean-p)*w*(.55 if t % 2 == 0 else -.53)
    return p[back]


def sew(body, shank, at=389, wide=84, deep=120, rounds=12):
    """The thigh and the shin overlap below the knee. Both are cut level there and joined by a strip, so that the light runs on over the seam."""
    V, F = shank
    low = V[(abs(V[:, 1]-at) < 14) & ((wide > 60) | (np.hypot(V[:, 0], V[:, 2]) < wide))]
    groups = [low] if np.ptp(low[:, 0]) < 130 else [low[low[:, 0] < low[:, 0].mean()], low[low[:, 0] >= low[:, 0].mean()]]
    for _ in range(rounds):
        mids = np.array([q[:, [0, 2]].min(0)/2+q[:, [0, 2]].max(0)/2 for q in groups])
        own = np.hypot(low[:, None, 0]-mids[:, 0], low[:, None, 2]-mids[:, 1]).argmin(1)
        groups = [low[own == i] for i in range(len(mids))]
    axes = np.array([q[:, [0, 2]].min(0)/2+q[:, [0, 2]].max(0)/2 for q in groups])
    off = lambda p: np.hypot(p[:, None, 0]-axes[:, 0], p[:, None, 2]-axes[:, 1])
    near = lambda p: (abs(p[:, 1]-at) < deep) & (off(p).min(1) < wide)
    top, bottom = cut(*body, at+4, True, near), cut(V, F, at-4, False, lambda p: np.ones(len(p), bool))
    v, f = np.vstack([top[0], bottom[0]]), np.vstack([top[1], bottom[1]+len(top[0])])
    for n, (x, z) in enumerate(axes):
        rings = []
        for y in (at+4, at-4):
            r = np.unique(f[abs(v[f][:, :, 1]-y) < 1e-4])
            r = r[(off(v[r]).argmin(1) == n) & (off(v[r]).min(1) < wide)]
            rings.append(r[np.argsort(np.arctan2(v[r, 0]-x, v[r, 2]-z))])
        a, b = rings
        assert len(a) > 5 and len(b) > 5, (x, z, len(a), len(b))
        turn = lambda r: np.append(t := np.arctan2(v[r, 0]-x, v[r, 2]-z), t[0]+2*np.pi)
        p, q, i, j, out = turn(a), turn(b), 0, 0, []
        # the lower part swells or narrows to the width of the upper one, and the upper rim then lies on it: where two legs touch, the web between them would stand out
        ra, rb = np.hypot(v[a, 0]-x, v[a, 2]-z), np.hypot(v[b, 0]-x, v[b, 2]-z)
        ways = np.linspace(-np.pi, np.pi, 73)
        full = np.clip(np.interp(ways, p[:-1], ra, period=2*np.pi)/np.interp(ways, q[:-1], rb, period=2*np.pi), .88, 1.12)
        own = np.arange(len(v)) >= len(top[0])
        down = (at-4-v[:, 1])/wide
        own &= (down > -1e-4) & (down < 1) & (off(v).argmin(1) == n) & (off(v).min(1) < wide)
        k = 1+(np.interp(np.arctan2(v[own, 0]-x, v[own, 2]-z), ways, full)-1)*(1-np.clip(down[own], 0, 1))**2
        v[own, 0], v[own, 2] = x+(v[own, 0]-x)*k, z+(v[own, 2]-z)*k
        r = np.interp(p[:-1], q[:-1], np.hypot(v[b, 0]-x, v[b, 2]-z), period=2*np.pi)
        v[a, 0], v[a, 2] = x+r*np.sin(p[:-1]), z+r*np.cos(p[:-1])
        up = (v[:, 1]-at-4)/45
        web = (np.arange(len(v)) < len(top[0])) & (up > 1e-4) & (up < 1) & (off(v).argmin(1) == n) & (off(v).min(1) < wide)
        h = np.hypot(v[web, 0]-x, v[web, 2]-z)
        k = np.minimum(1, np.interp(np.arctan2(v[web, 0]-x, v[web, 2]-z), p[:-1], r, period=2*np.pi)*(1.05+.45*up[web])/np.maximum(h, 1e-6))
        v[web, 0], v[web, 2] = x+(v[web, 0]-x)*k, z+(v[web, 2]-z)*k
        while i < len(a) or j < len(b):
            if j == len(b) or (i < len(a) and p[i+1] <= q[j+1]):
                out.append((a[i], b[j % len(b)], a[(i+1) % len(a)]))
                i += 1
            else:
                out.append((a[i % len(a)], b[j], b[(j+1) % len(b)]))
                j += 1
        f = np.vstack([f, out])
    return soothe(v, f, at, lambda p: off(p).min(1) < wide), f


WRISTS = [((-146, 832, 203), (22, -38, 24)), ((191, 832, 184), (-20, -38, 26))]


def wrist(body, hands, p, d):
    """The same where the forearm goes over into the hand: p on its axis, d to the fingers."""
    y = -np.array(d, float)/np.linalg.norm(d)
    x = np.cross(y, (0, 0, 1.))
    x /= np.linalg.norm(x)
    R = np.array([x, y, np.cross(x, y)])
    v, f = sew(((body[0]-p)@R.T, body[1]), ((hands[0]-p)@R.T, hands[1]), 0, 48, 90)
    return v@R+p, f


def write():
    """Each group whole: three figures at their places, mm at the true size from the middle of its pedestal, the top of its plinth and the wall."""
    data = ''
    for fig in PLACE:
        own = [(n[len(fig)+1:], np.load(KEEP/(n+'.npz'))) for n in PARTS if n.startswith(fig+'-')]
        for tail, share in (('', NEAR), ('Far', FAR), ('Mass', MASS)):
            part = {n: L.plain(d['v'].astype(float), d['f'].astype(int), share[n]) for n, d in own if n in share}
            shins = 'shanks' if 'shanks' in part else 'shank'
            if not tail and 'cloth' in part:  # its thin edges come out of the grid as a saw
                part['cloth'] = soothe(*part['cloth'], 480, lambda p: np.ones(len(p), bool), 4000, 9), part['cloth'][1]
            if not tail and shins in part:
                part['body'] = sew(part['body'], part.pop(shins), *((418, 75, 120, 0) if fig == 'man' else (389, 84)))
            if not tail and fig == 'reader':
                v, f = part.pop('hands')
                left = v[f][:, :, 0].mean(1) < 20
                for (p, d), g in zip(WRISTS, (f[left], f[~left])):
                    part['body'] = wrist(part['body'], (v, g), p, d)
            v, f = s.join([turned(q, *PLACE[fig]) for q in part.values()])
            assert len(f) <= 32767 and len(v) <= 32767 and np.isfinite(v).all(), (fig, len(f), len(v))
            np.savez(KEEP/('_'+fig+(tail or 'Near')+'.npz'), v=v, f=f)
            print(fig+tail, len(f), end='  ')
            if not tail:  # the cut ends of the parts must not bend the light below the knees
                v, f = import_module('library-reliefs').creased(v, f, 70)
                assert len(v) <= 32767
            data += f"  {fig+tail}: '{s.pack(v*SIZE, f)}',\n"
    Path('lib/town/monuments/libraryCast.ts').write_text('// Generated by scripts/town/library-groups.py. The six figures of the two groups before the General Library, António Duarte, 1944-1950; mm at the true size from the middle of the pedestal, the top of the plinth and the wall, x to the viewer\'s right.\nexport const libraryCast = {\n'+data+'} as const;\n', encoding='utf-8', newline='\n')
    print()


if __name__ == '__main__':
    for q in sys.argv[1:]:
        for n in PARTS:
            if n == q or n.startswith(q+'-'):
                make(n)
    if 'write' in sys.argv:
        write()
