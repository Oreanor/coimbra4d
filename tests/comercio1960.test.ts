import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { House, Town } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';

// Praça do Comércio in 1960: sites/coimbra-timeline/dossiers/year-1960/praca-do-comercio-houses.md.
const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as Town;
/** The plot without what was measured in 2026. */
const of = (seed: number): House => { const h = { ...town.houses.find((q) => q.seed === seed)! }; delete h.lidar; if (h.front?.from === 2026) delete h.front; return h; };
const look = (seed: number, year: number, detail: Detail) => {
  const h = of(seed), kit = new MeshKit(); buildHouse(kit, h, year, detail, () => h.floor - 0.3); let high = -Infinity, n = 0; const names = new Map<string, number>();
  for (const [name, q] of kit.finish()) { assert.ok(name in PALETTE, name); const p = q.getAttribute('position'); n += p.count; names.set(name, p.count); for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getY(i))); high = Math.max(high, p.getY(i)); } }
  return { high, n, names };
};

for (const [name, seed, low, top] of [['№4948', 1403263049, 37, 42], ['№5748', 1312443669, 37, 42], ['№6952', 900171891, 37, 41], ['the corner house with the hoods', 864388281, 36, 39.5], ['№2097 with its lookout', 547384466, 42.4, 44],
  ['№4046', 1940349638, 36, 41], ['№4745', 1625375914, 35.6, 40], ['№6301', 1261539261, 41.6, 46.5], ['№5083', 991302618, 41.8, 47], ['№5165', 825587421, 42.3, 47.5], ['№4567', 374360508, 37.3, 43]] as const) test(`${name}: its height, and lighter from afar`, () => {
  const [near, mid, far] = ([0, 1, 2] as const).map((d) => look(seed, 1960, d));
  for (const b of [near, mid, far]) assert.ok(b.high > low && b.high < top, `${b.high}`);
  assert.ok(near.n > mid.n && mid.n > far.n, `${near.n} ${mid.n} ${far.n}`);
});
test('the dark tiles and the lookout are of 1960 only', () => {
  for (const seed of [1403263049, 1312443669, 374360508]) { assert.ok(look(seed, 1960, 0).names.has('slate'), String(seed)); for (const year of [1934, 2026]) assert.ok(!look(seed, year, 0).names.has('slate'), `${seed} ${year}`); }
  for (const year of [1934, 2026]) assert.ok(look(547384466, year, 0).high < 42.4, String(year));
});
