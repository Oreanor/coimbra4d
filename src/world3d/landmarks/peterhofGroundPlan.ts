import type { TrueGround } from './trueGround.ts';

// The ground of Peterhof, in the frame of the Grand Palace: the middle of the palace, +z down the axis to the Gulf of
// Finland, +x to the west, metres. The height data hold the trees of the Lower Park for ground (12 to 16 m where it lies two
// or three over the sea) and lose the terrace the palace stands on. Heights are over the sea.

type P = readonly [x: number, z: number, height: number];

/** The palace's terrace, the park at its foot; 16 m between them is published. */
export const UPPER = 18.2, LOWER = 2.2;

/** The edge of the terrace from the west (by Marly) to the east (behind Monplaisir), and how high it lies; then its foot. */
const CREST: readonly P[] = [
  [875, 167, 20], [755, 138, 20], [645, 116, 20], [455, 133, 20], [345, 108, 19.5], [240, 66, 19], [150, 36, UPPER], [-150, 36, UPPER], [-230, 18, 18.5], [-330, -4, 18.8], [-470, -40, 19], [-650, -46, 19.5], [-800, -10, 20],
];
const FOOT: readonly P[] = [
  [875, 196, 3.4], [755, 170, 3.2], [645, 148, 3.2], [455, 165, 3], [345, 136, 2.8], [240, 86, 2.5], [150, 55, LOWER], [-150, 55, LOWER], [-230, 38, 2.5], [-330, 20, 2.7], [-470, -9, 3], [-650, -10, 3.4], [-800, 40, 4],
];
/** The shore, a little out to sea, from the west to the east; the canal's mouth between two spits. */
const SHORE: readonly P[] = [
  [905, 440, 0.9], [780, 446, 0.9], [560, 430, 0.9], [420, 456, 0.9], [300, 462, 0.9], [110, 540, 0.9], [60, 640, 0.9], [60, 780, 0.9], [-130, 780, 0.9], [-130, 440, 0.9],
  [-300, 432, 0.9], [-420, 470, 0.9], [-520, 490, 0.9], [-600, 372, 0.9], [-760, 378, 0.9], [-900, 396, 0.9],
];

export const PETERHOF_GROUND: TrueGround = {
  blend: 60,
  apart: true,
  rings: [
    // the Upper Garden, rising a little to the town
    [[180, -330, 23], [180, -200, 21.8], [180, -90, 19.8], [180, 28, UPPER], [150, 36, UPPER], [-150, 36, UPPER], [-180, 28, UPPER], [-180, -90, 19.8], [-180, -200, 21.8], [-180, -330, 23]],
    // the slope
    [...CREST, ...[...FOOT].reverse()],
    // the Lower Park down to the sea
    [...FOOT, [-900, 140, 4], ...[...SHORE].reverse()],
  ],
};
/** Under the cascade the low ground runs on to the palace: the model carries the terrace over it. */
export const CUT = { half: 25, from: 34, to: 72 } as const;
