// The ranges on both sides of the New Cathedral: the canons' houses with the sacristy to the west, the cloister to the east. Local metres, x to the right
// from the square, z towards it. Heights: laser survey of 2024; before the works of about 1920 off photographs of 1870-1912 against the front of the church.
// Plans: G. Elsden 1772 (coimbra-326, -327), R. Lobo figs. 73-74. Dossier: dossiers/se-nova-ranges.md.
import { reception, SACRISTY_YARD, sacristy } from './altaCourts.ts';
import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import type { Builder } from '../build.ts';
import { courtFaces, facade, finial, footOf, front, ledge, v3, window, type Box, type Detail, type Facade, type MeshKit, type Row, type Skin } from './modernParts.ts';

const SKIN: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/** Low in 1912 at the latest view of it, high on a photograph of 1930 (alta-82). */
export const RAISED = 1920;
/** The roof of the sacristy itself was lifted and made anew in 1986-88 (SIPA 2809). */
export const HALL_LIFTED = 1987;
export const heights = (year: number) => ({ eaves: year < RAISED ? 12.2 : 14.4, ridge: year < RAISED ? 14.5 : 16.9, hall: year < RAISED ? 15.9 : year < HALL_LIFTED ? 17 : 18.3 });
/** The sacristy hall behind the court. */
export const HALL: Box = [-3.3, -47.3, 11.7, -29.7];

export const sacristyRange: Builder = (kit, it, ground, detail, year) => {
  const X = it.size[0] / 2, D = it.size[1], T = detail === 2, late = year >= RAISED, { eaves: E, ridge: R, hall: H } = heights(year);
  const [cl, ct, cr, cb] = sacristy, W = -7.4, F = -6.8, O = 0.4, foot = footOf(ground, [-X, -D, X, 0]), p = v3;
  const cellar = [window(-7.6, 1.28, 0.43, { bars: [2, 2] }), window(-3.65, 2, 0.55, { bars: [2, 3] })];
  const rows: Row[] = late
    ? [window(0.3, 1.7, 0.6, { bars: [2, 3] }), window(3.6, 2.4, 0.62, { bars: [2, 3] }), window(8.4, 3.2, 0.68, { bars: [2, 4], head: 'ledge' }), ...(detail ? [] : [window(13.1, 0.45, 0.24, { bars: [1, 1], frame: 0.05, minor: true })])]
    : [window(3.9, 1.5, 0.64, { bars: [3, 3] }), window(9.3, 1.6, 0.64, { bars: [3, 3] })];
  const o = { step: 4.7, cellar: false as const, land: ground, far: 3 };
  const f = facade(kit, 0, 0, 0, 1), l = facade(kit, -X, -D / 2, -1, 0);
  front(f, -X, X, foot, E - 0.2 + 0.17, rows, SKIN, detail, { ...o, n: 5, far: 2 });
  front(l, -D / 2, D / 2, foot, E + 0.17, [...cellar, ...rows], SKIN, detail, o);
  kit.material = 'stone'; if (!T) { ledge(f, -X, X, E - 0.55, E - 0.2, 0.25, detail); ledge(l, -D / 2, D / 2, E - 0.35, E, 0.25, detail); }
  // the court and what stands round it
  const inner: Row[] = [window(1.4, 1.9, 0.5, { bars: [2, 3] }), window(5.9, 1.7, 0.5, { bars: [2, 3] })];
  const upper: Row[] = late ? [...inner, window(9.6, 2.2, 0.5, { bars: [2, 3] })] : inner, low = 11.4, east = late ? 12.6 : 11.4, wy = E + 0.45, fy = E + 0.7;
  kit.material = 'paving'; kit.quad(p(cl, SACRISTY_YARD, ct), p(cr, SACRISTY_YARD, ct), p(cr, SACRISTY_YARD, cb), p(cl, SACRISTY_YARD, cb), UP);
  courtFaces(kit, sacristy).forEach(({ f: g, half }, i) => front(g, -half, half, SACRISTY_YARD - 0.5, [low, east, fy, wy][i] + (i > 1 ? 0.17 : 0), T ? [] : i === 0 || i === 1 ? inner : upper, SKIN, detail, { step: 4.2, cellar: false }));
  // flat: over the passage behind the court and along the church
  kit.material = 'stoneDark'; kit.quad(p(cl, low, HALL[3]), p(X, low, HALL[3]), p(X, low, ct), p(cl, low, ct), UP); kit.quad(p(cr, east, ct), p(X, east, ct), p(X, east, cb), p(cr, east, cb), UP);
  kit.material = 'white'; if (east > low) facade(kit, 0, ct, 0, -1).panel(-X, -cr, low, east, 0);
  facade(kit, X, -D / 2, 1, 0).panel(-D / 2, D / 2, -1, low, 0);
  facade(kit, cl, 0, 1, 0).panel(-ct, -HALL[3], low, wy, 0); facade(kit, 0, cb, 0, -1).panel(-X, -cr, east, fy, 0);
  // the hall: a gable to either end, its west wall over the roof of the long wing
  const [hx, hz, hX, hZ] = HALL, r = 0.9, s = 0.42, hw = H - (r - hx) * s, he = H - (hX - r) * s;
  for (const [z, q, y] of [[hZ, 1, low], [hz, -1, 8]] as const) { kit.material = 'white'; kit.fan([p(hx, y, z), p(hX, y, z), p(hX, he, z), p(r, H, z), p(hx, hw, z)], p(0, 0, q)); if (detail === 0 && q > 0) { const g = facade(kit, 0, z, 0, 1); kit.material = 'stone'; g.panel(r - 1, r + 1, low + 1, low + 2.7, 0.04); kit.material = 'glass'; g.panel(r - 0.8, r + 0.8, low + 1.2, low + 2.5, 0.07); } }
  kit.material = 'white'; facade(kit, hx, (hz + hZ) / 2, -1, 0).panel(-(hZ - hz) / 2, (hZ - hz) / 2, low, hw, 0); facade(kit, hX, (hz + hZ) / 2, 1, 0).panel(-(hZ - hz) / 2, (hZ - hz) / 2, low, he, 0);
  kit.material = 'tile'; const e = 0.3;
  kit.quad(p(hx - e, hw - e * s, hz - e), p(hx - e, hw - e * s, hZ + e), p(r, H + 0.02, hZ + e), p(r, H + 0.02, hz - e), UP); kit.quad(p(hX, he, hz - e), p(hX, he, hZ + e), p(r, H + 0.02, hZ + e), p(r, H + 0.02, hz - e), UP);
  // behind it a low strip, then the range that joins the old college
  const nz = -51.6, ny = E - 0.8; kit.material = 'stoneDark'; kit.quad(p(hx, 8, nz), p(X, 8, nz), p(X, 8, hz), p(hx, 8, hz), UP);
  kit.material = 'white'; facade(kit, 0, nz, 0, 1).panel(hx, X, 7.9, ny + 0.05, 0); facade(kit, hx, (nz + hz) / 2, 1, 0).panel(-(hz - nz) / 2, (hz - nz) / 2, 7.9, wy, 0); facade(kit, X, (nz + hz) / 2, -1, 0).panel(-(hz - nz) / 2, (hz - nz) / 2, 7.9, ny + 0.9, 0); facade(kit, X, (hz - D) / 2, 1, 0).panel(-(D + hz) / 2, (D + hz) / 2, low - 3.5, ny + 0.9, 0);
  facade(kit, 0, -D, 0, -1).panel(-X, X, foot, ny + 0.9, 0);
  kit.material = 'tile'; kit.quad(p(hx, ny, nz + 0.3), p(X, ny, nz + 0.3), p(X, ny + 0.9, -D), p(hx, ny + 0.9, -D), UP);
  // the roof of the long wing and of the front, one ridge turning the corner
  const wi = cl + O, wyo = wy - 0.05, fi = cb - O;
  kit.quad(p(-X - O, E, O), p(W, R, F), p(W, R, -D), p(-X - O, E, -D), UP);
  kit.quad(p(W, R, F), p(wi, wyo, fi), p(wi, wyo, -D), p(W, R, -D), UP);
  kit.quad(p(-X - O, E, O), p(X, E - 0.2, O), p(X, R, F), p(W, R, F), UP);
  kit.quad(p(W, R, F), p(X, R, F), p(X, fy - 0.05, fi), p(wi, wyo, fi), UP);
  kit.material = 'white'; kit.fan([p(X, low, 0), p(X, E - 0.2, 0), p(X, R, F), p(X, fy, cb), p(X, low, cb)], p(1, 0, 0));
  const back = [p(-X, ny + 0.9, -D), p(-X, E, -D), p(W, R, -D), p(hx, wy, -D), p(hx, ny + 0.9, -D)]; kit.fan(back, p(0, 0, -1));
  if (!detail) { kit.material = 'stone'; kit.quad(p(-X - O, E - 0.02, -D), p(-X, E - 0.02, -D), p(-X, E - 0.02, 0), p(-X - O, E - 0.02, O), DOWN); kit.quad(p(-X - O, E - 0.02, O), p(X, E - 0.22, O), p(X, E - 0.22, 0), p(-X, E - 0.02, 0), DOWN); }
};

/** The balustrade over the front of the cloister and of the museum: on Elsden's drawing of 1773 and on every photograph; its urns only after the repairs of about 1930. */
export function balustrade(f: Facade, u0: number, u1: number, y: number, detail: Detail, urns: boolean, ends: readonly number[] = []) {
  const { kit } = f; kit.material = 'stone';
  if (detail === 2) { f.panel(u0, u1, y, y + 1.2, 0.05); const g = facade(kit, f.at(0, 0, -0.2).x, f.at(0, 0, -0.2).z, -f.out.x, -f.out.z); g.panel(-u1, -u0, y, y + 1.2, 0); return; }
  f.block(u0, u1, y, y + 0.25, -0.2, 0.12); f.block(u0, u1, y + 0.98, y + 1.2, -0.2, 0.1); const g = facade(kit, f.at(0, 0, -0.2).x, f.at(0, 0, -0.2).z, -f.out.x, -f.out.z); g.panel(-u1, -u0, y, y + 0.25, 0); g.panel(-u1, -u0, y + 0.98, y + 1.2, 0);
  const n = Math.max(1, Math.round((u1 - u0) / 3.95));
  for (let i = 0; i <= n; i++) {
    const u = u0 + (u1 - u0) * i / n, a = Math.max(u0, u - 0.3), b = Math.min(u1, u + 0.3), q = f.at((a + b) / 2, 0, -0.04); f.block(a, b, y, y + 1.27, -0.24, 0.16); g.panel(-b, -a, y, y + 1.27, 0.04);
    if (urns && i && i < n) finial(kit, q.x, q.z, y + 1.27, 0.95, detail, true);
    if (i < n) { const c = b + 0.02, d = u0 + (u1 - u0) * (i + 1) / n - 0.32, k = detail ? 0 : Math.round((d - c) / 0.4); if (detail) { f.panel(c, d, y + 0.25, y + 0.98, -0.04); g.panel(-d, -c, y + 0.25, y + 0.98, -0.1); } for (let j = 0; j < k; j++) { const v = c + (d - c) * (j + 0.5) / k; f.panel(v - 0.08, v + 0.08, y + 0.25, y + 0.98, -0.02); g.panel(-v - 0.08, -v + 0.08, y + 0.25, y + 0.98, -0.1); } }
  }
  if (urns) for (const u of ends) { const q = f.at(u, 0, -0.05); finial(kit, q.x, q.z, y + 1.27, 4, detail); }
}

/** Over the cloister from 1777: a ridge behind the balustrade, single slopes down to the court on all sides, a higher range behind and the stair hall. */
export function cloisterRoofs(kit: MeshKit, detail: Detail, year: number, front0: number, inner: number) {
  const p = v3, [a, b, c, d] = reception, l = -13.7, r = 21.45, e = 0.4, zs = d - e, zn = b + e, xw = a + e, xe = c - e, zr = -4.6, R = 16.4, nz = -43.8, ny = 12.4, w = 12.4, q = 15.5;
  const back = (y: number) => zs + (y - inner) / (R - inner) * (zr - zs), xn = xe + (ny - inner) / (q - inner) * (r - xe), nw = zn + (w - inner) / (ny - inner) * (nz - zn);
  kit.material = 'tile';
  kit.quad(p(l, front0 + 0.5, -0.2), p(r, front0 + 0.5, -0.2), p(r, R, zr), p(l, R, zr), UP);
  kit.fan([p(l, R, zr), p(r, R, zr), p(r, q, back(q)), p(xe, inner, zs), p(xw, inner, zs), p(l, w, back(w))], UP);
  kit.quad(p(l, w, back(w)), p(xw, inner, zs), p(xw, inner, zn), p(l, w, nw), UP);
  kit.fan([p(r, q, back(q)), p(xe, inner, zs), p(xe, inner, zn), p(xn, ny, nz), p(r, q, nz)], UP);
  kit.fan([p(xw, inner, zn), p(xe, inner, zn), p(xn, ny, nz), p(l, ny, nz), p(l, w, nw)], UP);
  kit.material = 'white';
  kit.quad(p(l, front0, -0.2), p(r, front0, -0.2), p(r, front0 + 0.5, -0.2), p(l, front0 + 0.5, -0.2), p(0, 0, 1));
  for (const [x, y] of [[l, w], [r, q]] as const) kit.fan([p(x, front0 - 0.5, 0), p(x, front0 + 0.5, -0.2), p(x, R, zr), p(x, y, back(y)), p(x, front0 - 0.5, back(y))], p(Math.sign(x), 0, 0));
  facade(kit, l, 0, -1, 0).panel(-53.15, back(w), -4.5, w, 0);
  // the range behind
  const box: Box = [l, -51.4, r, nz], E = 15.7;
  for (const [f, u0, u1] of [[facade(kit, 0, nz, 0, 1), l, r], [facade(kit, 0, box[1], 0, -1), -r, -l], [facade(kit, l, 0, -1, 0), 43.8, 51.4], [facade(kit, r, 0, 1, 0), 43.8, 51.4]] as const) { kit.material = 'white'; const [s, t] = f.out.x > 0 ? [u0, u1] : f.out.x < 0 ? [-u1, -u0] : [u0, u1]; f.panel(s, t, 11, E + 0.17, 0); if (f.out.z > 0 && detail < 2) front(f, l + 2, xn - 1, 12.7, E, [window(13.2, 1.3, 0.45, { bars: [2, 2] })], SKIN, detail, { step: 4, cellar: false }); }
  kit.material = 'tile'; steepRoof(kit, l - 0.2, box[1] - 0.35, r + 0.2, nz + 0.35, E, 17.2, 'x', [3, 3]);
  kit.material = 'stoneDark'; kit.quad(p(l, 11.4, -53.15), p(r, 11.4, -53.15), p(r, 11.4, box[1]), p(l, 11.4, box[1]), UP);
  // the great stair and the theatre of anatomy: round-headed lights under a hipped roof (air view, coimbra-96)
  const s: Box = [5.6, -61.6, 17.6, -49.3], top = 19.5, sx = (s[0] + s[2]) / 2, sz = (s[1] + s[3]) / 2, hx = (s[2] - s[0]) / 2, hz = (s[3] - s[1]) / 2;
  for (const [f, h] of [[facade(kit, sx, s[3], 0, 1), hx], [facade(kit, sx, s[1], 0, -1), hx], [facade(kit, s[0], sz, -1, 0), hz], [facade(kit, s[2], sz, 1, 0), hz]] as const) { front(f, -h, h, 10.5, top + 0.15, [{ y: 16.9, t: 18.1, w: 0.62, rise: 0.62, bars: [2, 3] }], SKIN, detail, { n: 4, cellar: false, far: 2 }); if (!detail) { kit.material = 'stone'; f.block(-h, h, top - 0.3, top, 0, 0.22); } }
  kit.material = 'tile'; steepRoof(kit, s[0] - e, s[1] - e, s[2] + e, s[3] + e, top, 22, 'x', [5, 5]);
}
