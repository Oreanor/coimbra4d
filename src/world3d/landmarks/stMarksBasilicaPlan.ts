import type { Landmark, LandmarkSolid } from './registry.ts';

// St Mark's Basilica and its campanile, metres, from under the middle dome: +x along the nave to the
// east, +z to the Doge's Palace. Outline, domes and heights are the tiles' (scripts/landmark-plan.mjs):
// a Greek cross under five domes, wrapped on the west and north by a lower porch with a terrace on it.

type P = [number, number];
/** How far the church's floor stands over the ground under the middle dome (the town is level, landmarks/trueGround). */
export const LIFT = 0;
export const FOOT = -4;
/** The masses: x0, z0, x1, z1, height. The porch and the lower parts, then what rises over them. */
export const LOWER: readonly [number, number, number, number, number][] = [
  [-43.4, -25, -12, 24, 13], [-24, 15, 13.2, 31, 13], [-13, -32, 13, -14, 13], [12, -15.4, 30, 15.2, 12.4], [29, -13.4, 43, -2.4, 9.5], [12.8, -31.8, 15.3, -25.2, 9.5],
];
export const UPPER: readonly [number, number, number, number, number][] = [[-39.4, -21.6, -12, 20.8, 20.6], [-12.8, -31, 12.4, 30, 21], [12, -13.4, 26.4, 13.6, 20.4]];
/** The domes: x, z, radius of the drum, how much higher than the rest. */
export const DOMES: readonly [number, number, number, number][] = [[0, 0, 7.4, 1.4], [-19, -0.1, 7.2, 0.3], [0, -20.2, 6.3, 0], [0.4, 20.3, 6.3, 0], [17.9, 0.1, 7.3, 0.3]];
/** The west front: its plane, the porches' middles (z), half widths and springs; the piers between them (z, half width). */
export const WEST = {
  x: -45.8, wall: -43.4, z0: -25.2, z1: 23.8, terrace: 13, up: -39.4,
  doors: [[-19.2, 2.9, 5.9], [-10.9, 3.1, 5.9], [-0.2, 4.5, 6.9], [10.7, 3.1, 5.9], [18.4, 2.9, 5.9]] as const,
  piers: [[-23.7, 1.3], [-15.1, 0.9], [-6.3, 1.4], [6, 1.3], [14.6, 0.75], [22.6, 1.1]] as const,
} as const;

/** The campanile: its middle, its own turn, half the shaft; the storeys' heights; the loggetta at its foot (in its own frame: from the shaft to the east). */
export const TOWER = { x: -80.8, z: 38, turn: 4.9 * Math.PI / 180, half: 6.1, shaft: 50, bells: 51.4, arches: 60.4, cube: 63, top: 74.6, spire: 95.2, angel: 98.6, lift: 0, lodge: { u0: 6.1, u1: 15.4, half: 7.3, h: 8.4 } } as const;
/** From the campanile's own axes: u to the east, v to the south. */
export const inTower = (u: number, v: number): P => { const c = Math.cos(TOWER.turn), s = Math.sin(TOWER.turn); return [TOWER.x + u * c + v * s, TOWER.z - u * s + v * c]; };
/** The three flagpoles on their bronze feet in the square [x, z, lift]. */
export const POLES: readonly [number, number, number][] = [[-68.7, 15.7, 0], [-71.2, 1.3, 0], [-73.8, -12.8, 0]];

const box = (x0: number, z0: number, x1: number, z1: number): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const ring = (x: number, z: number, r: number, n: number): P[] => Array.from({ length: n }, (_, k) => { const a = (k + 0.5) / n * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });

export function stMarksBasilicaSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], put = (r: P[], base: number, top: number, lift: number = LIFT) => out.push({ rings: [r], base, top, lift });
  put(box(WEST.x, WEST.z0, WEST.wall + 0.2, WEST.z1), FOOT, WEST.terrace);
  for (const [x0, z0, x1, z1, h] of LOWER) put(box(x0, z0, x1, z1), FOOT, h);
  for (const [x0, z0, x1, z1, h] of UPPER) put(box(x0, z0, x1, z1), 9, h);
  put(ring(26.4, 0.1, 7, 10), FOOT, 17);
  for (const [x, z, r, up] of DOMES) { put(ring(x, z, r + 0.6, 12), 20, 34 + up); put(ring(x, z, r * 0.6, 8), 34, 41 + up); }
  const T = TOWER, own = (u0: number, v0: number, u1: number, v1: number): P[] => [inTower(u0, v0), inTower(u1, v0), inTower(u1, v1), inTower(u0, v1)];
  put(own(-T.half - 0.3, -T.half - 0.3, T.half + 0.3, T.half + 0.3), FOOT, T.top, T.lift);
  for (const [k, y] of [[0.8, 0], [0.5, 0.33], [0.2, 0.66]]) put(own(-T.half * k, -T.half * k, T.half * k, T.half * k), T.top + (T.spire - T.top) * y, T.top + (T.spire - T.top) * (y + 0.34), T.lift);
  put(own(T.lodge.u0, -T.lodge.half, T.lodge.u1, T.lodge.half), FOOT, T.lodge.h, T.lift);
  for (const [x, z, lift] of POLES) { put(ring(x, z, 1.5, 6), -2, 1.2, lift); put(ring(x, z, 0.45, 6), 1, 24, lift); }
  return out;
}

export const ST_MARKS_BASILICA_ENTRY: Landmark = {
  id: 'st_marks_basilica',
  name: 'Собор Святого Марка',
  city: 'Venice',
  country: 'Italy',
  sourceRefs: [
    'OpenFreeMap tile 14/8753/5865 (OSM outline and building parts with heights: the five domes to 41 to 47 m, the porch 13 m, the campanile\'s storeys at 50, 55, 61, 65, 75 and 99 m): anchor, turn, sizes (landmarks/stMarksBasilicaPlan); terrarium DEM for the lifts',
    'en.wikipedia.org/wiki/St_Mark%27s_Campanile and basilicasanmarco.it: 98.6 m high, the brick shaft 12 m a side; docs/landmarks/temples.json: the church 76.5 by 62.6 m; the fronts by eye',
  ],
  dimensionsMeters: [132, 100, 80],
  anchor: [12.339905, 45.434565],
  heading: 16 * Math.PI / 180,
  bounds: [-90, -8, -35, 44, 100, 47],
  lods: [380, 1500],
  clear: [[-47, -27.5], [-16, -28], [-13.5, -35], [16, -35], [16, -16.5], [44, -14], [44, -1.5], [31, 7], [15, 22], [15, 31.4], [-25, 32], [-47, 25]],
  clearRings: [[[-89, 30], [-63, 28], [-62, 46], [-88, 47]], ...POLES.map(([x, z]) => ring(x, z, 3, 6))],
  collider: stMarksBasilicaSolids(),
  status: 'review_needed',
  assetRequests: [],
};
