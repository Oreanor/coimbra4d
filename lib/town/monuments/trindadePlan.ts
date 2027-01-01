// The ground plan of the college of the Trinity, shared by its model (trindade.ts), by the walls a walker meets (solids.ts) and by the cut in
// the hillside (collegeLevels.ts). Metres from the middle of its street front: x to the west, z to the north, y over 90.70 m.
export type P = [number, number];
export const EAST = -38, WEST = 40.2, NORTH = -8.6, WING = -29.8, WING_END = -30.2, CROSS = 2.6, HALL = 16.4;
/** The yard lies on the hill, the cloister a storey under the street in the north. */
export const YARD = 0.66, CLOISTER = -5, WALK_TOP = -0.35;
/** The open court of the cloister, the walks round it, and the smaller well over it since the works of 2010-16. */
export const court = [20.3, -15.9, 32, -4.2] as const, walks = [17.1, -19, 35.4, -1] as const, well = [22, -14, 31.5, -5.1] as const;
/** The carriage gate through the east wing and the porter's door in the west, by their middle. */
export const GATE = -18.5, GATE_HALF = 1, DOOR = -17.25, DOOR_HALF = 0.75, DOOR_SILL = -4.75;
/** Where the street front in the west ends: at the outer wall of the walk, and since there is a church at its corner pier. */
export const frontEnd = (year: number) => year < CHURCH ? -19.4 : -18.4;
export const CHURCH = 1580, LIBRARY = 1700, WALLED = 1850, REBUILT = 2010;
export const southWest: P = [HALL, -36.2], southEast: P = [CROSS, -34.9], yardWall: P[] = [southEast, [-29.4, -31.5], [-30.6, WING_END]];
const box = (x0: number, z0: number, x1: number, z1: number): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const trindadeRings = (): P[][] => [
  box(EAST, NORTH, walks[0], 0), box(walks[0], walks[3], WEST, 0),
  box(EAST, GATE + GATE_HALF, WING, NORTH), box(EAST, WING_END, WING, GATE - GATE_HALF),
  [[CROSS, NORTH], [walks[0], NORTH], southWest, southEast],
  box(walks[2], DOOR + DOOR_HALF + 0.15, WEST, walks[3]), box(walks[2], walks[1], WEST, DOOR - DOOR_HALF - 0.15), box(walks[0], -20.4, WEST, walks[1]),
];
/** The parapet of the yard over the lane in the south, each piece a metre thick or less. */
export const trindadeWalls = (): P[][] => yardWall.slice(1).map((b, i) => {
  const a = yardWall[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * -0.8, nz = (b[0] - a[0]) / l * -0.8;
  return [a, b, [b[0] + nx, b[1] + nz], [a[0] + nx, a[1] + nz]];
});
/** What one walks on: ring and height. */
export const trindadeFloors = (): { ring: P[]; y: number }[] => [
  { ring: [[WING, NORTH], [CROSS, NORTH], ...yardWall, [WING, WING_END]], y: YARD },
  { ring: box(WING - 4.1, GATE - GATE_HALF, WING, GATE + GATE_HALF), y: 0.5 }, { ring: box(EAST - 0.1, GATE - GATE_HALF, WING - 4.1, GATE + GATE_HALF), y: 0.34 },
  { ring: box(...walks), y: CLOISTER }, { ring: box(walks[2], DOOR - DOOR_HALF - 0.15, WEST + 0.1, DOOR + DOOR_HALF + 0.15), y: DOOR_SILL },
];
/** Roofs over a walk: ring, underside. */
export const trindadeCeilings = (): { ring: P[]; y: number }[] => [
  { ring: box(walks[0], court[3], walks[2], walks[3]), y: WALK_TOP }, { ring: box(walks[0], walks[1], walks[2], court[1]), y: WALK_TOP },
  { ring: box(walks[0], court[1], court[0], court[3]), y: WALK_TOP }, { ring: box(court[2], court[1], walks[2], court[3]), y: WALK_TOP },
  { ring: box(walks[2], DOOR - DOOR_HALF - 0.15, WEST, DOOR + DOOR_HALF + 0.15), y: -2.1 }, { ring: box(EAST, GATE - GATE_HALF, WING, GATE + GATE_HALF), y: 3.55 },
];
/** Middles of the square piers, four arches to a side. */
export const trindadePiers = (): P[] => {
  const [l, t, r, b] = court, out: P[] = [];
  for (let i = 0; i <= 4; i++) { const x = l + (r - l) * i / 4; out.push([x, t], [x, b]); if (i > 0 && i < 4) { const z = t + (b - t) * i / 4; out.push([l, z], [r, z]); } }
  return out;
};
