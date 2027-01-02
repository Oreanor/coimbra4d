import type { Ground } from './city.ts';
import type { Detail, MeshKit } from './build.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { P } from './closes1570.ts';
import { block } from './closes1660.ts';

// The houses between the wall of Santa Cruz and the brook of the Baths about 1185. KNOWN from deeds of 1164-76 (J. de Alarcão 2008, pp. 284-287): a run of houses back to back, one row to the
// Via Sororum along the monastery's wall, one to the brook, in two groups of three and seven to a side; the canons bought them up; the house of the sisters (domus Sororum) to the west, then that
// of Egas Godins by the bridge, for which the town's own house there stands. Three of his eighteen (5, 9, 13) he only presumes; two more places of the first group he leaves without a number.
// He places them on fig. 58. Not known: what the canons did with them. An ASSUMPTION: that they still stood, every measure, storeys, doors, colours. Dossier: banhos-1185/README.md, no. 1337.
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), SIXTH = 6.5, LEAN = Math.atan2(-0.1667, 0.986) * 180 / Math.PI;
const first = (k: number): P => [-257.6 + 0.986 * (k + 0.5) * SIXTH, -263.15 - 0.1667 * (k + 0.5) * SIXTH];

/** A pair of houses under one roof: the middle, the turn, width, depth of both together, storeys. The odd house looks to the brook, the even one to the street. */
export const PAIRS: readonly { at: P; turn: number; w: number; d: number; floors: 1 | 2; lime: boolean }[] = [
  { at: first(0), turn: LEAN, w: SIXTH, d: 12, floors: 1, lime: true }, { at: first(1), turn: LEAN, w: SIXTH, d: 12, floors: 2, lime: false }, { at: first(2), turn: LEAN, w: SIXTH, d: 12, floors: 1, lime: true },
  { at: first(4), turn: LEAN, w: SIXTH, d: 12, floors: 1, lime: false }, { at: first(5), turn: LEAN, w: SIXTH, d: 12, floors: 1, lime: true }, { at: first(6), turn: LEAN, w: SIXTH, d: 12, floors: 2, lime: true },
  { at: [-209.2, -271.3], turn: 0, w: SIXTH, d: 11.4, floors: 1, lime: false }, { at: [-202.7, -271.4], turn: 0, w: SIXTH, d: 10.8, floors: 2, lime: true }, { at: [-196.2, -271.5], turn: 0, w: SIXTH, d: 9.8, floors: 1, lime: true }, { at: [-189.7, -271.3], turn: 0, w: SIXTH, d: 9, floors: 1, lime: false },
];
/** The house of the sisters, one room deep, its doors to the street. */
export const SISTERS = { at: [-268, -256.8] as P, turn: -16, w: 15, d: 6.4, floors: 2, lime: true } as const;
/** The Via Sororum: trodden earth from the square by the bridge along the monastery's wall. */
export const WAY: readonly P[] = [[-280.2, -246.4], [-266, -251.4], [-252, -255.3], [-210, -262.7], [-196, -264.3], [-184.5, -264.3]];
export const WIDE = 3;

const spot = ([x, z]: P, turn: number, u: number, v: number): P => { const a = turn * Math.PI / 180; return [x + Math.cos(a) * u - Math.sin(a) * v, z + Math.sin(a) * u + Math.cos(a) * v]; };
type Front = { side: 1 | -1; doors: readonly number[] };

/** Walls, a roof in two slopes along the street, and a front or two with doors at the height of their own ground. */
function house(kit: MeshKit, ground: Ground, at: P, turn: number, w: number, d: number, floors: number, lime: boolean, fronts: readonly Front[], detail: Detail) {
  const W = w / 2, D = d / 2, q = (u: number, v: number) => spot(at, turn, u, v), corners = [[-W, -D], [W, -D], [W, D], [-W, D], [0, 0]].map(([u, v]) => ground(...q(u, v))), high = Math.max(...corners), foot = Math.min(...corners) - 0.4, eaves = high + (floors > 1 ? 4.75 : 2.6), top = eaves + D * 0.44;
  const p = (u: number, v: number, y: number) => { const [x, z] = q(u, v); return v3(x, y, z); }, way = (u: number, v: number, y = 0) => { const [x, z] = spot([0, 0], turn, u, v); return v3(x, y, z).normalize(); }, wall = lime ? 'limeOld' : 'wallRough';
  kit.material = wall; block(kit, at, -turn * Math.PI / 180, W, D, foot, eaves); for (const s of [-1, 1]) kit.tri(p(s * W, D, eaves), p(s * W, -D, eaves), p(s * W, 0, top), way(s, 0));
  const o = 0.34, over = 0.04, rise = (top - eaves) / D, low = eaves - o * rise;
  for (const s of [-1, 1]) {
    kit.material = 'tileOld'; kit.quad(p(-W - over, s * (D + o), low + 0.1), p(W + over, s * (D + o), low + 0.1), p(W + over, 0, top + 0.1), p(-W - over, 0, top + 0.1), way(0, s, 1 / rise)); kit.quad(p(-W - over, s * (D + o), low), p(W + over, s * (D + o), low), p(W + over, s * (D + o), low + 0.1), p(-W - over, s * (D + o), low + 0.1), way(0, s));
    kit.material = 'timberWorn'; kit.quad(p(-W - over, s * (D + o), low), p(W + over, s * (D + o), low), p(W + over, s * D, eaves), p(-W - over, s * D, eaves), DOWN);
    for (const e of [-1, 1]) kit.quad(p(e * (W + over), s * (D + o), low), p(e * (W + over), s * (D + o), low + 0.1), p(e * (W + over), 0, top + 0.1), p(e * (W + over), 0, top), way(e, 0));
  }
  if (detail > 1) return;
  for (const { side, doors } of fronts) for (const u of doors) {
    const f = side * (D + 0.03), out = way(0, side), sill = Math.max(ground(...q(u - 0.5, side * (D + 0.1))), ground(...q(u + 0.5, side * (D + 0.1)))) + 0.05, hole = (a: number, b: number, y0: number, y1: number, leaf: string) => { kit.material = leaf; kit.quad(p(a, f, y0), p(b, f, y0), p(b, f, y1), p(a, f, y1), out); };
    hole(u - 0.5, u + 0.5, sill, sill + 1.9, 'timber'); kit.material = 'timberWorn'; kit.beam(p(u - 0.72, side * D, sill + 1.99), p(u + 0.72, side * D, sill + 1.99), 0.18, 0.14, out, [true, true]);
    if (!detail) { const a = u > 0 ? -1.7 : 1.15; hole(u + a, u + a + 0.5, sill + 1.1, sill + 1.65, 'timberWorn'); }
    if (floors > 1) for (const c of [-0.95, 0.85]) hole(u + c - 0.34, u + c + 0.34, high + 3.05, high + 3.95, 'timberWorn');
  }
}
export function banhosRow(kit: MeshKit, ground: Ground, move: (p: P) => P, detail: Detail) {
  for (const [i, h] of PAIRS.entries()) house(kit, ground, move(h.at), h.turn, h.w, h.d, h.floors, h.lime, [{ side: 1, doors: [i % 2 ? -1 : 1.1] }, { side: -1, doors: [i % 3 ? 0.9 : -1.2] }], detail);
  house(kit, ground, move(SISTERS.at), SISTERS.turn, SISTERS.w, SISTERS.d, SISTERS.floors, SISTERS.lime, [{ side: 1, doors: [-4.6, 3.4] }], detail);
  // the street
  const pts = WAY.map(move), step = detail ? 3 : 0.8, rows: P[][] = []; kit.material = 'pathEarth';
  for (let i = 1; i < pts.length; i++) {
    const [c, d] = [pts[i - 1], pts[i]], m = Math.hypot(d[0] - c[0], d[1] - c[1]), n: P = [-(d[1] - c[1]) / m, (d[0] - c[0]) / m], k = Math.ceil(m / step);
    for (let j = i > 1 ? 1 : 0; j <= k; j++) { const t = j / k, h = WIDE / 2 + 0.14 * Math.sin(i * 2 + j); rows.push([-h, -h / 2, 0, h / 2, h].map((v): P => [c[0] + (d[0] - c[0]) * t + n[0] * v, c[1] + (d[1] - c[1]) * t + n[1] * v])); }
  }
  const lay = (x: P) => v3(x[0], ground(...x) + (detail ? 0.12 : 0.06), x[1]);
  for (let i = 1; i < rows.length; i++) for (const j of [0, 1, 2, 3]) kit.quad(lay(rows[i - 1][j]), lay(rows[i - 1][j + 1]), lay(rows[i][j + 1]), lay(rows[i][j]), UP);
}
