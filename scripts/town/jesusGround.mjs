// The ground under Rua Frei Tomé de Jesus in 2026, by the laser survey of 2024.
// The survey's mean of every 12 m sloped across the street from the yards on the south to those on the north: the road lay 0.5-1 m too low, the forecourts
// of 1744, 1720 and 2607 stood up to 1 m too high and hid the plinths. Each point of the relief, 7.3 m apart, has the height with which the land drawn
// between them comes nearest to the laser (ticket 591, dossiers/today/rua-frei-tome-de-jesus/591.md). An empty place: the relief stays.
// Used the way of montarroioGround.mjs, after almeidaGround.mjs.
const X = -233.352, Z = -660.120, PACE = 7.296808;
export const JESUS_BOX = [X, Z, X + PACE * 22, Z + PACE * 9];
const HEIGHTS = [
  [,,,,,,,,76.3,75.9,73.8,72.2,,,,,,,,,,,,],
  [,,77.2,,77,77.3,,,77.6,,75.3,75.3,74.3,,73.4,72,,,,,,,,],
  [78.6,78.1,79,77.9,79.9,79.1,78.7,79.3,78.1,78.2,,77.1,,75.9,74.6,74.8,76.4,74.7,72.2,,,,,],
  [,,,78.1,,78.3,77.5,77.7,77.7,78.2,78.8,,77.5,76.7,76.6,76.3,,,74.7,75.1,,72.7,,],
  [80.9,80.6,80.6,79.7,79.8,79.5,79.2,80.5,,79.1,,79.1,79.3,,77.9,77.6,,76.5,74.9,75.1,75.2,74.7,75.4,],
  [80.6,80.1,79.6,78.8,,80,,79.7,80.1,79.9,80.2,79.2,79.6,,79.9,79.1,79.2,77.9,77.4,76.9,76.5,76.7,75.3,],
  [81.1,,,,,,,,,81,81.2,80.2,80.3,80.1,79.9,79.1,79.1,79.3,79,78.7,78,77.5,78,],
  [,,,,,,,,,,,,,79.1,76.9,76.1,78.4,78.2,78.2,78.6,,77.7,78,],
  [,,,,,,,,,,,,,,,,,79.2,79.3,79.3,,78.4,79.3,],
  [,,,,,,,,,,,,,,,,,,,78.2,77,77.3,82.2,],
];

/** The height of the point of the relief at a place, where it would else be `h`. */
export function jesusGround(x, z, h) {
  return HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
