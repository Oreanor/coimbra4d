import { body, boss, disc, roll, type P2 } from './cruzCarving.ts';
import { facade, measured, UP, v3, type Facade, type V3 } from './cruzKit.ts';
import type { Builder } from '../build.ts';

// The carved arms over the gate of Santa Cruz, 1858-61: two scrolls with garlands, a field with the cross and two kneeling angels, the royal coat below and a closed
// crown. Read off the photographs of 2012, 2017 and 2018 (sites/coimbra-timeline/dossiers/santa-cruz-sculpture.md). Heights are over the sill, `u` from the axis.

/** The middle of the gate, out from the towers' wall. */
export const GATE = 2.84;
const TAU = Math.PI * 2;
type P3 = readonly [number, number, number];
/** As much of a facade as a carving needs. */
type Face = Pick<Facade, 'kit' | 'at' | 'out'>;
/** Half width at a height, from the top down. */
type Row = readonly [y: number, half: number];

/** A place on a smooth line through points, `t` from 0 to 1. */
export function flow(path: readonly P3[], t: number): P3 {
  const k = t * (path.length - 1), i = Math.max(0, Math.min(path.length - 2, Math.floor(k))), q = k - i, g = (j: number) => path[Math.max(0, Math.min(path.length - 1, j))];
  const e = (c: 0 | 1 | 2) => { const [a, b, d, z] = [g(i - 1)[c], g(i)[c], g(i + 1)[c], g(i + 2)[c]]; return b + q * (d - a + q * (2 * a - 5 * b + 4 * d - z + q * (3 * (b - d) + z - a))) / 2; }; return [e(0), e(1), e(2)];
}
/** A smooth net of points, turned to face `out`. */
export function net(f: Face, rows: V3[][], out: V3, round = false) {
  const n = rows[0].length, idx: number[] = [], pts = rows.flat(), a = v3(0, 0, 0), sum = v3(0, 0, 0);
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < (round ? n : n - 1); i++) {
    const p = j * n + i, q = j * n + (i + 1) % n; idx.push(p, q, q + n, p, q + n, p + n);
  }
  if (round) { // away from the middle of the first ring that has any width
    const mid = (r: V3[]) => r.reduce((s, p) => s.add(p), v3(0, 0, 0)).divideScalar(n);
    for (let j = 0; j < rows.length - 1; j++) { const m = mid(rows[j]).add(mid(rows[j + 1])).divideScalar(2); for (let i = 0; i < n; i++) { const p = rows[j][i], q = rows[j][(i + 1) % n], r = rows[j + 1][i]; a.subVectors(q, p).cross(r.clone().sub(p)); sum.x += a.dot(p.clone().sub(m)); } }
  } else for (let i = 0; i < idx.length; i += 3) { a.subVectors(pts[idx[i + 1]], pts[idx[i]]).cross(pts[idx[i + 2]].clone().sub(pts[idx[i]])); sum.x += a.dot(out); }
  if (sum.x < 0) for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
  const same = (p: number, q: number) => pts[p].distanceToSquared(pts[q]) < 1e-10; // (the ends of a limb and of a leaf run into a point)
  f.kit.smoothSurface(pts, new Uint16Array(idx.filter((_, i) => { const k = i - i % 3; return !same(idx[k], idx[k + 1]) && !same(idx[k + 1], idx[k + 2]) && !same(idx[k + 2], idx[k]); })));
}

/** A raised board of a mirrored outline, its edge going back to `back`. `bend` lifts its middle. */
export function board(f: Face, rows: readonly Row[], d: number, back: number | ((y: number, u: number) => number), cols: number, bend = 0) {
  const p = (y: number, w: number, t: number, q: number) => f.at(w * t, y + bend * (1 - t * t), q), b = typeof back === 'number' ? () => back : back;
  net(f, rows.map(([y, w]) => Array.from({ length: cols + 1 }, (_, i) => p(y, w, i / cols * 2 - 1, d))), f.out);
  for (let j = 0; j < rows.length - 1; j++) for (const s of [-1, 1]) {
    const [[y0, w0], [y1, w1]] = [rows[j], rows[j + 1]], out = f.at(s * (y0 - y1), w1 < w0 ? -(w0 - w1) : w1 - w0, 0).sub(f.at(0, 0, 0));
    f.kit.quad(f.at(s * w0, y0, d), f.at(s * w1, y1, d), f.at(s * w1, y1, b(y1, w1)), f.at(s * w0, y0, b(y0, w0)), v3(out.x, 0, out.z).normalize().multiplyScalar(Math.abs(y0 - y1)).add(v3(0, w1 > w0 ? w1 - w0 : w1 - w0, 0)));
  }
  for (const [[y, w], up] of [[rows[0], 1], [rows[rows.length - 1], -1]] as const) for (let i = 0; i < cols; i++) { const s = i / cols * 2 - 1, t = (i + 1) / cols * 2 - 1; f.kit.quad(p(y, w, s, d), p(y, w, t, d), p(y, w, t, b(y, w * t)), p(y, w, s, b(y, w * s)), v3(0, up, 0)); }
}
/** The raised rim of a board. */
export const rim = (f: Facade, rows: readonly Row[], w: number, d: number, up: number) => { for (const s of [-1, 1]) roll(f, rows.map(([y, half]): P2 => [s * (half - w / 2), y]), w, d, d + up); };

/** A limb of a small figure: points with half widths across and along the sight. */
export function limb(f: Face, path: readonly (readonly [u: number, y: number, d: number, ru: number, rd: number])[], n = 8) {
  const ring = ([u, y, d, a, b]: readonly [number, number, number, number, number], i: number): V3[] => {
    const o = path[Math.max(0, i - 1)], e = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(e[0] - o[0], e[1] - o[1]) || 1, x = (e[1] - o[1]) / l, h = -(e[0] - o[0]) / l;
    return Array.from({ length: n }, (_, k) => { const c = Math.cos(k / n * TAU) * a, q = Math.sin(k / n * TAU) * b; return f.at(u + x * c, y + h * c, d + q); });
  };
  const ends = (k: number) => { const [u, y, d] = path[k]; return Array.from({ length: n }, () => f.at(u, y, d)); };
  net(f, [ends(0), ...path.map(ring), ends(path.length - 1)], f.out, true);
}

/** An acanthus leaf along a line: a groove down its middle, its edge in lobes, its tip where the line ends. Closed behind. */
export function leaf(f: Face, path: readonly P3[], w: number, lobes: number) {
  const per = 3, n = lobes * per, at = (t: number) => flow(path, t);
  const rows: V3[][] = [], under: V3[][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, c = at(t), a = at(Math.max(0, t - 0.02)), b = at(Math.min(1, t + 0.02)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l, y = (b[0] - a[0]) / l;
    const lobe = 0.72 + 0.28 * Math.abs(Math.sin((t * lobes) * Math.PI)), half = w / 2 * Math.min(1, 0.45 + t * 1.6) * Math.sqrt(Math.max(0, 1 - t ** 3)) * lobe;
    const p = (s: number, h: number) => f.at(c[0] + x * half * s, c[1] + y * half * s, c[2] + h * w);
    rows.push([p(-1, -0.06), p(-0.55, 0.16), p(-0.16, 0.1), p(0, 0), p(0.16, 0.1), p(0.55, 0.16), p(1, -0.06)]); under.push([p(-1, -0.06), p(1, -0.06)]);
  }
  net(f, rows, f.out); net(f, under, f.out.clone().negate());
}
/** A rose: two rounds of petals and its heart. */
export function rose(f: Face, u: number, y: number, d: number, r: number) {
  const ring = (q: number, h: number, dip: number, turn: number) => Array.from({ length: 9 }, (_, i) => { const a = (i / 8 + turn) * TAU, in_ = i % 2 === 0 ? 1 : 0; return f.at(u + Math.cos(a) * q * (1 - 0.16 * in_), y + Math.sin(a) * q * (1 - 0.16 * in_), d + h - dip * in_); });
  net(f, [ring(r * 0.7, -r * 0.6, 0, 0), ring(r, r * 0.05, r * 0.16, 0), ring(r * 0.5, r * 0.5, r * 0.1, 0.05), ring(r * 0.26, r * 0.34, 0, 0.05), ring(0, r * 0.46, 0, 0)], f.out);
}
export const ball = (f: Face, c: V3, r: number, n = 7, m = 4) => net(f, Array.from({ length: m + 1 }, (_, j) => { const b = (j / m - 0.5) * Math.PI; return Array.from({ length: n }, (_, i) => v3(c.x + Math.cos(i / n * TAU) * Math.cos(b) * r, c.y + Math.sin(b) * r, c.z + Math.sin(i / n * TAU) * Math.cos(b) * r)); }), UP, true);

// The tools of the arms. Only the right side is written down, `side` mirrors it.
const side = (f: Face, s: number): Face => ({ kit: f.kit, out: f.out, at: (u, y, d) => f.at(s * u, y, d) });
/** A face of its own at a place, turned about the upright by `a` away from the axis. */
const turned = (f: Face, [u, y, d]: P3, a: number): Face => { const c = Math.cos(a), n = Math.sin(a), at = (x: number, h: number, z: number) => f.at(u + x * c + z * n, y + h, d - x * n + z * c); return { kit: f.kit, at, out: at(0, 0, 1).sub(at(0, 0, 0)) }; };
const back = (f: Face) => f.out.clone().negate();
const line = (p: readonly P3[], n: number, dd = 0): P3[] => Array.from({ length: n + 1 }, (_, i) => { const [u, y, d] = flow(p, i / n); return [u, y, d + dd]; });
const between = (a: readonly P3[], b: readonly P3[], t: number, dd = 0): P3[] => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t, p[2] + (b[i][2] - p[2]) * t + dd]);
const both = (p: readonly P3[]): P3[] => [...p.slice(1).reverse().map(([u, y, d]): P3 => [-u, y, d]), ...p];
/** Lines of one length laid side by side into one smooth surface. */
const loft = (f: Face, rails: readonly (readonly P3[])[], out = f.out) => net(f, rails.map((r) => r.map((p) => f.at(...p))), out);
/** The side of a raised part, from its outline straight back to `to`. The outline runs down the right side. */
function edge(f: Face, path: readonly P3[], to: number, slim = 1) {
  for (let i = 0; i < path.length - 1; i++) { const [a, b] = [path[i], path[i + 1]]; f.kit.quad(f.at(...a), f.at(...b), f.at(b[0] * slim, b[1], Math.min(b[2] - 1e-3, to)), f.at(a[0] * slim, a[1], Math.min(a[2] - 1e-3, to)), f.at(a[1] - b[1], b[0] - a[0], 0).sub(f.at(0, 0, 0))); }
}
/** A board with a rounded face: half its outline from the top down, its middle standing at `mid`. */
function sheet(f: Face, half: readonly P3[], mid: number, cols: number, to: number, dip = 1, slim = 1) {
  net(f, half.map(([u, y, d]) => Array.from({ length: cols + 1 }, (_, i) => { const t = i / cols * 2 - 1; return f.at(u * t, y, d + (mid - d) * (1 - t * t) ** dip); })), f.out);
  for (const s of [1, -1]) edge(side(f, s), half, to, slim);
}
const across = (path: readonly P3[], i: number): P2 => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
/** A round moulding along a line, `off` of its width to the outer side. */
const bead = (f: Face, path: readonly P3[], w: number, h: number, off = 0) => net(f, path.map((p, i) => { const [x, y] = across(path, i); return [[-0.5, -0.3], [-0.24, 0.9], [0.24, 0.9], [0.5, -0.3]].map(([q, k]) => f.at(p[0] + x * w * (q + off), p[1] + y * w * (q + off), p[2] + h * k)); }), f.out);
/** A band of foliage along a line, hollow between two ribs, closed behind. */
function strap(f: Face, path: readonly P3[], w0: number, w1: number, n: number, deep = 0.03) {
  const l = line(path, n), row = (q: readonly P2[]) => l.map((p, i) => { const [x, y] = across(l, i), w = (w0 + (w1 - w0) * i / n) / 2; return q.map(([s, k]) => f.at(p[0] + x * w * s, p[1] + y * w * s, p[2] + k)); });
  net(f, row([[-1, -deep], [-0.72, 0.005], [0.1, -0.008], [0.8, 0.003], [1, -deep]]), f.out); net(f, row([[-1, -deep], [1, -deep]]), back(f));
}
/** A leaf that rolls over: its outer edge, its inner edge and the hollow between them. */
function curl(f: Face, outer: readonly P3[], inner: readonly P3[], n: number, hollow: number, thick: number) {
  const a = line(outer, n), b = line(inner, n);
  loft(f, [a, between(a, b, 0.14, 0.005), between(a, b, 0.38, -hollow * 0.7), between(a, b, 0.62, -hollow), between(a, b, 0.88, -hollow * 0.35), b]); loft(f, [a, between(a, b, 0.5, -hollow - thick), b], back(f));
}
/** The end of a scroll in a face of its own: a drum, its front a band that winds in to the eye. `fine`: the band with both its edges rounded. */
function scrollEnd(f: Face, r: number, deep: number, from: number, wind: number, n = 24, turns = 1.5, fine = true) {
  const m = fine ? 14 : 7, ring = (q: number, d: number, k = m) => Array.from({ length: k + 1 }, (_, i) => f.at(Math.cos(i / k * TAU) * q, Math.sin(i / k * TAU) * q, d));
  net(f, [ring(r * 0.98, -deep), ring(r * 0.98, -r * 0.05)].map((l) => l.slice(0, -1)), f.out, true); net(f, fine ? [ring(r * 0.98, -r * 0.05), ring(r * 0.62, -r * 0.34), ring(0, -r * 0.34)] : [ring(r * 0.98, -r * 0.3), ring(0, -r * 0.3)], f.out);
  const sec: P2[] = fine ? (r > 0.06 ? [[0, -0.34], [0, -0.02], [0.14, 0], [0.84, 0], [1, -0.03], [1, -0.34]] : [[0, -0.3], [0.1, 0], [0.9, 0], [1, -0.34]]) : [[0, -0.05], [0.5, 0.06], [1, -0.3]];
  net(f, Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = from + wind * t * turns * TAU, q = r * (1 - 0.72 * t ** 1.5), w = r * 0.38 * (1 - 0.55 * t); return sec.map(([c, d]) => f.at(Math.cos(a) * (q - w * c), Math.sin(a) * (q - w * c), d * r)); }), f.out);
  const k = fine ? 7 : 4; net(f, [ring(r * 0.24, -r * 0.34, k), ring(r * 0.2, 0, k), ring(0, r * 0.1, k)], f.out);
}
/** A small pearl. */
function pearl(f: Face, c: V3, r: number, n = 6) { net(f, [[-1, 0], [-0.5, 0.866], [0.5, 0.866], [1, 0]].map(([y, q]) => Array.from({ length: n }, (_, i) => v3(c.x + Math.cos(i / n * TAU) * q * r, c.y + y * r, c.z + Math.sin(i / n * TAU) * q * r))), UP, true); }
/** A plain pointed leaf along a line: two halves rising from the rib, closed behind. */
function frond(f: Face, path: readonly P3[], w: number, n = 5) {
  const l = line(path, n), row = (q: readonly P2[]) => l.map((p, i) => { const [x, y] = across(l, i), t = i / n, h = w / 2 * Math.min(1, 0.5 + t * 1.5) * Math.sqrt(Math.max(0, 1 - t ** 2.6)) * (i % 2 ? 1 : 0.86); return q.map(([s, k]) => f.at(p[0] + x * h * s, p[1] + y * h * s, p[2] + k * w)); });
  net(f, row([[-1, -0.1], [-0.5, 0.16], [0, 0], [0.5, 0.16], [1, -0.1]]), f.out); net(f, row([[-1, -0.1], [1, -0.1]]), back(f));
}
/** A flat-faced block of any outline. */
function slab(f: Face, us: readonly P2[], d0: number, d1: number) {
  f.kit.fan(us.map((p) => f.at(...p, d1)), f.out); const c: P2 = [us.reduce((t, p) => t + p[0], 0) / us.length, us.reduce((t, p) => t + p[1], 0) / us.length];
  us.forEach((p, i) => { const e = us[(i + 1) % us.length]; f.kit.quad(f.at(...p, d0), f.at(...e, d0), f.at(...e, d1), f.at(...p, d1), f.at((p[0] + e[0]) / 2 - c[0], (p[1] + e[1]) / 2 - c[1], 0).sub(f.at(0, 0, 0))); });
}
const rect = (u0: number, y0: number, u1: number, y1: number): P2[] => [[u0, y0], [u1, y0], [u1, y1], [u0, y1]];

// The lines below are [from the axis, over the sill, out of the gate's face], drawn round on the photograph of 2012 and set out by the same line on that of 2018.
/** The field: from under the small scroll to the shoulder, the corner, and in to the coat. */
const FIELD: P3[] = [[0.103, 8.321, 0.3], [0.148, 8.267, 0.278], [0.201, 8.224, 0.254], [0.246, 8.195, 0.25], [0.317, 8.173, 0.247], [0.373, 8.166, 0.246], [0.402, 8.113, 0.245], [0.436, 8.057, 0.247], [0.47, 8.002, 0.249], [0.439, 7.949, 0.255], [0.401, 7.877, 0.263], [0.375, 7.822, 0.265], [0.362, 7.77, 0.255]];
/** The ribbon of the peak, its two lips. */
const PEAK: P3[] = [[0.079, 8.408, 0.31], [0.105, 8.404, 0.304], [0.142, 8.367, 0.293], [0.174, 8.32, 0.28], [0.211, 8.274, 0.265], [0.248, 8.222, 0.25], [0.28, 8.195, 0.24]], PEAK_LOW: P3[] = [[0.1, 8.334, 0.304], [0.122, 8.312, 0.288], [0.148, 8.289, 0.276], [0.19, 8.246, 0.26], [0.222, 8.217, 0.254], [0.25, 8.197, 0.251], [0.29, 8.18, 0.249]];
const COAT: P3[] = [[0.3, 7.772, 0.245], [0.319, 7.718, 0.238], [0.321, 7.674, 0.239], [0.319, 7.629, 0.245], [0.314, 7.583, 0.252], [0.307, 7.52, 0.265], [0.295, 7.457, 0.284], [0.278, 7.38, 0.303], [0.247, 7.317, 0.313], [0.21, 7.272, 0.318], [0.158, 7.23, 0.324], [0.105, 7.202, 0.329], [0.053, 7.17, 0.331], [0.004, 7.137, 0.332]];
const INNER: P3[] = [[0.03, 7.716, 0.358], [0.052, 7.707, 0.358], [0.105, 7.677, 0.356], [0.136, 7.657, 0.355], [0.168, 7.624, 0.352], [0.156, 7.545, 0.35], [0.15, 7.493, 0.35], [0.139, 7.413, 0.352], [0.118, 7.363, 0.356], [0.079, 7.336, 0.36], [0.042, 7.325, 0.361], [0.003, 7.297, 0.363]];
/** The arch under the arms: a cornice standing 0.27 m out, an ovolo, a fillet, two flat bands. [in from the outer line, out of the face], read by the joints of its stones on the same photographs. */
export const ARCH: P2[] = [[0, 0.27], [0.05, 0.25], [0.11, 0.24], [0.12, 0.185], [0.15, 0.165], [0.18, 0.145], [0.185, 0.115], [0.215, 0.085], [0.25, 0.075], [0.28, 0.07], [0.305, 0.058], [0.345, 0.034], [0.35, 0.018], [0.435, 0.018], [0.45, 0.002], [0.65, 0.012], [0.66, 0], [0.75, 0]];
/** A line laid over the arch: no point of it nearer the wall than the moulding there and `up` more. */
const over = (p: readonly P3[], up: number): P3[] => p.map(([u, y, d]) => { const o = 4.9 + 2.42 * Math.sqrt(1 - (u / 2.5) ** 2), i = 4.9 + 1.625 * Math.sqrt(1 - (u / 1.75) ** 2), b = (o - y) / (o - i) * 0.75, k = ARCH.findIndex(([q]) => q >= b), [q0, d0] = ARCH[Math.max(0, k - 1)], [q1, d1] = ARCH[Math.max(0, k)]; return [u, y, b < -0.02 || k < 0 ? d : Math.max(d, (q1 > q0 ? d0 + (d1 - d0) * Math.min(1, Math.max(0, (b - q0) / (q1 - q0))) : d0) + up)]; });
/** What the field and the coat lie on: a hollow with a scaled face above, coming forward to the foliage below. */
const BED: P3[] = [[0.38, 8.27, 0.12], [0.5, 8.14, 0.12], [0.56, 7.98, 0.115], [0.56, 7.86, 0.12], [0.53, 7.775, 0.13], [0.5, 7.732, 0.143], [0.49, 7.714, 0.115], [0.475, 7.66, 0.125], [0.45, 7.56, 0.19], [0.432, 7.46, 0.28], [0.418, 7.4, 0.3], [0.38, 7.33, 0.29], [0.29, 7.25, 0.27], [0.17, 7.17, 0.25], [0.06, 7.11, 0.24]];
/** The band over the coat: the ledge the boys kneel on and the line where the coat begins. */
const LEDGE: P3[] = [[0, 7.893, 0.325], [0.06, 7.888, 0.324], [0.11, 7.875, 0.321], [0.15, 7.852, 0.318], [0.2, 7.828, 0.31], [0.25, 7.816, 0.299], [0.3, 7.814, 0.285], [0.345, 7.8, 0.262]], HEM: P3[] = [[0, 7.802, 0.35], [0.06, 7.802, 0.348], [0.12, 7.798, 0.342], [0.18, 7.791, 0.332], [0.235, 7.783, 0.32], [0.285, 7.773, 0.305], [0.33, 7.758, 0.285], [0.357, 7.744, 0.265]];
/** The great scroll: its back edge, two lips with the hollow between them, and the foot of the lower lip. */
const RIDGE: P3[] = [[0.37, 8.4, 0.25], [0.42, 8.418, 0.252], [0.475, 8.404, 0.259], [0.52, 8.369, 0.26], [0.549, 8.322, 0.26], [0.563, 8.265, 0.257], [0.587, 8.21, 0.242], [0.625, 8.156, 0.23], [0.688, 8.098, 0.22], [0.79, 8.03, 0.19], [0.88, 8.0, 0.16]];
const LIP: P3[] = [[0.385, 8.396, 0.325], [0.43, 8.39, 0.295], [0.47, 8.36, 0.277], [0.493, 8.31, 0.27], [0.515, 8.257, 0.25], [0.535, 8.211, 0.222], [0.562, 8.159, 0.2], [0.6, 8.11, 0.193], [0.65, 8.06, 0.193], [0.735, 7.985, 0.17], [0.84, 7.93, 0.14]];
const LIP2: P3[] = [[0.403, 8.216, 0.2], [0.43, 8.177, 0.194], [0.451, 8.144, 0.186], [0.478, 8.103, 0.178], [0.51, 8.066, 0.174], [0.553, 8.026, 0.173], [0.601, 7.987, 0.168], [0.666, 7.944, 0.146], [0.74, 7.903, 0.11]];
const FOOT: P3[] = [[0.377, 8.2, 0.18], [0.404, 8.162, 0.173], [0.431, 8.122, 0.168], [0.479, 8.063, 0.162], [0.532, 8.016, 0.155], [0.602, 7.966, 0.14], [0.667, 7.915, 0.118], [0.712, 7.868, 0.1], [0.737, 7.812, 0.09]];
/** The ear under the scroll, its two edges. */
const EAR: P3[] = [[0.499, 7.936, 0.12], [0.533, 7.915, 0.134], [0.549, 7.879, 0.137], [0.549, 7.842, 0.137], [0.527, 7.794, 0.137], [0.501, 7.769, 0.134]], EAR2: P3[] = [[0.59, 7.905, 0.1], [0.61, 7.88, 0.097], [0.626, 7.848, 0.092], [0.631, 7.811, 0.084], [0.624, 7.78, 0.079], [0.612, 7.753, 0.075]];
/** The shell: its rim, the rim within, the row of pearls, the last band and the hinge. */
const SHELL: P3[] = [[0.421, 7.427, 0.325], [0.447, 7.459, 0.318], [0.474, 7.486, 0.31], [0.511, 7.525, 0.283], [0.556, 7.572, 0.235], [0.594, 7.594, 0.21], [0.631, 7.598, 0.198], [0.658, 7.586, 0.19], [0.677, 7.56, 0.18]];
const SHELL2: P3[] = [[0.445, 7.425, 0.325], [0.463, 7.443, 0.32], [0.489, 7.461, 0.315], [0.521, 7.485, 0.303], [0.554, 7.504, 0.285], [0.592, 7.524, 0.257], [0.624, 7.534, 0.236], [0.652, 7.533, 0.214], [0.672, 7.515, 0.195]];
const PEARLS: P3[] = [[0.479, 7.437, 0.315], [0.5, 7.445, 0.316], [0.526, 7.452, 0.314], [0.553, 7.461, 0.3], [0.58, 7.47, 0.28], [0.608, 7.473, 0.255], [0.63, 7.465, 0.237], [0.651, 7.432, 0.225]], PEARLS2: P3[] = [[0.49, 7.418, 0.3], [0.511, 7.426, 0.296], [0.533, 7.44, 0.282], [0.554, 7.449, 0.267], [0.572, 7.455, 0.25], [0.59, 7.458, 0.236], [0.609, 7.452, 0.215], [0.621, 7.432, 0.2]], HINGE: P3[] = [[0.43, 7.397, 0.3], [0.52, 7.405, 0.24], [0.61, 7.42, 0.18]];
const BACK = -0.3, SLIM = 0.72;

/** A castle of the coat: its gate house, the tower on it, the dark doors. `a` its turn. */
function castle(f: Face, [u, y, d]: P3, a: number, worn: string) {
  const c = Math.cos(a), n = Math.sin(a), g: Face = { kit: f.kit, out: f.out, at: (p, q, z) => f.at(u + (p * c - q * n) * 0.92, y + (p * n + q * c) * 0.92, z) }, stone = f.kit.material, door = (w: number, h: number, q: number, z: number) => f.kit.fan([[-w, 0], [w, 0], [w, h * 0.65], [w * 0.55, h], [-w * 0.55, h], [-w, h * 0.65]].map(([p, k]) => g.at(p, q + k, z)), f.out);
  slab(g, rect(-0.059, 0, 0.059, 0.012), d - 0.045, d + 0.012); slab(g, [[-0.056, 0.012], [0.056, 0.012], [0.05, 0.068], [-0.05, 0.068]], d - 0.045, d); slab(g, rect(-0.033, 0.068, 0.033, 0.106), d - 0.045, d - 0.006);
  for (const t of [-0.039, 0, 0.039]) { if (t) slab(g, rect(t - 0.011, 0.068, t + 0.011, 0.079), d - 0.045, d); slab(g, rect(t * 0.64 - 0.007, 0.106, t * 0.64 + 0.007, 0.117), d - 0.045, d - 0.006); }
  f.kit.material = worn; door(0.0115, 0.042, 0.013, d + 0.001); door(0.007, 0.027, 0.073, d - 0.005); f.kit.material = stone;
}

/** The winged boy on his knees at the cross, his hands joined. */
function boy(f: Face) {
  limb(f, [[0.208, 7.868, 0.31, 0.058, 0.035], [0.21, 7.9, 0.318, 0.066, 0.046], [0.213, 7.945, 0.32, 0.056, 0.044], [0.21, 7.99, 0.322, 0.047, 0.04], [0.211, 8.035, 0.324, 0.05, 0.04], [0.214, 8.074, 0.318, 0.042, 0.033], [0.208, 8.096, 0.316, 0.018, 0.02]], 10);
  limb(f, [[0.235, 7.915, 0.328, 0.03, 0.03], [0.185, 7.9, 0.336, 0.032, 0.03], [0.142, 7.888, 0.34, 0.021, 0.022]], 8); limb(f, [[0.22, 7.872, 0.316, 0.026, 0.022], [0.27, 7.886, 0.312, 0.022, 0.017], [0.304, 7.88, 0.305, 0.014, 0.012], [0.314, 7.852, 0.302, 0.009, 0.009]], 7); // his knees, and the gown that trails from them
  for (const [a, b] of [[0.008, 0.01], [-0.016, -0.014]]) limb(f, [[0.207 + a, 8.01, 0.354, 0.006, 0.007], [0.205 + a * 1.4, 7.96, 0.356, 0.009, 0.009], [0.2 + a * 2 + b, 7.905, 0.358, 0.008, 0.008]], 5);
  limb(f, [[0.203, 8.09, 0.316, 0.018, 0.02], [0.197, 8.113, 0.322, 0.03, 0.032], [0.199, 8.14, 0.32, 0.036, 0.037], [0.207, 8.165, 0.314, 0.029, 0.03]], 10); // the head, and the curls round it
  for (const [u, y, d, q] of [[0.234, 8.14, 0.316, 0.02], [0.228, 8.16, 0.324, 0.022], [0.207, 8.172, 0.33, 0.021], [0.184, 8.163, 0.332, 0.018], [0.233, 8.117, 0.314, 0.016]]) pearl(f, f.at(u, y, d), q);
  for (const d of [0, -0.028]) limb(f, [[0.24, 8.068, 0.324 + d, 0.018, 0.019], [0.228, 8.02, 0.35 + d, 0.019, 0.02], [0.188, 8.018, 0.362 + d * 0.8, 0.015, 0.016], [0.151, 8.056, 0.358 + d * 0.5, 0.008, 0.01]], 6);
  for (const [u, y, w] of [[0.276, 7.985, 0.05], [0.307, 7.966, 0.05], [0.337, 7.96, 0.045], [0.364, 7.962, 0.04]]) frond(f, [[0.243, 8.08, 0.285], [(0.25 + u) / 2 + 0.016, 8.045, 0.286], [u, y, 0.266]], w, 4);
}

/** The arms on one face of the gate. `near`: in full; otherwise the same outline in plain boards. */
export function gateArms(f: Facade, near: boolean, stone: string, worn: string) {
  const kit = f.kit, few = (l: readonly P3[], ...i: number[]) => near ? l : i.map((k) => l[k]); kit.material = stone;
  const ground = FIELD.map(([u, y, d]): P3 => [u, y, d - 0.012]), bed = few(BED, 0, 2, 4, 7, 10, 12, 14);
  sheet(f, bed, 0.1, near ? 6 : 4, BACK, 2, SLIM); net(f, bed.map(([w, y]) => [f.at(-w * SLIM, y, BACK), f.at(w * SLIM, y, BACK)]), back(f)); kit.quad(f.at(-BED[0][0] * SLIM, BED[0][1], BACK), f.at(BED[0][0] * SLIM, BED[0][1], BACK), f.at(BED[0][0], BED[0][1], BED[0][2]), f.at(-BED[0][0], BED[0][1], BED[0][2]), UP);
  sheet(f, few(ground, 0, 3, 5, 8, 12), 0.283, near ? 6 : 2, 0.11); net(f, FIELD.slice(0, 6).map(([w, y]) => [f.at(-w, y, 0.11), f.at(w, y, 0.11)]), back(f)); sheet(f, few(COAT, 0, 5, 8, 10, 13), 0.34, near ? 8 : 2, 0.12);
  if (near) { const k: P3[] = [[0.034, 8.48, 0.35], [0.034, 8.45, 0.354], [0.048, 8.415, 0.345], [0.064, 8.375, 0.33], [0.064, 8.335, 0.325], [0.05, 8.295, 0.33], [0.026, 8.262, 0.345]]; net(f, k.map(([u, y, d]) => Array.from({ length: 11 }, (_, i) => { const t = i / 5 - 1; return f.at(u * t, y, d + (0.374 - d) * (1 - t * t) + (i % 2 ? 0.004 : -0.005)); })), f.out); for (const s of [1, -1]) edge(side(f, s), k, 0.22); }
  if (near) { const t = both(LEDGE), h = both(HEM); loft(f, [t, between(t, h, 0.35, 0.002), between(t, h, 0.75, 0.004), h, h.map(([u, y, d]): P3 => [u * 0.99, y - 0.008, d - 0.008]), h.map(([u, y, d]): P3 => [u * 0.96, y - 0.012, d - 0.05])]); bead(f, t, 0.019, 0.026); }
  else kit.quad(f.at(-0.34, 7.755, 0.27), f.at(0.34, 7.755, 0.27), f.at(0.3, 7.84, 0.29), f.at(-0.3, 7.84, 0.29), f.out);
  for (const s of [1, -1]) {
    const g = side(f, s), n = near ? 10 : 3, a = line(RIDGE, n), b = line(LIP, n), c = line(LIP2, n), e = line(FOOT, n), move = (l: P3[], d: number): P3[] => l.map(([u, y, q]) => [u, y, q + d]);
    const rails = near ? [move(a, -0.24), a, between(a, b, 0.45, 0.014), b, between(b, c, 0.05, 0.008), between(b, c, 0.15, -0.008), between(b, c, 0.45, -0.034), between(b, c, 0.8, -0.024), between(b, c, 0.94, 0.002), move(c, 0.012), between(c, e, 0.5, 0.008), e, move(e, -0.2)] : [move(a, -0.24), a, b, between(b, c, 0.5, -0.03), c, move(e, -0.2)];
    loft(g, rails); loft(g, [rails[0], rails[rails.length - 1]], back(g)); kit.fan(rails.map((r) => g.at(...r[n])), g.at(1, 0, 0).sub(g.at(0, 0, 0))); slab(g, [[0.74, 7.886], [0.872, 7.886], [0.882, 7.98], [0.74, 7.98]], -0.12, 0.05);
    if (!near) { disc(side(f, s) as Facade, 0.376, 8.305, 0.088, 0.05, 0.33, 8); loft(g, [[SHELL[0], SHELL[4], SHELL[8]], [HINGE[0], HINGE[1], HINGE[2]]]); leaf(g, [[0.2, 7.17, 0.28], [0.38, 7.2, 0.29], [0.52, 7.1, 0.2]], 0.16, 1); slab(g, [[0.5, 7.77], [0.61, 7.75], [0.63, 7.85], [0.56, 7.95], [0.49, 7.93]], 0, 0.11); continue; }
    scrollEnd(turned(g, [0.376, 8.305, 0.322], 0.35), 0.09, 0.13, Math.PI / 2, 1, 19, 1.4);
    // the peak: a small scroll, the ribbon that falls from it and runs on as the rim of the field
    scrollEnd(turned(g, [0.084, 8.366, 0.322], 0.75), 0.045, 0.07, Math.PI / 2, 1, 12, 1.25); { const p = line(PEAK, 8), q = line(PEAK_LOW, 8); loft(g, [move(p, -0.1), p, between(p, q, 0.16, 0.004), between(p, q, 0.34, -0.024), between(p, q, 0.68, -0.026), q]); loft(g, [move(p, -0.1), move(q, -0.1)], back(g)); }
    bead(g, [...line(PEAK_LOW, 4).slice(0, -1), ...FIELD.slice(4, -1)], 0.02, 0.01, -0.3); bead(g, COAT.slice(1), 0.02, 0.006, -0.5); bead(g, INNER, 0.011, 0.005, -0.5);
    // the leaves of the stem: one rolls over to the side, a small one under it, one stands dark behind
    loft(g, [[[0.01, 8.42, 0.35], [0.041, 8.437, 0.346], [0.066, 8.462, 0.356], [0.1, 8.478, 0.355], [0.135, 8.465, 0.35]], [[0.03, 8.37, 0.35], [0.05, 8.392, 0.335], [0.075, 8.408, 0.33], [0.104, 8.425, 0.33], [0.13, 8.438, 0.335]]]);
    curl(g, [[0.018, 8.405, 0.33], [0.041, 8.437, 0.349], [0.066, 8.462, 0.364], [0.099, 8.484, 0.37], [0.135, 8.487, 0.367], [0.16, 8.477, 0.363], [0.177, 8.449, 0.358], [0.174, 8.421, 0.353], [0.158, 8.406, 0.35]], [[0.034, 8.4, 0.33], [0.052, 8.424, 0.338], [0.072, 8.442, 0.344], [0.09, 8.452, 0.348], [0.105, 8.456, 0.35], [0.12, 8.452, 0.35], [0.135, 8.445, 0.35], [0.15, 8.432, 0.347], [0.157, 8.412, 0.346]], 14, 0.018, 0.03);
    curl(g, [[0.036, 8.4, 0.33], [0.069, 8.421, 0.347], [0.099, 8.424, 0.35], [0.116, 8.408, 0.346], [0.113, 8.39, 0.34]], [[0.05, 8.39, 0.33], [0.072, 8.404, 0.34], [0.088, 8.406, 0.343], [0.1, 8.398, 0.34], [0.108, 8.39, 0.338]], 8, 0.008, 0.02);
    curl(g, [[0.158, 8.29, 0.26], [0.162, 8.361, 0.275], [0.169, 8.409, 0.288], [0.186, 8.437, 0.296], [0.211, 8.457, 0.302], [0.242, 8.46, 0.302], [0.281, 8.45, 0.296], [0.311, 8.4, 0.292], [0.302, 8.345, 0.296], [0.275, 8.288, 0.3]], [[0.18, 8.325, 0.27], [0.187, 8.332, 0.272], [0.196, 8.338, 0.274], [0.206, 8.342, 0.276], [0.218, 8.344, 0.278], [0.23, 8.344, 0.28], [0.242, 8.342, 0.282], [0.254, 8.334, 0.286], [0.262, 8.318, 0.29], [0.264, 8.298, 0.296]], 12, 0.06, 0.03);
    frond(g, [[0.15, 8.36, 0.26], [0.175, 8.43, 0.265], [0.198, 8.485, 0.27]], 0.05); frond(g, [[0.18, 8.235, 0.19], [0.2, 8.29, 0.2], [0.222, 8.325, 0.2]], 0.05);
    // the ear: a strip between two rolled edges, a flower on it, leaves over it, a husk below
    const l = line(EAR, 8), r = line(EAR2, 8); loft(g, [move(l, -0.17), l, between(l, r, 0.08, 0.009), between(l, r, 0.2, -0.004), between(l, r, 0.5, -0.016), between(l, r, 0.84, -0.006), between(l, r, 0.93, 0.006), r, move(r, -0.17)]); kit.quad(g.at(...l[8]), g.at(...r[8]), g.at(r[8][0], r[8][1], r[8][2] - 0.17), g.at(l[8][0], l[8][1], l[8][2] - 0.17), v3(0, -1, 0));
    scrollEnd(turned(g, [0.502, 7.911, 0.126], -0.1), 0.027, 0.12, Math.PI / 2, 1, 9, 1.1, false); scrollEnd(turned(g, [0.648, 7.815, 0.03], 1.15), 0.042, 0.14, Math.PI / 2, -1, 14, 1.3, false); rose(g, 0.585, 7.838, 0.108, 0.036);
    for (const [p, w] of [[[[0.552, 7.885, 0.12], [0.549, 7.94, 0.112], [0.535, 7.982, 0.075]], 0.06], [[[0.588, 7.875, 0.115], [0.6, 7.935, 0.11], [0.601, 7.978, 0.07]], 0.065], [[[0.62, 7.855, 0.1], [0.645, 7.915, 0.09], [0.668, 7.945, 0.05]], 0.06], [[[0.63, 7.84, 0.08], [0.672, 7.875, 0.07], [0.706, 7.872, 0.035]], 0.055]] as [P3[], number][]) frond(g, p, w * 1.15);
    limb(g, [[0.492, 7.652, 0.085, 0.012, 0.014], [0.495, 7.685, 0.085, 0.034, 0.026], [0.505, 7.722, 0.08, 0.06, 0.036], [0.51, 7.76, 0.07, 0.07, 0.04]], 8); for (const p of [[[0.492, 7.65, 0.09], [0.452, 7.695, 0.105], [0.424, 7.738, 0.11], [0.41, 7.725, 0.125]], [[0.493, 7.65, 0.095], [0.505, 7.705, 0.12], [0.512, 7.75, 0.125], [0.525, 7.738, 0.145]], [[0.496, 7.65, 0.085], [0.55, 7.69, 0.1], [0.59, 7.736, 0.1], [0.603, 7.72, 0.115]]] as P3[][]) frond(g, p, 0.075, 4);
    // the shell, with the scroll it opens from, its knob and the flower under it
    { const p = [SHELL, SHELL2, PEARLS, PEARLS2, HINGE].map((q) => line(q, 7)); loft(g, [move(p[0], -0.07), p[0], between(p[0], p[1], 0.22, 0.006), between(p[0], p[1], 0.6, -0.014), between(p[1], p[2], 0.15, -0.004), between(p[1], p[2], 0.55, -0.045), p[2], p[3], between(p[3], p[4], 0.3, -0.02), p[4]]); loft(g, [move(p[0], -0.07), move(p[4], -0.02)], back(g)); for (let i = 0; i < 9; i++) { const [u, y, d] = flow(PEARLS, (i + 0.5) / 9); pearl(g, g.at(u, y, d + 0.004), 0.0135, 5); } }
    limb(g, [[0.411, 7.434, 0.285, 0.014, 0.02], [0.416, 7.49, 0.255, 0.02, 0.024], [0.428, 7.54, 0.215, 0.026, 0.026], [0.44, 7.575, 0.18, 0.029, 0.028]], 10); scrollEnd(turned(g, [0.438, 7.583, 0.2], -0.15), 0.031, 0.04, Math.PI / 2, 1, 10, 1.1, false);
    limb(g, [[0.668, 7.585, 0.17, 0.012, 0.014], [0.679, 7.555, 0.17, 0.026, 0.026], [0.682, 7.505, 0.16, 0.022, 0.024], [0.676, 7.468, 0.155, 0.01, 0.012]], 6); rose(g, 0.522, 7.374, 0.255, 0.034); limb(g, [[0.5, 7.43, 0.24, 0.01, 0.01], [0.51, 7.4, 0.25, 0.012, 0.012], [0.52, 7.37, 0.245, 0.01, 0.01]], 6); limb(g, [[0.58, 7.445, 0.17, 0.016, 0.016], [0.65, 7.438, 0.14, 0.018, 0.018], [0.715, 7.426, 0.1, 0.014, 0.014]], 6);
    slab(g, rect(0.44, 7.13, 0.66, 7.52), -0.25, -0.12); scrollEnd(turned(g, [0.625, 7.475, -0.08], 0.1), 0.045, 0.1, Math.PI / 2, 1, 9, 1, false);
    // the pierced foliage that falls over the arch: a thick mat, broad bands and claws on it
    { const u = line([[0, 7.13, 0.27], [0.1, 7.13, 0.27], [0.175, 7.19, 0.27], [0.24, 7.25, 0.265], [0.33, 7.285, 0.262], [0.44, 7.292, 0.255], [0.55, 7.28, 0.24]], 10), d = line([[0, 7.08, 0.27], [0.09, 7.082, 0.265], [0.17, 7.095, 0.255], [0.25, 7.125, 0.25], [0.335, 7.155, 0.245], [0.43, 7.165, 0.235], [0.52, 7.13, 0.2]], 10); loft(g, [move(u, -0.2), ...[u, between(u, d, 0.5, -0.02), d].map((q) => over(q, 0.008)), move(d, -0.2)]); }
    curl(g, over([[0.225, 7.212, 0.3], [0.275, 7.254, 0.305], [0.33, 7.29, 0.303], [0.39, 7.303, 0.3], [0.447, 7.305, 0.298], [0.5, 7.303, 0.29], [0.552, 7.292, 0.275], [0.59, 7.262, 0.262]], 0.045), over([[0.24, 7.195, 0.285], [0.285, 7.228, 0.28], [0.335, 7.25, 0.275], [0.392, 7.262, 0.27], [0.448, 7.268, 0.268], [0.49, 7.266, 0.266], [0.525, 7.258, 0.262], [0.55, 7.238, 0.258]], 0.03), 9, 0.014, 0.04);
    strap(g, over([[0.2, 7.148, 0.3], [0.27, 7.176, 0.298], [0.334, 7.192, 0.29], [0.384, 7.199, 0.283], [0.43, 7.19, 0.276], [0.471, 7.174, 0.263], [0.503, 7.147, 0.239], [0.52, 7.118, 0.217], [0.525, 7.082, 0.2]], 0.04), 0.055, 0.026, 9, 0.05);
    for (const p of [[[0.29, 7.18, 0.285], [0.328, 7.147, 0.266], [0.351, 7.118, 0.242], [0.368, 7.095, 0.218], [0.367, 7.074, 0.208], [0.35, 7.071, 0.205]], [[0.345, 7.185, 0.28], [0.389, 7.157, 0.264], [0.425, 7.137, 0.232], [0.437, 7.108, 0.209], [0.426, 7.084, 0.205], [0.406, 7.089, 0.205]], [[0.412, 7.185, 0.272], [0.455, 7.162, 0.253], [0.491, 7.139, 0.21], [0.509, 7.112, 0.175], [0.5, 7.084, 0.158], [0.48, 7.078, 0.155], [0.467, 7.098, 0.155]]] as P3[][]) strap(g, over(p, 0.035), 0.044, 0.008, 6, 0.035);
    strap(g, over([[0.452, 7.28, 0.27], [0.462, 7.238, 0.262], [0.482, 7.19, 0.258]], 0.045), 0.026, 0.04, 3); frond(g, [[0.23, 7.18, 0.285], [0.303, 7.222, 0.285], [0.37, 7.238, 0.275]], 0.05); frond(g, [[0.25, 7.222, 0.29], [0.312, 7.262, 0.295], [0.39, 7.252, 0.28]], 0.05);
    strap(g, [[0.125, 7.09, 0.305], [0.185, 7.113, 0.294], [0.249, 7.122, 0.282], [0.298, 7.112, 0.277], [0.333, 7.083, 0.262]], 0.042, 0.02, 6, 0.04); strap(g, [[0.17, 7.11, 0.295], [0.205, 7.16, 0.3], [0.225, 7.21, 0.302], [0.265, 7.27, 0.302], [0.303, 7.34, 0.3], [0.33, 7.42, 0.285]], 0.06, 0.025, 7, 0.06);
    boy(g); castle(g, [0.243, 7.642, 0.318], -0.2, worn); castle(g, [0.221, 7.438, 0.324], -0.14, worn); castle(g, [0.103, 7.272, 0.37], -0.64, worn);
  }
  if (near) {
    strap(f, both([[0, 7.106, 0.325], [0.063, 7.108, 0.32], [0.13, 7.118, 0.31], [0.19, 7.175, 0.305], [0.225, 7.215, 0.3]]), 0.032, 0.032, 14, 0.06);
    castle(f, [0, 7.733, 0.374], 0, worn); slab(f, rect(-0.02, 7.885, 0.02, 8.3), 0.25, 0.324); for (const s of [1, -1]) slab(side(f, s), rect(0.02, 8.134, 0.145, 8.158), 0.25, 0.324); // the cross of the canons
    sheet(f, INNER, 0.366, 6, 0.32);
    for (const [u, y] of [[0, 7.638], [-0.098, 7.5], [0, 7.5], [0.098, 7.5], [0, 7.377]]) {
      const d = u ? 0.376 : 0.384; slab(f, [[-0.032, 0.046], [0.032, 0.046], [0.033, -0.014], [0.022, -0.038], [0, -0.05], [-0.022, -0.038], [-0.033, -0.014]].map(([p, q]): P2 => [u + p, y + q]), 0.34, d);
      for (const [p, q] of [[-0.018, 0.027], [0.018, 0.027], [0, 0.006], [-0.017, -0.016], [0.017, -0.016]]) boss(f, u + p, y + q, 0.011, d, d + 0.012);
    }
  }
  // what hangs over the scrolls is black with the weather
  kit.material = worn;
  if (near) for (const s of [1, -1]) {
    const g = side(f, s);
    for (const [u, y, d, r] of [[0.447, 8.445, 0.3, 0.036], [0.58, 8.392, 0.275, 0.032], [0.563, 8.337, 0.275, 0.022], [0.712, 8.248, 0.215, 0.048]]) rose(g, u, y, d, r);
    for (const [w, k, ...p] of [[0.05, 3, [0.43, 8.43, 0.29], [0.41, 8.455, 0.285], [0.388, 8.498, 0.27]], [0.06, 3, [0.43, 8.41, 0.29], [0.4, 8.425, 0.315], [0.357, 8.432, 0.325], [0.327, 8.402, 0.3]], [0.055, 4, [0.43, 8.395, 0.28], [0.404, 8.395, 0.335], [0.362, 8.402, 0.345], [0.323, 8.378, 0.33]], [0.05, 3, [0.455, 8.425, 0.29], [0.495, 8.424, 0.295], [0.522, 8.392, 0.28]], [0.035, 2, [0.48, 8.425, 0.28], [0.5, 8.442, 0.28], [0.515, 8.456, 0.27]], [0.05, 3, [0.52, 8.39, 0.27], [0.55, 8.37, 0.28], [0.575, 8.38, 0.27]],
      [0.05, 3, [0.565, 8.325, 0.265], [0.602, 8.308, 0.275], [0.636, 8.27, 0.262]], [0.036, 2, [0.555, 8.315, 0.275], [0.566, 8.275, 0.285], [0.541, 8.252, 0.268]], [0.06, 3, [0.5, 8.37, 0.262], [0.528, 8.33, 0.282], [0.546, 8.28, 0.278], [0.545, 8.232, 0.26]], [0.055, 3, [0.68, 8.24, 0.235], [0.64, 8.262, 0.26], [0.6, 8.27, 0.265], [0.565, 8.25, 0.258]], [0.05, 3, [0.668, 8.25, 0.23], [0.658, 8.306, 0.245], [0.676, 8.362, 0.228]], [0.032, 2, [0.668, 8.275, 0.235], [0.685, 8.3, 0.24], [0.697, 8.312, 0.232]], [0.045, 3, [0.72, 8.27, 0.22], [0.737, 8.3, 0.235], [0.742, 8.335, 0.222]], [0.05, 2, [0.735, 8.25, 0.21], [0.76, 8.26, 0.225], [0.772, 8.235, 0.215]],
      [0.05, 3, [0.69, 8.21, 0.225], [0.64, 8.195, 0.25], [0.576, 8.165, 0.252]], [0.045, 2, [0.685, 8.2, 0.225], [0.65, 8.165, 0.245], [0.618, 8.14, 0.238]], [0.05, 3, [0.715, 8.205, 0.205], [0.764, 8.15, 0.205], [0.792, 8.085, 0.185]], [0.05, 3, [0.735, 8.205, 0.205], [0.786, 8.165, 0.205], [0.832, 8.105, 0.182]]] as [number, number, ...P3[]][]) frond(g, p, w * 1.4, 3);
    kit.material = stone; for (const [w, ...p] of [[0.045, [0.725, 8.195, 0.205], [0.722, 8.14, 0.212], [0.714, 8.08, 0.18]], [0.045, [0.743, 8.12, 0.19], [0.75, 8.07, 0.185], [0.736, 8.02, 0.15]], [0.045, [0.745, 8.115, 0.19], [0.771, 8.054, 0.188], [0.806, 7.978, 0.145]], [0.04, [0.757, 8.065, 0.16], [0.764, 8.02, 0.155], [0.764, 7.975, 0.125]]] as [number, ...P3[]][]) frond(g, p, w * 1.2, 4); kit.material = worn;
  }
  crown(f, near, stone);
}

const CROWN = 0.277;
/** The closed crown that stands free over the peak: a jewelled band, eight leaves with a pair of curls each and pearls between them, eight half arches rolled at the foot, strung with pearls, the orb and its bronze cross. */
function crown(f: Face, near: boolean, stem: string) {
  const kit = f.kit, D = CROWN, c = f.at(0, 0, D), at = (r: number, y: number, a: number) => v3(c.x + Math.cos(a) * r, y, c.z + Math.sin(a) * r), worn = kit.material, turn = TAU / 8;
  // the stem it is carried on
  kit.material = stem; body(kit, c.x, c.z, 8.3, near ? [[0, 0.03, 0.06], [0.16, 0.03, 0.08], [0.2, 0.036, 0.084], [0.265, 0.047, 0.086], [0.31, 0.05, 0.082]] : [[0, 0.05, 0.08], [0.3, 0.05, 0.08]], near ? 12 : 6); kit.material = worn;
  if (!near) body(kit, c.x, c.z, 8.565, [[0, 0.02, 0.02], [0, 0.19, 0.19], [0.1, 0.22, 0.22], [0.26, 0.32, 0.32], [0.37, 0.24, 0.24], [0.44, 0.06, 0.06], [0.5, 0.05, 0.05]], 8);
  else {
    body(kit, c.x, c.z, 8.6, [[0, 0.055, 0.084], [0.04, 0.06, 0.07], [0.09, 0.03, 0.03], [0.45, 0.022, 0.022]], 8); kit.material = stem; frond(f, [[0, 8.575, D + 0.084], [0, 8.535, D + 0.098], [0, 8.495, D + 0.086]], 0.045, 4); kit.material = worn;
    const n = 20, P: P2[] = [[0.168, 8.575], [0.188, 8.568], [0.196, 8.578], [0.191, 8.59], [0.208, 8.638], [0.18, 8.655], [0.168, 8.575]];
    net(f, P.map(([r, y]) => Array.from({ length: n }, (_, i) => at(r, y, i / n * TAU))), UP, true);
    for (let i = 0; i < 20; i++) pearl(f, at(0.204, 8.652, (i + 0.5) / 20 * TAU), i % 2 ? 0.013 : 0.018, 4);
    for (let i = 0; i < 8; i++) {
      const facing = (a: number): Face => { const q = v3(-Math.sin(a), 0, Math.cos(a)), out = v3(Math.cos(a), 0, Math.sin(a)); return { kit, out, at: (u, y, d) => c.clone().setY(y).addScaledVector(q, u).addScaledVector(out, d) }; }, g = facing(i * turn + Math.PI / 2), h = facing((i + 0.5) * turn + Math.PI / 2);
      for (const [u, w, e] of [[0.02, 0.018, g], [-0.03, 0.01, g], [0.02, 0.01, h], [-0.02, 0.018, h]] as [number, number, Face][]) e.kit.fan([[-w, 0], [0, -0.011], [w, 0], [0, 0.011]].map(([p, q], k) => e.at(u + p, 8.611 + q, k % 2 ? 0.199 : 0.2)), e.out); // stones
      const open = Math.sin(i * turn + Math.PI / 2) * Math.sign(f.out.z || 1) > -0.5; // the three that look at the gate are plain
      if (i % 2 === 0) limb(f, [[0.03, 8.625, 0.03], [0.09, 8.612, 0.036], [0.14, 8.6, 0.034], [0.182, 8.6, 0.026]].map(([q, y, w]) => [Math.cos(i * turn + Math.PI / 2) * q, y, D + Math.sin(i * turn + Math.PI / 2) * q, w, w] as const), 6);
      // a leaf with its tip turned out, between two curls, and a pearl on its stalk
      frond(g, [[0, 8.65, 0.198], [0, 8.7, 0.216], [0, 8.742, 0.248], [0, 8.757, 0.285], [0, 8.738, 0.302]], 0.125, open ? 4 : 2); if (open) for (const s of [1, -1]) { const q = side(g, s); frond(q, [[0.01, 8.675, 0.207], [0.036, 8.726, 0.226], [0.056, 8.724, 0.248]], 0.07, 2); scrollEnd(turned(q, [0.05, 8.688, 0.214], 0.25), 0.03, 0.02, Math.PI * 1.5, -1, 6, 0.9, false); }
      kit.beam(h.at(0, 8.65, 0.198), h.at(0, 8.7, 0.212), 0.014, 0.014, h.out); pearl(h, h.at(0, 8.714, 0.216), 0.019);
      // the half arch: a roll at its foot, then a channel rising to the orb, pearls along it
      const W = 0.045, top = line([[0, 8.9, 0.232], [0, 8.897, 0.205], [0, 8.905, 0.165], [0, 8.925, 0.12], [0, 8.955, 0.08], [0, 8.995, 0.048], [0, 9.04, 0.036]], 5), run = [...Array.from({ length: 8 }, (_, k): P3 => { const a = -1.9 + k / 7 * 3.3; return [0, 8.842 + Math.sin(a) * 0.058, 0.262 + Math.cos(a) * 0.056]; }), ...top];
      const nrm = run.map((_, k): P2 => { const a = run[Math.max(0, k - 1)], b = run[Math.min(run.length - 1, k + 1)], l = Math.hypot(b[2] - a[2], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[2] - a[2]) / l]; }), w = (k: number) => k < 8 ? W : W * (1 - 0.5 * (k - 8) / 5);
      net(g, run.map((p, k) => ((open ? [[-1, -0.018], [-0.88, 0.01], [0, -0.008], [0.88, 0.01], [1, -0.018]] : [[-1, -0.018], [0, 0.006], [1, -0.018]]) as P2[]).map(([u, e]) => g.at(u * w(k), p[1] + nrm[k][1] * e, p[2] + nrm[k][0] * e))), g.out.clone().add(UP)); net(g, run.slice(7).map((p, k) => [-1, 1].map((u) => g.at(u * w(k + 7), p[1] - nrm[k + 7][1] * 0.018, p[2] - nrm[k + 7][0] * 0.018))), v3(0, -1, 0));
      for (const s of [1, -1]) if (!open) kit.fan(run.slice(0, 8).map((p) => g.at(s * W, p[1], p[2])), g.at(s, 0, 0).sub(g.at(0, 0, 0))); else scrollEnd({ kit, out: g.at(s, 0, 0).sub(g.at(0, 0, 0)), at: (x, y, z) => g.at(s * (W + z), 8.842 + y, 0.262 + x) }, 0.052, 0.03, 1.2, -1, 9, 1.25, false);
      for (const [r, y, q] of [[0.3085, 8.77, 0.0245], [0.337, 8.82, 0.0255], [0.312, 8.885, 0.025], [0.262, 8.922, 0.022], [0.21, 8.916, 0.017], [0.155, 8.924, 0.013]]) pearl(g, g.at(0, y, r), q, open ? 5 : 4);
    }
  }
  kit.material = 'limeGrey'; if (near) ball(f, v3(c.x, 9.126, c.z), 0.073, 14, 8); else body(kit, c.x, c.z, 9.126, [[-0.073, 0.01, 0.01], [0, 0.073, 0.073], [0.073, 0.01, 0.01]], 6);
  kit.material = worn;
  if (!near) crownCross(f, false);
}
/** The cross over the crown's orb. */
export function crownCross(f: Face, near: boolean) {
  const kit = f.kit, D = CROWN, stone = kit.material, MID = 9.31;
  // The bronze cross is on the photographs of 1869, 2015, 2017, 2018 and 2026.
  kit.material = 'bronzePatina';
  if (near) { slab(f, [[-0.026, 9.195], [0.026, 9.195], [0.013, MID], [0.026, 9.415], [-0.026, 9.415], [-0.013, MID]], D - 0.009, D + 0.009); slab({ ...f, out: back(f) }, [[-0.026, 9.195], [0.026, 9.195], [0.013, MID], [0.026, 9.415], [-0.026, 9.415], [-0.013, MID]], D + 0.008, D - 0.009); for (const s of [1, -1]) for (const k of [1, -1]) slab({ ...side(f, s), out: f.out.clone().multiplyScalar(k) }, [[0.01, MID - 0.012], [0.05, MID - 0.016], [0.088, MID - 0.032], [0.088, MID + 0.032], [0.05, MID + 0.016], [0.01, MID + 0.012]], D - k * 0.008, D + k * 0.008); }
  else { kit.beam(f.at(0, 9.19, D), f.at(0, 9.415, D), 0.034, 0.02, f.out, [false, true]); kit.beam(f.at(-0.095, MID, D), f.at(0.095, MID, D), 0.034, 0.02, UP, [true, true]); }
  kit.material = stone;
}

/** The key of the arch: a console hollow at the sides with a leafy scroll on each shoulder, a round stem down its middle, the cross before it, over it a mask in foliage with its pendant. */
export function gateKey(f: Facade, near: boolean, stone: string, carved = near) {
  const kit = f.kit; kit.material = stone; if (carved && !near) return;
  const A: P3[] = [[0.29, 7.0, 0.075], [0.273, 6.97, 0.088], [0.254, 6.915, 0.099], [0.217, 6.839, 0.11], [0.203, 6.754, 0.115], [0.201, 6.657, 0.12], [0.203, 6.585, 0.12], [0.214, 6.51, 0.12], [0.232, 6.465, 0.118], [0.262, 6.434, 0.112]], B: P3[] = [[0.235, 7.0, 0.085], [0.217, 6.955, 0.1], [0.178, 6.884, 0.109], [0.156, 6.825, 0.113], [0.138, 6.74, 0.117], [0.137, 6.66, 0.12], [0.14, 6.6, 0.12], [0.148, 6.53, 0.12], [0.161, 6.434, 0.12]], C: P3[] = [[0.15, 7, 0.1], [0.113, 6.949, 0.11], [0.078, 6.887, 0.115], [0.055, 6.815, 0.115], [0.046, 6.754, 0.115], [0.044, 6.68, 0.115], [0.045, 6.6, 0.115], [0.05, 6.52, 0.115], [0.057, 6.434, 0.115]];
  const n = near ? 10 : 3, [a, b, c] = [A, B, C].map((l) => line(l, n)), axis = c.map(([, y]): P3 => [0, y, near ? 0.05 : 0.11]), half = near ? [a.map(([u, y]): P3 => [u, y, -0.02]), a, between(a, b, 0.15, 0.012), between(a, b, 0.4, 0.014), between(a, b, 0.7, 0.01), between(a, b, 0.84, -0.006), b, between(b, c, 0.5, -0.018), c, c.map(([u, y]): P3 => [u * 0.94, y, 0.07])] : [a.map(([u, y]): P3 => [u, y, -0.02]), a, b];
  loft(f, [...half.map((r) => r.map(([u, y, d]): P3 => [-u, y, d])), axis, ...half.slice().reverse()]);
  kit.fan([...half.map((r) => { const [u, y, d] = r[n]; return f.at(-u, y, d); }), ...half.slice().reverse().map((r) => f.at(...r[n]))], v3(0, -1, 0));
  if (!near) return;
  limb(f, [[0, 6.43, 0.085, 0.034, 0.03], [0, 6.52, 0.085, 0.031, 0.03], [0, 6.63, 0.08, 0.027, 0.028], [0, 6.66, 0.07, 0.012, 0.012]], 10);
  slab(f, rect(-0.012, 6.64, 0.012, 6.83), 0.05, 0.145); slab(f, [[-0.012, 6.825], [0.012, 6.825], [0.039, 6.846], [0.039, 6.852], [-0.039, 6.852], [-0.039, 6.846]], 0.06, 0.145); slab(f, rect(-0.03, 6.622, 0.03, 6.642), 0.06, 0.145);
  // the mask, broad and worn flat, and what hangs from its chin
  sheet(f, [[0.05, 7.108, 0.285], [0.062, 7.085, 0.285], [0.066, 7.03, 0.28], [0.06, 6.985, 0.275], [0.042, 6.957, 0.27], [0.031, 6.947, 0.266], [0.029, 6.925, 0.25]], 0.306, 6, 0.1, 0.5);
  for (const s of [1, -1]) {
    const g = side(f, s); slab(g, [[0.012, 6.711], [0.095, 6.711], [0.103, 6.705], [0.103, 6.737], [0.095, 6.731], [0.012, 6.731]], 0.06, 0.145);
    strap(g, [[0.02, 6.945, 0.262], [0.036, 6.92, 0.24], [0.039, 6.885, 0.215], [0.026, 6.852, 0.198], [0.006, 6.832, 0.188]], 0.03, 0.022, 5, 0.03); limb(g, [[0.225, 6.47, 0.095, 0.012, 0.03], [0.25, 6.436, 0.09, 0.02, 0.034], [0.276, 6.432, 0.085, 0.017, 0.032], [0.288, 6.45, 0.08, 0.011, 0.028], [0.279, 6.462, 0.08, 0.007, 0.024]], 6);
    // the leafy scroll of the shoulder
    for (const p of [[[0.045, 7.03, 0.275], [0.075, 7.055, 0.278], [0.115, 7.068, 0.268], [0.155, 7.066, 0.25], [0.18, 7.05, 0.2]], [[0.045, 6.99, 0.27], [0.081, 6.987, 0.27], [0.131, 6.976, 0.25], [0.177, 6.973, 0.2]]] as P3[][]) strap(g, p, 0.034, 0.028, 4, 0.04);
    scrollEnd(turned(g, [0.322, 6.968, 0.085], 0.1), 0.048, 0.1, 0.9, -1, 10, 1.2, false); leaf(g, [[0.335, 7.02, 0.07], [0.268, 7.03, 0.11], [0.211, 7.042, 0.145], [0.18, 7.075, 0.169], [0.188, 7.112, 0.189], [0.222, 7.138, 0.2], [0.262, 7.145, 0.196], [0.27, 7.118, 0.19]], 0.1, 3); leaf(g, [[0.335, 7.015, 0.075], [0.256, 7.012, 0.115], [0.2, 6.996, 0.136], [0.166, 6.97, 0.14], [0.163, 6.945, 0.135]], 0.055, 2);
    // the pierced work between it and the mask
    for (const [w, ...p] of [[0.01, [0.104, 7.1, 0.3], [0.08, 7.072, 0.298], [0.054, 7.04, 0.29]], [0.01, [0.133, 7.1, 0.295], [0.11, 7.074, 0.285], [0.086, 7.051, 0.275]], [0.012, [0.117, 7.104, 0.3], [0.15, 7.09, 0.28], [0.175, 7.085, 0.22], [0.185, 7.09, 0.18]]] as [number, ...P3[]][]) limb(g, p.map(([u, y, d]) => [u, y, d, w, w * 1.3] as const), 6);
  }
}

/** The colours of the gate: washed by 2026, all of it grey before; twelve years old in 1873, its crown and garlands not yet black (a guess). */
export const gateStone = (year: number) => year > 1990 ? { stone: 'marble', worn: 'limeDark' } : { stone: 'limeGrey', worn: year < 1900 ? 'limeSmoke' : 'limeDark' };
/** The carving of both faces near at hand, a mesh of its own (cruzSites.ts). The gate itself draws its boards for the distance. */
export const gateCarving: Builder = (own, it, land, detail, year) => {
  if (detail) return;
  const { kit } = measured('santaCruzArch', own, it, land), { stone, worn } = gateStone(year);
  for (const k of [1, -1]) { const f = facade(kit, 0, GATE + k * 0.39, 0, k); gateKey(f, true, stone); gateArms(f, true, stone, worn); }
};
