// The ground under Travessa Moura e Sá in 2026, by the laser survey of 2024. The survey's mean of every 12 m had run the lane together with the yards on its west side and the street under the
// concrete wall at its end: the lane lay up to a metre too high before nos. 16-21 and 0.8 m too low before no. 15. Each point of the relief, 7.3 m apart, and the land
// the app draws between them come nearest to the laser here (ticket 1277, dossiers/today/travessa-moura-e-sa/README.md). An empty place: the relief stays.
// Used the way of montarroioGround.mjs.
const X = 262.831, Z = -521.481, PACE = 7.296808;
export const MOURA_BOX = [X, Z, X + PACE * 6, Z + PACE * 10];
const HEIGHTS = [
  [,,106.5,105.6,102,102,102.3,],
  [,105.3,106.6,106.1,105,,,],
  [,106.3,106.7,106.7,103.4,102.8,100.3,],
  [105.3,106.5,,106.2,104.4,,,],
  [106.6,106.3,106.3,106,,,,],
  [107.4,106.1,106.2,105.7,,,,],
  [106.8,107.2,105.9,106.1,,,,],
  [106,,105.9,106,,,,],
  [105.5,105.7,105.9,106.4,,,,],
  [105.1,105.6,105.7,106,,,,],
  [,105.4,105.9,106.4,,,,],
];

/** The height of the point of the relief at a place, where it would else be `h`. */
export function mouraGround(x, z, h) {
  return HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
