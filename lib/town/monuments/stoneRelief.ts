import { v3, type MeshKit, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { strokes } from './memorialLetters.ts';

// Cut stone of the statues' pedestals: prisms over a plan, plates of relief, shields and lettering.

export type Plan = [number, number][];

/** An upright prism over a plan given counter-clockwise from above with z to the front. */
export function prism(kit: MeshKit, plan: Plan, z: number, y0: number, y1: number) {
  let area = 0;
  plan.forEach(([x, w], i) => { const [a, b] = plan[(i + 1) % plan.length]; area += x * b - a * w; });
  const p = area < 0 ? [...plan].reverse() : plan;
  p.forEach(([x, w], i) => {
    const [a, b] = p[(i + 1) % p.length];
    kit.quad(v3(x, y0, z + w), v3(a, y0, z + b), v3(a, y1, z + b), v3(x, y1, z + w), v3(b - w, 0, x - a));
  });
}
/** A convex lid. */
export const lid = (kit: MeshKit, plan: Plan, z: number, y: number) => kit.fan(plan.map(([x, w]) => v3(x, y, z + w)), v3(0, 1, 0));

export type Place = (u: number, h: number, d: number) => V3;

/** A convex plate of relief from depth d0 up to d1, a point at the middle may rise to a ridge. */
export function plate(kit: MeshKit, at: Place, pts: Plan, d0: number, d1: number, ridge = 0) {
  const u = pts.reduce((s, p) => s + p[0], 0) / pts.length, h = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const heart = at(u, h, d0), out = at(u, h, d1).sub(heart), top = at(u, h, d1 + ridge);
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length], a = at(...p, d0), b = at(...q, d0), c = at(...q, d1), d = at(...p, d1);
    kit.quad(a, b, c, d, a.clone().add(b).multiplyScalar(0.5).sub(heart));
    if (ridge) kit.fan([d, c, top], out);
  });
  if (!ridge) kit.fan(pts.map(p => at(...p, d1)), out);
}
/** A bent bar of relief: its middle line with half the width at every point. */
export function bar(kit: MeshKit, at: Place, line: [number, number, number][], d0: number, d1: number) {
  const sides = line.map(([u, h, w], i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-1, 1].map(s => [u - (b[1] - a[1]) / l * w * s, h + (b[0] - a[0]) / l * w * s] as [number, number]);
  });
  for (let i = 1; i < line.length; i++) plate(kit, at, [sides[i - 1][0], sides[i][0], sides[i][1], sides[i - 1][1]], d0, d1);
}
/** The outline of a shield, straight above and round below. */
export function escutcheon(w: number, top: number, round: number, n: number): Plan {
  const edge: Plan = [[-w, top]];
  for (let k = 0; k <= n; k++) { const a = Math.PI * (1 + k / n); edge.push([Math.cos(a) * w, round + Math.sin(a) * w]); }
  return [...edge, [w, top]];
}

/** A convex plan drawn in by `inset` (out, when below nought) on every side. */
export function drawn(plan: Plan, inset: number): Plan {
  const n = plan.length, side = plan.map(([x, w], i) => { const [a, b] = plan[(i + 1) % n], l = Math.hypot(a - x, b - w); return [(w - b) / l, (a - x) / l, 0, x, w]; });
  const turn = Math.sign(plan.reduce((s, [x, w], i) => { const [a, b] = plan[(i + 1) % n]; return s + x * b - a * w; }, 0));
  return plan.map((_, i) => {
    const [a, b, , x, w] = side[(i + n - 1) % n], [c, d, , u, v] = side[i], e = a * x + b * w + inset * turn, f = c * u + d * v + inset * turn, q = a * d - b * c;
    return [(e * d - b * f) / q, (a * f - e * c) / q];
  });
}
/** A convex plan with its corners rounded, each by a curve that begins `reach` before the corner. */
export function rounded(plan: Plan, reach: number, n: number): Plan {
  return plan.flatMap(([x, w], i) => {
    const near = ([a, b]: [number, number]) => { const l = Math.hypot(a - x, b - w), t = Math.min(reach, l * 0.49) / l; return [x + (a - x) * t, w + (b - w) * t]; };
    const [a, b] = near(plan[(i + plan.length - 1) % plan.length]), [c, d] = near(plan[(i + 1) % plan.length]);
    return Array.from({ length: n + 1 }, (_, k) => { const t = k / n, s = 1 - t; return [s * s * a + 2 * s * t * x + t * t * c, s * s * b + 2 * s * t * w + t * t * d] as [number, number]; });
  });
}
/** The faces between plans of equal count one above another, bottom to top. */
export function courses(kit: MeshKit, z: number, rings: { y: number; plan: Plan }[]) {
  for (let k = 1; k < rings.length; k++) {
    const { y, plan } = rings[k - 1], { y: h, plan: up } = rings[k], n = plan.length;
    plan.forEach(([x, w], i) => {
      const j = (i + 1) % n, [a, b] = plan[j], [c, d] = up[j], [e, f] = up[i];
      if (Math.hypot(a - x, b - w) + Math.hypot(c - e, d - f) < 1e-6) return;
      const mx = (x + a) / 2, mz = (w + b) / 2, l = Math.hypot(mx, mz), out = v3(mx / l * (h - y), Math.hypot(mx, mz) - Math.hypot((c + e) / 2, (d + f) / 2), mz / l * (h - y));
      kit.quad(v3(x, y, z + w), v3(a, y, z + b), v3(c, h, z + d), v3(e, h, z + f), out);
    });
  }
}
/** A pearl of relief. */
export function pearl(kit: MeshKit, at: Place, u: number, h: number, r: number, d = 0) {
  const o = at(u, h, d); turned(kit, o.x, o.z, [[0, o.y - r], [r * 0.8, o.y - r * 0.6], [r, o.y], [r * 0.8, o.y + r * 0.6], [0, o.y + r]], 8);
}

/** Where a stem of a letter ends in a serif, on the grid of memorialLetters. */
const serifs: Record<string, [number, number][]> = {
  D: [[0, 0], [0, 6]], I: [[2, 0], [2, 6]], N: [[0, 0], [0, 6], [4, 0]], M: [[0, 0], [0, 6], [4, 0], [4, 6]], L: [[0, 0], [0, 6]], V: [[0, 0], [4, 0]], X: [[0, 0], [4, 0], [0, 6], [4, 6]], A: [[0, 6], [4, 6]], J: [[4, 0]],
};
/** One letter with full bows, its level strokes finer than the stems. */
function roman(kit: MeshKit, at: Place, c: string, top: number, d: number, sx: number, sy: number, half: number) {
  const out = at(0, 0, 1).sub(at(0, 0, 0)), even = 'MVX'.includes(c);
  for (const path of (c === 'J' ? '4045362615' : strokes[c]).split(' ')) {
    const p = Array.from({ length: path.length / 2 }, (_, i) => [(Number(path[2 * i]) - 2) * sx, top - Number(path[2 * i + 1]) * sy] as [number, number]);
    const bend = (i: number) => { const [a, b, q] = [p[i - 1], p[i], p[i + 1]], u = Math.atan2(b[1] - a[1], b[0] - a[0]), v = Math.atan2(q[1] - b[1], q[0] - b[0]); return Math.abs(Math.atan2(Math.sin(v - u), Math.cos(v - u))); };
    for (let i = 0; i + 1 < p.length;) {
      let e = i + 1; while (e + 1 < p.length && bend(e) < 1.1) e++;
      const run = p.slice(i, e + 1), mid = (k: number) => [(run[k][0] + run[k + 1][0]) / 2, (run[k][1] + run[k + 1][1]) / 2] as [number, number], line: [number, number][] = [run[0]];
      for (let k = 1; k + 1 < run.length; k++) { const a = mid(k - 1), b = mid(k); for (let n = 0; n <= 5; n++) { const t = n / 5, s = 1 - t; line.push([s * s * a[0] + 2 * s * t * run[k][0] + t * t * b[0], s * s * a[1] + 2 * s * t * run[k][1] + t * t * b[1]]); } }
      line.push(run[run.length - 1]);
      const clean = line.filter((q, k) => !k || Math.hypot(q[0] - line[k - 1][0], q[1] - line[k - 1][1]) > 1e-6), last = clean.length - 1;
      const side = clean.map((q, k) => {
        const a = clean[Math.max(0, k - 1)], b = clean[Math.min(last, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l;
        const w = even ? half : c === 'N' && Math.abs(y) > 0.99 ? half * 0.65 : half * (0.6 + 0.4 * Math.abs(y)), far = k === 0 ? -half / 2 : k === last ? half / 2 : 0;
        return [-1, 1].map((s) => at(q[0] + x * far - y * w * s, q[1] + y * far + x * w * s, d));
      });
      for (let k = 1; k <= last; k++) kit.quad(side[k - 1][0], side[k][0], side[k][1], side[k - 1][1], out);
      i = e;
    }
  }
}
/** Roman capitals set by the width of each letter, `sx` and `sy` a cell of their four-by-six grid. */
export function inscription(kit: MeshKit, at: Place, line: string, top: number, d: number, sx: number, sy: number, half: number, serif = 0, gap = 2.1, more: Record<string, [number, number][]> = {}) {
  const wide = (c: string) => ({ I: 0.6, '.': 0.4, ' ': 1.6, 1: 2, '-': 3 } as Record<string, number>)[c] ?? 4;
  let u = -([...line].reduce((s, c) => s + wide(c) + gap, -gap)) / 2;
  for (const c of line) {
    const middle = (u + wide(c) / 2) * sx, face: Place = (a, h, e) => at(middle + a, h, e);
    if (c === '.') plate(kit, face, [[-half * 1.3, top - sy * 6], [half * 1.3, top - sy * 6], [half * 1.3, top - sy * 6 + half * 2.6], [-half * 1.3, top - sy * 6 + half * 2.6]], 0, d);
    else if (c !== ' ') {
      const plain = c.normalize('NFD')[0];
      roman(kit, face, plain, top, d, sx, sy, half);
      if (plain !== c) bar(kit, face, [[-1.5, 0.8, 0.5], [-0.8, 1.4, 0.8], [0, 1.2, 0.8], [0.8, 0.9, 0.8], [1.5, 1.5, 0.5]].map(([a, b, w]) => [a * sx, top + b * sy, w * half] as [number, number, number]), 0, d); // a tilde
      if (serif) for (const [a, b] of serifs[plain] ?? more[plain] ?? []) { const x = (a - 2) * sx, h = top - b * sy; plate(kit, face, [[x - serif, h - half * 0.4], [x + serif, h - half * 0.4], [x + serif, h + half * 0.4], [x - serif, h + half * 0.4]], 0, d); }
    }
    u += wide(c) + gap;
  }
}
