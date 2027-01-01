import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { carrington526Seeds } from '../lib/town/carrington526.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;
const top = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); let y = -Infinity; for (const g of slopesOf(kit)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); } return y; };

test('every front of the round finds its house', () => { for (const seed of carrington526Seeds) assert.ok(of(seed), `${seed}`); });

// Openings of the street wall by storey, ground floor first, as counted on the Street View of 2018-2026: seed, wall, rows.
const street: [number, number, number[]][] = [[1871946547, 0, [6, 6, 6, 6, 6]], [1467565407, 0, [6, 2, 2, 1]], [1454542546, 0, [7, 6, 6]], [758878522, 0, [3, 5, 5]], [1080952961, 0, [6, 4, 4]],
  [1883657590, 5, [3, 3, 3]], [1623835892, 2, [3, 4, 6, 6]], [2056700177, 0, [2, 3, 5, 5]], [1577459248, 0, [4, 4, 4, 4]], [1304817460, 0, [2, 2]], [203695560, 0, [4, 4, 4]], [203695560, 1, [0, 1, 2]], [1883657590, 0, [5, 6, 5]], [1843789889, 0, [11, 11]], [829654238, 0, [4, 3]], [1992329892, 0, [3]]];
test('the fronts of Rua Rui Braga Carrington da Costa keep their bays', () => {
  for (const [seed, wall, rows] of street) assert.deepEqual(openings(new MeshKit(), of(seed), 2026)[wall].floors.map(r => r.length), rows, `${seed}`);
});
// Highest point of the roof in the laser of 2024, before chimneys.
test('the roofs stand as high as the laser gives', () => {
  for (const [seed, ridge] of [[1871946547, 118.9], [1467565407, 115.7], [1080952961, 105.5], [1883657590, 103.9], [1577459248, 108.4], [829654238, 96.9], [1457352323, 107.6], [748025192, 98.6], [784804122, 97.2], [1992329892, 114.1], [1843789889, 115.4], [219805321, 110]])
    assert.ok(Math.abs(top(seed) - ridge) < .7, `${seed}: ${top(seed).toFixed(2)} for ${ridge}`);
});
