// The ground under Rua da Figueira da Foz between the two ends of the street's second part and the corner of Rua de Aveiro in 2026, by the laser survey of 2024.
// The survey's mean of every 12 m makes one slope of the street and the yards 6 m below it: the pavement before the north row stood up to 1.5 m too high
// and hid the doors, the south side lay up to 2 m too low. Each point of the relief, 7.3 m apart, has the height with which the land drawn between them
// comes nearest to the laser (ticket 1273, dossiers/today/rua-da-figueira-da-foz/relief-1273.md). An empty place: the relief stays.
// Used the way of montarroioGround.mjs, after almeidaGround.mjs.
const X = -838.987, Z = -842.540, PACE = 7.296808;
export const FIGUEIRA_BOX = [X, Z, X + PACE * 16, Z + PACE * 16];
const HEIGHTS = [
  [31.4,,,,,,,,,,,,,,,,,],
  [27.3,24.5,,,,,,,,,,,,,,,,],
  [30.6,29.1,,,,,,,,,,,,,,,,],
  [29.6,27.3,30.4,,,,,,,,,,,,,,,],
  [31.1,26.6,30.7,28.4,,,,,,,,,,,,,,],
  [31.8,28.4,31.6,28.1,29.1,,,,,,,,,,,,,],
  [27.8,,29.2,,28.9,26.7,,,,,,,,,,,,],
  [,28,29.7,,29.4,24.2,,,,,,,,,,,,],
  [,,32.2,28.7,29.1,28.8,29.5,,,,,,,,,,,],
  [,,,28.4,27.2,28,28.1,25.7,29.6,,,,,,,,,],
  [,,,32.8,29.3,27.4,29.7,,27.9,27,,,,,,,,],
  [,,,,,24.9,25.6,28.3,27.9,27.3,27.9,27.9,,,,,,],
  [,,,,,,19.2,,27.8,28.5,28.3,,27.4,27.5,30.2,,,],
  [,,,,,,,,26.8,25.9,,27.6,28.2,26.7,26.5,22.2,23.5,],
  [,,,,,,,,,25,27.8,27.9,28,26.8,29.5,28.4,,],
  [,,,,,,,,,,,27,28.3,26,28.3,27.2,27.1,],
  [,,,,,,,,,,,,,,31.1,30.1,29.5,],
];

/** The height of the point of the relief at a place, where it would else be `h`. */
export function figueiraGround(x, z, h) {
  return HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
