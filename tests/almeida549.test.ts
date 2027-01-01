import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { almeida549Seeds } from '../lib/town/almeida549.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;
const walls = (seed: number) => openings(new MeshKit(), of(seed), 2026).map(w => w.floors.map(r => r.length));
const top = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); let y = -Infinity; for (const g of kit.finish().values()) { g.computeBoundingBox(); y = Math.max(y, g.boundingBox!.max.y); } return y; };

// Openings of each storey on the street, ground floor first, as counted on the views of September 2026.
const street: Record<number, number[]> = {
  18735325: [4, 4, 4, 4], 1113858292: [3, 3, 3], 2071938637: [4, 2, 2], 325218193: [3, 2, 2], 1351172924: [3, 3], 291847896: [3, 3, 2],
  1432058410: [3, 3, 3], 46155675: [3, 3], 1199964701: [3, 3, 2], 1124770674: [4, 3, 3], 1654086675: [2, 3], 25231142: [6, 6],
  1571262299: [8, 6, 6, 6], 1067546447: [4, 4], 1466364096: [2, 3, 3, 3], 1122261766: [3, 3], 935627327: [6, 4], 642058395: [3, 3],
  2039054743: [4, 4], 1628683101: [5, 4, 4, 4], 657719360: [3, 2, 3],
};
test('the first part of Rua António José de Almeida keeps the bays of every front', () => {
  for (const [seed, rows] of Object.entries(street)) { assert.ok(almeida549Seeds.includes(+seed)); const all = walls(+seed); assert.ok(all.some(w => String(w) === String(rows)), `${seed}: ${rows} / ${all.map(String).join(' | ')}`); }
});
// Side walls seen from the street through the passages: nº 43 of 2182 and the east wall of 2799.
test('the side walls with entrances keep their lights', () => {
  for (const [seed, rows] of [[18735325, [0, 3, 3, 3]], [1067546447, [3, 3]]] as const) { const all = walls(seed); assert.ok(all.some(w => String(w) === String(rows)), `${seed}: ${all.map(String).join(' | ')}`); }
});
test('the left wing of nº 48A has two balconies and the entrance nº 58 has its steps', () => {
  /** Distances out from a wall of the outline, along it and up from the floor, of all points in a material. */
  const points = (seed: number, edge: number, material: string) => {
    const h = of(seed), ring = h.outline!, kit = new MeshKit(), [a, b] = [ring[edge], ring[(edge + 1) % ring.length]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = [b[0] - a[0], b[1] - a[1]].map(v => v / l);
    buildHouse(kit, h, 2026, 0); const g = kit.finish().get(material); assert.ok(g, `${seed}: ${material}`); const p = g.attributes.position, side = Math.sign(ring.reduce((sum, [x, z], i) => { const [X, Z] = ring[(i + 1) % ring.length]; return sum + x * Z - X * z; }, 0));
    return Array.from({ length: p.count }, (_, i) => { const x = p.getX(i) - a[0], z = p.getZ(i) - a[1]; return { u: x * c[0] + z * c[1], out: side * (x * c[1] - z * c[0]), y: p.getY(i) - h.floor }; });
  };
  const rail = points(1571262299, 0, 'ironWhite').filter(p => p.out > .8 && p.out < 1.1 && p.u > 3.3 && p.u < 8.3);
  for (const foot of [4.95, 7.65]) assert.ok(rail.some(p => p.y > foot && p.y < foot + 1.1), `balcony at ${foot}`);
  const steps = points(1466364096, 4, 'limeTan').filter(p => p.out > 1 && p.out < 2.7 && p.y > .1 && p.y < 1.1);
  assert.ok(new Set(steps.map(p => p.y.toFixed(1))).size >= 5, 'steps');
});
// Highest point by the laser of 2024, metres over the sea. Chimneys and gables may go a little over the ridge.
test('houses that stood one to four storeys too high come down to the laser', () => {
  for (const [seed, y] of [[1571262299, 112.6], [1466364096, 112.9], [1067546447, 109.1], [1122261766, 110.7], [657719360, 114.6], [935627327, 108.9], [2039054743, 109.5]]) assert.ok(top(seed) < y + 1, `${seed}: ${top(seed).toFixed(1)}`);
});
test('sheds in the yards stay as low as the laser has them', () => {
  for (const [seed, y] of [[460313686, 85.3], [712295297, 88.3], [13760130, 94.8], [860421463, 92.1], [1755513840, 89.7], [860128670, 96.8]]) assert.ok(top(seed) < y + .7, `${seed}: ${top(seed).toFixed(1)}`);
});
