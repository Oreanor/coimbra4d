import type { P } from './city.ts';
import type { GroundCut } from './groundCut.ts';

// The little square behind the Arco de Almedina, the lane under it and the way in under the tower, from 2013 on (ticket 1426).
// The land of the app lies in triangles of 14.6 m. It climbed evenly here and stood 0.8 to 2.4 m over the paving by the shop 1820 and about 1 m over it in the lane.
// Levels: the laser of 2024, its points moved 0.595 m east and 0.514 m north onto the outlines of the houses (ticket 1108), median of nine, 0.1 m, in the lane up to 0.2 m too high. North of z = 10 the laser did not reach the ground:
// there, 0.2 m, by a round panorama of March 2019 solved on the corners of the houses. Under the tower past its first four metres GUESSED: an even climb to the paving behind it, 34.2 m by the laser.
// Metres from the forum, heights over the sea. Dossier: today/arco-de-almedina/square-1426.md.
export const SQUARE_FROM = 2013;

const LEVELS: readonly (readonly [x: number, z: number, y: number])[] = [
  // along the houses in the north, then the middle and the foot of the shop wall
  [-267, 7.6, 30.75], [-264.5, 7, 30.84], [-262, 7.2, 30.9], [-259.9, 7.6, 30.92], [-266, 10.5, 30.67], [-264.5, 10.5, 30.64], [-263, 10.5, 30.6], [-261.5, 10.5, 30.58], [-260, 10.5, 30.72], [-259.2, 10.5, 30.78],
  [-263, 12.5, 30.56], [-261.5, 12.5, 30.56], [-260, 12.5, 30.72], [-259, 12.5, 30.82], [-263, 14.5, 30.54], [-261.5, 14.5, 30.55], [-260, 14.5, 30.74], [-258.9, 14.5, 30.84],
  [-263, 16.5, 30.48], [-261.5, 16.5, 30.48], [-260, 16.5, 30.72], [-258.8, 16.5, 30.82], [-263, 18.4, 30.45], [-261.5, 18.5, 30.48], [-260, 18.5, 30.74], [-258.7, 18.5, 30.84],
  // the lane, from the small arch to the tower
  [-270.5, 20, 29.1], [-270.5, 22.5, 29.15], [-269, 21.5, 29.25], [-269, 23, 29.35], [-267.5, 20, 29.5], [-267.5, 21.5, 29.5], [-267.5, 23, 29.56], [-266, 20, 29.83], [-266, 21.5, 29.66], [-266, 23, 29.57], [-264.5, 20, 30.15], [-264.5, 21.5, 30.12],
  [-264.5, 23, 30.05], [-263, 20, 30.35], [-263, 21.5, 30.34], [-263, 23, 30.28], [-261.5, 20, 30.51], [-261.5, 21.5, 30.62], [-261.5, 23, 30.9], [-260, 20, 30.76], [-260, 21.5, 30.86], [-258.7, 20, 30.9], [-258.7, 21, 30.96],
  // the way in under the tower
  [-260, 23, 31.1], [-259, 23, 31.27], [-258, 23, 31.45], [-260, 25, 31.45], [-259, 25, 31.56], [-258, 25, 31.68], [-257, 24.5, 31.75], [-258.3, 27.2, 31.95], [-256.3, 26.6, 32.1], [-256, 29, 32.55], [-254.2, 30.6, 33.05], [-252.5, 32, 33.5],
];
const laid = (x: number, z: number) => { let sum = 0, all = 0; for (const [a, b, y] of LEVELS) { const w = 1 / ((x - a) ** 2 + (z - b) ** 2 + 0.35) ** 2; sum += w * y; all += w; } return sum / all; };

const smooth = (t: number) => { const s = Math.min(1, Math.max(0, t)); return s * s * (3 - 2 * s); };
/** How far into the tower a place lies, from its front. */
const inTower = (x: number, z: number) => 0.39 * (x + 260) + 0.921 * (z - 21.6);
/** The paving comes back to the land of the app before the small arch, where the two agree, and at the back of the tower. */
const toLand = (x: number, z: number) => Math.max(smooth((-268 - x) / 3), z > 26 ? smooth((inTower(x, z) - 8) / 4.8) : 0);
export const squareLevel = (x: number, z: number, land?: number | null) => { const y = laid(x, z), t = toLand(x, z); return t && land != null ? y + (land + 0.03 - y) * t : y; };

/** At a place along the lane: the edge of the terrace or the wall on its north side, where the cobbles end and the dark slabs begin, and the houses and the tower on its south side. */
type Row = readonly [x: number, north: number, slabs: number, south: number];
const edge = (x: number) => 18.82 - 0.0603 * (x + 269.1);
export const LANE: readonly Row[] = ([[-271, 18.45, 21.15, 23.45], [-269.1, edge(-269.1), 21.05, 23.05], [-267.75, edge(-267.75), 21, 22.8], [-267.2, edge(-267.2), 20.97, 24.5], [-266, edge(-266), 20.92, 24.35], [-264.3, edge(-264.3), 20.87, 23.6], [-262.6, edge(-262.6), 20.8, 22.9],
  [-261.4, edge(-261.4), 21.2, 22.4], [-260.3, edge(-260.3), 21.75, 21.95], [-259.3, edge(-259.3), 21.5, 21.5], [-258.3, edge(-258.3), 21.1, 21.1]]);
/** The way under the tower: its middle at the front, at the old inner arch and at the back; half its width lies along `ACROSS`. */
export const WAY: readonly P[] = [[-260, 21.6], [-256.75, 27.65], [-252.3, 32.1]], HALF = 1.95, ACROSS: P = [0.921, -0.39];
const side = ([x, z]: P, u: number): P => [x + ACROSS[0] * u, z + ACROSS[1] * u];
/** The square itself, to the faces of the houses. */
const COURT: readonly P[] = [[-269.1, 18.82], [-258.5, edge(-258.5)], [-259.3, 7.1], [-265.3, 6.2], [-267.1, 6.6]];

const pieces = (): P[][] => [...LANE.slice(1).map((q, i): P[] => { const p = LANE[i]; return [[p[0], p[1]], [q[0], q[1]], [q[0], q[3]], [p[0], p[3]]]; }), ...WAY.slice(1).map((q, i): P[] => [side(WAY[i], -HALF), side(WAY[i], HALF), side(q, HALF), side(q, -HALF)])];
const PIECES = pieces(), inside = (ring: readonly P[], x: number, z: number) => { let sign = 0; for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length], s = Math.sign((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])); if (s && sign && s !== sign) return false; sign ||= s; } return true; };
/** Whether the paving of this file lies at a place. */
export const paved = (x: number, z: number) => x > -271.1 && x < -250 && z > 6 && z < 34 && (inside(COURT, x, z) || PIECES.some((ring) => inside(ring, x, z)));
/** The ground with this paving on it: what the tower and the houses of the lane stand on. */
type Ground = (x: number, z: number) => number;
const laidOver = new WeakSet<Ground>();
export function squareGround(ground: Ground, year: number): Ground {
  if (year < SQUARE_FROM || laidOver.has(ground)) return ground;
  const over: Ground = (x, z) => paved(x, z) ? squareLevel(x, z, ground(x, z)) : ground(x, z); laidOver.add(over); return over;
}
/** The houses whose walls come down to this paving. */
const AROUND = new Set([1496646616, 868588419, 1588995515, 916084493, 2072014029, 1006061788, 2031687838]);
export const byTheSquare = (seed: number, year: number, ground?: Ground) => ground && AROUND.has(seed) ? squareGround(ground, year) : ground;
/** The land along their walls, over the floor, as the map tells it: on the paving the paving is meant. */
export const landByTheSquare = <T extends Ground | undefined>(seed: number, year: number, floor: number, land: T, ground?: Ground): T =>
  land && year >= SQUARE_FROM && AROUND.has(seed) ? ((x, z) => paved(x, z) ? squareLevel(x, z, ground?.(x, z)) - floor : land(x, z)) as T : land;

/** Between these metres of its course the lane is not laid as a street: the paving of this file lies there. */
export const laneGap = (id: string, year: number): readonly [number, number] | null => year >= SQUARE_FROM && id === 'arco-de-almedina' ? [14.75, 38.4] : null;

/** What a walker stands on; `court` has the level of the terrace round the bronze. */
export const squareFloors = (court: (x: number, z: number) => number) => [
  { ring: COURT.map((p) => [...p] as P), height: 30.5, replace: true, slope: (x: number, z: number) => court(x, z) },
  ...PIECES.map((ring) => ({ ring: ring.map((p) => [...p] as P), height: 30.5, replace: true, slope: (x: number, z: number, land?: number | null) => squareLevel(x, z, land) })),
];

/** The land is left out from just under the paving up. */
export const squareCuts: readonly GroundCut[] = [
  { from: SQUARE_FROM, to: 9999, above: 30.4, ring: [[-269, 18.72], [-258.3, 18.08], [-259.1, 6.2], [-267.2, 6.2]] },
  { from: SQUARE_FROM, to: 9999, above: 28.8, ring: [[-270.9, 18.5], [-265.9, 18.5], [-265.9, 24.3], [-270.9, 23.4]] },
  { from: SQUARE_FROM, to: 9999, above: 29.7, ring: [[-266, 18.5], [-262, 18.3], [-262, 22.9], [-266, 24.6]] },
  { from: SQUARE_FROM, to: 9999, above: 30.3, ring: [[-262.1, 18.1], [-258.3, 18], [-258.3, 21.2], [-262.1, 23]] },
  ...WAY.slice(1).map((q, i): GroundCut => { const [p, r] = [side(WAY[i], -HALF), side(WAY[i], HALF)]; return { from: SQUARE_FROM, to: 9999, above: [30.7, 31.7][i], ring: [p, r, side(q, HALF), side(q, -HALF)] }; }),
];
