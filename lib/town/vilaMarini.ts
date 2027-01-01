import type { Vector3 } from 'three';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { thick, facade, type Facade, type Opening } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { Ground, House } from './city.ts';

/**
 * Vila Marini, Rua do Brasil 309: a villa over a mosaic terrace, on one axis with its fountain of 1916 and its gate.
 * Plan and heights: laser of 2024, the city's orthophotos of 2021 and 2024. Front, stair, gate, fountain: photographs of July 2019 (blog Encontro de Gerações).
 * No picture shows the sides and the back: their windows are guessed. The figures of the fountain and of the gate are left out.
 * Dossier: sites/coimbra-timeline/dossiers/today/vila-marini-381/README.md
 */
const SEED = 667148572;
export const isVilaMarini = (h: House, year: number) => h.seed === SEED && h.outline?.length === 8 && h.outline[0][0] === 1377 && year >= 1900;

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
type P = readonly [s: number, t: number];
/** Metres along the front from the west corner of the plot, metres in from it. */
const W = { s0: -.3, s1: 26.6, t0: -1.3, t1: 11.8 }, OUT = .7, MID = 13.15;
const YARD = 36.5, FLOOR = 40.35, HALF = 38.5, TOP = 45.4, EAVES = 46, RIDGE = 50.15, FLAT = 44.7;
const DEEP = (W.t1 - W.t0) / 2 + OUT, SLOPE = (RIDGE - EAVES) / DEEP;
/** The stair: landing before the door, a flight down to each side, another back to the middle in front of it. */
const STAIR = { land: 1.5, turn: 3.9, end: 5.9, t0: W.t0, t1: -3.6, t2: -3.75, t3: -5.2 };
const FOUNTAIN: P = [MID, -24.1], GATE = -37.9;
const frame = (h: House) => { const [a, b] = h.outline!, l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, x: (b[0] - a[0]) / l, z: (b[1] - a[1]) / l }; };
const rect = (s0: number, s1: number, t0: number, t1: number): P[] => [[s0, t0], [s1, t0], [s1, t1], [s0, t1]];

/** What stands about the house, for the walk. */
export function mariniSolids(h: House) {
  const { a, x, z } = frame(h), ring = (p: P[]): [number, number][] => p.map(([s, t]) => [a[0] + s * x + t * z, a[1] + s * z - t * x]), S = STAIR;
  return [
    { ring: ring(rect(MID - S.end, MID - S.land, S.t3, S.t0)), low: YARD - 2, high: FLOOR }, { ring: ring(rect(MID + S.land, MID + S.end, S.t3, S.t0)), low: YARD - 2, high: FLOOR },
    { ring: ring(rect(FOUNTAIN[0] - 2, FOUNTAIN[0] + 2, FOUNTAIN[1] - 2, FOUNTAIN[1] + 2)), low: 33, high: 38 },
    ...[-1, 1].map((k) => ({ ring: ring(rect(MID + Math.min(k * 1.3, k * 4.4), MID + Math.max(k * 1.3, k * 4.4), GATE - .4, GATE + .4)), low: 33, high: 39 })),
  ];
}

type Kind = 'main' | 'low' | 'door' | 'cellar' | 'loft' | 'small' | 'plain';
type Hole = readonly [u: number, kind: Kind];
/** Half width, sill, spring and rise. */
const SIZE: Record<Kind, readonly [number, number, number, number]> = {
  main: [.52, 41.4, 43.3, 0], low: [.5, 37.5, 39.1, 0], door: [.62, FLOOR, 42.95, .62], cellar: [.62, YARD, 38.9, 0], loft: [.52, 46.55, 48.35, 0], small: [.4, 46.6, 47.85, 0], plain: [.5, 41.4, 43.1, 0],
};

export function vilaMarini(kit: MeshKit, h: House, year: number, detail: Detail, ground?: Ground) {
  const { a, x, z } = frame(h), now = year >= 1960, wall = 'white', trim = 'stoneAnca', pale = 'ironWhite', n = detail ? 4 : 10;
  const at = (s: number, t: number, y: number) => v3(a[0] + s * x + t * z, y, a[1] + s * z - t * x);
  const land = (s: number, t: number, other: number) => { const p = at(s, t, 0); return ground?.(p.x, p.z) ?? other; };
  const run = (p0: P, p1: P): { f: Facade; l: number } => {
    const p = at(p0[0], p0[1], 0), q = at(p1[0], p1[1], 0), l = Math.hypot(q.x - p.x, q.z - p.z);
    return { f: facade(kit, (p.x + q.x) / 2, (p.z + q.z) / 2, -(q.z - p.z) / l, (q.x - p.x) / l), l: l / 2 };
  };
  const strip = (f: Facade, u: number, v: number, y0: number, y1: number, d: number, paint = trim, from = 0) => { kit.material = paint; f.block(u, v, y0, y1, from, d); };
  const solid = (p: P[], y0: number, y1: number | ((s: number, t: number) => number), paint: string) => { kit.material = paint; kit.loft(p.map(([s, t]) => at(s, t, y0)), p.map(([s, t]) => at(s, t, typeof y1 === 'number' ? y1 : y1(s, t))), [true, true]); };
  const open = ([u, kind]: Hole): Opening => { const [half, y0, spring, rise] = SIZE[kind]; return { u, half, y0, spring, rise }; };
  const dress = (f: Facade, o: Opening, kind: Kind) => {
    const { u, half, y0, spring, rise } = o, door = kind === 'door' || kind === 'cellar';
    kit.material = pale; f.surround(o, .17, .06, n);
    if (!door) f.block(u - half - .24, u + half + .24, y0 - .16, y0, 0, .13);
    if (kind === 'main') { f.block(u - half - .2, u + half + .2, spring + .17, spring + .55, 0, .05); f.block(u - half - .34, u + half + .34, spring + .55, spring + .72, 0, .2); }
    kit.material = kind === 'cellar' ? 'doorRed' : kind === 'door' ? 'door' : 'white';
    if (door) { f.panel(u - half, u + half, y0, spring, -.18); if (detail) return; for (const k of [-1, 1]) for (const [p, q] of [[.15, .95], [1.1, spring - y0 - .15]]) f.block(u + k * half / 2 - half * .36, u + k * half / 2 + half * .36, y0 + p, y0 + q, -.18, -.14); return; }
    if (detail) return;
    const bar = (p: number, q: number, y: number, w: number) => f.block(p, q, y, w, -.22, -.15), light = spring - (spring - y0) * .27;
    for (const k of [-1, 1]) bar(u + k * (half - .04) - .04, u + k * (half - .04) + .04, y0, spring); bar(u - .05, u + .05, y0, spring);
    for (const y of [y0 + .05, light, spring + rise - .05]) bar(u - half, u + half, y - .05, y + .05);
  };
  const face = (f: Facade, l: number, y0: number, y1: number, row: Hole[]) => {
    const holes = [...row].sort((p, q) => p[0] - q[0]), list = holes.map(open); kit.material = wall;
    if (detail === 2) { f.panel(-l, l, y0, y1, 0); list.forEach((o, i) => { kit.material = holes[i][1] === 'cellar' ? 'doorRed' : 'glass'; f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring + o.rise * .6, .02); }); return; }
    f.wall(-l, l, y0, y1, list, n, { depth: .24, reveal: trim, back: 'glass' });
    list.forEach((o, i) => dress(f, o, holes[i][1]));
  };

  // The main block. The rows of the front are those of the photographs, the others follow them.
  const front = run([W.s0, W.t0], [W.s1, W.t0]), east = run([W.s1, W.t0], [W.s1, W.t1]), back = run([W.s1, W.t1], [W.s0, W.t1]), west = run([W.s0, W.t1], [W.s0, W.t0]);
  const axes = [4.9, 8.5, 11.7].flatMap((u) => [-u, u]), side = [-4.1, 0, 4.1], rear = [-11, -7.6, -4.2, -.9];
  const rows: [typeof front, Hole[]][] = [
    [front, [[0, 'door'], [0, 'cellar'], ...axes.map((u): Hole => [u, 'main']), ...axes.filter((u) => Math.abs(u) > 6).map((u): Hole => [u, 'low'])]],
    ...[east, west].map((q): [typeof front, Hole[]] => [q, side.flatMap((u): Hole[] => [[u, 'main'], [u, 'low']])]), [back, rear.flatMap((u): Hole[] => [[u, 'plain'], [u, 'low']])],
  ];
  for (const [{ f, l }, holes] of rows) {
    face(f, l, 34.6, 40.1, holes.filter(([, k]) => k === 'low' || k === 'cellar')); face(f, l, 40.1, TOP, holes.filter(([, k]) => k !== 'low' && k !== 'cellar'));
    if (detail < 2) { strip(f, -l - .05, l + .05, 34.6, 36.95, .07); strip(f, -l - .04, l + .04, 40.02, 40.2, .07, pale); strip(f, -l, l, 44.5, 44.62, .07, pale); }
    strip(f, -l - .3, l + .3, TOP, TOP + .22, .3, pale); strip(f, -l - .55, l + .55, TOP + .22, EAVES - .14, .55, pale);
    if (f === back.f || detail === 2) continue;
    // pilasters, and the row of small brackets of the frieze
    const at0 = f === front.f ? [3.55, 6.55, 10.3, l - .25].flatMap((u) => [-u, u]) : [-l + .25, -2.05, 2.05, l - .25];
    for (const u of at0) { strip(f, u - .25, u + .25, 40.2, 44.5, .06, pale); strip(f, u - .3, u + .3, 44.26, 44.5, .1, pale); }
    if (!detail) for (let i = 0, m = Math.round(2 * l / .62); i < m; i++) { const u = -l + (i + .5) * 2 * l / m; strip(f, u - .12, u + .12, 44.98, 45.24, .07, pale); }
  }

  // Hipped roof
  const e = rect(W.s0 - OUT, W.s1 + OUT, W.t0 - OUT, W.t1 + OUT).map(([s, t]) => at(s, t, EAVES)), mt = (W.t0 + W.t1) / 2, r0 = at(W.s0 - OUT + DEEP, mt, RIDGE), r1 = at(W.s1 + OUT - DEEP, mt, RIDGE);
  kit.material = 'tile'; kit.quad(e[0], e[1], r1, r0, UP); kit.tri(e[1], e[2], r1, UP); kit.quad(e[2], e[3], r0, r1, UP); kit.tri(e[3], e[0], r0, UP);
  kit.material = pale; kit.quad(e[0], e[1], e[2], e[3], DOWN);
  kit.material = 'tile'; for (const [p, q] of [[r0, r1], [e[0], r0], [e[3], r0], [e[1], r1], [e[2], r1]]) if (detail < 2) kit.beam(p, q, .24, .1, UP, [true, true]);
  if (!detail) { kit.material = 'iron'; for (const p of [r0, r1]) kit.beam(p, p.clone().setY(RIDGE + 1.05), .09, .09, v3(1, 0, 0), [true, true]); }
  /** Dormers: `put(u, d)` across the front and in from it; `off` from the edge of the tiles to the front. */
  const dormer = (put: (u: number, d: number) => P, off: number, half: number, low: number, ridge: number, paint = pale, bare = false) => {
    const q = (u: number, d: number, y: number) => { const [s, t] = put(u, d); return at(s, t, y); }, roof = (d: number) => EAVES + SLOPE * (d + off), deep = (y: number) => (y - EAVES) / SLOPE - off;
    const right = q(1, 0, 0).sub(q(0, 0, 0)), ahead = q(0, -1, 0).sub(q(0, 0, 0)), foot = Math.min(roof(0), low), o = .16;
    kit.material = paint; if (!bare) kit.quad(q(-half, 0, foot - .1), q(half, 0, foot - .1), q(half, 0, low), q(-half, 0, low), ahead); kit.tri(q(-half, 0, low), q(half, 0, low), q(0, 0, ridge), ahead);
    for (const k of [-1, 1]) {
      const out = right.clone().multiplyScalar(k); kit.material = paint; kit.tri(q(k * half, 0, foot - .1), q(k * half, 0, low), q(k * half, deep(low), low), out);
      kit.material = 'tile'; const drop = (ridge - low) * o / half; kit.quad(q(k * (half + o), -.06, low - drop + .03), q(0, -.06, ridge + .03), q(0, deep(ridge), ridge + .03), q(k * (half + o), deep(low - drop), low - drop + .03), UP);
    }
    return run(put(-half, 0), put(half, 0));
  };
  const small = (put: (u: number, d: number) => P) => {
    const { f, l } = dormer(put, .75, .8, 48.0, 48.5, pale, true); face(f, l, 46.3, 48, [[0, 'small']]);
    if (detail === 2) return;
    strip(f, -l - .12, l + .12, 47.98, 48.14, .16, pale); strip(f, -.42, .42, 48.14, 48.42, .1, pale); strip(f, -.14, .14, 48.42, 48.78, .12, pale); for (const k of [-1, 1]) strip(f, k * .62 - .12, k * .62 + .12, 46.45, 47.98, .09, pale);
  };
  for (const s of [MID - 4.9, MID + 4.9]) small((u, d) => [s + u, W.t0 - OUT + .75 + d]);
  small((u, d) => [W.s0 - OUT + .75 + d, 4.7 - u]); small((u, d) => [W.s1 + OUT - .75 - d, 4.7 + u]);
  dormer((u, d) => [7.6 - u, W.t1 + OUT - .6 - d], .6, 1.75, 47.75, 49.35, wall); dormer((u, d) => [10.75 - u, W.t1 + OUT - .6 - d], .6, .65, 47.7, 48.35, wall);

  // The gable over the porch: window, a pair of volutes, entablature, a broken round pediment
  const crown = dormer((u, d) => [MID + u, W.t0 - .12 + d], OUT - .12, 1.6, 49.05, 49.95, pale, true).f;
  face(crown, 1.6, 45.9, 49.05, [[0, 'loft']]);
  strip(crown, -1.72, 1.72, 48.72, 48.86, .14, pale); thick(crown, -1.9, 1.9, 49.02, 49.2, -.25, .3);
  if (detail < 2) {
    for (const k of [-1, 1]) {
      strip(crown, k * 1.18 - .22, k * 1.18 + .22, 46.1, 48.72, .1, pale); thick(crown, k * 3.45 - .2, k * 3.45 + .2, 45.95, 46.75, -.2, .22);
      // the hollow curve down to the eaves
      const m = detail ? 3 : 7, curve = (i: number): [number, number] => { const w = i / m * Math.PI / 2; return [k * (3.3 - 1.7 * Math.sin(w)), 48.5 - 2.2 * Math.cos(w)]; };
      kit.material = pale;
      for (let i = 0; i < m; i++) { const [u, y] = curve(i), [v, w] = curve(i + 1), f = crown; for (const d of [.08, -.2]) kit.quad(f.at(u, 45.95, d), f.at(v, 45.95, d), f.at(v, w, d), f.at(u, y, d), d > 0 ? f.out : f.out.clone().negate()); kit.quad(f.at(u, y, .16), f.at(v, w, .16), f.at(v, w, -.2), f.at(u, y, -.2), UP); }
      { const f = crown; kit.quad(f.at(k * 1.6, 45.95, .16), f.at(k * 1.6, 45.95, 0), f.at(k * 1.6, 48.5, 0), f.at(k * 1.6, 48.5, .16), f.at(0, 0, 0).sub(f.at(k, 0, 0))); } // the curve stands before the gable's face: its end
      const arc = (i: number): Vector3 => { const w = i / m * 1.2; return crown.at(k * 1.08 * Math.cos(w), 49.2 + .56 * Math.sin(w), .12); };
      for (let i = 0; i < m; i++) kit.beam(arc(i), arc(i + 1), .22, .3, crown.out, [true, true]);
    }
    kit.material = pale; thick(crown, -.22, .22, 49.2, 49.85, -.1, .2); vase(kit, crown.at(0, 49.85, .05), .2, .5, pale, detail);
    for (const k of [-1, 1]) vase(kit, crown.at(k * 3.45, 46.75, 0), .2, .5, pale, detail);
  }
  // Corner pieces on the eaves
  for (const s of [.65, W.s1 - .3]) { solid(rect(s - .3, s + .3, W.t0 - .2, W.t0 + .4), EAVES, 47.3, pale); if (detail < 2) vase(kit, at(s, W.t0 + .1, 47.3), .3, .85, pale, detail); }

  // The porch: landing, two columns, balcony
  const S = STAIR, pt = S.t1, porch = [[MID - S.land, S.t0], [MID - S.land, pt], [MID + S.land, pt], [MID + S.land, S.t0]] as P[];
  solid([porch[1], porch[2], porch[3], porch[0]], FLOOR - .3, FLOOR, trim);
  for (const k of [-1, 1]) {
    solid(rect(MID + k * 1.3 - .2, MID + k * 1.3 + .2, pt, pt + .4), YARD - .6, 41.35, trim);
    column(kit, at(MID + k * 1.3, pt + .2, 0), 41.35, 45.05, .15, pale, detail);
  }
  solid([[MID - 1.55, pt - .05], [MID + 1.55, pt - .05], [MID + 1.55, S.t0], [MID - 1.55, S.t0]], 45.05, 46.1, pale); solid([[MID - 1.75, pt - .25], [MID + 1.75, pt - .25], [MID + 1.75, S.t0], [MID - 1.75, S.t0]], 46.1, 46.32, trim);
  const rail = (p: P, q: P, y0: number, y1 = y0, high = .95) => {
    const A = at(p[0], p[1], y0), B = at(q[0], q[1], y1), l = Math.hypot(B.x - A.x, B.z - A.z), m = Math.max(1, Math.round(l / (detail ? .8 : .3))), out = v3(A.z - B.z, 0, B.x - A.x).normalize(), lift = (y: number) => v3(0, y, 0);
    kit.material = trim; for (const [y, w] of [[.08, .22], [high - .06, .26]]) kit.beam(A.clone().add(lift(y)), B.clone().add(lift(y)), w, .13, UP, [true, true]);
    if (detail < 2) for (let i = 0; i < m; i++) { const c = A.clone().lerp(B, (i + .5) / m); kit.beam(c.clone().add(lift(.1)), c.clone().add(lift(high - .1)), .11, .11, out, [false, false]); }
  };
  const post = (s: number, t: number, y0: number, y1: number, urn = true) => { solid(rect(s - .19, s + .19, t - .19, t + .19), y0, y1, trim); if (urn && detail < 2) vase(kit, at(s, t, y1), .24, .55, 'stoneOld', detail); };
  rail([MID - 1.5, pt + .02], [MID + 1.5, pt + .02], 46.32); for (const k of [-1, 1]) { rail([MID + k * 1.5, pt], [MID + k * 1.5, S.t0], 46.32); post(MID + k * 1.5, pt + .02, 46.32, 47.35, false); }
  rail([MID - 1.1, pt + .2], [MID + 1.1, pt + .2], FLOOR);
  // Two flights to each side: up from the middle in front, back to the door along the wall
  const steps = detail === 2 ? 1 : detail ? 5 : 11;
  for (const k of [-1, 1]) {
    const box = (u: number, v: number, t0: number, t1: number, y: number, paint = trim) => solid(rect(MID + Math.min(k * u, k * v), MID + Math.max(k * u, k * v), t0, t1), YARD - .6, y, paint);
    box(S.turn, S.end, S.t3, S.t0, HALF);
    for (let i = 0; i < steps; i++) {
      const u = S.land + (S.turn - S.land) * i / steps, v = S.land + (S.turn - S.land) * (i + 1) / steps;
      box(u, v, S.t1, S.t0, FLOOR - (FLOOR - HALF) * (i + (detail === 2 ? .5 : 1)) / (steps + 1)); box(u, v, S.t3, S.t2, YARD + (HALF - YARD) * (i + (detail === 2 ? .5 : 1)) / (steps + 1));
    }
    rail([MID + k * S.land, S.t1 + .1], [MID + k * S.turn, S.t1 + .1], FLOOR, HALF); rail([MID + k * S.land, S.t3 + .1], [MID + k * S.turn, S.t3 + .1], YARD, HALF);
    rail([MID + k * S.turn, S.t3 + .1], [MID + k * S.end, S.t3 + .1], HALF); rail([MID + k * (S.end - .1), S.t3], [MID + k * (S.end - .1), S.t0], HALF);
    for (const [u, t, y] of [[S.turn, S.t3 + .1, HALF], [S.end - .1, S.t3 + .1, HALF], [S.land, S.t3 + .1, YARD]]) post(MID + k * u, t, YARD - .6, y + 1.05);
  }

  // The low wing behind: a flat roof, a tiled end, a tall stack
  const wing: P[] = [[12.4, W.t1], [12.4, 17.3], [7.6, 17.3], [7.6, 20.9], [0, 20.9], [0, W.t1]];
  wing.slice(1).forEach((q, i) => { const { f, l } = run(wing[i], q); face(f, l, 34.6, 40.1, i === 1 || i === 2 ? [] : [[0, 'low']]); face(f, l, 40.1, i > 1 ? 43.9 : FLAT, i === 1 || i === 2 ? [] : i === 4 ? [[-3, 'plain'], [2.2, 'plain']] : [[0, 'plain']]); });
  { const { f, l } = run([0, 17.3], [0, W.t1]); face(f, l, 43.9, FLAT, []); } // over the tiled end the western wall stops
  solid(rect(-.15, 12.55, W.t1, 17.3), FLAT - .25, FLAT, now ? 'concrete' : 'gravel');
  solid(rect(0, 7.6, 17.1, 17.32), 43.5, FLAT, wall);
  const w = rect(-.35, 7.95, 17.3, 21.25).map(([s, t]) => at(s, t, 43.9)), w0 = at(1.6, 19.27, 44.9), w1 = at(6, 19.27, 44.9);
  kit.material = 'tile'; kit.quad(w[0], w[1], w1, w0, UP); kit.tri(w[1], w[2], w1, UP); kit.quad(w[2], w[3], w0, w1, UP); kit.tri(w[3], w[0], w0, UP); kit.material = pale; kit.quad(w[0], w[1], w[2], w[3], DOWN);
  solid(rect(.6, 2.9, 15.7, 16.7), FLAT, 49.6, wall); solid(rect(.45, 3.05, 15.55, 16.85), 49.6, 49.85, trim);
  if (now && !detail) for (const [s, t] of [[3.9, 9.6], [14.6, 9.5], [20.1, 9.6], [23, 9.6]]) {
    const y = (q: number) => EAVES + SLOPE * (W.t1 + OUT - q) + .04; kit.material = 'glass'; kit.quad(at(s - .25, t - .35, y(t - .35)), at(s + .25, t - .35, y(t - .35)), at(s + .25, t + .35, y(t + .35)), at(s - .25, t + .35, y(t + .35)), UP);
  }

  // The terrace, a step above the garden, with its balustrade and the steps on the axis
  const front0 = -8.4, terrace: P[][] = [rect(-1.6, 4.2, -4.7, W.t0), rect(4.2, 24.5, front0, W.t0), rect(24.5, 27.4, front0, W.t0)];
  terrace.forEach((p) => solid(p, 34, YARD, 'setts'));
  rail([-1.5, -4.6], [4.2, -4.6], YARD); rail([4.3, front0 + .1], [MID - 1.6, front0 + .1], YARD); rail([MID + 1.6, front0 + .1], [27.3, front0 + .1], YARD); rail([4.3, front0 + .1], [4.3, -4.6], YARD);
  for (const s of [4.3, MID - 1.6, MID + 1.6, 27.3]) post(s, front0 + .1, 34, YARD + 1.05);
  const low = Math.min(YARD - .3, land(MID, front0 - 2.6, 35)), count = detail === 2 ? 1 : 8;
  for (let i = 0; i < count; i++) solid(rect(MID - 1.5, MID + 1.5, front0 - 2.4 * (i + 1) / count, front0 - 2.4 * i / count), low - .6, YARD - (YARD - low) * (i + (detail === 2 ? .5 : 1)) / (count + 1), trim);

  fountain(kit, at(FOUNTAIN[0], FOUNTAIN[1], land(FOUNTAIN[0], FOUNTAIN[1], 34.6)), detail);
  gate(kit, run([MID - 6, GATE], [MID + 6, GATE]).f, land(MID, GATE, 34.05), detail);
}

/** A turned body: rings of radius and height. */
function turnedBody(kit: MeshKit, c: Vector3, rings: readonly (readonly [r: number, y: number])[], paint: string, n: number, lobes = 0) {
  kit.material = paint; const p = (i: number, [r, y]: readonly [number, number]) => { const w = i / n * Math.PI * 2, q = r * (lobes ? 1 + .09 * Math.cos(w * lobes) : 1); return v3(c.x + q * Math.cos(w), c.y + y, c.z + q * Math.sin(w)); };
  for (let k = 1; k < rings.length; k++) for (let i = 0; i < n; i++) {
    const [a, b] = [rings[k - 1], rings[k]], w = (i + .5) / n * Math.PI * 2, dr = b[0] - a[0], dy = b[1] - a[1], out = v3(Math.cos(w) * dy, -dr, Math.sin(w) * dy);
    if (a[0] < .001) kit.tri(p(i, b), p(i + 1, b), p(i, a), out); else if (b[0] < .001) kit.tri(p(i, a), p(i + 1, a), p(i, b), out); else kit.quad(p(i, a), p(i + 1, a), p(i + 1, b), p(i, b), out);
  }
}
const vase = (kit: MeshKit, c: Vector3, r: number, high: number, paint: string, detail: Detail) =>
  turnedBody(kit, c, ([[.62, 0], [.62, .1], [.3, .2], [.95, .5], [1, .7], [.6, .85], [0, 1]] as const).map(([a, b]) => [a * r, b * high] as const), paint, detail ? 6 : 12);
const column = (kit: MeshKit, c: Vector3, y0: number, y1: number, r: number, paint: string, detail: Detail) =>
  turnedBody(kit, c, [[r * 1.4, y0], [r * 1.4, y0 + .1], [r, y0 + .2], [r * .86, y1 - .3], [r * 1.35, y1 - .16], [r * 1.35, y1]], paint, detail ? 6 : 14);

/** A lobed basin, two bowls on stems. The children round the stems and the group on top are not modelled. */
function fountain(kit: MeshKit, c: Vector3, detail: Detail) {
  const n = detail === 2 ? 10 : detail ? 20 : 48, stone = 'stoneOld';
  turnedBody(kit, c, [[2.2, -.4], [2.2, .12], [2, .22], [1.98, .52], [2.15, .6], [2.15, .72], [1.82, .72], [1.82, .3]], stone, n, 8);
  turnedBody(kit, c, [[1.85, .45], [0, .45]], 'water', n, 8);
  turnedBody(kit, c, [[.8, .2], [.8, .7], [.5, .85], [.42, 1.2], [.3, 1.35], [.34, 2.1], [.24, 2.3], [.45, 2.42], [1.1, 2.62], [1.28, 2.78], [1.28, 2.86], [1.12, 2.84], [.25, 2.72], [.3, 2.95], [.17, 3.15], [.2, 4], [.14, 4.2], [.3, 4.3], [.68, 4.45], [.78, 4.56], [.78, 4.62], [.2, 4.55], [.24, 4.8], [0, 4.86]], stone, detail ? 8 : 20);
}

/** Two rusticated piers, hollow wings down to lower posts with urns, iron leaves. The beasts on the piers are not modelled. */
function gate(kit: MeshKit, f: Facade, y: number, detail: Detail) {
  const block = (a: number, b: number, c: number, d: number, q: number, paint = 'stoneOld') => { kit.material = paint; thick(f, a, b, y + c, y + d, -q, q); };
  for (const k of [-1, 1]) {
    const pair = (u: number, v: number): [number, number] => [Math.min(k * u, k * v), Math.max(k * u, k * v)];
    block(...pair(1.25, 2.15), -.6, 1.15, .42); block(...pair(1.3, 2.1), 1.15, 4.1, .34); block(...pair(1.25, 2.15), 4.1, 4.3, .4); block(...pair(1.32, 2.08), 4.3, 4.95, .34); block(...pair(1.05, 2.35), 4.95, 5.2, .6);
    if (!detail) for (let i = 0; i < 7; i++) block(...pair(1.5, 1.9), 1.25 + i * .4, 1.57 + i * .4, .42);
    block(...pair(2.15, 3.6), -.6, 1.15, .3);
    const m = detail ? 2 : 7, top = (i: number): [number, number] => { const w = i / m * Math.PI / 2; return [k * (2.1 + 1.5 * (1 - Math.cos(w))), y + 4 - 1.45 * Math.sin(w)]; };
    kit.material = 'stoneOld';
    for (let i = 0; i < m; i++) { const [u, h] = top(i), [v, w] = top(i + 1); for (const d of [.22, -.22]) kit.quad(f.at(u, y + 1.1, d), f.at(v, y + 1.1, d), f.at(v, w, d), f.at(u, h, d), d > 0 ? f.out : f.out.clone().negate()); kit.quad(f.at(u, h, .3), f.at(v, w, .3), f.at(v, w, -.3), f.at(u, h, -.3), UP); }
    block(...pair(3.6, 4.3), -.6, 2.9, .34); block(...pair(3.5, 4.4), 2.9, 3.1, .44); if (detail < 2) vase(kit, f.at(k * 3.95, y + 3.1, 0), .36, .85, 'stoneOld', detail);
    // the garden wall on either side
    block(...pair(4.3, 13), -.8, .75, .2, 'plaster'); block(...pair(4.3, 13), .75, .87, .26);
    if (detail < 2) for (const u of [7.2, 10.1, 13]) block(...pair(u - .2, u + .2), -.8, 1.7, .22);
    if (detail === 2) continue;
    // wrought leaves: bars, rails, a round crest between the two
    const bar = (u: number, a: number, b: number, w = .018) => block(k * u - w, k * u + w, a, b, w, 'lead');
    for (let u = .06; u < 1.25; u += detail ? .3 : .13) bar(u, .12, 3.75); bar(1.2, .1, 3.9, .04); bar(.04, .1, 3.9, .035);
    for (const h of [.12, 1.2, 2.5, 3.75]) block(...pair(.02, 1.25), h, h + .06, .025, 'lead');
  }
  if (detail) return;
  kit.material = 'lead'; for (const r of [.52, .3]) for (let i = 0; i < 16; i++) { const p = (j: number) => f.at(r * Math.cos(j / 8 * Math.PI), y + 4.3 + r * Math.sin(j / 8 * Math.PI), 0); kit.beam(p(i), p(i + 1), .035, .035, f.out, [true, true]); }
  for (let i = 0; i < 8; i++) { const w = i / 4 * Math.PI, p = (r: number) => f.at(r * Math.cos(w), y + 4.3 + r * Math.sin(w), 0); kit.beam(p(.05), p(.52), .025, .025, f.out, [true, true]); }
}
