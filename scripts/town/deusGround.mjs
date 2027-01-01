// The ground under Rua João de Deus and the start of Rua Augusta in 2026, by the laser survey of 2024. The survey's mean of every 12 m had run the street together with the higher street
// behind no. 16, and its pavement before that house lay half a metre to 0.7 m too high: it cut the low window and the door. Each point of the relief, 7.3 m apart,
// has the height with which the land the app draws between them comes nearest to the laser (ticket 611, dossiers/today/rua-joao-de-deus). An empty place: the
// relief stays. Used the way of montarroioGround.mjs.
const X = 649.562, Z = -273.389, PACE = 7.296808;
export const DEUS_BOX = [X, Z, X + PACE * 11, Z + PACE * 18];
const HEIGHTS = [
  [,,,,,,,,,,94.9,94.6,],
  [,,,,,,,,94.3,93.4,93.4,,],
  [,,,,,,,,,,94.2,,],
  [,,,,92.4,92.5,,,,94,,94.8,],
  [,,92.3,92.1,91.8,92.5,92.9,,93.5,94,94.2,94.1,],
  [89.6,90.8,91.2,91.6,92,,,,,93,,,],
  [90.2,91.2,91.2,91.7,91.8,,92.2,,,,,,],
  [90.7,91.2,90.5,90.8,91.2,,,,,,,,],
  [90.3,90.9,89.9,89.6,88.8,88.3,,,,,,,],
  [,,,,88.2,87.1,,,,,,,],
  [,,,,,86.6,,,,,,,],
  [,,,,,,,84.2,,,,,],
  [,,,,85.9,,,83.7,83.5,,,,],
  [,,,,84.8,84.2,,83,82.5,82.9,,,],
  [,,,,,83.5,83.4,81.8,81.5,81.5,82.3,,],
  [,,,,,,82.3,81.1,80.8,81.1,81.5,,],
  [,,,,,,,,,80.8,81.4,82,],
  [,,,,,,,,,,,,],
  [,,,,,,,,,80.5,,,],
];

/** The height of the point of the relief at a place, where it would else be `h`. */
export function deusGround(x, z, h) {
  return HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
