// The level of a sea. The map calls every water behind a coastline "ocean", and the oceans and the seas open to them
// lie at zero. A sea shut off from them has a level of its own, and it belongs to the whole sea: taken from the relief
// tile by tile it would come out different in neighbours (the data have the Caspian at -27 m by its shores and at
// -29 m in the middle), and out in the open there is no bank to take it from.

import { EARTH_RADIUS, latFromMercator } from '../mercator.ts';

/** Seas with a coastline on the map and no way to the ocean. `box` (west, south, east, north, degrees) holds the whole
 *  sea and no other: its sides run over land, so no two pieces of one water ever fall on different sides of it. */
const SHUT_SEAS: readonly { box: readonly [number, number, number, number]; level: number }[] = [
  // The Caspian with Kara-Bogaz-Gol. In the relief its flat coasts lie at -27 m: a metre over the water, as they should.
  { box: [46, 36, 56, 48], level: -28 },
];

/** The level (m) of the sea in a tile (`corner`: its north-west corner in Mercator metres). */
export function seaLevelAt(corner: readonly [number, number], span: number): number {
  const lng = (corner[0] + span / 2) / EARTH_RADIUS * 180 / Math.PI, lat = latFromMercator(corner[1] - span / 2);
  return SHUT_SEAS.find(({ box: [west, south, east, north] }) => lng > west && lng < east && lat > south && lat < north)?.level ?? 0;
}
