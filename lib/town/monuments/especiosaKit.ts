import { DOWN, UP, v3 } from './medievalKit.ts';
import { net } from './cruzArms.ts';
import { side, type Face, type P2 } from './novaArms.ts';

// The mason's tools of Porta Especiosa: they work in any frame [along the face, up, out of it], a mirrored one too, so that one half of the portal is written down.

export type Frame = Face;
export { side };
const way = (q: Frame, u: number, y: number, d: number) => q.at(u, y, d).sub(q.at(0, 0, 0));
export const moved = (q: Frame, u: number, y: number, d: number): Frame => ({ kit: q.kit, out: q.out, at: (a, b, c) => q.at(u + a, y + b, d + c) });
/** A frame on a slanting wall: from `a` to `b` of the plan [u, d] of q, its first number counted from a. */
export function slant(q: Frame, a: P2, b: P2): Frame & { long: number } {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / long, z = (b[1] - a[1]) / long, n: P2 = x >= 0 ? [-z, x] : [z, -x];
  return { kit: q.kit, long, out: way(q, n[0], 0, n[1]), at: (s, y, d) => q.at(a[0] + x * s + n[0] * d, y, a[1] + z * s + n[1] * d) };
}
export const plate = (q: Frame, u0: number, u1: number, y0: number, y1: number, d: number) => q.kit.quad(q.at(u0, y0, d), q.at(u1, y0, d), q.at(u1, y1, d), q.at(u0, y1, d), q.out);
/** A block on a face; `less`: the sides nobody sees, of l(eft) r(ight) t(op) b(ottom). */
export function block(q: Frame, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number, less = '') {
  const { kit, at } = q; if (u1 < u0) [u0, u1] = [u1, u0]; plate(q, u0, u1, y0, y1, d1);
  for (const [k, u, e] of [['l', u0, -1], ['r', u1, 1]] as const) if (!less.includes(k)) kit.quad(at(u, y0, d0), at(u, y0, d1), at(u, y1, d1), at(u, y1, d0), way(q, e, 0, 0));
  for (const [k, y, e] of [['b', y0, DOWN], ['t', y1, UP]] as const) if (!less.includes(k)) kit.quad(at(u0, y, d0), at(u1, y, d0), at(u1, y, d1), at(u0, y, d1), e);
}
/** A straight moulding with its returns: [out, up] from below, out of the face at `d`; on the returns it stands out as far as on the front. */
export function band(q: Frame, u0: number, u1: number, prof: readonly P2[], d = 0, returns = 'lr') {
  const { kit, at } = q, l = returns.includes('l') ? 1 : 0, r = returns.includes('r') ? 1 : 0;
  for (let i = 0; i + 1 < prof.length; i++) {
    const [[a, y], [b, z]] = [prof[i], prof[i + 1]], up = (x: number) => v3(0, x, 0);
    kit.quad(at(u0 - l * a, y, d + a), at(u1 + r * a, y, d + a), at(u1 + r * b, z, d + b), at(u0 - l * b, z, d + b), q.out.clone().multiplyScalar(z - y).add(up(a - b)));
    for (const [on, u, e] of [[l, u0, -1], [r, u1, 1]] as const) if (on) kit.quad(at(u + e * a, y, d), at(u + e * a, y, d + a), at(u + e * b, z, d + b), at(u + e * b, z, d), way(q, e * (z - y), 0, 0).add(up(a - b)));
  }
}
/** A body turned about an upright axis out of the face: [radius, up] from below. n = 4 makes it square, its faces to the front, the radius half its side. */
export function pole(q: Frame, u: number, d: number, rows: readonly P2[], n: number, { flat = 1, smooth = n > 5 }: { flat?: number; smooth?: boolean } = {}) {
  const k = n === 4 ? Math.SQRT2 : 1, turn = n === 4 ? Math.PI / 4 : Math.PI / n, ring = ([r, y]: P2) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + turn; return q.at(u + Math.cos(a) * r * k, y, d + Math.sin(a) * r * k * flat); });
  const R = rows.map(ring), mid = q.at(u, 0, d);
  if (smooth) { // a hard edge wherever the profile turns sharply
    const e = q.at(u + 1, 0, d).sub(mid), turned = q.at(u, 0, d + 1).sub(mid).cross(UP).dot(e) < 0;
    let from = 0; const sharp = (i: number) => { const [a, b, c] = [rows[i - 1], rows[i], rows[i + 1]], x = [b[0] - a[0], b[1] - a[1]], y = [c[0] - b[0], c[1] - b[1]]; return (x[0] * y[0] + x[1] * y[1]) / (Math.hypot(...x) * Math.hypot(...y) || 1) < 0.72; };
    for (let i = 1; i < R.length; i++) if (i === R.length - 1 || sharp(i)) {
      const idx: number[] = []; for (let j = 0; j < i - from; j++) for (let k = 0; k < n; k++) { const [v, w] = [j * n + k, j * n + (k + 1) % n]; idx.push(...(turned ? [v, w + n, w, v, v + n, w + n] : [v, w, w + n, v, w + n, v + n])); }
      q.kit.smoothSurface(R.slice(from, i + 1).flat(), new Uint16Array(idx)); from = i;
    }
    return;
  }
  for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < n; j++) { const e = (j + 1) % n, o = R[i][j].clone().add(R[i][e]).add(R[i + 1][j]).add(R[i + 1][e]).multiplyScalar(0.25).sub(mid).setY(0), rise = rows[i + 1][1] - rows[i][1]; q.kit.quad(R[i][j], R[i][e], R[i + 1][e], R[i + 1][j], o.lengthSq() > 1e-12 ? o.normalize().multiplyScalar(rise).add(v3(0, rows[i][0] - rows[i + 1][0], 0)) : UP); }
}
/** Rings about a middle on the face: [radius, out, its height if it is no circle] from the outer edge in; between two angles. */
export function rings(q: Frame, u: number, yc: number, cut: readonly (readonly [number, number, number?])[], n: number, a0 = 0, a1 = Math.PI) {
  const p = (i: number, [r, d, h = r]: readonly [number, number, number?]) => { const a = a0 + (a1 - a0) * i / n; return q.at(u + Math.cos(a) * r, yc + Math.sin(a) * h, d); };
  for (let j = 0; j + 1 < cut.length; j++) { const [[r, d], [s, e]] = [cut[j], cut[j + 1]]; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + 0.5) / n; q.kit.quad(p(i, cut[j]), p(i + 1, cut[j]), p(i + 1, cut[j + 1]), p(i, cut[j + 1]), way(q, Math.cos(a) * (e - d), Math.sin(a) * (e - d), 0).addScaledVector(q.out, r - s)); } }
}
/** A flat disc or half disc. */
export const disc = (q: Frame, u: number, y: number, r: number, d: number, n: number, a0 = 0, a1 = Math.PI * 2) => q.kit.fan(Array.from({ length: a1 - a0 > 6 ? n : n + 1 }, (_, i) => q.at(u + Math.cos(a0 + (a1 - a0) * i / n) * r, y + Math.sin(a0 + (a1 - a0) * i / n) * r, d)), q.out);
export type Hollow = { u: number; half: number; foot: number; spring: number; deep: number; /** ribs of the shell in its head */ ribs?: number };
/** A wall with an arched hollow in it, half round in plan, a quarter of a sphere or a shell in its head. */
export function niche(q: Frame, u0: number, u1: number, y0: number, y1: number, h: Hollow, n: number, back: string) {
  const { kit, at } = q, { u, half, foot, spring, deep, ribs = 0 } = h, keep = kit.material; if (ribs) n = ribs * 2;
  const p = (i: number) => { const a = Math.PI * (1 - i / n); return [u + Math.cos(a) * half, spring + Math.sin(a) * half] as const; };
  if (y0 < foot) plate(q, u0, u1, y0, foot, 0); plate(q, u0, u - half, foot, spring, 0); plate(q, u + half, u1, foot, spring, 0);
  kit.quad(at(u0, spring, 0), at(u - half, spring, 0), at(u - half, y1, 0), at(u0, y1, 0), q.out); kit.quad(at(u + half, spring, 0), at(u1, spring, 0), at(u1, y1, 0), at(u + half, y1, 0), q.out);
  for (let i = 0; i < n; i++) { const [a, b] = [p(i), p(i + 1)]; kit.quad(at(a[0], a[1], 0), at(b[0], b[1], 0), at(b[0], y1, 0), at(a[0], y1, 0), q.out); }
  kit.material = back;
  const m = ribs ? ribs * 2 : n, c = (i: number, r = 1) => { const a = Math.PI * (1 - i / m); return [u + Math.cos(a) * half * r, -Math.sin(a) * deep * r] as const; };
  net(q, [foot, spring].map((y) => Array.from({ length: m + 1 }, (_, i) => at(c(i)[0], y, c(i)[1]))), q.out);
  kit.fan(Array.from({ length: m + 1 }, (_, i) => at(c(i)[0], foot, c(i)[1])), UP);
  const rows = ribs ? 5 : Math.round(n / 2); // the head, from its root at the back of the springing out to the arch
  net(q, Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: m + 1 }, (_, i) => {
    if (!ribs) { const e = j / rows * Math.PI / 2, [x, z] = c(i); return at(u + (x - u) * Math.cos(e), spring + Math.sin(e) * half, z * Math.cos(e)); }
    const e = j / rows * Math.PI / 2, a = Math.PI * (1 - i / m), fold = i % 2 || i === 0 || i === m ? 0 : 1, r = Math.sin(e) * half * (j === rows ? 1 : 1 - 0.07 * fold * Math.sin(e)); return at(u + Math.cos(a) * r, spring + Math.sin(a) * r, -Math.cos(e) * deep + fold * 0.045 * Math.sin(e * 2));
  })), q.out); kit.material = keep;
}
/** A fluted face: n hollows between narrow fillets. */
export function flutes(q: Frame, u0: number, u1: number, y0: number, y1: number, d: number, n: number, deep: number, round = 3) {
  const w = (u1 - u0) / n, f = w * 0.22, line: P2[] = [[u0, d]]; for (let i = 0; i < n; i++) { const a = u0 + w * i + f / 2, b = a + w - f; for (let k = 0; k <= round; k++) { const t = k / round; line.push([a + (b - a) * t, d - deep * Math.sin(t * Math.PI)]); } } line.push([u1, d]);
  for (let i = 0; i + 1 < line.length; i++) { const [[a, e], [b, g]] = [line[i], line[i + 1]]; q.kit.quad(q.at(a, y0, e), q.at(b, y0, g), q.at(b, y1, g), q.at(a, y1, e), q.out.clone().multiplyScalar(Math.abs(b - a)).add(way(q, e - g, 0, 0))); }
}
/** Rectangles one in another, each [inset, out]: a frame, a sunk or raised panel; the last one is closed. */
export function tray(q: Frame, u0: number, u1: number, y0: number, y1: number, steps: readonly P2[], closed = true) {
  const { kit, at } = q, c = ([i, d]: P2) => [at(u0 + i, y0 + i, d), at(u1 - i, y0 + i, d), at(u1 - i, y1 - i, d), at(u0 + i, y1 - i, d)], outs: P2[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  for (let j = 0; j + 1 < steps.length; j++) { const [a, b] = [c(steps[j]), c(steps[j + 1])], fall = steps[j][1] - steps[j + 1][1]; for (let k = 0; k < 4; k++) kit.quad(a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k], way(q, outs[k][0] * -fall, outs[k][1] * -fall, 0).addScaledVector(q.out, steps[j + 1][0] - steps[j][0])); }
  if (closed) { const e = c(steps[steps.length - 1]); kit.quad(e[0], e[1], e[2], e[3], q.out); }
}
/** A plate cut to an outline, its edge running back to `d0`; the outline may be hollow: it is filled from `heart`. */
export function cutout(q: Frame, line: readonly P2[], d0: number, d1: number, heart: P2) {
  const { kit, at } = q, n = line.length; let area = 0; line.forEach(([a, b], i) => { const [c, d] = line[(i + 1) % n]; area += a * d - b * c; }); const s = Math.sign(area);
  for (let i = 0; i < n; i++) { const [a, b] = [line[i], line[(i + 1) % n]]; kit.tri(at(...heart, d1), at(...a, d1), at(...b, d1), q.out); kit.quad(at(...a, d0), at(...b, d0), at(...b, d1), at(...a, d1), way(q, s * (b[1] - a[1]), -s * (b[0] - a[0]), 0)); }
}
/** Fewer points for the middle distance: those of a profile that stand farther than `by` from the line of their neighbours. */
export function plain<T extends readonly [number, number]>(prof: readonly T[], by = 0.05): T[] {
  if (prof.length < 3) return [...prof]; const [a, b] = [prof[0], prof[prof.length - 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let far = 0, at = 0;
  prof.forEach((p, i) => { const e = Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / l; if (i && i < prof.length - 1 && e > far) { far = e; at = i; } });
  return far < by ? [a, b] : [...plain(prof.slice(0, at + 1), by), ...plain(prof.slice(at), by).slice(1)];
}
