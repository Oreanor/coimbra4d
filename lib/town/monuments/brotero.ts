import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import { mould } from './bronze.ts';
import { brotero } from './broteroCast.ts';
import { bar, inscription, type Place } from './stoneRelief.ts';

// The monument to Brotero by Soares dos Reis, 1887, in metres from the grass. Sizes off the photographs of 1902 and 1931 and a colour one,
// solved together; the scale by the plaster in Porto and the laser survey of 2024. See dossiers/brotero-henriques.md.
/** The top of the plate he sits on, and of the slab everything stands on. */
export const BROTERO = { top: 2.268, slab: 0.15, half: 1.8, tall: 3.72 } as const;
/** Half the width of the square pedestal at each height. */
const SHAFT: [number, number][] = [
  [1, BROTERO.slab], [1, 0.48], [0.979, 0.487], [0.979, 0.519], [0.65, 0.561], [0.65, 0.735], [0.658, 0.744], [0.658, 0.764], [0.632, 0.778], [0.614, 0.784], [0.606, 0.8], [0.57, 0.846], [0.546, 0.9], [0.542, 0.912], [0.53, 0.916], [0.53, 0.934], [0.523, 0.939],
  [0.497, 1.638], [0.507, 1.642], [0.505, 1.793], [0.52, 1.8], [0.528, 1.826], [0.53, 1.838], [0.53, 1.91], [0.586, 1.914], [0.592, 1.932], [0.604, 1.938], [0.606, 1.984], [0.63, 2.0], [0.644, 2.012], [0.644, 2.027],
  [0.59, 2.046], [0.53, 2.084], [0.486, 2.132], [0.468, 2.166], [0.453, 2.166], [0.453, BROTERO.top], [0, BROTERO.top]];
const FAR: [number, number][] = [[1, BROTERO.slab], [1, 0.519], [0.65, 0.561], [0.65, 0.764], [0.523, 0.939], [0.5, 1.793], [0.53, 1.91], [0.644, 2.012], [0.644, 2.027], [0.486, 2.132], [0.453, 2.166], [0.453, BROTERO.top], [0, BROTERO.top]];
const square = (kit: MeshKit, z: number, line: [number, number][]) => turned(kit, 0, z, line.map(([r, y]) => [r * Math.SQRT2, y]), 4, Math.PI / 4);
/** Feet of the letters that the other inscriptions do without. */
const FEET: Record<string, [number, number][]> = { B: [[0, 0], [0, 6]], R: [[0, 0], [0, 6], [4, 6]], T: [[2, 6]], E: [[0, 0], [0, 6]], 1: [[2, 6]] };

const near = Object.entries(brotero).filter(([name]) => name !== 'far' && name !== 'mass').map(([, part]) => part);
const made: Partial<Record<Detail, ReturnType<typeof mould>[]>> = {};

export function broteroMonument(kit: MeshKit, z: number, detail: Detail) {
  kit.material = 'stone';
  square(kit, z, [[BROTERO.half, -0.6], [BROTERO.half, BROTERO.slab], [0, BROTERO.slab]]);
  kit.material = 'marble';
  square(kit, z, detail ? FAR : SHAFT);
  for (const { vertices, indices } of made[detail] ??= (detail === 0 ? near : [detail === 1 ? brotero.far : brotero.mass]).map(mould)) kit.smoothSurface(vertices.map((v) => v3(v.x, BROTERO.top + v.y, z + v.z)), indices);
  if (detail) return;
  for (let side = 0; side < 4; side++) {
    const [c, s] = [[1, 0], [0, 1], [-1, 0], [0, -1]][side];
    /** u along the side, h up, d out of the shaft, which leans */
    const face = (w: (h: number) => number): Place => (u, h, d) => { const r = w(h) + d; return v3(s * r + c * u, h, z + c * r - s * u); };
    const die = face((h) => 0.523 - 0.026 * (h - 0.939) / 0.699), frieze = face(() => 0.506), ovolo = face((h) => 0.606 - 0.06 * Math.max(0, (h - 0.8) / 0.1) ** 0.72);
    for (const u of [-0.29, 0, 0.29]) { // a ring round a boss
      const ring = (r: number) => Array.from({ length: 15 }, (_, k): [number, number, number] => { const a = k / 14 * 2 * Math.PI; return [u + Math.cos(a) * r, 1.716 + Math.sin(a) * r, 0.0045]; });
      bar(kit, frieze, ring(0.041), 0, 0.012); bar(kit, frieze, ring(0.03), 0, 0.009);
      const o = Array.from({ length: 10 }, (_, k) => { const a = k / 10 * 2 * Math.PI; return [Math.cos(a) * 0.019, Math.sin(a) * 0.019]; }), top = frieze(u, 1.716, 0.02), out = frieze(0, 0, 1).sub(frieze(0, 0, 0));
      o.forEach(([a, b], k) => { const [e, f] = o[(k + 1) % 10]; kit.tri(frieze(u + a, 1.716 + b, 0), frieze(u + e, 1.716 + f, 0), top, out); });
    }
    const block = face(() => 0.53), n = 26, step = 1.1 / n, out = block(0, 0, 1).sub(block(0, 0, 0)), along = block(1, 0, 0).sub(block(0, 0, 0)), down = v3(0, -1, 0);
    for (let i = 0; i < n; i++) { // dentils
      const a = -0.55 + (i + 0.2) * step, b = a + step * 0.6, p = (u: number, h: number, d: number) => block(u, h, d);
      kit.quad(p(a, 1.846, 0.032), p(b, 1.846, 0.032), p(b, 1.912, 0.032), p(a, 1.912, 0.032), out); kit.quad(p(a, 1.846, 0), p(b, 1.846, 0), p(b, 1.846, 0.032), p(a, 1.846, 0.032), down);
      kit.quad(p(a, 1.846, 0), p(a, 1.846, 0.032), p(a, 1.912, 0.032), p(a, 1.912, 0), along.clone().negate()); kit.quad(p(b, 1.846, 0), p(b, 1.846, 0.032), p(b, 1.912, 0.032), p(b, 1.912, 0), along);
    }
    const leaves = 11, wide = 1.14 / leaves;
    for (let i = 0; i < leaves; i++) { // a row of leaves, each an open loop round a tongue
      const u = -0.57 + (i + 0.5) * wide, w = wide * 0.36;
      bar(kit, ovolo, [[-1, 0.896, 0.004], [-1, 0.86, 0.006], [-0.8, 0.828, 0.007], [-0.35, 0.81, 0.007], [0, 0.802, 0.006], [0.35, 0.81, 0.007], [0.8, 0.828, 0.007], [1, 0.86, 0.006], [1, 0.896, 0.004]].map(([a, h, r]) => [u + a * w, h, r] as [number, number, number]), 0, 0.02);
      bar(kit, ovolo, [[u, 0.894, 0.006], [u, 0.862, 0.009], [u, 0.828, 0.003]], 0, 0.014);
      if (i) bar(kit, ovolo, [[u - wide / 2, 0.87, 0.002], [u - wide / 2, 0.806, 0.007]], 0, 0.014);
    }
    if (side) continue;
    kit.material = 'iron';
    for (const [line, top] of [['A', 1.6], ['BROTERO', 1.396], ['1887', 1.074]] as const) inscription(kit, die, line, top, 0.004, 0.0118, 0.0165, 0.0085, 0.017, 2.1, FEET);
    kit.material = 'marble';
  }
}
