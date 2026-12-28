// The points of the timeline, and what the river was in each: the land itself is another in every one of them.

/** Its folder in public/ is its id. */
export const YEARS = [
  { id: 'aeminium', year: 100 },
  { id: 'y650', year: 650 },
  { id: 'qulumriya', year: 1000 },
  { id: 'kingdom', year: 1185 },
  { id: 'y1395', year: 1395 },
  { id: 'y1500', year: 1500 },
  { id: 'y1570', year: 1570 },
  { id: 'y1660', year: 1660 },
  { id: 'y1777', year: 1777 },
  { id: 'y1873', year: 1873 },
  { id: 'y1934', year: 1934 },
  { id: 'today', year: 2026 },
] as const;

/**
 * At the bridge, m over the sea: the summer water, and the plain and low town beside it. Published: the water 11.9 in 1513 and 17.05 in
 * 1872 (Alarcão 2012), 2–3 at the start of our era (Loureiro, after Rossa 2001; others would have it nearer 4.5: taken between), 18 behind
 * today's weir (Lopes); the ground under and in S. Domingos 8.2–10.2 before 1230, 12.1 and 13 in the 16th century, 17 about 1800
 * (Almeida and others 2013, fig. 5). What lies between these is A GUESS of even rise.
 */
export const RIVER: readonly (readonly [year: number, water: number, plain: number])[] = [
  [100, 3.5, 8.6], [1000, 6.5, 9.2], [1230, 7.8, 9.6], [1320, 9, 10.6], [1513, 11.9, 12.6], [1600, 13, 13.8], [1700, 14.5, 15.4], [1800, 16, 17], [1872, 17, 18.1], [1981, 17, 18.5], [1982, 18, 18.6]];
function riverAt(year: number, column: 1 | 2) {
  const k = RIVER.findIndex(([y]) => y >= year);
  if (k < 1) return (k < 0 ? RIVER.at(-1)! : RIVER[0])[column];
  const a = RIVER[k - 1], b = RIVER[k];
  return a[column] + (b[column] - a[column]) * (year - a[0]) / (b[0] - a[0]);
}
export const waterIn = (year: number) => riverAt(year, 1);
export const plainIn = (year: number) => riverAt(year, 2);
export { waterIn as riverIn };
