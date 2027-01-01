// The places of the east row of the park (pequenitosEast.ts) in its own axes, for the builder and for the plan that one walks by (solids.ts).
// `u` to the east, `v` to the south, metres from the corner (-740, 756); the frame of the record begins at EAST_ORIGIN.

export const EAST_ORIGIN = [16.5, 30] as const;
type Ring = readonly (readonly [number, number])[];
const box = (a: number, b: number, c: number, d: number): Ring => [[a, b], [c, b], [c, d], [a, d]];
/** The corners of the white house of Alentejo: the two towers of its front, then round by the south. */
export const HOUSE: Ring = [[20.22, 12.77], [17.5, 15.94], [17.62, 22.35], [25.7, 22.15], [25.3, 12.1], [22.1, 12.1], [22.1, 12.8]];
/** Its low porch, a square set askew on the corner between the two towers. */
export const PORCH: Ring = [[20.22, 12.77], [17.7, 11.38], [15.68, 13.53], [17.5, 15.94]];
/** Algarve under its trees, west and south of the keep: [u0, v0, u1, v1] and the height of each flat roof, off the laser survey. */
export const ALGARVE: readonly (readonly [readonly [number, number, number, number], number])[] = [[[19.4, 22.2, 24.2, 26.1], 3.08], [[16, 26.1, 24.2, 29.75], 3.08], [[12.6, 25.85, 16, 28], 3.9], [[12.6, 28, 16, 29.75], 5.9], [[9, 26.2, 12.6, 28.6], 3.08], [[7.3, 28.6, 12.6, 29.45], 4.7]];
/** What it takes up on the ground. Both arches of Ribatejo and the two small courts behind them stay open. */
export const EAST_RINGS: readonly Ring[] = [
  box(17.45, -3.42, 18.27, -2.5), box(17.45, -0.84, 18.27, 0.5), box(17.35, 0.2, 21.7, 4.35), box(17.45, 4.2, 18.27, 5.12), box(17.45, 6.8, 18.27, 8.4), box(18.2, 7.6, 18.55, 8.4), box(20.05, 7.6, 21.5, 8.4),
  box(17.95, -6.2, 24.5, -3.4), box(20.35, -3.8, 24.5, 8.8), box(22.05, 8.8, 24.6, 12.1), [...HOUSE], [...PORCH], box(18.72, 22.2, 19.1, 23.2), box(18.72, 24.55, 19.1, 25.95), ...ALGARVE.map(([b]) => box(...b)),
];
