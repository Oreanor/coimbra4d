import { groundOf, rangeSolids, type P2, type Range } from './rangePlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// Prague Castle, metres: St Vitus Cathedral with the palace round its courtyards and St George's
// Basilica. z runs along the cathedral, +z to its west front and the first court, +x to the south, the
// town's side. The hill falls 14 m from the south wing to the lane north of the cathedral, so all
// levels here are heights over the ground at the anchor with the game's relief on, and every part is
// lifted with its own ground (rangePlan). Outlines follow the tiles (scripts/landmark-plan.mjs).

/** The cathedral: x 0 on its axis; its own heights are over its floor, which lies `ground` over the anchor's ground. */
export const VITUS = {
  ground: 7.4,
  vessel: 6.6, aisle: 20.6, aisleTop: 14.5, lean: 19.5, eaves: 38, ridge: 54, out: 3,
  /** the buttress lines: the choir's, the nave's on the north, on the south past the great tower */
  choir: [-31.8, -25.1, -18.4, -11.7], north: [16.5, 23.4, 30.3, 37.2, 44.1, 51], south: [37.2, 44.1, 51], choirEnd: -38.5, naveEnd: 54.3,
  transept: { z: 3.9, half: 5.7, north: -21.9, south: 31.9 },
  /** the round end: its middle, the places of its five chapels (degrees), their corners [along, out] */
  apse: -39.5, chapels: [18, 54, 90, 126, 162], chapel: [[4.4, 15], [4.6, 17], [2.4, 19.6]],
  front: 64.2, tower: { x: 10.7, z: 59.2, half: 5, top: 82 }, rose: { y: 24.6, r: 5.2 },
  /** the great south tower: its foot and its slimmer storey over it, the gallery, the tip of the helm */
  great: { x: 17.5, z: 20.7, half: 9.2, top: 45, upper: 7.3, gallery: 60.5, helm: 66, tip: 99 },
  /** the terrace the church stands on where the hill falls away: its edge, how far down its wall goes; the steps before the west front */
  terrace: { x: 24, z: 66, r: 23, foot: -17 }, steps: { half: 19.6, rise: 0.35, going: 0.5, count: 12 },
} as const;

/** St George's Basilica: x of its axis, the nave and aisles, the two towers, the chapels on the south. */
export const GEORGE = {
  ground: -0.6, foot: -5.5, x: 14.9, nave: 3.6, x0: 7.2, x1: 23.3, west: -121, east: -162.5, aisleTop: 9.5, lean: 13, eaves: 16.5, ridge: 22,
  towers: [[6.6, -154.3, 37], [22.8, -153.9, 39.5]], tower: 2.7, john: { x0: 23.3, x1: 29.6, z0: -128.8, z1: -121.8 }, ludmila: { x0: 23.3, x1: 28.4, z0: -165.5, z1: -147.4 },
} as const;

/** The Chapel of the Holy Cross in the second court, its round end to the north. */
export const HOLY_CROSS: Range = { id: 'holyCross', q: [[49, 109.3], [73.2, 107.2], [73.7, 120.4], [49, 121.4]], hill: [10.5, 11.7, 11.7, 10.5], eaves: 21.5, ridge: 27.5, ends: ['run', 'hip'], lit: '' };
/** All Saints' Church at the end of the Vladislav Hall. */
export const ALL_SAINTS: Range = { id: 'allSaints', q: [[54, -122], [54, -98], [68, -98], [67, -122]], hill: [1.8, 2.6, 2.9, 1.7], eaves: 15, ridge: 26, ends: ['run', 'run'], lit: '' };
/** The gate with the fighting giants before the first court: its piers, the ends of the railing, the level of the ground. */
export const GIANTS = { from: [39, 200.6] as P2, to: [88.4, 193], gate: [63.8, 197.2] as P2, half: 4.2, ground: 9.8, wall: 1, rail: 4.6 } as const;

/** The granite obelisk in the third court. */
export const OBELISK = { x: 53.1, z: 60.3, ground: 10.6, top: 16.5 } as const;

export const PALACE: readonly Range[] = [
  { id: 'north', q: [[-36.7, 66.2], [-44.5, 109.1], [-28.3, 106.3], [-18.5, 69]], hill: [-0.4, 3.7, 4.9, 2.7], eaves: 22, ridge: 31, ends: ['hip', 'run'], lit: '0123' },
  { id: 'spanishHall', q: [[-56.3, 106.6], [-65, 170.5], [-29.5, 172.5], [-28.5, 106.4]], hill: [2.8, 3.8, 6.6, 4.9], eaves: 24, ridge: 35, ends: ['hip', 'hip'], lit: '012', ways: [{ from: [-57, 120.3], to: [-28.5, 125.1], half: 2.8, spring: 3.4 }, { from: [-58.7, 125.8], to: [-28.6, 134.9], half: 1.4, spring: 2.6 }] },
  { id: 'middleNorth', q: [[-20.1, 84.9], [22.5, 84], [22.5, 106.8], [-28.3, 106.3]], hill: [4.1, 9, 9.1, 4.9], eaves: 26, ridge: 35, ends: ['hip', 'run'], lit: '023', ways: [{ from: [-0.3, 84.7], to: [-0.5, 106.4], half: 2.8, spring: 3.4 }, { from: [5.5, 84.4], to: [5, 106], half: 1.4, spring: 2.6 }] },
  { id: 'middleSouth', q: [[22.5, 84], [84, 83], [76.5, 108], [22.5, 106.8]], hill: [9, 12.2, 11.8, 9.1], eaves: 26, ridge: 35, ends: ['run', 'run'], lit: '02' },
  { id: 'westNorth', q: [[-29.5, 157.1], [35.3, 152], [35.3, 168.8], [-29.5, 173]], hill: [6.6, 9.7, 9.6, 6.6], eaves: 26, ridge: 34, ends: ['run', 'run'], lit: '02', ways: [{ from: [-1.2, 155.2], to: [0.9, 171.2], half: 1.5, spring: 2.8 }] },
  { id: 'westSouth', q: [[35.3, 152], [83.1, 149], [85, 158.2], [35.3, 168.8]], hill: [9.7, 10.8, 10.4, 9.6], eaves: 26, ridge: 34, ends: ['run', 'run'], lit: '02', ways: [{ from: [54.1, 151.1], to: [56, 164], half: 2.9, spring: 4, calm: 6 }, { from: [79.4, 149.3], to: [80.9, 159.3], half: 1.3, spring: 2.8 }] },
  { id: 'courtNorth', q: [[16.5, 169.5], [20.3, 190.5], [29.4, 189.2], [25.3, 169]], hill: [8.8, 8.9, 9.2, 9.2], eaves: 23, ridge: 29, ends: ['run', 'run'], lit: '02' },
  { id: 'courtNorthEnd', q: [[20.3, 189.8], [23.6, 204.9], [39.3, 201.5], [36.4, 187.9]], hill: [8.9, 9, 9.3, 9.5], eaves: 25, ridge: 32, ends: ['hip', 'hip'], lit: '0123' },
  { id: 'courtSouth', q: [[86.4, 157.9], [91.8, 178.5], [100.9, 177], [97.5, 162]], hill: [10.3, 8.8, 7.7, 9], eaves: 23, ridge: 29, ends: ['run', 'run'], lit: '02' },
  { id: 'courtSouthEnd', q: [[84.4, 179.9], [88.1, 192.8], [103.6, 189.7], [100.8, 176.4]], hill: [9.4, 8.3, 6.2, 7.7], eaves: 25, ridge: 32, ends: ['hip', 'hip'], lit: '0123' },
  { id: 'south1', q: [[81.1, 146], [86.4, 158], [101.9, 160], [97, 143]], hill: [11.1, 10.3, 8.6, 10], eaves: 26, ridge: 34, ends: ['hip', 'run'], lit: '02' },
  { id: 'south2', q: [[80.9, 120.8], [81.1, 146], [97, 143], [93.7, 122.9]], hill: [11.7, 11.1, 10, 11.1], eaves: 26, ridge: 34, ends: ['run', 'run'], lit: '02' },
  { id: 'south3', q: [[76.5, 108], [80.9, 120.8], [93.7, 122.9], [101, 106]], hill: [11.8, 11.7, 11.1, 11.2], eaves: 26, ridge: 34, ends: ['run', 'run'], lit: '02' },
  { id: 'south4', q: [[84, 83], [76.5, 108], [101, 106], [109, 85.5]], hill: [12.2, 11.8, 11.2, 11.6], eaves: 26, ridge: 34, ends: ['run', 'run'], lit: '2' },
  { id: 'south5', q: [[96, 73], [84, 83], [109, 85.5], [113.5, 71]], hill: [12.4, 12.2, 11.6, 11.6], eaves: 26, ridge: 34, ends: ['run', 'run'], lit: '02' },
  { id: 'south6', q: [[98.8, 56.5], [96, 73], [113.5, 71], [118.8, 57.5]], hill: [12, 12.4, 11.6, 11.1], eaves: 26, ridge: 34, ends: ['run', 'run'], lit: '02' },
  { id: 'south7', q: [[92, 29], [98.8, 56.5], [118.8, 57.5], [109.2, 29]], hill: [10.5, 12, 11.1, 10.4], eaves: 26, ridge: 34, ends: ['run', 'run'], lit: '02' },
  { id: 'south8', q: [[83.2, 10.5], [92, 29], [109.2, 29], [102.8, 9.5]], hill: [9.3, 10.5, 10.4, 9.4], eaves: 26, ridge: 34, ends: ['run', 'run'], lit: '02' },
  { id: 'south9', q: [[71.5, -12.8], [83.2, 10.5], [102.8, 9.5], [88.5, -9]], hill: [7.5, 9.3, 9.4, 8.2], eaves: 26, ridge: 34, ends: ['run', 'hip'], lit: '023' },
  { id: 'provost', q: [[24, 47.5], [24, 65.5], [44.8, 64.8], [44.5, 45.5]], hill: [8.1, 8.8, 10.2, 9.6], eaves: 22, ridge: 30, ends: ['hip', 'hip'], lit: '0123' },
  { id: 'vladislavHall', q: [[50.2, -98], [50.2, -36], [69.5, -36], [69.5, -98]], hill: [2.4, 5.5, 5.7, 2.9], eaves: 23, ridge: 36, ends: ['gable', 'gable'], lit: '02' },
  { id: 'diet', q: [[31.5, -98.5], [31.5, -66.2], [50.2, -66.2], [50.2, -98.5]], hill: [1.3, 2.3, 3.4, 2.4], eaves: 16, ridge: 23, ends: ['hip', 'hip'], lit: '013' },
  { id: 'ridersStair', q: [[24.8, -83.8], [24.8, -59.4], [31.5, -59.4], [31.5, -83.8]], hill: [0.9, 2.1, 2.8, 1.5], eaves: 11, ridge: 15, ends: ['hip', 'hip'], lit: '01' },
  { id: 'westRange', q: [[35.7, -19], [76.5, -19.5], [74.4, -36.5], [34.7, -34.5]], hill: [5.8, 7.1, 5.7, 4.8], eaves: 21, ridge: 29, ends: ['hip', 'hip'], lit: '0123' },
  { id: 'ludvik', q: [[69.5, -49.8], [95.2, -50], [94.8, -35.2], [69.5, -36.5]], hill: [4.8, 4.6, 5.7, 5.7], eaves: 26, ridge: 38, ends: ['hip', 'gable'], lit: '012' },
  { id: 'theresian', q: [[80, -91], [80, -50], [87, -50], [84, -91]], hill: [3.1, 4.9, 4.8, 3], eaves: 13, ridge: 17, ends: ['run', 'hip'], lit: '2' },
  { id: 'burgrave', q: [[69, -126.5], [70, -98], [81.9, -97.5], [77.8, -127]], hill: [1.4, 2.9, 2.6, 0.9], eaves: 8, ridge: 12, ends: ['hip', 'hip'], lit: '12' },
];

const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** The choir's outer wall round its five chapels, from the south to the north. */
export function vitusRing(): P2[] {
  const V = VITUS, out: P2[] = [];
  for (const deg of V.chapels) {
    const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), at = (t: number, r: number): P2 => [c * r + s * t, V.apse - s * r + c * t];
    out.push(...V.chapel.map(([t, r]) => at(t, r)), ...V.chapel.map(([t, r]) => at(-t, r)).reverse());
  }
  return out;
}
/** The terrace's edge: from the south-west corner along the south, round the choir, back along the north. */
export function vitusTerrace(): P2[] {
  const T = VITUS.terrace, n = 8;
  return [[T.x, T.z], ...Array.from({ length: n + 1 }, (_, k): P2 => { const t = Math.PI * k / n; return [Math.cos(t) * T.x, VITUS.apse - Math.sin(t) * T.r]; }), [-T.x, T.z]];
}

export function pragueCastleSolids(): LandmarkSolid[] {
  const V = VITUS, T = V.transept, G = V.great, W = V.tower, S = V.steps, out: LandmarkSolid[] = [];
  const add = (ring: P2[], base: number, top: number, lift: number = V.ground) => out.push({ rings: [ring], base, top, lift });
  add(vitusTerrace(), V.terrace.foot, 0);
  for (let i = 0; i < S.count; i += 3) add(box(-S.half, V.terrace.z - 0.5, S.half, V.terrace.z + (i + 3) * S.going), V.terrace.foot + 6, -S.rise * (i + 1.5));
  add([[V.aisle, V.naveEnd], [-V.aisle, V.naveEnd], [-V.aisle, V.choirEnd], ...vitusRing().reverse(), [V.aisle, V.choirEnd]], 0, V.aisleTop + 1.5);
  const end = (r: number): P2[] => Array.from({ length: 6 }, (_, k) => [-Math.cos(Math.PI * k / 5) * r, V.apse - Math.sin(Math.PI * k / 5) * r]);
  for (const [w, base, top] of [[1, V.aisleTop, V.eaves + 1], [0.5, V.eaves + 1, 47]] as const) {
    add([[V.vessel * w, V.naveEnd], [-V.vessel * w, V.naveEnd], ...end(V.vessel * w)], base, top);
    add(box(T.north, T.z - T.half * w, T.south, T.z + T.half * w), w === 1 ? -3 : base, top);
  }
  add(box(-W.x - W.half, V.naveEnd - 0.2, W.x + W.half, V.front), 0, 40);
  for (const s of [-1, 1]) {
    add(box(s * W.x - W.half, W.z - W.half, s * W.x + W.half, W.z + W.half), 40, 58);
    add(box(s * W.x - 2.2, W.z - 2.2, s * W.x + 2.2, W.z + 2.2), 58, 71);
    for (const z of [55.6, 62.8]) add(box(Math.min(s * 15.5, s * 18.7), z - 1.3, Math.max(s * 15.5, s * 18.7), z + 1.3), 0, 27);
    for (const z of [...V.choir, ...(s < 0 ? V.north : V.south)]) add(box(Math.min(s * 15.2, s * (V.aisle + V.out)), z - 1.1, Math.max(s * 15.2, s * (V.aisle + V.out)), z + 1.1), 0, 27);
  }
  for (const z of [T.z - T.half - 0.2, T.z + T.half - 0.8]) add(box(T.south - 1, z - 1.1, T.south + 2.6, z + 1.1), -3, 34);
  add(box(G.x - G.half, G.z - G.half, G.x + G.half, G.z + G.half), -3, G.top);
  for (const s of [-1, 1]) add(box(G.x + G.half - 0.5, G.z + s * 7.6 - 1.4, G.x + G.half + 4, G.z + s * 7.6 + 1.4), -3, 34);
  add(box(G.x - G.upper, G.z - G.upper, G.x + G.upper, G.z + G.upper), G.top, G.gallery);
  const oct = (r: number): P2[] => Array.from({ length: 8 }, (_, k) => [G.x + Math.cos(k * Math.PI / 4) * r, G.z + Math.sin(k * Math.PI / 4) * r]);
  add(oct(6.6), G.gallery, 76); add(oct(2.8), 76, 88); add(oct(1), 88, 95);
  for (const r of [...PALACE, HOLY_CROSS, ALL_SAINTS]) out.push(...rangeSolids(r));
  const round = (x: number, z: number, r: number, from: number, to: number): P2[] => Array.from({ length: 7 }, (_, k) => { const a = from + (to - from) * k / 6; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
  for (const [r, ring] of [[HOLY_CROSS, round(49.2, 115.4, 6, Math.PI / 2, Math.PI * 1.5)], [ALL_SAINTS, round(60.4, -121.8, 6.5, Math.PI, Math.PI * 2)]] as const) add(ring, -4, r.eaves + 2 - groundOf(r), groundOf(r));
  // the giants' gate: its four piers; the low walls with the railing either side
  const g = GIANTS, l = Math.hypot(g.to[0] - g.from[0], g.to[1] - g.from[1]), ux = (g.to[0] - g.from[0]) / l, uz = (g.to[1] - g.from[1]) / l;
  const strip = (p: P2, q: P2, w: number): P2[] => [[p[0] - uz * w, p[1] + ux * w], [q[0] - uz * w, q[1] + ux * w], [q[0] + uz * w, q[1] - ux * w], [p[0] + uz * w, p[1] - ux * w]];
  const on = (t: number): P2 => [g.gate[0] + ux * t, g.gate[1] + uz * t];
  add(strip(g.from, on(-g.half), 0.3), -3, g.rail, g.ground); add(strip(on(g.half), g.to as unknown as P2, 0.3), -3, g.rail, g.ground);
  for (const t of [-13, -g.half - 1, g.half + 1, 13]) add(strip(on(t - 1), on(t + 1), 1), -3, 6.5, g.ground);
  add(box(OBELISK.x - 1.1, OBELISK.z - 1.1, OBELISK.x + 1.1, OBELISK.z + 1.1), -3, OBELISK.top, OBELISK.ground);
  // St George's
  const B = GEORGE, down = B.foot - B.ground, here = (ring: P2[], base: number, top: number) => add(ring, base, top, B.ground);
  here(box(B.x0, B.east, B.x1, B.west), down, B.aisleTop + 1);
  here(box(B.x - B.nave, B.east, B.x + B.nave, B.west), B.aisleTop, 19);
  here(round(B.x, B.east, 3.4, Math.PI, Math.PI * 2), down, 12);
  for (const [x, z, top] of B.towers) here(box(x - B.tower, z - B.tower, x + B.tower, z + B.tower), down, top - 5);
  for (const c of [B.john, B.ludmila]) here(box(c.x0, c.z0, c.x1, c.z1), down, 9);
  return out;
}

export const PRAGUE_CASTLE_ENTRY: Landmark = {
  id: 'prague_castle',
  name: 'Пражский Град',
  city: 'Prague',
  country: 'Czech Republic',
  sourceRefs: [
    'OpenFreeMap tile 14/8847/5550 (OSM buildings and parts): anchor, turn, outlines of the cathedral, palace wings, courts, passages, Old Royal Palace, St George\'s Basilica (landmarks/pragueCastlePlan)',
    'Terrain tiles (terrarium): the hill under every wing',
    'Wikipedia, St. Vitus Cathedral: 124 m long, 60 m wide, vault 33.2 m, west towers 82 m, great tower 102.8 m (96.6 m in the Czech article, 99 m mapped and taken here); the storeys\' levels, the helm, windows, the heights of the palace and St George\'s and the colours by eye',
  ],
  dimensionsMeters: [190, 107, 380],
  anchor: [14.40060754, 50.0908874],
  heading: -69 * Math.PI / 180,
  bounds: [-68, -18, -170, 123, 107, 206],
  lods: [520, 1600],
  clear: box(-26, -62, 54, 70),
  clearRings: [
    // the palace round the second court with the chapel in it, the Old Royal Palace, All Saints', St George's with its towers
    box(-40, 108, 58, 118), box(24, -100, 90, -20), box(46, -127, 76, -100), box(2, -160, 26, -138),
    // the small parts of the Matthias Gate, the Ludvík wing, St George's front and apse
    box(53, 161, 58, 166), box(87, -51, 95, -33), box(13, -124, 17, -120), box(13, -168, 17, -164),
  ],
  collider: pragueCastleSolids(),
  status: 'review_needed',
  assetRequests: [],
};
