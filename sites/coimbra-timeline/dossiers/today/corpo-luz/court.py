"""Reproduce the 5704 courtyard survey from the two densities of DGT July 2024.
Run from the repository root, see court.md. No network calls.
"""
from pathlib import Path
import sys
import lazrs
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / 'data-in'))
from lidar_tiles import DTYPE, chunks, files, read, world

TILE = (-26, 60)
# Hierarchy node 105 has four children (420–423). The scene only uses
# the overview. Read the corresponding leaf records separately.
LEAVES = [(35165, 204846), (36888, 211401), (37951, 234366), (38478, 226149)]
SIX = np.array([[-302.858, -100.118, 38.15], [-301.804, -98.407, 34.17],
                [-301.893, -98.246, 37.08], [-302.022, -97.875, 33.32],
                [-301.900, -97.394, 37.53], [-301.890, -97.203, 34.80]])


def local(p, radius=17):
    p = p[(p['cls'] == 6) & (abs(p['x'] + 2521127) < 100*radius)
          & (abs(p['y'] - 6019133) < 100*radius)]
    x, z = world(p['x'] / 100, p['y'] / 100)
    return np.column_stack((x, z, p['h'] / 100))


def survey(block, radius=17):
    name, overview = read(TILE)
    if name != 'LO-174361-07-2024_v01.laz' or len(block) != sum(b for _, b in LEAVES):
        raise ValueError('Expected DGT July 2024, bytes 39478563–40355324')
    vlr, _, _ = chunks(files(TILE)[1].read_bytes(), TILE)
    p = np.empty(sum(n for n, _ in LEAVES), dtype=DTYPE)
    lazrs.decompress_points_with_chunk_table(block, vlr, p.view('u1'), LEAVES)
    return local(overview, radius), local(p, radius)


def fit(tag, mask):
    # Only the added points are used in each fit. Coordinates relative to (-302, -98).
    design = np.column_stack((x + 302, z + 98, np.ones_like(y)))
    keep = mask
    for _ in range(6):
        coef = np.linalg.lstsq(design[keep], y[keep], rcond=None)[0]
        error = abs(y - design @ coef)
        keep = mask & (error < max(.12, 2.7 * np.median(error[mask])))
    pred = (SIX[:, 0] + 302) * coef[0] + (SIX[:, 1] + 98) * coef[1] + coef[2]
    print(tag, keep.sum(), '/', mask.sum(), coef.round(4),
          'p90', round(np.quantile(error[keep], .9), 3), 'at 1–6', pred.round(3))


if __name__ == '__main__':
    base, extra = survey(Path(sys.argv[1]).read_bytes())
    x, z, y = extra.T
    west = x < -302.7 + (.9 / 8.6) * (z + 95.1)
    north = z < -100.1 - (x + 303.1) * 1.4 / 11.8
    fit('4716 N', west & (x > -310) & (z < -98.06) & (z > -101) & (y > 34) & (y < 36))
    fit('4716 S', west & (x > -303.95) & (z > -98.06) & (z < -95.1) & (y > 32) & (y < 33.4))
    fit('4716 W step', west & (x > -306.2) & (x <= -303.95) & (z > -98.06)
        & (z < -95.1) & (y > 33.2) & (y < 34.3))
    fit('4221', north & (x > -303.5) & (x < -299) & (z > -107.5) & (y > 39.8) & (y < 42.1))
    fit('38 m', (north | west) & (x > -305) & (x < -302.95) & (z > -107.5)
        & (z < -99) & (y > 37.6) & (y < 38.4))
    fit('south, both sides', (z > -97.9) & (z < -95.1) & (x > -304)
        & (x < -301.7) & (y > 32) & (y < 33.4))
    for cx, cz, cy in SIX:
        assert np.min(np.linalg.norm(base - [cx, cz, cy], axis=1)) < .001
        dist = np.hypot(x - cx, z - cz)
        print(cy, 'closest extra point', round(dist.min(), 3), extra[dist.argmin()].round(3))
    # Keep full precision during the fit. Round as in the first 19-point comparison.
    rows = np.vstack([np.column_stack((p, np.full(len(p), k))) for k, p in enumerate((base, extra))])
    xx, zz = rows[:, :2].T
    np.savetxt(sys.argv[2], rows[(xx > -307) & (xx < -299) & (zz > -104) & (zz < -94)], fmt='%.3f')
