import { frameOf, MeshKit, type Builder } from '../build.ts';
import { figure } from '../../../src/world3d/landmarks/parts.ts';
import { DOWN, turned, UP, type V3 } from './medievalKit.ts';
import { balcony, boxFaces, facade, ledge, rail, shaped, v3, type Detail, type Facade, type Ground } from './modernParts.ts';

/**
 * Colégio Novo (Santo Agostinho, Sapiência), from 1593, lived in from 1604, stands; and the arch of the Porta Nova beside it, down about 1887.
 * Sizes, sources and what is guessed: sites/coimbra-timeline/dossiers/novo-brief.md. Plans: the University's book of sheets (2012), p. 462;
 * fronts measured in 1971 and 1977 (SIPA); roofs by the laser survey of 2024; what the works that ended in 1985 changed by photographs of 2007-2024.
 *
 * One building in one frame: `u` runs north along the street front from the south-east corner, `v` inward to the west, y over 61.5 m.
 * Three rows of data/monuments.json draw its parts: `cloister` (with the church block), `point` (the northern end), `south`.
 */
export const HOME = { at: [-183.2, -88.9], turn: 203.21, floor: 61.5 } as const;
type UV = readonly [number, number];
/** high cornice, low cornice, floor of the cloister and of the main storey, terraces over the second cloister's walks */
export const HIGH = 14.9, LOW = 9.3, FLOOR = 0.5, TERRACE = 5.9;
/** corners of the outline, today's map */
export const PLAN = { SE: [0, 0], TIP: [92.6, 0], N1: [85, 11.5], N2: [77.2, 23.2], N3: [66.9, 32.2], NW: [59.7, 37.5], W2: [26.3, 41.8], W1: [3, 41.9], SW: [-11.5, 40.7] } as const satisfies Record<string, UV>;
/** the church block, the two depths of the street wing, where it deepens, the inner sides of the west and north ranges */
const C0 = 6.9, C1 = 21.7, CM = 14.3, THIN = 8.2, DEEP = 12.4, JOG = 48.7, WI = 27.2, NO = 59.6, CUT = 46.5;
/** opening of the cloister: u, v */
export const COURT = [26.7, 12.1, 46.9, 27.2] as const;
/** windows of the street front along u: upper row; the middle one as blind, large, tall and small; the lower one */
export const EAST = {
  up: [2.6, 5.55, 9.8, 14.25, 19, 23.5, 28.5, 33.7, 38.9, 43.85, 49.2, 54.7, 60.4, 66.2, 71.3, 75.4, 79.4, 83.9], blind: [2.6, 5.55, 9.8, 19], tall: [23.5, 28.5, 33.7, 38.9, 43.85],
  small: [49.2, 54.7, 60.4, 66.2, 71.3, 75.4, 79.4, 83.9, 87.4], low: [38.9, 43.85, 49.2, 54.7, 60.4, 66.2, 75.4, 79.4, 83.9, 87.4], slits: [28.5, 33.7], door: 71.3,
} as const;
/** the same of the valley front: upper storey, main floor, cellar */
export const WEST = {
  up: [55.8, 50, 44.6, 39.9, 35.6, 31.4, 27.9, 24, 19.5, 14.35, 9.2, 5.1, 0.5, -3.9, -8.1], main: [57.7, 55.8, 53.9, 50.1, 44.2, 39.9, 35.5, 31.3, 28, 23.9, 19.4, 14.35, 9.1, 4.9, 0.6, -3.9, -8.2],
  cellar: [57.7, 55.8, 53.9, 29.6, 23.9, 19.4, 14.35, 9.1, 4.9, 0.6, -3.9, -8.2],
  /** the three under the gable, closer together than those below; the three with a balcony of stone; those of the main floor in splayed stone */
  gable: [18.6, 14.35, 10], balcony: [19.5, 14.35, 9.2], splay: [44.2, 39.9, 35.5, 31.3, 28, 0.6, -3.9, -8.2],
} as const;
const STONE = 'stoneOld', FINE = 'stone', TILE = 'tileOld';
/** What the year decides. The pyramids came down after the earthquake of 1755; when they were set up again is not known, 1800 is a guess. */
export const state = (year: number) => ({ pyramids: year < 1756 || year >= 1800, door: year >= 1859, arch: year < 1887, rebuilt: year >= 1985, tiles: year >= 1730, wheel: year >= 1860 && year < 1940, mouth: year < 1860 });

// ------------------------------------------------------------------------------------------------------------ small tools
const P = (u: number, v: number, y: number) => v3(-v, y, -u);
const poly = (kit: MeshKit, pts: readonly (readonly [number, number, number])[], out = UP) => kit.fan(pts.map(([u, v, y]) => P(u, v, y)), out);
/** The wall from a to b, a on the left as one stands before it; its own u starts at a. */
function run(kit: MeshKit, a: UV, b: UV) { const dx = a[1] - b[1], dz = a[0] - b[0], len = Math.hypot(dx, dz); return { f: facade(kit, -a[1], -a[0], -dz / len, dx / len), len }; }
/** u of the south front at v */
const southAt = (v: number) => PLAN.SW[0] * v / PLAN.SW[1];
/** A window: its middle along the wall, sill, head, half its width. */
type Hole = { s: number; y: number; t: number; w: number; frame?: number; back?: string; door?: boolean; blind?: boolean; rail?: boolean; bars?: readonly [number, number]; /** a grating before it */ grate?: boolean; /** the window itself, half its width and its head, within stone that splays out to w and t */ splay?: readonly [number, number] };
const holes = (us: readonly number[], y: number, t: number, w: number, more: Partial<Hole> = {}): Hole[] => us.map((s) => ({ s, y, t, w, ...more }));
/** A wall with its windows cut out of it. */
function cut(f: Facade, s0: number, s1: number, y0: number, y1: number, hs: readonly Hole[]) {
  const ys = [...new Set([y0, y1, ...hs.flatMap((h) => [h.y, h.t])])].filter((y) => y >= y0 && y <= y1).sort((a, b) => a - b); let open = new Map<string, number>();
  const shut = (key: string, from: number, to: number) => { const [a, b] = key.split('|').map(Number); f.panel(a, b, from, to, 0); };
  for (let i = 0; i + 1 < ys.length; i++) {
    const next = new Map<string, number>(); let from = s0;
    const add = (to: number) => { if (to - from > 1e-4) { const key = `${from}|${to}`; next.set(key, open.get(key) ?? ys[i]); } };
    for (const h of hs.filter((h) => h.y < ys[i + 1] - 1e-6 && h.t > ys[i] + 1e-6).sort((a, b) => a.s - b.s)) { add(h.s - h.w); from = h.s + h.w; }
    add(s1);
    for (const [key, at] of open) if (!next.has(key)) shut(key, at, ys[i]);
    open = next;
  }
  for (const [key, at] of open) shut(key, at, y1);
}
function pane(f: Facade, h: Hole, detail: Detail) {
  const { kit, at, panel } = f, [w, t] = h.splay ?? [h.w, h.t], a = h.s - w, b = h.s + w, fw = h.splay ? h.w - w : h.frame ?? 0.19, back = h.blind ? 'white' : h.back ?? 'glass', low = h.door ? h.y : h.y - fw;
  if (detail === 1) { kit.material = STONE; panel(a - fw, b + fw, low, t + fw, 0.05); kit.material = back; panel(a, b, h.y, t, 0.1); return; }
  const D = 0.06, I = h.splay ? -0.42 : h.blind ? -0.05 : -0.24, side = at(1, 0, 0).sub(at(0, 0, 0)), other = side.clone().negate();
  kit.material = STONE;
  if (h.splay) {
    for (const e of [-1, 1]) kit.quad(at(h.s + e * h.w, h.y, 0), at(h.s + e * h.w, h.t, 0), at(h.s + e * w, t, I), at(h.s + e * w, h.y, I), (e < 0 ? side : other).clone().add(f.out));
    kit.quad(at(h.s - h.w, h.t, 0), at(h.s + h.w, h.t, 0), at(b, t, I), at(a, t, I), DOWN); kit.quad(at(h.s - h.w, h.y, 0), at(h.s + h.w, h.y, 0), at(b, h.y, I), at(a, h.y, I), UP);
  } else {
  panel(a - fw, a, low, h.t + fw, D); panel(b, b + fw, low, h.t + fw, D); panel(a, b, h.t, h.t + fw, D); if (!h.door) panel(a, b, low, h.y, D);
  const upright = (u: number, y0: number, y1: number, d0: number, d1: number, out: V3) => kit.quad(at(u, y0, d0), at(u, y0, d1), at(u, y1, d1), at(u, y1, d0), out), flat = (u0: number, u1: number, y: number, d0: number, d1: number, out: V3) => kit.quad(at(u0, y, d0), at(u1, y, d0), at(u1, y, d1), at(u0, y, d1), out);
  upright(a - fw, low, h.t + fw, 0, D, other); upright(b + fw, low, h.t + fw, 0, D, side); flat(a - fw, b + fw, h.t + fw, 0, D, UP);
  upright(a, h.y, h.t, I, D, side); upright(b, h.y, h.t, I, D, other); flat(a, b, h.t, I, D, DOWN); flat(a, b, h.y, I, D, UP);
  }
  kit.material = back; panel(a, b, h.y, t, I);
  if (h.blind) return;
  const [n, m] = h.back ? [h.door ? 2 : 0, 0] : h.bars ?? [2, 3]; kit.material = h.back ? 'timberDark' : 'white';
  for (let i = 1; i < n; i++) { const u = a + (b - a) * i / n; panel(u - 0.03, u + 0.03, h.y, t, I + 0.03); }
  for (let i = 1; i < m; i++) { const y = h.y + (t - h.y) * i / m; panel(a, b, y - 0.03, y + 0.03, I + 0.03); }
  if (h.rail) { const d = h.splay ? I + 0.1 : 0; kit.material = 'iron'; panel(a, b, h.y + 0.9, h.y + 0.96, d); for (let i = 1; i < 5; i++) { const u = a + (b - a) * i / 5; panel(u - 0.013, u + 0.013, h.y, h.y + 0.9, d); } }
  if (h.grate) { kit.material = 'iron'; for (let i = 1; i < 6; i++) { const u = a + (b - a) * i / 6, y = h.y + (t - h.y) * i / 6; panel(u - 0.014, u + 0.014, h.y, t, -0.03); panel(a, b, y - 0.014, y + 0.014, -0.03); } }
}
/** A wall from s0 to s1 with all its windows; those the ground reaches are left out. */
function wall(f: Facade, s0: number, s1: number, y0: number, y1: number, all: readonly Hole[], detail: Detail, land?: Ground, matter = 'white') {
  const { kit } = f, hs = all.filter((h) => { if (h.s < s0 || h.s > s1 || h.t > y1 || h.y < y0) return false; if (!land) return true; const p = f.at(h.s, 0, 0.7); return land(p.x, p.z) < h.y + (h.door ? 0.5 : -0.1); });
  kit.material = matter;
  if (detail === 0) { cut(f, s0, s1, y0, y1, hs); for (const h of hs) pane(f, h, 0); return; }
  f.panel(s0, s1, y0, y1, 0);
  if (detail === 1) for (const h of hs) pane(f, h, 1);
  else for (const [i, h] of hs.filter((h) => !h.blind && h.t - h.y > 1.2).entries()) if (i % 2 === 0) { kit.material = h.back ?? 'glass'; const w = h.splay?.[0] ?? h.w; f.panel(h.s - w * 1.4, h.s + w * 1.4, h.y, h.splay?.[1] ?? h.t, 0.1); }
}
/** Where a wall ends in the ground. */
function footOn(f: Facade, len: number, land: Ground, most = 0) { let low = most; for (let i = 0; i <= 8; i++) for (const d of [0.1, 0.9]) { const p = f.at(len * i / 8, 0, d); low = Math.min(low, land(p.x, p.z)); } return low - 1; }
/** An upright strip on a wall whose ends are out of sight: its front and its two sides, or one of them. */
function strip(f: Facade, s0: number, s1: number, y0: number, y1: number, d: number, left = true, right = true) {
  f.panel(s0, s1, y0, y1, d); for (const [s, n] of [[s0, -1], [s1, 1]] as const) if (n < 0 ? left : right) f.kit.quad(f.at(s, y0, 0), f.at(s, y1, 0), f.at(s, y1, d), f.at(s, y0, d), f.at(s + n, 0, 0).sub(f.at(s, 0, 0)));
}
/** The cornice of a wall; `a` and `b`: how far it goes round its ends. */
function cornice(f: Facade, s0: number, s1: number, y: number, detail: Detail, a = 0, b = 0) {
  if (detail === 2) return;
  f.kit.material = STONE; ledge(f, s0 - a, s1 + b, y - 0.34, y, 0.42, detail); if (detail === 0) ledge(f, s0 - a * 0.4, s1 + b * 0.4, y - 0.56, y - 0.34, 0.17, detail);
}
/** A pier of ashlar up a wall, with foot and capital; one that hangs ends on a corbel. */
function pier(f: Facade, s: number, half: number, y0: number, y1: number, d: number, detail: Detail, hangs = false) {
  if (detail === 2) return;
  f.kit.material = STONE;
  if (detail === 1) { f.block(s - half, s + half, y0, y1, 0, d); return; }
  f.block(s - half, s + half, y0, y1 - 0.62, 0, d); f.block(s - half - 0.06, s + half + 0.06, y1 - 0.62, y1 - 0.42, 0, d + 0.07); f.block(s - half - 0.13, s + half + 0.13, y1 - 0.42, y1, 0, d + 0.15);
  if (hangs) { f.block(s - half - 0.1, s + half + 0.1, y0 - 0.22, y0, 0, d + 0.1); f.block(s - half + 0.12, s + half - 0.12, y0 - 0.45, y0 - 0.22, 0, d * 0.7); }
}
/** The sloping mouldings of a gable, standing over the tiles behind it. */
function rake(f: Facade, c: number, half: number, y0: number, y1: number, back: number, out: number, thick: number, detail: Detail) {
  const { kit, at } = f; kit.material = STONE;
  for (const s of [-1, 1]) {
    const p = (k: number, dy: number, d: number) => at(c + s * half * (1 - k), y0 + (y1 - y0) * k + dy, d), side = at(s, 0, 0).sub(at(0, 0, 0)), up = side.clone().multiplyScalar(y1 - y0).add(v3(0, half, 0));
    kit.quad(p(0, 0, back), p(1, 0, back), p(1, 0, out), p(0, 0, out), up); kit.quad(p(0, 0, out), p(1, 0, out), p(1, -thick, out), p(0, -thick, out), f.out);
    if (detail === 2) continue;
    kit.quad(p(0, 0, back), p(1, 0, back), p(1, -thick, back), p(0, -thick, back), f.out.clone().negate());
    kit.quad(p(0, -thick, 0), p(1, -thick, 0), p(1, -thick, out), p(0, -thick, out), up.clone().negate()); kit.quad(p(0, 0, back), p(0, 0, out), p(0, -thick, out), p(0, -thick, back), side);
  }
}
/** A ribbon of stucco along a line of points, its bends mitred; a line that ends where it began is closed. */
function ribbon(f: Facade, line: readonly UV[], w: number, d: number) {
  const { kit, at } = f, m = line.length - 1, ring = Math.hypot(line[0][0] - line[m][0], line[0][1] - line[m][1]) < 1e-6, unit = (a: UV, b: UV): UV => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const side = line.map((_, i): UV => { const a = i ? unit(line[i - 1], line[i]) : ring ? unit(line[m - 1], line[m]) : unit(line[0], line[1]), b = i < m ? unit(line[i], line[i + 1]) : ring ? unit(line[0], line[1]) : a, x = a[0] + b[0], y = a[1] + b[1], k = w / 2 / Math.max(0.5, (x * b[0] + y * b[1]) / Math.hypot(x, y)) / Math.hypot(x, y); return [-y * k, x * k]; });
  const q = (i: number, s: number, e: number) => at(line[i][0] + side[i][0] * s, line[i][1] + side[i][1] * s, e);
  for (let i = 0; i < m; i++) {
    kit.quad(q(i, 1, d), q(i + 1, 1, d), q(i + 1, -1, d), q(i, -1, d), f.out);
    for (const s of [-1, 1]) kit.quad(q(i, s, 0), q(i + 1, s, 0), q(i + 1, s, d), q(i, s, d), at(side[i][0] * s, side[i][1] * s, 0).sub(at(0, 0, 0)));
  }
}
const spiral = (x: number, y: number, r: number, from: number, turns: number, flip = 1, n = 9): UV[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = from + turns * Math.PI * 2 * t, q = r * (1 - 0.72 * t); return [x + flip * Math.cos(a) * q, y + Math.sin(a) * q]; });
/** A block of stone on a corner with a ball. */
function ball(kit: MeshKit, p: V3, y: number, detail: Detail) {
  if (detail === 2) return;
  kit.material = STONE; for (const { f, half } of boxFaces(kit, p.x - 0.42, p.z - 0.42, p.x + 0.42, p.z + 0.42)) f.panel(-half, half, y - 0.4, y + 0.85, 0);
  turned(kit, p.x, p.z, detail ? [[0.5, y + 0.85], [0.36, y + 1.5], [0, y + 1.92]] : [[0.55, y + 0.85], [0.55, y + 1], [0.13, y + 1.1], [0.31, y + 1.34], [0.36, y + 1.58], [0.25, y + 1.84], [0, y + 1.92]], detail ? 4 : 6, Math.PI / 4);
}
/** A little pyramid with a ball at its tip, on its pedestal. */
function pyramid(kit: MeshKit, p: V3, y: number, detail: Detail) {
  kit.material = STONE; const q = Math.PI / 4;
  for (const { f, half } of boxFaces(kit, p.x - 0.42, p.z - 0.42, p.x + 0.42, p.z + 0.42)) f.panel(-half, half, y, y + 1.4, 0);
  turned(kit, p.x, p.z, detail ? [[0.6, y + 1.4], [0, y + 5.2]] : [[0.72, y + 1.4], [0.72, y + 1.58], [0.5, y + 1.7], [0.12, y + 4.75]], 4, q); if (!detail) turned(kit, p.x, p.z, [[0.06, y + 4.75], [0.2, y + 4.88], [0.23, y + 5.02], [0.15, y + 5.18], [0, y + 5.24]], 7);
}
/** The field of a gable from l to r, up to y1 at its middle, with a figure in a niche between two small columns; m: the middle of the niche. */
function shrine(f: Facade, l: number, r: number, m: number, y1: number, field: string, detail: Detail) {
  const { kit, at } = f, n0 = 15.35, n1 = 17.1, h = 0.55, mid = (l + r) / 2, top = (u: number) => HIGH + (y1 - HIGH) * (1 - Math.abs(u - mid) * 2 / (r - l)), g = (u: number, y: number) => at(u, y, 0); kit.material = field;
  if (detail === 2) { kit.tri(g(l, HIGH), g(r, HIGH), g(mid, y1), f.out); return; }
  for (const [e, o] of [[m - h, l], [m + h, r]]) kit.fan([g(e, HIGH), g(o, HIGH), g(e, top(e))], f.out); f.panel(m - h, m + h, HIGH, n0, 0);
  f.wall(m - h, m + h, n0, top(m - h), [{ u: m, half: 0.5, y0: n0, spring: n1, rise: 0.5 }], detail ? 3 : 14, { depth: 0.5, reveal: FINE, back: FINE }); kit.material = FINE; kit.quad(at(m - 0.5, n0, -0.5), at(m + 0.5, n0, -0.5), at(m + 0.5, n0, 0), at(m - 0.5, n0, 0), UP); kit.material = field; kit.tri(g(m - h, top(m - h)), g(m + h, top(m + h)), g(mid, y1), f.out);
  if (detail) { const p = at(m, 0, -0.08); kit.material = 'carvedAncaPale'; figure(kit, p.x, p.z, n0 + 0.12, 1.9, detail); } kit.material = STONE; // (near at hand the saint is a carving of its own, novoFigures)
  for (const e of [-1, 1]) { f.block(m + e * 0.78 - 0.17, m + e * 0.78 + 0.17, n0 - 0.28, n0 + 0.1, 0, 0.32); f.block(m + e * 0.78 - 0.12, m + e * 0.78 + 0.12, n0 + 0.1, 17.7, 0, 0.2); }
  f.block(m - 0.3, m + 0.3, n0 - 0.2, n0 + 0.02, 0, 0.26); f.block(m - 0.94, m + 0.94, 17.7, 17.95, 0, 0.24); f.block(m - 1.06, m + 1.06, 17.95, 18.1, 0, 0.36);
}
/** A balcony of stone on three brackets: its slab, a wing at each end, two round holes in the wall below (front of 1977, photograph of 1973). */
function stoneBalcony(f: Facade, u: number) {
  const { kit, at } = f, side = at(1, 0, 0).sub(at(0, 0, 0)), wing: UV[] = [[0, 7.08], [0.58, 7.08], [0.6, 7.42], [0.5, 7.56], [0.2, 7.7], [0, 7.74]]; kit.material = STONE;
  f.block(u - 1, u + 1, 6.95, 7.08, 0, 0.64); f.block(u - 0.94, u + 0.94, 6.84, 6.95, 0, 0.55);
  for (const e of [-0.82, 0, 0.82]) { f.block(u + e - 0.1, u + e + 0.1, 6.5, 6.84, 0, 0.46, false); f.block(u + e - 0.1, u + e + 0.1, 6.16, 6.5, 0, 0.26); }
  for (const s of [-1, 1]) {
    for (const [e, o] of [[0.98, s], [0.86, -s]]) kit.fan(wing.map(([d, y]) => at(u + s * e, y, d)), side.clone().multiplyScalar(o));
    for (let i = 1; i + 1 < wing.length; i++) { const [[d, y], [d1, y1]] = [wing[i], wing[i + 1]]; kit.quad(at(u + s * 0.98, y, d), at(u + s * 0.86, y, d), at(u + s * 0.86, y1, d1), at(u + s * 0.98, y1, d1), i === 1 ? f.out : UP); }
  }
  for (const e of [-0.41, 0.41]) for (const [r, d, matter] of [[0.21, 0.04, STONE], [0.14, 0.07, 'dark']] as const) { kit.material = matter; kit.fan(Array.from({ length: 10 }, (_, k) => at(u + e + Math.cos(k * Math.PI / 5) * r, 6.5 + Math.sin(k * Math.PI / 5) * r, d)), f.out); }
}
/** Bars of iron under a rail, seen from both sides, one at every `step`. */
function railing(f: Facade, u0: number, u1: number, y: number, h: number, d: number, step: number) {
  const { kit, at, out } = f, n = Math.max(1, Math.round((u1 - u0) / step)), back = out.clone().negate(), both = (a: number, b: number, y0: number, y1: number) => { f.panel(a, b, y0, y1, d); kit.quad(at(a, y0, d - 0.03), at(b, y0, d - 0.03), at(b, y1, d - 0.03), at(a, y1, d - 0.03), back); };
  kit.material = 'iron'; both(u0, u1, y + h - 0.14, y + h - 0.09); for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n; both(u - 0.015, u + 0.015, y, y + h); }
}
/** Ridge tiles bedded in lime. */
function crest(kit: MeshKit, a: readonly [number, number, number], b: readonly [number, number, number], detail: Detail) {
  if (detail) return; const { f, len } = run(kit, [a[0], a[1]], [b[0], b[1]]), { at } = f; kit.material = 'tilePale';
  for (const s of [-1, 1]) kit.quad(at(0, a[2] + 0.12, 0), at(len, b[2] + 0.12, 0), at(len, b[2] - 0.05, s * 0.2), at(0, a[2] - 0.05, s * 0.2), at(0, 0.6, s).sub(at(0, 0, 0)));
}
const slope = (kit: MeshKit, ...pts: (readonly [number, number, number])[]) => { kit.material = TILE; poly(kit, pts); };

// -------------------------------------------------------------------------------------------------------------- the fronts
const BAND = 6.05;
/** The wall on the street from u0 to u1. */
function streetFront(kit: MeshKit, ground: Ground, detail: Detail, now: ReturnType<typeof state>, u0: number, u1: number) {
  const { f } = run(kit, PLAN.SE, PLAN.TIP), foot = Math.min(...[u0, (u0 + u1) / 2, u1].map((u) => { const p = f.at(u, 0, 0.5); return ground(p.x, p.z); })) - 1.2;
  // where the passage of the arch comes against it no window can have been; the row over it is free (photograph 532)
  const free = (us: readonly number[]) => now.arch ? us.filter((u) => u < 85) : us;
  const all = [...holes(EAST.up, 12.2, 13.85, 0.56), ...holes(EAST.blind.filter((u) => !now.rebuilt || u < C0), 7.7, 9.2, 0.56, { blind: true }), ...holes(now.rebuilt ? [9.8, CM, 19] : [CM], 7.7, 9.2, 0.56, { grate: true }), ...holes(EAST.tall, 6.2, 9.1, 0.58, { rail: true, bars: [2, 4] }), ...holes(EAST.small, 7.75, 9.35, 0.56), ...holes(free(EAST.low), 3.75, 5.45, 0.56), ...holes(EAST.slits, 4, 4.95, 0.5, { bars: [3, 2] }), ...holes([75.4, 79.4], 1.1, 1.8, 0.48, { bars: [3, 1] })];
  const mine = (u: number) => u >= u0 && u < u1;
  if (mine(EAST.door)) all.push({ s: EAST.door, y: Math.max(-1.5, Math.min(0.6, ground(1, -EAST.door) + 0.06)), t: 3.4, w: 0.98, door: true, back: 'door', frame: 0.1 });
  // a small door and a wide one at the foot, on the front measured in 1977: drawn once the arch is gone, their year is not known
  if (!now.arch && mine(84)) all.push({ s: 84, y: Math.min(-1.1, ground(1, -84) + 0.05), t: 1.45, w: 0.5, door: true, back: 'door' }, { s: 87.4, y: Math.min(-1.8, ground(1, -88.8) + 0.05), t: 1.2, w: 1.45, door: true, back: 'door' });
  wall(f, u0, u1, foot, HIGH, all, detail, ground);
  if (mine(EAST.door)) streetDoor(f, EAST.door, ground, detail);
  if (u0 < CM && u1 > CM) {
    // the church's end: piers of two orders, between them mouldings that come forward over the lower ones, the gable with a figure in its niche (front of 1977, street view of 2022)
    for (const u of [7.6, 21.3]) { pier(f, u, 0.5, foot, 9.57, 0.28, detail); pier(f, u, 0.32, 10.73, HIGH - 0.34, 0.2, detail); if (detail === 0) { f.block(u - 0.62, u + 0.62, foot, 4.6, 0, 0.36); f.block(u - 0.56, u + 0.56, 4.6, 4.82, 0, 0.4); } }
    if (detail < 2) { kit.material = STONE; f.block(7.1, 21.8, 9.57, 10.3, 0, 0.08); ledge(f, 7, 21.9, 10.3, 10.73, 0.42, detail); for (const u of [7.6, 21.3]) { f.block(u - 0.58, u + 0.58, 9.57, 10.3, 0, 0.36); ledge(f, u - 0.66, u + 0.66, 10.3, 10.73, 0.66, detail); } }
    shrine(f, C0 - 0.1, C1 + 0.1, CM, 19.3, 'white', detail); cornice(f, C0, C1, HIGH, detail); rake(f, CM, 8, HIGH + 0.02, 19.55, -0.7, 0.34, 0.42, detail);
    if (detail < 2) { for (const u of [7.6, 21.3]) ball(kit, f.at(u, 0, -0.05), HIGH, detail); kit.material = STONE; turned(kit, 0.02, -CM, [[0.3, 19.4], [0.3, 19.8], [0.12, 19.9], [0.22, 20.15], [0.06, 20.5], [0, 20.75]], 6); }
    if (detail === 0) { shaped(f, CM, [[0.5, 18.1], [0.4, 18.28], [0.14, 18.4], [0.19, 18.58], [0.04, 18.9]], 0, 0.16); for (const s of [-1, 1]) { ribbon(f, spiral(CM + s * 1.12, 16.05, 0.3, Math.PI * 0.9, 0.9, s), 0.11, 0.09); ribbon(f, spiral(CM + s * 1.06, 17.05, 0.24, Math.PI, 0.8, s), 0.1, 0.09); } }
  }
}
/** The college's own door: rustic jambs, a flat arch of wedges, four triglyphs, a gable (photograph in Craveiro 2006). */
function streetDoor(f: Facade, u: number, ground: Ground, detail: Detail) {
  const { kit } = f, g = Math.min(-0.4, ground(1, -u)) - 0.4; if (detail === 2) return; kit.material = STONE;
  for (const s of [-1, 1]) {
    const q = (a: number, b: number, y0: number, y1: number, d: number) => f.block(Math.min(u + s * a, u + s * b), Math.max(u + s * a, u + s * b), y0, y1, 0, d);
    q(1.08, 1.86, g, 3.45, 0.16); if (detail === 0) for (let i = 0; i < 9; i++) { const y = -0.05 + i * 0.38; q(i % 2 ? 1.08 : 1.02, i % 2 ? 1.72 : 1.92, y, y + 0.33, 0.27); } q(1.02, 1.98, g, -0.05, 0.34);
    if (detail === 0) q(0.98, 2, 3.45, 3.66, 0.32);
  }
  f.block(u - 1.86, u + 1.86, 3.5, 4.35, 0, 0.18); if (detail === 0) { for (const i of [-1, 0, 1]) kit.quad(f.at(u + i * 0.62 - 0.17, 3.5, 0.25), f.at(u + i * 0.62 + 0.17, 3.5, 0.25), f.at(u + i * 0.78 + 0.24, 4.35, 0.25), f.at(u + i * 0.78 - 0.24, 4.35, 0.25), f.out); }
  f.block(u - 1.86, u + 1.86, 4.35, 4.85, 0, 0.2); if (detail === 0) for (const x of [-1.6, -0.55, 0.55, 1.6]) for (const t of [-0.12, 0, 0.12]) f.block(u + x + t - 0.045, u + x + t + 0.045, 4.4, 4.8, 0.2, 0.27);
  ledge(f, u - 2.12, u + 2.12, 4.85, 5.08, 0.46, detail); kit.material = FINE; kit.tri(f.at(u - 1.9, 5.08, 0.16), f.at(u + 1.9, 5.08, 0.16), f.at(u, 6.05, 0.16), f.out); rake(f, u, 2.12, 5.1, 6.2, 0, 0.46, 0.2, detail);
}
/** The valley front from u1 down to u0: three walls that turn a little, the middle one with piers, half gables and the gable. */
function valleyFront(kit: MeshKit, ground: Ground, detail: Detail, now: ReturnType<typeof state>, u1: number, u0: number) {
  for (const [a, b] of [[PLAN.NW, PLAN.W2], [PLAN.W2, PLAN.W1], [PLAN.W1, PLAN.SW]] as const) {
    if (a[0] <= u0 || b[0] >= u1) continue;
    const { f, len } = run(kit, a, b), s = (u: number) => (a[0] - u) / (a[0] - b[0]) * len, from = s(Math.min(a[0], u1)), to = s(Math.max(b[0], u0)), foot = footOn(f, len, ground, -3), at = (us: readonly number[]) => us.filter((u) => u <= a[0] && u > b[0]).map(s), row = (us: readonly number[], y: number, t: number, w: number, more: Partial<Hole> = {}) => holes(at(us), y, t, w, more), has = (us: readonly number[], u: number) => us.includes(u), french = { rail: true, bars: [2, 4] } as const;
    wall(f, from, to, foot, LOW, [...row(WEST.up.filter((u) => u !== 24 && !has(WEST.balcony, u)), 6.3, 8.75, 0.56, french), ...row([24], 6.3, 8.75, 0.74, french), ...row(WEST.balcony, 7.1, 8.72, 0.6, { bars: [2, 3], frame: 0.17 }), ...row(WEST.splay, 0.45, 3.62, 0.8, { ...french, splay: [0.53, 3.3] }), ...row([19.4, 9.1], 0.45, 3.57, 0.56, french), ...row([50.1, 23.9, 14.35, 4.9], 0.45, 3.3, 0.56, french), ...holes(at(WEST.main.filter((u) => u > 53)), 0.45, 2.6, 0.52, { rail: true, bars: [2, 3] }), ...row(WEST.cellar.filter((u) => u < 53 && u !== 14.35), -2.1, -0.75, 0.52), ...row([14.35], -2.1, -0.75, 0.68), ...holes(at(WEST.cellar.filter((u) => u > 53)), -2, -0.3, 0.52)], detail, ground);
    cornice(f, from, to, LOW, detail, a === PLAN.NW ? 0.4 : 0, b === PLAN.SW ? 0.4 : 0);
    if (detail < 2) { kit.material = STONE; for (const [y, d] of [[BAND, 0.12], [0.12, 0.12], [-3.1, 0.18]]) if (detail === 0) f.block(from, to, y - 0.13, y + 0.13, 0, d); else f.panel(from, to, y - 0.13, y + 0.13, 0.08); }
    if (b === PLAN.SW) { // the pier on the corner, of two orders
      pier(f, to - 0.9, 0.85, 0.6, LOW - 0.34, 0.2, detail); if (detail < 2) { kit.material = STONE; f.block(to - 1.95, to + 0.3, 0.1, 0.6, 0, 0.42); f.block(to - 1.85, to + 0.2, foot, 0.1, 0, 0.3); }
    }
    if (a === PLAN.NW && detail < 2) { // an oval window over the three short ones; the terrace on its solid block
      for (const [w, h, d, matter] of [[0.88, 0.72, 0.06, STONE], [0.56, 0.42, 0.09, 'glass']] as const) { const n = detail ? 8 : 14; kit.material = matter; kit.fan(Array.from({ length: n }, (_, k) => f.at(s(56) + Math.cos(k / n * Math.PI * 2) * w, 4.7 + Math.sin(k / n * Math.PI * 2) * h, d)), f.out); }
      // the terrace: a rail of iron before the door at its northern end, then a parapet (front of 1977); its top 1.1 m by the laser survey
      const [p, n, q] = [s(50.9), s(48.45), s(32.7)], deck = 0.2; kit.material = 'white'; f.block(p, q, foot, deck, 0, 2.7); f.block(n, q, deck, 1, 2.4, 2.7); f.block(q - 0.3, q, deck, 1, 0, 2.4); f.kit.quad(f.at(n, deck, 2.4), f.at(q, deck, 2.4), f.at(q, 1, 2.4), f.at(n, 1, 2.4), f.out.clone().negate());
      kit.material = STONE; if (detail === 0) { f.block(n - 0.06, q + 0.06, 1, 1.12, 2.34, 2.78); rail(f, p, n, deck, 0.95, 2.55, 'iron', detail, false); }
    }
    if (b === PLAN.W1 && u1 > C1) gableBay(f, s, foot, detail, now); // (once: with the middle part)
  }
}
function gableBay(f: Facade, s: (u: number) => number, foot: number, detail: Detail, now: ReturnType<typeof state>) {
  const { kit } = f, [a, b, c, d] = [s(26), s(21.2), s(7.6), s(2.9)], m = s(CM), [l, r] = [s(C1), s(C0)];
  wall(f, l, r, LOW, HIGH, [...holes([s(18.6), s(10)], 10.65, 13.3, 0.58, { rail: true, bars: [2, 4] }), ...holes([m], 10.65, 13.47, 0.75, { rail: true, bars: [2, 4] })], detail);
  for (const u of [a, b, c, d]) pier(f, u, 0.55, foot, LOW - 0.34, 0.34, detail); for (const u of [b, c]) pier(f, u, 0.5, 10.6, HIGH - 0.34, 0.24, detail);
  if (detail < 2) { // the great entablature through all three bays; balconies under it
    kit.material = STONE; ledge(f, a - 0.75, d + 0.75, LOW - 0.34, LOW + 0.05, 0.62, detail); f.block(a - 0.6, d + 0.6, LOW + 0.05, 10.2, 0, 0.36); ledge(f, a - 0.85, d + 0.85, 10.2, 10.6, 0.7, detail);
    if (detail === 0) for (const u of WEST.balcony) stoneBalcony(f, s(u));
  }
  // half gables: a wall drawn in from the inner pier to the outer one
  for (const [i, o] of [[b, a], [c, d]]) {
    const n = [6, 2, 1][detail], sign = Math.sign(o - i), line = Array.from({ length: n + 1 }, (_, k): UV => { const t = k / n; return [i + sign * 0.5 + (o - i - sign * 0.5) * t, 13.4 - 2 * Math.sin(t * Math.PI / 2)]; });
    for (let k = 0; k < n; k++) { const [p, q] = [line[k], line[k + 1]]; kit.material = 'white'; for (const [e, out] of [[0.1, f.out], [-0.45, f.out.clone().negate()]] as const) kit.quad(f.at(p[0], LOW, e), f.at(q[0], LOW, e), f.at(q[0], q[1], e), f.at(p[0], p[1], e), out); kit.material = STONE; kit.quad(f.at(p[0], p[1], 0.24), f.at(q[0], q[1], 0.24), f.at(q[0], q[1], -0.5), f.at(p[0], p[1], -0.5), UP); if (detail < 2) kit.quad(f.at(p[0], p[1], 0.24), f.at(q[0], q[1], 0.24), f.at(q[0], q[1] - 0.24, 0.24), f.at(p[0], p[1] - 0.24, 0.24), f.out); if (detail === 0) kit.quad(f.at(p[0], p[1] - 0.24, 0.1), f.at(q[0], q[1] - 0.24, 0.1), f.at(q[0], q[1] - 0.24, 0.24), f.at(p[0], p[1] - 0.24, 0.24), DOWN); }
    kit.material = 'white'; kit.quad(f.at(o, LOW, -0.45), f.at(o, LOW, 0.1), f.at(o, 11.4, 0.1), f.at(o, 11.4, -0.45), f.at(sign, 0, 0).sub(f.at(0, 0, 0))); // (its outer end)
    if (detail < 2) { // the back of the mouldings beyond it
      const back = f.out.clone().negate(), e = o + sign * 0.6, w = o + sign * 0.85;
      kit.material = STONE; kit.quad(f.at(o, LOW, 0), f.at(e, LOW, 0), f.at(e, 10.2, 0), f.at(o, 10.2, 0), back); kit.quad(f.at(o, 10.2, 0), f.at(w, 10.2, 0), f.at(w, 10.6, 0), f.at(o, 10.6, 0), back);
    }
    if (detail === 0) { // a sunk panel within a darker border (front of 1977, photograph of 1973)
      const field = (t0: number, t1: number, y: number, under: number, d: number, matter: string) => { const at = (t: number) => i + sign * 0.5 + (o - i - sign * 0.5) * t; kit.material = matter; kit.fan([f.at(at(t0), y, d), f.at(at(t1), y, d), ...[1, 0.66, 0.33, 0].map((k) => { const t = t0 + (t1 - t0) * k; return f.at(at(t), 13.4 - 2 * Math.sin(t * Math.PI / 2) - under, d); })], f.out); };
      field(0.08, 0.86, 10.8, 0.36, 0.125, 'limeGrey'); field(0.17, 0.62, 10.98, 0.62, 0.15, 'white');
    }
    if (now.pyramids) pyramid(kit, f.at(o, 0, 0.1), 10.6, detail); else if (detail < 2) { kit.material = STONE; const p = f.at(o, 0, 0.1); for (const { f: g, half } of boxFaces(kit, p.x - 0.42, p.z - 0.42, p.x + 0.42, p.z + 0.42)) g.panel(-half, half, 10.6, 11.6, 0); turned(kit, p.x, p.z, [[0.7, 11.6], [0.7, 11.75]], 4, Math.PI / 4); }
  }
  cornice(f, l, r, HIGH, detail); const w = (r - l) / 2, mid = (l + r) / 2, y1 = 19.3, field = 'limeGrey';
  rake(f, mid, w + 0.6, HIGH + 0.02, y1 + 0.3, -0.7, 0.42, 0.42, detail); for (const u of [b, c]) ball(kit, f.at(u, 0, -0.05), HIGH, detail);
  // Saint Augustine in his niche, stucco on both sides of him (photograph gaps1-95; its colours are a guess)
  shrine(f, l, r, m, y1, field, detail); if (detail === 2) return;
  if (detail === 0) { kit.material = 'white'; ribbon(f, Array.from({ length: 11 }, (_, k): UV => [m + Math.cos(k * Math.PI / 5) * 0.24, 18.5 + Math.sin(k * Math.PI / 5) * 0.24]), 0.1, 0.08); }
  if (detail) return;
  kit.material = 'white'; for (const e of [-1, 1]) { const oval = Array.from({ length: 11 }, (_, k): UV => { const t = k / 10 * Math.PI * 2; return [m + e * 2.6 + Math.cos(t) * 0.5, 16.35 + Math.sin(t) * 0.68]; }); ribbon(f, oval, 0.16, 0.09); ribbon(f, spiral(m + e * 1.6, 16, 0.55, Math.PI * 0.4, -0.9, e), 0.16, 0.08); ribbon(f, spiral(m + e * 1.55, 17.1, 0.38, Math.PI, 0.9, e), 0.14, 0.08); ribbon(f, spiral(m + e * 3.7, 15.95, 0.5, Math.PI * 0.75, -0.9, e), 0.16, 0.08); ribbon(f, spiral(m + e * 4.85, 15.6, 0.34, Math.PI * 0.75, -0.8, e), 0.13, 0.08); }
}

// -------------------------------------------------------------------------------------------------------------- the cloister
const ARCH = 1.225, PAIR = 0.5, POST = 0.95, STEP = 2 * ARCH + 2 * PAIR + 2 * POST;
/** A side of the cloister: arches with a pair of columns between each two (Doric), windows over arches and pairs, those with a balcony. */
export function cloisterSide(f: Facade, len: number, n: number, detail: Detail) {
  const { kit } = f, c0 = (len - n * 2 * ARCH - (n - 1) * (STEP - 2 * ARCH)) / 2 + ARCH, arches = Array.from({ length: n }, (_, i) => c0 + i * STEP), pairs = arches.slice(1).map((u) => u - STEP / 2), order = 4.75, top = 6.15;
  const open = [...arches.map((u) => ({ u, half: ARCH, y0: detail ? FLOOR : FLOOR + 0.65, spring: 3.25, rise: ARCH })), ...pairs.map((u) => ({ u, half: PAIR, y0: FLOOR, spring: 3.3, rise: 0 }))].sort((a, b) => a.u - b.u);
  if (detail) { kit.material = FINE; f.panel(0, len, FLOOR, top, 0); kit.material = 'dark'; for (const o of open) if (detail === 1) f.fill(o, 0.07, 4); else if (o.rise) f.panel(o.u - ARCH, o.u + ARCH, o.y0, 4.2, 0.1); }
  else { kit.material = FINE; f.wall(0, len, FLOOR, order, open, 7, { depth: 0.75, reveal: FINE }); f.panel(0, len, order, top, 0); }
  if (detail === 1) { kit.material = 'white'; f.panel(0, len, top, LOW, 0); kit.material = 'glass'; for (const u of [...arches, ...pairs]) f.panel(u - 0.5, u + 0.5, 6.35, 8.5, 0.08); } else wall(f, 0, len, top, LOW, [...holes(arches, 6.35, 8.5, 0.5, { bars: [2, 3], frame: 0.17, rail: true }), ...holes(pairs, 6.35, 8.5, 0.5, { bars: [2, 3], frame: 0.17 })], detail);
  if (detail === 2) return;
  cornice(f, 0, len, LOW, detail); kit.material = FINE; ledge(f, 0, len, 5.7, top, 0.26, detail);
  for (const u of pairs) { if (detail === 1) { f.panel(u - 1.45, u + 1.45, order, top, 0.14); for (const s of [-1, 1]) f.panel(u + s * (PAIR + POST / 2) - 0.24, u + s * (PAIR + POST / 2) + 0.24, FLOOR, order, 0.1); } }
  if (detail) return;
  ledge(f, 0, len, order, 4.98, 0.1, detail, false);
  for (const o of open) if (o.rise) { f.surround(o, 0.24, 0.07, 7, false); for (const s of [-1, 1]) { const e = o.u + s * (ARCH + 0.12); f.block(e - 0.16, e + 0.16, 3.02, 3.25, 0, 0.12); } f.block(o.u - 0.13, o.u + 0.13, 4.42, order, 0, 0.13); }
  for (const u of pairs) {
    f.block(u - 0.44, u + 0.44, 3.62, 4.5, 0, 0.05); kit.material = STONE; f.block(u - 0.3, u + 0.3, 3.76, 4.36, 0.05, 0.1); kit.material = FINE;
    f.block(u - 1.38, u + 1.38, order, 5.7, 0, 0.42); f.block(u - 1.5, u + 1.5, 5.7, top, 0, 0.58);
    for (const s of [-1, 1]) { const e = u + s * (PAIR + POST / 2), p = f.at(e, 0, 0.13); f.block(e - 0.4, e + 0.4, FLOOR, 1.28, 0, 0.5); turned(kit, p.x, p.z, [[0.34, 1.28], [0.34, 1.42], [0.27, 1.5], [0.225, 4.42], [0.34, 4.6], [0.34, order]], 7, Math.PI / 8, 'open'); const b = f.at(e, 0, -0.1), d = 0.16; for (const [a, c, n] of [[[-0.17, 0], [-0.08, d], f.at(-1, 0, 1)], [[-0.08, d], [0.08, d], f.at(0, 0, 1)], [[0.08, d], [0.17, 0], f.at(1, 0, 1)]] as const) kit.quad(f.at(e + a[0], top, a[1]), f.at(e + c[0], top, c[1]), f.at(e + c[0], 8.5, c[1]), f.at(e + a[0], 8.5, a[1]), n.clone().sub(f.at(0, 0, 0))); f.block(e - 0.24, e + 0.24, 8.5, 8.74, 0, 0.24); turned(kit, b.x, b.z, [[0.15, LOW], [0.06, 9.66], [0.17, 9.88], [0, 10.12]], 4); }
    kit.material = 'iron'; f.panel(u - 1.42, u + 1.42, top + 0.9, top + 0.95, 0.5); for (let i = 0; i <= 9; i++) { const e = u - 1.4 + i * 2.8 / 9; f.panel(e - 0.014, e + 0.014, top, top + 0.9, 0.5); } kit.material = FINE;
  }
}
function cloister(kit: MeshKit, detail: Detail, now: ReturnType<typeof state>) {
  const [u0, v0, u1, v1] = COURT, W = 3.7, V = 2.5; // (V: the east walk, less deep than it is: there the model's land stands higher than its floor)
  const sides = (a: number, b: number, c: number, d: number) => [run(kit, [c, b], [a, b]), run(kit, [a, b], [a, d]), run(kit, [a, d], [c, d]), run(kit, [c, d], [c, b])] as const;
  for (const [i, { f, len }] of sides(u0, v0, u1, v1).entries()) cloisterSide(f, len, i % 2 ? 3 : 4, detail);
  kit.material = 'paving'; const e = detail ? 0 : W, a = detail ? 0 : 0.7; if (!detail) poly(kit, [[u0 - W, v0 - V, 0.74], [u1 + W, v0 - V, 0.74], [u1 + W, v0 - 0.7, 0.74], [u0 - W, v0 - 0.7, 0.74]]); poly(kit, [[u0 - e, v0 - a, FLOOR + 0.02], [u1 + e, v0 - a, FLOOR + 0.02], [u1 + e, v1 + e, FLOOR + 0.02], [u0 - e, v1 + e, FLOOR + 0.02]]);
  if (detail === 0) { // the walk behind the arches
    for (const { f, len } of sides(u0 - W, v0 - V, u1 + W, v1 + W)) { kit.material = 'white'; f.panel(0, len, FLOOR, 5.5, 0); if (now.tiles) { kit.material = 'azulejo'; f.panel(0, len, FLOOR + 0.02, 1.95, 0.03); } for (const t of [0.3, 0.72]) pane(f, { s: len * t, y: FLOOR + 0.04, t: 2.9, w: 0.6, door: true, back: 'door' }, 1); }
    kit.material = 'white'; const y = 5.45; for (const q of [[u0 - W, v0 - V, u1 + W, v0 - 0.7], [u0 - W, v1 + 0.7, u1 + W, v1 + W], [u0 - W, v0 - 0.7, u0 - 0.7, v1 + 0.7], [u1 + 0.7, v0 - 0.7, u1 + W, v1 + 0.7]]) poly(kit, [[q[0], q[1], y], [q[2], q[1], y], [q[2], q[3], y], [q[0], q[3], y]], DOWN);
  }
  const x = -(v0 + v1) / 2, z = -(u0 + u1) / 2;
  if (now.mouth && !detail) { kit.material = STONE; turned(kit, x, z, [[0.8, FLOOR], [0.8, 1.2], [0.9, 1.2], [0.9, 1.36]], 12); kit.material = 'dark'; kit.fan(Array.from({ length: 8 }, (_, k) => v3(x + Math.cos(k * Math.PI / 4) * 0.62, 1.39, z + Math.sin(k * Math.PI / 4) * 0.62)), UP); }
  if (now.wheel && !detail) { // the well with a roof of tiles and a wheel (photograph of about 1880-1930)
    kit.material = STONE; turned(kit, x, z, [[1.15, FLOOR], [1.15, 0.72], [0.95, 0.78], [0.95, 1.85], [1.1, 1.92]], 8, Math.PI / 8); kit.material = TILE; turned(kit, x, z, [[1.25, 1.9], [0.12, 3.3], [0, 3.35]], 8, Math.PI / 8); kit.material = STONE; turned(kit, x, z, [[0.1, 3.3], [0.13, 3.5], [0, 3.7]], 5);
    { kit.material = 'iron'; const R = 0.85, w = facade(kit, x + 1.35, z, 0, 1), q = (k: number, r: number, d: number) => w.at(Math.cos(k * Math.PI / 6) * r, 1.45 + Math.sin(k * Math.PI / 6) * r, d); for (let k = 0; k < 12; k++) { for (const [d, o] of [[0.03, w.out], [-0.03, w.out.clone().negate()]] as const) kit.quad(q(k, R, d), q(k + 1, R, d), q(k + 1, R - 0.07, d), q(k, R - 0.07, d), o); kit.quad(q(k, R, -0.03), q(k + 1, R, -0.03), q(k + 1, R, 0.03), q(k, R, 0.03), q(k + 0.5, 1, 0).sub(q(0, 0, 0))); } for (const t of [0, 1, 2]) { const a = q(t, R - 0.05, 0), b = q(t + 6, R - 0.05, 0), n = v3(0, 0.02, 0).add(v3(Math.sin(t) * 0.02, 0, 0)); for (const o of [w.out, w.out.clone().negate()]) kit.quad(a.clone().sub(n), b.clone().sub(n), b.clone().add(n), a.clone().add(n), o); } w.block(-0.05, 0.05, FLOOR, 1.5, -0.06, 0.06); }
  }
}

// -------------------------------------------------------------------------------------------------------------- the parts
const H = HIGH - 0.02, L = LOW - 0.02, E = 0.4;
/** `cloister`: the block over the church, the ranges round the cloister, the thin length of the street wing. */
function middlePart(kit: MeshKit, ground: Ground, detail: Detail, now: ReturnType<typeof state>) {
  streetFront(kit, ground, detail, now, C0, CUT); cornice(run(kit, PLAN.SE, PLAN.TIP).f, C1, JOG, HIGH, detail);
  valleyFront(kit, ground, detail, now, NO + 1, C0);
  // the church block over the lower roofs: the dormitory's windows to the south measured in 1971, to the north a guess after them
  const S = run(kit, [C0, 41.8], [C0, 12.5]), N = run(kit, [C1, THIN], [C1, 41.8]), us = [33.2, 29.8, 26.6, 22, 18.7, 14.4];
  wall(S.f, 0, 14.6, 8.9, HIGH, holes(us.slice(0, 2).map((v) => 41.8 - v), 12, 13.85, 0.56), detail); wall(S.f, 14.6, S.len, TERRACE - 0.1, HIGH, holes(us.slice(2).map((v) => 41.8 - v), 12, 13.85, 0.56), detail);
  wall(N.f, 0, N.len, 8.9, HIGH, holes(us.slice(0, 5).map((v) => v - THIN), 12, 13.85, 0.56), detail); cornice(S.f, 0, S.len, HIGH, detail); cornice(N.f, 0, N.len, HIGH, detail);
  // the street wing to the cloister
  const W = run(kit, [JOG, THIN], [C1, THIN]), J = run(kit, [JOG, DEEP], [JOG, THIN]); wall(W.f, 0, W.len, 8.9, HIGH, holes([45.2, 39.9, 34.6, 29.2, 24.2].map((u) => JOG - u), 12, 13.75, 0.56), detail); cornice(W.f, 0, W.len, HIGH, detail);
  kit.material = 'white'; J.f.panel(0, J.len, 8.9, HIGH, 0); cornice(J.f, 0, J.len, HIGH, detail, 0.42);
  cloister(kit, detail, now);
  // ---- roofs ----
  const r = 19.3; slope(kit, [C0 - E, 0.2, H], [CM, 0.2, r], [CM, 41.5, r], [C0 - E, 41.5, H]); slope(kit, [C1 + E, 0.2, H], [CM, 0.2, r], [CM, 41.5, r], [C1 + E, 41.5, H]); crest(kit, [CM, 0.6, r], [CM, 41.2, r], detail);
  slope(kit, [C1, -E, H], [53, -E, H], [53, 4.1, 16.35], [19.2, 4.1, 16.35]); slope(kit, [C1, THIN + E, H], [JOG - E, THIN + E, H], [53, 4.1, 16.35], [19.2, 4.1, 16.35]); crest(kit, [19.4, 4.1, 16.35], [53, 4.1, 16.35], detail);
  const q3 = [53.2, 32.9, 11.6] as const, q2 = [26.3, 34.5, 11.6] as const, a = COURT[0] + E, b = COURT[2] - E, c = COURT[1] + E, d = COURT[3] - E;
  slope(kit, [C1, 42.2, L], [26.3, 42.2, L], q2, [C1, 34.5, 11.6]); slope(kit, [26.3, 42.2, L], [60.1, 37.9, L], q3, q2); slope(kit, [60.1, 37.9, L], [NO + E, DEEP, L], [53.2, DEEP, 11.6], q3); crest(kit, [C1, 34.5, 11.6], q2, detail); crest(kit, q2, q3, detail); crest(kit, [53.2, DEEP, 11.6], q3, detail);
  slope(kit, [a, d, L], [b, d, L], q3, q2, [C1, 34.5, 11.6], [C1, 31.2, 10.6]); slope(kit, [a, d, L], [a, c, L], [C1, THIN, 10.6], [C1, 31.2, 10.6]); slope(kit, [a, c, L], [b, c, L], [JOG, 10.1, 10.05], [JOG, THIN, 10.6], [C1, THIN, 10.6]);
  slope(kit, [b, c, L], [JOG, 10.1, 10.05], [JOG, c, 10.05]); slope(kit, [b, c, L], [53.2, c, 11.6], q3, [b, d, L]);
  // the north range over what lies lower beyond it
  const O = run(kit, [NO, DEEP], [PLAN.NW[0], PLAN.NW[1]]);
  if (now.rebuilt) { kit.material = 'white'; O.f.panel(0, O.len, FLOOR - 0.6, LOW, 0); cornice(O.f, 0, O.len, LOW, detail); return; }
  // Before the works that ended in 1985 its end wall looked over the kitchen's roof: a small casement right under thin eaves, a pipe from the gutter, the stone corner of the range
  // (the photograph of 1973 by its solved camera, good to 0.15 m; ticket 1305). GUESSED: the sill, which the roof hides, and that it was so before 1973. How the wall looks today is not known.
  const v = (at: number) => at - DEEP; wall(O.f, 0, O.len, FLOOR - 0.6, LOW, detail < 2 ? [{ s: v(32.15), y: 7.3, t: 8.8, w: 0.43, frame: 0.1, bars: [2, 1] }] : [], detail);
  if (detail < 2) { kit.material = STONE; ledge(O.f, 0, O.len, LOW - 0.24, LOW, 0.42, detail); strip(O.f, O.len - 0.65, O.len, 6.2, LOW - 0.24, 0.1); }
  if (detail === 0) { kit.material = 'white'; O.f.panel(v(31.72), v(32.58), 8.3, 8.37, -0.21); kit.material = 'lead'; strip(O.f, v(35.25), v(35.35), 6.5, LOW - 0.24, 0.12); }
}
/** `point`: the deep length of the street wing, its slanting end, and what lay low in the wedge behind it. */
function pointPart(kit: MeshKit, ground: Ground, detail: Detail, now: ReturnType<typeof state>) {
  streetFront(kit, ground, detail, now, CUT, PLAN.TIP[0]); const E0 = run(kit, PLAN.SE, PLAN.TIP).f, tip = PLAN.TIP[0]; cornice(E0, JOG, tip, HIGH, detail, 0, 0.3);
  const X = run(kit, PLAN.TIP, PLAN.N1), foot = footOn(X.f, X.len, ground, -1.5), s = (u: number) => (tip - u) / 7.6 * X.len;
  wall(X.f, 0, X.len, foot, HIGH, [{ s: s(90.2), y: 10.75, t: 13.6, w: 0.52, rail: true, bars: [2, 4] }, { s: s(86.6), y: 12.1, t: 13.1, w: 0.42 }, { s: s(86.6), y: 6.6, t: 8.9, w: 0.5, rail: true }, { s: s(89.6), y: 7.5, t: 8.9, w: 0.42 }, { s: s(86.6), y: 2.3, t: 3.2, w: 0.36 }, { s: s(90.2), y: 2.3, t: 3.2, w: 0.36 }], detail, ground); cornice(X.f, 0, X.len, HIGH, detail, 0.3, 0.3);
  for (const [f, u] of [[E0, tip - 0.62], [X.f, 0.62], [X.f, X.len - 0.62]] as const) { pier(f, u, 0.6, foot, HIGH - 0.34, 0.24, detail); if (detail === 0) { kit.material = STONE; for (const [w, y0, y1, d] of [[0.8, foot, 0.3, 0.42], [0.88, 0.3, 0.46, 0.5], [0.8, 0.46, 1.06, 0.38], [0.72, 1.06, 5.92, 0.3], [0.8, 5.92, 6.08, 0.4], [0.7, 6.08, 6.82, 0.32], [0.76, 6.82, 7.24, 0.36]] as const) f.block(u - w, u + w, y0, y1, 0, d); } }
  { const Y = run(kit, PLAN.N1, [84.4, DEEP]); kit.material = 'white'; Y.f.panel(0, Y.len, now.rebuilt ? TERRACE - 0.1 : 8.9, HIGH, 0); }
  // the side to the valley: over the north range, over the court, over the room at the point
  const W = run(kit, [84.4, DEEP], [JOG, DEEP]), w = (u: number) => 84.4 - u, up = [82.4, 77.5, 73.3, 69.3, 65.3, 61.3], low = now.rebuilt ? TERRACE - 0.1 : FLOOR - 0.6;
  wall(W.f, 0, w(NO), low, HIGH, [...holes(up.map(w), 11.8, 13.6, 0.56), ...holes(up.slice(now.rebuilt ? 0 : 3).map(w), 6.6, 8.9, 0.56, { bars: [2, 4] }), ...(now.rebuilt ? [] : holes([64.3, 68.1, 71.8].map(w), FLOOR + 0.05, 3.7, 1.1, { door: true, back: 'dark', frame: 0.12 }))], detail);
  wall(W.f, w(NO), W.len, 8.9, HIGH, holes([56, 50.6].map(w), 12, 13.75, 0.56), detail); cornice(W.f, 0, W.len, HIGH, detail, 0, 0);
  slope(kit, [53, -E, H], [93.1, -E, H], [82.3, 6.2, 17], [55, 6.2, 17], [53, 4.1, 16.35]); slope(kit, [JOG - E, THIN + E, H], [JOG - E, DEEP + E, H], [55, 6.2, 17], [53, 4.1, 16.35]); slope(kit, [JOG - E, DEEP + E, H], [55, 6.2, 17], [82.3, 6.2, 17], [84.8, DEEP + E, H]); slope(kit, [93.1, -E, H], [84.8, DEEP + E, H], [82.3, 6.2, 17]);
  crest(kit, [55, 6.2, 17], [82.3, 6.2, 17], detail); crest(kit, [93, -E, H], [82.3, 6.2, 17], detail); crest(kit, [84.8, DEEP + E, H], [82.3, 6.2, 17], detail);
  // ---- the wedge ----
  const A = run(kit, PLAN.N1, PLAN.N2), B = run(kit, PLAN.N2, PLAN.N3), D = run(kit, PLAN.N3, PLAN.NW), deep = Math.min(...[A, B, D].map(({ f, len }) => footOn(f, len, ground, -2))), a = (u: number) => (85 - u) / 7.8 * A.len, b = (u: number) => (77.2 - u) / 10.3 * B.len, c = (u: number) => (66.9 - u) / 7.2 * D.len;
  const newKitchen = [...holes([74.8, 72, 69.3, 67.7].map(b), 0.6, 4.1, 0.5, { bars: [2, 5] })], newStores = [...holes([65.3, 63.6, 62, 60.6].map(c), 2.5, 3.7, 0.42), ...holes([65.3, 63.6, 62, 60.6].map(c), -0.75, 0.35, 0.42)], newRoom = [...holes([79.4, 83.2].map(a), 4.1, 5.4, 0.45)];
  if (now.rebuilt) { // a flat roof over all of it since the works that ended in 1985
    const top = TERRACE + 0.35; wall(A.f, 0, A.len, deep, top, newRoom, detail, ground); wall(B.f, 0, B.len, deep, top, newKitchen, detail, ground); wall(D.f, 0, D.len, deep, top, newStores, detail, ground);
    kit.material = 'paving'; poly(kit, [[NO, DEEP, TERRACE], [84.4, DEEP, TERRACE], PLAN.N1, PLAN.N2, PLAN.N3, [NO, 37.5, TERRACE]].map(([u, v]) => [u, v, TERRACE] as const));
    for (const { f, len } of [A, B, D]) { kit.material = STONE; if (detail < 2) f.block(0, len, top, top + 0.12, -0.3, 0.08); else kit.quad(f.at(0, top, 0), f.at(len, top, 0), f.at(len, top + 0.12, -0.3), f.at(0, top + 0.12, -0.3), UP); kit.material = 'white'; kit.quad(f.at(0, TERRACE, -0.3), f.at(len, TERRACE, -0.3), f.at(len, top + 0.12, -0.3), f.at(0, top + 0.12, -0.3), f.out.clone().negate()); }
    return;
  }
  // Before: the kitchen with its great chimney and a service court between it and the wing; a raised party wall; beyond it the same roof rises to the higher room by the point. That room ends short of the
  // bend of the front: its gable stands along the college, from the front at u 78.7 in to 75.2, and the stone corner of the building comes after it, under the kitchen's eaves. All three sources have it so:
  // the town plan of 1934, 1:1000; dashed on the front of 1977 (scale by six windows that still stand); the photograph of 1973, whose camera was solved on 25 points. Heights over the kitchen's eaves are the photograph's,
  // 0.7 m over the dashed lines (ticket 1305, dossiers/novo-brief.md). GUESSED: the side to the court, and that all of it was so before 1934.
  const K = 6.4, R = 11.6, m = 75.2, END = [78.68, 20.98] as const, v = END[1], Y = 8.75, P0 = [70.7, 20.3] as const, P1 = [72.6, 27.2] as const, e = a(END[0]), k = K - 0.02, r = R - 0.02;
  const room = [...holes([82.44, 80.47].map(a), 8.6, 10.7, 0.45), ...holes([82.44, 80.47].map(a), 4.7, 6.6, 0.45), ...(detail < 2 ? holes([83.63, 81.35].map(a), 1.2, 3.2, 0.45) : [])], long = { rail: true } as const;
  const kitchen = [...holes([74.65].map(b), 2.5, 4.13, 0.5), ...holes([72.58, 69.33].map(b), 0.4, 4.2, 0.5, long), ...(detail < 2 ? holes([72.58].map(b), -2.1, -0.5, 0.45, { bars: [2, 2] }) : [])], stores = [...holes([66.2].map(c), 0.4, 4.2, 0.5, long), ...holes([63.63].map(c), 2.6, 4.2, 0.5)];
  wall(A.f, 0, e, deep, R, room, detail, ground); wall(A.f, e, A.len, deep, K, [], detail); wall(B.f, 0, B.len, deep, K, kitchen, detail, ground); wall(D.f, 0, D.len, deep, K, stores, detail, ground);
  const M = run(kit, [m, v], [m, DEEP]), Q = run(kit, [NO, 20.3], [m, 20.3]), G = run(kit, END, [m, v]), q = P0[0] - NO, peak = [76.5, v, 13.5] as const; kit.material = 'white';
  M.f.panel(0, M.len, FLOOR - 0.6, R, 0); kit.fan([[0, K - 0.6], [G.len, K - 0.6], [G.len, R], [END[0] - peak[0], peak[2]], [0, R]].map(([s, h]) => G.f.at(s, h, 0)), G.f.out);
  const court = (...at: number[]) => detail < 2 ? holes(at, 1.6, 3.4, 0.5, { bars: [2, 2] }) : []; wall(Q.f, 0, q, FLOOR - 0.6, K, court(3, 7.8), detail); wall(Q.f, q, Q.len, FLOOR - 0.6, Y, court(12.6), detail);
  if (detail < 2) {
    kit.material = STONE; for (const [f, s0, s1, t] of [[A.f, 0, e, R], [A.f, e, A.len, K], [B.f, 0, B.len, K], [D.f, 0, D.len, K], [Q.f, 0, q, K], [Q.f, q, Q.len, Y], [M.f, 0, M.len, R]] as const) ledge(f, s0, s1, t - 0.25, t, 0.3, detail);
    // the corner of the building, a string under the long windows, another between the floors of the room
    kit.material = STONE; A.f.block(a(78), A.len, 0.36, K - 0.25, 0, 0.14); A.f.block(0, e, 7.28, 7.43, 0, 0.1); for (const [f, s0, s1] of [[A.f, a(78), A.len], [B.f, 0, B.len], [D.f, 0, D.len]] as const) f.block(s0, s1, 0.16, 0.36, 0, 0.1);
    strip(D.f, D.len - 0.8, D.len, deep, K - 0.25, 0.12, detail > 0); if (detail === 0) { kit.material = 'lead'; strip(D.f, D.len - 0.9, D.len - 0.8, deep, K - 0.25, 0.12, true, false); } // the corner of the west range, at which the kitchen ends, and its pipe (1973)
  }
  // the roofs: one ridge from the gable to the great chimney; it sweeps up where it meets the gable
  type Spot = readonly [number, number, number]; const T: Spot = [65.8, 25.2, 9.6], RIDGE: Spot = [71.77, 24.2, 9.7], RIDGE1: Spot = [71.77, 24.2, 9.4], J: Spot = [m, v, 10.3], C: Spot = [72.5, 27.5, k], N: Spot = [67.1, 32.5, k], F: Spot = [NO, 37.8, k], V: Spot = [NO, 31.7, 7], O: Spot = [NO, 20, k], L: Spot = [P0[0], 20, k], S: Spot = [78.3, 15.2, peak[2]], N2: Spot = [77.35, 23.35, k], E1: Spot = [END[0] + 0.15, v, k];
  const front: Spot = [END[0] + 0.15, v, r], far: Spot = [85.2, 11.9, r], wing: Spot = [84.4, DEEP, r], deepest: Spot = [m, DEEP, r], inner: Spot = [m, v, r];
  for (const t of [[O, L, T], ...(detail < 2 ? [[L, RIDGE1, T], [RIDGE1, C, T]] : [[L, C, T]]), [C, N, T], [N, F, T], ...(detail < 2 ? [[F, V, T], [V, O, T]] : [[F, O, T]]), [E1, N2, J], [N2, C, RIDGE, J], [J, RIDGE, [P0[0], 20, Y], [m, 20, Y]], [front, far, S], [front, S, peak], [far, wing, S], [wing, deepest, S], [deepest, inner, peak, S]] as readonly (readonly Spot[])[]) slope(kit, ...t);
  if (detail < 2) { // the party wall, seen over both roofs: up from the front to the ridge, down to the court
    const W = run(kit, P0, P1), lo = k - 0.2, end = W.len - 0.6, line = [[0, Y + 0.45], [4.05, 10.35], [end, K + 0.75]] as const;
    for (let i = 1; i < line.length; i++) { const [[s, h], [t, g]] = [line[i - 1], line[i]]; kit.material = 'white'; for (const n of [1, -1]) kit.quad(W.f.at(s, lo, 0.17 * n), W.f.at(t, lo, 0.17 * n), W.f.at(t, g, 0.17 * n), W.f.at(s, h, 0.17 * n), W.f.out.clone().multiplyScalar(n)); kit.material = STONE; kit.quad(W.f.at(s, h, 0.17), W.f.at(t, g, 0.17), W.f.at(t, g, -0.17), W.f.at(s, h, -0.17), UP); }
    kit.material = 'white'; for (const [s, h, n] of [[0, line[0][1], 1], [end, line[2][1], -1]] as const) { const o = W.f.at(s + n, 0, 0).sub(W.f.at(s, 0, 0)).negate(); kit.quad(W.f.at(s, lo, 0.17), W.f.at(s, lo, -0.17), W.f.at(s, h, -0.17), W.f.at(s, h, 0.17), o); }
  }
  stack(kit, T[0], T[1], 0.98, 0.7, 8.4, 12.9, 14, detail, false); stack(kit, 74.7, 21.5, 0.46, 0.44, 8.4, 13.4, 14.1, detail, true);
  kit.material = 'paving'; poly(kit, [[NO, DEEP, FLOOR], [m, DEEP, FLOOR], [m, 20.3, FLOOR], [NO, 20.3, FLOOR]]);
}
/** A kitchen chimney: a shaft that draws in, half widths `a` to `b`, a crown on a ledge with a tooth at each corner, a small spire; `orb` sets a ball on it. */
function stack(kit: MeshKit, u: number, v: number, a: number, b: number, y0: number, y1: number, y2: number, detail: Detail, orb: boolean) {
  const ring = (h: number, y: number) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([p, q]) => v3(-v + p * h, y, -u + q * h)), rise = (lo: V3[], hi: V3[]) => lo.forEach((_, i) => { const n = (i + 1) % 4, mid = lo[i].clone().add(lo[n]).multiplyScalar(0.5); kit.quad(lo[i], lo[n], hi[n], hi[i], v3(mid.x + v, 0, mid.z + u).normalize()); });
  kit.material = 'white'; rise(ring(a, y0), ring(b, detail === 2 ? y2 : y1)); kit.material = STONE;
  if (detail === 2) { const g = ring(b, y2); kit.quad(g[0], g[1], g[2], g[3], UP); return; }
  const e = b + 0.12, rows = [[b, y1], [e, y1 + 0.15], [e, y2 - 0.3], [b - 0.06, y2 - 0.3], [0.04, y2 + 0.6]]; rows.slice(1).forEach(([h, t], i) => { const [h0, t0] = rows[i]; if (t === t0) { const o = ring(h0, t), n = ring(h, t); o.forEach((_, c) => kit.quad(o[c], o[(c + 1) % 4], n[(c + 1) % 4], n[c], UP)); } else rise(ring(h0, t0), ring(h, t)); });
  if (detail < 2) for (const [p, q] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const t = e - 0.13; for (const { f, half } of boxFaces(kit, -v + p * t - 0.13, -u + q * t - 0.13, -v + p * t + 0.13, -u + q * t + 0.13)) f.panel(-half, half, y2 - 0.32, y2, 0); const g = ring(0.13, y2).map((c) => c.add(v3(p * t, 0, q * t))); kit.quad(g[0], g[1], g[2], g[3], UP); }
  if (orb && detail === 0) turned(kit, -v, -u, [[0.05, y2 + 0.5], [0.18, y2 + 0.74], [0.05, y2 + 0.95]], 6);
}
/** `south`: the south-east corner, the second cloister behind its wall, the end of the west range; from 1859 door and bell tower. */
function southPart(kit: MeshKit, ground: Ground, detail: Detail, now: ReturnType<typeof state>) {
  streetFront(kit, ground, detail, now, 0, C0); valleyFront(kit, ground, detail, now, C0, -20);
  const { f, len } = run(kit, PLAN.SW, PLAN.SE), foot = footOn(f, len, ground, -1), west = 14.05, block = len * (1 - 12.5 / PLAN.SW[1]), door = 11.55;
  // ---- the south-east corner; its pier over the lower wall hangs ----
  wall(f, block, len, foot, HIGH, [...holes([32.6, 38.7], 10.4, 13.1, 0.6, { rail: true, bars: [2, 4] }), ...holes([32.6], 6.95, 8.4, 0.6), ...holes([38.7], 6.6, 9, 0.6, { bars: [2, 4] })], detail, ground); cornice(f, block, len, HIGH, detail, 0.3, 0.42); cornice(run(kit, PLAN.SE, PLAN.TIP).f, 0, C0, HIGH, detail);
  pier(f, block + 0.55, 0.52, 6.2, HIGH - 0.34, 0.24, detail, true); pier(f, len - 0.62, 0.6, foot, HIGH - 0.34, 0.24, detail); pier(run(kit, PLAN.SE, PLAN.TIP).f, 0.5, 0.52, foot, HIGH - 0.34, 0.24, detail);
  if (detail === 0) { kit.material = STONE; for (const u of [32.6, 38.7]) { f.block(u - 0.86, u + 0.86, 10.2, 10.4, 0, 0.16); f.block(u - 0.4, u + 0.4, 10, 10.2, 0, 0.12); } for (const [w, u] of [[f, len - 0.62], [run(kit, PLAN.SE, PLAN.TIP).f, 0.5]] as const) { w.block(u - 0.68, u + 0.68, foot, 4.45, 0, 0.3); w.block(u - 0.62, u + 0.62, 4.45, 4.72, 0, 0.34); } }
  const back = run(kit, [C0, 12.5], [southAt(12.5), 12.5]); wall(back.f, 0, back.len, TERRACE - 0.1, HIGH, holes([1.3, 7.1], 10.4, 13.1, 0.6, { rail: true, bars: [2, 4] }), detail); cornice(back.f, 0, back.len, HIGH, detail, 0, 0.3);
  slope(kit, [-0.45, -E, H], [C0, -E, H], [10.4, 6.2, 17.1], [2.6, 6.2, 17.1]); slope(kit, [-4.05, 12.9, H], [2.6, 6.2, 17.1], [10.4, 6.2, 17.1], [C0, 12.9, H]); slope(kit, [-0.45, -E, H], [2.6, 6.2, 17.1], [-4.05, 12.9, H]); crest(kit, [2.6, 6.2, 17.1], [10.2, 6.2, 17.1], detail);
  // ---- the blind wall with its parapet ----
  const from = now.door ? 18.9 : west;
  if (now.rebuilt) { // since the works that ended in 1985: by the corner the end of the walk, as high as its terrace, with an arch over a breast wall; from it to the tower only a low wall with a railing (photographs of 2007, street view of 2022, laser survey)
    const lid = TERRACE + 0.02, end = block - 3.7, arch = { u: block - 1.35, half: 1.2, y0: 1.7, spring: 4.1, rise: 1.2 }, back = f.out.clone().negate(), side = f.at(-1, 0, 0).sub(f.at(0, 0, 0)); kit.material = 'white'; f.panel(west, from, foot, 9, 0);
    if (detail) { f.panel(end, block, foot, lid, 0); f.panel(from, end, foot, 1.7, 0); kit.quad(f.at(from, foot, -0.45), f.at(end, foot, -0.45), f.at(end, 1.7, -0.45), f.at(from, 1.7, -0.45), back); kit.quad(f.at(end, foot, 0), f.at(end, lid, 0), f.at(end, lid, -0.55), f.at(end, foot, -0.55), side); kit.material = STONE; kit.quad(f.at(from, 1.7, -0.45), f.at(end, 1.7, -0.45), f.at(end, 1.7, 0), f.at(from, 1.7, 0), UP); kit.material = 'dark'; f.fill(arch, 0.07, 4); } else {
      f.wall(end, block, foot, lid, [arch], 8, { depth: 0.5, reveal: 'white', back: 'limeGrey' }); kit.quad(f.at(end, foot, 0), f.at(end, lid, 0), f.at(end, lid, -0.55), f.at(end, foot, -0.55), side); f.block(from, end, foot, 1.6, -0.45, 0);
      kit.quad(f.at(from, foot, -0.45), f.at(end, foot, -0.45), f.at(end, 1.6, -0.45), f.at(from, 1.6, -0.45), back); kit.material = STONE; f.block(from, end, 1.6, 1.72, -0.5, 0.06); f.block(arch.u - 1.2, arch.u + 1.2, 1.6, 1.72, -0.48, 0.06);
      for (const [u0, u1] of [[from, end], [arch.u - 1.2, arch.u + 1.2]]) railing(f, u0, u1, 1.72, 2.2, -0.2, 0.15);
      railing(f, end, block + 0.1, lid, 0.95, -0.2, 1.3);
    }
    kit.material = 'white'; kit.quad(f.at(end, foot, -0.55), f.at(block, foot, -0.55), f.at(block, lid, -0.55), f.at(end, lid, -0.55), back); kit.material = STONE; kit.quad(f.at(end, lid, -0.55), f.at(block, lid, -0.55), f.at(block, lid, 0), f.at(end, lid, 0), UP);
  } else {
    kit.material = 'white'; f.panel(west, block, foot, 9, 0); kit.quad(f.at(from, FLOOR, -0.55), f.at(block, FLOOR, -0.55), f.at(block, 9, -0.55), f.at(from, 9, -0.55), f.out.clone().negate());
    kit.material = STONE; kit.quad(f.at(from, 9, -0.55), f.at(block, 9, -0.55), f.at(block, 9, 0), f.at(from, 9, 0), UP);
    if (detail < 2) { ledge(f, from, block, 8.86, 9.04, 0.12, detail, false); if (detail) { kit.material = STONE; f.panel(from, block, 9.04, 10.44, -0.14); kit.quad(f.at(from, 9.04, -0.3), f.at(block, 9.04, -0.3), f.at(block, 10.44, -0.3), f.at(from, 10.44, -0.3), f.out.clone().negate()); kit.quad(f.at(from, 10.44, -0.3), f.at(block, 10.44, -0.3), f.at(block, 10.44, -0.14), f.at(from, 10.44, -0.14), UP); } else rail(f, from, block, 9.04, 1.4, -0.22, STONE, detail); if (detail === 0) { kit.material = STONE; for (const d of [-0.1, -0.34]) f.panel(from, block, 9.66, 9.8, d); const m = Math.max(1, Math.round((block - from) / 4)); for (let i = 0; i <= m; i++) { const u = from + (block - from) * i / m; kit.quad(f.at(u - 0.17, 9.04, -0.4), f.at(u + 0.17, 9.04, -0.4), f.at(u + 0.17, 10.5, -0.4), f.at(u - 0.17, 10.5, -0.4), f.out.clone().negate()); } } } else { f.panel(from, block, 9, 10.4, -0.1); kit.quad(f.at(from, 9, -0.2), f.at(block, 9, -0.2), f.at(block, 10.4, -0.2), f.at(from, 10.4, -0.2), f.out.clone().negate()); }
  }
  // ---- the end of the west range ----
  const w = holes([5.4], 6.3, 8.8, 0.56, { rail: true, bars: [2, 4] }); if (now.door) w.push({ s: door, y: 6.3, t: 8.9, w: 0.6, door: true, bars: [2, 4] }, { s: door, y: 0.12, t: 3.6, w: 0.95, door: true, back: 'door', frame: 0.12 });
  wall(f, 0, west, foot, LOW, w, detail); cornice(f, 0, now.door ? 8.7 : west, LOW, detail, 0.42); if (detail < 2) { kit.material = STONE; f.block(0, now.door ? 8.7 : west, BAND - 0.13, BAND + 0.13, 0, 0.12); }
  pier(f, 0.9, 0.85, 0.6, LOW - 0.34, 0.2, detail); if (detail < 2) { kit.material = STONE; f.block(-0.3, 1.95, 0.1, 0.6, 0, 0.42); f.block(-0.2, 1.85, foot, 0.1, 0, 0.3); }
  const o0 = [-12, 41.1, L] as const, i0 = [southAt(WI) - 0.45, WI - E, L] as const, q0 = [-4, 34.2, 11.6] as const, q1 = [C0, 34.4, 11.6] as const; slope(kit, o0, [3, 42.3, L], q1, q0); slope(kit, [3, 42.3, L], [C0, 42.3, L], q1); slope(kit, i0, [C0, WI - E, L], q1, q0); 
  if (now.door) { // (the door's bay stands up through the eaves)
    const eave = (s: number, d: number, y: number) => { const p = f.at(s, 0, d); return [-p.z, -p.x, y] as const; };
    slope(kit, o0, eave(8.75, 0.4, L), q0); slope(kit, eave(8.75, -0.06, LOW + 0.15), eave(14.4, -0.06, LOW + 0.15), q0); slope(kit, eave(14.6, 0, LOW + 0.13), i0, q0);
    slope(kit, eave(8.75, 0.4, L), eave(8.75, -0.06, LOW + 0.15), q0); slope(kit, eave(14.4, -0.06, LOW + 0.15), eave(14.6, 0, LOW + 0.13), q0);
  } else slope(kit, o0, i0, q0);
  crest(kit, q0, q1, detail);
  const inner = run(kit, [southAt(WI), WI], [C0, WI]); kit.material = 'white'; inner.f.panel(0, inner.len, TERRACE - 0.1, LOW, 0); cornice(inner.f, 0, inner.len, LOW, detail);
  // ---- the second cloister: square posts (plan), its fronts plain, no picture ----
  {
    const edge = (v: number) => southAt(v) + 0.4, [e, n, t] = [16.5, 3.3, 23.4], t0 = TERRACE; kit.material = 'paving'; const y = TERRACE + 0.02;
    poly(kit, [[edge(12.5), 12.5, y], [C0, 12.5, y], [C0, e, y], [edge(e), e, y]]); poly(kit, [[n, e, y], [C0, e, y], [C0, t, y], [n, t, y]]); poly(kit, [[edge(t), t, y], [C0, t, y], [C0, WI, y], [edge(WI), WI, y]]); const low = Math.max(0.25, ...[e, (e + t) / 2, t].flatMap((v) => [edge(v), n].map((u) => { const p = P(u, v, 0); return ground(p.x, p.z) + 0.06; }))), sill = Math.min(FLOOR - 0.3, low - 0.1); /* 0.2 by the laser survey */ poly(kit, [[edge(e), e, low], [n, e, low], [n, t, low], [edge(t), t, low]]);
    for (const { f: g, len: l } of [run(kit, [n, e], [edge(e), e]), run(kit, [n, t], [n, e]), run(kit, [edge(t), t], [n, t])]) { const k = Math.round(l / 2.6), st = l / k; if (detail) { kit.material = 'white'; g.panel(0, l, sill, t0, 0); kit.material = 'dark'; for (let i = 0; i < k; i++) g.panel((i + 0.5) * st - 0.9, (i + 0.5) * st + 0.9, low, 4.7, 0.08); continue; } wall(g, 0, l, sill, t0, Array.from({ length: k }, (_, i) => ({ s: (i + 0.5) * st, y: low + 0.02, t: 4.7, w: st / 2 - 0.25, frame: 0.02, door: true, back: 'dark' })), detail); kit.material = STONE; ledge(g, 0, l, t0 - 0.22, t0 + 0.02, 0.18, detail); if (now.rebuilt) railing(g, 0, l, t0 + 0.02, 0.95, -0.1, 1.3); }
  }
  if (now.door) { southDoor(f, door, ground, detail); bellTower(kit, f, foot, detail); }
}
/** The door of 1859 under its window and small gable (measured front of 1971). */
function southDoor(f: Facade, u: number, ground: Ground, detail: Detail) {
  const { kit } = f; kit.material = 'white'; f.panel(u - 2.7, u + 2.7, LOW, 10.2, 0); f.panel(u + 2.5, u + 3.15, 9, LOW, 0); f.panel(u + 2.7, u + 3.15, LOW, LOW + 0.15, 0); // (closed up to the tower)
  kit.tri(f.at(u - 2.7, 10.2, 0), f.at(u + 2.7, 10.2, 0), f.at(u, 11.45, 0), f.out);
  kit.material = TILE; const { at } = f; for (const s of [-1, 1]) kit.quad(at(u + s * 2.9, 10.34, -0.04), at(u, 11.62, -0.04), at(u, 11.62, -1.9), at(u + s * 2.9, 10.34, -1.9), at(s, 2, 0).sub(at(0, 0, 0)));
  kit.material = 'white'; kit.fan([at(u - 2.7, LOW, -1.8), at(u + 2.7, LOW, -1.8), at(u + 2.7, 10.36, -1.8), at(u, 11.56, -1.8), at(u - 2.7, 10.36, -1.8)], f.out.clone().negate()); // the back of it over the roof
  rake(f, u, 3, 10.4, 11.75, -0.35, 0.44, 0.3, detail); if (detail === 2) return;
  for (const s of [-1, 1]) { pier(f, u + s * 2.15, 0.46, 6.3, 10.1, 0.26, detail, true); kit.material = 'white'; const e = u + s * 2.7; kit.quad(at(e, LOW, 0), at(e, 10.36, 0), at(e, 10.36, -1.8), at(e, LOW, -1.8), at(s, 0, 0).sub(at(0, 0, 0))); }
  kit.material = STONE; ledge(f, u - 2.95, u + 2.95, 10.1, 10.4, 0.44, detail); if (detail === 0) balcony(f, u, 1.15, 6.28, STONE, 0.6);
  const g = -1.4; for (const s of [-1, 1]) { const q = (a: number, b: number, y0: number, y1: number, d: number) => f.block(Math.min(u + s * a, u + s * b), Math.max(u + s * a, u + s * b), y0, y1, 0, d); kit.material = STONE; q(1.07, 1.72, g, 3.95, 0.16); if (detail === 0) for (let i = 0; i < 8; i++) { const y = 0.6 + i * 0.4; q(i % 2 ? 1.16 : 1.07, i % 2 ? 1.62 : 1.8, y, y + 0.34, 0.25); } q(1.03, 1.82, g, 0.55, 0.28); }
  f.block(u - 1.72, u + 1.72, 3.72, 4.12, 0, 0.18); ledge(f, u - 1.95, u + 1.95, 4.12, 4.42, 0.42, detail);
  shaped(f, u, [[0.75, 4.42], [0.36, 4.75], [0.42, 5.2], [0.3, 5.5], [0.06, 5.75]], 0, 0.22); if (detail === 0) for (const s of [-1, 1]) ribbon(f, spiral(u + s * 1.15, 4.78, 0.34, Math.PI * 1.5, 0.8, s), 0.13, 0.2);
  // before it a level platform from the yard of the Torre de Anto to a metre past the corner of the bell tower, three steps down round its two free sides: the laser survey of 2024 has it at 61.2 m, the lane
  // before its east side at 60.75; so it is on two cards of the 1950s and 1960s, its far corner solved on both within a metre of the survey (ticket 1200, dossiers/year-1960/torre-de-anto.md)
  const { west, east, deep, top, rise, go } = TERRACE_1859, spots = [[west, deep], [u, deep + 3 * go], [east + 3 * go, deep + 3 * go], [east + 3 * go, 1]] as const;
  const base = Math.min(...spots.map(([s, d]) => { const p = f.at(s, 0, d); return ground(p.x, p.z); }), top - 1) - 0.5; kit.material = STONE;
  for (let i = 0; i < 4; i++) f.block(i ? west + 1.1 : west, east + i * go, i ? base : Math.min(base, top - 1.5), top - i * rise, 0, deep + i * go);
  f.block(u - 1.75, u + 1.75, top, top + 0.17, 0, 0.5);
}
/** The platform before the south door, along the front and off it, m; its top over the floor of the college. */
export const TERRACE_1859 = { west: 7.25, east: 15.7, deep: 3.4, top: -0.25, rise: 0.16, go: 0.34 } as const;
/** The bell tower of 1859. */
function bellTower(kit: MeshKit, f: Facade, foot: number, detail: Detail) {
  const s0 = 14.65, s1 = 18.9, at = (s: number, d: number): UV => { const p = f.at(s, 0, d); return [-p.z, -p.x]; }, c = [at(s0, 0.3), at(s1, 0.3), at(s1, -3.95), at(s0, -3.95)], TOP = 18.75;
  for (let i = 0; i < 4; i++) {
    const { f: g, len } = run(kit, c[i], c[(i + 1) % 4]), m = len / 2, y0 = i === 2 ? FLOOR : foot, o = { u: m, half: 0.53, y0: 15.2, spring: 17.37, rise: 0.53 }; kit.material = 'white';
    if (detail === 2) { g.panel(0, len, y0, 20, 0); kit.material = 'dark'; g.panel(m - 0.6, m + 0.6, 15.2, 17.9, 0.08); continue; }
    g.panel(0, len, y0, 15, 0); if (detail) { g.panel(0, len, 15, TOP, 0); kit.material = 'dark'; g.panel(m - 0.53, m + 0.53, 15.2, 17.8, 0.06); } else g.wall(0, len, 15, TOP, [o], 7, { depth: 0.55, reveal: STONE, back: 'dark' }); kit.material = STONE; if (detail === 0) { g.surround(o, 0.18, 0.08, 7); g.block(m - 0.78, m + 0.78, 15, 15.2, 0, 0.16); g.panel(1, len - 1, 11.8, 12.5, 0.05); }
    for (const s of [0.5, len - 0.5]) { if (detail) { g.block(s - 0.5, s + 0.5, y0, TOP, 0, 0.12); continue; } g.block(s - 0.5, s + 0.5, y0, 11.3, 0, 0.14); g.block(s - 0.5, s + 0.5, 11.8, TOP, 0, 0.12); g.block(s - 0.6, s + 0.6, y0, 1.2, 0, 0.22); g.block(s - 0.58, s + 0.58, 11.8, 12.95, 0, 0.18); g.block(s - 0.6, s + 0.6, 18.2, 18.45, 0, 0.2); }
    ledge(g, -0.28, len + 0.28, 11.3, 11.8, 0.28, detail); ledge(g, -0.4, len + 0.4, TOP, 19.4, 0.4, detail); g.panel(0.05, len - 0.05, 19.4, 19.95, -0.05);
    if (detail === 0) { kit.material = STONE; for (const s of [0.3, len - 0.3]) { g.panel(s - 0.25, s + 0.25, 19.95, 20.85, -0.05); kit.quad(g.at(s - 0.25, 19.95, -0.55), g.at(s + 0.25, 19.95, -0.55), g.at(s + 0.25, 20.85, -0.55), g.at(s - 0.25, 20.85, -0.55), g.out.clone().negate()); } rail(g, 0.55, len - 0.55, 19.95, 0.85, -0.3, 'iron', detail, false); }
    if (i === 0) { kit.material = STONE; g.panel(m - 0.36, m + 0.36, 9.5, 10.6, 0.04); kit.material = 'glass'; g.panel(m - 0.22, m + 0.22, 9.64, 10.46, 0.07); }
    if (i === 0) { const disc = (r: number, d: number, matter: string) => { kit.material = matter; const n = detail ? 8 : 16; kit.fan(Array.from({ length: n }, (_, k) => g.at(m + Math.cos(k / n * Math.PI * 2) * r, 13.5 + Math.sin(k / n * Math.PI * 2) * r, d)), g.out); }; disc(0.62, 0.05, STONE); disc(0.5, 0.08, 'white'); if (detail === 0) { kit.material = 'iron'; g.panel(m - 0.02, m + 0.02, 13.5, 13.9, 0.11); g.panel(m, m + 0.26, 13.48, 13.52, 0.11); } }
    if (detail === 0) { const p = g.at(m, 0, -0.4); kit.material = 'iron'; turned(kit, p.x, p.z, [[0.46, 16.2], [0.36, 16.5], [0.26, 17], [0.2, 17.3], [0, 17.4]], 5); }
  }
  kit.material = STONE; poly(kit, c.map(([u, v]) => [u, v, detail === 2 ? 20 : 19.95] as const));
  if (detail === 0) { // the corner posts of its rail have a top; a mast
    for (const s of [s0 + 0.3, s1 - 0.3]) for (const d of [0, -3.65]) { const [a, b] = [d + 0.25, d - 0.25]; kit.quad(f.at(s - 0.25, 20.85, a), f.at(s + 0.25, 20.85, a), f.at(s + 0.25, 20.85, b), f.at(s - 0.25, 20.85, b), UP); }
    kit.material = 'iron'; const p = f.at((s0 + s1) / 2, 0, -1.8); turned(kit, p.x, p.z, [[0.05, 19.95], [0.03, 24.5], [0, 24.6]], 4);
  }
}

/** A kit that draws in the college's frame for a row that stands in its own. */
class InHome extends MeshKit {
  readonly to: MeshKit; readonly m: ReturnType<typeof frameOf>;
  constructor(to: MeshKit, m: ReturnType<typeof frameOf>) { super(); this.to = to; this.m = m; }
  override tri(a: V3, b: V3, c: V3, out?: V3) { this.to.material = this.material; this.to.tri(a.clone().applyMatrix4(this.m), b.clone().applyMatrix4(this.m), c.clone().applyMatrix4(this.m), out?.clone().transformDirection(this.m)); }
}
/** colegioNovo: the part of the college that the row names (look.part). */
export const colegioNovo: Builder = (own, it, land, detail, year) => {
  const floor = it.floor ?? HOME.floor, m = frameOf(it.at, it.turn, floor).invert().multiply(frameOf(HOME.at, HOME.turn, HOME.floor)), kit = new InHome(own, m) as MeshKit, lift = floor - HOME.floor;
  const ground: Ground = (x, z) => { const p = v3(x, 0, z).applyMatrix4(m); return land(p.x, p.z) + lift; }, now = state(year);
  (it.look?.part === 'point' ? pointPart : it.look?.part === 'south' ? southPart : middlePart)(kit, ground, detail, now);
};

/**
 * colegioNovoArch: the arch of the Porta Nova with the canons' covered passage to their garden, lowered to a flat arch by 1613, the ring of the
 * first one left in the wall; behind it the narrower old gate; the tower beside it. Origin: middle of the south face on the street; the college is at x = -2.4.
 */
export const colegioNovoArch: Builder = (kit, _it, ground, detail) => {
  const S = facade(kit, 0, 0, 0, 1), X0 = -2.4, X1 = 4, D = 3.4, EAVE = 7.8, WALL = 8.8, SPLIT = 5.5, foot = Math.min(ground(0, 0), ground(0, -D), ground(3, 0)) - 0.8, n = [14, 5, 3][detail], wide = { u: 0, half: 2.25, y0: foot, spring: 3, rise: 0.9 }, gate = { u: 0, half: 1.2, y0: foot, spring: 2, rise: 1.2 };
  kit.material = 'white'; S.wall(X0, X1, foot, SPLIT, [wide], n, { depth: 2.2, reveal: STONE });
  const G = facade(kit, 0, -2.2, 0, 1), N = facade(kit, 0, -D, 0, -1); kit.material = 'white'; G.wall(-2.25, 2.25, foot, 4.2, [gate], n, { depth: D - 2.2, reveal: STONE }); kit.material = 'white'; N.wall(-X1, -X0, foot, SPLIT, [gate], n);
  const face = (f: Facade, a: number, b: number, top: number) => {
    const win = (u: number) => ({ u, half: 0.4, y0: 6.6, spring: 7.25, rise: 0 }), niche = { u: 0, half: 0.4, y0: 5.95, spring: 6.72, rise: 0.4 }; kit.material = 'white';
    if (detail) { f.panel(a, b, SPLIT, top, 0); kit.material = 'glass'; for (const u of [-1.55, 1.55]) f.panel(u - 0.42, u + 0.42, 6.58, 7.28, 0.06); if (detail === 2) return; kit.material = STONE; f.panel(-0.75, 0.75, 5.7, 7.95, 0.1); kit.material = 'carvedAncaPale'; f.panel(-0.28, 0.28, 5.95, 7, 0.15); return; }
    f.wall(a, -0.8, SPLIT, top, [win(-1.55)], 2, { depth: 0.25, reveal: STONE, back: 'glass' }); f.wall(0.8, b, SPLIT, top, [win(1.55)], 2, { depth: 0.25, reveal: STONE, back: 'glass' }); f.wall(-0.8, 0.8, SPLIT, top, [niche], 12, { depth: 0.42, reveal: FINE, back: FINE }); kit.material = FINE; kit.quad(f.at(-0.4, 5.95, -0.42), f.at(0.4, 5.95, -0.42), f.at(0.4, 5.95, 0), f.at(-0.4, 5.95, 0), UP);
    kit.material = STONE; for (const u of [-1.55, 1.55]) f.surround(win(u), 0.13, 0.05, 2); f.surround(niche, 0.13, 0.08, 12); for (const s of [-1, 1]) f.block(s * 0.65 - 0.11, s * 0.65 + 0.11, 5.93, 7.22, 0, 0.17);
    f.block(-0.84, 0.84, 5.76, 5.93, 0, 0.32); f.block(-0.4, 0.4, 5.52, 5.76, 0, 0.2); f.block(-0.86, 0.86, 7.22, 7.4, 0, 0.3); // (its saint: novoFigures)
    kit.material = STONE; shaped(f, 0, [[0.8, 7.4], [0.4, 7.68], [0.42, 8], [0.08, 8.36]], -0.12, 0.2);
  };
  face(S, X0, X1, EAVE); face(N, -X1, -X0, WALL);
  kit.material = STONE; if (detail < 2) { S.surround(wide, 0.26, 0.05, n, false); S.surround({ ...wide, rise: 2.25 }, 0.3, 0.03, detail ? 6 : 14, false); N.surround(gate, 0.26, 0.05, n, false); S.block(2.25, 3.75, foot, 2.85, 0, 0.42); S.block(2.15, 3.85, 2.85, 3.05, 0, 0.52); kit.tri(S.at(2.15, 3.05, 0.5), S.at(3.85, 3.05, 0.5), S.at(3, 3.55, 0.5), S.out); for (const s of [-1, 1]) kit.quad(S.at(3 + s * 0.85, 3.05, 0), S.at(3 + s * 0.85, 3.05, 0.5), S.at(3, 3.55, 0.5), S.at(3, 3.55, 0), v3(s, 1.6, 0)); }
  // a lean-to of tiles over the passage against the higher wall on the far side
  const R = facade(kit, 0, -2.6, 0, 1); kit.material = TILE; kit.quad(v3(X0, EAVE + 0.02, 0.35), v3(X1, EAVE + 0.02, 0.35), v3(X1, 8.5, -2.6), v3(X0, 8.5, -2.6), UP); kit.material = STONE; kit.quad(v3(X0, EAVE, 0.35), v3(X1, EAVE, 0.35), v3(X1, EAVE, 0), v3(X0, EAVE, 0), DOWN); S.panel(X0, X1, EAVE, EAVE + 0.04, 0.35); kit.material = 'white'; R.panel(X0, X1, 8.45, WALL, 0); kit.material = STONE; kit.quad(v3(X0, WALL, -2.6), v3(X1, WALL, -2.6), v3(X1, WALL, -D), v3(X0, WALL, -D), UP);
  // the tower beside it, turned into a house: that it stood is known, its size and windows are a guess; the canons' way went through its foot
  const T = [X1, -4.2, 9.2, 0.8] as const, low = Math.min(...[T[0], T[2]].flatMap((x) => [T[1], T[3]].map((z) => ground(x, z)))) - 1, top = 12.2;
  for (const [i, { f, half }] of boxFaces(kit, ...T).entries()) wall(f, -half, half, low, top, i === 3 ? [] : holes([-1.1, 1.1], 9.2, 10.4, 0.42).slice(i === 2 ? 1 : 0), detail, undefined, 'rough');
  if (detail < 2) for (const { f, half } of boxFaces(kit, ...T)) { kit.material = STONE; ledge(f, -half - 0.3, half + 0.3, top - 0.25, top, 0.34, detail); }
  const e = 0.32, mx = (T[0] + T[2]) / 2, mz = (T[1] + T[3]) / 2, q = [v3(T[0] - e, top - 0.02, T[1] - e), v3(T[2] + e, top - 0.02, T[1] - e), v3(T[2] + e, top - 0.02, T[3] + e), v3(T[0] - e, top - 0.02, T[3] + e)], tip = v3(mx, top + 1.7, mz); kit.material = TILE; for (let i = 0; i < 4; i++) kit.tri(q[i], q[(i + 1) % 4], tip, UP);
};
export const NOVO_KINDS: Record<string, Builder> = { colegioNovo, colegioNovoArch };
