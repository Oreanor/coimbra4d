import type { Landmark, LandmarkSolid } from './registry.ts';

// Strasbourg Cathedral, metres; z to the west front and its square, x to the south (Place du Château).
// The plan (west block and its buttresses, octagon on the north, nave, side chapels, transept, crossing
// tower, choir and sacristies, the low arcades along the nave) follows the tiles' building parts
// (scripts/landmark-plan.mjs), as do the spire's steps; front 51.5 by 66 m, spire 142, crossing tower
// 58, rose 13.6 across, vaults 32 as published; the storeys' levels by eye.
export const STRASBOURG = {
  vessel: 8.7, aisle: 19.4, aisleTop: 14.6, lean: 18.6, eaves: 31.4, ridge: 41.4, out: 3,
  /** the nave from the transept to the west block, its buttress lines (the first three beside the chapels) */
  nave: [-24.6, 32.4], lines: [-21.6, -13.6, -5.4, 2.9, 11, 19.2, 27.4],
  /** the side chapels' outer walls (south, north), the end they share */
  chapels: [27.6, 30.2], chapelEnd: -5.4,
  transept: { z: -33.4, half: 8.8, south: 28.7, north: 30.1, eaves: 24.6, ridge: 32.4 },
  /** the crossing tower's two stages (apothem, top) and its roof */
  klotz: [[8.4, 41], [7.4, 49.4]], klotzTop: 58,
  choir: { half: 8.7, end: -54.8, eaves: 24, ridge: 32, side: 19.6 },
  /** the west block: half width, z from and to, how far the buttresses stand out; places of the front's and the sides' */
  block: { x: 22.3, z0: 32.4, z1: 51.2, out: 4.1, side: 3.9 }, ribs: [8.35, 20.7], flanks: [37, 50.1],
  floors: [17.6, 42, 66], rose: { y: 33.4, r: 6.8 },
  /** the octagon on the north, its stair turrets; the spire over it: the steps' heights and radii */
  tower: { x: -13.9, z: 43.1, r: 6.9 }, octagon: 101, steps: [[101, 7.2], [105.6, 6.2], [110.2, 5.2], [114.8, 4.2], [119.4, 3.2], [124, 2.2]], spire: 142.1,
  /** the low arcades either side of the nave: x from and to, z from and to */
  arcade: [28.3, 30.4, -1.6, 35.4],
  /** sacristies and lodges: x0, z0, x1, z1, eaves, ridge; the eight-sided one: x, z, r, eaves, top */
  annexes: [[28.7, -54.9, 41.3, -42.2, 8.6, 13], [-37.9, -43.4, -30.1, -26.4, 4.8, 7], [30.4, -21.8, 37.8, -1.9, 5.4, 8.4]], round: [-28.9, -47.6, 5.3, 4.8, 8.6],
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const pair = (s: number, a: number, b: number, z0: number, z1: number) => box(Math.min(s * a, s * b), z0, Math.max(s * a, s * b), z1);
const oct = (x: number, z: number, r: number): [number, number][] => Array.from({ length: 8 }, (_, k) => { const a = (k + 0.5) * Math.PI / 4, q = r / Math.cos(Math.PI / 8); return [x + Math.cos(a) * q, z + Math.sin(a) * q]; });

export function strasbourgSolids(): LandmarkSolid[] {
  const S = STRASBOURG, T = S.transept, B = S.block, K = S.choir, O = S.tower, out: LandmarkSolid[] = [];
  const add = (ring: [number, number][], base: number, top: number) => out.push({ rings: [ring], base, top });
  add(box(-S.aisle, S.nave[0], S.aisle, S.nave[1]), 0, S.aisleTop + 1);
  for (const [w, base, top] of [[1, S.aisleTop, S.eaves + 1], [0.5, S.eaves + 1, 37]] as const) add(box(-S.vessel * w, S.nave[0], S.vessel * w, S.nave[1]), base, top);
  add(box(S.aisle, S.nave[0], S.chapels[0], S.chapelEnd), 0, 13.5);
  add(box(-S.chapels[1], S.nave[0], -S.aisle, S.chapelEnd), 0, 13.5);
  add(box(-T.north, T.z - T.half, T.south, T.z + T.half), 0, T.eaves + 1);
  add(box(-T.north, T.z - T.half / 2, T.south, T.z + T.half / 2), T.eaves + 1, 29);
  for (const [[r, top], base] of [[S.klotz[0], T.eaves], [S.klotz[1], S.klotz[0][1]]] as const) add(oct(0, T.z, r), base, top);
  add(oct(0, T.z, 3.6), S.klotz[1][1], 54);
  add(box(-K.half, K.end, K.half, T.z - T.half), 0, K.eaves + 1);
  add(box(-K.side, K.end, K.side, T.z - T.half), 0, 10);
  // the west block with its buttresses
  add(box(-B.x, B.z0, B.x, B.z1), 0, S.floors[2] + 1);
  for (const s of [-1, 1]) {
    for (const x of S.ribs) add(box(s * x - 1.4, B.z1 - 1, s * x + 1.4, B.z1 + B.out), 0, 41);
    for (const z of S.flanks) add(pair(s, B.x - 1, B.x + B.side, z - 1.5, z + 1.5), 0, 41);
    for (const z of S.lines) add(pair(s, S.aisle - 1.6, S.aisle + S.out, z - 0.9, z + 0.9), 0, 23);
    add(pair(s, S.arcade[0], S.arcade[1], S.arcade[2], S.arcade[3]), 0, 5.6);
  }
  add(oct(O.x, O.z, O.r), S.floors[2], S.octagon);
  for (const a of [-1, 1]) for (const b of [-1, 1]) add(oct(O.x + a * 6.5, O.z + b * 6.5, 1.5), S.floors[2], S.octagon);
  S.steps.forEach(([y, r], i) => add(oct(O.x, O.z, r), y, S.steps[i + 1]?.[0] ?? 133));
  add(oct(O.x, O.z, 0.9), 133, 139);
  for (const [x0, z0, x1, z1, eaves, ridge] of S.annexes) add(box(x0, z0, x1, z1), 0, (eaves + ridge) / 2);
  add(oct(S.round[0], S.round[1], S.round[2]), 0, 6);
  return out;
}

export const STRASBOURG_ENTRY: Landmark = {
  id: 'strasbourg_cathedral',
  name: 'Страсбургский собор',
  city: 'Strasbourg',
  country: 'France',
  sourceRefs: [
    'OpenFreeMap tile (OSM building parts): anchor, turn, outline of the west block, octagon, nave, chapels, transept, choir, sacristies, the spire\'s steps (landmarks/strasbourgCathedralPlan)',
    'Wikipédia, Cathédrale Notre-Dame de Strasbourg: 112 m long, west block 51.5 m wide and 66 m high, spire 142.11 m, vessel 16 m wide and about 32 m high, rose 13.6 m, pink Vosges sandstone, copper roof; Strasbourg Cathedral (English) and Structurae: crossing tower 58 m; the storeys\' levels, windows, tracery and colours by eye',
  ],
  dimensionsMeters: [81.1, STRASBOURG.spire, 114.5],
  anchor: [7.750974, 48.581862],
  heading: -60.5 * Math.PI / 180,
  bounds: [-38.6, -3, -57, 42.5, STRASBOURG.spire, 57.5],
  lods: [460, 1500],
  clear: box(-39.5, -57, 42.5, 58),
  collider: strasbourgSolids(),
  status: 'review_needed',
  assetRequests: [],
};
