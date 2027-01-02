import type { House, P } from './city.ts';

// What was measured for one house is kept by its number, the count of its corners and its first corner. The build draws the front wall out to the edge of the street, so with every
// street that gets its measured width the first corner goes back or forth by up to 3 m, and roofs and dormers were lost by a tolerance of 0.06 or 0.2 m (ticket 1383).
type At = readonly [corners: number, x: number, z: number];
/** How far the front has moved since the house was measured, if it is the same wall: undefined for another wall or another outline. */
export function frontMoved(outline: House['outline'], at: At): P | undefined {
  if (!outline || outline.length !== at[0]) return;
  const [[x, z], [u, v]] = outline, dx = x - at[1], dz = z - at[2], l = Math.hypot(u - x, v - z) || 1;
  const far = Math.hypot(dx, dz), along = Math.abs(dx * (u - x) + dz * (v - z)) / l;
  return far < .2 || (far < 3.2 && along < .3) ? [dx, dz] : undefined;
}
/** The measured roof on the front where it is now: the slopes of a compound roof count from the first corner, the parts have outlines of their own. */
export function roofMoved<T extends NonNullable<House['lidar']>>(lidar: T, [dx, dz]: P): T {
  const c = lidar.compound;
  // (under .3 m the wall is only redrawn: the roof goes with it, or the storeys under it would lose their heights)
  if (!c?.slopes || Math.hypot(dx, dz) < .3) return lidar;
  return { ...lidar, compound: { ...c, slopes: c.slopes.map(([a, b, top]) => [a, b, top + a * dx + b * dz]) } } as T;
}
