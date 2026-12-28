import { MeshKit } from '../build.ts';
import { archCurve, DOWN, facade, UP, v3, type Facade, type Hole, type V3 } from './cruzKit.ts';

// The carved pieces the front of Santa Cruz repeats: mouldings run along an arch, leaf balusters, budded crosses, crockets, canopies, robed
// figures. Each a few faces, for they are many: what is carved shows by its shape in the light. Shapes by the photograph of 1 April 2026
// (K. Wang, sites/coimbra-timeline/library/commons-santa-cruz/front-wang-2026); sizes by sites/coimbra-timeline/dossiers/santa-cruz-brief.md.

export type P2 = [number, number];
const TAU = Math.PI * 2;

/** An arch's line from foot to foot, drawn in by `by` at the sides and by `by` × `k` at the crown. */
export function archLine(o: Hole, by: number, n: number, k = 1): P2[] {
  const h = o.half - by, r = o.rise - by * k;
  const top: P2[] = o.rise > 0 ? archCurve(h, Math.min(r, h), n) : [[-h, -by], [h, -by]];
  return [[o.u - h, o.y0], ...top.map(([u, y]): P2 => [o.u + u, o.spring + y]), [o.u + h, o.y0]];
}
/** A profile run round an arch: [drawn in from its outer line, out of the wall], from the outside inwards. */
export function mould(f: Facade, o: Hole, prof: readonly P2[], n: number, k = 1, legs = true) {
  for (let j = 0; j < prof.length - 1; j++) {
    const [a, b] = [prof[j], prof[j + 1]], A = archLine(o, a[0], n, k), B = archLine(o, b[0], n, k), wide = b[0] - a[0], deep = b[1] - a[1];
    for (let i = legs ? 0 : 1; i < A.length - (legs ? 1 : 2); i++) {
      const u = (A[i][0] + A[i + 1][0]) / 2, y = (A[i][1] + A[i + 1][1]) / 2, inward = f.at(o.u, Math.min(y, o.spring), 0).sub(f.at(u, y, 0)).normalize();
      f.kit.quad(f.at(...A[i], a[1]), f.at(...A[i + 1], a[1]), f.at(...B[i + 1], b[1]), f.at(...B[i], b[1]), f.out.clone().multiplyScalar(wide).addScaledVector(inward, -deep));
    }
  }
}
/** The same round an oval: [half width, half height, out of the wall] from the outside inwards. */
export function ovalRing(f: Facade, u: number, y: number, prof: readonly (readonly [number, number, number])[], n: number) {
  const p = ([a, b, d]: readonly [number, number, number], i: number) => f.at(u + Math.cos(i / n * TAU) * a, y + Math.sin(i / n * TAU) * b, d);
  for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n * TAU, inward = f.at(-Math.cos(t), -Math.sin(t), 0).sub(f.at(0, 0, 0));
    f.kit.quad(p(prof[j], i), p(prof[j], i + 1), p(prof[j + 1], i + 1), p(prof[j + 1], i), f.out.clone().multiplyScalar(prof[j][0] - prof[j + 1][0]).addScaledVector(inward, prof[j][2] - prof[j + 1][2]));
  }
}
/** A moulding along a wall, its ends closed: [out, up from `y`]. */
export function course(f: Facade, u0: number, u1: number, y: number, prof: readonly P2[]) {
  for (let j = 0; j < prof.length - 1; j++) { const [a, b] = [prof[j], prof[j + 1]]; f.kit.quad(f.at(u0, y + a[1], a[0]), f.at(u1, y + a[1], a[0]), f.at(u1, y + b[1], b[0]), f.at(u0, y + b[1], b[0]), f.out.clone().multiplyScalar(b[1] - a[1]).addScaledVector(UP, a[0] - b[0])); }
  for (const [u, s] of [[u0, -1], [u1, 1]] as const) f.kit.fan([f.at(u, y + (prof[0][1] + prof[prof.length - 1][1]) / 2, -0.02), ...prof.map(([d, h]) => f.at(u, y + h, d))], f.at(s, 0, 0).sub(f.at(0, 0, 0)));
}
/** A roll of stone lying on a wall along a line: three-sided, its feet at `d0`, its back at `d1`. */
export function roll(f: Facade, line: readonly P2[], w: number, d0: number, d1: number) {
  const n = line.length, side = (i: number): P2 => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2]; };
  for (let i = 0; i < n - 1; i++) for (const s of [-1, 1]) {
    const p = side(i), q = side(i + 1), a = f.at(line[i][0] + p[0] * s, line[i][1] + p[1] * s, d0), b = f.at(line[i + 1][0] + q[0] * s, line[i + 1][1] + q[1] * s, d0);
    f.kit.quad(a, b, f.at(...line[i + 1], d1), f.at(...line[i], d1), f.at(p[0] * s, p[1] * s, w * 0.4).sub(f.at(0, 0, 0)));
  }
  for (const [i, t] of [[0, 1], [n - 1, n - 2]]) { const p = side(i); f.kit.tri(f.at(line[i][0] + p[0], line[i][1] + p[1], d0), f.at(line[i][0] - p[0], line[i][1] - p[1], d0), f.at(...line[i], d1), f.at(line[i][0] - line[t][0], line[i][1] - line[t][1], 0).sub(f.at(0, 0, 0))); }
}
/** A square boss of four faces on a wall. */
export function boss(f: Facade, u: number, y: number, r: number, d0: number, d1: number, lean = 0) {
  const c = [[-r, 0], [0, -r], [r, 0], [0, r]].map(([a, b]) => f.at(u + a * Math.cos(lean) - b * Math.sin(lean), y + a * Math.sin(lean) + b * Math.cos(lean), d0)), top = f.at(u, y, d1);
  for (let k = 0; k < 4; k++) f.kit.tri(c[k], c[(k + 1) % 4], top, f.out);
}
/** Places along a line, a given way apart. */
export function along(line: readonly P2[], step: number): [number, number, number][] {
  const out: [number, number, number][] = []; let left = step / 2;
  for (let i = 0; i < line.length - 1; i++) { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (left < l) { out.push([a[0] + (b[0] - a[0]) * left / l, a[1] + (b[1] - a[1]) * left / l, Math.atan2(b[1] - a[1], b[0] - a[0])]); left += step; } left -= l; }
  return out;
}
/** A disc standing out of a wall with its rim: a scroll's end, a stud. */
export function disc(f: Facade, u: number, y: number, r: number, d0: number, d1: number, n = 8) {
  const p = (k: number, d: number) => f.at(u + Math.cos(k / n * TAU) * r, y + Math.sin(k / n * TAU) * r, d);
  f.kit.fan(Array.from({ length: n }, (_, k) => p(k, d1)), f.out);
  for (let k = 0; k < n; k++) f.kit.quad(p(k, d0), p(k + 1, d0), p(k + 1, d1), p(k, d1), p(k + 0.5, 0).sub(f.at(u, y, 0)));
}

/** A ring of a turned or carved body: height, half width, half depth, how far it is moved to the front, how deep its folds are. */
export type Ring = readonly [number, number, number, number?, number?];
/** A body drawn through rings, `face` the way it looks (0: +z); every other corner drawn in by the folds. */
export function body(kit: MeshKit, x: number, z: number, y: number, rings: readonly Ring[], n: number, face = 0, a0 = 0) {
  const c = Math.cos(face), s = Math.sin(face), p = ([h, rx, rz, dz = 0, fold = 0]: Ring, k: number) => { const t = a0 + k / n * TAU, q = 1 - (k % 2 ? fold : 0), u = Math.cos(t) * rx * q, w = Math.sin(t) * rz * q + dz; return v3(x + u * c + w * s, y + h, z - u * s + w * c); };
  for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < n; k++) {
    const [a, b] = [rings[i], rings[i + 1]], P = [p(a, k), p(a, k + 1), p(b, k + 1), p(b, k)], t = a0 + (k + 0.5) / n * TAU, u = Math.cos(t), w = Math.sin(t), rise = b[0] - a[0];
    kit.quad(P[0], P[1], P[2], P[3], v3((u * c + w * s) * rise, (a[1] + a[2] - b[1] - b[2]) / 2, (-u * s + w * c) * rise));
  }
  const last = rings[rings.length - 1]; if (last[1] > 1e-3) kit.fan(Array.from({ length: n }, (_, k) => p(last, k)), UP);
}
export const knob = (kit: MeshKit, x: number, y: number, z: number, r: number, h = r) => body(kit, x, z, y, [[-h, 0, 0], [0, r, r], [h, 0, 0]], 4);

/** A moulding of [radius, height] round a pier that stands before a wall: only the part between two angles (0: +x, π/2: +z). */
export function drum(kit: MeshKit, x: number, z: number, prof: readonly P2[], n: number, a0 = -0.35, a1 = Math.PI + 0.35, cap = true) {
  const p = (k: number, [r, y]: P2) => { const a = a0 + (a1 - a0) * k / n; return v3(x + Math.cos(a) * r, y, z + Math.sin(a) * r); };
  for (let j = 0; j < prof.length - 1; j++) for (let k = 0; k < n; k++) { const a = a0 + (a1 - a0) * (k + 0.5) / n, rise = prof[j + 1][1] - prof[j][1]; kit.quad(p(k, prof[j]), p(k + 1, prof[j]), p(k + 1, prof[j + 1]), p(k, prof[j + 1]), v3(Math.cos(a) * rise, prof[j][0] - prof[j + 1][0], Math.sin(a) * rise)); }
  const last = prof[prof.length - 1]; if (cap && last[0] > 1e-3) kit.fan([v3(x, last[1], z), ...Array.from({ length: n + 1 }, (_, k) => p(k, last))], UP);
}

/** A cross whose arms end in buds, on a round foot; its face to z, or turned. */
export function budded(kit: MeshKit, x: number, y: number, z: number, h: number, near: boolean, face = 0, wide = 0.25) {
  const w = h * 0.16, c = Math.cos(face), s = -Math.sin(face), mid = y + h * 0.64, arm = h * wide, n = v3(-s, 0, c);
  if (near) body(kit, x, z, y, [[0, w * 1.1, w * 1.1], [h * 0.14, w * 1.1, w * 1.1], [h * 0.2, w * 0.6, w * 0.6]], 6);
  kit.beam(v3(x, y, z), v3(x, y + h * 0.88, z), w, w * 0.8, n, [false, true]);
  kit.beam(v3(x - c * arm, mid, z - s * arm), v3(x + c * arm, mid, z + s * arm), w, w * 0.8, n, [true, true]);
  if (near) { knob(kit, x, y + h * 0.89, z, w * 0.85, h * 0.11); for (const t of [-1, 1]) knob(kit, x + c * arm * t * 1.1, mid, z + s * arm * t * 1.1, w * 0.85); }
}
/** A leaf that grows out of an edge and curls up: `dx`, `dz` the way it goes. */
export function crocket(kit: MeshKit, x: number, y: number, z: number, dx: number, dz: number, r: number, near: boolean) {
  const at = (o: number, h: number, t: number) => v3(x + dx * o * r - dz * t * r, y + h * r, z + dz * o * r + dx * t * r), side = v3(-dz, 0, dx), out = v3(dx, 0, dz);
  // a stalk, and the curled head
  const w = 0.26, a = [at(-0.15, -0.25, 0), at(0.62, 0.02, 0)], b = [at(-0.15, 0.55, 0), at(0.55, 0.45, 0)];
  for (const s of [-1, 1]) kit.quad(a[0].clone().addScaledVector(side, s * w * r), a[1].clone().addScaledVector(side, s * w * r), b[1], b[0], side.clone().multiplyScalar(s).add(v3(0, 0.6, 0)));
  if (near) kit.quad(a[0].clone().addScaledVector(side, -w * r), a[0].clone().addScaledVector(side, w * r), a[1].clone().addScaledVector(side, w * r), a[1].clone().addScaledVector(side, -w * r), out.clone().multiplyScalar(0.3).add(v3(0, -1, 0)));
  const h = at(0.68, 0.42, 0); knob(kit, h.x, h.y, h.z, r * 0.42, r * 0.46);
}
/** A baluster like a tied sheaf of leaves opening as a palm: `w` across, `h` high; `face` as for a body. */
export function palm(kit: MeshKit, x: number, y: number, z: number, w: number, h: number, near: boolean, face = 0) {
  const r = w / 2;
  if (!near) { body(kit, x, z, y, [[0, r, r * 0.55], [h * 0.55, r * 0.4, r * 0.34], [h * 0.85, r, r * 0.5], [h, r * 0.8, r * 0.4]], 4, face, Math.PI / 4); return; }
  body(kit, x, z, y, [[0, r * 0.8, r * 0.5, 0, 0.3], [h * 0.13, r * 0.94, r * 0.6, 0, 0.3], [h * 0.34, r * 0.66, r * 0.48, 0, 0.24], [h * 0.52, r * 0.34, r * 0.32], [h * 0.58, r * 0.42, r * 0.38], [h * 0.64, r * 0.36, r * 0.34], [h * 0.84, r * 0.84, r * 0.5, 0, 0.4], [h, r * 0.7, r * 0.42, 0, 0.3]], 10, face);
  for (const s of [-1, 1]) knob(kit, x + Math.cos(face) * s * r * 0.86, y + h * 0.76, z - Math.sin(face) * s * r * 0.86, r * 0.2, h * 0.1);
}
/** A twisted rope of stone: a square section turning a quarter in `turn` metres, so that its strands lie that far apart. */
export function rope(kit: MeshKit, a: V3, b: V3, r: number, turn = 0.45) {
  const dir = b.clone().sub(a), l = dir.length(), n = Math.max(1, Math.round(l / turn * 2)), side = v3(-dir.z / l, 0, dir.x / l), p = (i: number, k: number) => { const t = (k + i / 2) * Math.PI / 2; return a.clone().addScaledVector(dir, i / n).addScaledVector(side, Math.cos(t) * r).add(v3(0, Math.sin(t) * r, 0)); };
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const mid = a.clone().addScaledVector(dir, (i + 0.5) / n); kit.quad(p(i, k), p(i + 1, k), p(i + 1, k + 1), p(i, k + 1), p(i, k).add(p(i + 1, k + 1)).multiplyScalar(0.5).sub(mid)); }
}
/** A corbel of leaves under a ledge at `y`. */
export function leafCorbel(kit: MeshKit, x: number, y: number, z: number, r: number, h: number, near: boolean) {
  if (!near) { body(kit, x, z, y, [[-h, r * 0.15, r * 0.15], [-h * 0.3, r, r], [0, r, r]], 5); return; }
  body(kit, x, z, y, [[-h, r * 0.1, r * 0.1], [-h * 0.62, r * 0.55, r * 0.55, 0, 0.25], [-h * 0.3, r * 1.02, r * 1.02, 0, 0.3], [-h * 0.2, r * 0.8, r * 0.8], [-h * 0.14, r, r], [0, r, r]], 8);
}
/** A canopy over a figure: a small openwork turret of gables with a crocketed spike, `y0` its lower edge. */
export function canopy(kit: MeshKit, x: number, y0: number, z: number, r: number, h: number, near: boolean) {
  const n = near ? 6 : 5, low = r * (near ? 0.7 : 0.8); kit.fan(Array.from({ length: n }, (_, k) => v3(x + Math.cos(k / n * TAU) * low, y0, z + Math.sin(k / n * TAU) * low)), DOWN);
  if (!near) { body(kit, x, z, y0, [[0, r * 0.8, r * 0.8], [h * 0.4, r * 0.75, r * 0.75], [h, 0, 0]], 5); return; }
  body(kit, x, z, y0, [[0, r * 0.7, r * 0.7], [h * 0.1, r * 0.82, r * 0.82], [h * 0.4, r * 0.74, r * 0.74], [h * 0.5, r * 0.44, r * 0.44], [h * 0.66, r * 0.4, r * 0.4], [h, 0.02, 0.02]], 6);
  for (let k = 0; k < 4; k++) { const a = (k - 0.5) * Math.PI / 3, f = facade(kit, x + Math.cos(a) * r * 0.72, z + Math.sin(a) * r * 0.72, Math.cos(a), Math.sin(a)); roll(f, [[-r * 0.42, y0], [0, y0 + h * 0.34], [r * 0.42, y0]], r * 0.2, 0, r * 0.26); knob(kit, x + Math.cos(a) * r * 0.5, y0 + h * 0.62, z + Math.sin(a) * r * 0.5, r * 0.17, h * 0.08); }
}

export type Hat = 'none' | 'mitre' | 'tiara' | 'hood' | 'cap' | 'veil';
/** A robed figure `h` tall: folds to its feet, shoulders, arms before it, head and what it wears; a mass, not a portrait. */
export function saint(kit: MeshKit, x: number, y: number, z: number, h: number, near: boolean, face = 0, hat: Hat = 'none', holds: 'book' | 'harp' | 'none' = 'book') {
  const m = (r: readonly number[]): Ring => [r[0] * h, r[1] * h, r[2] * h, (r[3] ?? 0) * h, r[4]] as const, c = Math.cos(face), s = Math.sin(face), at = (u: number, v: number, w: number) => v3(x + (u * c + w * s) * h, y + v * h, z + (-u * s + w * c) * h);
  if (!near) { body(kit, x, z, y, [[0, 0.16, 0.13], [0.5, 0.13, 0.11], [0.76, 0.17, 0.1], [0.84, 0.05, 0.05], [0.92, 0.065, 0.065], [1, 0, 0]].map(m), 5, face); return; }
  body(kit, x, z, y, [[0, 0.17, 0.13, 0, 0.24], [0.12, 0.165, 0.125, 0, 0.26], [0.42, 0.14, 0.12, 0.01, 0.22], [0.6, 0.145, 0.11, 0, 0.12], [0.74, 0.175, 0.105], [0.81, 0.13, 0.085], [0.835, 0.05, 0.05], [0.855, 0.046, 0.05, 0.01]].map(m), 10, face);
  body(kit, x, z, y, [[0.845, 0.03, 0.035, 0.012], [0.875, 0.058, 0.064, 0.012], [0.93, 0.062, 0.068, 0.012], [0.985, 0.036, 0.04, 0.005], [1, 0, 0]].map(m), 6, face, Math.PI / 6);
  for (const t of [-1, 1]) { const [p, q, r] = [at(t * 0.155, 0.74, 0), at(t * 0.18, 0.56, 0.06), at(t * 0.05, t < 0 ? 0.57 : 0.63, 0.15)]; kit.beam(p, q, h * 0.085, h * 0.085, v3(s, 0, c)); kit.beam(q, r, h * 0.07, h * 0.08, UP, [true, true]); }
  // the fall of the cloak across the body
  { const f = facade(kit, x, z, s, c); roll(f, [[-0.12 * h, y + 0.7 * h], [-0.03 * h, y + 0.5 * h], [0.07 * h, y + 0.3 * h], [0.1 * h, y + 0.05 * h]], h * 0.1, h * 0.07, h * 0.135); if (holds === 'book') f.block(-0.055 * h, 0.05 * h, y + 0.56 * h, y + 0.67 * h, 0.09 * h, 0.17 * h); }
  if (holds === 'harp') { const f = facade(kit, x + c * h * 0.17, z - s * h * 0.17, s, c); roll(f, [[-0.04 * h, y + 0.3 * h], [0.05 * h, y + 0.34 * h], [0.06 * h, y + 0.52 * h], [-0.03 * h, y + 0.5 * h], [-0.04 * h, y + 0.3 * h]], h * 0.03, 0.02 * h, 0.07 * h); }
  const top: Record<Hat, readonly number[][]> = {
    none: [], mitre: [[0.95, 0.066, 0.066, 0.01], [1.02, 0.074, 0.05, 0.01], [1.1, 0.012, 0.012, 0.01]], tiara: [[0.95, 0.066, 0.066, 0.01], [1.0, 0.072, 0.072, 0.01], [1.07, 0.056, 0.056, 0.01], [1.13, 0.012, 0.012, 0.01]],
    hood: [[0.82, 0.13, 0.1], [0.9, 0.09, 0.085, -0.01], [0.98, 0.075, 0.08, -0.005], [1.02, 0.02, 0.03]], cap: [[0.95, 0.075, 0.08, 0.01], [0.98, 0.07, 0.075, 0.01], [1.05, 0.02, 0.02]], veil: [[0.78, 0.12, 0.085, -0.02], [0.9, 0.08, 0.075, -0.018], [0.98, 0.066, 0.07, -0.01], [1.02, 0.01, 0.01]],
  };
  if (top[hat].length) body(kit, x, z, y, top[hat].map(m), 6, face);
}
/** A shield on a wall: `w` across, `h` high, its top at `y`; pointed below, or an oval in leafwork. */
export function shield(f: Facade, u: number, y: number, w: number, h: number, d0: number, d1: number) {
  const line: P2[] = [[-w / 2, 0], [w / 2, 0], [w / 2, -h * 0.55], [w * 0.28, -h * 0.85], [0, -h], [-w * 0.28, -h * 0.85], [-w / 2, -h * 0.55]], n = line.length, p = (i: number, d: number, q = 1) => f.at(u + line[i % n][0] * q, y - h * 0.45 + (line[i % n][1] + h * 0.45) * q, d);
  f.kit.fan(line.map((_, i) => p(i, d1, 0.86)), f.out);
  for (let i = 0; i < n; i++) f.kit.quad(p(i, d0), p(i + 1, d0), p(i + 1, d1, 0.86), p(i, d1, 0.86), f.at((line[i][0] + line[(i + 1) % n][0]) / 2, (line[i][1] + line[(i + 1) % n][1]) / 2 + h * 0.45, 0.02).sub(f.at(0, 0, 0)));
}
