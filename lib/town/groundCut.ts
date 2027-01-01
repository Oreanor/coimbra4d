import type { P } from './city.ts';

// Where the hillside is not drawn. Inside the walls of a building a coarse triangle of the relief
// would stand through a floor or a stair. The ground shader (lib/looks/groundCuts.ts) and the tests
// read the same outlines.

/** Four corners of a convex outline, metres from the forum. The ground is left out inside it from `above` metres up, `from` a year `to` another (exclusive). */
export interface GroundCut { from: number; to: number; above: number; ring: readonly [P, P, P, P] }

/** The four edges as they are seen from the middle of the outline: inside is where a·x + b·z < 1 for each. */
export function cutEdges({ ring }: GroundCut) {
  const x = ring.reduce((sum, p) => sum + p[0], 0) / 4, z = ring.reduce((sum, p) => sum + p[1], 0) / 4;
  const edges = ring.map(([ax, az], i): P => {
    const [bx, bz] = ring[(i + 1) % 4], nx = bz - az, nz = ax - bx, d = nx * (ax - x) + nz * (az - z);
    return [nx / d, nz / d];
  });
  return { x, z, edges };
}

/** Whether the ground is left out at a place (metres from the forum) and height in a year. */
export function inCut(cut: GroundCut, east: number, south: number, y: number, year: number) {
  if (year < cut.from || year >= cut.to || y < cut.above) return false;
  const { x, z, edges } = cutEdges(cut);
  return edges.every(([a, b]) => a * (east - x) + b * (south - z) < 1);
}
