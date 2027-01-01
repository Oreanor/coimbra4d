# The ground of the wing (lib/reach.ts) before the roads, cuttings, platforms and quarters of the 20th century: a guess out of today's laser grid (scripts/old/levels.json, `laser`),
# for the years before 1945. Where the ground is still open it is today's; under a road, a house or a platform it goes on evenly and softly from what lies round it.
#   python -I before.py show|write      reads before/roads.json (OpenStreetMap, 26.12.2026, ODbL) and data/outlines.json.gz; `write` puts `laser.before` into levels.json. Ten seconds.
#   python -I before.py show|write on      after laser_south.py: only the rows that `laser` has and `before` has not yet, and the last OVER of those it has: at the
#   edge they went on with nothing to hold them, up to 24 m off. All the others stay as they are, and these go on from them.
#   Their roads are those of data/streets.json that are later than 1945, for before/roads.json ends at z 2424.
import sys, os, json, gzip, heapq, base64, math, numpy as np
from PIL import Image, ImageDraw
sys.stdout.reconfigure(encoding='utf8'); HERE = os.path.dirname(os.path.abspath(__file__)); APP = HERE + '/../../..'; LEVELS = APP + '/scripts/old/levels.json'
text = open(LEVELS, encoding='utf8', newline='').read(); L = json.loads(text)['laser']; CELL = L['cell']
def unpacked(b64, w, h):
    b = gzip.decompress(base64.b64decode(b64)); k = w * h; e = np.frombuffer(b[:k], 'u1').astype(int) | np.frombuffer(b[k:], 'u1').astype(int) << 8; e = np.where(e > 32767, e - 65536, e).reshape(h, w); e[:, 0] = np.cumsum(e[:, 0]); return np.cumsum(e, 1)
def packed(q):
    d = q.copy(); d[:, 1:] -= q[:, :-1]; d[1:, 0] -= q[:-1, 0]; return base64.b64encode(gzip.compress(np.frombuffer(d.astype('<i2').tobytes(), 'u1').reshape(-1, 2).T.tobytes(), 9, mtime=0)).decode()
H = unpacked(L['heights'], L['wide'], L['high']) / 10
X0 = L['x']; i0 = (X0 - L['x']) // CELL; X0 = L['x'] + i0 * CELL; S = H[:, i0:]; h, w = S.shape; X, Z = np.meshgrid(X0 + np.arange(w) * CELL, L['z'] + np.arange(h) * CELL)
# ---- how far today's ground is to be believed, 0 … 1 ----
P = 4  # points a cell
def drawn(f):
    im = Image.new('L', (w * P, h * P), 0); f(ImageDraw.Draw(im), lambda x, z: ((x - X0) / CELL * P + P / 2, (z - L['z']) / CELL * P + P / 2)); return np.asarray(im).reshape(h, P, w, P).mean((1, 3)) / 255
trust = np.ones((h, w)); less = lambda cover, most: np.minimum(trust, np.where(cover > .12, most ** np.clip(cover * 1.6, 0, 1), 1))
WAYS = {'trunk': (44, .0006), 'primary': (30, .0006), 'trunk_link': (28, .001), 'primary_link': (24, .001), 'secondary': (28, .002), 'secondary_link': (20, .003), 'tertiary': (14, .03), 'railway': (16, .01), 'busway': (16, .01), 'residential': (9, .05), 'service': (6, .1)}
roads = json.load(open(HERE + '/before/roads.json', encoding='utf8'))
ON = 'on' in sys.argv; OVER = 10; KEPT = min(388, L['before']['high']) - OVER if ON else 0; SEAM = L['z'] + (KEPT - 1) * CELL
if ON:
    assert KEPT < h and (L['before']['x'], L['before']['z'], L['before']['wide']) == (L['x'], L['z'], w), 'nothing to go on with'
    for it in json.load(open(APP + '/data/streets.json', encoding='utf8')):
        if (it.get('from') or 0) < 1945 or it['kind'] in ('bridge', 'steps') or max(p[1] for p in it['line']) < SEAM: continue
        roads.append(['primary_link' if it['width'] >= 10.5 and it['kind'] == 'road' and not it['id'].startswith('estrada-da-beira') else  # (that road is of 1868, and only made wider since)
                       'tertiary' if it['width'] >= 9 else 'residential' if it['width'] >= 5 else 'service', it['line']])
def lines(kind, half):
    def f(d, q):
        for k, line in roads:
            if k != kind: continue
            p = [q(*v) for v in line]; d.line(p, fill=255, width=max(1, round(half * 2 / CELL * P)))
            for x, y in p: r = half / CELL * P; d.ellipse([x - r, y - r, x + r, y + r], fill=255)
    return f
for kind, (half, most) in WAYS.items(): trust = less(drawn(lines(kind, half)), most)
houses = json.loads(gzip.open(APP + '/data/outlines.json.gz').read())['houses']
def blocks(d, q):
    for e in houses: r = [q(e[k] / 10, e[k + 1] / 10) for k in range(3, len(e), 2)]; d.polygon(r, fill=255, outline=255, width=3)
trust = less(drawn(blocks), .03)
# the big works, by hand off the laser's relief: what each is; all of them are later than 1934
WORKS = json.load(open(HERE + '/before/works.json', encoding='utf8'))
for it in WORKS:
    cover = drawn(lambda d, q: d.polygon([q(*v) for v in it['outline']], fill=255)); trust = np.where(cover > .5, np.maximum(trust, it['keep']), trust) if 'keep' in it else less(cover, it.get('trust', .0008))
# ---- as near to what is believed as it goes, and as even as it goes: least of  trust (h - s)² + EVEN (bend of h)² ----
EVEN = .7
trust = np.where(trust < .999, trust * EVEN / 5, 1)
def lap(a): p = np.pad(a, 1, mode='edge'); return p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:] - 4 * a
def apply(a): return trust * a + EVEN * lap(lap(a))
free = np.arange(h)[:, None] >= KEPT; a = S.copy()
if ON: a[:KEPT] += unpacked(L['before']['more'], w, L['before']['high'])[:KEPT] / 10
b = trust * S; r = (b - apply(a)) * free; D = 1 / (trust + EVEN * 20); y = D * r; p = y.copy(); ry = (r * y).sum(); first = np.abs(r).max()
for go in range(6000):
    q = apply(p) * free; k = ry / (p * q).sum(); a += k * p; r -= k * q
    if np.abs(r).max() < 1e-5 * max(first, 1): break
    y = D * r; n = (r * y).sum(); p = y + n / ry * p; ry = n
print('rounds', go)
# ---- where it counts: past the old town's own land, in the wing and north of it, where the ring road goes on to the west; not on the hill of Santo António dos Olivais, whose church has stood there since the 13th century ----
smooth = lambda u, v, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - u) / (v - u), 0, 1))  # (u may be the greater)
R = np.hypot(X, Z); far = np.maximum(smooth(1540, 1640, R), smooth(1000, 1080, X) * smooth(200, 270, Z)) * np.maximum(smooth(840, 900, X), smooth(1410, 1500, -Z))
# (south of the seam the wing goes farther west, to the bank of the river)
if ON: west = 840 - 440 * smooth(SEAM, SEAM + 240, Z); far = np.where(free, smooth(west, west + 60, X) * smooth(0, 96, X.max() - X), far)
# (a work that is `whole` is taken out where it reaches into the old town's land too)
def away(r):  # m from an outline, 0 in it
    d = np.full(X.shape, 1e9); on = np.zeros(X.shape, bool)
    for (x0, z0), (x1, z1) in zip(r, r[1:] + r[:1]): d = np.minimum(d, off(x0, z0, x1, z1)); on ^= ((z0 > Z) != (z1 > Z)) & (X < (x1 - x0) * (Z - z0) / ((z1 - z0) or 1) + x0)
    return np.where(on, 0, d)
off = lambda x0, z0, x1, z1: (lambda t: np.hypot(X - x0 - t * (x1 - x0), Z - z0 - t * (z1 - z0)))(np.clip(((X - x0) * (x1 - x0) + (Z - z0) * (z1 - z0)) / max(1, (x1 - x0) ** 2 + (z1 - z0) ** 2), 0, 1))
for it in WORKS:
    if it.get('whole'): far = np.maximum(far, smooth(70, 0, away(it['outline'])))
share = far * smooth(45, 80, off(1805, -985, 1895, -990)); G = np.where(free, S + (a - S) * share, a)
# (evenly led over a road a valley comes out with a sill across it, and a pit behind that: water ran out of every one of them. What today's ground has no pit for is filled up to its sill; not on the plain down the river, which is flat anyway)
def filled(g):
    f = g.copy(); done = np.zeros(g.shape, bool); done[0], done[-1], done[:, 0], done[:, -1] = True, True, True, True; heap = [(g[j, i], j, i) for j, i in zip(*np.nonzero(done))]; heapq.heapify(heap)
    while heap:
        v, j, i = heapq.heappop(heap)
        for q, r in ((j - 1, i), (j + 1, i), (j, i - 1), (j, i + 1)):
            if 0 <= q < h and 0 <= r < w and not done[q, r]: done[q, r] = True; f[q, r] = max(g[q, r], v + .06); heapq.heappush(heap, (f[q, r], q, r))
    return f
pit = np.where(share > 0, np.maximum(0, filled(G) - G - (filled(S) - S)), 0) * smooth(-150, 150, X) * free; print('pits filled: %.1f ha, at most %.1f m' % ((pit > .3).sum() * CELL ** 2 / 1e4, pit.max())); G = G + pit; N = np.round(G * 10).astype(int); T = np.round(S * 10).astype(int); M = N - T
print('moved: mean %.2f m, over 1 m on %.1f ha, over 3 m on %.1f ha, most down %.1f, most up %.1f' % (np.abs(M).mean() / 10, (np.abs(M) > 10).sum() * CELL ** 2 / 1e4, (np.abs(M) > 30).sum() * CELL ** 2 / 1e4, M.min() / 10, M.max() / 10))
for it in WORKS:
    m = drawn(lambda d, q: d.polygon([q(*v) for v in it['outline']], fill=255)) > .5; print('  %-46s most down %5.1f, most up %5.1f, mean %.1f m' % (it['what'][:46], M[m].min() / 10, M[m].max() / 10, np.abs(M[m]).mean() / 10))
np.save(HERE + '/before/ground.npy', N / 10) if 'keep' in sys.argv else None
if 'png' in sys.argv:
    G = N / 10; gx = np.gradient(G, CELL, axis=1); gz = np.gradient(G, CELL, axis=0)
    def shade(G): gx = np.gradient(G, CELL, axis=1); gz = np.gradient(G, CELL, axis=0); s = np.clip((gx * .55 + gz * .5 + .67) / np.sqrt(gx * gx + gz * gz + 1), 0, 1.2) / 1.2 * 255; c = np.floor(G / 5); e = (c[:-1, :-1] != c[1:, :-1]) | (c[:-1, :-1] != c[:-1, 1:]); s[:-1, :-1][e] *= .7; return s
    im = np.concatenate([shade(S), shade(G), np.clip(128 + M * 2, 0, 255)], 1); Image.fromarray(im.astype('u1')).resize((w * 3 * 3, h * 3), 0).save(sys.argv[-1])
if len(sys.argv) > 1 and sys.argv[1] == 'write':
    z = packed(M); it = json.dumps({'until': 1945, 'x': X0, 'z': L['z'], 'wide': w, 'high': h, 'more': z}); at = text.index('{', text.index('"laser"'))
    end = text.index('"heights"', at); start = text.find('"before"', at, end)
    text = text[:start] + '"before": ' + it + ', ' + text[end:] if start > 0 else text[:end] + '"before": ' + it + ', ' + text[end:]
    json.loads(text); open(LEVELS, 'w', encoding='utf8', newline='').write(text); print('written:', len(z) // 1024, 'KB more, all', len(text) // 1024, 'KB')
