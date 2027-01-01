// Houses of today dated before 1934 by a guess, where the town plan of 1934 has open ground (ticket 465). join-1934-vector.mjs asked only about the later ones.
//   node --no-warnings sites/coimbra-timeline/data-in/empty-1934.mjs [--dry]   ->   `houses` and `ages` of data/outlines.json.gz, by the list in empty-1934.json. It can be run again.
// In the list: nothing drawn within five metres of the outline, five houses or more drawn round it (the plan does reach here), no older plan and no large sheet with a house, and a span of
// years that runs past 1934 by itself. Left out: houses dated by their looks or found on a plan. The span now begins in 1935; the year is its middle, at most 1950: a guess, as before.
import { readFileSync, writeFileSync, renameSync } from 'node:fs'; import { gunzipSync, gzipSync } from 'node:zlib';
const HERE = new URL('./', import.meta.url), FILE = new URL('../../../data/outlines.json.gz', HERE), raw = readFileSync(FILE), O = JSON.parse(gunzipSync(raw));
const { houses } = JSON.parse(readFileSync(new URL('empty-1934.json', HERE), 'utf8')); let changed = 0;
for (const [n, { was }] of Object.entries(houses)) {
  const h = O.houses[n], a = O.ages[n];
  if (h[0] !== was[0]) { if (h[0] <= 1934) console.log(n, 'dated anew since, left alone:', h[0]); continue; }
  h[0] = Math.min(1950, Math.floor((1935 + a[1]) / 2)); a[0] = 1935; changed++;
}
console.log(changed, 'of', Object.keys(houses).length, 'dated after 1934');
if (changed && !process.argv.includes('--dry')) {
  if (!readFileSync(FILE).equals(raw)) throw new Error('outlines.json.gz was written meanwhile');
  const f = new URL('../../../data/outlines.json.gz.empty', HERE); writeFileSync(f, gzipSync(JSON.stringify(O), { level: 9 })); renameSync(f, FILE);
}
