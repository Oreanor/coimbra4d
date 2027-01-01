// The readers of the laser's grids, carried over to the new beginning of the count: the cells stay, WEST and NORTH move. Used by apply.mjs. Each text stands exactly once.
// In Python WEST and NORTH become fractions, so a reader forgotten here stops with an error over its index and does not answer wrongly.
const D = 'sites/coimbra-timeline/data-in/', R = 'sites/coimbra-timeline/review/';
export const GRID = {
  [D + 'lidar_tiles.py']: [
    ['import lazrs\nimport numpy as np\nfrom pyproj import Transformer\n', 'from functools import cache\nimport numpy as np\n'],
    ["MIDDLE = Transformer.from_crs(4326, 3857, always_xy=True).transform(*FORUM)\n", ''],
    ["PROJECT = Transformer.from_crs(3763, 3857, always_xy=True)\n", `# The survey lies .595 m west and .514 m south of the plots: 2413 party walls (tickets 1095, 1108). Metres east and south.
SHIFT = tuple(json.loads(Path(__file__).with_name('lidar-shift.json').read_text()))


@cache
def projection():
    # Only for reading the points anew: the grids and the saved roof points need neither pyproj nor lazrs.
    from pyproj import Transformer
    return (Transformer.from_crs(3763, 3857, always_xy=True),
            Transformer.from_crs(4326, 3857, always_xy=True).transform(*FORUM))
`],
    ['    a, b = PROJECT.transform(x, y)\n    return (a - MIDDLE[0]) * SCALE, (MIDDLE[1] - b) * SCALE', '    project, middle = projection()\n    a, b = project.transform(x, y)\n    return (a - middle[0]) * SCALE + SHIFT[0], (middle[1] - b) * SCALE + SHIFT[1]'],
    ["    vlr, tree = vlrs[b'laszip encoded']", "    import lazrs\n    vlr, tree = vlrs[b'laszip encoded']"],
    ['    lazrs.decompress_points', '    import lazrs\n    lazrs.decompress_points'],
  ],
  [D + 'lidar_grid.py']: [
    ['from lidar_tiles import CACHE, TILES, read, world\n\nWEST, NORTH, WIDTH, HEIGHT = -2200, -3000, 5200, 6200\n', `from lidar_tiles import CACHE, SHIFT, TILES, read, world

WIDTH, HEIGHT = 5200, 6200


def origin(folder):
    """Where the stored numbers begin, metres east and south. Points read before world() moved them carry
    no note and take the shift here; build() and index() leave a note of no shift. Never counted twice."""
    note = folder / 'origin.json'
    return tuple(json.loads(note.read_text())) if note.exists() else SHIFT


# Cell i, j (row, column) covers NORTH + i ... + 1 and WEST + j ... + 1. Fractions: take floor(x - WEST), never floor(x) - WEST.
WEST, NORTH = -2200 + origin(CACHE)[0], -3000 + origin(CACHE)[1]
`],
    ["    grid = grids('w+')\n", "    grid = grids('w+')\n    (CACHE / 'origin.json').write_text('[0, 0]')\n"],
    ["np.floor(x).astype('i4') - WEST", "np.floor(x).astype('i4') + 2200"],
    ["np.floor(z).astype('i4') - NORTH", "np.floor(z).astype('i4') + 3000"],
  ],
  [D + 'lidar_roof_points.py']: [
    ['from lidar_tiles import CACHE, TILES, files, read, world\n', 'from lidar_grid import origin\nfrom lidar_tiles import CACHE, TILES, files, read, world\n'],
    ['    FOLDER.mkdir(exist_ok=True)\n', "    FOLDER.mkdir(exist_ok=True)\n    (FOLDER / 'origin.json').write_text('[0, 0]')\n"],
    ['        self.bins = {}\n', '        self.bins = {}\n        self.origin = np.array([*origin(FOLDER), 0])\n'],
    ['        a,b,c,d = np.floor(np.asarray(bounds)/SIDE).astype(int)\n', '        # asked and answered in true places; the saved points keep their own numbers\n        bounds = np.asarray(bounds) - self.origin[[0,1,0,1]]\n        a,b,c,d = np.floor(bounds/SIDE).astype(int)\n'],
    ["(x<=east) & (z<=south)].astype('f8')", "(x<=east) & (z<=south)].astype('f8') + self.origin"],
  ],
  [D + 'lidar_planes.py']: [['    x,z = np.floor(points[:,:2]).astype(int).T\n    return (z-NORTH + 2*(x-WEST)) % 5 == 0', '    x,z = np.floor(points[:,:2]-[WEST,NORTH]).astype(int).T\n    return (z + 2*x) % 5 == 0']],
  [D + 'lidar_extract.py']: [
    ['    west, north = np.floor(np.min(ring, axis=0)).astype(int)\n    east, south = np.ceil(np.max(ring, axis=0)).astype(int)\n    z, x = np.mgrid[north:south, west:east].reshape(2, -1) + .5\n    ok = (x >= WEST) & (x < WEST + WIDTH) & (z >= NORTH) & (z < NORTH + HEIGHT)\n',
      '    west, north = np.floor(np.min(ring, axis=0) - [WEST, NORTH]).astype(int)\n    east, south = np.ceil(np.max(ring, axis=0) - [WEST, NORTH]).astype(int)\n    i, j = np.mgrid[north:south, west:east].reshape(2, -1)\n    z, x = i + NORTH + .5, j + WEST + .5\n    ok = (j >= 0) & (j < WIDTH) & (i >= 0) & (i < HEIGHT)\n'],
    ['    return np.floor(z[ok]).astype(int) - NORTH, np.floor(x[ok]).astype(int) - WEST', '    return i[ok], j[ok]'],
    ['    box = np.s_[-1850-NORTH:1850-NORTH, -1850-WEST:1850-WEST]\n', '    north, west = int(np.floor(-1849.5-NORTH)), int(np.floor(-1849.5-WEST))\n    box = np.s_[north:north+3700, west:west+3700]\n'],
    ['np.floor(z[ok]).astype(int)[:, None] + dz, np.floor(x[ok]).astype(int)[:, None] + dx', 'np.floor(z[ok]-NORTH).astype(int)[:, None] + dz, np.floor(x[ok]-WEST).astype(int)[:, None] + dx'],
    ['(j+.5-x[ok, None])**2 + (i+.5-z[ok, None])**2', '(j+WEST+.5-x[ok, None])**2 + (i+NORTH+.5-z[ok, None])**2'],
    ["grid['ground'][i-NORTH, j-WEST]", "grid['ground'][i, j]"], ["grid['canopy'][i-NORTH, j-WEST]", "grid['canopy'][i, j]"],
  ],
  [D + 'check_today.py']: [
    ['    if a < -2200 or c > 3000 or b < -3000 or d > len(roof)//10400 - 3000:\n', '    west, north = WEST % 1, NORTH % 1\n    a, b = math.floor(a-west), math.floor(b-north)\n    if a < WEST-west or c > WEST+5200 or b < NORTH-north or d > NORTH+len(roof)//10400:\n'],
    ['            if not inside(x+.5, z+.5, ring) or any(inside(x+.5, z+.5, r) for r in exclude):', '            if not inside(x+west+.5, z+north+.5, ring) or any(inside(x+west+.5, z+north+.5, r) for r in exclude):'],
    ["parts(root/'library/step5-osm-2026-12-26')", "parts(Path('library/unknown/data/step5-osm-2026-12-26'))"],
    ['2*((z+3000)*5200 + x+2200)', '2*(round(z+north-NORTH)*5200 + round(x+west-WEST))'],
  ],
  [D + 'flight_location.py']: [
    ['        mask = roof[z-NORTH:z-NORTH+200,x-WEST:x-WEST+200]>0\n', '        row,col = round(z-NORTH),round(x-WEST)\n        mask = roof[row:row+200,col:col+200]>0\n'],
    ['    cols,rows = np.floor(xyz).astype(int).T\n    level = layers[\'roof\'][rows-NORTH,cols-WEST]*.01', "    cols,rows = np.floor(xyz-[WEST,NORTH]).astype(int).T\n    level = layers['roof'][rows,cols]*.01"],
    ["    x,z = np.floor(camera[:2]).astype(int)\n    left,right = max(WEST,x-550), min(WEST+layers['roof'].shape[1],x+550)\n    top,bottom = max(NORTH,z-550), min(NORTH+layers['roof'].shape[0],z+550)\n    if not (left<=x<right and top<=z<bottom):",
      "    col,row = np.floor(camera[:2]-[WEST,NORTH]).astype(int)\n    i,k = max(0,col-550), min(layers['roof'].shape[1],col+550)\n    j,l = max(0,row-550), min(layers['roof'].shape[0],row+550)\n    left,top = WEST+i, NORTH+j\n    if not (i<=col<k and j<=row<l):"],
    ['    window = np.s_[top-NORTH:bottom-NORTH,left-WEST:right-WEST]\n', '    window = np.s_[j:l,i:k]\n'],
  ],
  [D + 'centre_flights.py']: [['int(np.floor(x))-WEST, int(np.floor(z))-NORTH', 'int(np.floor(x-WEST)), int(np.floor(z-NORTH))']],
  [D + 'reverse_flights.py']: [
    ['    x, z = np.floor(ray[:, :2]).astype(int).T\n', '    x, z = np.floor(ray[:, :2]-[WEST, NORTH]).astype(int).T\n'], ['layers[k][z-NORTH, x-WEST]', 'layers[k][z, x]'],
    ['        x, z = np.floor(centre).astype(int)\n', '        x, z = np.floor(centre-[WEST, NORTH]).astype(int)\n'], ["layers['roof'][z-NORTH, x-WEST]", "layers['roof'][z, x]"],
  ],
  [D + 'oblique.py']: [['        x,z=np.floor(xz).astype(int).T\n        return layers[key][z-NORTH,x-WEST]*.01', '        x,z=np.floor(xz-[WEST,NORTH]).astype(int).T\n        return layers[key][z,x]*.01']],
  [D + 'test_lidar_volumes.py']: [['(Z-NORTH+2*(X-WEST))%5', '(Z+3000+2*(X+2200))%5'], ['courts(POLY,Z-NORTH,X-WEST,', 'courts(POLY,Z+3000,X+2200,'], ['from lidar_volumes import volumes, courts, WEST, NORTH', 'from lidar_volumes import volumes, courts']],
  'sites/coimbra-timeline/fit/laser_south.py': [
    ["new = (Z1 - L['z']) // C + 1 - h;", "new = int((Z1 - L['z']) // C) + 1 - h;"],
    ['[z0 - over * C - 60 + 3000:6200]', '[round(z0 - over * C - 60 - NORTH):6200]'], ["I = L['x'] + 2200 + np.arange(w) * C", "I = round(L['x'] - WEST) + np.arange(w) * C"],
  ],
  'scripts/town/houseChecks.mjs': [
    ['const WIDE = 5200, DEEP = 6200, WEST = 2200, NORTH = 3000;\n', ''], ["import { outlineSeed } from './plots.mjs';\n", "import { DEEP, NORTH, WEST, WIDE } from './laserGrid.mjs';\nimport { outlineSeed } from './plots.mjs';\n"],
    ['  for (let i = Math.floor(x0); i + 0.5 < x1; i++) for (let j = Math.floor(z0); j + 0.5 < z1; j++) {\n    const x = i + 0.5, z = j + 0.5;\n', '  // (the cells of the laser, counted as there)\n  for (let i = Math.floor(x0 - WEST); i + WEST + 0.5 < x1; i++) for (let j = Math.floor(z0 - NORTH); j + NORTH + 0.5 < z1; j++) {\n    const x = i + WEST + 0.5, z = j + NORTH + 0.5;\n'],
    ['    const I = i + WEST, J = j + NORTH, there = heights() && I >= 0 && J >= 0 && I < WIDE && J < DEEP;\n', '    const there = heights() && i >= 0 && j >= 0 && i < WIDE && j < DEEP;\n'], ['2 * (J * WIDE + I)', '2 * (j * WIDE + i)'],
    ['    const i1 = Math.floor(Math.max(x, u, p)), j1 = Math.floor(Math.max(z, w, t));\n    for (let i = Math.floor(Math.min(x, u, p)) - 1; i <= i1; i++) for (let j = Math.floor(Math.min(z, w, t)) - 1; j <= j1; j++) {', '    const i1 = Math.floor(Math.max(x, u, p) - WEST), j1 = Math.floor(Math.max(z, w, t) - NORTH);\n    for (let i = Math.floor(Math.min(x, u, p) - WEST) - 1; i <= i1; i++) for (let j = Math.floor(Math.min(z, w, t) - NORTH) - 1; j <= j1; j++) {'],
  ],
  // three tests that held the heights from before the roofs moved; how close they must come stays as it was
  'tests/cmc.test.ts': [
    ["import { buildHouse } from '../lib/town/houses.ts';", "import { buildHouse, surveyedPlot } from '../lib/town/houses.ts';"],
    ['  const h=selected.find(h=>h.seed===460472677)!;\n  const caps=h', '  const h=surveyedPlot(selected.find(h=>h.seed===460472677)!,2026); // as it is built, its roof moved with the laser\n  const caps=h'],
  ],
  'tests/moreira.test.ts': [['[[10.05,2.6,87.65],[10.05,1.2,87.07],[11.75,1.6,86.46],[10.05,.1,85.64],[10.05,5,88.35]]', '[[10.05,2.6,87.65],[10.05,1.2,87.07],[11.75,1.6,86.81],[10.05,.1,85.98],[10.05,5,88.68]]']],
  'tests/volumes.test.ts': [
    ["import { roofHeight } from '../lib/town/roofPlanes.ts';\n", "import { roofHeight } from '../lib/town/roofPlanes.ts';\nimport { told } from '../lib/town/laserShift.ts';\n"],
    ['          const { eaves, ridge, caps: features } = owners[0];\n', '          const { eaves, ridge, caps: features } = owners[0];\n          // the record tells eaves and ridge as they were before the planes moved with the laser (lib/town/laserShift.ts)\n          const rise = owners[0].planes?.map(p => p[2]-told(p)) ?? [0], low = eaves+Math.min(...rise), high = ridge+Math.max(...rise);\n'],
    ['p.getY(j)>=eaves-.01 && p.getY(j)<=ridge+.01', 'p.getY(j)>=low-.01 && p.getY(j)<=high+.01'],
  ],
  // the map's extracts have moved to the library since, and lidar_extract.py asks this script for the courtyards
  [R + 'check-courts.mjs']: [["for (const name of ['today26-osm-2026-12-25', 'step5-osm-2026-12-26']) {\n  const dir = 'sites/coimbra-timeline/library/' + name + '/';", "for (const dir of ['library/unknown/data/today26-osm-2026-12-25/', 'library/coimbra/data/today26-osm-2026-12-25/', 'library/unknown/data/step5-osm-2026-12-26/']) {"]],
  [R + 'check-roof-lidar.mjs']: [
    ["import {outlineSeed} from '../../../scripts/town/plots.mjs';\n", "import {outlineSeed} from '../../../scripts/town/plots.mjs';\nimport {WEST,NORTH,laserCell} from '../../../scripts/town/laserGrid.mjs';\n"],
    ['for(let x=Math.floor(Math.min(...xs))+.5;x<Math.max(...xs);x++)for(let z=Math.floor(Math.min(...zs))+.5;', 'for(let x=Math.floor(Math.min(...xs)-WEST)+WEST+.5;x<Math.max(...xs);x++)for(let z=Math.floor(Math.min(...zs)-NORTH)+NORTH+.5;'],
    ['2*((Math.floor(z)+3000)*5200+Math.floor(x)+2200)', '2*laserCell(x,z)'],
  ],
  [R + 'roof-fit/top.mjs']: [['2*((Math.floor(z)+3000)*5200+Math.floor(x)+2200)', '2*laserCell(x,z)']],
  // (these two took the shift by hand)
  [R + 'roof-fit/walls.mjs']: [['(Math.round(z)+3000)*W+Math.round(x)+2200', 'laserCell(x,z)'], ['const X=x+u[0]*s+v[0]*d-.6,Z=z+u[1]*s+v[1]*d+.5;', 'const X=x+u[0]*s+v[0]*d,Z=z+u[1]*s+v[1]*d;'],
    ['      // The laser lies .6 m west and .5 m south of the map\n', '']],
  [R + 'set-back-1162/built.mjs']: [['(Math.round(z)+3000)*W+Math.round(x)+2200', 'laserCell(x,z)'], ['las(x+u[0]*s+v[0]*d-.6,z+u[1]*s+v[1]*d+.5)', 'las(x+u[0]*s+v[0]*d,z+u[1]*s+v[1]*d)']],
  [R + 'show-lidar.mjs']: [['(z+3000+Math.floor(k/d))*5200 + x+2200+k%d', 'laserCell(x+k%d+.5, z+Math.floor(k/d)+.5)']],
};
const HEAD = { [R + 'roof-fit/top.mjs']: '../../../../', [R + 'roof-fit/walls.mjs']: '../../../../', [R + 'set-back-1162/built.mjs']: '../../../../', [R + 'show-lidar.mjs']: '../../../' };
export function regrid(path, source) {
  const nl = source.includes('\r\n'); let s = source.replaceAll('\r\n', '\n');
  for (const [a, b] of GRID[path]) { if (s.split(a).length !== 2) throw new Error(`${path}: не один раз (${s.split(a).length - 1}): ${a}`); s = s.replace(a, () => b); }
  if (HEAD[path]) s = s.replace(/^import /m, () => `import {laserCell} from '${HEAD[path]}scripts/town/laserGrid.mjs';\nimport `);
  return nl ? s.replaceAll('\n', '\r\n') : s;
}
/** The relief of every 12 m was read off the same grid: its first place moves with it, and so does the one before 1945 laid over it. */
export function relevel(source, [east, south]) {
  const L = JSON.parse(source).laser; let s = source;
  for (const at of [s.indexOf('"laser"'), s.indexOf('"before"', s.indexOf('"laser"'))]) for (const [key, by] of [['x', east], ['z', south]]) {
    const m = new RegExp(`"${key}":\\s*(-?[\\d.]+)`, 'g'); m.lastIndex = at; const hit = m.exec(s), to = `"${key}": ${+(Number(hit[1]) + by).toFixed(3)}`; s = s.slice(0, hit.index) + to + s.slice(hit.index + hit[0].length);
  }
  const N = JSON.parse(s).laser; if (Math.abs(N.x - L.x - east) > 1e-6 || Math.abs(N.before.z - L.before.z - south) > 1e-6) throw new Error('рельеф: начало не сдвинулось');
  return s;
}
