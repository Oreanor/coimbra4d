import type { P } from './city.ts';
import type { GroundCut } from './groundCut.ts';

// The court of the Correios-Mores, Rua Fernandes Tomás 55. The laser of 2024 finds it nearly level, 43.6 to 43.9 m, with a drop to
// 42.7 where the passage comes in; the relief runs 43 to 49.7 through it. Metres from the forum and above the sea.
export const CORREIOS = 1509237757, CORREIOS_COURT = 1370393091, CORREIOS_NEXT = 1853056118;
export const O: P = [-248, 97.3], S: P = [-.2144, .9767], T: P = [.9767, .2144];
/** Metres along the street from the north end of the front, metres in from it. */
export const spot = (s: number, t: number): P => [O[0] + S[0] * s + T[0] * t, O[1] + S[1] * s + T[1] * t];
export const RING: readonly P[] = [[-248, 97.3], [-251.6, 113.7], [-245.2, 116.5], [-239.3, 99.7]];
/** Corners of the court: north-west, north-east, the bend by the yellow house, south-east, south-west. */
export const COURT: readonly P[] = [[-239.3, 99.7], [-227.9, 104.7], [-229.7, 106.5], [-230.6, 110.1], [-242, 106.5]];
export const COURT_Y = 43.75, CEILING = 47.45;
/** Middle and half width of the gate on the street, and of the arch along the back wall from its south end. */
export const GATE = { s: 5.9, half: 1.4 }, ARCH = { d: 12.25, half: 1.35 };
export const backAt = (d: number): P => { const [a, b] = [RING[2], RING[3]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; };
/** Corners of the passage: street north, street south, court south, court north. */
export const PASSAGE: readonly [P, P, P, P] = [spot(GATE.s - GATE.half, 0), spot(GATE.s + GATE.half, 0), backAt(ARCH.d - ARCH.half), backAt(ARCH.d + ARCH.half)];
export const passageY = (k: number) => 41 + 2.2 * k;
const mix = (a: P, b: P, k: number): P => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
export const passageRing = (k0: number, k1: number): GroundCut['ring'] => [mix(PASSAGE[0], PASSAGE[3], k0), mix(PASSAGE[1], PASSAGE[2], k0), mix(PASSAGE[1], PASSAGE[2], k1), mix(PASSAGE[0], PASSAGE[3], k1)];
/** The house stands since 1701; the passage and its court are taken to be as old. */
export const correiosCuts: readonly GroundCut[] = [passageRing(.03, 1.04), [COURT[0], COURT[1], COURT[3], COURT[4]] as GroundCut['ring']].map((ring) => ({ from: 1701, to: 9999, above: -1e4, ring }));
/** Where one walks, piece by piece. */
export const correiosFloors = () => [
  ...Array.from({ length: 8 }, (_, i) => ({ ring: [...passageRing(i / 8, (i + 1) / 8)], height: passageY((i + .5) / 8), replace: true })),
  { ring: [COURT[0], COURT[1], COURT[3], COURT[4]], height: COURT_Y, replace: true },
];
/** What of the house stands in the way: the parts beside the passage. */
export const correiosWalls = (): P[][] => [[RING[0], PASSAGE[0], PASSAGE[3], RING[3]], [PASSAGE[1], RING[1], RING[2], PASSAGE[2]]];
