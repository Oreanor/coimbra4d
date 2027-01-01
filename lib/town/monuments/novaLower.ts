import { limb, net } from './cruzArms.ts';
import { disc, ovalRing } from './cruzCarving.ts';
import { facade, turned, UP, v3, type Facade } from './cruzKit.ts';
import { lid, run, stop, sunk } from './novaUpper.ts';
import { nicheWall, novaNiches } from './novaNiches.ts';
import type { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../../../src/world3d/landmarks/parts.ts';

// The lower order of the front of the New Cathedral, done by 1639. Measured on three photographs set upright through their cameras: the slide 24944 from
// the left, Conway's makers-365 from the left afar and makers-363 straight on; tied to the heights of the laser survey: the platform of the steps 1.72, the
// first cornice 17.8, the terrace 20.2. About 5 cm across and up, 10 cm in depth. Metres from the middle of the front, over the floor its drawing counts from,
// out of the wall of the upper windows. See dossiers/se-nova-church.md.

type P2 = readonly [number, number];
type Kit = MeshKit;
/** Out of the wall of the upper windows: the wall of this order, the strips beside its pilasters, the pilasters. */
export const WALL = 0.3, STRIP = 0.47, PIER = 0.72;
/** The corner of the front; the sill and the heads of its doors, the middle of its side bays. */
export const CORNER = 14.84, SILL = 2.58, DOOR = { half: 1.34, top: 7.2, deep: 0.38 } as const, SIDE = { u: 5.26, half: 0.89, top: 5.73, deep: 0.23 } as const;
/** The windows over the doors: half the width, the sill, the head. */
export const LIGHT = { half: 0.985, y0: 10.98, top: 14.33 } as const, LESSER = { half: 0.53, y0: 11.62, top: 13.63 } as const;
/** Where the cornice ends above, and how far it stands out of the pilasters. */
const TOP = 17.8, OUT = 0.66, DEEP = 0.27;
const DOWN = v3(0, -1, 0);
const mirrored = (line: readonly P2[]): P2[] => line.map(([u, z]): P2 => [-u, z]).reverse();

/** The plan of the left half, from the corner to the middle of the front: three groups of pilasters, [u, z]. */
const A: readonly P2[] = [[-CORNER, -1.6], [-CORNER, PIER], [-13.67, PIER], [-13.67, STRIP], [-13.14, STRIP], [-13.14, PIER], [-11.97, PIER], [-11.97, STRIP], [-11.46, STRIP], [-11.46, WALL]];
const WIDE: readonly P2[] = [[-CORNER, -1.6], [-CORNER, PIER], [-11.97, PIER], [-11.97, STRIP], [-11.46, STRIP], [-11.46, WALL]];
const C: readonly P2[] = [[-8.62, WALL], [-8.62, STRIP], [-8.1, STRIP], [-8.1, PIER], [-6.95, PIER], [-6.95, STRIP], [-6.44, STRIP], [-6.44, WALL]];
const D: readonly P2[] = [[-4, WALL], [-4, STRIP], [-3.42, STRIP], [-3.42, PIER], [-2.25, PIER], [-2.25, STRIP], [-1.76, STRIP], [-1.76, WALL]];
/** The plan of the plinths and caps of the pedestals; of their blocks, 12 cm wider than the strips over them. */
const SLABS: readonly P2[][] = [[[-CORNER, -1.6], [-CORNER, PIER], [-11.46, PIER], [-11.46, WALL]], [[-8.62, WALL], [-8.62, PIER], [-6.44, PIER], [-6.44, WALL]], [[-4, WALL], [-4, PIER], [-1.76, PIER], [-1.76, WALL]]];
const DIES: readonly (readonly P2[])[] = [WIDE, C, D].map((line) => line.map(([u, z]): P2 => [u === -11.46 || u === -6.44 || u === -1.76 ? u + 0.12 : u === -8.62 || u === -4 ? u - 0.12 : u, z]));
/** The pilasters and the strips beside them: [from, to, strip]. */
const SHAFTS: readonly (readonly [number, number, number])[] = [[-CORNER, -13.67, 0], [-13.14, -11.97, 0], [-8.1, -6.95, 0], [-3.42, -2.25, 0], [-11.97, -11.46, 1], [-8.62, -8.1, -1], [-6.95, -6.44, 1], [-4, -3.42, -1], [-2.25, -1.76, 1]];
const whole = (...parts: readonly (readonly P2[])[]): P2[] => { const half = parts.flat(); return [...half, ...mirrored(half)]; };

// ---- profiles, [out of the line, height] from the bottom up ----
const PLINTH = (foot: number): P2[] => [[0.36, foot], [0.36, 2.24], [0.33, 2.26], [0.33, 2.56], [0.3, 2.58], [0.3, 2.8], [0.2, 2.84], [0.08, 2.95], [0, 3]];
const CAP: readonly P2[] = [[0, 3.98], [0.03, 4.02], [0.05, 4.1], [0.12, 4.12], [0.17, 4.18], [0.24, 4.2], [0.24, 4.32], [0.19, 4.36]];
const BASE: readonly P2[] = [[0.18, 4.36], [0.18, 4.42], [0.12, 4.46], [0.06, 4.48], [0.04, 4.51], [0, 4.52]];
const CAPITAL: readonly P2[] = [[0, 14.97], [0.06, 15], [0.06, 15.07], [0.01, 15.1], [0.01, 15.3], [0.06, 15.33], [0.17, 15.44], [0.21, 15.52], [0.21, 15.62], [0, 15.64]];
const ARCHITRAVE: readonly P2[] = [[0, 15.64], [0, 15.79], [0.03, 15.79], [0.03, 15.95], [0.06, 15.95], [0.06, 16.05], [0.14, 16.1], [0.14, 16.17], [0, 16.2], [0, 17.06], [0.05, 17.1], [0.1, 17.2]];
const CORNICE: readonly P2[] = [[-0.6, 17.2], [0.1, 17.2], [0.1, 17.26], [0.16, 17.27], [0.16, 17.42], [0.22, 17.45], [0.46, 17.46], [0.46, 17.6], [0.52, 17.63], [0.62, 17.73], [OUT, 17.74], [OUT, TOP]];
const STRING: readonly P2[] = [[0, 10.38], [0.05, 10.42], [0.05, 10.5], [0.12, 10.55], [0.16, 10.58], [0.16, 10.64], [0, 10.66]];
/** Under the top edge of a pediment, out of the wall: [down, out]. */
const RAKE: readonly P2[] = [[0, -0.02], [0, 0.5], [0.07, 0.5], [0.14, 0.44], [0.17, 0.36], [0.27, 0.36], [0.33, 0.24], [0.4, 0.14], [0.4, 0.1]];

/** The edges of the cornice: it breaks forward once at each group. */
const LEDGE: readonly P2[] = [[-CORNER, -1.6], [-CORNER, PIER], [-11.46, PIER], [-11.46, PIER - 0.12], [-8.62, PIER - 0.12], [-8.62, PIER], [-6.44, PIER], [-6.44, PIER - 0.12], [-4, PIER - 0.12], [-4, PIER], [-1.76, PIER], [-1.76, PIER - 0.12]];
/** The line its teeth stand on. */
const toothed: readonly P2[] = whole(LEDGE);

/** The top of the cornice where it returns along the sides of the front; the mouldings there closed at the back. */
function returns(kit: Kit, ...profs: readonly (readonly P2[])[]) {
  for (const s of [-1, 1]) { kit.quad(v3(s * (CORNER - 0.3), TOP, -1.6), v3(s * (CORNER + OUT), TOP, -1.6), v3(s * (CORNER + OUT), TOP, -0.1), v3(s * (CORNER - 0.3), TOP, -0.1), UP); for (const prof of profs) stop(kit, s * CORNER, s, prof, -1.6); }
}
/** The wall of the front with its doors, windows and hollows; `near` they are cut through it. */
/** The paint of the doors: a grey olive on the colour slide of about 1952 (arquin-fau 24944; of the palette 'lawn' is the nearest to it), a dark red by 2019. When it changed is a guess, and so is the olive before the slide. */
export const doorPaint = (year: number) => year < 1985 ? 'lawn' : 'doorMaroon';
function wall(kit: Kit, f: Facade, foot: number, detail: Detail, paint: string) {
  const far = detail === 2;
  kit.material = 'stone';
  if (detail) {
    f.panel(-CORNER, CORNER, foot, TOP - 0.3, 0);
    kit.material = paint; for (const u of far ? [0] : [-SIDE.u, 0, SIDE.u]) { const o = u ? SIDE : DOOR; f.panel(u - o.half, u + o.half, SILL, o.top, 0.04); }
    kit.material = 'glass'; for (const u of far ? [0] : [-SIDE.u, 0, SIDE.u]) { const o = u ? LESSER : LIGHT; f.panel(u - o.half, u + o.half, u ? o.y0 : 11.82, o.top, 0.04); }
    return;
  }
  const cut = 9.4; f.panel(-CORNER, CORNER, 17.1, TOP, 0); kit.quad(v3(-CORNER, TOP, -0.1), v3(CORNER, TOP, -0.1), v3(CORNER, TOP, WALL), v3(-CORNER, TOP, WALL), UP);
  for (const s of [-1, 1]) { nicheWall(f, s, 8.62, 11.46, foot, 17.1); f.panel(Math.min(s * 11.46, s * CORNER), Math.max(s * 11.46, s * CORNER), foot, 17.1, 0); }
  for (const u of [-SIDE.u, 0, SIDE.u]) { const o = u ? SIDE : DOOR, [a, b] = u < 0 ? [-8.62, -3] : u ? [3, 8.62] : [-3, 3]; f.wall(a, b, foot, cut, [{ u, half: o.half, y0: SILL, spring: o.top, rise: 0 }], 2, { depth: o.deep, reveal: 'stone', back: paint }); }
  f.wall(-8.62, 8.62, cut, 17.1, [-SIDE.u, 0, SIDE.u].map((u) => { const o = u ? LESSER : LIGHT; return { u, half: o.half, y0: o.y0, spring: o.top, rise: 0 }; }), 2, { depth: DEEP, reveal: 'stone', back: 'glass' });
}

/** The front of the lower order as the church itself draws it: near by only the wall, for novaOrder stands before it; farther off all of it with fewer edges. */
export function novaLower(kit: Kit, detail: Detail, foot: number, year: number) {
  const f = facade(kit, 0, WALL, 0, 1), keep = kit.material; wall(kit, f, foot, detail, doorPaint(year)); kit.material = 'stone';
  if (detail === 2) { run(kit, [[-CORNER, -1.6], [-CORNER, PIER - 0.1], [CORNER, PIER - 0.1], [CORNER, -1.6]], [[-0.3, 17.2], [OUT, 17.5], [OUT, TOP]]); kit.quad(v3(-CORNER - OUT, TOP, -1.6), v3(CORNER + OUT, TOP, -1.6), v3(CORNER + OUT, TOP, PIER + OUT - 0.1), v3(-CORNER - OUT, TOP, PIER + OUT - 0.1), UP); kit.material = keep; return; }
  if (detail) {
    // the same masses with one edge for each moulding; the strips go with their pilasters
    const posts: readonly P2[][] = [[[-CORNER, -1.6], [-CORNER, PIER], [-11.97, PIER], [-11.97, WALL]], [[-8.1, WALL], [-8.1, PIER], [-6.95, PIER], [-6.95, WALL]], [[-3.42, WALL], [-3.42, PIER], [-2.25, PIER], [-2.25, WALL]]];
    for (const post of posts) for (const line of [post, mirrored(post)]) run(kit, line, [[0.34, foot], [0.3, 2.7], [0, 2.95], [0, 3.98], [0.24, 4.3], [0, 4.4], [0, 15.3], [0.2, 15.6], [0, 15.66], [0, 17.2]]);
    run(kit, whole(LEDGE.slice(0, 2)), [[-0.45, 17.15], [0.16, 17.3], [OUT, 17.6], [OUT, TOP]]); lid(kit, whole(LEDGE.slice(0, 2)), OUT, TOP, -0.1); returns(kit, [[0.34, foot], [0.3, 2.7]], [[0.16, 17.3], [OUT, TOP]]);
    f.panel(-11.97, 11.97, 10.42, 10.64, 0.12); // (the string course, behind the pilasters)
  }
  kit.material = keep;
}
/** The pilasters on their pedestals, the string course between them, the entablature with the teeth of its cornice: near at hand, a mesh of its own. */
export function novaOrders(kit: Kit, foot: number) {
  const f = facade(kit, 0, WALL, 0, 1), feet = SLABS.flatMap((line) => [line, mirrored(line)]); kit.material = 'stone';
  // the plinth and the cap of a pedestal run straight before its strips, the block between them breaks back with them
  for (const line of feet) { run(kit, line, PLINTH(foot)); lid(kit, line, 0, 3, WALL); run(kit, line, CAP); lid(kit, line, 0.19, 4.36, 0); const u0 = line[1][0], u1 = line[2][0]; kit.quad(v3(u0, 3.98, WALL), v3(u1, 3.98, WALL), v3(u1, 3.98, PIER), v3(u0, 3.98, PIER), DOWN); }
  for (const line of DIES) for (const l of [line, mirrored(line)]) run(kit, l, [[0, 3], [0, 3.98]]);
  for (const group of [A, C, D]) for (const line of [group, mirrored(group)]) { run(kit, line, BASE); run(kit, line, CAPITAL); }
  for (const [a, b, q] of SHAFTS) for (const s of [-1, 1]) {
    const [u0, u1] = s < 0 ? [a, b] : [-b, -a], z = (q ? STRIP : PIER) - WALL, [l, r] = q ? (q * -s > 0 ? [0, 0.15] : [0.15, 0]) : [0.12, 0.12];
    sunk(f, u0, u1, 4.52, 14.97, z, [l, r, 0.14], 0.035);
  }
  // the flanks: of the pilasters over the strips, of the strips over the wall, of the corner along the side of the church
  for (const group of [A, C, D]) for (const line of [group, mirrored(group)]) for (let i = 0; i + 1 < line.length; i++) if (line[i][0] === line[i + 1][0]) run(kit, [line[i], line[i + 1]], [[0, 4.52], [0, 14.97]]);
  for (const s of [-1, 1]) f.panel(Math.min(s * 13.67, s * 13.14), Math.max(s * 13.67, s * 13.14), 4.52, 15.64, STRIP - WALL);
  // the string course dies on the flanks of the pilasters
  const bays: readonly P2[][] = [[[-13.67, STRIP], [-13.14, STRIP]], [[-11.97, STRIP], [-11.46, STRIP], [-11.46, WALL], [-8.62, WALL], [-8.62, STRIP], [-8.1, STRIP]], [[-6.95, STRIP], [-6.44, STRIP], [-6.44, WALL], [-4, WALL], [-4, STRIP], [-3.42, STRIP]]];
  for (const bay of bays) for (const line of [bay, mirrored(bay)]) run(kit, line, STRING);
  run(kit, [[-2.25, STRIP], [-1.76, STRIP], [-1.76, WALL], [1.76, WALL], [1.76, STRIP], [2.25, STRIP]], STRING);
  run(kit, whole(A, C, D), ARCHITRAVE); run(kit, toothed, CORNICE); lid(kit, toothed, OUT, TOP, -0.1); returns(kit, PLINTH(foot), CAP, BASE, CAPITAL, CORNICE); teeth(kit, toothed);
}

// ---- near at hand: what stands before the wall ----
/** A moulded shelf on the wall with its ends. */
const shelf = (kit: Kit, u: number, half: number, prof: readonly P2[]) => run(kit, [[u - half, WALL - 0.02], [u - half, WALL + 0.02], [u + half, WALL + 0.02], [u + half, WALL - 0.02]], prof);
/** Mouldings under a broken line: RAKE along it. They die on the cornice at the height `floor`; an end above it is cut upright. */
function rake(f: Facade, u: number, line: readonly P2[], prof: readonly P2[], smooth: boolean, floor: number) {
  const { kit } = f, k = line.length, n = line.slice(1).map(([b, y], i): P2 => { const [a, x] = line[i], l = Math.hypot(b - a, y - x); return [(y - x) / l, -(b - a) / l]; });
  const m = line.map((_, i): P2 => { if (!i || i === k - 1) { const q = n[i ? k - 2 : 0]; return [0, 1 / q[1]]; } const [a, b] = [n[i - 1], n[i]], q = 1 / (1 + a[0] * b[0] + a[1] * b[1]); return [(a[0] + b[0]) * q, (a[1] + b[1]) * q]; });
  const lines = prof.map(([h, d]) => {
    const on = line.map(([x, y], i): P2 => [x + m[i][0] * h, y + m[i][1] * h]), a = on.findIndex(([, y]) => y >= floor), b = on.findLastIndex(([, y]) => y >= floor);
    const meet = ([x0, y0]: P2, [x1, y1]: P2): P2 => [x0 + (x1 - x0) * (floor - y0) / (y1 - y0), floor], first = a > 0 ? meet(on[a - 1], on[a]) : on[0], last = b < k - 1 ? meet(on[b + 1], on[b]) : on[k - 1];
    return on.map((q, i) => { const [x, y] = i < a ? first : i > b ? last : q; return f.at(u + x, y, d); });
  });
  for (let j = 0; j + 1 < prof.length; j++) {
    const out = (i: number) => f.out.clone().multiplyScalar(prof[j + 1][0] - prof[j][0]).addScaledVector(v3(-n[i][0], -n[i][1], 0), prof[j + 1][1] - prof[j][1]);
    if (smooth) net(f, [lines[j], lines[j + 1]], out(k >> 1)); else for (let i = 0; i + 1 < k; i++) kit.quad(lines[j][i], lines[j][i + 1], lines[j + 1][i + 1], lines[j + 1][i], out(i));
  }
  for (const [i, s] of [[0, -1], [k - 1, 1]] as const) if (line[i][1] > floor + 0.05) for (let j = 0; j + 1 < prof.length; j++) { const [a, b] = [lines[j][i], lines[j + 1][i]]; if (Math.abs(a.y - b.y) > 1e-4) kit.quad(a, b, v3(b.x, b.y, WALL), v3(a.x, a.y, WALL), v3(s, 0, 0)); }
}
/** One leaf of a door: its raised fields. */
function fields(f: Facade, u0: number, u1: number, rows: readonly P2[], d: number) {
  const { kit } = f, b = 0.1, h = 0.06;
  for (const [y0, y1] of rows) {
    const at = (x: number, y: number, k: number) => f.at(x, y, d + k * h), o = [[u0, y0], [u1, y0], [u1, y1], [u0, y1]] as const, c = [[u0 + b, y0 + b], [u1 - b, y0 + b], [u1 - b, y1 - b], [u0 + b, y1 - b]] as const;
    f.panel(u0 + b, u1 - b, y0 + b, y1 - b, d + h);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, t = [[0, -1], [1, 0], [0, 1], [-1, 0]][i]; kit.quad(at(...o[i], 0), at(...o[j], 0), at(...c[j], 1), at(...c[i], 1), v3(t[0], t[1], 1)); }
  }
}
/** A sash of white bars in a window: a mullion, a transom, the lights either side of it. */
function sash(f: Facade, u: number, half: number, y0: number, y1: number, post: number, cols: number, rows: readonly number[], transom?: P2) {
  const d = -DEEP + 0.06, thin = 0.016, { kit } = f; kit.material = 'white';
  f.block(u - post, u + post, y0, y1, -DEEP, d + 0.03); if (transom) for (const s of [-1, 1]) f.block(Math.min(u + s * post, u + s * half), Math.max(u + s * post, u + s * half), transom[0], transom[1], -DEEP, d + 0.03);
  for (const s of [-1, 1]) f.panel(Math.min(u + s * half, u + s * (half - 0.07)), Math.max(u + s * half, u + s * (half - 0.07)), y0, y1, d + 0.01); // the outer stiles
  for (const s of [-1, 1]) for (let i = 1; i < cols; i++) { const x = u + s * (post + (half - 0.07 - post) * i / cols); f.panel(x - thin, x + thin, y0, y1, d); }
  for (const y of rows) for (const s of [-1, 1]) f.panel(Math.min(u + s * post, u + s * half), Math.max(u + s * post, u + s * half), y - thin, y + thin, d);
}
/** The two leaves of a door with their raised fields. */
function leaves(f: Facade, u: number, { top, deep }: { top: number; deep: number }, a: number, b: number, rows: readonly P2[], paint: string) {
  f.kit.material = paint; for (const s of [-1, 1]) fields(f, s < 0 ? u - b : u + a, s < 0 ? u - a : u + b, rows, -deep); f.block(u - 0.03, u + 0.03, SILL, top, -deep, -deep + 0.035);
}
/** A flat frame round an opening. */
const frame = (f: Facade, u: number, half: number, wide: number, y0: number, y1: number, top: number, d: number) => { f.block(u - wide, u - half, y0, top, 0, d); f.block(u + half, u + wide, y0, top, 0, d); f.panel(u - half, u + half, y1, top, d); f.kit.quad(f.at(u - half, y1, 0), f.at(u + half, y1, 0), f.at(u + half, y1, d), f.at(u - half, y1, d), DOWN); f.kit.quad(f.at(u - half, top, 0), f.at(u + half, top, 0), f.at(u + half, top, d), f.at(u - half, top, d), UP); };

/** The middle door: its frame and frieze, a cornice and the gable on it. */
function greatDoor(kit: Kit, f: Facade, paint: string) {
  const { half, top } = DOOR; kit.material = 'stone';
  frame(f, 0, half, 1.66, SILL, top, 7.46, 0.08); frame(f, 0, 1.62, 1.72, SILL, 7.42, 7.52, 0.12);
  f.block(-1.7, 1.7, 7.52, 7.87, 0, 0.06);
  shelf(kit, 0, 1.7, [[0.06, 7.87], [0.09, 7.9], [0.09, 7.93], [0.12, 8.01], [0.2, 8.09], [0.2, 8.13], [0.42, 8.14], [0.42, 8.38], [0.46, 8.42], [0.49, 8.46], [0.49, 8.58]]);
  const a: P2[] = [[-2.36, 8.68], [0, 9.82], [2.36, 8.68]]; rake(f, 0, a, RAKE.map(([h, d]): P2 => [h, d > 0.3 ? d + 0.15 : d]), false, 8.58);
  kit.quad(v3(-2.19, 8.58, WALL), v3(2.19, 8.58, WALL), v3(2.19, 8.58, WALL + 0.49), v3(-2.19, 8.58, WALL + 0.49), UP);
  kit.quad(v3(-2.36, 8.58, WALL), v3(2.36, 8.58, WALL), v3(2.36, 8.58, WALL + 0.65), v3(-2.36, 8.58, WALL + 0.65), DOWN);
  kit.tri(f.at(-1.75, 8.58, 0.1), f.at(1.75, 8.58, 0.1), f.at(0, 9.45, 0.1), f.out); // the field
  rake(f, 0, [[-1.3, 8.61], [0, 9.25], [1.3, 8.61]], [[0, 0.1], [0.02, 0.14], [0.06, 0.14], [0.08, 0.1]], false, 8.58);
  leaves(f, 0, DOOR, 0.24, 1.12, [[2.83, 3.42], [3.65, 3.97], [4.27, 5.25], [5.5, 5.83], [6.33, 6.76]], paint); f.block(-half, half, 6.03, 6.24, -DOOR.deep, -DOOR.deep + 0.05);
}
/** A door of the side bays: a round cushion of a frieze, a cornice and a segment of a circle on it. */
function sideDoor(kit: Kit, f: Facade, u: number, paint: string) {
  const { half, top } = SIDE; kit.material = 'stone';
  frame(f, u, half, 1.18, SILL, top, 5.97, 0.07);
  shelf(kit, u, 1.1, [[0.05, 5.97], [0.05, 6.01], [0.1, 6.03], [0.1, 6.1], [0.05, 6.12], [0.1, 6.15], [0.15, 6.21], [0.16, 6.26], [0.14, 6.32], [0.09, 6.37], [0.05, 6.39], [0.1, 6.42], [0.1, 6.47], [0.18, 6.53], [0.34, 6.54], [0.34, 6.68], [0.41, 6.74], [0.41, 6.82]]);
  const r = 1.844, y = 7.7 - r, a1 = Math.acos((6.87 - y) / r), n = 14, arc = Array.from({ length: n + 1 }, (_, i): P2 => { const a = a1 * (i / n * 2 - 1); return [Math.sin(a) * r, y + Math.cos(a) * r]; });
  rake(f, u, arc, RAKE.map(([h, d]): P2 => [h * 1.25, d * 0.85]), true, 6.82);
  kit.quad(v3(u - 1.53, 6.82, WALL), v3(u + 1.53, 6.82, WALL), v3(u + 1.53, 6.82, WALL + 0.42), v3(u - 1.53, 6.82, WALL + 0.42), UP);
  kit.fan(arc.map(([x, h]) => f.at(u + x * 0.76, Math.max(6.82, h - 0.44), 0.06)), f.out);
  leaves(f, u, SIDE, 0.19, 0.67, [[2.78, 3.2], [3.43, 3.67], [3.88, 4.4], [4.6, 4.86], [5.1, 5.42]], paint);
}
/** The steps from the platform to a door, between the plinths and before them. */
function steps(kit: Kit, u: number, half: number, base: number) {
  const f = facade(kit, 0, 0, 0, 1), n = 4, rise = 0.2; kit.material = 'stone';
  for (let i = 0; i < n; i++) { const y = SILL - i * rise, last = i === n - 1, w = half + (last ? 0.55 : 0.1), z = WALL + 0.24 + i * 0.25; f.block(u - w, u + w, last ? base - 0.1 : y - rise, y, i ? z - 0.25 : WALL - 0.4, z); }
}
/** The middle window: its frame under a cornice, a balustrade in its foot. */
function greatLight(kit: Kit, f: Facade) {
  const { half, y0, top } = LIGHT; kit.material = 'stone';
  frame(f, 0, half, 1.44, 10.96, top, 14.7, 0.05); f.block(-1.62, 1.62, 10.66, 10.96, 0, 0.1);
  shelf(kit, 0, 1.5, [[0.03, 14.7], [0.07, 14.73], [0.07, 14.78], [0.14, 14.82], [0.24, 14.84], [0.24, 14.95], [0.3, 15.01], [0.3, 15.07], [0, 15.1]]);
  f.block(-half, half, 11.62, 11.83, -DEEP, 0.06); f.panel(-half, half, y0, 11.62, -DEEP + 0.02);
  const turn: [number, number][] = [[0.1, y0], [0.1, 11.05], [0.055, 11.09], [0.055, 11.12], [0.1, 11.2], [0.115, 11.27], [0.09, 11.37], [0.055, 11.46], [0.055, 11.5], [0.085, 11.53], [0.085, 11.57], [0.1, 11.62]];
  for (let i = -3; i <= 3; i++) turned(kit, Math.max(-half + 0.01, Math.min(half - 0.01, i * 0.333)), WALL - 0.03, turn, 8);
  sash(f, 0, half, 11.83, top, 0.08, 3, [12.17, 12.55, 12.92, 13.9], [13.3, 13.47]);
}
/** The carved apron hung under a side window: a tablet that swells to a lip at its foot, a scroll curling over a hollow at either shoulder, a drop under each end of the sill. */
function apron(f: Facade, u: number) {
  const own = facade(f.kit, u, WALL, 0, 1);
  // [height, half width, out at the middle, out at the edge]
  const rows: readonly (readonly [number, number, number, number])[] = [[11.42, 0.4, 0.07, 0.06], [11.3, 0.37, 0.065, 0.06], [11.16, 0.33, 0.07, 0.06], [11.04, 0.305, 0.085, 0.065], [10.94, 0.29, 0.11, 0.075], [10.86, 0.27, 0.145, 0.085], [10.81, 0.24, 0.165, 0.09], [10.76, 0.2, 0.15, 0.075], [10.72, 0.13, 0.08, 0.04], [10.71, 0.1, 0, 0]];
  const cut = [-1, -1, -0.86, -0.5, 0, 0.5, 0.86, 1, 1];
  net(own, rows.map(([y, w, a, b]) => cut.map((t, i) => own.at(w * t, y + (y < 10.8 ? 0.05 * t ** 4 : 0), i === 0 || i === 8 ? 0 : a + (b - a) * t * t))), f.out);
  disc(own, 0, 10.98, 0.04, 0.08, 0.135, 8);
  for (const s of [-1, 1]) {
    // the scroll: out of the tablet, over the hollow and round under its end
    const path: (readonly [number, number, number, number, number])[] = ([[0.12, 11.09, 0.07, 0.02], [0.19, 11.21, 0.085, 0.045], [0.3, 11.305, 0.095, 0.058], [0.41, 11.325, 0.1, 0.062], [0.5, 11.27, 0.1, 0.054], [0.54, 11.17, 0.1, 0.045], [0.535, 11.07, 0.095, 0.034], [0.48, 11.02, 0.09, 0.022]] as const).map(([a, y, d, r]) => [s * a, y, d, r, 0.022 + r * 0.7]);
    limb(own, path, 8); own.block(Math.min(s * 0.3, s * 0.53), Math.max(s * 0.3, s * 0.53), 11.3, 11.42, 0, 0.06);
    // the drop under the end of the sill
    turned(f.kit, u + s * 0.71, WALL + 0.05, [[0, 10.72], [0.036, 10.75], [0.036, 10.79], [0.018, 10.83], [0.05, 10.9], [0.075, 10.98], [0.066, 11.05], [0.04, 11.11], [0.055, 11.17], [0.055, 11.22]], 9);
  }
}
/** A side window: its frame, a gable broken for an oval, the apron. */
function lesserLight(kit: Kit, f: Facade, u: number) {
  const { half, y0, top } = LESSER; kit.material = 'stone';
  frame(f, u, half, 0.8, 11.22, top, 13.93, 0.07); f.block(u - half, u + half, 11.42, y0, 0, 0.07);
  shelf(kit, u, 0.86, [[0.05, 13.85], [0.1, 13.89], [0.1, 13.92], [0.2, 13.94], [0.26, 13.95], [0.26, 14.04], [0.3, 14.07], [0.3, 14.09]]);
  kit.quad(v3(u - 1.1, 14.09, WALL), v3(u + 1.1, 14.09, WALL), v3(u + 1.1, 14.09, WALL + 0.3), v3(u - 1.1, 14.09, WALL + 0.3), UP);
  const prof = RAKE.map(([h, d]): P2 => [h * 0.5, d * 0.66]);
  for (const s of [-1, 1]) { const line: P2[] = [[s * 1.13, 14.1], [s * 0.3, 14.61]]; rake(f, u, s < 0 ? line : line.reverse(), prof, false, 14.09); }
  f.fill({ u, half: 0.62, y0: 14.09, spring: 14.09, rise: 0.36 }, 0.04, 2);
  kit.material = 'carvedNova';
  ovalRing(f, u, 14.34, [[0.13, 0.17, 0.02], [0.13, 0.17, 0.13], [0.11, 0.15, 0.17], [0.085, 0.115, 0.14], [0.085, 0.115, 0.1]], 20);
  net(f, [[1, 0.1], [0.8, 0.14], [0.45, 0.165], [0, 0.17]].map(([q, d]) => Array.from({ length: 17 }, (_, i) => f.at(u + Math.cos(i / 16 * Math.PI * 2) * 0.085 * q, 14.34 + Math.sin(i / 16 * Math.PI * 2) * 0.115 * q, d))), f.out);
  for (const s of [-1, 1]) limb(f, [[u + s * 0.1, 14.17, 0.08, 0.02, 0.03], [u + s * 0.145, 14.32, 0.1, 0.026, 0.035], [u + s * 0.18, 14.46, 0.11, 0.028, 0.035], [u + s * 0.25, 14.56, 0.12, 0.028, 0.035], [u + s * 0.3, 14.56, 0.12, 0.02, 0.025]], 6); // the horn rising from either side of it
  apron(f, u); kit.material = 'stone';
  sash(f, u, half, y0, top, 0.045, 2, [1, 2, 3, 4, 5].map((i) => y0 + i * 0.31));
}
/** The teeth of the cornice, one each 20 cm. */
function teeth(kit: Kit, line: readonly P2[]) {
  const a = 17.28, b = 17.41, d0 = 0.15, d1 = 0.25;
  for (let i = 0; i + 1 < line.length; i++) {
    const [[u0, z0], [u1, z1]] = [line[i], line[i + 1]], l = Math.hypot(u1 - u0, z1 - z0); if (l < 0.3) continue;
    const g = facade(kit, (u0 + u1) / 2, (z0 + z1) / 2, -(z1 - z0) / l, (u1 - u0) / l), n = Math.round(l / 0.2);
    for (let k = 0; k < n; k++) { const u = -l / 2 + (k + 0.5) * l / n; g.block(u - 0.055, u + 0.055, a, b, d0, d1, false); }
  }
}
/** What the near mesh adds to the lower order: the doors, the windows, the niches, the steps from the platform at `base`. */
export function novaDressing(kit: Kit, base: number, year: number) {
  const f = facade(kit, 0, WALL, 0, 1);
  greatDoor(kit, f, doorPaint(year)); greatLight(kit, f); steps(kit, 0, DOOR.half, base);
  for (const s of [-1, 1]) { sideDoor(kit, f, s * SIDE.u, doorPaint(year)); lesserLight(kit, f, s * SIDE.u); steps(kit, s * SIDE.u, SIDE.half, base); kit.material = 'stone'; novaNiches(f, s, 0); }
}
