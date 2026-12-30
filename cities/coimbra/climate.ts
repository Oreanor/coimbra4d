import type { Climate } from '../climate.ts';

// High summer on the Mondego. On level reaches the upstream end is southeast.
export const climate = {
  grass: { from: -1, to: 15.5, colour: [.81, .71, .43] },
  water: { colour: [.042, .078, .058], absorption: [.54, .39, .55], speed: .35, upstream: [1, 1] },
} as const satisfies Climate;
