import { hallSolids, stairSolids, turnBox, type Hall, type Stairs } from './eastPlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// Todai-ji, Nara, metres; +x to the east, +z to the south, y = 0 the ground at the anchor. The Great
// Buddha Hall with its corridor and the middle gate is one landmark, the great south gate another.
// Outlines from the tiles, sizes published where known. `ground`: how far a part lies over the anchor's ground.

type P2 = [number, number];

/** The court's true ground, metres over the sea at the foot of the false hill (its roof, taken for ground), level there with the relief outside but for a bank of a metre or two along the corridors. */
const COURT: readonly (readonly [number, number, number])[] = [
  [-82, -66, 103.6], [-45, -66, 105.4], [-10, -66, 104.4], [20, -66, 105.6], [45, -66, 108], [75, -66, 109],
  [75, -30, 109], [75, 10, 109.9], [75, 50, 109], [75, 92, 107],
  [40, 92, 108], [0, 92, 107.6], [-30, 92, 106.8], [-60, 92, 107.4], [-82, 92, 105.4],
  [-82, 50, 103.2], [-82, 10, 103], [-82, -30, 103.2],
];
/** The same under the great south gate: a hump of nine metres with its top at the gate. */
const GATE_HILL: readonly (readonly [number, number, number])[] = [
  [-58, -58, 98.9], [-20, -58, 101.2], [10, -58, 102.3], [35, -58, 104.9], [58, -58, 105.4], [58, -20, 107.2], [58, 20, 106.2],
  [58, 58, 107], [20, 60, 107.2], [-20, 60, 107.2], [-58, 58, 105.7], [-60, 20, 106.1], [-60, -20, 102.1],
];

// ---- the Great Buddha Hall ----
/** The columns' feet. */
const F = 2.9;
export const HALL: Hall = {
  x: 0, z: 0, floor: F, hu: 28.5, hv: 25.25, bays: [7, 7], inset: [0, 0, 0, 0], r: 0.72, head: F + 10.6, beam: 1, plate: F + 13.6, eaves: F + 12.7, out: 6,
  upper: { hu: 22.6, hv: 19.3, foot: F + 18.2, plate: F + 25.4, eaves: F + 24.6, out: 7 },
  top: F + 43.4, ridge: 10.5, crest: [1.4, 1.5], bow: 0.25, endSize: 4.2, sag: 0.34, lift: 1.3, reach: 14, flare: 0.5, thick: 0.85, doors: [3, 1],
};
/** The kara-hafu in the lower eaves over the door: half its width, how high it swings. */
export const KARAHAFU = { half: 8.6, rise: 3.5 } as const;
/** The stone base in two tiers: half sizes, tops, how deep it goes. */
export const BASE = { low: [36.9, 32.9], lowTop: F - 1.2, up: [32.6, 29.4], foot: -5 } as const;
export const HALL_STAIRS: readonly Stairs[] = [
  { x: 0, z: BASE.up[1], a: 0, half: 8, run: 2.2, y0: F, y1: BASE.lowTop },
  { x: 0, z: BASE.low[1], a: 0, half: 8, run: 2.6, y0: BASE.lowTop, y1: 0.3 },
];
/** What a great hall is drawn from; the hall of 764 is another (todaijiPastPlan). */
export type GreatHall = {
  hall: Hall;
  base: { low: readonly number[]; lowTop: number; up: readonly number[]; foot: number };
  stairs: readonly Stairs[];
  /** the lines of the columns along and across, below and above */
  us: readonly number[]; vs: readonly number[]; upperUs: readonly number[]; upperVs: readonly number[];
  /** the timbers' material, green lattices in the windows, the metres from one bracket set to the next, the swing of the front eaves */
  post: string; green?: boolean; step: number; arch?: { half: number; rise: number };
};
/** Even bays over a half size. */
export const evenly = (half: number, n: number) => Array.from({ length: n + 1 }, (_, i) => -half + 2 * half * i / n);
export const TODAY: GreatHall = { hall: HALL, base: BASE, stairs: HALL_STAIRS, us: evenly(28.5, 7), vs: evenly(25.25, 7), upperUs: evenly(22.6, 5), upperVs: evenly(19.3, 5), post: 'timber', step: 2.72, arch: KARAHAFU };
/** The octagonal bronze lantern before the hall. */
export const LANTERN = { x: -0.6, z: 52, height: 4.64, ground: 0.4 } as const;

// ---- the corridor ----
export const CORRIDOR = { half: 3.6, out: 1.6, floor: 0.6, head: 4.1, plate: 4.55, eaves: 4.4, ridge: 7, foot: -4.5, r: 0.21, bay: 4.7 } as const;
/** A run of corridor from a to b, the ground at even distances along it; `gables`: its ends are open to the air. */
export type Run = { a: P2; b: P2; ground: readonly number[]; gables?: boolean };
const WX = -75.1, EX = 72.3, NZ = 22, SZ = 125.6, GATE_WALL = 11.5;
export const RUNS: readonly Run[] = [
  { a: [WX, 16.8], b: [WX, 130.8], ground: [-2.7, -2.7, -2.6, -2.5, -2.2, -1.7, -1.2, -0.6, 0.2, 1.3, 1.8, 2.8, 2.8], gables: true },
  { a: [EX, 16.8], b: [EX, 130.8], ground: [4.3, 4.3, 4, 3.5, 2.8, 2.2, 1.7, 1.1, 0.7, 0.6, 1.1, 2.4, 2.4], gables: true },
  { a: [WX, NZ], b: [-BASE.low[0], NZ], ground: [-2.7, -2.4, -1.9, -1.4, -1] },
  { a: [EX, NZ], b: [BASE.low[0], NZ], ground: [4.3, 2.7, 2.3, 1.8, 1.5] },
  { a: [WX, SZ], b: [-0.8 - GATE_WALL, SZ], ground: [2.8, 2.8, 3.5, 3.1, 1.9, 0.8, 0.2, 0.7] },
  { a: [EX, SZ], b: [-0.8 + GATE_WALL, SZ], ground: [2.4, 2.4, 1.7, 1.8, 2.4, 2.1, 0.7] },
];

// ---- the gates ----
/** A gate five bays wide and two deep: its end bays are closed, the three between open, a way at the ground's height through the middle one. */
export type Gate = {
  x: number; z: number; ground: number;
  /** the columns' lines along the front, half the depth, their radius */
  us: readonly number[]; hv: number; r: number;
  /** the plinth: half sizes, top (the columns' feet), how deep it goes, half the way cut through it */
  plinth: P2; floor: number; foot: number; pass: number;
  /** the openings' height and the top of the lower storey's wall */
  open: number; head: number;
  steps: readonly Stairs[];
};
const gateSteps = (x: number, z: number, pv: number, half: number, us: number, floor: number, [front, back]: P2): Stairs[] =>
  [-us, us].flatMap((u) => [{ x: x + u, z: z + pv, a: 0, half, run: (floor - front) * 1.5, y0: floor, y1: front }, { x: x - u, z: z - pv, a: Math.PI, half, run: (floor - back) * 1.5, y0: floor, y1: back }]);
/** The middle gate: two storeys, a balcony between them, one roof. */
export type MiddleGate = Gate & { balcony: { y: number; out: number }; upper: { hu: number; hv: number; head: number; plate: number; eaves: number; out: number }; top: number; ridge: number; gable: number; crest: P2; endSize: number };
export const MIDDLE_GATE: MiddleGate = {
  x: -0.8, z: 124.7, ground: 0.7, us: [-GATE_WALL, -7.1, -2.8, 2.8, 7.1, GATE_WALL], hv: 5.2, r: 0.34, plinth: [15.9, 8.4], floor: 1.4, foot: -4.5, pass: 2.3, open: 5.6, head: 6.9,
  steps: gateSteps(-0.8, 124.7, 8.4, 1.8, 5, 1.4, [0, -0.4]),
  balcony: { y: 8.1, out: 1.4 }, upper: { hu: 10.7, hv: 4.3, head: 11.4, plate: 13.1, eaves: 12.7, out: 4.3 }, top: 18.5, ridge: 9.6, gable: 0.42, crest: [0.75, 0.9], endSize: 1.5,
};
/** The great south gate, in its own frame: columns to the upper eaves, arms on arms out of them under both roofs. */
const N = 1.9;
export const SOUTH_GATE = {
  x: 0, z: 0, ground: 0, us: [-14.4, -8.9, -3, 3, 8.9, 14.4], hv: 5.4, r: 0.5, plinth: [20.3, 11.4], floor: N, foot: -4, pass: 2.4, open: N + 6.4, head: N + 9.2,
  steps: gateSteps(0, 0, 11.4, 2.5, 6, N, [0.4, -0.5]),
  skirt: { eaves: N + 8.6, out: 4.8, top: N + 11.7 }, upper: { head: N + 17.8, eaves: N + 17, out: 5.3 }, top: N + 24.5, ridge: 13, gable: 0.4, crest: [0.9, 1] as P2, endSize: 1.9,
  arms: [[N + 5.2, N + 9, 3.7], [N + 12.9, N + 17.4, 4.1]] as readonly (readonly [number, number, number])[],
} as const satisfies Gate & Record<string, unknown>;

// ---- shared arithmetic ----
/** Ground at `t` (0…1) of a run. */
export function runGround(g: readonly number[], t: number) {
  const f = Math.min(g.length - 1.0001, Math.max(0, t * (g.length - 1))), i = Math.floor(f);
  return g[i] + (g[i + 1] - g[i]) * (f - i);
}
const rect = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export function runSolids(r: Run, out: LandmarkSolid[]) {
  const dx = r.b[0] - r.a[0], dz = r.b[1] - r.a[1], len = Math.hypot(dx, dz), a = Math.atan2(-dz, dx), C = CORRIDOR;
  const drop = Math.max(...r.ground) - Math.min(...r.ground), n = Math.max(Math.round(len / 18), Math.round(drop / 2));
  for (let i = 0; i < n; i++) {
    const u0 = len * i / n, u1 = len * (i + 1) / n, lift = runGround(r.ground, (i + 0.5) / n), box = (v: number) => turnBox(r.a[0], r.a[1], a, u0, -v, u1, v);
    out.push({ rings: [box(C.half + 0.3)], base: C.foot, top: C.floor, lift }, { rings: [box(0.35)], base: C.floor, top: C.plate, lift }, { rings: [box(C.half + C.out)], base: C.plate - 0.5, top: (C.eaves + C.ridge) / 2, lift });
  }
}
/** The gate's plinth, steps, closed end bays, middle columns and the wall over the openings. */
function gateSolids(g: Gate, out: LandmarkSolid[]) {
  const lift = g.ground, hu = g.us[5], box = (u0: number, v0: number, u1: number, v1: number) => rect(g.x + u0, g.z + v0, g.x + u1, g.z + v1);
  for (const s of [-1, 1]) {
    out.push({ rings: [box(Math.min(s * g.pass, s * g.plinth[0]), -g.plinth[1], Math.max(s * g.pass, s * g.plinth[0]), g.plinth[1])], base: g.foot, top: g.floor, lift });
    out.push({ rings: [box(Math.min(s * g.us[4], s * hu), -g.hv, Math.max(s * g.us[4], s * hu), g.hv)], base: g.floor, top: g.head, lift });
    for (const v of [-g.hv, 0, g.hv]) out.push({ rings: [box(s * g.us[3] - g.r, v - g.r, s * g.us[3] + g.r, v + g.r)], base: g.foot, top: g.open, lift });
  }
  for (const s of g.steps) out.push(...stairSolids(s, g.foot, lift));
  out.push({ rings: [box(-g.us[4], -g.hv, g.us[4], g.hv)], base: g.open, top: g.head, lift });
}
/** A hipped roof overhead: its eaves' half sizes, their height, the ridge. */
function roofSolids(x: number, z: number, eu: number, ev: number, eaves: number, top: number, ridge: number, lift: number, out: LandmarkSolid[]) {
  const box = (u: number, v: number) => rect(x - u, z - v, x + u, z + v), rise = top - eaves;
  out.push({ rings: [box(eu, ev)], base: eaves - 0.6, top: eaves + rise * 0.15, lift }, { rings: [box((eu + ridge) / 2, ev * 0.62)], base: eaves + rise * 0.15, top: eaves + rise * 0.5, lift }, { rings: [box(ridge, ev * 0.25)], base: eaves + rise * 0.5, top, lift });
}

export function greatHallSolids({ hall, base: B, stairs }: GreatHall): LandmarkSolid[] {
  const [lu, lv] = B.low, [uu, uv] = B.up;
  return [
    { rings: [rect(-lu, -lv, lu, lv)], base: B.foot, top: B.lowTop, lift: 0 }, { rings: [rect(-uu, -uv, uu, uv)], base: B.lowTop, top: hall.floor, lift: 0 },
    ...stairs.flatMap((s) => stairSolids(s, B.foot, 0)), ...hallSolids(hall, 0),
  ];
}
export const lanternSolid = (): LandmarkSolid => ({ rings: [rect(LANTERN.x - 1.1, LANTERN.z - 1.1, LANTERN.x + 1.1, LANTERN.z + 1.1)], base: -3, top: LANTERN.height, lift: LANTERN.ground });
export function middleGateSolids(G: MiddleGate, out: LandmarkSolid[]) {
  const U = G.upper;
  gateSolids(G, out);
  out.push({ rings: [rect(G.x - G.us[5] - G.balcony.out, G.z - G.hv - G.balcony.out, G.x + G.us[5] + G.balcony.out, G.z + G.hv + G.balcony.out)], base: G.head, top: G.balcony.y, lift: G.ground });
  out.push({ rings: [rect(G.x - U.hu, G.z - U.hv, G.x + U.hu, G.z + U.hv)], base: G.balcony.y, top: U.eaves, lift: G.ground });
  roofSolids(G.x, G.z, U.hu + U.out, U.hv + U.out, U.eaves, G.top, G.ridge, G.ground, out);
}
export function todaijiSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [...greatHallSolids(TODAY), lanternSolid()];
  for (const r of RUNS) runSolids(r, out);
  middleGateSolids(MIDDLE_GATE, out);
  return out;
}
export function nandaimonSolids(): LandmarkSolid[] {
  const G = SOUTH_GATE, out: LandmarkSolid[] = [], hu = G.us[5], S = G.skirt, U = G.upper;
  gateSolids(G, out);
  out.push({ rings: [rect(-hu - S.out, -G.hv - S.out, hu + S.out, G.hv + S.out)], base: S.eaves - 0.6, top: (S.eaves + S.top) / 2, lift: 0 }, { rings: [rect(-hu, -G.hv, hu, G.hv)], base: G.head, top: U.eaves, lift: 0 });
  roofSolids(0, 0, hu + U.out, G.hv + U.out, U.eaves, G.top, G.ridge, 0, out);
  return out;
}

const city = 'Nara', country = 'Japan';
const RELIEF = 'Terrain tiles (terrarium): how far each part lies over the ground at the anchor; the hill they show under the hall is its own roof and is taken out (`level`)';
export const TODAIJI_ENTRY: Landmark = {
  id: 'todaiji',
  name: 'Тодай-дзи: Зал Большого Будды',
  city, country, heading: 0,
  sourceRefs: [
    'OpenFreeMap tile 14/14374/6506 (OSM): place, outlines of the hall, the corridor and the middle gate (landmarks/todaijiPlan)', RELIEF,
    'ja.wikipedia.org, 東大寺; online.bunka.go.jp: the hall 57 m wide, 50.5 m deep, 46.8 to 47.5 m tall, seven bays, a hipped roof over a lower one with a kara-hafu in front; the octagonal lantern 4.64 m; the middle gate two-storeyed under a hipped-and-gabled roof',
    'By eye: the heights of both eaves, the ridge\'s length, the golden shibi, the bays\' doors and windows, the middle gate\'s and the corridor\'s sizes above the ground, colours',
  ],
  dimensionsMeters: [158, 51, 170],
  anchor: [135.83987, 34.68899],
  bounds: [-81.5, -5.5, -35.5, 78.5, 52.2, 136.5],
  lods: [620, 1800],
  clear: rect(-6, -6, 6, 6),
  clearRings: [rect(-81, 16, -36, 132), rect(36, 16, 78, 132), rect(-37, 119, 37, 134), rect(4, 48, 24, 70)],
  level: [COURT],
  collider: todaijiSolids(),
  status: 'review_needed',
  assetRequests: [],
};
export const NANDAIMON_ENTRY: Landmark = {
  id: 'todaiji_nandaimon',
  part: 'todaiji',
  name: 'Тодай-дзи: ворота Нандаймон',
  city, country, heading: 0,
  sourceRefs: [
    'OpenFreeMap tile 14/14374/6507 (OSM): place and the outline of the plinth (landmarks/todaijiPlan)', 'Terrain tiles (terrarium): the ground; the hump they show under the gate is its own roof and is taken out (`level`)',
    'todaiji.or.jp, Nandai-mon: five bays by two, eighteen pillars of 19.06 m, 25.46 m tall above its stone plinth, a double hip-and-gable roof; projects.mcah.columbia.edu/jaanus: 28.79 by 10.79 m',
    'By eye: the heights of both eaves, five rows of arms for the real six, the plinth cut through in the middle for the road, colours',
  ],
  dimensionsMeters: [41, 29, 32],
  anchor: [135.839872, 34.685798],
  bounds: [-21.5, -4.5, -16, 21.5, 29.5, 14.5],
  lods: [420, 1300],
  clear: rect(-14, -8, 14, 8),
  level: [GATE_HILL],
  collider: nandaimonSolids(),
  status: 'review_needed',
  assetRequests: [],
};
export const TODAIJI_ENTRIES: Landmark[] = [TODAIJI_ENTRY, NANDAIMON_ENTRY];
