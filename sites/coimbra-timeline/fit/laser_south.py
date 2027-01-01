# Carries today's bare ground (scripts/old/levels.json, `laser`) on to the south, z 2424 to 3180: the archive that laser.py reads ends at z 2430.
#   python laser_south.py show|write      `write` adds rows to the grid of laser.py; the rows that are there, and `before`, stay as they are to the byte of their meaning
# Source: Direção-Geral do Território, LiDAR of Portugal, 2024: the ground points on a grid of 1 m that data-in/lidar_tiles.py makes (node_modules/.cache/coimbra-lidar/ground.bin).
# Over z 1100 … 2400 the two agree: 29 288 places, median 0.03 m, nine in ten within 0.4 m. Where there is no ground point (under a wood or a house, south of z 3095, west of x 0) the
# relief of 30 m is taken, moved so that it meets the points all round.
# Under the bridges of Portela, where the relief of 30 m has their decks in it, the ground goes from one side to the other by the points beside them (the river's bars at 18 to 20 m).
#   … write again      makes the rows anew that are there already (after a change of this file); before.py is then to be run with `on` once more
import sys, os, json, gzip, base64, math, numpy as np
from PIL import Image
sys.stdout.reconfigure(encoding='utf8'); HERE = os.path.dirname(os.path.abspath(__file__)); APP = HERE + '/../../..'; LEVELS = APP + '/scripts/old/levels.json'; Z1 = 3180
def unpacked(b64, w, h):
    b = gzip.decompress(base64.b64decode(b64)); k = w * h; e = np.frombuffer(b[:k], 'u1').astype(int) | np.frombuffer(b[k:], 'u1').astype(int) << 8; e = np.where(e > 32767, e - 65536, e).reshape(h, w); e[:, 0] = np.cumsum(e[:, 0]); return np.cumsum(e, 1)
def packed(q):
    d = q.copy(); d[:, 1:] -= q[:, :-1]; d[1:, 0] -= q[:-1, 0]; return base64.b64encode(gzip.compress(np.frombuffer(d.astype('<i2').tobytes(), 'u1').reshape(-1, 2).T.tobytes(), 9, mtime=0)).decode()
def soft(a, s=5):  # the mean of the points round a place, as laser.py has it, and how many of them there are, 0 … 1
    m = (a > 0).astype(float); r = 3 * s + 1; k = np.exp(-np.arange(-r, r + 1) ** 2 / 2 / s ** 2); k /= k.sum()
    for ax in (0, 1): a, m = (np.apply_along_axis(lambda v: np.convolve(v, k, 'same'), ax, q) for q in (a, m))
    return a / np.maximum(m, 1e-9), m
F = (-8.4257, 40.2091); la = math.radians(F[1]); O = ((F[0] + 180) / 360, (1 - math.log(math.tan(la) + 1 / math.cos(la)) / math.pi) / 2); W = 40075016.7 * math.cos(la)
def terrain(x, z, C=APP + '/node_modules/.cache/coimbra-land/'):
    T = 2 ** 14; u = (O[0] + x / W) * T * 256 - .5; v = (O[1] + z / W) * T * 256 - .5; i0, i1 = int(u.min()) // 256, int(u.max() + 1) // 256; j0, j1 = int(v.min()) // 256, int(v.max() + 1) // 256; B = np.zeros(((j1 - j0 + 1) * 256, (i1 - i0 + 1) * 256))
    for i in range(i0, i1 + 1):
        for j in range(j0, j1 + 1):
            a = np.asarray(Image.open(f'{C}h-14-{i}-{j}.png').convert('RGB')).astype(float); B[(j - j0) * 256:(j - j0 + 1) * 256, (i - i0) * 256:(i - i0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    u = u - i0 * 256; v = v - j0 * 256; i = np.floor(u).astype(int); j = np.floor(v).astype(int); a = u - i; b = v - j
    return (B[j, i] * (1 - a) + B[j, i + 1] * a) * (1 - b) + (B[j + 1, i] * (1 - a) + B[j + 1, i + 1] * a) * b
if __name__ == '__main__':
    BRIDGES = (([2461.2, 2693.6], [2580.6, 2851]), ([2484.1, 2656.3], [2628, 2847.6])); AGAIN = 'again' in sys.argv
    s = open(LEVELS, encoding='utf8', newline='').read(); L = json.loads(s)['laser']; C, w, h = L['cell'], L['wide'], L['high']; H = unpacked(L['heights'], w, h)
    if AGAIN: h = 388; H = H[:h]
    if L['z'] + (h - 1) * C >= Z1: sys.exit('it reaches there already')
    new = (Z1 - L['z']) // C + 1 - h; z0 = L['z'] + h * C; over = 40  # (rows of the old grid that the seam is looked at in)
    g = np.fromfile(APP + '/node_modules/.cache/coimbra-lidar/ground.bin', '<u2').reshape(6200, 5200)[z0 - over * C - 60 + 3000:6200] / 100.; A, M = soft(g)
    J = 60 + np.arange(over + new) * C; I = L['x'] + 2200 + np.arange(w) * C; ok = J < A.shape[0]; S = np.zeros((over + new, w)); K = np.zeros_like(S); S[ok] = A[np.ix_(J[ok], I)]; K[ok] = M[np.ix_(J[ok], I)]
    X, Z = np.meshgrid(L['x'] + np.arange(w) * C, z0 + (np.arange(over + new) - over) * C); T = terrain(X.astype(float), Z.astype(float)); known = K > .12
    e = (S[:over] - H[-over:] / 10)[known[:over]]; print('at the seam: places', e.size, 'median %.2f m, 5 and 95 %% %.2f %.2f' % (np.median(e), *np.percentile(e, [5, 95])))
    S[:over] = H[-over:] / 10; known[:over] = True; D = np.where(known, S - T, 0.); D[~known] = D[known].mean(); j, i = np.indices(D.shape)
    for go in range(3000):
        for odd in (0, 1):
            m = ~known & ((i + j) % 2 == odd); P = np.pad(D, 1, mode='edge'); D[m] += 1.95 * ((P[:-2, 1:-1] + P[2:, 1:-1] + P[1:-1, :-2] + P[1:-1, 2:]) / 4 - D)[m]
    G = T + D; under = np.zeros(G.shape, bool)
    for (ax, az), (bx, bz) in BRIDGES:
        t = np.clip(((X - ax) * (bx - ax) + (Z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), .04, .96); under |= np.hypot(X - ax - t * (bx - ax), Z - az - t * (bz - az)) < 26
    under &= ~known; print('under the bridges, places', int(under.sum()), 'from %.1f … %.1f' % (G[under].min(), G[under].max()), end=' ')
    for go in range(2000): P = np.pad(G, 1, mode='edge'); G[under] = ((P[:-2, 1:-1] + P[2:, 1:-1] + P[1:-1, :-2] + P[1:-1, 2:]) / 4)[under]
    print('to %.1f … %.1f' % (G[under].min(), G[under].max())); f = K[over:] > .12; d = (T - S)[over:][f]
    print('new rows', new, 'measured', int(f.sum()), 'of', f.size, '| the relief of 30 m against them: median %.1f, 5 and 95 %% %.1f %.1f, over 3 m %d' % (np.median(d), *np.percentile(d, [5, 95]), (abs(d) > 3).sum()))
    q = np.concatenate([H, np.round(G[over:] * 10).astype(int)]); print('heights', q[h:].min() / 10, q[h:].max() / 10, 'steepest step in the new rows', np.abs(np.diff(q[h - 1:], axis=0)).max() / 10, 'at the seam', np.abs(q[h] - q[h - 1]).max() / 10); assert (q[:h] == H).all()
    if 'keep' in sys.argv: np.save(APP + '/tmp/n481/south.npy', q)
    if len(sys.argv) > 1 and sys.argv[1] == 'write':
        z = packed(q); assert (unpacked(z, w, h + new) == q).all() and s.count(L['heights']) == 1; s = s.replace(L['heights'], z); a = s.index('{', s.index('"laser"')); b = s.index('"before"', a); c = s.index('"high"', a); assert c < b; e = s.index(',', c)
        s = s[:c] + f'"high": {h + new}' + s[e:]; assert json.loads(s)['laser']['before'] == L['before']; open(LEVELS, 'w', encoding='utf8', newline='').write(s); print('written', len(s) // 1024, 'KB')
