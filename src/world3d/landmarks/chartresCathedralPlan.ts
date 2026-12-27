import type { Landmark, LandmarkSolid } from './registry.ts';

// Chartres Cathedral, metres; z to the Royal Portal, x to the south. The plan (two unlike west towers,
// buttress lines, broad transept with its porches, the towers beside the choir, seven chapels deep and
// shallow by turns, St Piat's chapel behind) follows the tiles' building parts
// (scripts/landmark-plan.mjs); the old spire 105 m, the new one 115, ridge 51, roses 12 and 10.5 across
// as published; the storeys' levels by eye.
export const CHARTRES = {
  vessel: 9, aisle: 18, aisleTop: 15.6, lean: 21, eaves: 38.4, ridge: 51, out: 3.7,
  nave: [28.2, 35.2, 42.4, 49, 56.2], back: 61, front: 74.4,
  /** the transept: the arm up to its front block, the block's far side, its half length, the vessel's walls, the porch */
  transept: { inner: 24.5, end: 32.4, z: 6.8, half: 15.7, v: 7.6, porch: 37, porchHalf: 13.1, top: 41 },
  /** the choir: its outer wall, the buttresses, the two towers (x of the middle, z, half side, top) */
  choir: 24.7, choirZ: -9, choirLines: [-15.4], stump: { x: 19.8, z: -25, half: 4.1, top: 40 },
  /** the round end: its middle, the ring's wall between the chapels, the chapels by turns: corners [along, out] */
  apse: -30.5, ring: 20.8, shallow: [[3.5, 21], [2, 24.7]], deep: [[5.2, 20.4], [5.7, 25.2], [2.5, 29.4]],
  /** the west towers' middles and half side; the levels of their storeys */
  tower: { x: 15.9, z: 68, half: 7 }, floors: [15, 29, 43.5],
  old: 105, high: 115, rose: { y: 31.2, r: 6 },
  /** St Piat's chapel behind the apse, its two round turrets; the sacristy north of the choir: x0, z0, x1, z1, eaves, ridge */
  piat: [0.5, -73.9, 9.2, -57.6, 13, 21], turrets: [[-1.6, -73.7], [11.3, -73.9]], sacristy: [-43.6, -24.8, -30, -13.6, 13.5, 22],
  /** the Vendôme chapel in the nave's south side: x, z from and to */
  vendome: [21.7, 28.6, 34.8],
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const pair = (s: number, a: number, b: number, z0: number, z1: number) => box(Math.min(s * a, s * b), z0, Math.max(s * a, s * b), z1);
const oct = (x: number, z: number, r: number): [number, number][] => Array.from({ length: 8 }, (_, k) => [x + Math.cos((k + 0.5) * Math.PI / 4) * r, z + Math.sin((k + 0.5) * Math.PI / 4) * r]);

/** The choir's outer wall from the south side round the seven chapels to the north. */
export function chartresRing(): [number, number][] {
  const C = CHARTRES, out: [number, number][] = [[C.choir, C.apse + 0.4]];
  for (let k = 0; k < 7; k++) {
    const a = (k + 0.5) / 7 * Math.PI, c = Math.cos(a), s = Math.sin(a), p = k % 2 ? C.deep : C.shallow, at = (t: number, r: number): [number, number] => [c * r + s * t, C.apse - s * r + c * t];
    out.push(...p.map(([t, r]) => at(t, r)), ...p.slice().reverse().map(([t, r]) => at(-t, r)));
  }
  out.push([-C.choir, C.apse + 0.4]);
  return out;
}

export function chartresSolids(): LandmarkSolid[] {
  const C = CHARTRES, T = C.transept, W = C.tower, S = C.stump, out: LandmarkSolid[] = [];
  const add = (ring: [number, number][], base: number, top: number) => out.push({ rings: [ring], base, top });
  add(box(-C.aisle, T.z, C.aisle, C.back), 0, C.aisleTop + 1);
  add([[C.choir, T.z], [-C.choir, T.z], ...chartresRing().reverse()], 0, C.aisleTop + 1);
  const end = (r: number): [number, number][] => Array.from({ length: 8 }, (_, k) => [-Math.cos(Math.PI * k / 7) * r, C.apse - Math.sin(Math.PI * k / 7) * r]);
  for (const [w, base, top] of [[1, C.aisleTop, C.eaves + 1], [0.5, C.eaves + 1, 45.5]] as const) {
    add([[C.vessel * w, C.back], [-C.vessel * w, C.back], ...end(C.vessel * w)], base, top);
    add(box(-T.end, T.z - T.v * w, T.end, T.z + T.v * w), base, top);
  }
  // the west front between its towers
  add(box(-9, C.back, 9, C.front), 0, 45);
  for (const s of [-1, 1]) {
    add(pair(s, W.x - W.half, W.x + W.half + 0.7, W.z - W.half, W.z + W.half + 0.4), 0, C.floors[2]);
    for (const z of C.nave) add(pair(s, C.aisle - 1.5, C.aisle + C.out, z - 1.3, z + 1.3), 0, 28);
    for (const z of C.choirLines) add(pair(s, C.choir - 4, C.choir + 2.6, z - 1.3, z + 1.3), 0, 28);
    add(pair(s, T.inner, T.end, T.z - T.half, T.z + T.half), 0, C.aisleTop + 4);
    for (const k of [-1, 1]) add(pair(s, T.inner, T.end, Math.min(T.z + k * T.v, T.z + k * T.half), Math.max(T.z + k * T.v, T.z + k * T.half)), C.aisleTop + 4, T.top);
    // the porch: its steps, its piers, the vaults over them
    add(pair(s, T.end, T.porch + 1.8, T.z - T.porchHalf, T.z + T.porchHalf), 0, 1);
    for (const z of [-12.4, -6, 6, 12.4]) add(pair(s, T.end, T.porch, T.z + z - 0.8, T.z + z + 0.8), 0, 7);
    add(pair(s, T.end, T.porch, T.z - T.porchHalf, T.z + T.porchHalf), 9.6, 14);
    add(pair(s, S.x - S.half, S.x + S.half, S.z - S.half, S.z + S.half), 0, S.top);
  }
  for (let k = 1; k < 7; k++) {
    const a = -Math.PI * k / 7, c = Math.cos(a), s = Math.sin(a), at = (r: number, q: number): [number, number] => [c * r - s * q, C.apse + s * r + c * q];
    add([at(18.4, -1), at(24.4, -1), at(24.4, 1), at(18.4, 1)], 0, 28);
  }
  // the new spire (north) and the old one (south)
  for (const [r, base, top] of [[6.4, C.floors[2], 62], [5, 62, 79], [2.6, 79, 98], [1, 98, 112]]) add(oct(-W.x, W.z, r), base, top);
  for (const [r, base, top] of [[6.4, C.floors[2], 62], [4.4, 62, 78], [2.4, 78, 93], [1, 93, 103]]) add(oct(W.x, W.z, r), base, top);
  for (const [x0, z0, x1, z1, eaves, ridge] of [C.piat, C.sacristy]) add(box(x0, z0, x1, z1), 0, (eaves + ridge) / 2);
  add(box(C.sacristy[2], -14.4, -C.choir, C.choirZ), 0, 10);
  for (const [x, z] of C.turrets) add(oct(x, z, 2.3), 0, 16);
  const [vx, v0, v1] = C.vendome;
  add(box(C.aisle, v0, vx, v1), 0, 15);
  return out;
}

export const CHARTRES_ENTRY: Landmark = {
  id: 'chartres_cathedral',
  name: 'Шартрский собор',
  city: 'Chartres',
  country: 'France',
  sourceRefs: [
    'OpenFreeMap tile (OSM building parts): anchor, turn, outline of towers, aisles, buttresses, transept, porches, choir towers, chapels, St Piat, sacristy (landmarks/chartresCathedralPlan)',
    'Wikipédia, Cathédrale Notre-Dame de Chartres: 130.2 m long without St Piat, front 47.65 m, transept 63.4 m, towers 105 and 115 m, ridge 51 m, vault 37.5 m, vessel 16.4 m, west rose 12 m, 16 kings, copper roof gone green; Chartres Cathedral (English): transept roses 10.5 m; the storeys\' levels, windows, tracery and colours by eye',
  ],
  dimensionsMeters: [83.9, CHARTRES.high, 153.9],
  anchor: [1.487919, 48.447868],
  heading: -43.5 * Math.PI / 180,
  bounds: [-44.7, -3, -76.5, 39.2, CHARTRES.high, 77.4],
  lods: [440, 1400],
  clear: box(-46, -78, 41, 78),
  collider: chartresSolids(),
  status: 'review_needed',
  assetRequests: [],
};
