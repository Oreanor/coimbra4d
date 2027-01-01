import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { republica570Seeds, republicaPlot } from '../lib/town/republica570.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const top = (seed: number, year = 2026) => { const kit = new MeshKit(); buildHouse(kit, of(seed), year, 0); let y = -Infinity; for (const g of kit.finish().values()) { g.computeBoundingBox(); y = Math.max(y, g.boundingBox!.max.y); } return y; };

test('every plot of the square is known by its outline', () => {
  for (const seed of republica570Seeds) { const h = of(seed); assert.ok(h, String(seed)); if (seed !== 509185176) assert.notEqual(republicaPlot(h), h, String(seed)); } // (509185176 keeps its surveyed roof, only the front is drawn)
  const h = of(162643829); assert.equal(republicaPlot({ ...h, outline: h.outline!.slice(1) }).lidar, h.lidar);
});
test('the ridges and flat roofs stand where the laser has them', () => {
  for (const [seed, y, by] of [[162643829, 83.6, .6], [1996907827, 82.9, .4], [2033036508, 85.7, .6], [2048413187, 84.8, .4], [1592483796, 85.7, .6], [1014671765, 70.6, .3], [1749045585, 69.8, .3], [1081666699, 80.1, .3], [1811241447, 69.8, .3], [812444158, 74, .3]] as const)
    assert.ok(Math.abs(top(seed) - y) < by, `${seed}: ${top(seed)}`);
});
test('other years keep their own houses', () => {
  const h = of(2048413187), kit = new MeshKit(); buildHouse(kit, h, 1997, 0);
  assert.ok(kit.finish().size > 0); assert.ok(top(2048413187, 1997) < 84);
});
