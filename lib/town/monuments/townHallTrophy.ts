// What crowns the town hall: a tall shield with the arms of the town under an open crown, a flag on its staff at either side, a mantle caught up in a knot below,
// scrolls on the block it stands on, a ball with a plant at each end. After Alvão's photograph (portugal-367) and the street view of June 2020; what they leave unclear is made simple.
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { bronze } from './bronze.ts';
import { v3, type Detail, type Facade, type MeshKit } from './modernParts.ts';
import { slab } from './townHallFront.ts';
import { townHallArms } from './townHallArms.ts';

type V = ReturnType<typeof v3>;
const beasts = bronze(townHallArms), ramp = (n: number, a = 0, b = 1) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), UP = v3(0, 1, 0);
/** Cloth through rows of points, its light side towards `out`; `both`: seen from behind too, or from behind alone. */
function cloth(kit: MeshKit, rows: V[][], out: V, both: boolean | 'back' = false) {
  const n = rows[0].length, points = rows.flat(), index: number[] = [], sum = v3(0, 0, 0);
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i + 1 < n; i++) { const k = j * n + i; index.push(k, k + 1, k + n + 1, k, k + n + 1, k + n); sum.add(points[k + 1].clone().sub(points[k]).cross(points[k + n].clone().sub(points[k]))); }
  const back = [...index]; for (let i = 0; i < index.length; i += 3) [back[i], back[i + 1]] = [back[i + 1], back[i]];
  const [front, rear] = sum.dot(out) < 0 ? [back, index] : [index, back]; if (both !== 'back') kit.smoothSurface(points, new Uint16Array(front)); if (both) kit.smoothSurface(points, new Uint16Array(rear));
}
/** A leaf folded at its rib, from `a` to `b`, seen from both sides. */
function leaf(kit: MeshKit, a: V, b: V, wide: V, out: V) {
  const m = a.clone().lerp(b, 0.45), l = m.clone().add(wide), r = m.clone().sub(wide), rib = m.clone().addScaledVector(out, -wide.length() * 0.5);
  for (const s of [1, -1]) { const o = out.clone().multiplyScalar(s); kit.tri(a, l, rib, o); kit.tri(a, rib, r, o); kit.tri(b, rib, l, o); kit.tri(b, r, rib, o); }
}

/** On the block `half` wide between `y0` and `y1`; `post`: where the posts of the balustrade stand beside it. */
export function trophy(f: Facade, half: number, y0: number, y1: number, post: number, detail: Detail) {
  const { kit, at, out } = f, o = at(0, 0, 0), flat = (u: number, y: number, d: number) => at(u, y, d).sub(o); kit.material = 'stone';
  f.block(-half, half, y0, y1, -0.62, 0.06); kit.quad(at(-half, y0, -0.62), at(half, y0, -0.62), at(half, y1, -0.62), at(-half, y1, -0.62), out.clone().negate());
  const rear = (ring: readonly (readonly [number, number])[], d: number) => kit.fan(ring.map(([u, y]) => at(u, y, d)), out.clone().negate()), both = (line: readonly (readonly [number, number])[]) => [...line, ...line.map(([u, y]) => [-u, y] as const).reverse()];
  const Y = (y: number) => y1 + y, solid = (parts: readonly (readonly (readonly [number, number])[])[], d0: number, d1: number) => { for (const p of parts) { const ring = both(p.map(([u, y]) => [u, Y(y)] as const)); slab(f, ring, d0, d1); rear(ring, d0); } }; // convex parts, one over another
  if (detail === 2) { solid([[[1.05, 0], [0.5, 2.6]]], -0.3, 0.05); return; }
  if (detail) { solid([[[1.2, 0], [1.02, 0.95], [0.55, 1.2]], [[0.55, 1.2], [0.5, 2.22]]], -0.3, 0.05); solid([[[0.4, 2.22], [0.52, 2.7]]], -0.35, 0.1); return; }
  solid([[[0.95, 0], [0.8, 0.75], [0.45, 1]], [[0.45, 1], [0.45, 2.2]]], -0.32, -0.12);

  // the shield
  const edge = both([[0.5, Y(2.22)], [0.5, Y(1.46)], ...[0.35, 0.7, 1.05, 1.35].map((a) => [Math.cos(a) * 0.5, Y(1.46 - Math.sin(a) * 0.48)] as const)]), mid = Y(1.62), inner = edge.map(([u, y]) => [u * 0.86, mid + (y - mid) * 0.88] as const);
  slab(f, edge, -0.2, 0.03); rear(edge, -0.2); for (let i = 0; i < edge.length; i++) { const j = (i + 1) % edge.length, m = flat(inner[i][0] + inner[j][0], inner[i][1] + inner[j][1] - 2 * mid, 0); m.y = inner[i][1] + inner[j][1] - 2 * mid; kit.quad(at(...edge[i], 0.09), at(...edge[j], 0.09), at(...inner[j], 0.11), at(...inner[i], 0.11), out); kit.quad(at(...edge[i], 0.03), at(...edge[j], 0.03), at(...edge[j], 0.09), at(...edge[i], 0.09), m); kit.quad(at(...inner[i], 0.11), at(...inner[j], 0.11), at(...inner[j], 0.035), at(...inner[i], 0.035), m.clone().negate()); }
  kit.fan(inner.map(([u, y]) => at(u, y, 0.035)), out); beasts(kit, at(0, Y(1.68), 0.035), 0, 'stone');
  const cup = at(0, 0, 0.045), foot = Y(1.68 - 0.43); turned(kit, cup.x, cup.z, [[0.145, foot], [0.05, foot + 0.12], [0.035, foot + 0.235], [0.065, foot + 0.265], [0.035, foot + 0.3], [0.1, foot + 0.37], [0.138, foot + 0.49], [0.147, foot + 0.52], [0, foot + 0.5]], 7);
  // the crown: a hollow ring with eight fleurons
  f.block(-0.3, 0.3, Y(2.22), Y(2.36), -0.2, 0.02); rear(both([[0.3, Y(2.2)], [0.3, Y(2.36)]]), -0.2); const c = at(0, 0, -0.1), round = (r: number, y: number) => ramp(14).map((t) => v3(c.x + Math.cos(t * Math.PI * 2) * r, Y(y), c.z + Math.sin(t * Math.PI * 2) * r));
  const bands: readonly (readonly [number, number])[] = [[0.38, 2.28], [0.44, 2.3], [0.42, 2.37], [0.47, 2.52], [0.52, 2.55], [0.5, 2.6]], ring = (a: readonly [number, number], b: readonly [number, number], s: number) => { const p = round(...a), q = round(...b); for (let i = 0; i < 14; i++) { const m = p[i].clone().add(p[i + 1]).multiplyScalar(0.5); kit.quad(p[i], p[i + 1], q[i + 1], q[i], v3((m.x - c.x) * s, (a[0] - b[0]) * s, (m.z - c.z) * s)); } };
  for (let i = 0; i + 1 < bands.length; i++) ring(bands[i], bands[i + 1], 1); ring([0.38, 2.28], [0.46, 2.6], -1); { const p = round(0.46, 2.6), q = round(0.5, 2.6); for (let i = 0; i < 14; i++) kit.quad(p[i], p[i + 1], q[i + 1], q[i], UP); }
  const bead = (x: number, y: number, z: number, r: number) => { const p = v3(x, y, z), ring = [0, 1, 2, 3].map((i) => v3(x + Math.cos(i * Math.PI / 2 + 0.5) * r, y, z + Math.sin(i * Math.PI / 2 + 0.5) * r)); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const [a, b] = [ring[i], ring[(i + 1) % 4]]; kit.tri(a, b, v3(x, y + s * r, z), a.clone().add(b).multiplyScalar(0.5).sub(p).setY(s * r)); } };
  for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * Math.PI * 2, [x, z] = [Math.cos(a), Math.sin(a)], p = (q: number, r = 0.5): [number, number] => [c.x + x * r - z * q, c.z + z * r + x * q]; if (i % 2) { const [X, Z] = p(0); bead(X, Y(2.64), Z, 0.05); continue; } const [X, Z] = p(0); turned(kit, X, Z, [[0.05, Y(2.56)], [0.035, Y(2.8)]], 4, 0, 'open'); bead(X, Y(2.86), Z, 0.09); for (const q of [-0.08, 0.08]) { const [A, B] = p(q); bead(A, Y(2.76), B, 0.072); } }

  for (const s of [-1, 1]) {
    // a flag on its leaning staff, the cloth falling in folds to the block
    const foot = at(s * 0.32, Y(0.3), -0.1), tip = at(s * 1.08, Y(1.72), 0), staff = (t: number) => foot.clone().lerp(tip, t); kit.beam(foot, tip, 0.045, 0.045, out);
    const point = tip.clone().addScaledVector(tip.clone().sub(foot).normalize(), 0.3), wide = tip.clone().sub(foot).normalize().cross(out).multiplyScalar(0.06); leaf(kit, tip, point, wide, out);
    for (const [n, m, side] of [[15, 3, false], [5, 2, 'back']] as const) cloth(kit, ramp(n, 0.98, 0.3).map((t) => ramp(m).map((v) => { const p = staff(t), fold = Math.sin(t * 34 + v * 1.2); return v3(p.x, p.y - v * (p.y - Y(0.02)), p.z).add(flat(s * (0.09 * Math.sin(Math.PI * v) + 0.1 * v), 0, 0.03 + 0.07 * v + 0.05 * fold * (0.35 + 0.65 * v)).setY(0)); })), out, side);
    // the mantle, caught up from the shoulders of the shield to the knot
    const A = [s * 0.6, 1.95], B = [s * 0.62, 0.95], K = [0, 0.86], bow = (t: number, i: number) => (1 - t) ** 2 * A[i] + 2 * t * (1 - t) * B[i] + t * t * K[i], way = (t: number) => { const x = 2 * (1 - t) * (B[0] - A[0]) + 2 * t * (K[0] - B[0]), y = 2 * (1 - t) * (B[1] - A[1]) + 2 * t * (K[1] - B[1]), l = Math.hypot(x, y); return [-y / l, x / l]; };
    for (const [n, m, side] of [[8, 10, false], [5, 2, 'back']] as const) cloth(kit, ramp(n).map((t) => ramp(m, -1, 1).map((q) => { const w = 0.05 + 0.17 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.85)), [x, y] = way(t); return at(bow(t, 0) + x * q * w, Y(bow(t, 1) + y * q * w), 0.02 + 0.1 * t + 0.09 * (1 - q * q) + 0.022 * Math.cos(q * 10)); })), out, side);
    // laurel behind the shield
    for (let i = 0; i < 5; i++) { const a = 0.15 + i * 0.33, l = 0.4 - 0.03 * Math.abs(i - 2), root = at(s * 0.44, Y(1.35 + i * 0.09), -0.06), end = root.clone().add(flat(s * Math.cos(a) * l, 0, 0.05).setY(Math.sin(a) * l)); leaf(kit, root, end, flat(-s * Math.sin(a) * 0.055, 0, 0).setY(Math.cos(a) * 0.055), out); }
    // a ball with a plant on the post
    const p = at(s * post, 0, -0.17); turned(kit, p.x, p.z, [[0.15, Y(0)], [0.07, Y(0.1)], [0.16, Y(0.21)], [0.15, Y(0.33)], [0.03, Y(0.44)], [0, Y(1.1)]], 6);
    for (const [y, l, turn] of [[0.52, 0.23, 0], [0.74, 0.19, 1]]) for (let i = 0; i < 3; i++) { const a = turn + i * Math.PI * 2 / 3, [x, z] = [Math.cos(a), Math.sin(a)], r = v3(p.x, Y(y), p.z); leaf(kit, r, r.clone().add(v3(x * l * 0.75, l * 0.8, z * l * 0.75)), v3(-z * 0.035, 0, x * 0.035), v3(-x, 0.9, -z).normalize()); }
    // scrolls in low relief on the block
    const scroll = (line: readonly (readonly [number, number])[], w: number) => { // a band along the line, its two edges and its face
      const rims = line.map(([a, b], i) => { const [p, q] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = -(q[1] - p[1]) / l * w, y = (q[0] - p[0]) / l * w; return [[s * (a - x), b - y], [s * (a + x), b + y]] as const; });
      for (let i = 0; i + 1 < rims.length; i++) { const [[a, b], [e, g]] = [rims[i], rims[i + 1]], across = flat(b[0] - a[0], 0, 0).setY(b[1] - a[1]); kit.quad(at(...a, 0.12), at(...e, 0.12), at(...g, 0.12), at(...b, 0.12), out); kit.quad(at(...a, 0.06), at(...e, 0.06), at(...e, 0.12), at(...a, 0.12), across.clone().negate()); kit.quad(at(...b, 0.06), at(...g, 0.06), at(...g, 0.12), at(...b, 0.12), across); }
    };
    const m = (y0 + y1 - 0.17) / 2, h = (y1 - y0) / 2 - 0.22; [[0.42, 1, 0.95], [0.98, -1, 0.85]].forEach(([x, up, k]) => scroll(ramp(9).map((t) => { const a = Math.PI * (1 + t * 2.6) , r = h * k * (1 - 0.72 * t) * 0.62; return [x + Math.cos(a) * r, m + up * (0.06 + Math.sin(a) * -r)] as const; }), 0.03)); scroll(ramp(7).map((t) => [0.06 + t * 1.38, m + h * 0.6 * Math.sin(t * Math.PI * 2) * (1 - 0.35 * t)] as const), 0.026);
  }
  // the knot and what hangs from it, over the edge of the block
  cloth(kit, ramp(5).map((t) => ramp(16, -1, 1).map((q) => at(q * (0.07 + 0.42 * t ** 0.8), Y(0.86 - 1.08 * t + 0.05 * q * q * t), 0.1 + 0.11 * (1 - q * q) * (1 - 0.35 * t) + 0.035 * (0.3 + t) * Math.cos(q * 14)))), out);
  const k = at(0, Y(0.88), 0.17); for (const [dx, r] of [[0, 0.1], [-0.12, 0.075], [0.12, 0.075]]) turned(kit, k.x + dx, k.z, [[0, k.y - r], [r * 0.95, k.y - r * 0.4], [r * 0.95, k.y + r * 0.4], [0, k.y + r]], 6);
  f.block(-half - 0.02, half + 0.02, y1 - 0.15, y1, -0.64, 0.1);
}
