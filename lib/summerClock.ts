// One day for everybody who looks: the 28th of July, with the moon all but full in the night after it.
// Keep the night continuous across midnight. The shared summer light uses 2026,
// the star field uses the same solar hour in the year of the snapshot.

/** The moment of that day when it is so late by the sun at a longitude: noon is when the sun stands highest. */
export const momentOf = (hour: number, lng: number, year = 2026) =>
  new Date(Date.UTC(year, 6, 28) + (hour + (hour < 12 ? 24 : 0) - lng / 15) * 3_600_000);

/** Between two hours, the short way: from 23 to 0 is one hour onward, from 0 to 23 one hour back. `k` 0 … 1 */
export function roll(from: number, to: number, k: number) {
  let on = ((to - from) % 24 + 24) % 24;
  if (on > 12) on -= 24;
  const e = k * k * (3 - 2 * k);
  return ((from + on * e) % 24 + 24) % 24;
}
export const clock = (hour: number) => `${Math.floor(hour)}:00`;
