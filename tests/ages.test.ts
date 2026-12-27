import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { EPOCHS, UNDATED, ageMap, ageOf, countAges, epochOf } from '../lib/town/ages.ts';
import type { House, Town } from '../lib/town/city.ts';

const house = (x: number, z: number, more: Partial<House> = {}): House => ({ at: [x, z], turn: 0, w: 6, d: 10, floor: 0, foot: 0, floors: 2, seed: 1, ...more });

test('every year has one epoch, and they follow each other', () => {
  for (const [year, i] of [[1100, 0], [1880, 0], [1881, 1], [1918, 1], [1919, 2], [1945, 2], [1946, 3], [1980, 4], [2000, 5], [2001, 6], [2026, 6]]) assert.equal(epochOf(year), i, String(year));
});

test('the map has each house with its own epoch inside its walls, a border for the eaves, and nothing in the street', () => {
  // (they look north and lie behind their front: to the south)
  const houses = [house(-3, 0, { built: 1700, age: [1600, 1800, 'C'] }), house(3, 0, { built: 1990, age: [1981, 1990, 'C'] }), house(20, 0)], map = ageMap({ houses }, 200, 0.5, [0, 0]), at = (x: number, z: number) => map[Math.floor((z + 50) / 0.5) * 200 + Math.floor((x + 50) / 0.5)];
  assert.equal(at(-3, 5), 1); assert.equal(at(3, 5), 6); assert.equal(at(20, 5), UNDATED);
  assert.equal(at(-0.4, 5), 1); assert.equal(at(0.4, 5), 6);
  assert.equal(at(-3, -0.3), 1); assert.equal(at(-3, -2), 0); assert.equal(at(12, 5), 0);
});

test('the town of today has a year for every house, and the counts are those of its houses', () => {
  const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as Town, counts = countAges(town);
  assert.equal(counts.reduce((a, b) => a + b, 0), town.houses.length);
  assert.equal(counts[EPOCHS.length], 0);
  for (const h of town.houses) { const { built, age: [from, to] } = ageOf(h)!; assert.ok((from ?? -9999) <= built && built <= to, `${h.at}: ${from} ${built} ${to}`); }
});

test('a name is hidden by the house before it, not by its own nor by one it stands higher than', async () => {
  const { Solids } = await import('../lib/town/solids.ts');
  // (a row of houses 20 m before the eye, the place 80 m away on a house of its own)
  const solids = new Solids({ houses: [house(0, -30, { w: 40 }), house(0, -90)], monuments: [], walls: [] });
  assert.equal(solids.hides([0, 0, 1.7], [0, -85, 9]), true);
  assert.equal(solids.hides([0, 0, 40], [0, -85, 9]), false);
  assert.equal(solids.hides([50, 0, 1.7], [50, -85, 9]), false);
  assert.equal(new Solids({ houses: [house(0, -90)], monuments: [], walls: [] }).hides([0, 0, 1.7], [0, -85, 9]), false);
});
