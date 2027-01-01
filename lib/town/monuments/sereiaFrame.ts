import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { jet } from '../flow.ts';
import { facade, v3, type Detail, type Facade, type MeshKit } from './modernParts.ts';
import { dice, field, lathe, mirror, skin, spike, SQUARE, statue, type Line } from './sereiaParts.ts';

/**
 * The frame of the cascade of the Sereia garden: an open head with Our Lady in an oval, jambs of thin mouldings that curl up into two brackets under urns and
 * down into two standing scrolls under trumpet bowls.
 *   KNOWN: every outline, to 3 cm: the photograph of 2006 under a net of metres by its solved camera. The frame is not a board: the outer cheeks of jambs, urns and
 *   scrolls are all seen from the axis, so it stands on a hollow plan, a round of R about a point before it, and its foot leans out.
 *   GUESSED: how thick it is, DEEP; its back.
 */
type V3 = ReturnType<typeof v3>;
type P = readonly [number, number];
const PALE = 'carvedAncaPale', R = 5.5, SAG = 0.23;
export const DEEP = 0.55;
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How far forward the sheet of the frame stands at a place of it. */
export const sheet = (u: number, y: number) => R - SAG - Math.sqrt(R * R - Math.min(u * u, 16)) + 0.52 * (1 - smooth(2.3, 4.6, y));
/** A point of the frame: u from the axis as seen from before, y, and d out of the sheet. */
const bent = (u: number, y: number, d: number) => { const k = Math.min(0.7, Math.max(-0.7, u / R)); return v3(u - d * k, y, sheet(u, y) + d * Math.sqrt(1 - k * k)); };
const bentFace = (kit: MeshKit, back = false): Facade => ({ ...facade(kit, 0, 0, 0, back ? -1 : 1), at: back ? (u, y, d) => bent(-u, y, -d) : bent });

/** A curve through its points, `n` steps between two. */
export const spline = <T extends readonly number[]>(pts: readonly T[], n: number): number[][] => pts.slice(1).flatMap((b, i) => {
  const a = pts[i], p = pts[i - 1] ?? a, q = pts[i + 2] ?? b;
  return Array.from({ length: n + (i ? 0 : 1) }, (_, k) => { const t = (k + (i ? 1 : 0)) / n; return a.map((v, j) => 0.5 * (2 * v + (b[j] - p[j]) * t + (2 * p[j] - 5 * v + 4 * b[j] - q[j]) * t * t + (3 * v - p[j] - 3 * b[j] + q[j]) * t ** 3)); });
});

/** The outer edge of a jamb from its bracket down and round its scroll to the eye, and the inner edge as far as it is one; after that the next turn of the scroll is. */
const JAMB: readonly P[] = [[1.76, 6.1], [1.67, 5.8], [1.62, 5.4], [1.6, 5], [1.62, 4.5], [1.69, 4], [1.78, 3.5], [1.88, 3.1], [2, 2.72], [2.15, 2.4], [2.33, 2.2], [2.52, 2.13], [2.68, 2.17]];
const INNER: readonly P[] = [[1.24, 6], [1.22, 5.8], [1.21, 5.4], [1.21, 5], [1.24, 4.5], [1.33, 4], [1.45, 3.45], [1.56, 2.98], [1.7, 2.54], [1.9, 2.2], [2.14, 1.98], [2.4, 1.85], [2.58, 1.81]];
const SCROLL: readonly P[] = [[2.8, 2.2], [3, 2.13], [3.2, 1.95], [3.31, 1.72], [3.32, 1.48], [3.22, 1.22], [3.05, 1.05], [2.86, 1], [2.66, 1.07], [2.52, 1.25], [2.46, 1.48], [2.52, 1.68], [2.63, 1.79], [2.72, 1.82], [2.86, 1.78], [2.95, 1.66], [2.97, 1.54], [2.93, 1.4], [2.84, 1.3], [2.75, 1.29], [2.67, 1.35], [2.64, 1.45], [2.68, 1.53], [2.75, 1.54], [2.79, 1.49], [2.77, 1.45]];
/** The bracket over a jamb, the same way: up, over and in. */
const CURL: readonly P[] = [[1.67, 5.8], [1.75, 6.08], [1.86, 6.3], [1.94, 6.5], [1.96, 6.68], [1.9, 6.83], [1.78, 6.9], [1.65, 6.87], [1.56, 6.77], [1.53, 6.63], [1.57, 6.53], [1.65, 6.47], [1.74, 6.49], [1.83, 6.6], [1.8, 6.72], [1.7, 6.76], [1.62, 6.7], [1.62, 6.61], [1.69, 6.57], [1.75, 6.62], [1.71, 6.66]];
const CURL_IN: readonly P[] = [[1.46, 5.8], [1.53, 6.1], [1.63, 6.34]];

/** Across a jamb from its outer edge: [how far across, how far out]; a new row where an edge is sharp. Two rolls with hollows between them and a broad soft face. */
const MOULD: readonly (readonly P[])[] = [[[0, 0.02], [0.02, 0.08], [0.07, 0.115], [0.14, 0.125], [0.21, 0.11], [0.25, 0.06]], [[0.25, 0.06], [0.27, 0.02], [0.31, 0.015]], [[0.31, 0.015], [0.32, 0.06], [0.37, 0.09], [0.42, 0.09], [0.46, 0.05]], [[0.46, 0.05], [0.475, 0.01]], [[0.475, 0.01], [0.49, 0.045], [0.6, 0.06], [0.78, 0.07], [0.93, 0.055], [1, 0]]];
const PLAIN: readonly (readonly P[])[] = [[[0, 0.02], [0.1, 0.1], [0.3, 0.1], [0.42, 0.04], [0.55, 0.06], [0.9, 0.06], [1, 0]]], SHELL: readonly (readonly P[])[] = [[[0, 0], [0.1, 0.045], [0.35, 0.06], [0.7, 0.04], [1, 0]]];

/** A moulded band between two edges that goes round itself into a scroll. `open`: how many of its points have an inner edge of their own. */
function coil(kit: MeshKit, s: number, outer: readonly P[], inner: readonly P[], eye: P, base: number, rise: number, detail: Detail, free: number) {
  const n = [3, 1, 1][detail], o = spline(outer, n), i = spline(inner, n), own = (inner.length - 1) * n, last = o.length - 1, step = ROUND.get(outer)! * n, way = outer[1][1] < outer[0][1] ? -1 : 1;
  const at = (k: number, d: number, p: readonly number[]) => bent(s * p[0], p[1], d), out = (k: number) => base * Math.min(1, k / own) + rise * Math.max(0, (k - own) / (last - own)), edge = (k: number): readonly number[] => k <= own ? i[k] : k + step <= last ? o[k + step] : eye;
  kit.material = PALE;
  const wound = Math.min(last, own + step), draw = (from: number, to: number, rows: readonly (readonly P[])[], k0 = 1) => { for (const line of rows) skin(kit, Array.from({ length: to - from + 1 }, (_, j) => { const k = from + j, a = o[k], b = edge(k), w = Math.min(1, Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.3) * k0; return line.map(([t, d]) => at(k, out(k) + d * w, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])); }), () => v3(0, 0, 1)); };
  if (detail === 2) { draw(0, last, SHELL); } else { draw(0, wound, detail ? PLAIN : MOULD); if (wound < last) draw(wound, last, SHELL); }
  // the cheeks: the outer one as far as it is free, the inner one of the jamb, the step up to the turn within
  const cheek = (pts: readonly (readonly number[])[], from: number, to: number, low: (k: number) => number, high: (k: number) => number, sign: number) => skin(kit, Array.from({ length: to - from + 1 }, (_, j) => { const k = from + j; return [at(k, low(k), pts[k]), at(k, high(k), pts[k])]; }), (_, j) => { const a = pts[from + j], b = pts[Math.min(to, from + j + 1)]; return v3(s * sign * (b[1] - a[1]), -sign * (b[0] - a[0]), 0); });
  cheek(o, 0, Math.min(last, free * n), () => -DEEP, (k) => out(k) + 0.02, way); cheek(i, 0, own, () => -DEEP, out, -way);
  if (detail < 2) cheek(o, own + step, last, (k) => out(k - step), out, way);
  skin(kit, Array.from({ length: Math.min(last, Math.max(free * n, own + step)) + 1 }, (_, k) => [at(k, -DEEP, o[k]), at(k, -DEEP, k <= own ? i[k] : eye)]), () => v3(0, 0, -1));
}
/** How many points of an edge go to one whole turn of its scroll. */
const WHOLE: readonly P[] = [...JAMB, ...SCROLL], ROUND = new Map<readonly P[], number>([[WHOLE, 13], [CURL, 9]]);

/** Small stones set in the plaster, by the square metre, where `inside` says so. */
export function pebbles(f: Facade, [u0, y0, u1, y1]: readonly [number, number, number, number], d: number | ((u: number, y: number) => number), inside: (u: number, y: number) => boolean, rnd: () => number, dense = 90) {
  const n = Math.round((u1 - u0) * (y1 - y0) * dense), deep = typeof d === 'number' ? () => d : d;
  for (let i = 0; i < n; i++) {
    const u = u0 + (u1 - u0) * rnd(), y = y0 + (y1 - y0) * rnd(), r = 0.024 + 0.02 * rnd(), a = rnd() * 6.3, t = rnd(); if (!inside(u, y)) continue;
    f.kit.material = t < 0.4 ? 'stone' : t < 0.72 ? 'rough' : t < 0.92 ? 'stoneOld' : 'stoneDark'; const z = deep(u, y), top = f.at(u, y, z + r * 0.6), q = Array.from({ length: 4 }, (_, k) => { const b = a + k * Math.PI / 2, l = r * (0.75 + 0.5 * rnd()); return f.at(u + Math.cos(b) * l, y + Math.sin(b) * l, z); });
    for (let k = 0; k < 4; k++) f.kit.tri(q[k], q[(k + 1) % 4], top, f.out);
  }
}
/** A mass of tufa on a face: a low dome with a broken skin. */
export function lump(f: Facade, u: number, y: number, [ru, ry, rd]: readonly [number, number, number], d: number, rnd: () => number, detail: Detail, rough = 0.28, matter = ['rough', 'stoneOld', 'rough', 'stone']) {
  const n = detail ? 7 : 12, m = detail ? 2 : 4, ring = Array.from({ length: m }, (_, j) => Array.from({ length: n }, (_, i) => { const a = (i + j * 0.5) / n * Math.PI * 2, t = (m - j) / m * Math.PI / 2, k = 1 + (rnd() - 0.5) * rough * 2; return f.at(u + Math.cos(a) * ru * Math.sin(t) * k, y + Math.sin(a) * ry * Math.sin(t) * k, d + rd * Math.cos(t) * (1 + (rnd() - 0.5) * rough * 2)); })), top = f.at(u, y, d + rd);
  const put = (a: V3, b: V3, c: V3) => { f.kit.material = matter[Math.floor(rnd() * matter.length)]; f.kit.tri(a, b, c, f.out); };
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = ring[j][i], b = ring[j][(i + 1) % n]; if (j === m - 1) put(a, b, top); else { put(a, b, ring[j + 1][i]); put(b, ring[j + 1][(i + 1) % n], ring[j + 1][i]); } }
}

const OVAL = { y: 7.615, in: [0.57, 0.855], out: [0.77, 1.1] } as const;
/** The head: its outer edge and the inner edge of the smooth border, right half, from the foot up; over them the foot of the smooth field under the cornice. */
const HEAD: readonly P[] = [[1.52, 6.66], [1.34, 6.79], [1.2, 6.98], [1.1, 7.24], [1.04, 7.55], [1.01, 7.9], [1.02, 8.25], [1.06, 8.55], [1.09, 8.76]], LIP: readonly P[] = [[1.3, 6.54], [1.12, 6.74], [0.99, 6.93], [0.91, 7.18], [0.85, 7.45], [0.81, 7.8], [0.8, 8.1], [0.8, 8.4], [0.8, 8.76]], ARCH: readonly P[] = [[0, 8.76], [0.25, 8.74], [0.48, 8.66], [0.66, 8.55], [0.8, 8.42]];

/** Our Lady's oval, its ring, the wall of pebbles round it, the smooth border and the field over it. */
function head(kit: MeshKit, f: Facade, detail: Detail) {
  const near = detail === 0, n = [44, 20, 10][detail], g = bentFace(kit, true), edge = spline(HEAD, [3, 1, 1][detail]) as unknown as P[], lip = spline(LIP, [3, 1, 1][detail]) as unknown as P[], on = (r: P, t: number): P => [Math.cos(t) * r[0], OVAL.y + Math.sin(t) * r[1]];
  // the wall: from the ring out to the border, ray by ray
  const reach = (t: number): P => { const [c, w] = [Math.cos(t), Math.sin(t)], poly: P[] = [[1.3, 6.45], ...lip, [0.8, 8.76], [0, 8.8], ...mirror([...lip].reverse()), [-1.3, 6.45]]; let far = 9; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], ex = b[0] - a[0], ey = b[1] - a[1], det = c * -ey + w * ex; if (Math.abs(det) < 1e-9) return; const k = (a[0] * -ey + (a[1] - OVAL.y) * ex) / det, m = (c * (a[1] - OVAL.y) - w * a[0]) / det; if (k > 0 && m >= -1e-6 && m <= 1 + 1e-6) far = Math.min(far, k); }); return [c * far, OVAL.y + w * far]; };
  const rays = Array.from({ length: n * 2 }, (_, i) => (i + 0.5) / n * Math.PI);
  kit.material = 'rough'; rays.forEach((t, i) => { const q = rays[(i + 1) % rays.length]; kit.quad(f.at(...on(OVAL.out, t), 0), f.at(...on(OVAL.out, q), 0), f.at(...reach(q), 0), f.at(...reach(t), 0), f.out); });
  kit.material = PALE; rays.forEach((t, i) => { const q = rays[(i + 1) % rays.length], m = ([u, y]: P): P => [-u, y]; kit.quad(g.at(...m(on(OVAL.in, t)), DEEP), g.at(...m(on(OVAL.in, q)), DEEP), g.at(...m(reach(q)), DEEP), g.at(...m(reach(t)), DEEP), g.out); });
  // the ring, its moulding from without to within, and the way through
  const ring = (line: readonly P[]) => skin(kit, Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI * 2; return line.map(([k, d]) => f.at(...on([OVAL.out[0] + (OVAL.in[0] - OVAL.out[0]) * k, OVAL.out[1] + (OVAL.in[1] - OVAL.out[1]) * k], t), d)); }), () => f.out);
  if (near) { ring([[0, 0], [0.03, 0.05], [0.09, 0.066]]); ring([[0.09, 0.066], [0.5, 0.072], [0.84, 0.066]]); ring([[0.84, 0.066], [0.95, 0.045], [1, 0.01]]); } else ring([[0, 0], [0.06, 0.07], [1, 0.06]]);
  skin(kit, Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI * 2; return [f.at(...on(OVAL.in, t), 0.01), f.at(...on(OVAL.in, t), -DEEP)]; }), (p) => v3(-p.x, OVAL.y - p.y, 0));
  for (const s of [-1, 1]) {
    // the border, its edges rounded, and the cheek of the head
    for (const line of near ? [[[0, 0.01], [0.05, 0.055], [0.2, 0.07], [0.6, 0.065], [0.92, 0.05], [1, 0]]] as const : [[[0, 0.05], [1, 0.05]]] as const) skin(kit, edge.map((a, i) => line.map(([k, d]) => f.at(s * (a[0] + (lip[i][0] - a[0]) * k), a[1] + (lip[i][1] - a[1]) * k, d))), () => f.out);
    skin(kit, edge.map((a) => [f.at(s * a[0], a[1], -DEEP), f.at(s * a[0], a[1], 0.01)]), (p) => v3(p.x, 0.5, 0));
    kit.quad(f.at(s * 0.8, 6.3, -DEEP), f.at(s * 1.52, 6.3, -DEEP), f.at(s * 1.52, 6.66, -DEEP), f.at(s * 0.8, 6.9, -DEEP), g.out);
    for (let i = 1; i < edge.length; i++) kit.quad(f.at(s * edge[i - 1][0], edge[i - 1][1], -DEEP), f.at(s * lip[i - 1][0], lip[i - 1][1], -DEEP), f.at(s * lip[i][0], lip[i][1], -DEEP), f.at(s * edge[i][0], edge[i][1], -DEEP), g.out);
    for (let i = 1; i < ARCH.length; i++) { const [a, b] = [ARCH[i - 1], ARCH[i]]; kit.quad(f.at(s * a[0], a[1], 0.05), f.at(s * b[0], b[1], 0.05), f.at(s * b[0], 9.27 - b[0] * 0.55, 0.05), f.at(s * a[0], 9.27 - a[0] * 0.55, 0.05), f.out); kit.quad(f.at(s * a[0], a[1], 0), f.at(s * b[0], b[1], 0), f.at(s * b[0], b[1], 0.05), f.at(s * a[0], a[1], 0.05), v3(0, -1, 0)); }
  }
  if (near) { const r = dice(61); pebbles(f, [-1.25, 6.5, 1.25, 8.76], 0, (u, y) => { const t = Math.atan2(y - OVAL.y, u), q = reach(t), l = Math.hypot(u, y - OVAL.y), o = 1 / Math.hypot(Math.cos(t) / (OVAL.out[0] + 0.03), Math.sin(t) / (OVAL.out[1] + 0.03)); return l > o && l < Math.hypot(q[0], q[1] - OVAL.y) - 0.03 && (y < 8.4 || y < 8.76 - 0.5 * u * u); }, r, 420); }
}

/** An urn with a ball on a square foot, turned as the frame is there. */
const turnedBy = (s: number, u: number) => -s * Math.asin(u / R);
const ball = (kit: MeshKit, x: number, y: number, z: number, r: number, n: number) => lathe(kit, x, z, Array.from({ length: 9 }, (_, i) => { const t = -Math.PI / 2 + Math.PI * i / 8; return [Math.max(0, Math.cos(t) * r), y + Math.sin(t) * r] as [number, number]; }), n);
const square = (kit: MeshKit, p: V3, line: readonly P[], turn: number) => turned(kit, p.x, p.z, line.map(([r, y]) => [r * SQUARE, y] as [number, number]), 4, Math.PI / 4 + turn);

/** The cornice: level at its ends, round over the oval, a point in the middle; the needle and two small urns on it. */
function crown(kit: MeshKit, f: Facade, detail: Detail) {
  const T = detail === 2, near = detail === 0, top: P[] = [[0, 9.52], [0.08, 9.44], [0.18, 9.385], [0.32, 9.34], [0.47, 9.285], [0.6, 9.2], [0.7, 9.12], [0.79, 9.05], [1.1, 9.05]], e = top.length - 1;
  // from its upper edge down: [how far down, how far out]
  const rows: readonly (readonly P[])[] = near ? [[[0, 0.21], [0.045, 0.21]], [[0.045, 0.195], [0.085, 0.18], [0.125, 0.135], [0.155, 0.095]], [[0.155, 0.08], [0.2, 0.08]], [[0.2, 0.06], [0.235, 0.05], [0.27, 0.05]]] : [[[0, 0.21], [0.05, 0.19], [0.16, 0.09], [0.27, 0.05]]];
  kit.material = PALE;
  for (const s of [-1, 1]) {
    const at = (i: number, k: number, d: number) => f.at(s * (top[i][0] + (i === e ? d : i ? -k * 0.12 : 0)), top[i][1] - k, d), back = (i: number, k: number, d: number) => f.at(s * (top[i][0] + (i === e ? d : 0)), top[i][1] - k, -DEEP - d * 0.6);
    for (const line of rows) { skin(kit, top.map((_, i) => line.map(([k, d]) => at(i, k, d))), () => v3(0, -0.2, 1)); skin(kit, line.map(([k, d]) => [at(e, k, d), back(e, k, d)]), () => v3(s, -0.2, 0)); }
    skin(kit, top.map((_, i) => [at(i, 0, 0.21), back(i, 0, 0.21)]), () => v3(0, 1, 0)); skin(kit, top.map((_, i) => [back(i, 0, 0.21), back(i, 0.27, 0.05)]), () => v3(0, 0, -1)); skin(kit, top.map((_, i) => [at(i, 0.27, 0.05), back(i, 0.27, 0.05)]), () => v3(0, -1, 0));
    // the back of the wall up to the cornice
    skin(kit, top.map(([u, y]) => [f.at(s * u, 8.7, -DEEP - 0.01), f.at(s * u, y - 0.24, -DEEP - 0.01)]), () => v3(0, 0, -1));
    // the small urn, its foot square, its bowl round
    const p = f.at(s * 0.87, 9, -DEEP / 2), y = 9.04, turn = turnedBy(s, 0.87); square(kit, p, [[0.23, y - 0.1], [0.23, y + 0.17]], turn);
    if (!T) lathe(kit, p.x, p.z, [[0.2, y + 0.17], [0.19, y + 0.19], [0.13, y + 0.24], [0.09, y + 0.3], [0.088, y + 0.33], [0.112, y + 0.35], [0.114, y + 0.4], [0.088, y + 0.43], [0.118, y + 0.46], [0.132, y + 0.55], [0.15, y + 0.64], [0.2, y + 0.74], [0.217, y + 0.84], [0.2, y + 0.92], [0.13, y + 0.99], [0.05, y + 1.01], [0.045, y + 1.02], [0.083, y + 1.06], [0.06, y + 1.12], [0, y + 1.14]], near ? 18 : 8); else square(kit, p, [[0.2, y + 0.17], [0, y + 1.1]], turn);
  }
  if (!T) { const key: Line = [[-0.1, 8.4], [0.1, 8.4], [0.21, 9.12], [-0.21, 9.12]]; field(f, key, 0.19); key.forEach((a, i) => { const b = key[(i + 1) % 4]; kit.quad(f.at(...a, 0), f.at(...b, 0), f.at(...b, 0.19), f.at(...a, 0.19), f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0).sub(f.at(0, 8.75, 0))); }); }
  const c = f.at(0, 9.5, -DEEP / 2);
  square(kit, c, T ? [[0.2, 9.3], [0.3, 10], [0, 11.5]] : [[0.21, 9.2], [0.21, 9.78], [0.12, 9.8], [0.11, 9.85], [0.2, 9.86], [0.27, 9.89], [0.3, 9.93], [0.31, 10.115], [0.2, 10.13], [0.155, 10.22], [0.13, 10.34], [0.115, 10.54], [0.05, 11.38]], 0);
  if (!T) ball(kit, c.x, 11.52, c.z, 0.15, near ? 16 : 7);
}

/** The frame: head, crown, the band under the head, brackets, jambs, scrolls. */
export function frame(kit: MeshKit, detail: Detail, year: number) {
  const near = detail === 0, T = detail === 2, f = bentFace(kit), rnd = dice(23);
  head(kit, f, detail); crown(kit, f, detail);
  // the band under the head, two thin ledges and a roll; it goes from jamb to jamb
  const n = [16, 6, 2][detail], us = Array.from({ length: n + 1 }, (_, i) => -1.66 + 3.32 * i / n), sag = (u: number) => 0.05 * (u / 1.5) ** 2;
  kit.material = PALE;
  const rows: readonly (readonly P[])[] = near ? [[[5.92, 0], [5.935, 0.045], [6.09, 0.045]], [[6.09, -0.01], [6.115, -0.01]], [[6.115, 0.075], [6.13, 0.085], [6.235, 0.085]], [[6.235, 0.01], [6.255, 0.01]], [[6.255, 0.1], [6.275, 0.135], [6.31, 0.145], [6.345, 0.13], [6.365, 0.1]], [[6.365, 0.03], [6.38, 0.03]], [[6.38, 0.055], [6.44, 0.06], [6.5, 0.05], [6.53, 0]]] : [[[5.92, 0], [5.94, 0.06], [6.22, 0.09], [6.3, 0.14], [6.38, 0.06], [6.53, 0]]];
  rows.forEach((line, j) => { skin(kit, us.map((u) => line.map(([y, d]) => f.at(u, y + sag(u), d))), () => f.out); const next = rows[j + 1]; if (next) skin(kit, us.map((u) => [f.at(u, next[0][0] + sag(u), line[line.length - 1][1]), f.at(u, next[0][0] + sag(u), next[0][1])]), () => v3(0, line[line.length - 1][1] < next[0][1] ? -1 : 1, 0)); });
  kit.quad(f.at(-1.66, 5.9, -DEEP), f.at(0, 5.9, -DEEP), f.at(0, 6.9, -DEEP), f.at(-1.66, 6.6, -DEEP), v3(0, 0, -1)); kit.quad(f.at(1.66, 5.9, -DEEP), f.at(0, 5.9, -DEEP), f.at(0, 6.9, -DEEP), f.at(1.66, 6.6, -DEEP), v3(0, 0, -1));
  for (const s of [-1, 1]) {
    coil(kit, s, WHOLE, INNER, [2.735, 1.46], 0, 0.3, detail, 25); coil(kit, s, CURL, CURL_IN, [1.71, 6.655], 0.07, 0.16, detail, 9);
    // the block on the bracket and its urn, square, with a ball
    const p = f.at(s * 1.75, 6.9, -0.22), turn = turnedBy(s, 1.75); kit.material = PALE;
    square(kit, p, T ? [[0.2, 6.7], [0.33, 7.5], [0, 7.95]] : [[0.19, 6.66], [0.19, 6.93], [0.11, 6.94], [0.145, 6.97], [0.15, 7.05], [0.125, 7.07], [0.13, 7.1], [0.175, 7.19], [0.19, 7.3], [0.215, 7.36], [0.33, 7.45], [0.33, 7.52], [0.25, 7.55], [0.13, 7.59], [0.075, 7.65], [0.045, 7.73]], turn);
    if (!T) ball(kit, p.x, 7.86, p.z, 0.118, near ? 14 : 6);
    // the wall of pebbles between the jamb and the falls
    const inn = spline(INNER.slice(0, 11), 1) as unknown as P[]; kit.material = 'rough';
    for (let i = 1; i < inn.length; i++) for (let k = 0; k < (T ? 1 : 3); k++) { const m = T ? 1 : 3, [a, b] = [inn[i - 1], inn[i]], q = (c: P, t: number, d: number) => bent(s * c[0] * t, c[1], d); kit.quad(q(a, 1 - k / m, -0.04), q(a, 1 - (k + 1) / m, -0.04), q(b, 1 - (k + 1) / m, -0.04), q(b, 1 - k / m, -0.04), v3(0, 0.25, 1)); kit.quad(q(a, 1 - k / m, -DEEP), q(a, 1 - (k + 1) / m, -DEEP), q(b, 1 - (k + 1) / m, -DEEP), q(b, 1 - k / m, -DEEP), v3(0, 0, -1)); }
    if (near) pebbles(f, s > 0 ? [0.6, 3.6, 1.35, 5.94] : [-1.35, 3.6, -0.6, 5.94], -0.04, (u, y) => Math.abs(u) < 1.19 + 0.1 * Math.max(0, 4.5 - y), rnd, 420);
    foot(kit, f, s, detail, year);
  }
  // the boss of tufa the water comes out of
  if (!T) { lump(f, 0, 6.16, [0.42, 0.3, 0.3], 0.02, rnd, detail, 0.34); if (near) for (const [u, y, r] of [[-0.3, 6.02, 0.16], [0.28, 6.04, 0.18], [0.02, 6.34, 0.17]] as const) lump(f, u, y, [r, r * 0.85, r], 0.2, rnd, detail, 0.34); }
  statue(kit, 'mary', 0, 7.05, -0.1 - SAG, 0.77, detail);
}

/** What a scroll stands on, and the trumpet bowl on it with its jet; the tufa up the back of the jamb. */
function foot(kit: MeshKit, f: Facade, s: number, detail: Detail, year: number) {
  const near = detail === 0, T = detail === 2, n = near ? 22 : 8, turn = turnedBy(s, 3), p = f.at(s * 2.95, 1.5, -0.14);
  kit.material = 'stoneOld'; square(kit, p, [[0.21, -0.3], [0.21, 0.82], [0.25, 0.84], [0.25, 0.88], [0.24, 0.9], [0.31, 0.92], [0.33, 0.96], [0.33, 1]], turn);
  kit.material = PALE; square(kit, p, [[0.2, 1.9], [0.2, 2.39]], turn); const x = p.x, z = p.z;
  if (T) { turned(kit, x, z, [[0.2, 2.39], [0.2, 2.9], [0.66, 3.7], [0, 3.66]], 7); return; }
  lathe(kit, x, z, [[0.2, 2.39], [0.215, 2.41], [0.225, 2.46], [0.215, 2.52], [0.16, 2.6], [0.135, 2.67], [0.14, 2.71], [0.215, 2.72], [0.23, 2.755], [0.215, 2.79], [0.19, 2.8], [0.19, 2.83], [0.208, 2.85], [0.2, 2.87], [0.205, 2.95], [0.225, 3.1], [0.262, 3.24], [0.335, 3.4], [0.45, 3.51], [0.6, 3.575], [0.655, 3.59], [0.672, 3.63], [0.665, 3.69], [0.635, 3.715], [0.59, 3.7], [0.5, 3.64], [0, 3.6]], n);
  if (near) { kit.material = 'water'; turned(kit, x, z, [[0.57, 3.685], [0, 3.685]], 16); jet(kit, v3(x, 3.69, z), v3(x + 0.05, 3.688, z + 0.05), 0.1, year < 1990 ? 8.8 : 1.1, year < 1990 ? 0.03 : 0.022); }
  const rnd = dice(31 + s), line = spline(JAMB.slice(2, 11), near ? 3 : 1);
  for (const [u, y] of line) for (let k = 0; k < (near ? 2 : 1); k++) { kit.material = rnd() < 0.6 ? 'rough' : 'stoneOld'; const d = -0.12 - 0.34 * rnd(), w = (near ? 0.11 : 0.2) * (0.8 + 0.5 * rnd()); spike(kit, f.at(s * (u - 0.02), y - 0.1, d), f.at(s * (u + 0.13 + 0.1 * rnd()), y + 0.16 + 0.16 * rnd(), d), w, w * 0.55, rnd); }
}
