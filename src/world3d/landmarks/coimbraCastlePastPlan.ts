import type { PastLook } from './past.ts';
import type { LandmarkSolid } from './registry.ts';

// The castle of Coimbra about 1650, worn and half given up, on the brow of the Alta, and the university's clock tower of 1561.
//
// It follows William Elsden's survey of 1772-73 (his plan and his section of the keep), laid over the streets of today
// by the notes in docs/landmarks/coimbra-17c. Streets of today run through it, so three things are moved from their
// traced places: the keep 4.8 m north-west, off the street that would cut its corner; the five-sided tower 7 m
// south-east, off the same street; the gate with its two turrets 8 m south along its own wall, off the crossroads.
// A wall that meets a street ends in a breach on either side of it (`wallRuns`).
//
// Frame: +x is 27° south of east, +z square to it (south-south-west), along the keep's sides; y = 0 the ground at the anchor.

type P = [number, number];
export const CASTLE_FRAME = { anchor: [-8.423, 40.20802] as [number, number], heading: -27 * Math.PI / 180 };

const RELIEF = { x0: -50, z0: -50, step: 10, nx: 15, heights: [1.2,1.4,1.4,1.2,0.7,0.1,-0.7,-1.8,-3.1,-4.7,-6.3,-7.8,-9.2,-10.5,-12.1,0.9,1.2,1.2,1,0.6,0.3,-0.2,-1.1,-2.4,-3.9,-5.4,-6.9,-8.3,-9.7,-11.3,0.8,1,1,0.8,0.5,0.3,0,-0.7,-1.9,-3.2,-4.6,-6.1,-7.5,-9,-10.6,0.7,0.9,1,0.7,0.4,0.2,0,-0.6,-1.5,-2.8,-4.1,-5.5,-7,-8.5,-10,0.6,0.8,0.9,0.7,0.4,0.1,-0.2,-0.6,-1.4,-2.6,-3.8,-5.2,-6.7,-8.3,-9.7,0.5,0.6,0.7,0.6,0.3,0,-0.3,-0.8,-1.5,-2.5,-3.7,-5.1,-6.6,-8.1,-9.5,0.1,0.3,0.3,0.3,0.2,0,-0.4,-0.9,-1.6,-2.6,-3.7,-5.1,-6.5,-7.9,-9.3,-0.2,-0.2,-0.1,0.1,0.1,-0.1,-0.6,-1.1,-1.8,-2.7,-3.7,-5,-6.4,-7.8,-9.2,-0.5,-0.4,-0.3,-0.1,0,-0.2,-0.7,-1.4,-2,-2.8,-3.7,-5,-6.4,-7.8,-9.2,-0.7,-0.6,-0.4,-0.2,-0.1,-0.3,-0.8,-1.5,-2.1,-2.9,-3.9,-5.2,-6.7,-8.1,-9.5,-0.8,-0.6,-0.4,-0.2,-0.2,-0.4,-0.9,-1.6,-2.4,-3.2,-4.3,-5.6,-7.1,-8.6,-10.2,-0.9,-0.6,-0.3,-0.2,-0.3,-0.7,-1.2,-2,-2.9,-3.7,-4.8,-6.1,-7.8,-9.5,-11.2,-0.8,-0.4,-0.2,-0.2,-0.5,-1.1,-1.8,-2.6,-3.5,-4.4,-5.6,-7.1,-8.9,-10.7,-12.4] };
/** The ground over the anchor's: flat to the west, falling away east of the five-sided tower. */
export function groundAt(x: number, z: number) {
  const g = RELIEF, nz = g.heights.length / g.nx;
  const fx = Math.min(g.nx - 1.0001, Math.max(0, (x - g.x0) / g.step)), fz = Math.min(nz - 1.0001, Math.max(0, (z - g.z0) / g.step));
  const i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j, h = (p: number, q: number) => g.heights[q * g.nx + p];
  return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b;
}

/** Today's streets here (their middles, from the map tiles): what the walls make way for. */
const STREETS: P[][] = [
  [[-35.1, 21.4], [-18.3, 30.3], [37.4, -7.9]], [[22.8, -29.5], [19.5, -30.9], [15.4, -30.9], [9.7, -29], [-29.6, -1.9]], [[-29.6, -1.9], [-35.1, 21.4]],
  [[-29.6, -1.9], [-47.9, 2.4]], [[22.8, -29.5], [37.4, -7.9], [52.1, -6.1], [108.7, 13.6]], [[56.7, 64.1], [64.2, 37.8], [65.2, 29.6], [63.5, -1.7]], [[-26.5, -3.9], [-45.5, -33.1]],
];

/**
 * A length of wall: its middle line, thickness, the height of its walk, whether it has battlements and which hand (+1: to
 * the left of the way it runs, seen from above) looks out.
 */
export type CastleWall = { line: P[]; thick: number; walk: number; crest: boolean; out: 1 | -1 };

export const CASTLE = {
  /** Elsden: 16.19 m square, walls 5.1 m thick round an open shaft, the walk at 19.3 m, the merlons' heads at 21.65 */
  keep: { x0: -15.4, x1: 0.8, z0: -4.6, z1: 11.6, walk: 19.3, sill: 20.6, top: 21.65, merlons: 10, shaft: 2.95, floor: 12.6, plinth: 0.85, door: { y: 11.9, h: 2.6, z: 3.2 } },
  /** the five-sided ("quinary") tower: the prow first; `door`: its sill over the court, up a stone stair */
  five: { ring: [[46.9, 12.7], [39.5, 18.9], [29.4, 14.7], [33.7, 0.4], [44.6, 3.4]] as P[], walk: 20.8, top: 22.9, door: 5.5, stair: { width: 2, from: 9.6, to: 1.6 } },
  walls: {
    /** the new castle's west and south sides, with the gate in the first */
    southWest: { line: [[-23.8, 13.4], [-23.4, 22.6], [11.2, 25.6]], thick: 2.3, walk: 6.6, crest: true, out: 1 },
    northWest: { line: [[-23.8, 2.2], [-23.8, -9], [-20.7, -10.7], [-4.3, -10.3], [-4.8, -18.8]], thick: 2.3, walk: 6.6, crest: true, out: -1 },
    /** the old castle's yard ("Picadeiro"): from the keep to the five-sided tower, and north to a round turret */
    yardSouth: { line: [[0.8, 3.2], [29.4, 14.9]], thick: 2.4, walk: 11.8, crest: true, out: 1 },
    yardWest: { line: [[2.6, 2.6], [0.4, -13.4]], thick: 2.2, walk: 8.2, crest: true, out: -1 },
    outer: { line: [[52, 30.9], [69.8, 17], [70.8, 11.5], [71.2, 5.7], [70.6, 1], [57, -11.5], [40.6, -19.4], [20.2, -24], [11.6, -25.9]], thick: 1.7, walk: 4.6, crest: true, out: 1 },
    /** the low wall before the five-sided tower */
    fore: { line: [[41.5, 21.5], [52.8, 15.7], [53.6, 11.6], [50.6, 1.9], [47.5, -0.3], [37.4, -5.2]], thick: 0.6, walk: 1.9, crest: false, out: 1 },
  } satisfies Record<string, CastleWall>,
  /** the gate: two turrets and the wall between them with its arch; one drives through */
  gate: { x: -23.8, z: 7.8, turrets: [3.95, 11.65], size: [4.3, 3.7], top: 9.6, wall: 7.4, thick: 2.2, half: 1.7, spring: 3, rise: 1.7 },
  round: { x: 0.3, z: -14.6, r: 1.7, top: 10.6 },
  /** the gatehouse block beside the city's gate, its long side to the street */
  house: { ring: [[17.4, -19.7], [5.8, -11.7], [1.6, -17.8], [13.2, -25.8]] as P[], eaves: 6.8, ridge: 9.4 },
  /** the city's gate by São Jerónimo, over today's street: made 7.2 m wide instead of 3.6 */
  cityGate: { x: 6.6, z: -26.85, way: [-0.824, 0.567] as P, half: 3.6, from: -6.5, to: 5.9, thick: 2.2, spring: 3.6, rise: 3.2, top: 8.6 },
  /** small houses leaning on the walls: x0, z0, x1, z1, eaves, ridge */
  houses: [[13, 22.6, 19.6, 28.4, 4.4, 6.7], [19.8, 23.4, 26.2, 29, 5.6, 8], [27.6, 22.8, 33.4, 28.4, 4, 6.2], [1.6, 27.1, 8.8, 32.6, 5, 7.4], [-22, 14.6, -16.8, 20.8, 4.4, 6.6]] as [number, number, number, number, number, number][],
  trees: [[38, 27, 4.2], [44, 33, 5], [29, 36, 4.6], [14, 36, 5.2], [22, 44, 4.4], [40, 42, 4.8], [4, 42, 4.6]] as [number, number, number][],
} as const;

const away = (p: P, a: P, b: P) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); };
const toStreet = (p: P) => Math.min(...STREETS.flatMap((s) => s.slice(1).map((b, i) => away(p, s[i], b))));

/** One straight length of a wall that stands: `broken`: whether its two ends are breaches. */
export type WallRun = { a: P; b: P; broken: [boolean, boolean]; wall: CastleWall };
/** What stands of a wall: it keeps four metres clear of the middle of every street of today. */
export function wallRuns(wall: CastleWall): WallRun[] {
  const out: WallRun[] = [], clear = wall.thick / 2 + 4, last = wall.line.length - 2;
  for (let i = 0; i <= last; i++) {
    const p = wall.line[i], q = wall.line[i + 1], len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(len / 0.25), at = (k: number): P => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n];
    let from = -1;
    for (let k = 0; k <= n + 1; k++) {
      const stands = k <= n && toStreet(at(k)) >= clear;
      if (stands && from < 0) from = k;
      if (stands || from < 0) continue;
      const end = k - 1;
      if ((end - from) / n * len > 1.6) out.push({ a: at(from), b: at(end), broken: [from > 0, end < n], wall });
      from = -1;
    }
  }
  return out;
}
export const castleRuns = () => Object.values(CASTLE.walls).flatMap((w: CastleWall) => wallRuns({ ...w, line: w.line.map(([x, z]): P => [x, z]) }));

const box = (x0: number, z0: number, x1: number, z1: number): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const middle = (ring: readonly P[]): P => [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length];
export const liftOf = (ring: readonly P[]) => groundAt(...middle(ring));
/** The heights a wall steps down to in its last three lengths before a breach, as shares of its walk. */
export const BREACH = [0.3, 0.55, 0.8] as const, BREACH_STEP = 1.3;
/** The ring of the city gate or of a piece of it: from s0 to s1 across the street, w0 to w1 along it. */
export const acrossGate = (s0: number, s1: number, w = CASTLE.cityGate.thick / 2): P[] => {
  const { x, z, way: [c, s] } = CASTLE.cityGate, at = (u: number, v: number): P => [x - s * -u + c * v, z - c * u + s * v];
  return [at(s0, -w), at(s1, -w), at(s1, w), at(s0, w)];
};
/** The stone stair up to the five-sided tower's door: along its northern side, from the east. */
export function stairRing(t0: number, t1: number): P[] {
  const { ring, stair } = CASTLE.five, a = ring[3], b = ring[4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, w = stair.width;
  return [[a[0] + dx * t0, a[1] + dz * t0], [a[0] + dx * t1, a[1] + dz * t1], [a[0] + dx * t1 + dz * w, a[1] + dz * t1 - dx * w], [a[0] + dx * t0 + dz * w, a[1] + dz * t0 - dx * w]];
}

export function castleSolids(): LandmarkSolid[] {
  const { keep: K, five: F, gate: G, round: R, house: H, cityGate: C } = CASTLE, out: LandmarkSolid[] = [], lift = liftOf(box(K.x0, K.z0, K.x1, K.z1));
  const mx = (K.x0 + K.x1) / 2, mz = (K.z0 + K.z1) / 2, hole = box(mx - K.shaft, mz - K.shaft, mx + K.shaft, mz + K.shaft);
  out.push({ rings: [box(K.x0, K.z0, K.x1, K.z1), hole], base: 0, top: K.walk, lift }, { rings: [hole], base: 0, top: K.floor, lift });
  out.push({ rings: [F.ring.map(([x, z]): P => [x, z])], base: 0, top: F.walk, lift: liftOf(F.ring) });
  const S = F.stair, steps = 4;
  for (let k = 0; k < steps; k++) { const t1 = S.from - (S.from - S.to - 1.6) * k / steps, t0 = k === steps - 1 ? S.to : S.from - (S.from - S.to - 1.6) * (k + 1) / steps; out.push({ rings: [stairRing(t0, t1)], base: 0, top: F.door * (k + 1) / steps, lift: liftOf(F.ring) }); }
  for (const { a, b, broken, wall } of castleRuns()) {
    // in lengths of six metres at most, each at the height of its own ground
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / len, dz = (b[1] - a[1]) / len, t = wall.thick / 2, cut = BREACH_STEP * 2;
    const add = (u: number, v: number, top: number) => { const ring: P[] = [[a[0] + dx * u - dz * t, a[1] + dz * u + dx * t], [a[0] + dx * v - dz * t, a[1] + dz * v + dx * t], [a[0] + dx * v + dz * t, a[1] + dz * v - dx * t], [a[0] + dx * u + dz * t, a[1] + dz * u - dx * t]]; out.push({ rings: [ring], base: 0, top, lift: liftOf(ring) }); };
    const p = broken[0] && len > cut * 1.5 ? cut : 0, q = broken[1] && len > cut * 1.5 ? len - cut : len, n = Math.max(1, Math.ceil((q - p) / 6));
    if (p) add(0, p, wall.walk * 0.42); if (q < len) add(q, len, wall.walk * 0.42);
    for (let i = 0; i < n; i++) add(p + (q - p) * i / n, p + (q - p) * (i + 1) / n, wall.walk + (wall.crest ? 0.9 : 0));
  }
  const gl = groundAt(G.x, G.z), [sx, sz] = G.size;
  for (const z of G.turrets) out.push({ rings: [box(G.x - sx / 2, z - sz / 2, G.x + sx / 2, z + sz / 2)], base: 0, top: G.top, lift: gl });
  const z0 = G.turrets[0] + sz / 2, z1 = G.turrets[1] - sz / 2, t = G.thick / 2;
  for (const [p, q] of [[z0, G.z - G.half], [G.z + G.half, z1]]) if (q - p > 0.1) out.push({ rings: [box(G.x - t, p, G.x + t, q)], base: 0, top: G.wall, lift: gl });
  out.push({ rings: [box(G.x - t, G.z - G.half, G.x + t, G.z + G.half)], base: G.spring + G.rise * 0.75, top: G.wall, lift: gl });
  const round: P[] = Array.from({ length: 8 }, (_, k) => [R.x + Math.cos(k * Math.PI / 4) * R.r, R.z + Math.sin(k * Math.PI / 4) * R.r]);
  out.push({ rings: [round], base: 0, top: R.top, lift: groundAt(R.x, R.z) });
  out.push({ rings: [H.ring.map(([x, z]): P => [x, z])], base: 0, top: (H.eaves + H.ridge) / 2, lift: liftOf(H.ring) });
  const cl = groundAt(C.x, C.z);
  for (const [p, q] of [[C.from, -C.half], [C.half, C.to]]) out.push({ rings: [acrossGate(p, q)], base: 0, top: C.top, lift: cl });
  out.push({ rings: [acrossGate(-C.half, C.half)], base: C.spring + C.rise * 0.7, top: C.top, lift: cl });
  for (const [x0, z0h, x1, z1h, eaves, ridge] of CASTLE.houses) { const ring = box(x0, z0h, x1, z1h); out.push({ rings: [ring], base: 0, top: (eaves + ridge) / 2, lift: liftOf(ring) }); }
  return out;
}

/** The university's tower of 1561 (João de Ruão), pulled down before the present one was begun in 1728: only its name and years are known. */
export const OLD_TOWER = { half: 3, body: 15.5, bell: 21, tip: 27.5, foot: 3.3 } as const;
const sq = (h: number): P[] => box(-h, -h, h, h);

export const COIMBRA_CASTLE_PAST: PastLook[] = [{
  of: 'coimbra_university_tower', year: 1650, about: true,
  shows: [{
    id: 'coimbra_university_tower@1650',
    name: 'Замок Коимбры',
    city: 'Coimbra', country: 'Portugal',
    sourceRefs: [
      'Reconstruction followed: William Elsden\'s survey of 1772-73, plan and section of the keep, before the castle was pulled down; laid over today\'s streets by eye from a published overlay, within about 3 m',
      'Worn state, roofless towers, broken battlements and houses against the walls: Pier Maria Baldi\'s view of 1669',
      'Look of the masonry and of the five-sided tower: I. Anjinho\'s published model of the medieval castle, for the look only',
      'Moved for today\'s streets: the keep 4.8 m north-west, the five-sided tower 7 m south-east, the gate with its two turrets 8 m south, the gatehouse 7 m south-east; the outer wall\'s eastern side 2 m out; the city\'s gate stands across today\'s street, twice as wide as it was; walls end in breaches at the streets',
      'Guesses: heights of every wall but the one at the keep, of the turrets, the gatehouse and the city\'s gate; the houses and trees',
    ],
    dimensionsMeters: [97, 28, 80],
    ...CASTLE_FRAME,
    bounds: [-26.5, -5, -34.5, 73, 24.5, 46],
    lods: [320, 1100],
    clear: [[-7.6, 41.4], [47.6, 3.4], [59.5, 21.8], [58.8, 44.5], [52, 50], [35, 62], [4.5, 58.5]],
    clearRings: [box(CASTLE.keep.x0 - 0.6, CASTLE.keep.z0 - 0.6, CASTLE.keep.x1 + 3, CASTLE.keep.z1 + 0.6), CASTLE.five.ring.map(([x, z]): P => [x, z]), CASTLE.house.ring.map(([x, z]): P => [x, z]), box(-26.5, 1.8, -15.5, 24.6), box(0, 21.8, 34, 33)],
    collider: castleSolids(),
    status: 'review_needed',
    assetRequests: [],
  }, {
    id: 'coimbra_university_tower@1650-tower',
    name: 'Башня университета 1561 года',
    city: 'Coimbra', country: 'Portugal',
    sourceRefs: [
      'A GUESS in every size: a clock and bell tower by João de Ruão stood here from 1561 until it was pulled down for the present one (1728-33); no drawing or measure of it was found',
      'A plain square tower with a pointed roof, as the university\'s end of the skyline looks in Baldi\'s view of 1669; the foot is that of today\'s tower',
    ],
    anchor: [-8.42648, 40.207796], heading: 11.3 * Math.PI / 180,
    dimensionsMeters: [6.6, 29, 6.6],
    bounds: [-3.6, -3, -3.6, 3.6, 29.2, 3.6],
    lods: [180, 650],
    clear: sq(3),
    clearMaxSpan: 12,
    attached: true,
    collider: [{ rings: [sq(OLD_TOWER.half)], base: 0, top: OLD_TOWER.bell }],
    status: 'review_needed',
    assetRequests: [],
  }],
}];
