import type { P } from '../city.ts';
import type { GroundCut } from '../groundCut.ts';

// Where the fountain of the Manga stands and how its garden lies, in metres from the middle of the temple: x to the south, z to the west.
// The middle and the turn: the domes of the temple and of the four chapels on the laser survey of 2024, and the paths and pools on the photograph from the air of 2025, good to 0.3 m and a degree.
// The garden since 1957: the plan of the works (SIPA DES.00011159, images/gaps1, gaps1-208), its scale off the chapels, 9.6 m from middle to middle.
// Dossier: sites/coimbra-timeline/dossiers/year-1960/jardim-da-manga.md.
export const MANGA_TEMPLE: P = [-182, -240.42];
const TURN = 259.4 * Math.PI / 180, ox = Math.sin(TURN), oz = -Math.cos(TURN);
/** From metres from the forum into the frame of the temple, and back. */
export const mangaLocal = (east: number, south: number): P => { const dx = east - MANGA_TEMPLE[0], dz = south - MANGA_TEMPLE[1]; return [dx * oz - dz * ox, dx * ox + dz * oz]; };
export const mangaPlace = (x: number, z: number): P => [x * oz + z * ox + MANGA_TEMPLE[0], z * oz - x * ox + MANGA_TEMPLE[1]];

/** How far the pools reach from the middle. Until 1957 the cross was 33 m long from north to south and 30.5 m from east to west, since then 27 and some 23.8, its west arm the longer. */
export const poolArms = (year: number) => year < 1957 ? { south: 16.5, north: 16.5, east: 15.25, west: 15.25 } : { south: 13.5, north: 13.5, east: 11.3, west: 12.5 };

/** The garden of 1957: the floor of its court over the sea, the wall towards the street, the slabs before the hall, the terrace on the roof of the hall. */
export const COURT = { from: 1957, floor: 24.1, north: -20.3, hall: 18.8, east: -14.6, west: 17.7, slabs: 13.5, roof: 28.05, back: 27.2 } as const;
/** The three round steps from the street: half their width and their depth, from the lowest up. Half a metre in all: the street lies as high by the laser survey. */
export const ROUND = [[3.47, 2.6], [3.05, 2.15], [2.62, 1.7]] as const, STREET = 0.5;
/** Two flights beside the hall, up to the terrace: where they lie from east to west, and their steps. */
export const FLIGHTS = [[-15.2, -12.3], [10.7, 13.6]] as const, FLIGHT = { from: 18.9, run: 0.325, steps: 24 } as const;

/** How high the forecourt between the garden and the street is raised over the floor of the garden; it runs out into the street and into the drive along the old monastery. */
export function forecourt(x: number, z: number) {
  const side = Math.max(0, Math.min(1, (13.2 - z) / 7)), out = Math.max(0, Math.min(1, (x + 31) / 7));
  return STREET * side * out;
}
/** Floors one walks on in the garden since 1957, metres over the sea; null outside. */
export function courtLevel(x: number, z: number): number | null {
  const { floor, north, hall, east, west, roof, back } = COURT;
  for (const [a, b] of FLIGHTS) if (z >= a && z <= b && x > FLIGHT.from && x <= back) return floor + Math.min(FLIGHT.steps, Math.ceil((x - FLIGHT.from) / FLIGHT.run)) * (roof - floor) / FLIGHT.steps;
  if (z < east - 0.6 || z > west + 0.6) return null;
  if (x > hall) return x <= back && z > FLIGHTS[0][1] && z < FLIGHTS[1][0] ? roof : null;
  if (x < north) return x > -31 ? floor + forecourt(x, z) : null;
  for (let i = ROUND.length - 1; i >= 0; i--) { const [w, d] = ROUND[i]; if (((x - north) / d) ** 2 + (z / w) ** 2 < 1) return floor + STREET * (i + 1) / ROUND.length; }
  return floor;
}
const quad = (x0: number, z0: number, x1: number, z1: number): GroundCut['ring'] => [mangaPlace(x0, z0), mangaPlace(x1, z0), mangaPlace(x1, z1), mangaPlace(x0, z1)];
/** The hillside left out where the court is dug into it, and under the hall, its terrace and the flights. */
export const mangaCuts: readonly GroundCut[] = [
  { from: COURT.from, to: 3000, above: COURT.floor - 0.06, ring: quad(COURT.north - 0.1, COURT.east - 0.9, COURT.hall + 0.3, COURT.west + 0.5) },
  { from: COURT.from, to: 3000, above: COURT.floor - 0.06, ring: quad(COURT.hall + 0.2, FLIGHTS[0][0], COURT.back, FLIGHTS[1][1]) },
];
