import type { Detail, MeshKit } from '../build.ts';
import { body, type Ring } from './cruzCarving.ts';
import { v3, type V3 } from './medievalKit.ts';

// No reliable likeness of Manuel Fernandes' lost figure. A standing Samson,
// shifting his weight on to one leg. No attribute or narrative scene is known.
export function samson(kit: MeshKit, y: number, z: number, detail: Detail) {
  const close = detail === 0, n = close ? 12 : 6;
  const p = (x: number, h: number, d: number) => v3(x, y + h, z + d);
  const carve = (x: number, d: number, rings: Ring[], count = n, turn = 0) =>
    body(kit, x, z + d, y, rings, count, turn);
  if (!close) {
    kit.material = 'stoneAnca';
    carve(0, 0, [[0, 0.19, 0.17], [0.85, 0.32, 0.22], [1.23, 0.22, 0.15], [1.71, 0.39, 0.19],
      [1.85, 0.145, 0.149], [2.09, 0.177, 0.18], [2.21, 0.078, 0.1]], n);
    kit.beam(p(0.27, 1.69, 0), p(0.546, 1.56, 0.122), 0.21, 0.202, v3(0, 0, 1));
    kit.beam(p(0.546, 1.56, 0.122), p(0.443, 1.97, 0.276), 0.167, 0.164, v3(0, 0, 1), [true, true]);
    return;
  }
  function segment(a: V3, b: V3, radii: number[], depth = 1) {
    const axis = b.clone().sub(a).normalize(), u = v3(0, 0, 1).cross(axis).normalize();
    const w = axis.clone().cross(u).multiplyScalar(depth);
    const sides = 8;
    const rings = radii.map((r, i) => {
      const centre = a.clone().lerp(b, i / (radii.length - 1));
      return Array.from({ length: sides }, (_, j) => {
        const t = 2 * Math.PI * j / sides;
        return centre.clone().addScaledVector(u, r * Math.cos(t)).addScaledVector(w, r * Math.sin(t));
      });
    });
    for (let i = 1; i < rings.length; i++) kit.loft(rings[i - 1], rings[i], [i === 1, i === rings.length - 1]);
  }

  kit.material = 'stoneAnca';
  for (const s of [-1, 1]) {
    const d = s < 0 ? -0.07 : 0.1, x = s * 0.22, knee = p(s * 0.19, 0.58, d + 0.04);
    carve(x, d, [[0, 0.104, 0.201, 0.061], [0.074, 0.11, 0.2, 0.06], [0.16, 0.081, 0.1, -0.025]], 8, s * 0.28);
    segment(p(x, 0.11, d - 0.014), knee, [0.078, 0.083, 0.119, 0.118, 0.092], 1.13);
    segment(knee, p(s * 0.136 - 0.045, 1.13, 0), [0.089, 0.135, 0.154], 1.16);
    carve(s * 0.19, d + 0.047, [[0.501, 0.057, 0.081], [0.577, 0.108, 0.119], [0.663, 0.098, 0.1]], 8);
  }
  carve(-0.027, 0, [[1.03, 0.245, 0.167], [1.32, 0.205, 0.168], [1.5, 0.285, 0.193],
    [1.69, 0.35, 0.204, -0.012], [1.77, 0.29, 0.171, -0.025], [1.865, 0.127, 0.114], [1.96, 0.118, 0.117]], n, -0.14);
  const left = p(-0.56, 1.37, -0.038), right = p(0.546, 1.56, 0.122);
  for (const [a, b, c, hand] of [
    [p(-0.295, 1.7, -0.043), left, p(-0.334, 1.219, 0.103), p(-0.238, 1.185, 0.181)],
    [p(0.241, 1.686, 0.05), right, p(0.5, 1.84, 0.254), p(0.443, 1.97, 0.276)],
  ]) {
    segment(a, b, [0.118, 0.143, 0.126, 0.083], 1.05);
    segment(b, c, [0.087, 0.109, 0.086, 0.06]);
    segment(c, hand, [0.063, 0.092, 0.057], 0.89);
    const up = hand.y > c.y ? 1 : -1;
    segment(c.clone().add(v3(-0.02, 0, 0.035)), hand.clone().add(v3(-0.051, -0.024 * up, 0.034)), [0.024, 0.036, 0.022]);
    for (let i = 0; i < 4; i++) {
      const base = hand.clone().lerp(c, i * 0.199);
      segment(base.clone().add(v3(-0.044, 0, 0.032)), base.clone().add(v3(0.047, 0.012, 0.028)), [0.015, 0.024, 0.016]);
    }
  }

  // A short folded mantle gathered at the belt and falling behind the support leg.
  kit.material = 'stone';
  carve(-0.025, 0, [[0.815, 0.24, 0.166], [0.82, 0.357, 0.264, 0.016, 0.23],
    [1.035, 0.32, 0.236, 0, 0.17], [1.239, 0.238, 0.184, 0, 0.09]], 28, -0.23);
  carve(-0.024, 0, [[1.177, 0.27, 0.202], [1.245, 0.254, 0.193], [1.27, 0.227, 0.17]]);
  carve(-0.183, -0.159, [[0.025, 0.132, 0.144], [0.46, 0.201, 0.142, -0.054, 0.24],
    [1.18, 0.18, 0.143, 0, 0.2], [1.727, 0.154, 0.134, 0, 0.12], [1.802, 0.107, 0.104]], 16);
  segment(p(-0.241, 1.776, 0.002), p(-0.121, 1.624, 0.164), [0.098, 0.108, 0.092], 0.65);
  segment(p(-0.121, 1.624, 0.164), p(0.2, 1.22, 0.088), [0.092, 0.104, 0.084], 0.57);

  const angle = 0.36, head = (x: number, h: number, d: number) =>
    p(x * Math.cos(angle) + d * Math.sin(angle), h, 0.03 - x * Math.sin(angle) + d * Math.cos(angle));
  kit.material = 'stoneAnca';
  carve(0, 0.03, [[1.888, 0.078, 0.094, 0.045], [1.974, 0.136, 0.142, 0.018],
    [2.019, 0.134, 0.13, 0.011], [2.046, 0.137, 0.151, 0.014], [2.134, 0.121, 0.119]], n, angle);
  kit.material = 'stoneOld';
  carve(0, 0.03, [[1.999, 0.142, 0.16, -0.021], [2.104, 0.165, 0.185, -0.002, 0.12],
    [2.191, 0.109, 0.139, -0.017, 0.11], [2.214, 0.034, 0.046]], n, angle);
  carve(0, 0.03, [[1.799, 0.024, 0.033, 0.122], [1.89, 0.109, 0.081, 0.103, 0.25],
    [1.971, 0.126, 0.062, 0.077, 0.2]], n, angle);
  const locks = 10;
  for (let i = 0; i < locks; i++) {
    const a = 1.02 + i / (locks - 1) * 4.24;
    const lock = (d: number, h: number) => head(d * Math.sin(a), h, d * Math.cos(a) - 0.025);
    segment(lock(0.111, 2.118), lock(0.151, 1.94), [0.045, 0.061, 0.05]);
    segment(lock(0.151, 1.94), lock(0.187, 1.754 + i % 3 * 0.036), [0.049, 0.062, 0.019]);
  }
  kit.material = 'stoneAnca';
  segment(head(0, 2.05, 0.145), head(0, 1.983, 0.197), [0.018, 0.025, 0.029]);
  for (const s of [-1, 1]) {
    kit.material = 'stoneDark';
    segment(head(s * 0.029, 2.016, 0.139), head(s * 0.087, 2.018, 0.114), [0.009, 0.014, 0.007]);
    kit.material = 'stoneOld';
    segment(head(0, 1.959, 0.156), head(s * 0.081, 1.93, 0.145), [0.015, 0.024, 0.012]);
  }
}
