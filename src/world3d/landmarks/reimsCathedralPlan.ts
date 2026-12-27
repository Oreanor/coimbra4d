import type { Landmark, LandmarkSolid } from './registry.ts';

// Reims Cathedral, metres; z to the west front and its square, x to the south (the Palais du Tau). The
// plan (front, towers, buttress lines, transept with its four towers, five round chapels) follows the
// tiles' building parts (scripts/landmark-plan.mjs); towers 81.5 m, the angel's flèche 87, roses 12.5
// and 9.65 across, the kings 4.5 m tall as published, ridge 58 as mapped; the storeys' levels by eye.
export const REIMS = {
  vessel: 9, aisle: 17.7, aisleTop: 17.6, lean: 22.4, eaves: 40.4, ridge: 58, out: 3.6,
  /** the buttress lines of the nave and of the choir */
  nave: [10.4, 17.5, 24.8, 31.7, 39.1, 46.2, 53.5], choir: [-37, -44], naveEnd: 60.2,
  /** the transept: the arms' ends, the aisles' and the high vessel's walls; the four towers' middles and half side */
  transept: { end: 28, z0: -31.2, z1: 4.3, v0: -21.4, v1: -5, out: 3.2 }, stump: { x: 20.9, z: [-1.75, -24.85], half: 5.8, top: 54 },
  /** the choir's end: the middle of the high wall's round and of the chapels' ring, the chapels' places on it (degrees), their corners [along, out] */
  apse: -49.7, ring: -45, chapels: [18, 54, 90, 126, 162], chapel: [[4.6, 17.2], [5.6, 21.5], [2.7, 26.2]],
  /** the west front: the plane of its wall, of the doors, the towers' middle and half side, its half width */
  front: 72.8, doors: 75.2, back: 60, tower: { x: 12.5, z: 66.6, half: 5.8 }, side: 22.2, porch: 15.6, gallery: 43.6, crown: 50.6, top: 81.5,
  rose: { y: 33.4, r: 6.25 }, angel: 87,
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const pair = (s: number, a: number, b: number, z0: number, z1: number) => box(Math.min(s * a, s * b), z0, Math.max(s * a, s * b), z1);

/** The choir's outer wall from the south side round the five chapels to the north. */
export function reimsRing(): [number, number][] {
  const R = REIMS, out: [number, number][] = [[R.aisle, R.ring]];
  for (const deg of R.chapels) {
    const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), far = deg === 90 ? 3 : 0, at = (t: number, r: number): [number, number] => [c * r + s * t, R.ring - s * r + c * t];
    const p = R.chapel.map(([t, r]) => [t, r + (r > 25 ? far : r > 20 ? far / 2 : 0)] as const);
    out.push(...p.map(([t, r]) => at(t, r)), ...p.slice().reverse().map(([t, r]) => at(-t, r)));
  }
  out.push([-R.aisle, R.ring]);
  return out;
}

export function reimsSolids(): LandmarkSolid[] {
  const R = REIMS, T = R.transept, S = R.stump, W = R.tower, out: LandmarkSolid[] = [];
  const add = (ring: [number, number][], base: number, top: number) => out.push({ rings: [ring], base, top });
  add([[R.aisle, R.back], [-R.aisle, R.back], ...reimsRing().reverse()], 0, R.aisleTop + 1);
  add(box(-T.end, T.z0, T.end, T.z1), 0, R.aisleTop + 1);
  const end = (r: number): [number, number][] => Array.from({ length: 8 }, (_, k) => [-Math.cos(Math.PI * k / 7) * r, R.apse - Math.sin(Math.PI * k / 7) * r]);
  for (const [w, base, top] of [[1, R.aisleTop, R.eaves + 1], [0.5, R.eaves + 1, 50.5]] as const) {
    const h = R.vessel * w, m = (T.v0 + T.v1) / 2, k = (T.v1 - T.v0) / 2 * w;
    add([[h, R.back + 0.5], [-h, R.back + 0.5], ...end(h)], base, top);
    add(box(-T.end, m - k, T.end, m + k), base, top);
  }
  // the west front, its doors' storey, the towers
  add(box(-19, R.back, 19, R.front), 0, R.crown);
  add(box(-R.side, R.front - 1, R.side, R.doors - 0.6), 0, R.porch + 1.5);
  for (const s of [-1, 1]) {
    add(pair(s, W.x - W.half, W.x + W.half, W.z - W.half, W.z + W.half), R.crown, R.top);
    for (const z of [61.6, 71.3]) add(pair(s, 18, R.side, z - 1.6, z + 1.6), 0, R.gallery);
    for (const z of [...R.nave, ...R.choir]) add(pair(s, R.aisle - 2.4, R.aisle + R.out, z - 1.35, z + 1.35), 0, 31);
    for (const z of S.z) {
      add(pair(s, S.x - S.half, S.x + S.half, z - S.half, z + S.half), 0, S.top);
      for (const e of [-1, 1]) add(pair(s, T.end - 1, T.end + T.out, z + e * 4.7 - 1.3, z + e * 4.7 + 1.3), 0, 36);
    }
  }
  for (let k = 1; k < 5; k++) {
    const a = -Math.PI * k / 5, c = Math.cos(a), s = Math.sin(a), at = (r: number, q: number): [number, number] => [c * r - s * q, R.ring + s * r + c * q];
    add([at(15.2, -1.1), at(R.aisle + R.out, -1.1), at(R.aisle + R.out, 1.1), at(15.2, 1.1)], 0, 31);
  }
  const oct = (z: number, r: number): [number, number][] => Array.from({ length: 8 }, (_, k) => [Math.cos((k + 0.5) * Math.PI / 4) * r, z + Math.sin((k + 0.5) * Math.PI / 4) * r]);
  add(oct(R.apse + 1, 2), R.ridge - 6, 70);
  add(oct(R.apse + 1, 0.9), 70, R.angel - 3);
  return out;
}

export const REIMS_ENTRY: Landmark = {
  id: 'reims_cathedral',
  name: 'Реймсский собор',
  city: 'Reims',
  country: 'France',
  sourceRefs: [
    'OpenFreeMap tile 14/8375/5609 (OSM building parts): anchor, turn, outline of front, aisles, buttresses, transept towers and chapels, ridge 58 m (landmarks/reimsCathedralPlan)',
    'Wikipédia, Cathédrale Notre-Dame de Reims: 149.17 m long, front 48.80 m, transept 61 m, towers 81.50 m, tour à l\'Ange 87 m, vault 38 m, aisles 16.5 m, roses 12.5 and 9.65 m, 56 kings about 4.5 m tall; the storeys\' levels, windows, tracery and colours by eye',
  ],
  dimensionsMeters: [63, REIMS.angel, 151.7],
  anchor: [4.033878, 49.253802],
  heading: -59 * Math.PI / 180,
  bounds: [-31.5, -3, -74.8, 31.5, REIMS.angel, 76.9],
  lods: [420, 1300],
  clear: box(-33, -77, 30.4, 77),
  collider: reimsSolids(),
  status: 'review_needed',
  assetRequests: [],
};
