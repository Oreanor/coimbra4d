import type { Landmark, LandmarkSolid } from './registry.ts';
import { curtainSolids, gatewaySolids, groundOn, towerSolids, type Curtain, type Gateway, type P2, type Tower } from './fortPlan.ts';
import { DERBENT_ANCHOR } from './derbentWallsPlan.ts';

// Naryn-Kala, the citadel of Derbent on its spur over the town: the ring of walls with its small square towers after the
// outline in OpenStreetMap, the eastern gate in the house of the khan's chancery, Dag-Kapy to the mountains, and what
// stands inside (the guardhouse of 1828, the khans' baths, the ruin of their palace, the old cistern). The walls down to
// the sea are pieces of their own (derbentWallsPlan). Plain numbers, no three.js.
//
// Frame: +x east, +z south, metres from the anchor inside the citadel; everything rises and falls with the relief.

export const narynGround = groundOn({ x0: -140, z0: -200, step: 20, nx: 13, heights: [
  -52.1, -52.6, -51.1, -44.6, -39.2, -41.4, -43.1, -41.8, -42.4, -44.9, -47.5, -52, -57.2,
  -49.3, -44.9, -39.3, -26.8, -18.7, -21, -24.4, -27.2, -30.5, -36, -41.9, -48.4, -54.7,
  -42.1, -34.4, -23, -13.2, -11.1, -12.6, -13.8, -16, -19.4, -27.1, -35.7, -43.4, -50.4,
  -31.8, -22, -11.9, -5.8, -6, -6.1, -6.1, -8.9, -13.4, -20.9, -30.7, -38.3, -46.5,
  -23.8, -14.1, -5.4, -1, 0.3, 0.4, -1.2, -5, -11.5, -18.5, -26.9, -34.8, -43.6,
  -23.4, -11.1, -0.6, 3.1, 4.3, 3.9, 0.6, -4.7, -11.2, -16.7, -24, -31.5, -40,
  -20.7, -9.3, 2.5, 7.4, 6.6, 3.9, -0.1, -5.4, -11.3, -16.2, -21.6, -27.6, -36,
  -16.4, -5.3, 5.5, 10.4, 8.9, 4, -0.3, -5.3, -10.6, -15.7, -20.1, -24, -31.7,
  -14, -4.2, 4.3, 10.1, 9.6, 4.6, 0.4, -4.1, -9.7, -15.7, -20, -23.1, -29.3,
  -11.8, -3.2, 3.3, 7.8, 8.1, 5.1, 2.1, -1.9, -7.6, -14.5, -20, -24.3, -29.6,
  -8.6, -2.1, 2.2, 5.9, 6.4, 5.2, 3.3, 0, -4.8, -11.9, -19.4, -26, -30.7,
  -5.7, -2, 1.5, 4.3, 5.6, 5.2, 3.6, 1.9, -2.5, -9.6, -18.7, -24.9, -29.2,
  -3.9, -2.2, 1.6, 4.7, 6.5, 5.4, 4.5, 3.3, -1.3, -9.2, -18, -22.6, -26.4,
  -3, -0.8, 2.4, 5.4, 6.2, 6.3, 5.8, 4.2, -0.5, -8.7, -16, -20.1, -23.7,
  -1, 0.7, 3.6, 6.3, 7.3, 6.3, 4.9, 3.4, 0, -5.8, -11.6, -17.1, -21.7,
  0.9, 4.5, 5.7, 8.1, 9.1, 7.4, 4.6, 3.5, 1.4, -1.2, -6.5, -13.5, -20.2,
  6.9, 8.8, 11.2, 10.8, 10.8, 8.7, 6.4, 5.7, 5.1, 2.4, -3.1, -10.1, -19.4,
] });

const wall = (h: number, line: P2[]): Curtain => ({ line, t: 2.9, h, mh: 1.9, foot: -9 });
/** clockwise from the north corner, their outer face; higher over the town than on the ravine's edge */
export const NARYN_WALLS: readonly Curtain[] = [
  wall(10.5, [[15, -163.4], [17, -161.8], [32.2, -149.7], [37.4, -140.9], [43.6, -130.8], [47.8, -116.4], [49, -112.4]]),
  wall(11.5, [[48.9, -112.6], [49.9, -108.3], [53.5, -94.4], [55.4, -86]]),
  wall(12, [[59.4, -71.6], [61.1, -69.8], [63.9, -58.2], [65.3, -46]]), wall(12, [[63.4, -41], [61.9, -27]]),
  wall(11, [[53.6, -18.9], [40.5, -13.1], [26.8, -3.9], [18.6, 6.7], [13.2, 19]]), wall(10.5, [[12.4, 21], [1.4, 43.8]]), wall(10, [[0.9, 46], [-6.2, 58.2], [-15.7, 66.9], [-16.8, 67.6]]),
  wall(9.5, [[-18, 68.2], [-28.5, 73], [-40.6, 81.6], [-41.6, 82.6]]), wall(9.5, [[-43.6, 84.6], [-66.9, 94.8], [-68, 95]]),
  wall(9, [[-69.2, 92], [-68.9, 90.5], [-74.4, 53], [-74.6, 51]]), wall(9, [[-75.2, 50], [-82.1, 10.7], [-82.4, 9]]),
  wall(9, [[-87, -9.8], [-115.6, -3.45]]), wall(9, [[-114.4, -10], [-109.3, -51.9], [-109, -54]]), wall(9.5, [[-108.6, -55], [-102.9, -85.5], [-102.7, -87]]),
  wall(10, [[-102.6, -88.6], [-97, -116.5], [-88.8, -135.2], [-71.7, -141.8], [-62.4, -145.6], [-49.7, -147.9], [-12.7, -161.5], [-4.1, -162.5], [7, -164.3]]),
];
const box = (h: number, ring: P2[]): Tower => ({ x: ring.reduce((s, p) => s + p[0] / 4, 0), z: ring.reduce((s, p) => s + p[1] / 4, 0), r: 0, n: 4, ring, h, mh: 1.9, foot: -10, batter: 0.2 });
const round = (x: number, z: number, r: number, n: number, h: number): Tower => ({ x, z, r, n, h, mh: 1.9, foot: -10, batter: 0.3 });
export const NARYN_TOWERS: readonly Tower[] = [
  round(11, -165.4, 5.6, 12, 13), round(50.6, -112.2, 3.5, 12, 13), box(14, [[60.2, -47], [66.9, -46.6], [66.5, -39.7], [60, -39.6]]), round(57, -24, 6.2, 14, 14.5),
  box(12.6, [[15.5, 19.3], [14.3, 22.5], [9.8, 20.8], [11, 17.6]]), box(12.4, [[5.1, 44.5], [3.5, 47.6], [-0.9, 45.4], [0.7, 42.2]]), box(12, [[-12.3, 71.8], [-15.2, 72.9], [-19.8, 67.4], [-16.6, 64.6]]),
  box(11.6, [[-35.5, 89.1], [-39.5, 91], [-45.4, 83.6], [-41, 80.2]]), box(12, [[-66.5, 96.3], [-71.8, 98.1], [-74.1, 92.6], [-68.6, 90.4]]), box(11, [[-77.8, 52], [-78.3, 49.2], [-71.2, 47.8], [-70.7, 50.8]]),
  box(11.6, [[-90.6, 12], [-91.5, 7], [-82.6, 5.4], [-80.9, 10.4]]), box(11.6, [[-92.6, 1.1], [-94.1, -8.3], [-85, -9.8], [-83.4, -0.4]]), box(11, [[-116.8, -3.2], [-117.8, -12.9], [-112.2, -13.6], [-111.2, -4.4]]),
  box(11, [[-111.6, -52.4], [-110.7, -56.8], [-105.8, -55.9], [-106.7, -51.5]]), box(11.6, [[-105.1, -85.9], [-104.4, -90.2], [-99.6, -89.4], [-100.4, -85.1]]),
];
const unit = (x: number, z: number): { nx: number; nz: number } => { const l = Math.hypot(x, z); return { nx: x / l, nz: z / l }; };
export const NARYN_GATES: { town: Gateway; mountain: Gateway } = {
  // the house over the gate to the town, two storeys on a slope; the ground climbs 4 m through it
  town: { x: 63.2, z: -79.7, ...unit(0.957, -0.287), w: 9.2, t: 10.2, h: 11, mh: 0, half: 1.9, spring: 4.6, rise: 1.7, foot: -10 },
  mountain: { x: -83.6, z: 2.6, ...unit(-0.983, 0.18), w: 3.4, t: 4.2, h: 9.6, mh: 1.9, half: 1.9, spring: 3, rise: 1.8, foot: -8 },
};
export const NARYN = {
  guard: [[4.4, -52.2], [16.4, -55.7], [21.7, -38.4], [9.3, -34.9]] as P2[],
  baths: [[-36.5, -65.3], [-58, -60.2], [-61.6, -72.6], [-39.6, -77.4]] as P2[],
  /** the palace's ruin, the outer face clockwise, the portal in its south side */
  palace: [[26.6, -99.6], [38.6, -103], [41.2, -96.9], [28.8, -93.6]] as P2[],
  pavilion: [[12.8, -100], [15.9, -100.9], [17.3, -96.9], [14.2, -96]] as P2[],
  cistern: [[-62.9, -111.1], [-66, -123], [-61.1, -123.9], [-58, -112]] as P2[],
} as const;
export const midOf = (ring: readonly P2[]): P2 => [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length];
export const narynLift = (ring: readonly P2[]) => Math.round(narynGround(...midOf(ring)) * 100) / 100;

/** the guardhouse stands with its porch on the ground, the lower side on a tall foot */
export const GUARD_LIFT = Math.round((narynGround(5, -43) - 0.4) * 100) / 100;

export function narynKalaSolids(raise = 0): LandmarkSolid[] {
  const G = narynGround, up = <T extends { h: number }>(o: T): T => raise ? { ...o, h: o.h + raise } : o;
  return [
    ...NARYN_TOWERS.flatMap((t) => towerSolids(up(t), G)), ...NARYN_WALLS.flatMap((w) => curtainSolids(up(w), G)), ...gatewaySolids(up(NARYN_GATES.town), G), ...gatewaySolids(up(NARYN_GATES.mountain), G),
  ];
}
const house = (ring: readonly P2[], top: number): LandmarkSolid => ({ rings: [ring.map(([x, z]): P2 => [x, z])], base: -4, top, lift: narynLift(ring) });

export const DERBENT_NARYN_KALA_ENTRY: Landmark = {
  id: 'derbent_naryn_kala', name: 'Крепость Нарын-Кала', city: 'Derbent', country: 'Russia', anchor: [...DERBENT_ANCHOR], heading: 0,
  // the whole ring of walls and all inside
  clear: [[18, -162], [34, -150], [48, -131], [53, -110], [56, -90], [67, -89], [68, -45], [64, -27], [55, -15], [28, -3], [17, 24], [2, 50], [-16, 69], [-40, 83], [-66, 95], [-72, 90], [-81, 12], [-92, 5], [-95, -7], [-116, -2], [-111, -55], [-98, -118], [-89, -136], [-13, -162]],
  // the outline of the walls comes in three pieces, one with its middle just outside
  clearRings: [[[36, -122], [50, -122], [50, -108], [36, -108]]],
  bounds: [-118.6, -10, -171.6, 67.4, 16.6, 98.7], dimensionsMeters: [186, 26.6, 270.3],
  collider: [...narynKalaSolids(), { ...house(NARYN.guard, 6.6), base: -6, lift: GUARD_LIFT }, house(NARYN.baths, 3.2), house(NARYN.palace, 4.6), house(NARYN.pavilion, 4.2), house(NARYN.cistern, 1.9)],
  lods: [420, 1500],
  sourceRefs: [
    'Outline of the walls with fifteen towers and two gates: OpenStreetMap relation 19337633; the buildings inside: OpenFreeMap tiles z14',
    'ru.wikipedia.org/wiki/Naryn-Kala: 4.5 ha, about 180 x 255 m, walls 2.5-3.5 m thick and up to 20-25 m high in places, towers 20-30 m apart, the guardhouse of 1827-1828 in the classical manner, the khans\' baths, portal and part of the walls of their palace; UNESCO (list/1070): walls 10-15 m high, over 700 m long',
    'By eye: the height of each stretch (9 to 12 m and the battlements), the houses\' heights and fronts; which of the houses in the map is the guardhouse (taken as the one at 13, -45)',
  ],
  assetRequests: [], status: 'review_needed',
};
