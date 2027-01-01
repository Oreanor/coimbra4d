import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { box, side } from './canoFronts.ts';
import type { Ground, House, P } from './city.ts';
import type { Look } from './houses.ts';
import { openGround } from './voltaFronts.ts';

// Rua Augusto Filipe Simões and Largo de Santana, 2026 (ticket 605): openings and relief of the volumes in scripts/town/santana605.mjs.
// Street View of September 2026, places of the cameras fitted to the corners of the plan, +-0.3 m. Dossier: dossiers/today/rua-filipe-simoes/605
type Hole = ReturnType<Look['holes']>[number];
type More = Partial<Hole> & { frame?: string; w?: number };
/** From and to along the wall off its left corner, sill and head above the sea, what fills it. */
export type Cut = readonly [number, number, number, number, Hole['pane'], More?];
export type Wall = { f: ReturnType<typeof side>['f']; l: number; id: number; foot: number; detail: number; kit: MeshKit; cuts: readonly Cut[]; house: House;
  /** The land as it is drawn; absent where a house is built on its own. */ land?: Ground;
  put: (finish: string, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => void };
/** `frame`: what its sashes are painted; `bare`: no tiles hang over its walls; `rest`: walls without cuts keep the windows the town gives them. */
export type Block = { cuts: Record<number, readonly Cut[]>; skin: (w: Wall, ring: P[]) => void; frame?: string; bare?: boolean; rest?: boolean;
  /** Walls shared by two volumes: each takes the openings of its own stretch and has storeys of its own. */ split?: boolean;
  /** Stretches of a gable where a stack goes up in its plane and the row of tiles stops: [wall, from, to]. */
  gaps?: readonly (readonly [number, number, number])[];
  /** Straight pieces in an arched head. */ arcs?: number;
  /** Off the orthophoto, heights by the laser. Chimneys: middle, width along the first wall, depth, top; `glass` closes a lantern, `along` turns it. Roof windows: middle, and half width where it is not .4. */
  stacks?: readonly { at: P; w: number; d: number; top: number; finish?: string; glass?: boolean; along?: P }[]; lights?: readonly (readonly [number, number, number?])[] };
/** The roof of a house in volumes over a place. */
const slopeAt = (h: House, x: number, z: number) => { let best: { y: number; gx: number; gz: number } | undefined;
  for (const p of h.front?.profile?.parts ?? []) { const r = p.ring as readonly P[]; let inside = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) inside = !inside;
    if (!inside) continue; const at = (p.planes as readonly (readonly [number, number, number])[]).map(([gx, gz, c]) => ({ y: gx * (x - r[0][0]) + gz * (z - r[0][1]) + c, gx, gz })), low = (all: typeof at) => all.reduce((a, b) => b.y < a.y ? b : a);
    const here = p.groups ? p.groups.map((g) => low(g.map((i) => at[i]))).reduce((a, b) => b.y > a.y ? b : a) : low(at); if (!best || here.y > best.y) best = here; }
  return best; };
function onRoof(kit: MeshKit, h: House, block: Block, w: Wall) { const { at: place, out } = w.f, v = (x: number, y: number, z: number) => out.clone().set(x, y, z), up = v(0, 1, 0), e = place(1, 0, 0).sub(place(0, 0, 0)).normalize();
  for (const s of block.stacks ?? []) { const [x, z] = s.at, ax = s.along ? s.along[0] : e.x, az = s.along ? s.along[1] : e.z, foot = (slopeAt(h, x, z)?.y ?? s.top - 1) - .9, c = (i: number, j: number, y: number, k = 0) => v(x + ax * i * (s.w / 2 + k) - az * j * (s.d / 2 + k), y, z + az * i * (s.w / 2 + k) + ax * j * (s.d / 2 + k)), four = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const ring = (y0: number, y1: number, k: number, finish: string) => { kit.material = finish; four.forEach(([i, j], n) => { const [a, b] = four[(n + 1) % 4]; kit.quad(c(i, j, y0, k), c(a, b, y0, k), c(a, b, y1, k), c(i, j, y1, k), v(ax * (i + a) / 2 - az * (j + b) / 2, 0, az * (i + a) / 2 + ax * (j + b) / 2)); }); };
    const lid = (y: number, k: number, finish: string, to = up) => { kit.material = finish; kit.quad(c(-1, -1, y, k), c(1, -1, y, k), c(1, 1, y, k), c(-1, 1, y, k), to); };
    ring(foot, s.top - .12, 0, s.finish ?? 'white'); lid(s.top - .12, .08, 'limeGrey', v(0, -1, 0)); ring(s.top - .12, s.top, .08, 'limeGrey'); lid(s.top, .08, 'limeGrey'); if (s.glass) lid(s.top + .02, -.12, 'glass'); }
  if (w.detail < 2) for (const [x, z, half = .4] of block.lights ?? []) { const q = slopeAt(h, x, z), g = q && Math.hypot(q.gx, q.gz); if (!q || !g || g < .05) continue; const bx = q.gx / g, bz = q.gz / g;
    const c = (i: number, j: number, k: number, lift: number) => { const X = x - bz * i * (half + k) + bx * j * (half * 1.4 + k), Z = z + bx * i * (half + k) + bz * j * (half * 1.4 + k); return v(X, q.y + q.gx * (X - x) + q.gz * (Z - z) + lift, Z); }, n = v(-q.gx, 1, -q.gz);
    for (const [k, lift, finish] of [[.09, .09, 'limeGrey'], [0, .11, 'glass']] as const) { kit.material = finish; kit.quad(c(-1, -1, k, lift), c(1, -1, k, lift), c(1, 1, k, lift), c(-1, 1, k, lift), n); } } }

/** A coat of another colour that stops at every opening. */
export const coat = (w: Wall, finish: string, a: number, b: number, y0: number, y1: number, d = .03) => {
  const at = [...new Set([a, b, ...w.cuts.flatMap(([p, q]) => [p, q])].filter((u) => u >= a && u <= b))].sort((p, q) => p - q);
  for (let i = 1; i < at.length; i++) {
    const m = (at[i - 1] + at[i]) / 2, gaps = w.cuts.filter(([p, q]) => p < m && q > m).sort((p, q) => p[2] - q[2]); let y = y0;
    for (const g of gaps) { if (g[2] > y) w.put(finish, at[i - 1], at[i], y, Math.min(y1, g[2]), 0, d); y = Math.max(y, g[3] + (g[5]?.rise ?? 0)); if (y >= y1) break; }
    if (y < y1) w.put(finish, at[i - 1], at[i], y, y1, 0, d);
  } };
/** A band over an arched head, `h` high over its springing. */
export const hoop = (w: Wall, finish: string, c: number, half: number, y: number, h: number, s: number, n: number) => { w.kit.material = finish; const at = (k: number) => w.f.at(c - Math.cos(Math.PI * k / n) * (half + s / 2) - w.l / 2, y + Math.sin(Math.PI * k / n) * (h + s / 2), .03);
  for (let k = 0; k < n; k++) w.kit.beam(at(k), at(k + 1), s, .06, w.f.out); };
/** The thickness of a wall seen through an arch that stands open. */
const soffit = (w: Wall, finish: string, [a, b, y0, y1, , m]: Cut, d: number) => { const { f, kit } = w, n = w.detail ? 6 : 12, c = (a + b) / 2, h = m?.rise ?? 0, p = (u: number, v: number, z: number) => f.at(u - w.l / 2, v, z), right = p(1, 0, 0).sub(p(0, 0, 0)).normalize(); kit.material = finish;
  kit.quad(p(a, y0, 0), p(a, y0, -d), p(a, y1, -d), p(a, y1, 0), right); kit.quad(p(b, y0, -d), p(b, y0, 0), p(b, y1, 0), p(b, y1, -d), right.clone().negate());
  const q = (k: number) => [c - Math.cos(Math.PI * k / n) * (b - a) / 2, y1 + Math.sin(Math.PI * k / n) * h] as const; for (let k = 0; k < n; k++) { const [u, v] = q(k), [t, z] = q(k + 1); kit.quad(p(u, v, 0), p(t, z, 0), p(t, z, -d), p(u, v, -d), right.clone().multiplyScalar(c - (u + t) / 2).setY(-h)); } };
/** Flat bands round the openings that have a `frame`. */
export const frames = (w: Wall) => { if (w.detail > 1) return; for (const [a, b, y0, y1, , m] of w.cuts) { if (!m?.frame) continue;
  const s = m.w ?? .18, top = y1 + (m.rise ?? 0), low = m.raisedEntry || y0 < w.foot + .6 ? y0 : y0 - s;
  if (m.rise) { for (const u of [a - s, b]) w.put(m.frame, u, u + s, low, y1, 0, .06); hoop(w, m.frame, (a + b) / 2, (b - a) / 2, y1, m.rise, s, w.detail ? 5 : 10); if (low < y0) w.put(m.frame, a, b, low, y0, 0, .08); continue; }
  w.put(m.frame, a - s, a, low, top + s, 0, .05); w.put(m.frame, b, b + s, low, top + s, 0, .05); w.put(m.frame, a, b, top, top + s, 0, .05); if (low < y0) w.put(m.frame, a, b, low, y0, 0, .07); } };
/** Bars under a hand rail, `d` out of the wall, with returns to it. */
export const rail = (w: Wall, finish: string, a: number, b: number, y: number, d: number, h = .95, step = .16) => {
  w.put(finish, a, b, y + h - .05, y + h, d - .05, d); if (d > .2) for (const u of [a, b - .04]) w.put(finish, u, u + .04, y + h - .05, y + h, 0, d - .05);
  if (w.detail > 1) return; w.put(finish, a, b, y + .06, y + .1, d - .04, d);
  const gap = w.detail ? step * 3 : step; for (let u = a; u < b; u += gap) w.put(finish, u, u + .025, y, y + h, d - .035, d - .01);
  if (d > .2) for (const u of [a, b - .03]) for (let v = .1; v < d; v += gap) w.put(finish, u, u + .025, y, y + h, v, v + .025); };
/** Stone balusters between piers. */
export const balusters = (w: Wall, finish: string, a: number, b: number, y: number, d0: number, d1: number, h = .9) => {
  w.put(finish, a, b, y + h - .14, y + h, d0, d1); w.put(finish, a, b, y, y + .12, d0, d1); const m = (d0 + d1) / 2, n = Math.max(1, Math.round((b - a) / 2.9));
  for (let i = 0; i <= n; i++) { const u = a + (b - a - .36) * i / n; w.put(finish, u, u + .36, y, y + h + .04, d0 - .03, d1 + .03); }
  if (w.detail < 2) for (let u = a + .5; u < b - .4; u += w.detail ? .6 : .3) w.put(finish, u, u + .13, y + .12, y + h - .14, m - .065, m + .065); };
export const glazed = (w: Wall, finish: string, a: number, b: number, y0: number, y1: number, d: number, n: number) => {
  w.put('glass', a, b, y0, y1, 0, d); if (w.detail > 1) return; const t = .07;
  for (let i = 0; i <= n; i++) { const u = a + (b - a - t) * i / n; w.put(finish, u, u + t, y0, y1, d, d + .03); } for (const y of [y0, y0 + (y1 - y0) * .62, y1 - t]) w.put(finish, a, b, y, y + t, d, d + .03);
  for (const u of [a, b]) for (let i = 0; i <= 2; i++) { const v = (d - t) * i / 2; w.put(finish, u - .03, u + .03, y0, y1, v, v + t); } };
/** Another wall, from p to q, drawn with the same pen. */
export const along = (w: Wall, p: P, q: P): Wall => { const { f, l } = side(w.kit, [p, q]); return { ...w, f, l, cuts: [], put: (finish, u0, u1, y0, y1, d0, d1) => { w.kit.material = finish; box(f, u0 - l / 2, u1 - l / 2, y0, y1, d0, d1); } }; };
export const finial = (w: Wall, u: number, y: number) => { w.put('white', u - .2, u + .2, y, y + .35, -.2, .2); w.put('white', u - .12, u + .12, y + .35, y + .9, -.12, .12); };

/** A cut-out plate: half widths and heights of its outline over `y`, from the foot up. */
export const plate = (w: Wall, finish: string, c: number, y: number, d: number, outline: readonly (readonly [number, number])[], k = 1, lift = 0) => { const p = (u: number, v: number) => w.f.at(c + u * k - w.l / 2, y + lift + v * k, d); w.kit.material = finish;
  for (let i = 1; i < outline.length; i++) { const [a, v] = outline[i - 1], [b, z] = outline[i]; w.kit.quad(p(-a, v), p(a, v), p(b, z), p(-b, z), w.f.out); } };
/** A moulding that rises over the wall at the points of `line`, with the wall filled in under it down to `y`. */
export const crown = (w: Wall, wall: string, finish: string, line: readonly (readonly [number, number])[], y: number, t: number, d: number) => { const { f, kit } = w, p = (u: number, v: number, z: number) => f.at(u - w.l / 2, v, z), back = f.out.clone().negate();
  for (let i = 1; i < line.length; i++) { const [a, v] = line[i - 1], [b, z] = line[i]; kit.material = finish; kit.beam(p(a, v + t / 2, d / 2 - .1), p(b, z + t / 2, d / 2 - .1), t, d + .2, f.out, [true, true]);
    if (v <= y && z <= y) continue; kit.material = wall; kit.quad(p(a, y, 0), p(b, y, 0), p(b, z + .02, 0), p(a, v + .02, 0), f.out); kit.quad(p(b, y, -.2), p(a, y, -.2), p(a, v + .02, -.2), p(b, z + .02, -.2), back); } };
/** A level sheet over four corners, each at its own height. */
export const sheet = (w: Wall, finish: string, ring: readonly P[], y: number | readonly number[]) => { const up = w.f.out.clone().set(0, 1, 0), at = (i: number) => w.f.out.clone().set(ring[i][0], typeof y === 'number' ? y : y[i], ring[i][1]); w.kit.material = finish; w.kit.quad(at(0), at(1), at(2), at(3), up); };
/** Paving that lies on the land as it is drawn, `lift` metres over it; `y` serves where there is no land. Corners go round the plot. */
export const pave = (w: Wall, finish: string, ring: readonly [P, P, P, P], y: number, lift = .1) => { const [a, b, c, d] = ring, far = (p: P, q: P) => Math.hypot(q[0] - p[0], q[1] - p[1]), step = w.detail ? 2 : 1, n = Math.ceil(Math.max(far(a, b), far(d, c)) / step), m = Math.ceil(Math.max(far(a, d), far(b, c)) / step), up = w.f.out.clone().set(0, 1, 0);
  const at = (i: number, j: number) => { const s = i / n, t = j / m, k = (e: 0 | 1) => (a[e] * (1 - s) + b[e] * s) * (1 - t) + (d[e] * (1 - s) + c[e] * s) * t, x = k(0), z = k(1); return w.f.out.clone().set(x, w.land ? w.land(x, z) + lift : y, z); }; w.kit.material = finish;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) w.kit.quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), up); };
/** A parapet that goes down with a stair: a wall, its coping, balusters and a hand rail. */
export const slope = (w: Wall, wall: string, edge: string, u0: number, y0: number, u1: number, y1: number, foot: number) => { const { f, kit } = w, p = (u: number, v: number, z: number) => f.at(u - w.l / 2, v, z), back = f.out.clone().negate(); kit.material = wall;
  kit.quad(p(u0, foot, 0), p(u1, foot, 0), p(u1, y1, 0), p(u0, y0, 0), f.out); kit.quad(p(u1, foot, -.35), p(u0, foot, -.35), p(u0, y0, -.35), p(u1, y1, -.35), back); kit.material = edge;
  kit.beam(p(u0, y0 + .08, -.15), p(u1, y1 + .08, -.15), .18, .5, f.out, [true, true]); kit.beam(p(u0, y0 + .88, -.15), p(u1, y1 + .88, -.15), .15, .3, f.out, [true, true]);
  if (w.detail < 2) for (let u = u0 + .2; u < u1 - .1; u += w.detail ? .6 : .3) { const y = y0 + (y1 - y0) * (u - u0) / (u1 - u0); w.put(edge, u, u + .13, y + .14, y + .86, -.22, -.09); } };
/** Steps from `u0` up to `u1`, or down when it lies to the left. */
export const steps = (w: Wall, finish: string, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => { const n = w.detail > 1 ? 4 : Math.max(2, Math.round(Math.abs(y1 - y0) / .17)); for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n; w.put(finish, Math.min(a, b), Math.max(a, b), y0 - .6, y0 + (y1 - y0) * (i + 1) / n, d0, d1); } };
/** A pier under a pointed or a turned cap. */
export const pier = (w: Wall, finish: string, c: number, s: number, y0: number, y1: number, d = -.15, turned = false) => { const h = s / 2; w.put(finish, c - h, c + h, y0, y1 - .2, d - h, d + h); w.put(finish, c - h - .07, c + h + .07, y1 - .2, y1, d - h - .07, d + h + .07);
  if (turned) { w.put(finish, c - .17, c + .17, y1, y1 + .3, d - .17, d + .17); w.put(finish, c - .11, c + .11, y1 + .3, y1 + .65, d - .11, d + .11); w.put(finish, c - .15, c + .15, y1 + .65, y1 + .88, d - .15, d + .15); return; }
  const { f, kit } = w, p = (u: number, z: number, v: number) => f.at(c + u - w.l / 2, v, d + z), top = p(0, 0, y1 + .3), q = [p(-h, h, y1), p(h, h, y1), p(h, -h, y1), p(-h, -h, y1)], up = f.out.clone().set(0, 1, 0); kit.material = finish; for (let i = 0; i < 4; i++) kit.tri(q[i], q[(i + 1) % 4], top, up); };
/** Iron leaves: a shut panel below, bars over it. */
export const bars = (w: Wall, finish: string, a: number, b: number, y0: number, mid: number, y1: number, d = -.15) => { w.put(finish, a, b, y0, mid, d - .02, d + .02); w.put(finish, a, b, y1 - .05, y1, d - .03, d + .03); if (w.detail < 2) for (let u = a; u < b; u += w.detail ? .36 : .12) w.put(finish, u, u + .03, mid, y1 - .05, d - .015, d + .015); };

/** A low gable with a level middle, `h` high over `y`. */
export const gable = (w: Wall, finish: string, c: number, half: number, top: number, y: number, h: number, d0: number, d1: number) => {
  const { f } = w, p = (u: number, v: number, d: number) => f.at(c + u - w.l / 2, v, d), up = f.out.clone().set(0, 1, 0); w.kit.material = finish;
  w.kit.quad(p(-half, y, d1), p(half, y, d1), p(top, y + h, d1), p(-top, y + h, d1), f.out); if (d0 > 0) return;
  w.kit.quad(p(half, y, d0), p(-half, y, d0), p(-top, y + h, d0), p(top, y + h, d0), f.out.clone().negate());
  for (const [a, b, v, z] of [[-half, -top, y, y + h], [-top, top, y + h, y + h], [top, half, y + h, y]] as const) w.kit.quad(p(a, v, d1), p(b, z, d1), p(b, z, d0), p(a, v, d0), up); };

const STONE = { frame: 'stoneOld', w: .22 }, LATH = { frame: 'timber', w: .08 }, GREY = { frame: 'lead', w: .22 }, PALE = { frame: 'white', w: .22 }, EDGE = { frame: 'limeGrey', w: .16 };
/** No. 20-odd: an old white front of two storeys kept before a grey house that stands over it. */
const corner: Block = {
  bare: true,
  cuts: { 2: [[2.35, 3.5, 101.75, 102.6, 'plain', STONE], [2.8, 3.6, 103.95, 105.8, 'plain', LATH], [2.8, 3.6, 106.75, 108.7, 'plain', LATH], [6.95, 7.95, 100.72, 102.95, 'door', { ...STONE, colour: 'limeSlate' }],
    ...[[6.85, 8], [9.65, 10.8], [11.9, 13], [15, 16.1], [17.95, 18.95]].map(([a, b]): Cut => [a, b, 104.4, 105.75, 'casement', STONE]), ...[[9.65, 10.75], [11.9, 13], [15, 16]].map(([a, b]): Cut => [a, b, 101.3, 102.45, 'casement', STONE]),
    [18.05, 18.9, 100.75, 102.7, 'door', { ...STONE, colour: 'white' }], ...[[7.1, 8.1], [9.8, 10.8], [11.9, 12.8], [14.8, 15.7], [17.7, 18.6]].map(([a, b]): Cut => [a, b, 106.78, 108.7, 'plain', LATH])],
    1: [[2.3, 3.2, 106.85, 108.5, 'plain', LATH], [2.4, 3.25, 105.15, 106.2, 'plain', LATH]] },
  skin: (w) => {
    w.put('limeDark', -.05, w.l + .05, 109.42, 109.56, -.1, .06);
    // the yard beside it: stone piers and white bars
    if (w.id === 6) { const s = along(w, [704.7, 330.9], [704.3, 334.5]); s.put('white', 0, s.l, 102, 103.5, -.25, 0); s.put('stoneOld', 0, s.l, 103.5, 103.6, -.28, .03); bars(s, 'white', .2, s.l - .2, 103.6, 103.66, 104.95, -.12); for (const u of [.2, s.l / 2, s.l - .25]) pier(s, 'stoneOld', u, .38, 102, 105, -.12); }
    if (w.id === 2) { coat(w, 'white', 3.8, w.l, w.foot, 106.5); coat(w, 'white', 0, 3.8, w.foot, 103.6); w.put('tile', 3.75, w.l, 106.5, 106.68, 0, .28); w.put('tile', 0, 3.8, 103.6, 103.75, 0, .25); coat(w, 'lead', 0, w.l, w.foot, 101.05, .05);
      if (w.detail < 2) for (const [a, b] of [[6.85, 8], [9.65, 10.8], [15, 16.1], [17.95, 18.95]]) w.put('stoneDark', a - .22, b + .22, 103.35, 104.18, .03, .05); }
    if (w.id === 1) { const c = w.l / 2; w.put('white', 0, w.l, w.foot, 103.65, 0, .12); gable(w, 'white', c, c, .05, 103.65, 1.3, 0, .12); w.kit.material = 'tile';
      for (const k of [-1, 1]) w.kit.beam(w.f.at(k * c, 103.7, .08), w.f.at(0, 105, .08), .26, .1, w.f.out.clone().set(0, 1, 0)); } },
};
const blue: Block = {
  gaps: [[3, 2.72, 4.53]],
  lights: [[685.8, 338.4]],
  cuts: { 0: [[.9, 1.9, 100.72, 103, 'door', { ...PALE, colour: 'white', glazed: true }], [3.6, 4.6, 100.72, 102.8, 'dark', { ...PALE, rise: .3 }], [6.1, 7.4, 100.72, 102.8, 'dark', { ...PALE, rise: .3 }],
    [.95, 1.95, 105.1, 106.6, 'casement', { ...PALE, rise: .25 }], [3.6, 4.6, 104.22, 106.6, 'casement', { ...PALE, rise: .25 }], [6.2, 7.2, 105.1, 106.6, 'casement', { ...PALE, rise: .25 }],
    ...[[.95, 1.9], [3.95, 4.9], [6.3, 7.2]].map(([a, b]): Cut => [a, b, 107.95, 110.15, 'casement', PALE])],
    2: [...[[1.2, 2.1], [3.4, 4.3], [5.8, 6.7], [8.2, 9.1]].map(([a, b]): Cut => [a, b, 109.35, 111, 'casement', PALE]), ...[[1.2, 2.1], [3.4, 4.3], [5.8, 6.7]].map(([a, b]): Cut => [a, b, 106.3, 107.5, 'casement', PALE]), [8.2, 9.1, 105.2, 107.4, 'door', { ...PALE, colour: 'white', raisedEntry: true, surveyedEntry: true }]],
    3: [[5.2, 6, 109.25, 110.2, 'casement', EDGE], [4.7, 5.4, 106.6, 107.5, 'casement', EDGE]] },
  skin: (w) => {
    if (!w.id) { coat(w, 'lead', 0, w.l, w.foot, 101.15); w.put('white', 0, w.l, 107.5, 107.85, 0, .55); rail(w, 'white', .05, w.l - .05, 107.85, .52, .95, .12); rail(w, 'white', 3.6, 4.6, 104.25, .1, .9, .1); w.put('white', 0, w.l, 111.35, 111.55, 0, .6); }
    // the low wing leans on this wall, so the town leaves it blank: two windows are laid on it
    if (w.id === 3) for (const [a, b, y0, y1] of w.cuts) glazed(w, 'white', a, b, y0, y1, .03, 2);
    // the stack is the gable wall itself going on over the tiles: plumb to the left, drawn in to the right
    if (w.id === 3) { const { f, kit } = w, p = (u: number, v: number, z: number) => f.at(u - w.l / 2, v, z), [a, b, t, y1] = [2.75, 4.5, 3.95, 114.7], back = f.out.clone().negate(), right = p(1, 0, 0).sub(p(0, 0, 0)).normalize(), left = right.clone().negate(), edge = (u: number) => { const q = p(u, 0, -.02); return (slopeAt(w.house, q.x, q.z)?.y ?? 112) - .03; }, ya = edge(a), yb = edge(b), low = Math.min(ya, yb) - .5; kit.material = 'limeIce';
      kit.quad(p(a, ya, 0), p(b, yb, 0), p(t, y1, 0), p(a, y1, 0), f.out); kit.quad(p(b, low, -.55), p(a, low, -.55), p(a, y1, -.55), p(t, y1, -.55), back); kit.quad(p(a, ya, -.55), p(a, ya, 0), p(a, y1, 0), p(a, y1, -.55), left); kit.quad(p(b, yb, 0), p(b, yb, -.55), p(t, y1, -.55), p(t, y1, 0), right); w.put('limeGrey', a - .03, t + .03, y1, y1 + .07, -.58, .04); } },
};
const white: Block = {
  lights: [[681.9, 337.5], [683.5, 340.8], [682.6, 341.6]],
  frame: 'limeDark',
  cuts: { 0: [[.7, 1.7, 101.87, 102.84, 'casement', { ...GREY, grid: [2, 1] }], [2.05, 2.9, 101.87, 102.84, 'casement', { ...GREY, grid: [2, 1] }], [3.9, 4.85, 100.9, 102.87, 'door', { ...GREY, colour: 'dark' }], [5.45, 6.3, 100.9, 102.87, 'door', { ...GREY, colour: 'dark' }],
    [.7, 1.7, 104.45, 105.9, 'casement', { ...GREY, grid: [2, 1] }], [4.75, 5.85, 104.35, 105.75, 'casement', { ...GREY, grid: [2, 1] }], [.65, 1.7, 107.7, 109.35, 'casement', { ...GREY, grid: [2, 1] }], [2.75, 3.75, 107.3, 109.3, 'casement', { ...GREY, grid: [2, 1] }], [4.85, 5.85, 107.6, 109.2, 'casement', { ...GREY, grid: [2, 1] }]] },
  skin: (w) => { if (w.id) return;
    coat(w, 'lead', 0, w.l, w.foot, 101.45); w.put('lead', 0, w.l, 106.55, 106.75, 0, .05); w.put('lead', 0, 2.75, 110.75, 110.9, 0, .05); w.put('lead', 3.95, w.l, 110.75, 110.9, 0, .05);
    plate(w, 'azulejo', 3.4, 105, .03, BADGE); plate(w, 'white', 3.4, 105, .04, BADGE, .72, .16); w.put('white', 2.2, 4.3, 107.05, 107.25, 0, .85); for (const u of [2.5, 3.8]) w.put('white', u, u + .2, 106.75, 107.05, 0, .4); rail(w, 'iron', 2.25, 4.25, 107.25, .82);
    // the window that breaks the eave
    w.put('lead', 2.75, 3.95, 109.9, 112.15, -1.4, .3); w.put('glass', 2.98, 3.72, 110.05, 111.95, .3, .32); w.put('dark', 3.32, 3.38, 110.05, 111.95, .32, .35); w.put('tile', 2.6, 4.1, 112.15, 112.35, -1.6, .45); rail(w, 'iron', 2.98, 3.72, 110.05, .4, .8); },
};
/** The outline of a tile picture, and of the broad ones over the windows of the villa. */
const BADGE = [[.12, 0], [.3, .12], [.34, .4], [.28, .55], [.36, .75], [.22, .95], [0, 1.15]] as const, SHELL = [[1.2, 0], [1.12, .16], [.84, .27], [.8, .52], [.55, .66], [.42, .92], [.2, 1.12], [0, 1.2]] as const, OVAL = [[0, 0], [.24, .06], [.33, .2], [.33, .34], [.24, .48], [0, .54]] as const;
const plain: Block = {
  lights: [[676.5, 344.9], [679.7, 348]],
  cuts: { 0: [[.75, 1.45, 101.45, 103.2, 'plain', EDGE], [2.35, 3.1, 100.95, 103.1, 'door', { ...EDGE, colour: 'limeGrey' }], [4.3, 5, 100.95, 103.1, 'door', { ...EDGE, colour: 'limeDark' }],
    ...[[.75, 1.6], [2.45, 3.3]].flatMap(([a, b]): Cut[] => [[a, b, 105.25, 106.5, 'casement', EDGE], [a, b, 107.95, 109.2, 'casement', EDGE]])] },
  skin: (w) => { if (!w.id) coat(w, 'limeGrey', 0, w.l, w.foot, 101.2); },
};
/** One storey to the street; the terrace over it has a parapet with slots and a pergola of white beams. */
const pergola = (w: Wall, a: number, b: number) => {
  w.put('white', a, b, 105.4, 105.55, 0, .22); w.put('white', a, b, 105.55, 106.25, -.18, 0); if (w.detail < 2) for (let u = a + .5; u < b - .4; u += .3) w.put('limeDark', u, u + .1, 105.75, 106.05, 0, .01);
  const n = Math.max(1, Math.round((b - a) / 2.7)); for (let i = 0; i <= n; i++) { const u = a + (b - a - .24) * i / n; w.put('white', u, u + .24, 106.25, 108.1, -.24, 0); }
  w.put('white', a, b, 108.1, 108.3, -.24, 0); if (w.detail < 2) for (let u = a + .2; u < b - .1; u += .55) w.put('white', u, u + .1, 108.3, 108.42, -1.7, .35); };
const terrace: Block = {
  cuts: { 0: [[2.9, 4, 102.2, 104.6, 'dark', { frame: 'doorRed', w: .08 }], [4.35, 5.5, 102.95, 104.6, 'plain', { frame: 'white', w: .08 }], [5.9, 7.5, 102.2, 104.7, 'dark', { frame: 'doorRed', w: .08 }], [10.3, 11.1, 102.2, 104.5, 'door', { colour: 'doorRed' }]] },
  skin: (w) => { if (w.id === 0 || w.id === 3) pergola(w, 0, w.l); },
};
const gate: Block = { cuts: { 0: [[.25, 1.85, 102.35, 104.4, 'door', { colour: 'timber', blind: true }]] }, skin: (w) => { if (w.id) return; pergola(w, 0, w.l); glazed(w, 'white', .25, 1.85, 104.65, 105.15, .03, 2); } };
const shed: Block = {
  cuts: { 0: [[.7, 1.35, 102.5, 104.85, 'door', { colour: 'white' }], [1.8, 2.8, 103.55, 104.7, 'casement', EDGE], [4.25, 5.2, 102.5, 104.7, 'door', { colour: 'white', glazed: true }], [6.1, 6.8, 103.9, 104.6, 'casement', EDGE]] },
  skin: (w) => { if (!w.id) w.put('tile', 0, w.l, 105.65, 105.85, 0, .28); },
};
/** Garages of pale stone with red doors; over their terraces balconies to the left and a tall glazed bay to the right. */
const bays: Block = {
  stacks: [{ at: [723.8, 345.9], w: .6, d: .6, top: 119.3 }, { at: [720.4, 348.3], w: .7, d: 1, top: 118.7 }], lights: [[724.5, 346.9], [719, 347.4], [722.5, 351.2], [727.4, 352.7]],
  cuts: { 0: [[.8, 3.4, 102.62, 105.4, 'dark', { recess: .2 }]], 4: [[.65, 2.45, 102.62, 105.3, 'dark', { recess: .2 }]] },
  skin: (w, v) => {
    if (w.id === 0 || w.id === 4) { coat(w, 'limeSand', 0, w.l, w.foot, 106.1); w.put('limeSand', 0, w.l, 106.1, 106.9, -.18, .03); }
    if (w.id === 1 || w.id === 3) { const a = w.id === 1 ? 0 : w.l - 3.6; w.put('limeSand', a, a + 3.4, 106.1, 106.9, -.18, .03); }
    // the garage doors: a light over two leaves, two panes in each, red boards below
    if (w.id === 0 || w.id === 4) { const [a, b, y0, y1] = w.cuts[0], red = 'doorMaroon', m = (a + b) / 2, r = -.1, low = y0 + .95, bar = y1 - .48; w.put(red, a, b, y0, low, r - .04, r); w.put('glass', a, b, low, y1, r - .04, r - .01);
      for (const [u0, u1] of [[a, a + .08], [b - .08, b], [m - .06, m + .06]]) w.put(red, u0, u1, y0, y1, r - .03, r + .03); for (const u of [(a + m) / 2, (b + m) / 2]) w.put(red, u - .04, u + .04, low, bar, r - .02, r + .02); for (const y of [y0, low, bar, y1 - .09]) w.put(red, a, b, y, y + .09, r - .03, r + .03);
      if (w.detail < 2) for (let u = a + .14; u < b - .08; u += .14) w.put('doorRed', u, u + .02, y0 + .1, low, r, r + .012); }
    if (w.id) return;
    const s = along(w, v[1], v[4]); bars(s, 'doorMaroon', .05, s.l - .05, 102.6, 103, 104.35, 0); s.put('doorMaroon', s.l / 2 - .2, s.l / 2 + .2, 104.35, 104.65, -.02, .02);
    // both drives are paved up to the house
    pave(w, 'limeGrey', [v[1], v[4], v[3], v[2]], 102.85);
    // the drive between its garage and the wicket of no. 7595
    const g = along(w, [715.75, 337.2], [713.9, 340]); pier(g, 'white', .15, .3, 102.2, 104.3, 0); bars(g, 'doorMaroon', .32, g.l - .03, 102.62, 103, 104.1, 0); g.put('doorMaroon', g.l / 2 - .2, g.l / 2 + .2, 104.1, 104.4, -.02, .02);
    pave(w, 'limeGrey', [[715.75, 337.3], [713.95, 340], [727.5, 344.25], [729.3, 341.75]], 103.05);
    const f = along(w, [716.9, 340.95], [713.9, 350]), red = 'doorMaroon';
    for (const y of [108.55, 111.35]) { f.put('white', .1, 4.5, y - .25, y, 0, 1.2); glazed(f, red, .5, 1.5, y + .05, y + 2.1, .02, 1); } f.put('white', -.1, 4.7, 114.05, 114.3, 0, 1.5);
    rail(f, red, .1, 1.75, 108.55, 1.17); glazed(f, red, 1.75, 4.5, 108.55, 111.1, 1.2, 2); rail(f, red, .1, 4.5, 111.35, 1.17); glazed(f, red, 2.2, 3.8, 111.4, 113.4, .02, 2);
    for (const [y0, y1] of [[106.5, 108.55], [108.75, 111.35], [111.55, 114]]) { glazed(f, red, 5.4, 9.1, y0, y1, 1.5, 3); f.put('white', 5.3, 9.2, y1, y1 + .2, 0, 1.6); } },
};
/** The wall of the villa's garden to the street, with its carriage gate. */
const wall: Block = {
  cuts: { 0: [[1.05, 2.25, 105.95, 107.5, 'plain', STONE], [7.75, 10.45, 104.45, 107.35, 'door', { colour: 'ironGreen', rise: .55, frame: 'stoneOld', w: .3, blind: true }], [15.55, 16.7, 105.95, 107.5, 'plain', STONE]] },
  skin: (w) => {
    if (w.id === 0 && w.detail < 2) { // the leaves of the gate are panelled, a wrought fan fills the arch
      const at = (u: number, v: number) => w.f.at(u - w.l / 2, v, .04); for (const a of [7.95, 9.3]) for (const [y0, y1] of [[104.75, 105.55], [105.75, 107.1]]) { for (const y of [y0, y1]) w.put('doorGreen', a, a + 1, y, y + .05, 0, .04); for (const u of [a, a + .95]) w.put('doorGreen', u, u + .05, y0, y1, 0, .04); }
      w.put('iron', 7.75, 10.45, 107.28, 107.36, 0, .05); w.kit.material = 'iron'; for (let k = 1; k < 8; k++) { const t = Math.PI * k / 8; w.kit.beam(at(9.1 - Math.cos(t) * .3, 107.36 + Math.sin(t) * .13), at(9.1 - Math.cos(t) * 1.25, 107.36 + Math.sin(t) * .5), .04, .03, w.f.out); } } const edge = 'stoneDark';
    if (w.id === 2 || w.id === 1) return; w.put('limeButter', 0, w.l, 108.7, 109.35, -.3, 0); w.put(edge, 0, w.l, 109.35, 109.55, -.3, .25); balusters(w, edge, 0, w.l, 109.55, -.2, .1);
    if (w.id) return; coat(w, 'limeTan', 0, w.l, w.foot, 105.1, .06); w.put('stoneOld', 8.88, 9.32, 107.9, 108.7, 0, .25); for (const u of [3.2, 6.1, 11.6, 14]) w.put('limeTan', u, u + .45, 105.1, 109.35, 0, .07); },
};
/** Ground held up by walls: a level top over four corners, the named sides have a wall down to `y0` and, when asked, a stone balustrade. */
const garden = (w: Wall, ring: readonly P[], y0: number, y1: number, sides: readonly number[], fence: boolean, top = 'lawn') => {
  const { f } = side(w.kit, [ring[0], ring[1]]), up = f.out.clone().set(0, 1, 0), at = ([x, z]: P) => f.out.clone().set(x, y1, z); w.kit.material = top; w.kit.quad(at(ring[0]), at(ring[1]), at(ring[2]), at(ring[3]), up);
  for (const i of sides) { const s = along(w, ring[i], ring[(i + 1) % 4]); s.put('limeButter', 0, s.l, y0, y1 + (fence ? .3 : 0), -.35, 0); if (!fence) continue; s.put('stoneDark', 0, s.l, y1 + .3, y1 + .45, -.4, .15); balusters(s, 'stoneDark', 0, s.l, y1 + .45, -.25, 0, .8); } };
const ARCH = { frame: 'white', w: .25, rise: .4 };
const tower = (a: number): Cut[] => [[a, a + 1.65, 113.95, 115.4, 'casement', ARCH], [a, a + 1.65, 117.55, 119.7, 'casement', ARCH]];
const both = (...at: [number, number][]): Cut[] => at.flatMap(([a, b]): Cut[] => [[a, b, 110.55, 111.7, 'casement', PALE], [a, b, 113.55, 115.65, 'casement', PALE]]);
/** A cut-out picture of white and blue tiles over the windows. */
const shell = (w: Wall, c: number, y: number, k = 1) => { plate(w, 'azulejo', c, y, .05, SHELL, k); plate(w, 'white', c, y, .06, SHELL, k * .8, .08 * k); plate(w, 'azulejo', c, y, .07, OVAL, k, .2 * k); plate(w, 'white', c, y, .08, OVAL, k * .66, .29 * k); };
/** The cornice of the villa climbs over each pair of windows; a blocking course follows it. */
const wave = (w: Wall, y: number, at: readonly number[], half = 1.6, h = .72) => { const line: [number, number][] = [[-.1, y], ...at.flatMap((c): [number, number][] => [[c - half, y], [c - half * .86, y + .02], [c - half * .25, y + h * .9], [c, y + h], [c + half * .25, y + h * .9], [c + half * .86, y + .02], [c + half, y]]), [w.l + .1, y]];
  crown(w, 'limeButter', 'white', line, y, .28, .35); crown(w, 'limeButter', 'limeButter', line.map(([u, v]) => [Math.min(w.l, Math.max(0, u)), v + .28]), y, .24, 0); crown(w, 'limeButter', 'white', line.map(([u, v]) => [u, v + .5]), y, .08, .12); };
/** The corner of the garden: a gate between two piers, and from its landing a flight up along either street; the garden stands over them behind a wall of its own. */
const threshold = (w: Wall) => { const A: P = [702.9, 367.4], L: P = [700.8, 373.6], R: P = [702, 375.2], D: P = [706.3, 376.8], E: P = [715.35, 380.08], K: P = [704.6, 368.9], M: P = [702.9, 372.5], N: P = [703.7, 373.9], X: P = [709.5, 370.5], top = 108.75, dark = 'stoneDark', low = 106.9, base = 104.6;
  const west = along(w, A, L), door = along(w, L, R), south = along(w, R, D), on = along(w, D, E), T: P = [A[0] + (L[0] - A[0]) * .15, A[1] + (L[1] - A[1]) * .15];
  for (const [s, a, b] of [[west, 0, 2.1], [on, 0, on.l]] as const) { s.put('limeButter', a, b, base, top + .3, -.35, 0); s.put(dark, a, b, top + .3, top + .45, -.4, .15); balusters(s, dark, a, b, top + .45, -.25, 0, .8); s.put('limeTan', a, b, base, 105.9, 0, .06); }
  slope(west, 'limeButter', dark, 2.1, top + .3, 4.6, low, base); slope(south, 'limeButter', dark, 4.55, top + .3, 1.5, low, base);
  for (const [s, a, b] of [[west, 4.6, west.l - .1], [south, .1, 1.5]] as const) { s.put('limeButter', a, b, base, low, -.35, 0); s.put(dark, a, b, low, low + .15, -.4, .15); balusters(s, dark, a, b, low + .15, -.3, -.05, .85); s.put(dark, a, b, base, 106.1, 0, .07); }
  // the scrolls lean on the piers
  for (const [s, u, k] of [[west, west.l - .3, -1], [south, .3, 1]] as const) { s.put(dark, u - .2, u + .2, low + 1, low + 1.45, -.3, 0); s.put(dark, u + k * .32 - .15, u + k * .32 + .15, low + 1, low + 1.2, -.28, -.02); }
  for (const u of [.08, door.l]) pier(door, 'stoneOld', u, .5, base, 108.5, -.1, true); door.put('stoneOld', .3, door.l - .25, base, 106.3, -.5, .25); bars(door, 'ironGreen', .34, door.l - .26, 106.34, 106.8, 108.2, -.1);
  if (w.detail < 2) { door.kit.material = 'ironGreen'; for (const c of [.68, 1.4]) for (const [y, q] of [[107.15, .24], [107.75, .2]]) { const n = w.detail ? 6 : 12, at = (i: number) => door.f.at(c + Math.cos(2 * Math.PI * i / n) * q - door.l / 2, y + Math.sin(2 * Math.PI * i / n) * q, -.06); for (let i = 0; i < n; i++) door.kit.beam(at(i), at(i + 1), .035, .03, door.f.out); } }
  sheet(w, 'paving', [M, L, R, N], 106.3); steps(west, 'stoneOld', 5, 1, 106.3, top, -1.75, -.35); steps(south, 'stoneOld', .5, 4.5, 106.3, top, -1.7, -.35);
  sheet(w, 'paving', [A, T, K, [707.5, 369.2]], top); sheet(w, 'paving', [K, M, N, X], top); sheet(w, 'paving', [N, [705.6, 375.2], D, X], top); sheet(w, 'lawn', [X, D, E, [716.5, 374]], top); sheet(w, 'paving', [[707.5, 369.2], K, X, [709.9, 370]], top);
  for (const [p, q] of [[K, M], [M, N], [N, [705.6, 375.2]], [[705.6, 375.2], D]] as [P, P][]) { const s = along(w, p, q); s.put('limeButter', 0, s.l, 105.6, top + .3, -.3, 0); s.put(dark, 0, s.l, top + .3, top + .45, -.35, .1); balusters(s, dark, 0, s.l, top + .45, -.25, 0, .8); } };
const villa: Block = {
  lights: [[730.3, 373.2]],
  cuts: { 0: tower(3), 12: tower(2.8), 2: [[3.25, 4.15, 113.6, 115.65, 'casement', PALE], [4.5, 5.4, 113.6, 115.65, 'casement', PALE]], 3: both([2.1, 3.25]), 4: both([1.35, 2.25], [2.6, 3.5], [5.5, 6.4], [6.75, 7.65]),
    // not seen from any street
    7: both([2, 3.1], [5.3, 6.4], [8.6, 9.7]) },
  skin: (w) => {
    const high = [0, 1, 11, 12].includes(w.id), y = high ? 121.3 : 117.5; if (w.id !== 11) wave(w, y, w.id === 4 ? [2.42, 6.57] : w.id === 2 ? [4.32] : w.id === 0 ? [3.82] : w.id === 12 ? [3.62] : [], high ? 1.45 : 1.6, high ? .8 : .72);
    if (!high && w.id !== 10) { coat(w, 'white', 0, w.l, w.foot, 113.1); w.put('white', 0, w.l, 113.15, 113.4, 0, .14); }
    if (w.id === 0 || w.id === 12) { const c = w.id ? 3.62 : 3.82; for (const u of [0, w.l - .6]) w.put('white', u, u + .6, 108.8, y, 0, .08); w.put('white', 0, w.l, 113.1, 113.35, 0, .12);
      w.put('white', c - 1.4, c + 1.4, 117.3, 117.5, 0, .9); for (const u of [c - 1, c + .8]) w.put('white', u, u + .2, 116.95, 117.3, 0, .6); rail(w, 'iron', c - 1.35, c + 1.35, 117.5, .87);
      shell(w, c, 120.4, .82); for (const k of [-1, 1]) for (const [u, r] of [[1.75, .3], [2.1, .2]]) w.put('white', c + k * u - r / 2, c + k * u + r / 2, y + .58, y + .58 + r * 1.3, -.1, .15);
      for (const u of [.2, w.l - .2]) finial(w, u, y + .58); }
    if (w.id === 7) { w.put('white', 7.2, 8.7, 117.6, 121.3, -2.4, -1.4); w.put('white', 7.1, 8.8, 121.3, 121.45, -2.5, -1.3); }
    if (w.id === 3) { shell(w, 2.67, 116.02, .58); finial(w, .15, y + .58); finial(w, w.l - .2, y + .58); w.put('white', w.l - .45, w.l, 108.8, y, 0, .1); }
    if (w.id === 4) { shell(w, 2.42, 116.02); shell(w, 6.57, 116.02); finial(w, w.l - .2, y + .58); w.put('white', w.l - .5, w.l, 108.8, y, 0, .1);
      // the garden behind its walls, in two steps up the street
      garden(w, [[713.4, 353.2], [707.5, 369.2], [724, 375.6], [729.9, 359.3]], 104, 108.75, [3], false);
      threshold(w);
      const step: P[] = [[716.5, 374], [715, 380.3], [721.5, 383.2], [723.4, 376.5]]; garden(w, step, 105, 109.55, [1], true); garden(w, step, 105, 109.55, [0], false);
      garden(w, [[723.6, 377], [721.5, 383.2], [733, 387], [736.5, 377]], 105, 111.1, [0, 1], true); }
    if (w.id === 2) { shell(w, 4.32, 116.02); w.put('limeButter', 0, w.l, 108, 113.1, 0, 1.5); w.put('white', -.1, w.l + .1, 113.1, 113.28, 0, 1.65); balusters(w, 'white', 0, w.l, 113.28, 1.3, 1.55, .8);
      w.put('dark', .2, 2.5, 113.3, 116.4, 0, .03); w.put('doorRed', .1, 2.7, 116.4, 116.5, 0, 1.3); w.put('white', .1, 2.7, 116.5, 116.75, 0, 1.4); w.put('white', 2.35, 2.6, 113.28, 116.4, 1, 1.25); } },
};
const arches: Block = {
  arcs: 14,
  stacks: [{ at: [685.9, 355.3], w: .7, d: .6, top: 118 }], lights: [[685.1, 356.9], [691.3, 358.4]],
  cuts: { 0: [[.5, 1.9, 105], [2.75, 4.2, 105.75], [5, 6.4, 105.75]].map(([a, b, y]): Cut => [a, b, y, 106.7, 'dark', { rise: .7, through: true, walk: 'limeGrey' }]), 1: [[9, 9.6, 106.4, 107.3, 'plain', EDGE], [9, 9.6, 109.5, 110.4, 'plain', EDGE], [9, 9.6, 112.7, 113.6, 'plain', EDGE]] },
  skin: (w, v) => { if (w.id) return;
    // what closes the yards down to no. 6994: a green door between piers, green sheets on a low wall, a white wall with bars, a white box of a garage
    const s = along(w, [694.7, 358.2], [701.1, 341.8]), stone = 'stoneDark', a = .3; for (const u of [a, 1.82, 3.85]) pier(s, stone, u, .4, 104, 107); bars(s, 'ironGreen', .5, 1.62, 104.5, 106.25, 106.5); s.put(stone, 2.02, 3.65, 104, 105.3, -.3, 0); s.put('ironGreen', 2.05, 3.62, 105.3, 106.2, -.17, -.12); s.put('limeDark', 2.02, 3.65, 106.2, 106.26, -.19, -.1);
    for (const [p, q, y] of [[4.05, 9.3, 105.15], [12.1, s.l, 104.9]]) { s.put('white', p, q, 102.5, y, -.3, 0); bars(s, 'white', p, q, y, y + .06, y + 1.1, -.12); } pier(s, 'white', 4.25, .36, 104, 106.6);
    s.put('white', 9.3, 12.1, 102.8, 106.05, -2.5, .02); s.put('limeGrey', 9.45, 11.95, 103.55, 105.9, .02, .05); for (const u of [10.68, 9.45, 11.9]) s.put('limeDark', u, u + .04, 103.55, 105.9, .05, .06);
    sheet(w, 'gravel', [[689.5, 351.9], [696.1, 354.6], [701.1, 341.8], [692.9, 348.7]], 104.9);
    const inner = along(w, [690, 362.7], v[1]), flank = along(w, [690, 362.7], v[0]);
    // behind the arches: the cream wall of the house with a dark door under a round head and a wide window of three lights, its shutters down
    flank.put('limeCream', 0, flank.l, 104.6, 107.9, -.12, 0); inner.put('limeCream', 0, inner.l - .25, 104.6, 107.9, -.1, .02); for (const cut of w.cuts) soffit(w, 'limeCream', cut, .3); for (const [a, b] of [[2.75, 4.2], [5, 6.4]]) { w.put('limeCream', a, b, 104.6, 105.69, -.3, 0); w.put('limeGrey', a - .06, b + .06, 105.69, 105.77, -.34, .06); }
    sheet(w, 'limeGrey', [v[0], v[1], v[1], [690, 362.7]], 104.99); w.kit.material = 'limeCream'; { const c = (q: P) => w.f.out.clone().set(q[0], 107.85, q[1]); w.kit.tri(c(v[0]), c(v[1]), c([690, 362.7]), w.f.out.clone().set(0, -1, 0)); }
    inner.put('stoneDark', 1.63, 2.67, 105, 106.75, .02, .06); inner.put('iron', 1.75, 2.55, 105, 106.75, .06, .09); hoop(inner, 'stoneDark', 2.15, .4, 106.75, .4, .12, 8); plate(inner, 'iron', 2.15, 106.75, .07, [[.4, 0], [.35, .2], [.2, .35], [0, .4]]);
    inner.put('limeGrey', 4, 6.1, 105.75, 107.3, .02, .05); for (const [a, b] of [[4.12, 4.78], [4.9, 5.2], [5.32, 5.98]]) { inner.put('white', a, b, 105.87, 107.18, .05, .07); if (w.detail < 2) for (let y = 105.95; y < 107.15; y += .12) inner.put('limeGrey', a, b, y, y + .015, .07, .08); }
    w.put('limeCream', 0, w.l, 107.9, 108.12, -.2, .2); rail(w, 'white', .05, w.l - .05, 108.12, .17, 1.1, .13); w.put('limeCream', -.1, w.l, 110.85, 111.1, -.2, .2); rail(w, 'white', 0, w.l - .05, 111.1, .17, 1.1, .13);
    // the slab of the upper terrace fills the wedge
    for (let i = 0; i < 8; i++) { const d = 2.75 * i / 8; inner.put('limeCream', 0, Math.max(.3, inner.l * (1 - (i + .5) / 8)), 110.86, 111.08, d, d + .345); }
    glazed(flank, 'limeSmoke', .1, flank.l - .1, 108.12, 110.85, .05, 3); glazed(inner, 'white', 4.1, 5.8, 108.95, 110.25, .04, 2); inner.put('limeGrey', 1.88, 2.72, 108.12, 110.1, 0, .05); inner.put('white', 1.95, 2.65, 108.15, 110.03, .05, .06); glazed(inner, 'white', 4.35, 5.05, 112, 113.15, .04, 1); glazed(inner, 'white', 5.1, 5.8, 111.15, 113.15, .04, 1); },
};

export const BLOCKS: Record<number, Block> = { 1100056119: corner, 1800964514: blue, 479516429: white, 1284809079: plain, 1673796790: terrace, 2082751884: gate, 711857912: shed, 1326201674: bays, 708635515: wall, 834385867: villa, 2124777748: arches };
/** Openings and relief for the houses of one ticket. */
export const faces = (BLOCKS: Record<number, Block>) => {
const own = (h: House) => h.front?.from === 2026 && h.outline ? BLOCKS[h.seed] : undefined;
/** What stands out of the walls. Houses built of parts have no front of their own: lib/town/houses.ts calls it for them. */
function relief(kit: MeshKit, h: House, detail: number, land?: Ground) {
  const block = own(h), ring = h.outline as P[], { material } = kit; if (!block) return;
  ring.forEach((p, id) => { const { f, l } = side(kit, [p, ring[(id + 1) % ring.length]]), w: Wall = { f, l, id, foot: h.foot ?? h.floor, detail, kit, house: h, land, cuts: block.cuts[id] ?? [],
    put: (finish, u0, u1, y0, y1, d0, d1) => { kit.material = finish; box(f, u0 - l / 2, u1 - l / 2, y0, y1, d0, d1); } }; block.skin(w, ring); frames(w); if (!id) onRoof(kit, h, block, w); });
  kit.material = material;
}
function front(h: House, plain0: Look): Look {
  const block = own(h); if (!block) return plain0;
  const look: Look = { ...plain0, ...(block.frame && { frame: block.frame }), ...(block.bare && { roof: { ...plain0.roof, over: 0 } }), ...(block.gaps && { capGaps: block.gaps.map(([e, a, b]) => { const p = h.outline![e], q = h.outline![(e + 1) % h.outline!.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), at = (u: number): P => [p[0] + (q[0] - p[0]) * u / l, p[1] + (q[1] - p[1]) * u / l]; return [at(a), at(b)] as const; }) }), ...(block.arcs && { archSegments: block.arcs }) };
  // roofs kept from the laser bring storeys of equal height: these were measured
  const given = h.front!.storeyWeights, share = h.front!.profile || given?.length !== look.floors.length ? 0 : look.floors.reduce((s, v) => s + v, 0) / given.reduce((s, v) => s + v, 0), floors = share ? given!.map((v) => v * share) : look.floors;
  const parts = h.front!.profile?.parts, stack = (from: number, rows: readonly number[]) => rows.map((v, i) => [from + rows.slice(0, i).reduce((s, q) => s + q, 0), v] as const);
  const levels = (edge: number) => { const p = parts?.find((q) => q.edges.includes(edge)); return p?.storeys ? stack(p.base ?? h.floor, p.storeys) : stack(h.floor, floors); };
  const piece = (edge: number, l: number) => { const p = h.outline![edge], q = h.outline![(edge + 1) % h.outline!.length]; if (!block.split || Math.abs(Math.hypot(q[0] - p[0], q[1] - p[1]) - l) < .05) return;
    for (const v of parts ?? []) for (const [k, e] of v.edges.entries()) { const a = v.ring[k], b = v.ring[(k + 1) % v.ring.length]; if (e === edge && Math.abs(Math.hypot(b[0] - a[0], b[1] - a[1]) - l) < .05) return { from: Math.hypot(a[0] - p[0], a[1] - p[1]), rows: v.storeys ? stack(v.base ?? h.floor, v.storeys) : undefined }; } return; };
  const holes = (edge: number, i: number, l: number): Hole[] => { const own = piece(edge, l), from = own?.from ?? 0, rows = own?.rows ?? levels(edge), here = rows[i]; if (!here) return []; const [y, tall] = here;
    return [...(block.cuts[edge] ?? [])].sort((p, q) => p[0] - q[0]).filter(([a, b]) => !own || a >= from && b <= from + l).filter(([, , a, b]) => { const m = (a + b) / 2; return (i === 0 || m >= y) && (i === rows.length - 1 || m < y + tall); }).map(([a, b, y0, y1, pane, more]) => { const { frame: _, w: __, ...rest } = more ?? {}, low = Math.max(.02, y0 - y);
      return { u: (a + b) / 2 - from - l / 2, half: (b - a) / 2, y0: low, y1: Math.min(y1 - y, tall - .12 - (rest.rise ?? 0)), pane, own: true, ...(low < .3 && { surveyedEntry: true, raisedEntry: true }), ...rest }; }); };
  return { ...openGround(h, look, Object.keys(block.cuts).map(Number)), floors, holes: (s, i, l) => { const e = s.edge ?? (s.first ? 0 : -1); return block.cuts[e] || (parts || h.front!.profile) && !block.rest ? holes(e, i, l) : e === -1 ? [] : look.holes(s, i, l); },
    front: (f, rows, top, detail) => { look.front?.(f, rows, top, detail); if (!parts && Math.abs(rows[0] - h.floor) < .4) relief(f.kit, h, detail); } };
}
return { relief, front };
};
export const { relief: santana605Relief, front: santana605Front } = faces(BLOCKS);
