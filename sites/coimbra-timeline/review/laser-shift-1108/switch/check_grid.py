"""The laser's grids with their beginning moved, on the copy made by apply.mjs --to=FOLDER. Needs numpy only. From the project root:
   python sites/coimbra-timeline/review/laser-shift-1108/switch/check_grid.py FOLDER
Old and new readers over the same grids; nothing is written outside FOLDER."""
import importlib, json, subprocess, sys, types
from pathlib import Path
import numpy as np
ROOT, COPY = Path.cwd(), Path(sys.argv[1]).resolve()
OWN = 'sites/coimbra-timeline/data-in'
NAMES = ['lidar_tiles', 'lidar_grid', 'lidar_roof_points', 'lidar_extract']


def load(folder):
    for n in NAMES + ['lazrs', 'pyproj']: sys.modules.pop(n, None)
    if folder == ROOT:  # the present code asks for both libraries at once, for reading the points only
        t = types.ModuleType('pyproj'); t.Transformer = type('T', (), dict(from_crs=staticmethod(lambda *a, **k: types.SimpleNamespace(transform=lambda *p: (0, 0)))))
        sys.modules['pyproj'], sys.modules['lazrs'] = t, types.ModuleType('lazrs')
    sys.path.insert(0, str(folder / OWN))
    tiles = importlib.import_module('lidar_tiles'); tiles.APP, tiles.CACHE = ROOT, ROOT / 'node_modules/.cache/coimbra-lidar'
    out = {n: importlib.import_module(n) for n in NAMES[1:]}; sys.path.pop(0)
    assert Path(out['lidar_extract'].__file__).is_relative_to(folder)
    return out


town = json.loads(__import__('gzip').decompress((ROOT / 'public/today/town.json.gz').read_bytes()))
(COPY / 'check-courts.mjs').write_text((COPY / 'sites/coimbra-timeline/review/check-courts.mjs').read_text(encoding='utf8').replace('../../../', ROOT.as_uri() + '/'), encoding='utf8')
courts = json.loads(subprocess.check_output(['node', '--experimental-strip-types', '--no-warnings', str(COPY / 'check-courts.mjs'), '--json']))
res = {}
SHIFT = COPY / OWN / 'lidar-shift.json'; true = SHIFT.read_text()
# 'zero': the new readers with no shift, as after the points are read anew: they must answer as the old ones to the last number
for name, folder in [('old', ROOT), ('zero', COPY), ('new', COPY)]:
    SHIFT.write_text('[0, 0]' if name == 'zero' else true)
    m = load(folder); g, e, rp = m['lidar_grid'], m['lidar_extract'], m['lidar_roof_points']
    (COPY / name).mkdir(exist_ok=True); layers = g.grids(); print(name, 'начало', g.WEST, g.NORTH)
    e.CACHE = COPY / name; e.yard_hints(layers); roofs = e.buildings(layers, town, courts); trees = e.crowns(layers)
    # the metre grid against the separate points of the same roofs: the two are read by different code
    cloud = rp.RoofCloud(); off = []
    for h in [h for h in town['houses'] if 'outline' in h][::40]:
        i, j = e.cells(h['outline'], .8)
        if len(i) < 20: continue
        o = np.array(h['outline']); p = cloud.window([*(o.min(0) - 2), *(o.max(0) + 2)])
        if not len(p): continue
        c = np.floor(p[:, 0] - g.WEST).astype(int) + g.WIDTH * np.floor(p[:, 1] - g.NORTH).astype(int); high = {}
        for k, v in zip(c, p[:, 2]): high[k] = max(v, high.get(k, 0))
        off += [abs(high.get(a * g.WIDTH + b, 0) - layers['roof'][a, b] * .01) for a, b in zip(i, j)]
    res[name] = dict(roofs={r[0]: r for r in roofs}, trees={(t[0], t[1]): t[2] for t in trees}, yards=np.fromfile(COPY / name / 'yards.bin', 'i1'))
    print('  крыш', len(roofs), 'деревьев', len(trees), '· сетка против точек: клеток', len(off), 'хуже 2 см:', int((np.array(off) > .02).sum()))
z = res.pop('zero'); print('без сдвига новое чтение равно старому:', all((res['old'][k] == z[k]).all() if k == 'yards' else res['old'][k] == z[k] for k in z))
note = COPY / 'noted'; note.mkdir(exist_ok=True); (note / 'origin.json').write_text('[0, 0]'); print('сетки с пометкой origin.json второй раз не сдвигаются:', tuple(g.origin(note)) == (0, 0) and tuple(g.origin(COPY)) == (.595, -.514))
say = lambda d: f'медиана {np.median(d):.2f}, 90 % {np.percentile(d, 90):.2f}, больше 0,5 м: {int((d > .5).sum())} из {len(d)}'
a, b = res['old'], res['new']; both = [s for s in a['roofs'] if s in b['roofs']]
low = {h['seed'] for h in town['houses'] if 'outline' in h and -400 <= np.mean([p[0] for p in h['outline']]) < -200 and -200 <= np.mean([p[1] for p in h['outline']]) < 0}
for what, use in [('весь город', both), ('Нижний город, x −400…−200, z −200…0', [s for s in both if s in low])]:
    for k, n in [(3, 'низ крыши'), (4, 'середина'), (5, 'верх')]: print(what, '·', n + ':', say(np.array([abs(a['roofs'][s][k] - b['roofs'][s][k]) for s in use])))
t = [k for k in a['trees'] if k in b['trees']]; print('деревья:', say(np.array([abs(a['trees'][k] - b['trees'][k]) / 10 for k in t])), '· только прежде', len(a['trees']) - len(t), '· только теперь', len(b['trees']) - len(t))
print('дворы: изменилось клеток %.1f %%' % (100 * (a['yards'] != b['yards']).mean()))
