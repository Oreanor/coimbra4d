// The ground at the upper bend of Rua Coelho da Rocha in 2026, by the laser survey of 2024. The bend and the yards north of it stand on walls six metres over the footpath
// Rua da Coutada; the survey's mean of every 12 m had run the two together, and the yards lay two to four metres too low. Each point of the relief, 7.3 m apart, and the land
// the app draws between them come nearest to the laser here (ticket 1289, dossiers/today/coelho-da-rocha/relief-1289.md). An empty place: the relief stays.
// Used the way of montarroioGround.mjs.
const X = -1145.453, Z = 251.981, PACE = 7.296808;
export const COELHO_BOX = [X, Z, X + PACE * 6, Z + PACE * 12];
const HEIGHTS = [
  [,,,,,39.4,,],
  [,,,39.7,36.7,38.9,37.2,],
  [,,51.7,41.5,,38.5,37,],
  [,,48,40.7,,36.2,35,],
  [,,47.4,41.1,36.1,37.2,35,],
  [,,45.9,40.6,36.1,37.2,32.5,],
  [,,41.9,39.6,37.1,34.7,30.4,],
  [,44.8,41.6,39.4,38.3,35.5,31.3,],
  [39.9,42,41,40.2,37.3,31.2,26.9,],
  [42.2,41.1,40.7,40.4,38.1,32,28.9,],
  [42.7,42.9,38.9,41,38,30.4,29.2,],
  [42.5,39.8,39.1,40,36.3,30.2,29.7,],
  [38.9,38.6,39,34,31.3,30.8,30.8,],
];

/** The height of the point of the relief at a place, where it would else be `h`. */
export function coelhoGround(x, z, h) {
  return HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
