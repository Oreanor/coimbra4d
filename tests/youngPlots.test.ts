import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { stands, type Town } from '../lib/town/city.ts';
import { YEARS } from '../lib/town/years.ts';
import { readOutlines } from '../scripts/town/outlines.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';

// No town, as built into public/ (or the folder PUB), has a house or a building younger than itself. A plot that a plan shows built over may keep today's outline without its year
// (plots.mjs), but before 1873 not that of a house surely later than the plan of about 1880, save a narrow plot like the old ones beside it, which goes on (`plot`, ticket 1144).
const folder = process.env.PUB ?? fileURLToPath(new URL('../public', import.meta.url)), PLAN = 1880;
const late = new Map(readOutlines().filter((o) => (o.age?.[0] ?? 0) > PLAN && !o.plot).map((o) => [outlineSeed(o.m), o]));

for (const { id, year } of YEARS) {
  const file = `${folder}/${id}/town.json.gz`;
  test(`nothing in ${year} is younger than its year`, { skip: !existsSync(file) }, () => {
    const { houses, monuments } = JSON.parse(gunzipSync(readFileSync(file)).toString()) as Town;
    assert.deepEqual(houses.filter((h) => (h.built ?? 0) > year || (h.age?.[0] ?? 0) > year).map((h) => h.at.join()), [], 'houses by their own year');
    assert.deepEqual(monuments.filter((m) => !stands(m, year)).map((m) => m.id), [], 'buildings with a name');
    if (year < 1873) assert.deepEqual(houses.filter((h) => late.has(h.seed)).map((h) => h.at.join()), [], 'outlines of houses later than the plan');
  });
}
