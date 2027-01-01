import type { Builder, Detail, MeshKit } from '../build.ts';
import { facade, v3, type Facade } from './cruzKit.ts';

// The Post Office by the market, Travessa Martins de Carvalho: Amílcar Pinto, 1936-39. Ticket 1057.
// Plan: OpenStreetMap's outline, the projection narrowed to its walls; roofs: the laser of 2024 (flat at 41.0, the middle at 45.2);
// fronts: Street View of June 2026 from five places, measured to about 0.15 m. No lettering, no flags.
// Local metres: x along the front to the north, z out to the market; heights below are over the sea.
// Dossier: sites/coimbra-timeline/dossiers/today/correios-1057/README.md

type P = readonly [number, number];
/** The sill of the three doors over the sea. */
export const POST_FLOOR = 29.5;
/** The walls: the projection of the front, its north wing, north-west and south-west corners, its south wing. */
export const POST_WALLS: readonly P[] = [[-7.74, 0], [7.74, 0], [7.74, -1.09], [20.43, -1.09], [20.43, -29.35], [-31.2, -29.35], [-19.97, -1.09], [-7.74, -1.09]];
/** The court under its glass roof. */
export const POST_COURT = [-6.7, -17.6, 6.5, -11.3] as const;
/** The way up to the doors: half its width, the landing and how far it reaches, the foot of the steps; and the blocks on both sides of it. */
export const POST_STAIR = { half: 4.72, up: 29.25, landing: 1.35, low: 27.75, out: 4.95, block: { to: 7.72, out: 4.65, top: 29.62 } } as const;
const [, FN, , NE, NW, SW, SE] = POST_WALLS, CORNICE = 0.7, ROOF = 41, EDGE = 40.7, RIM = 41.5, BLOCK = 41.8;
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), H = (y: number) => y - POST_FLOOR;
// one stone for the whole house: the plinth and the mouldings show by their shade only
const WALL = 'limeCream', TRIM = 'limeCream', GRILLE = 'doorGreen', TOP = 'lead';

/** One axis of a wall: the middle, half a window and half its bay. */
type Bay = { u: number; w: number; bay: number; lights: 2 | 3;
  /** The opening under the ground floor, over the sea: a barred window or a green door. */
  low?: readonly [number, number]; door?: readonly [number, number]; /** a door in place of the ground floor's window, a small window over it */ tall?: boolean; /** no ground floor window */ blind?: boolean };
type Side = { a: P; b: P; bays: readonly Bay[]; /** foot of the bays: the plinth's top at both ends */ plinth: readonly [number, number] };

const row = (n: number, first: number, step: number, bay: Omit<Bay, 'u'>): Bay[] => Array.from({ length: n }, (_, i) => ({ u: first + step * i, ...bay }));
const FRONT_LOW = [27.9, 28.5] as const;
// the lane climbs along the south wall, and the openings under its windows climb with it
const SOUTH: readonly Partial<Bay>[] = [{ low: [33.68, 34.04] }, { low: [33.25, 34.04] }, { door: [32.66, 35.24], tall: true, w: 0.53 }, { low: [32.85, 33.55] }, { low: [32.43, 33.55] }, { low: [31.95, 33.55] }, { low: [31.3, 33.55] }, { door: [30.52, 33.4], w: 0.78 }];
export const POST_SIDES: readonly Side[] = [
  { a: POST_WALLS[2], b: NE, bays: row(3, 1.75, 3.45, { w: 0.9, bay: 0.98, lights: 3, low: FRONT_LOW }), plinth: [29.35, 29.35] },
  { a: NE, b: NW, bays: row(6, 4.06, 3.95, { w: 1, bay: 1.1, lights: 3, low: [27.5, 28.78] }).map((b, i) => i === 4 ? { ...b, low: undefined, door: [26.3, 28.78] as const } : b), plinth: [29.35, 29.35] },
  { a: NW, b: SW, bays: [...row(11, 4.6, 3.25, { w: 0.56, bay: 0.68, lights: 2, low: [26.9, 28.45] }), ...row(2, 42.35, 2.82, { w: 0.56, bay: 0.68, lights: 2 })], plinth: [29.35, 29.35] },
  { a: SW, b: SE, bays: SOUTH.map((s, i) => ({ u: 3.25 + 3.39 * i, w: 0.78, bay: 0.86, lights: 3 as const, blind: true, ...s })), plinth: [33.9, 30.3] },
  { a: SE, b: POST_WALLS[7], bays: row(3, 3.58, 3.45, { w: 0.9, bay: 0.98, lights: 3, low: FRONT_LOW }), plinth: [29.35, 29.35] },
];
const LOW = [30.65, 33.2] as const, HIGH = [35.6, 38.15] as const, HEAD = 38.95, BACK = 0.24, STEP = 0.12;

const between = (a: P, b: P) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { l, e: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as P }; };
/** The face from a to b, left to right as seen from outside, `d` out of the wall. */
const faceOf = (kit: MeshKit, a: P, b: P, d = 0): Facade => { const { e } = between(a, b); return facade(kit, a[0] - e[1] * d, a[1] + e[0] * d, -e[1], e[0]); };

/** A moulding swept along an open line of walls with its corners mitred; `line` runs from below upwards as [out, height]. */
function sweep(kit: MeshKit, path: readonly P[], line: readonly P[]) {
  const n = path.length, dirs = path.slice(1).map((p, i) => between(path[i], p).e), out = dirs.map(([x, z]): P => [-z, x]);
  const shift = path.map((_, i): P => { const m = out[Math.max(0, i - 1)], k = out[Math.min(n - 2, i)], c = 1 + m[0] * k[0] + m[1] * k[1]; return [(m[0] + k[0]) / c, (m[1] + k[1]) / c]; });
  const at = (i: number, [d, y]: P) => v3(path[i][0] + shift[i][0] * d, H(y), path[i][1] + shift[i][1] * d);
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < line.length - 1; k++) {
    const [p, q] = [line[k], line[k + 1]], up = p[0] - q[0], o = q[1] - p[1];
    kit.quad(at(i, p), at(i + 1, p), at(i + 1, q), at(i, q), v3(out[i][0] * o, up, out[i][1] * o));
  }
  for (const [i, s] of [[0, -1], [n - 1, 1]] as const) {
    const e = dirs[Math.min(i, n - 2)], w = v3(e[0] * s, 0, e[1] * s);
    for (let k = 1; k < line.length - 1; k++) kit.tri(at(i, line[0]), at(i, line[k]), at(i, line[k + 1]), w);
  }
}

/** White steel frames: two or three lights, a transom, two panes over it and four under it. */
function panes(f: Facade, u: number, w: number, y0: number, y1: number, d: number, lights: number, detail: Detail, o: { upper?: number; lower?: number; share?: number } = {}) {
  const { kit } = f, { upper = 2, lower = 4, share = 0.67 } = o, a = H(y0), b = H(y1), t = a + (b - a) * share, bar = (l: number, r: number, s: number, e: number) => f.panel(l, r, s, e, d + 0.05);
  kit.material = 'glass'; f.panel(u - w, u + w, a, b, d);
  if (detail === 2) return;
  kit.material = 'white';
  for (let i = 1; i < lights; i++) { const x = u - w + 2 * w * i / lights; bar(x - 0.045, x + 0.045, a, b); }
  if (lower) bar(u - w, u + w, t - 0.045, t + 0.045);
  if (detail) return;
  bar(u - w, u - w + 0.07, a, b); bar(u + w - 0.07, u + w, a, b); bar(u - w, u + w, a, a + 0.08); bar(u - w, u + w, b - 0.07, b);
  for (let i = 1; i < upper; i++) { const y = t + (b - t) * i / upper; bar(u - w, u + w, y - 0.018, y + 0.018); }
  for (let i = 1; i < lower; i++) { const y = a + (t - a) * i / lower; bar(u - w, u + w, y - 0.018, y + 0.018); }
}
function bars(f: Facade, u: number, w: number, y0: number, y1: number, d: number, detail: Detail) {
  const { kit } = f; kit.material = 'dark'; f.panel(u - w, u + w, H(y0), H(y1), d);
  if (detail) return;
  kit.material = GRILLE; const n = Math.max(3, Math.round(w * 2 / 0.22));
  for (let i = 0; i <= n; i++) { const x = u - w + 0.03 + (2 * w - 0.06) * i / n; f.panel(x - 0.025, x + 0.025, H(y0), H(y1), d + 0.12); }
  for (const y of [y0 + 0.1, y1 - 0.1]) f.panel(u - w, u + w, H(y) - 0.025, H(y) + 0.025, d + 0.13);
}
function door(f: Facade, u: number, w: number, y0: number, y1: number, d: number, detail: Detail) {
  const { kit } = f; kit.material = GRILLE; f.panel(u - w, u + w, H(y0), H(y1), d);
  if (detail) return;
  kit.material = 'glass';
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const h = (y1 - y0 - 1.1) / 4, y = y0 + 0.95 + h * i; f.panel(u + s * w * 0.5 - w * 0.36, u + s * w * 0.5 + w * 0.36, H(y) + 0.03, H(y + h) - 0.05, d + 0.02); }
}

/** One wall of the wings: bays let in between flat piers, two floors of windows over a plinth. */
function wing(kit: MeshKit, { a, b, bays, plinth }: Side, ground: (x: number, z: number) => number, detail: Detail) {
  const { l, e } = between(a, b), f = faceOf(kit, a, b), top = H(EDGE);
  const land = (u: number) => { const o: P = [a[0] + e[0] * u - e[1] * 1.2, a[1] + e[1] * u + e[0] * 1.2]; return ground(...o); };
  const foot = Math.min(...Array.from({ length: 9 }, (_, i) => land(l * i / 8)), H(plinth[1]) - 1) - 1;
  if (detail === 2) {
    kit.material = WALL; f.panel(0, l, foot, top, 0);
    for (const s of bays) { panes(f, s.u, s.w, ...HIGH, 0.04, s.lights, 2); if (!s.blind) panes(f, s.u, s.w, ...LOW, 0.04, s.lights, 2); }
    return;
  }
  const g = faceOf(kit, a, b, -BACK), m = faceOf(kit, a, b, -STEP), sill = (u: number) => plinth[0] + (plinth[1] - plinth[0]) * u / l;
  let from = 0;
  for (const s of [...bays, undefined]) {
    // the pier on the left of the bay; at the ends of the wall it turns the corner with a flat strip beside it
    const to = s ? s.u - s.bay - STEP * 1.6 : l;
    kit.material = WALL; f.panel(from, to, foot, top, 0);
    if (!detail) {
      const p = sill((from + to) / 2) + (plinth[0] === plinth[1] ? 0 : 0.05);
      kit.material = TRIM; f.block(from - (from ? 0.03 : 0), to + (s ? 0.03 : 0), foot, H(p), 0, 0.1);
      f.block(from - (from ? 0.05 : 0), to + (s ? 0.05 : 0), H(HEAD) - 0.1, H(HEAD) + 0.05, 0, 0.07);
      if (to - from > 2.3) { kit.material = 'limeTan'; const x = from ? from + 1.3 : to - 1.2; f.panel(x - 0.03, x + 0.03, H(p), H(HEAD) - 0.1, 0.004); }
    }
    if (!s) break;
    const { u, w, bay } = s, R = bay + STEP * 1.6, base = sill(u), y0 = plinth[0] === plinth[1] ? base : foot + POST_FLOOR, y = H(y0), h = H(HEAD);
    kit.material = WALL;
    f.panel(u - R, u + R, h, top, 0);
    for (const q of [-1, 1]) {
      const inside = v3(...([-e[0] * q, 0, -e[1] * q] as const));
      kit.quad(f.at(u + q * R, y, 0), f.at(u + q * R, h, 0), f.at(u + q * R, h, -STEP), f.at(u + q * R, y, -STEP), inside);
      m.panel(Math.min(u + q * bay, u + q * R), Math.max(u + q * bay, u + q * R), y, h, 0);
      kit.quad(f.at(u + q * bay, y, -STEP), f.at(u + q * bay, h, -STEP), f.at(u + q * bay, h, -BACK), f.at(u + q * bay, y, -BACK), inside);
    }
    kit.quad(f.at(u - R, h, 0), f.at(u + R, h, 0), f.at(u + R, h, -BACK), f.at(u - R, h, -BACK), DOWN);
    const hole = (lo: number, hi: number, half = w) => ({ u, half, y0: H(lo), spring: H(hi), rise: 0 }), opt = { depth: 0.16, reveal: TRIM };
    if (plinth[0] === plinth[1]) {
      // under the plinth's edge the wall is flush with the piers, and the basement lies behind it
      const open = s.door ?? s.low;
      kit.material = WALL;
      if (open) f.wall(u - R, u + R, foot, H(base), [hole(open[0], open[1], s.door ? 0.76 : Math.max(w, 0.6))], 1, { depth: 0.3, reveal: TRIM }); else f.panel(u - R, u + R, foot, H(base), 0);
      kit.material = TRIM; kit.quad(f.at(u - R, y, 0), f.at(u + R, y, 0), f.at(u + R, y, -BACK), f.at(u - R, y, -BACK), UP);
      if (s.door) door(f, u, 0.76, ...s.door, -0.3, detail); else if (s.low) bars(f, u, Math.max(w, 0.6), ...s.low, -0.3, detail);
      kit.material = WALL; g.wall(u - bay, u + bay, y, H(34.4), [hole(...LOW)], 1, opt);
      panes(g, u, w, ...LOW, -0.16, s.lights, detail);
    } else {
      const open = (s.door ?? s.low)!;
      kit.material = WALL; g.wall(u - bay, u + bay, y, H(s.tall ? 35.9 : 34.4), [hole(open[0], open[1])], 1, { depth: 0.22, reveal: TRIM });
      if (s.door) door(g, u, w, ...s.door, -0.22, detail); else bars(g, u, w, ...open, -0.22, detail);
    }
    from = u + R;
    const high: readonly [number, number] = s.tall ? [36.6, 37.82] : HIGH;
    kit.material = WALL; g.wall(u - bay, u + bay, H(s.tall ? 35.9 : 34.4), h, [hole(...high)], 1, opt);
    panes(g, u, w, ...high, -0.16, s.tall ? 2 : s.lights, detail, s.tall ? { upper: 1, lower: 2, share: 0.5 } : {});
    if (detail) continue;
    kit.material = TRIM;
    g.block(u - bay, u + bay, H(high[0]) - 0.17, H(high[0]) - 0.02, 0, 0.09); g.block(u - bay, u + bay, H(HIGH[1]) + 0.12, H(HIGH[1]) + 0.3, 0, 0.06); g.block(u - bay, u + bay, H(HIGH[1]) + 0.42, H(HIGH[1]) + 0.55, 0, 0.09);
    if (!s.blind) { g.block(u - bay, u + bay, H(LOW[0]) - 0.17, H(LOW[0]) - 0.02, 0, 0.09); g.block(u - bay, u + bay, H(LOW[1]) + 0.12, H(LOW[1]) + 0.32, 0, 0.06); }
    // the framed slab between the floors
    if (!s.tall) { const q = bay - 0.16, [c, d] = s.blind ? [34.5, 35.08] : [33.95, 35.05]; for (const [l0, r0, lo, hi] of [[-q, q, d - 0.07, d], [-q, q, c, c + 0.07], [-q, -q + 0.07, c + 0.07, d - 0.07], [q - 0.07, q, c + 0.07, d - 0.07]]) g.block(u + l0, u + r0, H(lo), H(hi), 0, 0.045); }
  }
  if (detail) return;
  // the blocks under the cornice
  kit.material = TRIM; const n = Math.floor((l - 0.5) / 0.8), s0 = (l - (n - 1) * 0.8) / 2;
  for (let i = 0; i < n; i++) f.block(s0 + i * 0.8 - 0.18, s0 + i * 0.8 + 0.18, H(40.12), H(40.42), 0.1, 0.58, false);
}

/** The parapet of the wings: a low wall, and over every pier a taller block. */
function parapet(kit: MeshKit, { a, b, bays }: Side, detail: Detail) {
  const { l } = between(a, b), f = faceOf(kit, a, b), back = f.out.clone().negate(), t = 0.42;
  kit.material = WALL; f.panel(0, l, H(EDGE), H(RIM), 0);
  kit.quad(f.at(0, H(ROOF), -t), f.at(l, H(ROOF), -t), f.at(l, H(RIM), -t), f.at(0, H(RIM), -t), back);
  kit.quad(f.at(0, H(RIM), 0), f.at(l, H(RIM), 0), f.at(l, H(RIM), -t), f.at(0, H(RIM), -t), UP);
  if (detail === 2) return;
  const edges = [0, ...bays.slice(1).map((s, i) => (s.u + bays[i].u) / 2), l];
  kit.material = TRIM;
  edges.forEach((u, i) => { const w = 0.75, l0 = i ? u - (i === edges.length - 1 ? 1.9 : w) : 0, r = i === edges.length - 1 ? l : u + (i ? w : 1.9);
    f.block(l0, r, H(RIM) - 0.35, H(BLOCK), 0, 0.05); kit.quad(f.at(l0, H(RIM), -t), f.at(r, H(RIM), -t), f.at(r, H(BLOCK), -t), f.at(l0, H(BLOCK), -t), back);
    kit.quad(f.at(l0, H(BLOCK), 0), f.at(r, H(BLOCK), 0), f.at(r, H(BLOCK), -t), f.at(l0, H(BLOCK), -t), UP);
    for (const [x, s] of [[l0, -1], [r, 1]] as const) kit.quad(f.at(x, H(RIM), 0), f.at(x, H(RIM), -t), f.at(x, H(BLOCK), -t), f.at(x, H(BLOCK), 0), f.at(s, 0, 0).sub(f.at(0, 0, 0))); });
}

/** The middle of the front: three glazed doors, three windows and three low ones over them, in one tall recess between plain piers. */
function middle(kit: MeshKit, ground: (x: number, z: number) => number, detail: Detail) {
  const half = FN[0], f = facade(kit, 0, 0, 0, 1), foot = Math.min(ground(-half, 1.2), ground(0, 1.2), ground(half, 1.2), H(27)) - 1, top = H(43.6), axes = [-2.82, 0, 2.82], W = 1.08, R = 4.35;
  const rows = [{ lo: 29.5, hi: 33.05 }, { lo: 35.43, hi: 38.2 }, { lo: 39.85, hi: 40.85 }];
  kit.material = WALL;
  for (const s of [-1, 1]) kit.quad(f.at(s * half, foot, 0), f.at(s * half, top, 0), f.at(s * half, top, -1.09), f.at(s * half, foot, -1.09), v3(s, 0, 0));
  if (detail === 2) {
    f.panel(-half, half, foot, top, 0);
    for (const u of axes) for (const [i, r] of rows.entries()) { kit.material = i ? 'glass' : 'dark'; f.panel(u - W, u + W, H(r.lo), H(r.hi), 0.04); }
  } else {
    // plain piers with three upright steps towards the recess
    const deep = 0.3, g = facade(kit, 0, -deep, 0, 1), h = H(41.35), e0 = 5.35;
    kit.material = WALL;
    for (const s of [-1, 1]) {
      const span = (x0: number, x1: number, y0: number, y1: number, d: number) => f.panel(Math.min(s * x0, s * x1), Math.max(s * x0, s * x1), y0, y1, d), cheek = (x: number, d0: number, d1: number, y0: number) => kit.quad(f.at(s * x, y0, -d0), f.at(s * x, h, -d0), f.at(s * x, h, -d1), f.at(s * x, y0, -d1), v3(-s, 0, 0));
      span(e0, half, foot, h, 0); cheek(e0, 0, 0.1, foot); span(e0 - 0.33, e0, foot, h, -0.1); cheek(e0 - 0.33, 0.1, 0.2, foot); span(R, e0 - 0.33, foot, h, -0.2); cheek(R, 0.2, deep, foot);
    }
    f.panel(-half, half, h, top, 0); kit.quad(f.at(-e0, h, 0), f.at(e0, h, 0), f.at(e0, h, -deep), f.at(-e0, h, -deep), DOWN);
    const levels = [foot, H(34.3), H(39), h];
    for (const [i, r] of rows.entries()) {
      kit.material = WALL; g.wall(-R, R, levels[i], levels[i + 1], axes.map((u) => ({ u, half: W, y0: H(r.lo), spring: H(r.hi), rise: 0 })), 1, { depth: i ? 0.3 : 0.55, reveal: WALL });
      for (const u of axes) if (i) panes(g, u, W, r.lo, r.hi, -0.3, 3, detail, i === 2 ? { upper: 2, lower: 0, share: 0 } : {});
        else {
          // black steel, a pair of leaves between side lights, three rails at the foot
          kit.material = 'glass'; g.panel(u - W, u + W, H(r.lo), H(r.hi), -0.55); kit.material = 'iron';
          const bar = (a: number, b: number, c: number, d: number) => g.panel(u + a, u + b, H(c), H(d), -0.5);
          for (const x of detail ? [0] : [-W + 0.04, -0.66, 0, 0.66, W - 0.04]) bar(x - (x ? 0.035 : 0.055), x + (x ? 0.035 : 0.055), r.lo, r.hi);
          bar(-W, W, 32.02, 32.12); bar(-W, W, r.hi - 0.09, r.hi); bar(-W, W, r.lo, r.lo + 0.12);
          if (!detail) for (const y of [29.82, 30.02, 30.22]) bar(-W, W, y - 0.02, y + 0.02);
        }
    }
    if (!detail) {
      kit.material = TRIM;
      // caps and feet of the pillars between the openings
      for (const u of [-1.41, 1.41, -4.12, 4.12]) {
        const w = Math.abs(u) > 2 ? 0.21 : 0.33;
        g.block(u - w - 0.05, u + w + 0.05, H(32.78), H(33.05), 0, 0.12); g.block(u - w - 0.02, u + w + 0.02, H(32.66), H(32.72), 0, 0.06); g.block(u - w - 0.04, u + w + 0.04, H(29.2), H(29.85), 0, 0.1);
        g.block(u - w - 0.05, u + w + 0.05, H(37.98), H(38.2), 0, 0.12); g.block(u - w - 0.02, u + w + 0.02, H(37.86), H(37.92), 0, 0.06); g.block(u - w - 0.05, u + w + 0.05, H(40.68), H(40.85), 0, 0.12);
      }
      // the mouldings over each row, with small teeth; the framed slab, left without its letters
      for (const [y0, y1, d] of [[33.12, 33.42, 0.12], [35.12, 35.4, 0.14], [38.3, 38.55, 0.12], [39.55, 39.82, 0.14], [40.92, 41.15, 0.12]]) { g.block(-R, R, H(y0), H(y1) - 0.09, 0, d - 0.05); g.block(-R, R, H(y1) - 0.09, H(y1), 0, d); }
      for (let i = 0; i < 40; i++) { const u = -R + 0.11 + (2 * R - 0.22) * i / 39; for (const y of [33.05, 40.86]) g.block(u - 0.06, u + 0.06, H(y), H(y) + 0.08, 0, 0.1, false); }
      for (const [a, b, c, d] of [[-4.2, 4.2, 34.8, 34.88], [-4.2, 4.2, 33.68, 33.76], [-4.2, -4.12, 33.76, 34.8], [4.12, 4.2, 33.76, 34.8]]) g.block(a, b, H(c), H(d), 0, 0.06);
      for (let i = 0; i < 14; i++) { const u = -6.97 + i * 1.072; f.block(u - 0.26, u + 0.26, H(42.45), H(43.02), 0.1, 0.55, false); }
    }
  }
  // twelve steps down between two low blocks
  const land = Math.min(ground(-6, 5), ground(6, 5), H(27.8)) - 0.6, stairs = facade(kit, 0, 0, 0, 1); kit.material = TRIM;
  for (const s of [-1, 1]) { const a = s * POST_STAIR.half, b = s * POST_STAIR.block.to, [l, r] = [Math.min(a, b), Math.max(a, b)]; stairs.block(l, r, land, H(29.3), 0, POST_STAIR.block.out); if (!detail) { stairs.block(l + 0.1, r - 0.1, H(29.3), H(29.46), 0, 4.45); stairs.block(l + 0.22, r - 0.22, H(29.46), H(29.62), 0, 4.2); } }
  const n = detail === 2 ? 2 : detail ? 5 : 12, low = H(POST_STAIR.low), up = H(POST_STAIR.up), { half: wide, landing, out } = POST_STAIR;
  for (let i = 0; i < n; i++) stairs.block(-wide, wide, land, up - (up - low) * i / n, i ? landing + (out - landing) * (i - 1) / (n - 1) : 0, landing + (out - landing) * i / (n - 1), true, false);
  if (!detail) stairs.block(-4.3, 4.3, H(29.25), H(29.38), 0, 0.42);
}

const postOffice: Builder = (kit, _it, ground, detail) => {
  for (const s of POST_SIDES) { wing(kit, s, ground, detail); parapet(kit, s, detail); }
  middle(kit, ground, detail);
  const [x0, z0, x1, z1] = POST_COURT, half = FN[0], y = H(ROOF), t = 0.42, path: P[] = [POST_WALLS[2], NE, NW, SW, SE, POST_WALLS[7]], crown: P[] = [[-half, -4.4], [-half, 0], [half, 0], [half, -4.4]];
  const flat = (ring: readonly P[], h: number | readonly number[]) => { const p = ring.map(([x, z], i) => v3(x, typeof h === 'number' ? h : h[i], z)); kit.quad(p[0], p[1], p[2], p[3], UP); };
  const upright = (a: P, b: P, lo: number, ya: number, yb: number, out: P) => kit.quad(v3(a[0], lo, a[1]), v3(b[0], lo, b[1]), v3(b[0], yb, b[1]), v3(a[0], ya, a[1]), v3(out[0], 0, out[1]));
  // cornices: of the wings, and of the middle, which returns a little way along its sides
  kit.material = TRIM;
  if (!detail) sweep(kit, path, [[0, 39.12], [0.06, 39.14], [0.06, 39.28], [0, 39.3]]);
  sweep(kit, path, detail === 2 ? [[0, 40.1], [CORNICE, 40.45], [CORNICE, EDGE], [0, EDGE]] : [[0, 40.02], [0.1, 40.1], [0.1, 40.42], [0.62, 40.43], [CORNICE, 40.52], [CORNICE, EDGE], [0, EDGE + 0.02]]);
  sweep(kit, crown, detail === 2 ? [[0, 42.6], [CORNICE, 43.1], [CORNICE, 43.6], [0, 43.6]] : [[0, 42.3], [0.1, 42.42], [0.1, 43.02], [0.6, 43.04], [CORNICE, 43.2], [CORNICE, 43.6], [0, 43.62]]);
  // the flat roof round the middle and the court
  kit.material = TOP;
  // (it runs in under the parapet: 0.2 m within the walls)
  const k = 0.2, z = NW[1] + k, e = -1.09 - k;
  flat([[SW[0] + k * 1.5, z], [x0, z], [x0, e], [SE[0] + k * 1.5, e]], y);
  // (behind the court it is laid light)
  kit.material = WALL; flat([[x0, z], [x1, z], [x1, z0], [x0, z0]], y); kit.material = TOP; flat([[x1, z], [NW[0] - k, z], [NE[0] - k, e], [x1, e]], y);
  // the middle rises over it: its roof falls from the front back to the court
  const front = H(45.05), back = H(43.95), rim = H(45.2);
  flat([[-half + 0.3, -0.75], [half - 0.3, -0.75], [half - 0.3, z1], [-half + 0.3, z1]], [front, front, back, back]);
  kit.material = WALL;
  for (const s of [-1, 1]) { upright([s * half, 0], [s * half, z1], y, H(43.6), H(44.05), [s, 0]); upright([s * half, -0.6], [s * half, z1], H(43.6), rim, H(44.05), [s, 0]); upright([s * (half - 0.3), -0.75], [s * (half - 0.3), z1], back, rim, H(44.05), [-s, 0]);
    kit.quad(v3(s * half, rim, -0.6), v3(s * (half - 0.3), rim, -0.6), v3(s * (half - 0.3), H(44.05), z1), v3(s * half, H(44.05), z1), UP); }
  upright([x1, z1], [half, z1], y, H(44.05), H(44.05), [0, -1]); upright([x1, z1 - 3], [x1, z1], y, back, back, [1, 0]); upright([-half, z1], [x0, z1], y, H(44.05), H(44.05), [0, -1]);
  upright([-half, -0.45], [half, -0.45], H(43.6), rim, rim, [0, 1]); upright([-half, -0.75], [half, -0.75], back, rim, rim, [0, -1]); flat([[-half, -0.75], [half, -0.75], [half, -0.45], [-half, -0.45]], rim);
  kit.material = TRIM; flat([[-half, -0.45], [half, -0.45], [half, 0], [-half, 0]], H(43.62));
  if (detail < 2) for (const s of [-1, 1]) { const f = facade(kit, s * (half - 1.4), 0, 0, 1); f.block(-1.4, 1.4, H(43.6), H(44.8), -0.45, 0.02); f.block(-1.15, 1.15, H(44.8), H(45.35), -0.45, -0.06); }
  // the court, a long oval shut by a glass roof four metres down (the orthophotograph of 2024)
  const glass = H(37), floor = H(35.7), r = 3, low = H(41.9), high = H(43.95), turns = detail === 2 ? 1 : detail ? 2 : 5;
  const corners = [[x0, z0, 1, 1, low], [x1, z0, -1, 1, low], [x1, z1, -1, -1, high], [x0, z1, 1, -1, high]] as const;
  for (const [x, z, sx, sz, h] of corners) {
    const at = (i: number): P => { const a = Math.PI / 2 * i / turns; return [x + sx * r * (1 - Math.sin(a)), z + sz * r * (1 - Math.cos(a))]; };
    for (let i = 0; i < turns; i++) { const p = at(i), q = at(i + 1); kit.material = WALL; kit.tri(v3(x, h, z), v3(p[0], h, p[1]), v3(q[0], h, q[1]), UP); upright(p, q, floor, h, h, [sx, sz]); }
  }
  kit.material = WALL;
  upright([x0 + r, z1], [x1 - r, z1], floor, high, high, [0, -1]); upright([x0 + r, z0], [x1 - r, z0], floor, low, low, [0, 1]); upright([x0, z0 + r], [x0, z1 - r], floor, H(44), H(44), [1, 0]); upright([x1, z0 + r], [x1, z1 - r], floor, H(43.7), H(43.7), [-1, 0]);
  upright([x0, z0 - 0.3], [x1, z0 - 0.3], y, low, low, [0, -1]); flat([[x0, z0 - 0.3], [x1, z0 - 0.3], [x1, z0], [x0, z0]], low);
  kit.material = TOP; flat([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], floor);
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, m = detail ? 8 : 20, ring = Array.from({ length: m }, (_, i) => { const a = (i + 0.5) / m * Math.PI * 2, c = Math.cos(a); return [cx + Math.sign(c) * 3.5 + c * 1.6, cz + Math.sin(a) * 1.6] as P; });
  for (const [i, p] of ring.entries()) { const q = ring[(i + 1) % m]; kit.material = 'glass'; kit.tri(v3(p[0], glass, p[1]), v3(q[0], glass, q[1]), v3(cx, glass + 0.25, cz), UP); kit.material = 'white'; upright(p, q, floor, glass, glass, [(p[0] + q[0]) / 2 - cx, (p[1] + q[1]) / 2 - cz]); }
  // what stands on the roof: the lift and stair heads and the rooms round the court, all off the laser
  const hut = ([a, c, b, d]: readonly [number, number, number, number], h0: number, h1 = h0, lid = 0) => {
    kit.material = WALL; upright([a, d], [b, d], y, H(h0), H(h1), [0, 1]); upright([a, c], [b, c], y, H(h0), H(h1), [0, -1]); upright([a, c], [a, d], y, H(h0), H(h0), [-1, 0]); upright([b, c], [b, d], y, H(h1), H(h1), [1, 0]);
    kit.material = TOP; flat([[a, c], [b, c], [b, d], [a, d]], [H(h0), H(h1), H(h1), H(h0)]);
    if (lid && detail < 2) { kit.material = TRIM; const s = facade(kit, (a + b) / 2, (c + d) / 2, 0, 1), w = (b - a) / 2 + lid, q = (d - c) / 2 + lid; s.block(-w, w, H(h0) - 0.02, H(h0) + 0.14, -q, q); kit.quad(s.at(-w, H(h0) - 0.02, -q), s.at(w, H(h0) - 0.02, -q), s.at(w, H(h0) + 0.14, -q), s.at(-w, H(h0) + 0.14, -q), v3(0, 0, -1)); }
  };
  hut([-11.7, -20.5, x0, -6], 44.5, 44); hut([x1, -18.4, 13.5, -12.4], 43.7); hut([-16.4, -22.6, -13.6, -17.7], 45.5, 45.5, 0.15);
  if (detail < 2) { hut([-11.7, -23.3, -10, -20.5], 44.5); hut([-13.6, -22.6, -11.7, -16.8], 44.75); hut([-19.3, -22.4, -16.4, -16.8], 43.2); hut([-13.3, -16.8, -11.7, -12.2], 43); hut([11, -14.8, 12.9, -13.5], 44.6); }
  if (!detail) { const f: Facade = facade(kit, -15, -22.6, 0, -1); kit.material = GRILLE; f.panel(-0.45, 0.45, H(43.25), H(45.2), 0.02); }
};
export const POST_KINDS: Record<string, Builder> = { postOffice };
