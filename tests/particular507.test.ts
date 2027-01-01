import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { particular507House, particular507Seeds } from '../lib/town/particular507.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;
const top = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); let y = -Infinity; for (const g of slopesOf(kit)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); } return y; };

test('every front of the round finds its house', () => { for (const seed of particular507Seeds) assert.ok(of(seed), `${seed}`); });

// Openings of the street wall by storey, ground floor first, as counted on the views of 2020, 2023 and 2026.
const street: Record<number, number[]> = { 1325608673: [7], 1707557623: [2, 3], 830344975: [3, 3, 3], 924372230: [4, 3, 5], 1195127105: [5, 5, 5, 5], 599563364: [2, 2, 1], 200124045: [2, 5] };
test('the fronts of Rua Particular and Pátio da Inquisição keep their bays', () => {
  for (const [seed, rows] of Object.entries(street)) assert.deepEqual(openings(new MeshKit(), of(+seed), 2026)[0].floors.map(r => r.length), rows, seed);
});
// Highest point of the roof in the laser of 2024, before chimneys.
test('the roofs stand as high as the laser gives', () => {
  for (const [seed, ridge] of [[290631167, 51.2], [1289537702, 52.6], [858365670, 55.9], [200124045, 56.7], [1707557623, 42.8], [1478120734, 41.2], [132777873, 38.4]])
    assert.ok(Math.abs(top(seed) - ridge) < .6, `${seed}: ${top(seed).toFixed(2)} for ${ridge}`);
});

test('the storeys written for the parts of a house reach its eaves wherever the ground of the bake lies', () => {
  for (const seed of [858365670, 1478120734]) for (const by of [-1, 0, 1]) {
    const h = of(seed), parts = particular507House({ ...h, floor: h.floor + by }).lidar?.parts ?? [];
    assert.equal(parts.length, 2, `${seed}`);
    for (const w of parts) assert.ok(Math.abs(h.floor + by + w.storeys!.reduce((a, b) => a + b, 0) - w.eaves) < 0.01, `${seed} ${by}`);
  }
});
