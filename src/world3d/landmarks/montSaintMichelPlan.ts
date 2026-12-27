import { groundOf, rangeSolids, type Range } from './rangePlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// Mont-Saint-Michel, metres: the abbey on its rock with the walls and the village below. The anchor is
// the middle of the church's crossing, z runs along the church (+z its west front), +x to the south; the
// village and the causeway's gate lie to the south-east (+x, −z). All levels are heights over the ground
// at the anchor with the game's relief on, 37.4 m over the sea: the shore is at −37, the church's floor
// (78.6 m) at 41.2, St Michael's sword (157.1 m) at 119.7. The game's relief had a table 15 m high there
// and pits where the village climbs: the true ground is given below (montGround), and the rock is
// drawn on it: rings of points from the foot of the abbey's walls down under the relief all round.
type P2 = [number, number];

export const MONT = {
  floor: 41.2, tip: 119.7, sea: -37.2, deep: -43,
  /** the church, its levels over its floor: half widths of nave, aisles, transept's arms (their half breadth); the west front; the levels of aisle, eaves, ridge */
  nave: { half: 5.1, aisle: 10.2, west: 29, aisleTop: 8.6, lean: 12, eaves: 17, ridge: 25.5, bays: [6, 11.75, 17.5, 23.25, 29] },
  arm: { end: 19.3, half: 6 },
  /** the choir: half widths of vessel and ring, where its round end and the ring's begin, the eaves, the ridge */
  choir: { half: 5.4, ring: 14.5, zc: -16.5, zo: -18.5, aisleTop: 12.6, eaves: 27.5, ridge: 36.5 },
  /** the crossing tower: half side, the storeys' and the needle's foot; St Michael's own height */
  tower: { half: 6, foot: 17, waist: 27.5, top: 38.5, needle: 48, saint: 4.6 },
  /** the Merveille's north face from east to west, its end; storeys */
  north: [[-33, -57.2], [-39.8, -18.2], [-44.4, 9]] as P2[],
  refectory: { eaves: 53, ridge: 64 }, cloister: { ring: [[-44.4, 9], [-39.8, -18.2], [-18.6, -14.2], [-21.4, 14.6]] as P2[], court: [[-39.6, 6.4], [-36, -13.6], [-22.2, -10.9], [-25.4, 9.4]] as P2[], wall: 45.4 },
  /** the châtelet's twin towers */
  gate: { towers: [[4.6, -61.4], [14.2, -57.4]] as P2[], r: 2.7, top: 37 },
  /** the pointed bastion's walk */
  walk: -17,
} as const;

/** The rock: from the abbey's foot [x, z, level] to the shore [x, z], how much it bellies out before it falls (0…1), the level of the ground where it ends; round from the north-west by the north, east, south and west. */
export const MONT_ROCK: readonly (readonly [number, number, number, number, number, number, number])[] = [
  [-46, 14, 8, -97, 28, 0.2, -36.5], [-45, -2, 9, -99, 0, 0.2, -36.5], [-43, -18, 9, -94, -28, 0.25, -36.5], [-38, -38, 9, -84, -55, 0.3, -36.5], [-35.5, -58, 10, -68, -78, 0.35, -36.5], [-16, -63, 11, -44, -90, 0.4, -22],
  [-2, -67, 12, -12, -103, 0.5, -10.5], [17, -63, 11, 14, -106, 0.6, -13], [24, -50, 9, 36, -100, 0.7, -16.5], [34, -38, 9, 54, -92, 0.8, -20], [37.5, -22, 8, 76, -80, 0.9, -24.5], [35.5, -6, 8, 102, -48, 0.9, -31],
  [35, 9, 9, 102, -8, 0.85, -34.5], [26, 14, 14, 80, 5, 0.7, -33], [28, 32, 17, 45, 24, 0.3, -31], [28.5, 38, 15, 36, 46, 0.2, -28], [17, 60, 15, 21, 76, 0.2, -31], [6, 65, 16, 6, 99, 0.2, -36],
  [-9, 65, 17, -15, 118, 0.1, -36.5], [-24, 56, 16, -45, 122, 0.1, -36.5], [-25, 32, 18, -80, 101, 0.1, -36.5], [-35, 24, 12, -91, 66, 0.15, -36.5],
];
/** How the rock falls on its way out: [part of the way, part of the height]. */
const FALL: readonly P2[] = [[0, 0], [0.14, 0.05], [0.3, 0.26], [0.46, 0.44], [0.62, 0.68], [0.82, 0.86], [1, 1]];
/** How far under the ground's level at its edge the rock goes down. */
const UNDER = 5.5;
const fall = (t: number, d: number, belly: number) => d * (1 - belly) + t ** 2.4 * belly;
const rough = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) - 0.5; };

/** The rock's rows of points [x, level, z] from the abbey down, `n` to each stretch between the corners above; every `skip`-th row (the last always). */
export function rockRows(n: number, skip = 1, bare = false): [number, number, number][][] {
  const R = MONT_ROCK, rows = FALL.filter((_, j) => j % skip === 0 || j === FALL.length - 1);
  return rows.map(([t, d]) => Array.from({ length: R.length * n }, (_, k) => {
    const i = Math.floor(k / n), f = k / n - i, a = R[i], b = R[(i + 1) % R.length], m = (c: number) => a[c] + (b[c] - a[c]) * f;
    const [x0, z0, y0, x1, z1, belly, end] = [m(0), m(1), m(2), m(3), m(4), m(5), m(6)], down = fall(t, d, belly), free = bare || t === 0 || t === 1 ? 0 : 1, seed = Math.round((i + f) * 12) + t * 977;
    const u = t + free * rough(seed) * 0.09;
    return [x0 + (x1 - x0) * u, y0 + (end - UNDER - y0) * down + free * rough(seed + 5) * 4.6, z0 + (z1 - z0) * u];
  }));
}
/** The rock's level at a point; null off it. */
export function rockAt(x: number, z: number): number | null {
  const rows = rockRows(4), n = rows[0].length;
  for (let j = 0; j < rows.length - 1; j++) for (let k = 0; k < n; k++) {
    const p = rows[j][k], q = rows[j][(k + 1) % n], r = rows[j + 1][(k + 1) % n], s = rows[j + 1][k];
    for (const [a, b, c] of [[p, q, r], [p, r, s]]) {
      const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]), u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d;
      if (u >= 0 && v >= 0 && u + v <= 1) return a[1] * u + b[1] * v + c[1] * (1 - u - v);
    }
  }
  return null;
}
// The ground of the island. The game's relief has a table 15 m high there with cliffs and pits; rings of true heights
// (Landmark.level) take its place: under the drawn rock and a little lower than it, then as it is at the street, which
// climbs from the King's Gate to under the abbey, behind the walls, and down in the gardens to the storehouse.
type Spot = readonly [x: number, z: number, level: number];
/** The anchor's ground over the sea; it stays so. */
const OVER_SEA = 37.4;
/** The steps from the Grande Rue up to the foot of the abbey's stairs. */
export const MONT_STEPS: readonly Spot[] = [[18.6, -81.4, 2], [12.6, -91.5, -4.6], [9.6, -109.6, -12.9]];
/** The Grande Rue, from the King's Gate up. */
export const MONT_STREET: readonly Spot[] = [[120.6, -10, -36.4], [120.5, -24.5, -36.2], [119.9, -55, -33.8], [116.4, -65.7, -32.6], [111, -72, -31.4], [95.5, -87.3, -28.2], [75.4, -102.4, -24.3], [64.5, -108, -22.2], [25.6, -116.3, -16.2], [9.2, -114, -13.5], [-10, -111.5, -11.2]];
/** The line of the walls and the ground behind them. */
const BEHIND: readonly Spot[] = [[126, -24.6, -36.2], [127, -38, -35.4], [125.6, -62, -34], [123.6, -76, -33.4], [119.4, -89.6, -32.4], [109, -99.2, -30.5], [95.4, -111.6, -28.6], [71, -130, -26], [48, -137.6, -23.6], [26.4, -142, -21.6], [4, -140, -20], [-14, -127.6, -17.6], [-31, -121.4, -17], [-49, -113.4, -20]];
/** A line of spots moved sideways, `d` to the rock's side, all at one level if given. */
const beside = (line: readonly Spot[], d: number, level?: number): Spot[] => line.map(([x, z, y], i) => {
  const p = line[Math.max(0, i - 1)], q = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return [x + (q[1] - p[1]) / l * d, z - (q[0] - p[0]) / l * d, level ?? y];
});
export function montGround(): Spot[][] {
  const R = MONT_ROCK, sea = -OVER_SEA;
  // where the rock is steepest, over the storehouse, the relief's coarse squares need more room under it
  const under = (t: number, d: number): Spot[] => R.map(([x0, z0, y0, x1, z1, belly, end], i) => [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, y0 + (end - UNDER - y0) * fall(t, d, belly) - (t > 0.5 && (i === 14 || i === 15) ? 9 : 3)]);
  const lines: Spot[][] = [R.map((r) => [r[0], r[1], 0]), under(0.3, 0.26), under(0.62, 0.68), R.map((r) => [r[3], r[4], r[6]])], edge = lines[3], out: Spot[][] = [lines[0]];
  const part = (line: readonly Spot[], a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => line[(a + i) % line.length]);
  const strip = (a: readonly Spot[], b: readonly Spot[]) => out.push([...a, ...[...b].reverse()]);
  for (let j = 0; j < 3; j++) for (const [a, b] of [[0, 5], [5, 9], [9, 13], [13, 17], [17, 22]]) strip(part(lines[j], a, b), part(lines[j + 1], a, b));
  // the village: up to the street, the street, down to the walls, the walls' foot, the sands
  const near = beside(MONT_STREET, 4.5), far = beside(MONT_STREET, -4.5), top = beside(BEHIND, 5), foot = beside(BEHIND, -1.5, sea + 0.4), sand = beside(BEHIND, -17, sea), last = BEHIND.length - 1;
  out.push([...part(edge, 6, 9), ...part(near, 7, 10)], [...part(edge, 9, 12), ...part(near, 0, 7)]);
  strip(part(near, 0, 7), part(far, 0, 7)); strip(part(near, 7, 10), part(far, 7, 10));
  strip(part(far, 0, 7), part(top, 0, 7)); strip(part(far, 7, 10), part(top, 7, last));
  for (const [a, b] of [[top, foot], [foot, sand]]) { strip(part(a, 0, 7), part(b, 0, 7)); strip(part(a, 7, last), part(b, 7, last)); }
  out.push([edge[5], edge[6], near[10], far[10], top[last]]);
  // the shore on the other sides
  const shore = edge.map(([x, z]): Spot => { const l = Math.hypot(x, z); return [x * (1 + 18 / l), z * (1 + 18 / l), sea]; });
  strip(part(edge, 17, 22), part(shore, 17, 22)); strip(part(edge, 0, 4), part(shore, 0, 4));
  out.push([edge[4], edge[5], top[last], foot[last], sand[last], shore[4]]);
  // the gardens with their lane, the yard of the storehouse up to the gate
  const yard: Spot[] = [[20, 100, -35.6], [31, 99, -36], [58, 86, -36.6], [85, 66, -36.7], [88, 34, -36.4], [100, 22, -36.6], [105, 5, -36.6]];
  out.push([...part(edge, 12, 17), ...yard], [...yard, edge[12], near[0], far[0], top[0], foot[0], sand[0], [148, 20, -37], [148, 62, -37], [100, 98, sea], [60, 116, sea], [22, 128, sea], shore[17], edge[17]]);
  return out.map((r) => r.map(([x, z, y]): Spot => [Math.round(x * 10) / 10, Math.round(z * 10) / 10, Math.round((y + OVER_SEA) * 100) / 100]));
}

/** The rock's outline at a level. */
export function rockRing(y: number): P2[] {
  const rows = rockRows(2, 1, true);
  return rows[0].map((_, k) => {
    for (let j = 1; j < rows.length; j++) { const a = rows[j - 1][k], b = rows[j][k]; if (b[1] <= y) { const t = Math.max(0, Math.min(1, (a[1] - y) / (a[1] - b[1]))); return [a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t]; } }
    return [0, 0];
  });
}

/** The abbey's plain buildings: the old dormitory and the monks' walk north of the nave, the abbot's lodgings and the Belle Chaise south of the choir, the hostelry's remains. They stand on the drawn rock and are not moved by the relief. */
export const MONT_HALLS: readonly Range[] = [
  { id: 'dormitory', q: [[-19.5, 29], [-19.5, 6], [-10.2, 6], [-10.2, 29]], hill: [15, 14, 20, 20], eaves: 47.4, ridge: 53, ends: ['gable', 'run'], lit: '03' },
  { id: 'promenoir', q: [[-29.8, 12], [-29.8, 22.4], [-19.5, 22.4], [-19.5, 12]], hill: [11, 13, 15, 14], eaves: 40, ridge: 45.5, ends: ['run', 'gable'], lit: '012' },
  { id: 'kitchen', q: [[-27.8, -15.9], [-20.2, -53.9], [-12, -48], [-14.8, -14.2]], hill: [20, 14, 14, 20], eaves: 45, ridge: 50.5, ends: ['run', 'hip'], lit: '12' },
  { id: 'abbot', q: [[32.6, 8], [32.9, -9], [26.2, -10.4], [24.4, 7]], hill: [8.5, 8, 14, 16], eaves: 34, ridge: 41.5, ends: ['gable', 'run'], lit: '023' },
  { id: 'lodging', q: [[33, -9], [34.8, -22.6], [24.6, -19.4], [26.2, -9.6]], hill: [8, 7.5, 14, 14], eaves: 38, ridge: 48, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'procure', q: [[34.6, -22.6], [30.4, -37.6], [21.4, -35.6], [25.2, -20.4]], hill: [7.5, 9, 13, 14], eaves: 35, ridge: 44.5, ends: ['run', 'gable'], lit: '012' },
  { id: 'belleChaise', q: [[25, -36.8], [12.2, -51.6], [8.4, -44.6], [18.6, -33.4]], hill: [10, 11, 14, 14], eaves: 41, ridge: 50, ends: ['gable', 'gable'], lit: '02' },
  { id: 'hostelry', q: [[21, 20], [21, 33], [11, 33], [11, 20]], hill: [14, 15.5, 22, 22], eaves: 36, ridge: 41, ends: ['run', 'gable'], lit: '01' },
];
/** Works under the church, each a plan and its top: the west terrace, the south one, the crypts' ring under the choir, the north arm's foot, the ruined hostelry's garden. */
export const MONT_WORKS: readonly { ring: P2[]; foot: number; top: number }[] = [
  { ring: [[-20.4, 22.4], [-20.4, 54], [-8.4, 54.6], [-7.4, 62], [5.6, 62], [8.4, 54], [8.4, 22.4]], foot: 10, top: 41.2 },
  { ring: [[8.4, -7], [8.4, 24], [20.2, 24], [20.2, -7]], foot: 10, top: 41.1 },
  { ring: [[-20, -14.5], [-20, 7], [-8, 7], [-8, -14.5]], foot: 10, top: 41 },
  { ring: [[8.4, 32.6], [8.4, 58], [15, 57], [26, 36.4], [20.6, 32.6]], foot: 8, top: 26 },
];
/** The choir's outer ring: seven chapels, the one in the middle deeper; from the south round the east. */
export function montRing(grow = 0): P2[] {
  const C = MONT.choir, out: P2[] = [[C.ring + grow, C.zc]];
  for (let k = 0; k < 7; k++) {
    const a = (k + 0.5) / 7 * Math.PI, c = Math.cos(a), s = Math.sin(a), at = (t: number, r: number): P2 => [c * (r + grow) + s * t, C.zo - s * (r + grow) + c * t], p: P2[] = k === 3 ? [[2.7, 15.2], [2.7, 20.6], [1.4, 24.4]] : [[2.5, 15], [2.2, 18], [1.1, 19.4]];
    out.push(...p.map(([t, r]) => at(t, r)), ...p.slice().reverse().map(([t, r]) => at(-t, r)));
  }
  out.push([-C.ring - grow, C.zc]);
  return out;
}

/** The walls round the village, their outer face from the King's Gate to the North Tower; then from the gate's outer court to the rock. */
export const MONT_WALLS: readonly (readonly P2[])[] = [
  [[126, -24.6], [127, -38], [125.6, -62], [123.6, -76], [121, -86]], [[114, -94.6], [109, -99.2], [95.4, -111.6], [78, -124.6]], [[64, -132.4], [48, -137.6], [31, -141.4]], [[21.6, -142.2], [13.4, -142.6]],
  [[-4.6, -137], [-14, -127.6], [-31, -121.4], [-49, -113.4]], [[102, 9], [102, 23.4]],
];
/** Round towers on them: x, z, radius, top; a cone over the last ones' caps where `roof` says. */
/** The level of the walk on each of them: it climbs with the street; the last closes the yard. */
export const MONT_WALKS = [-24.5, -21.5, -18.5, -17.4, -12.6, -30.3];
export const MONT_TOWERS: readonly { x: number; z: number; r: number; top: number; roof?: number }[] = [
  { x: 127.4, z: -33, r: 3.8, top: -22 }, { x: 119.4, z: -89.6, r: 7.2, top: -19.6 }, { x: 71, z: -130, r: 7.6, top: -15.6 }, { x: 26.4, z: -142, r: 5.4, top: -14.6 }, { x: -54.2, z: -107.6, r: 6.2, top: -8 }, { x: 16, z: 113, r: 8.3, top: -21 },
];
export const MONT_BASTION: P2[] = [[13.4, -142], [-4.6, -136.6], [-8, -147], [-3.3, -158.6], [8.6, -154.6], [13.2, -145.4]];

/** The King's Gate over the street, the first gate on the causeway's side, the gate of the storehouse (Fanils) and its long wing: moved with the ground. */
export const MONT_GATES: readonly Range[] = [
  { id: 'king', q: [[126, -24.6], [116, -24.6], [116, -16.8], [126, -16.8]], hill: [-36.7, -35.9, -36.1, -36.5], eaves: -23.5, ridge: -16.5, ends: ['gable', 'gable'], lit: '02', ways: [{ from: [120.6, -24.6], to: [120.7, -16.8], half: 2.1, spring: 2.6, calm: 3 }] },
  { id: 'fanils', q: [[67, 69.6], [77.4, 88], [66.6, 93.6], [55.2, 75.6]], hill: [-35.5, -37, -36.9, -35.1], eaves: -27, ridge: -21.5, ends: ['hip', 'hip'], lit: '02', ways: [{ from: [72.2, 76.4], to: [58.9, 83.7], half: 2.3, spring: 2.8, calm: 3 }] },
  { id: 'store', q: [[40, 97.2], [58.4, 87.7], [62, 95], [46.6, 103.4]], hill: [-36.3, -36.6, -36.9, -36.8], eaves: -31, ridge: -26, ends: ['hip', 'run'], lit: '02' },
];
/** The village: every house on the tiles' outline (its nearest rectangle), standing on the rock or on the relief, whichever is higher. */
export const MONT_HOUSES: readonly Range[] = [
  { id: 'h0', q: [[123.8, -7], [122, 9], [117.6, 7], [121.2, -7]], hill: [-36.6, -36.6, -36.5, -36.4], eaves: -31.2, ridge: -28.6, ends: ['gable', 'gable'], lit: '013' },
  { id: 'h1', q: [[96.6, -0.9], [102.7, -17.9], [113.4, -14.1], [107.4, 2.9]], hill: [-34.5, -33.5, -35.9, -36.2], eaves: -29.6, ridge: -22.1, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h2', q: [[98.9, -39.5], [98.8, -18.9], [90.2, -19], [90.4, -39.6]], hill: [-30, -31.5, -20.8, -22.6], eaves: -23.3, ridge: -17.7, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h3', q: [[58.8, -24.1], [61.1, -7.4], [53, -6.2], [50.6, -22.9]], hill: [2.5, 2.1, 6.1, 5.9], eaves: 10, ridge: 15.4, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h4', q: [[-2.3, -73.3], [-19.9, -74.2], [-19.6, -80.2], [-2, -79.3]], hill: [10.7, 4.6, -0.9, 7.1], eaves: 8.9, ridge: 12.9, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h5', q: [[-25.9, -105.8], [-30.4, -113.2], [-23.3, -117.6], [-18.7, -110.2]], hill: [-15.1, -16.6, -17.3, -13.2], eaves: -9.3, ridge: -3.8, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h6', q: [[-0.7, -125.2], [-0.3, -115.6], [-6.6, -115.4], [-6.9, -124.9]], hill: [-16.8, -12.7, -12.3, -18.1], eaves: -10.3, ridge: -6.2, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h7', q: [[-13.2, -114.6], [-14.4, -126.8], [-7, -127.5], [-5.8, -115.3]], hill: [-12.2, -29.3, -20.8, -12.3], eaves: -14.4, ridge: -9.5, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h8', q: [[7.3, -124.5], [15.7, -124.1], [15.4, -117.1], [6.9, -117.5]], hill: [-16.3, -16.6, -14.6, -13.8], eaves: -7.1, ridge: -2.5, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h9', q: [[-0.1, -115.8], [-0.4, -125.2], [7, -125.5], [7.4, -116.1]], hill: [-12.8, -16.8, -16.7, -13.5], eaves: -8.9, ridge: -4, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h10', q: [[16.1, -121], [21.2, -141.8], [31.1, -139.4], [26, -118.5]], hill: [-15.5, -32.6, -30.8, -16.5], eaves: -18.5, ridge: -11.8, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h11', q: [[11.3, -72.2], [-0.7, -72.8], [-0.5, -78.7], [11.6, -78]], hill: [10.1, 10.4, 7.1, 6.1], eaves: 14.3, ridge: 18.2, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h13', q: [[37.6, -83], [37.9, -72], [31.1, -71.8], [30.8, -82.9]], hill: [-10.2, -0.4, 2, -4.5], eaves: 0, ridge: 4.5, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h15', q: [[47.8, -69.7], [51.8, -74.9], [56, -71.8], [52, -66.5]], hill: [-4.9, -11.7, -10.3, -5.9], eaves: -6.5, ridge: -3.1, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h16', q: [[60.3, -78.7], [65.9, -72.8], [60.5, -67.6], [54.9, -73.5]], hill: [-17.4, -17.1, -11.5, -11.4], eaves: -12, ridge: -7, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h17', q: [[59.8, -80.3], [55.1, -75.9], [51.2, -80.2], [56, -84.5]], hill: [-18, -13.9, -13.6, -17.8], eaves: -10.5, ridge: -6.7, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h18', q: [[62.4, -95.8], [68.7, -103.2], [72.9, -99.6], [66.6, -92.2]], hill: [-21.9, -23.1, -24.1, -22.8], eaves: -15.2, ridge: -11.5, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h19', q: [[71.7, -88.4], [79.2, -96.1], [85.4, -90], [77.9, -82.3]], hill: [-23.8, -25.3, -26.6, -25], eaves: -17.1, ridge: -11.4, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h20', q: [[66.5, -92.3], [74, -100.6], [78.1, -96.9], [70.6, -88.6]], hill: [-22.7, -24.2, -25.1, -23.6], eaves: -16.4, ridge: -12.8, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h21', q: [[58.2, -95.6], [63.2, -105.6], [67.9, -103.2], [62.9, -93.2]], hill: [-21, -22.1, -23, -22], eaves: -17.1, ridge: -13.6, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h22', q: [[62.4, -104.6], [57.9, -95.8], [53, -98.3], [57.4, -107.1]], hill: [-22, -21, -20.1, -21.2], eaves: -13.4, ridge: -9.8, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h23', q: [[57, -106.5], [53.8, -98.5], [49.6, -100.2], [52.8, -108.2]], hill: [-21.1, -20.2, -19.5, -20.5], eaves: -13.2, ridge: -10.2, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h24', q: [[45.5, -102.3], [31.3, -105.9], [32.9, -112.4], [47.2, -108.8]], hill: [-18.9, -16.5, -17.3, -19.6], eaves: -12.6, ridge: -8.2, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h25', q: [[52.3, -107.4], [49.5, -100.5], [44.6, -102.4], [47.4, -109.3]], hill: [-20.4, -19.6, -18.7, -19.6], eaves: -15.6, ridge: -12.1, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h26', q: [[25.8, -119.6], [31.4, -139.3], [46.7, -135], [41.1, -115.3]], hill: [-16.6, -30.7, -28.5, -18.5], eaves: -20, ridge: -12.5, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h27', q: [[51.2, -131.6], [49.2, -126], [44.5, -127.6], [46.5, -133.3]], hill: [-26.7, -22.4, -22, -26.9], eaves: -18.9, ridge: -15.6, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h28', q: [[50.6, -113.3], [37.7, -117.4], [40.9, -127.1], [53.8, -122.9]], hill: [-20, -18, -21.2, -22.5], eaves: -11.7, ridge: -5, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h29', q: [[51, -113.8], [53.3, -121], [59.1, -119.2], [56.8, -112]], hill: [-20.1, -22, -22.6, -21.1], eaves: -16.2, ridge: -12.2, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h30', q: [[67.4, -125.7], [61, -112.6], [52.8, -116.6], [59.2, -129.7]], hill: [-27.6, -21.9, -21, -27.6], eaves: -22.2, ridge: -16.2, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h31', q: [[74.7, -117.9], [85, -109.8], [79.1, -102.3], [68.8, -110.4]], hill: [-26, -27.7, -24.8, -23.2], eaves: -16.5, ridge: -10.2, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h32', q: [[73.4, -116.2], [77.3, -122.5], [83.2, -118.8], [79.2, -112.5]], hill: [-25.3, -31.7, -32.5, -26.2], eaves: -24.3, ridge: -19.7, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h33', q: [[61.8, -111.8], [68.8, -126], [75.5, -122.7], [68.5, -108.5]], hill: [-22, -28.5, -30.5, -23], eaves: -22.3, ridge: -17.4, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h34', q: [[20.7, -140.6], [19.4, -132.5], [11.8, -133.7], [13, -141.8]], hill: [-30.3, -20.3, -19.8, -33.6], eaves: -22.1, ridge: -17, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h35', q: [[19.4, -132.3], [17.9, -124.7], [13.1, -125.6], [14.6, -133.2]], hill: [-20.2, -17.1, -17, -20.1], eaves: -13.9, ridge: -10.7, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h36', q: [[75.4, -106.7], [84.1, -116.9], [91.9, -110.2], [83.1, -100]], hill: [-24.3, -31, -31.6, -25.5], eaves: -23.4, ridge: -16.6, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h37', q: [[114.3, -88.9], [105.9, -80.5], [100.3, -86.1], [108.7, -94.5]], hill: [-33.5, -30, -28.9, -32.4], eaves: -22.2, ridge: -17, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h38', q: [[115.1, -72.6], [121.3, -75.3], [122.9, -71.5], [116.7, -68.8]], hill: [-32.1, -35.1, -35.1, -32.2], eaves: -29, ridge: -26.3, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h39', q: [[93.5, -57.3], [113.1, -63.4], [116, -54.1], [96.4, -48]], hill: [-28.5, -32.5, -33.8, -28.7], eaves: -28.4, ridge: -22, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h40', q: [[91.3, -68], [104.7, -75.1], [108, -68.9], [94.6, -61.8]], hill: [-28.2, -30.4, -31.3, -28.9], eaves: -21.5, ridge: -16.8, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h41', q: [[111.3, -85.7], [118.7, -76.2], [113.7, -72.3], [106.4, -81.8]], hill: [-31.5, -33.8, -31.8, -30.1], eaves: -23.4, ridge: -19.2, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h42', q: [[109.8, -95.8], [99.9, -86.1], [96.6, -89.4], [106.5, -99.1]], hill: [-33.9, -28.8, -28.1, -33.9], eaves: -26.1, ridge: -23, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h43', q: [[93.3, -92.6], [103.2, -102.8], [106.7, -99.4], [96.8, -89.2]], hill: [-27.6, -33.6, -34.2, -28.1], eaves: -26, ridge: -22.8, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h44', q: [[102.3, -103.4], [92.5, -93.4], [86.9, -98.9], [96.6, -108.9]], hill: [-33.4, -27.4, -26.3, -34], eaves: -25.8, ridge: -20.6, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h45', q: [[84.1, -99], [89.4, -104.9], [92.8, -101.9], [87.5, -96]], hill: [-25.7, -27.5, -28.1, -26.5], eaves: -22.6, ridge: -19.6, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h46', q: [[76.9, -87.3], [83.1, -93.7], [87.2, -89.7], [81, -83.3]], hill: [-24.9, -26, -26.9, -25.8], eaves: -18.2, ridge: -14.4, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h48', q: [[93.7, -84.7], [85.5, -76.3], [80.3, -81.5], [88.5, -89.8]], hill: [-28.2, -26.8, -25.5, -27], eaves: -21.6, ridge: -16.7, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h49', q: [[98.7, -80], [92.2, -75.7], [90.4, -78.4], [97, -82.7]], hill: [-29.2, -28.2, -27.8, -28.8], eaves: -24.6, ridge: -22.5, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h50', q: [[91.7, -74.9], [99.6, -80.3], [103.5, -74.5], [95.6, -69.1]], hill: [-28.1, -29.3, -30.3, -29.1], eaves: -24.2, ridge: -19.6, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h51', q: [[70.8, -87.1], [79.4, -76.2], [76, -73.5], [67.4, -84.4]], hill: [-23.6, -25.1, -23.2, -22.2], eaves: -15.9, ridge: -13, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h52', q: [[67.9, -72.9], [78.4, -63.2], [70.4, -54.4], [59.8, -64.1]], hill: [-19.2, -22.1, -11.6, -10], eaves: -13.4, ridge: -5.9, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h53', q: [[78.8, -63.8], [85.8, -49.8], [79.5, -46.7], [72.5, -60.7]], hill: [-22.4, -18, -13.1, -15.4], eaves: -14.2, ridge: -9.6, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h54', q: [[110.7, -48.6], [110.1, -57.2], [117, -57.7], [117.7, -49.1]], hill: [-33.2, -32.5, -33.6, -34.1], eaves: -28.6, ridge: -24, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h55', q: [[-20.8, -112.5], [-22.5, -120.4], [-15.3, -122], [-13.5, -114.1]], hill: [-13.9, -20.9, -19.7, -12.3], eaves: -14.5, ridge: -9.6, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h56', q: [[-48.5, -107.5], [-28.2, -113.6], [-25.2, -103.6], [-45.5, -97.6]], hill: [-22.5, -16, -15, -21.9], eaves: -17.1, ridge: -10.2, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h57', q: [[108.5, 31], [102.3, 28.3], [104.8, 22.7], [110.9, 25.4]], hill: [-36.7, -36.6, -36.6, -36.7], eaves: -32.1, ridge: -28.1, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h58', q: [[106.8, -45.6], [116.3, -46.3], [116.9, -38], [107.4, -37.3]], hill: [-32.5, -34.2, -35, -33.2], eaves: -28.6, ridge: -23.1, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h59', q: [[104.5, -19.4], [105.3, -37.7], [117.6, -37.2], [116.9, -18.9]], hill: [-33.9, -32.6, -35.1, -36.1], eaves: -28.7, ridge: -21.2, ends: ['gable', 'gable'], lit: '0123' },
  { id: 'h60', q: [[94.8, -62.4], [110.2, -69.7], [113.1, -63.7], [97.7, -56.4]], hill: [-29, -31.5, -32.5, -29.9], eaves: -22.3, ridge: -17.9, ends: ['gable', 'gable'], lit: '0123' },
];

/** The parish church on the Grande Rue: its nave, and its tower [x, z, half side, eaves, ridge]. */
export const MONT_PARISH: Range = { id: 'parish', q: [[13.4, -101.8], [27.6, -95], [32, -105.4], [18.2, -112]], hill: [-12, -12.5, -16.5, -15], eaves: -3, ridge: 4, ends: ['gable', 'gable'], lit: '02' };
export const MONT_PARISH_TOWER = { x: 30.4, z: -100.6, half: 2.8, foot: -19, eaves: 5, ridge: 9.5 } as const;
/** St Aubert's chapel on a rock of its own by the shore: its middle, half length and width, the turn, floor, eaves, ridge. */
export const MONT_AUBERT = { x: -91.5, z: 96, long: 3.7, wide: 2.6, turn: 1.17, floor: -28, eaves: -24.4, ridge: -21.2, rock: 9.5 } as const;

/** Half of the walls' thickness, how far their towers and walls go down. */
export const MONT_THICK = 2.4;
const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const round = (x: number, z: number, r: number, n: number): P2[] => Array.from({ length: n }, (_, k) => [x + Math.cos((k + 0.5) / n * Math.PI * 2) * r, z + Math.sin((k + 0.5) / n * Math.PI * 2) * r]);

/** The abbey's walls and the village's; `tower`: what stands on the crossing over its storey [ring, base, top] (heights over the church's floor). */
export function montSaintMichelSolids(tower?: readonly (readonly [P2[], number, number])[]): LandmarkSolid[] {
  const M = MONT, F = M.floor, out: LandmarkSolid[] = [], add = (ring: P2[], base: number, top: number, lift?: number) => out.push(lift === undefined ? { rings: [ring], base, top } : { rings: [ring], base: base - lift, top: top - lift, lift });
  // the rock in steps; the abbey's works and halls, which stand on it and are not moved
  for (const y of [-34, -27, -20, -13, -6, 1, 7]) add(rockRing(y), M.deep, y);
  for (const w of MONT_WORKS) add([...w.ring], w.foot - 3, w.top);
  for (const r of MONT_HALLS) for (const s of rangeSolids(r)) out.push({ rings: s.rings, base: s.base + groundOf(r), top: s.top + groundOf(r) });
  add([...M.north, [-16, -57], [-13, -15], [-21.4, 14.6]].map(([x, z]): P2 => [x, z]), 6, F);
  add([[-39.8, -18.2], [-33, -57.2], [-20.2, -53.9], [-27.8, -15.9]], F, 58);
  { const { ring, court } = M.cloister; for (let i = 0; i < 4; i++) add([ring[i], ring[(i + 1) % 4], court[(i + 1) % 4], court[i]], F, M.cloister.wall); }
  // the church
  const N = M.nave, A = M.arm, C = M.choir, T = M.tower, end = (r: number, zc: number): P2[] => Array.from({ length: 8 }, (_, k) => [Math.cos(Math.PI * k / 7) * r, zc - Math.sin(Math.PI * k / 7) * r]);
  add([...montRing(1)], 10, F + C.aisleTop);
  add(box(-C.ring, C.zc, C.ring, -A.half), 10, F + C.aisleTop);
  for (const [w, base, top] of [[1, 0, C.eaves], [0.5, C.eaves, 32]] as const) add([[-C.half * w, -A.half], [C.half * w, -A.half], ...end(C.half * w, C.zc)], F + base, F + top);
  add(box(-N.aisle, A.half, N.aisle, N.west), F - 1, F + N.lean - 1);
  for (const [w, base, top] of [[1, 0, N.eaves], [0.5, N.eaves, 22]] as const) { add(box(-N.half * w, A.half, N.half * w, N.west), F + base, F + top); add(box(-A.end, -A.half * w, A.end, A.half * w), F + base, F + top); }
  for (const [ring, base, top] of tower ?? [[box(-T.half, -T.half, T.half, T.half), 0, T.top + 1], [round(0, 0, 4.4, 8), T.top + 1, 52], [round(0, 0, 2.4, 6), 52, 64]] as const) add(ring, F + base, F + top);
  // the châtelet, the tower beside it
  add([[0.6, -43.7], [7.5, -40], [15.4, -56.6], [3.8, -61.6]], 6, M.gate.top - 2);
  for (const [x, z] of M.gate.towers) add(round(x, z, M.gate.r, 8), 6, M.gate.top);
  add(box(13, -56, 18.4, -50.6), 6, 40);
  add(round(-17.2, -57.6, 2.6, 8), 6, 54);
  // the village's walls and towers, its gates and houses
  const L = M.sea;
  for (const line of MONT_WALLS) for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l * MONT_THICK, nz = -(b[0] - a[0]) / l * MONT_THICK;
    add([a, b, [b[0] + nx, b[1] + nz], [a[0] + nx, a[1] + nz]], M.deep, MONT_WALKS[MONT_WALLS.indexOf(line)] + 0.8, L);
  }
  for (const t of MONT_TOWERS) add(round(t.x, t.z, t.r, 10), M.deep, t.top, L);
  add([...MONT_BASTION], M.deep, M.walk + 1, L);
  for (const r of [...MONT_GATES, ...MONT_HOUSES, MONT_PARISH]) out.push(...rangeSolids(r));
  { const { x, z, half: h, foot, eaves } = MONT_PARISH_TOWER, g = groundOf(MONT_PARISH); add(box(x - h, z - h, x + h, z + h), foot, eaves, g); }
  { const A = MONT_AUBERT, c = Math.cos(A.turn), s = Math.sin(A.turn); add(round(A.x, A.z, A.rock * 0.62, 8), M.deep, A.floor - 1, L); add(([[-1, -1], [1, -1], [1, 1], [-1, 1]] as P2[]).map(([u, v]): P2 => [A.x + u * A.long * c - v * A.wide * s, A.z + u * A.long * s + v * A.wide * c]), A.floor - 2, A.eaves + 1.4, L); }
  return out;
}

export const MONT_SAINT_MICHEL_ENTRY: Landmark = {
  id: 'mont_saint_michel',
  name: 'Мон-Сен-Мишель',
  city: 'Le Mont-Saint-Michel',
  country: 'France',
  sourceRefs: [
    'OpenFreeMap tile 14/8123/5651 (OSM buildings and building parts, footways): anchor, turn, the church, the Merveille, lodgings, châtelet, every village house, the walls\' line and towers, the gates over the street (landmarks/montSaintMichelPlan)',
    'French Wikipedia, Abbaye du Mont-Saint-Michel: the church\'s floor 78.6 m over the sea, the abbey\'s entrance 50.3 m, St Michael\'s sword 157.1 m, the needle 40 m, nave walls 17 m, choir vault 25 m, the Merveille\'s three storeys and fifteen buttresses, about 40 m high',
    'The rock and the ground round it (level) are drawn by eye between those levels and the sea; the Grande Rue climbs from 1 m to 26 m over the sea; the storeys\' levels, the houses\' heights, the walls\' height (13 m), roofs and colours by eye',
  ],
  dimensionsMeters: [232, 157, 284],
  anchor: [-1.5115747, 48.6360108],
  heading: -70.4 * Math.PI / 180,
  bounds: [-108, -46, -166, 135, MONT.tip + 1, 128],
  lods: [800, 2400],
  clear: [[131, -24], [130, -96], [112, -106], [70, -142], [0, -164], [-16, -150], [-64, -116], [-60, -60], [-52, 24], [-24, 66], [8, 70], [30, 124], [6, 128], [2, 104], [34, 70], [52, 66], [60, 60], [92, 60], [90, 30], [116, 34], [126, 8]],
  clearRings: [box(36, 68, 80, 106), box(-40, 69, -31, 78), box(-98, 90, -86, 102)],
  collider: montSaintMichelSolids(),
  level: montGround(),
  status: 'review_needed',
  assetRequests: [],
};
