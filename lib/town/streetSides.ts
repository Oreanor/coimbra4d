import { houseRing } from './footprint.ts';
import { boxOf, inRing } from '../../src/geometry/planar.ts';
import type { P, Street, Town } from './city.ts';
import { courseOf, roomOf } from './paving.ts';

// Where a house stands against a street. On a steep bank its walls hide the
// fill below a level carriageway. Without one the road leans with the
// hillside instead (streetGrade.ts).

/** m between the places looked at along a street */
export const SIDE_STEP = 2;
/** how far from the edge of the paving a house still closes it off, m, and how long a gap in a row counts as part of it, places */
const REACH = [0.4, 1.4, 2.4], GAP = 3;
const CELL = 24;

type Foot = { ring: P[]; x0: number; x1: number; z0: number; z1: number };
type Standing = Pick<Town, 'houses' | 'monuments'>;
/** Whether a house or a building stands at a place. */
function standing({ houses, monuments }: Standing) {
  const cells = new Map<number, Foot[]>(), key = (i: number, j: number) => i * 65536 + j;
  const add = (ring: P[]) => {
    const [x0, z0, x1, z1] = boxOf(ring);
    const foot = { ring, x0, z0, x1, z1 };
    for (let i = Math.floor(foot.x0 / CELL); i <= foot.x1 / CELL; i++)
      for (let j = Math.floor(foot.z0 / CELL); j <= foot.z1 / CELL; j++) {
        const list = cells.get(key(i, j));
        if (list) list.push(foot); else cells.set(key(i, j), [foot]);
      }
  };
  for (const h of houses) add(h.outline ?? houseRing(h));
  for (const m of monuments) add(m.outline ?? houseRing({ at: m.at, turn: m.turn, w: m.size[0], d: m.size[1] }));
  return (x: number, z: number) => {
    for (const f of cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? [])
      if (x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1 && inRing(x, z, f.ring)) return true;
    return false;
  };
}

function sidesOf(way: Street, taken: (x: number, z: number) => boolean) {
  const path = courseOf(way), room = roomOf(way), n = Math.max(1, Math.ceil(path.length / SIDE_STEP));
  const places = Array.from({ length: n + 1 }, (_, i) => {
    const s = path.length * i / n;
    return { p: path.spot(s), r: room?.(s) ?? { mid: 0, share: 1 } };
  });
  const sides = [-1, 1].map(k => {
    const row = places.map(({ p, r }) => {
      const edge = r.mid + k * r.share * way.width / 2;
      return REACH.some(by => taken(p.x + p.nx * (edge + k * by), p.z + p.nz * (edge + k * by)));
    });
    for (let i = 0, last = -Infinity; i <= n; i++) if (row[i]) {
      if (i - last <= GAP + 1) row.fill(true, last, i);
      last = i;
    }
    return row;
  });
  return sides[0].map((left, i) => +left + 2 * +sides[1][i]).join('');
}

/** Gives every street its `built`: a digit each SIDE_STEP m, 1 a house on the left (u < 0), 2 on the right, 3 on both.
 * Worked out when first asked for: a page only grades the streets it comes to. */
export function markSides(streets: readonly Street[], town: Standing) {
  let taken: ReturnType<typeof standing> | undefined;
  for (const way of streets) {
    if (!['road', 'street', 'lane'].includes(way.kind) || way.line.length < 2) continue;
    Object.defineProperty(way, 'built', { configurable: true, enumerable: true, get() {
      const built = sidesOf(way, taken ??= standing(town));
      Object.defineProperty(way, 'built', { configurable: true, enumerable: true, writable: true, value: built });
      return built;
    } });
  }
}
