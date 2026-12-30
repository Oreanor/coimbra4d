import { CITY } from '../cities/active.ts';

const localDay = new Intl.DateTimeFormat('en-GB', {
  timeZone: CITY.timeZone, day: 'numeric', month: 'numeric',
});

/** Today's calendar day in the city, at the selected local mean solar hour in the snapshot year. */
export function momentOf(hour: number, lng: number, year: number, now = new Date()) {
  const parts = localDay.formatToParts(now);
  const month = Number(parts.find(p => p.type === 'month')!.value) - 1;
  const day = Number(parts.find(p => p.type === 'day')!.value);
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  // February 29 in a non-leap snapshot falls back to February 28.
  if (date.getUTCMonth() !== month) date.setUTCDate(0);
  return new Date(date.getTime() + (hour - lng / 15) * 3_600_000);
}

/** Between two hours, the short way: from 23 to 0 is one hour onward, from 0 to 23 one hour back. `k` 0 … 1 */
export function roll(from: number, to: number, k: number) {
  let on = ((to - from) % 24 + 24) % 24;
  if (on > 12) on -= 24;
  const e = k * k * (3 - 2 * k);
  return ((from + on * e) % 24 + 24) % 24;
}
export const clock = (hour: number) => `${Math.floor(hour)}:00`;
/** The hour as the dial shows it while it goes over: 16:00 at rest, 16:30 halfway to the next. */
export const clockAt = (hour: number) => {
  const h = ((hour % 24) + 24) % 24, whole = Math.floor(h + 1e-9);
  return `${whole}:${String(Math.min(59, Math.floor((h - whole) * 60 + 1e-6))).padStart(2, '0')}`;
};
