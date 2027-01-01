// Palácio da Justiça, Rua da Sofia: the count of Ameal's palace of 1895 round the cloister of São Tomás, with the front of 1928-34 before it.
// Local metres, x to the right from the street, z towards it; heights are over the sea, off the laser survey of 2024. Faces: the drawings 1:100
// gaps1-228 to -232, the back off a photograph of 1940 (gaps1-125). Dossier: dossiers/law-courts.md.
import type { Builder } from '../build.ts';
import { arcade, courtFaces, facade, ledge, pilaster, rail, rim, round, shaped, v3, type Box, type Detail, type Facade, type MeshKit } from './modernParts.ts';

/** The floor of the porch over the sea. */
export const FLOOR = 22.4;
export const FRONT: Box = [-33.2, -10.9, 31.6, -1];
export const BACK: Box = [-25.3, -48.1, 22.3, -10.9];
/** The court between the arches, and between the walls over them. */
export const COURT: Box = [-9.1, -32.9, 7.4, -15.9], UPPER: Box = [-10.1, -33.9, 8.4, -14.9], INNER: Box = [-13.6, -36.9, 12.1, -11.2];
/** The raised walk behind a balustrade, and the railing round the plot. */
export const WALK = { x: -29.2, z: -52.2, end: 24, top: 22.25 }, FENCE = { x: -33, z: -60.1, end: 30, top: 22.25, gate: [3, 13] as const };
/** The figure of the Law was put in the middle of the south side (SIPA 16282). */
export const NICHE = 1962;

const UP = v3(0, 1, 0), H = (y: number) => y - FLOOR;
type Head = 'gable' | 'round' | 'ledge';
type Lights = { us: readonly number[]; y: number; t: number; w: number; rise?: number; heads?: readonly (Head | undefined)[]; back?: string; frame?: number; /** balusters under the sill */ under?: boolean; /** a stone balcony */ balcony?: readonly number[]; bars?: readonly [number, number]; minor?: boolean };

/** A stretch of wall with openings at measured places, rows from the bottom up. */
function stretch(f: Facade, u0: number, u1: number, y0: number, y1: number, rows: readonly Lights[], wall: string, detail: Detail) {
  const { kit, panel } = f;
  kit.material = wall;
  if (detail) panel(u0, u1, H(y0), H(y1), 0);
  if (detail === 2) {
    for (const r of rows.filter((r) => !r.minor).slice(-2)) { kit.material = r.back ?? 'glass'; const n = Math.ceil(r.us.length / 4), us = [...r.us].sort((a, b) => a - b); for (let i = 0; i < n; i++) { const a = us[Math.floor(i * us.length / n)], b = us[Math.floor((i + 1) * us.length / n) - 1], w = Math.min(r.w * 2, u1 - (a + b) / 2, (a + b) / 2 - u0); panel((a + b) / 2 - w, (a + b) / 2 + w, H(r.y + 0.2), H(r.t), 0.12); } }
    return;
  }
  let y = y0;
  for (const [i, r] of rows.entries()) {
    const top = r.t + (r.rise ?? 0), next = rows[i + 1], end = next ? (top + next.y) / 2 : y1, fw = r.frame ?? 0.22, holes = [...r.us].sort((a, b) => a - b).map((u) => ({ u, half: r.w, y0: H(r.y), spring: H(r.t), rise: r.rise ?? 0 })), back = r.back ?? 'glass';
    if (detail === 0) { kit.material = wall; if (r.y > y) panel(u0, u1, H(y), H(r.y), 0); f.wall(u0, u1, H(r.y), H(end), holes, !r.rise ? 1 : r.frame === 0 ? 4 : 8, { depth: 0.3, reveal: 'stone', back }); y = end; }
    for (const [k, u] of r.us.entries()) {
      const a = u - r.w, b = u + r.w, head = r.heads?.[k];
      kit.material = 'stone';
      if (detail === 1) { if (fw && !r.rise) panel(a - fw, b + fw, H(r.y) - fw, H(top) + fw, 0.05); kit.material = back; f.fill(holes[[...r.us].sort((p, q) => p - q).indexOf(u)], 0.1, 3); }
      else {
        if (fw && !r.rise) { panel(a - fw, a, H(r.y), H(r.t), 0.05); panel(b, b + fw, H(r.y), H(r.t), 0.05); panel(a - fw, b + fw, H(r.t), H(r.t) + fw, 0.05); if (!r.under) f.block(a - fw - 0.06, b + fw + 0.06, H(r.y) - 0.18, H(r.y), 0, 0.14); }
        if (fw && r.rise) f.surround(holes[[...r.us].sort((p, q) => p - q).indexOf(u)], fw, 0.06, 8);
        if (back === 'glass') { kit.material = 'white'; const [m, n] = r.bars ?? [2, 3], t = H(r.t), s = H(r.y); for (let q = 1; q < m; q++) { const x = a + (b - a) * q / m; panel(x - 0.045, x + 0.045, s, t + (r.rise ? r.rise * 0.98 : 0), -0.27); } for (let q = 1; q < n; q++) panel(a, b, s + (t - s) * q / n - 0.035, s + (t - s) * q / n + 0.035, -0.27); }
      }
      kit.material = 'stone';
      const s = H(top) + fw;
      if (head && detail === 0) for (const q of [-1, 1]) f.block(u + q * (r.w + fw + 0.12) - 0.1, u + q * (r.w + fw + 0.12) + 0.1, s - 0.55, s + 0.12, 0, 0.24, false);
      if (head) f.block(a - fw - 0.24, b + fw + 0.24, s + 0.12, s + 0.3, 0, 0.36);
      if (head === 'gable') shaped(f, u, [[r.w + fw + 0.24, s + 0.3], [0, s + 0.95]], 0, 0.3);
      if (head === 'round') shaped(f, u, round(r.w + fw + 0.24, s + 0.3, 0.6, detail ? 2 : 4), 0, 0.3);
      if (r.under && detail === 0) { kit.material = 'stoneDark'; panel(a - 0.2, b + 0.2, H(r.y) - 0.75, H(r.y) - 0.1, 0.02); kit.material = 'stone'; for (let q = 0; q < 7; q++) { const x = a - 0.1 + (b - a + 0.2) * q / 6; panel(x - 0.07, x + 0.07, H(r.y) - 0.75, H(r.y) - 0.1, 0.09); } }
      if (r.balcony?.includes(k)) { f.block(u - r.w - 0.5, u + r.w + 0.5, H(r.y) - 0.3, H(r.y) - 0.05, 0, 0.8); if (!detail) for (const q of [-1, 1]) { f.block(u + q * (r.w + 0.15) - 0.14, u + q * (r.w + 0.15) + 0.14, H(r.y) - 0.95, H(r.y) - 0.3, 0, 0.45); kit.quad(f.at(u + q * (r.w + 0.42), H(r.y), 0), f.at(u + q * (r.w + 0.42), H(r.y), 0.75), f.at(u + q * (r.w + 0.42), H(r.y) + 0.85, 0.75), f.at(u + q * (r.w + 0.42), H(r.y) + 0.85, 0), f.at(q, 0, 0).sub(f.at(0, 0, 0))); kit.quad(f.at(u + q * (r.w + 0.34), H(r.y), 0), f.at(u + q * (r.w + 0.34), H(r.y), 0.62), f.at(u + q * (r.w + 0.34), H(r.y) + 0.85, 0.62), f.at(u + q * (r.w + 0.34), H(r.y) + 0.85, 0), f.at(-q, 0, 0).sub(f.at(0, 0, 0))); kit.quad(f.at(u + q * (r.w + 0.34), H(r.y) + 0.85, 0), f.at(u + q * (r.w + 0.42), H(r.y) + 0.85, 0), f.at(u + q * (r.w + 0.42), H(r.y) + 0.85, 0.68), f.at(u + q * (r.w + 0.34), H(r.y) + 0.85, 0.68), UP); } bars(f, u - r.w - 0.45, u + r.w + 0.45, H(r.y) - 0.05, 0.92, 'stone', 0.4, 0.09, 0.06, detail, 0.68); }
    }
  }
  if (detail === 0 && y1 > y) { kit.material = wall; panel(u0, u1, H(y), H(y1), 0); }
}
/** A cornice in two steps. */
function cornice(f: Facade, u0: number, u1: number, y0: number, y1: number, d: number, detail: Detail, matter = 'stone') {
  f.kit.material = matter;
  if (detail === 2) { if (y1 > 35) ledge(f, u0, u1, H(y0), H(y1), d * 0.7, detail); return; }
  const m = y0 + (y1 - y0) * 0.5;
  if (!detail) ledge(f, u0, u1, H(y0), H(m), d * 0.4, detail);
  ledge(f, u0, u1, H(detail ? y0 : m), H(y1), d, detail);
}
/** The wall over the eaves: its back and its top. */
function parapet(f: Facade, u0: number, u1: number, y0: number, y1: number) {
  const { kit, at } = f, t = 0.35;
  kit.material = 'stone';
  kit.quad(at(u0, H(y0), -t), at(u1, H(y0), -t), at(u1, H(y1), -t), at(u0, H(y1), -t), f.out.clone().negate());
  kit.quad(at(u0, H(y1), -t), at(u1, H(y1), -t), at(u1, H(y1), 0), at(u0, H(y1), 0), UP);
}
/** The two raking mouldings of a gable. */
function rakes(f: Facade, half: number, y0: number, y1: number, h: number, d0: number, d1: number) {
  const { kit, at } = f;
  for (const s of [-1, 1]) {
    const [a, b, c, e] = [[s * half, y0], [0, y1], [0, y1 - h], [s * (half - h * half / (y1 - y0)), y0]].map(([u, y]) => [u, H(y)] as const);
    kit.quad(at(...a, d1), at(...b, d1), at(...c, d1), at(...e, d1), f.out);
    kit.quad(at(...a, d0), at(...b, d0), at(...b, d1), at(...a, d1), v3(0, 1, 0).add(at(s * 0.4, 0, 0).sub(at(0, 0, 0))));
    kit.quad(at(...a, d0), at(...b, d0), at(...c, d0), at(...e, d0), f.out.clone().negate());
    kit.quad(at(...e, 0), at(...c, 0), at(...c, d1), at(...e, d1), v3(0, -1, 0));
  }
}
/** A round moulding over a flat base, `w` wide, standing `d` out. */
function arch(f: Facade, u: number, half: number, rise: number, w: number, y: number, d: number, n = 10) {
  const { kit, at } = f, q = (k: number, a: number, b: number, z: number) => at(u - Math.cos(Math.PI * k / n) * a, y + Math.sin(Math.PI * k / n) * b, z);
  for (let k = 0; k < n; k++) {
    const m = Math.PI * (k + 0.5) / n, away = at(-Math.cos(m), 0, 0).sub(at(0, 0, 0)).add(v3(0, Math.sin(m), 0));
    kit.quad(q(k, half, rise, d), q(k + 1, half, rise, d), q(k + 1, half - w * 1.6, rise - w, d), q(k, half - w * 1.6, rise - w, d), f.out);
    kit.quad(q(k, half, rise, 0), q(k + 1, half, rise, 0), q(k + 1, half, rise, d), q(k, half, rise, d), away);
    kit.quad(q(k, half - w * 1.6, rise - w, 0), q(k + 1, half - w * 1.6, rise - w, 0), q(k + 1, half - w * 1.6, rise - w, d), q(k, half - w * 1.6, rise - w, d), away.clone().negate());
  }
}
/** A long rail seen from both sides, with fewer bars than `rail`. */
function bars(f: Facade, u0: number, u1: number, y: number, h: number, matter: string, step: number, w: number, t: number, detail: Detail, at0 = 0) {
  if (detail && matter !== 'stone') { rail(f, u0, u1, y, h, at0, matter, detail, false); return; }
  const { kit, out } = f, at = (u: number, y: number, d: number) => f.at(u, y, d + at0), panel = (a: number, b: number, c: number, e: number, d: number) => f.panel(a, b, c, e, d + at0), back = out.clone().negate(), both = (a: number, b: number, c: number, e: number, d: number) => { panel(a, b, c, e, d); kit.quad(at(a, c, -d), at(b, c, -d), at(b, e, -d), at(a, e, -d), back); };
  kit.material = matter;
  if (detail === 2) return;
  if (detail) { both(u0, u1, y, y + h, t); kit.quad(at(u0, y + h, -t), at(u1, y + h, -t), at(u1, y + h, t), at(u0, y + h, t), UP); return; }
  const n = Math.round((u1 - u0) / step), cap = matter === 'stone' ? 0.15 : 0.05;
  both(u0, u1, y + h - cap, y + h, t * 1.8); kit.quad(at(u0, y + h, -t * 1.8), at(u1, y + h, -t * 1.8), at(u1, y + h, t * 1.8), at(u0, y + h, t * 1.8), UP);
  if (matter === 'iron') both(u0, u1, y + 0.1, y + 0.15, t);
  for (let i = 0; i <= n; i++) { const u = u0 + w + (u1 - u0 - 2 * w) * i / n; both(u - w, u + w, y, y + h - cap, t); }
}
/** A corner pavilion's face: one window between pairs of fluted pilasters, a round gable over it. */
function pavilion(f: Facade, u0: number, u1: number, foot: number, detail: Detail) {
  const { kit } = f, u = (u0 + u1) / 2, half = (u1 - u0) / 2;
  stretch(f, u0, u1, foot, 39.3, [
    { us: [u], y: 24.4, t: 27, w: 0.75 }, { us: [u], y: 28.2, t: 29.6, w: 0.7, bars: [2, 2], frame: 0.16, minor: true },
    { us: [u], y: 32, t: 35.5, w: 0.95, heads: ['gable'], under: true, bars: [2, 4] }], 'stone', detail);
  kit.material = 'stone';
  if (detail < 2) {
    ledge(f, u0, u1, H(23.9), H(24.1), 0.14, detail);
    for (const s of [-3.05, -2, 2, 3.05]) { pilaster(f, u + s, 0.34, H(24.1), H(29.4), 0.16, detail); pilaster(f, u + s, 0.34, H(31.9), H(36.5), 0.16, detail); }
    if (!detail) ledge(f, u0, u1, H(31.75), H(31.9), 0.12, detail);
  }
  cornice(f, u0, u1, 29.9, 31.05, 0.5, detail); cornice(f, u0, u1, 36.6, 37.6, 0.6, detail);
  kit.material = 'stone';
  if (detail === 1) shaped(f, u, round(half * 0.98, H(37.6), 1.68, 3), 0, 0.42);
  if (!detail) { shaped(f, u, round(half * 0.86, H(37.6), 1.4, 6), 0, 0.12); arch(f, u, half * 0.99, 1.68, 0.38, H(37.6), 0.5); }
}

export const lawCourts: Builder = (kit, _it, ground, detail, year) => {
  const T = detail === 2, C = -0.8, half = 32.4, inner = 23.6, mid = 8.4, [bx0, bz0, bx1, bz1] = BACK, p = (x: number, y: number, z: number) => v3(x, H(y), z);
  const low = 19.2, wings = 'white';
  const fw = facade(kit, C, -1, 0, 1), fp = facade(kit, C, -0.35, 0, 1), wl = facade(kit, FRONT[0], 0, -1, 0), wr = facade(kit, FRONT[2], 0, 1, 0);

  // the front of 1928-34: two wings of four windows between the middle and the corners
  for (const s of [-1, 1]) {
    const us = [10.45, 14.1, 17.6, 21.2].map((u) => u * s), a = s > 0 ? mid : -inner, b = s > 0 ? inner : -mid;
    stretch(fw, a, b, low + 1.5, 39.3, [{ us, y: 24.4, t: 27, w: 0.75 }, { us, y: 28.2, t: 29.6, w: 0.7, bars: [2, 2], frame: 0.16, minor: true }, { us, y: 32, t: 35.5, w: 0.95, heads: ['gable', 'round', 'round', 'gable'], under: true, bars: [2, 4] }], 'stone', detail);
    kit.material = 'stone'; if (!T) ledge(fw, a, b, H(23.9), H(24.1), 0.14, detail);
    cornice(fw, a, b, 29.9, 31.05, 0.5, detail); cornice(fw, a, b, 36.6, 37.6, 0.6, detail);
    pavilion(fp, s > 0 ? inner : -half, s > 0 ? half : -inner, low + 1.5, detail);
    // where the corners and the middle stand forward
    kit.material = 'stone';
    for (const u of [inner * s, mid * s]) kit.quad(fp.at(u, H(20.7), 0), fp.at(u, H(20.7), -0.65), fp.at(u, H(39.3), -0.65), fp.at(u, H(39.3), 0), v3((u === inner * s ? -1 : 1) * s, 0, 0));
  }
  pavilion(wl, -10.9, -0.35, low, detail); pavilion(wr, 0.35, 10.9, low, detail);
  // the back of the corners, over the yards
  for (const [x0, x1] of [[FRONT[0], bx0], [bx1, FRONT[2]]]) { const f = facade(kit, 0, FRONT[1], 0, -1); const us = x0 < 0 ? [27.4, 30.4] : [-25.2, -28.4]; stretch(f, -x1, -x0, low, 39.3, [{ us, y: 24.4, t: 27, w: 0.75 }, { us, y: 28.2, t: 29.6, w: 0.7, bars: [2, 2], frame: 0.16, minor: true }, { us, y: 32, t: 35.5, w: 0.8, heads: ['gable', 'gable'], bars: [2, 4], minor: T }], 'stone', detail); cornice(f, -x1, -x0, 29.9, 31.05, 0.4, detail); cornice(f, -x1, -x0, 36.6, 37.6, 0.5, detail); if (!T) parapet(f, -x1, -x0, 38.3, 39.3); }

  // the middle: a porch behind columns, three windows over it, the great gable
  stretch(fp, -mid, mid, 29.4, 39.3, [{ us: [-4.1, 0, 4.1], y: 32, t: 35.5, w: 0.95, heads: ['gable', 'round', 'gable'], under: true, bars: [2, 4] }], 'stone', detail);
  const porch = facade(kit, C, -1.75, 0, 1), gates = [{ u: -4.05, half: 1.35, y0: 0, spring: H(27.2), rise: 0 }, { u: 0, half: 1.6, y0: 0, spring: H(27.4), rise: 1.6 }, { u: 4.05, half: 1.35, y0: 0, spring: H(27.2), rise: 0 }];
  kit.material = 'stone';
  if (T) { fp.panel(-mid, mid, H(20.7), H(29.4), 0); kit.material = 'dark'; for (const g of gates) fp.panel(g.u - g.half, g.u + g.half, 0, g.spring + g.rise * 0.6, 0.1); }
  else {
    const e = 7.9;
    fp.panel(-mid, mid, H(20.7), 0, 0); for (const s of [-1, 1]) { fp.panel(s > 0 ? e : -mid, s > 0 ? mid : -e, 0, H(29.4), 0); kit.quad(fp.at(s * e, 0, 0), fp.at(s * e, 0, -1.4), fp.at(s * e, H(29.4), -1.4), fp.at(s * e, H(29.4), 0), v3(-s, 0, 0)); }
    kit.quad(fp.at(-e, 0, 0), fp.at(e, 0, 0), fp.at(e, 0, -1.4), fp.at(-e, 0, -1.4), UP); kit.quad(fp.at(-e, H(29.4), 0), fp.at(e, H(29.4), 0), fp.at(e, H(29.4), -1.4), fp.at(-e, H(29.4), -1.4), v3(0, -1, 0));
    if (detail) { porch.panel(-e, e, 0, H(29.4), 0); kit.material = 'dark'; for (const g of gates) porch.fill(g, 0.06, 4); }
    else {
      porch.wall(-e, e, 0, H(29.4), gates, 10, { depth: 0.5, reveal: 'stone', back: 'dark' });
      for (const g of gates) porch.surround(g, 0.25, 0.08, 10);
      // the wrought gates, and the crests over those at the sides
      kit.material = 'iron';
      for (const g of gates) {
        for (let i = 0; i <= 12; i++) { const u = g.u - g.half + g.half * i / 6; porch.panel(u - 0.02, u + 0.02, 0, g.spring + g.rise * Math.sqrt(Math.max(0, 1 - ((u - g.u) / g.half) ** 2)), -0.18); }
        for (const y of [0.12, 1.3, g.spring - 0.08]) porch.panel(g.u - g.half, g.u + g.half, y - 0.05, y + 0.05, -0.17);
      }
      kit.material = 'stone'; for (const s of [-1, 1]) shaped(porch, s * 4.05, round(0.62, H(27.75), 0.75, 4), 0, 0.16);
    }
    kit.material = 'stone';
    for (const u of [-7.3, -6.2, -2.35, 2.35, 6.2, 7.3]) {
      const c = fp.at(u, 0, -0.38), r = 0.36;
      if (detail) { fp.block(u - r, u + r, 0, H(29.4), -0.7, -0.05); fp.panel(u - r, u + r, H(31.9), H(36.5), 0.16); continue; }
      fp.block(u - 0.5, u + 0.5, 0, H(24), -0.86, 0.05); turnedColumn(kit, c.x, c.z, r, H(24), H(29.4));
      pilaster(fp, u, 0.34, H(31.9), H(36.5), 0.16, detail);
    }
  }
  cornice(fp, -mid, mid, 29.9, 31.05, 0.5, detail); cornice(fp, -mid, mid, 36.6, 37.6, 0.6, detail); kit.material = 'stone';
  const gable = mid + 0.3;
  if (!T) ledge(fp, -gable, gable, H(39.3), H(39.7), 0.55, detail);
  shaped(fp, 0, [[mid, H(39.3)], [mid, H(39.7)], [0, H(43.6)]], -1.7, 0.02, true);
  if (!T) {
    rakes(fp, gable, 39.7, 43.95, 0.5, -1.7, 0.55);
    // the tables of the law in the middle of the relief; the figures at their sides are not modelled
    for (const s of [-1, 1]) shaped(fp, s * 0.52, [[0.46, H(40.35)], [0.46, H(41.6)], ...(detail ? [] : [[0.32, H(41.9)] as const]), [0, H(42.02)]], 0, 0.22);
  }

  // the palace of 1895 behind it. South side: u runs with z
  const S = facade(kit, bx0, 0, -1, 0), N = facade(kit, bx1, 0, 1, 0), B = facade(kit, (bx0 + bx1) / 2, bz0, 0, -1), w = 0.9;
  const three = (us: readonly number[], heads: readonly (Head | undefined)[], balcony: readonly number[] = [], cellar = false): Lights[] => [...(cellar ? [{ us, y: 21.35, t: 22.15, w: 0.8, bars: [3, 1] as const, frame: 0.12, minor: true }] : []), { us, y: 23.8, t: 26.35, w, minor: us.length < 2 }, { us, y: 27.75, t: 29.7, w, bars: [2, 2], frame: 0.2 }, { us, y: 31.7, t: 34.5, w, heads, balcony, bars: [2, 3] }];
  const top = 37.6;
  stretch(S, bz0, -30.2, low, top, three([-44.2, -40.4, -36.4, -32.5], ['ledge', 'gable', 'gable', 'ledge'], [1, 2]), wings, detail);
  stretch(S, -30.2, -25.5, low, top, [{ us: [-27.85], y: 23.9, t: 27.2, w: 0.95, rise: 0.95, ...(year >= NICHE ? { back: 'stone' } : {}) }, { us: [-27.85], y: 31.7, t: 34.5, w: 0.85, heads: ['round'], balcony: [0] }], wings, detail);
  stretch(S, -25.5, bz1, low, top, [{ us: [-22.8, -18.3, -13.9], y: 24.1, t: 27.4, w: 0.85, heads: ['round', 'round', 'round'], bars: [2, 4] }, { us: [-22.7, -20.2, -16.4, -13.9], y: 31.7, t: 34.5, w: 0.85, heads: ['ledge', 'gable', 'gable', 'ledge'], balcony: [1, 2] }], wings, detail);
  stretch(N, -bz1, 16.65, low, top, three([13.4], ['ledge'], [], true), wings, detail);
  const five = [18.3, 21.6, 24.9, 28.2, 31.5];
  stretch(N, 16.65, 33.15, low, 23.9, [{ us: five, y: 21.35, t: 22.15, w: 0.8, bars: [3, 1], frame: 0.12, minor: true }], wings, detail);
  arcade(facade(kit, bx1, -24.9, 1, 0), 8.25, H(23.9), { step: 3.3, spring: 3.7, rise: 0.95, w: 0.95, top: 6, deep: 2.6, past: 0 }, { wall: wings, trim: 'stone', roof: 'tile' }, detail);
  if (!detail) { kit.material = wings; for (const s of [-1, 1]) kit.quad(N.at(24.9 + s * 8.25, H(23.9), -0.45), N.at(24.9 + s * 8.25, H(23.9), -2.6), N.at(24.9 + s * 8.25, H(28.9), -2.6), N.at(24.9 + s * 8.25, H(28.9), -0.45), v3(0, 0, s)); kit.material = 'paving'; kit.quad(N.at(16.65, H(23.9), 0), N.at(33.15, H(23.9), 0), N.at(33.15, H(23.9), -2.6), N.at(16.65, H(23.9), -2.6), UP); }
  stretch(N, 16.65, 33.15, 29.9, top, [{ us: five, y: 31.7, t: 34.5, w: 0.85, heads: ['gable', 'round', 'gable', 'round', 'gable'], under: true }], wings, detail);
  stretch(N, 33.15, -bz0, low, top, three([36.5, 41.2, 44.6], ['ledge', 'ledge', 'ledge'], [], true), wings, detail);
  const bw = (bx1 - bx0) / 2, bm = 7.3, P = facade(kit, (bx0 + bx1) / 2, bz0 - 0.6, 0, -1);
  for (const s of [-1, 1]) stretch(B, s > 0 ? bm : -bw, s > 0 ? bw : -bm, low, top, three([3.6, 7.7, 11.8].map((u) => s * (bm + u)), ['ledge', 'gable', 'ledge'], [1]), wings, detail);
  // the middle of the back: an arch at each side and a pair between, a medallion over the pair
  stretch(P, -bm, bm, low, 39.4, [{ us: [-4.6, -0.98, 0.98, 4.6], y: 22.35, t: 26.2, w: 0.78, rise: 0.78, back: 'dark' }, { us: [-4.6, 0, 4.6], y: 31.7, t: 34.9, w: 0.85, heads: ['round', 'gable', 'round'], balcony: [0, 1, 2] }], wings, detail);
  for (const s of [-1, 1]) { kit.material = 'stone'; kit.quad(P.at(s * bm, H(low), 0), P.at(s * bm, H(low), -0.6), P.at(s * bm, H(39.4), -0.6), P.at(s * bm, H(39.4), 0), P.at(s, 0, 0).sub(P.at(0, 0, 0))); kit.material = wings; kit.quad(P.at(s * bm, H(37.3), -0.6), P.at(s * bm, H(37.3), -7), P.at(s * bm, H(39.4), -7), P.at(s * bm, H(39.4), -0.6), P.at(s, 0, 0).sub(P.at(0, 0, 0))); }
  if (!T) {
    kit.material = 'stone';
    for (const s of [-1, 1]) { P.block(s > 0 ? bm - 1.5 : -bm, s > 0 ? bm : -bm + 1.5, H(low), H(38.3), 0, 0.14, false); pilaster(P, s * 2.85, 0.3, H(22.3), H(29.6), 0.14, detail); }
    if (!detail) { const n = 12; for (let i = 0; i < n; i++) { const q = (k: number, r: number) => [Math.cos(k * 2 * Math.PI / n) * r, H(28.5) + Math.sin(k * 2 * Math.PI / n) * r] as const; kit.tri(P.at(0, H(28.5), 0.08), P.at(...q(i, 0.55), 0.14), P.at(...q(i + 1, 0.55), 0.14), P.out); } }
    // dressed stone up the corners and beside the middle of the south side
    for (const [f, a, b] of [[S, bz0, bz0 + 1.5], [S, -31, -29.5], [S, -26.1, -24.7], [N, -bz0 - 1.5, -bz0], [N, 33.15, 34.6], [N, 38.1, 39.1], [B, -bw, -bw + 1.5], [B, bw - 1.5, bw]] as const) f.block(a, b, H(low), H(36.4), 0, 0.12, false);
    for (const u of [-20.5, -16.1]) pilaster(S, u, 0.45, H(22.4), H(30.4), 0.3, detail);
  }
  for (const [f, a, b] of [[S, bz0, bz1], [N, -bz1, -bz0], [B, bm, bw], [B, -bw, -bm]] as const) {
    cornice(f, a, b, 30.5, 31.45, 0.38, detail); cornice(f, a, b, 35.6, 36.3, 0.5, detail);
    kit.material = 'stone'; if (!T) parapet(f, a, b, 37, top); if (!detail && f !== N) ledge(f, a, b, H(26.85), H(27), 0.08, detail);
  }
  cornice(P, -bm, bm, 30.5, 31.45, 0.38, detail); if (!T) cornice(P, -bm, bm, 37.5, 38.2, 0.5, detail); if (!T) parapet(P, -bm, bm, 38.6, 39.4);
  if (!T) for (const [f, a, b] of [[fw, -inner, -mid], [fw, mid, inner], [fp, -half, -inner], [fp, inner, half], [fp, -mid, mid], [wl, -10.9, -0.35], [wr, 0.35, 10.9]] as const) parapet(f, a, b, 38.2, 39.3);

  // roofs, as surveyed: the slope to the street steeper than that to the court
  kit.material = 'tile';
  const strip = (a: readonly (readonly [number, number, number])[], b: readonly (readonly [number, number, number])[]) => { for (let i = 0; i + 1 < a.length; i++) kit.quad(p(...a[i]), p(...a[i + 1]), p(...b[i + 1]), p(...b[i]), UP); };
  const g = T ? 39.3 : 38.45, X0 = FRONT[0] + (T ? 0 : 0.5), X1 = FRONT[2] - (T ? 0 : 0.5), R = 41.05, rz = -5.8, k = 4, ze = T ? -0.35 : -2.1, zb = T ? -10.9 : -10.6;
  strip([[X0, g, zb], [X0, g, ze], [X1, g, ze], [X1, g, zb]], [[X0 + k, R, rz], [X0 + k, R, rz], [X1 - k, R, rz], [X1 - k, R, rz]]);
  kit.quad(p(X0, g, zb), p(bx0 - 0.2, g, zb), p(bx0 - 0.2, R, rz), p(X0 + k, R, rz), UP); kit.quad(p(bx1 + 0.2, g, zb), p(X1, g, zb), p(X1 - k, R, rz), p(bx1 + 0.2, R, rz), UP);
  kit.quad(p(bx0 - 0.2, 39.1, -11.6), p(bx1 + 0.2, 39.1, -11.6), p(bx1 + 0.2, R, rz), p(bx0 - 0.2, R, rz), UP);
  for (const [x, s] of [[bx0 - 0.2, -1], [bx1 + 0.2, 1]]) {
    kit.fan([p(x, R, rz), p(x, g, zb), p(x, 37, zb), p(x, 37, -11.6), p(x, 39.1, -11.6)], v3(s, 0, 0));
    kit.fan([p(x, 39.1, -11.6), p(x, 37, -11.6), p(x - s * 2.2, 37, -11.6), p(x - s * 5, 39.1, -11.6)], v3(0, 0, -1));
  }
  const G = T ? 37.6 : 37.15, wx = T ? bx0 : -23.1, ex = T ? bx1 : 21.3, sz = T ? bz0 : -46.4, ri = 40.8;
  strip([[wx, G, -10.5], [wx, G, sz], [ex, G, sz], [ex, G, -10.5]], [[-18.7, ri, -7.5], [-18.7, ri, -41.8], [16.7, ri, -41.8], [16.7, ri, -7.5]]);
  strip([[-18.7, ri, -7.5], [-18.7, ri, -41.8], [16.7, ri, -41.8], [16.7, ri, -7.5]], [[-13.2, 39.1, -7.5], [-13.2, 39.1, -36.5], [11.7, 39.1, -36.5], [11.7, 39.1, -7.5]]);
  const c0 = (bx0 + bx1) / 2, q = T ? bm : bm - 0.5, pz = T ? bz0 - 0.6 : -47.6, py = T ? 39.4 : 39;
  strip([[c0 - q, py, -41.5], [c0 - q, py, pz], [c0 + q, py, pz], [c0 + q, py, -41.5]], [[c0 - 3.6, 41.6, -44.4], [c0 - 3.6, 41.6, -44.4], [c0 + 3.6, 41.6, -44.4], [c0 + 3.6, 41.6, -44.4]]);
  kit.quad(p(c0 - 3.6, 41.6, -44.4), p(c0 + 3.6, 41.6, -44.4), p(c0 + 6.9, 39.3, -37.2), p(c0 - 6.9, 39.3, -37.2), UP);
  for (const s of [-1, 1]) kit.tri(p(c0 + s * q, py, -41.5), p(c0 + s * 3.6, 41.6, -44.4), p(c0 + s * 6.9, 39.3, -37.2), UP);
  if (!T) {
    // the gutters behind the parapets
    kit.material = 'lead';
    for (const [a, b, c, d, y] of [[X0 - 0.2, -2.1, X1 + 0.2, -0.4, g], [X0 - 0.2, -10.8, X0, -2.1, g], [X1, -10.8, X1 + 0.2, -2.1, g], [X0, -10.8, bx0, -10.6, g], [bx1, -10.8, X1, -10.6, g], [bx0 + 0.3, bz0 + 0.3, wx, -10.9, G], [ex, bz0 + 0.3, bx1 - 0.3, -10.9, G], [wx, bz0 + 0.3, ex, sz, G], [c0 - bm + 0.05, bz0 - 0.3, c0 + bm - 0.05, -47.6, 39], [c0 - bm + 0.05, -47.6, c0 - q, -41.4, 39], [c0 + q, -47.6, c0 + bm - 0.05, -41.4, 39]]) kit.quad(p(a, y, b), p(c, y, b), p(c, y, d), p(a, y, d), UP);
    kit.material = 'stone'; for (const s of [-1, 1]) kit.quad(p(c0 + s * (bm - 0.3), 38.9, bz0 - 0.6), p(c0 + s * (bm - 0.3), 38.9, bz0 + 6.4), p(c0 + s * (bm - 0.3), 39.4, bz0 + 6.4), p(c0 + s * (bm - 0.3), 39.4, bz0 - 0.6), v3(-s, 0, 0));
    for (const s of [-1, 1]) kit.quad(p(c0 + s * bm, 39.4, bz0 - 0.6), p(c0 + s * (bm - 0.3), 39.4, bz0 - 0.6), p(c0 + s * (bm - 0.3), 39.4, bz0 + 6.4), p(c0 + s * bm, 39.4, bz0 + 6.4), UP);
  }

  // the cloister: two floors under a terrace, the house round it above
  for (const { f, half: h } of courtFaces(kit, INNER)) { kit.material = wings; f.panel(-h, h, H(35.7), H(39.25), 0); if (!detail) { kit.material = 'stone'; ledge(f, -h, h, H(38.85), H(39.1), 0.3, detail, false); } }
  kit.material = 'paving'; rim(kit, INNER, UPPER, H(35.75), H(35.75));
  kit.quad(p(COURT[0], 22.7, COURT[1]), p(COURT[2], 22.7, COURT[1]), p(COURT[2], 22.7, COURT[3]), p(COURT[0], 22.7, COURT[3]), UP);
  for (const { f, half: h } of courtFaces(kit, UPPER)) {
    const us = [-1, 0, 1].flatMap((b) => [-1, 1].map((s) => b * h * 2 / 3 + s * h * 0.15));
    stretch(f, -h, h, 30.3, 35.75, [{ us, y: 31.4, t: 34.3, w: h * 0.115, frame: 0.14, bars: [2, 3], minor: true }], 'stone', detail);
    kit.material = 'stone'; if (!T) { ledge(f, -h, h, H(35.4), H(35.75), 0.2, detail, false); bars(f, -h, h, H(35.75), 1.05, 'stone', 0.4, 0.1, 0.12, 1, -0.2); }
  }
  kit.material = 'stone'; rim(kit, UPPER, COURT, H(30.3), H(30.3));
  for (const { f, half: h } of courtFaces(kit, COURT)) {
    const us = [-1, 0, 1].flatMap((b) => [-1, 1].map((s) => b * h * 2 / 3 + s * h * 0.135));
    stretch(f, -h, h, 22.6, 30.3, [{ us, y: 22.75, t: 26, w: h * 0.115, rise: h * 0.115, frame: 0, back: 'dark', minor: true }], 'stone', detail);
    kit.material = 'stone'; if (!T) for (const b of [-1, 1]) f.block(b * h / 3 - 0.45, b * h / 3 + 0.45, H(22.6), H(29.6), 0, 0.7);
  }
  if (!T) { const cx = (COURT[0] + COURT[2]) / 2, cz = (COURT[1] + COURT[3]) / 2; kit.material = 'stone'; for (const [a, b, c, d] of [[-1.6, -1.6, 1.6, -1.3], [-1.6, 1.3, 1.6, 1.6], [-1.6, -1.3, -1.3, 1.3], [1.3, -1.3, 1.6, 1.3]]) kit.box(cx + (a + c) / 2, cz + (b + d) / 2, H(22.7), H(23.3), (c - a) / 2, (d - b) / 2, [false, true]); kit.material = 'water'; kit.quad(p(cx - 1.3, 23.1, cz - 1.3), p(cx + 1.3, 23.1, cz - 1.3), p(cx + 1.3, 23.1, cz + 1.3), p(cx - 1.3, 23.1, cz + 1.3), UP); }

  // the raised walk behind its balustrade
  const { x, z, end, top: Y } = WALK, wf = facade(kit, x, 0, -1, 0), wb = facade(kit, 0, z, 0, -1), we = facade(kit, end, 0, 1, 0);
  kit.material = 'stone'; wf.panel(z, bz1, H(low), H(Y), 0); wb.panel(-end, -x, H(low), H(Y), 0); if (!T) we.panel(-bz0, -z, H(low), H(Y), 0);
  kit.quad(p(bx1, low, bz0), p(end, low, bz0), p(end, Y, bz0), p(bx1, Y, bz0), v3(0, 0, 1));
  kit.material = 'paving'; kit.quad(p(x, Y, z), p(bx0, Y, z), p(bx0, Y, bz1), p(x, Y, bz1), UP); kit.quad(p(bx0, Y, z), p(end, Y, z), p(end, Y, bz0), p(bx0, Y, bz0), UP);
  for (const [f, a, b] of [[facade(kit, x + 0.2, 0, -1, 0), z, bz1], [facade(kit, 0, z + 0.2, 0, -1), -end, -x], [facade(kit, end - 0.2, 0, 1, 0), -bz0, -z]] as const) bars(f, a, b, H(Y), 0.8, 'stone', 0.85, 0.1, 0.09, detail);
  if (T) return;
  // the railing round the plot, on its low wall between piers (1929; photographs of 1940)
  const pier = (cx: number, cz: number, r = 0.3) => { kit.material = 'stone'; kit.box(cx, cz, H(low), H(24.45), r, r, [false, true]); if (!detail) kit.box(cx, cz, H(24.45), H(24.65), r + 0.1, r + 0.1, [true, true]); };
  const run = (f: Facade, u0: number, u1: number) => {
    const n = Math.max(1, Math.round((u1 - u0) / 4.2));
    kit.material = 'stone'; kit.quad(f.at(u0, H(FENCE.top), -0.2), f.at(u1, H(FENCE.top), -0.2), f.at(u1, H(FENCE.top), 0.2), f.at(u0, H(FENCE.top), 0.2), UP);
    f.panel(u0, u1, H(low), H(FENCE.top), 0.2); kit.quad(f.at(u0, H(low), -0.2), f.at(u1, H(low), -0.2), f.at(u1, H(FENCE.top), -0.2), f.at(u0, H(FENCE.top), -0.2), f.out.clone().negate());
    for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n; bars(f, a + 0.3, b - 0.3, H(FENCE.top), 1.95, 'iron', 0.46, 0.018, 0.015, detail); }
    for (let i = 0; i <= n; i++) { const c = f.at(u0 + (u1 - u0) * i / n, 0, 0); pier(c.x, c.z); }
  };
  run(facade(kit, FENCE.x, 0, -1, 0), FENCE.z, -11.2);
  const rear = facade(kit, 0, FENCE.z, 0, -1), [g0, g1] = FENCE.gate;
  run(rear, -g0, -FENCE.x); run(rear, -FENCE.end, -g1);
  bars(rear, -g1 + 0.3, -g0 - 0.3, Math.max(H(20.7), ground(8, FENCE.z) + 0.1), 3, 'iron', 0.3, 0.018, 0.015, detail);
  // the wall that holds the ground north of the sunken yard
  kit.material = 'stone'; kit.box(29.8, (FENCE.z - 11) / 2, H(low), H(22.6), 0.2, (-11 - FENCE.z) / 2, [false, true]);
};
function turnedColumn(kit: MeshKit, x: number, z: number, r: number, y0: number, y1: number) {
  const m = 8, line: [number, number][] = [[r * 1.3, y0], [r * 1.3, y0 + 0.18], [r, y0 + 0.3], [r * 0.86, y1 - 0.5], [r * 1.25, y1 - 0.25], [r * 1.25, y1]];
  for (let i = 0; i + 1 < line.length; i++) for (let k = 0; k < m; k++) { const a = k * 2 * Math.PI / m, b = (k + 1) * 2 * Math.PI / m, q = ([r, y]: [number, number], t: number) => v3(x + Math.cos(t) * r, y, z + Math.sin(t) * r); kit.quad(q(line[i], a), q(line[i], b), q(line[i + 1], b), q(line[i + 1], a), v3(Math.cos((a + b) / 2), 0.01, Math.sin((a + b) / 2))); }
}
