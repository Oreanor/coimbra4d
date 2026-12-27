import { HOLY_SEPULCHRE_ENTRY } from './holySepulchrePlan.ts';
import { boundsAround, rowEntries, sizeOf } from './jerusalemAgesPlan.ts';
import { box, from, MOUNT, MOUNT_HEADING, mountPlace } from './jerusalemMountPlan.ts';
import { wallPiece, type WallPiece } from './jerusalemWallsPlan.ts';
import { curtainSolids } from './fortPlan.ts';
import type { PastLook } from './past.ts';
import type { P2 } from './rangePlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';
import { BLOCKS, CITADEL_ZERO, citadelEntry } from './towerOfDavidPlan.ts';

// The Temple Mount about the year 30, as Herod's builders left it: the walls of the platform with the porticoes on them,
// the Royal Stoa along the south, the stair over the arch at the south-west corner, the Temple in its courts, the
// fortress Antonia at the north-west corner; and beyond it the three towers of Herod's palace. Metres, in the plan of
// the Mount (jerusalemMountPlan); heights over its court. A cubit is 0.525 m, the long one (L. Ritmeyer).
export const CUBIT = 0.525;
const r2 = (v: number) => Math.round(v * 100) / 100;

/** The platform's corners from the north-west one by the north; the east wall is straight here (it bends by less than a metre). */
export const NW: P2 = [-113.4, -240.1], NE: P2 = [202, -218.6], SE: P2 = [167.1, 251.7], SW: P2 = [-113.4, 249.1];
/** The porticoes' and the outer wall's heights: the step, capitals, architrave, roof, the wall's parapet; how deep, the wall's thickness, the inner row of columns. */
export const PORTICO = { step: 0.38, neck: 10.6, cap: 11.6, beam: 12.9, roof: 14.3, top: 15.6, depth: 15.6, wall: 1.6, row: 7.8, r: 0.6 } as const;
/** A portico: its front from `a` to `b` with the court on the right, so many bays. */
export type Run = { a: P2; b: P2; bays: number };
export const runFrame = (r: Run) => { const l = Math.hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]), u: P2 = [(r.b[0] - r.a[0]) / l, (r.b[1] - r.a[1]) / l]; return { l, pitch: l / r.bays, at: (s: number, d: number): P2 => [r.a[0] + u[0] * s - u[1] * d, r.a[1] + u[1] * s + u[0] * d] }; };
export const WEST: Run = { a: [-97.8, 214], b: [-97.8, -222.8], bays: 84 }, NORTH: Run = { a: [-97.8, -223.4], b: [184.9, -204.2], bays: 54 };
const EAST: Run = (() => { const l = Math.hypot(SE[0] - NE[0], SE[1] - NE[1]), ux = (SE[0] - NE[0]) / l, uz = (SE[1] - NE[1]) / l, D = PORTICO.depth, at = (z: number): P2 => { const s = (z - NE[1] - ux * D) / uz; return [r2(NE[0] + ux * s - uz * D), z]; }; return { a: at(-217.2), b: at(214), bays: 83 }; })();

/** A stretch of the outer wall, the outside on the right from a to b: the ground's heights at its ends, gates [from its start, half width] at the court's level. */
export type Outer = { a: P2; b: P2; foot: readonly number[]; gates?: readonly (readonly [number, number])[]; apron?: boolean };
/** Low steps before a gate over falling ground: from, to, height. */
export const APRON = [[0, 1.2, 0.06], [1.2, 2.7, -0.26], [2.7, 4.2, -0.58]] as const;
export type Floor = readonly [ring: P2[], foot: number];
/** The north portico's west end stands on higher ground: a low step behind its front columns, [bays, how far from the front, height]. */
export const RISE = { bays: 8, d: 5.4, tops: [0.62, 0.9] } as const;
export type Part = { id: string; zero: P2; runs: readonly { run: Run; from: number; to: number }[]; walls: readonly Outer[]; floors: readonly Floor[]; stoa?: 'west' | 'east' };
const X = (z: number) => NE[0] + (SE[0] - NE[0]) * (z - NE[1]) / (SE[1] - NE[1]), Zn = (x: number) => NW[1] + (NE[1] - NW[1]) * (x - NW[0]) / (NE[0] - NW[0]);
const bayZ = (k: number) => 214 - 5.2 * k, bayN = (k: number) => -97.8 + (184.9 + 97.8) * k / 54, bayE = (k: number) => -217.2 + 431.2 * k / 83;
/** Where the ground of the court begins to fall towards the east wall, from the north down; the floor over it runs from there to the wall. */
const FALL: readonly P2[] = [[160, -218.6], [146, -160], [143, -110], [150, -60], [147, 0], [136, 60], [129, 100], [124, 140], [118, 170], [112, 214]];
const fallAt = (z: number) => { const i = Math.max(0, Math.min(FALL.length - 2, FALL.findIndex((q) => q[1] >= z) - 1)), [a, b] = [FALL[i], FALL[i + 1]]; return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); };
const eastFloor = (z0: number, z1: number, foot: number): Floor[] => { const z = [z0, ...FALL.map((q) => q[1]).filter((v) => v > z0 + 1 && v < z1 - 1), z1]; return z.slice(1).map((v, i): Floor => [[[fallAt(z[i]), z[i]], [X(z[i]), z[i]], [X(v), v], [fallAt(v), v]], foot]); };
export const WEST_GATES = [65.8, -59] as const, NORTH_GATE = 191.4;
export const PARTS: readonly Part[] = [
  { id: 'western_wall@30', zero: [-139, 150], runs: [{ run: WEST, from: 0, to: 26 }], walls: [{ a: [SW[0], bayZ(26)], b: [SW[0], 214], foot: [-3, -14, -14, -14, -14.5, -17, -18] }], floors: [[box(SW[0], bayZ(26), -8, 214), -14.2]] },
  { id: 'western_wall@30-west', zero: [-105, 0], runs: [{ run: WEST, from: 26, to: 55 }], walls: [{ a: [SW[0], bayZ(55)], b: [SW[0], bayZ(26)], foot: [0.3, 0.3, 0, 0, 0, -4], gates: [[-59 - bayZ(55), 2.1], [65.8 - bayZ(55), 2.1]] }], floors: [[box(SW[0], 48, -24, bayZ(26)), -9], [box(SW[0], 44.5, -60, 48), -4]] },
  { id: 'western_wall@30-north-west', zero: [-40, -150], runs: [{ run: WEST, from: 55, to: 84 }, { run: NORTH, from: 0, to: 27 }], walls: [{ a: [SW[0], -222.8], b: [SW[0], bayZ(55)], foot: [1, 0.3, 0.3] }, { a: [bayN(27), Zn(bayN(27))], b: [-97.8, Zn(-97.8)], foot: [1, 1.5, 2] }], floors: [] },
  { id: 'western_wall@30-north-east', zero: [120, -150], runs: [{ run: NORTH, from: 27, to: 54 }, { run: EAST, from: 0, to: 28 }], walls: [{ a: NE, b: [bayN(27), Zn(bayN(27))], foot: [-1.5, -0.5, 0.6, 1], gates: [[r2(Math.hypot(NE[0] - NORTH_GATE, NE[1] - Zn(NORTH_GATE))), 2.1]], apron: true }, { a: [X(bayE(28)), bayE(28)], b: NE, foot: [-9.5, -6, -3] }], floors: [...eastFloor(-203, bayE(28), -9), [[[160, Zn(160)], NE, [X(-203), -203], [fallAt(-203), -203]], -7]] },
  { id: 'western_wall@30-east', zero: [170, 0], runs: [{ run: EAST, from: 28, to: 55 }], walls: [{ a: [X(bayE(55)), bayE(55)], b: [X(bayE(28)), bayE(28)], foot: [-15, -12.5, -11, -9.5] }], floors: eastFloor(bayE(28), bayE(55), -9) },
  { id: 'western_wall@30-south-east', zero: [155, 145], runs: [{ run: EAST, from: 55, to: 83 }], walls: [{ a: [X(214), 214], b: [X(bayE(55)), bayE(55)], foot: [-25, -19, -15] }], floors: eastFloor(bayE(55), 214, -12) },
  { id: 'western_wall@30-stoa-west', zero: [-50, 235], runs: [], stoa: 'west', walls: [{ a: [SW[0], 214], b: SW, foot: [-18, -18.5], gates: [[15.1, 5]] }, { a: SW, b: [27, 250.23], foot: [-18.5, -19, -16, -12, -12] }], floors: [[[[SW[0], 214], [27, 214], [27, 250.23], SW], -20], [box(-8, 202, 27, 214), -2]] },
  { id: 'western_wall@30-stoa-east', zero: [100, 235], runs: [], stoa: 'east', walls: [{ a: [27, 250.23], b: SE, foot: [-12, -15, -20, -25] }, { a: SE, b: [X(214), 214], foot: [-26, -25] }], floors: [[[[27, 214], [X(214), 214], SE, [27, 250.23]], -20], [[[27, 202], [fallAt(202), 202], [fallAt(214), 214], [27, 214]], -2]] },
];
/** The Royal Stoa: its rows of columns (z), the first column and their distance, the capitals, the nave's roof; the corner towers. */
export const STOA = { rows: [215, 225, 239.4], x0: -98, pitch: 250 / 39, count: 40, neck: 10.4, cap: 11.8, beam: 13.2, low: 15.2, sill: 17, eaves: 27, ridge: 32, r: 0.72, wallZ: 248.3, tower: [10.5, 19.5] } as const;
export const stoaColumns = (side: 'west' | 'east') => Array.from({ length: STOA.count }, (_, i) => STOA.x0 + STOA.pitch * i).filter((x) => (side === 'west') === x < 27);
/** The wall's inner face at the stoa's two ends. */
export const stoaEnds = (z: number): [number, number] => [SW[0] + PORTICO.wall, X(z) - PORTICO.wall];

/** The stair at the south-west corner: the flight from the street northwards on its vaults, then over the arch; [x0, x1], [z from the foot to the head], heights. */
export const STAIR = { x: [-138, -128.4], z: [274, 236.7], north: 221.5, foot: -16.9, turn: -4.4, head: 0.4, spring: -9.6, crown: -4.2, pier: 3.6 } as const;

/** Pieces of solids: `down` stands on the ground at `foot`, `over` hangs above it. */
function builder(o: P2) {
  const out: LandmarkSolid[] = [];
  return {
    out,
    down: (ring: readonly P2[], foot: number, top: number) => { out.push({ rings: [from(o, ring)], base: 0, top: r2(top - foot), lift: r2(foot) }); },
    over: (ring: readonly P2[], y0: number, y1: number) => { const lift = Math.min(0, Math.floor(y0) - 2); out.push({ rings: [from(o, ring)], base: r2(y0 - lift), top: r2(y1 - lift), ...(lift ? { lift } : {}) }); },
  };
}
const square = ([x, z]: P2, h: number) => box(x - h, z - h, x + h, z + h);
export const footAt = (w: Outer, t: number) => { const n = w.foot.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i; return w.foot[i] * (1 - f) + w.foot[i + 1] * f; };
export function wallFrame(w: Outer) { const l = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), u: P2 = [(w.b[0] - w.a[0]) / l, (w.b[1] - w.a[1]) / l]; return { l, at: (s: number, d: number): P2 => [w.a[0] + u[0] * s - u[1] * d, w.a[1] + u[1] * s + u[0] * d] }; }

function partSolids(p: Part): LandmarkSolid[] {
  const { out, down, over } = builder(p.zero), P = PORTICO;
  for (const [ring, foot] of p.floors) down(ring, foot, 0.04);
  for (const { run, from: k0, to: k1 } of p.runs) {
    const f = runFrame(run), s0 = f.pitch * k0, s1 = f.pitch * k1, strip = (d0: number, d1: number): P2[] => [f.at(s0, d1), f.at(s1, d1), f.at(s1, d0), f.at(s0, d0)];
    down(strip(-P.depth, 1), 0, P.step); over(strip(-P.depth, 0.8), P.cap + 0.2, P.roof);
    if (run === NORTH && !k0) RISE.tops.forEach((top, i) => down([f.at(0, -P.depth), f.at(f.pitch * RISE.bays, -P.depth), f.at(f.pitch * RISE.bays, -RISE.d - i * 0.5), f.at(0, -RISE.d - i * 0.5)], 0, top));
    for (let k = k0; k < k1 || k === k1 && k1 === run.bays; k++) for (const d of [0, -P.row]) over(square(f.at(f.pitch * k, d), P.r + 0.1), P.step + 0.3, P.cap);
  }
  for (const w of p.walls) {
    const f = wallFrame(w), n = Math.max(1, Math.round(f.l / 24)), gates = w.gates ?? [], cuts = [...new Set([...Array.from({ length: n + 1 }, (_, i) => f.l * i / n).filter((s) => !gates.some(([g, h]) => Math.abs(s - g) < h + 1)), ...gates.flatMap(([g, h]) => [g - h, g + h])])].sort((a, b) => a - b);
    if (w.apron) for (const [g, h] of gates) for (const [d0, d1, top] of APRON) down([f.at(g - h - 1, d1), f.at(g + h + 1, d1), f.at(g + h + 1, d0), f.at(g - h - 1, d0)], -2, top);
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [s0, s1] = [cuts[i], cuts[i + 1]], m = (s0 + s1) / 2, ring = [f.at(s0, 0), f.at(s1, 0), f.at(s1, -P.wall), f.at(s0, -P.wall)], foot = Math.min(-0.2, footAt(w, m / f.l));
      if (gates.some(([g]) => Math.abs(g - m) < 0.1)) { down(ring, foot, P.step); over(ring, 7.4, P.top); } else down(ring, foot, P.top);
    }
  }
  if (p.stoa) {
    const S = STOA, west = p.stoa === 'west', x0 = west ? SW[0] : 27, x1 = (z: number) => west ? 27 : X(z), [t, h] = S.tower;
    down([[x0, S.rows[0] - 1.4], [x1(S.rows[0]), S.rows[0] - 1.4], [x1(250), 249.2], [x0, 249.2]], 0, P.step);
    for (const x of stoaColumns(p.stoa)) for (const z of S.rows) over(square([x, z], S.r + 0.12), P.step + 0.3, S.cap);
    over([[x0, S.rows[0] - 1], [x1(S.rows[0]), S.rows[0] - 1], [x1(S.rows[1]), S.rows[1]], [x0, S.rows[1]]], S.beam - 0.6, S.low); over([[x0, S.rows[2]], [x1(S.rows[2]), S.rows[2]], [x1(249.2), 249.2], [x0, 249.2]], S.beam - 0.6, S.low);
    over([[x0, S.rows[1]], [x1(S.rows[1]), S.rows[1]], [x1(S.rows[2]), S.rows[2]], [x0, S.rows[2]]], S.eaves - 1.4, S.eaves + 2);
    if (west) {
      down(box(SW[0], 249 - t, SW[0] + t, 249), 0, h);
      const T = STAIR, n = Math.ceil((T.turn - T.foot) / 0.32), m = Math.ceil((T.head - T.turn) / 0.32), y = (i: number, k: number, a: number, b: number) => a + (b - a) * (i + 0.5) / k;
      for (let i = 0; i < n; i++) down(box(T.x[0], T.z[0] + (T.z[1] - T.z[0]) * (i + 1) / n, T.x[1], T.z[0] + (T.z[1] - T.z[0]) * i / n), -19, y(i, n, T.foot, T.turn));
      down(box(T.x[0], T.north, T.x[1], T.z[1]), -19, T.turn);
      for (let i = 0; i < m; i++) { const a = T.x[1] + (SW[0] - T.x[1]) * i / m, b = T.x[1] + (SW[0] - T.x[1]) * (i + 1) / m, top = y(i, m, T.turn, T.head); over(box(a, T.north, b, T.z[1]), Math.min(archAt((a + b) / 2), top - 1), top); }
      // the stair's outer walls
      for (const [r, y0, y1] of [[box(T.x[0] - 0.5, T.north - 0.5, T.x[0], T.z[1]), T.turn, T.turn], [box(T.x[0], T.north - 0.5, T.x[1], T.north), T.turn, T.turn]] as const) down(r, -19, Math.max(y0, y1) + 1.1);
    } else { const [a, b, c, d] = southEastTower(); down([a, b, c, d], 0, h); }
  }
  return out;
}
/** The arch's underside over the street at x. */
export const archAt = (x: number) => { const T = STAIR, half = (SW[0] - T.x[1]) / 2, m = T.x[1] + half; return T.spring + (T.crown - T.spring) * Math.sqrt(Math.max(0, 1 - ((x - m) / half) ** 2)); };
export const southEastTower = (): P2[] => { const [t] = STOA.tower; return [[X(249.5 - t) - t, 249.5 - t], [X(249.5 - t), 249.5 - t], SE, [SE[0] - t, 251.2]]; };

// The Temple in its courts: a frame of its own, x to the east square to the platform's old east wall, z to the south, its
// zero in the middle of the innermost room, which L. Ritmeyer puts over the rock under today's Dome. Measures from the
// Mishnah (Middot) in cubits, heights over the outer court.
const c = CUBIT;
export const TEMPLE = {
  /** the terrace round it all, the women's court, the upper court, the porch's floor */
  terrace: 6 * c, women: 6 * c, upper: 16 * c, porch: 22 * c,
  wall: 5 * c, hel: 10 * c, steps: 6 * c,
  /** the upper court inside its walls, the women's court east of it; half their breadth; tops of their walls */
  inner: [-38 * c, 149 * c], outer: [154 * c, 289 * c], half: 67.5 * c, innerTop: 40 * c, outerTop: 15.4,
  /** gates in the long walls (x), the gate houses: half, height; the door */
  gates: [-4, 24, 52], womenGate: 117, house: { half: 5.6, out: 1.8, top: 23.4 }, door: { half: 5 * c, h: 20 * c },
  nicanor: { half: 8.4, top: 27.4, door: 3.9, h: 14 },
  chamber: 40 * c, chamberTop: 9.4,
  altar: { x: 111 * c, half: 16 * c, h: 9 * c },
  /** the house: the porch's front and back (x), its half breadth and top; the body's back, half breadths and tops of its low and its high part; the porch's opening */
  front: 73 * c, porchBack: 57 * c, wide: 50 * c, top: 122 * c, back: -27 * c, low: { half: 35 * c, top: 72 * c }, high: { half: 20 * c, top: 119 * c }, way: { half: 10 * c, h: 40 * c },
  /** the low lattice wall round the terrace: how far from its steps, how high */
  soreg: { off: 3, h: 1.35, gap: 0.75 },
} as const;
/** The Temple's turn on the map: a right angle to the east wall. */
export const TEMPLE_HEADING = MOUNT_HEADING - Math.atan2(NE[0] - SE[0], SE[1] - NE[1]);
/** The rectangle `grow` metres outside the courts' outer walls. */
export const courts = (grow: number): P2[] => { const T = TEMPLE, w = T.wall + grow; return [[T.inner[0] - w, T.half + w], [T.outer[1] + w, T.half + w], [T.outer[1] + w, -T.half - w], [T.inner[0] - w, -T.half - w]]; };
export const lattice = () => courts(TEMPLE.hel + TEMPLE.steps + TEMPLE.soreg.off);
/** Where the lattice has its narrow ways through: along its long sides (x), at the ends (z). */
export const LATTICE_WAYS = { long: [...TEMPLE.gates, TEMPLE.womenGate], end: [-12, 12] } as const;

function templeSolids(): LandmarkSolid[] {
  const { out, down, over } = builder([0, 0]), T = TEMPLE, w = T.wall, H = T.half;
  { const r = lattice(), t = 0.25; for (let i = 0; i < 4; i++) { const [ax, az] = r[i], [bx, bz] = r[(i + 1) % 4]; down(box(Math.min(ax, bx) - t, Math.min(az, bz) - t, Math.max(ax, bx) + t, Math.max(az, bz) + t), 0, T.soreg.h); } }
  down(courts(T.hel), 0, T.terrace);
  const ring = (x0: number, x1: number, floor: number, top: number) => { over(box(x0 - w, -H - w, x1 + w, -H), floor, top); over(box(x0 - w, H, x1 + w, H + w), floor, top); over(box(x1, -H, x1 + w, H), floor, top); over(box(x0 - w, -H, x0, H), floor, top); };
  down(box(T.inner[0] - w, -H - w, T.inner[1] + w, H + w), 0, T.upper); ring(T.inner[0], T.inner[1], T.upper, T.innerTop); ring(T.outer[0], T.outer[1], T.women, T.outerTop);
  for (const x of T.gates) for (const s of [-1, 1]) over(box(x - T.house.half, Math.min(s * (H - 1), s * (H + w + T.house.out)), x + T.house.half, Math.max(s * (H - 1), s * (H + w + T.house.out))), T.terrace, T.house.top);
  over(box(T.inner[1] - 2, -T.nicanor.half, T.inner[1] + w + 2, T.nicanor.half), T.women, T.nicanor.top);
  for (const x of [T.outer[0], T.outer[1] - T.chamber]) for (const z of [-H, H - T.chamber]) over(box(x, z, x + T.chamber, z + T.chamber), T.women, T.chamberTop);
  { const a = T.altar; over(box(a.x - a.half, -a.half, a.x + a.half, a.half), T.upper - 0.1, T.upper + a.h); }
  over(box(T.back, -T.low.half, T.porchBack, T.low.half), T.upper - 0.1, T.low.top); over(box(T.back + 5, -T.high.half, T.porchBack, T.high.half), T.low.top, T.high.top); over(box(T.porchBack, -T.wide, T.front, T.wide), T.upper - 0.1, T.top);
  return out;
}

// The fortress Antonia on its rock by the court's north-west corner, between the porticoes and the street of the Lions'
// Gate; four wings round a yard and four towers. Josephus gives the towers' heights, nobody its plan.
export const ANTONIA = {
  zero: [-69, -256] as P2, ring: [[-111.8, -271.4], [-26, -271.4], [-26, -234.6], [-111.8, -240.4]] as P2[],
  /** the rock's top, the wings' and the towers' (the south-east one higher), how wide the wings are, half a tower */
  rock: 8, wing: 24, tower: 30, high: 40, deep: 8, half: 6.2,
  /** the block that closes the corner of the two porticoes */
  corner: [[-113.4, -241], [-97.8, -239.6], [-97.8, -223.4], [-113.4, -222.8]] as P2[], cornerTop: 20,
} as const;
export const antoniaTowers = (): { at: P2; top: number }[] => { const h = ANTONIA.half - 1; return ANTONIA.ring.map(([x, z], i) => ({ at: [x + (i === 0 || i === 3 ? h : -h), z + (i < 2 ? h : -h)] as P2, top: i === 2 ? ANTONIA.high : ANTONIA.tower })); };
/** The yard inside the wings. */
export const antoniaYard = (): P2[] => { const [a, b, q, d] = ANTONIA.ring, w = ANTONIA.deep; return [[a[0] + w, a[1] + w], [b[0] - w, b[1] + w], [q[0] - w, q[1] - w - 0.6], [d[0] + w, d[1] - w + 0.6]]; };
function antoniaSolids(): LandmarkSolid[] {
  const A = ANTONIA, { out, down, over } = builder(A.zero), y = antoniaYard();
  down(A.ring, 1, A.rock); for (let i = 0; i < 4; i++) over([A.ring[i], A.ring[(i + 1) % 4], y[(i + 1) % 4], y[i]], A.rock - 0.1, A.wing);
  for (const t of antoniaTowers()) over(square(t.at, A.half), A.rock - 0.1, t.top); down(A.corner, 0, A.cornerTop);
  return out;
}

// The three towers Josephus describes at Herod's palace, where the Citadel stands: Phasael on the great old foot of
// today's north-eastern tower, the two others on two later towers' places. Walls between them on today's lines.
export type PalaceTower = { id: string; x: number; z: number; turn: number; ground: number; tiers: readonly (readonly [half: number, y0: number, y1: number])[]; cornice: number };
export const TOWERS: readonly PalaceTower[] = [
  { id: 'phasael', x: -695.9, z: 53.3, turn: -13.6, ground: 776.6, tiers: [[20 * c, 0, 40 * c], [15 * c, 40 * c, 50 * c], [11 * c, 50 * c, 84 * c]], cornice: 90 * c },
  { id: 'hippicus', x: -735.4, z: 56.8, turn: -45, ground: 776, tiers: [[12.5 * c, 0, 30 * c], [12 * c, 30 * c, 50 * c], [10.5 * c, 50 * c, 75 * c]], cornice: 80 * c },
  { id: 'mariamne', x: -692.8, z: 102.4, turn: 11, ground: 775.4, tiers: [[10 * c, 0, 20 * c], [9 * c, 20 * c, 51 * c]], cornice: 55 * c },
];
/** The ground at the Citadel's seat, which the pieces' heights count from. */
export const PALACE_LEVEL = 777.6;
export const PALACE_WALLS = BLOCKS.filter((b) => ['north', 'west', 'south_west', 'south', 'south_east'].includes(b.id)).map((b) => ({ id: b.id, ring: b.ring, top: 12 }));
export const towerRing30 = (t: PalaceTower, half: number): P2[] => { const a = t.turn * Math.PI / 180, k = Math.cos(a), s = Math.sin(a); return ([[-half, half], [half, half], [half, -half], [-half, -half]] as P2[]).map(([u, v]) => [r2(t.x + u * k - v * s), r2(t.z + u * s + v * k)]); };
function palaceSolids(): LandmarkSolid[] {
  const o = CITADEL_ZERO as P2, out: LandmarkSolid[] = [];
  for (const t of TOWERS) t.tiers.forEach(([h, y0, y1], i) => out.push({ rings: [from(o, towerRing30(t, h))], base: i ? r2(y0) : 0, top: r2(i === t.tiers.length - 1 ? t.cornice : y1), lift: r2(t.ground - PALACE_LEVEL) }));
  for (const w of PALACE_WALLS) out.push({ rings: [from(o, w.ring)], base: 0, top: w.top });
  return out;
}

/** The old city wall on the western hill: today's line south of the Citadel, where its remains lie under and beside the later one. */
export const oldWestWall = (): WallPiece => wallPiece('jerusalem_walls_west', true);
const westSolids = (p: WallPiece): LandmarkSolid[] => [...p.towers.map((t): LandmarkSolid => ({ rings: [t.ring], base: -4, top: r2(t.h + 4), lift: t.lift })), ...p.curtains.flatMap(({ wall }) => curtainSolids(wall, p.ground, 30))];

// The hill of the later church: an old quarry outside the walls of that time, left as steps of rock, with a knoll that
// was not cut away. In the frame of today's church.
export const QUARRY: readonly { ring: P2[]; top: number }[] = [
  { ring: [[-29.3, -19], [-26.5, -8], [-27.5, 4], [-25, 14], [-28.5, 22.5], [-37, 22.5], [-36.5, 9.6], [-29.7, 9.3]], top: 5.2 },
  { ring: [[-29.3, -19], [-20, -21], [-21.5, -9], [-22.8, 2], [-20.5, 12], [-24, 22.5], [-28.5, 22.5], [-25, 14], [-27.5, 4], [-26.5, -8]], top: 2.9 },
  { ring: [[-20, -21], [2, -23.5], [3, -17.5], [-9, -15], [-21, -12]], top: 2.2 },
  { ring: [[17, 7.6], [24.6, 6.4], [27.2, 11.8], [24.4, 17.6], [18, 17.4], [15.4, 12.4]], top: 4.6 },
  { ring: [[24.6, 6.4], [30.6, 8.4], [31.4, 15.6], [24.4, 17.6], [27.2, 11.8]], top: 2 },
  { ring: [[14, -19], [33, -17.6], [32, -13.4], [15, -14.6]], top: 1.2 },
];
/** Doors of rock-cut tombs in the high face: x, z, the way they look. */
export const TOMBS: readonly (readonly [number, number, number, number])[] = [[-27.35, -2, 1, 0.12], [-26.05, 9.5, 1, -0.24]];
const quarrySolids = (): LandmarkSolid[] => QUARRY.map((q) => ({ rings: [q.ring], base: 0, top: q.top }));

const PRESS = { year: 30, about: true } as const;
const SOURCES = [
  'Josephus, The Jewish War 5.184-247 and Jewish Antiquities 15.391-420, in Whiston\'s English (lexundria.com/j_bj/5.184-5.247/wst, lexundria.com/j_aj/15.391-15.425/wst): porticoes of two rows of white columns 25 cubits high under cedar, 30 cubits deep; the southern one of 162 columns in four rows, its middle aisle half as wide again as the side ones and twice as high; four gates to the west, one with a stair; the Temple\'s front 100 by 100 cubits, the body 40 cubits narrower; Antonia\'s towers of 50 and 70 cubits',
  'Mishnah, Middot (halakhah.com/pdf/kodoshim/Middoth.pdf): all measures of the inner courts, the altar, the steps and the house',
  'K. and L. Ritmeyer, Reconstructing Herod\'s Temple Mount, 1989 (cojs.org): the platform\'s walls smooth below, with flat pilasters above; Robinson\'s Arch and its stair on piers; and L. Ritmeyer\'s place of the Temple, square to the east wall, its innermost room over the rock (library.biblicalarchaeology.org/sidebar/wheres-the-square)',
  'Wikipedia, Robinson\'s Arch: 15.2 m wide, about 15 m of span, some 17 m over the street, a pier with four small shops; Wikipedia, Royal Stoa',
];
function entry(id: string, name: string, zero: P2, collider: LandmarkSolid[], up: number, refs: string[], more: Partial<Landmark> = {}, down = 4): Landmark {
  const bounds = boundsAround(collider, up, down);
  return { id, name, city: 'Jerusalem', country: 'Jerusalem', anchor: mountPlace(...zero), heading: MOUNT_HEADING, seat: [...from(zero, [[...MOUNT.dome]])[0], 0], sourceRefs: refs, dimensionsMeters: sizeOf(bounds), bounds, lods: [320, 1100], clear: [], collider, status: 'review_needed', assetRequests: [], ...more };
}
/** Two small later buildings of today's map in the north of the court. */
const SMALL_DOMES: P2[][] = [box(-23, -201, -13, -191), box(23, -209, 32, -203)];
const CORNER_CLEAR: P2[] = [[-140, 222], [-120, 222], [-120, 254], [-140, 254]], ANTONIA_CLEAR: P2[] = [[-122, -274.5], [-18, -274.5], [-18, -233.5], [-122, -241]];

export const JERUSALEM_30_PAST: PastLook[] = [
  {
    of: 'western_wall', ...PRESS, hides: ['dome_of_the_rock', 'al_aqsa_mosque'],
    shows: [
      ...PARTS.map((p) => entry(p.id, 'Храмовая гора', p.zero, partSolids(p), p.stoa ? 5 : 1, [...SOURCES, 'Guesses: every height over the court but the columns\', the portico\'s flat roof, the gates\' forms, the towers on the southern corners, the vaults under the stair, the colours. The stretch along the square stands on the game\'s ground, some metres over the street of that time'], p.stoa === 'west' ? { clearRings: [from(p.zero, CORNER_CLEAR)] } : p.runs[0]?.run === NORTH || p.runs[1]?.run === NORTH ? { clearRings: SMALL_DOMES.map((q) => from(p.zero, q)).filter((_, i) => (i === 0) === (p.runs[0].run === WEST)) } : {})),
      entry('western_wall@30-temple', 'Храм', [...MOUNT.dome], templeSolids(), 2, [...SOURCES, 'Guesses: the look of the front, of the gate houses and of the women\'s court, the depth of the lattice, all ornament; where Josephus and the Mishnah differ (steps, doors) the Mishnah is followed. Its place on the platform is one of several proposals'], { heading: TEMPLE_HEADING, seat: [0, 0, 0], clear: courts(TEMPLE.hel + TEMPLE.steps + 1) }),
      entry('western_wall@30-antonia', 'Антония', ANTONIA.zero, antoniaSolids(), 2, [...SOURCES, 'A guess: the plan of the fortress; only its place by the corner of the two porticoes, the rock and the four towers are told, nothing of it has been found'], { clear: from(ANTONIA.zero, ANTONIA_CLEAR) }),
    ],
  },
  {
    of: 'tower_of_david', ...PRESS,
    shows: [entry('tower_of_david@30', 'Башни дворца Ирода', CITADEL_ZERO as P2, palaceSolids(), 2, [
      'Josephus, The Jewish War 5.161-181 (lexundria.com/j_bj/5.156-5.183/wst): Hippicus 25 cubits square and 80 high, Phasael 40 square and about 90 high with a gallery round it at 40 cubits, Mariamne 20 square and 55 high; the foot of each solid, upper rooms above; walls of 30 cubits round the palace',
      'Wikipedia, Tower of David: the foot of today\'s north-eastern tower is one of the three, as a rule taken for Phasael',
      'Guesses: the places of the two others, the look of the upper rooms, the walls between them, which follow the Citadel\'s; the palace itself to the south is not shown, nothing of it is known above the ground',
    ], { seat: citadelEntry(true).seat, clear: citadelEntry(true).clear }, 10)],
  },
  {
    of: 'jerusalem_walls', ...PRESS,
    shows: [(() => {
      const p = oldWestWall(), collider = westSolids(p), bounds = boundsAround(collider, 2);
      return { id: 'jerusalem_walls@30', name: 'Старая стена города', city: 'Jerusalem', country: 'Jerusalem', anchor: mountPlace(...p.zero), heading: MOUNT_HEADING, sourceRefs: [
        'Israel Antiquities Authority, Conservation of the Armenian Wall (antiquities.org.il/jerusalemwalls/preservation_e07armen.asp): remains of earlier city walls, the oldest of the Hasmonean time, in the stretch south of the Citadel, dug by M. Broshi in the 1970s',
        'Josephus, The Jewish War 5.142-145: the old wall ran from the tower Hippicus south along the hill and round it',
        'Guesses: its height, battlements and towers. Only this stretch is shown: the old wall went on round the southern hill, outside today\'s walls, and the line of the second, northern one is not known',
      ], dimensionsMeters: sizeOf(bounds), bounds, lods: [330, 1100], clear: p.clear[0], clearRings: p.clear.slice(1), collider, status: 'review_needed', assetRequests: [] } satisfies Landmark;
    })(), ...rowEntries('jerusalem_walls@30', ['muristan', 'south', 'square', 'market'])],
  },
  {
    of: 'holy_sepulchre', ...PRESS,
    shows: [{ ...entry('holy_sepulchre@30', 'Старая каменоломня', [0, 0], quarrySolids(), 1, [
      'Wikipedia, Church of the Holy Sepulchre: excavations found an old quarry under the church, by the first century outside the walls, with tombs cut into its sides; the rock venerated later is a piece left standing',
      'Guesses: the steps of the rock, their heights, the knoll\'s outline (some 5 m high under today\'s church), two tomb doors in the western face',
    ]), anchor: HOLY_SEPULCHRE_ENTRY.anchor, heading: HOLY_SEPULCHRE_ENTRY.heading, seat: HOLY_SEPULCHRE_ENTRY.seat }],
  },
];
