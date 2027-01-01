import { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../../src/world3d/landmarks/parts.ts';
import type { Ground, P, Street, Town } from './city.ts';
import { buildWay } from './ways.ts';

// How high the streets lie as they are DRAWN. A street is levelled across, eased along its length and laid as one with those it meets (ways.ts, junctions.ts): what lies on it, a bay for cars, a kerb, white
// paint, cannot know its height from the land alone, and sank into it by up to 0.3 m (ticket 1312). So the streets are drawn once more here and measured.

/** The streets of the town, for a building that lies on them; `ground`: the land, in the town's own metres. */
export type Laid = { streets: readonly Street[]; quarters?: Town['quarters']; ground: Ground };
/** The highest paving drawn at a place, in the town's own metres; null: no street is there. */
export type Surface = (x: number, z: number) => number | null;

const CELL = 3, ASIDE = 2, made = new WeakMap<readonly Street[], Map<string, { ground: Ground; top: Surface }>>();
/** `within`: the outline of what lies there, in the town's own metres: every street that comes to within a few metres of its box is taken. */
export function surfaceOf({ streets, quarters, ground }: Laid, within: readonly P[], detail: Detail, year: number): Surface {
  let mine = made.get(streets); if (!mine) made.set(streets, mine = new Map());
  const key = `${detail}/${year}/${within.join()}`, known = mine.get(key); if (known?.ground === ground) return known.top;
  const kit = new MeshKit(), cells = new Map<number, number[]>(), faces: number[] = [], bin = (i: number, j: number) => i * 65536 + j;
  const reach = (k: 0 | 1, side: 1 | -1) => side * Math.max(...within.map((p) => side * p[k])) + side * ASIDE, [x0, x1, z0, z1] = [reach(0, -1), reach(0, 1), reach(1, -1), reach(1, 1)];
  const comes = (way: Street) => way.line.some(([x, z], i) => { const [u, w] = way.line[i + 1] ?? [x, z], half = way.width / 2; return Math.max(x, u) + half > x0 && Math.min(x, u) - half < x1 && Math.max(z, w) + half > z0 && Math.min(z, w) - half < z1; });
  for (const way of streets) if (way.kind !== 'bridge' && way.kind !== 'steps' && comes(way)) buildWay(kit, way, ground, detail, year, streets, quarters);
  for (const list of kit.parts.values()) for (let t = 0; t + 17 < list.length; t += 18) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = [list[t], list[t + 1], list[t + 2], list[t + 6], list[t + 7], list[t + 8], list[t + 12], list[t + 13], list[t + 14]], area = (bx - ax) * (cz - az) - (cx - ax) * (bz - az);
    // (only what one can stand on: no upright side of a kerb)
    const nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay), nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(area) < 1e-6 || Math.hypot(nx, nz) > Math.abs(area)) continue;
    const at = faces.length; faces.push(ax, ay, az, bx, by, bz, cx, cy, cz, area);
    for (let i = Math.floor(Math.min(ax, bx, cx) / CELL); i <= Math.floor(Math.max(ax, bx, cx) / CELL); i++) for (let j = Math.floor(Math.min(az, bz, cz) / CELL); j <= Math.floor(Math.max(az, bz, cz) / CELL); j++) { const k = bin(i, j), those = cells.get(k); if (those) those.push(at); else cells.set(k, [at]); }
  }
  const top: Surface = (x, z) => {
    let high: number | null = null;
    for (const t of cells.get(bin(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []) {
      const ax = faces[t], az = faces[t + 2], area = faces[t + 9], v = ((x - ax) * (faces[t + 8] - az) - (faces[t + 6] - ax) * (z - az)) / area, w = ((faces[t + 3] - ax) * (z - az) - (x - ax) * (faces[t + 5] - az)) / area;
      if (v < -1e-4 || w < -1e-4 || v + w > 1.0001) continue;
      const y = faces[t + 1] + (faces[t + 4] - faces[t + 1]) * v + (faces[t + 7] - faces[t + 1]) * w; if (high === null || y > high) high = y;
    }
    return high;
  };
  mine.set(key, { ground, top }); return top;
}
