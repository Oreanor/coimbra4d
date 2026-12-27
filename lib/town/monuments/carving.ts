import { turned, type Facade, type V3 } from './medievalKit.ts';

/** Carved stone on a front: stems, ropes, chains, leaves. All is measured from a middle `u` of the front: [across, up], and how far it stands out. */
export type P2 = readonly [number, number];
export type Carver = ReturnType<typeof carver>;

export function carver(f: Facade, u: number, near: boolean) {
  const { kit } = f, at = ([a, y]: P2, d: number) => f.at(u + a, y, d);
  /** A round stem through points, `n` sides; its thickness may change from point to point. */
  const tube = (pts: readonly V3[], r: number | readonly number[], n: number, closed = false, ends = true) => {
    const last = pts.length - 1, rings = pts.map((p, i) => {
      const along = pts[closed ? (i + 1) % pts.length : Math.min(i + 1, last)].clone().sub(pts[closed ? (i + last) % pts.length : Math.max(i - 1, 0)]).normalize();
      const a = f.out.clone().addScaledVector(along, -f.out.dot(along)); if (a.lengthSq() < 1e-4) a.set(0, 1, 0);
      const b = along.clone().cross(a.normalize()), w = typeof r === 'number' ? r : r[i];
      return Array.from({ length: n }, (_, k) => { const q = (k + 0.5) / n * Math.PI * 2; return p.clone().addScaledVector(a, Math.cos(q) * w).addScaledVector(b, Math.sin(q) * w); });
    });
    for (let i = 0; i < (closed ? pts.length : last); i++) {
      const [A, B] = [rings[i], rings[(i + 1) % rings.length]], c = pts[i].clone().add(pts[(i + 1) % pts.length]).multiplyScalar(0.5);
      for (let k = 0; k < n; k++) { const j = (k + 1) % n, m = A[k].clone().add(A[j]).add(B[k]).add(B[j]).multiplyScalar(0.25); kit.quad(A[k], A[j], B[j], B[k], m.sub(c)); }
    }
    if (!closed && ends) for (const [i, q] of [[0, 1], [last, last - 1]]) for (let k = 0; k < n; k++) kit.tri(pts[i], rings[i][k], rings[i][(k + 1) % n], pts[i].clone().sub(pts[q]));
  };
  const rod = (line: readonly P2[], w: number, d: number, n = near ? 6 : 4) => tube(line.map((p) => at(p, d)), w / 2, n);
  /** A stem with swellings: [across, up, half its thickness]. */
  const bough = (line: readonly (readonly [number, number, number])[], d: number, n = near ? 7 : 4) => tube(line.map(([a, y]) => at([a, y], d)), line.map((p) => p[2]), n);
  const knob = (a: number, d: number, rows: [number, number][], n = near ? 7 : 5) => { const p = f.at(u + a, 0, d); turned(kit, p.x, p.z, rows, n); };
  /** Points along a line at even steps, with the way it runs there. */
  const walk = (line: readonly P2[], step: number) => {
    const out: { p: P2; t: P2 }[] = []; let rest = 0;
    for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; let s = rest; for (; s < l; s += step) out.push({ p: [a[0] + t[0] * s, a[1] + t[1] * s], t }); rest = s - l; }
    return out;
  };
  /** Two strands laid about one another along a line. */
  const rope = (line: readonly P2[], r: number, thick: number, pitch: number, d: number, steps = 6) => {
    const pts = walk(line, pitch / steps);
    for (const turn of [0, Math.PI]) tube(pts.map(({ p, t }, i) => { const a = i / steps * Math.PI * 2 + turn; return at([p[0] - t[1] * Math.cos(a) * r, p[1] + t[0] * Math.cos(a) * r], d + Math.sin(a) * r * 0.7); }), thick / 2, 4);
  };
  /** Rings that lie one over the edge of the next. */
  const chain = (line: readonly P2[], r: number, thick: number, pitch: number, d: number) => {
    for (const { p, t } of walk(line, pitch)) tube(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2, c = Math.cos(a) * r, s = Math.sin(a) * r; return at([p[0] + t[0] * c * 0.95 - t[1] * s, p[1] + t[1] * c * 0.95 + t[0] * s], d + c * 0.42); }), thick / 2, 4, true);
  };
  /** A leaf or a petal: pointed at both ends, with a ridge. */
  const leaf = (a: P2, b: P2, w: number, d: number, lift: number, end = d) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m: P2 = [a[0] + (b[0] - a[0]) * 0.55, a[1] + (b[1] - a[1]) * 0.55], md = d + (end - d) * 0.55;
    const [p, q, r] = [at(a, d), at(b, end), at(m, md + lift)];
    for (const s of [-1, 1]) { const e = at([m[0] - t[1] * s * w / 2, m[1] + t[0] * s * w / 2], md); kit.tri(p, e, r, f.out); kit.tri(e, q, r, f.out); }
  };
  /** A curling leaf: broad, blunt at its end, which turns outwards. */
  const curl = (a: P2, b: P2, w: number, d: number, lift: number, end = d) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], on = (k: number, s: number, o: number) => at([a[0] + (b[0] - a[0]) * k - t[1] * s, a[1] + (b[1] - a[1]) * k + t[0] * s], d + (end - d) * k + o);
    const [p, r, q] = [on(0, 0, 0), on(0.55, 0, lift * 0.7), on(1, 0, lift)];
    for (const s of [-1, 1]) { const [e, g] = [on(0.45, s * w / 2, 0), on(0.88, s * w * 0.42, lift * 0.35)]; kit.tri(p, e, r, f.out); kit.tri(e, g, r, f.out); kit.tri(g, q, r, f.out); }
  };
  /** A flower: `n` petals round a boss. */
  const flower = (c: P2, r: number, n: number, d: number, lift: number, turn = 0) => {
    for (let i = 0; i < n; i++) { const a = turn + i / n * Math.PI * 2, x = Math.cos(a), y = Math.sin(a); leaf([c[0] + x * r * 0.2, c[1] + y * r * 0.2], [c[0] + x * r, c[1] + y * r], r * 4.2 / n, d, lift); }
    const boss = at(c, d + lift * 1.6), e = Array.from({ length: 5 }, (_, i) => at([c[0] + Math.cos(i * 1.2566) * r * 0.3, c[1] + Math.sin(i * 1.2566) * r * 0.3], d + lift * 0.6));
    e.forEach((p, i) => kit.tri(p, e[(i + 1) % 5], boss, f.out));
  };
  /** A knob of curling leaves on a collar, `h` high. */
  const cone = (a: number, y: number, h: number, d: number) => {
    const w = h * 0.24;
    knob(a, d, [[w * 0.5, y - h * 0.2], [w * 0.95, y - h * 0.13], [w * 0.95, y - h * 0.06], [w * 0.55, y], [w * 0.95, y + h * 0.25], [w * 0.9, y + h * 0.5], [w * 0.5, y + h * 0.8], [0, y + h]]);
    if (near) for (const [k, n, r] of [[0, 5, 0.9], [0.27, 4, 0.95], [0.54, 3, 0.7]] as const) for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) / n * Math.PI * 1.1, x = Math.sin(q), z = Math.cos(q); curl([a + x * w * r * 0.8, y + h * k], [a + x * w * r * 1.12, y + h * (k + 0.34)], w * 1.05, d + z * w * r * 0.8, w * 0.34, d + z * w * r * 1.2); }
  };
  const arc = (cx: number, cy: number, r: number, from: number, to: number, n: number): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = (from + (to - from) * i / n) * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  /** A flat band between two lines of as many points. */
  const band = (a: readonly P2[], b: readonly P2[], da: number, db = da) => { for (let i = 0; i + 1 < a.length; i++) kit.quad(at(a[i], da), at(b[i], db), at(b[i + 1], db), at(a[i + 1], da), f.out); };
  return { at, tube, rod, bough, knob, walk, rope, chain, leaf, curl, flower, cone, arc, band };
}
