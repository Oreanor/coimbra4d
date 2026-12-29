"""One-metre evidence grid in metres east and south of the forum.
The LiDAR points and full raster stay in the local build cache.
"""
import json
import numpy as np
from lidar_tiles import CACHE, TILES, read, world

WEST, NORTH, WIDTH, HEIGHT = -2200, -3000, 5200, 6200
LAYERS = ('roof', 'ground', 'low', 'canopy', 'index')


def grids(mode='r'):
    return {key: np.memmap(CACHE / (key + '.bin'), mode=mode, shape=(HEIGHT, WIDTH),
                           dtype='<u2' if key != 'index' else 'i1') for key in LAYERS}


def build():
    grid = grids('w+')
    grid['index'][:] = -128
    sources = []
    for tile in TILES:
        name, points = read(tile)
        n = len(points)
        if not (np.abs(points['x'] * .01 - (tile[0]*1000+500)) <= 501).all() or not (
                np.abs(points['y'] * .01 - (tile[1]*1000+500)) <= 501).all():
            raise ValueError(f'Coordinates outside {name}')
        print(name, n, flush=True)
        sources.append([name, n])
        # Do not fill missing cells with zero elevations or surface points
        # of a different class. The city is above sea level.
        for start in range(0, n, 500000):
            p = points[start:start+500000]
            x, z = world(p['x'] * .01, p['y'] * .01)
            i = np.floor(x).astype('i4') - WEST
            j = np.floor(z).astype('i4') - NORTH
            valid = (i >= 0) & (j >= 0) & (i < WIDTH) & (j < HEIGHT) & (p['h'] > 0) & (p['h'] < 40000)
            k = j * WIDTH + i
            c = p['cls']
            for key, mask in [('roof', c == 6), ('ground', c == 2),
                              ('low', (c == 3) | (c == 4)), ('canopy', c == 5)]:
                keep = valid & mask
                np.maximum.at(grid[key].reshape(-1), k[keep], p['h'][keep].astype('u2'))
            # Red and near-infrared recorded with the survey. Only a
            # conservative hint for low vegetation, never a tree detector.
            r, ir = p['red'].astype('f4'), p['nir'].astype('f4')
            keep = valid & ((c == 2) | (c == 3)) & (r + ir >= 65) & (ir > 0) & (r > 0)
            index = np.round(100 * (ir[keep] - r[keep]) / (ir[keep] + r[keep]))
            np.maximum.at(grid['index'].reshape(-1), k[keep], index.astype('i1'))
        del points, p
    for layer in grid.values():
        layer.flush()
    (CACHE / 'sources.json').write_text(json.dumps(sources))
    print(sum(n for name, n in sources), 'points')


if __name__ == '__main__':
    build()
