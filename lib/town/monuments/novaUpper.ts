import { net } from './cruzArms.ts';
import { disc } from './cruzCarving.ts';
import { facade, turned, UP, v3, type Facade, type V3 } from './cruzKit.ts';
import type { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../../../src/world3d/landmarks/parts.ts';

// The upper part of the front of the New Cathedral, 1700-24. Measured on Conway's photographs of 1945-70 (makers-365) and the slide 24944, their cameras
// found from 30 places of the front and the heights of the laser survey: to about 5 cm across and up, 10 cm in depth. Metres from the middle of the front,
// over the floor its drawing counts from, out of the wall of the upper windows. See dossiers/se-nova-church.md.

type P2 = readonly [number, number];
type Kit = MeshKit;
/** The bays: the side windows, the pilasters, what stands on the gable. */
export const BAY = 5.28, PIERS = [7.63, 2.92] as const, TERRACE = 20.2, CORNICE = 28.27;
/** The round pediments: the middle and radius of their top edge, the gap broken into each. */
export const ROUND = { y: 25.89, r: 4.29, gap: 1.24 } as const;
/** The great volute at the foot of a scroll, and the small one at its top. */
export const VOLUTE = { u: 12.05, y: 21.5, r: 0.97 } as const, CURL = { u: 8.79, y: 25.45, r: 0.28 } as const;
/** The upper and the lower edge of a scroll's band, from the great volute up. */
export const BAND: { top: readonly P2[]; low: readonly P2[] } = {
  top: [[11.72, 22.41], [11.4, 22.33], [11.05, 22.17], [10.7, 22.07], [10.3, 22.1], [9.9, 22.28], [9.5, 22.63], [9.2, 23.12], [8.98, 23.72], [8.83, 24.4], [8.74, 25.15]],
  low: [[11.1, 21.9], [10.98, 21.74], [10.8, 21.64], [10.52, 21.58], [10.1, 21.66], [9.65, 21.95], [9.28, 22.35], [8.98, 22.88], [8.76, 23.5], [8.64, 24.3], [8.56, 25.15]],
};
const DOWN = v3(0, -1, 0), BACK = -1.3, THICK = -0.7;
const mirrored = (line: readonly P2[]): P2[] => line.map(([u, z]): P2 => [-u, z]).reverse();
/** How far each corner of a line moves for one metre out of it. */
function mitres(line: readonly P2[], closed = false): P2[] {
  const k = line.length, n = line.map(([u, v], i): P2 => { const [a, b] = line[(i + 1) % k], l = Math.hypot(a - u, b - v) || 1; return [-(b - v) / l, (a - u) / l]; });
  return line.map((_, i): P2 => { const a = i || closed ? n[(i + k - 1) % k] : n[0], b = i < k - 1 || closed ? n[i] : n[k - 2], q = 1 / (1 + a[0] * b[0] + a[1] * b[1]); return [(a[0] + b[0]) * q, (a[1] + b[1]) * q]; });
}
/** Mouldings along a wall that breaks forward and back: `line` its plan from the left to the right, `prof` [out of it, height] from the bottom up. */
export function run(kit: Kit, line: readonly P2[], prof: readonly P2[], closed = false) {
  const m = mitres(line, closed), at = (i: number, [d, y]: P2) => v3(line[i][0] + m[i][0] * d, y, line[i][1] + m[i][1] * d);
  for (let i = 0; i + (closed ? 0 : 1) < line.length; i++) {
    const j = (i + 1) % line.length, l = Math.hypot(line[j][0] - line[i][0], line[j][1] - line[i][1]); if (l < 1e-6) continue;
    const n = v3(-(line[j][1] - line[i][1]) / l, 0, (line[j][0] - line[i][0]) / l);
    for (let k = 0; k + 1 < prof.length; k++) { const a = prof[k], b = prof[k + 1]; kit.quad(at(i, a), at(j, a), at(j, b), at(i, b), n.clone().multiplyScalar(b[1] - a[1]).addScaledVector(UP, a[0] - b[0])); }
  }
}
/** The flat top of such a wall, from its edge `d` out to a line behind it. */
export function lid(kit: Kit, line: readonly P2[], d: number, y: number, back: number) {
  const m = mitres(line);
  for (let i = 0; i + 1 < line.length; i++) { const [[a, p], [b, q]] = [line[i], line[i + 1]]; if (Math.abs(p - q) > 1e-6 || p < back) continue; const u = a + m[i][0] * d, w = b + m[i + 1][0] * d; kit.quad(v3(u, y, back), v3(w, y, back), v3(w, y, p + d), v3(u, y, p + d), UP); }
}
/** A square block with mouldings, its middle at (u, z). */
function block(kit: Kit, u: number, z: number, half: number, prof: readonly P2[], deep = half) {
  run(kit, [[u - half, z + deep], [u + half, z + deep], [u + half, z - deep], [u - half, z - deep]], prof, true);
  const [d, y] = prof[prof.length - 1]; kit.quad(v3(u - half - d, y, z - deep - d), v3(u + half + d, y, z - deep - d), v3(u + half + d, y, z + deep + d), v3(u - half - d, y, z + deep + d), UP);
}
/** A shelf on the wall, its mouldings returned at both ends. */
const shelf = (kit: Kit, u: number, half: number, prof: readonly P2[]) => run(kit, [[u - half, 0], [u - half, 0.02], [u + half, 0.02], [u + half, 0]], prof);
/** A moulding smooth along its length and sharp across: lines of points one above the other. */
const ruled = (f: Facade, lines: readonly V3[][], out: (k: number) => V3) => { for (let k = 0; k + 1 < lines.length; k++) if (lines[k].some((p, i) => p.distanceToSquared(lines[k + 1][i]) > 1e-8)) net(f, [lines[k], lines[k + 1]], out(k)); };
/** The end of a moulding cut upright: between its edge and the plane it grows from. */
function cut(kit: Kit, pts: readonly V3[], z: number, side: number) { for (let k = 0; k + 1 < pts.length; k++) { const a = pts[k], b = pts[k + 1]; if (Math.abs(a.y - b.y) > 1e-4) kit.quad(a, b, v3(b.x, b.y, z), v3(a.x, a.y, z), v3(side, 0, 0)); } }

/** The end of a wall's mouldings at the back, closed: `side` the way they stand out. */
export function stop(kit: Kit, u: number, side: number, prof: readonly P2[], z = BACK) { for (let k = 0; k + 1 < prof.length; k++) { const [[a, y0], [b, y1]] = [prof[k], prof[k + 1]]; if (y1 - y0 > 1e-4) kit.quad(v3(u - side * 0.2, y0, z), v3(u + side * a, y0, z), v3(u + side * b, y1, z), v3(u - side * 0.2, y1, z), v3(0, 0, -1)); } }

// ---- profiles: near by, and with fewer edges farther off ----
/** The architrave with the frieze, and the cornice over them, which breaks forward only once at each pair of strips. */
const FRIEZE: readonly P2[] = [[-0.12, 26.48], [0, 26.48], [0, 26.7], [0.03, 26.7], [0.03, 26.93], [0.13, 26.97], [0.13, 27.06], [0, 27.1], [0, 27.73]];
const CORONA: readonly P2[] = [[-0.19, 27.71], [0, 27.71], [0.06, 27.76], [0.06, 27.9], [0.17, 27.91], [0.24, 28.01], [0.24, 28.09], [0.41, 28.1], [0.41, CORNICE]];
const ROUGH: readonly P2[] = [[-0.16, 26.48], [0, 26.48], [0.1, 27], [0, 27.71], [0.41, 28.1], [0.41, CORNICE]];
const CAPITAL: readonly P2[] = [[0, 25.83], [0.04, 25.87], [0.04, 25.96], [0.01, 26], [0.03, 26.34], [0.09, 26.38], [0.09, 26.46], [0, 26.48]];
const FOOT: readonly P2[] = [[0.14, TERRACE], [0.14, 20.36], [0.1, 20.42], [0.05, 20.5], [0.08, 20.57], [0.02, 20.66], [0, 20.7]];
const PARAPET: readonly P2[][] = [
  [[0.07, 17.78], [0.07, 18.2], [0.02, 18.3], [0, 18.34], [0, 19.76], [0.05, 19.79], [0.05, 19.9], [0.13, 20], [0.22, 20.06], [0.22, TERRACE]],
  [[0, 17.78], [0, 19.78], [0.22, TERRACE]],
];
/** Of the round pediments and of the curve over the gable: [under the top edge, out of the wall]. */
const CROWN: readonly P2[][] = [
  [[0, 0.85], [0.04, 0.85], [0.08, 0.81], [0.21, 0.7], [0.24, 0.64], [0.42, 0.64], [0.42, 0.46], [0.46, 0.46], [0.55, 0.4], [0.55, 0.34], [0.69, 0.34], [0.73, 0.28], [0.79, 0.22], [0.83, 0.22], [0.83, 0.05]],
  [[0, 0.85], [0.24, 0.66], [0.42, 0.44], [0.83, 0.2], [0.83, 0.05]],
];
const SWEEP: readonly P2[][] = [
  [[0, 1.15], [0.04, 1.15], [0.08, 1.08], [0.2, 0.92], [0.24, 0.84], [0.42, 0.84], [0.42, 0.52], [0.46, 0.52], [0.54, 0.46], [0.54, 0.42], [0.68, 0.42], [0.72, 0.36], [0.84, 0.28], [0.84, 0.2]],
  [[0, 1.15], [0.24, 0.86], [0.42, 0.5], [0.84, 0.26], [0.84, 0.2]],
];
const PEAK: readonly P2[][] = [
  [[0, 0.84], [0.05, 0.84], [0.05, 0.8], [0.24, 0.8], [0.24, 0.56], [0.28, 0.56], [0.38, 0.5], [0.38, 0.44], [0.56, 0.44], [0.6, 0.38], [0.72, 0.32], [0.76, 0.27], [1.02, 0.27], [1.02, 0.36], [1.1, 0.36], [1.14, 0.31], [1.28, 0.31], [1.28, 0.27], [1.45, 0.27], [1.45, 0.24], [1.6, 0.24], [1.6, 0.1]],
  [[0, 0.84], [0.24, 0.8], [0.24, 0.54], [0.76, 0.3], [1.6, 0.24], [1.6, 0.1]],
];
/** The top edge of the curve over the gable, its right half. */
const OGEE: readonly P2[] = [[0, 35.14], [0.5, 35.11], [0.9, 35], [1.25, 34.81], [1.55, 34.56], [1.85, 34.2], [2.15, 33.89], [2.5, 33.62], [3, 33.33], [3.5, 33.16], [4, 33.07], [4.4, 33.03]];
/** The straight cornice under it, bent up into a gable: its top edge. */
const BENT: readonly P2[] = [[-3.35, 32.9], [-1.85, 32.9], [0, 34.17], [1.85, 32.9], [3.35, 32.9]];

/** The plan of the left half of the order's frieze: the strips and the pilasters break it forward; and that of its cornice. */
const FRONT: readonly P2[] = [[-8.5, BACK], [-8.5, 0.16], [-8.005, 0.16], [-8.005, 0.34], [-7.255, 0.34], [-7.255, 0.16], [-6.72, 0.16], [-6.72, 0.1], [-3.78, 0.1], [-3.78, 0.16], [-3.295, 0.16], [-3.295, 0.34], [-2.545, 0.34], [-2.545, 0.16], [-1.95, 0.16]];
export const order: readonly P2[] = [[-8.5, BACK], [-8.5, 0.34], [-6.8, 0.34], [-6.8, 0.18], [-3.84, 0.18], [-3.84, 0.34], [-1.95, 0.34]];
type P3 = readonly [number, number, number];
/** Lines `h` under the top edge of a round pediment (one half, from its middle), of the bent cornice and of the curve over it, `d` out of the wall. */
export const pediment = (h: number, d: number, n: number): P3[] => { const R = ROUND.r - h, a0 = Math.asin((ROUND.gap + 0.03) / R), a1 = Math.acos((CORNICE + 0.08 - ROUND.y) / R); return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [Math.sin(a) * R, ROUND.y + Math.cos(a) * R, d]; }); };
const BENDS = mitres(BENT), under = (i: number, h: number): P2 => [BENT[i][0] - BENDS[i][0] * h, BENT[i][1] - BENDS[i][1] * h];
export const bentAt = (h: number, d: number): P3[] => BENT.map((_, i) => [...under(i, h), d]);
/** A place on the curve, `h` under its top edge. */
function curve(half: readonly P2[]) {
  const path: P2[] = [...mirrored(half).slice(0, -1), ...half], m = mitres(path);
  return (u: number, h: number): P2 => { let i = 0; while (i + 2 < path.length && u > path[i + 1][0]) i++; const t = (u - path[i][0]) / (path[i + 1][0] - path[i][0]), mix = (a: number, b: number) => a + (b - a) * t; return [mix(path[i][0] - m[i][0] * h, path[i + 1][0] - m[i + 1][0] * h), mix(path[i][1] - m[i][1] * h, path[i + 1][1] - m[i + 1][1] * h)]; };
}
/** How far from the middle a line of the curve runs before it dies on the bent cornice. */
const dies = (on: ReturnType<typeof curve>, h: number) => { let u = 0.5; while (u < 3.9 && on(u, h)[1] > 32.9) u += 0.02; return u; };
export const sweepAt = (h: number, d: number, n: number): P3[] => { const on = curve(OGEE), w = dies(on, h + 0.1); return Array.from({ length: n + 1 }, (_, i) => [...on(w * (i / n * 2 - 1), h), d]); };

/** The terrace wall on the first cornice: piers breaking forward under the pilasters and the corner statues. `open`: the lower windows of the upper order go through it. */
export function novaParapet(kit: Kit, detail: Detail, open: boolean) {
  const outer: P2[] = [[-14.8, -1.6], [-14.8, 0.48], [-13.85, 0.48], [-13.85, 0.25], [-13.15, 0.25], [-13.15, 0.48], [-12.11, 0.48], [-12.11, 0.25], [-11.7, 0.25], [-11.7, 0], [-8.6, 0], [-8.6, 0.25], [-8.09, 0.25], [-8.09, 0.48], [-7.17, 0.48], [-7.17, 0.25], [-6.64, 0.25], [-6.64, 0]];
  const inner: P2[] = [[-3.92, 0], [-3.92, 0.25], [-3.38, 0.25], [-3.38, 0.48], [-2.46, 0.48], [-2.46, 0.25], [-1.92, 0.25], [-1.92, 0]];
  const plain: P2[] = [[-14.8, -1.6], [-14.8, 0.4], [-11.9, 0.4], [-11.9, 0], [-8.6, 0], [-8.6, 0.4], [-6.64, 0.4], [-6.64, 0]], short: P2[] = [[-3.92, 0], [-3.92, 0.4], [-1.92, 0.4], [-1.92, 0]];
  const lines = detail ? [plain, short] : [outer, inner], prof = PARAPET[detail ? 1 : 0];
  kit.material = 'stone';
  for (const half of lines) for (const line of [half, mirrored(half)]) { run(kit, line, prof); lid(kit, line, 0.22, TERRACE, -1); }
  for (const s of [-1, 1]) { kit.quad(v3(s * 14.5, TERRACE, -1.6), v3(s * 15.02, TERRACE, -1.6), v3(s * 15.02, TERRACE, 0.48), v3(s * 14.5, TERRACE, 0.48), UP); stop(kit, s * 14.8, s, prof, -1.6); } // (its returns along the sides)
  if (!open) for (const [a, b] of [[-6.64, -3.92], [-1.92, 1.92], [3.92, 6.64]] as const) { run(kit, [[a, 0], [b, 0]], prof); lid(kit, [[a, 0], [b, 0]], 0.22, TERRACE, -1); }
}

/** A face with a sunk field in it. */
export function sunk(f: Facade, u0: number, u1: number, y0: number, y1: number, d: number, [l, r, v]: readonly [number, number, number], deep = 0.045) {
  const [a, b, c, e] = [u0 + l, u1 - r, y0 + v, y1 - v], q = d - deep;
  f.panel(u0, u1, y0, c, d); f.panel(u0, u1, e, y1, d); if (l) f.panel(u0, a, c, e, d); if (r) f.panel(b, u1, c, e, d); f.panel(a, b, c, e, q);
  if (l) f.kit.quad(f.at(a, c, d), f.at(a, e, d), f.at(a, e, q), f.at(a, c, q), v3(1, 0, 0)); if (r) f.kit.quad(f.at(b, c, d), f.at(b, e, d), f.at(b, e, q), f.at(b, c, q), v3(-1, 0, 0));
  f.kit.quad(f.at(a, c, d), f.at(b, c, d), f.at(b, c, q), f.at(a, c, q), UP); f.kit.quad(f.at(a, e, d), f.at(b, e, d), f.at(b, e, q), f.at(a, e, q), DOWN);
}
/** The pilasters of one half with their feet and capitals. */
function pilasters(kit: Kit, f: Facade, detail: Detail) {
  for (const c of PIERS) for (const s of [-1, 1]) {
    const u = s * c, wide = (q: number) => c > 5 ? (q * s > 0 ? 0.87 : 0.91) : (q * s > 0 ? 0.86 : 0.87), a = u - wide(-1), b = u + wide(1), w = 0.375; // (the strips either side of it)
    const line: P2[] = [[a, c > 5 && s < 0 ? -1.3 : 0], [a, 0.15], [u - w, 0.15], [u - w, 0.34], [u + w, 0.34], [u + w, 0.15], [b, 0.15], [b, c > 5 && s > 0 ? -1.3 : 0]];
    kit.material = 'stone';
    if (detail) { run(kit, line, [[0.1, TERRACE], [0, 20.66], [0.04, 26.46]]); continue; }
    run(kit, line, FOOT); run(kit, line, CAPITAL);
    for (const q of [line.slice(0, 2), [[u - w, 0.1], [u - w, 0.34]], [[u + w, 0.34], [u + w, 0.1]], line.slice(6, 8)] as P2[][]) run(kit, q, [[0, 20.7], [0, 25.83]]);
    sunk(f, u - w, u + w, 20.7, 25.83, 0.34, [0.13, 0.13, 0.16]); sunk(f, a, u - w, 20.7, 25.83, 0.15, [0.17, 0, 0.16]); sunk(f, u + w, b, 20.7, 25.83, 0.15, [0, 0.17, 0.16]);
  }
}

/** One of the two round pediments, broken in the middle. */
function broken(kit: Kit, f: Facade, s: number, detail: Detail) {
  const near = !detail, prof = CROWN[detail ? 1 : 0], n = detail ? 3 : 11, { y: yc, r, gap } = ROUND, C = s * BAY;
  for (const q of [-1, 1]) { // the outer and the inner half; the inner one stops at the carved arms
    const far = q === s ? 99 : 3.34, lines = [[0, BACK] as P2, ...prof].map(([h, d]) => {
      const R = r - h, a0 = Math.asin((gap + (near ? (0.85 - Math.max(0.05, d)) * 0.3 : 0)) / R), a1 = Math.min(Math.acos((CORNICE - yc) / R), far > 9 ? 9 : Math.asin(Math.min(1, far / R)));
      return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return v3(C + q * Math.sin(a) * R, yc + Math.cos(a) * R, d); });
    });
    kit.material = 'stone';
    ruled(f, lines, (k) => { const [h0, d0] = k ? prof[k - 1] : [0, BACK], [h1, d1] = prof[k]; return v3(0, d1 - d0, h1 - h0); });
    cut(kit, lines.slice(near ? 1 : 0).map((l) => l[0]), BACK, -q);
    if (near) { const a = lines[0][0], b = lines[1][0]; kit.tri(a, b, v3(b.x, b.y, BACK), UP); }
    if (near) for (let k = 1; k + 1 < lines.length; k++) { // what stands over the edge of the cornice, and into the gap, is closed below and behind
      const [a, b, e, g] = [lines[k][n], lines[k + 1][n], lines[k][0], lines[k + 1][0]], x = lines[lines.length - 1][0].x; if (Math.max(a.y, b.y) < CORNICE + 0.02 && Math.abs(a.x - b.x) + Math.abs(a.z - b.z) > 1e-4) kit.quad(a, b, v3(b.x, b.y, 0), v3(a.x, a.y, 0), DOWN);
      if (e.y - g.y > 1e-4) kit.quad(v3(x, e.y, BACK), v3(e.x, e.y, BACK), v3(g.x, g.y, BACK), v3(x, g.y, BACK), v3(0, 0, -1));
    }
    if (far < 9) cut(kit, lines.map((l) => l[n]), BACK, q);
    // the field under it, and the end of the wall behind it at the gap
    const last = lines[lines.length - 1]; { const e = last[0]; kit.quad(v3(e.x, CORNICE - 0.05, 0.05), v3(e.x, e.y, 0.05), v3(e.x, e.y, BACK), v3(e.x, CORNICE - 0.05, BACK), v3(-q, 0, 0)); } for (let i = 0; i < n; i++) kit.quad(v3(last[i].x, CORNICE, 0.05), v3(last[i + 1].x, CORNICE, 0.05), last[i + 1], last[i], f.out);
    for (let i = 0; i < n; i++) kit.quad(v3(lines[0][i].x, CORNICE - 0.1, BACK), v3(lines[0][i + 1].x, CORNICE - 0.1, BACK), lines[0][i + 1], lines[0][i], v3(0, 0, -1));
  }
  // what stands in the gap: a scrolled block, its plate, a plinth and an obelisk with a ball
  const rows: P2[] = detail ? [[1.2, CORNICE - 0.05], [1.12, 29.5], [0.72, 30.3]] : [[1.22, CORNICE - 0.05], [1.18, 29.3], [1.1, 29.62], [0.95, 29.92], [0.72, 30.15], [0.66, 30.3]];
  for (const [d, o] of [[0.16, 1], [BACK, -1]] as const) for (let i = 0; i + 1 < rows.length; i++) kit.quad(v3(C - rows[i][0], rows[i][1], d), v3(C + rows[i][0], rows[i][1], d), v3(C + rows[i + 1][0], rows[i + 1][1], d), v3(C - rows[i + 1][0], rows[i + 1][1], d), v3(0, 0, o));
  for (const q of [-1, 1]) for (let i = 0; i + 1 < rows.length; i++) { const [[a, y0], [b, y1]] = [rows[i], rows[i + 1]]; kit.quad(v3(C + q * a, y0, BACK), v3(C + q * a, y0, 0.16), v3(C + q * b, y1, 0.16), v3(C + q * b, y1, BACK), v3(q * (y1 - y0), a - b, 0)); }
  const mid = (BACK + 0.37) / 2;
  block(kit, C, mid, 0.62, detail ? [[-0.4, 30.25], [0, 30.26], [0.13, 30.84]] : [[-0.2, 30.2], [-0.2, 30.46], [-0.14, 30.52], [-0.08, 30.62], [0.04, 30.76], [0.11, 30.8], [0.11, 30.94], [-0.27, 31.18]], (0.37 - BACK) / 2);
  block(kit, C, -0.4, 0.38, detail ? [[0, 30.84], [0.08, 31.86]] : [[-0.04, 31.14], [-0.04, 31.24], [-0.08, 31.29], [-0.08, 31.36], [-0.03, 31.5], [0.05, 31.66], [0.08, 31.7], [0.08, 31.88], [-0.1, 32.06]]);
  for (const [x, z] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const e = (h: number, y: number, t: number) => v3(C + h * (x - z * t), y, -0.4 + h * (z + x * t)); kit.quad(e(0.2, 31.86, 1), e(0.2, 31.86, -1), e(0.055, 34.17, -1), e(0.055, 34.17, 1), v3(x, 0.06, z)); }
  turned(kit, C, -0.4, detail ? [[0.07, 34.14], [0.18, 34.34], [0, 34.52]] : [[0.08, 34.15], [0.16, 34.24], [0.18, 34.34], [0.13, 34.47], [0, 34.53]], detail ? 4 : 8);
}

/** The attic behind the arms and the gable over it: a cornice bent up in the middle, and a curved one springing over that. */
function gable(kit: Kit, f: Facade, detail: Detail) {
  const line: P2[] = [[-3.45, BACK], [-3.45, 0.2], [-2.53, 0.2], [-2.53, 0], [2.53, 0], [2.53, 0.2], [3.45, 0.2], [3.45, BACK]];
  kit.material = 'stone';
  const shelfy: readonly P2[] = detail ? [[0, CORNICE - 0.1], [0, 30.15], [0.5, 30.38], [0.5, 30.68], [0, 31.08]] : [[0, CORNICE - 0.1], [0, 30.12], [0.06, 30.16], [0.06, 30.25], [0.12, 30.27], [0.24, 30.35], [0.42, 30.38], [0.42, 30.6], [0.5, 30.68], [0, 31.08]];
  run(kit, line, shelfy); lid(kit, line, 0, 31.08, BACK); for (const s of [-1, 1]) stop(kit, s * 3.45, s, shelfy);
  // the two flat piers, the wall between them with a stepped field
  for (const s of [-1, 1]) { const a = s * 2.92, pier: P2[] = [[a - 0.43, s < 0 ? BACK : 0.1], [a - 0.43, 0.24], [a + 0.43, 0.24], [a + 0.43, s > 0 ? BACK : 0.1]]; run(kit, pier, detail ? [[0.06, 30.6], [0, 30.82], [0, 31.9]] : [[0.08, 30.6], [0.08, 30.72], [0.02, 30.8], [0, 30.84], [0, 31.12], [0.06, 31.17], [0.06, 31.25], [0, 31.3], [0, 31.5]]); }
  const low = under, top = [1, 2, 3].map((i) => low(i, 1.6)), slope = (top[1][1] - top[0][1]) / -top[0][0];
  kit.fan([v3(-2.5, 30.6, 0.1), v3(top[0][0], 30.6, 0.1), v3(...top[0], 0.1), v3(-2.5, top[0][1], 0.1)], f.out); kit.fan([v3(2.5, 30.6, 0.1), v3(top[2][0], 30.6, 0.1), v3(...top[2], 0.1), v3(2.5, top[2][1], 0.1)], f.out);
  const steps = [32.02]; let [edge, tip, d] = [top[0][0], top[1][1], 0.1];
  steps.forEach((peak, i) => { // each triangle stands on the ledge, a little deeper than the one before
    const w = (peak - 30.6) / slope, q = d - 0.22;
    for (const s of [-1, 1]) {
      const a = i ? -edge : Math.abs(edge), foot = i ? [v3(s * a, 30.6, d), v3(s * w, 30.6, d)] : [v3(s * a, tip - a * slope, d), v3(s * a, 30.6, d), ...(w < a ? [v3(s * w, 30.6, d)] : [v3(s * a, peak - a * slope, d)])];
      kit.fan([v3(0, tip, d), ...foot, v3(0, peak, d)], f.out);
      const e = Math.min(w, i ? w : 2.4); kit.quad(v3(s * e, peak - e * slope, d), v3(0, peak, d), v3(0, peak, q), v3(s * e, peak - e * slope, q), v3(-s * slope, -1, 0));
    }
    [edge, tip, d] = [-w, peak, q];
  });
  { const w = -edge; kit.tri(v3(-w, 30.6, d), v3(w, 30.6, d), v3(0, tip, d), f.out); }
  // the bent cornice: its front and its two sides
  const peak = PEAK[detail ? 1 : 0], full = [[0, BACK] as P2, ...peak], spread = (i: number, d: number) => i === 0 ? -(d - 0.24) : i === BENT.length - 1 ? d - 0.24 : 0, place = (i: number, [h, d]: P2) => { const [u, y] = low(i, h); return v3(u + (d > BACK ? spread(i, Math.max(d, 0.24)) : spread(i, 0.84)), y, d); };
  for (let k = 0; k + 1 < full.length; k++) for (let i = 0; i + 1 < BENT.length; i++) { const a = full[k], b = full[k + 1]; kit.quad(place(i, a), place(i + 1, a), place(i + 1, b), place(i, b), v3(0, b[1] - a[1], b[0] - a[0])); }
  for (const s of [0, BENT.length - 1]) for (let k = 1; k + 1 < full.length; k++) { const a = place(s, full[k]), b = place(s, full[k + 1]); if (a.distanceTo(b) < 1e-6 || full[k + 1][1] < 0.24) continue; kit.quad(a, b, v3(b.x, b.y, BACK), v3(a.x, a.y, BACK), v3((s ? 1 : -1) * (full[k + 1][0] - full[k][0]), full[k + 1][1] - full[k][1], 0)); }
  for (const s of [0, BENT.length - 1]) { const q = s ? 1 : -1, e = full.slice(1).map((c) => place(s, c)); for (let k = 0; k + 1 < e.length; k++) if (e[k].y - e[k + 1].y > 1e-4) kit.quad(v3(q * 3.3, e[k].y, BACK), v3(e[k].x, e[k].y, BACK), v3(e[k + 1].x, e[k + 1].y, BACK), v3(q * 3.3, e[k + 1].y, BACK), v3(0, 0, -1)); }
  for (const s of [-1, 1]) kit.quad(v3(s * 3.35, 30.6, 0.24), v3(s * 3.35, 31.4, 0.24), v3(s * 3.35, 31.4, BACK), v3(s * 3.35, 30.6, BACK), v3(s, 0, 0));
  // the curved cornice: each of its edges runs until it dies on the bent one
  const half = detail ? [0, 2, 4, 5, 6, 8, 11].map((i) => OGEE[i]) : OGEE, on = curve(half), sweep = SWEEP[detail ? 1 : 0];
  const reach = (h: number, d: number) => { if (h < 0.3) return 3.35 + Math.max(d, 0.84) - 0.24; return dies(on, h); };
  const n = detail ? 6 : 28, lines = [[0, BACK, 1.15] as const, ...sweep.map(([h, d]) => [h, d, d] as const)].map(([h, d, e]) => { const w = reach(h, e); return Array.from({ length: n + 1 }, (_, i) => v3(...on(w * (i / n * 2 - 1), h), d)); });
  ruled(f, lines, (k) => { const [h0, d0] = k ? sweep[k - 1] : [0, BACK], [h1, d1] = sweep[k]; return v3(0, d1 - d0, h1 - h0); });
  for (const [i, s] of [[0, -1], [n, 1]] as const) for (let k = 1; k < lines.length - 1 && sweep[k][0] < 0.3; k++) { const a = lines[k][i], b = lines[k + 1][i]; kit.quad(a, b, v3(b.x, b.y, BACK), v3(a.x, a.y, BACK), v3(s, 0, 0)); }
  // the wall between the two cornices, and the back of it all
  const rib = [-1.85, -1.2, -0.6, 0, 0.6, 1.2, 1.85], ridge = (u: number) => 32.9 + Math.max(0, 1 - Math.abs(u) / 1.85) * 1.27 - 0.05;
  for (let i = 0; i + 1 < rib.length; i++) { const [a, b] = [rib[i], rib[i + 1]]; kit.quad(v3(a, ridge(a), 0.2), v3(b, ridge(b), 0.2), v3(b, on(b, 0.8)[1], 0.2), v3(a, on(a, 0.8)[1], 0.2), f.out); }
  kit.quad(v3(-3.45, CORNICE - 0.2, BACK), v3(3.45, CORNICE - 0.2, BACK), v3(3.45, 32.9, BACK), v3(-3.45, 32.9, BACK), v3(0, 0, -1)); const roof = lines[0]; const foot = (i: number) => v3(roof[i].x, i % n ? 32.85 : roof[i].y - 0.05, BACK); for (let i = 0; i < n; i++) kit.quad(foot(i), foot(i + 1), roof[i + 1], roof[i], v3(0, 0, -1));
  // the pedestal and its cross, two balls on theirs
  block(kit, 0, -0.55, 0.5, detail ? [[0, 34.7], [0.12, 36.9]] : [[-0.1, 34.7], [-0.1, 36.28], [-0.02, 36.34], [0, 36.42], [0, 36.52], [-0.05, 36.55], [0.02, 36.68], [0.1, 36.76], [0.1, 36.92], [-0.2, 37.06]]); block(kit, 0, -0.55, 0.26, detail ? [[0, 36.9], [0, 37.3], [0.07, 37.4], [0.07, 37.7]] : [[0.04, 37.04], [-0.05, 37.16], [-0.07, 37.3], [-0.02, 37.42], [0.08, 37.5], [0.08, 37.7]]);
  const bar = (u0: number, u1: number, y0: number, y1: number, h: number) => { const g = facade(kit, 0, -0.55, 0, 1), b = facade(kit, 0, -0.55, 0, -1); g.block(u0, u1, y0, y1, 0, h); b.block(-u1, -u0, y0, y1, 0, h); };
  if (detail) for (const q of [-1, 1]) { const g = facade(kit, 0, -0.55, 0, q); g.panel(-0.16, 0.16, 37.7, 40.92, 0.02); g.panel(-1.15, 1.15, 39.77, 40.07, 0.02); }
  else { bar(-0.16, 0.16, 37.7, 40.92, 0.16); for (const s of [-1, 1]) bar(Math.min(s * 0.16, s * 1.15), Math.max(s * 0.16, s * 1.15), 39.77, 40.07, 0.15); }
  for (const s of [-1, 1]) {
    block(kit, s * 2.94, -0.27, 0.28, detail ? [[0, 33.1], [0.09, 35.07]] : [[0, 33.1], [0, 34.66], [0.05, 34.71], [0.05, 34.8], [0.01, 34.83], [0.1, 34.97], [0.1, 35.1], [-0.08, 35.2]]);
    turned(kit, s * 2.94, -0.27, detail ? [[0.16, 35.07], [0.12, 35.75], [0.26, 36.05], [0, 36.31]] : [[0.2, 35.18], [0.12, 35.34], [0.1, 35.52], [0.18, 35.62], [0.19, 35.7], [0.13, 35.76], [0.2, 35.84], [0.27, 35.96], [0.28, 36.06], [0.24, 36.2], [0.14, 36.29], [0, 36.33]], detail ? 4 : 10);
  }
}

/** A scroll beside the upper order, from the great volute up to the small one. `s`: the side it stands on. */
function scrolled(kit: Kit, s: number, detail: Detail) {
  const f: Facade = facade(kit, 0, 0, 0, 1), p = (u: number, y: number, d: number) => v3(s * u, y, d), { u: cu, y: cy, r } = VOLUTE, n = detail ? 6 : 14;
  const ring = Array.from({ length: n + 1 }, (_, i): P2 => { const a = (-62 + 168 * i / n) * Math.PI / 180; return [cu + Math.cos(a) * r, cy + Math.sin(a) * r]; }), pick = (q: readonly P2[]) => detail ? q.filter((_, i) => i % 3 === 0 || i === q.length - 1) : q, T = pick(BAND.top), L = pick(BAND.low);
  const sill: P2 = [cu + 0.45, TERRACE], crest: readonly P2[] = [[CURL.u, CURL.y + CURL.r], [8.5, CURL.y + CURL.r]], line = [sill, ...ring, ...T, ...crest];
  kit.material = 'stone';
  for (const [d, o] of [[0.02, 1], [THICK, -1]] as const) { // its face and back, in strips down to the terrace or to the side of the front
    for (let i = 1; i < ring.length; i++) { const [a, b] = [ring[i - 1], ring[i]]; kit.tri(p(cu, cy, d), p(...a, d), p(...b, d), v3(0, 0, o)); }
    kit.fan([p(cu, cy, d), p(...sill, d), p(...ring[0], d)], v3(0, 0, o)); kit.fan([p(cu, cy, d), p(cu, TERRACE, d), p(...sill, d)], v3(0, 0, o)); kit.fan([p(cu, cy, d), p(...ring[n], d), p(...T[0], d), p(T[0][0], TERRACE, d), p(cu, TERRACE, d)], v3(0, 0, o));
    for (let i = 0; i + 1 < T.length; i++) { const [a, b] = [T[i], T[i + 1]]; kit.quad(p(a[0], TERRACE, d), p(b[0], TERRACE, d), p(...b, d), p(...a, d), v3(0, 0, o)); }
    { const e = T[T.length - 1]; kit.quad(p(e[0], TERRACE, d), p(8.5, TERRACE, d), p(8.5, crest[1][1], d), p(...e, d), v3(0, 0, o)); }
  }
  const edge = (q: readonly P2[], d: number) => { for (let i = 0; i + 1 < q.length; i++) { const [a, b] = [q[i], q[i + 1]]; kit.quad(p(...a, THICK), p(...b, THICK), p(...b, d), p(...a, d), v3(s * (b[1] - a[1]), a[0] - b[0], 0)); } };
  edge(line.slice(0, n + 2), 0.03); edge([ring[n], ...T], 0.16); edge([T[T.length - 1], ...crest], 0.04);
  if (!detail) { disc(facade(kit, 0, 0, 0, -1), -s * CURL.u, CURL.y, CURL.r, -0.03, -THICK, 10); f.kit.fan(Array.from({ length: 10 }, (_, i) => p(CURL.u + Math.cos(i / 10 * Math.PI * 2) * CURL.r, CURL.y + Math.sin(i / 10 * Math.PI * 2) * CURL.r, 0.03)), f.out); } // the plate of the small volute
  // the band on its face; near at hand it is carved with the volutes (novaArms.ts)
  if (!detail) return;
  const rows = (k: number, d: number) => T.map((a, i) => p(a[0] + (L[i][0] - a[0]) * k, a[1] + (L[i][1] - a[1]) * k, d)); net(f, [rows(0, 0.16), rows(1, 0.14)], f.out); net(f, [rows(1, 0.14), rows(1, 0.02)], v3(0, -1, 0.2));
  disc(f, s * cu, cy, r, 0, 0.16, 6);
}

/** The windows of the upper order behind the terrace, each with a shell in its head. */
const LOW = [0, -1, 1].map((s) => s ? { u: s * BAY, half: 0.9, y0: 17.85, spring: 20.7, rise: 0.84 } : { u: 0, half: 1.34, y0: 17.85, spring: 22.3, rise: 1.45 });
/** A hollow shell over a window: its ribs run from the middle of its foot. */
function shell(f: Facade, u: number, y: number, r: number, rise: number, deep: number, ribs: number) {
  const n = ribs * 2, rows = [0.1, 0.4, 0.72, 0.93, 1].map((t) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n, hollow = deep * Math.sqrt(Math.max(0, 1 - t * t)) + (i % 2 ? 0.055 * t * r : 0) * (t < 1 ? 1 : 0); return f.at(u + Math.cos(a) * r * t, y + Math.sin(a) * rise * t, -0.03 - hollow); }));
  net(f, rows, f.out); disc(f, u, y + 0.02, r * 0.1, -deep, -deep * 0.72, 8);
}
const shells = (f: Facade) => LOW.forEach((o, i) => shell(f, o.u, o.spring, o.half, o.rise, 0.3, i ? 9 : 13));

/** The upper order: walls with their windows, pilasters, cornice, broken pediments, the gable and the scrolls. */
export function novaUpper(kit: Kit, detail: Detail, grilles: boolean) {
  const f = facade(kit, 0, 0, 0, 1), T = detail === 2, n = detail ? 6 : 12; kit.material = 'stone';
  if (T) { far(kit, f); return; }
  const [middle, ...sides] = LOW, upper = [-1, 1].map((s) => ({ u: s * BAY, half: 0.89, y0: 23.5, spring: 26.11, rise: 0 }));
  const near = detail === 0, cut1 = { depth: 0.32, reveal: 'stone' };
  f.wall(-2.1, 2.1, 17.78, 24, [middle], n, cut1); kit.material = 'stone'; f.panel(-2.1, 2.1, 24, CORNICE, 0);
  for (const i of [0, 1]) { const u = sides[i].u; kit.material = 'stone'; f.wall(u - 1.5, u + 1.5, 17.78, 23.3, [sides[i]], n, cut1); kit.material = 'stone'; f.wall(u - 1.5, u + 1.5, 23.3, 26.6, [upper[i]], 2, { depth: near ? 0.46 : 0.22, reveal: 'stone' }); }
  // glass, bars and the white casements
  for (const o of [middle, ...sides]) {
    const top = o.spring - 0.4; kit.material = 'glass'; f.panel(o.u - o.half, o.u + o.half, o.y0, top, -0.26);
    kit.material = 'stone'; kit.quad(v3(o.u - o.half, top, 0.03), v3(o.u + o.half, top, 0.03), v3(o.u + o.half, top, -0.3), v3(o.u - o.half, top, -0.3), DOWN); // the lintel behind the shelf
    if (near) {
      const k = o === middle ? 9 : 7, rows = o === middle ? 11 : 7; kit.material = grilles ? 'iron' : 'white';
      for (let i = 1; i <= k; i++) { const u = o.u - o.half + i * 2 * o.half / (k + 1); f.block(u - 0.022, u + 0.022, o.y0, top, grilles ? -0.12 : -0.25, grilles ? -0.07 : -0.21, false, false); }
      for (let i = 1; i <= rows; i++) { const y = o.y0 + (top - o.y0) * i / (rows + 1); f.panel(o.u - o.half, o.u + o.half, y - 0.016, y + 0.016, grilles ? -0.09 : -0.22); }
    } else { kit.material = 'stoneDark'; f.fill({ ...o, y0: o.spring - 0.2 }, -0.2, n); }
  }
  for (const o of upper) {
    kit.material = 'glass'; const g = facade(kit, 0, near ? -0.25 : 0, 0, 1); g.panel(o.u - o.half, o.u + o.half, o.y0, o.spring, -0.18); if (!near) continue;
    kit.material = 'white'; g.block(o.u - 0.05, o.u + 0.05, o.y0, o.spring, -0.18, -0.1, false, false); for (const s of [-1, 1]) { g.panel(o.u + s * 0.455 - 0.018, o.u + s * 0.455 + 0.018, o.y0, o.spring, -0.14); const e = o.u + s * (o.half - 0.03); g.panel(e - 0.03, e + 0.03, o.y0, o.spring, -0.13); } for (let i = 0; i <= 5; i++) { const y = o.y0 + (o.spring - o.y0) * i / 5 + (i ? i === 5 ? -0.03 : 0 : 0.03), h = i % 5 ? 0.016 : 0.03; g.panel(o.u - o.half, o.u + o.half, y - h, y + h, -0.135); }
  }
  // the frames and the shelves over the windows
  kit.material = 'stone';
  if (near) { shells(f); for (const o of [middle, ...sides]) f.surround(o, o === middle ? 0.34 : 0.22, 0.05, n); }
  const brow = (u: number, half: number, prof: readonly P2[], far1: readonly P2[]) => shelf(kit, u, half, near ? prof : far1);
  brow(0, 1.5, [[0, 21.8], [0.2, 21.84], [0.2, 21.93], [0.23, 21.96], [0.31, 22.05], [0.33, 22.08], [0.33, 22.17], [-0.36, 22.3]], [[0, 21.8], [0.33, 22.05], [0.33, 22.18], [-0.1, 22.22]]);
  brow(0, 1.7, [[0, 23.96], [0.12, 24.01], [0.15, 24.07], [0.15, 24.15], [0.05, 24.18], [0.05, 24.42], [0.1, 24.46], [0.19, 24.55], [0.29, 24.66], [0.37, 24.7], [0.37, 24.86], [0.4, 24.92], [0, 24.95]], [[0, 24], [0.14, 24.12], [0.05, 24.2], [0.05, 24.42], [0.39, 24.7], [0.39, 24.92], [0, 24.95]]);
  for (const s of [-1, 1]) {
    brow(s * BAY, 1.03, [[0, 20.32], [0.14, 20.35], [0.14, 20.43], [0.17, 20.46], [0.22, 20.54], [0.22, 20.62], [-0.36, 20.7]], [[0, 20.34], [0.22, 20.5], [0.22, 20.62], [-0.1, 20.66]]);
    brow(s * BAY, 1.02, [[0, 21.66], [0.1, 21.7], [0.14, 21.74], [0.14, 21.83], [0.1, 21.86], [0.15, 21.93], [0.28, 22.02], [0.31, 22.05], [0.31, 22.19], [0, 22.23]], [[0, 21.68], [0.13, 21.8], [0.31, 22.02], [0.31, 22.19], [0, 22.23]]);
    const o = upper[s < 0 ? 0 : 1]; if (near) { f.surround(o, 0.25, 0.06, 1); f.block(o.u - 1.16, o.u + 1.16, 26.35, 26.41, 0, 0.1); sunk(f, o.u - 0.95, o.u + 0.95, 22.5, 23.27, 0.03, [0.08, 0.08, 0.07], 0.02); }
  }
  pilasters(kit, f, detail);
  // the cornice over them, left open for the arms
  for (const right of [false, true]) {
    const line = right ? mirrored(order) : order, u = right ? 1.95 : -1.95, close = (prof: readonly P2[], z: number) => cut(kit, prof.map(([d, y]) => v3(u, y, z + d)), -0.01, right ? -1 : 1); kit.material = 'stone';
    if (near) { run(kit, right ? mirrored(FRONT) : FRONT, FRIEZE); close(FRIEZE, 0.16); } const top = near ? CORONA : ROUGH; run(kit, line, top); close(top, 0.34); lid(kit, line, 0.41, CORNICE, BACK);
    for (const q of near ? [FRIEZE, CORONA] : [ROUGH]) stop(kit, right ? 8.5 : -8.5, right ? 1 : -1, q);
  }
  for (const s of [-1, 1]) { const end: P2[] = [[-8.5, BACK], [-8.5, 0.34], [-8, 0.34]], line = s < 0 ? end : mirrored(end); run(kit, line, near ? [[0.43, CORNICE - 0.01], [0.48, 28.29], [0.58, 28.37], [0.63, 28.4], [0.63, 28.45]] : [[0.43, CORNICE - 0.01], [0.63, 28.45]]); lid(kit, line, 0.63, 28.45, BACK); const q = s * 8.5; if (near) { stop(kit, q, s, [[0.63, CORNICE - 0.01], [0.63, 28.45]]); cut(kit, [v3(s * 8, CORNICE - 0.01, 0.77), v3(s * 8, 28.29, 0.82), v3(s * 8, 28.37, 0.92), v3(s * 8, 28.45, 0.97)], 0.3, -s); } kit.quad(v3(q + s * 0.63, 28.45, BACK), v3(q + s * 0.63, 28.45, 0.97), v3(q - s * 0.1, 28.45, 0.97), v3(q - s * 0.1, 28.45, BACK), UP); kit.quad(v3(q + s * 0.41, CORNICE, BACK), v3(q + s * 0.41, CORNICE, 0.75), v3(q - s * 0.1, CORNICE, 0.75), v3(q - s * 0.1, CORNICE, BACK), UP); broken(kit, f, s, detail); scrolled(kit, s, detail); }
  kit.material = 'stone'; f.kit.quad(v3(-8.5, 20, BACK), v3(8.5, 20, BACK), v3(8.5, CORNICE, BACK), v3(-8.5, CORNICE, BACK), v3(0, 0, -1));
  gable(kit, f, detail);
  // the arms are carved in novaArms.ts; for the distance their mass
  if (detail) { const line: P2[] = [[1.3, 25.2], [1.9, 25.6], [1.75, 27], [1.5, 28.4], [1.9, 29.1], [1.5, 29.95], [0.2, 30.4]]; for (let i = 0; i + 1 < line.length; i++) { const [[a, y0], [b, y1]] = [line[i], line[i + 1]]; f.kit.quad(f.at(-a, y0, 0.34), f.at(a, y0, 0.34), f.at(b, y1, 0.34), f.at(-b, y1, 0.34), f.out); for (const s of [-1, 1]) f.kit.quad(f.at(s * a, y0, 0), f.at(s * a, y0, 0.34), f.at(s * b, y1, 0.34), f.at(s * b, y1, 0), v3(s * (y1 - y0), a - b, 0)); } }
}

/** Its masses from far off. */
function far(kit: Kit, f: Facade) {
  const slab = (line: readonly P2[], u: number, d0: number, d1: number, sides = true) => { for (let i = 0; i + 1 < line.length; i++) { const [[a, y0], [b, y1]] = [line[i], line[i + 1]]; for (const [d, o] of [[d1, 1], [d0, -1]] as const) kit.quad(v3(u - a, y0, d), v3(u + a, y0, d), v3(u + b, y1, d), v3(u - b, y1, d), v3(0, 0, o)); if (sides) for (const s of [1, -1]) kit.quad(v3(u + s * a, y0, d0), v3(u + s * a, y0, d1), v3(u + s * b, y1, d1), v3(u + s * b, y1, d0), v3(s * (y1 - y0), a - b, 0)); } };
  kit.material = 'stone';
  slab([[12.7, 20.1], [8.6, 23.9], [8.75, 28.4]], 0, BACK, 0.2); for (const s of [-1, 1]) slab([[3.3, 28.4], [1.1, 30.3], [0.1, 34.4]], s * BAY, -0.31, -0.3, false);
  slab([[3.5, 28.4], [4.1, 33], [0.6, 36.9]], 0, BACK, 0.4); slab([[0.2, 36.9], [0.2, 40.92]], 0, -0.56, -0.55, false);
  for (const [a, y] of [[8.75, 28.4], [0.6, 36.9]]) kit.quad(v3(-a, y, BACK), v3(a, y, BACK), v3(a, y, 0.4), v3(-a, y, 0.4), v3(0, 1, 0));
  kit.material = 'glass'; f.panel(-1.3, 1.3, 20.2, 21.8, 0.22);
}
