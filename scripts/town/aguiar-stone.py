"""The lady, dragon and lion in the arms of Coimbra on the pedestal of Joaquim António de Aguiar.

Run python scripts/town/aguiar-stone.py with numpy and fast-simplification 0.2.0, writes lib/town/monuments/aguiarArms.ts. All other carving is built by aguiarPedestal.ts.
Millimetres from the paving and from the axis of the pedestal, one face looking along +Z. Read from the close view
delcampe 1309641113, see dossiers/aguiar-celas.md.
"""
from importlib import import_module
from pathlib import Path
import sys
import numpy as np

s = import_module('camoes-lion')
j = import_module('joao-iii')
oval, cord, spline, unit = s.oval, s.cord, j.spline, j.unit
ease = lambda t: (lambda c: c*c*(3-2*c))(np.clip(t, 0, 1))
KEEP = Path('output/aguiar')
wall = lambda h: np.interp(h, [3386, 4506, 5381], [746, 674, 604])  # the battered shaft


def Q(px, py, out=0.):
    """A point of the close view, enlarged 2.4 times from its corner 742, 215, over the shield."""
    x, y = (px-860)*.704, 4219-.804*py
    return x, y, 752+(4175-y)*.145+34*(x/320)**2+out


def line(rows, k=8):
    """Pixels, height over the field in mm and radius in pixels."""
    cord(spline([(*Q(a, b, o), r*.704) for a, b, o, r in rows], 5), k)


def beasts():
    """The crowned lady in the chalice between dragon and lion."""
    rough = '--rough' in sys.argv
    s.reset([-335, 3440, 735], [320, 4150, 985], 7 if rough else 4.6)
    # The lady: veil, folded hands, wide sleeves that fall to the rim.
    line([(862, 262, 30, 34), (862, 300, 40, 70), (862, 360, 40, 84), (862, 430, 34, 82)], 12)
    for q in (-1, 1):
        line([(862+q*50, 276, 44, 34), (862+q*96, 318, 52, 32), (862+q*112, 368, 66, 29), (862+q*110, 424, 66, 23)], 8)
        line([(862+q*106, 374, 74, 26), (862+q*72, 392, 98, 22), (862+q*30, 354, 114, 15), (862+q*8, 326, 118, 11)], 5)
        line([(862+q*30, 118, 46, 15), (862+q*42, 160, 46, 13), (862+q*44, 208, 48, 13), (862+q*56, 254, 52, 16), (862+q*84, 296, 56, 16)], 4)
        oval(Q(862+q*7, 320, 126), (6, 27, 9), 2.5)
    s.pipe((*Q(862, 206, 50), 14), (*Q(862, 262, 44), 20), 5)
    oval(Q(862, 164, 58), (22, 34, 26), 4)
    oval(Q(862, 126, 48), (32, 24, 29), 5)
    oval(Q(862, 172, 86), (4, 10, 5.5), 2.5)
    oval(Q(862, 193, 82), (7, 2.6, 4), 1.5)
    oval(Q(862, 210, 78), (8, 6, 6), 3)
    for q in (-1, 1):
        oval(Q(862+q*13, 158, 83), (6, 3.2, 4.5), 1.5, True)
    top = [(*Q(862+38*np.cos(t), 116, 52+24*np.sin(t)), 5) for t in np.linspace(0, 2*np.pi, 15)]
    cord(top, 2)
    for t in np.linspace(.1, np.pi-.1, 5):
        a, b = Q(862+38*np.cos(t), 114, 52+24*np.sin(t)), Q(862+46*np.cos(t), 84, 54+30*np.sin(t))
        s.pipe((*a, 6.5), (*b, 3.5), 2)
    # Dragon: head with open jaws, breast, a foreleg on the knob, one on the bowl, wing and coiled tail.
    line([(548, 372, 52, 34), (580, 418, 56, 36), (622, 468, 58, 52), (654, 536, 56, 62), (640, 612, 48, 50), (598, 686, 42, 54), (566, 760, 34, 44), (560, 836, 30, 32)], 10)
    line([(546, 360, 58, 42), (584, 340, 72, 34), (626, 340, 74, 22), (662, 348, 72, 15), (678, 356, 70, 9)], 4)
    line([(568, 392, 62, 27), (616, 412, 66, 15), (652, 424, 64, 8)], 3)
    oval(Q(596, 322, 94), (9, 5, 7), 2.5)
    oval(Q(612, 334, 98), (5, 3.4, 4), 1.5, True)
    oval(Q(668, 344, 86), (4, 4, 4), 2)
    for a, b in ((520, 292), (548, 282), (496, 326)):
        s.pipe((*Q(a+22, b+34, 58), 11), (*Q(a, b, 40), 3), 3)
    line([(648, 520, 76, 42), (700, 584, 92, 28), (780, 632, 86, 21), (860, 648, 90, 24), (912, 664, 84, 19)], 6)
    for q in (-14, 2, 18):
        line([(880, 654+q*.7, 94, 11), (926, 668+q*1.1, 88, 7)], 2)
    line([(616, 636, 62, 46), (650, 690, 70, 33), (610, 734, 56, 22)], 6)
    line([(602, 520, 66, 26), (660, 566, 78, 24)], 7)
    for tip, w in (((408, 376), 0), ((424, 552), 0), ((482, 706), 0), ((448, 806), 0), ((562, 838), 0)):
        line([(566, 484, 48, 16), ((566+tip[0])/2+8, (484+tip[1])/2-10, 40, 12), (*tip, 22, 6)], 5)
    # The skin of the wing, hollow between its ribs.
    fan = [(408, 376), (470, 470), (424, 552), (490, 610), (482, 706), (500, 760), (448, 806), (520, 800), (562, 838)]
    for a, b in zip(fan, fan[1:]):
        for t in np.linspace(0, 1, 9):
            m = (a[0]*(1-t)+b[0]*t, a[1]*(1-t)+b[1]*t)
            line([(572, 500, 34, 9), ((572+m[0])/2, (500+m[1])/2, 24, 9), (*m, 14, 6)], 6)
    line([(560, 830, 32, 32), (584, 892, 32, 27), (650, 916, 32, 24), (704, 880, 34, 22), (700, 824, 34, 19), (664, 800, 32, 16), (694, 772, 32, 13), (762, 806, 32, 9)], 5)
    # Lion: rearing, the head thrown back.
    line([(1118, 470, 56, 58), (1112, 540, 54, 62), (1126, 620, 52, 58), (1150, 700, 50, 56), (1146, 760, 46, 46)], 12)
    line([(1140, 404, 60, 52), (1172, 346, 70, 46), (1140, 322, 76, 30), (1122, 306, 74, 17)], 8)
    line([(1160, 372, 82, 20), (1130, 356, 82, 12)], 4)
    oval(Q(1166, 316, 100), (7, 5, 6), 3)
    for i in range(24):
        t, r = i*2.39996, 16+15.5*np.sqrt(i)
        oval(Q(1200+r*np.cos(t)*.8, 396+r*np.sin(t), 82-.34*r), (17, 19, 17), 3)
    line([(1096, 520, 76, 38), (1044, 552, 92, 27), (984, 552, 100, 23), (940, 540, 106, 21)], 6)
    line([(1096, 470, 70, 34), (1056, 420, 72, 24), (1030, 366, 72, 20), (1018, 326, 70, 18)], 6)
    line([(1150, 744, 58, 48), (1116, 800, 64, 34), (1150, 866, 50, 23), (1132, 914, 46, 20), (1090, 932, 50, 17)], 7)
    line([(1118, 740, 62, 40), (1060, 776, 72, 28), (1000, 792, 66, 22), (944, 772, 66, 19), (920, 750, 64, 13)], 7)
    line([(1186, 742, 30, 12), (1226, 748, 28, 10), (1226, 690, 26, 10), (1192, 610, 26, 10), (1206, 546, 28, 11), (1256, 538, 28, 17)], 4)
    x, y, z = np.ix_(*s.coord)
    s.field = np.maximum(s.field, 752+(4175-y)*.145+34*(x/320)**2-6-z).astype('f')
    return j.finish(15000 if rough else 9000, 1)


def write():
    v, f = beasts()
    np.savez(KEEP/'stone-beasts.npz', v=v, f=f)
    print(len(v), len(f), np.round(v.min(0)), np.round(v.max(0)))
    assert np.isfinite(v).all() and len(f) < 32768 and len(v) < 32768 and abs(v).max() < 8000
    text = '// Generated by scripts/town/aguiar-stone.py: the lady, dragon and lion of the arms, for near views only.\nexport const aguiarArms = [\n  \''+s.pack(v, f)+'\',\n] as const;\n'
    Path('lib/town/monuments/aguiarArms.ts').write_text(text, encoding='utf8')


if __name__ == '__main__':
    KEEP.mkdir(parents=True, exist_ok=True)
    write()
