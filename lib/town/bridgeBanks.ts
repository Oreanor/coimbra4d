import type { Ground } from './city.ts';
import type { Path } from './walls.ts';

type Deck = (s: number, u?: number) => number;
export const BANK_RUN = 5;
const ROAD_SURFACE = 0.02;
const CART_GRADE = 0.1;
const BANK_GRADE = 0.13;

// Continue a steep bank back over the raised end of a small bridge.
// Keep the original bed and arch heights wherever they already clear the slope.
export function fitBrookBanks(path: Path, ground: Ground, deck: Deck) {
  const required = (s: number, sign: number) => {
    const p = path.spot(s),
      run = sign * BANK_RUN;
    const shore = ground(p.x + run * p.tx, p.z + run * p.tz);
    return shore - BANK_RUN * BANK_GRADE - ROAD_SURFACE;
  };
  const start = required(0, -1),
    end = required(path.length, 1);
  if (start <= deck(0) && end <= deck(path.length)) return { path, deck };
  const fitted: Deck = (s) => Math.max(deck(s), start - s * CART_GRADE, end - (path.length - s) * CART_GRADE);
  // Carry each break of grade into the mesh. Otherwise a single long
  // triangle spans the join above the surface used by the walker.
  const joins: number[] = [];
  function join(height: number, station: (distance: number) => number) {
    if (height <= deck(station(0))) return;
    let lo = 0,
      hi = path.length;
    while (hi - lo > 0.001) {
      const mid = (lo + hi) / 2;
      if (height - mid * CART_GRADE > deck(station(mid))) lo = mid;
      else hi = mid;
    }
    joins.push(station(hi));
  }
  join(start, (d) => d);
  join(end, (d) => path.length - d);
  const cuts: Path['cuts'] = (a, b, step) => {
    const stations = path.cuts(a, b, step);
    for (const s of joins) {
      if (s > a && s < b && stations.every((t) => Math.abs(t - s) > 0.01)) stations.push(s);
    }
    return stations.sort((x, y) => x - y);
  };
  return { path: { ...path, cuts }, deck: fitted };
}

// Meet the bank at the crown and each edge. A single high shoulder must
// not lift the entire carriageway clear of a side street.
export function bankRise(
  path: Path,
  ground: Ground,
  level: number,
  run: number,
  half: number,
  banked: boolean,
) {
  const p = path.spot(0);
  const height = (u: number) =>
    Math.min(run * CART_GRADE, Math.max(0, ground(p.x + u * p.nx, p.z + u * p.nz) + 0.06 - level));
  const centre = height(0);
  if (!banked) {
    const flat = Math.max(centre, height(-half), height(half), height(-half / 2), height(half / 2));
    return flat ? () => flat : null;
  }
  // A straight strip between crown and rim must also clear the bank halfway out.
  const side = (u: number) => Math.min(run * CART_GRADE, Math.max(height(u), 2 * height(u / 2) - centre));
  const left = side(-half),
    right = side(half);
  if (!left && !centre && !right) return null;
  return (u: number) => centre + ((u < 0 ? left : right) - centre) * Math.min(1, Math.abs(u) / half);
}
