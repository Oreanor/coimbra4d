// Which surveys of data-in reach the baked town of 2026, and why the others do not.
// node sites/coimbra-timeline/review/check-surveys.mjs [town.json.gz ...]
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const root = new URL('../../../', import.meta.url);
const text = (path) => readFileSync(new URL(path, root), 'utf8');
const files = [...text('scripts/town/present.mjs').matchAll(/data-in\/([a-z-]+-2026\.json)/g)].map((m) => m[1]);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const towns = process.argv.slice(2);

for (const path of towns.length ? towns : [new URL('public/today/town.json.gz', root)]) {
  const lots = new Map(JSON.parse(gunzipSync(readFileSync(path))).houses.map((h) => [h.seed, h]));
  let applied = 0, all = 0;
  for (const file of files) {
    const rows = JSON.parse(text('sites/coimbra-timeline/data-in/' + file));
    if (!Array.isArray(rows)) continue;
    for (const row of rows) {
      const h = lots.get(row.seed);
      all++;
      if (h && (row.adjoining ? same(h.adjoining, row.adjoining) : same(h.front?.profile, row.profile))) {
        applied++;
        continue;
      }
      console.log(file, row.seed, !h ? 'нет дома' : [
        h.floor !== row.floor && 'пол ' + row.floor + ' → ' + h.floor,
        !same(h.outline, row.outline) && 'другой контур',
        h.front && 'другой фасад',
        row.sourceFloors != null && h.floors !== row.sourceFloors && 'другая этажность',
      ].filter(Boolean).join(', '));
    }
  }
  console.log(String(path), 'применено', applied, 'из', all);
}
