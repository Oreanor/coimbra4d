import type { Landmark, LandmarkSolid } from './registry.ts';

// Notre-Dame de Paris, metres; z to the west front and its square, x to the south (the Seine). The
// plan (towers, vessel, tribunes, chapels, transept, sacristy) follows the tiles' building parts
// (scripts/landmark-plan.mjs); towers 69 m, flèche 96, front 41 across and 45 high without the towers,
// west rose 9.6 across, transept roses 13.1, columns of the open gallery 5.1 as published; the
// storeys' levels between them by eye.
export const NOTRE_DAME = {
  /** half widths: the high vessel, the tribunes over the inner aisles, the chapels' outer wall */
  vessel: 7.2, tribune: 14.2, outer: 23.9,
  /** their walls' tops, and how high the lean-to roofs climb behind them */
  outerTop: 11.2, terrace: 13, tribuneTop: 20.8, lean: 22.6, sill: 23.4, eaves: 33, ridge: 44,
  naveLines: [11.7, 17.4, 22.9, 28.6, 34.2, 40.1, 46.4], choirLines: [-18.2, -24.4, -30.7, -36.9, -43.2],
  /** the foot of the flying buttresses' piers: from and to, out from the axis */
  pier: [19.6, 24.4],
  transept: { z: -2.6, half: 7, end: 24.2, front: 26.2 },
  apse: -43.2,
  /** the west front: the towers' box (x either side, z), the plane of the doors, how far out the buttresses stand */
  tower: { x0: 6.3, x1: 20.5, z0: 51.2, z1: 64.4, top: 69 }, front: 67.4, side: 24.7,
  /** the front's levels: the kings, the Virgin's terrace, the open gallery, the towers' foot */
  kings: 16.8, terraceWest: 22.6, gallery: 37.2, towerFoot: 44.2, rose: { y: 30.1, r: 4.8 },
  spire: 96,
  /** the sacristy, its cross wing and the cloister round its court: x0, z0, x1, z1, eaves, ridge */
  annexes: [[34.7, -42.4, 45.4, -22, 10.5, 17], [45.4, -37.4, 52.4, -27.6, 10, 15], [24.6, -37.2, 34.7, -33.4, 4.6, 6.4], [24.6, -18.6, 45.2, -13, 4.6, 6.8], [36, -22, 44, -18.6, 4.6, 6]],
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** Points of the choir's round end at radius `r`, `n` sides from the south round the east to the north. */
export const apseRing = (r: number, n: number): [number, number][] => Array.from({ length: n + 1 }, (_, k) => {
  const a = -Math.PI * k / n;
  return [Math.cos(a) * r, NOTRE_DAME.apse + Math.sin(a) * r];
});

export function notreDameSolids(): LandmarkSolid[] {
  const N = NOTRE_DAME, T = N.transept, W = N.tower, out: LandmarkSolid[] = [];
  const add = (ring: [number, number][], base: number, top: number) => out.push({ rings: [ring], base, top });
  const body = (r: number, z1: number, n: number): [number, number][] => [[r, z1], [-r, z1], ...apseRing(r, n).reverse()];
  add(body(N.outer, W.z0, 12), 0, N.outerTop + 1);
  add(body(N.tribune, W.z0, 10), N.outerTop, N.tribuneTop + 1);
  add(body(N.vessel, 49.4, 5), N.tribuneTop, N.eaves + 1);
  add(body(N.vessel * 0.5, 49.4, 5), N.eaves + 1, 39.5);
  add(box(-T.end, T.z - T.half, T.end, T.z + T.half), 0, N.eaves + 1);
  // the buttresses either side of the transept's doors
  for (const s of [-1, 1]) for (const z of [T.z - T.half - 0.8, T.z + T.half + 0.8]) add(box(Math.min(s * (T.end - 1), s * T.front), z - 1.15, Math.max(s * (T.end - 1), s * T.front), z + 1.15), 0, 34);
  add(box(-T.end, T.z - T.half / 2, T.end, T.z + T.half / 2), N.eaves + 1, 39.5);
  // the west front: the doors' storey, the wall over it, the open gallery, the towers
  add(box(-W.x1, W.z0, W.x1, N.front), 0, N.terraceWest + 1.2);
  add(box(-W.x1, W.z0, W.x1, W.z1), N.terraceWest, N.gallery);
  for (const s of [-1, 1]) {
    add(box(Math.min(s * W.x0, s * W.x1), W.z0, Math.max(s * W.x0, s * W.x1), W.z1), N.gallery, W.top);
    for (const z of [52.4, 62.9]) add(box(Math.min(s * W.x1, s * N.side), z - 1.1, Math.max(s * W.x1, s * N.side), z + 1.1), 0, 40);
    for (const z of [...N.naveLines, ...N.choirLines]) add(box(Math.min(s * N.pier[0], s * N.pier[1]), z - 0.8, Math.max(s * N.pier[0], s * N.pier[1]), z + 0.8), 0, 23);
  }
  for (let k = 1; k < 5; k++) {
    const a = -Math.PI * k / 5, c = Math.cos(a), s = Math.sin(a), at = (r: number, q: number): [number, number] => [c * r - s * q, N.apse + s * r + c * q];
    add([at(N.pier[0], -0.8), at(N.pier[1], -0.8), at(N.pier[1], 0.8), at(N.pier[0], 0.8)], 0, 23);
  }
  const oct = (r: number): [number, number][] => Array.from({ length: 8 }, (_, k) => [Math.cos((k + 0.5) * Math.PI / 4) * r, T.z + Math.sin((k + 0.5) * Math.PI / 4) * r]);
  add(oct(2.8), 39.5, 64);
  add(oct(1.1), 64, 84);
  for (const [x0, z0, x1, z1, eaves, ridge] of N.annexes) add(box(x0, z0, x1, z1), 0, (eaves + ridge) / 2);
  return out;
}

export const NOTRE_DAME_ENTRY: Landmark = {
  id: 'notre_dame',
  name: 'Собор Парижской Богоматери',
  city: 'Paris',
  country: 'France',
  sourceRefs: [
    'OpenFreeMap tile 14/8298/5636 (OSM building parts): anchor, turn, the towers, vessel, tribunes, chapels, transept, sacristy (landmarks/notreDamePlan)',
    'Wikipédia, Cathédrale Notre-Dame de Paris: 127 × 48 m, towers 69 m, flèche 96 m, front 43.5 × 45 m, west rose 9.6 m, transept roses 13.1 m, gallery columns 5.1 m, 28 kings, vaults 33 m; Guilhermy and Viollet-le-Duc, Description de Notre-Dame: the front\'s storeys; levels between them, colours and dressing by eye',
  ],
  dimensionsMeters: [79.8, NOTRE_DAME.spire, 137.3],
  anchor: [2.349924, 48.853003],
  // +z to the west front, +x to the Seine
  heading: -115 * Math.PI / 180,
  bounds: [-26.4, -3, -68.2, 53.6, NOTRE_DAME.spire, 69.3],
  lods: [380, 1200],
  clear: box(-30, -70, 30, 70),
  // the sacristy; the presbytery by the south tower stays
  clearRings: [box(33, -44, 54, -12)],
  collider: notreDameSolids(),
  status: 'review_needed',
  assetRequests: [],
};
