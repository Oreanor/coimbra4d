"""King João III by Francisco Franco, 1950. Millimetres from the middle of his pedestal at the soles, facing +Z.

Run python scripts/town/joao-iii.py with numpy and fast-simplification 0.2.0.
Portugal-95 was taken 18 degrees to his left from 23 m, commons-224 38 degrees from 17 m: both
cameras are solved from the edges of the pedestal. The other side is on the postcard
delcampe-2529287600. Drawn over portugal-95, its depth set by commons-224, then put in place.
What is read from them and what is guessed: dossiers/joao-iii.md.
The aim is a calm natural figure. Few broad folds, no copying of stains.
"""
from importlib import import_module
from pathlib import Path
import json
import subprocess
import sys
import numpy as np

s = import_module("camoes-lion")
oval, cord, section = s.oval, s.cord, s.section
K = 2.35  # the head and hands are modelled at a man's size


def finish(limit, passes=1):
    """Smooth, take the skin off and thin it gently, so that light runs evenly over it."""
    for _ in range(passes):
        s.soften()
    s.field[s.field == 0] = .01  # a face just on a node of the grid would be turned inside out
    walls = [w for i in range(3) for w in (np.moveaxis(s.field, i, 0)[0], np.moveaxis(s.field, i, 0)[-1])]
    whole = all(w.min() > 0 for w in walls)
    v, f = s.surface()
    s.field = None
    v, f = v*.01, f.astype('i')
    for agg in (2.5, 5, 7.5):
        if len(f) > limit*1.02:
            v, f = s.simplify(v, f, target_count=limit, agg=agg)
    edge = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]).astype('i8')*[len(v), 1]
    torn = np.setdiff1d(edge.sum(1), (edge//[len(v), 1]*[1, len(v)]).sum(1)).size
    assert not whole or torn < 8, f'{torn} torn edges'  # a sleeve is cut where it goes under the gown
    return v*100, f


def unfold(v, f):
    """Thinning can fold a face over at a sharp pleat. Draw its corners back among their neighbours."""
    v = v.astype('f8')
    for _ in range(40):
        a, b, c = (v[f[:, i]] for i in range(3))
        n = np.cross(b-a, c-a)
        total, count, near = np.zeros_like(v), np.zeros(len(v)), np.zeros_like(v)
        for i in range(3):
            np.add.at(total, f[:, i], n)
            np.add.at(count, f[:, i], 2)
            np.add.at(near, f[:, i], v[f[:, i-1]]+v[f[:, i-2]])
        rest = total[f].sum(1)-3*n
        over = (n*rest).sum(1) < -.25*np.linalg.norm(n, axis=1)*np.linalg.norm(rest, axis=1)
        if not over.any():
            break
        k = np.unique(f[over])
        v[k] = .5*v[k]+.5*near[k]/count[k][:, None]
    return v


def parted(v, f, axis, where, near):
    """Cut the faces near the joint along a plane, so that a joint can run straight. Shared edges get one common new corner."""
    side = v[:, axis] > where
    cut = {}
    v, new = list(v), []
    def across(a, b):
        key = (min(a, b), max(a, b))
        if key not in cut:
            t = (where-v[a][axis])/(v[b][axis]-v[a][axis])
            cut[key] = len(v)
            v.append(v[a]+t*(v[b]-v[a]))
        return cut[key]
    mixed = (np.ptp(side[f].astype('i'), axis=1) > 0) & near[f].any(1)
    for a, b, c in f[mixed]:
        while (side[a] == side[b]) or (side[a] == side[c]):  # a is the corner that stands alone
            a, b, c = b, c, a
        p, q = across(a, b), across(a, c)
        new += [(a, p, q), (p, b, c), (p, c, q)]
    return np.array(v), np.vstack([f[~mixed], np.array(new, dtype=f.dtype).reshape(-1, 3)])


def settle(part, v):
    """Depths that bring the outline to commons-224 as well: he turns a little to his right, his right elbow goes
    back, the gown is flat in front, the legs stand forward. Seen from portugal-95 nothing moves."""
    x, y, z = v.T
    turn = .3*np.clip(x+150, -900, 900)
    if part == 'trunk':
        go = .6*turn*np.clip((y-1130)/280, 0, 1)
    elif part == 'gown':
        middle = np.interp(y, [1100, 2700, 3800], [-110, -90, -40])
        go = (z-middle)*(np.interp(y, [1100, 2700, 3300, 3800], [.8, .86, .95, 1])-1)+np.interp(y, [1100, 2700, 3800], [50, 40, 0])+turn
        # Swept back behind the hand with the gloves. Above it the border lies on the chest and does not swell out.
        ramp = np.clip((-x-400)/np.interp(y, [2640, 3000], [160, 300]), 0, 1)
        go -= np.where(y > 2640, np.exp(-((y-2640)/780)**2), np.interp(y, [1100, 1800], [.55, 1]))*ramp*np.clip(.7*(z-middle), 0, 300)
    else:
        return v
    return np.column_stack([x, y, z+go])


# The camera of portugal-95: place, yaw, pitch, roll, focal length and middle of the picture. Metres from the middle of the pedestal.
EYE, LOOK, LENS = np.array([7.037, 2.26, 22.163]), (-.2986, -.0059, .0009), (2039.07, 378.18, 729.55)
SOLE, STAND, SIZE = 3.55, np.array([-.0715, 3.5634, .209]), 1.0152
TALL = 1.025  # the cameras give proportions only: all is brought to the 8.6 m of the register


def place(v):
    """From the drawing over portugal-95 to his place on the pedestal, along the rays of that camera."""
    v = v.astype('f8')
    yaw, pitch, roll = LOOK
    ahead = np.array([np.sin(yaw)*np.cos(pitch), np.sin(pitch), -np.cos(yaw)*np.cos(pitch)])
    side = np.array([np.cos(yaw), 0, np.sin(yaw)])
    up = np.cross(side, ahead)
    side, up = side*np.cos(roll)+up*np.sin(roll), up*np.cos(roll)-side*np.sin(roll)
    px, py = 205+(v[:, 0]/2.757+575)/4, 160+(1750-v[:, 1]/2.757)/4
    ray = ahead+np.outer((px-LENS[1])/LENS[0], side)-np.outer((py-LENS[2])/LENS[0], up)
    back = np.array([np.sin(.3), 0, np.cos(.3)])
    far = (SIZE*v[:, 2]/1000-(EYE-STAND)@back)/(ray@back)
    return (EYE+ray*far[:, None]-[0, SOLE, 0])*1000*TALL


def spline(rows, n=9):
    a = np.array(rows, dtype='f')
    u = np.arange(len(a), dtype='f')
    return s.cubic(np.column_stack([u, a]), np.linspace(0, u[-1], (len(a)-1)*n+1))


def P(px, py):
    """A point of portugal-95 enlarged four times, crop at (225, 160), to mm."""
    return (px-575)*2.757, (1750-py)*2.757


def at(px, py, z, r):
    return (*P(px, py), z, r)


def tubes(ang, valleys):
    """Unequal round folds between sharp valleys, given in degrees from the front. 0 in a valley, up to 1."""
    v = np.array(sorted(valleys), dtype='f')
    v = np.concatenate([[v[-1]-360], v, [v[0]+360]])
    i = np.clip(np.searchsorted(v, ang)-1, 0, len(v)-2)
    w = v[i+1]-v[i]
    return np.maximum(0, np.sin(np.pi*np.clip((ang-v[i])/w, 0, 1)))**.62*np.minimum(1, w/30)


def limb(rows):
    """A tube through these points, not yet laid into the grid."""
    a = spline(rows, 6)
    p, r = a[:, :3], a[:, 3]
    lo, hi = (p-r[:, None]).min(0)-90, (p+r[:, None]).max(0)+90
    sl, (x, y, z) = s.box((lo+hi)/2, (hi-lo)/2)
    best = np.full(np.broadcast_shapes(x.shape, y.shape, z.shape), 1e4, dtype='f')
    for i in range(len(p)-1):
        v = p[i+1]-p[i]
        q = [c-o for c, o in zip((x, y, z), p[i])]
        t = np.clip(sum(c*e for c, e in zip(q, v))/v.dot(v), 0, 1)
        np.minimum(best, np.sqrt(sum((c-t*e)**2 for c, e in zip(q, v)))-(r[i]+t*(r[i+1]-r[i])), out=best)
    return sl, x, y, z, best


def sleeve(rows, bend, k=20, wave=56, pitch=150, gather=40, slant=.3, lip=0):
    """A full soft tube gathered at the armhole. Its folds spread like a fan from the crook of the elbow and
    run on across the forearm, deep in the crook and dying away on the outer side. bend: shoulder, elbow, wrist."""
    sl, x, y, z, best = limb(rows)
    on = np.nonzero(abs(best) < 130)
    q = np.stack([c.ravel()[i] for c, i in zip((x, y, z), on)], 1)
    top, elbow, wrist = (np.array(b[:3]) for b in bend)
    full = bend[1][3]
    unit = lambda v: v/np.linalg.norm(v)
    down, fore = unit(elbow-top), unit(wrist-elbow)
    crook = elbow+unit(fore-down)*full*.95
    out, over = -unit(fore-down*down.dot(fore)), unit(np.cross(down, fore))
    c = q-crook
    most = np.arccos(down.dot(fore))
    ahead, past = c@down, c@fore
    run = np.where(past > 0, most*full+past, np.where(ahead < 0, ahead, np.clip(np.arctan2(ahead, c@out), 0, most)*full))
    away = np.hypot(np.hypot(c@down, c@out), .5*(c@over))/full
    g = np.clip((run-most*full*.25)/110, 0, 1)  # above the elbow the sleeve is smooth
    f = (run+slant*(c@over))/pitch
    f = (f+.13*np.sin(2.1*f)) % 1
    # Every fold rises gently towards the hand and laps over the next one with a clear edge.
    lap = np.where(f < .74, (f/.74)**1.2, .5+.5*np.cos(np.pi*(f-.74)/.26))
    deep = np.clip(1.35-.5*away, .3, 1)*np.clip(away/.3, 0, 1)
    rolls = g*g*(3-2*g)*deep*wave*(lap-.45)
    e1 = unit(np.array([0, 0, 1.])-down*down[2])
    m = (q-top)@down/np.linalg.norm(elbow-top)
    turn = np.arctan2((q-top)@np.cross(down, e1), (q-top)@e1)
    # The full upper part hangs over the gathered forearm with one clear edge.
    edge = run-most*full*.42
    rolls += lip*np.where(edge < 0, np.exp(edge/170), 0)*np.clip((14-edge)/28, 0, 1) if lip else 0
    best[on] -= rolls+gather*np.clip((.85-m)/.6, 0, 1)*np.clip(1+m/.2, 0, 1)*(abs(np.sin(turn*3.5+.5))**.7-.6)
    s.blend(sl, best, k)


def flow(h, xs, ys):
    """A profile through the given heights without a crease at any of them."""
    return float(s.cubic(np.column_stack([xs, ys]), np.array([np.clip(h, xs[0], xs[-1])], dtype='f'))[0, 0])


def cloth(low, top, wide, deep, mid, fold, valleys, k, thick=None, gap=None, fur=None, slope=0.):
    """A garment hung about a vertical axis, folds deepening to the hem.
    low(x): its hem. gap(h): the open front between two x. fur(h): widths of its two borders. slope: how the top falls to his right."""
    x, y, z = np.ix_(*s.coord)
    x, z = x[:, 0], z[0]
    base = low(x)
    for i, h in enumerate(y.ravel()):
        if not base.min()-60 < h < top+60:
            continue
        w, d, cx, cz = flow(h, *wide), flow(h, *deep), flow(h, *mid[0]), flow(h, *mid[1])
        a, b = (x-cx)/w, (z-cz)/d
        rad = np.hypot(a, b)
        ang = np.degrees(np.arctan2(a, b))+np.sin(.003*h)
        drop = .12+.88*np.clip((top-h)/(top-base), 0, 1)
        g = tubes(ang, valleys)-.6
        r = (rad-1)*min(w, d)-fold*drop*g
        hem = np.broadcast_to(base-h, r.shape)
        if thick is None:
            q = np.maximum.reduce([r, hem, np.full_like(r, h-top)])
        else:
            t = np.full_like(r, thick)
            q0 = np.full_like(r, -1e4)
            l, m = gap(h)
            fl, fr = fur(h)
            rag = 9*np.sin(.0105*h)  # the edge of a pelt, gently uneven
            front = np.clip((z-cz)/90, 0, 1)
            left = np.clip((x-(l-fl+rag))/20+.5, 0, 1)*(x < (l+m)/2)
            right = np.clip(((m+fr+rag)-x)/20+.5, 0, 1)*(x > (l+m)/2)
            border = front*(left+right)
            r = r+np.clip(border*1.3, 0, 1)*((rad-1)*min(w, d)-r)
            t = t+border*44
            q0 = np.minimum(np.minimum(x-l, m-x), z-cz+40)
            q = np.maximum.reduce([abs(r)-t, hem, h-top+slope*np.clip(-x-190, 0, 420)+0*r, q0])
        plane = s.field[:, i, :]
        e = np.maximum(0, k-abs(plane-q))
        plane[:] = np.minimum(plane, q)-.25/k*e*e


def skin(x, y):
    """How far forward the figure comes at x, y."""
    i, j = (int(round((v-o)/s.step)) for v, o in zip((x, y), s.origin))
    inside = np.nonzero(s.field[i, j] < 0)[0]
    return s.coord[2][inside[-1]] if len(inside) else np.nan


def lay(points, k=5, lift=0., cut=False):
    """A cord laid on the front. x, y, radius of each point."""
    a = spline(points, 6)
    a = [(x, y, skin(x, y)+lift, r) for x, y, r in a]
    a = [q for q in a if np.isfinite(q[2])]  # a line may run off the edge of the cloth
    if len(a) > 1:
        cord(a, k, cut)


def shoe(x, z, out, bow=False, k=22):
    """A low broad shoe on a thin sole, open over the instep, a strap across."""
    c, n = np.cos(out), np.sin(out)
    ax = np.array([[c, 0, -n], [0, 1, 0], [n, 0, c]])
    put = lambda u, h, w: np.array([x+c*u+n*w, h, z-n*u+c*w])
    for w, r in [(-50, (96, 34, 104)), (90, (112, 34, 180)), (215, (132, 34, 140))]:
        oval(put(0, 16, w), r, 12, axes=ax)
    for w, h, r in [(-58, 74, (88, 100, 98)), (70, 78, (100, 82, 170)), (200, 58, (122, 66, 128))]:
        oval(put(0, h, w), r, k, axes=ax)
    # Open instep with a turned edge.
    cord([(*put(-84, 128, -30), 15), (*put(-74, 124, 70), 15), (*put(0, 128, 140), 16), (*put(74, 124, 70), 15), (*put(84, 128, -30), 15)], 6)
    cord([(*put(-104, 84, 44), 20), (*put(-60, 140, 66), 20), (*put(0, 172, 76), 21), (*put(60, 140, 66), 20), (*put(104, 84, 44), 20)], 7)
    if bow:
        for q in (-1, 1):
            cord([(*put(0, 188, 82), 20), (*put(q*52, 214, 92), 32), (*put(q*96, 196, 104), 24)], 8)


def feet():
    s.reset([-480, -30, -260], [760, 330, 740], 5)
    shoe(-150, -25, -.72)
    shoe(405, 295, .7, True)
    return finish(5200, 1)


# Of the tunic: half width, half depth, middle in x and z at each height, depth of the folds and where the valleys run.
TUNIC = (([1400, 2100, 2700, 2860], [600, 556, 458, 430]), ([1400, 2100, 2700, 2860], [470, 460, 436, 420]), ([1400, 2200, 2860], [-200, -170, -118]), ([1400, 2860], [-30, 70]),
         92, [-62, -42, -17, 9, 31, 58, 95, 135, 180, -130, -90])


def trunk():
    """Legs, tunic and doublet."""
    s.reset([-840, 40, -640], [640, 4100, 660], 8.5)
    # Weight on his right leg. The left knee is loose and comes forward.
    leg = lambda go, rows: section([(h, x, z+go*min(1, (1700-h)/300), a, b) for h, x, z, a, b in rows], 1, 26)
    leg(165, [(90, -142, -200, 84, 98), (180, -140, -204, 78, 91), (330, -150, -212, 88, 106), (520, -200, -232, 138, 158), (744, -243, -250, 182, 200),
              (900, -254, -226, 170, 186), (1010, -258, -184, 164, 178), (1120, -262, -168, 160, 174), (1300, -270, -160, 172, 190), (1620, -262, -140, 210, 220)])
    leg(225, [(90, 400, 42, 84, 98), (180, 398, 46, 75, 89), (330, 380, 48, 86, 106), (550, 352, 44, 120, 146), (772, 336, 56, 170, 192),
              (930, 326, 98, 172, 184), (1060, 314, 158, 172, 176), (1170, 290, 178, 172, 180), (1300, 254, 140, 180, 190), (1620, 180, 80, 200, 200)])
    # Knee-caps.
    oval([-262, 1050, 143], [88, 100, 40], 50)
    oval([322, 1085, 543], [92, 105, 40], 50)
    # Tunic below the sash, then the stout trunk.
    cloth(lambda x: 0*x+1412, 2860, TUNIC[0], TUNIC[1], TUNIC[2:4], TUNIC[4], TUNIC[5], 14)
    section([(2660, -110, 60, 432, 402), (2900, -112, 84, 462, 436), (3130, -116, 92, 482, 448), (3400, -112, 58, 496, 410),
             (3640, -98, 10, 470, 320), (3800, -88, 0, 330, 240), (3900, -82, 34, 200, 196), (4060, -78, 60, 180, 184)], 1, 24)
    mark('trunk')
    v, f = finish(14000, 1)
    return settle('trunk', v), f


def gown():
    """The fur-lined gown, one clean shell with its collar."""
    s.reset([-1130, 1030, -1010], [1110, 4190, 960], 9)
    # The gown: open in front, his right side swept back by the arm, longer behind.
    gap = lambda h: (flow(h, [1100, 1700, 2300, 2560, 2760, 3000, 3300, 3600, 3800], [-545, -590, -700, -750, -650, -610, -590, -530, -440]),
                     flow(h, [1100, 2700, 3300, 3600, 3800], [212, 196, 160, 146, 126]))
    fur = lambda h: (flow(h, [1100, 2600, 3000, 3450, 3700], [150, 150, 300, 300, 250]), flow(h, [1240, 2100, 3060, 3500, 3840], [318, 310, 350, 455, 560]))
    cloth(lambda x: 1240-165*np.clip((150-x)/700, 0, 1), 3830, ([1100, 2000, 2700, 3300, 3600, 3830], [925, 880, 850, 800, 690, 470]),
          ([1100, 2000, 2700, 3300, 3600, 3830], [820, 750, 690, 620, 500, 300]),
          (([1100, 3800], [-15, -45]), ([1100, 2700, 3300, 3800], [-110, -90, -60, -40])), 118,
          [33, 47, 57, 88, 112, 131, 160, -178, -150, -128, -104, -84, -62, -40], 18, 40, gap, fur, .55)
    # Shoulders under the gown and the fur collar rolled round the neck.
    oval([355, 3500, -60], [350, 250, 300], 90)
    oval([-575, 3470, -10], [235, 270, 370], 110)
    oval([-45, 3790, -130], [470, 170, 200], 60)
    # On his right the roll runs on down the edge to the hand with the gloves, one even band as in both photographs.
    hang = lambda y: skin(round(gap(y)[0])-90, y)
    down = [(x, y, hang(y)+lift, r) for x, y, lift, r in ((-672, 2700, -40, 74), (-650, 2800, -26, 84), (-634, 2940, -16, 90), (-616, 3170, -10, 93), (-582, 3400, -6, 96))]
    cord(spline(down+[(-532, 3560, hang(3560)-30, 100), (-478, 3700, 215, 105), (-405, 3845, 60, 110), (-265, 3915, -120, 110), (-85, 3965, -185, 110),
          (75, 3985, -130, 118), (165, 3945, 40, 126), (225, 3790, 220, 130), (290, 3580, 380, 112)], 4), 40)
    # Tails of ermine sewn into the fur, each a clean drop.
    for px, py in ((692, 356), (768, 374), (702, 465), (672, 575), (748, 590), (698, 695), (738, 848), (680, 930), (724, 995), (690, 1100), (738, 1240),
                   (318, 470), (304, 556), (294, 655)):
        x, y = P(px, py)
        lay([(x-5, y+52, 5), (x, y+4, 24), (x+3, y-26, 20), (x+7, y-52, 9)], 3, 3, True)
    mark('gown')
    v, f = finish(23000, 1)
    return unfold(settle('gown', v), f), f


def sleeves():
    """His right elbow goes out at the side and back, the fist rests on the hip. His left one goes out and back too.
    Both photographs give the depths."""
    s.reset([-1640, 2160, -900], [60, 3880, 300], 8)
    # Its upper end is closed and lies inside the shoulder: left open it stood off the back as a torn edge.
    sleeve([(-190, 3420, -230, 170), at(385, 445, -430, 226), at(302, 500, -570, 226), at(222, 590, -520, 226), at(168, 672, -350, 230), at(174, 728, -250, 220),
            at(196, 774, -115, 200), at(226, 800, -34, 160), at(246, 811, 21, 118)], [at(385, 445, -450, 226), at(165, 688, -330, 230), at(250, 812, 26, 118)], lip=30)
    a = finish(8600, 1)
    return s.join([a, left_sleeve()])


def left_sleeve():
    """The full upper part hangs over the forearm with a heavy edge, three rolls and a cuff come out below it, and the
    cloth is pinched above the elbow. The edges are drawn as portugal-95 shows them and sag towards his back."""
    s.reset([420, 2160, -980], [1680, 3900, 520], 8)
    def edge(points):
        px, py = spline(points, 6).T
        return lambda x, z: (1750-np.interp(x/2.757+575, px, py))*2.757-.3*np.clip(-100-z, 0, 450)
    sl, x, y, z, low = limb([at(1000, 640, -470, 232), at(997, 700, -445, 240), at(995, 742, -385, 217), at(990, 790, -300, 176), at(981, 828, -218, 139), at(972, 858, -156, 108), at(966, 878, -130, 94)])
    px = x/2.757+575
    # Each roll: its lower edge, how wide and high it is, and where along the edge it swells.
    for line, w, h, much in (
            ([(860, 746), (912, 722), (962, 706), (1012, 704), (1042, 720), (1067, 746), (1100, 786)], 118, 56, [(870, .2), (935, .7), (1030, 1), (1080, .7)]),
            ([(860, 806), (917, 775), (965, 757), (1006, 752), (1038, 764), (1064, 788), (1100, 828)], 70, 32, [(890, .1), (955, .7), (1015, 1), (1050, .7), (1085, .2)]),
            ([(860, 812), (924, 802), (962, 796), (1002, 814), (1032, 840), (1050, 862), (1090, 908)], 120, 50, [(890, .2), (955, .6), (1015, 1), (1050, .85)]),
            ([(880, 872), (930, 850), (966, 842), (1002, 851), (1024, 872), (1060, 912)], 60, 18, [(900, 1), (1000, 1)])):
        u = y-edge(line)(x, z)
        low -= h*np.interp(px, *np.array(much).T)*np.where(u > 0, .5+.5*np.cos(np.pi*np.clip((u-12)/w, 0, 1)), .5+.5*np.cos(np.pi*np.clip((12-u)/46, 0, 1)))
    s.blend(sl, low, 0)
    sl, x, y, z, up = limb([at(790, 440, 150, 226), at(862, 482, 60, 250), at(936, 554, -140, 274), at(982, 628, -340, 280), at(988, 700, -410, 280)])
    # One short fold over the elbow, its lower edge clear like those of the forearm.
    u = y-edge([(890, 640), (925, 612), (962, 584), (1000, 566), (1040, 560), (1100, 570)])(x, z)
    up -= 34*np.interp(x/2.757+575, [915, 955, 990, 1040], [0, .8, 1, 0])*np.where(u > 0, .5+.5*np.cos(np.pi*np.clip(u/150, 0, 1)), .5+.5*np.cos(np.pi*np.clip(-u/50, 0, 1)))
    cut = edge([(800, 716), (846, 700), (890, 676), (930, 652), (972, 637), (1016, 640), (1050, 660), (1078, 698), (1092, 730), (1130, 800)])(x, z)-y
    e = np.maximum(0, 130-abs(up-cut))
    s.blend(sl, np.maximum(up, cut)+.25/130*e*e, 24)
    # A long fold from the armpit.
    lay([(*P(888, 400), 8), (*P(899, 450), 30), (*P(897, 510), 34), (*P(876, 580), 10)], 40, 16, True)
    lay([(*P(866, 420), 12), (*P(871, 480), 26), (*P(858, 548), 12)], 44, -6)
    return finish(8600, 1)


def mark(part):
    """Where this part lies foremost under the things that hang on it."""
    def see(*points):
        v = np.array([(*P(px, py), skin(*P(px, py))) for px, py in points])
        return [float(z) for z in settle(part, v)[:, 2]]
    (KEEP/(part+'.json')).write_text(json.dumps(dict(
        sash=see((385, 722), (440, 735), (520, 742), (590, 735), (640, 724), (385, 760), (440, 786), (500, 800), (560, 780), (640, 765)),
        chest=see((509, 440), (509, 525)), seam=see(*((511, py) for py in range(530, 731, 25))), neck=see((475, 385), (500, 425), (545, 425), (590, 380)),
        tail=see((515, 810), (485, 880), (458, 950), (525, 880), (526, 940), (526, 1000)),
        guard=see((515, 1060)), tip=see(*((px, 1060+(px-515)*140/230) for px in range(560, 786, 15))), ring=see((593, 858)))))




# Small things are not cast from the grid but built edge by edge: a crease stays a crease.
unit = lambda v: np.asarray(v, dtype='f')/np.linalg.norm(v)


def solid(grids, caps=()):
    """Sheets of points (rows, columns, 3), each with its own sharp edge, and flat caps, closed into one body."""
    v, faces, n = [], [], 0
    for g in grids:
        a, b = g.shape[:2]
        i = (np.arange((a-1)*b).reshape(a-1, b)[:, :-1]).ravel()+n
        faces.append(np.vstack([np.stack([i, i+b, i+1], 1), np.stack([i+1, i+b, i+b+1], 1)]))
        v.append(g.reshape(-1, 3))
        n += a*b
    for c in caps:
        v.append(np.vstack([c.mean(0)[None], c]))
        k = np.arange(1, len(c))
        faces.append(np.stack([np.zeros_like(k), k, k+1], 1)+n)
        n += len(c)+1
    v = np.vstack(v).astype('f')
    # Turn every sheet the way of its neighbours: along a common edge two faces run in opposite directions.
    same = np.unique(np.rint(v*8).astype('i8'), axis=0, return_inverse=True)[1].ravel()
    edges = [{(same[a], same[b]) for f in fs for a, b in ((f[0], f[1]), (f[1], f[2]), (f[2], f[0])) if same[a] != same[b]} for fs in faces]
    todo, ready = set(range(1, len(faces))), [0]
    while ready:
        i = ready.pop()
        for j in list(todo):
            along, against = len(edges[i] & edges[j]), len({(b, a) for a, b in edges[i]} & edges[j])
            if along+against:
                if along > against:
                    faces[j] = faces[j][:, ::-1]
                    edges[j] = {(b, a) for a, b in edges[j]}
                todo.remove(j)
                ready.append(j)
    assert not todo, 'a loose sheet'
    f = np.vstack(faces).astype('i')
    a, b, c = (v[f[:, j]]-v.mean(0) for j in range(3))
    f = f[np.linalg.norm(np.cross(b-a, c-a), axis=1) > .5]
    return v, f if (a*np.cross(b, c)).sum() > 0 else f[:, ::-1]


def frames(a, side):
    """Along, across and off a band at every point of its line."""
    v = np.gradient(a[:, :3], axis=0)
    v /= np.linalg.norm(v, axis=1)[:, None]
    u = np.broadcast_to(np.asarray(side, dtype='f'), v.shape)
    u = u-v*(u*v).sum(1)[:, None]
    u = u/np.linalg.norm(u, axis=1)[:, None]
    w = np.cross(u, v)
    return v, u, w if w[:, 2].mean() > 0 else -w  # off the body, towards the viewer


def band(rows, side, thick=16, fold=0., pleats=3, n=6):
    """A ribbon with sharp edges and clean pleats. rows: x, y, z, half width."""
    a = spline(rows, n)
    v, u, w = frames(a, side)
    t = np.linspace(-1, 1, pleats*6+1 if fold else 3)
    lift = fold*abs(np.sin(np.pi*pleats*(t+1)/2))**.8
    at_ = lambda h: a[:, None, :3]+u[:, None]*(a[:, 3, None]*t)[..., None]+w[:, None]*(h*np.ones(len(a))[:, None])[..., None]
    top, low = at_(lift+thick/2), at_(np.zeros_like(t)-thick/2)
    pair = lambda p, q: np.stack([p, q], 1)
    return solid([top, low[:, ::-1], pair(low[:, 0], top[:, 0]), pair(top[:, -1], low[:, -1]), np.stack([low[0], top[0]]), np.stack([top[-1], low[-1]])])


def tube(rows, sides=10, n=5, flat=1.):
    """A round cord or a tapering finger. rows: x, y, z, radius."""
    a = spline(rows, n) if len(rows) > 2 else np.array(rows, dtype='f')
    v = np.gradient(a[:, :3], axis=0)
    side = np.cross(v[len(v)//2], [.13, .2, 1.])
    v, u, w = frames(a, side)
    t = np.linspace(0, 2*np.pi, sides+1)
    g = a[:, None, :3]+a[:, 3, None, None]*(u[:, None]*np.cos(t)[None, :, None]+flat*w[:, None]*np.sin(t)[None, :, None])
    return solid([g], [g[0, ::-1], g[-1]])


def turned(put, axes, rows, sides=20):
    """Turned on a lathe. rows: runs of (place, radius), a new run begins at every sharp edge."""
    side, up, _ = axes
    t = np.linspace(0, 2*np.pi, sides+1)
    ring = lambda px, r: put(px)+r*(np.cos(t)[:, None]*side+np.sin(t)[:, None]*up)
    return solid([np.stack([ring(*q) for q in run]) for run in rows])


def slab(poly, z, half, bevel=5):
    """A flat plate facing forward with a narrow bevelled edge."""
    q = np.array(poly, dtype='f')
    c = q.mean(0)
    small = c+(q-c)*(1-bevel/np.linalg.norm(q-c, axis=1).mean())
    ring = lambda p, h: np.column_stack([np.vstack([p, p[:1]]), np.full(len(p)+1, h)])
    lines = [ring(q, z-half), ring(q, z+half-bevel), ring(small, z+half)]
    faces = [np.stack([a[i:i+2], b[i:i+2]]) for a, b in zip(lines, lines[1:]) for i in range(len(q))]
    return solid(faces, [lines[-1], lines[0][::-1]])


def front(*names):
    """How far forward these parts come at any point of the drawing."""
    top, lo, cell = np.full((420, 700), -1e4), np.array([-1700., 0]), 6.5
    for n in names:
        d = np.load(KEEP/(n+'.npz'))
        t = d['v'][d['f']]
        for a in np.linspace(0, 1, 9):
            for b in np.linspace(0, 1-a, 9):
                q = t[:, 0]*(1-a-b)+t[:, 1]*a+t[:, 2]*b
                i, j = np.rint((q[:, :2]-lo)/cell).astype(int).T
                ok = (i >= 0) & (i < 420) & (j >= 0) & (j < 700)
                np.maximum.at(top, (i[ok], j[ok]), q[ok, 2])

    def see(px, py):
        for step in range(40):  # past his side the last depth holds
            i, j = np.rint((np.array(P(px, py))-lo)/cell).astype(int)
            z = float(top[i-1:i+2, j-1:j+2].max())
            if z > -5000:
                return z-step*12
            px += 2*np.sign(511-px)
    return see


def strip(left, right, folds, thick=14, n=4):
    """A flat cloth between two edges, given as x, y, z. folds: height at places across it, or how they change along it."""
    a, b = spline(left, n), spline(right, n)
    m = max(len(a), len(b))
    a, b = (q if len(q) == m else np.stack([np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(q)), c) for c in q.T], 1) for q in (a, b))
    first, last = folds if isinstance(folds, tuple) else (folds, folds)
    t = np.unique(np.concatenate([np.linspace(0, 1, 11), [c[0] for c in first]]))
    u = np.linspace(0, 1, m)[:, None]
    fine = np.linspace(0, 1, 201)
    round_ = lambda c: np.interp(t, fine, np.convolve(np.pad(np.interp(fine, *np.array(c).T), 12, mode='reflect', reflect_type='odd'), np.hanning(27)[1:-1]/np.hanning(27).sum(), 'valid'))
    lift = round_(first)*(1-u)+round_(last)*u  # soft folds, no rails
    g = a[:, None]*(1-t[None, :, None])+b[:, None]*t[None, :, None]
    off = np.cross(np.gradient(g, axis=1), np.gradient(g, axis=0))
    off /= np.linalg.norm(off, axis=2)[..., None]
    off *= np.sign(off[..., 2].mean())
    top, low = g+off*lift[..., None], g+off*(np.minimum(lift, 0)-thick)[..., None]
    pair = lambda p, q: np.stack([p, q], 1)
    return solid([top, low[:, ::-1], pair(low[:, 0], top[:, 0]), pair(top[:, -1], low[:, -1]), np.stack([low[0], top[0]]), np.stack([top[-1], low[-1]])])


def fringe(a, b, ends, n):
    """Knotted threads along the end of a ribbon, from its edge a-b to ends."""
    out, q = [], [np.array(p, dtype='f') for p in (a, b, *ends)]
    for i, u in enumerate((np.arange(n)+.5)/n):
        top, low = q[0]*(1-u)+q[1]*u, q[2]*(1-u)+q[3]*u
        low = top+(low-top)*(1-.09*(i*7 % 3))
        w = np.linalg.norm(q[1]-q[0])/n*.6
        sway = np.array([w*.5*(-1)**i, 0, w*.35*((i*5) % 3-1)])
        out.append(tube([(*(top-(low-top)*.05), w*.95), (*((top+low)/2+sway), w), (*(low+sway*.4), w*.6)], 6, 4))
    return out


def block(poly, z0, z1):
    """A plate with sharp edges over a convex outline."""
    q = np.array(poly, dtype='f')
    ring = lambda h: np.column_stack([np.vstack([q, q[:1]]), np.full(len(q)+1, h)])
    a, b = ring(z0), ring(z1)
    return solid([np.stack([a[i:i+2], b[i:i+2]]) for i in range(len(q))], [b, a[::-1]])


def girdle(plain=False):
    """The sash with its bow, the dagger on two cords, the chain and the cross, the border of the tunic.
    plain: only what is seen from across the court."""
    a, b = (json.loads((KEEP/(n+'.json')).read_text()) for n in ('trunk', 'gown'))
    m = {k: [np.fmax(p, q) for p, q in zip(a[k], b[k])] for k in a}
    out = []
    if plain:
        # The sash lies on the tunic and goes under the gown.
        row = [(*q, z) for q, z in zip(((385, 722), (440, 735), (520, 742), (590, 735), (640, 724), (385, 760), (440, 786), (500, 800), (560, 780), (640, 765)), a['sash'])]
        for part, w in ((row[:5], 50), (row[5:], 54)):
            line = [(*P(px, py), z+20, w) for px, py, z in part]
            ends = [(line[0][0]-90, line[0][1]+20, line[0][2]-70, w)], [(line[-1][0]+90, line[-1][1]+20, line[-1][2]-40, w)]
            out.append(band(ends[0]+line+ends[1], (0, 1, .05), 16, 15))
        g, e = np.array([*P(410, 996), m['guard'][0]+40]), np.array([*P(790, 1227), m['tip'][-1]+40])
        ends = [(*P(516, 760), a['sash'][2]+40, 40), (*P(484, 880), m['tail'][1]+30, 76), (*P(457, 985), m['tail'][2]+30, 92)]
        return s.join([band([(*q[:3], 60) for q in (line[0], line[2], line[-1])], (0, 1, 0), 40, n=2), band(ends, (1, .2, 0), 24, n=1),
                       tube([(*g, 24), (*(g+(e-g)*.35), 60), (*(g+(e-g)*.75), 50), (*e, 6)], 5, 1)])
    see = front('trunk')
    on = lambda line, lift: [(*P(px, py), see(px, py)+lift+(q[0] if q else 0)) for px, py, *q in line]
    soft = [(0, 0), (.07, 9), (.3, 13), (.5, 8), (.57, 15), (.85, 12), (.94, 8), (1, 0)]
    # The sash: a flat cloth twice round him, its lower turn gathered into two rolls. It goes under the gown.
    out.append(strip(on([(358, 690), (370, 697), (394, 709), (420, 719), (444, 727), (470, 732), (500, 736)], 14), on([(358, 736), (370, 742), (394, 752), (420, 760), (444, 767), (470, 772), (500, 776)], 14), (soft, [(0, 0), (.08, 8), (.3, 12), (.42, 6), (.5, 14), (.85, 11), (1, 0)])))
    out.append(strip(on([(362, 742), (384, 757), (408, 774), (432, 790), (460, 802), (496, 812), (524, 816)], 20), on([(356, 764), (378, 782), (400, 801), (424, 814), (454, 826), (492, 838), (522, 842)], 20),
                     [(0, 0), (.1, 12), (.3, 16), (.45, 5), (.55, 16), (.82, 14), (1, 0)]))
    out.append(strip(on([(528, 736), (560, 738), (600, 732), (644, 720), (668, 712)], 14), on([(528, 776), (560, 772), (600, 766), (644, 760), (668, 756)], 14), soft))
    # Its two ends hang down as wide ribbons, one over the other.
    second = on([(530, 800), (524, 864), (508, 936), (502, 990)], 22), on([(546, 800), (552, 868), (554, 936), (557, 992)], 22)
    out.append(strip(*second, [(0, 0), (.2, 12), (.45, 20), (.62, 15), (.72, 19), (.9, 8), (1, 0)], 13))
    out += fringe(second[0][-1], second[1][-1], on([(492, 1030), (564, 1030)], 18), 11)
    first = on([(499, 768, 12), (496, 812), (468, 872), (438, 934)], 48), on([(534, 768, 12), (530, 832), (514, 888), (496, 954)], 48)
    out.append(strip(*first, ([(0, 0), (.22, 8), (.4, 3), (.62, 10), (.85, 5), (1, 0)], [(0, 0), (.22, 3), (.42, 9), (.62, 5), (.78, 11), (1, 1)]), 13))
    out += fringe(first[0][-1], first[1][-1], on([(420, 984), (484, 1001)], 40), 13)
    # The loop to his left, seen from its open side, and the knot.
    k = see(520, 760)
    path = [(530, 750, 54), (548, 768, 74), (557, 806, 86), (557, 840, 84), (548, 857, 80), (537, 855, 76), (531, 838, 70), (534, 806, 62), (538, 776, 50)]
    near = [(*P(px, py), k+z) for px, py, z in path]
    wide = [(26, 2, -60), (29, -4, -92), (29, 3, -100), (28, 5, -100), (26, 5, -96), (23, 2, -84), (19, 0, -64), (12, 0, -50), (6, 0, -40)]
    out.append(strip(near, [(*P(px+a, py+b), k+z+c) for (px, py, z), (a, b, c) in zip(path, wide)], [(0, 0), (.5, 3), (1, 0)], 11))
    ball = [(0, -52), (.06, -10), (.2, 4), (.5, 12), (.62, 1), (.7, 9), (.85, 5), (.95, -10), (1, -52)]
    out.append(strip([(*P(499, 716), k-26), (*P(496, 721), k+34), (*P(493, 734), k+56), (*P(490, 754), k+62), (*P(489, 772), k+52), (*P(492, 783), k-14)],
                     [(*P(541, 712), k-26), (*P(543, 719), k+32), (*P(542, 734), k+54), (*P(538, 755), k+60), (*P(534, 775), k+50), (*P(530, 787), k-14)], ball, 24))
    # The dagger lies across the skirt, its point over the fur of the gown.
    gz = m['guard'][0]+70
    slope = max((z+44-24*(px > 690)-gz)/(px-515) for px, z in zip(range(560, 786, 15), m['tip']) if np.isfinite(z))  # clear of the fur all along
    g, e = np.array([*P(515, 1060), gz]), np.array([*P(745, 1200), gz+slope*230])
    v = unit(e-g)
    far = lambda px: g+v*((px-515)*2.757/v[0])
    side = unit(np.cross(v, [0, 0, 1.]))
    axes = side, np.cross(side, v), v
    out.append(turned(far, axes, [
        [(399, 0), (400, 20), (405, 29), (413, 32), (420, 27), (424, 18)], [(424, 18), (426, 24)],
        [(426, 24), (440, 30), (458, 33), (478, 29), (494, 24)], [(494, 24), (494, 38)], [(494, 38), (503, 38)], [(503, 38), (503, 30)], [(503, 30), (528, 30)]]))
    for px, r in ((440, 34), (458, 37), (476, 33)):
        out.append(turned(far, axes, [[(px-2.5, 27), (px-1.5, r), (px+1.5, r), (px+2.5, 27)]], 16))
    # The guard: a ring with the grip passing across it, so that two openings remain.
    t = np.linspace(0, 2*np.pi, 33)
    out.append(solid([np.stack([far(515)+(98+15*np.cos(q))*(np.cos(t)[:, None]*side+np.sin(t)[:, None]*axes[1])+15*np.sin(q)*v for q in np.linspace(0, 2*np.pi, 9)])]))
    for q in (-1, 1):
        out.append(band([(*(far(515)+axes[1]*q*20), 30), (*(far(515)+axes[1]*q*92), 40)], side, 20))
    out.append(turned(far, axes, [
        [(528, 0), (528, 58)], [(528, 58), (536, 58)], [(536, 58), (536, 66)], [(536, 66), (545, 66)], [(545, 66), (545, 60)],
        [(545, 60), (600, 58), (664, 50)], [(664, 50), (664, 58)], [(664, 58), (671, 58)], [(671, 58), (671, 50)], [(671, 50), (682, 49)], [(682, 49), (682, 57)], [(682, 57), (689, 57)],
        [(689, 57), (689, 46)], [(689, 46), (720, 36), (760, 21), (786, 8), (793, 0)]], 24))
    # Its two cords come from one ring on the sash.
    hook = np.array([*P(593, 858), m['ring'][0]+42])
    out.append(tube([(*P(648, 806), m['ring'][0]+20, 15), (*P(618, 838), m['ring'][0]+38, 15), (*hook, 15)], 8))
    t = np.linspace(0, 2*np.pi, 17)
    out.append(solid([np.stack([hook+(24+8*np.cos(q))*(np.cos(t)[:, None]*[1, 0, 0]+np.sin(t)[:, None]*[0, 1, 0])+[0, 0, 8*np.sin(q)] for q in np.linspace(0, 2*np.pi, 7)])]))
    for px in (558, 676):
        end = far(px)+side*np.sign(side[1])*(58 if px < 600 else 50)+axes[1]*12
        out.append(tube([(*(hook-[0, 22, 0]), 12), (*end, 12)], 8))
        out.append(tube([(*(end+side*np.sign(side[1])*16), 17), (*(end-side*np.sign(side[1])*26), 17)], 8))
    # Chain and the cross of the Order of Christ, its arms widening.
    n = m['neck']
    out.append(tube([(*P(456, 325), n[0]-90, 17), (*P(466, 385), n[0]+8, 18), (*P(498, 428), n[1]+14, 19), (*P(545, 422), n[2]+14, 19), (*P(588, 382), n[3]+10, 18), (*P(616, 322), n[3]-100, 17)], 10, 7))
    # Straight arms with widened ends, and a thin cross sunk into them.
    cx, cy = P(511, 482)
    high, low = m['chest']
    turn = lambda x, y, q: (cx+1.08*(x*np.cos(q)+y*np.sin(q)), cy-x*np.sin(q)+y*np.cos(q))
    plates = [([(-20, -20), (20, -20), (20, 20), (-20, 20)], -20, 6)]
    for q in range(4):
        for e in (-1, 1):
            plates += [([(e*x, y) for x, y in poly], z0, z1) for poly, z0, z1 in (([(9, 9), (21, 21), (21, 48), (9, 48)], 0, 34), ([(9, 48), (21, 48), (47, 82), (23, 82), (9, 68)], 0, 34))]
        plates += [([(-21, 20), (21, 20), (21, 48), (-21, 48)], -20, 6), ([(-21, 48), (21, 48), (47, 82), (-47, 82)], -20, 6), ([(-47, 82), (47, 82), (47, 94), (-47, 94)], -20, 34)]
        for poly, z0, z1 in plates:
            v, f = block([turn(x, y, q*np.pi/2) for x, y in poly], z0, z1)
            v[:, 2] += low+30+(high-low)*(v[:, 1]-P(0, 525)[1])/(P(0, 440)[1]-P(0, 525)[1])  # it lies along the slope of his chest
            out.append((v, f))
        plates = []
    out.append(tube([(cx, cy+88, high+30, 11), (*P(510, 430), n[1]+16, 13)], 8))
    # The closing of the doublet.
    line = np.arange(530, 731, 25)
    out.append(tube([(*P(511, py), z+3, 6) for py, z in zip(line, np.polyval(np.polyfit(line-630, a['seam'], 3), line-630))], 8))
    # The woven border of the tunic: two lines and a zigzag between them.
    def on(deg, h, off=0):
        w, d, x0, z0 = (flow(h, *c) for c in TUNIC[:4])
        q = np.radians(deg)
        r = 1+(TUNIC[4]*(.12+.88*(2860-h)/(2860-1412))*(tubes(np.array([deg+np.sin(.003*h)]), TUNIC[5])[0]-.6)+off)/min(w, d)
        k = r/np.hypot(np.sin(q), np.cos(q))
        return x0+w*k*np.sin(q), h, z0+d*k*np.cos(q)
    for h in (1434, 1508):
        out.append(tube([(*on(q, h, 1), 6) for q in np.arange(-100, 74, 1.5)], 6, 1))
    out.append(tube([(*on(q, (1449, 1493)[i % 2], 0), 4.5) for i, q in enumerate(np.arange(-100, 74, 1.5))], 5, 1))
    return s.join(out)


def head():
    s.reset([-205, -120, -205], [205, 372, 215], 2.1)
    section([(-100, 0, -6, 66, 62), (20, 0, 8, 78, 80), (70, 0, 12, 98, 106), (125, 0, 6, 110, 118), (180, 0, 0, 114, 124),
             (235, 0, -5, 110, 120), (285, 0, -8, 84, 92), (312, 0, -8, 30, 34)], 1, 8)
    oval([0, 45, 88], [60, 42, 40], 20)
    oval([0, 100, 100], [66, 44, 30], 20)
    for q in (-1, 1):
        oval([q*62, 128, 80], [40, 36, 30], 34)
        oval([q*68, 96, 70], [36, 46, 40], 36)
        # Sockets, the ball of the eye and two plain lids.
        oval([q*46, 170, 118], [35, 18, 18], 14, True)
        oval([q*45, 166, 96], [24, 15, 17], 4)
        for k, h in ((1, 10), (-1, -8)):
            cord([(q*20, 165, 109, 3), (q*34, 166+h, 113, 4.5), (q*54, 166+h, 109, 4.5), (q*70, 163, 95, 3)], 4)
        cord([(q*14, 185, 117, 6), (q*36, 193, 115, 8), (q*62, 193, 102, 8), (q*82, 183, 84, 5)], 12)
        oval([q*114, 148, -6], [16, 38, 25], 7)
        oval([q*126, 150, 2], [9, 22, 13], 5, True)
        # Short hair below the cap, then the full beard along the jaw.
        cord([(q*104, 222, 38, 18), (q*110, 190, 22, 16), (q*106, 172, -44, 19), (q*82, 142, -90, 22), (q*40, 126, -116, 24), (0, 122, -122, 24)], 26)
        cord([(q*106, 178, 32, 9), (q*100, 130, 44, 17), (q*86, 82, 66, 27), (q*52, 40, 98, 32), (0, 22, 112, 34)], 18)
        cord([(q*3, 99, 137, 8), (q*24, 95, 133, 11.5), (q*44, 80, 121, 11), (q*55, 56, 109, 7)], 8)
    cord([(0, 186, 119, 12), (0, 154, 135, 12), (0, 130, 150, 14.5), (0, 119, 145, 12)], 9)
    for q in (-1, 1):
        oval([q*15, 119, 132], [11, 9, 13], 6)
        oval([q*9, 111, 138], [5, 4, 6], 3, True)
    oval([0, 79, 127], [20, 6, 7], 7)
    cord([(-24, 86, 127, 1.2), (0, 87.5, 134, 1.8), (24, 86, 127, 1.2)], 3, True)
    # A flat cap, a little lower over his right brow.
    x, y, z = np.ix_(*s.coord)
    h = y-.07*x-.13*z
    r = np.sqrt(x*x+(z+6)**2)
    def disc(low, high, rad, soft):
        a, b = r-rad+soft, abs(h-(low+high)/2)-(high-low)/2+soft
        d = np.minimum(np.maximum(a, b), 0)+np.hypot(np.maximum(a, 0), np.maximum(b, 0))-soft
        s.blend((slice(None),)*3, d.astype('f'), 5)
    disc(222, 246, 162, 11)
    disc(240, 292, 146, 14)
    disc(262, 294, 163, 13)
    disc(284, 308, 120, 11)
    put = lambda a, r, h: np.array([r*np.sin(a), h+.07*r*np.sin(a)+.13*(r*np.cos(a)-6), r*np.cos(a)-6])
    for j in range(9):
        # The upper brim is slashed, a knot of cord in every slash.
        a = j*2*np.pi/9+.12
        cord([(*put(a, 128, 306), 8), (*put(a, 170, 298), 14), (*put(a, 175, 262), 14)], 3, True)
        cord([(*put(a, 150, 240), 6), (*put(a, 156, 254), 8), (*put(a, 151, 270), 6)], 3)
    for j in range(36):
        a = j*np.pi/18
        oval(put(a, 147, 252), (8, 5, 8), 3)
    for _ in range(3):
        s.soften()
    # The beard is combed in even locks that spread from under the nose, the hair falls straight.
    on = lambda v, w: np.clip(v/w, 0, 1)
    lock = abs(np.sin(15*np.arctan2(x, 178-y)+.5*np.sin(.045*y)))**.7-.6
    chin = on(90+on(abs(x)-44, 40)*18-y, 26)*on(z-10, 40)*on(y-2, 18)*(1-np.exp(-(x/30)**2-((y-80)/10)**2))
    hair = abs(np.sin(.115*z+.02*y))**.6-.6
    side = on(abs(x)-92, 12)*on(214-y, 14)*on(y-128, 14)*on(26-z, 16)
    s.field -= 3.4*chin*lock+2.6*side*hair
    v, f = finish(17000, 0)
    wide = np.maximum(0, abs(v[:, 0])-45)*.27*np.clip((222-v[:, 1])/14, 0, 1)*np.clip((v[:, 1]+60)/50, 0, 1)
    v[:, 0] -= np.sign(v[:, 0])*wide  # a lean face, the beard close to the jaw
    # He looks a little to his right.
    c, n = np.cos(-.24), np.sin(-.24)
    v = v@np.array([[1, 0, 0], [0, np.cos(.06), -np.sin(.06)], [0, np.sin(.06), np.cos(.06)]])  # chin a little up
    return v@np.array([[c, 0, -n], [0, 1, 0], [n, 0, c]])*[2.2, 2.42, 2.34]+[-78, 3895, 62], f


def fist():
    """His right hand, closed about the gloves, knuckles forward."""
    s.reset([-160, -130, -130], [160, 130, 130], 2.6)
    oval((-6, 0, -4), (58, 50, 38), 12)
    cord([(-58, 2, -52, 30), (-22, 0, -20, 37)], 18)
    for j in range(4):
        y = 34-22*j
        cord([(-8, y, 24, 12.5), (36, y-3, 39, 13), (68-j*4, y-7, 24, 11.5), (66-j*4, y-9, -8, 10.5)], 3)
    cord([(-14, 40, 14, 17), (22, 56, 26, 14), (52, 52, 24, 11)], 7)
    v, f = finish(1650, 2)
    c, n = np.cos(-.34), np.sin(-.34)  # the knuckles slope to his left
    return v@np.array([[c, n, 0], [-n, c, 0], [0, 0, 1]])*2.75+[*P(300, 806), 111], f


def gloves():
    """A pair of gloves: two open flaring cuffs with turned edges above his fist, the empty fingers below."""
    out = []
    t = np.linspace(0, 2*np.pi, 29)
    for foot, lip, wide, turn in ((at(317, 790, 180, 0), at(338, 706, 212, 0), .92, .25), (at(342, 780, 176, 0), at(382, 712, 226, 0), .84, .7)):
        a, b = np.array(foot[:3]), np.array(lip[:3])
        up = unit(b-a)
        side = unit(np.array([np.cos(turn), .3, np.sin(turn)])-up*up.dot([np.cos(turn), .3, np.sin(turn)]))
        off = np.cross(side, up)
        # A soft flat cuff: its mouth is cut aslant, one long dent runs down from it.
        ring = lambda u, w, d: a+(b-a)*u+wide*(np.cos(t)[:, None]*(side*w-up*16*max(u, 0))+np.sin(t)[:, None]*up*20*max(u, 0)+(np.sin(t)*(1-.3*max(u, 0)*np.exp(-((t-1.9)/.5)**2)))[:, None]*off*d)
        rows = [(0, 46, 36), (.15, 48, 38), (.4, 55, 45), (.7, 66, 55), (.92, 78, 66), (1, 85, 72)]
        lipped = [(1, 85, 72), (1.03, 83, 70), (1.03, 75, 62)]
        inner = [(1.03, 75, 62), (.8, 61, 49), (.5, 49, 36), (.2, 40, 26)]
        out.append(solid([np.stack([ring(*q) for q in run]) for run in (rows, lipped, inner)], [ring(0, 46, 36)[::-1], ring(.2, 40, 26)]))
    # The hands of the gloves come out below the fist, their fingers hang limp.
    out.append(tube([at(303, 814, 106, 12), at(298, 834, 98, 40), at(292, 854, 88, 62), at(284, 880, 76, 50)], 14, 5, .72))
    for j, (px, py, to, z, r) in enumerate(((272, 846, (252, 908), 88, 27), (281, 858, (262, 944), 112, 28), (297, 860, (281, 948), 118, 29), (309, 856, (305, 938), 92, 28), (286, 862, (270, 920), 48, 27), (300, 862, (293, 928), 44, 27))):
        a, b = np.array(at(px, py, z, 0)[:3]), np.array(at(*to, z-14, 0)[:3])
        q = lambda u, bow: a+(b-a)*u+[bow*6*(-1)**j, 0, bow*9]
        out.append(tube([(*q(-.1, 0), r), (*q(.35, 1), r*1.02), (*q(.75, .6), r*.92), (*q(.95, 0), r*.7), (*q(1.02, 0), r*.3)], 12, 5, .8))
    return s.join(out)


def resting():
    """His left hand lies on the support, the fingers hang over its edge."""
    s.reset([-130, -150, -150], [130, 130, 150], 2.6)
    oval((0, 6, -4), (50, 27, 56), 12)
    cord([(6, 52, -74, 34), (3, 26, -40, 33)], 16)
    for j in range(4):
        x = -34+23*j
        n = (0, 8, 5, -8)[j]
        cord([(x*.86, 12, 30, 13), (x*1.03, 12, 64, 13), (x*1.1, -20-n*.4, 84, 11.5), (x*1.08+2, -68-n, 80, 9)], 3)
    cord([(-34, 10, 0, 16), (-58, 17, 28, 14), (-72, 15, 50, 11)], 8)
    v, f = finish(1650, 2)
    return v*2.95+[*P(956, 877), -20], f


PARTS = dict(trunk=trunk, gown=gown, sleeves=sleeves, girdle=girdle, feet=feet, head=head, hands=lambda: s.join([fist(), resting()]), gloves=gloves, plain=lambda: girdle(True))
KEEP = Path('output/joao-iii')


def make(name):
    """One part on its own, so that a change does not rebuild the rest."""
    KEEP.mkdir(parents=True, exist_ok=True)
    v, f = PARTS[name]()
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), flush=True)


def wrap(v, f, round_=12, levels=((1110, 1230), (1750, 1750), (2500, 2500), (3150, 3150), (3600, 3600), (3920, 3860))):
    """The gown for the far distance: one plain skin over cloth and body. A thin double shell falls apart when thinned."""
    v = np.vstack([(v[f]*np.array([i, j, 6-i-j])[None, :, None]).sum(1)/6 for i in range(7) for j in range(7-i)])
    turn = np.arctan2(v[:, 0], v[:, 2]+60)
    away = np.hypot(v[:, 0], v[:, 2]+60)
    out = []
    for y, look in levels:
        for i in range(round_):
            a = (i+.5)*2*np.pi/round_
            level = abs(v[:, 1]-look) < 130
            near = next(n for n in (level & (np.cos(turn-a) > np.cos(w)) for w in (.16, .4, .8, 3.2)) if n.any())
            r = away[near].max()
            out.append((r*np.sin(a), y, r*np.cos(a)-60))
    f = []
    for k in range(len(levels)-1):
        for i in range(round_):
            a, b = k*round_+i, k*round_+(i+1) % round_
            f += [(a, b, b+round_), (a, b+round_, a+round_)]
    f += [(0, i+1, i) for i in range(1, round_-1)]
    return np.array(out), np.array(f, dtype='i')


def cast():
    """Near in four pieces, then the whole for the middle and far distance."""
    got = {n: (lambda d: (d['v'], d['f']))(np.load(KEEP/(n+'.npz'))) for n in PARTS}
    parts = [got['gown'], s.join([got['trunk'], got['sleeves']]), s.join([got['girdle'], got['feet']]), s.join([got['head'], got['hands'], got['gloves']])]
    whole = s.join([got[n] for n in ('gown', 'trunk', 'sleeves', 'feet', 'head', 'hands')])
    few = lambda names, n: s.reduce_mesh(*s.join([got[k] for k in names]), n)
    far = s.join([wrap(*s.join([got['gown'], got['trunk']])), few(('trunk', 'feet'), 120), few(('sleeves',), 90), few(('head', 'hands'), 80)])
    parts += [s.join([s.reduce_mesh(*whole, 2850), got['plain']]), far]
    parts = [(place(v), f) for v, f in parts]
    v, f = parts[0]  # the corner of the gown at his right runs into the low pier along a straight joint
    for axis, mark_at in ((0, -735), (0, -705), (1, 1640), (1, 1670)):
        v, f = parted(v, f, axis, mark_at, (v[:, 0] < -650) & (v[:, 1] < 1740) & (v[:, 2] < -240))
    parts[0] = v, f
    for v, _ in parts:
        deep = np.clip((v[:, 0]+735)/30, 0, 1)+np.clip((v[:, 1]-1640)/30, 0, 1)
        v[:, 2] = np.maximum(v[:, 2], -300-520*deep)
    for v, f in parts:
        v[:, 1] = np.maximum(v[:, 1], 0)
        assert np.isfinite(v).all() and len(f) < 32768 and len(v) < 32768 and abs(v).max() < 8000
        print(len(v), len(f), np.round(v.min(0)), np.round(v.max(0)))
        yield s.pack(v, f)


def write():
    head_line = '// Generated by scripts/town/joao-iii.py. Near: gown, trunk and sleeves, girdle and shoes, head and hands. Then mid and far.\nexport const joaoCast = [\n'
    data = ''.join("  '"+part+"',\n" for part in cast())
    Path('lib/town/monuments/joaoCast.ts').write_text(head_line+data+'] as const;\n', encoding='utf8')


if __name__ == '__main__':
    if sys.argv[1:]:
        for name in sys.argv[1:]:
            write() if name == 'write' else make(name)
        sys.exit()
    # The girdle lies on the trunk and the gown. The rest does not wait.
    KEEP.mkdir(parents=True, exist_ok=True)
    run = lambda *names: subprocess.Popen([sys.executable, __file__, *names])
    for names in ((('trunk',), ('gown',), ('sleeves',), ('head',), ('hands', 'feet', 'gloves')), (('girdle', 'plain'),)):
        if any([p.wait() for p in [run(*n) for n in names]]):
            sys.exit(1)
    write()
