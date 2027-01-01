import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { bandeira544Seeds } from '../lib/town/bandeira544.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;
const walls = (seed: number) => openings(new MeshKit(), of(seed), 2026).map(w => w.floors.map(r => r.length));
const top = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); let y = -Infinity; for (const g of kit.finish().values()) { g.computeBoundingBox(); y = Math.max(y, g.boundingBox!.max.y); } return y; };

// Openings of each storey on the avenue, ground floor first, as counted on the views of June and September 2026 (nº 45: August 2014).
const street: Record<number, number[]> = {
  353272931: [4, 4, 0], 484510057: [3, 1, 3], 1738431212: [1, 1], 1378608836: [3, 4],
  97884677: [0], 1090653671: [3, 3, 3], 2025942872: [4, 3, 3], 705471544: [3, 3, 3],
  1959686817: [4, 4, 4], 2014895330: [4, 4, 4], 1433147829: [0, 5, 5], 1329660723: [5, 5],
  1877440001: [3, 3], 742133898: [3, 3], 1826940394: [3, 3], 751300676: [4, 2, 2],
  1275177901: [5, 7], 1529678451: [3, 8, 8, 8, 8, 8, 8, 8, 8], 1339042419: [7, 7], 921333939: [1, 3],
  1996703973: [3, 3], 1484034153: [5, 5],
};
test('the upper Avenida Sá da Bandeira keeps the bays of every front', () => {
  for (const [seed, rows] of Object.entries(street)) { assert.ok(bandeira544Seeds.includes(+seed)); assert.ok(walls(+seed).some(w => String(w) === String(rows)), `${seed}: ${rows}`); }
});
test('the corner house keeps its cut corner', () => assert.ok(walls(2014895330).some(w => String(w) === '0,3,3')));
test('two houses in the yards stay as low as the laser has them', () => {
  for (const seed of [1085657685, 1664335970]) assert.ok(top(seed) - of(seed).floor < 9, `${seed}: ${(top(seed) - of(seed).floor).toFixed(1)}`);
});
