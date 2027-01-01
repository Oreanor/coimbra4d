import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { facade } from '../src/world3d/landmarks/parts.ts';
import { buildHouse, openingWatch } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';
import { coveredOpenings } from '../scripts/town/covered.mjs';

const door = { u: 0, half: 0.5, y0: 0, y1: 2.1, pane: 'door' };
test('a foot of paint across a door is found, one that stops at its jambs is not', () => {
  const kit = new MeshKit(), f = facade(kit, 0, 0, 0, 1); kit.material = 'limeTan';
  f.block(-3, 3, -0.5, 0.8, 0, 0.03);
  assert.deepEqual(coveredOpenings(kit.parts, [{ f, y: 0, holes: [door] }]).map((c) => c.by), [['limeTan']]);
  const clear = new MeshKit(), g = facade(clear, 0, 0, 0, 1); clear.material = 'limeTan';
  for (const [a, b] of [[-3, -0.54], [0.54, 3]]) g.block(a, b, -0.5, 0.8, 0, 0.03);
  assert.equal(coveredOpenings(clear.parts, [{ f: g, y: 0, holes: [door] }]).length, 0);
});

// On these slopes the base of the house reaches down over storeys under the street; it used to hide their windows (tickets 503, 547).
const SLOPES = [364133668, 469918691, 1676114001, 1410145920, 2140891050, 780413611, 475130294, 1632656205, 1909643153, 467307137];
test('the base of a house on a slope goes round the windows of its lower storeys', () => {
  const file = new URL('../public/today/town.json.gz', import.meta.url); if (!existsSync(file)) return;
  const houses = new Map((JSON.parse(gunzipSync(readFileSync(file)).toString()).houses as House[]).map((h) => [h.seed, h]));
  for (const seed of SLOPES) {
    const h = houses.get(seed); assert.ok(h, `house-${seed} is gone`);
    const kit = new MeshKit(), rows: Parameters<typeof coveredOpenings>[1] = []; openingWatch.set(kit, (f, y, holes) => rows.push({ f, y, holes })); buildHouse(kit, h, 2026, 0);
    assert.ok(rows.some((r) => r.holes.length)); assert.deepEqual(coveredOpenings(kit.parts, rows), [], `house-${seed}`);
  }
});
