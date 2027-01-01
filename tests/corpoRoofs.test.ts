import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';
import { corpoFront, corpoGable, corpoPlot } from '../lib/town/corpoRoofs.ts';
import { openings } from '../lib/town/houses.ts';

const town: { houses: House[] } = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString());
const house = (seed: number) => town.houses.find((h) => h.seed === seed)!;
const front = (seed: number) => openings(new MeshKit(), house(seed), 2026)[0].floors.map((row) => (row ?? []).length);

test('Corpo de Deus: storeys and bays follow the cards of 2006', () => {
  assert.deepEqual(front(323116672), [3, 3, 3]); // 5379
  assert.deepEqual(front(370180896), [2, 2, 2]); // 7421
  assert.deepEqual(front(1650629252), [5, 3, 3, 3]); // 2911
  assert.deepEqual(front(1134905159), [2, 2]); // 7138
  assert.deepEqual(front(1718200145), [2, 2, 2, 2]); // 5032
  assert.deepEqual(front(316351106), [3, 3, 3, 3]); // 4978
  assert.deepEqual(front(2033625814), [3, 3, 3, 3, 3]); // 4024
  assert.deepEqual(front(819869066), [4, 2, 2, 2]); // 4245
});

test('Corpo de Deus: the storeys end at the surveyed eaves', () => {
  for (const seed of [323116672, 370180896, 1718200145, 819869066, 2033625814]) {
    const h = corpoFront(house(seed)), sum = h.front!.storeyWeights!.reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(h.floor + sum - h.front!.profile!.eaves!) < 0.15, `${seed}: ${h.floor + sum}`);
  }
});

test('Corpo de Deus: dormers of 1558 and 6273, the low end of 2394 and no windows of 6679 behind 3623', () => {
  const caps = (seed: number) => corpoPlot(house(seed)).front!.profile!.measured!.roof.caps!.filter((c) => c.dormer).length;
  assert.equal(caps(258531132), 4);
  assert.equal(caps(168345074), 4);
  assert.deepEqual(corpoPlot(house(406785458)).front!.profile!.parts!.map((p) => p.ridge > 49), [true, false, false]);
  assert.equal(corpoPlot(house(1103426752)).adjoining![0].top, 41.2);
});

test('Corpo de Deus: the gable of 4037 covers the terrace on the street and carries a stack', () => {
  const r = house(1391064109).outline!, roof = corpoGable(house(1391064109), r)!, y = (k: number, [x, z]: readonly number[]) => roof.slopes[k][2] + roof.slopes[k][0] * (x - r[0][0]) + roof.slopes[k][1] * (z - r[0][1]);
  assert.ok(Math.abs(y(0, r[0]) - 58.13) < 0.01 && Math.abs(y(0, r[1]) - 58.13) < 0.01);
  assert.ok(Math.min(y(0, [-219, -138]), y(1, [-219, -138])) < y(0, [-219, -138]) - 1);
  assert.equal(roof.caps!.filter((c) => c.chimney).length, 1);
  assert.equal(corpoGable(house(258531132), r), undefined);
});
