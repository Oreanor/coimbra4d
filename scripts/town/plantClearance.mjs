import { monumentCourts } from './courts.mjs';
import { roadway } from '../../lib/town/greens.ts';
import { bySquares, inside2, offLine, piecesBy, planOf } from './landIndex.mjs';

export function roadRadius(way, year, buffered = false) {
  const hasWalk =
    year >= 1850 &&
    way.width >= 6 &&
    (way.kind === 'street' || way.kind === 'road') &&
    !way.id.startsWith('metrobus-');
  return hasWalk ? roadway(way.width).half + (buffered ? 0.5 : 0) : way.width / 2 + (buffered ? 0.4 : 0);
}

export const fileCoordinate = (v, per) => Math.fround(Math.round(v * per) / per);
// A narrow wall or a water channel can pass between sampling points.
// Test stems at the positions the renderer will decode from the file.
export function plantClearance(town, year) {
  const roads = piecesBy(
    town.streets.filter((way) => way.kind !== 'square'),
    (way) => roadRadius(way, year),
  );
  const segments = piecesBy(town.walls, (wall) => wall.thick / 2);
  // The palace plan encloses open university grounds. Its bounding box is not a roof.
  const closed = town.monuments.filter(
    (m) =>
      m.kind === 'queensChannel' ||
      (!m.look?.open && m.look?.clear !== 0 && (m.kind !== 'university' || m.outline)),
  );
  const buildings = bySquares(
    closed.map((m) => ({ m, ring: planOf(m), courts: monumentCourts(m) })),
    ({ ring }) => {
      const xs = ring.map((p) => p[0]),
        zs = ring.map((p) => p[1]);
      return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    },
  );
  return (x, z) => {
    for (const [a, b, width] of roads(x, z)) if (offLine(x, z, a, b) < width) return 'road';
    for (const [a, b, width] of segments(x, z)) if (offLine(x, z, a, b) < width) return 'wall';
    for (const { m, ring, courts } of buildings(x, z)) if (inside2(x, z, ring) && !courts.some((court) => inside2(x, z, court))) return m.id;
    return null;
  };
}
