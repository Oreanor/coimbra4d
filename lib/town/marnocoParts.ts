import { Vector3 } from 'three';
import { flight } from './camilo651.ts';
import { wallOf, type Front } from './castro479.ts';
import type { CompoundRoof, House, P } from './city.ts';
import { arc, band, type Line } from './evenBand.ts';
import { w } from './flores483.ts';
import type { Hole } from './houses.ts';
import { prism, upright } from './machado613.ts';
import { garden } from './milagreLane552.ts';

// What the villas of Avenida Marnoco e Sousa (ticket 662) are put together from. Metres along a wall from its left end, heights over the sea unless told.
export type Arg = Parameters<NonNullable<Front['draw']>>[0];
export type Wall = ReturnType<Arg['side']>;
export type Kit = Arg['kit'];
export type Plane = readonly [number, number, number];
export type Roof = { was: number; floor?: number; floors: number; eaves: number; ridge: number; /** the wall the slopes are told from: metres along it, metres in from it, height at its start */ from: readonly [P, P]; slopes: readonly Plane[]; groups: number[][]; finish?: CompoundRoof['finish']; ring?: P[] };
/** A plane that drops away past a line: it ends a roof at a wall inside the house. */
export const CUT = 60;
export const WHITE: Partial<Hole> = { frame: 'ironWhite', pane: 'casement', grid: [2, 2] };
export const PLAIN: Partial<Hole> = { frame: 'ironWhite', pane: 'casement', grid: [2, 1] };
export const row = (us: readonly number[], half: number, y0: number, y1: number, more: Partial<Hole> = WHITE): Hole[] => us.map(u => w(u, half, y0, y1, more));
/** A window with its blind let down by a part of its height. */
export const blind = (u: number, half: number, y0: number, y1: number, rollerDrop: number, more: Partial<Hole> = {}): Hole => w(u, half, y0, y1, { ...PLAIN, rollerDrop, rollerFinish: 'limeIce', ...more });
/** A door that stands higher than the floor of its storey. */
export const leaf = (u: number, half: number, y0: number, y1: number, colour: string, more: Partial<Hole> = {}): Hole => w(u, half, y0, y1, { pane: 'door', colour, raisedEntry: true, ...more });

const mid = (ring: readonly P[]): P => [0, 1].map(j => ring.reduce((s, p) => s + p[j], 0) / ring.length) as unknown as P;
/** Slopes told from a wall → what the roof of this outline wants. */
export const slopesIn = (h: House, ring: readonly P[], [p, q]: readonly [P, P], list: readonly Plane[]): [number, number, number][] => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], c = mid(h.outline!); let n = [e[1], -e[0]]; if ((c[0] - p[0]) * n[0] + (c[1] - p[1]) * n[1] < 0) n = [-n[0], -n[1]];
  return list.map(([a, b, y]) => { const x = a * e[0] + b * n[0], z = a * e[1] + b * n[1]; return [x, z, y + x * (ring[0][0] - p[0]) + z * (ring[0][1] - p[1])]; });
};
/** An outline moved outwards by so much, its corners kept sharp. */
export const wider = (ring: readonly P[], by: number): P[] => {
  const turn = ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? 1 : -1;
  const out = (a: P, b: P) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l * turn, -(b[0] - a[0]) / l * turn]; };
  return ring.map((p, i) => { const m = out(ring[(i + ring.length - 1) % ring.length], p), n = out(p, ring[(i + 1) % ring.length]), x = m[0] + n[0], z = m[1] + n[1], k = by * 2 / Math.max(.5, x * x + z * z); return [p[0] + x * k, p[1] + z * k]; });
};
/** A slab of the eaves round the whole house. */
export const eave = (kit: Kit, ring: readonly P[], by: number, y0: number, y1: number, edge: string, under = edge, top = edge) => prism(kit, wider(ring, by), y0, y1, edge, top, under);
/** The wall `k` of an outline of its own: a tower, a block that stands back over the roof. */
export const on = (kit: Kit, ring: readonly P[], k: number) => wallOf(kit, ring, k);
/** Four corners told along a wall and out from it (inwards is less than nothing). */
export const plot = (f: Wall, a: number, b: number, d0: number, d1: number): P[] => [f.point(a, d1), f.point(b, d1), f.point(b, d0), f.point(a, d0)];

/** The walls of a block that stands over the roof, up to where its own roof comes down on them. */
export const skin = (kit: Kit, ring: readonly P[], low: number, top: (x: number, z: number) => number, colour: string, skip: readonly number[] = []) => ring.forEach((_, k) => { if (skip.includes(k)) return; const f = on(kit, ring, k), us = Array.from({ length: 13 }, (_, i) => f.l * i / 12); kit.material = colour; band(kit, f, us.map(u => [u, low] as const), us.map(u => { const p = f.point(u, 0); return [u, Math.max(low + .02, top(p[0], p[1]))] as const; }), 0, .04); });
/** How far in from a wall, and along it, a point of the plan lies. */
export const inward = (f: Wall, x: number, z: number): P => { const a = f.point(0, 0), b = f.point(f.l, 0), e = [(b[0] - a[0]) / f.l, (b[1] - a[1]) / f.l]; return [(x - a[0]) * e[0] + (z - a[1]) * e[1], -((x - a[0]) * f.n[0] + (z - a[1]) * f.n[1])]; };

/** A window drawn on a wall that is drawn itself. */
export const light = (kit: Kit, f: Wall, u: number, half: number, y0: number, y1: number, { frame = 'ironWhite', cols = 2, rows = 1, drop = 0, out = .02 }: { frame?: string; cols?: number; rows?: number; drop?: number; out?: number } = {}) => {
  kit.material = 'glass'; f.panel(u - half, u + half, y0, y1, out + .005); kit.material = frame; const t = .05;
  for (let i = 0; i <= cols; i++) { const c = u - half + 2 * half * i / cols; f.block(Math.max(u - half, c - t), Math.min(u + half, c + t), y0, y1, out, out + .05); }
  for (let j = 0; j <= rows; j++) { const c = y0 + (y1 - y0) * j / rows; f.block(u - half, u + half, Math.max(y0, c - t), Math.min(y1, c + t), out, out + .05); }
  if (drop) { kit.material = 'limeIce'; f.block(u - half + .04, u + half - .04, y1 - (y1 - y0) * drop, y1, out, out + .075); }
};
/** A slab out of the wall with an iron rail on its three free sides. */
export const ironBalcony = (kit: Kit, f: Wall, a: number, b: number, out: number, y: number, detail: number, { slab = 'stoneOld', iron = 'iron', high = .95, thick = .2, brackets = 0 } = {}) => {
  kit.material = slab; f.slab(a, b, y - thick, y, -.02, out);
  if (brackets) for (let i = 0; i < brackets; i++) { const u = a + .25 + (b - a - .5) * i / Math.max(1, brackets - 1); f.slab(u - .13, u + .13, y - thick - .3, y - thick, -.02, out * .7); f.slab(u - .13, u + .13, y - thick - .55, y - thick - .3, -.02, out * .35); }
  if (detail < 2) { const c = [f.point(a + .04, 0), f.point(a + .04, out - .05), f.point(b - .04, out - .05), f.point(b - .04, 0)]; for (let i = 0; i < 3; i++) upright(kit, c[i], c[i + 1], y + .08, y + high, iron, detail); }
};
/** A concrete slab with boards on edge for a rail. */
export const slatBalcony = (kit: Kit, f: Wall, a: number, b: number, out: number, y: number, slab: string, boards: string) => {
  kit.material = slab; f.slab(a, b, y - .5, y, -.02, out); f.slab(a + .15, b - .15, y - .62, y - .5, -.02, out - .3); kit.material = boards;
  for (let i = 0; i < 4; i++) { const t = y + .08 + i * .24; f.slab(a - .05, b + .05, t, t + .17, out - .02, out + .04); for (const u of [a - .05, b - .01]) f.slab(u, u + .06, t, t + .17, 0, out); }
};
/** A parapet of concrete on a concrete slab. */
export const boxBalcony = (kit: Kit, f: Wall, a: number, b: number, out: number, y: number, high: number, colour: string) => {
  kit.material = colour; f.slab(a, b, y - .2, y, -.02, out); f.slab(a, b, y, y + high, out - .12, out); for (const u of [a, b - .12]) f.slab(u, u + .12, y, y + high, 0, out - .12);
};
/** Balusters of stone between two rails, at a distance from the wall. */
export const balusters = (kit: Kit, f: Wall, a: number, b: number, at: number, y0: number, y1: number, colour: string, detail: number) => {
  kit.material = colour; f.slab(a, b, y0, y0 + .1, at - .11, at + .11); f.slab(a, b, y1 - .11, y1, at - .13, at + .13);
  if (detail > 1) { f.slab(a, b, y0 + .1, y1 - .11, at - .04, at + .04); return; }
  const n = Math.max(1, Math.round((b - a) / .27)); for (let i = 0; i < n; i++) { const u = a + (b - a) * (i + .5) / n, m = (y0 + y1) / 2 - .06; f.slab(u - .05, u + .05, y0 + .1, y1 - .11, at - .05, at + .05); if (!detail) f.slab(u - .085, u + .085, y0 + .16, m, at - .085, at + .085); }
};
type Box = readonly [number, number, number, number];
/** The openings of the rows of a wall as boxes [from, to, bottom, top], so much wider. */
export const boxes = (rows: readonly (readonly Hole[] | undefined)[], levels: readonly number[], margin = 0): Box[] => rows.flatMap((r, i) => (r ?? []).map(o => [o.u - o.half - margin, o.u + o.half + margin, levels[i] + o.y0 - margin, levels[i] + o.y1 + (o.rise ?? 0) + margin] as const));
/** A layer on a wall that goes round its openings. */
export const clad = (kit: Kit, f: Wall, holes: readonly Box[], a: number, b: number, y0: number, y1: number, deep: number, colour: string) => {
  const cut = holes.filter(q => q[1] > a && q[0] < b && q[3] > y0 && q[2] < y1), ys = [...new Set([y0, y1, ...cut.flatMap(q => [q[2], q[3]]).filter(v => v > y0 && v < y1)])].sort((m, n) => m - n); kit.material = colour;
  for (let i = 1; i < ys.length; i++) { const at = (ys[i - 1] + ys[i]) / 2; let u = a; for (const q of cut.filter(c => c[2] < at && c[3] > at).sort((m, n) => m[0] - n[0])) { if (q[0] > u + .01) f.block(u, q[0], ys[i - 1], ys[i], 0, deep); u = Math.max(u, q[1]); } if (u < b - .01) f.block(u, b, ys[i - 1], ys[i], 0, deep); }
};
/** A flat frame round an opening, with a sill. */
export const frame = (kit: Kit, f: Wall, u: number, half: number, y0: number, y1: number, colour: string, t = .14, sill = .12) => {
  kit.material = colour; f.block(u - half - t, u + half + t, y1, y1 + t, 0, .05); f.block(u - half - t, u - half, y0, y1, 0, .05); f.block(u + half, u + half + t, y0, y1, 0, .05); if (sill) f.block(u - half - t - .05, u + half + t + .05, y0 - sill, y0, 0, .13);
};
/** A ring of stone over a round head. */
export const archBand = (kit: Kit, f: Wall, u: number, y: number, r: number, t: number, colour: string, detail: number, d0 = 0, d1 = .07, up = 1) => {
  const n = detail > 1 ? 6 : detail ? 9 : 14; kit.material = colour; band(kit, f, arc(u, y, r, Math.PI, 0, n, up), arc(u, y, r + t, Math.PI, 0, n, (r * up + t) / (r + t)), d0, d1);
};
/** A wall with round openings through it, standing free of the house: piers, arches, and what is over them up to `top`. */
export const arcade = (kit: Kit, f: Wall, a: number, b: number, arches: readonly (readonly [number, number])[], foot: number, spring: number, rise: number, top: number, d0: number, d1: number, colour: string, detail: number) => {
  const n = detail > 1 ? 6 : detail ? 10 : 16; kit.material = colour; let u = a;
  for (const [c, half] of arches) { f.slab(u, c - half, foot, top, d0, d1); const low = arc(c, spring, half, Math.PI, 0, n, rise / half); band(kit, f, low, low.map(([x]) => [x, top] as const) as Line, d0, d1, false); u = c + half; }
  f.slab(u, b, foot, top, d0, d1);
};
/** Steps along a wall, `at` metres out from it, with the low wall on the side away from the house. */
export const stair = (kit: Kit, f: Wall, from: number, to: number, at: number, half: number, top: number, low: number, foot: number, n: number, colour: string, detail: number) => {
  const a = f.point(from, at), b = f.point(to, at), e = [b[0] - a[0], b[1] - a[1]]; flight(kit, a, b, half, top, low, foot, n, -e[1] * f.n[0] + e[0] * f.n[1] > 0 ? 1 : -1, colour, detail);
};
/** Steps straight out from a wall. */
export const steps = (kit: Kit, f: Wall, u: number, half: number, near: number, far: number, top: number, low: number, n: number, colour: string, detail: number) => {
  const N = detail ? Math.ceil(n / 2) : n; kit.material = colour; for (let i = 0; i < N; i++) { const a = near + (far - near) * i / N, b = near + (far - near) * (i + 1) / N; f.slab(u - half, u + half, low - .4, top - (top - low) * i / N, a, b); }
};
/** Points [x, z, top, foot] at so many metres along a straight line. */
export const along = (p: P, q: P, list: readonly (readonly [number, number, number])[]): [number, number, number, number][] => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return list.map(([s, top, foot]) => [p[0] + (q[0] - p[0]) * s / l, p[1] + (q[1] - p[1]) * s / l, top, foot]); };
/** A garden wall with piers and a rail of iron between them; `gate` is a part without the wall. */
export const paling = (kit: Kit, line: readonly (readonly [number, number, number, number])[], detail: number, { wall = 'limeAsh', pier = 'stoneOld', iron = 'iron', high = 1.2, over = .2, step = 3.4, half = .15, sheet = '', gate = false, thick = .2 } = {}) => {
  if (!gate) garden(kit, line, half, wall); else garden(kit, line.map(([x, z, , foot]) => [x, z, foot + .06, foot - 1.4] as const), half + .08, 'stoneOld'); // (the step under the leaves)
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)), at = (t: number) => a.map((v, j) => v + (b[j] - v) * t), g = thick / l;
    if (pier) for (let k = i > 1 ? 1 : 0; k <= n; k++) { const [x, z, y, foot] = at(k / n), box = (c: number): P[] => [[x - c, z - c], [x + c, z - c], [x + c, z + c], [x - c, z + c]]; prism(kit, box(thick), gate ? foot : y - .05, y + high + over, pier, pier); prism(kit, box(thick + .07), y + high + over, y + high + over + .13, pier, pier, pier); }
    for (let k = 0; k < n; k++) { const p = at(k / n + g), q = at((k + 1) / n - g), low = gate ? Math.max(p[3], q[3]) + .1 : Math.max(p[2], q[2]) + .08, top = Math.min(p[2], q[2]) + high; if (sheet) garden(kit, [[p[0], p[1], gate ? top - .5 : low + high * .45, low], [q[0], q[1], gate ? top - .5 : low + high * .45, low]], .02, sheet); if (detail < 2) { upright(kit, [p[0], p[1]], [q[0], q[1]], low, top, iron, detail); } }
  }
};
/** A chimney at a point: half its width each way, from under the roof to its top. */
export const stack = (kit: Kit, x: number, z: number, half: number, low: number, top: number, colour = 'limeOld', cap = 'tileOld') => { const box = (c: number): P[] => [[x - c, z - c], [x + c, z - c], [x + c, z + c], [x - c, z + c]]; prism(kit, box(half), low, top, colour, colour); prism(kit, box(half + .09), top, top + .14, cap, cap, cap); };
/** Four slopes up to one point over a box. */
export const pyramid = (kit: Kit, ring: readonly P[], y: number, top: number, colour: string, out = .35) => {
  const base = wider(ring, out), c = mid(ring); kit.material = colour; base.forEach((p, i) => { const q = base[(i + 1) % base.length], m = new Vector3((p[0] + q[0]) / 2 - c[0], 1, (p[1] + q[1]) / 2 - c[1]); kit.tri(new Vector3(p[0], y, p[1]), new Vector3(q[0], y, q[1]), new Vector3(c[0], top, c[1]), m); }); prism(kit, base, y - .14, y, colour, colour, 'limeOld');
};
