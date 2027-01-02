import { facade, turned, UP, v3, type Facade, type MeshKit } from './medievalKit.ts';
import { flat, hole, pierced, pyramid, string, tiled, under, type Hole } from './medievalParts.ts';
import { footOf, steps, type Detail, type Ground } from './modernParts.ts';
import { flight, sash, stack } from './lagrimasParts.ts';
import type { Builder } from '../build.ts';

// The Quinta das Lágrimas before the fire of December 1879: the house of the 18th century, its round dovecote, and the farm there was before.
//   KNOWN: the back, the side towards the river, the roofs, the west wing, the great barn and the dovecote: a photograph of the 1860s from the hill behind (Napper for Frith, images/makers, makers-228).
//     Its camera was found by the university tower, the observatory, São Bento and the dovecote; the back of the house comes out in the very place of the back of today, which the fire had spared
//     (Borges de Figueiredo 1886; SIPA). So plan and heights are good to some 0.3 m at the back and 1 to 2 m farther off.
//   KNOWN: the dovecote still stands: its place, breadth and height off the laser survey of 2024 (DGT).
//   GUESSED: the front of the house, which no picture shows; the wall's colour: dark on a plate that draws ochre and red dark, so ochre is taken; the look of all this between 1730 and 1860.
// The frame is that of the palace of 1880 (lagrimas.ts): x = 0 its axis, z = 0 its front, the building behind it.

type Look = { wall: string; tile: string };
const OLD: Look = { wall: 'ochre', tile: 'tileOld' }, BACK = -39.7;
const row = (us: readonly number[], w: number, y0: number, top: number) => us.map((u) => hole(u, w, y0, top, 0));

/** A wall with its rows of white-framed windows of small panes, a white band under the eaves. */
function face(f: Facade, a: number, b: number, foot: number, eaves: number, rows: Hole[][], look: Look, detail: Detail) {
  f.kit.material = look.wall; pierced(f, a, b, foot, eaves, rows, detail, { depth: 0.18, back: 'glass', reveal: 'white', trim: 'white', w: 0.16 });
  for (const o of rows.flat()) { sash(f, o, detail, -0.14); if (!detail && o.spring - o.y0 > 1) { f.kit.material = 'white'; for (const s of [-1, 1]) f.panel(o.u + s * o.half / 2 - 0.015, o.u + s * o.half / 2 + 0.015, o.y0, o.spring, -0.14); } }
  string(f, a, b, eaves - 0.5, detail, { h: 0.38, d: 0.14, m: 'white' });
}

/** tearsOldHouse. size: across with the west wing and the barn, the depth to the back, up to the ridge. */
const tearsOldHouse: Builder = (kit, _, ground, detail) => {
  const E = -11, C = -1.5, R = 11.9, B2 = BACK - 0.5, F1 = -4.2, F2 = -1.5, foot = footOf(ground, [E, BACK, R + 1, 0]), look = OLD, corner = (f: Facade, u: number, top: number) => { if (detail < 2) { kit.material = 'white'; f.block(u - 0.28, u + 0.28, foot, top - 0.5, 0, 0.06); } };
  // the back, window by window as on the photograph: a long low range of five bays, and east of it the block that runs through to the front, a storey higher
  const low = facade(kit, (C + R) / 2, BACK, 0, -1), hl = (R - C) / 2, high = facade(kit, (E + C) / 2, B2, 0, -1), hh = (C - E) / 2, at = (m: number, xs: number[]) => xs.map((x) => m - x), l5 = at((C + R) / 2, [10.2, 7.5, 4.8, 2.12, -0.54]), h3 = at((E + C) / 2, [-3.4, -6.08, -8.75]);
  face(low, -hl, hl, foot, 7.15, [row(l5, 0.9, 2.48, 2.78), row(l5, 0.95, 4.1, 5.36)], look, detail); face(high, -hh, hh, foot, 8.75, [row(h3, 0.85, 2.55, 2.85), row(h3, 0.95, 4.3, 5.6), row(h3, 0.8, 6.95, 7.95)], look, detail);
  corner(low, -hl + 0.28, 7.15); corner(high, -hh + 0.2, 8.75); corner(high, hh - 0.28, 8.75); kit.material = look.wall; facade(kit, C, BACK + 4.75, 1, 0).panel(-5.25, 5.25, 6.5, 8.75, 0);
  // where the high block stands back from the low range, and the inner side of the wall over the low roof on the west
  facade(kit, C, BACK - 0.25, 1, 0).panel(-0.25, 0.25, foot, 8.75, 0); facade(kit, C, BACK - 0.25, -1, 0).panel(-0.25, 0.25, foot, 7.15, 0);
  { const a = BACK + 10, m = (a - 23) / 2, l = (-23 - a) / 2, t = R - 0.4; facade(kit, t, m, -1, 0).panel(-l, l, 5.3, 7.15, 0); facade(kit, R - 0.2, -23, 0, 1).panel(-0.2, 0.2, 5, 7.15, 0); kit.material = look.tile; kit.quad(v3(t - 0.1, 7.15, a), v3(R + 0.2, 7.15, a), v3(R + 0.2, 7.15, -22.9), v3(t - 0.1, 7.15, -22.9), UP); }
  // the east side: seven windows to a floor, the last three closer together
  const mid = (B2 + F1) / 2, side = facade(kit, E, mid, -1, 0), hs = (F1 - B2) / 2, seven = [-35, -29.1, -23.3, -17.1, -11.2, -8.5, -5.9].map((z) => z - mid);
  face(side, -hs, hs, foot, 8.75, [row(seven, 0.95, 4, 5.5), row(seven, 0.85, 6.85, 8.05)], look, detail); corner(side, -hs + 0.28, 8.75);
  // before the block a narrow piece on two floors, whose dark end stands out beyond the side: drawn as a covered gallery, a guess
  const W = -13.6, F0 = -2.1, g = facade(kit, (W + C) / 2, F0, 0, 1), hg = (C - W) / 2, five = [-2, -1, 0, 1, 2].map((k) => k * 2.4);
  kit.material = look.wall; pierced(g, -hg, hg, foot, 7.6, [five.map((u) => hole(u, 1.7, 0.1, 2.9, 0.75)), five.map((u) => hole(u, 1.8, 4.2, 6.6, 0))], detail, { depth: 0.5, back: 'dark', reveal: 'white', trim: 'white', w: 0.14 }); string(g, -hg, hg, 7.25, detail, { h: 0.35, d: 0.14, m: 'white' });
  if (detail < 2) { kit.material = 'white'; g.block(-hg, hg, 4.05, 4.2, 0, 0.08); }
  kit.material = look.wall; facade(kit, W, (F1 + F0) / 2, -1, 0).panel(-1.05, 1.05, foot, 7.6, 0); facade(kit, (W + E) / 2, F1, 0, -1).panel(-1.3, 1.3, foot, 8.3, 0); if (detail < 2) { kit.material = 'white'; facade(kit, W, (F1 + F0) / 2, -1, 0).block(-1.05, 1.05, foot, 7.6, 0, 0.05); }
  kit.material = look.wall; facade(kit, (E + C) / 2, F1, 0, 1).panel(-hh, hh, 8.1, 8.75, 0); facade(kit, C, (F0 + F2) / 2, -1, 0).panel(-0.31, 0.31, foot, 7.6, 0);
  kit.material = look.tile; const q = (x: number, y: number, z: number) => v3(x, y, z); kit.quad(q(W - 0.35, 7.62, F0 + 0.4), q(C, 7.62, F0 + 0.4), q(C, 8.42, F1 - 0.15), q(W - 0.35, 8.42, F1 - 0.15), UP); if (detail < 2) for (const e of [-1, 1]) kit.quad(q(C, 7.62, F0 + 0.4), q(C, 8.42, F1 - 0.15), q(C, 7.9, F1 - 0.15), q(C, 7.1, F0 + 0.4), v3(e, 0, 0)); kit.quad(q(W - 0.35, 7.5, F0 + 0.4), q(C, 7.5, F0 + 0.4), q(C, 7.62, F0 + 0.4), q(W - 0.35, 7.62, F0 + 0.4), v3(0, 0, 1)); kit.quad(q(W - 0.35, 8.3, F1 - 0.15), q(E, 8.3, F1 - 0.15), q(E, 8.42, F1 - 0.15), q(W - 0.35, 8.42, F1 - 0.15), v3(0, 0, -1));
  // The projecting end of the gallery follows the underside of its lean-to.
  const outer = W - 0.35, front = F0 + 0.4, back = F1 - 0.15;
  const soffit = (z: number) => 7.5 + 0.8 * (front - z) / (front - back);
  kit.quad(q(outer, 7.5, front), q(outer, 8.3, back), q(outer, 8.42, back), q(outer, 7.62, front), v3(-1, 0, 0));
  kit.material = 'timber';
  kit.quad(q(outer, 7.5, front), q(C, 7.5, front), q(C, 8.3, back), q(outer, 8.3, back), v3(0, -1, 0));
  kit.material = look.wall;
  g.panel(-hg, hg, 7.6, soffit(F0), 0);
  kit.quad(q(W, 7.6, F0), q(W, 7.6, F1), q(W, soffit(F1), F1), q(W, soffit(F0), F0), v3(-1, 0, 0));
  // the west side, and the front range with the door and its stair: the front is a guess
  const west = facade(kit, R, (BACK - 23) / 2, 1, 0), hw = (-23 - BACK) / 2, rest = facade(kit, R + 0.8, (F2 - 13) / 2, 1, 0), hr = (F2 + 13) / 2, X = R + 0.8;
  face(west, -hw, hw, foot, 7.15, [row([-5.4, -1.8, 1.8, 5.4], 0.95, 4.1, 5.36)], look, detail); face(rest, -hr, hr, foot, 7.3, [row([-3.6, 0, 3.6], 1, 0.9, 2.2), row([-3.6, 0, 3.6], 1.05, 4, 5.8)], look, detail);
  const f = facade(kit, (C + X) / 2, F2, 0, 1), hf = (X - C) / 2, bays = [-5.6, -2.8, 2.8, 5.6], door = hole(0, 1.5, 3.05, 5.8, 0);
  face(f, -hf, hf, foot, 7.3, [row(bays, 1, 0.9, 2.2), [...row(bays, 1.15, 3.9, 5.8), door]], look, detail); corner(f, -hf + 0.28, 7.3); corner(f, hf - 0.28, 7.3);
  if (detail < 2) { const o = f.at(0, 0, 0); kit.material = 'stone'; f.block(-1.3, 1.3, foot, 3.05, 0, 1.6); if (!detail) { kit.material = 'door'; f.panel(-0.75, 0.75, 3.05, 5.8, -0.1); } kit.material = 'stone'; f.block(-1.3, 1.3, 3.05, 3.95, 1.4, 1.6); for (const s of [-1, 1]) flight(kit, o.x + s * 1.3, F2 + 0.8, s, 0, 3.05, 0.6, ground, detail); }
  // the roofs
  const t = { tile: look.tile, wall: look.wall };
  tiled(kit, [C - 2, BACK, R, BACK + 10], 7.15, 9.35, 'x', detail, { ...t, ends: ['open', 'hip'], over: 0.5 }); tiled(kit, [E, B2, C, F1], 8.75, 10.75, 'z', detail, { ...t, ends: ['hip', 'hip'], over: 0.45 });
  frontRoof(kit, [C - 3, -13, X, F2], 7.3, 10.1, 0.45, BAY.x + BAY.half, look, detail); tiled(kit, [6.5, BACK + 9, R, -12.5], 5.5, 6.9, 'z', detail, { ...t, ends: ['open', 'open'], over: 0.35 });
  if (detail < 2) { kit.material = look.tile; pyramid(kit, [8.3, -11.5, 9.5, -10.3], 8.35, 9.25, 0.12, detail); }
  kit.material = look.wall; facade(kit, (C + X) / 2, -13, 0, -1).panel(-hf, hf, foot, 7.3, 0); facade(kit, R, -18, 1, 0).panel(-5.2, 5.2, foot, 5.5, 0);
  // the court, which no picture shows: plain walls with a few windows
  { const n = (C + 6.5) / 2; face(facade(kit, n, BACK + 10, 0, 1), -4, 4, foot, 7.15, [row([-2, 2], 0.95, 4.1, 5.36)], look, detail); face(facade(kit, C, -21.35, 1, 0), -8.35, 8.35, foot, 8.75, [row([-5, 0, 5], 0.95, 4.1, 5.5)], look, detail); kit.material = look.wall; facade(kit, 6.5, -21.35, -1, 0).panel(-8.35, 8.35, foot, 5.5, 0); facade(kit, (C + X) / 2, BACK + 10, 0, 1).panel(-1, hf - 0.8, 5, 7.15, 0); }
  dormer(kit, look, detail); west_(kit, ground, look, detail); barn(kit, ground, look, detail);
};

/** The attic bay on the back wall of the front range, as the photograph of the 1860s has it: its axis and half its breadth; its other end meets the eaves of the high block. */
const BAY = { x: 2.4, z: -13.05, half: 3.54, spring: 8.3, rise: 1.57 };
/** The roof of the front range: a ridge along x, a hip at the end x1. On the back its eaves stop at `gap`, for from there to the high block the attic bay stands in their way. */
function frontRoof(kit: MeshKit, [x0, z0, x1, z1]: readonly [number, number, number, number], eaves: number, ridge: number, over: number, gap: number, look: Look, detail: Detail) {
  const m = (z0 + z1) / 2, half = (z1 - z0) / 2, low = eaves - over * (ridge - eaves) / half, r = x1 - half, X = x1 + over, B = z0 - over, F = z1 + over, T = 0.14;
  kit.material = look.tile;
  kit.quad(v3(x0, eaves, z0), v3(x1, eaves, z0), v3(r, ridge, m), v3(x0, ridge, m), v3(0, 1, -1)); kit.quad(v3(gap, low, B), v3(X, low, B), v3(x1, eaves, z0), v3(gap, eaves, z0), v3(0, 1, -1));
  { const zc = -4.2, yc = eaves + (z1 - zc) * (ridge - eaves) / half, C = x0 + 3; kit.quad(v3(C, low, F), v3(X, low, F), v3(r, ridge, m), v3(C, ridge, m), v3(0, 1, 1)); kit.quad(v3(x0, yc, zc), v3(C, yc, zc), v3(C, ridge, m), v3(x0, ridge, m), v3(0, 1, 1)); if (detail < 2) for (const e of [-1, 1]) kit.quad(v3(C, low, F), v3(C, yc, zc), v3(C, yc - 0.45, zc), v3(C, low - 0.14, F), v3(e, 0, 0)); }
  kit.tri(v3(X, low, B), v3(X, low, F), v3(r, ridge, m), v3(1, 1, 0));
  if (detail === 2) return;
  for (const [a, b, n] of [[v3(gap, low, B), v3(X, low, B), v3(0, 0, -1)], [v3(x0 + 3, low, F), v3(X, low, F), v3(0, 0, 1)], [v3(X, low, B), v3(X, low, F), v3(1, 0, 0)]] as const) kit.quad(a, b, b.clone().setY(low - T), a.clone().setY(low - T), n);
  if (!detail) kit.beam(v3(x0, ridge + 0.02, m), v3(r, ridge + 0.02, m), 0.32, 0.2, UP, [true, true]);
  kit.material = 'timber'; for (const [a, w, z] of [[gap, B, z0], [x0 + 3, F, z1]]) kit.quad(v3(a, low - T, w), v3(X, low - T, w), v3(X, low - T + 0.02, z), v3(a, low - T + 0.02, z), v3(0, -1, 0));
}
/**
 * The attic bay looks to the hill: a wide low arch that breaks the eaves, with small windows under it.
 *   KNOWN: the arch with its flat ends, the white pilaster at its east end, two windows. GUESSED: two more windows, by symmetry: there the roof of the low range hides the wall.
 */
function dormer(kit: MeshKit, look: Look, detail: Detail) {
  const { x, z, half: w, spring, rise } = BAY, f = facade(kit, x, z, 0, -1), y0 = 6.1, n = detail === 2 ? 4 : detail ? 6 : 14, wall = 7.3, slope = 2.8 / 5.75;
  const arc = Array.from({ length: n + 1 }, (_, i): [number, number] => { const u = -w + 2 * w * i / n; return [u, spring + rise * Math.cos(Math.PI * u / (2 * w))]; }), verge = (i: number, up: number, d: number) => f.at(arc[i][0] * 1.03, arc[i][1] + up, d);
  kit.material = look.wall; f.panel(-w, w + 0.38, y0, spring + 0.08, 0); for (let i = 0; i < n; i++) kit.quad(f.at(arc[i][0], spring, 0), f.at(arc[i + 1][0], spring, 0), f.at(arc[i + 1][0], arc[i + 1][1], 0), f.at(arc[i][0], arc[i][1], 0), f.out);
  // the cheeks, back to where the roof comes up to them
  for (const s of [-1, 1]) kit.tri(f.at(s * w, wall, 0), f.at(s * w, spring, 0), f.at(s * w, spring, -(spring - wall) / slope), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  kit.material = look.tile; for (let i = 0; i < n; i++) kit.quad(verge(i, 0.12, 0.3), verge(i + 1, 0.12, 0.3), verge(i + 1, 0.12, -5.6), verge(i, 0.12, -5.6), UP);
  if (detail === 2) return;
  for (let i = 0; i < n; i++) kit.quad(verge(i, -0.02, 0.3), verge(i + 1, -0.02, 0.3), verge(i + 1, 0.12, 0.3), verge(i, 0.12, 0.3), f.out);
  kit.material = 'timber'; for (let i = 0; i < n; i++) kit.quad(verge(i, -0.02, 0.3), verge(i + 1, -0.02, 0.3), verge(i + 1, -0.02, 0), verge(i, -0.02, 0), v3(0, -1, 0));
  kit.material = 'white'; f.block(-w - 0.12, -w + 0.13, y0, spring - 0.02, 0, 0.06);
  for (const u of [-2.5, -0.82, 0.82, 2.5]) { const o = hole(u, 0.82, 6.4, 7.47, 0); kit.material = 'white'; f.panel(u - 0.58, u + 0.58, 6.24, 7.63, 0.04); kit.material = 'glass'; f.fill(o, 0.06, 1); sash(f, o, detail, 0.08); }
}

/** The lower wing to the west with its barred window, a pavilion under a pointed roof where it meets the house, a stepped gable, a small outside stair. */
function west_(kit: MeshKit, ground: Ground, look: Look, detail: Detail) {
  const A = 11.9, B = 32.9, Z0 = -23, Z1 = -15, foot = footOf(ground, [A, Z0, B, Z1]), mid = (A + B) / 2, h = (B - A) / 2, b = facade(kit, mid, Z0, 0, -1), f = facade(kit, mid, Z1, 0, 1), barred = hole(mid - 27, 1.3, 2.2, 3.85, 0);
  face(b, -h, h, foot, 5.05, [[barred, hole(mid - 20.6, 1.1, 2.3, 4.2, 0)]], look, detail); face(f, -h, h, foot, 5.05, [row([-8, -4.6, -1.2, 2.2, 5.6, 8.6], 1.1, 1.6, 3.4)], look, detail); face(facade(kit, B, (Z0 + Z1) / 2, 1, 0), -4, 4, foot, 5.05, [row([-1.8, 1.8], 1, 1.8, 3.4)], look, detail);
  tiled(kit, [A, Z0, B, Z1], 5.05, 6.95, 'x', detail, { tile: look.tile, wall: look.wall, ends: ['open', 'gable'], over: 0.4 });
  if (!detail) { kit.material = 'iron'; for (let k = 1; k < 6; k++) b.panel(barred.u - 0.65 + k * 0.217 - 0.012, barred.u - 0.65 + k * 0.217 + 0.012, 2.2, 3.85, 0.02); kit.material = 'door'; b.panel(mid - 20.6 - 0.55, mid - 20.6 + 0.55, 2.3, 4.2, -0.12); }
  if (detail < 2) { kit.material = 'stone'; b.block(mid - 21.4, mid - 19.8, foot, 2.3, 0, 1.2); flight(kit, 21.4, Z0 - 0.6, 1, 0, 2.3, 0.55, ground, detail); }
  // the pavilion
  const p = [13.1, -21.6, 17.3, -17.2] as const; kit.material = 'white'; for (const [x, z, nx, nz, l] of [[p[0], -19.4, -1, 0, 2.2], [p[2], -19.4, 1, 0, 2.2], [15.2, p[1], 0, -1, 2.1], [15.2, p[3], 0, 1, 2.1]]) facade(kit, x, z, nx, nz).panel(-l, l, 5, 7.6, 0);
  kit.material = look.tile; pyramid(kit, p, 7.6, 10.2, 0.35, detail);
  if (detail === 2) return;
  kit.material = 'white'; const g = facade(kit, 16.9, Z0 - 0.02, 0, -1); for (const [u0, u1, y] of [[-1.3, 1.3, 5.9], [-0.7, 1.3, 6.7], [-0.1, 1.3, 7.4]]) g.block(u0, u1, 4.6, y, -0.5, 0.04); kit.box(16, Z0 + 0.3, 5, 8.45, 0.34, 0.3); kit.box(16, Z0 + 0.3, 8.45, 8.57, 0.42, 0.38);
}

/** The great barn on the east side: a wide hipped roof, low on its walls, open towards the river between square pillars. */
function barn(kit: MeshKit, ground: Ground, look: Look, detail: Detail) {
  const b = [-38, -25, -14.6, -12] as const, foot = footOf(ground, b), mx = (b[0] + b[2]) / 2, mz = (b[1] + b[3]) / 2, eaves = 2.7, end = facade(kit, b[0], mz, -1, 0);
  kit.material = 'limeWarm'; facade(kit, mx, b[1], 0, -1).panel(-11.7, 11.7, foot, eaves, 0); facade(kit, mx, b[3], 0, 1).panel(-11.7, 11.7, foot, eaves, 0); facade(kit, b[2], mz, 1, 0).panel(-6.5, 6.5, foot, eaves, 0);
  tiled(kit, b, eaves, 5.3, 'x', detail, { tile: look.tile, wall: 'limeWarm', ends: ['hip', 'hip'], over: 0.6 });
  if (detail === 2) { kit.material = 'dark'; end.panel(-6.5, 6.5, foot, eaves, 0); return; }
  kit.material = 'limeWarm'; for (let k = 0; k < 6; k++) { const u = -6.25 + k * 2.5; end.block(u - 0.25, u + 0.25, foot, eaves, -0.5, 0); kit.quad(end.at(u - 0.25, foot, -0.5), end.at(u + 0.25, foot, -0.5), end.at(u + 0.25, eaves, -0.5), end.at(u - 0.25, eaves, -0.5), end.out.clone().negate()); }
  for (const [z, s] of [[b[1], 1], [b[3], -1]]) facade(kit, b[0] + 3, z, 0, s).panel(-3, 3, foot, eaves, 0); // its side walls from within
  kit.material = 'dark'; end.panel(-6.5, 6.5, foot, eaves, -6); kit.material = 'earth'; flat(kit, [b[0], b[1], b[0] + 6, b[3]], 0.03);
}

/**
 * tearsDovecote: the round tower behind the house, looking up the hill. size: across, across, up to the tips of its merlons. On the photograph of the 1860s one counts its narrow flat merlons (some 24 round), the
 * band under them, ten small holes and a pointed opening more than three metres up: all are drawn where they stand there; so are breadth and height, which the laser survey gives too. Before 1730 a guess: the farm
 * had a dovecote in 1372 and was named after it, but no line tells its form.
 */
const tearsDovecote: Builder = (kit, it, ground, detail, year) => {
  const R = it.size[0] / 2, top = it.size[2], N = detail === 2 ? 8 : detail ? 12 : 36, foot = under(ground, [-R, -R, R, R]), old = year < 1730, wall = old ? 'limeGrey' : 'limeOld', rim = old ? top - 0.6 : top - 0.82;
  kit.material = wall; turned(kit, 0, 0, old || detail === 2 ? [[R, foot], [R, rim]] : [[R, foot], [R, rim], [R - 0.28, rim], [R - 0.28, rim - 0.9], [0, rim - 0.9]], N); // (open at the top: a turned shape that ends off its axis is closed with a lid, which hid the roof)
  const face = (a: number, d = 0) => { const t = a * Math.PI / 180; return facade(kit, Math.sin(t) * (R + d), Math.cos(t) * (R + d), Math.sin(t), Math.cos(t)); }, door = face(old ? 0 : -10.8, -0.02), o = old ? hole(0, 0.95, 0.15, 2.1, 0.5) : hole(0, 0.82, 3.2, 4.45, 0.62);
  if (detail < 2) {
    kit.material = 'dark'; door.fill(o, 0.07, detail ? 3 : 8);
    if (!detail) { kit.material = 'stoneOld'; if (!old) door.block(-0.5, 0.5, 3.08, 3.2, 0, 0.12); kit.material = 'dark'; for (const [a, y] of [[-57, 4.55], [-33, 4.5], [9, 4.6], [19, 4.55], [47, 4.45], [-63, 3.5], [-39, 3.45], [18, 3.4], [32, 3.35], [47, 3.4], [100, 4.5], [150, 4.5], [205, 4.5], [255, 4.5]]) face(a, -0.01).panel(-0.1, 0.1, y - 0.12, y + 0.12, 0.03); }
  }
  if (old) { kit.material = 'timber'; turned(kit, 0, 0, [[R, rim - 0.12], [R + 0.35, rim - 0.2], [R + 0.35, rim - 0.12]], N); kit.material = 'tileOld'; turned(kit, 0, 0, [[R + 0.35, rim - 0.12], [1.1, rim + 1.7]], N); kit.material = 'stoneDark'; turned(kit, 0, 0, [[1.1, rim + 1.66], [0.8, rim + 1.35]], N); return; }
  const n = 24, T = 0.28, r = R - T;
  if (!detail) { kit.material = 'stoneOld'; turned(kit, 0, 0, [[R, rim - 0.2], [R + 0.09, rim - 0.15], [R + 0.09, rim - 0.04], [R - 0.02, rim - 0.01], [R - 0.06, rim - 1], [0, rim - 1]], N); }
  kit.material = wall;
  if (detail === 2) turned(kit, 0, 0, [[R, rim], [R, rim + 0.5]], N);
  else {
    for (let k = 0; k < n; k++) { const f = face((k + 0.5) * 360 / n), w = 0.24; f.block(-w, w, rim - 0.02, top, -T, 0); kit.quad(f.at(-w, rim, -T), f.at(w, rim, -T), f.at(w, top, -T), f.at(-w, top, -T), f.out.clone().negate()); }
  }
  // inside the crown a low roof of tiles: today its tip stands over the merlons (laser survey); on the photograph none is seen through them, so it lay lower
  kit.material = year > 1880 ? 'tile' : 'tileOld'; turned(kit, 0, 0, year > 1880 ? [[r + 0.02, rim - 0.45], [0, top + 0.75]] : [[r + 0.02, rim - 0.8], [0, rim]], detail === 2 ? 6 : 12);
};

/**
 * dovecoteFarm: the farm of the canons of Santa Cruz, a guess after the lease of 1372: a stone tower and against it a room of stone and lime under tiles, which the tenant had to build within two years;
 * from 1633 also a storeyed house over stores. No picture, no measure and no exact place are known: it is set where the oldest part of the later house stands.
 */
const dovecoteFarm: Builder = (kit, it, ground, detail, year) => {
  const [w, d] = it.size, H = w / 2, late = year >= 1633, T = 6.2, x0 = -H, x1 = H - T, foot = footOf(ground, [-H, -d, H, 0]), stone = 'limeWarm';
  const box = (a: number, b: number, z0: number, z1: number, eaves: number, wall: string, rows: Partial<Record<'f' | 'b' | 'l' | 'r', Hole[][]>>) => { for (const [n, x, z, nx, nz, h] of [['f', (a + b) / 2, z1, 0, 1, (b - a) / 2], ['r', b, (z0 + z1) / 2, 1, 0, (z1 - z0) / 2], ['b', (a + b) / 2, z0, 0, -1, (b - a) / 2], ['l', a, (z0 + z1) / 2, -1, 0, (z1 - z0) / 2]] as const) { const f = facade(kit, x, z, nx, nz); kit.material = wall; pierced(f, -h, h, foot, eaves, rows[n] ?? [], detail, { depth: 0.35, back: 'dark', reveal: 'stoneOld', trim: 'stoneOld', w: 0.14 }); } };
  // the tower: rubble, slits, a room at the top with small windows, a roof of tiles
  box(x1, H, -T, 0, 8.6, 'rough', { f: [[hole(0, 1.1, 0.1, 2.3)], [hole(0.4, 0.7, 6.2, 7.4)]], r: [[hole(0, 0.22, 3, 4, 0)], [hole(0, 0.7, 6.2, 7.4)]], b: [[hole(0, 0.22, 3, 4, 0)]] });
  tiled(kit, [x1, -T, H, 0], 8.6, 10.4, 'x', detail, { tile: 'tileOld', wall: 'rough', ends: ['hip', 'hip'] });
  const up = late ? 5.6 : 3.1, n = Math.max(2, Math.round((x1 - x0) / 3.4)), us = Array.from({ length: n }, (_, k) => -(x1 - x0) / 2 + (k + 0.5) * (x1 - x0) / n);
  box(x0, x1, -d, -0.4, up, stone, late ? { f: [[hole(us[0], 1.3, 0.1, 2.2)], us.map((u, i) => i === 1 ? hole(u, 1.1, 2.9, 5, 0) : hole(u, 0.85, 3.5, 4.8, 0))], b: [[], us.map((u) => hole(u, 0.8, 3.5, 4.7, 0))], l: [[], [hole(0, 0.8, 3.5, 4.7, 0)]] } : { f: [us.map((u, i) => i === 1 ? hole(u, 1.15, 0.1, 2.2) : hole(u, 0.6, 1.4, 2.3, 0))], b: [[hole(0, 0.5, 1.5, 2.2, 0)]] });
  tiled(kit, [x0, -d, x1 + 0.05, -0.4], up, up + 2, 'x', detail, { tile: 'tileOld', wall: stone, ends: ['gable', 'open'] });
  if (detail === 2) return;
  const f = facade(kit, (x0 + x1) / 2, -0.4, 0, 1); kit.material = 'stoneOld'; if (late) { f.block(us[1] - 0.9, us[1] + 0.9, foot, 2.9, 0, 1.3); flight(kit, (x0 + x1) / 2 + us[1] + 0.9, 0.25, 1, 0, 2.9, 0.6, ground, detail); } else steps(f, us[1], 0.7, 0.08, ground, detail, { landing: 0.5, spread: false });
  if (!detail) stack(kit, x0 + 2, -d + 1.5, up + 0.6, up + 2.9, 1);
};

export const LAGRIMAS_OLD: Record<string, Builder> = { tearsOldHouse, tearsDovecote, dovecoteFarm };
