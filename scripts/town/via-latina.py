"""The marbles of the portico of Via Latina (1700 to 1702), in mm. X from the middle of the portico, Y over its deck,
Z out of a plane 3 m behind the face of its front wall. Run python scripts/town/via-latina.py NAME... write

Read through the cameras of three plates by Marques Abreu (portugal-487, 488, 489), solved in the frame of the
portico from Bonney's front view of 1940 and the survey of 2024. Errors and sources in dossiers/via-latina-sculpture.md.
"""
from importlib import import_module
from pathlib import Path
import subprocess
import sys
import numpy as np

m = import_module('portal-figures')
s, j, a, LOOK = m.s, m.j, m.a, m.LOOK
oval, cord, spline, unit, ease = m.oval, m.cord, m.spline, m.unit, m.ease
crease, draw, places, edges, wrap, pleats, smooth, line, mesh = m.crease, m.draw, m.places, m.edges, m.wrap, m.pleats, m.smooth, m.line, m.mesh
head, put, hand, other, grasp, ring, hoop = m.head, m.put, m.hand, m.other, m.grasp, m.ring, m.hoop


def camera(eye, focal, turn, mid):
    p, q, r = turn
    c, n, e, k, g, h = np.cos(p), np.sin(p), np.cos(q), np.sin(q), np.cos(r), np.sin(r)
    t = np.array([[c, 0, n], [0, 1, 0], [-n, 0, c]])@np.array([[1, 0, 0], [0, e, -k], [0, k, e]])@np.array([[g, -h, 0], [h, g, 0], [0, 0, 1]])
    return [985*eye[0], 985*eye[1], 985*eye[2]+3000], focal, mid, t.T.tolist()


LOOK['whole'] = camera((0, 1.5448, 15.4991), 4832.85, (.00416, -.3307, -.00811), (679.04, 3564.94))
LOOK['near'] = camera((-.4637, .9877, 1.4651), 3691.88, (-.0955, .6581, -.0119), (1240, 1240))
# solved again from eleven points that the other two plates agree on to 1 to 11 mm; it had been 60 px off below the king
LOOK['king'] = camera((.85746, 1.64239, .74679), 3986.59, (.21499, .46279, .0213), (1240, 1240))
LOOK['gable'] = camera((-9.34191, -2.39163, 34.20134), 11090.997, (-.273923, .1038478, -.0082379), (3581.5, 3798.5))
LOOK['gate'] = [0, 775., 4e5], 4e5/7.35, (1050, 248-775/7.35), np.eye(3).tolist()  # the card of the stair gate, a figure of 1.55 m
W = ('whole', 0, 0, 1)
p = places(W)
h = lambda y, x=680, z=0.: float(m.at(W, x, y, z)[1])


KEEP = Path('output/via-latina')
FACE = 3050  # the field of the gable
GABLE = np.array([0, 8700, 3000])  # the origin of its casts


def rod(a_, b_, rows, turn=12):
    """A turned stick, also one that points at the viewer."""
    d = np.subtract(b_[:3], a_[:3])
    if abs(d[2]) < .99*np.linalg.norm(d):
        return m.rod(a_, b_, rows, turn)
    v, f = ring(rows, (0, 0, 0), turn)
    k = np.sign(d[2])
    return np.stack([v[:, 0], -k*v[:, 2], k*v[:, 1]], 1)+np.array(a_[:3], float), f


def kept(name, build):
    """A part that is slow to model and does not change with the pose."""
    q = KEEP/f'_{name}.npz'
    if not q.exists():
        KEEP.mkdir(parents=True, exist_ok=True)
        v, f = build()
        np.savez(q, v=v, f=f)
    d = np.load(q)
    return d['v'], d['f']


def bare(part):
    """The head without its own neck, which would come out in front of the chest when he throws the head back."""
    v, f = part
    v = v.copy()
    w = ease((46-v[:, 2])/22)*(v[:, 1] < -8)
    v[:, 1] += w*(-8-v[:, 1])*.85
    return v, f


def curls(beard=70, low=10, seed=3):
    """Locks drilled in the middle, over the hair and the beard of an atlas, in mm of the head."""
    rng = np.random.default_rng(seed)
    def lock(q, n, r):
        n = unit(np.array(n, float))
        u = unit(np.cross(n, [.3, 1, .2]))
        v = np.cross(n, u)
        q = np.array(q, float)
        t = rng.uniform(0, 6)
        cord([(*(q+(u*np.cos(o+t)+v*np.sin(o+t))*r*(1-.05*i)+n*(1+.5*i)), r*.56) for i, o in enumerate(np.linspace(0, 5.6, 8))], 3.5)
        oval(q+n*6, (r*.4, r*.4, r*.6), 3, True)
    g = np.pi*(3-np.sqrt(5))
    for i in range(104):  # the hair
        y = 1-2*(i+.5)/104
        r = np.sqrt(1-y*y)
        n = np.array([r*np.sin(g*i), y, r*np.cos(g*i)])
        q = np.array([0, 118, -14])+n*[88, 122, 104]
        ang = np.degrees(np.arctan2(abs(q[0]), q[2]))
        if q[1] < low or (ang < np.interp(q[1], [60, 120, 170, 200, 222], [84, 74, 56, 34, 0])):
            continue
        k = surface(np.array([0, 118, -14]), n)
        if k is not None and abs(k[0]) < 108 and k[2] > -118:
            lock(k, n, rng.uniform(13.5, 17.5))
    if beard:
        for i in range(beard):
            u = rng.uniform(-78, 78)
            y = rng.uniform(-38 if beard < 50 else -84, 60)
            if abs(u) < 34 and y > 40:
                continue
            n = unit(np.array([np.sin(np.radians(u)), -.25 if y < 10 else .05, np.cos(np.radians(u))]))
            k = surface(np.array([0, y+10, 5]), n)
            if k is not None:
                lock(k, n, rng.uniform(10.5, 13.5))


def long_beard():
    cord(spline([(0, 20, 66, 30), (2, -20, 66, 34), (4, -54, 60, 26)], 4), 16)
    curls(56, -6, 5)


def surface(mid, n):
    """The outer skin of the grid on a ray."""
    t = np.arange(170, 0, -1.)
    q = mid+t[:, None]*n
    i = np.clip(np.rint((q-s.origin)/s.step).astype(int), 0, np.array(s.field.shape)-1)
    v = s.field[tuple(i.T)] < 0
    return q[np.argmax(v)] if v.any() else None


def torso(rows, neck, pecs, belly, bones, z=0.):
    """A strong bare trunk from its outlines, read from below: the breast lies back, over it the collar-bones, the hollows and the neck.
    neck: rows of the neck. pecs: two points. belly: its middle line, down. bones: the two collar-bones, from the notch to the shoulder."""
    s.section([(y, x, d0, w, d) for y, x, d0, w, d in edges(W, rows)], 1, 10)
    b = spline(belly, 5)
    pecs = [np.array(q, float) for q in pecs]
    mid = (pecs[0]+pecs[1])/2
    top = np.array(neck[0][:3], float)
    oval(mid+[0, 46, -52], (176, 70, 60), 50)
    for q, k in zip(pecs, (-1, 1)):
        oval(q+[-k*6, 2, -6], (114, 74, 52), 32)
        oval(q+[k*58, 34, -24], (84, 60, 46), 34)  # it narrows to the arm-pit
        e = q+[k*96, 84, -86]
        cord(spline([(*(top+[k*20, 96, -64]), 46), (*(top+[k*78, 36, -56]), 52), (*(.5*(top+e)+[k*40, 24, -30]), 56), (*e, 62)], 5), 38)  # from the neck to the shoulder
    cord(spline(neck, 5), 24)
    notch = (np.array(bones[0][0][:3])+np.array(bones[1][0][:3]))/2
    for q, k in zip(bones, (-1, 1)):  # the slope from the neck to the shoulder, seen over the bone
        e, o = np.array(q[-1][:3]), np.array(neck[2][:3], float)
        cord(spline([(*(o+[k*58, 20, -52]), 36), (*(.5*o+.5*e+[k*26, 24, -22]), 44), (*(e+[k*6, 4, -26]), 54)], 5), 30)
    for q, k in zip(bones, (-1, 1)):
        cord(spline([(u[0], u[1]+4, u[2]+10, u[3]+2) for u in q], 6), 7)
        far = np.array(neck[-1][:3], float)+[k*74, 6, -40]  # the strap from the notch to behind the ear
        cord(spline([(*(notch+[k*16, 8, 2]), 15), (*(.55*notch+.45*far+[k*16, 0, 34]), 23), (*far, 27)], 5), 8)
        crease(None, [(*(np.array(u[:3])+[0, 46, -4]), 26) for u in spline([tuple(u) for u in q], 3)[1:-3]], -9)  # the hollow over the bone
        crease(None, [(*(np.array(u[:3])+[0, -32, 16]), 20) for u in spline([tuple(u) for u in q], 3)[1:-1]], -15)
    crease(None, [(*(notch+[0, 26, 4]), 22), (*(notch+[0, 4, 14]), 18)], -18)  # the notch
    for i in range(3):  # the straight muscle in three pairs of cushions
        c = b[min(len(b)-1, 2+4*i)]
        for k in (-1, 1):
            oval((c[0]+k*50, c[1], c[2]-34), (58, 60-4*i, 32), 30)
    for q in (b[-1], b[-3]):
        for k in (-1, 1):
            oval((q[0]+k*150, q[1]-20, q[2]-84), (76, 92, 60), 48)  # the flank rolls over the hip
    cord([(x, y, d0+16, 12) for x, y, d0, _ in b], 30, True)
    crease(None, [(*(mid+[0, 70, 20]), 30), (*(mid+[0, 20, 34]), 28), (*(mid+[0, -60, 40]), 28)], -15)  # between the breasts
    for k in (-1, 1):  # the arch of the ribs
        crease(None, [(b[0][0]+k*12, b[0][1]-2, b[0][2]-4, 28), (b[0][0]+k*76, b[0][1]-50, b[0][2]-20, 32), (b[0][0]+k*140, b[0][1]-140, b[0][2]-66, 34), (b[0][0]+k*176, b[0][1]-230, b[0][2]-110, 32)], -22)
    for q, k in zip(pecs, (-1, 1)):
        crease(None, [(*(q+[-k*92, -50, 42]), 24), (*(q+[-k*30, -76, 52]), 26), (*(q+[k*46, -70, 40]), 26), (*(q+[k*112, -26, 6]), 26)], -25)  # under the breast
        for i in range(4):  # ribs down the flank
            u = q+[k*(126-9*i), -122-50*i, -6*i]
            crease(None, [(*(u+[k*26, 36, -66]), 22), (*(u+[-k*4, 6, 20]), 24), (*(u+[-k*44, -14, 56]), 20)], -13)
        oval(q+[k*22, -26, 50], (10, 10, 7), 6)


def fan(folds, k=14):
    """Round folds lying side by side, each along its own ridge: x, y of the plate, depth and radius."""
    for q in folds:
        cord(spline([p(*u) for u in q], 5), k)


def drape(folds, thick=17, deep=.6, cap=62, n=14, k=8, edge=.45, see=None, seed=1, gains=None, drawn=.05):
    """One sheet of cloth gathered into folds. folds: the ridges side by side, x, y of the plate and depth. Between two of
    them lies a narrow valley, the two free edges roll back. No two valleys are alike: some are shallow, begin late or run out."""
    see = see or p
    rows = []
    for q in folds:
        g = spline([tuple(see(*u[:3])) for u in q], 6)
        w = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(g, axis=0), axis=1))])
        rows.append(np.stack([np.interp(np.linspace(0, w[-1], 4*n), w, c) for c in g.T], 1))
    rows = np.array(rows)  # fold, along it, xyz
    c = len(rows)
    side = np.linspace(-edge, 0, k//2+1)[:-1]
    at_ = np.concatenate([side, np.linspace(0, c-1, (c-1)*k+1), c-1-side[::-1]])
    inner = np.clip(at_, 0, c-1)
    flat = np.column_stack([np.arange(c), rows.reshape(c, -1)])
    base = s.cubic(flat, inner).reshape(len(at_), -1, 3)
    out = (at_-inner)[:, None, None]
    base = base+out*np.where(out < 0, rows[1]-rows[0], rows[-1]-rows[-2])
    rng = np.random.default_rng(seed)
    gain = np.concatenate([[.8], rng.permutation(np.resize([1.15, .4, .95, .62, 1.05, .22, .8], c-1)), [.8]])
    if gains is not None:  # how deep each valley is, told one by one
        gain[1:-1] = gains
    lean, begin, stop = (np.concatenate([[q], rng.uniform(*r, c-1), [q]]) for q, r in ((.5, (.34, .66)), (-.5, (-.4, .22)), (1.6, (.85, 1.5))))
    i = np.clip(np.floor(at_).astype(int)+1, 0, c)
    u = at_-np.floor(at_)
    u = np.where(u < lean[i], .5*u/lean[i], .5+.5*(u-lean[i])/(1-lean[i]))  # the valley is not in the middle
    shape = abs(np.cos(np.pi*u))**.62-1
    t = np.linspace(0, 1, n)[None]
    fade = gain[i][:, None]*ease((t-begin[i][:, None])/.35)*(1-.75*ease((t-stop[i][:, None]+.35)/.35))
    along = t*(1+drawn*(shape*gain[i])[:, None])  # the hem is drawn up in the valleys
    base = np.array([[np.interp(u, np.linspace(0, 1, 4*n), b[:, i]) for i in range(3)] for u, b in zip(along, base)]).swapaxes(1, 2)
    wide = np.gradient(base, at_, axis=0)
    way = np.gradient(base, axis=1)
    normal = np.cross(wide, way)
    normal /= np.maximum(np.linalg.norm(normal, axis=2), 1e-6)[..., None]
    if normal[..., 2].mean() < 0:
        normal = -normal
    g = base+normal*(np.minimum(deep*np.linalg.norm(wide, axis=2), cap)*shape[:, None]*fade)[..., None]
    return a.leaf(g, thick, True)


def atlas_left():
    """He looks up to the left, the right arm behind the head, the left one gathers the cloth before the belly."""
    s.reset([-1620, 3020, -330], [-430, 5140, 440], 7.5)
    # the cloth hangs down from the head behind him
    wrap(edges(W, [(1290, 262, 470, 90, -190), (1200, 250, 488, 105, -180), (1100, 246, 492, 110, -180), (1000, 262, 488, 110, -170), (920, 300, 466, 105, -160), (860, 322, 442, 100, -140), (838, 336, 424, 80, -130)]),
         pleats([(-160, -170), (-128, -140), (-100, -110), (100, 104), (128, 134), (152, 160)], lambda q: 30, h(1290), h(838)), k=12)
    fan([[(322, 846, -70, 30), (372, 838, -40, 36), (424, 844, -40, 36), (450, 900, -70, 38), (474, 970, -90, 38), (486, 1050, -110, 36)], [(330, 860, -80, 24), (384, 852, -60, 30), (436, 872, -70, 30), (462, 950, -100, 30)]], 16)
    torso([(1250, 300, 442, 150, -20), (1205, 298, 442, 152, -14), (1165, 296, 444, 156, -6), (1120, 288, 450, 164, 4), (1080, 282, 456, 176, 8), (1040, 280, 460, 178, 8), (1012, 288, 458, 166, 0), (992, 322, 434, 104, -14), (976, 346, 422, 82, -26), (962, 360, 412, 64, -32)],
          [(-985, 4370, -12, 94), (-986, 4440, 34, 84), (-988, 4510, 70, 79), (-990, 4570, 84, 74)], [p(330, 1026, 112), p(424, 1026, 112)],
          [p(378, 1064, 176, 9), p(374, 1100, 176, 9), p(370, 1140, 168, 9), p(368, 1180, 150, 9)],
          [[p(379, 1003, 124, 19), p(356, 1001, 130, 17), p(330, 994, 104, 17), p(306, 984, 54, 20)], [p(400, 1003, 124, 19), p(420, 999, 126, 17), p(442, 1000, 98, 17), p(464, 1006, 46, 20)]])
    # right arm up and round behind the head
    cord(spline([p(332, 1028, 0, 84), p(304, 988, 14, 92), p(280, 944, 34, 80), p(260, 900, 52, 70), p(250, 872, 58, 60)], 6), 26)
    oval(p(274, 926, 74), (52, 74, 44), 30)
    cord(spline([p(252, 866, 58, 58), p(276, 860, 44, 62), p(306, 857, 4, 54), p(332, 858, -50, 42), p(352, 862, -84, 38)], 6), 18)
    crease(None, [(*p(268, 878, 120), 16), (*p(276, 890, 110), 16), (*p(282, 902, 70), 14)], -14)
    # left arm: a heavy shoulder, the elbow out, the forearm across the belly
    oval(p(456, 1010, -6), (88, 104, 96), 30)
    cord(spline([p(458, 1020, -10, 82), p(466, 1060, 0, 76), p(470, 1095, 20, 68), p(464, 1124, 52, 60)], 6), 24)
    cord(spline([p(464, 1124, 54, 60), p(446, 1144, 104, 64), p(418, 1168, 164, 54), p(394, 1186, 206, 42), p(380, 1194, 218, 38)], 6), 18)
    oval(p(446, 1040, 66), (46, 84, 40), 24)
    # the cloth round the hips: a quiet ground, the folds run over it from the hand
    wrap(edges(W, [(1262, 296, 486, 140, -20), (1225, 288, 490, 158, -10), (1195, 288, 482, 160, -8), (1176, 292, 470, 152, -8)]), None, k=8)
    cloth = drape([[(350, 1190, 214), (316, 1180, 196), (280, 1166, 140), (246, 1160, 66)],
                   [(350, 1194, 214), (316, 1194, 200), (282, 1194, 152), (250, 1196, 80)],
                   [(351, 1198, 215), (320, 1210, 198), (290, 1236, 158), (272, 1276, 110)],
                   [(352, 1201, 216), (322, 1224, 194), (296, 1270, 160), (285, 1338, 122)],
                   [(357, 1207, 217), (341, 1236, 200), (326, 1268, 176), (316, 1298, 150)],
                   [(361, 1210, 217), (351, 1232, 206), (344, 1254, 190), (340, 1268, 178)],
                   [(367, 1212, 217), (364, 1258, 200), (380, 1330, 172), (413, 1402, 138)],
                   [(373, 1213, 216), (384, 1268, 200), (408, 1346, 170), (438, 1416, 134)],
                   [(379, 1213, 214), (406, 1274, 194), (434, 1342, 160), (460, 1390, 120)],
                   [(388, 1210, 209), (434, 1252, 178), (472, 1288, 132), (494, 1306, 80)],
                   [(391, 1207, 207), (438, 1234, 178), (482, 1258, 124), (506, 1268, 60)],
                   [(394, 1199, 203), (434, 1202, 176), (474, 1206, 116), (504, 1204, 40)]], seed=4)
    body = mesh(12500, 1)
    face = put(bare(kept('head-left', lambda: head(7600, 'short', 'short', bush=14, more=lambda: curls(24, 0)))), 1.36, (-996, 4512, 118), -30, -23, -8)
    grip = other(p(366, 1197, 238), (-.86, -.22, .1), (.12, .5, -.86), scale=1.42, limit=700)
    return [body, face, grip, cloth]


def atlas_right():
    """His fellow: the beard is long, he looks out to the right, the left arm behind the head."""
    s.reset([380, 2860, -330], [1600, 5140, 440], 7.5)
    wrap(edges(W, [(1290, 890, 1100, 90, -190), (1200, 880, 1112, 105, -180), (1100, 872, 1114, 110, -180), (1000, 876, 1100, 110, -170), (920, 896, 1064, 105, -160), (860, 918, 1040, 100, -140), (838, 934, 1024, 80, -130)]),
         pleats([(-160, -170), (-128, -140), (-100, -110), (100, 104), (128, 134), (152, 160)], lambda q: 30, h(1290), h(838)), k=12)
    fan([[(1064, 850, -60, 26), (1010, 852, -20, 34), (956, 850, -30, 38), (916, 874, -60, 36), (900, 930, -90, 36), (882, 986, -110, 34)], [(1040, 866, -50, 22), (980, 862, -30, 30), (926, 870, -60, 30), (904, 960, -100, 30)]], 16)
    torso([(1250, 936, 1062, 150, -20), (1205, 932, 1056, 152, -14), (1165, 926, 1056, 156, -6), (1120, 916, 1060, 164, 4), (1080, 906, 1064, 176, 8), (1040, 900, 1064, 178, 8), (1012, 898, 1056, 166, 0), (992, 920, 1026, 104, -14), (976, 934, 1006, 82, -26), (962, 944, 990, 64, -32)],
          [(939, 4370, -12, 94), (938, 4440, 30, 84), (940, 4510, 54, 79), (944, 4570, 60, 74)], [p(934, 1026, 108), p(1024, 1034, 116)],
          [p(982, 1066, 178, 9), p(988, 1102, 178, 9), p(990, 1144, 168, 9), p(988, 1184, 148, 9)],
          [[p(962, 1006, 124, 19), p(938, 1003, 128, 17), p(914, 1003, 98, 17), p(890, 1006, 46, 20)], [p(980, 1008, 124, 19), p(1002, 1005, 130, 17), p(1028, 997, 104, 17), p(1050, 986, 52, 20)]])
    oval(p(988, 1112, 178), (13, 15, 16), 8, True)
    # left arm up and round behind the head
    cord(spline([p(1022, 1034, 0, 84), p(1050, 996, 14, 92), p(1080, 954, 34, 80), p(1108, 922, 50, 69), p(1122, 902, 56, 59)], 6), 26)
    oval(p(1086, 938, 72), (52, 70, 44), 26)
    cord(spline([p(1122, 900, 56, 57), p(1098, 884, 50, 62), p(1064, 868, 14, 54), p(1034, 860, -36, 43), p(1012, 860, -76, 38)], 6), 18)
    # right arm: down to the elbow and across to the cloth
    oval(p(886, 1012, -6), (88, 100, 94), 30)
    cord(spline([p(890, 1018, -10, 82), p(864, 1044, 4, 74), p(842, 1066, 24, 66), p(828, 1084, 50, 59)], 6), 24)
    cord(spline([p(828, 1084, 52, 59), p(850, 1106, 100, 64), p(884, 1136, 156, 55), p(914, 1162, 196, 43), p(928, 1172, 210, 38)], 6), 18)
    wrap(edges(W, [(1262, 872, 1062, 140, -20), (1225, 868, 1064, 158, -10), (1195, 868, 1058, 160, -8), (1160, 872, 1050, 150, -8)]), None, k=8)
    cloth = drape([[(912, 1160, 214), (884, 1140, 184), (862, 1130, 130), (846, 1140, 60)],
                   [(912, 1164, 216), (880, 1160, 184), (856, 1196, 134), (850, 1256, 96)],
                   [(913, 1169, 218), (884, 1186, 188), (864, 1254, 146), (860, 1346, 110)],
                   [(915, 1173, 220), (892, 1206, 194), (878, 1290, 156), (884, 1388, 122)],
                   [(921, 1180, 222), (912, 1236, 204), (909, 1328, 172), (916, 1424, 136)],
                   [(925, 1183, 222), (923, 1240, 208), (927, 1320, 180), (938, 1394, 148)],
                   [(929, 1185, 222), (936, 1238, 210), (948, 1296, 188), (962, 1346, 162)],
                   [(933, 1186, 222), (950, 1256, 208), (988, 1344, 172), (1046, 1444, 110)],
                   [(937, 1186, 221), (964, 1250, 204), (1014, 1332, 158), (1066, 1420, 86)],
                   [(942, 1181, 219), (984, 1224, 200), (1032, 1272, 146), (1070, 1306, 64)],
                   [(943, 1177, 218), (988, 1210, 198), (1036, 1244, 140), (1080, 1256, 48)],
                   [(943, 1172, 217), (986, 1196, 194), (1034, 1220, 134), (1086, 1222, 30)]], seed=9)
    body = mesh(12500, 1)
    face = put(bare(kept('head-right', lambda: head(7600, 'short', 'full', bush=14, more=long_beard))), 1.36, (958, 4504, 80), 44, -17, -14)
    grip = hand(p(932, 1174, 238), (.84, -.4, .1), (-.12, .5, -.86), scale=1.42, limit=700)
    return [body, face, grip, cloth]


def wig():
    """Hair combed back from the brow, rolled locks in tiers beside the neck."""
    for q in (-1, 1):
        for i in range(8):
            y, w = 104-23*i, (78, 84, 90, 94, 96, 95, 91, 84)[i]
            cord(spline([(q*(w-12), y+12, 34-4*i, 9), (q*(w+4), y+2, 20-4*i, 13), (q*(w+4), y-6, -8-4*i, 14), (q*(w-14), y-2, -40, 12)], 4), 5)


def tube(rows, sides=6):
    """A thin round moulding along points with a radius, open or closed into a ring."""
    g = np.array(rows, float)
    closed = np.linalg.norm(g[0, :3]-g[-1, :3]) < 1
    way = np.gradient(g[:, :3], axis=0)
    if closed:
        way[0] = way[-1] = g[1, :3]-g[-2, :3]
    way /= np.linalg.norm(way, axis=1)[:, None]
    u = np.zeros_like(way)
    q = unit(np.cross(way[0], [.31, .2, .93]))
    for i, w in enumerate(way):
        q = unit(q-w*(q@w))
        u[i] = q
    if closed:  # the frame comes home without a jump
        end = np.arctan2(np.dot(np.cross(u[-1], u[0]), way[0]), u[-1]@u[0])
        for i, a_ in enumerate(np.linspace(0, end, len(g))):
            u[i] = u[i]*np.cos(a_)+np.cross(way[i], u[i])*np.sin(a_)
    v = np.cross(way, u)
    o = np.linspace(0, 2*np.pi, sides+1)
    r = np.array([g[:, :3]+(u*np.cos(e)+v*np.sin(e))*g[:, 3:4] for e in o]).swapaxes(0, 1)
    f = []
    n = sides+1
    for i in range(len(g)-1):
        for e in range(sides):
            a_, b = i*n+e, i*n+e+n
            f += [(a_, b, a_+1), (a_+1, b, b+1)]
    pts = r.reshape(-1, 3)
    if not closed:
        for i, back in ((0, True), (len(g)-1, False)):
            c = len(pts)
            pts = np.vstack([pts, g[i, :3]])
            f += [((i*n+e, i*n+e+1, c) if back else (i*n+e+1, i*n+e, c)) for e in range(sides)]
    f = np.array(f, 'i')
    a_, b, c = (pts[f[:, j_]] for j_ in range(3))
    if closed or True:
        mid = g[f[:, 0]//n if closed else np.minimum(f[:, 0]//n, len(g)-1), :3]
        turned = (np.cross(b-a_, c-a_)*((a_+b+c)/3-mid)).sum(1)
        if np.median(turned) < 0:
            f = f[:, ::-1]
    return pts, f


def wire(points, lift=2., look=None, k=5, sides=6):
    """The same laid on the body that is being modelled, along a line of the plate: x, y, radius."""
    rows = [(hit_(look or W, x, y), r) for x, y, r in spline([tuple(map(float, q)) for q in points], k)]
    rows = [(*(q[0]-q[1]*lift), r) for q, r in rows if q]
    return tube(rows, sides)


hit_ = m.hit


def stud(x, y, r=6, lift=1, look=None):
    q = hit_(look or W, x, y)
    c = q[0]-q[1]*lift
    v, f = ring([(r, -r*.3), (r*.8, r*.4), (r*.3, r*.7), (.3, r*.75)], (0, 0, 0), 7)
    n = -q[1]
    u = unit(np.cross(n, [0, 1, .1]))
    return v[:, :1]*u+v[:, 1:2]*n+v[:, 2:]*np.cross(u, n)+c, f


def king():
    """Half length in armour: a baton in the right hand, the left one on the hip, the mantle knotted on the shoulder.
    Drawn in a plane 185 mm before his own and moved back at the end, so the places on the front plate hold."""
    s.reset([-560, 3090, -290], [640, 4180, 330], 6.5)
    s.section([(y, x, d0, w, d) for y, x, d0, w, d in edges(W, [(1424, 640, 735, 92, -70), (1392, 622, 752, 104, -62), (1350, 612, 760, 112, -56), (1304, 613, 756, 112, -55), (1268, 622, 746, 104, -60), (1235, 620, 749, 112, -56),
               (1196, 616, 753, 120, -54), (1164, 622, 750, 112, -62), (1138, 642, 730, 88, -84), (1120, 656, 710, 64, -112), (1098, 658, 706, 56, -140), (1086, 660, 704, 50, -150)])], 1, 8)
    crease(None, [(*p(681, 1160, 52), 24), (*p(681, 1190, 66), 20), (*p(681, 1225, 66), 20), (*p(681, 1262, 56), 22)], 17)  # the breast plate meets in a keel
    cord([(-6, 3120, 74, 40), (-6, 3260, 78, 36), (-6, 3360, 82, 30), (-6, 3420, 82, 20)], 12, True)  # the skirt of the armour is open in the middle
    # right arm: down, the elbow drawn back, the forearm forward to the baton
    cord(spline([p(628, 1156, -70, 66), p(610, 1186, -64, 64), p(598, 1222, -30, 58), p(591, 1250, 24, 53)], 5), 18)
    cord(spline([p(591, 1250, 24, 52), p(582, 1230, 92, 47), p(574, 1206, 152, 38), p(570, 1192, 182, 32)], 5), 10)
    # left arm: plates to the elbow, back to the hip
    cord(spline([p(748, 1158, -66, 70), p(774, 1172, -56, 68), p(802, 1192, -44, 60), p(828, 1216, -32, 52)], 5), 18)
    cord(spline([p(828, 1218, -32, 53), p(830, 1236, -20, 50), p(818, 1258, 4, 46), p(804, 1278, 34, 38), p(792, 1296, 60, 30)], 5), 10)
    metal = [plate(p(x, y, d0), p(x-6, y+14, d0+22), r) for y, x, d0, r in ((1206, 602, -46, 62), (1220, 598, -32, 60), (1234, 594, -10, 57))]
    for a0, b0, r in ((p(762, 1164, -60), p(782, 1177, -52), 72), (p(774, 1172, -56), p(794, 1186, -47), 70), (p(787, 1181, -50), p(806, 1196, -41), 66), (p(799, 1190, -46), p(816, 1204, -38), 63), (p(812, 1201, -40), p(828, 1216, -33), 59), (p(831, 1226, -26), p(828, 1246, -12), 55), (p(827, 1244, -12), p(816, 1262, 6), 51)):
        n_ = np.linalg.norm(np.subtract(b0, a0))
        metal.append(rod(a0, b0, [(r-18, 0), (r+3, 0), (r+8, n_*.7), (r+13, n_*.94), (r+9, n_), (r-18, n_)], 22))  # each plate opens a little over the next
    metal.append(rod(p(836, 1220, -30), p(842, 1220, 12), [(3, 0), (40, 0), (44, 8), (30, 18), (14, 24), (3, 26)], 14))
    # lames over the hips, each overlaps the next, with a row of rivets
    for k, x0, x1 in ((-1, 92, 262), (1, 88, 246)):
        for i, y in enumerate((3556, 3500, 3444, 3388, 3332)):
            line_ = lambda d: [(-6+k*(x0+(x1-x0)*q), y-d-16*q*q) for q in (0, .35, .7, 1)]
            metal.append(on_body(line_(0), line_(62), [(0, 3), (.7, 9), (1, 17)], 8, 12))
            metal += [stud(*seen_at(-6+k*(x0+q), y-34-16*(q/(x1-x0))**2), 7.5, .2) for q in (62, 128)]
    # the border of the opening: two straps, the outer one riveted, the inner one beaded
    arch = lambda w, top, n=13: [(-6+w*np.sin(q), 3330+(top-3330)*np.cos(q)) for q in np.linspace(-np.pi/2, np.pi/2, n)]
    legs = lambda w, top: [(-6-w, 3190), (-6-w, 3260), *arch(w, top), (-6+w, 3260), (-6+w, 3190)]
    metal.append(on_body(legs(108, 3532), legs(74, 3484), [(0, 4), (.06, 22), (.22, 24), (.3, 17), (.72, 17), (.8, 24), (.94, 23), (1, 10)], 8, 40))
    metal.append(on_body(legs(72, 3480), legs(46, 3436), [(0, 6), (.1, 15), (.9, 15), (1, 2)], 8, 36))
    for w, top, r, n, lift in ((91, 3508, 7.5, 15, -.6), (59, 3458, 5.5, 25, -.2)):
        q = np.array(spline(legs(w, top), 6))
        far = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))])
        for e in np.linspace(.02, .98, n)*far[-1]:
            x, y = (np.interp(e, far, q[:, i]) for i in (0, 1))
            b_ = stud(*seen_at(x, y), r, 0)
            hit = hit_(W, *seen_at(x, y))
            metal.append((b_[0]-np.array(hit[1])*(21 if r > 6 else 17), b_[1]))
    collar = [(652+i*2.9, 1164-11*np.sin(np.pi*i/16)+(8 if i > 16 else 0)+max(0, i-16)*.7, 6.5+(i % 2)*2.5) for i in range(26)]
    metal.append(wire(collar, k=1))
    x0 = np.array(hit_(W, 680, 1172)[0])+[0, 0, 4]
    metal += [tube([(*(x0-[0, 24, 0]), 5), (*(x0+[0, 20, 0]), 5)]), tube([(*(x0-[15, 0, 0]), 5), (*(x0+[15, 0, 0]), 5)])]
    # the sash: one broad flat band, straight above, below it slants to the hand; a few shallow folds that gather there
    laps = lambda v: lambda u: (8 if v in (0, 1) else 15+(5+5*u)*(1-((3.4*v+.25*u) % 1)))
    sash = on_body([(-372, 3616), (-240, 3658), (-120, 3668), (40, 3652), (150, 3624), (250, 3588)], [(-372, 3532), (-240, 3560), (-120, 3556), (0, 3522), (110, 3466), (262, 3384)], [(v, laps(v)) for v in np.linspace(0, 1, 27)], 8, 24, beyond=True)
    # a double frill of lace falls from the left cuff over the hand; a plate closes round the right forearm
    a0, b0 = np.array(p(806, 1274, 30)), np.array(p(792, 1296, 60))
    w = unit(b0-a0)
    for t0, r, n in ((0, 62, 11), (-16, 52, 9)):
        q = a0+w*t0
        metal.append(funnel(q, q+w*60, [(24, 0), (43, 0), (45, 12), (.7*r+14, 34), (r+10, 54), (r+6, 58), (.7*r+4, 38), (34, 16), (24, 12)], .17, n, 66))
    a0, b0 = np.array(p(589, 1244, 44)), np.array(p(574, 1207, 150))
    n_ = np.linalg.norm(b0-a0)
    metal.append(rod(a0, b0, [(34, 0), (57, 0), (61, 6), (61, 14), (55, 20), (51, .5*n_), (45, n_-22), (50, n_-16), (50, n_-4), (45, n_), (28, n_)], 24))
    k0 = np.array(p(786, 1124, -40))  # the knot of the mantle on the shoulder
    oval(k0, (52, 46, 44), 12)
    for o, r in ((.2, 1.1), (1.3, .8), (2.2, 1.15), (3.4, .9), (4.4, 1.2), (5.3, .85)):
        cord(spline([(*(k0+[10*np.cos(o), 10*np.sin(o), 38]), 10), (*(k0+[38*r*np.cos(o), 34*r*np.sin(o), 30]), 17), (*(k0+[62*r*np.cos(o), 52*r*np.sin(o), -6]), 14)], 4), 6)
    body = mesh(7600)
    face = put(kept('head-king', lambda: head(4400, 'long', end=-88, more=wig)), 1.08, p(683, 1096, -88), 5, -15, 0)
    top, end = p(576, 1158, 216), p(587, 1356, 40)
    stick = rod(top, end, [(3, 0), (17, 1), (20, 6), (20, 26), (17, 30), (17, 660), (20, 666), (20, 690), (3, 694)], 14)
    fist = hand(p(566, 1181, 182), (.35, .1, .93), (.88, .1, -.4), scale=1.04, limit=1000)
    rest = other(p(780, 1312, 92), (-.62, -.74, .2), (-.25, -.05, -.97), scale=1.04, pose='flat', limit=900)
    rows = np.array([[(776, 1112, -30), (724, 1117, -6), (664, 1114, -22), (610, 1110, -60), (584, 1124, -100)],
                     [(776, 1118, -14), (722, 1129, 34), (652, 1133, 34), (594, 1134, 6), (560, 1146, -40)],
                     [(775, 1125, -6), (716, 1141, 60), (646, 1151, 68), (584, 1154, 50), (548, 1168, 20)],
                     [(764, 1130, 14), (708, 1149, 84), (640, 1170, 92), (586, 1172, 80), (556, 1184, 70)],
                     [(752, 1136, 34), (694, 1158, 98), (640, 1188, 96), (596, 1192, 84), (566, 1202, 90)]], float)
    rows = np.array([s.cubic(np.column_stack([np.arange(5), rows[:, i]]), np.linspace(0, 4, 8)) for i in range(5)]).transpose(1, 0, 2)
    rows[1::2, 1:4, 1] += [2, -4, 3]  # the folds do not run side by side like cords
    mantle = drape([[tuple(e) for e in q] for q in rows], n=15, k=5, deep=.42, seed=6)
    fall = drape([[(586, 1132, -20), (554, 1164, 40), (537, 1224, 0), (546, 1300, -50), (562, 1372, -60)],
                  [(578, 1152, 30), (551, 1184, 90), (543, 1238, 50), (557, 1306, -10), (576, 1372, -30)],
                  [(576, 1180, 60), (560, 1212, 110), (561, 1256, 60), (574, 1312, 0), (592, 1372, -28)]], n=14, k=6, deep=.5, seed=5)
    # the end of the sash falls from the hand over the rim of the frame, its fringed hem swings in and out like a frill
    rows = []
    for u in np.linspace(0, 1, 31):
        o = 2*np.pi*2.5*u+.4
        z, x = np.sin(o), -np.sin(2*o)
        rows.append([(294+50*(u-.5), 3396, 84+6*z), (270+110*(u-.5)+3*x, 3334, 112+16*z), (236+180*(u-.5)+8*x, 3246, 124+32*z), (204+236*(u-.5)+18*x, 3166+30*abs(u-.5), 126+50*z), (188+250*(u-.5)+30*x, 3118+40*abs(u-.5)+9*z, 122+62*z)])
    rows = np.array(rows)
    q = np.array([s.cubic(np.column_stack([np.arange(5), e]), np.linspace(0, 4, 11)) for e in rows])
    q = np.array([s.cubic(np.column_stack([np.arange(31), q[:, i]]), np.linspace(0, 30, 61)) for i in range(11)])
    tail = a.leaf(q[:, ::-1], 11)
    low, over = np.array(q[-1]), np.array(q[-2])
    way = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(low, axis=0), axis=1))])
    fringe = []
    for i, e in enumerate(np.linspace(0, way[-1], 64)):
        b_, a_ = (np.array([np.interp(e, way, c[:, j_]) for j_ in range(3)]) for c in (low, over))
        d = unit(b_-a_)
        n_ = 40+7*np.sin(5*i)
        fringe.append(tube([(*(b_-8*d), 9), (*(b_+.45*n_*d+[0, 0, 4]), 10.5), (*(b_+n_*d+[4*np.sin(3*i), 0, 7*np.sin(2.1*i)]), 6)], 5))
    # and the mantle is crushed under the wrist
    line_ = lambda *u: [(680+.287*(x-475), 1172+(.383*(y-140) if y < 500 else 138+.33*(y-500)), z) for x, y, z in u]
    s.reset([200, 2980, -90], [620, 3480, 230], 5)
    q = lambda x, y, z, *r: p(*line_((x, y, z))[0], *r)
    bunch = lambda k, *u: cord(spline([q(*w) for w in u], 6), k)
    bunch(14, (812, 588, 60, 26), (868, 560, 74, 40), (930, 572, 62, 50), (978, 632, 34, 46), (984, 700, 14, 34))
    bunch(14, (814, 600, 66, 26), (866, 618, 88, 40), (914, 664, 84, 50), (944, 728, 56, 46), (930, 786, 34, 30))
    bunch(14, (812, 612, 62, 24), (840, 664, 84, 38), (866, 732, 84, 46), (872, 796, 60, 38), (846, 832, 44, 24))
    oval(q(900, 690, 6), (70, 104, 48), 26)
    crush = lambda lines, wide, high: [crease(W, [(*line_((x, y, 0))[0][:2], wide) for x, y in l], high) for l in lines]
    crush([[(830, 576), (884, 566), (944, 590), (980, 650)], [(836, 624), (884, 650), (920, 706), (930, 760)], [(834, 660), (856, 720), (862, 790)]], 12, -13)
    crushed = mesh(1700, 1)
    bow = drape([[(752, 1286, 56), (738, 1268, 80), (742, 1246, 70)], [(758, 1286, 60), (756, 1264, 88), (764, 1244, 80)], [(764, 1288, 58), (774, 1274, 80), (786, 1262, 66)]], n=8, k=6, deep=.5, seed=2)
    return [(ray(v, -185), f) for v, f in [body, sash, face, stick, fist, rest, mantle, fall, tail, *fringe, crushed, bow, *metal, *regalia()]]


def on_body(top, low, lift, thick=9, n=22, look=None, beyond=False, z=-150.):
    """A sheet that lies on the body which is being modelled, between two lines of the plate, given in mm of the plane z = -150.
    lift: rows across from the upper line to the lower one: how far, and how high over the body, a number or a function of the way along."""
    a_, b_ = (np.array(spline([tuple(map(float, q)) for q in e], 8)) for e in (top, low))
    u = np.linspace(0, 1, n)
    along = lambda e: np.stack([np.interp(u*(len(e)-1), np.arange(len(e)), e[:, i]) for i in (0, 1)], 1)
    a_, b_ = along(a_), along(b_)
    g = []
    for v, h_ in lift:
        row = []
        for i in range(n):
            x, y = seen_at(*(a_[i]*(1-v)+b_[i]*v), z)
            q = hit_(look or W, x, y)
            row.append(np.array(q[0])-np.array(q[1])*(h_(u[i]) if callable(h_) else h_) if q else None)
        if beyond:  # past the edge of the body it goes on and falls back
            last = max(i for i in range(n) if row[i] is not None)
            for i in range(last+1, n):
                q = np.array(a_[i]*(1-v)+b_[i]*v)
                row[i] = np.array([*q, row[last][2]-14*(i-last)])
        g.append(row)
    keep = [i for i in range(n) if all(row[i] is not None for row in g)]  # beside the body there is nothing to lie on
    assert len(keep) > n*.4, len(keep)
    return a.leaf(np.array([[row[i] for i in keep] for row in g])[:, ::-1], thick)


def seen_at(x, y, z=-150.):
    """Where the front plate shows a point: x, y of the plate."""
    eye, focal, mid, turn = LOOK['whole']
    d = np.array(turn)@(np.array([x, y, z])-np.array(eye))
    return mid[0]-focal*d[0]/d[2], mid[1]+focal*d[1]/d[2]


def plate(q0, q1, r):
    """The raised rim of an armour plate round a limb."""
    q0, q1 = np.array(q0[:3], float), np.array(q1[:3], float)
    w = unit(q1-q0)
    u = unit(np.cross(w, [0, 0, 1]))
    v = np.cross(w, u)
    return tube([(*(q0+(u*np.cos(o)+v*np.sin(o))*r), 5) for o in np.linspace(0, 2*np.pi, 25)])


def regalia():
    """The crown on its cushion at his right."""
    out = []
    s.reset([-540, 3080, -160], [20, 3300, 260], 5.5)
    # a long bolster in a cloth that is twisted round it, the ends tucked in
    line_ = np.array(spline([(-486, 3202, 26, 20), (-462, 3198, 32, 44), (-400, 3192, 42, 60), (-290, 3184, 52, 66), (-190, 3180, 46, 61), (-124, 3184, 34, 46), (-100, 3188, 28, 20)], 6))
    way = np.gradient(line_[:, :3], axis=0)
    way /= np.linalg.norm(way, axis=1)[:, None]
    up = np.cross(way, [0, 0, 1.])
    up /= np.linalg.norm(up, axis=1)[:, None]
    o = np.linspace(0, 2*np.pi, 43)
    t_ = np.linspace(0, 1, len(line_))[:, None]
    q = (7*o[None]/(2*np.pi)+2.3*t_) % 1
    r = line_[:, 3:]*(.9+.17*np.sin(np.pi*q)**.7)
    g = line_[:, None, :3]+up[:, None]*(r*np.cos(o))[..., None]+np.cross(way, up)[:, None]*(r*np.sin(o))[..., None]
    out.append(j.solid([g], [g[0][:-1][::-1], g[-1][:-1]]))
    b = np.array(p(602, 1386, 36))-[0, 10, 0]
    out += [hoop(136, 34, 14, mid=b, turn=30), hoop(143, 9, 9, mid=b+[0, 17, 0], turn=30), hoop(143, 9, 9, mid=b-[0, 17, 0], turn=30)]
    s.reset(b-[190, 30, 190], b+[190, 220, 190], 4.5)
    for i in range(10):  # S-scrolls and a lily by turns over the band
        o = 2*np.pi*i/10
        e, w = np.array([np.sin(o), 0, np.cos(o)]), np.array([np.cos(o), 0, -np.sin(o)])
        for k in (-1, 1):
            cord(spline([(*(b+e*(134+3)+w*k*4+[0, 18, 0]), 7), (*(b+e*142+w*k*30+[0, 28, 0]), 8), (*(b+e*150+w*k*36+[0, 54, 0]), 8), (*(b+e*156+w*k*18+[0, 62, 0]), 8), (*(b+e*152+w*k*12+[0, 46, 0]), 7)], 5), 3)
        cord(spline([(*(b+e*146+[0, 56, 0]), 9), (*(b+e*160+[0, 84, 0]), 13), (*(b+e*172+[0, 100, 0]), 6)], 4), 4)
        if i % 5 in (0, 1, 3):
            cord(spline([(*(b+e*128+[0, 30, 0]), 9), (*(b+e*116+[0, 84, 0]), 10), (*(b+e*64+[0, 106, 0]), 10), (*(b+[0, 104, 0]), 10)], 5), 4)
    oval(b+[0, 134, 0], (24, 24, 24), 4)
    oval(b+[0, 108, 0], (32, 12, 32), 5)
    out.append(mesh(2600, 1))
    return out


def bloom(mid, r, turn, lobes=5, n=41):
    """A flower of waved petals, open to the front and a little down."""
    o = np.linspace(0, 2*np.pi, n)
    rows = []
    for u, dz in ((.06, -.34), (.3, -.18), (.62, .04), (.88, .12), (1.04, .02)):
        wave = 1+(.2*np.cos(lobes*(o+turn))+.07*np.sin((lobes-2)*o+turn))*u
        rows.append(np.stack([r*u*wave*np.cos(o), r*u*wave*np.sin(o)*.86, r*(dz+.13*u*np.sin(2*lobes*o+turn))], 1))
    g = np.array(rows)
    v, f = a.leaf(g, 7)
    return v+mid, f


MM = lambda x, y, z: (x, y, z)  # the women are read in mm on the front plate laid flat at the depth 150


def funnel(q0, q1, rows, wave=.06, n=5, turn=26):
    """A wide sleeve that opens round the arm, or its lining turned back. rows: radius and way along, back into the mouth."""
    v, f = rod(q0, q1, rows, turn)
    c, w = np.array(q0[:3], float), unit(np.subtract(q1[:3], q0[:3]).astype(float))
    d = v-c
    t = d@w
    r = d-t[:, None]*w
    u = unit(np.cross(w, [0, 1, .2]))
    o = np.arctan2(r@np.cross(w, u), r@u)
    k = ease(t/max(1, max(q[1] for q in rows)))
    return c+t[:, None]*w+r*(1+wave*k*np.sin(n*o+1))[:, None], f


def lines_on(lines, wide, high):
    """Soft folds along lines given in mm of the front view, on what is being modelled."""
    for q in lines:
        crease(W, [(*seen_at(x, y, 150.), wide*(.6 if i in (0, len(q)-1) else 1)) for i, (x, y) in enumerate(q)], high)


def lap(box, seat_, legs, cloth, sheets, limit=2600):
    """The lap of a seated woman. First a body: the knees, the shins and what fills the space between them. Then the cloth that lies on it.
    legs: thigh, knee and shin of each. cloth: soft rolls under the big folds, each with its blend.
    sheets: lines of the folds in mm of the plate's plane z = 200; two numbers lie on the body, a third one is a depth of its own."""
    s.reset(*box, 7)
    s.section(seat_, 1, 8)
    for thigh, knee, shin in legs:
        cord(spline(thigh, 5), 44)
        oval(*knee, 46)
        cord(spline(shin, 5), 40)
    for k, q in cloth:
        cord(spline(q, 6), k)
    eye = np.array(LOOK['whole'][0])

    def on(q, lift):
        """A fold that follows the body: it leaves it softly at the top and keeps its distance. A depth of its own holds where the body ends or lies deeper."""
        n = 5
        g = np.array(spline([(u[0], u[1], 0.) for u in q], n))[:, :2]
        t = np.linspace(0, len(q)-1, len(g))
        own = np.array([float(len(u) == 3) for u in q])
        k = np.interp(t, np.arange(len(q)), own)
        z = np.interp(t, np.flatnonzero(own), [u[2] for u in q if len(u) == 3]) if own.any() else np.zeros(len(g))
        out = []
        for (x, y), a_, z_, u in zip(g, k, z, t):
            r = hit_(W, *seen_at(x, y, 200.))
            if r:
                o = np.array(r[0])
                d = unit((eye-o)/np.linalg.norm(eye-o)-np.array(r[1]))
                c = o+d*lift*(-.5+1.5*ease(u/.8))
                w_ = c*(1-a_)+np.array([x, y, z_])*a_
                out.append(w_ if w_[2] > c[2] else c)
            else:
                out.append(np.array([x, y, z_]) if own.any() else None)
        known = [i for i, c in enumerate(out) if c is not None]
        out = np.array([out[min(known, key=lambda w: abs(w-i))] if c is None else c for i, c in enumerate(out)])
        for _ in range(3):  # the cloth bridges the small hollows
            m_ = out.copy()
            m_[1:-1] = (out[:-2]+2*out[1:-1]+out[2:])/4
            out[1:-1, 2] = np.maximum(m_[1:-1, 2], out[1:-1, 2]-2)
        return [tuple(c) for c in out[::2]]+([tuple(out[-1])] if len(out) % 2 == 0 else [])
    laid = [([on(g, lift) for g in lines], kw) for lines, lift, kw in sheets]
    return [mesh(limit, 1), *(drape(g, see=MM, **kw) for g, kw in laid)]


def mural():
    """A crown like a town wall: a drum, a wall that flares over a moulding, merlons, a turret within."""
    out = [ring([(3, 0), (60, 0), (66, 6), (66, 14), (58, 20), (58, 56), (68, 62), (74, 70), (70, 78), (76, 100), (92, 142), (97, 146), (97, 154), (84, 154), (70, 120), (3, 118)], (0, 0, 0), 28),
           ring([(3, 110), (46, 110), (44, 176), (50, 180), (50, 188), (3, 188)], (0, 0, 0), 20)]
    for i in range(9):
        o = 2*np.pi*i/9
        out.append(block_((90*np.sin(o), 164, 90*np.cos(o)), [(np.cos(o), 0, -np.sin(o)), (0, 1, 0), (np.sin(o), 0, np.cos(o))], (18, 13, 7), 2))
    for i in range(12):  # courses of the wall
        o = 2*np.pi*(i+.5)/12
        out.append(block_((83*np.sin(o), 118, 83*np.cos(o)), [(np.cos(o), 0, -np.sin(o)), unit(np.array([.4*np.sin(o), 1, .4*np.cos(o)])), unit(np.array([np.sin(o), -.4, np.cos(o)]))], (15, 9, 5), 2))
    return s.join(out)


def bun():
    """Hair drawn back into a knot, with curls in the nape."""
    oval([0, 96, -112], [44, 46, 36], 10)
    for i in range(4):
        cord(spline([(-40+8*i, 120-22*i, -112, 9), (-8, 124-24*i, -146, 11), (36-6*i, 108-22*i, -116, 9)], 5), 3)
    for q in (-1, 1):
        o = np.linspace(0, 7.5, 16)
        cord([(q*(58+3*np.sin(u)), 26-9*u+12*np.cos(u), -52+13*np.sin(u), 9-.5*u) for u in o], 3)
        for i in range(5):  # waves over the temple to the back
            cord(spline([(q*(40+5*i), 196-20*i, 50-12*i, 5), (q*(74+2*i), 178-20*i, 10-8*i, 9), (q*(70-2*i), 150-14*i, -48, 9), (q*30, 122-10*i, -96, 6)], 5), 6)


def fortitude():
    """At the king's right: a crown of walls, her arm about a column that leans on her knee."""
    s.reset([-880, 1600, -230], [-60, 2290, 330], 5.5)
    s.section([(1690, -385, 26, 156, 112), (1745, -385, 24, 118, 90), (1772, -385, 24, 112, 86), (1830, -384, 28, 118, 92), (1900, -383, 34, 134, 100), (1960, -381, 32, 144, 98), (2015, -379, 18, 148, 84), (2052, -377, 4, 130, 68), (2084, -374, -4, 86, 56),
               (2110, -370, 0, 56, 50), (2160, -362, 10, 48, 48), (2230, -354, 16, 45, 46)], 1, 8)
    for x in (-436, -324):
        oval((x, 1950, 102), (56, 54, 38), 34)
    # the arm at the column: sleeve to the elbow, then bare up to the hand
    wrist, holding = held(p(533, 1824, 330), p(473, 1622, 70), .64)
    cord(spline([(-488, 2034, -14, 62), (-590, 2004, -26, 62), (-690, 1984, -16, 60)], 5), 24)
    cord(spline([(-756, 1998, 0, 47), (-800, 2076, 46, 43), (.5*(wrist[0]-812), .5*(wrist[1]+2120), .5*(wrist[2]+80), 35), (*wrist, 27)], 6), 12)
    cord(spline([(-690, 1984, -16, 52), (-756, 1998, 0, 47)], 5), 14)
    # the other: a puffed sleeve, the forearm to the lap
    cord(spline([(-272, 2030, -10, 62), (-232, 1984, 26, 76), (-206, 1936, 66, 78)], 5), 26)
    cord(spline([(-196, 1908, 88, 48), (-214, 1846, 150, 44), (-262, 1796, 204, 36), (-292, 1768, 226, 29)], 6), 10)
    lines_on([[(-470, 1900), (-440, 1850), (-420, 1790)], [(-300, 1900), (-330, 1850), (-350, 1790)], [(-400, 1930), (-396, 1860), (-392, 1790)], [(-350, 1920), (-362, 1850), (-372, 1790)]], 15, 9)
    lines_on([[(-452, 1890), (-428, 1840), (-406, 1790)], [(-378, 1900), (-380, 1850), (-382, 1790)], [(-318, 1890), (-344, 1840), (-362, 1790)]], 9, -10)
    lines_on([[(-262, 2060), (-206, 2020), (-160, 1960)], [(-280, 2020), (-240, 1990), (-206, 1950)]], 14, 9)
    lines_on([[(-270, 2040), (-222, 2006), (-182, 1956)]], 9, -10)
    belt = on_body([(-484, 1776), (-400, 1768), (-326, 1770)], [(-484, 1744), (-400, 1734), (-326, 1738)], [(0, -2), (.12, 9), (.5, 12), (.88, 9), (1, -2)], 8, 26, z=150.)
    yoke = on_body([(-478, 2098), (-440, 2076), (-372, 2068), (-306, 2076), (-276, 2096)], [(-486, 2062), (-440, 2044), (-372, 2036), (-306, 2044), (-262, 2062)], [(0, -2), (.14, 8), (.5, 6), (.86, 8), (1, -2)], 8, 26, z=150.)
    body = mesh(5200)
    cuffs = [funnel((-212, 1950, 54), (-196, 1884, 128), [(56, 0), (84, 4), (90, 40), (103, 84), (108, 96), (102, 104), (90, 96), (78, 60), (40, 44)]),
             funnel((-216, 1968, 36), (-206, 1920, 90), [(60, 0), (83, 0), (98, 44), (104, 56), (96, 64), (60, 60)], .04, 4),
             funnel((-668, 2000, -20), (-752, 1962, 10), [(48, 0), (64, 4), (72, 50), (86, 92), (90, 102), (82, 106), (68, 84), (44, 60)], .1, 3)]
    hang = drape([[(-690, 1950, -20), (-700, 1916, -14), (-706, 1888, -16)], [(-728, 1936, 32), (-736, 1902, 36), (-740, 1874, 30)], [(-770, 1938, 36), (-774, 1910, 38), (-776, 1888, 32)], [(-812, 1964, 14), (-812, 1938, 12), (-808, 1916, 4)]], n=7, k=6, deep=.6, thick=12, see=MM, seed=3)
    shawl = drape([[(-370, 2116, -84), (-326, 2142, -66), (-282, 2158, -22), (-236, 2130, 6), (-196, 2082, 10), (-172, 2030, -10)], [(-366, 2094, -72), (-326, 2124, -28), (-288, 2130, 26), (-250, 2098, 52), (-214, 2052, 60), (-190, 2004, 48)], [(-360, 2074, -50), (-326, 2102, 6), (-298, 2098, 50), (-270, 2066, 74), (-240, 2026, 88), (-220, 1984, 92)]], n=11, k=7, deep=.55, thick=13, see=MM, seed=4)
    low = lap(([-800, 1160, -120], [20, 1790, 440]),
              [(1168, -400, 30, 200, 100), (1300, -396, 30, 196, 92), (1480, -380, 14, 236, 82), (1620, -371, 10, 246, 78), (1700, -371, 20, 150, 76)],
              [([(-430, 1636, 40, 76), (-556, 1584, 140, 80), (-630, 1526, 196, 78)], ((-636, 1494, 202), (82, 102, 84)), [(-632, 1460, 180, 58), (-600, 1330, 110, 50), (-586, 1190, 106, 50)]),
               ([(-356, 1632, 46, 78), (-338, 1584, 180, 82), (-330, 1536, 246, 82)], ((-340, 1480, 256), (106, 118, 82)), [(-350, 1440, 250, 84), (-404, 1330, 216, 66), (-456, 1196, 190, 50)])],
              [(26, [(-392, 1636, 140, 34), (-470, 1556, 204, 42), (-560, 1456, 222, 42), (-620, 1390, 212, 34)]),
               (34, [(-296, 1670, 110, 38), (-210, 1650, 130, 48), (-140, 1600, 130, 50), (-136, 1510, 124, 42), (-158, 1380, 114, 38), (-176, 1186, 112, 36)]),
               (26, [(-300, 1310, 196, 42), (-420, 1270, 200, 42), (-560, 1220, 174, 40), (-610, 1186, 156, 34)])],
              [([[(-404, 1706, 84), (-520, 1702, 112), (-636, 1676, 122), (-720, 1600, 130), (-752, 1500, 140)], [(-404, 1696), (-516, 1656), (-622, 1604), (-706, 1532, 196), (-740, 1452, 176)],
                 [(-403, 1684), (-514, 1622), (-616, 1554), (-690, 1476), (-716, 1404, 206)], [(-402, 1674), (-506, 1592), (-594, 1514), (-656, 1440), (-680, 1378, 232)],
                 [(-398, 1664), (-480, 1562), (-566, 1456), (-650, 1382, 272), (-726, 1332, 250)], [(-392, 1656), (-452, 1548), (-524, 1440), (-604, 1352, 292), (-660, 1298, 272)],
                 [(-382, 1650), (-424, 1540), (-478, 1436), (-540, 1350, 306), (-590, 1280, 280)],
                 [(-368, 1644), (-392, 1540), (-434, 1440), (-478, 1370), (-508, 1310, 290)], [(-350, 1642), (-346, 1540), (-366, 1440), (-396, 1368), (-424, 1316, 288)],
                 [(-332, 1644), (-298, 1550), (-288, 1460), (-306, 1380), (-338, 1326, 270)], [(-314, 1652), (-256, 1584), (-212, 1522, 250), (-216, 1446, 240), (-268, 1352, 224)]],
                26, dict(n=18, k=8, deep=.62, cap=36, thick=14, seed=5, drawn=.02, gains=[.8, .5, .8, 1.5, .5, .9, 1.2, .14, .1, .6])),
               ([[(-302, 1660), (-228, 1612), (-196, 1510, 214), (-216, 1390, 206), (-244, 1176, 206)], [(-296, 1674), (-196, 1634), (-158, 1526), (-182, 1390), (-206, 1176, 196)], [(-292, 1690), (-166, 1660), (-118, 1556), (-140, 1390), (-172, 1176, 184)],
                 [(-294, 1706), (-146, 1696, 160), (-82, 1604, 160), (-100, 1420, 150), (-146, 1176, 150)], [(-300, 1716, 70), (-146, 1716, 90), (-62, 1650, 80), (-74, 1470, 70), (-126, 1176, 80)]],
                24, dict(n=16, k=7, deep=.6, cap=34, thick=14, seed=8, gains=[1., .6, 1.15, .6])),
               ([[(-540, 1400), (-610, 1290), (-672, 1172, 184)], [(-500, 1396), (-576, 1280), (-640, 1172, 222)], [(-450, 1396), (-530, 1276), (-592, 1172, 250)], [(-404, 1396), (-474, 1266), (-530, 1172, 268)],
                 [(-360, 1390), (-410, 1262), (-456, 1172, 276)], [(-316, 1390), (-350, 1260), (-380, 1172, 268)], [(-276, 1400), (-296, 1260, 224), (-310, 1172, 240)], [(-240, 1400), (-250, 1260, 190), (-256, 1172, 200)]],
                20, dict(n=11, k=7, deep=.62, cap=32, thick=13, seed=11, gains=[.8, 1.1, .5, 1.15, .8, .5, .9]))])
    turn = (.98, (-346, 2176, 22), 56, -4, 2)
    face = put(kept('head-fortitude', lambda: head(4600, 'back', end=20, more=bun)), *turn)
    v, f = mural()
    tower = put((v*[.96, 1, .96], f), 1, (-370, 2372, 12), 40, 0, -4)
    parts, right = holding()
    left = hand((-326, 1738, 246), (-.62, -.72, .22), (-.1, .22, -.97), scale=.95, pose='flat', limit=800)
    shoes = [foot((-486, 1172, 272), -16, 1.08), foot((-330, 1172, 236), 12, 1.04)]
    return [(ray(v, -100), f) for v, f in [body, belt, yoke, *cuffs, hang, shawl, *low, face, tower, right, left, *shoes, *parts]]


def held(foot_, top, t):
    """The wrist of a hand laid about a column from the left, and what makes the two."""
    b, e = np.array(foot_[:3], float), np.array(top[:3], float)
    w = unit(e-b)
    side = unit(np.cross(w, [0, 0, 1]))
    front = np.cross(side, w)
    out = unit(-side*.8+front*.6)
    along = unit(side*.6+front*.8+w*.25)
    c = b+(e-b)*t+out*88
    return c-along*74-out*4, lambda: (column(foot_, top), other(c, along, -out, scale=.98, pose='flat', limit=800))


block_ = m.block


def foot(q, out, scale=.95, bare=True):
    """The front of a foot under the hem."""
    c, n = np.cos(np.radians(out)), np.sin(np.radians(out))
    s.reset([-70, -4, -70], [70, 90, 130], 4)
    cord([(0, 42, -40, 36), (0, 32, 10, 36), (2, 22, 60, 30)], 12)
    if bare:
        for i, u in enumerate((-22, -8, 5, 17, 27)):
            cord([(u*.9, 16, 60, 11), (u, 12, 94-4*abs(i-1), 10.5-i)], 4)
    v, f = mesh(500, 1)
    return (v@np.array([[c, 0, -n], [0, 1, 0], [n, 0, c]]))*scale+[q[0], q[1], q[2]], f


def column(foot_, top):
    """A short column with a capital of two scrolls."""
    b, t = np.array(foot_[:3], float), np.array(top[:3], float)
    n = np.linalg.norm(t-b)
    w = (t-b)/n
    side = unit(np.cross(w, [0, 0, 1]))
    front = np.cross(side, w)
    shaft = rod(b, t, [(3, 0), (104, 0), (112, 8), (114, 20), (108, 34), (92, 40), (88, 50), (96, 60), (94, 72), (80, 78), (74, 92), (70, .5*n), (62, n-122), (70, n-116), (70, n-106), (60, n-102), (62, n-74), (84, n-52), (3, n-50)], 24)
    out = [shaft, m.block(b+w*(n-14), [side, w, front], (100, 13, 88), 5), m.block(b+w*(n-34), [side, w, front], (84, 10, 76), 4)]
    for k in (-1, 1):
        c = b+w*(n-60)+side*k*80
        out.append(rod(c-front*70, c+front*70, [(3, 0), (32, 0), (36, 8), (30, 40), (28, 70), (30, 100), (36, 132), (32, 140), (3, 140)], 16))
        curl = [(*(c+front*72+(side*k*np.cos(o)+w*np.sin(o))*(30-3.6*o)), 5.5-.4*o) for o in np.linspace(0, 7, 24)]
        out.append(tube(curl))
    return out


def justice():
    """At the king's left: the scales hang from the raised hand, the other one rests on her knee."""
    s.reset([-90, 1600, -230], [760, 2250, 330], 5.5)
    s.section([(1690, 300, 26, 156, 112), (1745, 296, 24, 120, 90), (1772, 294, 24, 114, 86), (1830, 286, 28, 120, 92), (1900, 274, 34, 136, 100), (1960, 264, 32, 148, 98), (2015, 257, 18, 152, 84), (2050, 252, 4, 134, 68), (2078, 246, -4, 88, 56),
               (2102, 240, 0, 56, 50), (2150, 234, 10, 48, 48), (2200, 230, 16, 45, 46)], 1, 8)
    for x in (206, 318):
        oval((x, 1946, 102), (56, 54, 38), 34)
    # the arm at her side: a long sleeve, turned back over the wrist
    cord(spline([(136, 2024, -12, 62), (66, 1950, 14, 70), (36, 1870, 52, 68), (56, 1812, 96, 60)], 6), 26)
    cord(spline([(50, 1830, 80, 44), (92, 1766, 170, 36), (116, 1740, 206, 29)], 5), 10)
    # the raised one: out to the elbow, the forearm bare
    cord(spline([(372, 2026, -10, 64), (470, 1978, -6, 64), (570, 1920, 16, 58), (630, 1890, 36, 52)], 6), 26)
    cord(spline([(644, 1886, 44, 48), (656, 1960, 84, 45), (640, 2050, 118, 36), (618, 2118, 130, 27)], 6), 14)
    lines_on([[(200, 1880), (224, 1840), (246, 1790)], [(400, 1880), (372, 1840), (350, 1790)], [(300, 1870), (298, 1830), (296, 1790)]], 14, 9)
    lines_on([[(80, 2010), (24, 1930), (-10, 1850)], [(110, 1980), (60, 1900), (44, 1840)]], 14, 10)
    lines_on([[(96, 1994), (42, 1916), (18, 1846)]], 9, -11)
    lines_on([[(420, 2030), (500, 1990), (580, 1950)], [(420, 1980), (500, 1936), (580, 1890)]], 14, 9)
    belt = on_body([(196, 1776), (294, 1768), (394, 1776)], [(196, 1744), (294, 1734), (394, 1744)], [(0, -2), (.12, 9), (.5, 12), (.88, 9), (1, -2)], 8, 26, z=150.)
    yoke = on_body([(150, 2090), (190, 2058), (244, 2044), (300, 2058), (344, 2088)], [(140, 2058), (184, 2026), (244, 2012), (306, 2026), (356, 2056)], [(0, -2), (.14, 8), (.5, 6), (.86, 8), (1, -2)], 8, 26, z=150.)
    body = mesh(5200)
    cuffs = [funnel((34, 1846, 66), (84, 1772, 150), [(46, 0), (72, 2), (78, 50), (92, 100), (98, 116), (92, 124), (74, 104), (40, 80)], .09, 6),
             funnel((590, 1904, 20), (654, 1900, 60), [(40, 0), (60, 2), (66, 40), (78, 76), (76, 84), (62, 76), (36, 60)], .07, 5)]
    scarf = drape([[(126, 2098, 0), (196, 2030, 104), (274, 1956, 148), (354, 1892, 140), (432, 1854, 86), (468, 1838, 6)],
                   [(100, 2090, 0), (156, 2006, 108), (238, 1924, 152), (334, 1862, 144), (426, 1828, 90), (472, 1814, 6)],
                   [(74, 2074, -4), (118, 1980, 98), (200, 1890, 142), (310, 1828, 142), (416, 1802, 92), (472, 1792, 6)],
                   [(52, 2052, -12), (88, 1952, 82), (166, 1858, 126), (288, 1798, 134), (406, 1778, 90), (468, 1770, 4)]], n=14, k=7, deep=.6, thick=14, see=MM, seed=4, gains=[.3, 1.1, .5])
    shawl = drape([[(240, 2116, -84), (292, 2142, -66), (352, 2158, -22), (420, 2120, 4), (478, 2066, 0), (520, 2006, -20)], [(242, 2094, -72), (292, 2124, -28), (344, 2128, 28), (406, 2086, 54), (460, 2034, 58), (500, 1982, 44)], [(246, 2074, -50), (290, 2102, 6), (330, 2094, 54), (382, 2050, 80), (430, 2004, 90), (466, 1958, 84)]], n=11, k=7, deep=.55, thick=13, see=MM, seed=8)
    low = lap(([-120, 1160, -120], [760, 1790, 440]),
              [(1168, 270, 30, 206, 100), (1300, 268, 30, 198, 92), (1480, 290, 14, 242, 82), (1620, 290, 10, 254, 78), (1700, 290, 20, 156, 76)],
              [([(240, 1632, 40, 78), (264, 1590, 176, 82), (282, 1546, 252, 82)], ((288, 1510, 260), (94, 110, 84)), [(292, 1470, 256, 80), (336, 1340, 226, 64), (400, 1200, 198, 52)]),
               ([(356, 1642, 40, 76), (480, 1590, 150, 80), (576, 1536, 202, 78)], ((588, 1504, 206), (82, 98, 84)), [(586, 1470, 180, 58), (556, 1340, 110, 50), (536, 1190, 106, 50)])],
              [(26, [(326, 1636, 150, 36), (384, 1556, 224, 44), (452, 1460, 238, 46), (490, 1410, 214, 32)]),
               (28, [(40, 1440, 76, 44), (50, 1300, 90, 44), (56, 1186, 100, 44)]), (26, [(130, 1440, 106, 44), (134, 1300, 120, 44), (140, 1186, 130, 44)]),
               (26, [(206, 1380, 160, 36), (270, 1290, 176, 36), (350, 1226, 176, 36), (420, 1184, 170, 32)])],
              [([[(222, 1670), (202, 1590), (184, 1500), (160, 1408, 232)], [(227, 1665), (212, 1580), (204, 1490), (196, 1388, 262)], [(232, 1660), (226, 1566), (226, 1470), (238, 1366, 288)],
                 [(248, 1656), (262, 1560), (280, 1450), (318, 1332, 300)], [(270, 1655), (308, 1560), (340, 1450), (384, 1316, 302)], [(290, 1656), (350, 1560), (394, 1456), (444, 1310, 296)],
                 [(306, 1660), (388, 1562), (454, 1460), (500, 1370, 300), (530, 1290, 282)], [(318, 1666), (416, 1576), (492, 1474), (552, 1388, 288), (600, 1326, 268)],
                 [(328, 1674), (446, 1592), (536, 1514), (592, 1446, 272), (624, 1386, 250)], [(332, 1684), (466, 1622), (574, 1554), (644, 1484, 230), (670, 1416, 204)],
                 [(335, 1696), (474, 1656), (590, 1606), (672, 1540, 190), (702, 1470, 174)], [(336, 1706, 84), (474, 1702, 112), (592, 1672, 122), (680, 1602, 130), (712, 1516, 136)]],
                26, dict(n=18, k=8, deep=.62, cap=36, thick=14, seed=5, drawn=.02, gains=[.3, .6, .12, .14, .8, 1.1, .4, 1.2, .8, .5, .8])),
               ([[(200, 1712, 84), (90, 1704, 100), (-20, 1640, 96), (-52, 1520, 90), (-22, 1424, 96), (10, 1380, 100)], [(200, 1700, 130), (92, 1682, 156), (4, 1614, 152), (-20, 1514, 146), (12, 1424, 140), (34, 1376, 130)],
                 [(202, 1686, 166), (104, 1654, 200), (40, 1584, 200), (26, 1504, 190), (44, 1424, 176), (56, 1374, 150)], [(206, 1676, 186), (128, 1630, 216), (82, 1566, 214), (70, 1490, 200), (74, 1420, 180), (76, 1374, 150)]],
                12, dict(n=15, k=7, deep=.55, cap=34, thick=15, seed=8, gains=[.25, .9, .35])),
               ([[(-10, 1470, 60), (-30, 1300, 80), (-44, 1172, 92)], [(30, 1470, 100), (20, 1300, 132), (10, 1172, 146)], [(84, 1470, 130), (84, 1300, 164), (80, 1172, 182)], [(140, 1470), (150, 1300), (140, 1172, 214)],
                 [(196, 1450), (212, 1296), (214, 1172, 244)], [(236, 1440), (282, 1276), (306, 1172, 266)], [(280, 1420), (350, 1262), (392, 1172, 276)], [(340, 1400), (416, 1250), (462, 1172, 266)],
                 [(420, 1390, 196), (484, 1240, 206), (520, 1172, 216)], [(490, 1390, 120), (540, 1240, 130), (572, 1172, 140)]],
                20, dict(n=11, k=7, deep=.6, cap=34, thick=13, seed=11, gains=[.4, .8, 1.15, .6, 1.1, .5, 1., .6, .9]))])
    turn = (.98, (232, 2118, 26), 26, 0, 5)
    face = put(kept('head-justice', lambda: head(4800, 'long', end=-78, bush=16, more=lambda: None)), *turn)
    v, f = s.join([ring([(70, 0), (80, 0), (84, 8), (80, 16), (96, 52), (92, 54), (74, 16), (70, 8)], (0, 0, 0), 30), m.crown(94, 44, 40, 9, 'leaf', 1.1)])  # it flares, the front stands higher
    band = put((v, f), 1.14, (226, 2292, 20), 26, -4, -6)
    right = other((158, 1718, 236), (.74, -.62, .2), (.12, .22, -.97), scale=.96, pose='flat', limit=800)
    left = hand((596, 2162, 142), (-.34, .84, .4), (-.6, -.4, .66), scale=.96, limit=800)
    c, e0, e1 = np.array([546., 1914, 160]), np.array([432., 1956, 166]), np.array([676., 1880, 154])
    out = [rod((592, 2196, 158), c-[4, 26, 0], [(3, 0), (12, 2), (15, 10), (12, 24), (13, 60), (15, 250), (18, 262), (14, 284), (3, 290)], 10), tube([(*e0, 9), (*(.5*(e0+c)), 11), (*c, 14), (*(.5*(e1+c)), 11), (*e1, 9)], 8)]
    for e in (e0, e1):
        d = e+[6 if e is e0 else -16, -208, 0]
        out.append(ring([(3, -14), (30, -10), (52, 0), (58, 9), (54, 11), (30, 2), (3, -3)], d, 18))
        out += [tube([(*e, 4.5), (*(d+[52*np.sin(o), 8, 52*np.cos(o)]), 4.5)], 5) for o in (.4, 2.5, 4.6)]
    shoes = [foot((424, 1172, 288), 14, 1.08), foot((196, 1172, 226), -12, 1.04)]
    return [(ray(v, -100), f) for v, f in [body, belt, yoke, *cuffs, scarf, shawl, *low, face, band, right, left, *shoes, *out]]


def putto(side):
    """A plump child on the cornice, the cheeks full, blowing a long trumpet outward."""
    x_ = (lambda x: x) if side < 0 else (lambda x: 1354-x)
    q = lambda x, y, z=0., *r: p(x_(x), y, z, *r)
    # the mouths by two plates: (-313, 5595, -132) and (284, 5571, -117), the knees and ankles likewise
    turn = (.98, tuple(ray((-248, 5532, -207) if side < 0 else (219, 5514, -190), 190)), side*41, -10 if side < 0 else -6, 0)
    leg = -10 if side < 0 else 0
    child = lambda part: (part[0]*[1.08, .86, 1.0], part[1])  # a round low face
    a0 = put((np.array([[0, 47, 104.]]), None), *turn)[0][0]
    a1 = np.array(q(484, 590 if side < 0 else 584, 92))
    n = np.linalg.norm(a1-a0)
    w = unit(a1-a0)
    grip_ = a0+w*n*.36+[0, -20, 8]
    wrist = grip_-np.array([0, 44, 14])
    c = q(600, 680)[0]
    s.reset([c-340, h(785), -260], [c+340, h(545), 290], 5.5)
    line_ = lambda *u: cord(spline([q(*w_) if isinstance(w_, tuple) else w_ for w_ in u], 5), 16)
    line_((618, 721, -40, 80), (614, 692, -22, 78), (610, 664, -34, 68), (607, 644, -42, 54), (605, 628, -36, 45))
    oval(q(606, 694, 14), (60, 56, 48), 24)
    for u in (578, 604):
        oval(q(u, 658, 22), (30, 28, 24), 16)
    crease(None, [(*q(580, 676, 30), 14), (*q(600, 681, 60), 18), (*q(628, 680, 20), 14)], -7)
    e = q(556, 664, 54)
    line_((592, 646, -4, 42), (572, 658, 32, 41), [*e, 34])
    line_([*e, 36], [*(.5*(np.array(e)+wrist)), 34], [*wrist, 21])
    # the inner hand lies on the top slab of the pillar
    slab = np.array(ray((side*104, 5588, -262), 190))
    h0 = np.array(q(620, 648, -58))
    bow = .5*(h0+slab)+[side*22, -34, 16]
    line_([*h0, 42], [*(.5*(h0+bow)+[side*4, -6, 2]), 40], [*bow, 34])
    line_([*bow, 35], [*(.55*bow+.45*slab), 31], [*slab, 21])
    line_((612, 716, 0, 60), (588, 706, 74, 57), (562+leg, 702, 124, 45))
    line_((562+leg, 702, 124, 44), (556+leg, 724, 124, 42), (552+leg, 744, 118, 26), (543+leg, 752, 146, 23), (534+leg, 754, 168, 17))
    line_((624, 722, 10, 62), (606, 716, 90, 60), (586+leg, 713, 144, 47))
    line_((586+leg, 713, 144, 46), (582+leg, 736, 140, 43), (578+leg, 756, 130, 27), (570+leg, 764, 160, 23), (562+leg, 766, 182, 17))
    body = mesh(4200, 2)
    def cheeks():
        for u in (-1, 1):
            oval([u*42, 72, 62], [32, 30, 30], 14)
            cord([(u*30, 152, 82, 7), (u*50, 150, 72, 7)], 10)
        oval([0, 176, 62], [54, 34, 28], 20)  # a high round brow
        cord([(0, 54, 96, 9), (0, 54, 110, 8)], 4)
        curls(0, 6, 7 if side < 0 else 8)
    face = put(child(kept(f'head-putto{side}', lambda: head(4600, 'short', more=cheeks))), *turn)
    horn = rod(a0, a1, [(3, 0), (13, 1), (10, 10), (8, 20), (9, .3*n), (13, .3*n+3), (13, .3*n+12), (10, .3*n+15), (12, .62*n), (17, .8*n), (28, .92*n), (46, n), (42, n), (24, .92*n), (3, .84*n)], 16)
    fist = grasp(a0+w*n*.36+w*40, a0+w*n*.36-w*40, .5, (0, .86, .5), side, scale=.72, limit=500, flip=side < 0)
    rest = (other if side > 0 else hand)(slab, (-side*.93, -.2, .3), (0, -1, .1), scale=.72, pose='flat', limit=400)
    # a light tunic fans out from the shoulder over the breast and ends in the lap
    cloth = drape([[(x_(a_), y, z) for a_, y, z in r] for r in ([(603, 636, 36), (622, 641, 46), (641, 651, 24), (653, 668, -10), (655, 692, -28)], [(595, 638, 42), (612, 653, 62), (632, 669, 52), (647, 690, 14), (650, 712, -6)],
                                                               [(587, 642, 40), (598, 665, 74), (614, 688, 76), (632, 706, 50), (646, 729, 18)], [(580, 648, 30), (583, 669, 60), (590, 690, 76), (600, 707, 84), (613, 722, 72)])], n=16, k=6, deep=.28, thick=8, seed=3)
    return [body, face, horn, fist, rest, cloth]


def putti_():
    return [(ray(v, -190), f) for v, f in putto(-1)+putto(1)]  # they sit on the round cornice, 150 mm behind the plane of the drawing


# ---- carved stone of the frame, crisp edges, no grid ----

def moulding(path, prof, closed=False):
    """A profile drawn along a line of the wall. path: x, y. prof: closed outline, how far inward from the line and z."""
    q = np.array(path, float)
    way = np.gradient(q, axis=0)
    if closed:
        way[0] = way[-1] = q[1]-q[-2]
    way /= np.linalg.norm(way, axis=1)[:, None]
    inward = np.stack([way[:, 1], -way[:, 0]], 1)
    f = np.array(prof, float)
    g = np.concatenate([q[:, None]+inward[:, None]*f[None, :, :1], np.broadcast_to(f[None, :, 1:], (len(q), len(f), 1))], 2)
    grids = [g[:, i:i+2] for i in range(len(f)-1)]
    return j.solid(grids, () if closed else [g[0], g[-1][::-1]])


def box(x0, x1, y0, y1, z0, z1, bevel=4):
    return m.block(((x0+x1)/2, (y0+y1)/2, (z0+z1)/2), np.eye(3), ((x1-x0)/2, (y1-y0)/2, (z1-z0)/2), bevel)


def stack(x, rows, back):
    """Mouldings of a pillar, one over another: bottom, top, half width below and above, front below and above."""
    out = []
    for y0, y1, w0, w1, z0, z1 in rows:
        g = np.array([[(x-w, y, back), (x-w, y, z), (x+w, y, z), (x+w, y, back), (x-w, y, back)] for y, w, z in ((y0, w0, z0), (y1, w1, z1))], float)
        out.append(j.solid([g[:, i:i+2] for i in range(4)], [g[0][::-1], g[-1]]))
    return s.join(out)


def strap(outer, inner, z0, prof, wall, ref=75., flute=0, closed=False):
    """A carved band between two lines of the wall. z0: its level along the way. prof: how far across, how high over that level
    (None: down to the wall), and how much of it is fluted; the relief thins where the band is narrower than ref."""
    prof = [*prof, *([] if prof[-1][:2] == prof[0][:2] else [prof[0]])]  # the back, in the wall
    o, i = np.array(outer, float), np.array(inner, float)
    k = np.clip(np.linalg.norm(o-i, axis=1)/ref, .2, 1.15)
    way = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff((o+i)/2, axis=0), axis=1))])
    wave = abs(np.sin(np.pi*flute*way/way[-1])) if flute else 0*k
    z0 = np.broadcast_to(np.array(z0, float), len(o))
    g = np.stack([np.column_stack([o*(1-u)+i*u, np.full(len(o), wall) if dz is None else z0+dz*k+(rest[0]*wave*k if rest else 0)]) for u, dz, *rest in prof], 1)
    return j.solid([g[:, q:q+2] for q in range(len(prof)-1)], () if closed else [g[0], g[-1][::-1]])


RIMS = [(0, None), (0, -9), (.04, 3), (.13, 8), (.21, 4), (.27, -8), (.36, -13), (.58, -13), (.64, -3), (.71, 0), (.77, -9), (.83, -9), (.88, 2), (.96, 2), (1, -8), (1, None)]
PLAIN = [(0, None), (0, -8), (.12, 7), (.32, -8), (1, -7), (1, None)]


def volute(c, r, side, turns=2.2, w=.2, start=0., deep=0, n=10):
    """The face of a rolled strap: a flat band with a raised rim that winds up to a round eye. side: 1 winds clockwise. deep: how far back it goes."""
    end = 2*np.pi*turns
    o = np.linspace(0, end, int(n*turns)+1)
    rad = lambda q: r*(1-.86*np.clip(q/end, 0, 1)**.85)
    line_ = lambda q, k: np.stack([c[0]+side*k*np.sin(q+start), c[1]+k*np.cos(q+start)], 1)
    inner = np.where(o+2*np.pi <= end, rad(o+2*np.pi)*.985, r*.05)
    return s.join([strap(line_(o, rad(o)), line_(o, inner), c[2]+.14*r*(o/end), PLAIN, c[2]-max(deep, .3*r), .55*r), ball(np.array(c)+np.array([0, 0, .14*r]), r*.17)])


def ray(v, dz):
    """Moves a part in depth along the lines of sight of the front view: it stays where that plate shows it."""
    e = np.array(LOOK['whole'][0])
    return e+(np.asarray(v, float)-e)*(1-dz/e[2])


def tower(c, r, rows, doors, turn=22):
    """A round tower. rows: height and radius. doors: middle in degrees, half width in degrees, foot, top; they are cut into the wall."""
    cuts = sorted({q for d in doors for q in (d[0]-d[1]-.01, d[0]-d[1]+.01, d[0]+d[1]-.01, d[0]+d[1]+.01)})
    o = np.array(sorted([*np.linspace(-180, 180, turn+1), *cuts]))
    y = [q for q, _ in rows]
    lines = sorted({*y, *(q for d in doors for q in (d[2]-.05, d[2]+.05, d[3]-.05, d[3]+.05))})
    g = []
    for h_ in lines:
        k = np.full(len(o), np.interp(h_, y, [q for _, q in rows]))
        for m_, w, a_, b_ in doors:
            k = np.where((abs(o-m_) < w) & (a_ < h_ < b_), k-.34*r, k)
        g.append(np.stack([c[0]+k*np.sin(np.radians(o)), np.full(len(o), c[1]+h_), c[2]+k*np.cos(np.radians(o))], 1))
    g = np.array(g)
    return j.solid([g], [g[0][:-1][::-1], g[-1][:-1]])


def ball(c, r, n=8, squash=(1, 1, 1)):
    v, f = ring([(r*np.cos(o)+.2, r*np.sin(o)) for o in np.linspace(-1.5, 1.5, 5)], (0, 0, 0), n)
    return v*np.array(squash)+np.array(c, float), f


def frond(path, width, lobes=4, lift=.35, thick=9, n=13):
    """An acanthus leaf along x, y, z points: a rib, two rows of lobes, the tip bent forward."""
    g = spline([tuple(map(float, q)) for q in path], 8)
    t = np.linspace(0, 1, n)
    w = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(g, axis=0), axis=1))])
    g = np.stack([np.interp(t*w[-1], w, c) for c in g.T], 1)
    way = np.gradient(g, axis=0)
    way /= np.linalg.norm(way, axis=1)[:, None]
    side = np.cross([0, 0, 1.], way)
    side /= np.maximum(np.linalg.norm(side, axis=1), 1e-6)[:, None]
    out = np.cross(way, side)
    body = np.sin(np.pi*np.clip(.1+.84*t, 0, 1))**.7
    notch = 1-.34*abs(np.sin(np.pi*lobes*t))**6-.12*np.cos(2*np.pi*lobes*t)
    rows = []
    for u in np.linspace(-1, 1, 5 if lobes > 1 else 3):
        half = width*body*(notch if abs(u) > .9 else 1-.3*(1-notch))
        rows.append(g+side*(u*half)[:, None]+out*(width*(lift*(abs(u)**1.6)-.10*np.cos(6*np.pi*u/2)*.5)*body)[:, None])
    return a.leaf(np.array(rows), thick)


def spray(path, long, n=5, sides=(1, -1), wide=.2, bend=44):
    """A curved stem with a comb of smooth leaflets, each a long drop that turns to the tip. path: x, y, z. sides: 1 is the left of the way."""
    g = spline([tuple(map(float, q)) for q in path], 6)
    w = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(g, axis=0), axis=1))])/np.linalg.norm(np.diff(g, axis=0), axis=1).sum()
    at_ = lambda u: np.array([np.interp(u, w, c) for c in g.T])
    out = []
    for s_ in sides:
        for i in range(n):
            u = .04+.8*i/n
            a_, d = at_(u), unit((at_(u+.08)-at_(u))*[1, 1, 0])
            side = np.array([-d[1], d[0], 0])*s_
            size = 1.3*long*(1-.4*abs(2*i/max(1, n-1)-.8)**1.6)
            b_ = np.radians(bend-22*i/n)
            e = d*np.cos(b_)+side*np.sin(b_)
            f_ = d*np.cos(.35*b_)+side*np.sin(.35*b_)
            out.append(frond([a_, a_+e*size*.55+[0, 0, .2*size], a_+e*size*.62+f_*size*.42+[0, 0, .1*size]], size*wide, 1, .3, 7, 6))
    a_, d = at_(.78), unit((at_(1.)-at_(.78))*[1, 1, 0])
    out.append(frond([a_, at_(.95)+[0, 0, .14*long], at_(1.)+d*long*.4], long*wide, 1, .3, 7, 6))
    out.append(tube([(*at_(u), long*(.075-.04*u)) for u in np.linspace(0, 1, 8)], 5))
    return s.join(out)


def shell(c, r, ribs=9, spread=1.25, up=1, deep=.3):
    """A scallop, open upward or downward."""
    o = np.linspace(-spread, spread, ribs*6+1)
    rows = []
    for u in (.12, .4, .7, .92, 1.03):
        k = abs(np.cos(np.pi*ribs*(o+spread)/(2*spread)))
        rad = r*u*(1+(.05*(1-k) if u > .9 else 0))
        rows.append(np.stack([c[0]+rad*np.sin(o), c[1]+up*rad*np.cos(o), c[2]+r*(deep*np.sin(np.pi*min(u, .98)*.62)-.075*u*k)], 1))
    g = np.array(rows)
    return a.leaf(g if up > 0 else g[:, ::-1], r*.05)


def fruits(c, w, h_, d, n, seed=1, r=(20, 34)):
    """A heap of round fruit and small leaves."""
    rng = np.random.default_rng(seed)
    out = []
    g = np.pi*(3-np.sqrt(5))
    for i in range(n):
        u = np.sqrt((i+.5)/n)
        q = np.array([u*np.cos(g*i)*w, u*np.sin(g*i)*h_, d*np.sqrt(max(0, 1-u*u))])+rng.normal(0, .06, 3)*[w, h_, d]
        rad = rng.uniform(*r)
        if i % 4 == 3:
            e = unit(q*[1, 1, .3]+[1e-3, 0, 0])
            out.append(frond([c+q*.8, c+q+e*rad*1.1+[0, 0, 12], c+q+e*rad*2.2], rad*.8, 1, n=7))
        else:
            out.append(ball(c+q, rad, 8, (1, rng.uniform(.86, 1.08), 1)))
    return s.join(out)


def castle(c, k=1.):
    """The tower of the arms of Portugal."""
    c = np.array(c, float)
    b = lambda x0, x1, y0, y1, z: box(*(np.array([c[0]+x0*k, c[0]+x1*k, c[1]+y0*k, c[1]+y1*k, c[2], c[2]+z*k])), 2)
    out = [b(-34, 34, -40, 18, 22), b(-40, 40, 18, 27, 28), b(-20, 20, 27, 52, 20), b(-25, 25, 52, 60, 25)]
    out += [b(x-7, x+7, 27, 38, 26) for x in (-32, 32)]+[b(x-5, x+5, 60, 68, 23) for x in (-19, 0, 19)]
    return s.join(out)


def frame():
    """The wall of the monument, its curved broken gable, the herms with their capitals, the oval frame and the rest of the ornament."""
    out = []
    X = lambda x, y, z: (p(x, y, z)[0]-p(1360-x, y, z)[0])/2  # the two sides are the same
    back = -1100
    WALL = -430
    fore = lambda parts, dz: [(ray(v, dz), f) for v, f in parts]
    # plinth, body and the seat of the two women
    out += [box(-1310, 1310, 0, 150, back, 330), box(-1270, 1270, 150, h(2042, z=250), back, 290), box(-1290, 1290, h(2042, z=250), h(2012, z=250), back, 310),
            box(-850, 850, h(2012, z=250), 5230, back, -540), box(-850, 850, h(2012, z=250), 2360, back, WALL), box(-850, 850, 5230, 6350, back, -800), box(-620, 620, h(2012), h(1895), back, -160, 8)]
    for k in (-1, 1):
        out.append(box(k*345-215, k*345+215, h(2012, z=250), h(2004, z=250), -200, 330))
        out.append(box(*sorted((k*850, k*1190)), h(2012, z=250), 6350, back, WALL))
    # the wall round the oval opening
    C, RING, MOUTH = np.array([0, 3858.]), (624, 772), (588, 725)
    at_ = lambda q, a_: np.stack([C[0]+a_[0]*np.sin(q), C[1]+a_[1]*np.cos(q)], 1)
    lo, hi = np.array([-900, 2300.]), np.array([900, 5290.])
    corners = [np.arctan2(x-C[0], y-C[1]) for x in (lo[0], hi[0]) for y in (lo[1], hi[1])]
    o = np.array(sorted([*np.linspace(-np.pi, np.pi, 57), *corners]))
    ray_ = np.stack([np.sin(o), np.cos(o)], 1)
    far = np.min(np.where(ray_ > 0, (hi-C)/np.maximum(ray_, 1e-9), (lo-C)/np.minimum(ray_, -1e-9)), 1)
    e, w = at_(np.arctan2(ray_[:, 0]/MOUTH[0], ray_[:, 1]/MOUTH[1]), (MOUTH[0]+8, MOUTH[1]+8)), C+ray_*far[:, None]
    rows = [np.column_stack([q, np.full(len(o), z)]) for q, z in ((e, -560), (e, WALL), (w, WALL), (w, -560), (e, -560))]
    out.append(j.solid([np.array(rows[q:q+2]) for q in range(4)]))
    # the gable: a full S on either side of the round top
    gable = []
    line_ = [(253, 497), (300, 478), (352, 450), (400, 408), (434, 352), (456, 290), (478, 232), (508, 180), (552, 130), (612, 90), (680, 74)]
    g = spline([(X(x, y, 170), h(y, x, 170)) for x, y in line_], 4)
    g = np.vstack([g, g[-2::-1]*[-1, 1]])
    deep = -960
    gable.append(moulding(g, [(0, deep), (0, 170), (26, 176), (40, 168), (62, 128), (112, 104), (124, 72), (124, 50), (178, 44), (190, 20), (250, 14), (262, -10), (330, -16), (344, -40), (392, -46), (400, -70), (400, deep), (0, deep)]))
    w = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(g, axis=0), axis=1))])
    way = np.gradient(g, axis=0)
    way /= np.linalg.norm(way, axis=1)[:, None]
    inn = np.stack([way[:, 1], -way[:, 0]], 1)
    e = (g+inn*396)[::3]
    e = np.vstack([e[abs(e[:, 0]) < 900], [[830, 5900], [-830, 5900]]])
    e = e[np.argsort(np.arctan2(e[:, 1]-6100, e[:, 0]))]
    out.append(j.slab(e, (back-800)/2, (-800-back)/2, 2))
    on_ = lambda t, d: [np.interp(t, w, (g+inn*d)[:, i]) for i in (0, 1)]
    for t in np.arange(40, w[-1]-30, 74):  # egg and dart
        x, y = on_(t, 222)
        gable.append(ball((x, y, 18), 21, 6, (1, 1.15, .7)))
    # seven coffers under the arch, a rosette among leaves in each
    under = g+inn*400
    far = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(under, axis=0), axis=1))])
    for i in range(-3, 4):
        t = far[-1]/2+i*322
        c = np.array([*(np.interp(t, far, under[:, q]) for q in (0, 1)), -318.])
        u = np.array([*(np.interp(t+90, far, under[:, q])-np.interp(t-90, far, under[:, q]) for q in (0, 1)), 0.])
        u /= np.linalg.norm(u)
        n_, z_ = np.array([u[1], -u[0], 0]), np.array([0, 0, 1.])
        if c[1] > C[1]+2400 and n_[1] > 0:
            n_ = -n_
        lay = lambda part: (part[0][:, :1]*u+part[0][:, 1:2]*z_+part[0][:, 2:]*n_+c, part[1] if np.dot(np.cross(u, z_), n_) > 0 else part[1][:, ::-1])
        rim = [(0, -30), (0, 20), (10, 30), (22, 30), (30, 18), (42, 14), (50, 20), (56, 12), (58, -30), (0, -30)]
        loop = np.array([[(x*(142-d), y*(176-d), z) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1), (-1, -1))] for d, z in rim], float)
        bits = [j.solid([loop[q:q+2] for q in range(len(rim)-1)])]
        for x in (-1, 1):
            for y in (-1, 1):
                bits.append(frond([(x*18, y*24, 8), (x*46, y*66, 22), (x*76, y*108, 14)], 34, 2, n=7))
        for r, z, n, w in ((98, 40, 9, 26), (66, 74, 7, 22)):  # two rows of petals that roll back, round a bud
            for q in range(n):
                e = np.array([np.sin(2*np.pi*(q+.3*(r < 80))/n), np.cos(2*np.pi*(q+.3*(r < 80))/n), 0])
                bits.append(frond([e*r*.2+[0, 0, z], e*r*.66+[0, 0, z+26], e*r+[0, 0, z+2]], w, 1, -.3, 8, 6))
        bits.append(ball((0, 0, 84), 34, 9))
        gable.append(s.join([lay(q) for q in bits]))
    out += fore(gable, 130)
    # pillars
    for k in (-1, 1):
        x = k*abs(X(377, 640, 100))
        y = lambda q, z=100: h(q, 377, z)
        cap = [stack(x, [(y(548), y(500), 300, 312, 156, 170), (y(578), y(548), 252, 280, 116, 140), (y(600), y(582), 224, 238, 84, 104), (y(612), y(600), 204, 224, 64, 84), (y(690), y(612), 178, 200, 22, 58), (y(730), y(692), 212, 224, 84, 96), (y(748), y(732), 190, 196, 62, 74), (y(792), y(748), 172, 184, 40, 58), (y(828), y(794), 182, 186, 56, 60)], deep)]
        # a round tower of two storeys stands on the lower cornice before the hollow neck
        c = np.array([x, y(692), 34.])
        cap.append(tower(c, 72, [(0, 80), (12, 80), (18, 72), (112, 69), (120, 80), (134, 82), (140, 64), (226, 61), (234, 72), (252, 76), (262, 70), (284, 50), (296, 20), (300, 3)], [(0, 17, 18.2, 84), (-32, 11, 162, 206), (32, 11, 162, 206)]))
        a_ = np.linspace(-1, 1, 9)
        cap.append(tube([(c[0]+30*np.sin(np.pi/2*q), c[1]+66+30*np.cos(np.pi/2*q), c[2]+66+6*(1-abs(q)), 7) for q in a_], 5))
        for e in (-1.5, -.5, .5, 1.5):  # pairs of little scrolls under the upper cornice
            for q in (-1, 1):
                cap.append(volute(np.array([x+e*122+q*29, y(563), 126]), 30, -q, 1.35, n=8))
        out += fore(cap, 130)
        # the herm narrows downward, a field with foliage on its face
        xh = k*abs(X(384, 1500, 40))
        a0, a1 = y(1745, 40), y(1232, 40)
        wide = lambda q: np.interp(q, [a0, a1], [180, 262])
        out.append(stack(xh, [(a0, a1, 180, 262, 20, 20)], back))
        for e in (-1, 1):
            rim = [(xh+e*(wide(q)-26), q, 24, 15) for q in np.linspace(a0+30, a1, 6)]
            out.append(tube(rim, 6))
        out.append(tube([(xh+e*(wide(a0)-26), a0+30, 24, 15) for e in (-1, 0, 1)], 6))
        first = len(out)
        for i, q in enumerate((1450, 1508, 1566, 1630, 1694)):
            e, c = (-1)**i, np.array([xh, y(q, 40), 30])
            r = wide(c[1])*.33
            out.append(bloom(c+[e*r*.45, 0, 12], r*.92, i, 5, 26))
            out.append(volute(c+[-e*r*.95, -r*.5, 6], r*.6, -e, 1.5, .22))
            out.append(frond([c+[e*r*.2, r*.8, 2], c+[-e*r*.6, r*1.15, 14], c+[-e*r*1.5, r*.75, 22]], r*.42, 3, n=11))
            out.append(frond([c+[-e*r*.3, -r*.9, 2], c+[e*r*.6, -r*1.2, 14], c+[e*r*1.35, -r*.9, 22]], r*.36, 3, n=11))
        out[first:] = relief(out[first:], 12)
        out.append(stack(xh, [(y(1762), a0, 214, 200, 60, 44), (y(1780), y(1762), 236, 226, 88, 70), (y(1802), y(1780), 252, 250, 104, 96)], back))
        # its pedestal: a cornice, two consoles with a hollow between them
        xp = k*abs(X(375, 1900, 150))
        z = 150
        out.append(stack(xp, [(y(1822, z), y(1802, z), 306, 322, 176, 190), (y(1846, z), y(1822, z), 268, 292, 132, 160), (y(1860, z), y(1846, z), 262, 262, 126, 126), (y(1992, z), y(1860, z), 250, 250, 60, 60), (y(2012, z), y(1990, z), 290, 280, 160, 140)], back))
        for e in (-1, 1):
            cx = xp+e*158
            out.append(stack(cx, [(y(1986, z), y(1866, z), 58, 74, 96, 122)], 40))
            out.append(volute(np.array([cx, y(1884, z), 128]), 50, e, 1.6, .24))
            out.append(volute(np.array([cx, y(1972, z), 112]), 40, -e, 1.6, .24))
            out.append(frond([(cx, y(1902, z), 120), (cx, y(1930, z), 132), (cx, y(1958, z), 150)], 40, 3, n=11))
        first = len(out)
        c = np.array([xp, y(1940, z), 66])
        for e in (-2, -1, 0, 1, 2):
            out.append(frond([c+[0, -60, 4], c+[e*26, 20-6*abs(e), 26], c+[e*56, 90-22*abs(e), 36]], 24, 2, n=9))
        out.append(fruits(c+[0, -100, 4], 150, 26, 26, 11, 3, (14, 22)))
        out[first:] = relief(out[first:], 52)
        # a vase with fruit on the slope of the gable
        xv, yv = k*abs(X(392, 330, -300)), h(432, 392, -300)
        out.append(box(xv-150, xv+150, yv-120, yv+140, -470, -190, 6))
        out.append(ring([(3, 0), (120, 0), (124, 20), (70, 44), (54, 74), (80, 96), (130, 150), (158, 222), (166, 262), (150, 268), (3, 240)], (xv, yv+140, -330), 18))
        out.append(fruits(np.array([xv, yv+430, -330]), 190, 84, 150, 26, 5+k, (34, 52)))
        # the great scroll: a broad strap comes from the pillar, winds round its eye and on the other side steps down into the arch over the women
        c = np.array([-628, 3032.])
        a_ = np.array([*np.linspace(-90, 300, 34), *np.linspace(318, 690, 21)])
        far = lambda q: np.interp(q, [-90, -68, -41, -18, 11, 47, 86, 128, 174, 216, 250, 288, 314, 351, 395, 452, 512, 570, 640, 690, 2000], [238, 232, 210, 188, 161, 130, 112, 104, 101, 98, 92, 84, 77, 65, 54, 45, 37, 29, 20, 13, 13])
        near_ = np.minimum(np.interp(a_, [-90, -70, -45, -20, 5, 25, 45, 65, 96], [174, 160, 124, 99, 82, 71, 62, 55, 45]), np.where(a_ < 92, 999, far(a_+360)*.985))
        near_ = np.where(a_ > 330, np.minimum(near_, far(a_)*.35), near_)
        turn = lambda r: np.stack([c[0]+r*np.cos(np.radians(a_)), c[1]+r*np.sin(np.radians(a_))], 1)
        low = spline([(-788, 2010), (-787, 2300), (-776, 2470), (-744, 2600), (-694, 2690), (-634, 2744)], 3)
        high = spline([(-868, 2010), (-866, 2330), (-852, 2500), (-818, 2640), (-766, 2736), (-708, 2784)], 3)
        O = np.vstack([low, [(-634, 2799)], turn(far(a_))])
        I = np.vstack([high, [(-708, 2868)], turn(near_)])
        lift = np.concatenate([np.full(len(low)+1, -262.), np.interp(a_, [-90, 90, 690], [-256, -236, -180])])
        out.append((lambda q: (q[0]*[-k, 1, 1], q[1] if k < 0 else q[1][:, ::-1]))(strap(O, I, lift, RIMS, WALL-20)))
        out.append(ball((k*628, 3032, -180), 19, 9, (1, 1, .8)))
        e = turn(far(a_))[a_ < 262]*[-k, 1]
        out.append(j.slab(e[::1 if k < 0 else -1], (WALL-20-312)/2, (-312-WALL+20)/2, 3))
        for path, w, q in (([(700, 2790), (752, 2830), (770, 2920), (742, 2990)], 78, (-1, 1)), ([(716, 2960), (772, 3020), (776, 3090), (734, 3150)], 80, (-1, 1)), ([(724, 3110), (708, 3180), (640, 3206), (590, 3186)], 66, (-1,))):
            out.append(spray([(k*x, y, z) for (x, y), z in zip(path, (-400, -350, -320, -300))], w, 5, q if k > 0 else tuple(-e_ for e_ in q)))
    # the oval frame: an outer band with shoulders, a heavy ring, and a deep reveal with a bundle of laurel
    half = spline([(0, 4712), (150, 4706), (290, 4672), (410, 4606), (508, 4506), (572, 4394), (618, 4260), (646, 4100), (656, 3900), (656, 3700), (652, 3500), (634, 3350), (600, 3228), (530, 3126), (424, 3070), (300, 3074), (150, 3096), (0, 3104)], 3)
    e = np.vstack([half, half[-2::-1]*[-1, 1]])
    o = np.arctan2((e[:, 0]-C[0])/RING[0], (e[:, 1]-C[1])/RING[1])
    o[-1] = o[0]
    out.append(moulded(e, at_(o, (RING[0]-4, RING[1]-4)),
               [(0, WALL-20), (0, -206), (.05, -178), (.17, -170), (.23, -186), (.3, -190), (.68, -190), (.75, -186), (.81, -170), (.93, -176), (1, -214), (1, WALL-20), (0, WALL-20)], sink=np.interp(e[:, 1], [3100, 3800], [-70, 0])))
    o = np.linspace(-np.pi, np.pi, 73)
    out.append(moulded(at_(o, RING), at_(o, MOUTH), [(0, -470), (0, -264), (.1, -240), (.3, -226), (.5, -238), (.57, -262), (.63, -268), (.68, -262), (.72, -290), (.86, -404), (.9, -398), (.94, -410), (1, -505), (1, -550), (0, -550), (0, -470)]))
    for k in (-1, 1):  # laurel tied at the top
        for i in range(8):
            for z, d in ((-308, 0), (-344, .05), (-380, .1)):
                g_ = []
                for q in np.linspace(0, 1, 7):
                    w = 21*np.sin(np.pi*(.08+.88*q))**.8
                    b_ = k*(.03+i*.135+d+.27*q)
                    row = []
                    for u in (-1, 0, 1):
                        z_ = z+u*w-14*q
                        f_ = np.interp(z_, [-404, -290], [.86, .72])
                        r = np.array(RING)*(1-f_)+np.array(MOUTH)*f_-6-(12+16*np.sin(np.pi*q))*(1-.7*abs(u))
                        row.append((*at_(np.array([b_]), r)[0], z_))
                    g_.append(row)
                out.append(a.leaf(np.array(g_), 7))
    for x in (-34, 0, 34):
        out.append(tube([(x-16, C[1]+758, -262, 9), (x-4, C[1]+738, -296, 11), (x+8, C[1]+732, -340, 11), (x+20, C[1]+728, -392, 9)], 6))
    # a round cornice whose upper bands roll up at both ends
    top = []
    c = np.array([-530, 4862.])
    lay = lambda q: np.stack([-457+(q[:, 0]+457)*1.0338, 973+(q[:, 1]-973)*1.0338], 1)
    a_ = np.array([*np.linspace(150, 420, 19), *np.linspace(440, 860, 18)])
    far = lambda q: np.interp(q, [150, 164, 187, 211, 235, 268, 306, 334, 364, 396, 426, 463, 520, 580, 640, 720, 800, 860, 2000], [136, 131, 122, 111, 98, 87, 83, 82, 80, 77, 70, 60, 51, 44, 37, 28, 19, 13, 13])
    turn = lambda r: np.stack([c[0]+r*np.cos(np.radians(a_)), c[1]+r*np.sin(np.radians(a_))], 1)
    head_ = lay(spline([(-12, 5082), (-100, 5077), (-200, 5060), (-300, 5034), (-400, 5000), (-490, 4952), (-560, 4896), (-612, 4838)], 2))
    foot_ = lay(spline([(-12, 4924), (-100, 4919), (-200, 4904), (-300, 4878), (-390, 4844), (-460, 4814), (-510, 4800), (-552, 4794)], 2))
    head_[0, 0] = foot_[0, 0] = 0
    O, I = np.vstack([head_, turn(far(a_))]), np.vstack([foot_, turn(np.where(a_ > 500, np.minimum(far(a_+360), far(a_)*.35), far(a_+360)*.985))])
    lift = np.concatenate([np.full(len(head_), -150.), np.interp(a_, [150, 860], [-150, -104])])
    prof = [(0, None), (0, -14), (.03, 0), (.1, 6), (.36, 2), (.42, -14), (.48, -30), (.55, -30), (.6, -18), (.7, -12), (.92, -16), (1, -34), (1, None)]
    for k in (-1, 1):  # each half is a piece of its own that meets the other in the middle
        v, f = strap(O, I, lift, prof, WALL-20, 130)
        top.append((v*[-k, 1, 1], f if k < 0 else f[:, ::-1]))
        top.append(ball((k*530, 4862, -104), 17, 9, (1, 1, .8)))
    low = foot_[foot_[:, 0] > -545]
    low = np.vstack([low[::-1], low[1:]*[-1, 1]])
    drop = lambda d: low-[0, d]
    top.append(moulded(low+[0, 4], drop(204), [(0, WALL-20), (0, -196), (.06, -206), (.16, -200), (.2, -214), (.3, -222), (.36, -214), (.4, -236), (.7, -252), (.74, -244), (.8, -250), (.84, -270), (1, -276), (1, WALL-20), (0, WALL-20)], False))
    way_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(low, axis=0), axis=1))])
    for t in np.linspace(.1, .9, 23)*way_[-1]:
        x, y = (np.interp(t, way_, low[:, q]) for q in (0, 1))
        top.append(ball((x, y-112, -242), 15, 7, (1, 1.5, .8)))
    out += top
    # a scallop between two curls, ruffled wings, laurel and bunches of flowers over the frame
    first, free = len(out), []
    c = np.array([0, 4634., -214])
    out.append(shell(c, 196, 11, 1.12, 1, .34))
    for k in (-1, 1):
        out.append(volute(c+[k*120, 14, 34], 40, k, 1.7, .24))
        for r, turn_, dx in ((150, 58, 96), (132, 84, 150)):
            v, f = shell(np.array([0, 0, 0.]), r, 6, .8, 1, .34)
            b_ = np.radians(-k*turn_)
            out.append((np.stack([v[:, 0]*np.cos(b_)-v[:, 1]*np.sin(b_), v[:, 0]*np.sin(b_)+v[:, 1]*np.cos(b_), v[:, 2]], 1)+c+[k*dx, 14, -4], f))
        q = np.array([k*372, 4516, -176.])
        for dx, dy, w in ((-44, 118, 26), (6, 142, 28), (62, 110, 26), (-62, 50, 22), (84, 44, 24)):
            out.append(frond([q, q+[k*dx*.55, dy*.55, 22], q+[k*dx, dy, 12]], w, 1, .4, 8, 9))
        out.append(fruits(np.array([k*520, 4640, -230.]), 112, 76, 70, 17, 7, (20, 33)))
        out.append(fruits(np.array([k*646, 4520, -250.]), 66, 80, 60, 11, 9, (18, 30)))
        for path, w, q, n in (([(664, 4020), (690, 4150), (672, 4300), (610, 4440)], 84, (-1,), 6), ([(664, 3680), (680, 3560), (650, 3420), (580, 3300)], 82, (1,), 6), ([(628, 3380), (600, 3250), (516, 3160), (420, 3140)], 88, (-1, 1), 6), ([(470, 3130), (380, 3092), (300, 3104), (230, 3130)], 66, (1, -1), 5)):
            free.append(spray([(k*x, y, z) for (x, y), z in zip(path, (-236, -206, -196, -186) if path[0][1] > 3600 else (-250, -226, -216, -206))], w, n, q if k > 0 else tuple(-e_ for e_ in q)))
    out[first:] = relief(out[first:], WALL-8)+free
    out += tablet(WALL)
    # the armillary sphere in a hollow shell with a curled rim, and the little pillar between the children.
    # By two plates the middle of the sphere is (2, 6035, -383), the rim of the shell stands at the depth -330
    c = np.array([0, 6035., -355])
    r = 209
    half = spline([(150, 5600), (262, 5700), (330, 5800), (376, 5890), (388, 5964), (352, 6026), (290, 6040), (258, 6052), (268, 6092), (298, 6130), (292, 6186), (240, 6226), (184, 6224), (150, 6222), (112, 6252), (56, 6276), (0, 6282)], 5)
    edge_ = np.vstack([half*[-1, 1], half[-2::-1]])
    hub = np.array([0, 5640.])
    way_ = np.linspace(-1, 1, len(edge_))
    rows = []
    for u, z in ((.1, -470), (.26, -560), (.44, -600), (.6, -584), (.72, -520), (.8, -444), (.84, -404), (.87, -398), (.9, -372), (.93, -372), (.96, -338), (.99, -330), (1.01, -346)):
        rib = 13*np.cos(13*np.pi*way_)*np.interp(u, [.1, .3, .6, .82], [.3, 1, 1, 0])
        rows.append(np.column_stack([hub+(edge_-hub)*u, z+rib]))
    out.append(a.leaf(np.array(rows), 14))
    hoops = [(np.eye(3), 38), (np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]]), 38), (np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]]), 38)]
    for t in (-.9, .9):
        hoops.append((np.array([[np.cos(t), 0, np.sin(t)], [0, 1, 0], [-np.sin(t), 0, np.cos(t)]]), 32))
    q = .41
    hoops.append((np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]])@np.array([[np.cos(q), np.sin(q), 0], [-np.sin(q), np.cos(q), 0], [0, 0, 1]]), 52))
    for b, wide_ in hoops:
        v, f = hoop(r+(4 if wide_ > 40 else 0), wide_, 9, turn=36)
        out.append(((v[:, [0, 2, 1]]*[1, 1, -1])@b+c, f[:, ::-1] if np.linalg.det(b) < 0 else f))
    for y_ in (-.62, .62):
        v, f = hoop(r*np.sqrt(1-y_*y_), 34, 9, turn=30)
        out.append((v+c+[0, y_*r, 0], f))
    out += [rod(c-[0, r+226, 0], c+[0, r+26, 0], [(3, 0), (24, 0), (24, 14), (10, 30), (7, 60), (7, 2*r+226), (12, 2*r+240), (3, 2*r+252)], 10), ball(c, 34, 10)]
    y = lambda q: h(q, z=0)
    out += fore([stack(0, [(y(742), y(697), 92, 92, 40, 40), (y(697), y(688), 100, 84, 48, 32), (y(688), y(668), 64, 52, 12, 0), (y(668), y(648), 52, 70, 0, 18), (y(648), y(642), 84, 84, 32, 32), (y(642), y(628), 78, 72, 26, 20)], -170), ball((0, y(622), -70), 56, 12, (1, .8, 1))], -267)
    return out


def moulded(outer, inner, prof, closed=True, sink=0):
    """A profile between two lines of the wall, its heights counted from the plane of the drawing. Its first and last places are the same."""
    o, i = np.array(outer, float), np.array(inner, float)
    g = np.stack([np.column_stack([o*(1-u)+i*u, np.full(len(o), float(z))+(sink if z > -420 else 0)]) for u, z in prof], 1)
    return j.solid([g[:, q:q+2] for q in range(len(prof)-1)], () if closed else [g[0], g[-1][::-1]])


def coil(c, r0, r1, a0, a1, n=22):
    """Points of a spiral round c, from the angle a0 to a1 in degrees, counted from the right."""
    q, t = np.radians(np.linspace(a0, a1, n)), np.linspace(0, 1, n)
    r = r0+(r1-r0)*t**.8
    return np.stack([c[0]+r*np.cos(q), c[1]+r*np.sin(q)], 1)


def ribbon(path, half, lift, prof, wall, **kw):
    """A strap along a line of the wall, half: its half width at every point or everywhere."""
    q = np.array(path, float)
    way = np.gradient(q, axis=0)
    way /= np.linalg.norm(way, axis=1)[:, None]
    n = np.stack([way[:, 1], -way[:, 0]], 1)*np.broadcast_to(np.array(half, float), len(q))[:, None]
    return strap(q-n, q+n, lift(q[:, 1]) if callable(lift) else lift, prof, wall, **kw)


def tablet(wall):
    """The blank tablet under the king: a field with a waved outline and a raised top, a fluted rim, leaves at its shoulders,
    two straps below that curl over a scallop. It leans forward at the top."""
    out, free = [], []
    lift = lambda y: np.interp(y, [2470, 2600, 2720, 2860, 3000, 3100], [-356, -326, -292, -252, -216, -188])
    turned_ = lambda q: np.vstack([q, q[-2::-1]*[-1, 1]])
    field = turned_(spline([(0, 3052), (52, 3044), (98, 3010), (142, 2966), (204, 2938), (272, 2906), (322, 2856), (344, 2800), (336, 2750), (306, 2722), (262, 2716), (206, 2730), (142, 2738), (84, 2726), (36, 2704), (0, 2698)], 3))
    c = np.array([0, 2850.])
    rows = [np.column_stack([c+(field-c)*k, lift((c+(field-c)*k)[:, 1])+z]) for k, z in ((1, -60), (1, 0), (.95, 4), (.7, 9), (.4, 12), (.02, 13))]
    out.append(j.solid([np.array(rows[q:q+2]) for q in range(5)], [rows[0][:-1][::-1], rows[-1][:-1]]))
    way = np.gradient(field, axis=0)
    way[0] = way[-1] = [1, 0]
    way /= np.linalg.norm(way, axis=1)[:, None]
    n = np.stack([-way[:, 1], way[:, 0]], 1)
    n = n if n[0, 1] > 0 else -n
    rim = lambda d: field+n*d
    loop = [(0, None), (0, 2), (.1, 16), (.26, 20), (.36, 8), (.46, 8), (.56, 22), (.8, 24), (.92, 10), (1, -2), (1, None), (0, None)]
    out.append(strap(rim(44), rim(-2), lift(field[:, 1])+4, loop, wall-6, 42, closed=True))
    FLUTED = [(0, None), (0, 4), (.08, 18), (.2, 16), (.28, -4), (.36, -8, 10), (.6, 0, 18), (.86, 2, 12), (.96, -2), (1, -6), (1, None)]
    for k in (-1, 1):
        m_ = lambda q: np.array(q, float)*[k, 1]
        # the fluted rim round the end
        a_, b_ = spline([(236, 3040), (312, 3034), (390, 2990), (446, 2914), (470, 2820), (462, 2726), (430, 2660), (380, 2622)], 5), spline([(250, 2966), (300, 2944), (346, 2904), (378, 2850), (388, 2796), (384, 2746), (364, 2704), (330, 2676)], 5)
        out.append(strap(m_(a_), m_(b_), lift(a_[:, 1])-2, FLUTED, wall-6, 74, 13))
        # under the field: a fluted wave
        a_, b_ = spline([(8, 2640), (60, 2650), (110, 2676), (160, 2688), (210, 2676), (262, 2656)], 5), spline([(8, 2690), (44, 2696), (92, 2722), (148, 2738), (206, 2728), (262, 2712)], 5)
        out.append(strap(m_(a_), m_(b_), lift(a_[:, 1])+6, [(0, None), (0, 0), (.2, 6, 10), (.7, 10, 12), (.95, 4), (1, 0), (1, None)], wall-6, 50, 9))
        # the lower outer strap with its fluted filling
        path = np.vstack([spline([(196, 2664), (212, 2624), (262, 2600), (322, 2602), (376, 2634)], 5), coil((372, 2664), 32, 8, -60, 250, 12)[1:]])
        out.append(ribbon(m_(path), np.interp(np.arange(len(path)), [0, 6, 20, len(path)-1], [12, 17, 17, 6]), lambda y: lift(y)+14, PLAIN, wall-6, ref=36))
        a_, b_ = spline([(212, 2634), (264, 2612), (322, 2614), (366, 2642)], 5), spline([(224, 2672), (266, 2656), (318, 2658), (356, 2676)], 5)
        out.append(strap(m_(a_), m_(b_), lift(a_[:, 1])-8, [(0, None), (0, 0), (.25, 2, 12), (.8, 4, 14), (1, 0), (1, None)], wall-6, 44, 7))
        # the inner strap runs over the scallop and curls in
        path = np.vstack([spline([(222, 2630), (178, 2666), (122, 2676), (72, 2656), (40, 2614), (30, 2572)], 5), coil((58, 2566), 28, 7, 175, 520, 16)[1:]])
        out.append(ribbon(m_(path), np.interp(np.arange(len(path)), [0, 5, 22, len(path)-1], [9, 20, 18, 6]), lambda y: lift(y)+46, PLAIN, wall-6, ref=36))
        # leaves: at the shoulders, falling over the rim, and a spray at each side below
        z = lambda y, d: float(lift(y))+d
        for path, w, q, n in (([(352, 3004, 14), (300, 3052, 34), (240, 3036, 50), (222, 2980, 46)], 52, (1,), 4), ([(420, 2616, 0), (452, 2690, 24), (504, 2748, 40), (556, 2738, 40)], 58, (1, -1), 5), ([(406, 2590, 0), (452, 2624, 16), (506, 2640, 24)], 40, (-1,), 4)):
            free.append(spray([(k*x, y, z(y, d)) for x, y, d in path], w, n, q if k > 0 else tuple(-e_ for e_ in q)))
        # ruffled lobes on either side of the raised top
        v, f = shell(np.array([0, 0, 0.]), 104, 7, 1.0, 1, .3)
        b_ = np.radians(-k*150)
        out.append((np.stack([v[:, 0]*np.cos(b_)-v[:, 1]*np.sin(b_), v[:, 0]*np.sin(b_)+v[:, 1]*np.cos(b_), v[:, 2]], 1)+[k*158, 3072, z(3040, 8)], f))
        out.append(volute(np.array([k*172, 3066, z(3066, 26)]), 34, k, 1.6))
    out.append(ribbon(np.array([(x, 3078-46*(x/118)**2) for x in np.linspace(-118, 118, 17)]), 20, lambda y: lift(y)+16, PLAIN, wall-6, ref=40))
    out.append(m.block((0, 3080, float(lift(3080))+24), np.eye(3), (17, 25, 14), 4))
    out.append(shell((0, 2600, float(lift(2606))-6), 126, 13, 1.75, -1, .16))
    out.append(shell((0, 2694, float(lift(2694))+22), 40, 5, 1.6, 1, .5))
    return relief(out, wall-8)+free


def normals(v, f):
    """Of every place of a mesh, vertices that lie together share one."""
    key = np.unique(np.rint(v*4).astype('i8'), axis=0, return_inverse=True)[1].ravel()
    q = v[f]
    c = np.cross(q[:, 1]-q[:, 0], q[:, 2]-q[:, 0]).astype(float)
    n = np.zeros((key.max()+1, 3))
    for i in range(3):
        np.add.at(n, key[f[:, i]], c)
    return (n/np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None])[key]


def relief(parts, wall):
    """Carving that grows out of its wall: the backs go down to it, and what lies in the wall is left out."""
    out = []
    for v, f in parts:
        v = np.array(v, float)
        v[normals(v, f)[:, 2] < -.12, 2] = wall
        f = f[(v[f][:, :, 2] > wall+1).any(1)]
        q = v[f]
        f = f[np.linalg.norm(np.cross(q[:, 1]-q[:, 0], q[:, 2]-q[:, 0]), axis=1) > .5]
        keep, back = np.unique(f, return_inverse=True)
        out.append((v[keep], back.reshape(-1, 3)))
    return out


def acanthus(path, width, lobes=5, thick=10, lift=.42, deep=.36):
    """A leaf of acanthus along x, y, z points: one blade, its rib raised, the edge cut into lobes that point to the tip."""
    g = spline([tuple(map(float, q)) for q in path], 8)
    w = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(g, axis=0), axis=1))])
    n = lobes*4+3
    t = np.linspace(0, 1, n)
    g = np.stack([np.interp(t*w[-1], w, c) for c in g.T], 1)
    way = np.gradient(g, axis=0)
    way /= np.linalg.norm(way, axis=1)[:, None]
    side = np.cross([0, 0, 1.], way)
    side /= np.maximum(np.linalg.norm(side, axis=1), 1e-6)[:, None]
    up = np.cross(way, side)
    body = np.interp(t, [0, .12, .4, .7, .9, 1], [.34, .7, 1, .82, .46, .05])*width
    cut = .5+.5*np.cos(2*np.pi*(lobes*t/1.02-.45))  # 1 at the end of a lobe, 0 in a notch
    rows = []
    for o in (-1, -.62, -.22, 0, .22, .62, 1):
        k = abs(o)
        half = o*body*(1-deep*(1-cut)*(k > .9)-.4*deep*(1-cut)*(.5 < k < .9))
        rise = body*(lift*k**2*(.55+.6*cut)+(.16 if k == 0 else 0)-.16*(1-cut)*(.5 < k < .9)+.12*cut*(.5 < k < .9))
        rows.append(g+side*half[:, None]+up*rise[:, None]+way*(body*cut*(.26*k))[:, None])
    return a.leaf(np.array(rows), thick)


def band(path, r, flat=.75, sides=6):
    """A rounded strap along x, y, z points, r its half width, one number or one a point. It lies on the wall."""
    q = np.array([[float(c) for c in e] for e in path])
    r = np.broadcast_to(np.array(r, float), len(q))
    g = spline([(*e, k) for e, k in zip(q, r)], 5)
    v, f = tube(g, sides)
    o = np.repeat(g[:, None, :3], len(v)//len(g), 1).reshape(-1, 3) if len(v) % len(g) == 0 else None
    if o is not None and len(o) == len(v):
        v = v.copy()
        v[:, 2] = o[:, 2]+(v[:, 2]-o[:, 2])*flat
    return v, f


def twist(c, r0, r1, a0, a1, z0, z1, w0, w1, n=22):
    """A spiral strap round c from the angle a0 to a1 in degrees, counted from the right, up is positive."""
    o = np.radians(np.linspace(a0, a1, n))
    t = np.linspace(0, 1, n)
    rad = r0+(r1-r0)*t**.8
    return [(c[0]+r*np.cos(q), c[1]+r*np.sin(q), FACE+z0+(z1-z0)*u) for r, q, u in zip(rad, o, t)], w0+(w1-w0)*t


def arms():
    """The royal arms: a crown seen from below, a scallop, a shield like a sheet of parchment, scrolls, leaves and fruit."""
    q = places(('gable', 0, 0, 1))
    u = lambda x, y, z: np.array(q(3080+.5386*x, 720+.5386*y, FACE+z)[:3], float)
    out, half = [], []
    # the strap under the shield, rolled at both ends
    c, e = u(290, 1130, 120), u(655, 1195, 110)
    a_, w_ = twist(c, 92, 16, 180, -330, 105, 150, 30, 15)
    b_, x_ = twist(e, 74, 14, -28, 520, 100, 140, 34, 14)
    way = [u(668, 1282, 96), u(600, 1312, 90), u(500, 1318, 90), u(390, 1298, 95), u(290, 1250, 100), u(212, 1175, 105)]
    half.append(band([tuple(i) for i in a_[::-1]]+[tuple(i) for i in way[::-1]]+[(i[0], i[1], i[2]) for i in b_], [*w_[::-1], 38, 42, 44, 44, 44, 42, *x_], .8))
    # the tall loop beside the shield
    half.append(band([u(510, 1180, 60), u(470, 1090, 90), u(436, 1010, 110), u(424, 930, 120), u(452, 893, 130), u(484, 925, 130), u(470, 962, 130), u(450, 942, 134)], [16, 26, 30, 28, 24, 20, 15, 11]))
    half.append(band([u(512, 1180, 60), u(516, 1090, 80), u(512, 1000, 96), u(494, 930, 116)], [14, 20, 21, 17]))
    # the upper scroll
    c = u(436, 772, 150)
    a_, w_ = twist(c, 88, 15, 175, 560, 130, 190, 34, 14)
    half.append(band([u(610, 520, 60), u(530, 532, 90), u(455, 572, 110), u(392, 640, 122), u(360, 708, 128)]+[tuple(i) for i in a_], [22, 30, 34, 36, 36, *w_]))
    half.append(band([u(560, 552, 80), u(480, 585, 118), u(418, 645, 134), u(384, 715, 142), u(386, 772, 146)], [10, 14, 15, 14, 10]))
    # leaves over it
    for path, w, n in (([(412, 640, 100), (430, 540, 150), (478, 470, 190), (538, 466, 190)], 62, 5), ([(392, 650, 90), (398, 540, 130), (420, 440, 170), (456, 372, 200)], 58, 5),
                       ([(376, 668, 70), (350, 560, 110), (340, 480, 140), (372, 432, 160)], 56, 4), ([(362, 690, 50), (306, 610, 90), (276, 550, 120), (296, 500, 130)], 52, 4),
                       ([(340, 880, 40), (330, 790, 90), (318, 720, 120), (346, 676, 140)], 50, 4), ([(330, 900, 30), (272, 810, 80), (244, 740, 110), (262, 690, 130)], 52, 4),
                       ([(405, 1040, 50), (350, 960, 110), (280, 926, 130), (228, 950, 120)], 56, 5), ([(430, 905, 90), (470, 862, 130), (520, 880, 150), (548, 926, 140)], 42, 3),
                       ([(500, 1190, 30), (440, 1205, 70), (384, 1218, 80), (330, 1214, 70)], 40, 3)):
        half.append(frond([u(*i) for i in path], w*1.45, n, .42, 14))
    # fruit
    half.append(fruits(u(132, 1160, 20), 100, 140, 110, 17, 4, (38, 54)))
    half.append(fruits(u(172, 1300, 10), 90, 90, 90, 10, 14, (34, 48)))
    half.append(fruits(u(312, 1046, 40), 180, 80, 120, 20, 6, (34, 52)))
    half.append(fruits(u(392, 1120, 30), 62, 120, 100, 10, 8, (24, 36)))
    half.append(ball(u(530, 852, 80), 34, 8))
    half = relief(half, FACE-8)
    half += [(v*[-1, 1, 1], f[:, ::-1]) for v, f in half]
    # shield: a sheet with rolled corners, a bulging field in the middle
    X = lambda x, y, z=0: (u(1580-x, y, z)[0]-u(x, y, z)[0])/2
    Y = lambda y, z=100: u(790, y, z)[1]
    rows = [(702, 420, 60), (742, 440, 72), (790, 388, 84), (870, 345, 92), (960, 326, 94), (1050, 328, 88), (1100, 345, 78)]
    g = np.array([[(w*o, Y(y)+22*np.cos(2.2*o)*(y < 800), z+40*(1-o*o)) for o in np.linspace(-1, 1, 13)] for y, w, z in rows])
    out.append(a.leaf(g[::-1], 34))
    out.append(band([(-345, Y(1112), 78), (-200, Y(1122), 104), (0, Y(1126), 116), (200, Y(1122), 104), (345, Y(1112), 78)], [34, 36, 36, 36, 34], 1.))
    for k in (-1, 1):  # torn and rolled corners
        out.append(frond([(k*270, Y(760), 90), (k*370, Y(715), 120), (k*450, Y(680), 150), (k*486, Y(634), 176)], 92, 2, .3, 22))
        out.append(frond([(k*310, Y(785), 80), (k*430, Y(762), 116), (k*530, Y(752), 140)], 66, 2, .3, 20))
        out.append(frond([(k*130, Y(740), 110), (k*166, Y(700), 146), (k*140, Y(660), 170)], 50, 1, .3, 18, 9))
        out.append(volute(np.array([k*352, Y(1108), 96]), 46, k, 1.4, .3))
        for y, w in ((806, 292), (884, 268), (962, 258), (1050, 262)):
            out.append(castle((k*w, Y(y), 116), 1.12))
    rows = [(795, 150, 118), (820, 182, 146), (880, 196, 176), (950, 188, 188), (1020, 180, 184), (1078, 172, 160), (1098, 140, 126)]
    out.append(a.leaf(np.array([[(w*o, Y(y), z+62*(1-o*o)) for o in np.linspace(-1, 1, 11)] for y, w, z in rows])[::-1], 30))
    esc = 1.62*np.array([(-22, 26), (22, 26), (22, -6), (13, -22), (0, -30), (-13, -22), (-22, -6)], float)[::-1]
    for x, y in ((0, 862), (0, 946), (0, 1030), (-98, 946), (98, 946)):
        z = np.interp(y, [795, 880, 950, 1020, 1078], [118, 176, 188, 184, 160])+62*(1-(x/190)**2)+17
        out.append(j.slab(esc+[x, Y(y)], z, 10, 3))
        for dx, dy in ((0, 0), (-15, 19), (15, 19), (-13, -18), (13, -18)):
            out.append(ball((x+dx, Y(y)+dy, z+10), 7.5, 6))
    # a scallop below and one above, a leaf mask, fruit
    out.append(shell((0, Y(1130), 86), 150, 7, 1.15, -1, .45))
    out.append(fruits(np.array([0, Y(1290), 24]), 120, 110, 110, 16, 11, (36, 52)))
    c = np.array([0, Y(640), 110])
    out.append(shell(c+[0, -10, 40], 208, 5, 1.0, 1, .42))
    for k in (-1, 1):
        out.append(shell(c+[k*70, -4, 20], 165, 5, .9, 1, .4))
        v, f = out.pop()
        b = np.radians(-62*k)
        v = v-c
        v = np.stack([v[:, 0]*np.cos(b)-v[:, 1]*np.sin(b), v[:, 0]*np.sin(b)+v[:, 1]*np.cos(b), v[:, 2]], 1)+c
        out.append((v, f))
        out.append(frond([c+[k*190, -10, 0], c+[k*270, 50, 40], c+[k*330, 40, 60]], 50, 3))
    out.append(ball(c+[0, 10, 88], 34, 9, (1, .8, .8)))
    out = relief([(np.stack([v[:, 0], v[:, 1], np.where(v[:, 2] < 2000, v[:, 2]+FACE, v[:, 2])], 1), f) for v, f in out], FACE-8)
    # the crown leans out, one looks up into it
    R = 350
    cr = [hoop(R, 118, 30, turn=36), hoop(R+16, 26, 40, mid=(0, -58, 0), turn=36), hoop(R+16, 24, 40, mid=(0, 54, 0), turn=36)]
    for i in range(16):
        o = 2*np.pi*(i+.5)/16
        cr.append(ball((R*np.sin(o), 0, R*np.cos(o)), 26 if i % 2 else 17, 7))
    for i in range(8):
        o = 2*np.pi*i/8
        n, w = np.array([np.sin(o), 0, np.cos(o)]), np.array([np.cos(o), 0, -np.sin(o)])
        if n[2] < -.2:
            continue
        for d, k, z in ((0, 1.2, 0), (-.9, .8, 6), (.9, .8, 6)):  # a leaf of three lobes with a beaded edge
            base = n*(R-4)+[0, 60, 0]
            tip = lambda t, x: base+w*(np.sin(d)*t*k*150+x*np.cos(d))+np.array([0, np.cos(d)*t*k*150-x*np.sin(d), 0])+n*(t*t*60+z)
            g = np.array([[tip(t, x*k*62*np.sin(np.pi*(.12+.8*t))**.6) for x in (-1, -.5, 0, .5, 1)] for t in np.linspace(0, 1, 6)])
            cr.append(a.leaf(g, 20))
            for t in np.linspace(.3, 1, 3):
                for x in (-1, 1):
                    cr.append(ball(tip(t, x*k*62*np.sin(np.pi*(.12+.8*t))**.6)+n*8, 13, 5))
        if i % 2 == 0 and n[2] > -.5:  # an arch with a row of pearls up to the top
            arc = [n*(R*np.cos(t)*.96)+[0, 60+330*np.sin(t)**.8, 0] for t in np.linspace(0, 1.45, 9)]
            cr.append(tube([(*e, 20) for e in arc], 6))
            cr += [ball(e+n*20+[0, 8, 0], 17, 6) for e in arc[2:8]]
    cr.append(ring([(3, 0), (52, 0), (62, 20), (44, 36), (70, 70), (76, 104), (60, 140), (34, 166), (40, 178), (22, 214), (3, 262)], (0, 372, 0), 14))
    v, f = s.join(cr)
    b = np.radians(-32)
    v = np.stack([v[:, 0], v[:, 1]*np.cos(b)-v[:, 2]*np.sin(b), v[:, 1]*np.sin(b)+v[:, 2]*np.cos(b)], 1)
    base = u(787, 425, 260)
    out.append((v*[1, 1, .85]+[0, base[1], 250], f))
    lift = lambda v: np.stack([v[:, 0], v[:, 1], np.where(v[:, 2] < 2000, v[:, 2]+FACE, v[:, 2])], 1)
    return [(lift(v), f) for v, f in [*out, *half]]


def scrolls():
    """The great scroll with its spray of acanthus in either corner of the gable, drawn at the left and turned over."""
    q = places(('gable', 0, 0, 1))
    u = lambda x, y, z: np.array(q(1750+x/2, 1080+y/2, FACE+z)[:3], float)
    k_ = 1.69  # mm in one step of the drawing
    out = []
    c = u(1752, 402, 120)
    o = np.linspace(100, -690, 60)
    turn = lambda q: np.interp(-q, [-100, 0, 45, 90, 135, 180, 270, 360, 450, 540, 630, 690], [398, 402, 380, 312, 234, 200, 194, 178, 108, 64, 38, 20])
    out.append(band([(c[0]+turn(q)*np.cos(np.radians(q)), c[1]+turn(q)*np.sin(np.radians(q)), FACE+np.interp(-q, [-100, 0, 180, 690], [50, 66, 84, 170])) for q in o], np.interp(-o, [-100, -40, 60, 180, 400, 690], [16, 34, 52, 44, 30, 12]), .75))
    for r, z, w, a0, a1 in ((338, 84, 17, 112, -52), (294, 74, 14, 106, -40)):
        out.append(band([(c[0]+r*np.cos(np.radians(q)), c[1]+r*np.sin(np.radians(q)), FACE+z) for q in np.linspace(a0, a1, 15)], np.interp(np.linspace(0, 1, 15), [0, .2, .8, 1], [w*.4, w, w, w*.5]), .8))
    e = np.array([(c[0]-20+360*np.cos(o), c[1]-6+340*np.sin(o)) for o in np.linspace(0, 2*np.pi, 29)[:-1]])
    out.append(j.slab(e, FACE+10, 34, 8))
    # the spray: long leaves that spring from the scroll and run to the corner
    for path, w, n in (([(1650, 250, 60), (1560, 215, 110), (1500, 250, 140), (1470, 320, 130)], 62, 4), ([(1700, 190, 60), (1610, 160, 120), (1520, 170, 150), (1466, 224, 140)], 62, 4),
                       ([(1780, 160, 70), (1690, 128, 120), (1600, 134, 140), (1560, 170, 130)], 52, 4),
                       ([(1500, 330, 50), (1420, 330, 100), (1350, 290, 130), (1290, 300, 120)], 62, 4), ([(1440, 270, 50), (1410, 240, 100), (1390, 226, 120), (1360, 262, 124)], 44, 2),
                       ([(1400, 380, 50), (1300, 360, 100), (1220, 300, 130), (1172, 294, 120)], 64, 4), ([(1560, 420, 60), (1470, 400, 120), (1380, 400, 140), (1310, 416, 120)], 66, 5),
                       ([(1600, 440, 60), (1530, 500, 110), (1440, 500, 140), (1400, 562, 130)], 66, 4), ([(1450, 440, 70), (1380, 470, 120), (1340, 520, 140), (1350, 572, 130)], 54, 4),
                       ([(1380, 430, 60), (1300, 460, 110), (1260, 500, 130), (1270, 560, 120)], 52, 4), ([(1610, 500, 50), (1560, 530, 100), (1520, 560, 120), (1506, 590, 110)], 42, 3)):
        out.append(acanthus([u(*i) for i in path], w*1.32, n, deep=.3))
    v, f = bloom(np.zeros(3), 118, .2, 6, 33)
    out.append((v+u(1140, 445, 84), f))
    # the lower bowl and the small roll at the tip
    out.append(band([u(1068, 516, 50), u(1110, 566, 70), u(1190, 618, 80), u(1290, 640, 84), u(1390, 626, 80), (u(1470, 590, 60))], [18, 28, 34, 34, 28, 16], .8))
    out.append(fruits(u(1290, 580, 40), 130, 50, 70, 12, 3, (24, 36)))
    c = u(924, 492, 110)
    a_, w_ = twist(c, 92, 14, 128, 520, 90, 150, 28, 12)
    out.append(band([u(1086, 376, 60), u(1040, 414, 74), u(976, 414, 84)]+[tuple(e) for e in a_], [14, 22, 26, *w_], .85))
    out.append(band([u(1060, 516, 40), u(1010, 530, 50), u(960, 560, 60), u(900, 562, 60), u(868, 530, 60)], [14, 22, 24, 22, 14], .8))
    # fruit under the great scroll, a curl at its end
    for i, x in enumerate((1624, 1700, 1780, 1846)):
        out.append(fruits(u(x, 622+6*(i % 2), 40), 78, 62, 84, 9, 20+i, (32, 46)))
    c = u(1922, 626, 80)
    a_, w_ = twist(c, 58, 12, 200, -330, 70, 110, 22, 10)
    out.append(band([tuple(e) for e in a_], w_, .85))
    return relief(out, FACE-8)


# ---- the two statues of Wisdom ----
G = ('gate', 0, 0, 1)


def open_book(mid, yaw, slope, size=(118, 176)):
    """An open book that lies on a palm, its pages lean to the viewer by slope degrees."""
    c, n, d, e = np.cos(np.radians(yaw)), np.sin(np.radians(yaw)), np.cos(np.radians(slope)), np.sin(np.radians(slope))
    u, up = np.array([c, 0, -n]), np.array([n*e, d, c*e])
    deep = np.cross(u, up)
    out = []
    for k in (-1, 1):
        g = []
        for q in np.linspace(0, 1, 7):  # a page swells next to the back and sinks to its edge
            lift = 24*np.sin(np.pi*min(1, q*1.15+.12))**.8+16*q
            g.append([np.array(mid, float)+u*k*q*size[0]+up*lift+deep*o*size[1]/2 for o in (-1, 1)])
        g = np.array(g)
        out.append(a.leaf(g if k > 0 else g[::-1], 5))
        low = g-up*np.linspace(26, 14, 7)[:, None, None]
        sides = [np.stack([low[:, i], g[:, i]], 1) for i in (0, 1)]
        body = j.solid([g if k > 0 else g[::-1], low[::-1] if k > 0 else low, *[q if (i > 0) == (k > 0) else q[::-1] for i, q in enumerate(sides)], np.stack([g[-1], low[-1]]) if k > 0 else np.stack([low[-1], g[-1]])])
        out[-1] = body
        c0 = np.array(mid, float)+u*k*(size[0]/2+2)+up*(6-16)
        lean = unit(u*k+up*.13)
        out.append(m.block(c0, [lean, np.cross(deep, lean), deep], (size[0]/2+5, 4, size[1]/2+6), 2))
    return out


def globe(mid, r, tilt=24):
    """The globe with its belt and one meridian."""
    c, n = np.cos(np.radians(tilt)), np.sin(np.radians(tilt))
    lean = np.array([[c, n, 0], [-n, c, 0], [0, 0, 1.]])
    v, f = ring([(r*np.cos(o)+.3, r*np.sin(o)) for o in np.linspace(-1.55, 1.55, 11)], (0, 0, 0), 20)
    return [(v+np.array(mid, float), f), hoop(r+5, 22, 12, turn=24, axes=lean, mid=mid), hoop(r+4, 12, 10, turn=24, axes=np.array([[0, 1, 0], [-1, 0, 0], [0, 0, 1.]])@lean, mid=mid)]


def wisdom(apex=False):
    """Crowned Wisdom with the globe in her right hand and an open book on the left arm, the mantle tied over the tunic.
    Over the stair gate the globe is lifted beside her head, on the gable it stays at the breast."""
    s.reset([-520, -14, -330], [470, 1340, 380], 7)
    q = places(G)
    y_ = lambda y: float(at_gate(y))
    skirt = [(247, 1011, 1087, 168, 0), (230, 1012, 1085, 166, 2), (205, 1015, 1081, 160, 6), (180, 1019, 1077, 148, 8), (162, 1022, 1074, 132, 6), (146, 1025, 1072, 116, 4)]
    lines = [(-160, -160), (-118, -118), (-82, -52), (-58, -30), (-36, -16), (-16, -5), (30, 12), (62, 34), (92, 84), (125, 120)]
    if apex:
        lines = [(-160, -160), (-118, -118), (-80, -60), (-52, -36), (-28, -18), (-6, 0), (14, 14), (34, 30), (58, 52), (92, 84), (125, 120)]
    wrap(edges(G, skirt), pleats(lines, lambda e: 36-18*ease((e-150)/600), 0, y_(146)), hem=line((-180, 0), (180, 0)))
    knee = [q(1057, 152, 36, 54), q(1061, 176, 66, 62), q(1063, 196, 88, 62), q(1062, 224, 82, 56), q(1061, 246, 78, 50)] if not apex else [q(1040, 152, 36, 54), q(1036, 176, 64, 62), q(1034, 198, 86, 62), q(1034, 230, 76, 54)]
    cord(spline(knee, 5), 60)
    # the tunic is gathered at the waist and falls over the belt
    wrap(edges(G, [(152, 1026, 1072, 104, 8), (143, 1021, 1075, 132, 10), (132, 1020, 1075, 134, 10), (118, 1022, 1075, 126, 8), (106, 1021, 1077, 116, 4), (98, 1022, 1076, 94, -4), (92, 1031, 1067, 66, -8), (86, 1038, 1059, 50, -6), (76, 1039, 1058, 48, 0)]),
         pleats([(-150, -150), (-90, -80), (-52, -40), (-30, -20), (-10, -6), (10, 6), (30, 20), (54, 40), (90, 80), (150, 150)], lambda e: 19*(1-ease((e-y_(132))/250)), y_(152), y_(98)), k=9)
    oval(q(1037, 114, 92), (50, 48, 36), 30)
    oval(q(1061, 114, 92), (50, 48, 36), 30)
    for pts, high in (([(1028, 104, 1.2), (1034, 118, 1.8), (1045, 130, 1.9), (1056, 137, 1.4)], 8), ([(1070, 104, 1.2), (1066, 119, 1.8), (1056, 131, 1.8), (1044, 138, 1.3)], 8), ([(1040, 100, 1.), (1048, 109, 1.6), (1057, 101, 1.)], 7)):
        crease(G, pts, high)  # the thin tunic is drawn from the shoulders to the waist
    # the mantle down her back
    wrap(edges(G, [(245, 1005, 1093, 156, -62), (222, 1000, 1096, 168, -62), (200, 998, 1095, 170, -60), (170, 1006, 1088, 158, -54), (140, 1012, 1084, 142, -46), (112, 1016, 1082, 122, -40), (97, 1022, 1076, 92, -34), (89, 1034, 1064, 62, -28)]),
         pleats([(-168, -170), (-146, -150), (-126, -132), (-106, -112), (100, 104), (122, 128), (144, 150)], lambda e: 30, 0, y_(97)), span=(78, 282), k=8, hem=line((-180, 26), (180, 26)))
    # her right arm in a wide open sleeve
    if apex:
        cord(spline([q(1026, 99, -8, 58), q(1014, 118, 0, 56), q(1007, 138, 24, 50)], 5), 16)
        wrist = np.array(q(1011, 124, 158)[:3])
        cord(spline([q(1007, 138, 24, 46), (*(.5*(wrist+np.array(q(1007, 138, 24)[:3]))-[0, 14, 0]), 38), (*wrist, 26)], 5), 12)
        wrap(edges(G, [(192, 1000, 1010, 34, 60), (176, 996, 1015, 56, 64), (156, 994, 1021, 84, 66), (138, 996, 1024, 88, 56), (124, 1000, 1026, 70, 34)]), pleats([(-130, -130), (-62, -54), (-20, -16), (22, 20), (66, 54), (130, 130)], lambda e: 15, y_(192), y_(124)), k=14,
             hem=smooth([(-180, y_(176)), (-90, y_(190)), (-30, y_(182)), (20, y_(160)), (90, y_(158)), (180, y_(176))]))
        palm_, ball_ = (wrist+[0, 14, 56], (.1, .1, .99), (0, .98, -.1)), wrist+[0, 108, 66]
    else:
        cord(spline([q(1026, 99, -8, 58), q(1013, 116, -4, 56), q(1003, 135, 8, 50)], 5), 16)
        wrist = np.array(q(1009, 88, 62)[:3])
        cord(spline([q(1003, 135, 8, 48), q(1005, 112, 38, 40), (*wrist, 26)], 5), 10)
        wrap(edges(G, [(150, 996, 1020, 46, 14), (142, 990, 1020, 66, 18), (128, 986, 1019, 82, 26), (112, 985, 1018, 86, 36), (96, 985, 1018, 86, 46), (78, 984, 1018, 84, 54)]), pleats([(-150, -150), (-104, -108), (-62, -70), (-22, -30), (20, 14), (70, 60), (120, 120)], lambda e: 15, y_(150), y_(80)), k=8,
             top=smooth([(-180, y_(98)), (-120, y_(86)), (-80, y_(79)), (-30, y_(92)), (20, y_(103)), (90, y_(106)), (180, y_(98))]))
        palm_, ball_ = (wrist+[-4, 50, 14], (-.08, .96, .26), (-.1, .24, -.96)), wrist+[-22, 164, 30]
    # the left arm carries the book
    cord(spline([q(1073, 99, -8, 58), q(1086, 117, -8, 58), q(1093, 139, 6, 52)], 5), 16)
    cord(spline([q(1093, 139, 6, 48), q(1091, 131, 84, 42), q(1085, 119, 150, 28)], 5), 10)
    wrap(edges(G, [(180, 1082, 1094, 30, 56), (168, 1079, 1099, 62, 56), (150, 1076, 1103, 98, 50), (134, 1077, 1104, 104, 46), (120, 1078, 1101, 88, 36), (110, 1078, 1096, 64, 20)]), pleats([(-130, -130), (-70, -56), (-24, -18), (18, 16), (62, 50), (130, 130)], lambda e: 17, y_(180), y_(110)), k=12,
         hem=smooth([(-180, y_(168)), (-60, y_(160)), (-10, y_(152)), (40, y_(164)), (90, y_(178)), (180, y_(168))]))
    trim = [wire([(x, 93+7*np.sin(np.pi*(x-1035)/27), 6) for x in np.linspace(1035, 1062, 9)], 2, G)]
    body = mesh(11000)
    if apex:
        sheets = [[[(1062, 138, 136), (1040, 141, 142), (1016, 152, 104), (1002, 172, 34)], [(1063, 142, 146), (1040, 152, 158), (1014, 172, 122), (999, 196, 44)], [(1064, 146, 154), (1044, 163, 176), (1018, 188, 146), (1001, 218, 66)],
                   [(1066, 150, 156), (1050, 172, 188), (1026, 202, 168), (1006, 232, 96)], [(1068, 153, 156), (1056, 180, 190), (1037, 209, 176), (1018, 231, 130)], [(1071, 155, 150), (1064, 184, 178), (1050, 208, 170), (1034, 222, 146)]],
                  [[(1058, 139, 140), (1074, 143, 122), (1086, 158, 60), (1090, 184, 4)], [(1060, 143, 150), (1076, 152, 144), (1090, 172, 86), (1095, 200, 26)], [(1063, 147, 156), (1077, 162, 160), (1090, 186, 116), (1094, 216, 58)], [(1067, 151, 156), (1077, 170, 164), (1086, 194, 136), (1088, 218, 92)]]]
    else:
        sheets = [[[(1044, 141, 142), (1025, 145, 134), (1010, 158, 84), (1002, 178, 22)], [(1046, 143, 152), (1027, 153, 154), (1010, 170, 114), (998, 191, 44)], [(1048, 146, 158), (1031, 162, 170), (1014, 181, 138), (995, 200, 62)], [(1050, 149, 160), (1036, 167, 178), (1019, 185, 154), (995, 207, 80)]],
                  [[(1055, 141, 142), (1070, 147, 130), (1083, 164, 74), (1091, 194, 20)], [(1055, 144, 152), (1070, 156, 150), (1085, 180, 98), (1096, 212, 40)], [(1054, 147, 158), (1066, 165, 170), (1079, 190, 136), (1092, 226, 80)], [(1052, 150, 160), (1062, 171, 178), (1073, 198, 160), (1084, 232, 112)]]]
    cloth = [drape(e, n=16, k=8, deep=.6, cap=40, thick=15, edge=.4, see=q, seed=31+i+2*apex) for i, e in enumerate(sheets)]
    c = np.array(q(1064 if apex else 1050, 146 if apex else 145, 160)[:3])
    knot = [tube([(*(c+e), r) for e, r in (((-44, 12, -14), 20), ((-14, 10, 14), 27), ((14, -6, 18), 27), ((40, -20, -8), 20))], 7), tube([(*(c+e), r) for e, r in (((-34, -22, -4), 16), ((-6, -4, 24), 21), ((18, 16, 14), 20), ((40, 22, -12), 15))], 7)]
    if not apex:
        knot.append(tube([(*(c+e), r) for e, r in (((4, -8, 16), 17), ((10, -60, 22), 21), ((4, -116, 26), 23), ((8, -164, 26), 9))], 6))
    face = put(s.join([head(4200, 'long', end=-104), m.crown(84, 208, 58, 9, 'ball')]), 1.04, q(1049, 77, 16), -8 if apex else -4, 3, 1)
    right = other(*palm_[:1], *palm_[1:], scale=1.02, pose='flat' if apex else 'hold', limit=800)
    base = np.array(q(1082, 106, 176)[:3])
    left = hand(base-[2, 52, 40], (-.42, -.35, .84), (-.02, .9, .42), scale=1.02, pose='flat', limit=700)
    toe = [foot(q(1062, 248, 172), 9, .98), foot(q(1035, 248, 156), -12, .98)]
    owl_ = [stand_(bird_(True, 1000), .82, (q(1086, 248)[0], 0, 118), 10)]
    return [body, *cloth, *knot, *trim, face, right, left, *globe(ball_, 84), *open_book(base+[4, 0, 6], 14, 44), *toe, *owl_, box(-306, 306, -90, 0, -214, 232, 8)]


bird_, stand_ = m.bird, m.stand
at_gate = lambda y: (248-y)*7.35


def off(points, tri):
    """The distance of every point from the nearest of the triangles."""
    A, ab, ac = tri[:, 0], tri[:, 1]-tri[:, 0], tri[:, 2]-tri[:, 0]
    n = np.cross(ab, ac)
    nn = np.maximum((n*n).sum(1), 1e-12)
    d00, d01, d11 = (ab*ab).sum(1), (ab*ac).sum(1), (ac*ac).sum(1)
    den = np.maximum(d00*d11-d01*d01, 1e-12)
    out = []
    for q in points:
        ap = q-A
        h_ = (ap*n).sum(1)
        g = ap-n*(h_/nn)[:, None]
        d20, d21 = (g*ab).sum(1), (g*ac).sum(1)
        v, w = (d11*d20-d01*d21)/den, (d00*d21-d01*d20)/den
        near = np.where((v >= 0) & (w >= 0) & (v+w <= 1), abs(h_)/np.sqrt(nn), 1e9)
        for i in range(3):
            a0, way = tri[:, i], tri[:, (i+1) % 3]-tri[:, i]
            t = np.clip(((q-a0)*way).sum(1)/np.maximum((way*way).sum(1), 1e-12), 0, 1)
            near = np.minimum(near, np.linalg.norm(q-a0-way*t[:, None], axis=1))
        out.append(near.min())
    return np.array(out)


def creased(v, f, angle=38):
    """Every point is told apart again where the faces round it meet at a hard edge."""
    n = np.cross(v[f[:, 1]]-v[f[:, 0]], v[f[:, 2]]-v[f[:, 0]])
    n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
    up, edge = list(range(3*len(f))), {}
    def root(i):
        while up[i] != i:
            up[i] = up[up[i]]
            i = up[i]
        return i
    for i, t in enumerate(f.tolist()):
        for k in range(3):
            edge.setdefault((min(t[k], t[(k+1) % 3]), max(t[k], t[(k+1) % 3])), []).append((i, k))
    for (p0, _), two in edge.items():
        for (i, k), (i1, k1) in zip(two, two[1:]):
            if n[i]@n[i1] > np.cos(np.radians(angle)):
                a0, b0 = 3*i+k, 3*i+(k+1) % 3
                a1, b1 = 3*i1+k1, 3*i1+(k1+1) % 3
                if f[i][k] != f[i1][k1]:
                    a1, b1 = b1, a1
                up[root(a0)] = root(a1)
                up[root(b0)] = root(b1)
    own, g = np.unique([root(i) for i in range(3*len(f))], return_inverse=True)
    return v[f.ravel()[own]], g.reshape(-1, 3)


def light(parts, near=4.):
    """Fewer triangles for the long mouldings and the leaves: no point leaves the old surface by more than `near` mm."""
    import fast_simplification
    out = []
    for v, f in parts:
        q, back = np.unique(np.rint(np.asarray(v)*50)/50, axis=0, return_inverse=True)
        g = back.ravel()[f]
        g = g[(g[:, 0] != g[:, 1]) & (g[:, 1] != g[:, 2]) & (g[:, 2] != g[:, 0])]
        best = v, f
        some, rng = lambda n: rng.permutation(n)[:350], np.random.default_rng(1)
        for cut_ in (.6, .5, .4, .3, .2) if len(g) > 60 else ():
            q1, g1 = fast_simplification.simplify(q.astype('f4'), g.astype('i4'), target_reduction=cut_, agg=7)
            if len(g1) and off(q[some(len(q))], q1[g1]).max() < near and off(q1[some(len(q1))], q[g]).max() < near:
                best = creased(q1.astype(float), g1)
                break
        out.append(best)
    return out


def halves(build, side):
    """A symmetrical piece: what crosses the middle, or what stands left of it and is drawn twice."""
    parts = build()
    left = [q for q in parts if q[0][:, 0].max() < 1]
    right = [q for q in parts if q[0][:, 0].min() > -1]
    assert len(left) == len(right), (len(left), len(right))
    return left if side else [q for q in parts if q[0][:, 0].max() >= 1 and q[0][:, 0].min() <= -1]


FIGURES = {
    'atlas-left': atlas_left, 'atlas-right': atlas_right, 'king': king, 'fortitude': fortitude, 'justice': justice, 'putti': putti_,
    'frame': lambda: light(halves(frame, False)), 'frame-side': lambda: light(halves(frame, True)), 'arms': lambda: halves(arms, False), 'arms-side': lambda: halves(arms, True),
    'scrolls-side': scrolls, 'minerva': wisdom, 'wisdom': lambda: wisdom(True)}
# what hides what, and from where one can look at it: azimuth and height of the eye
SCENES = [
    (['frame', 'frame-side', 'king', 'atlas-left', 'atlas-right', 'fortitude', 'justice', 'putti'], 2.6, '-78,78,26', '-50,40,30'),
    (['arms', 'arms-side', 'scrolls-side'], 1.8, '-84,84,28', '-60,60,30'),
    (['minerva'], 1.6, '-180,140,40', '-50,70,30'), (['wisdom'], 1.6, '-180,140,40', '-50,70,30')]


def make(name):
    KEEP.mkdir(parents=True, exist_ok=True)
    v, f = s.join(FIGURES[name]())
    np.savez(KEEP/(name+'.npz'), v=v, f=f)
    print(name, len(f), np.round(v.min(0)), np.round(v.max(0)), flush=True)


def seen(names, cell, az, el):
    """Leave out the stone nobody can see: backs in the wall, limbs inside the cloth. One row more stays round what is seen."""
    V, F, own, n = [], [], [], 0
    for name in names:
        d = np.load(KEEP/(name+'.npz'))
        for turn in ((1, -1) if name.endswith('-side') else (1,)):
            V.append(d['v']*[turn, 1, 1])
            F.append(d['f'][:, ::turn]+n)
            own.append(name)
            n += len(d['v'])
    v, f = np.vstack(V).astype('<f4'), np.vstack(F).astype('<u4')
    mesh_, mask_ = KEEP/f'_{names[0]}-seen.bin', KEEP/f'_{names[0]}-mask.bin'
    mesh_.write_bytes(np.array([len(v), len(f)], '<u4').tobytes()+v.tobytes()+f.tobytes())
    subprocess.run(['node', 'scripts/town/carving-seen.mjs', str(mesh_), str(mask_), str(cell), az, el], check=True)
    mask = np.frombuffer(mask_.read_bytes(), 'u1').astype(bool)
    key = np.unique(np.rint(v).astype('i8'), axis=0, return_inverse=True)[1].ravel()
    near = np.zeros(key.max()+1, bool)
    near[key[f[mask]].ravel()] = True
    q = v[f]
    flat = np.cross(q[:, 1]-q[:, 0], q[:, 2]-q[:, 0])
    flat /= np.maximum(np.linalg.norm(flat, axis=1), 1e-9)[:, None]
    total = np.zeros((key.max()+1, 3))
    for i in range(3):
        np.add.at(total, key[f[mask][:, i]], flat[mask])
    mask |= near[key[f]].any(1) & (np.einsum('ijk,ik->i', total[key[f]], flat) > 0)
    out, at_ = {}, 0
    for name, q in zip(own, F):
        out[name] = out.get(name, False) | mask[at_:at_+len(q)]
        at_ += len(q)
    for name, keep in out.items():
        d = np.load(KEEP/(name+'.npz'))
        used, f = np.unique(d['f'][keep], return_inverse=True)
        np.savez(KEEP/(name+'.cut.npz'), v=d['v'][used], f=f.reshape(-1, 3))
        print(name, len(d['f']), '->', int(keep.sum()), flush=True)


def write():
    text = '// Generated by scripts/town/via-latina.py. The names that end in -side are drawn twice, the second time turned over.\nexport const viaLatinaCast: Record<string, string> = {\n'
    for name in FIGURES:
        d = np.load(KEEP/(name+'.cut.npz'))
        # places are kept in 16 bits of quarter millimetres, 8.19 m at the most: the gable is counted from its own foot
        v = d['v']-GABLE if name.startswith(('arms', 'scrolls')) else d['v']
        assert max(len(v), len(d['f'])) < 32768 and np.isfinite(v).all() and abs(v).max() < 8190
        text += f"  '{name}': '{s.pack(v, d['f'])}',\n"
    Path('lib/town/monuments/viaLatinaCast.ts').write_text(text+'};\n', encoding='utf8')
    print(len(text)//1024, 'K')


if __name__ == '__main__':
    for n in [q for q in sys.argv[1:] if q in FIGURES] or ([] if any(q.startswith(('seen', 'write')) for q in sys.argv[1:]) else FIGURES):
        make(n)
    for i, q in enumerate(SCENES):  # seen: all of them, seen:0 to seen:3 one by one, side by side
        if {'seen', f'seen:{i}'} & set(sys.argv):
            seen(*q)
    if 'write' in sys.argv:
        write()
