import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { ball, flow, limb, net } from './monuments/cruzArms.ts';

// What is carved about the gate of Almedina: the relief in the tower, the Virgin and the arms on the small arch, the heads under the balcony of nos. 21-25.
// Sizes and places: sites/coimbra-timeline/dossiers/today/arco-de-almedina/README.md, ticket 221. Metres, `u` to the right, `y` up, `d` out of the wall.
type V3 = ReturnType<typeof v3>;
export type Face = { kit: MeshKit; out: V3; at: (u: number, y: number, d: number) => V3 };
export type P2 = readonly [u: number, y: number];
type P5 = readonly [u: number, y: number, d: number, wide: number, deep: number];
const TAU = Math.PI * 2;

const hill = (x: number, y: number, a: number, b: number) => Math.exp(-((x / a) ** 2) - (y / b) ** 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** A value between the places of a table, without corners. */
const table = (t: readonly P2[], x: number) => {
  let i = 0; while (i < t.length - 2 && x > t[i + 1][0]) i++;
  const [a, b] = [t[i], t[i + 1]], k = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0])));
  return mix(a[1], b[1], k * k * (3 - 2 * k));
};
/** A face of its own: moved to a place, `k` times as large, mirrored by `s`. */
export const placed = (f: Face, u: number, y: number, d = 0, k = 1, s = 1): Face => ({ kit: f.kit, out: f.out, at: (a, b, c) => f.at(u + a * k * s, y + b * k, d + c * k) });
const line = (p: readonly P5[], n: number): P5[] => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, a = flow(p.map((q) => [q[0], q[1], q[2]] as const), t), b = flow(p.map((q) => [q[3], q[4], 0] as const), t);
  return [a[0], a[1], a[2], Math.max(0.0015, b[0]), Math.max(0.0015, b[1])];
});
/** A soft limb through a few points: an arm, a tail, a lock of hair. */
export const arm = (f: Face, p: readonly P5[], n = 6, sides = 6) => limb(f, line(p, n), sides);

/**
 * A moulding that follows a line, its corners mitred. `prof`: how far to the left of the way the line goes, and how far out of the wall.
 * Every run of it is one even strip, so a curve shows no steps.
 */
export function run(f: Face, path: readonly P2[], prof: readonly P2[], closed = false) {
  const n = path.length, at = (i: number) => path[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  const side = (i: number): P2 => {
    const [a, b, c] = [at(i - 1), at(i), at(i + 1)], way = (p: P2, q: P2): P2 => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return l < 1e-9 ? [0, 0] : [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; };
    const p = way(a, b), q = way(b, c), x = p[0] + q[0], y = p[1] + q[1], l = Math.hypot(x, y) || 1, one = p[0] || p[1] ? p : q, long = 1 / Math.max(0.35, (x * one[0] + y * one[1]) / l);
    return [x / l * long, y / l * long];
  };
  const point = (i: number, [w, d]: P2) => { const s = side(i), [u, y] = at(i); return f.at(u + s[0] * w, y + s[1] * w, d); };
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let j = 0; j + 1 < prof.length; j++) {
    const [a, b] = [prof[j], prof[j + 1]], s = side(i), o = f.at(s[0], s[1], 0).sub(f.at(0, 0, 0));
    f.kit.quad(point(i, a), point(i + 1, a), point(i + 1, b), point(i, b), f.out.clone().multiplyScalar(Math.abs(b[0] - a[0])).addScaledVector(o, (a[1] - b[1]) * Math.sign(b[0] - a[0] || 1)));
  }
  if (!closed) for (const [i, k] of [[0, 1], [n - 1, n - 2]]) f.kit.fan(prof.map((p) => point(i, p)), f.at(at(i)[0] - at(k)[0], at(i)[1] - at(k)[1], 0).sub(f.at(0, 0, 0)));
}
/** A flat raised figure: its outline goes round, seen from before, and holds its middle `mid` in sight. */
export function plate(f: Face, ps: readonly P2[], mid: P2, d0: number, d1: number, swell = 0) {
  const c = f.at(mid[0], mid[1], d1 + swell);
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i], q = ps[(i + 1) % ps.length], a = f.at(...p, d1), b = f.at(...q, d1);
    f.kit.tri(a, b, c, f.out);
    f.kit.quad(f.at(...p, d0), f.at(...q, d0), b, a, f.at((p[0] + q[0]) / 2 - mid[0], (p[1] + q[1]) / 2 - mid[1], 0).sub(f.at(0, 0, 0)));
  }
}
const box = (f: Face, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => plate(f, [[u0, y0], [u1, y0], [u1, y1], [u0, y1]], [(u0 + u1) / 2, (y0 + y1) / 2], d0, d1);

/** A woman's or a child's head in one surface, `r` half its width, its middle at the place; `turn`: -1 to the left … 1 to the right. */
export function head(f: Face, u: number, y: number, d: number, r: number, turn = 0, tilt = 0, fine = true) {
  const n = fine ? 16 : 6, hs = 1.34, c = Math.cos(tilt), s = Math.sin(tilt);
  const wide: P2[] = [[-1, 0], [-0.93, 0.32], [-0.75, 0.56], [-0.5, 0.78], [-0.2, 0.94], [0.1, 1], [0.45, 0.98], [0.75, 0.74], [0.93, 0.4], [1, 0]];
  const at = fine ? [-1, -0.92, -0.84, -0.73, -0.62, -0.545, -0.47, -0.36, -0.24, -0.12, 0, 0.08, 0.17, 0.27, 0.45, 0.68, 0.88, 1] : [-1, -0.8, -0.5, -0.2, 0.08, 0.3, 0.7, 1];
  const rows = at.map((t) => { const w = table(wide, t); return Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n - 0.5) * Math.PI * 1.06, x = Math.sin(a) * w, q = x - turn * 0.34, e = Math.abs(q);
    let z = Math.cos(a) * w * 0.98 + (t < -0.1 ? 0.1 * (-t - 0.1) * Math.cos(a) : 0);
    z += 0.17 * hill(q, t + 0.2, 0.12, 0.12) + 0.14 * hill(q, t - 0.04, 0.09, 0.24) + 0.05 * hill(e - 0.34, t - 0.27, 0.26, 0.07) - 0.17 * hill(e - 0.36, t - 0.08, 0.17, 0.12) + 0.1 * hill(e - 0.37, t - 0.07, 0.11, 0.06);
    z += 0.05 * hill(e - 0.48, t + 0.2, 0.22, 0.2) + 0.09 * hill(q, t + 0.47, 0.19, 0.045) - 0.08 * hill(q, t + 0.545, 0.2, 0.025) + 0.09 * hill(q, t + 0.62, 0.15, 0.045) - 0.04 * hill(q, t + 0.71, 0.16, 0.03) + 0.1 * hill(q, t + 0.84, 0.17, 0.09);
    const X = x * r, Y = t * r * hs; return f.at(u + X * c - Y * s, y + X * s + Y * c, d + z * r);
  }); });
  net(f, rows, f.out);
}
/** A ring of points on a head: the circlet and its leaves. */
function crown(f: Face, u: number, y: number, d: number, r: number, h: number, n = 9) {
  const p = (i: number, q: number, t: number) => { const a = (i / n - 0.5) * Math.PI * 1.1; return f.at(u + Math.sin(a) * r * q, y + h * t, d + Math.cos(a) * r * q); };
  const rows = [[1, 0], [1.1, 0.06], [1.1, 0.3], [1.0, 0.36]].map(([q, t]) => Array.from({ length: n + 1 }, (_, i) => p(i, q, t))); net(f, rows, f.out);
  for (let i = 0; i < n; i++) { const o = p(i + 0.5, 2, 0).sub(p(i + 0.5, 1, 0)); f.kit.tri(p(i, 1.02, 0.34), p(i + 1, 1.02, 0.34), p(i + 0.5, 1.2, 1), o); f.kit.tri(p(i, 1.02, 0.34), p(i + 1, 1.02, 0.34), p(i + 0.5, 1.2, 1), o.clone().negate()); }
}

export type Madonna = { /** on her head, over the veil */ crowned?: boolean; /** in her right hand: a branch with a cone, or she gives the Child the breast */ branch?: boolean; /** how far the cloak lies over the skirt, from the foot */ hem?: number; /** how much narrower she is */ slim?: number; tone?: { cloak: string; skin: string; dress: string } };
/**
 * The Virgin with the Child on her left arm, a metre high to the top of the head; her foot at `y`, her back at `d`. Few large folds: a cloak drawn
 * across the lap that ends in one round hem, the dress straight below it, a veil that frames the face.
 */
export function madonna(g: Face, u: number, y: number, d: number, k: number, look: Madonna = {}, near = true) {
  const { kit } = g, { hem = 0.2, slim = 1, tone } = look, f: Face = { kit, out: g.out, at: (a, b, c) => g.at(u + a * k * slim, y + b * k, d + c * k) }, paint = (m?: string) => { if (m) kit.material = m; };
  const cols = near ? 18 : 6, across = Array.from({ length: cols + 1 }, (_, i) => i / cols * 2 - 1);
  const wide: P2[] = [[0, 0.215], [0.1, 0.205], [0.3, 0.215], [0.44, 0.205], [0.54, 0.16], [0.62, 0.15], [0.7, 0.172], [0.745, 0.15], [0.78, 0.07], [0.81, 0.05]];
  const deep: P2[] = [[0, 0.14], [0.2, 0.16], [0.36, 0.215], [0.45, 0.21], [0.55, 0.155], [0.66, 0.16], [0.74, 0.12], [0.81, 0.09]];
  const skin = (w: number, t: number, more: number, fold: number) => { const x = Math.abs(w); return f.at(w * (table(wide, t) + more * 0.6), t, table(deep, t) * Math.sqrt(Math.max(0, 1 - x ** 2.6)) + more * (1 - x ** 6) + fold * (1 - x ** 4)); };
  // the dress: straight pipes down to the feet, smooth over the breast
  paint(tone?.dress);
  net(f, (near ? [0, 0.05, 0.12, 0.2, 0.3, 0.42, 0.5, 0.56, 0.62, 0.68, 0.73, 0.77, 0.81] : [0, 0.2, 0.42, 0.56, 0.7, 0.81]).map((t) => across.map((w) => skin(w, t, 0, t < 0.36 ? 0.016 * Math.cos(w * 15 + 0.6) * (1 - t / 0.36) : 0))), f.out);
  // the cloak over the lap, its hem a bow, two or three folds that hang from the left arm to the right knee
  paint(tone?.cloak);
  const low = (w: number) => hem + 0.05 * w * w - 0.03 * w, high = (w: number) => 0.53 + 0.06 * w;
  const lap = (near ? [-0.06, 0, 0.1, 0.24, 0.4, 0.56, 0.72, 0.88, 1] : [-0.06, 0, 0.5, 1]).map((q) => across.map((w) => { const t = mix(low(w), high(w), Math.max(0, q)), fold = 0.014 * Math.cos((t - 0.13 * w - 0.16 * w * w) * 46) * (q > 0 && q < 1 ? 1 : 0); return skin(w * 1.02, t, q < 0 ? -0.004 : q === 1 ? 0.004 : 0.03, fold); }));
  net(f, lap, f.out);
  // the cloak's two sides, from the shoulders to the foot
  for (const s of [-1, 1]) arm(f, [[s * 0.14, 0.755, 0.06, 0.03, 0.05], [s * 0.2, 0.66, 0.07, 0.036, 0.06], [s * 0.235, 0.5, 0.08, 0.04, 0.07], [s * 0.245, 0.3, 0.07, 0.036, 0.06], [s * 0.225, 0.02, 0.05, 0.04, 0.05]], near ? 8 : 2, near ? 7 : 3);
  // the veil: one sheet over the head, open round the face, down on both shoulders
  const fall: readonly (readonly [t: number, wide: number, back: number, front: number])[] = [[1.0, 0.012, 0.07, 0.075], [0.988, 0.05, 0.03, 0.115], [0.965, 0.078, 0, 0.145], [0.92, 0.094, 0, 0.14], [0.86, 0.1, 0, 0.125], [0.8, 0.105, 0, 0.12], [0.745, 0.135, 0, 0.135], [0.69, 0.16, 0, 0.15]];
  const open = (t: number) => t > 0.975 ? 0 : t > 0.94 ? 0.4 : t > 0.8 ? 0.64 : 0.56, m = near ? 5 : 2;
  for (const s of [-1, 1]) net(f, fall.map(([t, w, b, z]) => Array.from({ length: m + 2 }, (_, i) => { const q = Math.min(1, i / m), a = mix(Math.PI / 2, Math.asin(Math.min(1, open(t))), q), x = Math.sin(a) * w, e = Math.cos(a) * (z - b) + b; return f.at(-0.018 * Math.min(1, Math.max(0, (t - 0.68) * 8)) + s * x * (i > m ? 0.9 : 1), t, i > m ? e - 0.03 : e + (q > 0.3 ? 0.004 * Math.cos(t * 90) : 0)); })), f.out);
  // her face bent a little to the Child
  paint(tone?.skin);
  arm(f, [[0, 0.7, 0.07, 0.05, 0.05], [-0.005, 0.76, 0.085, 0.036, 0.04], [-0.015, 0.84, 0.085, 0.034, 0.04]], near ? 4 : 1, near ? 8 : 4);
  head(f, -0.02, 0.895, 0.088, 0.066, 0.25, -0.08, near);
  if (look.crowned) { paint(tone && 'gold'); crown(f, -0.02, 0.965, 0.07, 0.074, 0.07, near ? 7 : 5); }
  // her right arm across the breast; the left one under the Child
  paint(tone?.cloak);
  arm(f, [[-0.155, 0.725, 0.1, 0.045, 0.05], [-0.205, 0.62, 0.13, 0.05, 0.055], [-0.19, 0.525, 0.19, 0.046, 0.05], [-0.12, 0.535, 0.245, 0.034, 0.036]], near ? 7 : 3, near ? 6 : 4);
  arm(f, [[0.16, 0.72, 0.1, 0.045, 0.05], [0.215, 0.6, 0.13, 0.05, 0.055], [0.2, 0.51, 0.19, 0.044, 0.046], [0.12, 0.5, 0.24, 0.034, 0.034]], near ? 7 : 3, near ? 6 : 4);
  if (!near) { paint(tone && 'white'); arm(f, [[0.12, 0.5, 0.19, 0.06, 0.06], [0.12, 0.6, 0.19, 0.062, 0.055], [0.108, 0.72, 0.175, 0.026, 0.026]], 2, 5); paint(tone?.skin); ball(f, f.at(0.105, 0.775, 0.175), 0.056 * k, 5, 3); return; }
  paint(tone?.skin);
  const hand = look.branch ? [-0.06, 0.575] : [-0.045, 0.625];
  arm(f, [[-0.125, 0.535, 0.245, 0.024, 0.024], [-0.085, 0.55, 0.255, 0.024, 0.018], [hand[0], hand[1], 0.25, 0.02, 0.013], [hand[0] + 0.02, hand[1] + 0.02, 0.24, 0.01, 0.008]], 5, 5);
  arm(f, [[0.125, 0.5, 0.24, 0.024, 0.024], [0.075, 0.495, 0.255, 0.024, 0.016], [0.035, 0.49, 0.25, 0.018, 0.01]], 4, 5);
  if (look.branch) { // a stem with a cone at its tip
    paint(tone && 'leaf'); arm(f, [[-0.07, 0.5, 0.262, 0.008, 0.008], [-0.065, 0.59, 0.268, 0.009, 0.009], [-0.072, 0.645, 0.265, 0.008, 0.008]], 3, 4);
    arm(f, [[-0.072, 0.64, 0.265, 0.012, 0.012], [-0.074, 0.67, 0.268, 0.027, 0.025], [-0.076, 0.705, 0.262, 0.022, 0.02], [-0.078, 0.735, 0.255, 0.004, 0.004]], 5, 6);
  }
  // the Child, sitting on her arm and turned to her
  const robe = tone ? 'white' : undefined; paint(robe);
  arm(f, [[0.125, 0.515, 0.19, 0.05, 0.05], [0.125, 0.57, 0.195, 0.064, 0.06], [0.12, 0.64, 0.19, 0.056, 0.05], [0.112, 0.69, 0.18, 0.044, 0.04], [0.108, 0.72, 0.175, 0.022, 0.022]], near ? 7 : 4, 7);
  arm(f, [[0.13, 0.545, 0.215, 0.036, 0.036], [0.075, 0.545, 0.26, 0.032, 0.03], [0.045, 0.49, 0.268, 0.022, 0.02], [0.035, 0.43, 0.262, 0.014, 0.014]], 5, 6);
  arm(f, [[0.145, 0.535, 0.215, 0.034, 0.034], [0.11, 0.52, 0.262, 0.03, 0.028], [0.09, 0.465, 0.27, 0.02, 0.018], [0.085, 0.41, 0.262, 0.013, 0.013]], 5, 6);
  paint(tone?.skin);
  arm(f, [[0.085, 0.665, 0.205, 0.02, 0.02], [0.045, 0.635, 0.245, 0.017, 0.017], [0.0, 0.655, 0.25, 0.012, 0.011]], 4, 5);
  arm(f, [[0.15, 0.665, 0.2, 0.02, 0.02], [0.17, 0.61, 0.225, 0.018, 0.018], [0.13, 0.585, 0.262, 0.012, 0.011]], 4, 5);
  head(f, 0.105, 0.775, 0.17, 0.046, -0.3, 0.1, near); paint(tone && 'timber'); ball(f, f.at(0.108, 0.79, 0.16), 0.051 * k, 8, 5);
}

const SHIELD = (w: number, h: number, flat: number, n: number): P2[] => [[-w, h], [-w, flat], ...Array.from({ length: n - 1 }, (_, i): P2 => { const a = Math.PI + (i + 1) / n * Math.PI; return [Math.cos(a) * w, flat + Math.sin(a) * flat]; }), [w, flat], [w, h]];
/** A small castle of the border: a wall with three towers, the middle one higher. */
function castle(f: Face, u: number, y: number, w: number, lean: number, d: number, up: number, fine: boolean) {
  const c = Math.cos(lean), s = Math.sin(lean), g: Face = { kit: f.kit, out: f.out, at: (a, b, e) => f.at(u + a * w * c - b * w * s, y + a * w * s + b * w * c, e) };
  if (!fine) { box(g, -0.5, 0.5, -0.5, 0.42, d, d + up); return; }
  plate(g, [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.34], [0.26, 0.34], [0.26, 0.06], [0.14, 0.06], [0.14, 0.52], [-0.14, 0.52], [-0.14, 0.06], [-0.26, 0.06], [-0.26, 0.34], [-0.5, 0.34]], [0, 0], d, d + up);
}
/** One of the five small shields with its bezants. `lean`: the side ones lie on their sides in the older coats. */
function quina(f: Face, u: number, y: number, w: number, lean: number, d: number, up: number, fine: boolean, tone?: string) {
  const c = Math.cos(lean), s = Math.sin(lean), g: Face = { kit: f.kit, out: f.out, at: (a, b, e) => f.at(u + a * c - b * s, y + a * s + b * c, e) }, h = w * 1.2, keep = f.kit.material;
  plate(g, ([[-0.5, 0.5], [-0.5, -0.08], [-0.4, -0.3], [-0.2, -0.44], [0, -0.5], [0.2, -0.44], [0.4, -0.3], [0.5, -0.08], [0.5, 0.5]] as P2[]).map(([a, b]): P2 => [a * w, b * h]), [0, 0], d, d + up, up * 0.35);
  if (!fine) return;
  if (tone) f.kit.material = tone;
  for (const [a, b] of [[-0.24, 0.28], [0.24, 0.28], [0, 0.04], [-0.24, -0.2], [0.24, -0.2]] as const) { const r = w * 0.11, e = d + up * 1.15, p = Array.from({ length: 5 }, (_, i) => g.at(a * w + Math.cos(i / 5 * TAU) * r, b * h + Math.sin(i / 5 * TAU) * r, e)), t = g.at(a * w, b * h, e + r * 0.9); for (let i = 0; i < 5; i++) f.kit.tri(p[i], p[(i + 1) % 5], t, f.out); }
  f.kit.material = keep;
}
export type Coat = { castles: readonly (readonly [u: number, y: number, lean: number])[]; /** half the shield's width, its height, up to where its sides are straight */ half: number; high: number; flat: number; quina: number; rows: readonly number[]; side: number; lying?: boolean; castle: number; tone?: { field: string; border: string; castle: string; quina: string; bezant: string } };
/** The arms of Portugal on a shield, its foot at `y`. */
export function kingsArms(f0: Face, u: number, y: number, d: number, c: Coat, near = true) {
  const f = placed(f0, u, y, d), { kit } = f, keep = kit.material, t = c.tone, w = c.castle * 1.34;
  if (t) kit.material = t.border;
  plate(f, SHIELD(c.half, c.high, c.flat, near ? 14 : 8), [0, c.high * 0.55], 0, 0.035);
  // the field inside the border, a finger lower in the stone and white when it was painted
  kit.material = t ? t.field : keep;
  const inner = SHIELD(c.half - w, c.high - w, c.flat, near ? 12 : 8).map(([a, b]): P2 => [a, b < c.flat ? w + (b) * (c.flat - w) / c.flat : b]);
  plate(f, inner, [0, c.high * 0.5], 0.03, 0.041); run(f, [...inner, inner[0]], [[-0.006, 0.035], [0, 0.05], [0.006, 0.035]]);
  if (t) kit.material = t.castle; for (const [a, b, lean] of c.castles) for (const s of a ? [-1, 1] : [1]) castle(f, a * s, b, c.castle, lean * s, 0.033, 0.028, near);
  if (t) kit.material = t.quina;
  for (const b of c.rows) quina(f, 0, b, c.quina, 0, 0.04, 0.026, near, t?.bezant); for (const s of [-1, 1]) quina(f, s * c.side, c.rows[1], c.quina, c.lying ? s * Math.PI / 2 : 0, 0.04, 0.026, near, t?.bezant);
  kit.material = keep;
}

/** The arms of the town as they stand in the tower: the crowned lady in her cup, the winged serpent on the left and the lion on the right. 0.72 by 0.8, `y` its foot. */
export function townLady(f0: Face, u: number, y: number, d: number, near = true, tone?: { lady: string; cup: string; serpent: string; lion: string; skin: string }) {
  const f = placed(f0, u, y, d), { kit } = f, keep = kit.material, paint = (m?: string) => { kit.material = m ?? keep; }, n = near ? 12 : 5;
  // the cup: foot, knop, bowl with an open rim
  paint(tone?.cup);
  const ring = (q: number, h: number, z: number) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n - 0.5) * Math.PI; return f.at(Math.sin(a) * q, h, Math.cos(a) * q * z); });
  net(f, [ring(0.15, 0.02, 0.5), ring(0.14, 0.05, 0.5), ring(0.06, 0.075, 0.7), ring(0.05, 0.1, 0.8), ring(0.085, 0.125, 0.7), ring(0.17, 0.18, 0.55), ring(0.215, 0.26, 0.5), ring(0.225, 0.34, 0.5), ring(0.245, 0.365, 0.5), ring(0.22, 0.372, 0.5), ring(0.05, 0.35, 0.5)], f.out);
  // the lady: shoulders out of the cup, long hair on both sides, a low crown
  paint(tone?.lady); arm(f, [[0, 0.33, 0.02, 0.15, 0.09], [0, 0.4, 0.02, 0.165, 0.095], [0, 0.445, 0.02, 0.125, 0.075], [0, 0.48, 0.03, 0.05, 0.05], [0, 0.53, 0.03, 0.045, 0.045]], near ? 8 : 4, near ? 10 : 6);
  paint(tone ? 'gold' : undefined); for (const s of [-1, 1]) arm(f, [[s * 0.05, 0.73, 0.06, 0.03, 0.03], [s * 0.088, 0.66, 0.06, 0.034, 0.04], [s * 0.1, 0.56, 0.065, 0.034, 0.04], [s * 0.115, 0.47, 0.085, 0.032, 0.03], [s * 0.1, 0.4, 0.1, 0.014, 0.012]], near ? 8 : 4, near ? 6 : 4);
  paint(tone?.skin); head(f, 0, 0.615, 0.035, 0.076, 0, 0, near);
  paint(tone ? 'gold' : undefined); crown(f, 0, 0.7, 0.02, 0.09, 0.09, near ? 7 : 5);
  if (!near) { paint(tone?.serpent); arm(f, [[-0.1, 0.03, 0.03, 0.01, 0.01], [-0.3, 0.07, 0.03, 0.03, 0.03], [-0.25, 0.32, 0.055, 0.036, 0.036], [-0.18, 0.44, 0.085, 0.01, 0.01]], 5, 4); arm(f, [[-0.3, 0.28, 0.035, 0.02, 0.014], [-0.34, 0.42, 0.04, 0.05, 0.016], [-0.35, 0.55, 0.03, 0.01, 0.006]], 2, 4); paint(tone?.lion); arm(f, [[0.28, 0.02, 0.04, 0.03, 0.02], [0.3, 0.16, 0.04, 0.06, 0.045], [0.27, 0.34, 0.06, 0.055, 0.05], [0.235, 0.46, 0.07, 0.06, 0.05], [0.22, 0.51, 0.06, 0.02, 0.02]], 4, 5); paint(); return; }
  // the serpent: a coiled tail, a neck that rises to the cup, two wings like fans
  paint(tone?.serpent);
  arm(f, [[-0.1, 0.03, 0.03, 0.006, 0.008], [-0.19, 0.02, 0.03, 0.018, 0.02], [-0.29, 0.06, 0.03, 0.026, 0.028], [-0.325, 0.16, 0.035, 0.032, 0.034], [-0.28, 0.25, 0.045, 0.036, 0.04], [-0.245, 0.33, 0.055, 0.03, 0.036], [-0.255, 0.4, 0.065, 0.024, 0.03], [-0.225, 0.445, 0.075, 0.026, 0.028], [-0.18, 0.44, 0.085, 0.018, 0.02], [-0.15, 0.425, 0.09, 0.006, 0.008]], near ? 16 : 8, near ? 7 : 4);
  for (const [a, b, l] of near ? [[2.05, 0.014, 0.24], [1.8, 0.016, 0.28], [1.55, 0.016, 0.27], [1.3, 0.014, 0.23]] : [[1.7, 0.045, 0.26]]) arm(f, [[-0.3, 0.3, 0.035, 0.012, 0.014], [-0.3 + Math.cos(a) * l * 0.5, 0.3 + Math.sin(a) * l * 0.5, 0.04, b * 1.5, 0.016], [-0.3 + Math.cos(a) * l, 0.3 + Math.sin(a) * l, 0.028, 0.005, 0.006]], 4, 5);
  // the lion, upright and looking in, its mane a ruff, its tail over its back
  paint(tone?.lion);
  const beast = placed(f, 0.235, 0, 0, 1.16), side = near ? 8 : 5;
  arm(beast, [[0.045, 0.1, 0.03, 0.05, 0.04], [0.06, 0.17, 0.035, 0.052, 0.045], [0.048, 0.26, 0.045, 0.042, 0.042], [0.022, 0.33, 0.055, 0.056, 0.05], [0.005, 0.385, 0.055, 0.05, 0.04]], near ? 8 : 4, side);
  for (const [a, b, l] of near ? [[0.2, 0.33, 0.075], [0.9, 0.35, 0.075], [1.6, 0.365, 0.07], [2.3, 0.37, 0.06], [-0.5, 0.315, 0.07], [-1.2, 0.31, 0.06]] : []) arm(beast, [[0.005, 0.385, 0.06, 0.03, 0.03], [0.005 + Math.cos(a) * l * 0.7, 0.385 + Math.sin(a) * l * 0.7, 0.062, 0.022, 0.024], [0.005 + Math.cos(a) * l * 1.2, 0.385 + Math.sin(a) * l * 1.2 - 0.012, 0.045, 0.005, 0.006]], 3, 5);
  ball(beast, beast.at(-0.006, 0.39, 0.075), 0.045, near ? 8 : 5, near ? 5 : 3);
  arm(beast, [[-0.01, 0.38, 0.095, 0.03, 0.026], [-0.045, 0.372, 0.1, 0.021, 0.021], [-0.066, 0.368, 0.096, 0.011, 0.011]], 3, 6);
  const limbs: P5[][] = [[[0.02, 0.31, 0.07, 0.026, 0.024], [-0.035, 0.3, 0.1, 0.02, 0.02], [-0.068, 0.325, 0.105, 0.019, 0.016]], [[0.035, 0.26, 0.07, 0.024, 0.022], [-0.018, 0.225, 0.095, 0.02, 0.018], [-0.055, 0.24, 0.1, 0.018, 0.015]], [[0.04, 0.13, 0.05, 0.042, 0.036], [-0.008, 0.085, 0.068, 0.025, 0.024], [0.01, 0.028, 0.05, 0.018, 0.018], [-0.035, 0.015, 0.062, 0.016, 0.013]], [[0.07, 0.13, 0.04, 0.042, 0.034], [0.085, 0.07, 0.05, 0.024, 0.022], [0.065, 0.022, 0.045, 0.018, 0.017], [0.028, 0.014, 0.056, 0.015, 0.012]], [[0.085, 0.11, 0.03, 0.012, 0.012], [0.135, 0.17, 0.03, 0.011, 0.012], [0.11, 0.26, 0.03, 0.011, 0.012], [0.13, 0.33, 0.03, 0.024, 0.02], [0.115, 0.375, 0.028, 0.004, 0.004]]];
  for (const p of limbs) arm(beast, p, near ? 5 : 3, near ? 6 : 4);
  paint();
}

/** A vine leaf: five rounded lobes about a hollow, its tip the way of `a`. */
function vine(f: Face, r: number, a: number, near = true) {
  const n = near ? 20 : 10, p = (i: number, q: number, h: number) => { const t = i / n * TAU, l = 0.72 + 0.28 * Math.abs(Math.cos(t * 2.5)) ** 0.7 - 0.12 * Math.max(0, -Math.cos(t)); return f.at(Math.cos(a + t) * r * l * q, Math.sin(a + t) * r * l * q, h); };
  const ring = (q: number, h: number) => Array.from({ length: n + 1 }, (_, i) => p(i, q, h));
  net(f, [ring(0, r * 0.12), ring(0.5, r * 0.3), ring(1, -r * 0.05), ring(0.96, -r * 0.3)], f.out);
}
/** The head of a young woman with vine leaves in her hair and two bunches of grapes, a bracket under the balcony. 0.46 wide, 0.62 high, `y` its foot. */
export function vineHead(f0: Face, u: number, y: number, d: number, near = true) {
  const f = placed(f0, u, y, d), side = near ? 8 : 5;
  arm(f, [[0, 0.02, 0.02, 0.05, 0.03], [0, 0.1, 0.04, 0.066, 0.055], [0, 0.17, 0.05, 0.045, 0.045], [0, 0.26, 0.07, 0.042, 0.045]], 5, side);
  // hair parted in the middle, in waves down both cheeks to the throat
  arm(f, [[0, 0.5, 0.05, 0.07, 0.06], [0, 0.46, 0.06, 0.125, 0.1], [0, 0.36, 0.05, 0.135, 0.09], [0, 0.26, 0.03, 0.12, 0.06], [0, 0.17, 0.02, 0.1, 0.04]], near ? 7 : 3, near ? 10 : 6);
  for (const s of [-1, 1]) for (const [x, z, w] of near ? [[0, 0.01, 1], [0.034, -0.012, 1.05]] : [[0.015, 0, 1.4]]) arm(f, [[s * 0.008, 0.475, 0.155 + z, 0.018, 0.018], [s * (0.05 + x), 0.457, 0.155 + z, 0.026 * w, 0.024], [s * (0.084 + x), 0.39, 0.13 + z, 0.026 * w, 0.026], [s * (0.08 + x), 0.32, 0.12 + z, 0.026 * w, 0.026], [s * (0.1 + x), 0.25, 0.105 + z, 0.026 * w, 0.026], [s * (0.082 + x), 0.17, 0.085 + z, 0.024 * w, 0.024], [s * (0.1 + x), 0.09, 0.065 + z, 0.02 * w, 0.02], [s * (0.07 + x), 0.03, 0.045, 0.005, 0.007]], near ? 11 : 5, near ? 6 : 4);
  head(f, 0, 0.35, 0.08, 0.088, 0, 0, near);
  // vine leaves over the brow, grapes at the temples
  for (const [x, h, z, r, a] of near ? [[0, 0.545, 0.12, 0.085, 1.57], [-0.105, 0.515, 0.11, 0.075, 2.3], [0.105, 0.515, 0.11, 0.075, 0.85], [-0.175, 0.435, 0.07, 0.062, 2.9], [0.175, 0.435, 0.07, 0.062, 0.25]] as const : [[0, 0.54, 0.12, 0.095, 1.57], [-0.12, 0.5, 0.1, 0.085, 2.5], [0.12, 0.5, 0.1, 0.085, 0.6]] as const) vine(placed(f, x, h, z), r, a, near);
  if (near) for (const s of [-1, 1]) for (const [x, h, z] of [[0.165, 0.37, 0.085], [0.2, 0.365, 0.075], [0.182, 0.335, 0.09], [0.21, 0.325, 0.07], [0.178, 0.3, 0.08], [0.2, 0.29, 0.07], [0.188, 0.262, 0.068]] as const) ball(f, f.at(s * x, h, z), 0.021, 5, 3);
}
/** A hanging spray of leaves and fruit: on the pilasters of the shop front. `h` down from `y`. */
export function spray(f0: Face, u: number, y: number, d: number, w: number, h: number, near = true) {
  const f = placed(f0, u, y, d), n = 4;
  if (!near) { arm(f, [[0, 0, 0.01, w * 0.3, 0.02], [0, -h * 0.15, 0.02, w * 0.46, 0.05], [0, -h * 0.5, 0.02, w * 0.3, 0.04], [0, -h * 0.85, 0.01, w * 0.2, 0.025], [0, -h, 0.008, 0.004, 0.004]], 4, 5); return; }
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, r = w * mix(0.34, 0.22, t); for (const s of [-1, 1]) vine(placed(f, s * w * mix(0.27, 0.11, t), -h * t, 0.006), r, -Math.PI / 2 + s * 1.0, near); }
  if (near) for (const [x, t, r] of [[0, 0.12, 0.17], [-0.13, 0.22, 0.13], [0.13, 0.24, 0.13], [0, 0.34, 0.14], [0, 0.55, 0.12], [0, 0.76, 0.1]] as const) ball(f, f.at(x * w, -h * t, w * 0.12), r * w, 6, 4);
  arm(f, [[0, -h * 0.7, 0.01, w * 0.07, 0.012], [0, -h * 0.9, 0.012, w * 0.05, 0.012], [0, -h, 0.008, 0.003, 0.003]], 2, 4);
}
