import * as THREE from 'three';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Ground, P } from './city.ts';

// Areas laid on the land in the cells of one grid, so that what lies on another area can be cut in the same cells and stays over it.

const UP = v3(0, 1, 0);
/**
 * Where a net with meshes of `c` metres must lie so that no ridge of the land comes through it: `low`: how near it may come.
 * `on`: where the net has ground at all; past the edge of a river wall the land falls away and says nothing about the net.
 */
export function bedOf(ground: Ground, up: number, c: number, low = up * 0.4, on?: (x: number, z: number) => boolean): Ground {
  return (x, z) => {
    const g = ground(x, z); let more = 0;
    for (const [a, b] of [[c, 0], [0, c], [c, c], [c, -c]]) for (const k of [-1, 1]) if (!on || on(x + a * k, z + b * k)) more = Math.max(more, (ground(x + a * k / 2, z + b * k / 2) - (g + ground(x + a * k, z + b * k)) / 2) * 1.5 - up + low);
    return g + up + more;
  };
}
/** How high the cells of `drape` can stand at a point: between their corners they are flat, over a hollow higher than `y` itself. */
export const drapedTop = (y: Ground, c: number): Ground => (x, z) => {
  const i = Math.floor(x / c) * c, j = Math.floor(z / c) * c, u = (x - i) / c, v = (z - j) / c, [p, q, r, s] = [y(i, j), y(i + c, j), y(i, j + c), y(i + c, j + c)];
  const one = u > v ? p + (q - p) * u + (s - q) * v : p + (r - p) * v + (s - r) * u, two = u + v < 1 ? p + (q - p) * u + (r - p) * v : s + (r - s) * (1 - u) + (q - s) * (1 - v);
  return Math.max(y(x, z), one, two);
};
/** What of a convex ring lies on one side of a line of the grid. */
export const cutBy = (ring: P[], axis: 0 | 1, at: number, keep: 1 | -1): P[] => ring.flatMap((p, i) => { const q = ring[(i + 1) % ring.length], a = (p[axis] - at) * keep, b = (q[axis] - at) * keep, out: P[] = a >= 0 ? [p] : []; if ((a > 0 && b < 0) || (a < 0 && b > 0)) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } return out; });
/** An area inside a ring, in the kit's material, at the height `y`; its cells are those of the town's grid, from which `x0`, `z0` is the origin of the ring's own frame. */
export function drape(kit: MeshKit, ring: readonly P[], y: Ground, c: number, x0 = 0, z0 = 0) {
  const up = ([x, z]: P) => v3(x, y(x, z), z), flat = ring.map((p) => new THREE.Vector2(...p));
  for (const face of THREE.ShapeUtils.triangulateShape(flat, [])) {
    const t = face.map((i) => ring[i]), a = Math.min(...t.map((p) => p[0])) + x0, b = Math.max(...t.map((p) => p[0])) + x0;
    for (let i = Math.floor(a / c); i * c < b; i++) {
      const column = cutBy(cutBy(t, 0, i * c - x0, 1), 0, (i + 1) * c - x0, -1);
      if (column.length < 3) continue;
      const m = Math.min(...column.map((p) => p[1])) + z0, n = Math.max(...column.map((p) => p[1])) + z0;
      for (let j = Math.floor(m / c); j * c < n; j++) { const cell = cutBy(cutBy(column, 1, j * c - z0, 1), 1, (j + 1) * c - z0, -1); if (cell.length > 2) kit.fan(cell.map(up), UP); }
    }
  }
}
