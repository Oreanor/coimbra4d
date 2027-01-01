// The ground under Rua Guerra Junqueiro in 2026, by the laser survey of 2024. The gardens on its southern side lie up to five metres lower behind their walls,
// and the survey's mean of every 12 m had drawn the pavement before them down by half a metre to a metre; by nos. 104 and 88 the northern side stood too high.
// Each point of the relief, 7.3 m apart, has the height with which the land drawn between them comes nearest to the laser on the street in the grid
// the app draws, cells of 14.6 m; on the slope behind the gardens points move by up to 3.7 m (ticket 1249, dossiers/today/rua-guerra-junqueiro/relief-1249.md). An empty place: the relief stays. Used the way of montarroioGround.mjs.
const X = -87.415, Z = -477.700, PACE = 7.296808;
export const JUNQUEIRO_BOX = [X, Z, X + PACE * 28, Z + PACE * 11];
const HEIGHTS = [
  [84.8,,,,,,,,,,,,,,,,,,,,,,,,,,,,,],
  [85.5,85.7,85.1,,,,,,,,,,,,,,,,,,,,,,,,,,,],
  [,85.5,86.3,86.2,87,89.7,88.5,83.4,90.8,,,,,,,,,,,,,,,,,,,,,],
  [,85.8,87.4,86.1,86.3,86.2,85.1,86.1,85.3,,,,,,,,,,,,,,,,,,,,,],
  [82.8,84.8,85.1,86.1,85.8,85.5,85.4,85.2,85.3,84.3,84.3,85,83.4,85.1,,,,,,,,,,,,,,,,],
  [,,81.8,86.3,85.5,85.1,84.8,84.4,,84.6,84,84.8,84,84.3,82,82.3,82.7,82.1,82.4,,,,,,,,,,,],
  [,,,,87.6,88.5,87.6,86.4,86.1,84.9,84.1,84.7,83.9,84.6,84.2,84.3,,,,82.9,,83.1,82.8,82.6,,,,,,],
  [,,,,,,,,,83.1,82.9,83.9,83,83.3,82.8,,83.1,82.6,,82.2,,82.3,82,81.8,81,80.7,80.4,81,,],
  [,,,,,,,,,,,,,,83,85.8,86.2,84.6,83.6,83.7,82.6,82.6,82.5,82.6,82.2,82.2,82.1,81.8,81.6,],
  [,,,,,,,,,,,,,,,,,,,83.2,82.5,82.6,82.2,82.1,81.8,81.7,81.5,81.2,81.5,],
  [,,,,,,,,,,,,,,,,,,,,,,,,79,80.9,84.1,84.7,81.8,],
  [,,,,,,,,,,,,,,,,,,,,,,,,,,,,79.1,],
];

/** The height of the point of the relief at a place, where it would else be `h`. */
export function junqueiroGround(x, z, h) {
  return HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
