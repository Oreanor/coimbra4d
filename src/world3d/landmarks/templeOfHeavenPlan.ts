import { hallSolids, turnBox, type Hall, type Stairs } from './eastPlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// The Temple of Heaven, Beijing, metres; +x to the east, +z to the south. Three landmarks on one
// axis: the Hall of Prayer for Good Harvests with the houses of its court; the Imperial Vault in its
// echo wall; the Circular Mound Altar in its round and its square wall. Outlines from the tiles,
// heights published where known. `ground`: how far a part lies over the ground at its anchor.

type P2 = [number, number];
export type Placed = Hall & { ground: number };
/** Three marble tiers: radii and tops, the lowest first; `ground` under them, `foot` how deep they go. */
export type Tiers = { r: readonly number[]; top: readonly number[]; ground: number; foot: number };
/** Flights up the tiers: which way they go down (0 south, 1 east, 2 north, 3 west), how far to the side, half width, the ground at the foot of the lowest. */
export type Climb = { way: number; side: number; half: number; low: number };
/** A round roof: its eaves, where it ends above, the wall under it. */
export type RoundRoof = { r: number; y: number; inner: number; top: number; sag: number; wall: number; plate: number };

// ---- the Hall of Prayer ----
export const TERRACE: Tiers = { r: [45.5, 39.9, 34.3], top: [2, 4, 6], ground: -2.2, foot: -7 };
export const TERRACE_CLIMBS: readonly Climb[] = [
  ...[-7.4, 0, 7.4].flatMap((side): Climb[] => [{ way: 0, side, half: side ? 1.6 : 2.6, low: -1.5 }, { way: 2, side, half: side ? 1.6 : 2.6, low: -5 }]),
  { way: 1, side: 0, half: 2, low: -2.8 }, { way: 3, side: 0, half: 2, low: -4 },
];
export const PRAYER = {
  floor: 6.4, base: 14.6, columns: 12, r: 12.4, post: 0.46, head: 12, top: 38,
  roofs: [{ r: 16.36, y: 13.7, inner: 10.7, top: 17.6, sag: 0.34, wall: 12.4, plate: 14.1 }, { r: 13.4, y: 19.5, inner: 7.8, top: 23.2, sag: 0.34, wall: 10.4, plate: 19.9 }, { r: 10.5, y: 25, inner: 0.9, top: 34.7, sag: 0.4, wall: 7.5, plate: 25.4 }] as readonly RoundRoof[],
} as const;
const HANG = { sag: 0.4, flare: 0.3, thick: 0.45, lift: 0.7, r: 0.34, beam: 0.8 };
/** The gate to the south, the two halls beside the court, the hall behind, the low houses beside the gate. */
export const COURT: readonly Placed[] = [
  { x: 2.3, z: 103.6, ground: 1.3, floor: 1.6, hu: 16.9, hv: 6.1, bays: [5, 2], inset: [0, 0, 0, 0], head: 6.6, plate: 8.9, eaves: 8.5, out: 2.6, top: 14, ridge: 11.4, crest: [0.6, 0.8], bow: 0.1, endSize: 1.8, ...HANG, reach: 6, doors: [3, 3] },
  { x: 55.8, z: 70.3, a: -Math.PI / 2, ground: 0.2, floor: 1.2, hu: 21.3, hv: 5.8, bays: [9, 2], inset: [0, 0, 0, 0], head: 5.6, plate: 7.3, eaves: 6.9, out: 1.8, top: 11.4, ridge: 20.6, gable: 0.5, crest: [0.5, 0.65], endSize: 1.3, ...HANG, lift: 0.5, reach: 5, doors: [3, 0] },
  { x: -49.8, z: 70.5, a: Math.PI / 2, ground: -0.9, floor: 1.2, hu: 21.3, hv: 5.8, bays: [9, 2], inset: [0, 0, 0, 0], head: 5.6, plate: 7.3, eaves: 6.9, out: 1.8, top: 11.4, ridge: 20.6, gable: 0.5, crest: [0.5, 0.65], endSize: 1.3, ...HANG, lift: 0.5, reach: 5, doors: [3, 0] },
  { x: 3.4, z: -77.6, ground: -5.3, floor: 1.6, hu: 14.4, hv: 4.9, bays: [5, 2], inset: [0, 0, 0, 0], head: 6.2, plate: 8.2, eaves: 7.8, out: 2.2, top: 12.6, ridge: 10.2, crest: [0.55, 0.7], endSize: 1.5, ...HANG, lift: 0.6, reach: 5, doors: [3, 0] },
];
export const COURT_STEPS: readonly (Stairs & { ground: number })[] = [
  ...[-6.8, 0, 6.8].flatMap((u) => [{ x: 2.3 + u, z: 111.4, a: 0, half: 1.9, run: 2.6, y0: 1.6, y1: 0, ground: 1.3 }, { x: 2.3 + u, z: 95.8, a: Math.PI, half: 1.9, run: 2.6, y0: 1.6, y1: 0, ground: 1.3 }]),
  { x: 48.3, z: 70.3, a: -Math.PI / 2, half: 4.2, run: 2, y0: 1.2, y1: 0, ground: 0.2 }, { x: -42.3, z: 70.5, a: Math.PI / 2, half: 4.2, run: 2, y0: 1.2, y1: 0, ground: -0.9 },
  { x: 3.4, z: -71, a: 0, half: 4, run: 2.6, y0: 1.6, y1: 0, ground: -5.3 },
];
/** Low houses under one long roof: middle, half sizes, eaves, ridge. */
export const WINGS = [{ x: -39.9, z: 104.6, hu: 21.4, hv: 4.6, eaves: 4.6, ridge: 7.4, ground: 0.2 }, { x: 38.8, z: 102.4, hu: 15.6, hv: 3.4, eaves: 4.4, ridge: 6.6, ground: 0.9 }] as const;
/** Brick gates with three arches under a tiled roof: half sizes, wall top, roof top, the arches: middle, half width, springing line, rise. */
export type Triple = { x: number; z: number; hu: number; hv: number; top: number; roof: number; out: number; ground: number; ways: readonly (readonly [number, number, number, number])[] };
export const SOUTH_GATE: Triple = { x: 2.2, z: 132.5, hu: 13.3, hv: 4.4, top: 6.6, roof: 9.8, out: 1.1, ground: 1.9, ways: [[-7.6, 1.9, 2.4, 1.9], [0, 2.2, 2.6, 2.2], [7.6, 1.9, 2.4, 1.9]] };
export const NORTH_GATE: Triple = { x: 2.1, z: -56.8, hu: 7.3, hv: 1.2, top: 4.9, roof: 6.6, out: 0.7, ground: -5.7, ways: [[-4.6, 1.25, 2.1, 1.25], [0, 1.6, 2.3, 1.6], [4.6, 1.25, 2.1, 1.25]] };

// ---- the Imperial Vault and the echo wall ----
export const VAULT = {
  base: { r: [10.6], top: [2.4], ground: 0, foot: -3.5 } as Tiers, floor: 2.4, columns: 8, r: 7.8, post: 0.4, head: 8, top: 20,
  roof: { r: 9.9, y: 9.3, inner: 0.8, top: 17, sag: 0.4, wall: 7.8, plate: 9.7 } as RoundRoof,
} as const;
export const VAULT_CLIMBS: readonly Climb[] = [{ way: 0, side: 0, half: 2.2, low: -0.5 }, { way: 1, side: 0, half: 1.5, low: 0 }, { way: 3, side: 0, half: 1.5, low: -0.4 }];
export const VAULT_HALLS: readonly Placed[] = [
  { x: 18.6, z: 25.3, a: -Math.PI / 2, ground: 0, floor: 0.6, hu: 7, hv: 2, bays: [5, 1], inset: [0, 0, 0, 0], head: 3.9, plate: 5, eaves: 4.8, out: 0.9, top: 7.2, ridge: 6.6, gable: 0.5, crest: [0.4, 0.5], endSize: 0.9, ...HANG, r: 0.24, beam: 0.5, thick: 0.32, lift: 0.35, reach: 2.6, doors: [5, 0] },
  { x: -19, z: 25, a: Math.PI / 2, ground: -0.5, floor: 0.6, hu: 7, hv: 2, bays: [5, 1], inset: [0, 0, 0, 0], head: 3.9, plate: 5, eaves: 4.8, out: 0.9, top: 7.2, ridge: 6.6, gable: 0.5, crest: [0.4, 0.5], endSize: 0.9, ...HANG, r: 0.24, beam: 0.5, thick: 0.32, lift: 0.35, reach: 2.6, doors: [5, 0] },
];
/** A round wall under a tiled coping; its ground at even angles from the south, turning to the east; the angles left open for the gates (radians, middle and half). */
export type RoundWall = { x: number; z: number; r: number; half: number; top: number; coping: number; foot: number; ground: readonly number[]; open: readonly (readonly [number, number])[] };
export const ECHO: RoundWall = { x: -0.4, z: 19.3, r: 33.2, half: 0.45, top: 3.1, coping: 3.75, foot: -4, ground: [-0.9, -0.2, 0.1, 0, 0, 0, 0, 0, 0, 0, 0, -0.4, -0.9, -1.1, -1.8, -1.8], open: [[-0.05, 0.285]] };
export const ECHO_GATE: Triple = { x: -2.1, z: 52.3, hu: 9.3, hv: 1.1, top: 5.2, roof: 7, out: 0.7, ground: -1, ways: [[-5.8, 1.4, 2.2, 1.4], [0, 1.8, 2.4, 1.8], [5.8, 1.4, 2.2, 1.4]] };

// ---- the Circular Mound Altar ----
export const MOUND: Tiers = { r: [27.45, 19.65, 11.8], top: [1.73, 3.46, 5.2], ground: 1.3, foot: -7 };
export const MOUND_CLIMBS: readonly Climb[] = [{ way: 0, side: 0, half: 2.2, low: 0.1 }, { way: 1, side: 0, half: 2.2, low: 1.2 }, { way: 2, side: 0, half: 2.2, low: 0.8 }, { way: 3, side: 0, half: 2.2, low: -2.6 }];
export const ROUND: RoundWall = { x: 0.2, z: 0.4, r: 52, half: 0.42, top: 1.45, coping: 1.95, foot: -4, ground: [0.5, -0.6, -2, -0.4, 2.6, 5.7, 5.2, 3.7, 0.9, -0.1, -1.1, -2.9, -4.2, -4.3, -3, -1.1], open: [[0.042, 0.158], [Math.PI / 2 - 0.015, 0.158], [Math.PI - 0.023, 0.158], [Math.PI * 1.5 - 0.012, 0.158]] };
/** The square wall: a corner to a corner, the ground at even distances; open 9 m to either side of `gate`. */
export type StraightWall = { a: P2; b: P2; gate: number; ground: readonly number[] };
export const SQUARE = { half: 0.42, top: 1.5, coping: 2.05, foot: -4 } as const;
const W0 = -80.6, W1 = 85, N0 = -83.6, N1 = 84.1;
export const SQUARE_WALLS: readonly StraightWall[] = [
  { a: [W0, N1], b: [W1, N1], gate: 84, ground: [1.6, 1.7, 1.7, 1.6, 1.7, 1.6, 1.5, 1.2, 0.1, -0.7, -1.8, -2.8, -2.8] },
  { a: [W1, N0], b: [W1, N1], gate: 85, ground: [6.8, 7.8, 8.1, 7.4, 6.5, 4.8, 2.6, 1.1, 0.2, -0.7, -1.6, -2.6, -2.8] },
  { a: [W0, N0], b: [W1, N0], gate: 82, ground: [1.9, 2, 1.8, 0.9, 0.9, 0.8, 0.9, 1.7, 3.3, 5.2, 6.7, 7, 6.8] },
  { a: [W0, N0], b: [W0, N1], gate: 83, ground: [1.9, 1.9, 2.8, 2.3, 1.1, -0.1, -2.1, -3.5, -4.6, -4.2, -2.3, -0.8, 1.6] },
];
/** Lingxing gates: three marble frames side by side: the middle, the turn, the ground under each of the three. */
export const FRAMES: readonly { x: number; z: number; a: number; ground: readonly number[] }[] = [
  { x: 2.4, z: 51.8, a: 0, ground: [0.3, 0.5, 0.4] }, { x: 1.4, z: -51, a: 0, ground: [0.4, 1, 1.7] }, { x: 51.6, z: 1.2, a: Math.PI / 2, ground: [1.5, 2.4, 3.4] }, { x: -51.2, z: -0.2, a: Math.PI / 2, ground: [-4.3, -4.2, -3.9] },
  { x: 3, z: N1, a: 0, ground: [1.5, 1.5, 1.4] }, { x: 1.3, z: N0, a: 0, ground: [0.8, 0.9, 1.1] }, { x: W1, z: 1.5, a: Math.PI / 2, ground: [1.7, 2.3, 3.2] }, { x: W0, z: -0.5, a: Math.PI / 2, ground: [-3.3, -2.5, -1.7] },
];
/** The frames' openings (middle, half width, height), posts and lintels, the end of the low wall beside them. */
export const FRAME = { ways: [[-5.2, 1.35, 3.3], [0, 2, 4.1], [5.2, 1.35, 3.3]] as readonly (readonly [number, number, number])[], post: 0.34, lintel: 0.62, end: 8.4 } as const;

// ---- shared arithmetic ----
/** Ground on a round wall, `angle` from the south to the east. */
export function roundGround(w: RoundWall, angle: number) {
  const n = w.ground.length, f = ((angle / (2 * Math.PI)) % 1 + 1) % 1 * n, i = Math.floor(f) % n;
  return w.ground[i] + (w.ground[(i + 1) % n] - w.ground[i]) * (f - Math.floor(f));
}
/** Ground between even stations, `t` 0…1. */
export function lineGround(g: readonly number[], t: number) {
  const f = Math.min(g.length - 1.0001, Math.max(0, t * (g.length - 1))), i = Math.floor(f);
  return g[i] + (g[i + 1] - g[i]) * (f - i);
}
/** The arcs a round wall stands on, between its gates: from and to. */
export function arcs(w: RoundWall): P2[] {
  const open = [...w.open].sort((p, q) => p[0] - q[0]);
  return open.map(([m, h], i): P2 => { const [n, k] = open[(i + 1) % open.length]; return [m + h, (i === open.length - 1 ? n + 2 * Math.PI : n) - k]; });
}
/** A flight of a climb up tier `i`: its head on the tier's rim, going down to the tier below. */
export function climbStairs(t: Tiers, c: Climb, i: number, run: number): Stairs & { ground: number; low: number } {
  const a = c.way * Math.PI / 2, r = Math.sqrt(t.r[i] ** 2 - (Math.abs(c.side) + c.half) ** 2) - 0.1, [s, k] = [Math.sin(a), Math.cos(a)];
  return { x: r * s + c.side * k, z: r * k - c.side * s, a, half: c.half, run, y0: t.top[i], y1: i ? t.top[i - 1] : 0, ground: t.ground, low: i ? t.ground : c.low };
}
const circle = (x: number, z: number, r: number, n: number): P2[] => Array.from({ length: n }, (_, i): P2 => [x + r * Math.sin(i * 2 * Math.PI / n), z + r * Math.cos(i * 2 * Math.PI / n)]);
const rect = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const box = (h: { x: number; z: number; hu: number; hv: number }, o: number): P2[] => rect(h.x - h.hu - o, h.z - h.hv - o, h.x + h.hu + o, h.z + h.hv + o);

function tierSolids(t: Tiers, climbs: readonly Climb[], run: number, out: LandmarkSolid[]) {
  t.r.forEach((r, i) => out.push({ rings: [circle(0, 0, r, 24)], base: i ? t.top[i - 1] : t.foot, top: t.top[i], lift: t.ground }));
  for (const c of climbs) t.r.forEach((_, i) => {
    const s = climbStairs(t, c, i, run), n = 2;
    for (let k = 0; k < n; k++) out.push({ rings: [turnBox(s.x, s.z, s.a, -s.half, k * run / n, s.half, (k + 1) * run / n)], base: i ? s.y1 - 0.1 : t.foot, top: s.y0 + (s.y1 - s.y0) * (k + 0.5) / n, lift: s.ground + (s.low - s.ground) * (k + 0.5) / n });
  });
}
function roofSolids(r: RoundRoof, lift: number, out: LandmarkSolid[]) {
  out.push({ rings: [circle(0, 0, r.r * 0.93, 16)], base: r.y - 0.4, top: r.y + (r.top - r.y) * 0.25, lift });
  const m = (r.r + r.inner) / 2;
  out.push({ rings: [circle(0, 0, m, 16)], base: r.y + (r.top - r.y) * 0.25, top: r.y + (r.top - r.y) * 0.62, lift });
}
function tripleSolids(g: Triple, out: LandmarkSolid[]) {
  let from = -g.hu;
  const put = (u0: number, u1: number, base: number, top: number, o = 0) => out.push({ rings: [rect(g.x + u0, g.z - g.hv - o, g.x + u1, g.z + g.hv + o)], base, top, lift: g.ground });
  for (const [u, half, spring, rise] of g.ways) { put(from, u - half, -4, g.top); put(u - half, u + half, spring + rise * 0.8, g.top); from = u + half; }
  put(from, g.hu, -4, g.top);
  put(-g.hu - g.out, g.hu + g.out, g.top, (g.top + g.roof) / 2, g.out);
}
function roundWallSolids(w: RoundWall, step: number, out: LandmarkSolid[]) {
  for (const [a0, a1] of arcs(w)) {
    const n = Math.max(1, Math.round((a1 - a0) / step)), at = (a: number, r: number): P2 => [w.x + r * Math.sin(a), w.z + r * Math.cos(a)];
    for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n; out.push({ rings: [[at(p, w.r - w.half), at(p, w.r + w.half), at(q, w.r + w.half), at(q, w.r - w.half)]], base: w.foot, top: w.coping, lift: roundGround(w, (p + q) / 2) }); }
  }
}
function frameSolids(out: LandmarkSolid[]) {
  for (const f of FRAMES) {
    const put = (u0: number, u1: number, base: number, top: number, i: number) => out.push({ rings: [turnBox(f.x, f.z, f.a, u0, -0.4, u1, 0.4)], base, top, lift: f.ground[i] });
    let from: number = -FRAME.end;
    FRAME.ways.forEach(([u, half, high], i) => { put(from, u - half, -4, 2.2, i); put(u - half, u + half, high, high + FRAME.lintel, i); from = u + half; });
    put(from, FRAME.end, -4, 2.2, 2);
  }
}

export function templeOfHeavenSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], t = TERRACE.ground;
  tierSolids(TERRACE, TERRACE_CLIMBS, 3.4, out);
  out.push({ rings: [circle(0, 0, PRAYER.r, 12)], base: PRAYER.floor - 0.4, top: PRAYER.roofs[0].plate, lift: t });
  for (const r of PRAYER.roofs) roofSolids(r, t, out);
  for (const h of COURT) { out.push({ rings: [h.a ? rect(h.x - h.hv - 1.7, h.z - h.hu - 1.7, h.x + h.hv + 1.7, h.z + h.hu + 1.7) : box(h, 1.7)], base: -4, top: h.floor, lift: h.ground }, ...hallSolids(h, h.ground)); }
  for (const s of COURT_STEPS) out.push({ rings: [turnBox(s.x, s.z, s.a, -s.half, 0, s.half, s.run)], base: -4, top: s.y0 / 2, lift: s.ground });
  for (const w of WINGS) out.push({ rings: [box(w, 0)], base: -4, top: w.eaves, lift: w.ground }, { rings: [rect(w.x - w.hu, w.z - w.hv * 0.5, w.x + w.hu, w.z + w.hv * 0.5)], base: w.eaves, top: (w.eaves + w.ridge) / 2, lift: w.ground });
  tripleSolids(SOUTH_GATE, out); tripleSolids(NORTH_GATE, out);
  return out;
}
export function imperialVaultSolids(plate: number = VAULT.roof.plate, roofs: readonly RoundRoof[] = [VAULT.roof]): LandmarkSolid[] {
  const out: LandmarkSolid[] = [];
  tierSolids(VAULT.base, VAULT_CLIMBS, 3.6, out);
  out.push({ rings: [circle(0, 0, VAULT.r, 12)], base: VAULT.floor - 0.4, top: plate, lift: 0 });
  for (const r of roofs) roofSolids(r, 0, out);
  for (const h of VAULT_HALLS) out.push({ rings: [rect(h.x - h.hv - 0.8, h.z - h.hu - 0.8, h.x + h.hv + 0.8, h.z + h.hu + 0.8)], base: -4, top: h.floor, lift: h.ground }, ...hallSolids(h, h.ground));
  roundWallSolids(ECHO, 0.26, out);
  tripleSolids(ECHO_GATE, out);
  return out;
}
export function circularMoundSolids(t = MOUND, climbs = MOUND_CLIMBS, run = 3.2): LandmarkSolid[] {
  const out: LandmarkSolid[] = [];
  tierSolids(t, climbs, run, out);
  roundWallSolids(ROUND, 0.21, out);
  for (const w of SQUARE_WALLS) for (const [p, q] of wallSpans(w)) {
    const len = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), n = Math.max(1, Math.round((q - p) / 19)), east = w.b[0] !== w.a[0];
    for (let i = 0; i < n; i++) { const u0 = p + (q - p) * i / n, u1 = p + (q - p) * (i + 1) / n, h = SQUARE.half; out.push({ rings: [east ? rect(w.a[0] + u0, w.a[1] - h, w.a[0] + u1, w.a[1] + h) : rect(w.a[0] - h, w.a[1] + u0, w.a[0] + h, w.a[1] + u1)], base: SQUARE.foot, top: SQUARE.coping, lift: lineGround(w.ground, (u0 + u1) / 2 / len) }); }
  }
  frameSolids(out);
  return out;
}
/** The two stretches of a straight wall, either side of its gate. */
export function wallSpans(w: StraightWall): P2[] {
  const len = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);
  return [[0, w.gate - FRAME.end], [w.gate + FRAME.end, len]];
}

const heading = 2.3 * Math.PI / 180, city = 'Beijing', country = 'China';
const TILE = 'OpenFreeMap tiles 14/13489/6209 and 6210 (OSM): place, turn, the outlines of the halls, terraces, walls and gates (landmarks/templeOfHeavenPlan)';
const RELIEF = 'Terrain tiles (terrarium): how far each part lies over the ground at the anchor';
export const TEMPLE_OF_HEAVEN_ENTRY: Landmark = {
  id: 'temple_of_heaven',
  name: 'Храм Неба',
  city, country, heading,
  sourceRefs: [TILE, RELIEF,
    'zh.wikipedia.org, 天坛; en.wikipedia.org, Temple of Heaven: the Hall 38 m tall with its terraces, 32.72 m across, three roofs of blue tiles, 28 columns, 12 of them outside; a second source gives the Hall itself 31.8 m and the terraces 6 m',
    'By eye: the heights and widths of the three roofs, the flights of the stairs, the gate, side halls, hall behind and brick gates of the court (outlines from the tiles), colours',
  ],
  dimensionsMeters: [126, 38, 224],
  anchor: [116.406619, 39.882249],
  bounds: [-63, -10, -86.5, 65, 38.5, 139.5],
  lods: [420, 1300],
  clear: circle(0, 0, 30, 12),
  clearRings: [...COURT.map((h) => rect(h.x - 5, h.z - 5, h.x + 5, h.z + 5)), ...WINGS.map((h) => rect(h.x - 5, h.z - 3, h.x + 5, h.z + 3)), box(SOUTH_GATE, -2), rect(-4, -59, 8, -54)],
  collider: templeOfHeavenSolids(),
  status: 'review_needed',
  assetRequests: [],
};
export const IMPERIAL_VAULT_ENTRY: Landmark = {
  id: 'temple_of_heaven_vault',
  part: 'temple_of_heaven',
  name: 'Храм Неба: Зал Небесного свода и Стена шёпота',
  city, country, heading,
  sourceRefs: [TILE, RELIEF,
    'zh.wikipedia.org, 天坛: the Vault 15.6 m across and 19.02 m tall, one round roof of blue tiles, a white marble base over 2 m high; the wall 3.72 m high and 61.5 m across (67 m on the map, which is followed)',
    'By eye: the side halls\' heights, the three gates, the roof\'s line, colours',
  ],
  dimensionsMeters: [68, 20, 69],
  anchor: [116.406922, 39.877144],
  bounds: [-35, -5.5, -15.5, 34.5, 20.6, 55.5],
  lods: [320, 1100],
  clear: circle(0, 0, 9, 12),
  clearRings: [...VAULT_HALLS.map((h) => rect(h.x - 4, h.z - 6, h.x + 4, h.z + 6)), rect(-10, 50.5, 8, 55)],
  collider: imperialVaultSolids(),
  status: 'review_needed',
  assetRequests: [],
};
export const CIRCULAR_MOUND_ENTRY: Landmark = {
  id: 'temple_of_heaven_mound',
  part: 'temple_of_heaven',
  name: 'Храм Неба: Алтарь Неба',
  city, country, heading,
  sourceRefs: [TILE, RELIEF,
    'zh.wikipedia.org, 天坛: three tiers of 9, 15 and 21 zhang across (23.65, 39.3 and 54.9 m), rails on all; two walls, the inner round, the outer square, with gates on all four sides',
    'News articles found by search (tech.huanqiu.com, news.bjd.com.cn): 54.9 m and 5.2 m tall in all, the walls 1.8 and 2 m high, three marble gates on every side of both walls, the southern openings 4, 2.6 and 2.5 m wide',
    'By eye: the marble gates\' heights and form, fewer posts on the rails than the real 360 slabs have, colours',
  ],
  dimensionsMeters: [168, 7, 170],
  anchor: [116.406953, 39.875583],
  bounds: [-82.5, -9, -85.5, 87, 7.2, 86],
  lods: [420, 1300],
  clear: circle(0, 0, 14, 12),
  clearRings: [rect(-3, -21, 4, -17), ...FRAMES.map((f) => rect(f.x - (f.a ? 3 : 9), f.z - (f.a ? 9 : 3), f.x + (f.a ? 3 : 9), f.z + (f.a ? 9 : 3)))],
  collider: circularMoundSolids(),
  status: 'review_needed',
  assetRequests: [],
};
export const TEMPLE_OF_HEAVEN_ENTRIES: Landmark[] = [TEMPLE_OF_HEAVEN_ENTRY, IMPERIAL_VAULT_ENTRY, CIRCULAR_MOUND_ENTRY];
