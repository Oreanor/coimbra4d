# The Botanical Garden's old plans laid on our frame (metres from the forum, x east, z south). Label garden-seek, 25.12.2026.
#   python -I garden.py                     errors of every fit, metres
#   python -I garden.py 1876 1012 492 ...   pixels of a plan -> our metres (pairs)
#   python -I garden.py --draw <folder>     every plan redrawn in our frame, north up, 5 px a metre, grid every 20 m
# Plans: sites/coimbra-timeline/dossiers/jardim-botanico/. Pictures there named drawing-NN come from the catalogue of 2022 (CC BY-NC-ND 4.0), survey-2011-16 from the dissertation of M. O. Santos Martins, FAUP 2019 (drawings of the studio J. Mendes Ribeiro): for work, not for showing.
import sys, os, numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); AT = os.path.join(HERE, '..', 'dossiers', 'jardim-botanico'); sys.stdout.reconfigure(encoding='utf8')
# today's places of the control points: OpenStreetMap (ODbL) and the bare-ground LiDAR (DGT, CC BY 4.0); the square's corners from the plans of 1795 and 1876
T = {'pool': (363, 369.3), 'E portico': (402.1, 359.8), 'N stair': (352.8, 325.8), 'S stair': (372.7, 412.1), 'gate': (461.1, 345), 'arches corner': (446.2, 277.1), 'medicinal pool': (409.7, 475.7),
     'S end of railings': (506.2, 568.7), 'NW': (312.4, 332.6), 'NE': (392.7, 314.2), 'SE': (413.5, 405.1), 'SW': (333.2, 423.5), 'glass NW': (308.5, 303.5), 'glass NE': (379.2, 286.3), 'glass SE': (381.6, 296.2), 'glass SW': (310.9, 313.3), 'college corner': (272.4, 286.5)}
PLANS = {  # name: file, 'sim' (turn and scale only) or 'aff', control points in pixels
 '1772': ('jardim-botanico-drawing-01-1772-73-the-ground.jpg', 'sim', {'NW': (157.5, 308.5), 'NE': (459, 308.5), 'college corner': (45, 111)}),
 '1795': ('jardim-botanico-plan-1795-macomboa.jpg', 'sim', {'pool': (1327, 261), 'E portico': (1326, 458), 'N stair': (1545, 262), 'S stair': (1108, 264)}),
 '1807': ('jardim-botanico-plan-1807-couto.jpg', 'sim', {'pool': (1332, 717), 'E portico': (1337, 912), 'N stair': (1550, 711), 'S stair': (1110, 725), 'gate': (1348, 1217)}),
 '1876': ('jardim-botanico-plan-1876-henriques-estampa-2.jpg', 'sim', {'pool': (1012, 492), 'E portico': (1042, 402), 'N stair': (914, 469), 'S stair': (1112, 517), 'gate': (1063, 257), 'arches corner': (908, 214), 'medicinal pool': (1290, 507)}),
 '1878': ('jardim-botanico-drawing-30-1878-plan.jpg', 'aff', {'pool': (330, 458.3), 'gate': (134.3, 471.7), 'arches corner': (134.3, 603.3), 'medicinal pool': (280, 243.3), 'S end of railings': (134.3, 51.7), 'NW': (410.7, 540), 'NE': (256.7, 548.3), 'SE': (251.7, 376.7), 'SW': (404, 368.3)}),
 '1909': ('jardim-botanico-drawing-34-1909-32-plan-1000.jpg', 'aff', {'pool': (782.5, 448), 'gate': (932, 441.3), 'arches corner': (931.3, 340), 'medicinal pool': (820, 616.3), 'S end of railings': (935, 768.8), 'NW': (721.3, 383.8), 'NE': (843.8, 383.8), 'SE': (845, 515), 'SW': (723.8, 513.8)}),
 '2011': ('jardim-botanico-survey-2011-16-square.png', 'sim', {'pool': (938, 1028), 'E portico': (1368, 1027), 'N stair': (935, 558), 'S stair': (940, 1499), 'glass NW': (551, 208), 'glass NE': (1322, 208), 'glass SE': (1322, 316), 'glass SW': (551, 318)})}
def fit(name):  # 2x3 matrix M: metres = M @ (px, py, 1)
    _, kind, c = PLANS[name]; k = list(c); p = np.array([c[i] for i in k], float); q = np.array([T[i] for i in k], float)
    if kind == 'aff': M = np.linalg.lstsq(np.c_[p, np.ones(len(p))], q, rcond=None)[0].T
    else:
        A = np.array([r for x, y in p for r in ([x, -y, 1, 0], [y, x, 0, 1])]); a, b, u, v = np.linalg.lstsq(A, q.ravel(), rcond=None)[0]; M = np.array([[a, -b, u], [b, a, v]])
    return M, dict(zip(k, np.hypot(*((np.c_[p, np.ones(len(p))] @ M.T) - q).T).round(1)))
def draw(folder, box=(285, 525, 225, 600), k=5):
    os.makedirs(folder, exist_ok=True); x0, x1, z0, z1 = box; w, h = int((x1 - x0) * k), int((z1 - z0) * k); X, Z = np.meshgrid(x0 + (np.arange(w) + .5) / k, z0 + (np.arange(h) + .5) / k)
    for n, (f, _, _) in PLANS.items():
        a = np.asarray(Image.open(os.path.join(AT, f)).convert('RGB')).astype(float); M, _ = fit(n); I = np.linalg.inv(np.vstack([M, [0, 0, 1]])); u = I[0, 0] * X + I[0, 1] * Z + I[0, 2]; v = I[1, 0] * X + I[1, 1] * Z + I[1, 2]
        ok = (u >= 0) & (v >= 0) & (u < a.shape[1] - 1) & (v < a.shape[0] - 1); u = np.where(ok, u, 0); v = np.where(ok, v, 0); i, j = u.astype(int), v.astype(int); s, t = (u - i)[..., None], (v - j)[..., None]
        o = (a[j, i] * (1 - s) + a[j, i + 1] * s) * (1 - t) + (a[j + 1, i] * (1 - s) + a[j + 1, i + 1] * s) * t; o[~ok] = 255; im = Image.fromarray(o.astype('uint8')); d = ImageDraw.Draw(im)
        for x in range(x0 - x0 % 20 + 20, x1, 20): d.line(((x - x0) * k, 0, (x - x0) * k, h), fill=(0, 130, 255)); d.text(((x - x0) * k + 2, 1), str(x), fill=(200, 0, 0))
        for z in range(z0 - z0 % 20 + 20, z1, 20): d.line((0, (z - z0) * k, w, (z - z0) * k), fill=(0, 130, 255)); d.text((2, (z - z0) * k + 1), str(z), fill=(200, 0, 0))
        im.save(os.path.join(folder, f'in-our-frame-{n}.jpg'), quality=86); print(n, im.size)
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['--draw']: draw(a[1])
    elif a: M, _ = fit(a[0]); [print(a[i], a[i + 1], '->', (M @ [float(a[i]), float(a[i + 1]), 1]).round(1).tolist()) for i in range(1, len(a) - 1, 2)]
    else:
        for n in PLANS: M, e = fit(n); print(n, f'{np.hypot(M[0, 0], M[1, 0]):.4f} m/px, mean {np.mean(list(e.values())):.2f}', {k: float(v) for k, v in e.items()})
