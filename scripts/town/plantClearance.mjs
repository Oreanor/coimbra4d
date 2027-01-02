import { monumentCourts } from './courts.mjs';
import { reservoirBank } from '../../lib/town/monuments/botanicReservoir.ts';
import { onLineBed } from '../../lib/town/monuments/mainLine.ts';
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

/** Buildings by whose name or kind plants do stand inside their outline: gardens, yards, terraces and the like. */
export const PLANTED = /garden|sereia|yard|university-ranges|romanForumYard|Fair|cloister|court|stadium|terrace|bounds|madeGround|rubble/i;
/** Whether something may grow inside the outline of a building. The line of the railway has no outline: only its bed is kept clear. */
export const planted = (m) => !!m.kind?.startsWith('mainLine') || PLANTED.test((m.kind ?? '') + (m.id ?? '') + (m.look?.pad === false ? JSON.stringify(m.look) : ''));

export const fileCoordinate = (v, per) => Math.fround(Math.round(v * per) / per);
// A narrow wall or a water channel can pass between sampling points.
// Test stems at the positions the renderer will decode from the file.
export function plantClearance(town, year) {
  const roads = piecesBy(
    town.streets.filter((way) => way.kind !== 'square'),
    (way) => roadRadius(way, year),
  );
  const segments = piecesBy(town.walls, (wall) => wall.thick / 2);
  // those that leave the land and its neighbours alone (look.open, look.clear) still have no reed and no tree in them, save trees on paved ground of their own
  const light = town.monuments.filter((m) => (m.look?.open || m.look?.clear === 0) && m.kind !== 'queensChannel' && !planted(m));
  // The palace plan encloses open university grounds. Its bounding box is not a roof.
  const closed = town.monuments.filter(
    (m) =>
      m.kind === 'queensChannel' ||
      (!m.look?.open && m.look?.clear !== 0 && (m.kind !== 'university' || m.outline)),
  );
  const placed = (list) => bySquares(
    list.map((m) => ({ m, ring: planOf(m), courts: monumentCourts(m) })),
    ({ ring }) => {
      const xs = ring.map((p) => p[0]),
        zs = ring.map((p) => p[1]);
      return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    },
  );
  const buildings = placed(closed), lightOnes = placed(light);
  // ground that a building draws itself, higher than the relief a stem would be rooted on
  const banks = town.monuments.filter((m) => m.kind === 'botanicReservoir').map((m) => ({ id: m.id, ring: reservoirBank }));
  return (x, z, height = 9) => {
    if (onLineBed(x, z, year)) return 'railway';
    for (const [a, b, width] of roads(x, z)) if (offLine(x, z, a, b) < width) return 'road';
    for (const [a, b, width] of segments(x, z)) if (offLine(x, z, a, b) < width) return 'wall';
    for (const { m, ring, courts } of buildings(x, z)) if (inside2(x, z, ring) && !courts.some((court) => inside2(x, z, court))) return m.id;
    for (const { m, ring, courts } of lightOnes(x, z)) if ((height < 3 || !m.paving) && inside2(x, z, ring) && !courts.some((court) => inside2(x, z, court))) return m.id;
    for (const { id, ring } of banks) if (inside2(x, z, ring)) return id;
    return null;
  };
}
