// The ground between Calçada Martim de Freitas and the wall of the Botanical Garden in 2026, by the laser survey of 2024: the sunken court and the lawn of São Bento
// behind the stone balustrade and the slope before the aqueduct. The survey's mean of every 12 m had carried the street's own height over the balustrade: the court lay
// 2.7 m too high and covered the feet of the arches. Each point of the relief, 7.3 m apart, has the height with which the land drawn between them comes nearest to the
// laser, and under the pavement and the roadway it stays below both (ticket 1326, dossiers/today/bairro-sousa-pinto/garden-walk-1326.md). An empty place: the relief stays.
// Used the way of montarroioGround.mjs.
const X = 255.534, Z = 149.826, PACE = 7.296808;
export const FREITAS_BOX = [X, Z, X + PACE * 30, Z + PACE * 23];
const HEIGHTS = [
  [,96.2,96.5,95.9,95.8,,,,,,,,,,,,,,,,,,,,,,,,,,,],
  [96.5,94.8,95.2,94.9,95.1,95,,,,,,,,,,,,,,,,,,,,,,,,,,],
  [100.5,97,93.6,94.3,94.9,90.9,92.1,,,,,,,,,,,,,,,,,,,,,,,,,],
  [93.6,97.3,93.9,93.4,91,89.5,90.5,92.9,,,,,,,,,,,,,,,,,,,,,,,,],
  [,95.2,91.8,92.7,89.5,90.3,89.9,90.7,89.9,,,,,,,,,,,,,,,,,,,,,,,],
  [,,92.4,89.6,89.6,90,89.7,90.1,90.4,90.1,,,,,,,,,,,,,,,,,,,,,,],
  [,,,89.9,90.5,90,89.9,89.8,89.7,90,89.6,87.8,,,,,,,,,,,,,,,,,,,,],
  [,,,,90.4,90.1,89.7,89.6,89.5,89.6,89.5,89.3,86.1,,,,,,,,,,,,,,,,,,,],
  [,,,,,90,90.3,89.5,89.6,89.8,89.5,89,88.2,86,,,,,,,,,,,,,,,,,,],
  [,,,,,,90,89.5,89.4,89.5,89.1,89.9,88.2,87.4,84.7,,,,,,,,,,,,,,,,,],
  [,,,,,,,90.6,89.4,89.4,89.6,88.2,88.1,87.4,,86,84.3,,,,,,,,,,,,,,,],
  [,,,,,,,,90,,89,88.2,87.8,86.5,86.2,85.9,85.4,83.6,,,,,,,,,,,,,,],
  [,,,,,,,,,,88.3,,87.1,85.5,88.2,84.9,85,81,84.3,84.3,,,,,,,,,,,,],
  [,,,,,,,,,,,,,87.4,84.3,83.2,83.3,82.6,84.6,84.4,84.2,84,,,,,,,,,,],
  [,,,,,,,,,,,,,,,,84.7,84.3,84.4,84,82.6,84.1,84.3,83.9,,,,,,,,],
  [,,,,,,,,,,,,,,,,,,,82.7,84.8,,84.3,84.4,84.2,,84.3,83.1,,,85,],
  [,,,,,,,,,,,,,,,,,,,,,,,,84.4,,,84.9,83.8,85.7,85.7,],
  [,,,,,,,,,,,,,,,,,,,,,,,,,,83.7,85.2,85.7,85.5,,],
  [,,,,,,,,,,,,,,,,,,,,,,,,,,,85.6,,85.7,,],
  [,,,,,,,,,,,,,,,,,,,,,,,,,,,86.1,85.9,85.8,,],
  [,,,,,,,,,,,,,,,,,,,,,,,,,,,86.9,85.6,86.1,,],
  [,,,,,,,,,,,,,,,,,,,,,,,,,,,,86,86,,],
  [,,,,,,,,,,,,,,,,,,,,,,,,,,,,85.8,86.1,,],
  [,,,,,,,,,,,,,,,,,,,,,,,,,,,,86,86.2,,],
];

/** The height of the point of the relief at a place, where it would else be `h`. */
export function freitasGround(x, z, h) {
  return HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
