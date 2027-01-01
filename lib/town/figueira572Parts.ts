import { Vector3 } from 'three';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { Front } from './castro479.ts';
import { boards, w } from './flores483.ts';
import { sheet, type Wall } from './vieira523.ts';
import { bow, poly, rails } from './bandeira540.ts';
import type { Kit } from './almeida562.ts';
import { around } from './surveyKit.ts';
import { figueira572At, figueira572Left, figueira572Steps } from './figueira572.ts';

// Small parts shared by the fronts of Rua da Figueira da Foz, 2026 (ticket 572). Heights over the sea, metres along the wall of the map from its left end.

type Draw = NonNullable<Parameters<typeof sheet>[4]>;
/** What stands on the pavement and is no door begins this far over the floor: the pavement climbs along the front. */
const STEP = .32;
/** From, to, foot, head. */
export type Box = readonly [number, number, number, number];
export const STONE = 'limeCream', CASE = { grid: [2, 3] as const, frame: 'white' }, SHUT = { grid: [2, 1] as const, frame: 'white', rollerDrop: .97, rollerFinish: 'white' };
export const win = ([a, b, p, q]: Box, more: Partial<Hole> = CASE): Hole => w((a + b) / 2, (b - a) / 2, p, q, more);
export const wins = (list: readonly Box[], more: Partial<Hole> = CASE) => list.map(o => win(o, more));
export const leaf = (a: number, b: number, top: number, colour: string, more: Partial<Hole> = {}): Hole => boards((a + b) / 2, (b - a) / 2, top, colour, { y0: -99, ...more });
/** A door of glass in a frame, or a shopfront left empty. */
export const glass = (a: number, b: number, top: number, more: Partial<Hole> = {}): Hole => w((a + b) / 2, (b - a) / 2, -99, top, { grid: [2, 2], frame: 'white', ...more });
/** Boards and bars laid over a door of glass: white up to `solid`, a bar between the leaves and the light over them, a post in the middle of two leaves. */
export const leaves = (kit: Kit, f: Wall, a: number, b: number, foot: number, [solid, bar0, bar1]: readonly [number, number, number], detail: number, of: string, two = true, rim = .07) => {
  const d = detail ? .1 : -.04, c = (a + b) / 2; kit.material = of; f.slab(a, b, foot, solid, -.3, d); f.slab(a, b, bar0, bar1, -.3, d + .01);
  for (const [p, q] of two ? [[a, a + rim], [c - rim, c + rim], [b - rim, b]] : [[a, a + rim], [b - rim, b]]) f.slab(p, q, solid, bar0, -.3, d);
  if (!detail && solid - foot > .5) { kit.material = 'limeSmoke'; for (const [p, q] of two ? [[a, c], [c, b]] : [[a, b]]) for (let u = p + .16; u < q - .1; u += .13) f.slab(u - .006, u + .006, foot + .08, solid - .1, d, d + .004); f.slab(c - .006, c + .006, foot, two ? bar0 : foot + .01, d, d + .005); } };
/** The same opening with a flat bow over it. */
export const bent = (o: Hole, rise = .2): Hole => ({ ...o, y1: o.y1 - rise, rise });

/** The wall counted from the left end of the map's wall. */
const moved = (f: Wall, by: number): Wall => ({ ...f, point: (u, d) => f.point(u - by, d), slab: (a, b, ...more) => f.slab(a - by, b - by, ...more), block: (a, b, ...more) => f.block(a - by, b - by, ...more), panel: (a, b, ...more) => f.panel(a - by, b - by, ...more) });
const walls = (kit: Kit, h: House, of: string) => { kit.material = of; for (const [p, q, foot, y0, y1] of figueira572Steps[h.seed] ?? []) {
  const [x, z] = figueira572At(h.seed, p), [u, t] = figueira572At(h.seed, q), l = Math.hypot(u - x, t - z), n = [-(t - z) / l * .07, (u - x) / l * .07];
  const ring = (a: number, b: number) => [[x - n[0], a, z - n[1]], [x + n[0], a, z + n[1]], [u + n[0], b, t + n[1]], [u - n[0], b, t - n[1]]].map(c => new Vector3(...c as [number, number, number])).reverse(); kit.loft(ring(foot, foot), ring(y0, y1), [true, true]); } };
export const length = (h: House, k: number) => { const r = h.outline!, [x, z] = r[k], [u, v] = r[(k + 1) % r.length]; return Math.hypot(u - x, v - z); };
/** Lights of a wall that no street sees: one in three metres on each floor, a door in the middle below. A guess. */
export const yard = (h: House, k: number, floors: readonly number[], way = true): Hole[] => { const l = length(h, k), n = Math.floor(l / 2.8); if (n < 1) return [];
  return floors.flatMap((y, j) => Array.from({ length: n }, (_, i) => { const u = l * (i + .5) / n; return way && !j && i === n >> 1 ? boards(u, .42, y + 2.02, 'timberWorn', { y0: -99 }) : w(u, .45, y + .95, y + 2, CASE); })); };
/** A house of this street: `floors` are the levels of its storeys and of its eave, `rows` its street front first; walls not named stay blind. */
export const make = (h: House, levels: number[], front: readonly Hole[], look: Partial<Look>, draw?: Draw, rows: Record<number, Hole[]> = {}, climbs = true): Front => { const [by] = figueira572Left(h.seed);
  return sheet(h, levels, { ...Object.fromEntries(h.outline!.map((_, i) => [i, [] as Hole[]])), ...rows, 0: front.map(o => ({ ...o, u: o.u - by, ...(o.y0 < -50 && o.pane !== 'door' && !o.own && { y0: h.floor + STEP, ...(climbs && { raisedEntry: true }) }) })) }, { wide: .14, ...look }, x => { walls(x.kit, h, look.wall!); draw?.({ ...x, f: moved(x.f, by) }); }); };

/** The same on a pavement that falls along the front: the glass keeps its foot where it is. */
export const makeDown: typeof make = (h, levels, front, look, draw, rows) => make(h, levels, front, look, draw, rows, false);

// ---- stone and plaster
export const band = (kit: Kit, f: Wall, a: number, b: number, y0: number, y1: number, of: string, by = .05) => { kit.material = of; f.slab(a, b, y0, y1, -.02, by); };
/** A moulded cornice, widest at its top. */
export const mould = (kit: Kit, f: Wall, a: number, b: number, y0: number, y1: number, by: number, of: string) => { kit.material = of; for (const [p, q, t] of [[0, .3, .3], [.3, .7, .65], [.7, 1, 1]]) f.slab(a, b, y0 + (y1 - y0) * p, y0 + (y1 - y0) * q, -.02, by * t); };
/** The foot of a wall in its own colour, stopping at the openings. */
export const plinth = (kit: Kit, f: Wall, a: number, b: number, y0: number, y1: number, holes: readonly Box[], of: string, by = .035) => { kit.material = of; around(f, a, b, y0, y1, by, holes.map(([p, q, r, s]) => [(p + q) / 2, (q - p) / 2, r, s] as const)); };
export const pipe = (kit: Kit, f: Wall, u: number, y0: number, y1: number, of = 'white') => { kit.material = of; f.slab(u - .05, u + .05, y0, y1, .02, .12); };
/** Two scrolled brackets seen as plain swelling blocks. */
export const brackets = (kit: Kit, f: Wall, at: readonly number[], y: number, out: number, of: string, high = .35, half = .11) => { kit.material = of; for (const u of at) for (const [p, q, t] of [[0, .4, 1], [.4, .75, .7], [.75, 1, .4]]) f.slab(u - half, u + half, y - high * q, y - high * p, -.02, out * .85 * t); };
/** A ledge under a window. */
export const sill = (kit: Kit, f: Wall, [a, b, y]: Box | readonly number[], of = STONE) => { kit.material = of; f.slab(a - .2, b + .2, y - .22, y - .12, -.02, .1); };
/** Lintel of stone over an arched or a straight door, with a keystone. */
export const key = (kit: Kit, f: Wall, u: number, y: number, of: string) => { kit.material = of; poly(kit, f, [[u - .09, y - .02], [u + .09, y - .02], [u + .13, y + .3], [u - .13, y + .3]], 0, .09); };

// ---- iron
export type Iron = 'bars' | 'lattice' | 'scroll';
const weave = (kit: Kit, f: Wall, a: number, b: number, y0: number, y1: number, at: number, step: number) => { const n = Math.max(1, Math.round((b - a) / step)), s = (b - a) / n, t = .011; for (let i = 0; i < n; i++) for (const m of [0, 1]) { const p = a + s * (i + m), q = a + s * (i + 1 - m); poly(kit, f, [[p - t, y0], [p + t, y0], [q + t, y1], [q - t, y1]], at - .008, at + .008); } };
const curl = (kit: Kit, f: Wall, u: number, y: number, r: number, at: number) => { const a = bow(u, r, y, r, 5), b = bow(u, r - .022, y, r - .022, 5); for (const m of [1, -1]) for (let i = 0; i < 5; i++) { const q = [a[i], a[i + 1], b[i + 1], b[i]].map(([x, t]) => [x, y + (t - y) * m] as const); poly(kit, f, m > 0 ? q : [...q].reverse(), at - .008, at + .008); } };
/** One plane of a rail between two heights. */
export const screen = (kit: Kit, f: Wall, a: number, b: number, y0: number, y1: number, at: number, detail: number, of: string, kind: Iron = 'bars') => { kit.material = of; if (detail || kind === 'bars') { rails(f, a, b, y0, y1, at, detail, .12); return; }
  f.slab(a, b, y1 - .05, y1, at - .025, at + .025); f.slab(a, b, y0 + .05, y0 + .08, at - .015, at + .015); if (kind === 'lattice') { weave(kit, f, a, b, y0 + .07, y1 - .04, at, .19); return; }
  const n = Math.max(1, Math.round((b - a) / .36)), s = (b - a) / n; for (let i = 0; i <= n; i++) f.slab(Math.max(a, a + s * i - .01), Math.min(b, a + s * i + .01), y0, y1 - .05, at - .01, at + .01); for (let i = 0; i < n; i++) for (const [e, r] of [[.27, .13], [.62, .15]]) curl(kit, f, a + s * (i + .5), y0 + (y1 - y0) * e, r, at); };
/** A balcony: its slab with a small moulding, the rail before it and back to the wall at both ends. */
export const balcony = (kit: Kit, f: Wall, a: number, b: number, y: number, detail: number, { out = .55, high = 1, of = STONE, iron = 'iron', kind = 'bars' as Iron, thick = .18, ends = [true, true] as readonly [boolean, boolean] } = {}) => {
  kit.material = of; f.slab(a, b, y - thick * .55, y, -.02, out); f.slab(a + .06, b - .06, y - thick, y - thick * .55, -.02, out - .07); screen(kit, f, a + .03, b - .03, y, y + high, out - .05, detail, iron, kind); kit.material = iron;
  ends.forEach((on, i) => { if (!on) return; const u = i ? b - .04 : a + .04; f.slab(u - .02, u + .02, y + high - .05, y + high, 0, out - .05); f.slab(u - .01, u + .01, y + .06, y + .09, 0, out - .05); if (detail < 2) for (let d = .12; d < out - .1; d += detail ? .3 : .13) f.slab(u - .01, u + .01, y, y + high - .05, d - .01, d + .01); }); };
/** A rail laid on the face of a French window. */
export const guard = (kit: Kit, f: Wall, a: number, b: number, y: number, detail: number, iron = 'iron', kind: Iron = 'bars', high = 1) => screen(kit, f, a - .03, b + .03, y, y + high, .1, detail, iron, kind);
/** Balusters turned of stone, or cast. */
export const turned = (kit: Kit, f: Wall, a: number, b: number, y0: number, y1: number, at: number, detail: number, of: string) => { kit.material = of; f.slab(a, b, y0, y0 + .1, at - .1, at + .08); f.slab(a, b, y1 - .1, y1, at - .1, at + .1); if (detail > 1) { f.slab(a, b, y0, y1, at - .04, at); return; }
  const n = Math.max(1, Math.round((b - a) / (detail ? .4 : .2))); for (let i = 0; i < n; i++) { const u = a + (b - a) * (i + .5) / n; f.slab(u - .035, u + .035, y0 + .1, y1 - .1, at - .05, at + .02); f.slab(u - .06, u + .06, y0 + .2, y0 + .42, at - .07, at + .04); } };
/** A tiled hood on a moulding over a window. */
export const tiles = (kit: Kit, f: Wall, a: number, b: number, y: number, out: number, under = STONE) => { const at = (u: number, d: number, t: number) => { const [x, z] = f.point(u, d); return new Vector3(x, t, z); }; kit.material = under; f.slab(a + .05, b - .05, y - .22, y - .05, -.02, out * .5); kit.material = 'tile'; kit.loft([at(a, 0, y - .05), at(b, 0, y - .05), at(b, out, y - .05), at(a, out, y - .05)], [at(a, 0, y + .22), at(b, 0, y + .22), at(b, out, y), at(a, out, y)], [true, true]); };
/** A gutter under the eave, on the moulding that closes the wall. */
export const gutter = (kit: Kit, f: Wall, a: number, b: number, y: number, of = 'limeSmoke', out = .2) => { kit.material = of; f.slab(a, b, y - .13, y, -.02, out); f.slab(a, b, y - .2, y - .13, -.02, out * .55); };
