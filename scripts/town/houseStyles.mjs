// node scripts/town/houseStyles.mjs [output.tsv] — read existing snapshots only.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { CITY, YEARS } from '../../cities/active.ts';
import { houseProfile } from '../../lib/town/houses.ts';
import { layouts } from '../../lib/architecture/styles.ts';
import { todayOutlines } from './seen.mjs';
import { outlineSeed } from './plots.mjs';

const numbers = new Map(todayOutlines().map((o, no) => [outlineSeed(o.m), no]));
const rows = [['city','epoch','year','index','no','seed','x','z','kind','layout','label','style','builder','front','streetWalls']];
const counts = new Map();
for (const { id, year } of YEARS) {
  const town = JSON.parse(gunzipSync(readFileSync(new URL('../../public/' + id + '/town.json.gz', import.meta.url))));
  if (town.year !== year) throw Error('Unexpected snapshot year in ' + id);
  for (const [index, house] of town.houses.entries()) {
    const { layout, style, builder } = houseProfile(house, year);
    const no = id === CITY.presentEpoch && house.outline ? numbers.get(house.seed) : undefined;
    rows.push([CITY.id, id, year, index, no, house.seed, ...house.at, house.kind,
      layout, layout && layouts[layout].name, style, builder, Number(!!house.front), Number(!!house.streetWalls?.length)]);
    const key = layout ?? 'special/' + builder;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
}
if (process.argv[2]) writeFileSync(process.argv[2], rows.map(r => r.join('\t')).join('\n') + '\n');
console.log(rows.length - 1, Object.fromEntries(counts));
