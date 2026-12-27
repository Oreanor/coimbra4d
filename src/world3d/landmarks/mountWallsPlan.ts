import { box, from, MOUNT, MOUNT_HEADING, mountGround, mountPlace, mountSolids, riwaqSolids, type Riwaq } from './jerusalemMountPlan.ts';
import type { P2 } from './rangePlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// The rest of the great walled platform of Jerusalem, a piece of the Western Wall's landmark: the south and the
// east retaining walls with the court's floor behind them, the porticoes along the west and the north side with
// their gates, the old eastern gate with two domes, three minarets. Metres, in the plan of the whole Mount
// (jerusalemMountPlan), heights over the court.

/** The outer walls going round from the south-west corner, outside on the right: from, to, the ground's height at either end, where the oldest courses end, the top, battlements. */
export type Stretch = { a: P2; b: P2; foot: [number, number]; old: number; top: number; merlon: number };
export const STRETCHES: readonly Stretch[] = [
  { a: [-113.4, 249.25], b: [-20, 249.25], foot: [-22.5, -13], old: -9, top: 0.03, merlon: 0 },
  { a: [-20, 249.25], b: [41.7, 249.25], foot: [-13, -14.5], old: -7, top: 0.03, merlon: 0 },
  { a: [41.7, 249.25], b: [69.2, 249.4], foot: [-14.5, -15.5], old: -8, top: 0.03, merlon: 0 },
  { a: [69.2, 249.4], b: [167.1, 251.7], foot: [-15.5, -28], old: -8, top: 2.6, merlon: 1.1 },
  { a: [167.1, 251.7], b: [175.5, 130], foot: [-28, -17.5], old: -9, top: 2.6, merlon: 1.1 },
  { a: [175.5, 130], b: [183.6, 17.8], foot: [-17.5, -12], old: -7, top: 2.6, merlon: 1.1 },
  { a: [183.6, 17.8], b: [189.4, -62.6], foot: [-12, -10.5], old: -6, top: 2.6, merlon: 1.1 },
  { a: [190.8, -79.4], b: [193.2, -112], foot: [-10.5, -9.5], old: -6, top: 2.6, merlon: 1.1 },
  { a: [193.2, -112], b: [193.9, -125.1], foot: [-9.5, -9.5], old: -5, top: 2.6, merlon: 1.1 },
  { a: [193.9, -125.1], b: [201.1, -195.4], foot: [-9.5, -8.5], old: -4, top: 2.6, merlon: 1.1 },
  { a: [201.1, -195.4], b: [202, -218.6], foot: [-8.5, -7.5], old: -4, top: 2.6, merlon: 1.1 },
  { a: [202, -218.6], b: [194.2, -219.2], foot: [-7.5, -1], old: -9, top: 3.4, merlon: 1.1 },
];
/** The gate in the north-east corner a car comes through: its middle (x), the passage's half width, the wall. */
export const CORNER_GATE = { x: 191.4, half: 2.1, out: -219.5, inn: -212.5, x0: 188.6, x1: 194.4, top: 6.2 } as const;
/** The eastern gate of two passages, both walled up: its block, the roof, the domes. */
export const EAST_GATE = { x0: 167, x1: 192.6, z0: -79.4, z1: -62.6, foot: -10.2, top: 5.4, dome: 3.2 } as const;
/** The south wall's walled-up gates: arches [x, half width, sill, springing]. */
export const OLD_GATES: readonly (readonly [number, number, number, number])[] = [[-16.2, 2.6, -12.6, -8.6], [44.4, 2, -14, -10.4], [50, 2, -14, -10.4], [55.6, 2, -14, -10.4], [134, 1.7, -21, -17.6]];

export const RIWAQS: readonly Riwaq[] = [
  // the west side from the south to the north; a closed school stands between the first two
  { a: [-104.6, 99.9], b: [-104.6, 73.8], bays: 5, depth: 8.4 },
  { a: [-104.6, 27.4], b: [-104.6, -55.8], bays: 16, depth: 8.4, gates: [[21.5, 1.7, false]] },
  { a: [-104.6, -63.4], b: [-104.6, -210.4], bays: 28, depth: 8.4, gates: [[78, 1.6, false]] },
  // the north side from the west to the east
  { a: [-103.6, -232.2], b: [-37.2, -227.7], bays: 13, depth: 7 },
  { a: [-37.2, -227.7], b: [65, -220.4], bays: 20, depth: 6.8, gates: [[58.4, 1.7, false]] },
  { a: [69.5, -220.1], b: [118.9, -216.6], bays: 9, depth: 6.9 },
  { a: [118.9, -216.6], b: [188.4, -211.1], bays: 13, depth: 7 },
];
/** Closed buildings in the row of porticoes: outline, top, side of the door, domes [x, z, r]. */
export const ROOMS: readonly { plan: P2[]; top: number; door: number; domes: [number, number, number][] }[] = [
  { plan: box(-113.1, 27.6, -97.4, 59), top: 9.4, door: 1, domes: [[-101.4, 32, 2.2]] },
  { plan: [[65, -227.4], [69.6, -227.2], [69.4, -220.2], [65, -220.5]], top: 6.8, door: 0, domes: [] },
  { plan: box(-113, -232.4, -103.7, -210.6), top: 6.4, door: 1, domes: [[-108.3, -221.5, 2.2]] },
  { plan: box(181.2, -125.4, 193, -112.2), top: 4.4, door: 3, domes: [[185, -118.8, 1.8]] },
  { plan: box(194.8, -204.6, 200.4, -195.6), top: 4, door: 3, domes: [[197.6, -200, 1.8]] },
  // little domed rooms standing by themselves in the court
  { plan: [[-88.1, 40.4], [-85.6, 37.8], [-82, 37.9], [-79.4, 40.4], [-79.5, 44], [-81.9, 46.1], [-85.5, 46], [-87.7, 43.6]], top: 4.6, door: 0, domes: [[-83.7, 42, 3]] },
  { plan: [[22.1, -196.1], [30.7, -195.6], [30.2, -186.9], [22.1, -187.3]], top: 4.8, door: 0, domes: [[26.3, -191.4, 3]] },
  { plan: [[-88.4, 71.2], [-80.7, 71.6], [-81.1, 79.2], [-88.2, 79]], top: 3.8, door: 0, domes: [] },
  { plan: [[82.8, -44.3], [89.4, -43.4], [88.3, -37.6], [81.4, -38.9]], top: 3.6, door: 3, domes: [] },
  { plan: [[67.6, 164.7], [73.6, 165.7], [72.3, 175.8], [66.3, 175.2]], top: 3.6, door: 3, domes: [] },
  { plan: box(-61, 184, -56.2, 191), top: 4.6, door: 1, domes: [[-58.6, 187.5, 2]] },
];
/** The tall fountain house west of the raised platform with its high stone dome. */
export const SABIL = { x: -86.6, z: 15.3, half: 2.35, top: 7.2, drum: 9, dome: 12.6 } as const;
/** The gate to the west between the two rows, with a street behind it. */
export const WEST_GATE = { z: -59.6, half: 2, top: 6.6 } as const;
/** The Gate of the Chain under its minaret: two arches with doors. */
export const CHAIN_GATE = { z0: 59.2, z1: 73.6, x0: -113, x1: -104.4, top: 6.4 } as const;
export type Tower = { x: number; z: number; half: number; foot: number; storeys: number[]; top: number; round?: boolean };
export const MINARETS: readonly Tower[] = [
  { x: -108.6, z: 70.6, half: 2.7, foot: 6, storeys: [11.5, 17, 22.5, 24], top: 35 },
  { x: -109.6, z: -214.2, half: 2.75, foot: 6, storeys: [11, 16, 20.5, 25, 26.5], top: 38.5 },
  { x: 103, z: -221.2, half: 2.3, foot: -0.3, storeys: [8, 18.5, 20], top: 28.5, round: true },
];

const SOUTH = 249.2 - MOUNT.band;
/** Where the Western Wall's own model ends. */
const INNER = -86.4;
/** Low steps outside the north-eastern gate, where the ground lies under the court: from the gate's face to it, height. */
export const GATE_STEPS: readonly (readonly [P2[], number])[] = ([[-1.6, 1.2, 0.06], [1.2, 2.7, -0.26], [2.7, 4.2, -0.58]] as const).map(([d0, d1, y]) => [box(CORNER_GATE.x - CORNER_GATE.half, CORNER_GATE.out - d1, CORNER_GATE.x + CORNER_GATE.half, CORNER_GATE.out - d0), y]);
/** The court's floor over the falling ground: by the Gate of the Chain, north of the Western Wall, along the south wall, up the east one, by the north-east gate; how deep each piece goes. */
export const FLOORS: readonly (readonly [P2[], number])[] = [
  [box(-113.2, 44.5, -94, 56), -5], [box(-94, 44.5, -60, 56), -5],
  [[[-113.2, 56], [INNER, 56], [INNER, 100], [-113.2, 100]], -14.2], [[[INNER, 56], [-24, 56], [-8, 124], [-8, SOUTH], [INNER, SOUTH]], -14.2],
  [[[INNER, SOUTH], [150, SOUTH], [167.2, 251.4], [69.2, 249.2], [INNER, 249.1]], -9],
  [[[125.2, 130], [175.3, 130], [167.2, 251.4], [150, SOUTH], [112, SOUTH], [118, 170]], -9], [[[143.7, 17.8], [183.4, 17.8], [175.3, 130], [125.2, 130], [129, 100], [136, 60]], -9],
  [[[150, -61.8], [189, -61.8], [183.4, 17.8], [143.7, 17.8], [146, 0]], -9], [[[143.9, -125.1], [193.6, -125.1], [189, -61.8], [150, -61.8], [143, -110]], -9],
  [[[155.9, -203], [200.9, -203], [193.6, -125.1], [143.9, -125.1], [146, -160]], -8], [[[160, -219], [201.8, -218.4], [200.9, -203], [155.9, -203]], -7],
];
/** The model's zero on the plan: in the court, north of the raised platform. */
export const ZERO: P2 = [40, -160];
function solids(): LandmarkSolid[] {
  const { out, add } = mountSolids(ZERO);
  // the floor on the falling ground: along the south wall, along the east one, by the north-east gate
  for (const [ring, foot] of FLOORS) add(ring, foot, 0.04);
  for (const [ring, y] of GATE_STEPS) add(ring, -3, y);
  for (const s of STRETCHES) if (s.top > 0.1) { const l = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), nx = (s.b[1] - s.a[1]) / l * 1.5, nz = -(s.b[0] - s.a[0]) / l * 1.5; add([s.a, s.b, [s.b[0] + nx, s.b[1] + nz], [s.a[0] + nx, s.a[1] + nz]], -6, s.top + 0.4); }
  for (const r of RIWAQS) riwaqSolids(r, 0, add);
  for (const r of ROOMS) add(r.plan, 0, r.top);
  { const g = WEST_GATE; add(box(-113, g.z - 3.8, -104.6, g.z - g.half), 0, g.top); add(box(-113, g.z + g.half, -104.6, g.z + 3.8), 0, g.top); add(box(-113, g.z - g.half, -104.6, g.z + g.half), 4.6, g.top); }
  { const g = CHAIN_GATE; add(box(g.x0, g.z0, g.x1, g.z1), 0, g.top); }
  { const g = CORNER_GATE; add(box(g.x0, g.out, g.x - g.half, g.inn), 0, g.top); add(box(g.x + g.half, g.out, g.x1, g.inn), 0, g.top); add(box(g.x0, g.out, g.x1, g.inn), 4.6, g.top); }
  { const g = EAST_GATE; add(box(g.x0, g.z0, g.x1, g.z1), g.foot, g.top); for (const x of [178, 186.6]) add(box(x - 3, -74, x + 3, -68), g.top, g.top + 3.4); }
  add(box(SABIL.x - SABIL.half, SABIL.z - SABIL.half, SABIL.x + SABIL.half, SABIL.z + SABIL.half), 0, SABIL.top); add(box(SABIL.x - 1.5, SABIL.z - 1.5, SABIL.x + 1.5, SABIL.z + 1.5), SABIL.top, 11.6);
  for (const m of MINARETS) add(box(m.x - m.half, m.z - m.half, m.x + m.half, m.z + m.half), m.foot < 0 ? 0 : m.foot, m.top - 3);
  return out;
}
export const MOUNT_WALLS_ENTRY: Landmark = {
  id: 'western_wall_court',
  part: 'western_wall',
  name: 'Стены и портики',
  city: 'Jerusalem',
  country: 'Jerusalem',
  sourceRefs: [
    'OpenFreeMap tiles 14/9795–9796/6665 (OSM buildings and ways): lines of the walls, porticoes, gates, rooms between them (landmarks/jerusalemMountPlan)',
    'Wikipedia, Temple Mount: sides of 488, 470, 315 and 280 m; two covered porticoes of the Mamluk age along the west and the north; the Golden, Double, Triple and Single gates are walled up',
    'Wikipedia, Minarets of Al-Aqsa: the minaret of the Gate of the Chain (1329, square, 35 m), the north-western one (1298, 38.5 m), the northern one (1367, a round shaft on a square foot); the northern one\'s 28.5 m is from a second source not checked',
    'By eye: heights of walls and battlements, the line between old and later courses, sizes of the portico\'s bays, the eastern gate\'s height and domes, places and sizes of the walled-up southern gates, where the northern minaret stands. Doors with houses behind them are drawn shut; two gates are open, at the north-east corner and on the west',
  ],
  dimensionsMeters: [317, 64, 485],
  anchor: mountPlace(...ZERO),
  heading: MOUNT_HEADING,
  bounds: [-154.5, -29, -81, 163, 39, 412.5],
  lods: [420, 1300],
  // the ground of the whole Mount, inside the walls and at their foot
  level: mountGround(ZERO),
  clear: [],
  clearRings: [
    box(-113.9, -245, -96.5, 99.5), [[-114, -245], [-37, -236], [25, -231.4], [71, -228], [120, -224.4], [194.5, -220.5], [203, -219.6], [203, -194], [196, -124], [194.5, -78], [190.5, -61], [184.5, 18], [177, 130], [169, 253], [41.7, 250], [41.7, 236], [60, 236], [160, 243], [177, 10], [166, -63], [166, -82], [179, -110], [180, -128], [191, -190], [186, -208], [68, -219], [-110, -231]],
    box(-89, 37, -78.6, 47), box(-89, 70.5, -80, 80), box(21.5, -197, 31.5, -186), box(80.5, -45.5, 90.5, -36.8), box(65.5, 164, 74.5, 176.5), box(-62, 183, -55, 192), box(-90, 11.5, -83.5, 18.5), box(158, -82, 168, -62),
  ].map((ring) => from(ZERO, ring as P2[])),
  collider: solids(),
  status: 'review_needed',
  assetRequests: [],
};
