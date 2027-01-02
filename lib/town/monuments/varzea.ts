import type { Builder } from '../build.ts';
import { archAt } from '../glazing.ts';
import { flight, sash, stack } from './lagrimasParts.ts';
import { facade, UP, DOWN, v3, type Detail, type Facade, type MeshKit, type V3 } from './medievalKit.ts';
import { hole, hood, pierced, tiled, type Hole } from './medievalParts.ts';
import { footOf, steps, walling, type Ground } from './modernParts.ts';
import { acanthus, side } from './novaArms.ts';

// Quinta da Várzea: the long house of two floors by the road of Lages, its north wing and its west wing round a court open to the south.
//   KNOWN: the plan and every height of roof, off the laser survey of 2024, good to some 0.2 m; the road front, bay by bay, off street views of 2009 to 2026, good to some 0.1 m;
//     on the north front its cornice and its first two balconies (view of 2009), eleven windows, six of them with a balcony, and six low openings under every other one (photograph of 1907).
//   GUESSED: the sides to the court, the attic on the ridge (a white block over the roof in 1907, no more), the small house and the walls of the farmyard; that all this stood so in 1777.
// The frame: x runs north along the road, z = 0 is the road front, the house lies behind it, y = 0 is the road.
// Everything: sites/coimbra-timeline/dossiers/quinta-da-varzea.md

export const VARZEA = { at: [-400.98, 1663.82], turn: 72.23, floor: 24.1 } as const;

type P = readonly [number, number];
/** Corners of the walls. */
const NE: P = [29.4, 0], SE: P = [-31.25, 0], SW: P = [-29.6, -18.1], INNER: P = [19.1, -16], FAR: P = [20.4, -36], WEST: P = [20.8, -46.1], NW: P = [32.3, -46.7];
/** Where the moulding round the house begins and ends: on the wall to the court. */
const BACK: P = [(INNER[0] + SW[0]) / 2, (INNER[1] + SW[1]) / 2];
const EAVES = 8.3, STRING = 7.4, FLOOR = 3.85, DOOR = -0.45, AXIS = 2.95;
/** The bays of the road front: six on either side of the door. */
const BAYS = Array.from({ length: 12 }, (_, i) => DOOR + (i < 6 ? -5.7 - (5 - i) * 4 : 5.7 + (i - 6) * 4));
/** The windows of the north front, from the road westward. */
const NORTH = Array.from({ length: 11 }, (_, i) => -3.1 - i * 3.92);
/** Which of them have a balcony, by the photograph of 1907; the others are shorter. */
const NORTH_BALCONIES = [0, 1, 4, 6, 9, 10];

type Look = { wall: string; stone: string; tile: string; /** nobody lives there: the lower windows are walled up */ left: boolean; /** cast scrolls in the balconies */ cast: boolean };
const lookOf = (year: number): Look => year >= 2000 ? { wall: 'limeSand', stone: 'stoneOld', tile: 'tile', left: true, cast: true } : { wall: 'limeCream', stone: 'stone', tile: 'tileOld', left: false, cast: year >= 1850 };

/** A wall between two corners, the house on its left as one walks: u runs from its middle. */
function between(kit: MeshKit, a: P, b: P) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
  return { f: facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -dz / l, dx / l), half: l / 2 };
}
/** A moulding along a line of walls, mitred at the corners: [out, up]. */
function belt(kit: MeshKit, line: readonly P[], prof: readonly P[]) {
  const n = line.length, way = (i: number): P => { const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const at = (i: number, [d, y]: P) => { const p = way(Math.max(0, i - 1)), q = way(Math.min(n - 2, i)), k = d / (1 + p[0] * q[0] + p[1] * q[1]); return v3(line[i][0] + (p[0] + q[0]) * k, y, line[i][1] + (p[1] + q[1]) * k); };
  for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < prof.length; j++) {
    const [a, b] = [prof[j], prof[j + 1]], w = way(i), h = b[1] - a[1], o = a[0] - b[0];
    kit.quad(at(i, a), at(i + 1, a), at(i + 1, b), at(i, b), v3(w[0] * h, o, w[1] * h));
  }
}
/** A solid drawn by its side view [out, up], so wide. */
function bracket(f: Facade, u: number, half: number, prof: readonly P[]) {
  const s = (k: number) => f.at(k, 0, 0).sub(f.at(0, 0, 0));
  for (let i = 0; i + 1 < prof.length; i++) { const [a, b] = [prof[i], prof[i + 1]]; f.kit.quad(f.at(u - half, a[1], a[0]), f.at(u + half, a[1], a[0]), f.at(u + half, b[1], b[0]), f.at(u - half, b[1], b[0]), f.out.clone().multiplyScalar(b[1] - a[1]).add(v3(0, a[0] - b[0], 0))); }
  for (const k of [-1, 1]) f.kit.fan(prof.map(([d, y]) => f.at(u + k * half, y, d)), s(k));
}
const CONSOLE: readonly P[] = [[0, -0.43], [0.08, -0.43], [0.12, -0.36], [0.09, -0.33], [0.18, -0.3], [0.34, -0.28], [0.46, -0.22], [0.47, -0.14], [0, -0.14]].map(([d, y]) => [d, y - 0.02]);

/** A balcony on its stone slab. `plan`: the line of its rail, [along, out], from wall to wall. */
function balcony(f: Facade, u: number, plan: readonly P[], y: number, look: Look, detail: Detail, consoles = true) {
  const { kit } = f; if (detail === 2) return;
  const grown = (e: number) => plan.map(([a, d]): P => [u + a + Math.sign(a) * e, d ? d + e : 0]), lip = grown(0.05), low = grown(-0.1);
  const around = (line: readonly P[], i: number) => { const [a, b] = [line[i], line[i + 1]]; return f.at(a[1] - b[1], 0, b[0] - a[0]).sub(f.at(0, 0, 0)); };
  kit.material = look.stone;
  for (let i = 0; i + 1 < plan.length; i++) for (const [p, q, y0, y1] of [[lip, lip, y - 0.1, y], [low, lip, y - 0.16, y - 0.1]] as const) kit.quad(f.at(p[i][0], y0, p[i][1]), f.at(p[i + 1][0], y0, p[i + 1][1]), f.at(q[i + 1][0], y1, q[i + 1][1]), f.at(q[i][0], y1, q[i][1]), around(lip, i));
  kit.fan(lip.map(([a, d]) => f.at(a, y, d)), UP); kit.fan(low.map(([a, d]) => f.at(a, y - 0.16, d)), DOWN);
  if (consoles) for (const s of [-1, 1]) bracket(f, u + s * 0.72, 0.16, CONSOLE.map(([d, h]) => [d, y + h]));
  kit.material = 'ironGreen';
  const TOP = 1;
  for (let i = 0; i + 1 < plan.length; i++) {
    const [a, b] = [plan[i], plan[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), out = around(plan, i), at = (s: number, h: number) => f.at(u + a[0] + (b[0] - a[0]) * s / l, y + h, a[1] + (b[1] - a[1]) * s / l);
    const bar = (line: readonly P[], w = 0.016) => { for (let k = 0; k + 1 < line.length; k++) { const [p, q] = [line[k], line[k + 1]], m = Math.hypot(q[0] - p[0], q[1] - p[1]), x = -(q[1] - p[1]) / m * w / 2, z = (q[0] - p[0]) / m * w / 2; kit.quad(at(p[0] + x, p[1] + z), at(q[0] + x, q[1] + z), at(q[0] - x, q[1] - z), at(p[0] - x, p[1] - z), out); } };
    kit.beam(at(0, TOP), at(l, TOP), 0.05, 0.03, UP, [true, true]); bar([[0, 0.05], [l, 0.05]], 0.03);
    if (detail === 1) { const n = Math.max(1, Math.round(l / 0.3)); for (let k = 0; k <= n; k++) bar([[l * k / n, 0.05], [l * k / n, TOP]], 0.03); continue; }
    if (!look.cast) { const n = Math.max(1, Math.round(l / 0.13)); for (let k = 0; k <= n; k++) bar([[l * k / n, 0.05], [l * k / n, TOP]], k % n ? 0.018 : 0.035); continue; }
    // two bands of rings, between them bars that swing across one another; narrow panels at the ends of the long side
    bar([[0, 0.24], [l, 0.24]]); bar([[0, 0.78], [l, 0.78]]); for (const s of [0, l]) bar([[s, 0.05], [s, TOP]], 0.035);
    const ends = l > 1.6 ? 0.34 : 0; if (ends) for (const s of [ends, l - ends]) bar([[s, 0.05], [s, TOP]], 0.025);
    const n = Math.max(1, Math.round(l / 0.2)), r = Math.min(0.085, l / n / 2);
    for (let k = 0; k < n; k++) for (const h of [0.145, 0.885]) bar(Array.from({ length: 7 }, (_, q): P => [l * (k + 0.5) / n + Math.cos(q * Math.PI / 3) * r, h + Math.sin(q * Math.PI / 3) * r]), 0.014);
    const w = l - ends * 2, m = Math.max(1, Math.round(w / 0.17)), step = w / m;
    for (let k = 0; k < m; k++) for (const s of [-1, 1]) bar([0, 1, 2, 3, 4].map((q): P => [ends + (k + 0.5) * step + s * Math.sin(q / 4 * Math.PI * 2) * step * 0.62, 0.24 + q * 0.135]), 0.015);
    if (ends) for (const c of [ends / 2, l - ends / 2]) for (const s of [-1, 1]) bar([[c, 0.24], [c + s * 0.09, 0.36], [c + s * 0.09, 0.66], [c, 0.78]], 0.018);
  }
}
const STRAIGHT: readonly P[] = [[-1.05, 0], [-1.05, 0.66], [1.05, 0.66], [1.05, 0]], BOWED: readonly P[] = [[-1.5, 0], [-1.5, 0.34], [-1.1, 0.42], [-0.75, 0.68], [0.75, 0.68], [1.1, 0.42], [1.5, 0.34], [1.5, 0]];

/** A little straight cornice over a window. */
function cornice(f: Facade, o: Hole, y: number, look: Look) {
  f.kit.material = look.stone; const w = o.half + 0.2; f.panel(o.u - w, o.u + w, o.spring + 0.16, y, 0.07); f.block(o.u - w - 0.03, o.u + w + 0.03, y, y + 0.06, 0, 0.13); f.block(o.u - w - 0.07, o.u + w + 0.07, y + 0.06, y + 0.11, 0, 0.19);
}
/** A front of two floors: windows below, tall ones with balconies above. */
function grand(f: Facade, half: number, foot: number, low: Hole[], high: Hole[], look: Look, detail: Detail, plan: (o: Hole) => readonly P[] | null) {
  const { kit } = f; kit.material = look.wall;
  pierced(f, -half, half, foot, EAVES, [low, high], detail, { depth: 0.2, back: 'glass', reveal: look.stone, trim: look.stone, w: 0.18 });
  for (const o of high) { sash(f, o, detail, -0.15); const p = plan(o); if (p) balcony(f, o.u, p, FLOOR, look, detail, p === STRAIGHT); }
  if (detail) return;
  for (const o of low) if (look.left) { kit.material = 'limeFaint'; f.fill(o, -0.1, 6); } else if (!o.rise) sash(f, o, detail, -0.15);
  for (const o of [...low, ...high]) if (!o.rise) cornice(f, o, o.spring + 0.25, look);
}

/** The road front. */
function roadFront(kit: MeshKit, ground: Ground, foot: number, look: Look, detail: Detail) {
  const { f, half } = between(kit, SE, NE), mid = (NE[0] + SE[0]) / 2, u = (x: number) => x - mid, door = hole(u(DOOR), 1.02, 0.12, 3.16, 0.36);
  const low = [...BAYS.map((x) => hole(u(x), 1.28, 1.2, 3.1, 0)), door].sort((a, b) => a.u - b.u), high = [...BAYS, DOOR].map((x) => hole(u(x), 1.22, FLOOR, 6.65, 0)).sort((a, b) => a.u - b.u);
  grand(f, half, foot, low, high, { ...look }, detail, (o) => o.u === door.u ? BOWED : STRAIGHT);
  if (detail === 2) return;
  kit.material = look.stone;
  // the plinth, the strips at the corners and beside the middle bay, each on its foot
  for (const [a, b] of [[-half + 0.95, u(DOOR - AXIS) - 0.45], [u(DOOR - AXIS) + 0.45, door.u - 0.75], [door.u + 0.75, u(DOOR + AXIS) - 0.45], [u(DOOR + AXIS) + 0.45, half - 0.95]]) { kit.material = look.wall; f.block(a, b, foot, 0.84, 0, 0.06); }
  kit.material = look.stone;
  for (const s of [-1, 1]) {
    const c = u(DOOR + s * AXIS), e = s * (half - 0.475);
    f.block(c - 0.36, c + 0.36, 0.84, STRING, 0, 0.07); f.block(e - 0.475, e + 0.475, 0.84, STRING, 0, 0.07); f.block(e - 0.51, e + 0.51, foot, 0.9, 0, 0.13);
    f.block(c - 0.46, c + 0.46, foot, 1.05, 0, 0.17); bracket(f, c, 0.49, [[0, 1.05], [0.2, 1.05], [0.2, 1.13], [0.07, 1.24], [0, 1.24]]);
  }
  // the door: two red leaves under a grated light, a hood with its keystone; a step before it
  kit.material = look.left ? 'doorRed' : 'doorGreen'; f.panel(door.u - 0.51, door.u + 0.51, 0.12, 2.6, -0.14); if (!detail) { kit.material = look.stone; f.block(door.u - 0.51, door.u + 0.51, 2.58, 2.68, -0.2, -0.1); f.panel(door.u - 0.012, door.u + 0.012, 0.12, 2.58, -0.13); kit.material = 'iron'; for (let k = -3; k <= 3; k++) f.panel(door.u + k * 0.13 - 0.01, door.u + k * 0.13 + 0.01, 2.68, archAt(door, 8, door.u + k * 0.13) + 0.03, -0.12); }
  hood(f, { ...door, half: door.half + 0.18, rise: door.rise + 0.08, spring: door.spring + 0.02 }, 0.1, 0.17, detail, look.stone);
  kit.material = look.stone; f.block(door.u - 0.11, door.u + 0.11, 3.14, 3.58, 0, 0.24); f.block(door.u - 1, door.u + 1, foot, 0.12, 0, 0.42);
  // (before the river had raised the plain the road lay deeper)
  if (ground(DOOR, 1) < -0.5) steps(f, door.u, 1, 0.12, ground, detail, { landing: 0.4, run: 0.28 });
  if (!detail) crest(f, door.u, 7.02, look);
}
/** The carved shell over the middle window: a fan of ribs between two leaves. */
function crest(f: Facade, u: number, y: number, look: Look) {
  const { kit } = f, n = 9; kit.material = look.stone;
  const tip = (k: number, r: number): [number, number] => { const a = Math.PI * (k / n); return [u - Math.cos(a) * r * 1.15, y + Math.sin(a) * r]; };
  for (let k = 0; k < n; k++) for (const [p, q] of [[k, k + 0.5], [k + 1, k + 0.5]] as const) kit.quad(f.at(...tip(p, 0.1), 0.1), f.at(...tip(q, 0.1), 0.13), f.at(...tip(q, 0.43), 0.2), f.at(...tip(p, 0.38), 0.06), f.at(Math.sign(p - q) * 0.4, 0, 1).sub(f.at(0, 0, 0)));
  for (const s of [-1, 1]) { const g = side(f, s, u); acanthus(g, [[0.82, y, 0.06], [0.72, y + 0.2, 0.12], [0.55, y + 0.36, 0.12], [0.34, y + 0.5, 0.08]], 0.26, 2); acanthus(g, [[0.5, y + 0.02, 0.06], [0.66, y + 0.08, 0.14], [0.86, y + 0.05, 0.1]], 0.16, 2); }
  f.block(u - 0.12, u + 0.12, y, y + 0.14, 0, 0.2);
}

const STONEWORK: readonly P[] = [[0, STRING], [0.07, STRING], [0.1, STRING + 0.06], [0.17, STRING + 0.09], [0.17, STRING + 0.15], [0.05, STRING + 0.19]];
const COVE: readonly P[] = [[0.05, STRING + 0.19], [0.05, 7.78], [0.11, 7.8], [0.11, 7.86], [0.14, 7.96], [0.23, 8.08], [0.38, 8.17], [0.52, 8.2], [0.55, 8.26], [0.68, 8.26]];
/** One roof over the road wing and the north wing: flat near the eaves, then steeper, to ridges of two heights. */
function greatRoof(kit: MeshKit, look: Look, detail: Detail) {
  const K = 8.92, low = (x: number, z: number) => v3(x, EAVES, z), mid = (x: number, z: number) => v3(x, K, z);
  const A = low(30.1, 0.7), B = low(-32, 0.7), C = low(-30.2, -18.8), D = low(18.4, -16.7), F = low(20.1, -46.8), G = low(33.1, -47.4);
  const a = mid(28.2, -1.2), b = mid(-30, -1.2), c = mid(-28.3, -16.9), d = mid(20.3, -14.8), e = mid(22, -44.9), g = mid(31.1, -45.5);
  const R1 = v3(21, 12.05, -8.6), R2 = v3(-22.8, 12, -8.9), V = v3(24.6, 10.55, -12.3), H = v3(26, 10.25, -41.3);
  kit.material = look.tile;
  for (const [p, q, r, s, n] of [[A, B, b, a, v3(0, 1, 0.3)], [B, C, c, b, v3(-0.3, 1, 0)], [C, D, d, c, v3(0, 1, -0.3)], [D, F, e, d, v3(-0.3, 1, 0)], [F, G, g, e, v3(0, 1, -0.3)], [G, A, a, g, v3(0.3, 1, 0)]] as const) kit.quad(p, q, r, s, n);
  kit.quad(a, b, R2, R1, v3(0, 1, 0.5)); kit.tri(b, c, R2, v3(-0.5, 1, 0)); kit.quad(c, d, R1, R2, v3(0, 1, -0.5)); kit.tri(d, V, R1, v3(0, 1, -0.5));
  kit.quad(d, e, H, V, v3(-0.5, 1, 0)); kit.tri(e, g, H, v3(0, 1, -0.5)); kit.quad(g, a, V, H, v3(0.5, 1, 0)); kit.tri(a, R1, V, v3(0.5, 1, 0));
  if (detail === 2) return;
  const edge = [B, A, G, F, D, C, B]; for (let i = 0; i < 6; i++) { const [p, q] = [edge[i], edge[i + 1]]; kit.quad(p, q, q.clone().setY(EAVES - 0.07), p.clone().setY(EAVES - 0.07), v3(-(q.z - p.z), 0, q.x - p.x)); }
  if (!detail) for (const [p, q] of [[R1, R2], [V, H], [a, R1], [b, R2], [c, R2], [A, a], [B, b], [C, c], [G, g], [F, e], [g, H], [e, H]] as [V3, V3][]) kit.beam(p.clone().setY(p.y + 0.02), q.clone().setY(q.y + 0.02), 0.3, 0.16, UP, [true, true]);
}

const plain = (kit: MeshKit, a: P, b: P, foot: number, top: number, rows: Hole[][], look: Look, detail: Detail) => { const { f, half } = between(kit, a, b); kit.material = look.wall; pierced(f, -half, half, foot, top, rows, detail, { depth: 0.2, back: look.left ? 'dark' : 'glass', reveal: look.stone, trim: look.stone, w: 0.14 }); if (!look.left) for (const o of rows.flat()) if (!o.rise) sash(f, o, detail, -0.15); return f; };
const spread = (half: number, n: number, edge: number) => Array.from({ length: n }, (_, i) => -half + edge + (half - edge) * 2 * i / (n - 1));

/** The west wing: a taller middle between two low aisles. Its southern part lost its roof about 2020. */
function westWing(kit: MeshKit, ground: Ground, look: Look, detail: Detail, year: number) {
  const fallen = year >= 2019, S = -51.3, N = 20.3, E = -7, foot = footOf(ground, [S, -51, N, -36]), eaves = 6.9;
  const line = (z0: number, z1: number, x: number) => z0 + (z1 - z0) * (N - x) / (N - S), east = (x: number) => line(-36.05, -38.9, x), west = (x: number) => line(-46, -49.9, x), i0 = (x: number) => line(-38.9, -41.6, x), i1 = (x: number) => line(-44.2, -47.2, x);
  const sill = Math.min(1, ground(-5, -33) + 0.12), end = fallen ? E : S, us = (a: number, b: number, n: number) => spread((b - a) / 2, n, 2.6), rows = (a: number, b: number, n: number, low = true) => [low ? us(a, b, n).map((u, i) => i % 3 === 1 ? hole(u, 1.3, sill, 3.1, 0) : hole(u, 0.9, 1.7, 2.8, 0)) : [], us(a, b, n).map((u) => hole(u, 0.95, 4.35, 5.7, 0))];
  // (between() wants the house on the left of the way: south along the west side, north along the court)
  const wall = (x0: number, x1: number, n: number, top: number) => { plain(kit, [x0, east(x0)], [x1, east(x1)], foot, top, rows(x0, x1, n), look, detail).kit.material = look.wall; plain(kit, [x1, west(x1)], [x0, west(x0)], foot, top, rows(x0, x1, n, false), look, detail); };
  wall(end, N, fallen ? 7 : 17, eaves);
  // Follow the skew end of the main house without shifting the window bays.
  kit.material = look.wall;
  for (const [a, b] of [[[N, east(N)], FAR], [WEST, [N, west(N)]]] as [P, P][]) {
    const { f, half } = between(kit, a, b);
    f.panel(-half, half, foot, eaves, 0);
  }
  const top = 8.5, ridge = 9.95, q = (x: number, y: number, z: number) => v3(x, y, z), m = (x: number) => (i0(x) + i1(x)) / 2, from = N - 0.2, over = 0.35;
  kit.material = look.tile;
  kit.quad(q(end - over, eaves - 0.12, east(end) + 0.4), q(FAR[0], eaves - 0.12, east(FAR[0]) + 0.4), q(FAR[0], 7.4, i0(FAR[0])), q(end - over, 7.4, i0(end)), v3(0, 1, 0.2));
  kit.quad(q(end - over, eaves - 0.12, west(end) - 0.4), q(WEST[0], eaves - 0.12, west(WEST[0]) - 0.4), q(WEST[0], 7.4, i1(WEST[0])), q(end - over, 7.4, i1(end)), v3(0, 1, -0.2));
  for (const [z, s] of [[i0, 1], [i1, -1]] as const) kit.quad(q(end - over, top - 0.1, z(end) + s * 0.3), q(from + 0.8, top - 0.1, z(from) + s * 0.3), q(from + 4.4, ridge, m(from)), q(end - over, ridge, m(end)), v3(0, 1, s * 0.5));
  if (!detail) kit.beam(q(end - over, ridge + 0.02, m(end)), q(from + 4.2, ridge + 0.02, m(from)), 0.3, 0.16, UP, [true, true]);
  kit.material = look.wall;
  for (const [a, b] of [[[end, i0(end)], [from, i0(from)]], [[from, i1(from)], [end, i1(end)]]] as [P, P][]) { const { f, half } = between(kit, a, b); f.panel(-half, half, 7.2, top, 0); }
  const gable = (x: number, s: number) => { const n = v3(s, 0, 0); kit.fan([q(x, foot, west(x)), q(x, eaves - 0.05, west(x)), q(x, 7.4, i1(x)), q(x, top, i1(x)), q(x, ridge - 0.05, m(x)), q(x, top, i0(x)), q(x, 7.4, i0(x)), q(x, eaves - 0.05, east(x)), q(x, foot, east(x))], n); };
  gable(end, -1);
  if (!fallen) { if (detail < 2) { const f = facade(kit, S, m(S), -1, 0); kit.material = 'door'; f.panel(-1.1, 1.1, foot, 3.6, 0.03); kit.material = look.left ? 'dark' : 'glass'; f.panel(-0.5, 0.5, 5, 6.3, 0.03); } return; }
  // roofless rooms: the walls with their inner faces, broken lower where the survey finds them so
  const A = -20.5, h = 6.5; if (detail === 2) { kit.material = look.wall; for (const s of [1, -1]) { const z = s > 0 ? east : west, { f, half } = s > 0 ? between(kit, [S, z(S)], [A, z(A)]) : between(kit, [A, z(A)], [S, z(S)]); f.panel(-half, half, foot, h, 0); } return; }
  const both = (a: P, b: P, top0: number, top1: number) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l * 0.25, nz = dx / l * 0.25, c = (p: P, k: number, y: number) => v3(p[0] + nx * k, y, p[1] + nz * k); kit.material = look.wall; for (const k of [-1, 1]) kit.quad(c(a, k, foot), c(b, k, foot), c(b, k, top1), c(a, k, top0), v3(nx * k, 0, nz * k)); kit.material = 'rough'; kit.quad(c(a, -1, top0), c(b, -1, top1), c(b, 1, top1), c(a, 1, top0), UP); for (const [p, t, s] of [[a, top0, -1], [b, top1, 1]] as const) kit.quad(c(p, -1, foot), c(p, 1, foot), c(p, 1, t), c(p, -1, t), v3(dx * s, 0, dz * s)); };
  both([S, east(S)], [-33, east(-33)], h, h - 0.3); both([-33, east(-33)], [A, east(A)], h - 0.3, h); both([A, west(A)], [-34, west(-34)], 5.2, h - 0.4); both([-34, west(-34)], [S, west(S)], h - 0.4, h); both([S, west(S)], [S, east(S)], h, 7.6); for (const [x, y] of [[-31, 6.4], [-39, 6.1], [-46.5, 6.8]]) both([x, west(x)], [x, east(x)], y, y - 0.8); both([A, west(A)], [A, east(A)], 5, 6.2);
}

/** The attic on the ridge: in 1907 a white block stood over the roof near its north end. Its windows are a guess. */
function attic(kit: MeshKit, look: Look, detail: Detail) {
  const b = [10.5, -11.6, 20.5, -5.6] as const, y0 = 10.3, top = 13.5;
  for (const [p, q, n] of [[[b[0], b[3]], [b[2], b[3]], 3], [[b[2], b[3]], [b[2], b[1]], 2], [[b[2], b[1]], [b[0], b[1]], 3], [[b[0], b[1]], [b[0], b[3]], 2]] as [P, P, number][]) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2; const { f } = between(kit, p, q); kit.material = 'white'; pierced(f, -l, l, y0, top, [spread(l, n, 1.6).map((u) => hole(u, 0.95, 11.75, 13, 0))], detail, { depth: 0.16, back: 'glass', reveal: 'white', trim: look.stone, w: 0.12 }); if (!detail) for (const u of spread(l, n, 1.6)) sash(f, hole(u, 0.95, 11.75, 13, 0), detail, -0.12); }
  tiled(kit, b, top, 14.9, 'x', detail, { tile: look.tile, wall: 'white', ends: ['hip', 'hip'], over: 0.4 });
}

/** varzea. size: along the road, the depth to the back of the west wing, up to the ridge. */
const varzea: Builder = (kit, _, ground, detail, year) => {
  const look = lookOf(year), foot = Math.min(-0.6, footOf(ground, [-32, -47, 33, 1])), old = year < 1950;
  roadFront(kit, ground, foot, look, detail);
  // the north front: six balconies, five short windows between them, a low opening under every other one
  { const { f, half } = between(kit, NE, NW), u = (z: number) => -z - half, low = NORTH.filter((_, i) => i % 2 === 0).map((z) => hole(u(z), 1, 1.55, 3, 0.3)); grand(f, half, foot, low, NORTH.map((z, i) => hole(u(z), 1.22, NORTH_BALCONIES.includes(i) ? FLOOR : 4.8, 6.65, 0)), look, detail, (o) => o.y0 === FLOOR ? STRAIGHT : null); if (detail < 2) { kit.material = look.stone; for (const s of [-1, 1]) f.block(s * (half - 0.475) - 0.475, s * (half - 0.475) + 0.475, foot, STRING, 0, 0.07); } }
  // the west end, its two windows dark down to the floor in 1907 and so given balconies too, and the south end, then the court
  { const f = plain(kit, NW, WEST, foot, EAVES, [[], [-2.3, 2.3].map((u) => hole(u, 1.1, FLOOR, 6.65, 0))], look, detail); for (const u of [-2.3, 2.3]) balcony(f, u, STRAIGHT, FLOOR, look, detail); if (detail < 2) { kit.material = look.stone; f.block(-5.72, -4.9, foot, STRING, 0, 0.07); } }
  { const f = plain(kit, SW, SE, foot, EAVES, [[hole(-4.5, 1, 1.6, 2.9, 0), hole(4.5, 1, 1.6, 2.9, 0)], [-5.4, 0, 5.4].map((u) => hole(u, 1.1, 4.5, 6.6, 0))], look, detail), half = Math.hypot(SE[0] - SW[0], SE[1] - SW[1]) / 2; if (detail < 2) { kit.material = look.stone; f.block(half - 0.95, half, foot, STRING, 0, 0.07); } }
  const court = (a: P, b: P, n: number) => { const half = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, us = spread(half, n, 2.4), sill = Math.min(0.95, ground((a[0] + b[0]) / 2 + (n === 4 ? -2 : 0), (a[1] + b[1]) / 2 - (n === 4 ? 0 : 2)) + 0.12); return plain(kit, a, b, foot, EAVES, [us.map((u, i) => i % 3 === 1 ? hole(u, 1.5, sill, 3.3, 0.35) : hole(u, 1, 1.8, 3, 0)), us.map((u) => hole(u, 1.05, 4.5, 6.5, 0))], look, detail); };
  court(INNER, SW, 11); court(FAR, INNER, 4);
  { kit.material = look.wall; const { f, half } = between(kit, WEST, FAR); f.panel(-half, half, 6.5, EAVES, 0); }
  if (detail < 2) {
    kit.material = look.stone; const mid: P[] = [[DOOR - AXIS - 0.36, 0], [DOOR + AXIS + 0.36, 0]];
    belt(kit, [mid[1], NE, NW, WEST, FAR, INNER, SW, SE, mid[0]].map((p): P => p), STONEWORK); kit.material = look.wall; belt(kit, [BACK, SW, SE, NE, NW, WEST, FAR, INNER, BACK], detail ? [COVE[0], COVE[4], COVE[9]] : COVE);
  }
  greatRoof(kit, look, detail); westWing(kit, ground, look, detail, year);
  if (old) attic(kit, look, detail);
  stack(kit, -8, -11.5, 10.5, 13.6, detail); if (old) { stack(kit, -20, -6, 10, 13.2, detail); stack(kit, 23.5, -30, 10, 12.6, detail); }
  if (detail === 2) return;
  // the garden wall on along the road, and how the court is shut
  const wall = (a: P, b: P, high: number, m: string = look.wall) => walling(kit, a, b, 0.45, ground, m, detail, { high });
  wall([-31.3, -0.35], [-56, -0.35], 2.5);
  if (!old && year > 1960) {
    const z = (x: number) => -24.6 - (12 - x) * 0.05;
    const onSheet = (x: number, d: number) => v3(x, 4.3 + (d + 7) * 0.7 / 9.4, z(x) + d);
    kit.material = 'sheetGrey';
    kit.quad(onSheet(13.4, 2.4), onSheet(-28.5, 2.4), onSheet(-28.5, -7), onSheet(13.4, -7), UP);
    kit.material = 'limeGrey';
    const side = (a: V3, b: V3, normal: V3) => kit.quad(a.clone().setY(foot), b.clone().setY(foot), b, a, normal);
    for (const d of [2, -6.6]) side(onSheet(-28, d), onSheet(13, d), v3(0, 0, Math.sign(d)));
    for (const x of [13, -28]) side(onSheet(x, -6.6), onSheet(x, 2), v3(Math.sign(x), 0, 0));
  }
  if (!old) return;
  farmyard(kit, ground, look, detail); wall([-56, -0.35], [-56, -39], 2.4); wall([-51.5, -39], [-56, -39], 2.4);
};
/** West of the house until it was cut off about 2000: a small house by itself and walls about a yard; as in 1907 and in the air photographs of the 1950s and 1995, only roughly placed. */
function farmyard(kit: MeshKit, ground: Ground, look: Look, detail: Detail) {
  const b = [18.5, -64, 28.5, -52] as const, foot = footOf(ground, b), base = Math.max(0, ground(23, -58)), eaves = base + 4.6, c = (x: number, z: number): P => [x, z];
  plain(kit, c(b[2], b[3]), c(b[2], b[1]), foot, eaves, [[], [-3.5, 0, 3.5].map((u) => hole(u, 0.85, base + 2.6, base + 3.7, 0))], { ...look, wall: 'limeWarm' }, detail); plain(kit, c(b[2], b[1]), c(b[0], b[1]), foot, eaves, [[], [hole(0, 0.9, base + 2.5, base + 3.7, 0)]], { ...look, wall: 'white' }, detail); plain(kit, c(b[0], b[1]), c(b[0], b[3]), foot, eaves, [[hole(0, 1.3, base + 0.05, base + 2.1, 0)]], look, detail); plain(kit, c(b[0], b[3]), c(b[2], b[3]), foot, eaves, [], look, detail);
  tiled(kit, b, eaves, eaves + 2.2, 'z', detail, { tile: look.tile, wall: look.wall, ends: ['gable', 'gable'], over: 0.35 });
  const wall = (p: P, q: P) => walling(kit, p, q, 0.4, ground, 'limeWarm', detail, { high: 2.3 }); wall([32, -47.2], [28.4, -52]); wall([22, -64], [14, -76]); wall([14, -76], [-46, -82]); wall([-46, -82], [-51.3, -50]);
}

/** varzeaFarm: what stood here before, a guess: in 1285 a bishop's farm with a house fit for nuns, later a gentleman's; a storeyed house by the road with an outside stair, a barn, a walled yard. No picture or measure is known. */
const varzeaFarm: Builder = (kit, _, ground, detail, year) => {
  const look: Look = { wall: 'limeWarm', stone: 'stoneOld', tile: 'tileOld', left: false, cast: false }, b = [4, -8.2, 27, 0] as const, late = year >= 1500, foot = footOf(ground, [-16, -30, 28, 1]), eaves = 5.7;
  const at = (x: number, z: number): P => [x, z], box = (q: readonly [number, number, number, number], top: number, wall: string, rows: Hole[][][]) => { const sides: [P, P][] = [[at(q[0], q[3]), at(q[2], q[3])], [at(q[2], q[3]), at(q[2], q[1])], [at(q[2], q[1]), at(q[0], q[1])], [at(q[0], q[1]), at(q[0], q[3])]]; sides.forEach(([p, r], i) => { const { f, half } = between(kit, p, r); kit.material = wall; pierced(f, -half, half, foot, top, rows[i] ?? [], detail, { depth: 0.35, back: 'dark', reveal: 'stoneOld', trim: late ? 'stoneOld' : undefined, w: 0.14 }); }); };
  const top = (us: number[], r = late ? 0 : 0.35) => us.map((u) => hole(u, 0.8, 3.5, 4.75, r));
  box(b, eaves, look.wall, [[[hole(-7, 0.7, 1.2, 1.8, 0), hole(7, 0.7, 1.2, 1.8, 0)], top([-8.5, -3, 3, 8.5])], [[], top([0])], [[hole(6, 1.5, 0.9, 3, 0.75)], [...top([-8, 2, 8.5]), hole(-3, 1, 3, 5, late ? 0 : 0.5)].sort((p, q) => p.u - q.u)], [[], top([0])]]);
  tiled(kit, b, eaves, eaves + 2.1, 'x', detail, { tile: 'tileOld', wall: look.wall, ends: ['gable', 'gable'], over: 0.35 });
  const barn = [-16, -27, -6, -10] as const; box(barn, 3.9, 'rough', [[], [[hole(0, 2.4, 0.9, 3.2, 0)]], [], []]); tiled(kit, barn, 3.9, 6.1, 'z', detail, { tile: 'tileOld', wall: 'rough', ends: ['gable', 'gable'], over: 0.35 });
  if (detail === 2) return;
  const back = facade(kit, 15.5, -8.2, 0, -1); kit.material = 'stoneOld'; back.block(-4, -2, foot, 3, 0, 1.3); flight(kit, 15.5 + 2, -8.85, -1, 0, 3, 0.6, ground, detail);
  const wall = (p: P, q: P) => walling(kit, p, q, 0.5, ground, 'rough', detail, { high: 2.3 }); wall([26.8, -8.2], [26.8, -34]); wall([26.8, -34], [-22, -34]); wall([-22, -34], [-22, -0.3]); wall([-22, -0.3], [-8, -0.3]); wall([-4, -0.3], [4, -0.3]);
  if (!detail) stack(kit, 22, -5.5, 6.4, 8.9, 1);
};

export const VARZEA_KINDS: Record<string, Builder> = { varzea, varzeaFarm };
