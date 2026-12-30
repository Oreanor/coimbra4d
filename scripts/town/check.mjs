// The big check of what is drawn, year by year: streets that stop just short of one another or poke out beyond the one they join, houses that stand on a roadway or in one another.
//   node --experimental-strip-types scripts/town/check.mjs [today y1934 …] [--from=folder with built years; none: public/] [--streets: those of data/streets.json in place of the built ones] [--all: every place, not the first ten]
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { endsAmiss, onRoads, waysOf } from './wayChecks.mjs';
export { endsAmiss, onRoads, waysOf } from './wayChecks.mjs';
import { cityIn } from '../../lib/town/city.ts';
import { joined } from './ends.mjs';
import { fitted } from './widths.mjs';
import { YEARS } from '../../lib/town/years.ts';

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const args = process.argv.slice(2), from = args.find((a) => a.startsWith('--from='))?.slice(7) ?? fileURLToPath(new URL('../../public', import.meta.url)), names = args.filter((a) => !a.startsWith('--')), most = args.includes('--all') ? Infinity : 10;
  const data = (f) => JSON.parse(readFileSync(new URL(`../../data/${f}.json`, import.meta.url), 'utf8')), city = args.includes('--streets') ? { streets: data('streets'), walls: [], monuments: [], quarters: [] } : null;
  const list = (title, all, say) => { console.log(`  ${title}: ${all.length}`); for (const it of all.slice(0, most)) console.log('    ' + say(it)); }, p = (at) => at.map(Math.round).join(',');
  for (const { id, year } of YEARS) {
    if (names.length && !names.includes(id)) continue;
    const town = JSON.parse(gunzipSync(readFileSync(`${from}/${id}/town.json.gz`)).toString()), ways = waysOf(city ? fitted(joined(cityIn(city, year).streets, year), town.houses, year) : town.streets, year), { gaps, stubs } = endsAmiss(ways);
    console.log(id); list('stop short', gaps, (g) => `${g.id} > ${g.other} by ${g.off.toFixed(1)} at ${p(g.at)}`); list('stand out', stubs, (g) => `${g.id} beyond ${g.other} by ${g.off.toFixed(1)} at ${p(g.at)}`);
    list('houses on a roadway', onRoads(town.houses, ways), (h) => `${h.house.outline ? 'outline' : 'plot'} ${p(h.house.at)} on ${h.id} by ${h.off.toFixed(1)}`);
  }
}
