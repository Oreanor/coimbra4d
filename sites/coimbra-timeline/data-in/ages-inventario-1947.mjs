// The centuries of ages-inventario-1947.json (ticket 430) put into data/outlines.json.gz: `ages` gets the century as its bounds, `built` the middle of them, which stands for the century
// and not for a known year. The oldest plan with a house and the works INE dates stay as they are. It can be run again.
//   node --no-warnings sites/coimbra-timeline/data-in/ages-inventario-1947.mjs [--dry]
import { readFileSync, writeFileSync, renameSync } from 'node:fs'; import { gunzipSync, gzipSync } from 'node:zlib';
const HERE = new URL('./', import.meta.url), FILE = new URL('../../../data/outlines.json.gz', HERE), raw = readFileSync(FILE), O = JSON.parse(gunzipSync(raw));
const { houses } = JSON.parse(readFileSync(new URL('ages-inventario-1947.json', HERE), 'utf8'));
for (const [n, [from, to]] of Object.entries(houses)) {
  const [, , , since = 0, over] = O.ages[n], was = JSON.stringify([O.houses[n][0], O.ages[n]]);
  O.houses[n][0] = Math.floor((from + to) / 2); O.ages[n] = over ? [from, to, 'B', since, over] : [from, to, 'B', since, 0].slice(0, O.ages[n].length);
  console.log(n, was, '->', JSON.stringify([O.houses[n][0], O.ages[n]]));
}
if (!process.argv.includes('--dry')) { if (!readFileSync(FILE).equals(raw)) throw new Error('outlines.json.gz was written meanwhile'); const f = new URL('../../../data/outlines.json.gz.ages', HERE); writeFileSync(f, gzipSync(JSON.stringify(O), { level: 9 })); renameSync(f, FILE); }
