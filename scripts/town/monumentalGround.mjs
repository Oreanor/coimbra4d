// The relief round the Escadas Monumentais and the terrace at their head, from 1950, by the laser survey of 2024.
// The land fell away from the head of the stair by up to 2 m before the terrace's edge and lay over the lowest steps. On the fine grid half the places are
// now within 0.1 m, nine of ten within 0.5 m; the worst lie along the retaining walls, which a grid of 7.3 m cannot follow.
// (ticket 1183, sites/coimbra-timeline/dossiers/year-1960/praca-dom-dinis.md). An empty place: the relief stays. Used the way of montarroioGround.mjs.
const X = 255.534, Z = 76.857, PACE = 7.296857;
export const MONUMENTAL_BOX = [X, Z, X + PACE * 14, Z + PACE * 10];
const HEIGHTS = [
  [97.5,97.2,97.1,97.6,96.7,96.6,96.9,91.7,87.6,82.3,78.1,75,74.2,,73.4],
  [97.3,97.8,97.8,97.6,97.4,97.8,98.2,92.1,87.3,83.3,79.3,76.8,74.8,75.2,74.8],
  [,97.9,97.8,98,97.5,96.2,94.7,90.1,86.2,,79.7,78.3,75.9,75.9,73.5],
  [97.7,98,98,97.7,96.8,96.5,93,,88.3,83.9,82.6,79.1,75,76.4,76.4],
  [,,,97,97.3,93.4,89.2,89.4,,84.5,83,77.5,76.2,75.9,,],
  [,98,97.9,96.9,97.3,94.9,91.1,,86.3,84.9,82,79.7,73.9,75.8,75.5],
  [,97.9,97.7,97.5,97.2,95.2,93.4,90.5,88.4,84.9,86.2,,79.5,79.1,77.7],
  [97.9,97.8,97.6,97.4,97.5,96.9,93.8,90.8,87.2,85.1,82,79.7,77.8,75.9,76.5],
  [,97.8,97.2,97.4,96.9,96.5,93.5,89.6,86.8,85.4,,79.6,77.7,77.8,77.7],
  [97.8,97.7,,96.6,96.2,96.6,92.6,87.1,85.3,,,78.3,78.1,77.9,,],
  [,96.9,97.2,,94.9,94.6,91.1,,,,,78.4,,,,],
];

/** The height of the point of the relief at a place, where it would else be `h`; before the stair of 1950 the old slope stays. */
export function monumentalGround(x, z, h, year = 2026) {
  return year < 1950 ? h : HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
