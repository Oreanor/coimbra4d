import type { Landmark, LandmarkSolid } from './registry.ts';
import { boundsOf, curtainSolids, gatewaySolids, groundOn, towerSolids, type Curtain, type Gateway, type P2, type Tower } from './fortPlan.ts';

// Narikala, the fortress on the ridge over old Tbilisi: the long narrow upper part with the ruin of the Istanbul Tower at
// its high west end, the square lower court with the church of St Nicholas, round turrets towards the town, the gate in its
// tower on the east side. The outline is OpenStreetMap's. Plain numbers, no three.js.
//
// Frame: +x east, +z south, metres from the anchor on the neck between the two parts; the walls follow the relief.

export const narikalaGround = groundOn({ x0: -120, z0: -100, step: 20, nx: 13, heights: [
  -0.9, -0.2, -3.6, -10.7, -16.5, -19.3, -22.3, -26.3, -30.4, -35.9, -39.8, -44.2, -48,
  9.2, 13.5, 11.9, 2.9, -6.3, -11.8, -13.9, -17.2, -22.1, -27.1, -35.7, -41.5, -45.9,
  21.9, 23, 20.1, 13.3, 3.9, -2.3, -3.9, -6.8, -12.6, -18.6, -28.8, -37.4, -43,
  28.2, 24.1, 19.7, 15.2, 9.4, 4.1, 3.2, 0.7, -6.1, -12.5, -22.4, -31.9, -38.9,
  22.3, 19.4, 15.1, 11.9, 9.1, 6.8, 4.1, 1, -4.4, -10.4, -19.3, -27.1, -35.6,
  12.9, 12.4, 10.2, 6.6, 5, 2.7, 0, -3.1, -8.3, -13.2, -19.7, -25.6, -33,
  6.2, 3.2, 3.8, 1.9, -1, -4.5, -6.2, -8.3, -13.1, -18.3, -21.7, -27.7, -33.1,
  -0.3, -4.2, -5, -5, -8.1, -10.8, -12.1, -13.9, -17.8, -23.1, -26.4, -30.4, -35.1,
  -5.5, -9.7, -11.7, -12.1, -15.1, -16.9, -16.7, -18.4, -21.7, -25.7, -29.8, -32.8, -37.6,
  -9.1, -12.2, -14.8, -17.4, -20, -20.8, -20.9, -22.3, -23.7, -26.6, -30.2, -33.3, -37.7,
  -9.4, -10.9, -16, -19.9, -21.3, -21, -20.8, -22.6, -23.6, -26.4, -29.1, -33.1, -35.6,
] });

const wall = (h: number, line: Curtain['line']): Curtain => ({ line, t: 1.9, h, mh: 1.5, foot: -7 });
/** clockwise from the tower at the west end, their outer face */
export const NARIKALA_WALLS: readonly Curtain[] = [
  // the upper part, to the town
  wall(7, [[-71.4, -46.4], [-61.9, -48.8], [-44.6, -43], [-33.5, -37.8], [-19.4, -32.2], [1.6, -35.3, 7], [3, -41.2, 8.5], [11.4, -57, 8.5]]),
  // the lower court: along the edge over the town, to the gate
  wall(10, [[14.6, -59.2], [34, -49.2]]), wall(10, [[36.8, -47.4], [45.2, -42.9]]), wall(10, [[47.4, -41.8], [56.2, -37]]),
  wall(10, [[58.8, -33.4], [63.6, -28.1], [67, -21.2], [71.7, -15.3]]),
  // the east side with its buttressed bends, down to the spur
  wall(9, [[80.6, -14.6], [78.9, -7.4], [77.3, -3.8], [72.4, -0.2], [66.6, 2], [62, 8.4], [59.6, 13.5], [62, 16.8], [60.2, 23.6], [58.2, 27.4], [54.9, 28.4], [52.6, 33.2], [51.2, 41]]),
  // the south side, over the garden's ravine, and back up
  wall(8.5, [[45.4, 45], [41.9, 39.6], [42.5, 34.6], [23, 18.4], [3.9, 11.7], [-3.6, -1.8], [-7.9, -7.35], [-9.6, -6.6]]),
  wall(7, [[-7.9, -7.3], [-21.1, -1.5], [-26.4, -2.1], [-27.2, -7.3], [-32.9, -10.5], [-41.6, -13], [-44.9, -18], [-47.3, -22.9], [-61.7, -25.5], [-70, -28.8]]),
];
const ringed = (h: number, ring: P2[]): Tower => ({ x: ring.reduce((s, p) => s + p[0], 0) / ring.length, z: ring.reduce((s, p) => s + p[1], 0) / ring.length, r: 0, n: ring.length, ring, h, mh: 1.5, foot: -9, batter: 0.25 });
const round = (x: number, z: number, r: number, h: number): Tower => ({ x, z, r, n: 12, h, mh: 1.5, foot: -9, batter: 0.35 });
export const NARIKALA_TOWERS: readonly Tower[] = [
  round(13, -58.4, 2.7, 11.6), round(35.4, -48.6, 2.7, 11.8), round(46.3, -42.3, 2.3, 11.2), round(57, -35, 2.8, 11.8),
  ringed(10.4, [[51.4, 39.8], [54.2, 43.6], [54.9, 49], [50.2, 53.4], [44, 50.2], [44.6, 43]]),
];
const unit = (x: number, z: number): { nx: number; nz: number } => { const l = Math.hypot(x, z); return { nx: x / l, nz: z / l }; };
/** the gate in its tower, the way in from the baths' side */
export const NARIKALA_GATE: Gateway = { x: 78.75, z: -17.2, ...unit(0.735, -0.678), w: 4.4, t: 10, h: 12, mh: 1.5, half: 1.9, spring: 3.4, rise: 1.8, foot: -8 };
/** the Istanbul Tower: a square of thick walls broken off, open to the east */
export const NARIKALA_ISTANBUL: readonly Curtain[] = [
  { line: [[-72.4, -28.9], [-81.4, -28.7], [-82.4, -43.4], [-71, -46.6]], t: 2.6, h: 9.6, mh: 0, foot: -7 },
  { line: [[-70.9, -46.4], [-70.4, -41.2]], t: 2.6, h: 7.6, mh: 0, foot: -7 }, { line: [[-69.6, -33.6], [-69.2, -29]], t: 2.6, h: 6.6, mh: 0, foot: -7 },
];
/** two ruined houses in the court, knee to breast high */
export const NARIKALA_RUINS: readonly Curtain[] = [
  { line: [[26.7, 1.4], [33.8, 6.3], [29.4, 13.4], [21.8, 8.5], [26, 2.4]], t: 0.8, h: 1.5, mh: 0, foot: -4 },
  { line: [[36.9, 16.9], [42.7, 25], [37.8, 28.5], [32, 20.5], [36, 17.6]], t: 0.8, h: 1.8, mh: 0, foot: -4 },
];

/** St Nicholas: middle, half length and width, the arms' half width; its terrace; eaves of the corners and of the arms, ridge, drum */
export const NARIKALA_CHURCH = { x: 33.6, z: -23.9, long: 9.6, wide: 6.3, arm: 3.1, corner: 6.2, eaves: 8.6, ridge: 11.2, drum: 2.75, drumTop: 16.6, cone: 21.4 } as const;
export const CHURCH_TERRACE: readonly P2[] = [[22.4, -33.2], [46.2, -33.2], [46.2, -14.6], [22.4, -14.6]];
/** its floor: the ground at the west door */
export const CHURCH_LIFT = Math.round(narikalaGround(22.4, -23.9) * 100) / 100;

const boxed = (hx: number, hz: number, base: number, top: number): LandmarkSolid => { const { x, z } = NARIKALA_CHURCH; return { rings: [[[x - hx, z - hz], [x + hx, z - hz], [x + hx, z + hz], [x - hx, z + hz]]], base, top, lift: CHURCH_LIFT }; };
const solids = (): LandmarkSolid[] => {
  const G = narikalaGround, c = NARIKALA_CHURCH;
  return [
    ...NARIKALA_WALLS.flatMap((w) => curtainSolids(w, G)), ...NARIKALA_TOWERS.flatMap((t) => towerSolids(t, G)), ...gatewaySolids(NARIKALA_GATE, G), ...NARIKALA_ISTANBUL.flatMap((w) => curtainSolids(w, G)), ...NARIKALA_RUINS.flatMap((w) => curtainSolids(w, G)),
    { rings: [CHURCH_TERRACE.map(([x, z]): P2 => [x, z])], base: -9, top: 0.15, lift: CHURCH_LIFT },
    boxed(c.long, c.wide, 0, c.corner + 1), boxed(c.long, c.arm, c.corner, c.ridge - 0.8), boxed(c.arm, c.wide, c.corner, c.ridge - 0.8), boxed(c.drum, c.drum, c.ridge - 1, c.cone - 2),
  ];
};
const COLLIDER = solids(), BOUNDS = boundsOf(COLLIDER, 0.6, 22.9);

export const NARIKALA_ENTRY: Landmark = {
  id: 'narikala', name: 'Крепость Нарикала', city: 'Tbilisi', country: 'Georgia', anchor: [44.8087, 41.6877], heading: 0,
  clear: [[-81, -42], [-62, -47], [-45, -41], [-19, -31], [2, -34], [12, -57], [36, -47], [57, -34], [70, -15], [79, -15], [76, -4], [61, 9], [59, 26], [52, 34], [53, 49], [46, 48], [41, 34], [23, 17], [4, 10], [-8, -7], [-26, -3], [-46, -21], [-80, -30]],
  bounds: BOUNDS, dimensionsMeters: [BOUNDS[3] - BOUNDS[0], BOUNDS[4] - BOUNDS[1], BOUNDS[5] - BOUNDS[2]].map((v) => Math.round(v * 10) / 10) as [number, number, number],
  collider: COLLIDER,
  lods: [420, 1500],
  sourceRefs: [
    'Outline of the walls, the round turrets, the gate tower: OpenStreetMap relation 9820020; the church and the two ruins: OpenFreeMap tiles z14',
    'ka.wikipedia.org (Narikala): an eastern part about 70 x 70 m, a western one about 60 x 20 m, walls 1.5-2 m thick, the Istanbul Tower on the highest point, the remains of a large gate on the north-east side; the church of 1990-1997 on the old foundations',
    'en.wikipedia.org/wiki/Narikala: the church a "prescribed cross" with doors on three sides; travelguide.ge: light yellow tuff, tall narrow windows, a conical dome',
    'By eye: the height of walls, towers and church, the shape of the Istanbul Tower\'s ruin, the church\'s terrace',
  ],
  assetRequests: [], status: 'review_needed',
};
