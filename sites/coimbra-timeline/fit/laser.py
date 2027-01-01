# Today's bare ground round the town and in the wing to Portela, on a coarse grid, for scripts/oldLand.mjs (scripts/old/levels.json, `laser`).
#   python -I laser.py show|write [cell] [sigma]      reads library/unknown/archives/dgt-lidar-2024/z15.zip (1.8 m a point); `write` puts the grid into levels.json, nothing else of it is touched
# Source: Direção-Geral do Território, LiDAR of Portugal, bare ground, 2024, through Mapterhorn (CC BY 4.0). Half a minute. The archive ends at z 2430: laser_south.py goes on from there,
# and is to be run again after `write`, which leaves its rows and `before` out.
import sys, os, io, json, gzip, base64, math, zipfile, re, numpy as np
from PIL import Image
sys.stdout.reconfigure(encoding='utf8'); HERE = os.path.dirname(os.path.abspath(__file__)); APP = HERE + '/../../..'
F = (-8.4257, 40.2091); la = math.radians(F[1]); M = ((F[0] + 180) / 360, (1 - math.log(math.tan(la) + 1 / math.cos(la)) / math.pi) / 2); W = 40075016.7 * math.cos(la); N = 2 ** 15
# the grid: from the old one's corner on, so its points stay where they are
X0, Z0, X1, Z1 = -1716, -2232, 2724, 2412
def tiles(path=APP + '/library/unknown/archives/dgt-lidar-2024/z15.zip'):
    z = zipfile.ZipFile(path); ks = {tuple(map(int, re.findall(r'\d+', n)[-2:])): n for n in z.namelist() if n.endswith('.webp')}
    I = min(k[0] for k in ks); J = min(k[1] for k in ks); w = max(k[0] for k in ks) - I + 1; h = max(k[1] for k in ks) - J + 1; A = np.full((h * 512, w * 512), np.nan, np.float32)
    for (i, j), n in ks.items():
        a = np.asarray(Image.open(io.BytesIO(z.read(n))).convert('RGB')).astype(np.float32); A[(j - J) * 512:(j - J + 1) * 512, (i - I) * 512:(i - I + 1) * 512] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    return A, I, J
A, I, J = tiles()
def at(x, z):
    u = ((M[0] + np.asarray(x) / W) * N - I) * 512 - .5; v = ((M[1] + np.asarray(z) / W) * N - J) * 512 - .5
    u = np.clip(u, 0, A.shape[1] - 1.001); v = np.clip(v, 0, A.shape[0] - 1.001); i = np.floor(u).astype(int); j = np.floor(v).astype(int); a = u - i; b = v - j
    return (A[j, i] * (1 - a) + A[j, i + 1] * a) * (1 - b) + (A[j + 1, i] * (1 - a) + A[j + 1, i + 1] * a) * b
# One place of some 200 m is cut out of the survey and filled with a level sheet at 113.12 m (a hole of up to 50 m in the slope). There the relief of 30 m is taken
# (the tiles of Terrarium that land.mjs keeps), moved so that it meets the laser all round the rim.
CUT = (1860, -1290, 2180, -930, 113.12)
def terrain(x, z, C=APP + '/node_modules/.cache/coimbra-land/'):
    T = 2 ** 14; u = (M[0] + x / W) * T * 256 - .5; v = (M[1] + z / W) * T * 256 - .5; i0, i1 = int(u.min()) // 256, int(u.max() + 1) // 256; j0, j1 = int(v.min()) // 256, int(v.max() + 1) // 256; B = np.zeros(((j1 - j0 + 1) * 256, (i1 - i0 + 1) * 256))
    for i in range(i0, i1 + 1):
        for j in range(j0, j1 + 1):
            a = np.asarray(Image.open(f'{C}h-14-{i}-{j}.png').convert('RGB')).astype(float); B[(j - j0) * 256:(j - j0 + 1) * 256, (i - i0) * 256:(i - i0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    u = u - i0 * 256; v = v - j0 * 256; i = np.floor(u).astype(int); j = np.floor(v).astype(int); a = u - i; b = v - j
    return (B[j, i] * (1 - a) + B[j, i + 1] * a) * (1 - b) + (B[j + 1, i] * (1 - a) + B[j + 1, i + 1] * a) * b
def filled(H, XX, ZZ):
    x0, z0, x1, z1, h = CUT; box = (XX > x0) & (XX < x1) & (ZZ > z0) & (ZZ < z1); hole = box & (np.abs(H - h) < .06)
    for _ in range(4): g = hole.copy(); g[1:] |= hole[:-1]; g[:-1] |= hole[1:]; g[:, 1:] |= hole[:, :-1]; g[:, :-1] |= hole[:, 1:]; hole = g & box  # (its slanting rim too)
    r = np.nonzero(box.any(1))[0]; c = np.nonzero(box.any(0))[0]; s = np.ix_(r, c); T = terrain(XX[s], ZZ[s]); k = hole[s]; D = np.where(k, 0, H[s] - T); D[k] = D[~k].mean(); J_, I_ = np.indices(k.shape)
    for go in range(1500):
        for odd in (0, 1):
            m = k & ((J_ + I_) % 2 == odd); P = np.pad(D, 1, mode='edge'); D[m] += 1.93 * ((P[:-2, 1:-1] + P[2:, 1:-1] + P[1:-1, :-2] + P[1:-1, 2:]) / 4 - D)[m]
    H = H.copy(); q = H[s]; q[k] = (T + D)[k]; H[s] = q; print('the hole filled:', int(k.sum()) * 4, 'm2, heights', round(float(q[k].min()), 1), 'to', round(float(q[k].max()), 1)); return H
def soft(H, s, f):
    r = int(3 * s / f + 1); k = np.exp(-(np.arange(-r, r + 1) * f) ** 2 / 2 / s ** 2); k /= k.sum(); P = np.pad(H, r, mode='edge')
    P = np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 0, P); return np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 1, P)
if __name__ == '__main__':
    cell = int(sys.argv[2]) if len(sys.argv) > 2 else 12; sg = float(sys.argv[3]) if len(sys.argv) > 3 else 5; f = 2.0
    print('tiles', A.shape, 'west', round((I / N - M[0]) * W), 'east', round((I + A.shape[1] / 512) / N * W - M[0] * W), 'north', round((J / N - M[1]) * W), 'south', round((J + A.shape[0] / 512) / N * W - M[1] * W), 'holes', int(np.isnan(A).sum()))
    X = np.arange(X0 - 60, X1 + 60, f); Z = np.arange(Z0 - 60, Z1 + 60, f); XX, ZZ = np.meshgrid(X, Z); G = soft(filled(at(XX, ZZ), XX, ZZ), sg, f); n = int(cell / f); o = int(60 / f); w = (X1 - X0) // cell + 1; h = (Z1 - Z0) // cell + 1; g = G[o:o + n * h:n, o:o + n * w:n][:h, :w]
    q = np.round(g * 10).astype(int); d = q.copy(); d[:, 1:] -= q[:, :-1]; d[1:, 0] -= q[:-1, 0]; planes = np.frombuffer(d.astype('<i2').tobytes(), 'u1').reshape(-1, 2).T.tobytes(); z = base64.b64encode(gzip.compress(planes, 9, mtime=0)).decode()
    print('grid', w, 'x', h, 'in base64', len(z) // 1024, 'KB')
    path = APP + '/scripts/old/levels.json'; s = open(path, encoding='utf8', newline='').read(); old = json.loads(s)['laser']
    b = gzip.decompress(base64.b64decode(old['heights'])); k = old['wide'] * old['high']; e = (np.frombuffer(b[:k], 'u1').astype(int) | np.frombuffer(b[k:], 'u1').astype(int) << 8); e = np.where(e > 32767, e - 65536, e).reshape(old['high'], old['wide']); e[:, 0] = np.cumsum(e[:, 0]); e = np.cumsum(e, 1)
    i = (old['x'] - X0) // cell; j = (old['z'] - Z0) // cell; m = q[j:j + old['high'], i:i + old['wide']]; print('against the grid of before, tenths of a metre: most', int(np.abs(m - e[:m.shape[0], :m.shape[1]]).max()), 'points that differ', int((m != e[:m.shape[0], :m.shape[1]]).sum()))
    if len(sys.argv) > 1 and sys.argv[1] == 'write':
        assert s.count(old['heights']) == 1; head = s.index('"laser"'); a = s.index('{', head); c = a + json.JSONDecoder().raw_decode(s[a:])[1]
        s = s[:a] + json.dumps({'x': X0, 'z': Z0, 'cell': cell, 'wide': w, 'high': h, 'rim': [14, 5, 5, 5], 'heights': z}) + s[c:]; json.loads(s); open(path, 'w', encoding='utf8', newline='').write(s); print('written', len(s) // 1024, 'KB')
