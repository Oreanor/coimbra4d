// The ground under the canons' stair of the Sereia garden and the court of the Fonte da Nogueira at its head, from 1736, by the laser survey of 2024.
// The survey's mean of every 12 m had run the cut of the stair, its terraces and the banks into one slope: it lay 2.6 m over the floor of the court.
// The points here are those with which the land, also as the app draws it in triangles of 14.6 m, stays 10 cm and more under every floor that sereiaStair.ts
// draws and comes nearest to the laser beside them; that file draws the banks. Dashes: the survey stands.
// (ticket 195, sites/coimbra-timeline/dossiers/triton.md). Used the way of sereiaGround.mjs, after it: one point, the head of the flight, is in both.
const X = 656.860, Z = -25.298, PACE = 7.296808, _ = undefined;
export const NOGUEIRA_BOX = [X, Z, X + PACE * 16, Z + PACE * 14];
const HEIGHTS = [
  [_, _, 71.64, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
  [_, 65.87, 70.27, 72.87, _, _, _, _, _, _, _, _, _, _, _, _, _],
  [70.49, 71.29, 69.79, 74.35, 75.15, _, _, _, _, _, _, _, _, _, _, _, _],
  [_, 71.79, 73.37, 73.43, 74.77, 77.02, 79.09, _, _, _, _, _, _, _, _, _, _],
  [_, _, 72.99, 74.55, 74.01, 75.37, 78.04, 79.43, _, _, _, _, _, _, _, _, _],
  [_, _, _, 74.33, 75.26, 74.96, 76.3, 80.25, 82.17, _, _, _, _, _, _, _, _],
  [_, _, _, _, _, 75.71, 78.27, 79.43, 80.72, 81.38, _, _, _, _, _, _, _],
  [_, _, _, _, _, _, 77.42, 79.88, 79.34, 82.11, 83.01, _, _, _, _, _, _],
  [_, _, _, _, _, _, _, 78.58, 79.37, 77.54, 82.18, 83.07, _, _, _, _, _],
  [_, _, _, _, _, _, _, _, 81.03, 81.56, 78.17, 83.45, 84.9, _, _, _, _],
  [_, _, _, _, _, _, _, _, _, 82.77, 83.96, 83.21, 84.48, 85.05, _, _, _],
  [_, _, _, _, _, _, _, _, _, _, 83.16, 83.77, 83.7, 85.43, 84.67, _, _],
  [_, _, _, _, _, _, _, _, _, _, _, 84.32, 83.42, 81.22, 81.88, 85.64, 88.54],
  [_, _, _, _, _, _, _, _, _, _, _, _, 83.15, 85.12, 80.08, 84.96, 88.45],
  [_, _, _, _, _, _, _, _, _, _, _, _, _, 84.97, 83.18, 84.33, _],
];

/** The height of the point of the relief at a place, where it would else be `h`; before the garden was laid out the old slope stays. */
export function nogueiraGround(x, z, h, year = 2026) {
  return year < 1736 ? h : HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
