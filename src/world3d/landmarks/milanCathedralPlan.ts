import type { Landmark, LandmarkSolid } from './registry.ts';

// Milan Cathedral, metres; z to the west front and Piazza del Duomo, x to the south. The outline (five
// aisles, three-aisled transept with its end chapels, sacristies, the three-sided apse, every
// buttress) follows the tiles' building parts (scripts/landmark-plan.mjs); front 56.5 m high,
// tiburio 68, the Madonnina 108.5, apse windows 20.7 × 8.5 as published; the terraces' and spires'
// heights by eye.
export const MILAN = {
  /** half widths: the high vessel, the inner aisles' wall, the outer wall; how far the buttresses stand out and half their width */
  vessel: 11.3, inner: 21, outer: 30.6, out: 2.1, rib: 1.55,
  /** tops of the outer wall, the inner aisles', the high vessel's; the ridge of its low roof */
  outerTop: 28.4, innerTop: 37, eaves: 48.4, ridge: 50.8, sacristy: 24.6,
  /** the buttresses along the nave; the nave's walls from the transept to the front */
  lines: [6.3, 15.9, 25.5, 34.9, 44.3, 54, 63.6], naveEnd: -1.3, front: 76.1,
  /** the transept: its end wall (x), its outer walls and the high vessel's (z), the corner piers' middles and half side */
  transept: { end: 40.8, z0: -43.9, z1: -1.3, v0: -34, v1: -10.8, chapel: 44.4, chapelTop: 27, pier: 2.4 },
  /** the choir: the sacristies' far wall, the apse's outer corners, the high vessel's */
  sacristyEnd: -62.8, apse: [[22.5, -62.8], [10, -75.8]], high: [[10.4, -63.5], [5.4, -69.7]], apseTop: 35.5,
  /** the west front: buttresses (x of the middle, half width), the bays' middles */
  corner: { x: 30.35, z: 74.85, half: 3.15 }, ribs: [[5.9, 1.25], [10, 1.25], [19.25, 1.6]], bays: [14.65, 24],
  crossing: -22.4, drum: 9.9, drumTop: 62, tiburio: 68, statue: 104.3, top: 108.5,
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const about = (x: number, z: number, h: number) => box(x - h, z - h, x + h, z + h);

export function milanSolids(): LandmarkSolid[] {
  const M = MILAN, T = M.transept, out: LandmarkSolid[] = [];
  const add = (ring: [number, number][], base: number, top: number) => out.push({ rings: [ring], base, top });
  const both = (p: readonly (readonly [number, number])[]): [number, number][] => [...p.map(([x, z]): [number, number] => [x, z]), ...p.slice().reverse().map(([x, z]): [number, number] => [-x, z])];
  add(box(-M.outer, M.naveEnd, M.outer, M.front), 0, M.outerTop + 1);
  add(box(-M.inner, M.naveEnd, M.inner, M.front), M.outerTop, M.innerTop + 1);
  add(box(-M.vessel, T.v1, M.vessel, M.front), M.innerTop, M.eaves + 1.5);
  add(box(-T.end, T.z0, T.end, T.z1), 0, M.outerTop + 1);
  add(box(-T.end, T.v0, T.end, T.v1), M.outerTop, M.eaves + 1.5);
  add(box(-M.outer, M.sacristyEnd, M.outer, T.z0), 0, M.sacristy + 1);
  add(both([[22.5, T.z0], ...M.apse]), 0, M.apseTop + 1);
  add(both([[10.4, T.v0], ...M.high]), M.apseTop, M.eaves + 1.5);
  for (const s of [-1, 1]) {
    // the transept's end chapel, the corner piers, every buttress
    add([[s * T.end, -14.2], [s * T.chapel, -18.2], [s * T.chapel, -26.6], [s * T.end, -30.6]], 0, T.chapelTop + 1);
    for (const z of [T.z0, T.z1]) add(about(s * (T.end - 0.1), z + (z < -20 ? -0.4 : 0.4), T.pier), 0, 36);
    for (const z of [-12.5, -32.4]) add(box(Math.min(s * T.end, s * (T.end + 2.5)), z - 1.7, Math.max(s * T.end, s * (T.end + 2.5)), z + 1.7), 0, 36);
    for (const z of [...M.lines, -51.3, -62.7]) add(box(Math.min(s * M.outer, s * (M.outer + M.out)), z - M.rib, Math.max(s * M.outer, s * (M.outer + M.out)), z + M.rib), 0, z < -50 ? 28 : 34);
    add(about(s * M.corner.x, M.corner.z + 0.2, M.corner.half), 0, 32);
    for (const [x, w] of M.ribs) add(box(s * x - w, M.front, s * x + w, M.front + M.out), 0, x > 15 ? 38 : 46);
    for (const [x, z] of [[21.4, -64.4], [9.6, -77]]) add(about(s * x, z, 1.6), 0, 38);
  }
  // the steps before the doors, the west front's gabled wall over the roofs
  add(box(-33.5, M.front, 33.5, M.front + 3.2), 0, 0.8);
  add([[-9, M.front - 1.4], [9, M.front - 1.4], [9, M.front], [-9, M.front]], M.eaves, 53);
  const oct = (r: number): [number, number][] => Array.from({ length: 8 }, (_, k) => { const a = (k + 0.5) * Math.PI / 4, q = r / Math.cos(Math.PI / 8); return [Math.cos(a) * q, M.crossing + Math.sin(a) * q]; });
  add(oct(M.drum), M.eaves, M.drumTop + 1);
  add(oct(6), M.drumTop + 1, M.tiburio);
  add(oct(3), M.tiburio, 88);
  add(oct(1), 88, M.statue);
  return out;
}

export const MILAN_ENTRY: Landmark = {
  id: 'milan_cathedral',
  name: 'Миланский собор',
  city: 'Milan',
  country: 'Italy',
  sourceRefs: [
    'OpenFreeMap tile 14/8610/5863 (OSM building parts): anchor, turn, the outline with every buttress, the transept\'s chapels, sacristies, apse, crossing (landmarks/milanCathedralPlan)',
    'Wikipedia, Duomo di Milano, Misure e dimensioni: 158.5 m long, 93 across the transept, front 67.9 × 56.5 m, tiburio 68 m, vaults 45 m, the Madonnina 4.16 m at 108.5 m; Milan Cathedral: apse windows 20.7 × 8.5 m; the terraces\' and spires\' levels, the front\'s openings and colours by eye',
  ],
  dimensionsMeters: [91.2, MILAN.top, 160.2],
  anchor: [9.191611, 45.464185],
  // +z to the west front and the square, +x to the south
  heading: -90.45 * Math.PI / 180,
  bounds: [-45.6, -3, -78.9, 45.6, MILAN.top, 81.3],
  lods: [440, 1300],
  clear: box(-46, -80, 46, 80),
  collider: milanSolids(),
  status: 'review_needed',
  assetRequests: [],
};
