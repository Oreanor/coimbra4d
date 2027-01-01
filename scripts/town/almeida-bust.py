"""The bust of Antonio Jose de Almeida on the little square of Rua Nicolau Chanterenne, Coimbra. Modelled in mm of a living man,
Y up from under the chin, +Z to his face, +X to his left; written at the true size from the slab of the plinth (1.3 times life).
Run from the repository root: python scripts/town/almeida-bust.py [write]

Read off two panoramas of September 2026, from the front and from his left (dossiers/today/rua-nicolau-chanterenne/square-1268.md):
height and breadth 0.6 m, the line of the shoulders, thick short hair, a moustache and a short beard, a coat with lapels over shirt and tie,
the head a little to his right. The features are finer here than those pictures show: they are the plain features of such a head, no portrait.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
s = import_module('camoes-lion')
oval, cord = s.oval, s.cord
SCALE, BASE, RAISE, YAW = 1.38, -168., 19.8, np.radians(-10)


def spline(rows, n=5):
    """Catmull-Rom through the rows; every column runs on."""
    q = np.array(rows, float)
    p = np.vstack([2*q[0]-q[1], q, 2*q[-1]-q[-2]])
    t = np.linspace(0, 1, n, endpoint=False)[:, None]
    out = [.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3) for a, b, c, d in zip(p, p[1:], p[2:], p[3:])]
    return [tuple(v) for v in np.vstack(out+[q[-1:]])]


def both(fn):
    for q in (-1, 1):
        fn(q)


def skin(rows, high, k=2.5):
    """A line on the front of the clay, x, y and half width: raised by `high` mm, or cut in."""
    p = np.array(spline([tuple(map(float, q)) for q in rows], 6))
    i, j = (np.clip(((p[:, a]-s.coord[a][0])/s.step).round().astype(int), 0, len(s.coord[a])-1) for a in (0, 1))
    k0 = len(s.coord[2])-1-(s.field[i, j][:, ::-1] < 0).argmax(1)
    d0, d1 = s.field[i, j, k0], s.field[i, j, k0+1]
    z = s.coord[2][k0]+s.step*d0/(d0-d1)
    z = np.convolve(np.pad(z, 3, 'edge'), np.ones(7)/7, 'valid')  # no steps of the grid in the line
    off = [(a, b, c+(high-r if high > 0 else r+high), r) for (a, b, r), c in zip(p, z)]
    cord(off, k, high < 0)


def rub(where, times):
    """Rubs the clay smooth in one place, as with a thumb."""
    where = np.broadcast_to(where, s.field.shape)
    for _ in range(times):
        mean = s.field.copy()
        for i in range(3):
            mean += np.roll(s.field, 1, i)+np.roll(s.field, -1, i)
        s.field[:] = np.where(where, .4*s.field+.6*mean/7, s.field)


def head():
    s.section([(14, 0, 6, 33, 46), (30, 0, 6, 46, 62), (50, 0, 4, 58, 74), (76, 0, 1, 69, 84), (106, 0, 0, 75, 91), (140, 0, -3, 78, 97), (158, 0, -5, 76, 95)], 1, 10)
    oval([0, 156, 10], [64, 54, 89], 22)
    oval([0, 166, -8], [75, 69, 95], 14)  # the crown
    oval([0, 62, 68], [35, 27, 27], 22)
    oval([0, 24, 79], [27, 16, 22], 15)
    def side(q):
        oval([q*40, 152, 42], [34, 36, 38], 20)
        oval([q*47, 98, 52], [24, 16, 25], 22)
        oval([q*42, 68, 52], [22, 26, 27], 18)
        oval([q*42, 36, 40], [18, 18, 28], 20)
        oval([q*32, 116, 98], [20, 11, 15], 8, True)  # the socket
        cord(spline([(q*9, 129, 97, 4.6), (q*22, 134.5, 97, 5.6), (q*40, 134.5, 89, 5.6), (q*54, 128, 75, 4), (q*63, 119, 61, 1.8)]), 9)
        oval([q*31.5, 113.5, 74.5], [14.5, 12.5, 13.5], 1.5)
        oval([q*31.5, 113.5, 88.6], [4.6, 4.8, 2.4], .5, True)
        cord(spline([(q*15, 111, 82, 1.8), (q*22, 119.5, 88, 2.8), (q*33, 122, 88.5, 3.2), (q*44, 118.5, 81.5, 3.2), (q*52, 110.5, 71, 2.2)]), 2.5)
        cord(spline([(q*15, 110, 82, 1.5), (q*24, 104.5, 86.2, 2.1), (q*35, 103.6, 85.4, 2.1), (q*48, 108, 74, 1.6)]), 1.5)
        oval([q*14.5, 82, 96], [9, 7.6, 12], 4.5)  # the wing of the nose
    both(side)
    cord(spline([(0, 134, 92, 7), (0, 117, 96, 6), (0, 101, 102, 6.8), (0, 90, 106.5, 7.6), (0, 85, 108, 8)]), 9)
    oval([0, 84, 107], [12, 7.6, 9], 5)
    oval([0, 79, 97], [8, 4.5, 11], 5)
    both(lambda q: skin([(q*19, 88, 2), (q*28, 76, 2.8), (q*35, 64, 2.6)], -2.2))
    cord(spline([(-20, 51, 90, 2.4), (-10, 48, 96, 4), (0, 47.5, 97.5, 4.3), (10, 48, 96, 4), (20, 51, 90, 2.4)]), 3)  # the lower lip


def smooth_brow():
    x, y, z = np.ix_(*s.coord)
    rub((y > 142) & (y < 186) & (np.abs(x) < 100) & (z > -130), 14)


def beard():
    """A full moustache brushed out to points and a short beard on the chin, run up thinly to the corners of the mouth."""
    def side(q):
        cord(spline([(q*2, 67, 102, 5), (q*12, 66, 101.5, 7.4), (q*24, 61, 95, 7.4), (q*36, 57, 84, 5.4), (q*46, 59, 72, 3), (q*52, 64, 64, 1.2)]), 4)
        for i, (a, b) in enumerate(((66, 1.6), (62.5, 1.6), (69, 1.3))):  # its hairs, combed to the side
            skin([(q*5, a+1.5, b), (q*17, a-1, b), (q*29, a-6, b), (q*38, a-8.5, b*.7)], -1.5)
        cord(spline([(q*27, 50, 84, 3), (q*29, 38, 80, 6), (q*25, 25, 80, 9), (q*14, 13, 85, 11)]), 6)
    both(side)
    oval([0, 36, 95], [9, 6, 6], 5)  # the tuft under the lip
    s.section([(-13, 0, 82, 13, 12), (-4, 0, 82, 23, 18), (8, 0, 80, 31, 22), (22, 0, 78, 34, 22), (34, 0, 78, 28, 19)], 1, 7)
    for x in (-25, -17, -10, -3, 4, 11, 18, 26):
        skin([(x, 28-abs(x)*.2, 1.6), (x*.9+1.8, 12, 2.2), (x*.62, -6, 1.6)], -2.2)


def hair():
    """Short and thick: brushed up from a high brow and back, close over the ears and down to the collar."""
    x, y, z = np.ix_(*s.coord)
    far = np.abs(np.degrees(np.arctan2(x, z+14)))
    end = np.interp(far, [0, 18, 34, 46, 54, 62, 70, 78, 86, 96, 110, 135, 180], [184, 187, 181, 170, 152, 128, 104, 100, 122, 124, 92, 46, 40])
    turn = np.degrees(np.arctan2(x, z+26))  # the locks run out from the crown, a little astray
    flow = turn/15+.32*np.sin(y/21+turn/34)+.2*np.sin(y/11-turn/23+1)-np.sign(x)*.012*(y-120)
    lock = np.abs(np.sin(np.pi*flow))**.8
    u = np.clip((y-end-5*(lock-.5))/24+.3, 0, 1)
    edge = u*u*(3-2*u)
    bulk = np.interp(y, [40, 90, 150, 185, 215], [4, 5, 7.5, 10, 13])
    s.field -= (edge*(bulk+2.9*(lock-.45)+1.1*np.abs(np.sin(np.pi*(flow*2.7+.3*np.sin(y/16)))))).astype('f')


def ears():
    def side(q):
        oval([q*80, 106, -14], [7, 27, 16], 4)  # the ear: its shell, the hollow and the rim
        oval([q*85, 106, -10], [4, 14, 8], 2, True)
        cord(spline([(q*79, 92, -2, 3), (q*81, 120, 0, 3), (q*84, 132, -12, 3.6), (q*87, 126, -25, 3.8), (q*87, 110, -28, 3.6), (q*82, 92, -18, 3.4), (q*79, 82, -8, 4)]), 2.5)
    both(side)


def trunk():
    """The chest, cut flat on the slab and upright at the shoulders, in a coat."""
    s.section([(-218, 0, -14, 204, 90), (-188, 0, -14, 206, 90), (-160, 0, -16, 208, 88), (-130, 0, -20, 208, 80), (-104, 0, -24, 196, 68), (-84, 0, -26, 150, 56), (-64, 0, -26, 96, 50), (-44, 0, -24, 62, 48)], 1, 12)
    def side(q):
        cord([(q*40, -52, -36, 34), (q*110, -88, -32, 38), (q*168, -116, -24, 42)], 26)  # the line from the neck to the shoulder
        cord([(q*166, -132, -20, 50), (q*172, -230, -16, 52)], 22)
        oval([q*70, -138, 34], [68, 60, 40], 30)  # the breast
    both(side)


def neck():
    cord([(0, 52, -24, 55), (0, -60, -34, 60)], 18)
    cord([(0, 30, 16, 34), (0, -48, 6, 44)], 18)


def clothes():
    # the shirt stands in a turned collar, the tie falls from its knot into the coat
    ring = [(np.sin(a)*(64 if np.cos(a) > 0 else 68), -36+14*np.cos(a)*-.6, -14+np.cos(a)*(64 if np.cos(a) > 0 else 62), 8.) for a in np.linspace(.22, 2*np.pi-.22, 40)]
    cord(ring, 3)
    cord([(a, b-13, c, r) for a, b, c, r in ring], 3)
    both(lambda q: cord(spline([(q*5, -44, 54, 5), (q*18, -54, 58, 5.5), (q*30, -62, 53, 4)]), 3))  # its points
    oval([0, -57, 58], [13, 11, 10], 3)
    cord(spline([(0, -66, 60, 11), (0, -92, 68, 15), (0, -124, 74, 19), (0, -160, 76, 20)]), 3)
    both(lambda q: skin([(q*3, -70, 1.6), (q*6, -100, 1.9), (q*3, -140, 1.9)], -1.5))
    def lapel(q):
        # the collar of the coat lies round the neck and runs down into the lapel, with a notch between them
        cord(spline([(q*34, -40, -74, 10), (q*66, -44, -46, 11), (q*76, -56, -6, 11), (q*68, -74, 32, 10), (q*56, -92, 55, 9)]), 5)
        cord(spline([(q*64, -96, 52, 9), (q*56, -116, 62, 11), (q*42, -142, 72, 11), (q*26, -172, 80, 9), (q*18, -196, 82, 8)]), 5)
        cord(spline([(q*84, -100, 46, 6), (q*72, -124, 60, 8), (q*54, -152, 72, 8), (q*34, -182, 80, 7)]), 6)
        skin([(q*60, -90, 2.2), (q*74, -96, 2.6), (q*90, -98, 2.4)], -5)
        skin([(q*98, -106, 2.6), (q*84, -130, 3), (q*62, -160, 3), (q*42, -186, 3)], -4.5)
        skin([(q*138, -112, 2.6), (q*150, -140, 3.2), (q*150, -170, 3.4), (q*146, -186, 3)], -5)  # the sleeve is set in here
        skin([(q*134, -128, 5), (q*112, -146, 8), (q*84, -156, 4)], 1.2, 12)  # the cloth drawn from the arm to the button
        skin([(q*136, -156, 5), (q*114, -168, 7), (q*88, -172, 4)], 1, 12)
    both(lapel)


def turned_head(points):
    """Turns what lies over the collar to his right, less and less down the neck."""
    v = points.copy()
    t = np.clip((v[:, 1]+46)/56, 0, 1)
    a = YAW*t*t*(3-2*t)
    x, z = v[:, 0], v[:, 2]+20
    v[:, 0], v[:, 2] = x*np.cos(a)+z*np.sin(a), z*np.cos(a)-x*np.sin(a)-20
    return v


def build(pitch=2.2):
    s.reset([-236, BASE-20, -150], [236, 262, 142], pitch)
    trunk(); neck(); clothes()  # drawn with a longer neck, then set up under the chin
    up = round(RAISE/s.step)
    body = np.roll(s.field, up, 1)
    body[:, :up] = body[:, up:up+1]
    s.field[:] = 1000
    head(); smooth_brow(); hair(); ears(); beard()
    np.minimum(body, s.field, out=s.field)
    cut = BASE-s.coord[1][None, :, None]
    np.maximum(s.field, cut, out=s.field)
    s.soften()
    s.field[s.field == 0] = .01
    v, f = s.surface()
    return v.astype(float), f


def write():
    d = np.load('output/almeida-bust/clay.npz')
    data = []
    for limit in (9000, 900, 160):
        v, f = s.thin(d['v'], d['f'], limit)
        v = turned_head(np.asarray(v, float))
        v = np.c_[v[:, 0], v[:, 1]-BASE, v[:, 2]+14]*SCALE
        print(limit, len(f), v.min(0).round(), v.max(0).round())
        data.append(s.pack(v, np.asarray(f)))
    Path('lib/town/monuments/almeidaBustCast.ts').write_text(
        '// Generated by scripts/town/almeida-bust.py. Antonio Jose de Almeida, bust of bronze, mm from the slab of the plinth, at the true size: near, middle, far.\n'
        'export const almeidaBust = [\n'+''.join(f"  '{q}',\n" for q in data)+'] as const;\n', encoding='utf8', newline='\n')


if __name__ == '__main__':
    if 'write' not in sys.argv or not Path('output/almeida-bust/clay.npz').exists():
        v, f = build()
        np.savez('output/almeida-bust/clay.npz', v=v, f=f)
        print('clay', len(v), len(f), v.min(0).round(), v.max(0).round())
    if 'write' in sys.argv:
        write()
