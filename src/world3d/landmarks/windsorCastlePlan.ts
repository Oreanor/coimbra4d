import type { Landmark, LandmarkSolid } from './registry.ts';

// Windsor Castle, metres, from the middle of the Round Tower: +x east, +z south. Every wall, range
// and tower follows the tiles' outline (scripts/landmark-plan.mjs). The castle lies along a chalk
// ridge that falls from east to west, with the Round Tower on its mound; the relief has both, so
// each part carries its `lift` over the mound's top. Without relief the mound here carries the tower.

export type P = [number, number];
/** How a front is dressed: state: the royal apartments, range: plainer royal ranges, lodge: two low storeys, wall: nothing but slits, tower, small. */
export type Style = 'state' | 'range' | 'lodge' | 'tower' | 'slits' | 'none';
/**
 * A battlemented block on any convex outline, its faces counted from the first two corners. `show`: faces with
 * windows; `bare`: faces without battlements; `ridge`: a pitched roof to this height instead of a flat one;
 * `way`: an arched way between faces 0 and 2 through their middles [half width, spring]; `turrets`: [radius, height over the walls].
 */
export type Block = { p: P[]; lift: number; h: number; foot?: number; style: Style; show?: string; bare?: string; ridge?: number; way?: [number, number]; turrets?: [number, number]; mach?: boolean; roof?: string };
export type Round = { x: number; z: number; r: number; n: number; lift: number; h: number; foot?: number; slits?: boolean; cone?: number; mach?: boolean };
/** A run of wall: points with the lift of the ground at each, its height, how thick, battlements or plain. */
export type Wall = { line: [number, number, number][]; h: number; w: number; teeth: boolean };

export const HILL = 12;
/** The mound: [radius, height]; it stands on the ward's level, 12 m under the anchor. */
export const MOUND: [number, number][] = [[41, -1.5], [34, 5.4], [27, 9.6], [22.6, 11.7], [18, 11.95]];
/** The Round Tower's rings over the mound: the low wall round it, the great drum, the flag turret [x, z, radius, height]. */
export const KEEP = { skirt: [18.4, 4.4], drum: [14.9, 20], turret: [6.6, -6.4, 3.6, 27.5], pole: 43 } as const;

const U = -10.8, S = -11.6;
export const BLOCKS: readonly Block[] = [
  // the Upper Ward: the State Apartments along the north
  { p: [[61.2, -55], [170, -50.5], [181.3, -12.9], [60.6, -23.4]], lift: U, h: 17.5, foot: -4, style: 'state', show: '23' },
  { p: [[100.5, -65.3], [170.3, -54], [170, -45], [100.5, -50]], lift: U, h: 17.2, foot: -16, style: 'state', show: '0', bare: '2' },
  { p: [[35, -66.5], [91, -68.2], [90, -56], [35, -57.2]], lift: U, h: 15.4, foot: -16, style: 'range', show: '023' },
  { p: [[45, -58], [62, -55], [61, -49.6], [45.6, -53]], lift: U, h: 7.4, foot: -4, style: 'lodge', show: '23' },
  { p: [[90.6, -69.2], [103.3, -67.2], [101.4, -51], [88.4, -52]], lift: U, h: 22.5, foot: -17, style: 'tower', show: '02', mach: true },
  { p: [[174.5, -45], [193.7, -42.7], [190.6, -28.6], [173, -31.6]], lift: U, h: 24, foot: -9, style: 'tower', mach: true },
  { p: [[165, -32], [183.6, -30], [180.8, -4.5], [160, -7]], lift: U, h: 17.35, foot: -7, style: 'state', show: '1' },
  { p: [[88.7, -36.6], [99.5, -36], [98.3, -17.4], [86.8, -18.3]], lift: U, h: 22, foot: -3, style: 'tower', show: '2', mach: true, turrets: [1.5, 3] },
  { p: [[85.5, -9.9], [86.1, -18.4], [98.7, -17.4], [98.1, -8.9]], lift: U, h: 11, foot: -3, style: 'none', way: [2.4, 3], turrets: [1.1, 2] },
  // the east side with its towers, the private apartments
  { p: [[163, -5], [181, -4], [171.5, 31.5], [156.8, 28]], lift: U, h: 17.05, foot: -7, style: 'state', show: '13' },
  { p: [[157, 27], [172, 31], [162.5, 60], [147, 56]], lift: U, h: 16.9, foot: -7, style: 'state', show: '13' },
  { p: [[136.3, 45.2], [143.2, 40.1], [153, 40.5], [150, 55], [134, 54]], lift: U, h: 14, foot: -4, style: 'range', show: '014' },
  { p: [[170.3, -6.7], [184.2, -4.2], [182.2, 5.2], [168.8, 2.6]], lift: U, h: 22.6, foot: -8, style: 'tower', mach: true },
  { p: [[163.3, 29.4], [177, 33.4], [174.5, 41], [160.3, 36.4]], lift: U, h: 22.6, foot: -8, style: 'tower', mach: true },
  { p: [[151, 58.6], [170.9, 63.4], [167.4, 79.1], [149.5, 76.9]], lift: U, h: 25.5, foot: -9, style: 'tower', mach: true, turrets: [1.9, 2.6] },
  // the south side and George IV's gateway to the Long Walk
  { p: [[61, 48.3], [80.7, 49.8], [79.4, 64.6], [62, 62.6]], lift: S, h: 16.2, foot: -7, style: 'range', show: '02' },
  { p: [[90.5, 50.6], [134, 53.9], [133, 69.6], [89.4, 65.7]], lift: S, h: 16.2, foot: -7, style: 'range', show: '02' },
  { p: [[133, 52], [152, 55], [150.6, 69.9], [131, 69.8]], lift: S, h: 16.05, foot: -7, style: 'range', show: '2' },
  { p: [[122, 64], [130, 65], [129.5, 73.6], [121.7, 72.8]], lift: S, h: 19, foot: -8, style: 'tower', show: '2' },
  { p: [[72.3, 53.4], [80.6, 54.2], [78.9, 71], [69, 70.2]], lift: S, h: 23, foot: -8, style: 'tower', show: '023', mach: true },
  { p: [[90.4, 54.9], [99.5, 56], [98.8, 72.8], [89, 72.1]], lift: S, h: 23, foot: -8, style: 'tower', show: '012', mach: true },
  { p: [[80.5, 49.9], [90.7, 50.7], [89.3, 67.6], [79.2, 66.5]], lift: S, h: 17.4, foot: -7, style: 'none', way: [2.7, 4.6] },
  { p: [[52.5, 43.4], [62, 48.4], [63, 63], [50, 56.5]], lift: S, h: 13.5, foot: -7, style: 'range', show: '02' },
  // St George's gate at the south-west corner
  { p: [[25.56, 29.87], [36.73, 39.92], [32.04, 45.13], [20.87, 35.08]], lift: -12.8, h: 10.6, foot: -5, style: 'none', way: [2.4, 3] },
  { p: [[35, 37.2], [44.8, 39.6], [40.6, 50], [32.6, 44.6]], lift: -12.6, h: 12, foot: -5, style: 'range', show: '02' },
  { p: [[4.3, 33.8], [16.9, 30.5], [17, 36.5], [5.4, 37.9]], lift: -13, h: 5, foot: -4, style: 'lodge', show: '2' },
  // the Norman gate under the mound, its ranges
  { p: [[8, -49.3], [8, -57.7], [17.2, -57.7], [17.2, -49.3]], lift: -12.4, h: 13, foot: -4, style: 'none', way: [2.4, 3] },
  { p: [[12, -63.3], [35.5, -65.9], [35.5, -57.2], [14, -55.7]], lift: -12.2, h: 13.3, foot: -10, style: 'range', show: '02' },
  { p: [[17.3, -50.9], [30.3, -45.7], [18, -26], [11.5, -36.5]], lift: -11.8, h: 11.4, foot: -5, style: 'range', show: '013' },
  { p: [[21.7, -31.9], [28.8, -29.7], [23.6, -21.9], [18.4, -25]], lift: -10.5, h: 6.6, foot: -4, style: 'lodge', show: '012' },
  // the Middle and Lower Wards: Henry III's tower, the knights' lodgings down to Henry VIII's gate
  { p: [[-62, 31], [-40.7, 54.6], [-50.5, 60], [-70, 38.5]], lift: -15.6, h: 10.4, foot: -5, style: 'lodge' },
  { p: [[-116.4, 65.4], [-86.7, 41.6], [-81, 49.4], [-110.5, 72.8]], lift: -18.4, h: 7, foot: -6, style: 'lodge', show: '02', ridge: 10.8 },
  { p: [[-125.2, 70.6], [-117, 64], [-110.4, 73], [-118, 79.2]], lift: -19.6, h: 14.5, foot: -5, style: 'tower', turrets: [1.1, 1.8] },
  { p: [[-164.4, 95.1], [-123.9, 71.3], [-119, 79.5], [-161, 104]], lift: -21.8, h: 7, foot: -6, style: 'lodge', show: '02', ridge: 10.8 },
  { p: [[-179, 101.6], [-172.4, 99.8], [-169.9, 108.6], [-176.6, 110.4]], lift: -24.2, h: 12.4, foot: -5, style: 'none', way: [2.5, 3.4] },
  { p: [[-198.2, 106.6], [-187, 104.4], [-186, 111.9], [-200.2, 114.8]], lift: -25.2, h: 8.2, foot: -6, style: 'slits' },
  { p: [[-229.7, 75.4], [-204.1, 106.6], [-210.8, 111.3], [-236.8, 79.9]], lift: -25.8, h: 8, foot: -7, style: 'slits' },
  { p: [[-263.5, 37.9], [-260.4, 36.3], [-239, 68.6], [-242.2, 70.4]], lift: -27, h: 10.5, foot: -7, style: 'slits' },
  // behind the Curfew Tower: the library's hall
  { p: [[-250.5, 12.6], [-244.6, 7.4], [-229, 26.4], [-237.2, 30.4]], lift: -25, h: 8, foot: -8, style: 'lodge', show: '13', ridge: 13 },
  { p: [[-206, 56.2], [-198.5, 52.8], [-197, 58], [-203.7, 62]], lift: -23, h: 6, foot: -4, style: 'lodge' },
  // the canons' houses along the north wall, the cloisters behind the chapel
  { p: [[-233.8, -3], [-211.5, -13.7], [-208, -6], [-230.5, 3.2]], lift: -25, h: 8, foot: -12, style: 'lodge', show: '02', ridge: 11.8 },
  { p: [[-211.5, -13.7], [-190, -20.8], [-187, -8.5], [-208, -5.5]], lift: -23.4, h: 8.4, foot: -13, style: 'lodge', show: '02', ridge: 12.6 },
  { p: [[-190, -20.8], [-163, -26.7], [-160.5, -18.5], [-187.5, -10.8]], lift: -21.4, h: 8.2, foot: -14, style: 'lodge', show: '02', ridge: 12.2 },
  { p: [[-163, -30.6], [-93.4, -37.2], [-92.5, -27], [-160.5, -19]], lift: -19.6, h: 9.4, foot: -14, style: 'lodge', show: '02', ridge: 13.4 },
  { p: [[-160.5, -20], [-150, -22], [-144.5, 1], [-155.4, -0.4]], lift: -19.6, h: 8, foot: -4, style: 'lodge', show: '13', ridge: 11.6 },
  { p: [[-112, -27], [-96, -29], [-97, 2], [-105, 3]], lift: -18.4, h: 8.6, foot: -4, style: 'lodge', show: '13', ridge: 12.2 },
  { p: [[-141, -12], [-112, -18], [-110.5, -10], [-139.5, -4.5]], lift: -18.9, h: 8, foot: -4, style: 'lodge', show: '02', ridge: 11 },
  { p: [[-142, 0], [-136.8, -8], [-132, 9.4], [-136, 12.6]], lift: -19, h: 5.4, foot: -4, style: 'lodge', show: '1' },
  { p: [[-117.5, -11], [-107, -12], [-103.6, 9.6], [-113, 10]], lift: -18.6, h: 5.6, foot: -4, style: 'lodge', show: '3' },
  { p: [[-92.3, -28], [-77.6, -29], [-76.3, 0], [-88.8, 2.6]], lift: -15.8, h: 11, foot: -7, style: 'range' },
];

export const ROUNDS: readonly Round[] = [
  { x: 177.2, z: -50, r: 7.7, n: 8, lift: U, h: 27, foot: -10, mach: true }, { x: 58, z: -28.3, r: 5.4, n: 8, lift: U, h: 20.5, foot: -4, mach: true },
  { x: 52.5, z: -69.6, r: 2.7, n: 8, lift: U, h: 17.6, foot: -12 }, { x: 155.5, z: -13.2, r: 2.7, n: 8, lift: U, h: 19.6, foot: -4 }, { x: 161.9, z: -4, r: 2.8, n: 8, lift: U, h: 19.6, foot: -4 },
  { x: 42.8, z: 52.8, r: 8, n: 12, lift: -12.6, h: 20.5, foot: -5, mach: true },
  { x: 10, z: -60.2, r: 4.2, n: 10, lift: -12.6, h: 16.8, foot: -9, mach: true }, { x: 10, z: -46.9, r: 3.9, n: 10, lift: -12.6, h: 16.8, foot: -4, mach: true },
  { x: -71.6, z: 43.2, r: 7.8, n: 12, lift: -16, h: 13.2, foot: -4, mach: true }, { x: -124.2, z: 83, r: 4.9, n: 8, lift: -20.4, h: 11.2, foot: -4 },
  { x: -187.6, z: 104.6, r: 3.9, n: 8, lift: -24.8, h: 16.4, foot: -5, mach: true }, { x: -181.6, z: 109.4, r: 6.3, n: 8, lift: -24.6, h: 15.2, foot: -5, mach: true },
  { x: -166, z: 105, r: 6.6, n: 8, lift: -23.8, h: 15.2, foot: -5, mach: true },
  { x: -206, z: 114.6, r: 6.6, n: 12, lift: -25.6, h: 13.5, foot: -6, mach: true }, { x: -239.8, z: 75.6, r: 6.6, n: 12, lift: -27, h: 14, foot: -7, mach: true },
  { x: -265, z: 30.2, r: 7.9, n: 14, lift: -29.6, h: 17.5, foot: -11, mach: true, cone: 14.5 },
  { x: -91, z: -40, r: 6, n: 8, lift: -16.8, h: 16.6, foot: -15, mach: true }, { x: -157.8, z: -28.6, r: 3.4, n: 8, lift: -20, h: 13.5, foot: -13 }, { x: -113, z: -35.8, r: 3.2, n: 8, lift: -19, h: 13.5, foot: -14 },
  { x: -40.6, z: -47.6, r: 3.4, n: 8, lift: -13, h: 9.5, foot: -8 },
];

export const WALLS: readonly Wall[] = [
  // the curtain between the wards on the north, with the road through by the magazine; the Middle Ward's southern wall
  { line: [[-85, -38.6, -15.4], [-68.5, -41, -14], [-59, -41.8, -13.4]], h: 5.6, w: 1.5, teeth: true }, { line: [[-49.4, -42.4, -13], [-44, -44.9, -13]], h: 5.6, w: 1.5, teeth: true },
  { line: [[-37.6, -48.6, -13], [-21.6, -53, -13], [-2, -56.6, -12.8], [6.5, -57.2, -12.7]], h: 5.6, w: 1.5, teeth: true },
  { line: [[-43, 57, -15.9], [-25.6, 61.6, -15.4], [-6, 60, -15], [10.8, 51.4, -14]], h: 4.6, w: 1, teeth: true }, { line: [[19.2, 57, -14.4], [31, 49.4, -13.6]], h: 4.6, w: 1, teeth: true },
  // up the mound to the Round Tower from either side
  { line: [[14.4, -28.6, -10.4], [12.2, -23.4, -7.4], [10.4, -16.8, -2.6]], h: 4.4, w: 4.2, teeth: true }, { line: [[8.6, 13.8, -1.8], [15.4, 23.6, -7.6], [22.6, 34.4, -12]], h: 4.2, w: 2.6, teeth: true },
  { line: [[-83.5, 21.7, -15.6], [-74.6, 37.4, -15.8]], h: 2.4, w: 0.7, teeth: false },
  // the terrace on the north and the walls of the east garden
  { line: [[-85.6, -55.6, -19.4], [-40, -64.2, -16.6], [0, -71.4, -15.4], [40.2, -78.6, -14.6], [40.4, -83, -16.6], [44, -84.6, -17], [44.2, -90.4, -20.5], [112, -83, -20.5]], h: 1.4, w: 0.7, teeth: false },
  { line: [[115, -70.8, -16], [165.9, -64.4, -13.8], [173.3, -69.4, -15.6]], h: 1.4, w: 0.7, teeth: false },
  { line: [[188.7, -28.4, -13], [184, -5, -13]], h: 1.4, w: 0.7, teeth: false }, { line: [[192.4, 29.4, -13.6], [191, 36.4, -13.7], [185, 34.8, -13.6], [175.9, 77.8, -13.8]], h: 1.4, w: 0.7, teeth: false },
  { line: [[48, 58.6, -14], [64, 66.8, -14.2], [69.4, 66.9, -14.2]], h: 1.4, w: 0.7, teeth: false },
];
/** Two gate piers where the road leaves the Middle Ward to the south, and by the northern curtain [x, z, lift]. */
export const PIERS: readonly P3[] = [[11.4, 51.2, -14], [18.6, 57.6, -14.4], [-58.6, -41.8, -13.3], [-49.8, -42.3, -13]];
type P3 = [number, number, number];

/** St George's chapel: the west front's middle, the way its axis runs (east, a little north), and its sizes along and across it. */
export const CHAPEL = {
  x: -200.8, z: 37, turn: 12.5 * Math.PI / 180, lift: -19.4, foot: -8, long: 70.6, aisle: 10.8, nave: 5.6, low: 8.4, high: 19.4, bay: 5.4,
  cross: { u: 34.6, half: 7, out: 13, end: 17.2 }, west: { turret: 6.6, r: 1.6, top: 25 }, corner: { w: 12.4, r: 3.4, h: 10.5 },
  // the Albert Memorial chapel behind it
  albert: { u0: 73.6, u1: 92.5, end: 98, half: 5.2, h: 12.4 },
} as const;
/** From the chapel's own axis to the castle's frame: u along the nave from the west front, w to the south. */
export const inChapel = (u: number, w: number): P => { const c = Math.cos(CHAPEL.turn), s = Math.sin(CHAPEL.turn); return [CHAPEL.x + u * c + w * s, CHAPEL.z - u * s + w * c]; };

/** The Horseshoe Cloister before its west front: timbered houses in half a ring, inner and outer line. */
export const HORSESHOE = { lift: -23.8, inner: [[-243.1, 32.3], [-247.6, 43.5], [-242.4, 54.6], [-233.8, 61.6], [-224.5, 61.3], [-214.5, 58]] as P[], outer: [[-250.4, 28], [-256, 43], [-247.8, 57.6], [-236, 70.6], [-222.5, 69.5], [-211, 65.8]] as P[], h: 5.6, ridge: 9.4 };

export const ring = (x: number, z: number, r: number, n: number): P[] => Array.from({ length: n }, (_, k) => { const a = (k + 0.5) / n * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
const mix = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** The four corners of a stretch of wall. */
export function stretch([x0, z0]: readonly number[], [x1, z1]: readonly number[], w: number): P[] {
  const l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l * w / 2, nz = (x1 - x0) / l * w / 2;
  return [[x0 - nx, z0 - nz], [x1 - nx, z1 - nz], [x1 + nx, z1 + nz], [x0 + nx, z0 + nz]];
}

export function windsorCastleSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], put = (r: P[], base: number, top: number, lift: number) => out.push({ rings: [r], base, top, lift });
  for (const b of BLOCKS) {
    const foot = b.foot ?? -5, top = b.ridge ? (b.h + b.ridge) / 2 : b.h;
    if (!b.way) { put(b.p, foot, top, b.lift); continue; }
    const [p, q, r, s] = b.p, near = Math.hypot(q[0] - p[0], q[1] - p[1]), far = Math.hypot(r[0] - s[0], r[1] - s[1]), n0 = 0.5 - b.way[0] / near, f0 = 0.5 - b.way[0] / far;
    put([p, mix(p, q, n0), mix(s, r, f0), s], foot, top, b.lift); put([mix(p, q, 1 - n0), q, r, mix(s, r, 1 - f0)], foot, top, b.lift);
    put([mix(p, q, n0), mix(p, q, 1 - n0), mix(s, r, 1 - f0), mix(s, r, f0)], b.way[1] + b.way[0] * 0.55, top, b.lift);
  }
  for (const t of ROUNDS) { put(ring(t.x, t.z, t.r, 10), t.foot ?? -5, t.h, t.lift); if (t.cone) put(ring(t.x, t.z, t.r * 0.6, 8), t.h, t.h + t.cone * 0.6, t.lift); }
  for (const w of WALLS) for (let i = 0; i < w.line.length - 1; i++) {
    const a = w.line[i], b = w.line[i + 1], parts = Math.max(1, Math.round(Math.abs(b[2] - a[2]) / 2.5));
    for (let k = 0; k < parts; k++) { const t = (v: number): number[] => [0, 1, 2].map((c) => a[c] + (b[c] - a[c]) * v), p = t(k / parts), q = t((k + 1) / parts); put(stretch(p, q, w.w), -4, w.h, (p[2] + q[2]) / 2); }
  }
  for (const [x, z, lift] of PIERS) put(ring(x, z, 1.1, 6), -3, 5.6, lift);
  // the mound, up to where its slope meets the tower's foot
  for (let i = 0; i < MOUND.length - 1; i++) { const [r0, y0] = MOUND[i], [r1, y1] = MOUND[i + 1]; put(ring(0, 0, (r0 + r1) / 2, 16), i ? y0 : -3, (y0 + y1) / 2 + 0.3, -HILL); }
  put(ring(0, 0, KEEP.skirt[0], 14), 9, HILL + KEEP.skirt[1], -HILL); put(ring(0, 0, KEEP.drum[0], 14), HILL, HILL + KEEP.drum[1], -HILL);
  put(ring(KEEP.turret[0], KEEP.turret[1], KEEP.turret[2], 8), HILL + 18, HILL + KEEP.turret[3], -HILL);
  const C = CHAPEL, box = (u0: number, w0: number, u1: number, w1: number): P[] => [inChapel(u0, w0), inChapel(u1, w0), inChapel(u1, w1), inChapel(u0, w1)];
  put(box(0, -12.2, C.long, 12.2), C.foot, C.low + 1, C.lift); put(box(0, -C.nave, C.long, C.nave), C.low, C.high, C.lift);
  put([inChapel(C.cross.u - 7, -13), inChapel(C.cross.u - 3, -17.2), inChapel(C.cross.u + 3, -17.2), inChapel(C.cross.u + 7, -13), inChapel(C.cross.u + 7, 13), inChapel(C.cross.u + 3, 17.2), inChapel(C.cross.u - 3, 17.2), inChapel(C.cross.u - 7, 13)], C.foot, C.high - 1, C.lift);
  for (const s of [-1, 1]) { put(ring(...inChapel(0.4, s * C.west.turret), C.west.r, 8), C.foot, C.west.top - 2, C.lift); put(ring(...inChapel(2.4, s * C.corner.w), C.corner.r, 8), C.foot, C.corner.h, C.lift); }
  put(box(C.long - 0.5, -6.5, C.albert.u0 + 0.5, 6.5), C.foot, 7.5, C.lift);
  put([inChapel(C.albert.u0, -6), inChapel(C.albert.u1, -6), inChapel(C.albert.end, 0), inChapel(C.albert.u1, 6), inChapel(C.albert.u0, 6)], C.foot, C.albert.h + 1.5, C.lift);
  const H = HORSESHOE;
  for (let i = 0; i < H.inner.length - 1; i++) put([H.inner[i], H.inner[i + 1], H.outer[i + 1], H.outer[i]], -5, 7.6, H.lift);
  return out;
}

export const WINDSOR_CASTLE_ENTRY: Landmark = {
  id: 'windsor_castle',
  name: 'Виндзорский замок',
  city: 'Windsor',
  country: 'United Kingdom',
  sourceRefs: [
    'OpenFreeMap tile 14/8164/5449 (OSM outline of the wards, towers, walls and chapel, the roads through the gates): anchor, turn, every block (landmarks/windsorCastlePlan); terrarium DEM for the mound and the levels of the wards',
    'en.wikipedia.org/wiki/Windsor_Castle: the names and places of the wards, towers and gates; the Round Tower raised by about 9 m under George IV; storeys and heights of the towers by eye',
  ],
  dimensionsMeters: [467, 55, 212],
  anchor: [-0.604385, 51.483932],
  heading: 0,
  bounds: [-274.5, -42, -91.5, 195.5, 56, 122.5],
  lods: [420, 1500],
  clear: [[-280, 15], [-236, -8], [-200, -25], [-160, -35], [-100, -50], [-90, -62], [40, -95], [115, -95], [175, -75], [200, -55], [200, 40], [180, 85], [95, 85], [60, 72], [-10, 66], [-55, 65], [-110, 82], [-160, 118], [-215, 125], [-248, 90], [-277, 45]],
  collider: windsorCastleSolids(),
  status: 'review_needed',
  assetRequests: [],
};
