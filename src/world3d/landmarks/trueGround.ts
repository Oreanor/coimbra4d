// True ground where the height data were taken from above, roofs and all (docs/landmarks/HOWTO.md, "False hills").
// Heights are metres above the sea in the data's own terms, read where streets and squares show between the roofs
// (scripts/landmark-level.mjs, scripts/landmark-relief.mjs). Round every ring the ground runs over to the data's own
// within `blend` metres. Models whose parts were seated by hand on the raw relief (kit.lift) are not listed.

import { PETERHOF_GROUND } from './peterhofGroundPlan.ts';
import { HILL_RINGS } from './peresvetPlan.ts';

export type Corner = readonly [x: number, z: number, height: number];
/** `apart`: rings side by side at different heights (a terrace, its slope, the park below), none drawn towards its neighbour's edge. */
export type TrueGround = { rings: readonly (readonly Corner[])[]; blend: number; apart?: boolean };

const flat = (x0: number, z0: number, x1: number, z1: number, height: number): Corner[] => [[x0, z0, height], [x1, z0, height], [x1, z1, height], [x0, z1, height]];
/** A strip along the z axis, `half` metres to either side, of one height across: its profile. */
const across = (half: number, ...line: [z: number, height: number][]): Corner[] => [...line.map(([z, h]): Corner => [-half, z, h]), ...line.reverse().map(([z, h]): Corner => [half, z, h])];
const over = (blend: number, ...rings: Corner[][]): TrueGround => ({ rings, blend });

/** By landmark, in its own frame. */
export const TRUE_GROUND: Readonly<Record<string, TrueGround>> = {
  // the island: roofs west of the parvis, the river's own level south and east
  notre_dame: over(35, [[-40, -80, 35], [13, -80, 34.5], [58, -80, 33.5], [58, 80, 33.5], [13, 80, 34.5], [-40, 80, 35]]),
  reims_cathedral: over(40, [[-43, -86, 90.5], [0, -86, 89.8], [43, -86, 89.4], [43, 87, 88.6], [0, 87, 88.4], [-43, 87, 88.8]]),
  // the river terrace; the garden lies a little higher
  taj_mahal: over(35, [[-163, -62, 160.5], [163, -62, 160.5], [163, 68, 162], [-163, 68, 162]]),
  colosseum: over(50, [[-104, -84, 32], [107, -84, 29.5], [107, 81, 31.5], [-104, 81, 33]]),
  // a hill that climbs six metres from the north gate to the south-west: the arena was cut into it
  arles_amphitheatre: over(46, Array.from({ length: 16 }, (_, i): Corner => [93 * Math.cos(i / 8 * Math.PI), 78 * Math.sin(i / 8 * Math.PI), 20.2])),
  cdg_t1: over(40, flat(-104, -104, 104, 104, 108.6)),
  denver_airport: over(50, [[-98, -219, 1638], [98, -219, 1638], [98, 197, 1633.8], [-98, 197, 1633.8]]),
  madrid_t4: over(60, flat(-152, -197, 174, 205, 618)),
  antwerp_central: over(40, flat(-51, -229, 53, 47, 12.6)),
  // the tents' own tops, over an airfield level as a table
  jeddah_hajj: over(60, flat(-166, -372, 166, 372, 8)),
  jeddah_hajj_east: over(60, flat(-166, -372, 166, 372, 7.5)),
  // level with Red Square; the Kremlin's wall, seated on the raw relief, begins 20 m to the west
  historical_museum: over(18, [[-30, -64, 149.7], [30, -64, 149.9], [30, 63, 150], [-30, 63, 150]]),
  jewel_changi: over(30, flat(-105, -78, 105, 78, 14)),
  // the hill falls from the street behind the round church to the one in the east; the forecourt lies level (the church sits by its door: `seat`)
  holy_sepulchre: over(40, [[-50, -54, 772], [-12, -54, 768], [-12, 86, 767.5], [-50, 86, 771.5]], [[-12, -54, 768], [34, -54, 766.8], [34, 86, 766.6], [-12, 86, 767.5]],
    [[34, -54, 766.8], [72, -54, 763.5], [72, 86, 761.5], [34, 86, 766.6]]),
  // the square round the white tower, the flight and the rider's terrace on one even slope of the data
  peresvet_stele: over(20, ...HILL_RINGS),
  // Peterhof: the terrace, its slope and the park by the sea, all under trees in the data
  peterhof_palace: PETERHOF_GROUND,
  // the slope of Mount Carmel, level across the axis: the terraces above the shrine, its court, the terraces below
  bahai_gardens: over(70,
    across(78, [-405, 263.5], [-360, 247], [-320, 230], [-280, 213], [-240, 196.5], [-200, 180], [-160, 162.5], [-126, 146], [-114, 136.8]),
    across(78, [-114, 136.8], [-80, 136.2], [28, 136.2]),
    across(78, [28, 136.2], [46, 131], [64, 123.5], [100, 109], [130, 98.5], [162, 87.5], [200, 77.5], [240, 66], [276, 54.5], [298, 45.5], [345, 43.5])),
};

/** Flat old towns that the data show as one hill of roofs, courts and all: their middle, and the true ground round it east and south of there.
 *  `quay`: how far the water lies under the streets; the level sheet has no banks left to read it from. */
export const TRUE_TOWNS: readonly { anchor: [number, number]; ground: TrueGround; quay?: number }[] = [
  town([30.3166, 59.939], 300, [ // St Petersburg between the Nevkas and the Obvodny
    [30.284, 59.964, 12], [30.298, 59.973, 16], [30.33, 59.973, 16], [30.345, 59.958, 16], [30.384, 59.951, 16], [30.388, 59.93, 17],
    [30.376, 59.916, 17.5], [30.345, 59.909, 18], [30.303, 59.909, 17.5], [30.284, 59.92, 12], [30.262, 59.93, 9.5], [30.258, 59.945, 9.5]], 2.3),
  town([12.336, 45.436], 60, [ // Venice: a metre and a half over the lagoon, not twelve
    [12.302, 45.439, 1.5], [12.317, 45.4475, 1.5], [12.334, 45.4485, 1.5], [12.35, 45.4425, 1.5], [12.364, 45.4395, 1.5], [12.37, 45.43, 1.5],
    [12.365, 45.4235, 1.5], [12.345, 45.4265, 1.5], [12.329, 45.4215, 1.5], [12.311, 45.4265, 1.5], [12.302, 45.432, 1.5]], 1.2),
  town([9.1919, 45.4641], 200, [ // Milan round the Duomo
    [9.183, 45.4695, 126], [9.1905, 45.47, 127.5], [9.1985, 45.469, 127], [9.199, 45.4645, 126], [9.198, 45.46, 123.5], [9.19, 45.4595, 126], [9.182, 45.4602, 126.5], [9.1815, 45.465, 127]]),
  town([16.4402, 43.5083], 80, [ // Split: the old town between the park and the quay (the palace lays its own slope over it: `level`)
    [16.43800, 43.51032, 9], [16.43972, 43.50981, 10], [16.44201, 43.50912, 10.5], [16.44177, 43.50841, 9.5], [16.44132, 43.50762, 7.8], [16.44103, 43.50713, 2.9], [16.44077, 43.50667, 2], [16.43953, 43.50713, 1.8], [16.43667, 43.50799, 1.8], [16.43677, 43.50841, 2.8], [16.43706, 43.50890, 6.5]]),
];

function town(anchor: [number, number], blend: number, ring: [lng: number, lat: number, height: number][], quay?: number) {
  const m = 111320, k = m * Math.cos(anchor[1] * Math.PI / 180);
  return { anchor, quay, ground: over(blend, ring.map(([lng, lat, h]) => [(lng - anchor[0]) * k, (anchor[1] - lat) * m, h])) };
}
