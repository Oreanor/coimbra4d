import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { Town } from '../lib/town/city.ts';

// A balcony that several windows share has its two ends counted from the middle of the wall, as the code counts the windows; the tables of fronts give the windows from
// the left end of the wall. On 1 January 2027 the ends stood counted from the window itself at three houses, and a wall cut in two carried its balcony 3.3 m away.
type Opening = { u: number; rail: readonly [number, number] };
const seen: Opening[] = [], mark = "if (o.balcony && o.pane !== 'loggia') {";
let places = 0;
(globalThis as unknown as { balconySpan: (o: Opening) => void }).balconySpan = (o) => { seen.push({ u: o.u, rail: o.rail }); };
registerHooks({ load(url, context, next) {
  const file = next(url, context);
  if (!url.endsWith('/lib/town/houses.ts')) return file;
  const text = String(file.source); places = text.split(mark).length - 1;
  return { ...file, source: text.replace(mark, `if (o.balcony && o.rail) (globalThis as any).balconySpan(o); ${mark}`) };
} });
const { buildHouse } = await import('../lib/town/houses.ts'), { MeshKit } = await import('../lib/town/build.ts');

for (const [year, slice] of [[2026, 'today'], [1960, 'today'], [1934, 'y1934']] as const) test(`${year}: every shared balcony stands before its own window`, () => {
  const town = JSON.parse(gunzipSync(readFileSync(new URL(`../public/${slice}/town.json.gz`, import.meta.url))).toString()) as Town, wrong: string[] = [];
  let all = 0;
  for (const h of town.houses) {
    seen.length = 0;
    buildHouse(new MeshKit(), year === 1960 ? { ...h, lidar: undefined } : h, year, 0, () => h.floor - 0.3);
    all += seen.length;
    for (const o of seen) if (o.u < o.rail[0] - 0.02 || o.u > o.rail[1] + 0.02) wrong.push(`${h.seed} at ${h.at}: window ${o.u.toFixed(2)}, balcony ${o.rail.map((v) => v.toFixed(2)).join(' to ')}`);
  }
  assert.equal(places, 1, 'the place where a balcony is drawn has moved in houses.ts: follow it here');
  assert.ok(all > 30, `only ${all} shared balconies were drawn`);
  assert.deepEqual(wrong, []);
});
