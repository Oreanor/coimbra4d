import type { MeshKit } from '../build.ts';
import { band, curve, raised, type Line } from '../evenBand.ts';
import { turned } from './medievalKit.ts';
import { v3, type Detail, type Facade } from './modernParts.ts';
import { capitals } from './memorialLetters.ts';

// The ironwork of the church of Graça, the stone dial over its tower's window and the railing of its landing: two street panoramas of June and September 2026,
// their cameras set by the doors and windows of the front (dossiers/sofia-sculpture.md, «Ответ на ревью 2»). Metres over the floor of the entry.
const STONE = 'stone', OLD = 'stoneOld', IRON = 'iron', UP = v3(0, 1, 0), SIDE = v3(1, 0, 0);
/** the gate bears the years 1888 and 1889 on its leaves */
export const GATED = 1889;
const wallOf = (f: Facade, u = 0, s = 1) => ({ point: (x: number, d = 0): [number, number] => { const p = f.at(u + s * x, 0, d); return [p.x, p.z]; }, level: (y: number) => y, n: [f.out.x, f.out.z] as [number, number] });

export type Grille = { u: number; half: number; y0: number; top: number; /** bars standing and lying */ bars: readonly [number, number] };
/** Bars across an opening, let into its sides. */
export function grille(f: Facade, o: Grille, detail: Detail, d = -.13) {
  if (detail === 2) return;
  const { kit } = f, [m, n] = detail ? [Math.ceil(o.bars[0] / 2), Math.ceil(o.bars[1] / 3)] : o.bars, t = detail ? .025 : .015;
  kit.material = IRON;
  for (let i = 1; i <= m; i++) { const u = o.u - o.half + 2 * o.half * i / (m + 1); if (detail) f.panel(u - t, u + t, o.y0, o.top, .07); else kit.beam(f.at(u, o.y0 - .02, d), f.at(u, o.top + .02, d), 2 * t, 2 * t, f.out); }
  for (let i = 1; i <= n; i++) { const y = o.y0 + (o.top - o.y0) * i / (n + 1); if (detail) f.panel(o.u - o.half, o.u + o.half, y - t, y + t, .075); else kit.beam(f.at(o.u - o.half - .02, y, d + .012), f.at(o.u + o.half + .02, y, d + .012), 2 * t, 2 * t, UP); }
}

/** An old wooden casement of two leaves under a transom, with its panes. */
export function casement(f: Facade, o: Omit<Grille, 'bars'> & { transom: number; rows: readonly [number, number]; matter?: string }, detail: Detail, d = -.34) {
  if (detail) return;
  const bar = (a: number, b: number, c: number, e: number, t = .03) => f.block(a, b, c, e, d - .06, d + t), { u, half: h, y0, top, transom } = o;
  f.kit.material = o.matter ?? 'limeDark';
  bar(u - h, u - h + .07, y0, top); bar(u + h - .07, u + h, y0, top); bar(u - .065, u + .065, y0, top, .045); bar(u - h, u + h, y0, y0 + .07); bar(u - h, u + h, top - .07, top); bar(u - h, u + h, transom - .05, transom + .05, .04);
  for (const s of [-1, 1]) {
    const m = u + s * h / 2; bar(m - .013, m + .013, y0, top, 0);
    for (const [a, b, n] of [[y0 + .07, transom - .05, o.rows[0]], [transom + .05, top - .07, o.rows[1]]] as const) for (let i = 1; i < n; i++) { const y = a + (b - a) * i / n; bar(Math.min(u, u + s * h), Math.max(u, u + s * h), y - .013, y + .013, 0); }
  }
}

/** The tower's own door: two leaves of planks with a light of four panes over them. */
export function plankDoor(f: Facade, u: number, half: number, y0: number, head: number, top: number, detail: Detail, d = -.34) {
  const { kit } = f; kit.material = 'timberPale';
  if (detail) { f.panel(u - half, u + half, y0, head, .07); return; }
  f.panel(u - half, u + half, y0, head, d - .02); f.block(u - half, u + half, head - .04, head + .06, d - .06, d + .05); f.block(u - half, u + half, top - .07, top, d - .06, d + .03);
  const low = y0 + .62, mid = y0 + 2.08, leaf = half - .015;
  for (const s of [-1, 1]) {
    const a = (t: number) => u + s * (.008 + leaf * t), block = (p: number, q: number, y1: number, y2: number, t: number) => f.block(Math.min(a(p), a(q)), Math.max(a(p), a(q)), y1, y2, d - .02, d + t);
    block(0, 1, y0, low, .012); for (const [c, e] of [[low + .012, mid], [mid + .012, head - .04]]) for (const [p, q] of [[0, .3], [.33, .63], [.66, 1]]) block(p, q, c, e, .012);
    // the light: a frame to each leaf, crossed by one bar
    f.block(u + Math.min(s * half, s * (half - .06)), u + Math.max(s * half, s * (half - .06)), head, top, d - .06, d + .03); f.block(u + Math.min(0, s * .05), u + Math.max(0, s * .05), head, top, d - .06, d + .035);
    const y = (head + top) / 2; f.block(u + Math.min(0, s * half), u + Math.max(0, s * half), y - .016, y + .016, d - .06, d + .005);
  }
}

/** The stone dial on the head of the tower's window: a slab between two strings, a disc with its divisions round the rim and the hole of its hand, a block with a round hollow on top. */
export function dial(f: Facade, u: number, y: number, detail: Detail) {
  if (detail === 2) return;
  const { kit } = f, mid = y + .57, r = .435, d = .1, n = detail ? 10 : 40, p = (t: number, q: number, e: number) => f.at(u + Math.cos(t) * q, mid + Math.sin(t) * q, e);
  const turn = (k: number) => k / n * Math.PI * 2, ring = (q: number, e: number) => Array.from({ length: n }, (_, k) => p(turn(k), q, e));
  kit.material = OLD; f.block(u - .58, u + .58, y, y + .08, 0, .14); f.block(u - .56, u + .56, y + .08, y + .14, 0, .1); f.block(u - .56, u + .56, y + 1.02, y + 1.07, 0, .11); f.block(u - .59, u + .59, y + 1.07, y + 1.14, 0, .16);
  f.block(u - .16, u + .16, y + 1.14, y + 1.45, 0, .13);
  kit.material = STONE; f.block(u - .52, u + .52, y + .14, y + 1.02, 0, .06);
  for (let k = 0; k < n; k++) kit.quad(p(turn(k), r, .06), p(turn(k + 1), r, .06), p(turn(k + 1), r, d), p(turn(k), r, d), p(turn(k + .5), 1, 0).sub(f.at(u, mid, 0)));
  kit.fan(ring(r, d), f.out);
  kit.material = 'dark'; kit.fan(Array.from({ length: 12 }, (_, k) => f.at(u + Math.cos(k * Math.PI / 6) * .095, y + 1.295 + Math.sin(k * Math.PI / 6) * .08, .133)), f.out);
  if (detail) return;
  for (const e of [-1, 1]) f.block(u + Math.min(e * .52, e * .47), u + Math.max(e * .52, e * .47), y + .14, y + 1.02, .06, .085);
  kit.fan(Array.from({ length: 8 }, (_, k) => p(k * Math.PI / 4, .016, d + .004)), f.out);
  // the circle within the rim, and sixty strokes across it, every fifth longer
  kit.material = 'stoneDark';
  for (let k = 0; k < n; k++) kit.quad(p(turn(k), .292, d + .003), p(turn(k + 1), .292, d + .003), p(turn(k + 1), .3, d + .003), p(turn(k), .3, d + .003), f.out);
  for (let k = 0; k < 60; k++) { const t = k / 60 * Math.PI * 2, w = k % 5 ? .004 : .008, q = k % 5 ? .34 : .3; kit.quad(p(t - w / q, q, d + .003), p(t + w / q, q, d + .003), p(t + w / .42, .42, d + .003), p(t - w / .42, .42, d + .003), f.out); }
}

/** A curl of flat iron whose bend grows evenly to both ends: 'S' winds them opposite ways, 'C' the same way. Its ends' hearts lie at a and b. */
function curl(a: readonly [number, number], b: readonly [number, number], kind: 'S' | 'C', hand: 1 | -1, n: number, wind = 1.55): [number, number][] {
  const path: [number, number][] = [[0, 0]], m = n * 4, way = (s: number) => hand * Math.PI * wind * (kind === 'S' ? s * s : s * Math.abs(s));
  for (let i = 0; i < m; i++) { const t = way(-1 + (2 * i + 1) / m), [x, y] = path[i]; path.push([x + Math.cos(t), y + Math.sin(t)]); }
  const last = path[m], [p, q] = [last[0], last[1]], e = p * p + q * q, dx = b[0] - a[0], dy = b[1] - a[1], c = (p * dx + q * dy) / e, s = (p * dy - q * dx) / e;
  return path.filter((_, i) => i % 4 === 0).map(([x, y]) => [a[0] + c * x - s * y, a[1] + s * x + c * y]);
}
/** A flat strip along a line, its two faces. */
function ribbon(f: Facade, u: number, s: number, path: Line, w: number, d: number) {
  const { kit } = f, edge = path.map((p, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * w / 2, y = (b[0] - a[0]) / l * w / 2; return [[p[0] + x, p[1] + y], [p[0] - x, p[1] - y]] as const; });
  const back = f.out.clone().negate(), at = ([x, y]: readonly [number, number], e: number) => f.at(u + s * x, y, e);
  for (let i = 1; i < edge.length; i++) { const [a, b] = edge[i - 1], [e, c] = edge[i]; kit.quad(at(a, d + .005), at(b, d + .005), at(c, d + .005), at(e, d + .005), f.out); kit.quad(at(a, d - .005), at(b, d - .005), at(c, d - .005), at(e, d - .005), back); }
}

/** The crown of the gate by its distance from the middle. */
const CROWN = [[0, 1.59], [.1, 1.577], [.2, 1.54], [.33, 1.465], [.45, 1.362], [.55, 1.26], [.65, 1.165], [.75, 1.095], [.85, 1.05], [.95, 1.032], [1.07, 1.03]] as const;
const crown = (t: number) => { const i = Math.max(1, CROWN.findIndex(([x]) => x >= t)), [a, p] = CROWN[i - 1], [b, q] = CROWN[i], k = (t - a) / (b - a), e = (j: number) => { const l = CROWN[Math.max(0, j - 1)], r = CROWN[Math.min(CROWN.length - 1, j + 1)]; return j === 0 ? 0 : (r[1] - l[1]) / (r[0] - l[0]); }, h = b - a; return p * (1 + 2 * k) * (1 - k) ** 2 + q * k * k * (3 - 2 * k) + h * (e(i - 1) * k * (1 - k) ** 2 - e(i) * k * k * (1 - k)); };
const HALF = 1.07;
/** The curls within the crown, drawn off the photograph of June 2026: centimetres from the middle and over the rail, pair after pair. */
const TRACED: readonly (readonly number[])[] = [
  [11.4, 43.5, 13.2, 45.3, 11.4, 47.5, 8.5, 46, 8.5, 42.9, 11.9, 40.9, 15.5, 43.3, 16.8, 48.6, 15.5, 54.8],
  [16.5, 45.3, 13.4, 38.2, 9, 31.4, 8.3, 25.4, 11.4, 21.7, 16.8, 23, 21.2, 26.5, 22, 30.7, 18.9, 32.9, 16.3, 31.2, 17.8, 29],
  [25.6, 47.5, 27.4, 49.5, 29.5, 47.5, 27.1, 45.1, 23.5, 46.6, 22.5, 50.6, 25.3, 54.1],
  [31.5, 51.1, 27.1, 45.3, 24.8, 38.7, 25.1, 30.9, 28.4, 25.4, 34.4, 23.6, 39.5, 25.6, 41.6, 30.7, 39.8, 35.6, 35.9, 36, 34.4, 33.4, 37, 31.6],
  [41.9, 42.7, 44.4, 37.6, 44.2, 32.5, 46.3, 28.5, 49.6, 29.4, 49.9, 32.5, 47.3, 33.1],
  [58.4, 20.6, 51.7, 24.1, 44.4, 23.6, 40.3, 19.2, 41.3, 13.9, 45.2, 12.2, 47.3, 15, 44.4, 17],
  [59.4, 13.3, 55.6, 7.3, 47.8, 4.2, 40.8, 6, 38.2, 9.9, 40.8, 11.9],
  [5.7, 1.5, 11.6, 7.3, 18.9, 12.2, 27.1, 13.5, 34.6, 10.2, 42.4, 5.1, 51.7, 2],
  [19.6, 5.1, 22, 2.4, 26.1, 3.1, 28.2, 6.4, 26.4, 9.3, 23, 8.8, 23.3, 6.2],
  [65.1, 16.1, 66.7, 11.3, 70.8, 7.3, 75.2, 8.2, 74.9, 11.3, 71.8, 11.7],
  [78.8, 9.9, 82.7, 6, 86.3, 6.9, 85.8, 9.1],
];
/** A smooth line through points, `n` steps from one to the next. */
const through = (p: readonly (readonly [number, number])[], n: number): Line => { const out: [number, number][] = []; for (let i = 0; i + 1 < p.length; i++) { const [a, b, c, e] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]]; for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n, q = (j: 0 | 1) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3); out.push([q(0), q(1)]); } } return out; };
const CURLS = TRACED.map(r => through(Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i] / 100, 1 + r[2 * i + 1] / 100] as const), 2).map(([t, y]) => [t, Math.min(y, crown(Math.min(t, HALF)) - .016)] as const));

/** The gate, shut: two leaves of bars between three bands of curls, a crown with the years in it. */
function gate(f: Facade, u: number, foot: number, d: number, detail: Detail) {
  const { kit } = f, rail = (s: number, a: number, b: number, y: number, t = .024) => kit.beam(f.at(u + s * a, y, d), f.at(u + s * b, y, d), t, t, UP), post = (s: number, x: number, y0: number, y1: number, t = .018) => kit.beam(f.at(u + s * x, y0, d), f.at(u + s * x, y1, d), t, t, f.out);
  kit.material = IRON;
  for (const s of [-1, 1]) {
    const top = curve(0, HALF, detail ? 6 : 20, crown);
    band(kit, wallOf(f, u, s), raised(top, -.03), top, d - .014, d + .014);
    for (const [x, t] of [[.032, .05], [.62, .032], [HALF - .02, .036]]) post(s, x, foot, Math.max(1, crown(x) - .01), t);
    for (const y of detail ? [1, foot + .03] : [1, -.45, -.64, foot + .03]) rail(s, .02, HALF, y);
    const bars = [.135, .255, .375, .495, .74, .86, .96];
    for (const x of detail ? [.33, .85] : bars) post(s, x, detail ? foot : -.64, 1, detail ? .03 : .016);
    if (detail) continue;
    const draw = (path: Line, w = .013) => ribbon(f, u, s, path, w, d);
    // the crown: curls growing from the stile, and the years
    for (const line of CURLS) draw(line, .011);
    for (const y of [1.11, 1.215]) draw([[.09, y], [.35, y]], .008);
    // loops under the top rail, back to back pairs in the middle, a row of spears under them, crossed curls and hearts at the foot
    const all = [.02, ...bars.slice(0, 4), .62, ...bars.slice(4), HALF - .02];
    for (let i = 1; i < all.length; i++) {
      const [a, b] = [all[i - 1], all[i]], m = (a + b) / 2, h = (b - a) / 2;
      draw(Array.from({ length: 7 }, (_, k) => { const t = Math.PI * k / 6; return [m + h * Math.cos(t), .93 - .065 * Math.sin(t)] as const; }), .011); draw([[m, .9], [m, .84]], .014);
      for (const e of [-1, 1]) { draw(curl([m + e * h * .45, .37], [m + e * h * .45, .18], 'C', e as 1 | -1, 10, 1.2), .012); draw([[m + e * h * .2, .275], [m + e * h * .75, .275]], .01); }
      draw([[m - h, -.36], [m, -.3], [m + h, -.36]], .011); draw([[m, -.45], [m, -.27]], .016);
    }
    for (const [a, b] of [[.05, .33], [.33, .61], [.64, .84], [.84, 1.04]]) {
      const m = (a + b) / 2, h = (b - a) / 2;
      for (const e of [-1, 1] as const) {
        draw(curl([m + e * h * .7, -.49], [m - e * h * .7, -.6], 'S', e, 12, 1.3), .011);
        draw(curl([m + e * h * .4, -.7], [m + e * h * .12, -.93], 'S', e, 14, 1.2)); draw(curl([m + e * h * .12, -1.03], [m + e * h * .45, -1.18], 'S', e, 14, 1.2));
      }
      draw(Array.from({ length: 11 }, (_, k) => [m + .038 * Math.cos(k * Math.PI / 5), -.98 + .038 * Math.sin(k * Math.PI / 5)] as const), .018); draw([[m, -.64], [m, -.94]], .014); draw([[m, -1.02], [m, foot + .03]], .014);
    }
    capitals(kit, (x, y, e) => f.at(u + s * .22 + x, y, d + e), s < 0 ? '1888' : '1889', 1.2, .006, .0095, .0125, .007);
  }
  if (!detail) { kit.material = 'dark'; f.block(u + .05, u + .2, -.64, -.45, d - .02, d + .03); }
}

/** A square post of stone with its foot and cap. */
const pier = (kit: MeshKit, x: number, z: number, y0: number, top: number, r: number) => {
  kit.material = OLD; kit.box(x, z, y0, top - .13, r, r); kit.box(x, z, y0, -.12 + .16, r + .03, r + .03); kit.box(x, z, top - .13, top, r + .03, r + .03);
};

/** The railing along the edge of the landing, and the gate at the head of its steps. `out`: how far the landing reaches; `left`, `right`: where the railing ends. */
export function railedLanding(f: Facade, axis: number, land: number, out: number, left: number, right: number, year: number, detail: Detail) {
  if (year < GATED) return;
  const { kit } = f, z = out - .12, top = .86, low = -.06, heavy = [-4.89, 6.19], stub = 1.55, post = 1.25, back = 3.05;
  for (const s of [-1, 1]) {
    const x = axis + s * stub, t = axis + s * post; pier(kit, x, out - .25, land, .82, .165);
    kit.material = OLD; kit.box(t, back, -1.6, 1.12, .165, .165); if (detail === 2) continue;
    kit.box(t, back, .98, 1.02, .18, .18); kit.box(t, back, 1.12, 1.19, .19, .19); kit.box(t, back, 1.19, 1.3, .22, .22);
    turned(kit, t, back, detail ? [[.15, 1.3], [.06, 1.46], [.16, 1.68], [.055, 1.82], [0, 1.95]] : [[.19, 1.3], [.125, 1.36], [.125, 1.42], [.07, 1.46], [.058, 1.53], [.09, 1.58], [.145, 1.645], [.16, 1.68], [.155, 1.71], [.1, 1.75], [.055, 1.8], [.048, 1.86], [.078, 1.885], [.076, 1.925], [0, 1.95]], detail ? 5 : 16);
    // the short rail from the low post back to the tall one, its bars with spear heads
    if (!detail) { kit.material = IRON; for (const y of [top - .1, low]) kit.beam(v3(x, y, out - .4), v3(x - s * .1, y, back + .2), .022, .022, UP); for (const k of [.34, .67]) { const a = v3(x - s * .1 * k, land, out - .4 + (back + .2 - out + .4) * k), b = a.clone().setY(top + .05); kit.beam(a, b, .018, .018, SIDE); turned(kit, a.x, a.z, [[.008, top + .05], [.022, top + .09], [0, top + .2]], 4); } }
  }
  if (detail === 2) return;
  pier(kit, right - .2, out - .25, land, .82, .165);
  kit.material = IRON;
  for (const [a, b] of [[left, axis - stub - .165], [axis + stub + .165, right - .36]]) {
    for (const [y, w] of [[top, .045], [low, .03]]) kit.beam(v3(a, y, z), v3(b, y, z), w === .045 ? .018 : .022, w, UP);
    const n = Math.round((b - a) / (detail ? .58 : .192));
    for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; if (detail) { f.panel(x - .012, x + .012, low, top, z); continue; } kit.beam(v3(x, low, z), v3(x, top, z), .018, .018, f.out); }
  }
  for (const x of heavy) { kit.beam(v3(x, land, z), v3(x, top + .01, z), .05, .05, f.out); if (!detail) kit.beam(v3(x, top - .1, z), v3(x, land, z - .32), .018, .018, SIDE); }
  gate(f, axis, -1.25, back + .05, detail);
  // two handrails on the steps, of today
  if (!detail && year >= 2000) for (const s of [-1, 1]) { const x = axis + s * .82, a = v3(x, .78, 1.15), b = v3(x, -.1, 2.72); kit.beam(a, b, .035, .035, UP); kit.beam(v3(x, .78, .9), a, .035, .035, UP); kit.beam(v3(x, land, 1.12), v3(x, .78, 1.12), .03, .03, SIDE); kit.beam(v3(x, -1.05, 2.68), v3(x, -.08, 2.68), .03, .03, SIDE); }
}
