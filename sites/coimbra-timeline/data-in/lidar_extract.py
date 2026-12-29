"""Reduce the classified DGT cloud to the records needed at build time."""
import gzip
import json
import subprocess
import warnings
import numpy as np
from lidar_grid import grids, WEST, NORTH, WIDTH, HEIGHT
from lidar_tiles import APP, CACHE

DATA = APP / 'data'
SOURCE = 'Fonte: Direção-Geral do Território (DGT), LiDAR Portugal continental 2024, Portugal 3D, CC BY 4.0. Derived in sites/coimbra-timeline/data-in/lidar_extract.py. Footprints © OpenStreetMap contributors (ODbL).'


def read(path):
    with gzip.open(path) as f:
        return json.load(f)


def save(path, data):
    raw = json.dumps(data, separators=(',', ':'), ensure_ascii=False).encode()
    path.write_bytes(gzip.compress(raw, compresslevel=9, mtime=0))


def cells(ring, margin=.8, holes=()):
    """Centres safely within the ring. Exclude all known inner outlines."""
    west, north = np.floor(np.min(ring, axis=0)).astype(int)
    east, south = np.ceil(np.max(ring, axis=0)).astype(int)
    z, x = np.mgrid[north:south, west:east].reshape(2, -1) + .5
    ok = (x >= WEST) & (x < WEST + WIDTH) & (z >= NORTH) & (z < NORTH + HEIGHT)
    for r in [ring, *holes]:
        inside = np.zeros(len(x), bool)
        a, b = r[-1]
        for u, v in r:
            if b != v:
                inside ^= ((b > z) != (v > z)) & (x < a + (z-b)*(u-a)/(v-b))
            dx, dz = u-a, v-b
            t = np.clip(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz or 1), 0, 1)
            ok &= (x-a-t*dx)**2 + (z-b-t*dz)**2 >= margin*margin
            a, b = u, v
        ok &= inside if r is ring else ~inside
    return np.floor(z[ok]).astype(int) - NORTH, np.floor(x[ok]).astype(int) - WEST


def courtyard(grid, c):
    pos = cells(c['ring'], .65)
    a, b, d, e = (grid[k][pos] for k in ['roof', 'ground', 'low', 'canopy'])
    frac = lambda a: round(100 * np.count_nonzero(a) / max(len(a), 1))
    med = lambda a: round(float(np.median(a[a>0])) / 100, 1) if a.any() else None
    return dict(seed=c['seed'], relation=c['relation'], open=c['open'], x=c['x'], z=c['z'],
                area=round(c['area']), n=len(a), roof=frac(a), ground=frac(b), plants=frac(d),
                canopy=frac(e), r=med(a), g=med(b), top=med(e))


def buildings(grid, town, candidates):
    reviewed = {o['seed'] for o in json.loads((DATA / 'courts.json').read_text(encoding='utf8'))['houses']}
    holes = {}
    for c in candidates:
        holes.setdefault(c['seed'], []).append(c['ring'])
    records, checks = [], []
    for h in town['houses']:
        if 'outline' not in h:
            continue
        i, j = cells(h['outline'], .8, holes.get(h['seed'], ()))
        # Every fifth cell is held out of the fit for the geometry check.
        test = (i + 2*j) % 5 == 0
        z = grid['roof'][i, j]
        use = (z > 0) & ~test
        count, total = int(use.sum()), int((~test).sum())
        if count < 10 or count < .65 * total:
            continue
        a, m, b = np.percentile(z[use], [8, 50, 92]) / 100
        if b - a > 9:
            if h['seed'] not in reviewed:
                continue
            # A large reviewed complex may include a tower or a low annex.
            # Use only the central mass of its roof elevations in that case.
            a, b = np.percentile(z[use], [25, 75]) / 100
            if b - a > 8:
                continue
        records.append([h['seed'], count, round(100*count/total), round(float(a), 1),
                        round(float(m), 1), round(float(b), 1)])
        take = np.flatnonzero(test & (z > 0))
        if len(take) > 20:
            take = take[np.linspace(0, len(take)-1, 20).astype(int)]
        if len(take):
            checks.append([h['seed'], np.stack([j[take]+WEST+.5, i[take]+NORTH+.5, z[take]*.01], axis=-1).round(2).tolist()])
    save(CACHE / 'checks.json.gz', checks)
    return records


def yard_hints(grid):
    """Align the evidence to the 1 m cells of scripts/town/trace/yard-cover.mjs."""
    box = np.s_[-1850-NORTH:1850-NORTH, -1850-WEST:1850-WEST]
    index = grid['index'][box]
    out = np.zeros(index.shape, dtype='i1')
    soil, low = grid['ground'][box] > 0, grid['low'][box] > 0
    out[(index > -128) & (index <= 7) & soil & ~low] = -1
    out[(index >= 28) & (soil | low)] = 1
    # A canopy or building hides the ground in a top-down photograph.
    out[(grid['canopy'][box] > 0) | (grid['roof'][box] > 0)] = 2
    out.tofile(CACHE / 'yards.bin')


def crowns(grid):
    # Look up the photographed crown centre before the street fitter moves
    # its stem. Only scale a tree with both class 5 and nearby class 2 returns.
    trees = []
    for name in ['crowns', 'crowns-wing']:
        trees.extend(read(DATA / (name + '.json.gz'))['at'])
    courts = json.loads((DATA / 'courts.json').read_text(encoding='utf8'))['houses']
    for h in courts:
        for crown in h.get('crowns', []):
            trees.extend(round(m * 10) for m in crown)
    trees = np.array(trees).reshape(-1, 3)
    out = []
    dz, dx = np.mgrid[-5:6, -5:6].reshape(2, 1, -1)
    for start in range(0, len(trees), 4096):
        x, z, r = (trees[start:start+4096] / 10).T
        ok = (x > WEST+6) & (x < WEST+WIDTH-6) & (z > NORTH+6) & (z < NORTH+HEIGHT-6)
        i, j = np.floor(z[ok]).astype(int)[:, None] + dz, np.floor(x[ok]).astype(int)[:, None] + dx
        dist = (j+.5-x[ok, None])**2 + (i+.5-z[ok, None])**2
        ground = grid['ground'][i-NORTH, j-WEST]
        top = grid['canopy'][i-NORTH, j-WEST]
        under = (ground > 0) & (dist <= 25)
        within = dist <= np.clip(r[ok, None], 1.65, 3.5)**2
        tall = (top > 0) & within
        with warnings.catch_warnings():
            warnings.filterwarnings('ignore', 'All-NaN slice encountered')
            lo, mid, hi = np.nanpercentile(np.where(under, ground, np.nan), [20, 50, 80], axis=1)
            peak = np.nanpercentile(np.where(tall, top, np.nan), 90, axis=1)
        height = (peak-mid) * .01
        keep = ((tall.sum(1) >= np.maximum(3, within.sum(1)*.25)) & (under.sum(1) >= 5)
                & (hi-lo < 350) & (height >= 2.75) & (height <= 35))
        out.extend(np.rint(10*np.stack([x[ok][keep], z[ok][keep], height[keep]], axis=1)).astype(int).tolist())
    return out


if __name__ == '__main__':
    town = read(APP / 'public/today/town.json.gz')
    candidates = json.loads(subprocess.check_output(
        ['node', '--experimental-strip-types', 'sites/coimbra-timeline/review/check-courts.mjs', '--json'], cwd=APP))
    grid = grids()
    yard_hints(grid)
    survey = [courtyard(grid, c) for c in candidates]
    (CACHE / 'courts.json').write_text(json.dumps(survey, indent=1))
    roofs = buildings(grid, town, candidates)
    trees = crowns(grid)
    sources = json.loads((CACHE / 'sources.json').read_text())
    print(len(roofs), 'roof samples,', len(trees), 'crown heights,', len(survey), 'inner rings')
    save(DATA / 'lidar.json.gz', dict(source=SOURCE, tiles=sources, roofs=roofs, trees=trees))
