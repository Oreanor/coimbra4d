import type { Landmark, LandmarkSolid } from './registry.ts';

// Cologne Cathedral, metres; z to the west front, x to the south (Roncalliplatz). The plan (towers,
// five aisles, transept, the lines of the buttresses, the ring of chapels) follows the tiles' building
// parts (scripts/landmark-plan.mjs); ridge 61.1 m, transept gables 69.95, ridge turret 109, towers
// 157.3 as published; the storeys' levels and the dressing by eye.
export const COLOGNE = {
  /** the high vessel's half width, the piers between the two aisles, the aisles' outer wall, how far the buttresses stand out */
  vessel: 7.5, inner: 15.4, aisle: 23.2, out: 4.2,
  /** the towers: middle (x either side, z), half side, how far their buttresses stand out */
  tower: { x: 16.75, z: 58.6, half: 9.7, out: 3.2 },
  /** where the buttresses stand along the nave, the choir and the transept's arms */
  naveLines: [39.6, 32.1, 24.5, 17], choirLines: [-28.5, -36, -43.5], armLine: 30.3,
  /** the transept: its aisles' walls, the high vessel, the end walls */
  transept: { z0: -21.1, z1: 9.3, v0: -13.6, v1: 1.7, end: 38.6, front: 43.1 },
  /** the choir's end: the middle of the ring, the chapels' faces */
  apse: { z: -47.4, chapel: 22.7 }, straight: -49.5,
  aisleTop: 21.4, lean: 25, sill: 27.2, spring: 38.4, eaves: 45.6, ridge: 61.1, gable: 69.95, turret: 109,
  floors: [20, 46, 71], octagon: 99, octR: 8.5, spire: 151.5, top: 157.3,
  /** the sacristy, its wing and a low lean-to on the north side: x0, z0, x1, z1, eaves, ridge */
  annexes: [[-39, -51.2, -27.4, -26, 12, 19], [-46.2, -51.4, -39, -39.6, 9, 15], [-48, -39.6, -39, -27.6, 4.6, 7]],
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const about = (x: number, z: number, h: number) => box(x - h, z - h, x + h, z + h);
const oct = (x: number, z: number, r: number): [number, number][] => Array.from({ length: 8 }, (_, k) => {
  const a = (k + 0.5) * Math.PI / 4, q = r / Math.cos(Math.PI / 8);
  return [x + Math.cos(a) * q, z + Math.sin(a) * q];
});

/** The corners of the choir's end at radius `r`: a twelve-sided figure's, from the south side round the east to the north. */
export const apseCorners = (r: number): [number, number][] => Array.from({ length: 6 }, (_, k) => {
  const a = -(15 + 30 * k) * Math.PI / 180;
  return [Math.cos(a) * r, COLOGNE.apse.z + Math.sin(a) * r];
});
/** The choir's outer wall from the south side round the five chapels to the north. */
export function chapelRing(): [number, number][] {
  const C = COLOGNE, out: [number, number][] = [[C.aisle, C.straight]], at = (deg: number, r: number): [number, number] => [Math.cos(deg * Math.PI / 180) * r, C.apse.z + Math.sin(deg * Math.PI / 180) * r];
  for (let k = 0; k < 5; k++) {
    const m = -(30 + 30 * k);
    out.push(at(m + 13.2, 19.6), at(m + 6.4, C.apse.chapel), at(m - 6.4, C.apse.chapel), at(m - 13.2, 19.6));
  }
  out.push([-C.aisle, C.straight]);
  return out;
}

export function cologneSolids(): LandmarkSolid[] {
  const C = COLOGNE, T = C.transept, W = C.tower, out: LandmarkSolid[] = [];
  const add = (ring: [number, number][], base: number, top: number) => out.push({ rings: [ring], base, top });
  add([[C.aisle, W.z - W.half], [-C.aisle, W.z - W.half], [-C.aisle, C.straight], ...chapelRing().reverse().slice(1, -1), [C.aisle, C.straight]], 0, C.aisleTop + 1.2);
  add(box(-T.end, T.z0, T.end, T.z1), 0, C.aisleTop + 1.2);
  // the middle of the west front, between the towers
  add(box(-C.vessel, W.z - W.half - 0.5, C.vessel, 66.2), 0, C.aisleTop + 1.2);
  // the high vessels under their roofs, in two steps
  for (const [w, base, top] of [[1, C.aisleTop, C.eaves + 1.4], [0.55, C.eaves + 1.4, 54.5]] as const) {
    const h = C.vessel * w, m = (T.v0 + T.v1) / 2, k = (T.v1 - T.v0) / 2 * w;
    add([[h, 67.6], [-h, 67.6], ...apseCorners(C.vessel / Math.cos(Math.PI / 12) * w).reverse()], base, top);
    add(box(-T.end, m - k, T.end, m + k), base, top);
  }
  for (const s of [-1, 1]) {
    const x = s * W.x;
    add(about(x, W.z, W.half), 0, C.floors[2]);
    // the corner buttresses of the towers, at the ground
    for (const a of [-1, 1]) for (const b of [-1, 1]) add(about(x + a * (W.half + 0.2), W.z + b * (W.half + 0.2), 2.6), 0, C.floors[1]);
    add(oct(x, W.z, C.octR + 0.6), C.floors[2], C.octagon + 1);
    for (const [r, base, top] of [[6.6, C.octagon + 1, 115], [4.2, 115, 131], [2, 131, 148]]) add(oct(x, W.z, r), base, top);
    // the piers of the flying buttresses
    for (const z of [...C.naveLines, ...C.choirLines]) {
      add(box(Math.min(s * (C.aisle - 1), s * (C.aisle + C.out)), z - 1.1, Math.max(s * (C.aisle - 1), s * (C.aisle + C.out)), z + 1.1), 0, 38);
      add(about(s * C.inner, z, 0.9), C.aisleTop, 43);
    }
    for (const [z0, z1] of [[T.z1 - 1, T.z1 + C.out], [T.z0 - C.out, T.z0 + 1]]) add(box(s * C.armLine - 1.1, z0, s * C.armLine + 1.1, z1), 0, 38);
    // the transept's front: the buttresses beside the three doors
    for (const z of [T.z0 - 1.2, T.v0, T.v1, T.z1 + 1.2]) add(box(Math.min(s * T.end, s * T.front), z - 1.4, Math.max(s * T.end, s * T.front), z + 1.4), 0, 45);
  }
  for (const [x, z] of apseCorners(1)) {
    const c = x, d = z - C.apse.z, w = 1.1, at = (r: number, q: number): [number, number] => [c * r - d * q, C.apse.z + d * r + c * q];
    add([at(19, -w), at(24.7, -w), at(24.7, w), at(19, w)], 0, 38);
  }
  add(oct(0, (T.v0 + T.v1) / 2, 2.6), 54.5, 80);
  add(oct(0, (T.v0 + T.v1) / 2, 1), 80, 102);
  for (const [x0, z0, x1, z1, eaves, ridge] of C.annexes) add(box(x0, z0, x1, z1), 0, (eaves + ridge) / 2);
  return out;
}

export const COLOGNE_ENTRY: Landmark = {
  id: 'cologne_cathedral',
  name: 'Кёльнский собор',
  city: 'Cologne',
  country: 'Germany',
  sourceRefs: [
    'OpenFreeMap tile 14/8508/5489 (OSM building parts): anchor, turn, the towers, aisles, transept, buttress lines and chapels (landmarks/cologneCathedralPlan)',
    'Wikipedia, Cologne Cathedral, table of dimensions: 144.58 × 86.25 m, west front 61.54, transept front 39.95, ridge 61.10, transept gables 69.95, ridge turret 109.00, towers 157.31 and 157.38; the storeys\' levels, windows, tracery and colours by eye',
  ],
  dimensionsMeters: [91.3, COLOGNE.top, 145],
  anchor: [6.958119, 50.941312],
  // +z to the west front, +x to the south
  heading: -88.5 * Math.PI / 180,
  bounds: [-48.4, -3, -72.2, 43.4, COLOGNE.top, 72.8],
  lods: [420, 1300],
  // close round the walls: the masons' yard and the tower stair's pavilion on the south side stay
  clear: [[30.8, 74], [-31.5, 74], [-29.6, 58], [-29.6, 15], [-46, 15], [-49, -26], [-49, -55], [-24, -55], [-14, -72], [14, -72], [21.6, -58], [27.4, -48], [27.4, -26.5], [45, -26.5], [45, 15], [30.8, 15]],
  collider: cologneSolids(),
  status: 'review_needed',
  assetRequests: [],
};
