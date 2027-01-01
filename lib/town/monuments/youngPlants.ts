import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Detail } from '../build.ts';
import { v3, type MeshKit } from './modernParts.ts';

// Plants too small for the town's own trees (lib/plantShapes.ts), which are drawn full grown and only made smaller: thin trees of a few years, shrubs, little conifers, as they stood in beds just laid out.

/** A thin young tree: how tall, where its leaves begin, how wide they reach. */
export function sapling(kit: MeshKit, x: number, y: number, z: number, tall: number, from: number, wide: number, detail: Detail) {
  const n = detail ? 4 : 6, r = tall > 2.2 ? 0.045 : 0.022, h = tall - from;
  kit.material = 'timber'; turned(kit, x, z, [[r, y - 0.3], [r * 0.6, y + tall * 0.92]], detail ? 3 : 5);
  const tuft = (u: number, v: number, at: number, r: number, turn: number) => turned(kit, u, v, [[0, at - r * 1.1], [r, at - r * 0.15], [r * 0.6, at + r * 0.75], [0, at + r * 1.3]], n, turn);
  if (detail) { kit.material = 'leaf'; tuft(x, z, y + from + h * 0.45, wide * 0.8, x); return; }
  // a few boughs that go up steeply, each with a tuft of leaves at its end, and the leader: one sees through between them
  const boughs = tall > 2.2 ? 7 : 4;
  for (let i = 0; i < boughs; i++) {
    const a = i * 2.4 + x, t = i / (boughs - 1), low = y + from + h * 0.62 * t, r = wide * (0.72 - 0.34 * t), up = low + h * 0.24, [u, w] = [x + Math.cos(a) * r, z + Math.sin(a) * r];
    kit.material = 'timber'; kit.beam(v3(x, low - h * 0.04, z), v3(u, up, w), 0.018, 0.018, v3(Math.sin(a), 0, -Math.cos(a)));
    kit.material = 'leaf'; tuft(u, w, up, wide * (0.42 - 0.1 * t), a);
  }
  tuft(x, z, y + tall - wide * 0.4, wide * 0.3, x);
}

/** A low round shrub, `r` wide to each side and as high as `tall`. */
export function shrub(kit: MeshKit, x: number, y: number, z: number, tall: number, r: number, detail: Detail) {
  kit.material = 'hedge'; turned(kit, x, z, detail ? [[r, y - 0.1], [0, y + tall]] : [[r * 0.75, y - 0.1], [r, y + 0.35 * tall], [r * 0.7, y + 0.8 * tall], [0, y + tall]], detail ? 4 : 6, x + z);
}

/** A little conifer: three skirts, one over another. */
export function conifer(kit: MeshKit, x: number, y: number, z: number, tall: number, detail: Detail) {
  const r = tall * 0.34; kit.material = 'hedge';
  if (detail) { turned(kit, x, z, [[r, y], [0, y + tall]], 4, x); return; }
  for (const [a, b, k] of [[0, 0.5, 1], [0.28, 0.78, 0.75], [0.58, 1, 0.48]]) turned(kit, x, z, [[r * k * 0.6, y + tall * a - (a ? 0 : 0.05)], [r * k, y + tall * (a + 0.08)], [0, y + tall * b]], 7, a * 3 + x);
}
