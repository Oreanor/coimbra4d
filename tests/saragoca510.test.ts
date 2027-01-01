import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { saragoca510Seeds } from '../lib/town/saragoca510.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;
const top = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); let y = -Infinity; for (const g of slopesOf(kit)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); } return y; };

// Openings of each storey on the street, ground floor first, as counted on the views of June 2026.
const street: Record<number, number[]> = {
  1211292070: [3, 3, 3, 3], 326926369: [3, 3, 3], 1642949737: [4, 4, 4], 662618245: [3, 3, 3], 1719800257: [3, 3], 268688800: [3, 3, 3],
  1176446780: [3, 3, 3], 55219941: [3, 3, 3], 940314530: [3, 3, 3], 2052028179: [3, 3, 3], 876225457: [3, 3, 3], 2124952317: [3, 3], 274643444: [3, 2, 2],
  1640728005: [2, 3, 3, 5], 347595786: [3, 3, 3], 640429369: [3, 3, 3, 1], 531821205: [6, 5, 5, 5], 1234839442: [3, 3, 3, 0], 1902092919: [3, 4, 4],
};
test('Rua de Saragoça keeps the bays of every front', () => {
  assert.deepEqual(new Set(Object.keys(street).map(Number)), new Set(saragoca510Seeds));
  for (const [seed, rows] of Object.entries(street)) assert.deepEqual(openings(new MeshKit(), of(+seed), 2026)[0].floors.map(r => r.length), rows, seed);
});
test('the houses up the slope keep to the height the laser gives', () => {
  for (const [seed, ridge] of [[347595786, 74.9], [626434657, 74.4], [2113958964, 74.4], [1017426892, 68]]) assert.ok(top(seed) < ridge + 1.6, `${seed}: ${top(seed).toFixed(1)}`);
});
