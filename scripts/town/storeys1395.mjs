// The way from the cathedral square to the palace and the castle about 1395, ticket 390: 14 of its 17 houses in the crown's register have one storey (data/storeys-1395.json).
import { readFileSync } from 'node:fs';

export const strip = JSON.parse(readFileSync(new URL('../../data/storeys-1395.json', import.meta.url), 'utf8'));

const away = ([x, z], line) => Math.min(...line.slice(1).map(([c, d], i) => { const [a, b] = line[i], u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - u * t, z - b - v * t); }));
/** The houses whose nearest street is one of the strip. */
export const onStrip = (houses, streets) => { const ways = streets.filter((s) => s.line.length > 1), ours = new Set(strip.streets);
  return houses.filter((h) => { let best, least = Infinity; for (const s of ways) { const d = away(h.at, s.line); if (d < least) { least = d; best = s; } } return ours.has(best?.id) && least < (best.width ?? 0) / 2 + 12; }); };
/** The ground stands so high round it that one storey would be buried (plots.mjs, settle). */
const buried = (h) => Math.max(...(h.land ?? [0]).flat()) > 2.7 - 0.9 + 0.1;

/** About 1395 all but a few of its houses have one storey: the corner houses and the broadest keep two, and those the slope would cover. Nobody gets a storey more. */
export function lowTowardsCastle(houses, streets, year) {
  if (year < strip.from || year >= strip.to) return houses;
  const row = onStrip(houses, streets).filter((h) => h.kind !== 'tower'), [one, two] = strip.shares, tall = row.filter((h) => h.floors > 1);
  const first = (h) => (buried(h) ? 100 : 0) + (h.open?.length ? 3 : 0) + h.w, keep = new Set(tall.sort((a, b) => first(b) - first(a) || a.seed - b.seed).filter((h, i) => i < Math.round(row.length * two / (one + two)) || buried(h)).map((h) => h.seed)), ours = new Set(row.map((h) => h.seed));
  return houses.map((h) => !ours.has(h.seed) || h.floors < 2 ? h : { ...h, floors: keep.has(h.seed) ? 2 : 1 });
}
