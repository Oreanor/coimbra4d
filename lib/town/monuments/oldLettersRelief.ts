import { ball, leaf, limb, net } from './cruzArms.ts';
import type { Facade } from './medievalKit.ts';

// The carving on the front of the first Faculty of Letters. Heights are over the sill of the doors, `u` is from the axis (+ to the west), `d` out from the line of the corner blocks.
//   KNOWN: where each thing stands and its outline, off the measured front of 1934 (alta-231) and two slanting photographs set square with solved cameras (alta-116, coimbra-55): a woman with long hair, to the
//   waist, behind an oval shield in a curled frame, an owl on her raised hand, her cloak spread over the sill; in the gable a bowl with flames between two leafy boughs; garlands hung from bows over the windows.
//   GUESSED: her face, the hand on the shield, the leaves one by one. The shield is left plain: no picture shows what it bore. The words round the arch are not drawn.

type Face = Pick<Facade, 'kit' | 'at' | 'out'>;
type P3 = readonly [number, number, number];
type P5 = readonly [number, number, number, number, number];
/** The ground of the relief, and the face of the gable. */
const GROUND = 0.27, FIELD = 0.75, FLOOR = 13.1;
const TAU = Math.PI * 2;
const mix = (row: readonly (readonly [number, number])[], t: number) => { let i = 0; while (i < row.length - 2 && t > row[i + 1][0]) i++; const [a, b] = [row[i], row[i + 1]], q = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * q; };

/** An oval round (u, y): rings of a part of its size and their depth, from the rim in. */
function oval(f: Face, u: number, y: number, ru: number, ry: number, rings: readonly (readonly [part: number, d: number])[], n = 18) {
  net(f, rings.map(([p, d]) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * TAU; return f.at(u + Math.cos(a) * ru * p, y + Math.sin(a) * ry * p, d); })), f.out);
}

/** The cloak: from the shoulders down it spreads over the sill in a few broad folds. */
function cloak(f: Face) {
  const left = [[FLOOR, -1.52], [13.3, -1.38], [13.55, -0.98], [14, -0.62], [14.5, -0.52], [14.86, -0.46], [15.04, -0.36], [15.16, -0.12], [15.24, 0.06]] as const, right = [[FLOOR, 1.66], [13.3, 1.52], [13.55, 1.36], [14, 1.22], [14.5, 1.12], [14.86, 1.0], [15.04, 0.84], [15.16, 0.56], [15.24, 0.38]] as const;
  const swell = [[FLOOR, 0.36], [13.3, 0.46], [13.7, 0.52], [14.3, 0.52], [14.8, 0.48], [15.04, 0.42], [15.24, 0.36]] as const;
  const ys = [FLOOR, 13.24, 13.48, 13.8, 14.15, 14.5, 14.82, 15.02, 15.15, 15.24], m = 18;
  net(f, ys.map((y) => { const [a, b] = [mix(left, y), mix(right, y)];
    return Array.from({ length: m + 1 }, (_, i) => { const s = i / m * 2 - 1, u = (a + b) / 2 + (b - a) / 2 * s, edge = Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 2.4)), low = Math.max(0, Math.min(1, (15.1 - y) / 1.1));
      const fold = 0.055 * Math.cos(((u - 0.25) / (b - a) * 9 + (y - FLOOR) * 0.5) * TAU / 2 + 0.4) * low;
      return f.at(u, y, GROUND - 0.03 + edge * (mix(swell, y) + fold)); }); }), f.out);
}

/** An owl sitting upright, its feet at (u, y), `h` high. */
function owl(f: Face, u: number, y: number, d: number, h: number) {
  const p = (x: number, t: number, q: number, a: number, b: number): P5 => [u + x * h, y + t * h, d + q * h, a * h, b * h];
  limb(f, [p(0, -0.16, -0.06, 0.07, 0.04), p(0, 0.02, 0, 0.15, 0.13), p(0, 0.22, 0.03, 0.215, 0.19), p(0, 0.45, 0.02, 0.215, 0.19), p(0, 0.62, 0.01, 0.17, 0.15), p(0, 0.78, 0.02, 0.215, 0.185), p(0, 0.93, 0, 0.16, 0.13)], 10);
  for (const s of [-1, 1]) {
    limb(f, [p(s * 0.1, 0.9, 0.03, 0.05, 0.05), p(s * 0.165, 1.03, 0.02, 0.012, 0.012)], 4); // the ears
    limb(f, [p(s * 0.17, 0.56, 0, 0.06, 0.11), p(s * 0.225, 0.3, 0, 0.065, 0.13), p(s * 0.15, 0, -0.03, 0.04, 0.07), p(s * 0.06, -0.2, -0.05, 0.015, 0.03)], 6); // the folded wings
    ring(f, u + s * 0.088 * h, y + 0.79 * h, d + 0.18 * h, 0.082 * h, 0.035 * h); // the eyes
  }
  limb(f, [p(0, 0.76, 0.2, 0.03, 0.03), p(0, 0.68, 0.235, 0.008, 0.01)], 5);
}
/** A small raised disc with a hollow in it. */
const ring = (f: Face, u: number, y: number, d: number, r: number, up: number) => oval(f, u, y, r, r, [[1, d - up * 1.5], [0.85, d + up], [0.5, d], [0, d + up * 0.6]], 8);

/** The head: a calm face, the hair parted in the middle and falling in waves before the shoulders. `h` is from the chin to the crown, (u, y) the chin. */
function head(f: Face, u: number, y: number, d: number, h: number, turn: number) {
  const wide = [[0, 0.1], [0.06, 0.2], [0.18, 0.28], [0.35, 0.335], [0.55, 0.36], [0.75, 0.345], [0.9, 0.25], [1, 0.02]] as const, deep = [[0, 0.3], [0.08, 0.37], [0.2, 0.39], [0.4, 0.42], [0.6, 0.43], [0.75, 0.41], [0.9, 0.28], [1, 0.04]] as const;
  const bump = (x: number, t: number, a: number, b: number) => Math.exp(-((x / a) ** 2) - (t / b) ** 2), ts = [0, 0.07, 0.15, 0.2, 0.25, 0.31, 0.38, 0.45, 0.52, 0.58, 0.72, 0.88, 1], ss = [-1, -0.75, -0.5, -0.32, -0.14, 0, 0.14, 0.32, 0.5, 0.75, 1];
  net(f, ts.map((t) => ss.map((s) => { const x = s * mix(wide, t), a = Math.abs(x);
    const z = mix(deep, t) * Math.sqrt(1 - Math.abs(s) ** 2.3 * 0.96) + 0.1 * bump(x, t - 0.33, 0.045, 0.05) + 0.06 * bump(x, t - 0.43, 0.038, 0.08) - 0.075 * bump(a - 0.135, t - 0.46, 0.08, 0.045) + 0.02 * bump(a - 0.135, t - 0.465, 0.045, 0.02) + 0.02 * bump(a - 0.13, t - 0.55, 0.1, 0.025) + 0.045 * bump(x, t - 0.205, 0.08, 0.025) - 0.03 * bump(x, t - 0.15, 0.08, 0.02) + 0.025 * bump(x, t - 0.07, 0.07, 0.05);
    return f.at(u + (x * Math.cos(turn) + z * Math.sin(turn)) * h, y + t * h, d + (z * Math.cos(turn) - x * Math.sin(turn)) * h); })), f.out);
  limb(f, [[u, y - 0.34 * h, d, 0.24 * h, 0.2 * h], [u, y - 0.1 * h, d + 0.02 * h, 0.17 * h, 0.17 * h], [u + 0.02 * h * Math.sin(turn), y + 0.12 * h, d + 0.05 * h, 0.17 * h, 0.17 * h]], 10);
  const c = Math.cos(turn) * h, k = Math.sin(turn) * h, at = (x: number, t: number, z: number, a: number, b: number): P5 => [u + x * c + z * k, y + t * h, d + z * c - x * k, a * h, b * h];
  for (const s of [-1, 1]) {
    limb(f, [at(s * 0.03, 1.0, 0.14, 0.05, 0.12), at(s * 0.14, 0.93, 0.27, 0.09, 0.12), at(s * 0.27, 0.78, 0.27, 0.095, 0.13), at(s * 0.36, 0.58, 0.18, 0.095, 0.16), at(s * 0.41, 0.36, 0.15, 0.1, 0.16), at(s * 0.4, 0.14, 0.17, 0.11, 0.15), at(s * 0.45, -0.06, 0.2, 0.125, 0.14), at(s * 0.5, -0.24, 0.24, 0.11, 0.12), at(s * 0.46, -0.44, 0.3, 0.085, 0.09), at(s * 0.5, -0.6, 0.3, 0.03, 0.03)], 6);
    limb(f, [at(s * 0.16, 1.0, 0.05, 0.1, 0.14), at(s * 0.33, 0.82, 0.05, 0.1, 0.2), at(s * 0.45, 0.55, 0, 0.09, 0.2), at(s * 0.49, 0.25, 0, 0.095, 0.2), at(s * 0.53, 0, 0.03, 0.12, 0.18), at(s * 0.6, -0.22, 0.05, 0.1, 0.14), at(s * 0.62, -0.36, 0.05, 0.03, 0.05)], 5);
  }
  limb(f, [at(0, 0.5, -0.05, 0.3, 0.2), at(0, 0.8, 0, 0.32, 0.26), at(0, 0.98, 0.02, 0.22, 0.2), at(0, 1.05, 0, 0.06, 0.08)], 10);
}

/** The shield in its frame: an even roll all round, a curl at each corner. */
function shield(f: Face, u: number, y: number, d: number) {
  const a = 0.58, b = 0.67;
  oval(f, u, y, a, b, [[1, d - 0.35], [1, d + 0.03], [0.93, d + 0.11], [0.83, d + 0.1], [0.78, d + 0.01]], 20); oval(f, u, y, a, b, [[0.78, d + 0.01], [0.42, d + 0.085], [0, d + 0.11]], 20);
  // at each corner the frame rolls up into a curl
  for (const s of [-1, 1]) for (const t of [-1, 1]) ring(f, u + s * 0.47, y + t * 0.52, d + 0.1, 0.155, 0.055);
}

/** The woman with the owl and the shield. */
export function wisdom(f: Face) {
  f.kit.material = 'stoneOld';
  cloak(f);
  head(f, 0.22, 15.34, GROUND + 0.16, 0.86, -0.12);
  // her right arm raised with the owl, the sleeve falling from it
  limb(f, [[-0.1, 15.06, 0.5, 0.06, 0.06], [-0.24, 14.99, 0.58, 0.15, 0.15], [-0.46, 14.84, 0.74, 0.19, 0.17], [-0.7, 14.66, 0.86, 0.17, 0.16], [-0.88, 14.72, 0.94, 0.125, 0.12], [-1.0, 14.87, 0.95, 0.085, 0.085]], 8);
  limb(f, [[-0.84, 14.72, 0.86, 0.15, 0.08], [-0.76, 14.5, 0.76, 0.2, 0.11], [-0.58, 14.2, 0.68, 0.2, 0.12], [-0.42, 13.9, 0.62, 0.15, 0.1], [-0.34, 13.66, 0.58, 0.06, 0.05]], 7);
  limb(f, [[-0.97, 14.83, 0.95, 0.07, 0.07], [-1.05, 14.93, 0.97, 0.1, 0.07], [-1.15, 14.96, 0.97, 0.06, 0.05]], 7);
  owl(f, -1.06, 15.02, 0.9, 0.84);
  // the other comes round the shield and holds its rim
  limb(f, [[0.62, 15.08, 0.48, 0.06, 0.06], [0.8, 14.98, 0.54, 0.15, 0.15], [1.04, 14.72, 0.66, 0.2, 0.17], [1.18, 14.36, 0.76, 0.18, 0.16], [1.14, 14.08, 0.86, 0.13, 0.12], [1.02, 13.98, 0.93, 0.08, 0.08]], 8);
  limb(f, [[1.06, 13.99, 0.92, 0.075, 0.07], [0.94, 13.98, 0.96, 0.1, 0.05], [0.82, 13.97, 0.95, 0.05, 0.03]], 7);
  shield(f, 0.34, 13.9, 0.8);
}

/** A bay leaf from its foot to its tip, folded along its rib. */
function blade(f: Face, [u, y, d]: P3, [a, b, c]: P3, w: number) {
  const l = Math.hypot(a - u, b - y), x = -(b - y) / l * w / 2, h = (a - u) / l * w / 2, at = (t: number, s: number, q: number) => f.at(u + (a - u) * t + x * s, y + (b - y) * t + h * s, d + (c - d) * t + q * w);
  for (const s of [-1, 1]) net(f, [[at(0, 0, 0), at(0, 0.12 * s, 0)], [at(0.3, 0, 0.3), at(0.28, 0.92 * s, 0)], [at(0.62, 0, 0.3), at(0.64, 0.82 * s, 0)], [at(1, 0, 0.06), at(1, 0, 0.06)]], f.out);
}

/** The group and the bowl from farther off: their masses alone. */
export function masses(f: Face) {
  f.kit.material = 'stoneOld';
  const rows = [[FLOOR, -1.5, 1.64, 0.3], [13.55, -0.98, 1.36, 0.5], [14.5, -0.5, 1.12, 0.5], [15.02, -0.36, 0.84, 0.42], [15.24, 0.06, 0.38, 0.34]] as const;
  net(f, rows.map(([y, a, b, d]) => [0, 0.3, 0.7, 1].map((t, i) => f.at(a + (b - a) * t, y, GROUND + (i % 3 ? d : 0)))), f.out);
  limb(f, [[0.24, 15.1, 0.5, 0.46, 0.2], [0.22, 15.7, 0.5, 0.42, 0.34], [0.22, 16.12, 0.5, 0.26, 0.2]], 5);
  limb(f, [[-0.2, 15.0, 0.58, 0.15, 0.15], [-0.7, 14.66, 0.86, 0.17, 0.16], [-1.02, 14.9, 0.95, 0.08, 0.08]], 3);
  limb(f, [[-1.06, 14.95, 0.9, 0.12, 0.1], [-1.06, 15.3, 0.92, 0.19, 0.16], [-1.06, 15.82, 0.91, 0.14, 0.12]], 5);
  limb(f, [[0.8, 14.98, 0.54, 0.15, 0.15], [1.18, 14.36, 0.76, 0.18, 0.16], [0.98, 13.98, 0.93, 0.08, 0.08]], 3);
  oval(f, 0.34, 13.9, 0.6, 0.68, [[1, 0.45], [1, 0.84], [0, 0.94]], 8);
  const D = FIELD; for (const s of [-1, 1]) for (const [u, y, a, b, w] of [[0.5, 18.14, 0.78, 19.1, 0.4], [0.7, 18.14, 1.26, 18.8, 0.44], [0.8, 18.14, 1.66, 18.34, 0.36]] as const) blade(f, [s * u, y, D + 0.02], [s * a, b, D + 0.06], w);
  limb(f, [[0, 18.06, D + 0.1, 0.2, 0.1], [0, 18.3, D + 0.15, 0.2, 0.18], [0, 18.62, D + 0.2, 0.46, 0.24], [0, 19.36, D + 0.16, 0.03, 0.03]], 6);
}

/** What fills the gable: a bowl on a foot with flames, two handles, a bough on each side. */
export function lamp(f: Face) {
  const { kit } = f, D = FIELD; kit.material = 'stoneOld';
  const half = (rows: readonly (readonly [r: number, y: number])[], n = 9) => net(f, rows.map(([r, y]) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI; return f.at(Math.cos(a) * r, y, D + Math.sin(a) * r * 0.95); })), f.out);
  half([[0.2, 18.04], [0.19, 18.1], [0.08, 18.19], [0.27, 18.32], [0.38, 18.5], [0.46, 18.58], [0.46, 18.66], [0.05, 18.68]]);
  for (const [u, h, lean, r] of [[0, 0.72, 0.03, 0.12], [-0.2, 0.56, -0.05, 0.1], [0.2, 0.52, 0.06, 0.1], [-0.35, 0.36, -0.07, 0.07], [0.35, 0.34, 0.07, 0.07]] as const)
    limb(f, [[u, 18.6, D + 0.2, r * 0.7, r * 0.7], [u - lean * 0.9, 18.64 + h * 0.3, D + 0.22, r, r], [u + lean * 0.6, 18.64 + h * 0.64, D + 0.2, r * 0.66, r * 0.6], [u - lean * 0.3, 18.64 + h, D + 0.16, 0.012, 0.012]], 5);
  for (const s of [-1, 1]) {
    limb(f, ([[0.3, 18.36, 0.12], [0.5, 18.3, 0.12], [0.6, 18.44, 0.12], [0.55, 18.6, 0.12], [0.63, 18.74, 0.12], [0.76, 18.76, 0.1], [0.8, 18.68, 0.09]] as const).map(([u, y, d]): P5 => [s * u, y, D + d, 0.042, 0.045]), 5);
    const stem = [[0.2, 18.16], [0.55, 18.14], [0.9, 18.2], [1.2, 18.3], [1.46, 18.34]] as const;
    limb(f, stem.map(([u, y]): P5 => [s * u, y, D + 0.05, 0.028, 0.03]), 4);
    limb(f, ([[0.6, 18.15], [0.8, 18.5], [0.58, 18.92]] as const).map(([u, y]): P5 => [s * u, y, D + 0.03, 0.022, 0.025]), 4);
    // the leaves stand up fan-wise in two rows, the highest by the bowl under the slope of the gable
    for (const [u, y, a, b, w, d] of [[0.56, 18.16, 0.72, 18.5, 0.19, 0.1], [0.66, 18.3, 0.9, 18.72, 0.2, 0.06], [0.84, 18.52, 0.7, 19.08, 0.2, 0.06], [0.84, 18.42, 0.96, 18.96, 0.2, 0.09], [0.86, 18.2, 1.12, 18.56, 0.2, 0.11], [1.0, 18.4, 1.18, 18.84, 0.2, 0.06], [1.14, 18.38, 1.4, 18.7, 0.19, 0.07], [1.2, 18.28, 1.5, 18.5, 0.18, 0.11], [1.34, 18.33, 1.68, 18.36, 0.17, 0.08], [1.14, 18.26, 1.46, 18.16, 0.16, 0.1], [0.84, 18.18, 1.16, 18.07, 0.16, 0.1], [0.56, 18.84, 0.5, 19.3, 0.17, 0.05], [0.7, 18.82, 0.66, 19.22, 0.17, 0.08]] as const) blade(f, [s * u, y, D + 0.03], [s * a, b, D + d], w);
  }
}

/** Garlands over a row of windows: hung from a bow above each, their ends down beside the last. */
export function garlands(f: Face, us: readonly number[], y: number, d: number) {
  const gap = us[1] - us[0], { kit } = f; kit.material = 'stoneOld';
  const hang = (a: number, b: number, ya: number, yb: number, sag: number) => { const n = 5, r = 0.075;
    net(f, Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = a + (b - a) * t, h = ya + (yb - ya) * t - sag * 4 * t * (1 - t), k = r * (0.62 + 0.5 * Math.sin(t * Math.PI)); return [-1, -0.45, 0.45, 1].map((q) => f.at(u, h + q * k, d + Math.sqrt(Math.max(0, 1 - q * q)) * k * 1.3 - 0.005)); }), f.out); };
  for (let i = 0; i + 1 < us.length; i++) hang(us[i] + 0.05, us[i + 1] - 0.05, y, y, 0.26);
  hang(us[0] - 0.05, us[0] - gap * 0.5, y, y - 0.16, 0.1); hang(us[us.length - 1] + 0.05, us[us.length - 1] + gap * 0.5, y, y - 0.16, 0.1);
  for (const u of us) {
    for (const s of [-1, 1]) { const p = f.at(u, y + 0.02, d + 0.09), a = f.at(u + s * 0.2, y + 0.17, d + 0.03), b = f.at(u + s * 0.25, y + 0.02, d + 0.05), c = f.at(u + s * 0.05, y - 0.42, d + 0.03), e = f.at(u + s * 0.13, y - 0.4, d + 0.01); kit.tri(p, a, b, f.out); kit.tri(p, c, e, f.out); }
    ball(f, f.at(u, y + 0.02, d + 0.06), 0.065, 5, 2);
  }
}

/** The head of a flat pier: a collar, three leaves and two curls under a slab. */
export function capital(f: Facade, u: number, half: number, y0: number, y1: number, d: number) {
  const h = y1 - y0; f.kit.material = 'stone';
  f.block(u - half - 0.03, u + half + 0.03, y0, y0 + 0.07, d - 0.1, d + 0.03); f.block(u - half - 0.07, u + half + 0.07, y1 - 0.09, y1, d - 0.1, d + 0.09);
  for (const s of [-1, 1]) { f.kit.quad(f.at(u + s * half, y0 + 0.07, d), f.at(u + s * half, y1 - 0.09, d + 0.05), f.at(u, y1 - 0.09, d + 0.05), f.at(u, y0 + 0.07, d), f.out); oval(f, u + s * (half - 0.05), y1 - 0.19, 0.1, 0.1, [[1, d], [0.9, d + 0.1], [0, d + 0.12]], 7); }
  for (const [x, t] of [[0, 0.72], [-0.17, 0.5], [0.17, 0.5]] as const) blade(f, [u + x, y0 + 0.06, d + 0.02], [u + x * 1.2, y0 + h * t + 0.06, d + 0.11], 0.19);
}

/** A bracket under the balcony: an S from the slab down to a small curl on the wall. */
export function bracket(f: Facade, u: number, w: number, y0: number, y1: number, d: number) {
  const { kit } = f, h = y1 - y0; kit.material = 'stone';
  const line = ([[1, 1], [0.87, 0.98], [0.72, 0.72], [0.55, 0.46], [0.36, 0.34], [0.15, 0.35], [0, 0.12]] as const).map(([t, q]): [number, number] => [y0 + h * t, d * q]);
  for (let i = 0; i + 1 < line.length; i++) {
    const [[a, p], [b, q]] = [line[i], line[i + 1]], out = f.out.clone().multiplyScalar(a - b); out.y = q - p;
    kit.quad(f.at(u - w / 2, a, p), f.at(u + w / 2, a, p), f.at(u + w / 2, b, q), f.at(u - w / 2, b, q), out);
    for (const s of [-1, 1]) kit.quad(f.at(u + s * w / 2, a, 0), f.at(u + s * w / 2, a, p), f.at(u + s * w / 2, b, q), f.at(u + s * w / 2, b, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  }
  leaf(f, [[u, y0 + h * 0.66, d * 0.66], [u, y0 + h * 0.45, d * 0.5], [u, y0 + h * 0.3, d * 0.42]], w * 0.9, 3);
}
