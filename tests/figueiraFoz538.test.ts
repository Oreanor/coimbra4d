import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { figueiraFoz538Seeds } from '../lib/town/figueiraFoz538.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;
const walls = (seed: number) => openings(new MeshKit(), of(seed), 2026).map(w => w.floors.map(r => r.length));
const top = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); let y = -Infinity; for (const g of kit.finish().values()) { g.computeBoundingBox(); y = Math.max(y, g.boundingBox!.max.y); } return y; };

// Openings of each storey on the street, ground floor first, as counted on the views of 2020, March 2022 and January 2023.
const street: Record<number, number[]> = {
  1578276322: [6, 6], 848078004: [3, 3, 3], 2144821220: [3, 3], 859610206: [3, 3], 494756553: [5, 6, 4, 4],
  1745224939: [2, 2, 2], 985443434: [2, 2], 100886319: [2, 2, 2, 2], 1120205550: [3, 3, 3, 3], 757086575: [0, 2, 2, 2],
  1745418821: [0, 2, 2, 2], 142546695: [4, 4, 4], 1370963831: [7, 7, 7],
  522300692: [4, 6, 6, 6, 6, 6, 6], 281680844: [0, 5, 5, 5, 5, 5, 5], 25305116: [0, 5, 5, 5, 5, 5, 5],
};
test('the lower Rua da Figueira da Foz keeps the bays of every front', () => {
  for (const [seed, rows] of Object.entries(street)) { assert.ok(figueiraFoz538Seeds.includes(+seed)); const all = walls(+seed); assert.ok(all.some(w => String(w) === String(rows)), `${seed}: ${rows} / ${all.map(String).join(' | ')}`); }
});
test('the three houses of the long block share the height of their open truss', () => {
  const tops = [522300692, 281680844, 25305116].map(top);
  for (const y of tops) assert.ok(Math.abs(y - 50.1) < .5, tops.map(v => v.toFixed(1)).join());
});
test('low buildings in the yards stay as low as the laser has them', () => {
  for (const [seed, y] of [[1435194605, 24.8], [1100820116, 41.03], [1813261775, 37.8], [433986680, 31.3]]) assert.ok(top(seed) < y + .7, `${seed}: ${top(seed).toFixed(1)}`);
});
