"""Costa's plan of 1893 (coimbra-27) round the Largo do Arnado, laid on our metres by the street crossings nearest to it.
Pixels are those of the cut (300, 540)-(1060, 1000) of the 3000 px file drawn three times larger. Prints the leftovers and the chapel's corners."""
import numpy as np
S0, S1 = np.array([-559.9, -631.8]), np.array([-315, -275.7]); d = (S1 - S0) / np.hypot(*(S1 - S0))
sofia = lambda p: S0 + d * ((np.array(p) - S0) @ d)
P = {'Sofia, Machado': ((60, 300), (-570.4, -642.3)), 'Sofia, Carmo': ((1287, 318), sofia((-408.9, -413.4))), 'Sofia, Fanado': ((1548, 324), sofia((-387, -381.5))), 'Sofia, end': ((2130, 330), sofia((-310.4, -269.3))),
     'Direita, Carmo': ((1350, 855), (-496.9, -321.5)), 'Direita, Oleiros': ((1560, 795), (-457.3, -294.8)), 'Machado, Arnado': ((285, 1040), (-680, -492))}
def fit(keys):
    a = np.array([P[k][0] for k in keys], float); b = np.array([P[k][1] for k in keys], float); z = a[:, 0] + 1j * a[:, 1]; w = b[:, 0] + 1j * b[:, 1]
    (m, c), *_ = np.linalg.lstsq(np.c_[z, np.ones(len(z))], w, rcond=None); return lambda p: (lambda q: (round(q.real, 1), round(q.imag, 1)))(m * complex(*p) + c), abs(m)
CH = {'north-west': (452, 1034), 'north-east': (566, 1030), 'south-east': (569, 1068), 'south-west': (455, 1083), 'square, NW': (330, 1025), 'square, N by the chapel': (560, 1003), 'street N, east': (1000, 925), 'square, SW': (340, 1118), 'square, S by the chapel': (560, 1105), 'square, S east': (820, 1100), 'street S, east': (1000, 950)}
for name, keys in (('all', list(P)), ('near', ['Sofia, Machado', 'Sofia, Carmo', 'Direita, Carmo', 'Machado, Arnado'])):
    f, m = fit(keys); print(name, 'm in a pixel %.3f' % m, {k: round(float(np.hypot(*(np.array(f(p)) - q))), 1) for k, (p, q) in P.items()})
    for k, p in CH.items(): print('  ', k, f(p))
