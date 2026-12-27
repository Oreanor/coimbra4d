import type { Landmark, LandmarkSolid } from './registry.ts';
import { curtainSolids, gatewaySolids, groundOn, towerSolids, type Curtain, type Gateway, type P2, type Tower } from './fortPlan.ts';

// Rumeli Hisari on the Bosphorus, Istanbul: Mehmed II's fortress of 1452. Three great towers, the
// walls climbing the slope between them, the small towers at their bends, the low outer wall
// (hisarpece) by the water, the little mosque in the court. Plain numbers, no three.js.
//
// Frame: +x east, +z south, metres from the anchor in the middle of the fort; every part rises and
// falls with the relief (GROUND). The outline of walls and towers is the map tiles'.

const GROUND = groundOn({ x0: -100, z0: -160, step: 20, nx: 10, heights: [
    29.4, 26.2, 22.8, 18.8, 14, 8.3, 2, -3.8, -9, -11.8,
    27.6, 24.8, 21.5, 17.9, 13.7, 8.3, 2, -3.8, -8.9, -11.7,
    26, 23.5, 20.3, 16.6, 12.5, 7.4, 1.4, -4.2, -9, -11.4,
    24.1, 21.9, 19, 15.4, 11.3, 6.3, 0.6, -4.7, -9, -13.5,
    22.1, 20.1, 17.5, 14, 9.8, 4.9, -0.6, -5.5, -9.1, -16.7,
    21, 18.7, 15.9, 12.2, 7.8, 2.9, -2.3, -6.4, -9.1, -17.1,
    20.5, 17.8, 14.7, 10.7, 6, 1.2, -3.5, -7.1, -9.6, -16.7,
    20.6, 17.7, 14.3, 10, 5.1, 0.3, -3.8, -7.4, -10, -17,
    21.8, 18.5, 14.6, 9.8, 4.7, 0, -4, -7.4, -9.6, -16.8,
    24.3, 20.2, 15.5, 10.3, 5.1, 0.3, -3.9, -7, -9.1, -16.6,
    27.8, 22.8, 17.4, 11.8, 6.3, 1.2, -3.3, -6.4, -8.8, -16.6,
    31.5, 26.3, 20.5, 14.1, 7.9, 2.4, -2.4, -5.9, -7.3, -15.9,
    34.8, 29.8, 23.7, 16.7, 9.7, 3.5, -1.4, -5.2, -9.1, -16.9,
    36.8, 31.9, 25.8, 18.6, 11.1, 4.4, -0.7, -4.8, -15.6, -20.3,
    36.9, 31.8, 26, 19.3, 12, 4.7, -0.7, -4, -17.9, -21.8,
  ] });
export const rumeliGround = GROUND;

export const RUMELI = {
  /** battlements over a walk, thickness of the parapet */
  mh: 1.9, parapet: 0.8,
  towers: {
    // published: 28 m high and 23.8 m across; 22 and 23.3 with twelve sides; 21 and 26.7. With their upper drums 33.3, 29 (by eye), 25.3.
    saruca: { x: -45.5, z: -136.5, r: 11.9, n: 28, h: 26.2, mh: 1.8, foot: -8, batter: 0.5, drum: { r: 7.6, h: 31.5 } },
    halil: { x: 32.6, z: -17.8, r: 11.65, n: 12, turn: Math.PI / 12, h: 20.2, mh: 1.8, foot: -8, batter: 0.4, drum: { r: 7.5, h: 27.2 } },
    zaganos: { x: -65.5, z: 87.5, r: 13.35, n: 30, h: 19.2, mh: 1.8, foot: -9, batter: 0.5, drum: { r: 8.6, h: 23.5 } },
  } satisfies Record<string, Tower>,
  mosque: { x: -19.5, z: -19.2, turn: 0.357, half: 5.3, porch: 2.4, eaves: 6, ridge: 9.4 },
} as const;

const small = (x: number, z: number, r: number, n: number, h: number, turn = 0): Tower => ({ x, z, r, n, turn, h, mh: 1.8, foot: -6, batter: 0.25 });
/** the small towers clockwise from the north; the corner by the sea (Little Zaganos Pasha) is the tallest */
export const RUMELI_SMALL: readonly Tower[] = [
  small(1.5, -115.7, 6.2, 8, 11.5, Math.PI / 8), small(2.2, -56.5, 4, 14, 10.5), small(18, -36, 5.2, 16, 11.5),
  small(33.3, 21.7, 5, 16, 11.5), small(33, 57.5, 4.9, 6, 11.5, Math.PI / 6),
  { ...small(33, 91, 6.2, 6, 17), foot: -8 }, small(9, 88.6, 3.9, 8, 11, Math.PI / 8), small(-22.6, 81.4, 3.9, 14, 11),
  small(-50.6, 38.6, 4.9, 16, 11), small(-51.8, 1.3, 5.3, 8, 11, Math.PI / 8), small(-50.6, -25.5, 5, 16, 11),
  small(-47.8, -56, 5.9, 4, 11, Math.PI / 4), small(-43.6, -90, 5.4, 8, 11, Math.PI / 8),
];
/** the two-storeyed tower by the outer wall's gate */
export const RUMELI_OUTER_TOWER: Tower = { x: 45.4, z: -42.5, r: 3, n: 12, h: 8.4, mh: 1.5, foot: -5, batter: 0.2 };

const wall = (t: number, h: number, line: P2[]): Curtain => ({ line, t, h, mh: RUMELI.mh, foot: -5 });
/** the walls, clockwise: thickest on the land side, thinner over the steep south */
export const RUMELI_WALLS: readonly Curtain[] = [
  wall(4, 7.6, [[-38, -131.4], [-35, -131.8], [-26.9, -132.7], [-15.7, -130.5], [-5.8, -116.5], [-1, -118]]),
  wall(3.6, 7.6, [[7, -112], [7.2, -102.1], [0.9, -55.4], [11.3, -38.3], [16, -39]]),
  wall(3.6, 8, [[31.6, -9], [28.4, 2.6], [31.6, 15.5], [32, 19]]),
  wall(3.6, 8, [[33.3, 25], [32.9, 54]]), wall(3.6, 8, [[32.4, 61], [32, 87]]),
  wall(3.2, 7.6, [[31, 94.7], [10.8, 89.8], [-8.9, 87.6], [-19.7, 84], [-24.7, 80.8], [-35.5, 79], [-43.1, 79.5], [-49, 82.6], [-54.5, 90]]),
  wall(4.6, 7.2, [[-68.5, 79], [-66.5, 75], [-51.7, 44.9], [-51, 41]]), wall(4.6, 7.2, [[-48.6, 35.5], [-47.6, 30.5], [-51.2, 7.1], [-51.8, 4]]),
  wall(4.6, 7.2, [[-51.7, -2], [-51.2, -19], [-51, -23]]), wall(4.6, 7.2, [[-50.3, -28], [-47.2, -50.4], [-47.3, -53]]),
  wall(4.6, 7.2, [[-45.9, -59], [-44, -84.6], [-43.8, -87]]), wall(4.6, 7.6, [[-43.1, -93], [-43.1, -96.3], [-49, -125.1], [-48.6, -128]]),
];
const outer = (line: P2[]): Curtain => ({ line, t: 1.7, h: 4.4, mh: 1.5, foot: -4 });
/** the low outer wall north and east of Halil Pasha's tower; its south end is a ruin's */
export const RUMELI_OUTER: readonly Curtain[] = [
  outer([[14.4, -40], [15.6, -46], [20.5, -51.4], [28, -53.6], [35.6, -53]]),
  outer([[46.4, -41], [47, -28], [46.8, -14], [46, -4]]),
];
const way = (x: number, z: number, nx: number, nz: number): { x: number; z: number; nx: number; nz: number } => { const l = Math.hypot(nx, nz); return { x, z, nx: nx / l, nz: nz / l }; };
export const RUMELI_GATES: { castle: Gateway; outer: Gateway; mountain: Gateway; flood: Gateway } = {
  castle: { ...way(23.7, -29.8, 0.781, -0.627), w: 3.9, t: 4.4, h: 9, mh: 1.9, half: 1.9, spring: 3, rise: 1.9, foot: -5 },
  outer: { ...way(39.4, -50.4, 0.62, -0.78), w: 5.2, t: 1.9, h: 5.6, mh: 1.5, half: 1.9, spring: 2.9, rise: 1.7, foot: -4 },
  // these two stand shut, set on the wall's face
  mountain: { ...way(-48.3, -118.8, -0.98, 0.2), w: 3, t: 5.2, h: 8.4, mh: 1.9, half: 1.3, spring: 2.3, rise: 1.3, foot: -5, shut: true },
  flood: { ...way(-45.8, 81.5, 0.465, 0.885), w: 2.7, t: 3.8, h: 8.4, mh: 1.9, half: 1.1, spring: 2.1, rise: 1.1, foot: -5, shut: true },
};

const mosqueRing = (h0: number, h1: number, north: number): P2[] => {
  const M = RUMELI.mosque, c = Math.cos(M.turn), s = Math.sin(M.turn);
  return ([[-h0, -h1 - north], [h0, -h1 - north], [h0, h1], [-h0, h1]] as P2[]).map(([u, v]) => [Math.round((M.x + u * c + v * s) * 100) / 100, Math.round((M.z - u * s + v * c) * 100) / 100]);
};
export const rumeliMosqueRing = mosqueRing;

export function rumeliFortressSolids(): LandmarkSolid[] {
  const M = RUMELI.mosque, lift = Math.round(GROUND(M.x, M.z) * 100) / 100;
  return [
    ...Object.values(RUMELI.towers).flatMap((t) => towerSolids(t, GROUND)), ...RUMELI_SMALL.flatMap((t) => towerSolids(t, GROUND)), ...towerSolids(RUMELI_OUTER_TOWER, GROUND),
    ...RUMELI_WALLS.flatMap((w) => curtainSolids(w, GROUND)), ...RUMELI_OUTER.flatMap((w) => curtainSolids(w, GROUND)),
    ...gatewaySolids(RUMELI_GATES.castle, GROUND), ...gatewaySolids(RUMELI_GATES.outer, GROUND),
    { rings: [mosqueRing(M.half, M.half, M.porch)], base: -4, top: M.ridge - 1.6, lift },
  ];
}

export const RUMELI_FORTRESS_ENTRY: Landmark = {
  id: 'rumeli_fortress',
  name: 'Крепость Румелихисар',
  city: 'Istanbul',
  country: 'Turkey',
  anchor: [29.0563, 41.0847],
  heading: 0,
  // the fort is one ring of walls in the tiles; the round one takes it and the mosque in the court
  clear: [[-60, -60], [30, -60], [30, 60], [-60, 60]],
  bounds: [-81, -9, -149, 49, 33.4, 102],
  dimensionsMeters: [130, 42.4, 251],
  collider: rumeliFortressSolids(),
  lods: [420, 1400],
  sourceRefs: [
    'Outline: OpenFreeMap tiles z14 (the ring of walls with ten small towers), measured in the frame',
    'Kultur Ansiklopedisi, Rumelihisari: plan 250 x 125 m; Sarica Pasha 23.8 m across, 28 m high; Halil Pasha twelve-sided, 23.3 m, 22 m; Zaganos Pasha 26.7 m, 21 m; walls 5-10 m high, 3-5 m thick, parapet 2 m x 0.8 m; small towers 2-3 m over the walls; mosque 10.6 x 10.7 m; the outer wall (hisarpece) with its gate and two-storeyed tower',
    'Museum page (istanbul.ktb.gov.tr): 33.3, 35 and 25.3 m with the upper drums, without the lost conical roofs',
    'By eye: the drums\' width, the drum of Halil Pasha\'s tower (29 m over the ground at its middle), the small towers\' shapes, three of them not in the tiles, the outer wall\'s line, the mosque\'s roof; the ground (terrarium DEM) is smoother and higher by the shore than the real one',
  ],
  assetRequests: [],
  status: 'review_needed',
};
