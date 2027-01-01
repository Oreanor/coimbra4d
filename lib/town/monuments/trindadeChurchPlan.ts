// The ground plan of the church of the Trinity, shared by its model (trindadeChurch.ts) and by the walls a walker meets (solids.ts).
// Metres in the frame of its record: x to the south along the front, z outward to the west, y over 82.60 m.
import type { GroundCut } from '../groundCut.ts';
import type { Ground } from '../city.ts';
import type { P } from './trindadePlan.ts';
/** The front, its middle (the ridge and the portal), both corners, and the wall of the college behind the chancel arch. */
export const FACE = 0.8, AXIS = 0.8, NORTH_SIDE = -7.9, SOUTH_SIDE = 9.55, EAST_END = -23.05;
/** Zero of the architects' levels, the sill of the great door. */
export const SILL = 1.95;
/** The platform before the door, level with the lane in the north, with the long stair down to the Couraça: till the works of 2010-16. */
export const LANDING = 3.1, PLATFORM: readonly [number, number] = [AXIS - 2.75, AXIS + 2.9], STAIR = [AXIS + 2.9, AXIS + 9.8] as const, STAIR_LOW = -1.7;
/** The old stair is two flights (alta-208, coimbra-552, street view of August 2009): nine steps, an uneven landing with a post on the wall, and the flight to the street between the wall and the pier. */
export const OLD_LANDING = { from: AXIS + 5.5, to: AXIS + 6.65, high: 0.42, low: 0.3 } as const;
/** Since then: two flights along the lane, askew to the front by 20 degrees, between beds held by white walls (laser survey of 2024, street view of June 2026; dossiers/trindade-church/measures-review-2.md). `at` is their top by the church; u down along them, v across to the lane; the heights of the lane, the landing and the foot. */
export const STEPS = { at: [2.46, 4.42], turn: 20 * Math.PI / 180, land: [2.945, 4.15], foot: 6.2, wide: 2.5, high: 1.15, mid: -0.5, low: -1.62, slab: 7.5 } as const;
export const stepsPoint = (u: number, v: number): P => [STEPS.at[0] + u * Math.cos(STEPS.turn) + v * Math.sin(STEPS.turn), STEPS.at[1] - u * Math.sin(STEPS.turn) + v * Math.cos(STEPS.turn)];
const downSteps = (x: number, z: number) => (x - STEPS.at[0]) * Math.cos(STEPS.turn) - (z - STEPS.at[1]) * Math.sin(STEPS.turn);
export const FALLEN = 1988, REBUILT = 2010;
const box = (x0: number, z0: number, x1: number, z1: number): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const churchRings = (): P[][] => [box(NORTH_SIDE, EAST_END, SOUTH_SIDE, FACE)];
export const stairRing = () => box(STAIR[0] - 0.1, FACE + 0.05, STAIR[1], FACE + LANDING - 0.35);
export const stepsRing = (): P[] => [stepsPoint(0, 0), stepsPoint(STEPS.foot, 0), stepsPoint(STEPS.foot, STEPS.wide), stepsPoint(0, STEPS.wide)];
/** The smooth flag at their foot, to the edge of the Couraça. */
export const slabRing = (): P[] => [stepsPoint(STEPS.foot, 0), stepsPoint(STEPS.slab, 0), stepsPoint(STEPS.slab, STEPS.wide), stepsPoint(STEPS.foot, STEPS.wide)];
/** The wedge between the front and the steps, the upper and the lower bed in the lane; the first edge of each is the one along the steps. */
export const bedRings = (): P[][] => { const { land: [a], foot, wide } = STEPS; return [
  [stepsPoint(0, 0), stepsPoint(foot, 0), [stepsPoint(foot, 0)[0], FACE], [3.75, FACE]],
  [stepsPoint(a, wide), stepsPoint(0, wide), [3.9, 9.3], [6.5, 9.3]],
  [stepsPoint(foot - 0.4, wide), stepsPoint(a, wide), [6.5, 9.3], [8.7, 9.3]],
]; };
/** The wall of the wedge goes down with the steps, the beds in the lane lie level. */
export const bedTop = (i: number, x: number, z: number) => i === 0 ? 1.35 - 2 * downSteps(x, z) / STEPS.foot : i === 1 ? 0.6 : -0.35;
export const platformRing = () => box(PLATFORM[0], FACE, PLATFORM[1], FACE + LANDING);
/** Height of the stair at an x, before the works and after them. */
export const stairAt = (x: number) => {
  const [top, foot] = STAIR, { from, to, high, low } = OLD_LANDING, between = (a: number, b: number, y0: number, y1: number) => y0 + (y1 - y0) * (x - a) / (b - a);
  return x < top ? SILL : x < from ? between(top, from, SILL, high) : x < to ? between(from, to, high, low) : x < foot ? between(to, foot, low, STAIR_LOW) : STAIR_LOW;
};
export const stepsAt = (x: number, z: number) => { const { land: [a, b], foot, high, mid, low } = STEPS, u = downSteps(x, z); return u < 0 ? high : u < a ? high + (mid - high) * u / a : u < b ? mid : u < foot ? mid + (low - mid) * (u - b) / (foot - b) : low; };
/** The edge of the Couraça before the foot of the steps. The land is drawn by wide triangles, which cannot fall three metres here and lie up to a metre over the street; so the street is paved with the church, at the heights of the laser survey, and goes over into the land at its outer edges. [x0, z0, x1, z1]; the first field is before the stairs, the second round the pier. */
export const APRON_EDGE = 13;
export const apronBoxes = (year: number): [number, number, number, number][] => [[year < REBUILT ? STAIR[1] : 8.3, FACE, APRON_EDGE, year < REBUILT ? FACE + LANDING + 0.6 : 9.6], [SOUTH_SIDE + 0.3, -3, APRON_EDGE, FACE]];
/** The street there by the laser survey (the plane of 138 points on its paving, 5 cm about it), and how much of it counts, the rest being the land. */
export const streetAt = (x: number, z: number) => -1.61 - 0.035 * (x - 9) - 0.117 * (z - 2);
/** Its paving at a place over the height of the land; it lies on the land by a hand at its outer edges, past the cut. */
export const apronAt = (x: number, z: number, land: number, year: number) => land + (Math.min(land, streetAt(x, z)) - land) * streetShare(x, z, year);
function streetShare(x: number, z: number, year: number) {
  const last = apronBoxes(year)[0][3], t = Math.max(0, Math.min(1, (APRON_EDGE - x) / 2, (z + 3) / 2.5, (last - z) / (year < REBUILT ? 0.6 : 4.6)));
  return t * t * (3 - 2 * t);
}
/** The same bed for the streets that come there (ways.ts): on the land their own paving would lie up to a metre over this one and over the lowest steps. */
export const STREETS = /^(couraca-de-lisboa|travessa-da-trindade)/;
export function streetBed(ground: Ground, year: number): Ground {
  if (year < 1580) return ground;
  const a = 258 * Math.PI / 180, [c, s] = [Math.cos(a), Math.sin(a)], [[x0, , , last]] = apronBoxes(year);
  return (e, n) => {
    const land = ground(e, n), dx = e - 7.45, dz = n - 266.32, x = -c * dx - s * dz, z = s * dx - c * dz;
    if (x < x0 - 1.5 || x > APRON_EDGE || z < -3 || z > last) return land;
    return land + (82.6 + apronAt(x, z, land - 82.6, year) - land) * Math.min(1, (x - x0 + 1.5) / 1.5);
  };
}
/** Where the hill would stand through the lower steps: left out under both stairs and the beds (record trindade-church: 7.45, 266.32, 258 degrees, 82.6 m). */
export const churchCuts: GroundCut[] = ([[1580, REBUILT, stairRing(), STAIR_LOW], ...[1580, REBUILT].flatMap((from) => apronBoxes(from).map(([x0, z0, x1, z1], i) => [from, from === REBUILT ? 9999 : REBUILT, box(x0, i ? z0 + 0.3 : z0, x1 - 0.3, i ? z1 : z1 - 0.3), -2.6] as const)), ...[stepsRing(), slabRing(), ...bedRings()].map((ring) => [REBUILT, 9999, ring, STEPS.low - 0.25] as const)] as const).map(([from, to, ring, low]) => {
  const a = 258 * Math.PI / 180, at = ([x, z]: P): P => [7.45 - Math.cos(a) * x + Math.sin(a) * z, 266.32 - Math.sin(a) * x - Math.cos(a) * z];
  return { from, to, above: 82.6 + low - 0.05, ring: [at(ring[0]), at(ring[1]), at(ring[2]), at(ring[3])] as const };
});
