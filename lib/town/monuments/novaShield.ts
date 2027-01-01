import { flow, net } from './cruzArms.ts';
import { facade, v3, type V3 } from './cruzKit.ts';
import { acanthus, block, face, feather, lock, scroll, side, strip, type Face, type P2, type P3 } from './novaArms.ts';
import type { Builder } from '../build.ts';

// The royal arms of 1700-24 in the middle of the front of the New Cathedral, near at hand: the shield in its frame, the helmet and the crown, the winged dragon that
// rises from it, the mantling and the cherub below. Measured on the photograph Casa Comum 05524.000.153 (Chico), turned square to the wall through its own camera
// (residual 1 px = 2 cm), the depths where its rays meet those of makers-365 and of the slide 24944 (dossiers/se-nova-church.md). Only the right side is written down.
// [from the axis, over the floor, out of the wall], m. What the stain hides is made plain: the ends of the dark scrolls beside the shield, the face of the cherub.

/** Plates drawn by columns: [from the axis, top, bottom], on both sides of it; the edge runs back to `to`. */
function columns(f: Face, line: readonly (readonly [number, number, number])[], d: number, to: number, ends = true) {
  for (const s of [-1, 1]) {
    for (let i = 0; i + 1 < line.length; i++) {
      const [[a, t0, b0], [b, t1, b1]] = [line[i], line[i + 1]], p = (u: number, y: number, z: number) => f.at(s * u, y, z);
      f.kit.quad(p(a, t0, d), p(b, t1, d), p(b, b1, d), p(a, b0, d), f.out);
      f.kit.quad(p(a, b0, to), p(b, b1, to), p(b, b1, d), p(a, b0, d), p(b1 - b0, a - b, 0).sub(p(0, 0, 0))); f.kit.quad(p(a, t0, to), p(b, t1, to), p(b, t1, d), p(a, t0, d), p(t0 - t1, b - a, 0).sub(p(0, 0, 0)));
    }
    const [u, t, b] = line[line.length - 1]; if (ends) f.kit.quad(f.at(s * u, t, to), f.at(s * u, b, to), f.at(s * u, b, d), f.at(s * u, t, d), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  }
}
const RIM = 0.22, FIELD = 0.08, ON = 0.17, TOP = 28.43;
/** The lower edge of the shield and of its field: a bracket with its tip in the middle. */
const FOOT: readonly P2[] = [[0, 26.09], [0.2, 26.23], [0.45, 26.33], [0.745, 26.43], [0.9, 26.55], [0.99, 26.74], [1.03, 27]];
const SILL: readonly P2[] = [[0, 26.42], [0.2, 26.53], [0.45, 26.61], [0.745, 26.68]];
function shield(f: Face) {
  block(f, -1.05, 1.05, TOP, 28.5, 0.02, 0.28);
  columns(f, FOOT.slice(3).map(([u, y]) => [u, TOP, y] as const), RIM, 0); columns(f, [[0, TOP, 28.17], [0.745, TOP, 28.17]], RIM, FIELD, false); columns(f, SILL.map(([u, y], i) => [u, y, FOOT[i][1]] as const), RIM, 0, false); // the frame
  for (const s of [-1, 1]) f.kit.quad(f.at(s * 0.745, 28.17, FIELD), f.at(s * 0.745, 26.68, FIELD), f.at(s * 0.745, 26.68, RIM), f.at(s * 0.745, 28.17, RIM), f.at(-s, 0, 0).sub(f.at(0, 0, 0)));
  for (const s of [-1, 1]) for (let i = 0; i + 1 < SILL.length; i++) { const [[a, y], [b, h]] = [SILL[i], SILL[i + 1]]; f.kit.quad(f.at(s * a, 28.17, FIELD), f.at(s * b, 28.17, FIELD), f.at(s * b, h, FIELD), f.at(s * a, y, FIELD), f.out); }
  // five small shields in a cross, tall and pointed, five roundels on each
  for (const [u, y] of [[0, 28.15], [0, 27.62], [0, 27.09], [-0.48, 27.58], [0.48, 27.58]] as const) {
    const q = side(f, 1, u); columns(q, [[0, y, y - 0.5], [0.12, y, y - 0.485], [0.19, y, y - 0.44], [0.23, y, y - 0.34]], ON, FIELD);
    for (const [a, b] of [[0, -0.23], [-0.13, -0.11], [0.13, -0.11], [-0.11, -0.35], [0.11, -0.35]] as const) lock(q, a, y + b, 0.072, ON + 0.045, 6);
  }
  // seven castles on the frame: a wall with a gate and three turrets; the two at the foot lean with its edge
  for (const [u, y, lean] of [[-0.885, 28.18, 0], [0, 28.19, 0], [0.885, 28.18, 0], [-0.885, 27.06, 0], [0.885, 27.06, 0], [-0.64, 26.42, 0.24], [0.64, 26.42, -0.24]] as const) {
    const h = lean ? 0.7 : 0.86, g: Face = { kit: f.kit, out: f.out, at: (a, b, d) => f.at(u + a + b * lean, y + b * h - a * lean, d) }, d = RIM + 0.08;
    block(g, -0.115, 0.115, 0, 0.13, RIM, d); for (const [a, b] of [[-0.085, 0.24], [0, 0.3], [0.085, 0.24]] as const) block(g, a - 0.03, a + 0.03, 0.13, b, RIM, d);
  }
}

/** Half a ring of a turned body seen from the front: height, half its width, its depth, [the middle]. */
const bow = (f: Face, y: number, a: number, b: number, z = 0.1, k = 10) => Array.from({ length: k + 1 }, (_, i) => { const t = Math.PI * (1 - i / k); return f.at(Math.cos(t) * a, y, z + Math.sin(t) * b); });
/** The helmet with the bars of its visor, the collar under it, the crown on it. */
function helmet(f: Face) {
  const slot = (y: number) => bow(f, y, 0.2, 0.24).map((p, i) => (i > 2 && i < 8 ? p.clone().add(f.at(0, 0, 0).sub(f.at(0, 0, 0.07))) : p));
  net(f, [bow(f, 28.6, 0.19, 0.19), bow(f, 28.72, 0.15, 0.18), bow(f, 28.82, 0.18, 0.21), bow(f, 28.89, 0.2, 0.24)], f.out); net(f, [bow(f, 28.89, 0.2, 0.24), slot(28.9), slot(29.07), bow(f, 29.08, 0.2, 0.24)], f.out); net(f, [bow(f, 29.08, 0.2, 0.24), bow(f, 29.18, 0.17, 0.2), bow(f, 29.27, 0.1, 0.12), bow(f, 29.3, 0, 0)], f.out);
  for (let i = -2; i <= 2; i++) { const a = i * 0.33, at = (y: number): P3 => [Math.sin(a) * 0.2, y, 0.1 + Math.cos(a) * 0.245]; strip(f, [at(28.88), at(28.98), at(29.09)], 2, () => 0.021, [[-1, -0.05], [0, 0.012], [1, -0.05]]); }
  const line = [[-0.5, 28.67, 28.64, 0.2], [-0.38, 28.7, 28.61, 0.26], [-0.2, 28.69, 28.6, 0.33], [-0.1, 28.7, 28.57, 0.36], [0, 28.7, 28.52, 0.37], [0.1, 28.7, 28.57, 0.36], [0.2, 28.69, 28.6, 0.33], [0.38, 28.7, 28.61, 0.26], [0.5, 28.67, 28.64, 0.2]] as const;
  net(f, [line.map(([u, t]) => f.at(u, t, 0.04)), line.map(([u, t, , d]) => f.at(u, t, d))], v3(0, 1, 0)); net(f, [line.map(([u, t, , d]) => f.at(u, t, d)), line.map(([u, , b, d]) => f.at(u, b, d))], f.out); net(f, [line.map(([u, , b, d]) => f.at(u, b, d)), line.map(([u, , b]) => f.at(u, b, 0.04))], v3(0, -1, 0));
  // the crown: a hoop open below, its rim, the wall of it widening upwards, points along the top
  net(f, [bow(f, 29.33, 0.02, 0.02, 0.12), bow(f, 29.33, 0.2, 0.17, 0.12), bow(f, 29.26, 0.23, 0.2, 0.12)], v3(0, -1, 0.3));
  net(f, ([[29.26, 0.23, 0.2], [29.27, 0.27, 0.24], [29.32, 0.28, 0.25], [29.33, 0.25, 0.22], [29.42, 0.31, 0.27], [29.43, 0.36, 0.32], [29.48, 0.38, 0.34], [29.49, 0.3, 0.26]] as const).map(([y, a, b]) => bow(f, y, a, b, 0.12)), f.out);
  for (let i = -3; i <= 3; i++) { const a = i * 0.4, p = (t: number, y: number, r: number) => f.at(Math.sin(a + t) * r, y, 0.12 + Math.cos(a + t) * r * 0.9); f.kit.tri(p(-0.15, 29.48, 0.38), p(0.15, 29.48, 0.38), p(0, 29.58, 0.41), f.out); }
}

/** The dragon: a breast covered with scales, the neck, the head turned to the right and down, its horns; a membrane stretched on the fingers of each wing. */
function dragon(f: Face) {
  const body: readonly (readonly [number, number, number, number])[] = [[0, 29.44, 0.16, 0.29], [0, 29.58, 0.17, 0.31], [-0.01, 29.76, 0.17, 0.28], [-0.04, 29.93, 0.18, 0.23], [-0.09, 30.07, 0.21, 0.2], [-0.11, 30.2, 0.26, 0.185], [-0.05, 30.31, 0.34, 0.175], [0.07, 30.28, 0.43, 0.165], [0.16, 30.15, 0.49, 0.13], [0.21, 30.02, 0.52, 0.095], [0.235, 29.93, 0.52, 0.035]];
  const k = 10, ring = ([u, y, d, r]: readonly [number, number, number, number], i: number) => { const a = body[Math.max(0, i - 1)], b = body[Math.min(body.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[1] - a[1]) / l, h = -(b[0] - a[0]) / l; return Array.from({ length: k }, (_, j) => { const c = Math.cos(j / k * Math.PI * 2) * r, q = Math.sin(j / k * Math.PI * 2) * r * 0.95; return f.at(u + x * c, y + h * c, d + q); }); }, end = (i: number): V3[] => { const [u, y, d] = body[i]; return Array.from({ length: k }, () => f.at(u, y, d)); };
  net(f, [end(0), ...body.map(ring), end(body.length - 1)], f.out, true);
  // its scales, pointed downwards, row over row
  for (let j = 0; j < 8; j++) {
    const y = 29.56 + j * 0.068, t = (y - 29.44) / 0.64, r = (0.315 - 0.135 * Math.max(0, t) ** 1.7) * 1.02, z = 0.165 + 0.055 * t ** 3, u = -0.08 * t ** 2, wide = 0.3 + 0.1 * t;
    for (let i = -4; i <= 4; i++) { const a = (i + (j % 2) / 2) * wide; if (Math.abs(a) > 1.25) continue; const p = (q: number, h: number, o: number) => f.at(u + Math.sin(a + q) * (r + o), y + h, z + Math.cos(a + q) * (r + o) * 0.95), m = p(0, -0.005, 0.03), l = p(-wide / 2, 0.03, 0), e = p(wide / 2, 0.03, 0), c = p(0, -0.055, 0.012), n = m.clone().sub(f.at(u, y, z)); f.kit.tri(l, c, m, n); f.kit.tri(c, e, m, n); f.kit.tri(l, m, e, n); }
  }
  scroll(f, [[0.06, 30.36, 0.4], [0.03, 30.48, 0.4], [-0.06, 30.52, 0.4], [-0.13, 30.45, 0.4], [-0.1, 30.37, 0.4], [-0.03, 30.38, 0.41]], 0.07, 0.04, 10); acanthus(f, [[-0.14, 30.3, 0.34], [-0.18, 30.42, 0.34], [-0.15, 30.56, 0.31]], 0.11, 1); // the curled horn and the ear
  strip(f, [[0, 30.4, 0.46], [0.1, 30.41, 0.52], [0.2, 30.31, 0.55]], 3, () => 0.045, [[-1, -0.06], [0, 0.03], [1, -0.06]]); // the brow
  const root: P3 = [0.42, 30.07, 0.3], tips: readonly P3[] = [[1.72, 30.08, 0.2], [1.52, 29.86, 0.2], [1.27, 29.61, 0.2], [0.98, 29.47, 0.21], [0.66, 29.42, 0.22], [0.36, 29.46, 0.24]];
  for (const s of [-1, 1]) {
    const g = side(f, s), finger = (i: number, q: number): P3 => { const e = tips[i], m: P3 = [(root[0] + e[0]) / 2 + 0.02, (root[1] + e[1]) / 2 + 0.05, 0.27]; return flow([root, m, e], q); };
    for (let i = 0; i + 1 < tips.length; i++) { // skin between two fingers, sagging, its edge cut in a bow
      const cols = [0, 0.14, 0.5, 0.86, 1], at = (q: number, t: number, drop?: number) => { const k2 = q * (1 - 0.2 * 4 * t * (1 - t)), a = finger(i, k2), b = finger(i + 1, k2), e = Math.min(1, q * 3); return g.at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, drop ?? a[2] + (b[2] - a[2]) * t + e * (t === 0 || t === 1 ? 0.03 : t === 0.5 ? -0.03 : -0.012)); };
      net(g, [...[0, 0.2, 0.45, 0.7, 1].map((q) => cols.map((t) => at(q, t))), cols.map((t) => at(1, t, 0.02))], f.out);
    }
    strip(g, [[0.27, 29.62, 0.28], [0.28, 29.9, 0.34], [0.42, 30.13, 0.38], [0.8, 30.14, 0.33], [1.3, 30.11, 0.27], [1.77, 30.08, 0.2]], 12, (t) => 0.095 - 0.055 * t, [[-1, -0.14], [-0.75, 0], [0, 0.045], [0.75, 0], [1, -0.14]]); // the arm of the wing
  }
}

/** The mantling down the right side: from the crown outwards, along the shield, the great scrolls at its foot. */
function mantling(f: Face) {
  const ribbon = (path: readonly P3[], w: (t: number) => number, n: number) => strip(f, path, n, w, [[-1, -0.12], [-0.72, 0.02], [-0.34, -0.015], [0.05, 0.035], [0.45, -0.01], [0.78, 0.03], [1, -0.1]]);
  // the long fold under the wing and the claw it ends in
  ribbon([[0.2, 29.2, 0.3], [0.55, 29.29, 0.34], [0.95, 29.26, 0.33], [1.3, 29.2, 0.3], [1.62, 29.3, 0.27], [1.84, 29.52, 0.25], [1.88, 29.76, 0.25], [1.79, 29.93, 0.26]], (t) => 0.11 + 0.055 * Math.sin(Math.min(1, t * 1.5) * Math.PI) - 0.05 * t ** 3, 18);
  acanthus(f, [[1.84, 29.78, 0.26], [1.74, 29.95, 0.32], [1.6, 29.97, 0.33], [1.56, 29.84, 0.3]], 0.15, 2); acanthus(f, [[1.84, 29.8, 0.26], [1.9, 29.93, 0.3], [1.98, 29.88, 0.24]], 0.13, 1); acanthus(f, [[1.7, 29.42, 0.24], [1.6, 29.58, 0.29], [1.48, 29.72, 0.27]], 0.2, 2); acanthus(f, [[1.78, 29.5, 0.24], [1.74, 29.64, 0.28], [1.76, 29.76, 0.27]], 0.15, 1);
  // the folded lobe beside the helmet, the leaf behind it
  strip(f, [[0.24, 28.86, 0.28], [0.5, 28.8, 0.34], [0.74, 28.86, 0.36], [0.82, 29.02, 0.35], [0.68, 29.14, 0.34], [0.47, 29.06, 0.33], [0.34, 28.96, 0.3]], 14, (t) => 0.095 - 0.03 * t, [[-1, -0.1], [-0.6, 0.03], [0.1, -0.02], [0.7, 0.02], [1, -0.1]]);
  acanthus(f, [[0.3, 28.66, 0.16], [0.7, 28.78, 0.22], [1.05, 28.82, 0.24], [1.36, 28.66, 0.2]], 0.5, 4); acanthus(f, [[1.02, 28.86, 0.2], [1.24, 29, 0.25], [1.5, 28.9, 0.22]], 0.24, 2);
  // the leaf that fringes the shield
  acanthus(f, [[1.08, 28.44, 0.14], [1.17, 28.22, 0.2], [1.2, 27.95, 0.22], [1.15, 27.72, 0.2]], 0.27, 4); acanthus(f, [[1.13, 27.8, 0.14], [1.16, 27.56, 0.2], [1.14, 27.34, 0.21], [1.2, 27.12, 0.17]], 0.24, 3);
  // the great scroll in the stain beside it
  scroll(f, [[1.18, 27.3, 0.15], [1.28, 27.12, 0.19], [1.52, 27.05, 0.22], [1.8, 27.16, 0.23], [1.97, 27.42, 0.23], [1.95, 27.74, 0.23], [1.74, 27.92, 0.24], [1.51, 27.83, 0.25], [1.43, 27.6, 0.26], [1.54, 27.4, 0.27], [1.74, 27.43, 0.28], [1.78, 27.6, 0.28], [1.67, 27.66, 0.28]], 0.2, 0.09, 30);
  acanthus(f, [[1.24, 28.4, 0.1], [1.48, 28.22, 0.18], [1.72, 28.1, 0.2], [1.98, 28.06, 0.16]], 0.3, 3); acanthus(f, [[1.3, 28.14, 0.1], [1.42, 27.98, 0.18], [1.64, 27.98, 0.2]], 0.24, 2);
  // the scroll at the foot of the shield with the two leaves that leap out of it
  scroll(f, [[1.36, 26.64, 0.28], [1.35, 26.79, 0.29], [1.22, 26.83, 0.3], [1.11, 26.7, 0.31], [1.1, 26.46, 0.31], [1.2, 26.27, 0.3], [1.42, 26.17, 0.28], [1.66, 26.18, 0.24]], 0.08, 0.2, 18);
  acanthus(f, [[1.2, 26.28, 0.24], [1.34, 26.44, 0.35], [1.54, 26.6, 0.35], [1.68, 26.76, 0.31], [1.74, 27, 0.24]], 0.38, 4); acanthus(f, [[1.34, 26.26, 0.24], [1.6, 26.36, 0.33], [1.82, 26.5, 0.32], [1.95, 26.78, 0.22]], 0.34, 3); acanthus(f, [[1.02, 27, 0.18], [1.18, 26.94, 0.26], [1.44, 26.88, 0.2]], 0.17, 2);
  // the leaf that sweeps from under the shield over the wing, its small scroll
  strip(f, [[0.84, 26.46, 0.18], [0.9, 26.26, 0.26], [1.08, 26.12, 0.31], [1.32, 26.06, 0.3], [1.56, 26.04, 0.24]], 10, (t) => 0.035 + 0.075 * Math.sin(Math.min(1, t * 1.15) * Math.PI), [[-1, -0.1], [-0.55, 0.02], [0, 0.04], [0.55, 0.02], [1, -0.1]]);
  scroll(f, [[1.1, 26.02, 0.27], [0.84, 26.12, 0.32], [0.62, 26.26, 0.34], [0.46, 26.31, 0.35], [0.36, 26.23, 0.36], [0.4, 26.14, 0.36], [0.47, 26.19, 0.36]], 0.13, 0.06, 14);
  // what hangs at the outer end
  scroll(f, [[1.66, 26.3, 0.2], [1.66, 26.08, 0.23], [1.76, 25.9, 0.24], [1.93, 25.82, 0.22]], 0.12, 0.08, 8); acanthus(f, [[1.74, 25.86, 0.2], [1.88, 25.78, 0.28], [2.02, 25.62, 0.22]], 0.22, 2); acanthus(f, [[1.84, 25.66, 0.24], [1.98, 25.46, 0.28], [1.92, 25.24, 0.22]], 0.24, 2); acanthus(f, [[1.8, 25.62, 0.24], [1.66, 25.48, 0.29], [1.72, 25.24, 0.23]], 0.24, 2); acanthus(f, [[1.7, 25.86, 0.2], [1.66, 25.7, 0.27], [1.78, 25.58, 0.28]], 0.18, 1); lock(f, 1.81, 25.55, 0.1, 0.32);
}

/** The cherub under the shield: a child's face in its curls between two folded wings, fruit beneath them. */
function cherub(f: Face) {
  face(f, [0, 25.63, 0.34], 0.44, 0.56, false);
  for (const s of [-1, 1]) {
    const g = side(f, s); for (const [u, y, r] of [[0.07, 25.93, 0.085], [0.19, 25.88, 0.085], [0.26, 25.76, 0.08], [0.28, 25.62, 0.075], [0.16, 26.01, 0.08], [0.28, 25.96, 0.075], [0.25, 25.49, 0.065]] as const) lock(g, u, y, r, 0.38, 6);
    const tips: readonly P3[] = [[1.58, 25.99, 0.22], [1.6, 25.86, 0.24], [1.54, 25.72, 0.25], [1.42, 25.58, 0.26], [1.3, 25.42, 0.27]];
    tips.forEach(([u, y, d], i) => feather(g, [[0.3, 25.84 - i * 0.055, 0.3 + i * 0.012], [0.66, 25.87 - i * 0.085, 0.32 + i * 0.014], [1.1, 25.9 - i * 0.11, 0.3 + i * 0.014], [u - 0.14, y - 0.02, d + 0.03], [u, y + 0.05, d]], 0.17, 7)); // the quills run nearly level
    for (const [i, u] of [0.7, 0.72, 0.68, 0.6].entries()) feather(g, [[0.26, 25.84 - i * 0.075, 0.34], [0.48, 25.86 - i * 0.09, 0.38], [u, 25.84 - i * 0.1, 0.35]], 0.14, 3);
    acanthus(g, [[0.5, 25.42, 0.28], [0.9, 25.38, 0.34], [1.2, 25.36, 0.32], [1.42, 25.52, 0.24]], 0.26, 3); acanthus(g, [[1.42, 25.66, 0.2], [1.5, 25.44, 0.26], [1.68, 25.2, 0.2]], 0.16, 2);
    for (const [u, y, r] of [[0.33, 25.33, 0.085], [0.47, 25.43, 0.085], [0.5, 25.27, 0.085], [0.64, 25.36, 0.085], [0.68, 25.22, 0.075], [0.82, 25.28, 0.075]] as const) lock(g, u, y, r, 0.35, 6);
  }
}

/** The arms near at hand; the front draws their mass for the distance. */
export const novaShield: Builder = (kit, _it, _land, detail) => {
  if (detail) return;
  const f = facade(kit, 0, 0, 0, 1); kit.material = 'stone'; shield(f); helmet(f); dragon(f); cherub(f); for (const s of [-1, 1]) mantling(side(f, s));
};
