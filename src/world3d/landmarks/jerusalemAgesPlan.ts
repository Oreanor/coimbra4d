import { MOUNT_HEADING, mountPlace } from './jerusalemMountPlan.ts';
import type { P2 } from './rangePlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// What the Old City's years share (jerusalemAges1545Plan and the others): plain low houses of the town's stone, and
// rows of them where today a modern church, school or synagogue stands. The outlines are those blocks' own, so no
// street is narrowed. Metres, in the plan of the Mount (jerusalemMountPlan); heights over the sea in the game's ground.

/** A house: its middle, its turn (degrees), half its width and depth, the ground at its door, its height, the side of
 *  the door (0 south, 1 east, 2 north, 3 west, before the turn), 1 a low dome, 2 a room on the roof. */
export type House = readonly [x: number, z: number, turn: number, a: number, b: number, ground: number, h: number, door: number, kind: number];
const r2 = (v: number) => Math.round(v * 100) / 100;
export const PARAPET = 0.6;
/** Its outline, the corners from the south-west one by the south and the east: side `i` runs from corner i to the next. */
export function houseRing([x, z, turn, a, b]: House, grow = 0): P2[] {
  const t = turn * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), p = a + grow, q = b + grow;
  return ([[-p, q], [p, q], [p, -q], [-p, -q]] as P2[]).map(([u, v]) => [r2(x + u * c - v * s), r2(z + u * s + v * c)]);
}
const at = (ring: readonly P2[], o: P2): P2[] => ring.map(([x, z]) => [r2(x - o[0]), r2(z - o[1])]);
export const houseSolids = (houses: readonly House[], o: P2, level: number): LandmarkSolid[] =>
  houses.map((h) => ({ rings: [at(houseRing(h), o)], base: 0, top: r2(h[6] + PARAPET), lift: r2(h[5] - level) }));

/** The box round solids, `up` metres over the highest and `down` under the lowest (the footings, which are only drawn). */
export function boundsAround(solids: readonly LandmarkSolid[], up: number, down = 4): Landmark['bounds'] {
  const all = solids.flatMap((s) => s.rings[0]), x = all.map((p) => p[0]), z = all.map((p) => p[1]);
  return [Math.min(...x) - 2, Math.min(...solids.map((s) => Math.min(0, s.base) + (s.lift ?? 0))) - down, Math.min(...z) - 2, Math.max(...x) + 2, Math.max(...solids.map((s) => s.top + (s.lift ?? 0))) + up, Math.max(...z) + 2].map(r2) as Landmark['bounds'];
}
export const sizeOf = (b: Landmark['bounds']): [number, number, number] => [b[3] - b[0], b[4] - b[1], b[5] - b[2]].map((v) => Math.round(v * 10) / 10) as [number, number, number];

/** A part of a landmark's walls: those whose middle passes `stays`. */
export const lessSolids = (solids: readonly LandmarkSolid[], stays: (x: number, z: number, s: LandmarkSolid) => boolean) => solids.filter((s) => {
  const r = s.rings[0]; return stays(r.reduce((m, p) => m + p[0], 0) / r.length, r.reduce((m, p) => m + p[1], 0) / r.length, s);
});

type Row = { id: string; zero: P2; level: number; clear: readonly P2[]; houses: readonly House[] };
// (by city/ages2.py: the blocks' outlines cut into houses of some 10 m, the ground as the game draws it)
export const ROWS: readonly Row[] = [
  {
    id: 'muristan', zero: [-505, 20], level: 765.9, clear: [[-446.62, -34.98], [-444.24, -3.76], [-577.01, 84.32], [-466.75, -30.86], [-582.33, 89.51]],
    houses: [
      [-469.63, -24.34, 99, 6.04, 5.64, 763.4, 6.8, 2, 1], [-458.49, -22.58, 99, 6.04, 5.64, 763, 4.8, 2, 1], [-447.35, -20.82, 99, 6.04, 5.64, 762.1, 7.8, 0, 0],
      [-467.75, -36.27, 99, 6.04, 5.64, 763.2, 5, 2, 0], [-456.6, -34.51, 99, 6.04, 5.64, 762.8, 5, 2, 0], [-445.46, -32.75, 99, 6.04, 5.64, 762.2, 6.4, 0, 2],
      [-443.58, -44.67, 99, 6.04, 5.64, 762.2, 7.2, 0, 0], [-432.44, -42.91, 99, 6.04, 5.64, 761.8, 5.4, 0, 1], [-441.77, 10.99, 5.8, 3.06, 5.83, 762.2, 4.6, 3, 1],
      [-437.54, -0.3, 5.8, 6.12, 5.83, 761.8, 4.6, 3, 2], [-439.39, -12.21, 5.8, 3.06, 5.83, 761.9, 6.8, 3, 1], [-449.71, -1.55, 5.8, 6.12, 5.83, 762.3, 4.8, 3, 0],
      [-448.67, -11.7, 5.8, 6.12, 4.37, 762.2, 7.8, 3, 0], [-461.96, -2.07, 5.8, 6.12, 3.64, 763.3, 5, 1, 0], [-582.16, 76.87, 10, 4.56, 5.07, 774.1, 5, 2, 0],
      [-581.68, 87.25, 10, 2.28, 5.07, 775.4, 6.4, 0, 1], [-573.17, 78.45, 10, 4.56, 5.07, 773.7, 7.2, 1, 2], [-574.94, 88.44, 10, 4.56, 5.07, 775.1, 5.4, 0, 2],
      [-564.19, 80.04, 10, 4.56, 5.07, 773.2, 5.4, 1, 1], [-565.95, 90.03, 10, 4.56, 5.07, 774.6, 4.6, 0, 0],
    ],
  },
  {
    id: 'south', zero: [-350, 230], level: 764.9, clear: [[-422.61, 233.47], [-271.3, 229.71], [-422.69, 233.5], [-425.58, 232.05]],
    houses: [
      [-426.43, 228.03, 11.5, 4.83, 4.57, 767.6, 6.8, 2, 0], [-428.25, 236.98, 11.5, 4.83, 4.57, 767.7, 4.8, 2, 0], [-416.97, 229.96, 11.5, 4.83, 4.57, 767.1, 7.8, 2, 0],
      [-418.79, 238.91, 11.5, 4.83, 4.57, 767.3, 7.8, 2, 2], [-276.77, 230.64, 5.2, 6.37, 7.85, 756.9, 5, 3, 2], [-266.3, 229.4, 5.2, 6.6, 3.4, 753, 5.4, 0, 1],
    ],
  },
  {
    id: 'square', zero: [-200, 150], level: 734.3, clear: [[-184.02, 104.85], [-225.83, 188.7]],
    houses: [
      [-167.15, 103.63, 175, 4.67, 6.03, 726, 6.4, 2, 0], [-176.45, 104.44, 175, 4.67, 6.03, 728.4, 7.2, 2, 0], [-185.75, 105.25, 175, 4.67, 6.03, 730.8, 5.4, 2, 0],
      [-194.79, 109.06, 175, 4.67, 3.01, 733.1, 5.4, 2, 0], [-234.57, 179.57, 176.4, 5.31, 5.25, 747.4, 4.6, 3, 0], [-233.91, 190.05, 176.4, 5.31, 5.25, 746.8, 6.8, 3, 1],
      [-233.24, 200.53, 176.4, 5.31, 5.25, 744.5, 4.8, 0, 2], [-223.31, 189.38, 176.4, 5.31, 5.25, 743.3, 7.8, 3, 0], [-225.29, 200.03, 176.4, 2.66, 5.25, 742, 7.8, 0, 1],
    ],
  },
  {
    id: 'north', zero: [-68, -256], level: 741.9, clear: [[-64.67, -259.2], [-94.24, -246.7], [-105.16, -269.61], [-116.98, -251.48]],
    houses: [
      [-28.3, -239.26, 5, 5.63, 5.34, 739.1, 5, 2, 0], [-27.37, -249.89, 5, 5.63, 5.34, 739.8, 6.4, 2, 2], [-26.45, -260.53, 5, 5.63, 5.34, 743.7, 7.2, 0, 0],
      [-25.53, -271.16, 5, 5.63, 5.34, 745.6, 7.2, 0, 0], [-39.51, -240.24, 5, 5.63, 5.34, 739.1, 5.4, 2, 1], [-36.92, -270.14, 5, 5.63, 3.34, 745.6, 4.6, 0, 0],
      [-50.73, -241.21, 5, 5.63, 5.34, 739.9, 6.8, 0, 1], [-48.19, -270.45, 5, 5.63, 2.67, 745.9, 4.8, 0, 0], [-61.94, -242.18, 5, 5.63, 5.34, 739.9, 4.8, 0, 2],
      [-59.4, -271.42, 5, 5.63, 2.67, 746.5, 7.8, 0, 0], [-93.81, -244.86, 5.3, 5.74, 4.46, 739.9, 5, 3, 0], [-104.98, -248.59, 5.3, 5.74, 7.14, 741.3, 6.4, 1, 1],
      [-116.8, -269.79, 1.6, 5.81, 2.58, 747.3, 7.2, 3, 2], [-105.19, -269.46, 1.6, 5.81, 2.58, 747, 7.2, 2, 1], [-93.58, -269.13, 1.6, 5.81, 2.58, 746.3, 5.4, 2, 1],
      [-116.98, -251.48, 89.9, 7.29, 3.33, 742.5, 4.6, 2, 2],
    ],
  },
  {
    id: 'market', zero: [-435, -130], level: 763.4, clear: [[-463.37, -120.3], [-450.96, -131.38], [-447.56, -150.67], [-474.25, -158.46], [-498.22, -168.49], [-431.67, -149.6], [-426.43, -132.53], [-419.91, -145.41], [-406.38, -138.9], [-426.01, -113.72]],
    houses: [
      [-463.65, -119.27, 94.8, 5.71, 4.06, 764.3, 6.8, 3, 0], [-451.04, -130.15, 97.2, 7.46, 3.8, 764.3, 4.8, 1, 0], [-447.56, -150.67, 4.8, 5.62, 3.05, 765, 4.8, 0, 2],
      [-483.92, -159.14, 4, 4.85, 2.55, 766.1, 7.8, 1, 2], [-474.25, -158.47, 4, 4.85, 2.55, 765.9, 5, 1, 1], [-464.57, -157.79, 4, 4.85, 2.55, 765.6, 6.4, 1, 1],
      [-502.57, -162.71, 92.6, 5.88, 4.1, 766.9, 6.4, 1, 2], [-494.37, -162.34, 92.6, 5.88, 4.1, 766.6, 7.2, 1, 0], [-502.04, -174.46, 92.6, 5.88, 4.1, 766.9, 5.4, 1, 0],
      [-493.84, -174.09, 92.6, 5.88, 4.1, 766.6, 4.6, 1, 0], [-429.25, -150, 1.9, 4.3, 6.85, 764.3, 6.8, 2, 2], [-437.93, -147.72, 1.9, 4.3, 4.28, 764.5, 6.8, 2, 2],
      [-431.71, -132.94, 4.6, 5.35, 4.59, 763.4, 4.8, 0, 1], [-421.05, -132.09, 4.6, 5.35, 4.59, 763.5, 7.8, 0, 2], [-419.89, -145.5, 97.4, 5.59, 4.82, 763.9, 5, 3, 0],
      [-407.01, -134.61, 98.3, 4.31, 3.56, 763.1, 6.4, 0, 0], [-405.76, -143.15, 98.3, 4.31, 3.56, 763.3, 6.4, 0, 0], [-420.23, -106.65, 5, 5.86, 5.02, 762.7, 7.2, 3, 0],
      [-431.9, -107.68, 5, 5.86, 5.02, 763.1, 5.4, 0, 2], [-431.01, -117.69, 5, 5.86, 5.02, 763.3, 4.6, 0, 0],
    ],
  },
  {
    id: 'apse', zero: [-485, -125], level: 766.2, clear: [[-487.19, -110.8], [-471.62, -128.22], [-479.94, -146.6], [-468.2, -133.97]],
    houses: [
      [-477.37, -109.06, 93.7, 5.32, 5.12, 765.1, 6.8, 1, 2], [-478.06, -98.44, 93.7, 5.32, 5.12, 764.9, 5, 1, 0], [-488.28, -99.1, 93.7, 5.32, 5.12, 766.1, 5, 1, 0],
      [-498.51, -99.75, 93.7, 5.32, 5.12, 766.6, 6.4, 1, 0], [-462.18, -140.58, 5.6, 6.24, 5.42, 765, 4.6, 1, 0], [-463.24, -129.78, 5.6, 6.24, 5.42, 765.2, 6.8, 2, 0],
    ],
  },
];

/** The rows of a year, as pieces of its look; `of`: the look's key. */
export const rowEntries = (of: string, ids: readonly string[] = ROWS.map((r) => r.id)): Landmark[] => ROWS.filter((r) => ids.includes(r.id)).map((r) => {
  const collider = houseSolids(r.houses, r.zero, r.level), bounds = boundsAround(collider, 3.4);
  return {
    id: `${of}-${r.id}`, name: 'Дома старого города', city: 'Jerusalem', country: 'Jerusalem', anchor: mountPlace(...r.zero), heading: MOUNT_HEADING,
    sourceRefs: ['OpenFreeMap tiles 14/9795/6664-6665: the outlines of today\'s blocks on the place', 'A guess: the houses themselves, plain ones of one or two storeys as elsewhere in the old town'],
    dimensionsMeters: sizeOf(bounds), bounds, lods: [220, 700], clear: [], clearRings: r.clear.map(([x, z]) => at([[x - 1, z - 1], [x + 1, z - 1], [x + 1, z + 1], [x - 1, z + 1]], r.zero)), collider, status: 'review_needed', assetRequests: [],
  };
});
