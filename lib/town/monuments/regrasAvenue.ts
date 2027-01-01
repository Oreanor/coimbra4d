import type { Builder, Detail } from '../build.ts';
import type { P, Street } from '../city.ts';
import { drape } from '../draped.ts';
import type { GroundCut } from '../groundCut.ts';
import { liftOf } from '../paving.ts';
import { streetGrade } from '../streetGrade.ts';
import { pathOf } from '../walls.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { v3, type MeshKit } from './modernParts.ts';
import { conifer, sapling, shrub } from './youngPlants.ts';

// Avenida João das Regras between the bridge of 1954 and the works of about 1963, ticket 1207: the lawn between the avenue and the street before the houses, the white parapet over the low
// gardens with its groups of openings, the terrace on a battered wall, tall masts, a bollard on the point of the lawn and the painted lines.
// The kerbs are off the town plan of 1960 (Gonçalves 2010, fig. 32). The rest is measured off the postcard delcampe-795994697 (1957), taken from a window of the house at the end of the terrace:
// its camera was worked out from those kerbs and the tower of the University, good to 1 m near the terrace and to 2-3 m at the far bend. More views: coimbra-70, delcampe-801906623 and 542631131.
// A guess: the parapet past the bend, which keeps its step as far as the bridge, and how the wall goes down behind it. The wires of the trolleybus are left out; the fruit trees beyond are in data/greens.json.
// Dossier: sites/coimbra-timeline/dossiers/year-1960/roads.md. All in the town's metres.

/** The avenue as in data/streets.json, from the bridge to the west. */
export const AVENUE: Pick<Street, 'id' | 'kind' | 'width' | 'line'> = { id: 'avenida-joao-das-regras-1960', kind: 'street', width: 18.5, line: [[-463.7, 420.3], [-482.9, 445.8], [-498, 468.3], [-511.8, 487.9], [-518.5, 497.6], [-525.6, 506.8], [-541.3, 524.6], [-557.5, 541.8], [-574.8, 558.1], [-592.3, 574.3], [-610.8, 588.7], [-620.4, 596.1], [-629.8, 602.8], [-639.6, 608.5], [-650.2, 613.7], [-671.8, 624.1], [-693.4, 634], [-715.3, 643], [-726.4, 646.9], [-737.7, 650.4], [-746, 653.3], [-777.4, 653.3]] };
/** The parapets, by the middle of them: before the terrace, round the terrace, and on to the bridge. */
export const TERRACE: P[] = [[-683.4, 639.8], [-665.2, 631.4], [-643.5, 620.9]];
export const ROUND: P[] = [[-635.25, 616.7], [-632.4, 619.4], [-632, 621], [-632.9, 622.8], [-635.3, 624.7], [-638.9, 627], [-649, 632.6], [-678.4, 647.2]];
export const BEND: P[] = [[-635.25, 616.7], [-626.85, 612], [-621.45, 608.4], [-611.45, 601], [-587.45, 582.4], [-569.35, 565.85], [-551.65, 549.25], [-534.85, 531.45], [-518.65, 513.15], [-510.95, 503.1], [-490.2, 473.45], [-478.9, 456.75]];
/** Openings in the parapet, m: how long and how far apart, how many to a group, and from group to group. */
export const OPENING = { long: 0.55, step: 0.88, group: 6, from: 9.9, low: 0.14, top: 0.58 }, HIGH = 0.7;
/** Where the first opening of each parapet begins, m along it. */
const FIRST = [3.9, 4.6, 10.3] as const;
/** The lawn: inside the pavements round it, which belong to the two streets. */
export const LAWN: P[] = [[-634.4, 593.6], [-627.1, 587], [-606.7, 568], [-571.3, 535.6], [-554.3, 518.5], [-541.9, 504.3], [-539.2, 500.6], [-535.9, 496.7], [-535, 490.2], [-536, 480.4], [-539.2, 474.9], [-571.1, 417.3], [-572, 413], [-571.3, 409.5], [-549.5, 397.1], [-539, 397.1], [-506, 438.3], [-503.2, 447], [-506, 456.6], [-530.2, 486], [-532.2, 493.5], [-533.5, 501.8], [-534.5, 504], [-548.9, 519.3], [-573.7, 545.1], [-582.2, 553.3], [-596.9, 566.5], [-603.1, 571.4], [-622.5, 585.1], [-630.5, 590.5]];
/** What was planted on it: little conifers, thin trees and saplings, shrubs, off the postcard delcampe-542631131 (Loty 104), its camera worked out from seven masts and the tower of the University; good to 1 m near by and 3 m at the path.
 * The kinds are guesses. Further on towards the bridge there were more, too small there to be counted. */
export const YOUNG = {
  conifers: [[-602.2, 570.0, 0.6], [-600.0, 563.9, 0.5], [-592.3, 560.4, 0.45], [-582.6, 551.7, 0.38]],
  saplings: [[-606.6, 571.5, 1.45, 0.3, 0.3], [-592.4, 560.0, 0.75, 0.1, 0.28], [-593.4, 557.7, 0.7, 0.1, 0.25], [-593.4, 562.3, 3.3, 1.9, 0.5], [-588.3, 557.6, 3.2, 1.8, 0.45], [-583.4, 553.5, 1.5, 0.2, 0.35], [-583.4, 549.3, 3.4, 1.7, 0.55], [-575.9, 545.4, 2.3, 0.9, 0.4]],
  shrubs: [[-605.0, 571.1, 0.45, 0.15], [-597.7, 566.6, 0.35, 0.3]],
} as const;
/** The street before the houses, as in data/streets.json, and their fronts (lib/town/regras1960.ts): the pavement runs up to the walls, and on along the yard of the last low house. */
const RUA: Pick<Street, 'id' | 'kind' | 'width' | 'line'> = { id: 'rua-joao-das-regras-1960', kind: 'street', width: 10, line: [[-704.3, 638.7], [-682.6, 625], [-672.5, 617.3], [-662.7, 610.1], [-653.4, 602.4], [-644.2, 594.8], [-634.9, 587.2], [-616.9, 571.1], [-599.3, 554.8], [-581.7, 538.5], [-564.4, 521.6], [-548.6, 504.2], [-542.2, 497], [-540.6, 489.5], [-543.7, 478.5], [-575.9, 420.4], [-577.3, 412.5], [-574.5, 405.3], [-551.5, 392.3], [-540, 389]] };
export const FRONTS: P[] = [[-677.1, 614.5], [-664.3, 604.1], [-661.6, 601.8], [-646.1, 588.5], [-631, 574.9], [-622.4, 567.6], [-613.7, 560.3], [-605, 552.5], [-600, 547], [-586.8, 534.7], [-576.8, 525.6], [-566.03, 516.36], [-558.88, 507.43]];
/** The wall of that yard with its iron gate, off the postcard delcampe-542631131: how far along it the gate begins and ends, and how high the wall is, m. */
export const YARD = { from: FRONTS[10], to: FRONTS[11], gate: [2.7, 7.5], high: 2.25 } as const;
/** Two narrow paths of slabs across it. */
const PATHS: [P, P][] = [[[-620, 580.6], [-613.5, 578.3]], [[-566, 530.8], [-567.5, 538.4]]];
/** The masts, 11 m high: on the lawn's pavement and by the parapet, each 1.2 m from the kerb. */
export const MASTS: P[] = (() => {
  const way = pathOf(AVENUE.line), out: P[] = [];
  for (const [side, from, to] of [[-1, 82.2, 290], [1, 85.5, 260]] as const) for (let s = from; s < to; s += 34.4) { const p = way.spot(s); out.push([p.x + p.nx * 7.05 * side, p.z + p.nz * 7.05 * side]); }
  return out;
})();
export const BOLLARD: P = [-643.6, 601.2];
/** The gardens under the wall, and where the land is left out between the wall and them: the coarse mesh of the land would make a slope of it. */
export const LOW = 18.46, CUT = 34, BATTER = 0.25;
const shifted = (line: readonly P[], u: number): P[] => { const p = pathOf([...line]), at = (s: number): P => { const q = p.spot(s); return [q.x + q.nx * u, q.z + q.nz * u]; }; let s = 0; return line.map((a, i) => { if (i) s += Math.hypot(a[0] - line[i - 1][0], a[1] - line[i - 1][1]); return at(Math.min(s, p.length)); }); };
/** Which hand of a line the gardens are on, seen along it: 1 or -1. */
const handOf = (line: readonly P[]) => { const p = pathOf([...line]), q = p.spot(p.length * 0.6); return Math.hypot(q.x + q.nx * 9 + 560, q.z + q.nz * 9 - 640) < Math.hypot(q.x - q.nx * 9 + 560, q.z - q.nz * 9 - 640) ? 1 : -1; };
export const regrasCuts: GroundCut[] = (() => {
  const out: GroundCut[] = [], add = (ring: [P, P, P, P]) => out.push({ from: 1954, to: 1963, above: LOW + 0.06, ring });
  const edge = (line: readonly P[], from: number, to: number, deep: number) => { const h = handOf(line), near = shifted(line, 0.05 * h), far = shifted(line, deep * h); add([near[from], near[to], far[to], far[from]]); };
  edge(BEND, 9, 11, CUT); edge(BEND, 5, 9, CUT); edge(BEND, 1, 5, CUT); add([ROUND[4], ROUND[7], [-662, 660.5], shifted(ROUND, (CUT - 6) * handOf(ROUND))[4]]);
  add([ROUND[1], BEND[1], shifted(BEND, CUT * handOf(BEND))[1], [-617.5, 649]]); add([ROUND[1], [-617.5, 649], shifted(ROUND, (CUT - 6) * handOf(ROUND))[4], ROUND[4]]);
  return out;
})();

type Y = (x: number, z: number) => number;
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

/** A white wall along a line, with groups of openings under its coping. */
function parapet(kit: MeshKit, line: readonly P[], first: number, own: (p: P) => P, y: Y, detail: Detail) {
  const way = pathOf([...line]), { long, step, group, from, low, top } = OPENING, T = 0.15, C = 0.22, L = way.length, cuts: [number, number, boolean][] = []; let s0 = 0;
  const v = (s: number, u: number, h: number) => { const p = way.spot(Math.max(0, Math.min(L, s))), [x, z] = own([p.x + p.nx * u, p.z + p.nz * u]); return v3(x, y(...own([p.x, p.z])) + h, z); }, n = (s: number, k: number) => { const p = way.spot(s); return v3(p.nx * k, 0, p.nz * k); }, t = (s: number, k: number) => { const p = way.spot(s); return v3(p.tx * k, 0, p.tz * k); };
  const solid = (a: number, b: number) => { for (let s = a, m = Math.max(1, Math.ceil((b - a) / (detail ? 5 : 1.6))), i = 0; i < m; i++, s += (b - a) / m) cuts.push([s, s + (b - a) / m, false]); };
  if (!detail) for (let g = first; g + step * (group - 1) + long < L - 0.5; g += from) for (let i = 0; i < group; i++) { const a = g + i * step; solid(s0, a); cuts.push([a, a + long, true]); s0 = a + long; }
  solid(s0, L);
  kit.material = 'white';
  for (const [a, b, open] of cuts) {
    for (const k of [1, -1]) {
      const wall = (h0: number, h1: number) => kit.quad(v(a, T * k, h0), v(b, T * k, h0), v(b, T * k, h1), v(a, T * k, h1), n((a + b) / 2, k));
      if (open) { wall(-0.4, low); } else wall(-0.4, top);
      kit.quad(v(a, C * k, top), v(b, C * k, top), v(b, C * k, HIGH), v(a, C * k, HIGH), n((a + b) / 2, k)); if (!detail && !open) kit.quad(v(a, T * k, top), v(b, T * k, top), v(b, C * k, top), v(a, C * k, top), DOWN);
    }
    kit.quad(v(a, -C, HIGH), v(b, -C, HIGH), v(b, C, HIGH), v(a, C, HIGH), UP);
    if (!open) continue;
    kit.quad(v(a, -T, low), v(b, -T, low), v(b, T, low), v(a, T, low), UP); kit.quad(v(a, -C, top), v(b, -C, top), v(b, C, top), v(a, C, top), DOWN);
    kit.quad(v(a, -T, low), v(a, T, low), v(a, T, top), v(a, -T, top), t(a, 1)); kit.quad(v(b, -T, low), v(b, T, low), v(b, T, top), v(b, -T, top), t(b, -1));
  }
  for (const [s, k] of [[0, -1], [L, 1]] as const) kit.quad(v(s, -C, -0.4), v(s, C, -0.4), v(s, C, HIGH), v(s, -C, HIGH), t(s, k));
}

/** The wall that holds the street up over the gardens: rough stone, leaning back. */
function retaining(kit: MeshKit, line: readonly P[], own: (p: P) => P, y: Y, floor: number, detail: Detail) {
  const way = pathOf([...line]), h = handOf(line), m = Math.ceil(way.length / [3, 6, 12][detail]), low = LOW - floor - 0.5, at = (s: number, down: number) => { const p = way.spot(s), [x0, z0] = own([p.x, p.z]), top = y(x0, z0) - 0.1, u = (0.08 + down * BATTER * (top - low)) * h; return v3(x0 + p.nx * u, top + (low - top) * down, z0 + p.nz * u); };
  kit.material = 'stoneOld';
  for (let i = 0; i < m; i++) { const [a, b] = [way.length * i / m, way.length * (i + 1) / m], p = way.spot((a + b) / 2); kit.quad(at(a, 1), at(b, 1), at(b, 0), at(a, 0), v3(p.nx * h, BATTER, p.nz * h)); }
}

const avenueRegras1954: Builder = (kit, it, ground, detail) => {
  const [X, Z] = it.at, F = it.floor ?? 22, own = ([x, z]: P): P => [x - X, z - Z], way = pathOf(AVENUE.line), lift = liftOf(AVENUE as Street, detail);
  // the asphalt: as the street is laid, level across (streetGrade.ts), and past its edges as high as there
  const grade = streetGrade(AVENUE as Street, (x, z) => ground(x - X, z - Z) + F, 5.85);
  const road: Y = (x, z) => { const { s } = way.nearest([x + X, z + Z]), p = way.spot(s), u = (x + X - p.x) * p.nx + (z + Z - p.z) * p.nz; return grade(s, Math.max(-9.5, Math.min(9.5, u))) + lift - F; };
  const high = [0.13, 0.13, 0.05][detail], walk: Y = (x, z) => road(x, z) + high, cell = [4, 8, 20][detail];

  // ---- the gardens, as far as the land is left out, and the earth at the two ends of that
  kit.material = 'lawn';
  for (const [i, { ring }] of regrasCuts.entries()) { const [a, b, c, d] = ring.map((p) => { const [x, z] = own(p); return v3(x, LOW - F - i * 0.003, z); }); kit.quad(a, b, c, d, UP); }
  const ends: [P, P, P][] = [[regrasCuts[0].ring[1], regrasCuts[0].ring[2], [0.6, 0.8]], [regrasCuts[3].ring[1], regrasCuts[3].ring[2], [0.9, -0.4]]];
  for (const [p, q, n] of ends) for (let i = 0; i < 12; i++) { const at = (t: number, up: boolean) => { const [x, z] = own([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); return v3(x, up ? Math.max(LOW - F, ground(x, z)) : LOW - F - 0.5, z); }; kit.quad(at(i / 12, false), at((i + 1) / 12, false), at((i + 1) / 12, true), at(i / 12, true), v3(n[0], 0, n[1])); }
  for (const line of [BEND, ROUND]) retaining(kit, line, own, walk, F, detail);

  // ---- the terrace: pale slabs, as high as the pavement, from the parapet of the street to its own
  const outer = ROUND.map(own), gap: P = own([-635.7, 616.5]);
  kit.material = detail === 2 ? 'concrete' : 'marble'; drape(kit, [...shifted(TERRACE, -0.35 * handOf(TERRACE)).map(own), gap, ...outer.slice(1)], (x, z) => walk(x, z) - 0.01, cell, X, Z);
  for (const [i, line] of [TERRACE, ROUND, BEND].entries()) parapet(kit, line, FIRST[i], own, walk, detail);

  // ---- the lawn
  const turf: Y = (x, z) => Math.max(ground(x, z) + lift, Math.abs(way.nearest([x + X, z + Z]).away) < 14 ? road(x, z) : -99) + 0.165;
  const lawn = LAWN.map(own); kit.material = 'lawn'; drape(kit, lawn, turf, cell, X, Z);
  if (detail === 2) return;
  const strip = (a: P, b: P, wide: number, up: Y, step = 2) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / step)), d = [-(b[1] - a[1]) / l * wide / 2, (b[0] - a[0]) / l * wide / 2], on = (t: number, k: number) => { const [x, z] = own([a[0] + (b[0] - a[0]) * t + d[0] * k, a[1] + (b[1] - a[1]) * t + d[1] * k]); return v3(x, up(x, z), z); };
    for (let i = 0; i < n; i++) kit.quad(on(i / n, -1), on((i + 1) / n, -1), on((i + 1) / n, 1), on(i / n, 1), UP);
  };
  // ---- the pavement before the houses, from the edge of the street's own to their walls
  const rua = pathOf(RUA.line), slope = streetGrade(RUA as Street, (x, z) => ground(x - X, z - Z) + F, 3.6), lift2 = liftOf(RUA as Street, detail);
  const foot = (x: number, z: number) => { const { s } = rua.nearest([x, z]), p = rua.spot(s), u = (x - p.x) * p.nx + (z - p.z) * p.nz; return slope(s, Math.max(-5, Math.min(5, u))) + lift2 - F + high; };
  kit.material = 'marble';
  for (let k = 0; k + 1 < FRONTS.length; k++) {
    const [a, b] = [FRONTS[k], FRONTS[k + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (detail ? 6 : 2)));
    const pair = (i: number) => { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n, { s } = rua.nearest([x, z]), p = rua.spot(s), u = (x - p.x) * p.nx + (z - p.z) * p.nz, h = Math.sign(u), out = Math.min(Math.abs(u), 4.85) * h, at = (w: number) => { const q: P = [p.x + p.nx * w, p.z + p.nz * w], [lx, lz] = own(q); return v3(lx, foot(...q) + 0.012, lz); }; return [at(u + 0.12 * h), at(out)]; };
    for (let i = 0; i < n; i++) { const [p, q] = [pair(i), pair(i + 1)]; kit.quad(p[0], q[0], q[1], p[1], UP); }
  }
  // ---- the wall of the yard before the last low house and its gate
  {
    const { from: a, to: b, gate, high: tall } = YARD, l = Math.hypot(b[0] - a[0], b[1] - a[1]), t: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], on = (s: number, w: number): [number, number] => { const [x, z] = own([a[0] + t[0] * s + t[1] * w, a[1] + t[1] * s - t[0] * w]); return [x, z]; };
    const box = (s0: number, s1: number, y0: number, y1: number, wide: number) => { const at = (s: number) => foot(a[0] + t[0] * s, a[1] + t[1] * s), y = (at(s0) + at(s1)) / 2, ring = (h: number) => ([[s0, -wide], [s1, -wide], [s1, wide], [s0, wide]] as const).map(([s, w]) => { const [x, z] = on(s, w); return v3(x, y + h, z); }); kit.loft(ring(y0), ring(y1), [true, true]); };
    for (const [s0, s1] of [[0, gate[0]], [gate[1], l]]) { kit.material = 'limeCream'; box(s0, s1, -0.4, tall - 0.1, 0.12); kit.material = 'white'; box(s0, s1, tall - 0.1, tall, 0.17); }
    kit.material = 'stoneOld'; for (const s of [gate[0], gate[1]]) { box(s - 0.2, s + 0.2, -0.3, tall + 0.1, 0.21); box(s - 0.26, s + 0.26, tall + 0.1, tall + 0.22, 0.27); }
    kit.material = 'iron'; const [g0, g1] = [gate[0] + 0.24, gate[1] - 0.24], rods = detail ? 8 : 34;
    for (const h of [0.12, 1.0, 1.9]) box(g0, g1, h, h + 0.05, 0.02);
    for (let i = 0; i <= rods; i++) { const q = i / rods, s = g0 + (g1 - g0) * q; box(s - 0.014, s + 0.014, 0.12, 2.02 + 0.28 * Math.sin(Math.PI * q), 0.014); }
  }
  kit.material = 'marble'; for (const [a, b] of PATHS) strip(a, b, 0.5, (x, z) => road(x, z) + 0.18);

  for (const [u, v, tall] of YOUNG.conifers) { const [x, z] = own([u, v]); conifer(kit, x, turf(x, z), z, tall, detail); }
  for (const [u, v, tall, from, wide] of YOUNG.saplings) { const [x, z] = own([u, v]); sapling(kit, x, turf(x, z), z, tall, from, wide, detail); }
  for (const [u, v, tall, r] of YOUNG.shrubs) { const [x, z] = own([u, v]); shrub(kit, x, turf(x, z), z, tall, r, detail); }

  // ---- masts and bollard
  for (const p of MASTS) {
    const [x, z] = own(p), y = walk(x, z);
    kit.material = 'concrete'; turned(kit, x, z, detail ? [[0.17, y - 0.05], [0.1, y + 11]] : [[0.42, y - 0.05], [0.42, y + 0.16], [0.17, y + 0.18], [0.17, y + 4.4], [0.14, y + 4.46], [0.14, y + 7.9], [0.11, y + 7.96], [0.11, y + 10.6], [0.135, y + 10.63], [0.135, y + 10.9], [0.1, y + 10.94], [0, y + 11]], detail ? 5 : 8);
  }
  const [x, z] = own(BOLLARD), y = walk(x, z);
  kit.material = 'iron'; turned(kit, x, z, [[0.3, y - 0.05], [0.3, y + 0.14], [0.22, y + 0.16]], 8);
  kit.material = 'white'; turned(kit, x, z, [[0.2, y + 0.16], [0.13, y + 0.9]], 8);
  kit.material = 'iron'; turned(kit, x, z, [[0.17, y + 0.9], [0.17, y + 1.18], [0.1, y + 1.24], [0, y + 1.28]], 8);

  // ---- the paint: dashes down the middle, a whole line from the point of the lawn to the west, and a crossing of two lines before it
  const paint: Y = (x, z) => road(x, z) + 0.032 * (detail + 1); kit.material = 'white';
  for (let s = 40; s < 330; s += 2.1) { const a = way.spot(s), b = way.spot(s + 0.9); strip([a.x, a.z], [b.x, b.z], 0.1, paint); }
  const along = [262, 272, 284, 292, 300].map((s, i) => { const p = way.spot(s), u = [7.5, 6.7, 5.8, 5.2, 4.5][i]; return [p.x + p.nx * u, p.z + p.nz * u] as P; }); for (let i = 1; i < along.length; i++) strip(along[i - 1], along[i], 0.12, paint);
  for (const [a, b] of [[[-639.2, 602.2], [-634.5, 607.8]], [[-635.2, 600], [-630.6, 605.6]]] as [P, P][]) strip(a, b, 0.1, paint);
};
export const REGRAS_AVENUE_KINDS: Record<string, Builder> = { avenueRegras1954 };
