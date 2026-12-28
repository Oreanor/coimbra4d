import { jet } from '../flow.ts';
import { facade, rect, swept, turned, UP, v3 } from './medievalKit.ts';
import { flat } from './medievalParts.ts';
import { footOf } from './modernParts.ts';
import type { Builder } from '../build.ts';

// The fountain of Santana, on the road before the terrace of the convent: a square body of masonry with swelling sides, a hollow neck and a stone cap with a pot on it.
//   KNOWN: its form and every part of its front, off the print of 1839 after George Vivian (sites/coimbra-timeline/images/books/c1839-vivian-sao-bento-aqueduct-botanical-garden-books-1.jpg);
//   that it was square, stood along the terrace and close to it: the plans of 1873-74 and 1906 (coimbra-304, portugal-1018), some 2 m sure.
//   RESTORED: its measures, by the people beside it in the print, good to about 15 %; which way the front looks, from where the artist stood (found by the garden's gate,
//   São Bento, the observatory and Santa Clara: some 108 degrees from it), so the face to the east.
//   Built in 1790 in the Botanic Garden, moved here between 1807 and 1814, moved again in 1926: Loureiro, Toponímia de Coimbra, I, pp. 43-44.
//   GUESSED: the two sides the print does not show are like those it does.

/** Out from the plinth's face and up, m: the plinth, the swelling, the slab, the neck, the roll, the hollow, the edge of the cap. */
const BODY: readonly [number, number][] = [[0, 1.5], [-0.07, 1.54], [0.03, 1.72], [0.1, 2.02], [0.07, 2.36], [-0.08, 2.64], [-0.34, 2.79], [-0.42, 2.8]];
const NECK: readonly [number, number][] = [[-0.52, 3.08], [-0.86, 3.3], [-1.1, 3.62], [-1.27, 4.05], [-1.36, 4.5], [-1.36, 4.86]];
const HEAD: readonly [number, number][] = [[-1.4, 4.84], [-1.24, 4.86], [-1.24, 4.98], [-1.04, 5.06], [-0.98, 5.2], [-1.04, 5.36], [-1.22, 5.42], [-1.24, 5.58], [-1.12, 5.76], [-0.94, 5.82], [-0.94, 5.9]];
const few = (p: readonly [number, number][], detail: number) => detail === 0 ? [...p] : p.filter((_, i) => i === 0 || i === p.length - 1 || (detail === 1 && i % 2 === 0) || (detail === 2 && i === p.length >> 1));

/** roadFountain. size: the plinth across and deep, up to the top of the pot; its front, with the door and the two spouts, is on the line of `at`, the tank before it. */
const roadFountain: Builder = (kit, it, ground, detail) => {
  const [w, d] = it.size, W = w / 2, plan = rect(-W, -d, W, 0), foot = footOf(ground, [-W, -d, W, 1.3]), f = facade(kit, 0, 0, 0, 1), mid = -d / 2;
  kit.material = 'limeOld';
  swept(kit, plan, [[0, foot], [0, 1.5]], false); swept(kit, plan, few(BODY, detail)); swept(kit, plan, few(NECK, detail), false);
  kit.material = 'stoneOld'; swept(kit, plan, [[-0.42, 2.79], [-0.42, 3.08], [-0.54, 3.08]]); swept(kit, plan, few(HEAD, detail), false);
  // the cap: four slopes up to the foot of the pot
  swept(kit, plan, [[-0.94, 5.9], [-W + 0.2, 6.56]]);
  if (detail < 2) {
    kit.box(0, mid, 6.5, 6.72, 0.27, 0.27); kit.box(0, mid, 6.72, 6.95, 0.18, 0.18);
    kit.material = 'stoneDark';
    turned(kit, 0, mid, [[0.13, 6.95], [0.07, 7.03], [0.2, 7.2], [0.26, 7.36], [0.23, 7.56], [0.12, 7.68], [0.13, 7.75]], detail ? 5 : 10);
    // an aloe in the pot, as in 1839
    kit.material = 'hedge'; const n = detail ? 7 : 15;
    for (let k = 0; k < n; k++) {
      const a = k * 2.4, out = 0.2 + 0.42 * (k / n), up = 1 - 0.75 * (k / n), c = Math.cos(a), s = Math.sin(a), p = (r: number, y: number, side: number) => v3(c * r - s * side, 7.72 + y, mid + s * r + c * side);
      const [q0, q1, r0, r1, tip] = [p(0.05, 0, -0.05), p(0.05, 0, 0.05), p(out * 0.7, up * 0.6, -0.055), p(out * 0.7, up * 0.6, 0.055), p(out * 1.25, up * 0.92, 0)];
      for (const y of [UP, v3(0, -1, 0)]) { kit.quad(q0, q1, r1, r0, y); kit.tri(r0, r1, tip, y); }
    }
    // the little door to the water's chamber in its stone frame, the slab under it
    kit.material = 'stone'; for (const s of [-1, 1]) f.block(s * 0.36 - 0.11, s * 0.36 + 0.11, 1.5, 2.62, -0.2, 0.13); f.block(-0.47, 0.47, 2.48, 2.66, -0.2, 0.13); f.block(-0.78, 0.78, 1.16, 1.5, 0, 0.04);
    kit.material = 'timber'; f.block(-0.26, 0.26, 1.5, 2.48, -0.2, 0.1);
    // two spouts, each out of a shell
    for (const s of [-1, 1]) {
      kit.material = 'stoneDark'; for (const e of [-1, 1]) kit.tri(v3(s * 1.05, 1.08, 0.03), v3(s * 1.05 + e * 0.17, 1.38, 0.05), v3(s * 1.05 + e * 0.02, 1.3, 0.12), v3(0, 0, 1));
      kit.material = 'iron'; if (!detail) { kit.beam(v3(s * 1.05, 1.12, 0), v3(s * 1.05, 1.08, 0.3), 0.05, 0.05, UP, [true, true]); jet(kit, v3(s * 1.05, 1.08, 0.3), v3(s * 1.05, 0.44, 0.49), 0.33); }
    }
  }
  // the long stone tank before it
  const T = W + 0.02, out = 1.3, high = 0.56, t = 0.2;
  kit.material = 'stone';
  kit.box(0, out - t / 2, foot, high, T, t / 2); for (const s of [-1, 1]) kit.box(s * (T - t / 2), (out - t) / 2, foot, high, t / 2, (out - t) / 2);
  kit.material = 'water'; flat(kit, [-T + t, 0, T - t, out - t], high - 0.12);
  // seven stumps in a half ring keep the carts off
  if (detail < 2) for (let k = 0; k < 7; k++) {
    const a = (-81 + 27 * k) * Math.PI / 180, x = Math.sin(a) * 3.6, z = 0.7 + Math.cos(a) * 2.9, y = ground(x, z); kit.material = 'stoneOld';
    turned(kit, x, z, detail ? [[0.31, y - 0.4], [0.21, y + 0.62], [0, y + 0.74]] : [[0.31, y - 0.4], [0.29, y + 0.05], [0.22, y + 0.56], [0.17, y + 0.6], [0.15, y + 0.68], [0, y + 0.74]], detail ? 5 : 9);
  }
};

export const SANTANA_KINDS: Record<string, Builder> = { roadFountain };
