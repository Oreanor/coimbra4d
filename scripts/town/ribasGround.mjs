// The ground under Rua de Sobre Ribas, by the laser survey of 2024. The lane goes along the edge of a cliff; the survey's mean of every 12 m had run the two together, and before the
// palace of Sub-Ripas the lane lay up to 1.3 m too low. Each point of the relief, 7.3 m apart, and the land the app draws between them come nearest to the laser here (ticket 1322,
// dossiers/today/rua-de-sobre-ribas/relief-1322.md). The line of the lane is the same since the Middle Ages; that its height is too is a guess. From 1570 on the land round it is
// that of today, before that the yards on its upper side lie otherwise: hence two lists. An empty place: the relief stays. Used the way of seNovaGround.mjs, with the year.
const X = -233.352, Z = -98.266, PACE = 7.296808;
export const RIBAS_BOX = [X, Z, X + PACE * 5, Z + PACE * 15];
/** From the first lane on this line (data/streets.json). */
export const RIBAS_FROM = 900;
const LATE = [
  [,,58.2,62.3,61.9,62.6,],
  [,,58.4,62.4,60.9,,],
  [,53,58.6,60.7,,63.4,],
  [,56.7,58.5,59.5,61.8,63.7,],
  [52.2,56.9,57.1,58.5,62,,],
  [52.8,55.1,56.5,59.5,,,],
  [53.8,54.1,56.3,53.7,,,],
  [50.6,52.9,53.4,53.7,,,],
  [50.3,51.9,53.2,53.7,,,],
  [50.1,51.8,53.6,54,,,],
  [49.2,51.1,52.9,54.6,,,],
  [49.9,52.4,52.4,53,55.2,,],
  [,50.9,,52.8,,,],
  [,49.6,51.6,52.3,54.1,,],
  [,,50.5,51.1,53.5,55.7,],
  [,,47.5,49.5,51.5,52.2,],
];
const EARLY = [
  [,,57.9,61.9,,62.8,],
  [,,60.1,61.7,61.1,,],
  [,54.7,59.8,60.3,61.3,,],
  [,56.1,58.2,59,60.9,,],
  [52.3,56.9,57.3,58.6,61.8,,],
  [52.5,55.3,56.5,59.2,,,],
  [52.2,54.2,53.4,57.6,,,],
  [51.4,53.3,52.4,55.8,,,],
  [,,,,,,],
  [49.7,51.6,,55,,,],
  [49.7,51.7,52.9,54.5,,,],
  [48.7,51.2,52.4,53.3,55.3,,],
  [,50.8,,,,,],
  [,,,,54.1,,],
  [,,50.5,51.2,53.5,55.6,],
  [,,47.5,49.5,51.4,52.3,],
];

// The walled garden across the lane from the Torre de Anto stands on its own wall (lib/town/monuments/antoYard.ts, from 1934: YARD_FROM): under it the land stays as low as the lane at the
// wall's foot, by the same survey, or it would come out of the ground before the wall (ticket 1200). Row, column, height.
const YARD_FROM = 1934, YARD = [[3, 4, 60.3], [4, 4, 60.2], [5, 3, 57.2]];

/** The height of the point of the relief at a place in a year, where it would else be `h`. */
export function ribasGround(x, z, h, year) {
  if (year < RIBAS_FROM) return h;
  const row = Math.round((z - Z) / PACE), column = Math.round((x - X) / PACE), yard = year >= YARD_FROM && YARD.find(([j, i]) => j === row && i === column);
  return yard ? yard[2] : (year < 1570 ? EARLY : LATE)[row]?.[column] ?? h;
}
