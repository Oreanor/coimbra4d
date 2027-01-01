import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { box, side } from './canoFronts.ts';
import type { House, P } from './city.ts';
import type { Look } from './houses.ts';
import { openGround } from './voltaFronts.ts';

// Rua João de Deus, 2026 (ticket 611): openings and relief of the volumes in scripts/town/deus611.mjs.
// Street View of June 2026, measured against the corners of the plan, +-0.3 m. Dossier: dossiers/today/rua-joao-de-deus
type Hole = ReturnType<Look['holes']>[number];
export type More = Partial<Hole> & { frame?: string; w?: number };
/** From and to along the wall off its left corner, sill and head above the sea, what fills it. */
export type Cut = readonly [number, number, number, number, Hole['pane'], More?];
export type Wall = { l: number; id: number; foot: number; detail: number; kit: MeshKit; cuts: readonly Cut[]; put: (finish: string, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => void };
export type Block = { cuts: Record<number, readonly Cut[]>; skin: (w: Wall, ring: P[]) => void };

/** Another wall, from p to q, drawn with the same pen. */
export const along = (w: Wall, p: P, q: P): Wall => { const { f, l } = side(w.kit, [p, q]); return { ...w, l, cuts: [], put: (finish, u0, u1, y0, y1, d0, d1) => { w.kit.material = finish; box(f, u0 - l / 2, u1 - l / 2, y0, y1, d0, d1); } }; };
/** A coat of another colour that stops at every opening. */
export const coat = (w: Wall, finish: string, a: number, b: number, y0: number, y1: number, d = .03) => {
  const at = [...new Set([a, b, ...w.cuts.flatMap(([p, q]) => [p, q])].filter((u) => u >= a && u <= b))].sort((p, q) => p - q);
  for (let i = 1; i < at.length; i++) { const m = (at[i - 1] + at[i]) / 2; let y = y0;
    for (const g of w.cuts.filter(([p, q]) => p < m && q > m).sort((p, q) => p[2] - q[2])) { if (g[2] > y) w.put(finish, at[i - 1], at[i], y, Math.min(y1, g[2]), 0, d); y = Math.max(y, g[3]); if (y >= y1) break; }
    if (y < y1) w.put(finish, at[i - 1], at[i], y, y1, 0, d); } };
export const frames = (w: Wall) => { if (w.detail > 1) return; for (const [a, b, y0, y1, , m] of w.cuts) { if (!m?.frame) continue;
  const s = m.w ?? .18, low = m.raisedEntry ? y0 : y0 - s; w.put(m.frame, a - s, a, low, y1 + s, 0, .05); w.put(m.frame, b, b + s, low, y1 + s, 0, .05); w.put(m.frame, a, b, y1, y1 + s, 0, .05); if (low < y0) w.put(m.frame, a, b, low, y0, 0, .07); } };
/** Bars under a hand rail, `d` out of the wall, with returns to it. */
export const rail = (w: Wall, finish: string, a: number, b: number, y: number, d: number, h = .95, step = .14) => {
  w.put(finish, a, b, y + h - .05, y + h, d - .05, d); if (d > .2) for (const u of [a, b - .04]) w.put(finish, u, u + .04, y + h - .05, y + h, 0, d - .05); if (w.detail > 1) return;
  w.put(finish, a, b, y + .06, y + .1, d - .04, d); const gap = w.detail ? step * 3 : step; for (let u = a; u < b; u += gap) w.put(finish, u, u + .025, y, y + h, d - .035, d - .01);
  if (d > .2) for (const u of [a, b - .03]) for (let v = .1; v < d; v += gap) w.put(finish, u, u + .025, y, y + h, v, v + .025); };
export const balcony = (w: Wall, slab: string, finish: string, a: number, b: number, y: number, d: number) => { w.put(slab, a, b, y - .16, y, 0, d); w.put(slab, a + .1, b - .1, y - .28, y - .16, 0, d * .6); rail(w, finish, a + .04, b - .04, y, d - .04); };
/** A round window: dark glass in a raised ring. */
export const oculus = (w: Wall, u: number, y: number, r: number, ring: string) => { const n = w.detail ? 8 : 16;
  for (const [s, finish, d] of [[r + .17, ring, .05], [r, 'glass', .07]] as const) for (let i = 0; i < n; i++) { const a = -s + 2 * s * i / n, m = a + s / n, h = Math.sqrt(Math.max(0, s * s - m * m)); w.put(finish, u + a, u + a + 2 * s / n, y - h, y + h, 0, d); } };
export const head = (w: Wall, finish: string, at: readonly Cut[], over = .28) => { if (w.detail < 2) for (const [a, b, , y] of at) w.put(finish, a - .28, b + .28, y + .18, y + .18 + over * .5, 0, .14); };
export const at = (us: readonly number[], half: number, y0: number, y1: number, more: More, pane: Hole['pane'] = 'casement'): Cut[] => us.map((u): Cut => [u - half, u + half, y0, y1, pane, more]);

/** A wall, hedge or canopy whose top and foot slope: at each point along p to q its foot and top, and how far its back and front stand out. */
export const sloped = (w: Wall, p: P, q: P, finish: string, at: readonly (readonly [number, number, number, number, number])[]) => { const { f, l } = side(w.kit, [p, q]), up = f.out.clone().set(0, 1, 0), down = up.clone().negate(), back = f.out.clone().negate(), P = (u: number, y: number, d: number) => f.at(u - l / 2, y, d); w.kit.material = finish;
  for (let i = 1; i < at.length; i++) { const [a, y0, y1, b0, d0] = at[i - 1], [b, z0, z1, b1, d1] = at[i];
    w.kit.quad(P(a, y0, d0), P(b, z0, d1), P(b, z1, d1), P(a, y1, d0), f.out); w.kit.quad(P(b, z0, b1), P(a, y0, b0), P(a, y1, b0), P(b, z1, b1), back);
    w.kit.quad(P(a, y1, d0), P(b, z1, d1), P(b, z1, b1), P(a, y1, b0), up); w.kit.quad(P(a, y0, b0), P(b, z0, b1), P(b, z0, d1), P(a, y0, d0), down); }
  const side1 = f.at(1, 0, 0).sub(f.at(0, 0, 0)); for (const [[a, y0, y1, b0, d0], n] of [[at[0], side1.clone().negate()], [at[at.length - 1], side1]] as const) w.kit.quad(P(a, y0, b0), P(a, y0, d0), P(a, y1, d0), P(a, y1, b0), n); };
/** A turned piece on a pier, a ball or a vase: radii and heights upwards. */
export const spun = (w: Wall, p: P, q: P, finish: string, u: number, d: number, at: readonly (readonly [number, number])[]) => { const { f, l } = side(w.kit, [p, q]), n = w.detail > 1 ? 6 : 12, ring = ([r, y]: readonly [number, number]) => Array.from({ length: n }, (_, i) => f.at(u - l / 2 + r * Math.cos(2 * Math.PI * i / n), y, d + r * Math.sin(2 * Math.PI * i / n))); w.kit.material = finish; for (let i = 1; i < at.length; i++) w.kit.loft(ring(at[i - 1]), ring(at[i]), [i === 1, i === at.length - 1]); };
/** A pier of stone with a flat cap. */
export const pier = (w: Wall, finish: string, a: number, b: number, y0: number, y1: number, d0: number, d1: number) => { w.put(finish, a, b, y0, y1, d0, d1); w.put(finish, a - .05, b + .05, y1, y1 + .1, d0 - .05, d1 + .05); };
/** A moulding round the house, mitred at its corners: foot and top, and how far it stands out. */
const moulding = (w: Wall, ring: P[], finish: string, y0: number, y1: number, d: number, from = 0, to = w.l) => { const n = ring.length, way = (i: number) => { const a = ring[(i + n) % n], b = ring[(i + 1) % n]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const miter = (a: number, b: number) => { let k = Math.abs(b - a); if (k > Math.PI) k = 2 * Math.PI - k; return d * Math.tan(k / 2); }, a = from || -miter(way(w.id - 1), way(w.id)), b = to < w.l ? to : w.l + miter(way(w.id), way(w.id + 1)), { f, l } = side(w.kit, [ring[w.id], ring[(w.id + 1) % n]]), at = (u: number, y: number, o: number) => f.at(u - l / 2, y, o), up = f.out.clone().set(0, 1, 0);
  w.kit.material = finish; w.kit.quad(at(a, y0, d), at(b, y0, d), at(b, y1, d), at(a, y1, d), f.out); w.kit.quad(at(a, y1, d), at(b, y1, d), at(to, y1, 0), at(from, y1, 0), up); w.kit.quad(at(from, y0, 0), at(to, y0, 0), at(b, y0, d), at(a, y0, d), up.clone().negate());
  const end = f.at(1, 0, 0).sub(f.at(0, 0, 0)); if (to < w.l) w.kit.quad(at(to, y0, d), at(to, y0, 0), at(to, y1, 0), at(to, y1, d), end); if (from) w.kit.quad(at(from, y0, 0), at(from, y0, d), at(from, y1, d), at(from, y1, 0), end.negate()); };
/** The boarded gable and the brown lights of a dormer: its middle and half width along the wall, how deep its front stands, the height of its sides and of the gable, and its lights as [from, to] off the middle. */
const lucarne = (w: Wall, ring: P[], u: number, half: number, v: number, y: number, gable: number, foot: number, lights: readonly (readonly [number, number])[]) => { if (w.detail > 1) return; const wood = 'limeTerra', d = -v, p = ring[w.id], q = ring[(w.id + 1) % ring.length], edges = [-half, ...lights.flat(), half];
  for (let i = 0; i < edges.length; i += 2) w.put(wood, u + edges[i], u + edges[i + 1], foot, y, d, d + .07); w.put(wood, u - half, u + half, y - .06, y + .05, d, d + .07);
  for (const [a, b] of lights) { const mid = y - .42, sash = (s: number, e: number, y0: number, y1: number) => { w.put('white', s, e, y0, y1, d, d + .045); w.put('glass', s + .05, e - .05, y0 + .05, y1 - .05, d + .03, d + .05); };
    w.put(wood, u + a, u + b, mid, mid + .06, d, d + .07); sash(u + a, u + b, mid + .06, y - .06); if (b - a > .7) { sash(u + a, u + (a + b) / 2, foot, mid); sash(u + (a + b) / 2, u + b, foot, mid); } else sash(u + a, u + b, foot, mid); }
  sloped(w, p, q, 'limeAsh', [[u - half, y + .05, y + .06, d, d + .03], [u, y + .05, y + gable - .02, d, d + .03], [u + half, y + .05, y + .06, d, d + .03]]);
  if (!w.detail) for (let s = -half + .1; s < half - .05; s += .1) w.put('limeSmoke', u + s, u + s + .015, y + .05, y + gable * (1 - Math.abs(s) / half) - .04, d + .03, d + .04);
  const over = .16, fall = gable / half * over; for (const k of [-1, 1]) { const ends = [[u + k * (half + over), y - fall - .16, y - fall + .02, d + .03, d + .13], [u, y + gable - .16, y + gable + .02, d + .03, d + .13]] as const; sloped(w, p, q, 'limeSmoke', k < 0 ? ends : [ends[1], ends[0]]); } };
/** Brown casements: the outer frame and the transom are of bare wood, the sashes stay pale. */
const wooden = (w: Wall, finish: string) => { if (w.detail < 2) for (const [a, b, y0, y1, pane] of w.cuts) if (pane === 'casement') { for (const u of [a, b - .08]) w.put(finish, u, u + .08, y0, y1, -.08, .01); w.put(finish, a + .08, b - .08, y1 - .08, y1, -.08, .01); w.put(finish, a + .08, b - .08, y0, y0 + .05, -.08, .01); if (y1 - y0 > 1.5) w.put(finish, a + .08, b - .08, y0 + (y1 - y0) * .7, y0 + (y1 - y0) * .7 + .08, -.08, .01); } };

const STONE = { frame: 'limeGrey', w: .2 }, WHITE = { frame: 'white', w: .24 }, PLAIN = { frame: 'white', w: .12 };
export const entry = (colour: string, more: More = {}): More => ({ colour, raisedEntry: true, surveyedEntry: true, ...more } as More);

/** Nº 16, the white house on the round corner: a low storey to the street that the upper street takes in. */
const corner: Block = {
  cuts: { 0: [[2.15, 3.15, 90.4, 91.45, 'casement', STONE], [5.3, 6.3, 89.55, 91.5, 'door', entry('doorRed', STONE)], ...at([2.65, 5.8], .6, 93.25, 95.75, STONE)], 3: at([2.3, 6.6], .55, 93.25, 95.75, STONE).concat([[4.1, 5.2, 92, 95.75, 'door', entry('timber', STONE)]]), 5: [[.185, 1.065, 93.25, 95.75, 'casement', { frame: 'limeGrey', w: .16 }]], 8: [[.185, 1.065, 93.25, 95.75, 'casement', { frame: 'limeGrey', w: .16 }]] },
  skin: (w, v) => { const street = w.id === 0 || w.id > 2; wooden(w, 'doorRed');
    if (w.id === 0) { const q: P = [678.3, -210], g = along(w, v[1], q), dark = 'slateDark';
      // to nº 14: an iron gate with sharp points between two piers, a ball on the stone one
      g.put('white', 0, .42, 88.4, 90.8, -.3, 0); pier(g, 'limeGrey', 1.55, 2.08, 88.2, 90.9, -.5, .04); spun(w, v[1], q, 'limeGrey', 1.81, -.23, [[.1, 91], [.07, 91.06], [.14, 91.12], [.18, 91.22], [.14, 91.33], [.02, 91.4]]); g.put('limeGrey', 2.08, g.l, 88.2, 90.95, -.35, -.05);
      g.put(dark, .46, 1.52, 88.95, 89.7, -.16, -.12); rail(g, dark, .46, 1.52, 89.7, -.11, .85, .12); if (w.detail < 2) for (let i = 0; i < 9; i++) { const u = .5 + i * .12; sloped(w, v[1], q, dark, [[u, 90.5, 90.52, -.16, -.13], [u + .025, 90.5, 90.76, -.16, -.13], [u + .05, 90.5, 90.52, -.16, -.13]]); } }
    if (w.id === 2) { const p: P = [685.4, -231.5], q = v[3], g = along(w, p, q), L = g.l, wall = 'limeSmoke';
      // up the street: a brown gate under a small roof of tiles, a grey wall that sinks to its neighbour, a pier and two white gates
      g.put('doorRed', L - 1.4, L - .14, 91.7, 94.85, -.12, -.06); for (let i = 1; i < 6; i++) g.put('timberDark', L - 1.4 + i * .21, L - 1.38 + i * .21, 91.8, 94.8, -.06, -.05);
      g.put('white', L - .14, L, 91.5, 95.05, -.3, .02); g.put('white', L - 1.68, L - 1.4, 91.5, 95.05, -.3, .02); g.put('white', L - 1.4, L - .14, 94.85, 95.05, -.3, .02);
      sloped(w, p, q, 'tile', [[L - 1.85, 95.05, 95.12, .3, .36], [L, 95.05, 95.12, .3, .36]]); { const { f, l } = side(w.kit, [p, q]); w.kit.material = 'tile'; const P = (u: number, y: number, d: number) => f.at(u - l / 2, y, d); w.kit.quad(P(L - 1.85, 95.12, .36), P(L, 95.12, .36), P(L, 95.42, -.35), P(L - 1.85, 95.42, -.35), f.at(0, 1, 0).sub(f.at(0, 0, 0))); w.kit.quad(P(L - 1.85, 95.05, .3), P(L, 95.05, .3), P(L, 95.05, -.35), P(L - 1.85, 95.05, -.35), f.at(0, 0, 0).sub(f.at(0, 1, 0))); g.put('tile', L - 1.85, L, 95.05, 95.4, -.38, -.33); }
      sloped(w, p, q, wall, ([[5.83, 93.75], [4.8, 93.78], [4, 93.87], [3.3, 94.05], [2.75, 94.3], [2.2, 94.62], [1.68, 95]] as const).map(([u, y]) => [L - u, 91.2, y, -.3, 0] as const));
      pier(g, 'limeDark', L - 6.18, L - 5.83, 91.1, 94.35, -.35, .03); g.put('white', L - 7.5, L - 7.1, 91.1, 94.35, -.3, 0); for (const [a, b] of [[L - 7.1, L - 6.18], [.05, L - 7.5]]) rail(g, 'ironWhite', a, b, 92, -.1, 2.3, .12); }
    // two thin mouldings, a strip of plain wall, and under the tiles the heavy ochre cornice in three shelves
    // (on the two other walls they only turn the corner)
    const run = [w.id === 2 ? w.l - .4 : 0, w.id === 1 ? .4 : w.l] as const; for (const [y0, y1, d] of [[96.32, 96.4, .05], [96.46, 96.54, .09]]) moulding(w, v, 'limeGrey', y0, y1, d, ...run); for (const [y0, y1, d] of [[96.76, 96.9, .07], [96.9, 97.06, .17], [97.06, 97.2, .28]]) moulding(w, v, 'limeFaded', y0, y1, d, ...run);
    if (w.id === 0) lucarne(w, v, 2.67, .6, .3, 98.85, .65, 97.6, [[-.4, .4]]); if (w.id === 3) lucarne(w, v, 4.6, .9, .3, 98.75, .8, 97.6, [[-.7, -.13], [.13, .7]]);
    if (!street) return; if (w.id !== 3) moulding(w, v, 'limeTan', 91.5, 91.72, .03); coat(w, 'limeTan', 0, w.l, w.foot, w.id === 3 ? 92.25 : 89.75, .04);
    if (w.id === 0) w.put('limeGrey', w.l - .4, w.l, 89.75, 96.55, 0, .06); if (w.id === 3) { w.put('limeGrey', 0, .4, 92.25, 96.55, 0, .06); w.put('limeGrey', 4, 5.3, 91.75, 92, 0, .3); w.put('dark', 5.75, 6.45, 91.7, 92.1, .04, .06); } if (w.id === 8) { w.put('limeGrey', .02, 1.23, 90.5, 91.5, 0, .04); w.put('dark', .175, 1.075, 90.68, 91.43, .04, .05); if (w.detail < 2) { for (let u = .2; u < 1.06; u += .12) w.put('iron', u, u + .03, 90.68, 91.43, .05, .07); for (const y of [90.86, 91.05, 91.24]) w.put('iron', .175, 1.075, y, y + .03, .05, .07); } } },
};
/** Nº 5, cream, with its garage and two balconies one over the other. */
const cream: Block = {
  cuts: { 0: [[.45, 2.75, 87.2, 89.1, 'door', entry('white')], [3.75, 4.55, 88.35, 89, 'plain', PLAIN], [6.35, 7.35, 88, 89.62, 'door', entry('timberDark', PLAIN)], ...at([1.6, 4.2], .55, 90.45, 91.75, PLAIN), ...at([1.6, 6.9], .55, 93.5, 94.85, PLAIN), ...at([1.6, 6.9], .55, 96.7, 98.05, PLAIN), [3.7, 4.7, 92.97, 94.85, 'casement', entry('white', PLAIN)], [3.7, 4.7, 96.17, 98.05, 'casement', entry('white', PLAIN)]] },
  skin: (w) => { if (w.id) return; for (const u of [0, 2.95, w.l - .35]) coat(w, 'white', u, u + .35, 89.75, 99, .05); coat(w, 'white', 0, 3.3, w.foot, 89.75, .05); coat(w, 'limeTan', 3.3, w.l, w.foot, 88.15, .05); w.put('white', 0, w.l, 98.95, 99.2, 0, .3); for (const y of [92.95, 96.15]) balcony(w, 'limeGrey', 'iron', 3.1, 5.3, y, .7); },
};
/** Nº 14, flats of the 1980s: loggias with weathered dark boards for rails across the whole front. */
const flats: Block = {
  cuts: { 0: [...[91.95, 94.65].flatMap((y) => [[.3, 3.3], [3.45, 6.4], [6.55, 9.5], [9.65, 12.65]].map(([a, b]): Cut => [a, b, y, y + 2.15, 'dark', { recess: 1.3 }])), [.3, 5.4, 89.1, 91.35, 'dark', { recess: 1.3 }], [5.6, 6.9, 89.02, 91.35, 'door', entry('doorGreen', { recess: 1 })], [7.1, 12.65, 89.1, 91.35, 'dark', { recess: 1.3 }], ...at([8.6, 11.1], .65, 87.55, 88.25, {}, 'plain')],
    1: [...at([5], .5, 90.2, 90.9, {}, 'plain'), ...at([5], .5, 93, 93.7, {}, 'plain'), ...at([5], .5, 95.7, 96.4, {}, 'plain')] },
  skin: (w, v) => { const concrete = 'limeSmoke', board = 'plasterDark', back = (a: number, b: number, y0: number, y1: number, glass: readonly [number, number, number][]) => { w.put('white', a - .05, b + .05, y0 - .05, y1 + .05, -1.24, -1.2); for (const [p, q, low] of glass) w.put(low ? 'glass' : 'limeAsh', p, q, y0 + low, y1 - .2, -1.2, -1.15); };
    if (w.id === 3) { // the wall to the gardens: narrow slits four by four, and a slender flue with two mouths under a flat lid
      if (w.detail < 2) { for (const [y0, y1, us] of [[99.05, 99.72, [6.9, 8.5, 10.35]], [96.42, 97.02, [6.9, 8.52]]] as const) for (const u of us) for (let i = 0; i < 4; i++) w.put('dark', u + i * .235, u + i * .235 + .135, y0, y1, 0, .012); for (const u of [5.14, 5.48]) w.put('dark', u, u + .18, 101.4, 101.66, -.02, 0); }
      w.put('limeDark', 4.96, 5.84, 101.75, 101.84, -.83, .05); return; }
    if (w.id) { w.put(concrete, 0, w.l, 96.75, 97, 0, .2); return; }
    { // to nº 6: a green gate of ribbed sheet deep in the drive, its wall, a pier with a vase, and low blue gates before the lawn
      const p = v[1], q: P = [691.1, -194.9], g = along(w, p, q), L = Math.hypot(v[2][0] - p[0], v[2][1] - p[1]), t: P = [(q[0] - p[0]) / g.l, (q[1] - p[1]) / g.l], m: P = [(v[2][0] - p[0]) / L, (v[2][1] - p[1]) / L], on = (a: number, b: number): P => [p[0] + t[0] * a + m[0] * b, p[1] + t[1] * a + m[1] * b];
      const drive = along(w, on(3.1, .5), on(3.1, 14)); drive.put('limeSmoke', 0, drive.l, 85.6, 88.1, -.05, .2); drive.put('limeSmoke', 0, drive.l, 88.1, 88.17, -.09, .24);
      const gate = along(w, on(.02, 2.24), on(3.1, 2.24)); gate.put('doorGreen', 0, gate.l, 86.35, 88.4, -.05, 0); if (w.detail < 2) for (let u = .08; u < gate.l - .08; u += .2) gate.put('doorGreen', u, u + .1, 86.4, 88.36, 0, .035);
      pier(g, 'limeGrey', 2.95, 3.6, 85.6, 88.45, -.6, 0); spun(w, p, q, 'limeGrey', 3.27, -.3, [[.14, 88.55], [.08, 88.62], [.1, 88.68], [.2, 88.84], [.22, 88.94], [.17, 88.98], [.05, 89.05]]);
      pier(g, 'limeGrey', 6.46, 6.84, 85.3, 87.95, -.4, .02); const blue = 'limeSlate'; for (const [a, b] of [[3.62, 5.02], [5.06, 6.44]]) { g.put(blue, a, b, 85.95, 86.62, -.22, -.18); g.put(blue, a, b, 86.8, 86.84, -.23, -.17); for (const u of [a, b - .05]) g.put(blue, u, u + .05, 85.9, 86.84, -.23, -.17); } }
    for (const y of [91.95, 94.65]) { for (const [a, b] of [[.3, 3.3], [3.45, 6.4], [6.55, 9.5], [9.65, 12.65]]) back(a, b, y, y + 2.15, [[a + .3, a + 1.6, 0], [b - 1, b - .3, .9]]); }
    back(.3, 5.4, 89.1, 91.35, [[.7, 2.2, 0], [3.2, 4.5, .9]]); back(7.1, 12.65, 89.1, 91.35, [[7.6, 9.1, 0], [10.3, 11.7, .9]]);
    for (const [a, b, y] of [[0, 12.93, 91.95], [0, 12.93, 94.65], [0, 5.5, 89.1], [7, 12.93, 89.1]]) { w.put(board, a, b, y - .5, y + .08, 0, .12); for (const k of [.26, .56, .86]) w.put(board, a, b, y + k, y + k + .17, .02, .1); for (let u = a; u < b; u += (b - a - .14) / Math.round((b - a) / 3)) w.put(board, u, u + .14, y, y + 1.03, -.04, .06); }
    for (let i = 0; i < 4; i++) w.put(concrete, 5.55, 6.95, 88 + i * .25, 88.25 + i * .25, 0, 1.2 - i * .3);
    for (const c of [8.6, 11.1]) for (let u = c - .6; u < c + .6; u += .15) w.put('iron', u, u + .03, 87.55, 88.25, .03, .06); w.put('doorGreen', 0, w.l, 96.8, 97, 0, .4); },
};
/** Nº 3, pink, with a basement behind grilles and three dormers. */
const pink: Block = {
  cuts: { 0: [...at([1.95, 7.9], .58, 87.9, 89.65, { ...WHITE, cellarLight: { half: .58, y0: .62, y1: 1.62 } }), [4.35, 5.55, 86.65, 89.65, 'door', entry('doorCrimson', WHITE)], ...at([1.95, 7.9], .55, 91.4, 93.4, WHITE), [4.45, 5.45, 90.7, 93.4, 'casement', entry('white', WHITE)]],
    5: at([5, 6.9, 8.8], .28, 94.2, 95.2, {}, 'plain') },
  skin: (w) => { if (w.id === 1) return; w.put('white', 0, w.l, 90.2, 90.48, 0, .07); if (w.id === 5) { w.put('white', w.l - .45, w.l, w.foot, 96.2, 0, .06); return; } if (w.id) return;
    for (const u of [0, w.l - .45]) w.put('white', u, u + .45, w.foot, 95.6, 0, .07); coat(w, 'limeGrey', .45, w.l - .45, w.foot, 86.2, .05);
    // the pale plinth reaches up to the sills, round the two windows of the basement in their stone frames
    for (const [a, b] of [[.45, 1.19], [2.71, 4.11], [5.79, 7.14], [8.66, w.l - .45]]) w.put('limeGrey', a, b, 86.2, 87.3, 0, .05);
    for (const u of [1.95, 7.9]) { for (const s of [-.76, .58]) w.put('white', u + s, u + s + .18, 86.2, 87.5, 0, .07); w.put('white', u - .58, u + .58, 87.34, 87.5, 0, .07); } w.put('white', 0, w.l, 95.55, 95.85, 0, .1); w.put('white', -.02, w.l + .02, 95.85, 96.15, 0, .3);
    head(w, 'white', w.cuts); rail(w, 'iron', 4.25, 5.65, 90.7, .22, .9, .11); for (const u of [1.95, 7.9]) { rail(w, 'iron', u - .7, u + .7, 87.82, .2, .65, .11); rail(w, 'iron', u - .66, u + .66, 86.3, .12, 1, .11); }
    // the wall of the garden runs on down the street: its top follows the pavement, and ivy hangs over it
    { const p: P = [695.5, -172.1], q: P = [681, -188.6], L = Math.hypot(q[0] - p[0], q[1] - p[1]), G = [82.81, 83.45, 84.1, 84.9, 85.81], ground = (u: number) => { const k = Math.min(3.999, u / L * 4), a = Math.floor(k); return G[a] + (G[a + 1] - G[a]) * (k - a); }, n = w.detail > 1 ? 12 : 48, wave = (i: number, k: number) => .5 + .3 * Math.sin(i * 1.7 + k) + .2 * Math.sin(i * 3.1 + k * 2.3);
      sloped(w, p, q, 'limeOld', G.map((y, i) => [L * i / 4, y - .6, y + 1.75, -.35, 0] as const));
      sloped(w, p, q, 'hedge', Array.from({ length: n + 1 }, (_, i) => { const u = L * i / n, y = ground(u); return [u, y + .55 + .75 * wave(i, 0), y + 1.95 + .35 * wave(i, 2), -.7 - .2 * wave(i, 4), .08 + .16 * wave(i, 1)] as const; })); } },
};
const garage: Block = { cuts: { 1: [[.7, 4.6, 87.1, 89.15, 'door', entry('doorGreen')]] }, skin: () => undefined };
/** Nº 6, white, a door between two windows and a balcony over it. */
const white: Block = {
  cuts: { 0: [...at([2.25, 7.1], .6, 86.65, 88.3, WHITE), [4.05, 5.25, 85.35, 88.35, 'door', entry('limeSlate', WHITE)], ...at([2.25, 7.1], .55, 89.95, 91.45, WHITE), [4.15, 5.15, 89.15, 91.45, 'casement', entry('white', WHITE)]], 3: [...at([4.6, 8.3], .5, 89.95, 91.45, PLAIN), ...at([6.4], .4, 87.1, 87.7, PLAIN, 'plain')] },
  skin: (w) => { if (w.id === 3) w.put('white', w.l - .4, w.l, w.foot, 93.3, 0, .05); if (w.id) return; for (const u of [0, w.l - .4]) w.put('limeGrey', u, u + .4, w.foot, 93.3, 0, .05); coat(w, 'limeGrey', .4, w.l - .4, w.foot, 85.8, .04); w.put('white', 0, w.l, 93.3, 93.6, 0, .28); head(w, 'white', w.cuts.filter((c) => c[2] < 88.4)); for (const u of [2.25, 7.1]) rail(w, 'white', u - .58, u + .58, 86.65, .06, .28, .1); balcony(w, 'limeGrey', 'iron', 3.6, 5.7, 89.15, .65); },
};
const sheds: Block = { cuts: {}, skin: () => undefined };
/** Nº 15 of Rua Lourenço de Almeida Azevedo, a villa in its garden: seen over the trees from two sides. The west side is a guess. */
const villa: Block = {
  cuts: { 0: [...at([2.2, 6.5, 10.9], .5, 84.6, 86.3, STONE), ...at([2.2, 6.5, 10.9], .55, 87.2, 90.1, STONE)], 7: [...at([2.2, 6.2, 10.2], .5, 84.6, 86.3, STONE), ...at([2.2, 10.2], .55, 87.2, 90.1, STONE), [5.6, 6.8, 86.75, 90.1, 'casement', entry('white', STONE)]], 6: at([2.4, 6.5, 10.5], .5, 87.3, 89.9, STONE) },
  skin: (w) => { if ([2, 3, 4].includes(w.id)) return; w.put('limeGrey', 0, w.l, 86.48, 86.66, 0, .08); w.put('limeGrey', 0, w.l, 90.85, 91, 0, .08); w.put('white', 0, w.l, 91.3, 91.6, 0, .25); for (const u of [0, w.l - .4]) w.put('limeGrey', u, u + .4, w.foot, 90.85, 0, .05); if (w.id === 7) balcony(w, 'limeGrey', 'iron', 4.8, 7.6, 86.75, .9); },
};
/** Tiles and a white board of a gable carried out over the street: its middle and half width, its top and fall. */
const rake = (w: Wall, v: P[], c: number, half: number, top: number, fall: number) => { const { f, l } = side(w.kit, [v[0], v[1]]), up = f.out.clone().set(0, 1, 0), down = up.clone().negate(), d = .55;
  for (const s of [-1, 1]) { const a = c - l / 2, b = a + s * half, y = top - half * fall, way = s > 0 ? 1 : -1, q = (p: readonly [number, number, number][], n: typeof up) => { const [i, j, k, m] = (way > 0 ? p : [...p].reverse()).map(([u, h, o]) => f.at(u, h, o)); w.kit.quad(i, j, k, m, n); };
    w.kit.material = 'tile'; q([[a, top + .06, d], [b, y + .06, d], [b, y + .06, 0], [a, top + .06, 0]], up); q([[a, top - .06, d], [b, y - .06, d], [b, y + .06, d], [a, top + .06, d]], f.out);
    // the tiles lie across the edge: each a roll on the slope, its round mouth hanging over the boards
    const n = w.detail ? 9 : 14, at = (k: number): [number, number] => [a + (b - a) * k / n, top + (y - top) * k / n], lift = ([[u, h], e, o]: [[number, number], number, number]): [number, number, number] => [u, h + e, o];
    if (w.detail < 2) for (let i = 0; i < n; i++) { const A = at(i), B = at(i + .25), C = at(i + .75), D = at(i + 1), o = d + .03;
      for (const [s0, s1, e0, e1] of [[A, B, .06, .15], [B, C, .15, .15], [C, D, .15, .06]] as const) { q([lift([s0, e0, o]), lift([s1, e1, o]), lift([s1, e1, -.1]), lift([s0, e0, -.1])], up); q([lift([s0, s0 === A ? -.06 : -.2, o]), lift([s1, s1 === D ? -.06 : -.2, o]), lift([s1, e1, o]), lift([s0, e0, o])], f.out); } }
    w.kit.material = 'limeGrey'; if (w.detail < 2) for (const o of [.13, .27, .41]) q([[a, top - .03, o], [b, y - .03, o], [b, y - .03, o + .025], [a, top - .03, o + .025]], down); w.kit.material = 'white'; q([[a, top - .32, d], [b, y - .32, d], [b, y - .08, d], [a, top - .08, d]], f.out); q([[a, top - .02, 0], [b, y - .02, 0], [b, y - .02, d], [a, top - .02, d]], down); }
  for (const [u, y] of [[c, top], [c - half, top - half * fall], [c + half, top - half * fall]]) spun(w, v[0], v[1], 'tile', u, .46, [[.1, y + .08], [.06, y + .2], [.09, y + .28], [.01, y + .5]]); };
const RED = { frame: 'white', w: .24 };
/** Nº 4, yellow, with a gable over the balcony, a glazed porch and a terrace at the height of its rooms. */
const gabled: Block = {
  cuts: { 0: [...at([1.1, 2.95, 6.35, 8.5], .52, 85.75, 87.65, RED), [4.1, 5.15, 83.95, 87.75, 'door', entry('doorCrimson', WHITE)], ...[[3.75, 4.6], [4.72, 5.57]].map(([a, b]): Cut => [a, b, 88.72, 90.3, 'casement', entry('doorMaroon', { frame: 'doorMaroon', w: .08 })])],
    1: [[1.7, 2.7, 85.75, 87.65, 'casement', RED]], 2: [[.35, 1.15, 82.7, 84.6, 'door', entry('white')], [1.95, 2.8, 82.7, 84.6, 'door', entry('dark')]], 3: at([1.4, 3.6], .5, 83.5, 84.4, {}, 'plain') },
  skin: (w, v) => { const red = 'doorMaroon';
    // the sashes stand in crimson frames, with a low white grille at their foot
    if (w.id < 2 && w.detail < 2) for (const [a, b, y0, y1, pane] of w.cuts) if (pane === 'casement' && y0 < 86) { for (const u of [a, b - .08]) w.put('doorCrimson', u, u + .08, y0, y1, -.06, .01); w.put('doorCrimson', a + .08, b - .08, y1 - .08, y1, -.06, .01); rail(w, 'white', a, b, y0, .06, .3, .1); }
    if (w.id === 0) { for (const u of [0, 1.9, 7.5, w.l - .4]) w.put('white', u, u + .4, w.foot, 90.75, 0, .07); coat(w, 'limeGrey', .4, w.l - .4, w.foot, 84.95, .05); w.put('white', 0, 1.95, 90.7, 91, 0, .25); w.put('white', 7.7, w.l, 90.7, 91, 0, .25); for (const u of [1.1, 8.55]) { oculus(w, u, 89.4, .28, 'white'); w.put('white', u - .7, u + .7, 88.72, 88.8, 0, .05); }
      rake(w, v, 4.75, 2.95, 93.32, .55); balcony(w, 'limeGrey', 'white', 2, 7.55, 88.72, .7); w.put('dark', 8, 8.95, 84.05, 84.6, .05, .07); for (let u = 8; u < 8.95; u += .15) w.put(red, u, u + .05, 84.05, 84.6, .07, .1); w.put('doorMaroon', w.l - .1, w.l, w.foot, 90.9, .07, .17); }
    if (w.id === 1) { w.put('white', 0, .4, w.foot, 90.75, 0, .07); coat(w, 'white', 0, w.l, 88.5, 88.65, .05);
      // steps from the porch down to the yard, and the yard wall with its red gate
      for (let i = 0; i < 9; i++) w.put('white', w.l - .28 * (i + 1), w.l - .28 * i, 82.5, 85.2 - .28 * i, 0, 1); const y = along(w, v[1], v[4]);
      y.put('white', 0, 3.7, 82.2, 84.4, -.25, 0); rail(y, 'white', 0, 3.7, 84.4, 0, .85, .2); for (const [a, b] of [[3.7, 3.99], [5.09, 5.42]]) pier(y, 'white', a, b, 82.2, 85.1, -.3, .05); rail(y, red, 3.99, 5.09, 82.95, -.1, 2, .11); y.put(red, 3.99, 5.09, 82.95, 83.75, -.14, -.1);
      y.put('white', 5.42, y.l, 82.2, 83.85, -.25, 0); rail(y, 'white', 5.42, y.l, 83.85, 0, .85, .2);
      const up = along(w, v[2], v[7]); up.put('white', .9, 2.1, 88.95, 91, 0, .05); up.put('glass', 1.02, 1.98, 88.95, 90.9, .05, .07); }
    if (w.id === 2) { w.put('dark', -.55, 1.95, 88.72, 88.84, -.1, .75); const a = along(w, v[2], [v[2][0] + (v[1][0] - v[0][0]) / 9.71 * 1.9, v[2][1] + (v[1][1] - v[0][1]) / 9.71 * 1.9]); a.put('white', .05, .95, 85.3, 87.7, .01, .05); a.put('glass', .18, .82, 86.2, 87.55, .05, .07); a.put('glass', 1.05, 1.85, 86.2, 87.7, .01, .05); for (const u of [1, 1.42, 1.82]) a.put('white', u, u + .05, 85.3, 87.8, .05, .08); }
    if (w.id === 4) { for (const u of [.15, 2.6, w.l - .3]) w.put(red, u, u + .12, 82.3, 85.9, 0, .12); w.put('white', 0, w.l, 82, 85.9, 0, .02); w.put('dark', 3, 3.6, 84.9, 85.2, .02, .04); }
    if (w.id >= 2 && w.id <= 6) { const from = w.id === 2 ? 1.95 : 0; w.put(w.id < 4 ? 'limeButter' : 'white', from, w.l, 85.25, 85.9, -.14, 0); if (w.id > 2) rail(w, red, from, w.l, 85.9, 0, 1.1, .12);
      // by the porch the parapet is an openwork of cement blocks
      else { for (const y of [85.9, 86.56]) w.put('white', from, w.l, y, y + .06, -.12, 0); const s = w.detail ? .33 : .165; if (w.detail < 2) { for (let u = from; u < w.l; u += s) w.put('white', u, u + .05, 85.96, 86.56, -.1, -.02); for (let y = 86.1; y < 86.5; y += s) w.put('white', from, w.l, y, y + .05, -.1, -.02); } } } },
};

const BLOCKS: Record<number, Block> = { 2120302643: corner, 1050361919: cream, 1814951827: flats, 121573347: pink, 1947459154: garage, 1929003388: white, 1979874902: sheds, 815561727: villa, 612081584: gabled };
/** Fronts of houses laid out in measured volumes, by their seeds. */
export function measuredFronts(blocks: Record<number, Block>) {
  const own = (h: House) => h.front?.from === 2026 && h.outline && h.front.profile?.parts?.[0].storeys ? blocks[h.seed] : undefined;
/** What stands out of the walls. Houses built of parts have no front of their own: lib/town/houses.ts calls it for them. */
function relief(kit: MeshKit, h: House, detail: number) {
  const block = own(h), ring = h.outline as P[], { material } = kit; if (!block) return;
  ring.forEach((p, id) => { const { f, l } = side(kit, [p, ring[(id + 1) % ring.length]]), w: Wall = { l, id, foot: h.foot ?? h.floor, detail, kit, cuts: block.cuts[id] ?? [], put: (finish, u0, u1, y0, y1, d0, d1) => { kit.material = finish; box(f, u0 - l / 2, u1 - l / 2, y0, y1, d0, d1); } };
    block.skin(w, ring); frames(w); });
  kit.material = material;
}
function front(h: House, look: Look): Look {
  const block = own(h); if (!block) return look; const parts = h.front!.profile!.parts!;
  const holes = (edge: number, i: number, l: number): Hole[] => { const p = parts.find((q) => q.edges.includes(edge)), rows = p?.storeys; if (!rows || i >= rows.length) return [];
    const y = (p.base ?? h.floor) + rows.slice(0, i).reduce((s, q) => s + q, 0), tall = rows[i];
    return [...(block.cuts[edge] ?? [])].sort((a, b) => a[0] - b[0]).filter(([, , a, b]) => { const m = (a + b) / 2; return (i === 0 || m >= y) && (i === rows.length - 1 || m < y + tall); }).map(([a, b, y0, y1, pane, more]) => {
      const { frame: _, w: __, ...rest } = more ?? {}, low = Math.max(.02, y0 - y); return { u: (a + b) / 2 - l / 2, half: (b - a) / 2, y0: low, y1: Math.min(y1 - y, tall - .12), pane, own: true, ...(low < .3 && { surveyedEntry: true, raisedEntry: true }), ...rest } as Hole; }); };
  return { ...openGround(h, look, Object.keys(block.cuts).map(Number)), holes: (s, i, l) => holes(s.edge ?? (s.first ? 0 : -1), i, l) };
}
  return { front, relief };
}
export const { front: deus611Front, relief: deus611Relief } = measuredFronts(BLOCKS);
