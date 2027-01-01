import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { saragoca537Seeds } from '../lib/town/saragoca537.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;
const top = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); let y = -Infinity; for (const g of slopesOf(kit)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); } return y; };

// Openings of each storey on the street, ground floor first, as counted on the views of June and September 2026.
const street: Record<number, number[]> = {
  1536836676: [1], 357962396: [3, 3], 257234544: [3, 3, 3, 3], 622327781: [4, 4, 4, 4], 1982522052: [4, 4, 4], 2123646155: [3, 3], 1949998825: [3, 3],
  703829945: [3, 3], 166984311: [3, 3, 3], 1216115965: [5, 5, 5], 1089567149: [3], 1280390583: [0, 4, 4], 1702056311: [0, 3, 3],
  1346930215: [4, 4], 139110259: [2], 776204620: [4, 4, 4], 2106841488: [3, 3, 3], 1192837657: [2],
};
test('the upper Rua de Saragoça keeps the bays of every front', () => {
  for (const [seed, rows] of Object.entries(street)) { assert.ok(saragoca537Seeds.includes(+seed)); assert.deepEqual(openings(new MeshKit(), of(+seed), 2026)[0].floors.map(r => r.length), rows, seed); }
});
test('the shops and garages in the garden walls stay one storey high', () => {
  for (const [seed, high] of [[1536836676, 73.4], [1089567149, 84.6], [139110259, 86.4], [1192837657, 80.4]]) assert.ok(top(seed) < high, `${seed}: ${top(seed).toFixed(1)}`);
});
