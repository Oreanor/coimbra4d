import { ShapeUtils, Vector2 } from 'three';
import { facade, UP, type Facade } from './medievalKit.ts';
import { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { ball, board, leaf, limb, net } from './cruzArms.ts';
import { mirrored, scroll } from './fonteNovaCarving.ts';
import { carver, type P2 } from './carving.ts';

/**
 * The small carvings of Sub-Ripas: heads and busts in little niches, medallions under ledges, the plates under the windows, and the arms over the court's gate.
 * Places and sizes off the council's measured photographs (rua 17, rua 18), laid flat on the survey of 2024 to some 5 cm; they stand out 5-15 cm by their shadows.
 * Worn faces are cut plainly: who they show is not known. `u`, `y` are metres on the wall.
 */
type Face = Parameters<typeof limb>[0];
const hill = (x: number, y: number, a: number, b: number) => Math.exp(-((x / a) ** 2) - (y / b) ** 2);
const step = (table: readonly P2[], x: number) => { let i = 0; while (i < table.length - 2 && x > table[i + 1][0]) i++; const [a, b] = [table[i], table[i + 1]], t = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * (t * t * (3 - 2 * t)); };

/** Something drawn on a flat wall of its own, moved on to `f` point by point: old carving brought to its measured size. */
export function recast(f: Facade, move: (u: number, y: number, d: number) => readonly [number, number, number], draw: (own: Facade) => void) {
  const own = new MeshKit(), keep = f.kit.material; draw(facade(own, 0, 0, 0, 1));
  const to = (x: number, y: number, z: number) => f.at(...move(x, y, z));
  for (const [name, p] of own.parts) {
    f.kit.material = name;
    for (let i = 0; i < p.length; i += 18) {
      const [a, b, c] = [0, 6, 12].map((k) => to(p[i + k], p[i + k + 1], p[i + k + 2])), h = 0.004, m = [0, 1, 2].map((k) => (p[i + k] + p[i + 6 + k] + p[i + 12 + k]) / 3);
      f.kit.tri(a, b, c, to(m[0] + p[i + 3] * h, m[1] + p[i + 4] * h, m[2] + p[i + 5] * h).sub(to(m[0], m[1], m[2])));
    }
  }
  f.kit.material = keep;
}

export type Bust = { /** the way the head looks: -1 left … 1 right */ turn?: number; beard?: boolean; long?: boolean; helm?: boolean; worn?: boolean; /** seen from below */ under?: boolean };
/** Half the outline from the shoulders up: share of the height, share of the height. */
const OUTLINE: readonly P2[] = [[0, 0.4], [0.1, 0.42], [0.2, 0.37], [0.27, 0.2], [0.33, 0.135], [0.38, 0.13], [0.43, 0.17], [0.5, 0.215], [0.6, 0.235], [0.72, 0.245], [0.84, 0.225], [0.93, 0.15], [0.985, 0.05]];
const LONG: readonly P2[] = [[0, 0.4], [0.1, 0.42], [0.2, 0.37], [0.28, 0.27], [0.36, 0.25], [0.5, 0.26], [0.65, 0.27], [0.8, 0.255], [0.91, 0.17], [0.985, 0.05]];
const DEPTH: readonly P2[] = [[0, 0.16], [0.14, 0.2], [0.26, 0.15], [0.36, 0.11], [0.43, 0.2], [0.55, 0.27], [0.72, 0.29], [0.86, 0.23], [0.985, 0.06]];
/** A bust in one surface, `h` high from `y`, before a ground at `d`; the small ones of fewer faces. */
export function bust(f: Face, u: number, y: number, h: number, d: number, { turn = 0, beard, long, helm, worn, under }: Bust = {}, fine = h > 0.45) {
  const side = long ? LONG : OUTLINE, cx = turn * 0.085, far = 0.05 * turn, soft = worn ? 0.35 : 1;
  const rows = !fine ? [0, 0.12, 0.22, 0.3, 0.37, 0.43, 0.5, 0.54, 0.585, 0.64, 0.675, 0.72, 0.79, 0.88, 0.95, 0.985] : [0, 0.07, 0.15, 0.22, 0.28, 0.34, 0.39, 0.43, 0.47, 0.505, 0.54, 0.575, 0.61, 0.645, 0.68, 0.72, 0.77, 0.83, 0.89, 0.945, 0.985], across = !fine ? [-1.04, -0.9, -0.45, -0.14, 0, 0.14, 0.45, 0.9, 1.04] : [-1.04, -1, -0.84, -0.66, -0.5, -0.36, -0.22, -0.1, 0, 0.1, 0.22, 0.36, 0.5, 0.66, 0.84, 1, 1.04];
  const relief = (x: number, t: number, s: number) => {
    const q = x - cx, a = Math.abs(q); let z = step(DEPTH, t) * Math.sqrt(Math.max(0, 1 - Math.min(1, Math.abs(s)) ** 2.6));
    if (t > 0.4) {
      const face = t < 0.84 ? 1 : 0;
      z += soft * face * (0.085 * hill(q, t - 0.585, 0.034, 0.05) + 0.05 * hill(q, t - 0.66, 0.03, 0.06) // the nose
        + 0.035 * hill(a - 0.085, t - 0.72, 0.075, 0.022) - 0.05 * hill(a - 0.088, t - 0.665, 0.045, 0.026) // brow, sockets
        + 0.02 * hill(a - 0.088, t - 0.662, 0.022, 0.014) + 0.028 * hill(a - 0.105, t - 0.585, 0.05, 0.04) // eyes, cheeks
        - 0.03 * hill(q, t - 0.503, 0.07, 0.01) + 0.018 * hill(q, t - 0.48, 0.05, 0.014)); // mouth
      if (beard) z += soft * (0.05 * hill(q, t - 0.43, 0.13, 0.05) + 0.02 * hill(a - 0.1, t - 0.5, 0.05, 0.05) + 0.022 * hill(q, t - 0.523, 0.09, 0.013) + 0.012 * Math.cos(q * 75) * hill(q, t - 0.42, 0.16, 0.06)); else z += soft * 0.03 * hill(q, t - 0.435, 0.05, 0.025);
      // the hair: a fringe over the brow, waves over the ears
      if (!helm) { const on = Math.max(t > 0.79 ? 1 : 0, Math.min(1, Math.max(0, (a - 0.15) / 0.035)) * (t > (long ? 0.28 : 0.56) ? 1 : 0)); z += on * (0.028 + soft * 0.014 * Math.cos(t * 62 + a * 26)); }
    } else if (long && Math.abs(x) > 0.14 && t > 0.27) z += 0.05 + 0.012 * Math.cos(t * 62);
    if (t < 0.25) z += soft * 0.022 * Math.cos((x + t * 0.6 * Math.sign(x || 1)) * 34) * (0.25 - t) * 4; // folds
    if (helm) z += t > 0.78 ? 0.05 : t > 0.735 ? 0.085 : 0;
    return z;
  };
  const skin = rows.map((t) => { const w = step(side, t); return across.map((s) => { const x = w * Math.max(-1, Math.min(1, s)) + far * (t > 0.4 ? 1 : 0); return f.at(u + x * h, y + t * h, Math.abs(s) > 1 ? d - 0.01 : d + Math.max(0, relief(x, t, s)) * h); }); });
  net(f, skin, f.out); if (under) f.kit.fan(skin[0], f.at(0, -1, 0).sub(f.at(0, 0, 0))); // (cut off below the shoulders: closed where one looks up at it)
  if (helm) limb(f, [[u + (cx - 0.02) * h, y + 0.8 * h, d + 0.3 * h, 0.02 * h, 0.03 * h], [u + cx * 0.5 * h, y + 0.97 * h, d + 0.24 * h, 0.028 * h, 0.05 * h], [u - cx * 0.6 * h, y + 1.02 * h, d + 0.1 * h, 0.02 * h, 0.04 * h]], 6);
}

/** A bust in a little niche, `w` wide and `h` high from `y`: a slab with a raised edge, round at its top or square. */
export function niche(f: Facade, u: number, y: number, w: number, h: number, round: boolean, look: Bust) {
  const { kit } = f, a = w / 2, r = round ? a : 0, n = 8, rim = Math.min(0.03, w * 0.1);
  const line = (q: number): P2[] => round ? [[-q, 0], ...Array.from({ length: n + 1 }, (_, i): P2 => { const t = Math.PI * (1 - i / n); return [Math.cos(t) * q, h - r + Math.sin(t) * q]; }), [q, 0]] : [[-q, 0], [-q, h - (a - q)], [q, h - (a - q)], [q, 0]];
  const [o, i] = [line(a), line(a - rim)];
  kit.material = 'stoneDark'; kit.fan(i.map(([x, t]) => f.at(u + x, y + t, 0.012)), f.out);
  kit.material = 'stone';
  for (let k = 0; k + 1 < o.length; k++) {
    const [p, q, s, t] = [o[k], o[k + 1], i[k + 1], i[k]], out = f.at(-(q[1] - p[1]), q[0] - p[0], 0).sub(f.at(0, 0, 0)), at = ([x, e]: P2, d: number) => f.at(u + x, y + e, d);
    kit.quad(at(p, 0.05), at(q, 0.05), at(s, 0.05), at(t, 0.05), f.out); kit.quad(at(p, 0), at(q, 0), at(q, 0.05), at(p, 0.05), out); kit.quad(at(t, 0.012), at(s, 0.012), at(s, 0.05), at(t, 0.05), out.negate());
  }
  f.block(u - a, u + a, y - 0.025, y + 0.012, 0, 0.055);
  bust(f, u, y + 0.012, h * 0.9, 0.012, look);
}
/** A round medallion with a bust, and the ledge over it where it has one. */
export function medallion(f: Facade, u: number, y: number, r: number, look: Bust, ledge?: readonly [number, number, number], near = true) {
  const { kit } = f, { rod, arc } = carver(f, u, near);
  kit.material = 'stoneDark'; f.fill({ u, half: r * 0.84, y0: y, spring: y, rise: r * 0.84 }, 0.015, 10); kit.fan(Array.from({ length: 11 }, (_, i) => { const t = Math.PI * (1 + i / 10); return f.at(u + Math.cos(t) * r * 0.84, y + Math.sin(t) * r * 0.84, 0.015); }), f.out);
  kit.material = 'stone'; rod(arc(0, y, r * 0.92, 0, 360, near ? 16 : 10), r * 0.2, 0.03, 4);
  if (near) bust(f, u, y - r * 0.8, r * 1.62, 0.015, { ...look, under: true }, false);
  if (ledge) { const [a, b, top] = ledge; f.block(a, b, top - 0.07, top, 0, 0.15); f.block(a + 0.05, b - 0.05, top - 0.15, top - 0.07, 0, 0.08); }
}
/** The plate under a window: 'eyes' - two halves of a rose, a ring and a bar; 'staff' - a knotted staff over a hanging tongue; 'lozenges' - three of them. */
export function plate(f: Facade, a: number, b: number, y0: number, y1: number, kind: 'eyes' | 'staff' | 'lozenges') {
  const { kit } = f, m = (a + b) / 2, w = b - a, { rod, arc } = carver(f, m, true); kit.material = 'stone';
  if (kind === 'eyes') {
    f.block(a, b, y0, y1, 0, 0.05); f.block(a - 0.03, b + 0.03, y1 - 0.02, y1 + 0.05, 0, 0.13); f.block(a - 0.02, b + 0.02, y0 - 0.06, y0, 0, 0.09);
    const c = y1 - 0.27; rod(arc(0, c, 0.105, 0, 360, 12), 0.06, 0.07, 4); ball(f, f.at(m, c, 0.06), 0.045, 6, 3);
    for (const s of [-1, 1]) { rod(arc(s * w / 2, c, 0.19, s > 0 ? 90 : -90, s > 0 ? 270 : 90, 7), 0.045, 0.06, 4); const k = carver(f, m + s * w / 2, true); for (const t of [-50, 0, 50]) { const q = t * Math.PI / 180; k.leaf([-s * 0.03, c], [-s * Math.cos(q) * 0.16, c + Math.sin(q) * 0.16], 0.07, 0.055, 0.03); } }
    limb(f, [[m - 0.3, y0 + 0.16, 0.05, 0.008, 0.01], [m - 0.12, y0 + 0.18, 0.08, 0.02, 0.03], [m + 0.1, y0 + 0.2, 0.08, 0.026, 0.035], [m + 0.2, y0 + 0.24, 0.07, 0.03, 0.03]], 6);
  } else if (kind === 'staff') {
    f.block(a, b, y0, y1, 0, 0.05); f.block(a - 0.02, b + 0.02, y1 - 0.06, y1, 0, 0.12); f.block(a - 0.02, b + 0.02, y0 - 0.02, y0 + 0.05, 0, 0.12);
    const c = (y0 + y1) / 2 - 0.02; rod([[-w / 2 + 0.15, c], [w / 2 - 0.15, c]], 0.035, 0.085, 6); for (const q of [-0.68, 0, 0.68]) { const x = q * (w / 2 - 0.15); ball(f, f.at(m + x, c, 0.09), 0.045, 6, 3); for (const s of [-1, 1]) ball(f, f.at(m + x, c + s * 0.045, 0.08), 0.024, 4, 3); }
    f.block(m - 0.17, m + 0.17, y0 - 0.28, y0 - 0.02, 0, 0.05); f.block(m - 0.19, m + 0.19, y0 - 0.33, y0 - 0.28, 0, 0.1); f.block(a - 0.02, b + 0.02, y0 - 0.45, y0 - 0.37, 0, 0.11);
  } else {
    f.block(a, b, y0, y1, 0, 0.035); f.block(a - 0.05, b + 0.05, y1 - 0.02, y1 + 0.05, 0, 0.13);
    const c = (y0 + y1) / 2, r = (y1 - y0) * 0.42;
    const stone = (x: number, l: number, e: number) => { const q = [[x - l, c], [x, c + r], [x + e, c], [x, c - r]] as const, p = f.at(x + (e - l) * 0.2, c, 0.1); q.forEach((g, i) => { const k = q[(i + 1) % 4]; kit.tri(f.at(g[0], g[1], 0.035), f.at(k[0], k[1], 0.035), p, f.out); }); };
    stone(m, r, r); stone(a + 0.01, 0, r); stone(b - 0.01, r, 0);
  }
}
/** The stone over a window, cut from below in lobes, or with three rolls lying side by side. */
export function head(f: Facade, a: number, b: number, y: number, kind: 'five' | 'three' | 'rolls', leaves = true) {
  const { kit } = f, m = (a + b) / 2, w = b - a; kit.material = 'stone';
  const { rod } = carver(f, m, true);
  if (kind === 'rolls') { for (const s of [-1, 0, 1]) { const c = s * w * 0.33, r = s ? 0.1 : 0.13, line: P2[] = Array.from({ length: 12 }, (_, i) => { const t = (s < 0 ? 1 : -1) * (i / 11 * 430 - 80) * Math.PI / 180, q = r * (1 - i / 11 * 0.62); return [c + Math.cos(t) * q, y + 0.12 + Math.sin(t) * q]; }); rod(line, 0.045, 0.06, 4); } rod([[-w / 2, y + 0.02], [-w * 0.16, y + 0.03], [0, y + 0.22], [w * 0.16, y + 0.03], [w / 2, y + 0.02]], 0.035, 0.06, 4); return; }
  const n = kind === 'five' ? 5 : 3, wide = [0.8, 1, 1.25, 1, 0.8], sum = wide.slice(0, 5).reduce((s, q) => s + q, 0), cut: P2[] = []; let x = -w / 2;
  for (let i = 0; i < n; i++) { const l = n === 5 ? w * wide[i] / sum : w / 3; for (let k = 0; k <= 5; k++) { const t = k / 5; if (i && !k) continue; cut.push([x + l * t, y + Math.sin(Math.PI * Math.min(0.96, Math.max(0.04, t))) * (n === 5 ? 0.11 : 0.13)]); } x += l; }
  for (let i = 0; i + 1 < cut.length; i++) { const [p, q] = [cut[i], cut[i + 1]], at = ([c, e]: P2, d: number) => f.at(m + c, e, d), hi = y + 0.22; kit.quad(at(p, 0.08), at(q, 0.08), at([q[0], hi], 0.08), at([p[0], hi], 0.08), f.out); kit.quad(at(p, 0), at(q, 0), at(q, 0.08), at(p, 0.08), f.at(q[1] - p[1], p[0] - q[0], 0).sub(f.at(0, 0, 0))); }
  kit.quad(f.at(a, y + 0.22, 0.08), f.at(b, y + 0.22, 0.08), f.at(b, y + 0.22, 0.03), f.at(a, y + 0.22, 0.03), UP);
  rod(cut.map(([c, e]): P2 => [c, e + 0.015]), 0.045, 0.09, 3);
  if (leaves) { const k = carver(f, m, true); for (const s of [-1, 0, 1]) k.leaf([0, y + 0.24], [s * 0.1, y + 0.34 + (s ? 0 : 0.05)], 0.08, 0.05, 0.03); }
}

type P5 = readonly [number, number, number, number, number];
const shift = (f: Face, u: number, y: number, k: number, d = 0): Face => ({ kit: f.kit, out: f.out, at: (a, b, c) => f.at(u + a * k, y + b * k, d + c * k) });
const body = (f: Face, p: readonly P5[], n = 6) => limb(f, p, n);
/** A round limb through points in space: across, up, out, half its thickness. */
const round = (f: Face, p: readonly (readonly [number, number, number, number])[], n = 6) => carver(f as Facade, 0, true).tube(p.map(([a, b, c]) => f.at(a, b, c)), p.map((q) => q[3]), n);
/** A naked child with curly hair that sits on the wall, holds on to the shield at its left (`s` 1) or right and has its other hand on its knee; a cloth over the lap. About 0.72 high; its feet and the stone it sits on go down to 0.15 under `y`, `d` is how far out it sits. */
export function child(f0: Face, u: number, y: number, k: number, s: 1 | -1, d = 0) {
  const f = mirrored(shift(f0, u, y, k, d), s);
  body(f, [[0, 0, 0.08, 0.12, 0.1], [0, 0.12, 0.1, 0.135, 0.135], [0.01, 0.26, 0.12, 0.115, 0.12], [0.02, 0.38, 0.13, 0.125, 0.1], [0.03, 0.45, 0.135, 0.085, 0.075], [0.035, 0.49, 0.14, 0.05, 0.05], [0.04, 0.56, 0.15, 0.05, 0.05]], 8);
  body(f, [[0, -0.17, 0.07, 0.17, 0.14], [0, -0.06, 0.08, 0.16, 0.14], [0, 0.05, 0.08, 0.1, 0.09]], 7);
  // the head, its hair in a cap of curls, the nose
  ball(f, f.at(0.05, 0.62, 0.165), 0.095, 8, 6); ball(f, f.at(0.035, 0.65, 0.135), 0.104, 8, 5); ball(f, f.at(0.065, 0.61, 0.262), 0.018, 4, 3);
  for (const [a, b, c] of [[-0.02, 0.685, 0.19], [0.05, 0.705, 0.2], [0.11, 0.68, 0.185], [0.12, 0.62, 0.14], [-0.035, 0.62, 0.14]] as const) ball(f, f.at(a, b, c), 0.048, 6, 3);
  round(f, [[0.06, 0.1, 0.13, 0.08], [0.13, 0.2, 0.31, 0.06], [0.135, 0.06, 0.3, 0.046], [0.135, -0.01, 0.28, 0.03]]); round(f, [[0.135, 0, 0.26, 0.03], [0.14, -0.015, 0.37, 0.024]], 5);
  round(f, [[-0.06, 0.08, 0.13, 0.08], [-0.11, 0.1, 0.32, 0.06], [-0.11, -0.04, 0.3, 0.046], [-0.11, -0.14, 0.27, 0.03]]); round(f, [[-0.11, -0.13, 0.25, 0.03], [-0.12, -0.15, 0.36, 0.024]], 5);
  round(f, [[0.1, 0.42, 0.13, 0.05], [0.21, 0.4, 0.18, 0.04], [0.31, 0.49, 0.16, 0.028], [0.35, 0.52, 0.14, 0.026]]); round(f, [[-0.07, 0.42, 0.13, 0.05], [-0.16, 0.3, 0.18, 0.04], [-0.11, 0.2, 0.32, 0.028], [-0.1, 0.16, 0.38, 0.026]]);
  const cloth = [[[-0.14, 0.17, 0.2], [-0.03, 0.2, 0.26], [0.06, 0.21, 0.27], [0.15, 0.26, 0.26]], [[-0.17, 0.14, 0.37], [-0.04, 0.1, 0.38], [0.05, 0.12, 0.39], [0.18, 0.23, 0.38]], [[-0.15, 0.03, 0.38], [-0.04, -0.01, 0.34], [0.04, 0.01, 0.34], [0.1, 0.1, 0.37]]].map((r) => r.map(([a, b, c]) => f.at(a, b, c))); net(f, cloth, f.out); net(f, cloth, f.out.clone().negate()); // (one looks up under it from the lane)
}
/** A lion on its hind legs, looking right: its outline and its tail's. */
const LION: readonly P2[] = [[0.3, 0.86], [0.25, 0.94], [0.17, 1], [0.1, 0.94], [0.05, 1.01], [0.01, 0.91], [-0.06, 0.93], [-0.05, 0.82], [-0.12, 0.79], [-0.07, 0.71], [-0.11, 0.6], [-0.13, 0.5], [-0.2, 0.42], [-0.25, 0.33], [-0.22, 0.23], [-0.26, 0.15], [-0.22, 0.08], [-0.31, 0.04], [-0.28, 0], [-0.13, 0], [-0.13, 0.11], [-0.08, 0.2], [0, 0.22], [0.1, 0.2], [0.06, 0.1], [0.1, 0.03], [0.25, 0.04], [0.24, 0.1], [0.16, 0.13], [0.21, 0.26], [0.11, 0.35], [0.07, 0.43], [0.13, 0.5], [0.24, 0.46], [0.28, 0.39], [0.37, 0.43], [0.33, 0.53], [0.2, 0.6], [0.16, 0.65], [0.28, 0.65], [0.34, 0.7], [0.43, 0.73], [0.4, 0.81], [0.3, 0.76], [0.2, 0.74], [0.2, 0.78], [0.29, 0.79], [0.25, 0.83]];
const TAIL: readonly P2[] = [[-0.15, 0.46], [-0.19, 0.38], [-0.33, 0.44], [-0.39, 0.6], [-0.35, 0.74], [-0.45, 0.85], [-0.31, 0.95], [-0.23, 0.82], [-0.3, 0.72], [-0.32, 0.6], [-0.28, 0.5]];
/** It cut from a plate between `d0` and `d1`, `k` high from `y`, looking right (`s` 1) or left. */
function lion(f: Face, u: number, y: number, k: number, s: 1 | -1, d0: number, d1: number, behind = false) {
  const at = ([a, b]: P2, d: number) => f.at(u + a * k * s, y + b * k, d), to = (a: number, b: number) => f.at(a * s, b, 0).sub(f.at(0, 0, 0));
  for (const ring of [LION, TAIL]) {
    for (const [a, b, c] of ShapeUtils.triangulateShape(ring.map(([x, z]) => new Vector2(x, z)), [])) { f.kit.tri(at(ring[a], d1), at(ring[b], d1), at(ring[c], d1), f.out); if (behind) f.kit.tri(at(ring[a], d0), at(ring[b], d0), at(ring[c], d0), f.out.clone().negate()); }
    const area = ring.reduce((t, [x, z], i) => { const [p, q] = ring[(i + 1) % ring.length]; return t + x * q - p * z; }, 0) > 0 ? 1 : -1;
    ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; f.kit.quad(at(p, d0), at(q, d0), at(q, d1), at(p, d1), to((q[1] - p[1]) * area, (p[0] - q[0]) * area)); });
  }
}
/** The arms over the gate: a parted shield, lion and bend with roses, a grated helm with a small lion on it, leaves rolling down both sides. 0.8 by 1.2, `y` its foot. */
export function gateArms(f: Facade, u: number, y: number, d: number) {
  const g = shift(f, u, y, 1, d), { kit } = f; kit.material = 'stone';
  // the slab behind, round at its top, and the shield before it
  const slab: readonly P2[] = [[1.02, 0.1], [0.98, 0.2], [0.88, 0.31], [0.74, 0.37], [0.5, 0.39], [0.25, 0.37], [0.08, 0.3], [0, 0.26]];
  board(g, slab, 0.1, -0.12, 4); kit.fan([...slab.map(([v, w]) => g.at(w, v, -0.12)), ...slab.slice().reverse().map(([v, w]) => g.at(-w, v, -0.12))], f.out.clone().negate());
  const shield: readonly P2[] = [[0.66, 0.22], [0.62, 0.235], [0.4, 0.235], [0.26, 0.22], [0.15, 0.165], [0.07, 0.07], [0.045, 0.01]];
  kit.material = 'stoneDark'; board(g, shield, 0.17, 0.08, 4, 0.0); kit.material = 'stone'; for (const s of [-1, 1]) limb(mirrored(g, s), shield.map(([v, w]): P5 => [w, v, 0.17, 0.014, 0.022]), 5); limb(g, [[-0.22, 0.66, 0.17, 0.014, 0.022], [0.22, 0.66, 0.17, 0.014, 0.022]], 5); limb(g, [[0, 0.65, 0.17, 0.008, 0.016], [0, 0.07, 0.17, 0.008, 0.016]], 4);
  lion(g, -0.1, 0.22, 0.37, -1, 0.165, 0.2);
  const c = carver(f, u, true);
  limb(g, [[0.03, 0.56, 0.175, 0.045, 0.014], [0.2, 0.24, 0.175, 0.045, 0.014]], 4);
  for (const [a, b] of [[0.05, 0.52], [0.115, 0.4], [0.18, 0.28]] as const) c.flower([a, y + b], 0.036, 6, d + 0.19, 0.014); for (const [a, b] of [[0.17, 0.55], [0.06, 0.25]] as const) c.flower([a, y + b], 0.035, 5, d + 0.175, 0.014);
  // the helm, turned a little to the left, its grate and collar
  limb(g, [[0.02, 0.68, 0.17, 0.12, 0.1], [0, 0.74, 0.18, 0.1, 0.1], [-0.01, 0.82, 0.18, 0.115, 0.115], [-0.01, 0.9, 0.17, 0.1, 0.1], [0, 0.95, 0.16, 0.04, 0.05]], 8);
  for (const q of [-0.07, -0.035, 0, 0.035]) limb(g, [[q - 0.01, 0.76, 0.28, 0.008, 0.01], [q - 0.016, 0.82, 0.305, 0.008, 0.01], [q - 0.01, 0.87, 0.285, 0.008, 0.01]], 4); limb(g, [[-0.11, 0.88, 0.24, 0.014, 0.016], [-0.01, 0.885, 0.29, 0.014, 0.016], [0.08, 0.88, 0.25, 0.014, 0.016]], 5);
  // the crest: a small lion standing on it
  lion(g, -0.01, 0.93, 0.32, -1, 0.1, 0.2, true);
  // the mantling: leaves that roll outwards, three to a side, over one another
  for (const s of [-1, 1]) {
    const m = mirrored(g, s);
    scroll(m, [[0.09, 0.88, 0.16, 0.03, 0.03], [0.19, 0.93, 0.16, 0.045, 0.04], [0.28, 0.9, 0.16, 0.045, 0.04]], [0.28, 0.82, 0.16], 0.075, 50, -1, 1.15, 0.026, 0.045, 8, 4);
    scroll(m, [[0.2, 0.78, 0.13, 0.03, 0.03], [0.3, 0.72, 0.14, 0.045, 0.04], [0.36, 0.62, 0.14, 0.045, 0.04]], [0.3, 0.56, 0.14], 0.08, 20, -1, 1.15, 0.026, 0.045, 8, 4);
    scroll(m, [[0.28, 0.5, 0.11, 0.03, 0.03], [0.34, 0.42, 0.12, 0.045, 0.04], [0.37, 0.3, 0.12, 0.04, 0.04]], [0.3, 0.24, 0.12], 0.075, 15, -1, 1.15, 0.026, 0.045, 8, 4);
    leaf(m, [[0.24, 0.2, 0.1], [0.28, 0.1, 0.14], [0.2, 0.01, 0.13], [0.1, 0, 0.12]], 0.11, 2); leaf(m, [[0.1, 0.92, 0.14], [0.16, 1.03, 0.16], [0.26, 1.05, 0.13]], 0.1, 2);
  }
}
/** The square panels high on the lane front: a kneeling figure in an arched field. What they show is no longer clear; cut as plain busts. */
export function panelRelief(f: Facade, u: number, y0: number, y1: number, half: number, look: Bust) {
  f.kit.material = 'stone'; f.block(u - half, u + half, y0, y1, 0, 0.03); for (const [a, b, c, e] of [[-half, half, y1 - 0.05, y1], [-half, half, y0, y0 + 0.05], [-half, -half + 0.05, y0, y1], [half - 0.05, half, y0, y1]] as const) f.block(u + a, u + b, c, e, 0.02, 0.07);
  bust(f, u, y0 + 0.05, (y1 - y0) * 0.84, 0.03, look, false);
}
/** A ball on a little base, as they stand on the court's wall. */
export const knobOn = (f: Facade, u: number, y: number, d: number, r: number, base: number, n = 8) => { for (const [w, a, b] of [[base, y, y + r * 0.8], [base * 0.7, y + r * 0.8, y + r * 1.2]] as const) { f.block(u - w, u + w, a, b, d - w, d + w); f.kit.quad(f.at(u - w, a, d - w), f.at(u + w, a, d - w), f.at(u + w, b, d - w), f.at(u - w, b, d - w), f.out.clone().negate()); } ball(f, f.at(u, y + r * 2.05, d), r, n, 5); };
