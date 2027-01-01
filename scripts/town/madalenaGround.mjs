// The pavement of Rua Olímpio Nicolau Rui Fernandes under the wall of the school's terrace, 1934 and 2026, by the laser survey of 2024.
// The land runs the step of three metres at the wall together into a slope: at the foot of the Fonte da Madalena it lay 1.4 m over the pavement.
// The points of the relief lie 7.3 m apart: each has the height with which the land drawn between them, on all three grids of the app, comes nearest
// to the pavement and the street; behind the wall, where the terrace hides it, the slope is freer. What is left at the foot of the wall: 0.9 m on the middle grid, 0.2 m on the fine one
// (ticket 1126, sites/coimbra-timeline/dossiers/fonte-da-madalena.md). An empty place: the relief stays. Used the way of montarroioGround.mjs.
const X = -72.822, Z = -346.357, PACE = 7.296808;
export const MADALENA_BOX = [X, Z, X + PACE * 17, Z + PACE * 11];
const HEIGHTS = [
  [,,,,,,47.9,48.4,47.3,47.8,49.7,50.4,52.3,52.3,,,,,],
  [,,,45.8,46.7,48,50.4,46.9,51.8,52.3,48.6,51.8,,,51.9,,,,],
  [,,,,,,45.4,46.4,48.3,47.4,,46.9,,,,,,,],
  [,,,,,,43.1,,,,,,,,,,,,],
  [,,,,37.8,38.2,37.3,,39.1,38.5,,,,,,,,,],
  [,,,,32.2,32.2,30.1,34.9,33.2,33.2,36.4,34.6,,,,,,,],
  [27.8,,,,30.3,30.8,31.8,31.2,,,32.2,33,33.1,33.7,,,,,],
  [,,,29.6,,31.1,30.6,,31.5,31.6,32.8,32.2,33.3,,,,,,],
  [,,,,30.8,,,,,,32.8,,,,,,,,],
  [,,,,,,,,,,,,,,,,,,],
  [,,,,,,32.4,32.1,33.4,34.2,,34,,,,,,,],
  [,,29.1,29.2,29.4,30.1,,,32.3,35.3,,,,,,,,,],
];

/** The height of the point of the relief at a place, where it would else be `h`. */
export function madalenaGround(x, z, h) {
  return HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
