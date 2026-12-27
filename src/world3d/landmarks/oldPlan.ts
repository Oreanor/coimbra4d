import type { LandmarkSolid } from './registry.ts';

// Plain pieces for places as they were (the old Louvre, Windsor, St Mark's): the ground as a grid of
// heights, houses set along a street, the solids of walls that climb with the ground. No three.js here.

export type P = [number, number];
export type Ground = (x: number, z: number) => number;
/** A steady number from 0 to 1 for a seed. */
export const lot = (seed: number) => { const s = Math.sin(seed * 91.7 + 47.3) * 24634.6345; return s - Math.floor(s); };

/** The ground from a grid of heights `rows[z][x]`, `step` metres apart, straight between them and level beyond. */
export function groundOf(x0: number, z0: number, step: number, rows: readonly (readonly number[])[]): Ground {
  const nx = rows[0].length - 1, nz = rows.length - 1;
  return (x, z) => {
    const a = Math.min(nx - 1e-6, Math.max(0, (x - x0) / step)), b = Math.min(nz - 1e-6, Math.max(0, (z - z0) / step)), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j;
    return (rows[j][i] * (1 - u) + rows[j][i + 1] * u) * (1 - v) + (rows[j + 1][i] * (1 - u) + rows[j + 1][i + 1] * u) * v;
  };
}
export const box = (x0: number, z0: number, x1: number, z1: number): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const ringAt = (x: number, z: number, r: number, n: number, turn = 0): P[] => Array.from({ length: n }, (_, k) => { const a = turn + (k + 0.5) / n * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
/** The four corners of a stretch of wall `half` thick to either side. */
export function strip4(a: P, b: P, half: number): P[] {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * half, z = (b[0] - a[0]) / l * half;
  return [[a[0] - x, a[1] - z], [b[0] - x, b[1] - z], [b[0] + x, b[1] + z], [a[0] + x, a[1] + z]];
}
/** A line cut into stretches no longer than `long`. */
export function cut(line: readonly P[], long: number): [P, P][] {
  const out: [P, P][] = [];
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / long)), at = (t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let k = 0; k < n; k++) out.push([at(k / n), at((k + 1) / n)]);
  }
  return out;
}
/** Solids of a wall along a line that steps with the ground. */
export const wallSolids = (line: readonly P[], half: number, top: number, ground: Ground, long = 16, base = -3): LandmarkSolid[] => cut(line, long).map(([a, b]) => ({ rings: [strip4(a, b, half)], base, top, lift: ground((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }));

/** A gabled house: its middle, where its front looks (radians, 0 to +x), front and depth, eaves, ridge, which of the wall colours. */
export type House = { x: number; z: number; look: number; w: number; d: number; eaves: number; ridge: number; tint: number; lift: number };
/** Houses side by side along a street from p to q; their fronts stand on the line and look to its right (seen from p to q, with z to the south: `side` 1) or left. */
export function houseRow(p: P, q: P, side: 1 | -1, ground: Ground, seed: number, o: { wide?: number; deep?: number; eaves?: number; gaps?: number } = {}): House[] {
  const { wide = 7.4, deep = 11, eaves = 7.5, gaps = 0.12 } = o, l = Math.hypot(q[0] - p[0], q[1] - p[1]), ax = (q[0] - p[0]) / l, az = (q[1] - p[1]) / l, nx = -az * side, nz = ax * side, out: House[] = [];
  for (let t = 0, k = 0; k < 80; k++) {
    const w = wide * (0.8 + lot(seed + k) * 0.45), d = deep * (0.85 + lot(seed + k + 0.3) * 0.3);
    if (t + w > l) break;
    const x = p[0] + ax * (t + w / 2) - nx * d / 2, z = p[1] + az * (t + w / 2) - nz * d / 2;
    t += w + 0.05;
    if (lot(seed + k + 0.7) < gaps) continue;
    const e = eaves * (0.85 + lot(seed + k + 0.5) * 0.4);
    out.push({ x, z, look: Math.atan2(nz, nx), w, d, eaves: e, ridge: e + w * (0.62 + lot(seed + k + 0.9) * 0.16), tint: Math.floor(lot(seed + k + 0.1) * 4), lift: ground(x, z) });
  }
  return out;
}
export function houseRing(h: House, grow = 0): P[] {
  const c = Math.cos(h.look), s = Math.sin(h.look), a = h.d / 2 + grow, b = h.w / 2 + grow;
  return [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]): P => [h.x + u * c - v * s, h.z + u * s + v * c]);
}
export const houseSolids = (list: readonly House[]): LandmarkSolid[] => list.map((h) => ({ rings: [houseRing(h)], base: -3, top: (h.eaves + h.ridge) / 2, lift: h.lift }));
/** A tree: its place, the crown's radius, its height. */
export type Tree = readonly [x: number, z: number, r: number, h: number];
/** Solids of a timber gate tower (oldParts.timberGate). */
export function gateSolids(x: number, z: number, dx: number, dz: number, half: number, lift: number): LandmarkSolid[] {
  const l = Math.hypot(dx, dz), c = dx / l, s = dz / l, q = (w: number, along: number, across: number): P[] => [[-along, w - across], [along, w - across], [along, w + across], [-along, w + across]].map(([u, v]): P => [x + u * c - v * s, z + u * s + v * c]);
  return [{ rings: [q(-half - 0.55, 2.6, 0.55)], base: -3, top: 9, lift }, { rings: [q(half + 0.55, 2.6, 0.55)], base: -3, top: 9, lift }, { rings: [q(0, 3, half + 1.5)], base: 4.4, top: 9, lift }];
}
