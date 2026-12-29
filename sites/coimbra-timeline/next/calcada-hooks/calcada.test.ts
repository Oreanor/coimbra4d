import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House, Town } from '../lib/town/city.ts';
import { frontOf, onCalcada } from '../lib/town/fronts.ts';
import { styleOf } from '../lib/town/houses.ts';
import { isPavilion } from '../lib/town/pavilion.ts';

const read = (id: string) => JSON.parse(gunzipSync(readFileSync(new URL(`../public/${id}/town.json.gz`, import.meta.url))).toString()) as Town;

test('the known fronts of Rua Ferreira Borges each find their house', () => {
  for (const [id, year, least] of [['y1934', 1934, 20], ['today', 2026, 20]] as const) {
    const houses = read(id).houses, known = houses.filter((h) => frontOf(h, year));
    assert.ok(known.length >= least, `${year}: ${known.length} known fronts`);
    assert.ok(known.every(onCalcada), `${year}: a known front that is not on the main street: ${known.filter((h) => !onCalcada(h)).map((h) => h.at.join())}`);
    assert.equal(new Set(known.map((h) => frontOf(h, year))).size, known.length, `${year}: one front on two houses`);
  }
});
test('a narrow building that stands alone is a low pavilion, and never a tower', () => {
  const houses = read('today').houses, low = houses.filter((h) => isPavilion(h, 2026));
  assert.ok(low.length > 40, `${low.length} pavilions`); assert.ok(low.every((h) => h.floors === 1));
  // the one on the quay by the bridge
  assert.ok(low.some((h) => Math.hypot(h.at[0] + 304, h.at[1] - 288) < 8), 'none by the bridge');
});
test('a town is not rebuilt at once: in 1660 some houses of the old quarters keep their old fronts, in 1777 hardly any', () => {
  const plain = (h: House) => !h.built && (h.kind === 'house' || h.kind === 'shop'), share = (id: string) => { const all = read(id).houses.filter(plain); return all.filter((h) => h.old).length / all.length; };
  assert.ok(share('y1660') > 0.2 && share('y1660') < 0.45, `1660: ${share('y1660')}`); assert.ok(share('y1777') < 0.08, `1777: ${share('y1777')}`); assert.equal(share('y1873'), 0);
  const old = read('y1660').houses.filter((h) => h.old), then = new Set(old.map((h) => h.seed)), there = new Set(read('y1660').houses.map((h) => h.seed));
  assert.ok(old.every((h) => styleOf(h, 1660) === 'medieval')); assert.ok(read('y1777').houses.every((h) => !h.old || !there.has(h.seed) || then.has(h.seed)), 'a new front has turned old');
});
