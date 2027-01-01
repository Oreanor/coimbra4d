// Which wall of a house is its front, for the houses of data/front-walls.json (ticket 1271). The build takes the wall nearest to a street and draws it out to the
// street's edge (plots.mjs), so a street of another width or a lane beside the house gave it another front, and what lib/town draws on the old one was lost.
import { readFileSync } from 'node:fs';

let walls;
/** The first corner of the front in the ring of a house and how far it is drawn out of it, m (undefined: as plots.mjs finds). Null: not in the list, or its outline is another now. */
export function frontWall(seed, ring) {
  walls ??= JSON.parse(readFileSync(new URL('../../data/front-walls.json', import.meta.url), 'utf8')).houses;
  const at = walls[seed]; if (!at) return null;
  const first = ring.findIndex(([x, z]) => Math.hypot(x - at[0], z - at[1]) < 0.15);
  return first < 0 ? null : { first, out: at[2] };
}
