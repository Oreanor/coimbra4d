// The square before the aqueduct, Arcos do Jardim, in 2026 by the laser survey of 2024: an even slope from the houses to the arches, which the relief, whose points lie
// 7.3 m apart, had in waves of half a metre and more, so that the land came up through the cobbles in patches. Each point has the height with which the land drawn
// between them comes nearest to the laser, 10 cm under it; it is used after freitasGround.mjs, from which it takes over at the first arches. Where nothing is written
// the relief stays (ticket 1340, dossiers/today/bairro-sousa-pinto/arcos-1340.md). Used the way of montarroioGround.mjs.
const X = 437.955, Z = 208.200, PACE = 7.296808;
export const ARCOS_BOX = [X, Z, X + PACE * 14, Z + PACE * 13];
const HEIGHTS = [
  [81.31,81.31,82.34,,,,,,,,,,,,,],
  [81.65,,82.17,82.35,82.22,,,,81.02,80.97,,,,,,],
  [,82.22,82.29,82.33,82.32,,81.9,81.76,,81.66,,,,,,],
  [,,82.74,,,82.64,82.52,82.38,82.28,82.31,,,,,,],
  [,83.23,83.3,83.28,,83.24,83.21,83.08,82.91,82.87,82.99,83.13,83.8,84.08,,],
  [,,,,,83.84,83.86,83.74,83.53,83.45,83.5,83.65,83.89,84.1,84.34,],
  [,84.12,84.19,,84.3,84.37,84.36,84.25,84.09,84.07,84.09,84.11,84.1,84.13,84.21,],
  [,84.16,84.42,84.66,84.76,84.8,84.77,84.69,84.62,84.63,84.64,84.58,84.41,84.2,,],
  [,84.23,84.82,85.17,85.24,85.27,,85.16,85.15,85.12,85.06,,84.91,,,],
  [,84.36,85.16,85.56,85.63,85.66,,85.59,85.61,85.58,85.58,85.52,,,,],
  [,84.8,85.39,,85.84,85.88,85.91,85.97,86.03,86.1,86.32,,,,,],
  [,84.82,85.64,85.93,85.92,85.99,86.17,86.39,,86.84,,,,,,],
  [,,85.98,85.89,85.87,86.02,86.48,86.91,87.22,,,,,,,],
  [,,,85.77,85.91,86.18,86.79,87.47,88,,,,,,,],
];

/** The height of the point of the relief at a place, where it would else be `h`. */
export function arcosGround(x, z, h) {
  return HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
