import type { PastLook } from './past.ts';
import type { LandmarkSolid } from './registry.ts';
import { CRUZ, SANTA_CRUZ_FRAME, churchSolids, cloisterSolid, groundAt, rangeSolid, type Range } from './santaCruzPlan.ts';

// The monastery of Santa Cruz in 1650, in the frame of today's church (santaCruzPlan). It follows the CES project's
// reconstruction of 1834 (Rui Lobo, Mauro Costa Couceiro and others), taken back to the middle of the 1600s: the square
// block behind the chancel, the bulb on the bell tower, the lanterns on the dormitory's roof and the arch before the
// church's door came later. The plan of the courts is that of 1874, laid over the map tiles by the fountain of the
// Manga garden, which still stands. Today's streets go on through it: see `yard`.

type P = [number, number];
const N = CRUZ.nave;

export const MONASTERY = {
  /** heights of the ranges' eaves are over their own floors; the floors climb with the hill */
  ranges: {
    /** the long dormitory: its gable on the square, then eastward in two lengths as the ground climbs */
    dormitory: { box: [-57, -36, -44.7, 13.8], lift: 0.4, eaves: 14, ridge: 18.6, along: 'z', ends: ['open', 'gable'], dress: 'lf', hide: 'b', rows: [[1.5, 2.5, 0.5], [4.4, 5.3, 0.5], [6.8, 9, 0.62], [10.4, 12.7, 0.62]], bay: 4 },
    dormitoryEast: { box: [-57, -80, -44.7, -36], lift: 2.9, eaves: 11.5, ridge: 16.1, along: 'z', ends: ['gable', 'open'], dress: 'lb', hide: 'f', rows: [[1.9, 2.8, 0.5], [4.3, 6.5, 0.62], [7.9, 10.2, 0.62]], bay: 4 },
    /** the five bays on the square and the tall block beside the church, over an open porch */
    square: { box: [-44.7, 8.7, -21, 13.7], lift: -0.8, eaves: 12.4, ridge: 15, along: 'x', ends: ['open', 'open'], dress: 'f', hide: 'lrb', rows: [[2.9, 3.8, 0.5], [5.4, 7.6, 0.65], [9, 11.2, 0.65]], bay: 4.6 },
    popes: { box: [-21, -7.5, N.x0, 14.9], lift: -0.9, eaves: 15.6, ridge: 18.6, along: 'z', ends: ['hip', 'hip'], dress: 'b', hide: 'rfl', rows: [[5.4, 6.8, 0.5], [9, 10.5, 0.5], [12.6, 14.2, 0.5]], bay: 3.6 },
    gateNorth: { box: [-44.7, -17.4, -38.3, 8.7], lift: 0, eaves: 9.4, ridge: 11.4, along: 'z', ends: ['open', 'open'], hide: 'lrfb' },
    gateEast: { box: [-38.3, -17.4, N.x0, -7.5], lift: 0, eaves: 9.4, ridge: 12.6, along: 'x', ends: ['open', 'open'], dress: '', hide: 'lrf' },
    /** the parish church of São João and the low house behind it */
    parish: { box: [7.3, -7.8, 20.4, 15.3], lift: -0.7, eaves: 11.6, ridge: 15, along: 'z', ends: ['hip', 'hip'], dress: 'r', rows: [[7.6, 9.8, 0.6]], bay: 5.4 },
    parishHouse: { box: [12.1, -19.3, 19.4, -7.8], lift: 1.4, eaves: 6.6, ridge: 9, along: 'z', ends: ['open', 'open'], dress: 'rl', hide: 'fb', rows: [[1.2, 2.5, 0.5], [4, 5.5, 0.5]], bay: 3.6 },
    /** the chapter house and Saint Theotonius' chapel, east and south of the Cloister of Silence */
    chapter: { box: [-44.7, -64.8, 2, -51.2], lift: 2.4, eaves: 10.6, ridge: 14.6, along: 'x', ends: ['open', 'gable'], dress: 'r', hide: 'lb', rows: [[5, 7, 0.6]], bay: 4.4 },
    chapel: { box: [-8.6, -51.2, 8, -36], lift: 1.8, eaves: 7.6, ridge: 11, along: 'x', ends: ['open', 'gable'], dress: 'r', hide: 'l', rows: [[3.2, 5.6, 0.6]], bay: 4.6 },
    /** round the Manga garden */
    mangaNorth: { box: [-49.6, -100.3, -42.8, -80], lift: 4, eaves: 10, ridge: 12.6, along: 'z', ends: ['open', 'open'], dress: 'l', hide: 'fbr', rows: [[2, 2.9, 0.5], [5.8, 7.6, 0.6]], bay: 4.2 },
    mangaEast: { box: [-49.6, -111.8, -1.8, -100.3], lift: 4, eaves: 10, ridge: 13.8, along: 'x', ends: ['gable', 'gable'], dress: 'lrb', hide: 'f', rows: [[1.6, 3, 0.55], [5.6, 7.6, 0.6]], bay: 4.4 },
    mangaSouth: { box: [-3.9, -100.3, 2, -64.8], lift: 3.9, eaves: 9, ridge: 11.3, along: 'z', ends: ['open', 'open'], dress: 'r', hide: 'fl', rows: [[1.6, 3, 0.55], [5, 7, 0.6]], bay: 4.4 },
  } satisfies Record<string, Range>,
  /** the courts: open box, floor, arches a side along x and along z; `top`: the walls round them, over that floor */
  gate: { x0: -38.3, z0: -7.5, x1: -21, z1: 8.7, floor: -0.5, bays: [4, 4], tops: [9.9, 15.2, 12.1, 9.9] },
  manga: { x0: -42.8, z0: -100.3, x1: -3.9, z1: -64.8, floor: 3.2, bays: [8, 7], tops: [10.8, 9.7, 9.8, 10.8] },
  /** the domed fountain of 1533 and its four turrets */
  fountain: { x: -23.4, z: -82.4, arm: 5.2, pool: 8.4 },
  /** the old barn (Celeiro), as the tiles have it, drawn in two metres from the streets above and before it */
  barn: { ring: [[-84, -6.7], [-95.5, -12.9], [-86.1, -65.3], [-75.2, -63.7]] as P[], lift: 5.2, eaves: 8.6, ridge: 12.8 },
  /** the bell tower: the old castle-like tower below, the belfry over it, a low roof instead of the later bulb */
  tower: { x0: -82, x1: -71.3, z0: -80, z1: -66.4, lift: 5.6, base: 16, belfry: { x: -76.65, z: -71.6, half: 4.4 }, cornice: 30.5, roof: 33.4, tip: 36, low: [-79.5, -86.4, -72.2, -80] as const, lowTop: 8.5 },
  /** the yard between the dormitory and the barn: its western wall is left open where two streets of today cross */
  yard: { walls: [[-59.8, 12.9, -57, 13.6], [-83.7, -7.5, -71.2, -6.8]] as const, piers: [[-60.2, 13.25], [-70.8, -7.15]] as P[], top: 3.4, pier: 4.6 },
  /** the kitchen garden's wall east of the Manga garden */
  garden: { x0: -48.5, z0: -130.5, x1: -10.5, z1: -111.8, top: 2.2, thick: 0.5 },
  /** the low wall round the terrace before the church */
  terrace: { x0: -9.8, x1: 10.2, z0: 19, z1: 24.6, gap: 3.2, top: 0.85, thick: 0.45 },
} as const;

const M = MONASTERY;
const rect = (x0: number, z0: number, x1: number, z1: number): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** The garden's wall in short lengths that step up with the ground: x0, z0, x1, z1. */
export const gardenWalls = (): [number, number, number, number][] => {
  const { x0, z0, x1, z1, thick: t } = M.garden, out: [number, number, number, number][] = [];
  for (let k = 0; k < 6; k++) { const a = x0 + (x1 - x0) * k / 6, b = x0 + (x1 - x0) * (k + 1) / 6; out.push([a, z0, b, z0 + t]); }
  for (const x of [x0, x1 - t]) for (let k = 0; k < 3; k++) { const a = z0 + t + (z1 - z0 - t) * k / 3, b = z0 + t + (z1 - z0 - t) * (k + 1) / 3; out.push([x, a, x + t, b]); }
  return out;
};
/** The terrace's low walls: the two sides, and the front to either hand of the way in. */
export const terraceWalls = (): [number, number, number, number][] => {
  const { x0, x1, z0, z1, gap, thick: t } = M.terrace, m = CRUZ.front.x;
  return [[x0, z0, x0 + t, z1], [x1 - t, z0, x1, z1], [x0 + t, z1 - t, m - gap, z1], [m + gap, z1 - t, x1 - t, z1]];
};
const middle = ([x0, z0, x1, z1]: readonly number[]) => groundAt((x0 + x1) / 2, (z0 + z1) / 2);

export function monasterySolids(): LandmarkSolid[] {
  const T = M.tower, F = M.fountain, B = M.barn, Y = M.yard, wall = (b: readonly [number, number, number, number], top: number): LandmarkSolid => ({ rings: [rect(...b)], base: 0, top, lift: middle(b) });
  const { popes, ...ranges } = M.ranges, [px0, pz0, px1, pz1] = popes.box;
  return [
    ...churchSolids(true), cloisterSolid(-44.7, -51.2, -8.6, -17.4), ...Object.values(ranges).map((r) => rangeSolid(r)),
    // the tall block stands on columns in front
    rangeSolid({ ...popes, box: [px0, pz0, px1, pz1 - 2.8] }), { rings: [rect(px0, pz1 - 2.8, px1, pz1)], base: 4, top: popes.eaves, lift: popes.lift },
    { rings: [B.ring], base: 0, top: (B.eaves + B.ridge) / 2, lift: B.lift },
    { rings: [rect(T.x0, T.z0, T.x1, T.z1)], base: 0, top: T.base, lift: T.lift },
    { rings: [rect(T.belfry.x - T.belfry.half, T.belfry.z - T.belfry.half, T.belfry.x + T.belfry.half, T.belfry.z + T.belfry.half)], base: T.base, top: T.cornice, lift: T.lift },
    { rings: [rect(...T.low)], base: 0, top: T.lowTop, lift: T.lift + 0.5 },
    ...Y.walls.map((b) => wall(b, Y.top)), ...Y.piers.map(([x, z]) => wall([x - 0.55, z - 0.55, x + 0.55, z + 0.55], Y.pier)),
    ...gardenWalls().map((b) => wall(b, M.garden.top)), ...terraceWalls().map((b) => wall(b, M.terrace.top)),
    { rings: [rect(F.x - 2.4, F.z - 2.4, F.x + 2.4, F.z + 2.4)], base: 0, top: 6, lift: groundAt(F.x, F.z) },
    ...[-1, 1].flatMap((a) => [-1, 1].map((b): LandmarkSolid => ({ rings: [rect(F.x + a * F.arm - 1.4, F.z + b * F.arm - 1.4, F.x + a * F.arm + 1.4, F.z + b * F.arm + 1.4)], base: 0, top: 4, lift: groundAt(F.x, F.z) }))),
  ];
}

export const SANTA_CRUZ_PAST: PastLook[] = [{
  of: 'santa_cruz_coimbra', year: 1650,
  shows: [{
    id: 'santa_cruz_coimbra@1650',
    name: 'Монастырь Санта-Круш',
    city: 'Coimbra', country: 'Portugal',
    sourceRefs: [
      'Reconstruction followed: "Santa Cruz, 3D reconstruction of the monastery in 1834", CES, University of Coimbra (R. Lobo, M. Costa Couceiro and others, 2018-22), without what came after 1650: the reliquary block (c. 1731), the bell tower\'s bulb and the dormitory\'s roof lanterns (18th c.), the arch before the door (c. 1800)',
      'Courts and wings: the plan of 1874, laid over the map tiles by the Manga fountain; within a metre or two',
      'The front on the square: Magne\'s view of 1796; the dormitory was brought forward to it early in the 1600s; the double door of the 1520s and the low wall before the church (engraving of 1598) by description',
      'Bell tower: photographs before 1935 up to its cornice; the low roof over it from Baldi\'s view of 1669, a guess. Its base is drawn narrower than it was, between two streets of today',
      'Moved for today\'s streets: the dormitory\'s last thirty metres are narrower, the west wall of the yard is open at two streets',
      'Guesses: heights of the inner ranges, the windows on the courts, the chapel south of the cloister, the front of São João, the garden\'s beds',
    ],
    dimensionsMeters: [119, 42, 157],
    ...SANTA_CRUZ_FRAME,
    bounds: [-98.5, -4, -131.5, 21, 42.5, 25.5],
    lods: [380, 1300],
    clear: [[-58.5, 17.6], [-9.8, 17.6], [-9.8, 19.8], [10.2, 19.8], [10.2, 16.4], [21.2, 16.4], [20.6, -19.6], [18.6, -46.5], [15.8, -53.6], [12.6, -69.5], [6.6, -95], [6.6, -98.5], [-6, -126.5], [-48.6, -126.5], [-48.6, -92], [-60.2, -69.5], [-60.2, -10]],
    clearRings: [[[-83.4, -4], [-98.8, -12], [-89.3, -66.8], [-74.2, -64.6]]],
    collider: monasterySolids(),
    status: 'review_needed',
    assetRequests: [],
  }],
}];
