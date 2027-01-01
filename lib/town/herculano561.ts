import { Vector3 } from 'three';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { turned } from '../../src/world3d/landmarks/parts.ts';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { d, w } from './flores483.ts';
import { coat, gate, lights, railed, wider } from './infante550.ts';

// Rua Alexandre Herculano 14, 2026: the neo-Manueline house, plot 3931. Off the Street View of June 2026, heights tied to the laser of 2024.
// See dossiers/today/alexandre-herculano/yards-561.md. Metres from the left end of the street wall, heights over the sea.
// The carving of corbels, capitals and the coat of arms is only roughed out.

type Side = ReturnType<Parameters<NonNullable<Front['draw']>>[0]['side']>;
type Spot = readonly [u: number, out: number];
const SEED = 223548378, FLOOR = 69.89, floors = [5.6, 4, 3.7, 2.91];
const level = floors.map((_, i) => FLOOR + floors.slice(0, i).reduce((a, b) => a + b, 0));
/** An opening told by absolute heights, put into its storey; `rise`: the arch over the springing. */
const at = (storey: number, u: number, half: number, y0: number, spring: number, more: Partial<Hole> = {}): Hole => w(u, half, +(y0 - level[storey]).toFixed(2), +(spring - level[storey]).toFixed(2), more);

const rows: Hole[][] = [
  [at(0, 1.45, .5, 70.05, 72.85, { pane: 'dark', own: true, recess: .4, rise: .5 }), at(0, 3.25, .5, 70.05, 72.85, { pane: 'dark', own: true, recess: .4, rise: .5 }), at(0, 6.95, 1.35, 70.15, 72.5, { pane: 'dark', own: true, recess: .45, rise: 1.35 })],
  [at(1, 2.55, .68, 76.1, 77.5, { grid: [3, 2] }), at(1, 6.3, .42, 75.62, 77.78, { grid: [2, 4], rise: .42 }), at(1, 7.55, .42, 75.62, 77.78, { grid: [2, 4], rise: .42 })],
  [at(2, 2.67, .48, 80, 81.3, { grid: [3, 3], rise: .12 }), at(2, 7, .55, 79.6, 81.5, { grid: [2, 2] })],
  [at(3, 2.1, .3, 83.3, 85.1, { grid: [2, 3], rise: .3 }), at(3, 2.9, .3, 83.3, 85.1, { grid: [2, 3], rise: .3 }), ...[5.7, 6.95, 8.2].map(u => at(3, u, .5, 84.1, 84.55, { pane: 'dark', own: true, recess: 1, rise: .4 }))],
];

const put = (f: Side, [u, out]: Spot, y: number) => { const [x, z] = f.point(u, out); return new Vector3(x, y, z); };
/** A skin between two open lines round a bay, one over the other, both running from wall to wall. */
const loft = (kit: MeshKit, f: Side, low: readonly Spot[], y0: number, high: readonly Spot[], y1: number, lids = true) => {
  const heart = put(f, [low.reduce((s, p) => s + p[0], 0) / low.length, -.5], (y0 + y1) / 2);
  for (let i = 1; i < low.length; i++) {
    const a = put(f, low[i - 1], y0), b = put(f, low[i], y0), c = put(f, high[i], y1), d = put(f, high[i - 1], y1);
    const n = b.clone().sub(a).cross(d.clone().sub(a)); if (n.lengthSq() < 1e-9) n.copy(c).sub(b).cross(a.clone().sub(b)); n.normalize();
    if (a.clone().add(c).multiplyScalar(.5).sub(heart).dot(n) < 0) n.negate();
    kit.quad(a, b, c, d, n);
  }
  if (lids) { kit.fan(high.map(p => put(f, p, y1)), new Vector3(0, 1, 0)); kit.fan(low.map(p => put(f, p, y0)), new Vector3(0, -1, 0)); }
};
const grown = (line: readonly Spot[], mid: number, by: number): Spot[] => line.map(([u, out]) => [mid + (u - mid) * by, out * by]);
/** A raised ring of stone over an opening, from one side of the springing to the other. */
const ring = (kit: MeshKit, f: Side, u: number, y: number, r0: number, r1: number, out: number, detail: number, tall = 1) => {
  const n = detail ? 8 : 20, p = (r: number, i: number): readonly [number, number] => [u - r * Math.cos(Math.PI * i / n), y + r * tall * Math.sin(Math.PI * i / n)], [face] = [put(f, [u, 1], y).sub(put(f, [u, 0], y)).normalize()];
  for (let i = 0; i < n; i++) {
    const q = (r: number, k: number, d: number) => { const [a, b] = p(r, k); return put(f, [a, d], b); }, m = Math.PI * (i + .5) / n, side = put(f, [u - Math.cos(m), 0], y + Math.sin(m)).sub(put(f, [u, 0], y)).normalize();
    kit.quad(q(r0, i, out), q(r0, i + 1, out), q(r1, i + 1, out), q(r1, i, out), face);
    kit.quad(q(r1, i, 0), q(r1, i + 1, 0), q(r1, i + 1, out), q(r1, i, out), side); kit.quad(q(r0, i, 0), q(r0, i + 1, 0), q(r0, i + 1, out), q(r0, i, out), side.clone().negate());
  }
};
const column = (kit: MeshKit, f: Side, spot: Spot, y0: number, y1: number, r: number, detail: number) => {
  const [x, z] = f.point(...spot), n = detail ? 5 : 10;
  turned(kit, x, z, [[r * 1.7, y0], [r * 1.7, y0 + .1], [r, y0 + .2], [r, y1 - .28], [r * 1.25, y1 - .24], [r, y1 - .2], [r * 1.9, y1 - .04], [r * 1.9, y1]], n);
};
/** A loggia hung on the wall: corbel, parapet, columns with arched heads between them, a small roof of tiles. */
const bay = (kit: MeshKit, f: Side, plan: readonly Spot[], mid: number, h: { foot: number; floor: number; rail: number; head: number; eave: number; ridge: number }, detail: number) => {
  kit.material = 'stone';
  for (const [k0, y0, k1, y1] of [[.3, 0, .5, .35], [.55, .35, .8, .7], [.88, .7, 1.04, .9], [1.04, .9, 1.04, 1]]) { const y = (t: number) => h.foot + (h.floor - h.foot) * t; loft(kit, f, grown(plan, mid, k0), y(y0), grown(plan, mid, k1), y(y1)); }
  kit.material = 'limeFaded'; loft(kit, f, plan, h.floor, plan, h.rail - .12); kit.material = 'stone'; loft(kit, f, grown(plan, mid, 1.05), h.rail - .12, grown(plan, mid, 1.05), h.rail);
  const inner = grown(plan, mid, .95);
  for (const p of inner) column(kit, f, [p[0], Math.max(.1, p[1])], h.rail, h.head, .075, detail);
  // The heads: flat bands whose lower edge runs in two curves from column to column.
  kit.material = 'limeFaded'; loft(kit, f, plan, h.head + .28, plan, h.eave);
  for (let i = 1; i < plan.length; i++) {
    const [a, b] = [plan[i - 1], plan[i]], n = detail ? 4 : 10, spot = (t: number): Spot => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], low = (t: number) => h.head + .28 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2));
    const out = put(f, spot(.5), 0).sub(put(f, [mid, -.3], 0)).normalize();
    for (let k = 0; k < n; k++) { const s = k / n, t = (k + 1) / n; for (const o of [out, out.clone().negate()]) kit.quad(put(f, spot(s), low(s)), put(f, spot(t), low(t)), put(f, spot(t), h.head + .28), put(f, spot(s), h.head + .28), o); }
  }
  kit.material = 'tile'; loft(kit, f, grown(plan, mid, 1.16), h.eave, grown(plan, mid, 1.16), h.eave + .07); loft(kit, f, grown(plan, mid, 1.16), h.eave + .07, plan.map(([u]): Spot => [mid + (u - mid) * .55, .02]), h.ridge, false);
};

const draw: NonNullable<Front['draw']> = ({ kit, side, detail }) => {
  const f = side(0), L = f.l, fine = !detail;
  // A foot of bare stone up to the springing of the arches, left out where the ways in are.
  kit.material = 'stoneOld'; for (const [a, b] of [[0, .72], [3.98, 5.3], [8.6, L]]) { f.block(a, b, 69, 72.55, 0, .07); f.block(a, b, 69, 70.5, .07, .13); }
  kit.material = 'stone'; for (const [a, b] of [[0, .72], [3.98, 5.3], [8.6, L]]) f.block(a, b, 72.55, 72.75, 0, .16);
  // Two doors under one wide arch with a pierced disc between their heads.
  for (const u of [1.45, 3.25]) {
    kit.material = 'timberDark'; f.block(u - .5, u + .5, 70.05, 72.75, -.4, -.34); kit.material = 'timber';
    for (const k of [-.25, .25]) for (const [a, b] of [[70.2, 70.75], [70.9, 71.6], [71.75, 72.6]]) f.block(u + k - .17, u + k + .17, a, b, -.34, -.31);
    kit.material = 'stone'; ring(kit, f, u, 72.85, .5, .66, .1, detail); ring(kit, f, u, 72.85, .7, .84, .16, detail);
    for (const k of [-.6, .6]) column(kit, f, [u + k, .1], 70.35, 72.85, .07, detail);
  }
  kit.material = 'stone'; f.block(2.15, 2.55, 69.3, 70.35, 0, .2); f.block(2.2, 2.5, 70.35, 72.85, 0, .05);
  ring(kit, f, 2.35, 72.75, 1.66, 1.9, .2, detail);
  ring(kit, f, 2.35, 74.02, .2, .28, .06, detail); kit.material = 'dark'; for (let i = 0; i < 6; i++) { const t = Math.PI * i / 3, r = i ? .13 : 0, u = 2.35 + r * Math.cos(t), y = 74.06 + r * Math.sin(t); f.block(u - .04, u + .04, y - .04, y + .04, 0, .02); }
  // The carriage way behind a lattice, straight below, in rays above.
  kit.material = 'timber';
  for (let u = 5.66; u < 8.3; u += fine ? .13 : .4) f.block(u - .014, u + .014, 70.2, 72.5, -.3, -.27); for (let y = 70.3; y < 72.5; y += fine ? .13 : .5) f.block(5.6, 8.3, y - .014, y + .014, -.28, -.25);
  for (const [u, t] of [[5.63, .035], [6.95, .04], [8.27, .035]]) f.block(u - t, u + t, 70.15, 72.5, -.3, -.2); for (const y of [70.25, 72.5]) f.block(5.6, 8.3, y - .05, y + .05, -.3, -.2);
  const rays = fine ? 15 : 7, r = 1.35; for (let i = 1; i < rays; i++) { const t = Math.PI * i / rays, c = Math.cos(t), s = Math.sin(t), e = .018; const q = (k: number, o: number) => put(f, [6.95 + c * k - s * o, -.25], 72.5 + s * k + c * o); kit.quad(q(.3, -e), q(r, -e), q(r, e), q(.3, e), put(f, [0, 1], 0).sub(put(f, [0, 0], 0))); }
  for (const k of [.3, .66, 1]) { const n = 12; for (let i = 0; i < n; i++) { const q = (m: number, j: number) => put(f, [6.95 - Math.cos(Math.PI * j / n) * m, -.25], 72.5 + Math.sin(Math.PI * j / n) * m); kit.quad(q(k - .018, i), q(k - .018, i + 1), q(k + .018, i + 1), q(k + .018, i), put(f, [0, 1], 0).sub(put(f, [0, 0], 0))); } }
  kit.material = 'stone'; ring(kit, f, 6.95, 72.6, 1.38, 1.62, .1, detail); ring(kit, f, 6.95, 72.6, 1.7, 2, .18, detail);
  for (const u of [5.45, 8.45]) { column(kit, f, [u, .12], 70.5, 72.75, .09, detail); kit.material = 'stoneOld'; f.block(u - .16, u + .16, 69.3, 70.5, 0, .26); kit.material = 'stone'; }
  // The string course, broken up into the foot of the left loggia.
  f.block(0, L, 75.28, 75.42, 0, .14); f.block(0, L, 75.42, 75.52, 0, .22);

  bay(kit, f, [[1, 0], [1.35, .95], [2.5, 1.05], [3.65, .95], [4, 0]], 2.5, { foot: 74.7, floor: 75.45, rail: 76.4, head: 77.6, eave: 78.1, ridge: 78.75 }, detail);
  bay(kit, f, [[5.95, 0], [6, .35], [7, 1.05], [8, .35], [8.05, 0]], 7, { foot: 78.55, floor: 79.5, rail: 80.45, head: 81.55, eave: 82, ridge: 82.75 }, detail);
  kit.material = 'stone'; f.block(6.55, 7.45, 78.75, 79.3, .25, .62);

  // Twin arched lights with a long balcony of rusty bars, a knot of carving on either side.
  slabOf(kit, f, 5.35, 8.7, 75.55, .7); kit.material = 'doorRed';
  f.slab(5.38, 8.67, 76.52, 76.58, .6, .66); f.slab(5.38, 8.67, 75.66, 75.7, .6, .66);
  for (let u = 5.4; u < 8.68; u += fine ? .136 : .8) f.slab(u - .012, u + .012, 75.56, 76.52, .62, .645);
  for (const u of [5.38, 8.63]) { f.block(u, u + .04, 76.52, 76.58, 0, .6); for (let v = .12; v < .6; v += fine ? .13 : .4) f.block(u, u + .025, 75.56, 76.52, v, v + .025); }
  kit.material = 'stone'; for (const u of [6.3, 7.55]) ring(kit, f, u, 77.78, .44, .58, .09, detail);
  column(kit, f, [6.925, .07], 75.6, 77.8, .06, detail); for (const u of [5.45, 8.4]) { f.block(u - .2, u + .2, 77.6, 78.25, 0, .2); f.block(u - .12, u + .12, 77.35, 77.6, 0, .13); }
  // The light of the second floor stands on a corbelled sill.
  f.block(1.95, 3.4, 79.78, 79.9, 0, .3); f.block(2.02, 3.33, 79.6, 79.78, 0, .2); for (const u of [2.15, 2.5, 2.85, 3.2]) f.block(u - .08, u + .08, 79.3, 79.6, 0, .17); f.block(1.55, 1.8, 80.55, 80.9, 0, .22);

  // The balcony at the top of the tower, a pierced parapet on one great corbel.
  const top: Spot[] = [[1.3, 0], [1.45, .55], [2, .85], [3, .85], [3.55, .55], [3.7, 0]];
  for (const [k0, y0, k1, y1] of [[.22, 82.35, .42, 82.65], [.42, 82.65, .7, 82.9], [.92, 82.98, 1.04, 83.12]]) loft(kit, f, grown(top, 2.5, k0), y0, grown(top, 2.5, k1), y1); loft(kit, f, grown(top, 2.5, .7), 82.9, grown(top, 2.5, .92), 82.98);
  loft(kit, f, grown(top, 2.5, 1.02), 83.12, grown(top, 2.5, 1.02), 83.24); loft(kit, f, grown(top, 2.5, 1.02), 83.88, grown(top, 2.5, 1.02), 84);
  for (let i = 1; i < top.length; i++) { const n = fine ? 5 : 2; for (let k = 0; k < n; k++) { const t = (k + .5) / n, u = top[i - 1][0] + (top[i][0] - top[i - 1][0]) * t, o = top[i - 1][1] + (top[i][1] - top[i - 1][1]) * t; f.slab(u - .05, u + .05, 83.24, 83.88, Math.max(0, o - .1), o); } }
  for (const u of [2.1, 2.9]) ring(kit, f, u, 85.1, .32, .44, .08, detail); column(kit, f, [2.5, .06], 83.3, 85.12, .05, detail);

  // The gallery under the roof: three low arches on short columns.
  for (const u of [5.7, 6.95, 8.2]) ring(kit, f, u, 84.55, .5, .6, .07, detail, .8);
  for (const u of [6.325, 7.575]) column(kit, f, [u, .03], 84.02, 84.6, .07, detail); f.block(5.05, 8.85, 83.88, 84.08, 0, .14);
  // Eaves on brackets; those of the tower stand half a metre higher.
  for (const [a, b, y] of [[-.05, 4.55, 86.45], [4.55, L, 85.95]] as const) {
    kit.material = 'limeFaded'; f.block(Math.max(0, a), b, y - .75, y - .1, 0, .04); kit.material = 'stone'; f.block(a, b, y - .45, y - .33, 0, .2); for (let u = a + .15; u < b - .05; u += fine ? .24 : .7) f.block(u - .05, u + .05, y - .33, y - .1, 0, .42);
    kit.material = 'timber'; f.block(a - .02, b, y - .1, y - .04, 0, .6); kit.material = 'tile'; f.slab(a - .05, b + .02, y - .04, y + .06, -.3, .68);
  }
};
const slabOf = (kit: MeshKit, f: Side, a: number, b: number, y: number, out: number) => { kit.material = 'stone'; f.block(a, b, y - .14, y, 0, out); f.block(a + .05, b - .05, y - .24, y - .14, 0, out * .7); };

const front: Front = { floors, rows: { 0: rows }, look: { wall: 'limeFaded', band: 'stone', wide: .09, frame: 'white' }, draw };

// Rua Alexandre Herculano 16, 2026: the house with the green tiles and the turret, plot 3166.
const GREEN = 74047038, floorsB = [5.88, 4.2, 3.85, 1.3], levelB = floorsB.map((_, i) => 70.07 + floorsB.slice(0, i).reduce((a, b) => a + b, 0));
const put2 = (i: number, u: number, half: number, y0: number, y1: number, more: Partial<Hole> = {}): Hole => w(u, half, +(y0 - levelB[i]).toFixed(2), +(y1 - levelB[i]).toFixed(2), { grid: [2, 2], ...more });
const rowsB: Hole[][] = [
  [put2(0, 2.33, .75, 70.75, 73.9, { pane: 'dark', own: true, recess: .2 }), put2(0, 6.45, .55, 72.55, 74.6), put2(0, 9.85, .55, 72.55, 74.5), put2(0, 11.35, .55, 72.55, 74.5)],
  [put2(1, 1.72, .43, 75.98, 78.75, { rise: .2 }), put2(1, 3, .43, 75.98, 78.75, { rise: .2 }), put2(1, 6.45, .5, 77.2, 79, { rise: .15 }), put2(1, 9.85, .5, 75.98, 78.85, { rise: .2 }), put2(1, 11.35, .5, 75.98, 78.85, { rise: .2 })],
  [put2(2, 1.72, .43, 80.85, 82.7), put2(2, 3, .43, 80.85, 82.7), put2(2, 6.45, .5, 80.85, 82.7), put2(2, 9.85, .48, 80.2, 82.85), put2(2, 11.35, .48, 80.2, 82.85)],
  [put2(3, 2.35, .42, 84.25, 85, { rise: .18 }), put2(3, 6.4, .42, 84.25, 85, { rise: .18 })],
];
const TRIM = 'limeFaint', PINK = 'stoneAnca', TOWER = 10.4;
/** A moulded frame of stone round one window or a pair, with a stepped head and a knot over the middle. */
const framed = (f: Side, kit: MeshKit, a: number, b: number, y0: number, y1: number, sill: boolean) => {
  kit.material = TRIM; for (const u of [a - .2, b]) f.block(u, u + .2, y0, y1 + .12, 0, .09);
  f.block(a - .2, b + .2, y1 + .12, y1 + .36, 0, .09); f.block(a - .32, b + .32, y1 + .36, y1 + .48, 0, .2); const m = (a + b) / 2; f.block(m - .16, m + .16, y1 + .1, y1 + .6, 0, .2);
  for (const u of [a - .22, b + .02]) f.block(u, u + .2, y1 - .25, y1 + .12, 0, .16);
  if (sill) { f.block(a - .34, b + .34, y0 - .16, y0, 0, .24); for (const u of [a - .24, b + .04]) f.block(u, u + .2, y0 - .42, y0 - .16, 0, .16); }
};
const drawGreen: NonNullable<Front['draw']> = ({ kit, side, detail }) => {
  const f = side(0), L = f.l, n = detail ? 6 : 14;
  const abs = (i: number) => rowsB[i].map(o => ({ ...o, y0: o.y0 + levelB[i], y1: o.y1 + levelB[i] }));
  // Glossy tiles between a foot of stone and the first string course.
  coat(kit, f, 'azulejoEmerald', .5, 12.75, 71.9, 75.5, wider(abs(0), .12)); coat(kit, f, TRIM, 0, L, 69.5, 71.9, wider(abs(0).slice(0, 1), .02), .08); kit.material = TRIM; f.block(3.1, L, 71.78, 71.92, 0, .14); f.block(0, 1.55, 71.78, 71.92, 0, .14);
  // The way in: two carved leaves, a fanlight of iron, an arch on a moulded case.
  gate(kit, f, abs(0)[0], 2, 'doorGreen'); kit.material = TRIM; for (const u of [1.28, 3.08]) f.block(u, u + .3, 70.3, 74.6, 0, .15); f.block(1.28, 3.38, 73.9, 74.14, 0, .2); f.block(1.35, 3.3, 69.9, 70.75, 0, .3);
  kit.material = 'dark'; f.block(1.61, 3.05, 74.14, 74.6, 0, .05); for (let i = 0; i < n; i++) { const q = (k: number): Vector3 => put(f, [2.33 - .72 * Math.cos(Math.PI * k / n), .05], 74.6 + .66 * Math.sin(Math.PI * k / n)); kit.tri(put(f, [2.33, .05], 74.6), q(i), q(i + 1), put(f, [0, 1], 0).sub(put(f, [0, 0], 0))); }
  kit.material = 'iron'; for (let u = 1.7; u < 3; u += detail ? .4 : .14) f.block(u - .012, u + .012, 74.14, 74.6 + .6 * Math.sqrt(Math.max(0, 1 - ((u - 2.33) / .72) ** 2)), .05, .08);
  kit.material = TRIM; ring(kit, f, 2.33, 74.6, .72, .98, .16, detail, .92); f.block(2.17, 2.49, 75.15, 75.72, 0, .28);
  // Pilasters of pink plaster, string courses and the cornice.
  for (const [a, b] of [[0, .5], [4.3, 4.8], [8, 8.5], [12.75, L]]) { kit.material = PINK; f.block(a, b, 71.9, 83.45, 0, .1); kit.material = TRIM; f.block(a, b, 82.7, 83.5, .1, .2); }
  kit.material = PINK; for (const y of [75.5, 79.85]) { f.block(0, L, y, y + .26, 0, .13); f.block(0, L, y + .26, y + .34, 0, .2); }
  f.block(0, L, 83.45, 83.75, 0, .14); f.block(0, L, 83.75, 84, 0, .34);
  for (const [a, b, y0, y1, s] of [[5.9, 7, 72.55, 74.6, 1], [9.3, 11.9, 72.55, 74.5, 1], [5.95, 6.95, 77.2, 79.1, 1], [1.29, 3.43, 75.98, 78.9, 0], [9.35, 11.85, 75.98, 79, 0], [1.29, 3.43, 80.85, 82.7, 1], [5.95, 6.95, 80.85, 82.7, 1], [9.37, 11.83, 80.2, 82.8, 0]] as const) framed(f, kit, a, b, y0, Math.min(y1, y1 > 82 ? 82.82 : 99), !!s);
  // The pier between the lights of a pair, with its carving kept to a strip.
  for (const [a, b, y0, y1] of [[10.4, 10.8, 72.55, 74.6], [2.15, 2.57, 75.98, 79], [10.35, 10.85, 75.98, 79.1], [2.15, 2.57, 80.85, 82.8], [10.33, 10.87, 80.2, 82.9]]) { kit.material = TRIM; f.block(a, b, y0, y1, 0, .07); f.block((a + b) / 2 - .07, (a + b) / 2 + .07, y0 + .9, y1 - .1, .07, .12); }
  // White sashes in green cases.
  if (detail < 2) for (const i of [0, 1, 2, 3]) for (const o of abs(i)) if (o.pane !== 'dark') lights(kit, f, o, 2, 'doorGreen', 'white', i && i < 3 ? o.y1 - .55 : undefined);
  for (const [a, b, y] of [[.55, 3.95, 75.96], [8.65, 12.35, 75.96], [8.65, 12.3, 80.18]]) {
    railed(kit, f, a, b, y, .7, detail, 'iron', TRIM); kit.material = TRIM; for (let u = a + .25, k = 0; k < 4; k++, u += (b - a - .7) / 3) { f.block(u, u + .2, y - .42, y - .18, 0, .5); f.block(u, u + .2, y - .62, y - .42, 0, .25); }
    kit.material = 'iron'; if (!detail) for (const v of [.3, .62]) f.slab(a, b, y + v, y + v + .03, .63, .67);
  }
  // Heads of the two small lights, rising over the eave with a knob on each.
  for (const u of [2.35, 6.4]) { kit.material = TRIM; for (const s of [-.6, .42]) f.block(u + s, u + s + .18, 84.02, 85, 0, .12); ring(kit, f, u, 85, .44, .66, .2, detail, .75); f.block(u - .08, u + .08, 85.4, 85.75, .02, .2); }
  for (const u of [.25, 4.55]) { kit.material = TRIM; f.block(u - .2, u + .2, 84, 85.3, 0, .1); }
  // The crest before the turret: a panel, a scroll to either side, an urn at each end.
  kit.material = TRIM; f.block(TOWER - .75, TOWER + .75, 84, 84.95, .05, .38); f.block(TOWER - .85, TOWER + .85, 84.95, 85.08, .05, .46);
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const a = .85 + i * 1.3 / n, b = a + 1.3 / n, t = (i + .5) / n; f.block(TOWER + Math.min(s * a, s * b), TOWER + Math.max(s * a, s * b), 84, 84.1 + .8 * (1 - t) ** 1.6, .05, .32); }
  for (const u of [8.25, 13]) { const [x, z] = f.point(u, .08); turned(kit, x, z, [[.2, 84], [.2, 84.15], [.1, 84.25], [.27, 84.6], [.27, 84.72], [.12, 84.8], [.16, 84.95], [0, 85.1]], detail ? 6 : 12); }
  // The turret: eight plain walls, one light over the street, a coved eave and a low roof of tiles.
  const [x, z] = f.point(TOWER, -1.85), [p, q] = f.point(TOWER, 0), turn = Math.atan2(q - z, p - x) + Math.PI / 8, k = 1 / Math.cos(Math.PI / 8);
  kit.material = 'limeOld'; turned(kit, x, z, [[1.9 * k, 84], [1.9 * k, 86.85]], 8, turn); kit.material = 'limePeach'; turned(kit, x, z, [[1.93 * k, 86.8], [2.02 * k, 86.9], [2.3 * k, 87.2], [2.3 * k, 87.3]], 8, turn); kit.material = 'tile'; turned(kit, x, z, [[2.42 * k, 87.28], [2.42 * k, 87.38], [0, 89.56]], 8, turn);
  kit.material = 'doorGreen'; f.block(TOWER - .46, TOWER + .46, 85.1, 86.42, .05, .08); kit.material = 'glass'; f.panel(TOWER - .4, TOWER + .4, 85.16, 86.36, .085); kit.material = 'white'; for (const u of [-.4, -.03, .34]) f.block(TOWER + u, TOWER + u + .06, 85.16, 86.36, .08, .11); for (const y of [85.16, 85.95, 86.3]) f.block(TOWER - .4, TOWER + .4, y, y + .05, .08, .11);
  kit.material = TRIM; for (const s of [-.62, .46]) f.block(TOWER + s, TOWER + s + .16, 85.08, 86.5, .05, .15); f.block(TOWER - .7, TOWER + .7, 86.42, 86.62, .05, .2); f.block(TOWER - .13, TOWER + .13, 86.4, 86.85, .05, .26);
};
const greenFront: Front = { floors: floorsB, rows: { 0: rowsB }, look: { wall: 'limeOld', band: TRIM, frame: 'doorGreen', piers: undefined, /** the last storey is the turret alone: seen from afar its strip of glass ends with the wall */ stripTop: 85.2 }, draw: drawGreen };

/** Openings told by absolute heights, sorted into the storeys of a front. */
const sorted = (level: readonly number[], rows: readonly (readonly Hole[])[]): Hole[][] => rows.map((row, i) => row.map(o => ({ ...o, y0: +(o.y0 - level[i]).toFixed(2), y1: +(o.y1 - level[i]).toFixed(2) })));
const levels = (base: number, floors: readonly number[]) => floors.map((_, i) => base + floors.slice(0, i).reduce((a, b) => a + b, 0));
const knot = (kit: MeshKit, f: Side, u: number, y: number, size = 1) => { for (const [a, b, c] of [[-.3, 0, .12], [-.16, .12, .24], [.02, .1, .2]] as const) { f.block(u - Math.abs(a || .1) * size, u + Math.abs(a || .1) * size, y + b * size, y + c * size, 0, .12); } for (const s of [-1, 1]) f.block(u + s * .36 * size - .06, u + s * .36 * size + .06, y, y + .1 * size, 0, .1); };

// Rua Alexandre Herculano 10-12, 2026: four bays between pilasters, plot 2836.
const FOUR = 1374033997, floorsC = [4.1, 3.95, 4.22], levelC = levels(69.4, floorsC), RED = 'doorRed';
const doorsC: Hole[] = [w(2.1, .68, 70.4, 71.8, { rise: .68, grid: [3, 3] }), { ...d(5.45, .59, 72, { glazed: true, colour: RED }), y0: 69.75, rise: .59 }, w(8.33, .59, 70.5, 72, { rise: .59, grid: [3, 3] }), w(12, .7, 69.85, 71.8, { rise: .7, pane: 'dark', own: true, recess: .2 })];
const rowsC = [doorsC, [w(2.1, .7, 73.52, 76.6), w(5.5, .5, 73.52, 76.6), w(8.2, .55, 73.52, 76.6), w(11.8, .7, 73.52, 76.6)],
  [w(2.1, .6, 78.45, 79.6, { rise: .6, grid: [3, 3] }), w(5.5, .51, 78.5, 80.2), w(8.1, .56, 78.5, 80.2), w(11.65, .6, 78.45, 79.6, { rise: .6, grid: [3, 3] })]];
const drawFour: NonNullable<Front['draw']> = ({ kit, side, detail }) => {
  const f = side(0), L = f.l, STONE = 'stoneAnca';
  // The ground floor is washed in two colours; the arches of the ways in stand on a band of stone.
  const low = doorsC.map(o => ({ ...o, y1: o.y1 + (o.rise ?? 0) }));
  coat(kit, f, STONE, 0, L, 68, 71.75, wider(low, .1), .04); kit.material = 'stone'; f.block(0, L, 73.1, 73.28, 0, .14);
  kit.material = 'stoneSeFresh'; for (const o of doorsC) { ring(kit, f, o.u, o.y1, o.half, o.half + .2, .09, detail); for (const s of [-1, 1]) f.block(o.u + s * (o.half + .1) - .1, o.u + s * (o.half + .1) + .1, 69.6, o.y1, 0, .09); f.block(o.u - .12, o.u + .12, o.y1 + o.half, o.y1 + o.half + .32, 0, .16); }
  const way = doorsC[3]; gate(kit, f, way, 2, 'doorMaroon'); kit.material = 'timberDark'; f.block(way.u - way.half, way.u + way.half, 71.8, 71.9, -.1, .02);
  kit.material = 'iron'; for (let i = 1; i < 8; i++) { const c = Math.cos(Math.PI * i / 8), s = Math.sin(Math.PI * i / 8); for (let k = 0; k < (detail ? 2 : 6); k++) { const r = .15 + k * .09; f.block(way.u + c * r - .02, way.u + c * r + .02, 71.9 + s * r - .02, 71.9 + s * r + .06, -.08, -.04); } }
  // Pilasters: the outer ones and those of the side bays run down to the balcony, the one in the middle hangs on a console.
  const STEM = 'limeAsh', SHAFT = 'stoneSeFresh';
  for (const [a, b, y] of [[0, .42, 73.3], [3.3, 3.75, 73.9], [6.62, 7.02, 76.9], [10.02, 10.47, 73.9], [L - .42, L, 73.3]] as const) {
    kit.material = STEM; f.block(a, b, y, 80.75, 0, .11); kit.material = SHAFT; f.block(a + .1, b - .1, Math.max(y, 77.7), 80.2, .11, .15); f.block(a - .06, b + .06, 80.35, 80.6, 0, .2);
    if (y > 76) { f.block(a + .04, b - .04, 76.6, 76.9, 0, .17); f.block(a + .1, b - .1, 76.35, 76.6, 0, .11); } else { f.block(a - .04, b + .04, 77.1, 77.45, 0, .2); f.block(a, b, 76.6, 77.1, .11, .2); }
  }
  kit.material = STEM; f.block(0, L, 77.42, 77.54, 0, .13);
  // A frieze of tiles under the cornice.
  kit.material = 'azulejo'; f.block(.42, L - .42, 80.85, 81.02, 0, .03); kit.material = 'stone'; f.block(0, L, 80.72, 80.82, 0, .16); f.block(0, L, 81.1, 81.3, 0, .2); f.block(0, L, 81.3, 81.5, 0, .38);
  kit.material = SHAFT;
  for (const [u, half] of [[5.5, .5], [8.2, .55]] as const) { for (const s of [-1, 1]) f.block(u + s * (half + .09) - .09, u + s * (half + .09) + .09, 73.52, 76.75, 0, .08); f.block(u - half - .18, u + half + .18, 76.6, 76.8, 0, .1); f.block(u - half - .26, u + half + .26, 76.8, 76.9, 0, .2); knot(kit, f, u, 76.9, 1.1); }
  for (const [u, half] of [[5.5, .51], [8.1, .56]] as const) { for (const s of [-1, 1]) f.block(u + s * (half + .09) - .09, u + s * (half + .09) + .09, 78.5, 80.35, 0, .08); f.block(u - half - .24, u + half + .24, 80.2, 80.38, 0, .12); f.block(u - half - .3, u + half + .3, 78.34, 78.5, 0, .22); }
  for (const [u, v] of [[2.1, 2.1], [11.8, 11.65]] as const) {
    kit.material = SHAFT; for (const s of [-1, 1]) { f.block(u + s * .8 - .1, u + s * .8 + .1, 73.52, 77.3, 0, .08); f.block(v + s * .72 - .11, v + s * .72 + .11, 78.45, 79.6, 0, .09); }
    ring(kit, f, v, 79.6, .61, .83, .09, detail); f.block(v - .85, v + .85, 78.32, 78.45, 0, .2); f.block(u - .7, u + .7, 76.6, 76.72, 0, .12); f.block(u - .9, u + .9, 77.25, 77.38, 0, .18); knot(kit, f, u, 76.78, 1.3);
    if (v > 6) { kit.material = 'azulejoWhite'; f.block(v - .52, v + .52, 77.8, 78.2, 0, .04); kit.material = 'azulejo'; for (const y of [77.8, 78.15]) f.block(v - .52, v + .52, y, y + .05, .04, .05); for (const s of [-.52, .47]) f.block(v + s, v + s + .05, 77.8, 78.2, .04, .05); }
  }
  if (detail < 2) for (const o of [...rowsC[1], rowsC[2][1], rowsC[2][2]]) lights(kit, f, o, 2, RED, 'white', o.y1 - .6);
  for (const [a, b] of [[.35, 3.25], [4.55, 9.5], [10.52, 13.45]] as const) { railed(kit, f, a, b, 73.5, .62, detail, 'iron', 'stone', .9); kit.material = SHAFT; const n = Math.round((b - a) / 1.3); for (let i = 0; i <= n; i++) { const u = a + .2 + (b - a - .4) * i / n; f.block(u - .1, u + .1, 73.05, 73.32, 0, .42); f.block(u - .1, u + .1, 72.85, 73.05, 0, .2); } }
};

// Rua Alexandre Herculano 7 and 9, 2026: a pair built alike, plots 4656 (grey-blue, red-brown joinery) and 4190 (bright blue, white).
const pair = (base: number, top: number, us: readonly [number, number, number], wall: string, sash: string, leaf: string, doorFoot: number): Front => {
  const floors = [72.6 - base, top - 72.6], level = levels(base, floors), [a, m, b] = us;
  const ground = [w(a, .47, 69.95, 71.7), w(m, .55, doorFoot, 71.8, { pane: 'dark', own: true, recess: .2 }), w(b, .47, 69.95, 71.7)], upper = [w(a, .47, 73.75, 75.6), w(m, .5, 72.72, 75.6), w(b, .47, 73.75, 75.6)], TRIM2 = 'limeCream';
  return { floors, rows: { 0: sorted(level, [ground, upper]) }, look: { wall, band: TRIM2, frame: sash, piers: undefined, belts: undefined, vents: undefined }, draw: ({ kit, side, detail }) => {
    const f = side(0), L = f.l;
    coat(kit, f, 'stoneSeNew', 0, L, 67.3, 69.3, [{ ...ground[1], y0: 67, half: .57 }], .07); kit.material = TRIM2; f.block(0, m - .8, 69.22, 69.34, 0, .11); f.block(m + .8, L, 69.22, 69.34, 0, .11);
    for (const [p, q] of [[0, .32], [L - .32, L]]) f.block(p, q, 69.3, 76.5, 0, .08); f.block(0, L, 72.42, 72.62, 0, .1); f.block(0, L, 76.45, top - .15, 0, .08); f.block(0, L, top - .15, top - .02, 0, .22);
    for (const o of [...ground, ...upper]) {
      const tall = o.u === m; for (const s of [-1, 1]) f.block(o.u + s * (o.half + .1) - .1, o.u + s * (o.half + .1) + .1, o.y0 - (tall ? 0 : .1), o.y1 + .2, 0, .08);
      f.block(o.u - o.half, o.u + o.half, o.y1, o.y1 + .2, 0, .08); f.block(o.u - o.half - .26, o.u + o.half + .26, o.y1 + .2, o.y1 + .3, 0, .16); if (o.y1 < 72 && tall) f.block(o.u - .14, o.u + .14, o.y1 + .1, o.y1 + .42, 0, .18); else knot(kit, f, o.u, o.y1 + .3, .75);
      if (!tall) { f.block(o.u - o.half - .24, o.u + o.half + .24, o.y0 - .16, o.y0, 0, .17); for (const s of [-1, 1]) f.block(o.u + s * o.half - .1, o.u + s * o.half + .1, o.y0 - .36, o.y0 - .16, 0, .1); }
    }
    const way = ground[1]; gate(kit, f, { ...way, y1: 71.1 }, 2, leaf); kit.material = 'dark'; f.block(way.u - .55, way.u + .55, 71.1, 71.8, -.14, -.1); kit.material = leaf; f.block(way.u - .55, way.u + .55, 71.1, 71.18, -.1, 0); kit.material = 'iron'; for (let u = way.u - .48; u < way.u + .5; u += detail ? .3 : .096) f.block(u - .01, u + .01, 71.18, 71.8, -.09, -.06);
    if (detail < 2) for (const o of [ground[0], ground[2], ...upper]) lights(kit, f, o, 2, sash, sash, o.y1 - .5);
    railed(kit, f, m - 1, m + 1, 72.72, .5, detail, 'iron', TRIM2, .92); kit.material = TRIM2; for (const s of [-.8, .8]) { f.block(m + s - .1, m + s + .1, 72.3, 72.54, 0, .36); f.block(m + s - .1, m + s + .1, 72.1, 72.3, 0, .18); }
  } };
};
const fourFront: Front = { floors: floorsC, rows: { 0: sorted(levelC, rowsC) }, look: { wall: 'limeGrey', band: 'stoneSeFresh', frame: RED, piers: undefined }, draw: drawFour };
const known = new Map<number, Front>([[SEED, front], [GREEN, greenFront], [FOUR, fourFront],
  [1346131402, pair(69.04, 77.11, [2, 4.35, 6.7], 'limeSlate', 'doorMaroon', 'dark', 68.95)], [1339241902, pair(68.33, 77.2, [1.75, 4.5, 7.3], 'limeCobalt', 'white', 'timber', 68.5)]]);


// The end of plot 726 on this street, 2026: two bays with carved heads, and the wall that holds the garden up as far as nº 2836.
const CORNER = 791345927, ends = [[3.34, 2], [6.67, 2], [3.3, 1], [6.63, 1]] as const;
const ended = (h: House, look: Look): Look => ({ ...look,
  holes: (s, i, l) => s.edge !== 0 ? look.holes(s, i, l) : i ? ends.filter(e => e[1] === i).map(([u]) => w(u - l / 2, .52, i === 2 ? .17 : .54, i === 2 ? 2.62 : 2.95, { grid: [2, 2], ...(i === 1 ? { rise: .17 } : {}) }))
    : [w(3.2 - l / 2, .7, 2, 3.2, { pane: 'dark', own: true, recess: .3 }), w(6.52 - l / 2, .48, .9, 2.75, { pane: 'dark', own: true, recess: .3 })],
  front: (f, heights, top, detail, ...more) => {
    look.front?.(f, heights, top, detail, ...more); const kit = f.kit, s = wallOf(kit, h.outline!, 0) as Side, stone = 'stoneSeFresh';
    for (const [u, i] of ends) {
      const y0 = i === 2 ? 77.1 : 72.95, y1 = i === 2 ? 79.55 : 75.53, half = .52; kit.material = stone;
      for (const k of [-1, 1]) { s.block(u + k * (half + .13) - .13, u + k * (half + .13) + .13, y0, y1 + .05, 0, .11); s.block(u + k * (half + .2) - .1, u + k * (half + .2) + .1, y1 - .2, y1 + .2, 0, .17); }
      s.block(u - half - .26, u + half + .26, y1, y1 + .22, 0, .13); s.block(u - half - .36, u + half + .36, y1 + .22, y1 + .32, 0, .24); s.block(u - half - .36, u + half + .36, y0 - .16, y0, 0, .22);
      knot(kit, s, u, y1 + .32, 1.5);
      // A low parapet of little posts at the foot of the window.
      s.block(u - half, u + half, y0 + .33, y0 + .42, 0, .08); if (!detail) for (let k = 0; k < 7; k++) s.block(u - half + .05 + k * .15, u - half + .12 + k * .15, y0, y0 + .33, 0, .06); else s.block(u - half, u + half, y0, y0 + .33, 0, .04);
    }
    const far: readonly [number, number] = [518.7, 34.3], from = h.outline![1], line = wallOf(kit, [from, [...far], [far[0] + 20, far[1]], [from[0] + 20, from[1]]], 0);
    kit.material = 'limeSmoke'; line.block(0, line.l, 65.5, 73.2, -.35, .02); kit.material = 'stoneOld'; line.block(0, line.l, 73.2, 73.3, -.4, .08);
  } });
export const herculano561 = (h: House, look: Look): Look => { const own = h.front?.from === 2026 ? known.get(h.seed) : undefined; return own ? dress(h, look, own) : h.seed === CORNER && h.front?.from === 2026 && h.outline ? ended(h, look) : look; };
/** The turret of nº 3166 is drawn with its front: the glazed lantern of the older record goes, and so do the vents of the pair, which no view shows. */
export const herculano561House = (h: House): House => h.front && known.has(h.seed) && (h.front.roundBay || h.front.vents) ? { ...h, front: { ...h.front, roundBay: undefined, vents: undefined },
  // The face is not drawn from afar: there the turret stays as the plain recorded one.
  ...(h.seed === GREEN && h.front.roundBay ? { farBay: { ...h.front.roundBay, centre: [TOWER, 1.85] as [number, number], radius: 2.06, top: 87.3, peak: 89.56, far: true } } : {}) } : h;

