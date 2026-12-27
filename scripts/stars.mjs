// node scripts/stars.mjs tmp/hyg_v41.csv
// https://raw.githubusercontent.com/astronexus/HYG-Database/main/hyg/CURRENT/hygdata_v41.csv
import { readFileSync, writeFileSync } from 'node:fs';

const [header, ...rows] = readFileSync(process.argv[2], 'utf8').trimEnd().split(/\r?\n/);
const columns = header.replaceAll('"', '').split(',');
const fields = ['id', 'ra', 'dec', 'mag', 'ci', 'pmra', 'pmdec'].map(name => columns.indexOf(name));
const stars = [];
for (const row of rows) {
  const cells = row.split(',');
  if (cells.length !== columns.length) throw Error('Unexpected HYG row: ' + row);
  const [id, ra, dec, mag, bv, east, north] = fields.map(i => Number(cells[i]));
  if (!id || !cells[fields[3]] || mag > 6.5) continue; // omit the Sun
  const star = [Math.round(ra * 15e4), Math.round(dec * 1e4), Math.round(mag * 100),
    Math.round(bv * 100), Math.round(east), Math.round(north)];
  if (!star.every(Number.isFinite)) throw Error('Invalid HYG star: ' + row);
  stars.push(star);
}
stars.sort((a, b) => a[2] - b[2]);
const catalogue = {
  source: 'HYG 4.1 by David Nash (Astronexus) https://github.com/astronexus/HYG-Database/tree/main/hyg/CURRENT',
  license: 'CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/',
  changes: 'V <= 6.5 excluding Sol, sorted and rounded. J2000 RA and Dec (0.0001 deg), V and B-V (0.01 mag), proper motion east and north (mas/yr).',
  stars: stars.flat(),
};
writeFileSync(new URL('../data/stars.json', import.meta.url), JSON.stringify(catalogue) + '\n');
console.log(stars.length, 'stars');
