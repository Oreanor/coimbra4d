import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { misericordia593House, misericordia593Seeds } from '../lib/town/misericordia593.ts';
import { conchada582House } from '../lib/town/conchada582.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const top = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); return Math.max(...[...kit.finish()].map(([, g]) => { g.computeBoundingBox(); return g.boundingBox!.max.y; })); };
/** Openings of one wall, storey by storey from below. */
const row = (seed: number, wall = 0) => openings(new MeshKit(), of(seed), 2026)[wall].floors.map(f => f.length);

test('every plot of the lane is known by its outline, and only so', () => {
  assert.equal(misericordia593Seeds.length, 26);
  for (const seed of misericordia593Seeds) { const h = of(seed); assert.ok(h, String(seed)); if (seed === 1093771494) continue; /* its body is set with Rua Alto da Conchada */ assert.notEqual(misericordia593House(h), h, String(seed)); const moved = { ...h, outline: h.outline!.slice(1) }; assert.equal(misericordia593House(moved), moved, String(seed)); }
});
test('roofs stand where the laser has them', () => {
  // highest point with chimneys, metres over the sea
  for (const [seed, y] of [[990434348, 102.6], [202773445, 101.6], [1681071685, 101.1], [1653037168, 104.5], [1524924314, 103.3], [50302798, 102], [2089849475, 93.5], [1308233468, 91.4], [1740445682, 86.8]]) {
    const y1 = top(seed); assert.ok(Math.abs(y1 - y) < .5, `${seed}: ${y1}`);
  }
});
test('openings stand in the order the lane shows', () => {
  for (const [seed, rows, wall] of [[990434348, [1], 0], [202773445, [0], 0], [754864120, [2], 0], [528492603, [1], 0], [214035047, [3], 0], [1681071685, [2], 0], [437561999, [1], 0], [603817607, [2], 2], [920155056, [2], 0], [1524924314, [2, 0], 0], [1524924314, [3, 3], 2], [1653037168, [2, 2, 2, 2], 0]] as [number, number[], number][])
    assert.deepEqual(row(seed, wall), rows, String(seed));
});
test('a plot cut anew by some decimetres is still known', () => {
  const h = of(1524924314), near = { ...h, outline: h.outline!.map(([x, z]) => [x + .2, z - .2]) } as House, far = { ...h, outline: h.outline!.map(([x, z]) => [x + 3, z]) } as House;
  assert.notEqual(misericordia593House(near), near); assert.equal(misericordia593House(far), far);
});
test('the covered corner of 3940 stands open and 1933 has two eaves', () => {
  assert.equal(openings(new MeshKit(), of(1524924314), 2026)[0].floors.at(-1)!.length, 0);
  const eaves = conchada582House(of(1093771494)).lidar!.parts!.map(p => p.eaves); assert.ok(eaves[0] - eaves[1] > .9, String(eaves));
});
test('every outline goes round the same way, or its walls would face inwards', () => {
  const area = (r: readonly (readonly [number, number])[]) => r.reduce((sum, [x, z], i) => { const [u, v] = r[(i + 1) % r.length]; return sum + x * v - u * z; }, 0) / 2;
  for (const seed of misericordia593Seeds) { const h = of(seed), now = seed === 1093771494 ? conchada582House(h) : misericordia593House(h); assert.ok(area(now.outline!) < -1, String(seed)); assert.ok(area(h.outline!) < 0, String(seed)); }
});
test('the shed in the low yard and the chimney of 6455 reach as high as the laser has them', () => {
  for (const [seed, y] of [[821588984, 92.95], [906681265, 104.04]]) assert.ok(Math.abs(top(seed) - y) < .3, `${seed}: ${top(seed)}`);
});
