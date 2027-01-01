import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { lopes531House, lopes531Seeds } from '../lib/town/lopes531.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;
const top = (seed: number) => { const kit = new MeshKit(); const h = lopes531House(of(seed)), { caps: _, ...compound } = h.lidar!.compound!; buildHouse(kit, { ...h, lidar: { ...h.lidar!, compound } }, 2026, 0); let y = -Infinity; for (const g of slopesOf(kit)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); } return y; };

test('every house of the round is on the map and takes its measured roof', () => {
  assert.equal(lopes531Seeds.length, 12);
  for (const seed of lopes531Seeds) { assert.ok(of(seed), `${seed}`); assert.ok(lopes531House(of(seed)).lidar?.compound, `${seed}`); }
});

// Openings of the street wall by storey, ground floor first, as counted on the Street View of 2022: seed, wall, rows.
const street: [number, number, number[]][] = [[1698077272, 0, [8, 7, 7, 9]], [1430732102, 0, [7, 7, 7, 9]], [1028712509, 0, [7, 7, 7, 9]], [2089514820, 0, [5, 3, 3, 3]], [1017849997, 0, [5, 3, 3, 3]],
  [1686911635, 0, [5, 5, 3, 3]], [1686911635, 3, [7, 8, 8, 8]], [1245374440, 0, [0, 4, 4, 4]], [1832488997, 0, [0, 4, 4, 4]], [888059245, 0, [0, 10, 10, 10]], [1908153288, 3, [2, 2]], [238866728, 0, [2, 2]], [288277035, 2, [1]]];
test('the fronts of Rua Luís Lopes da Conceição keep their bays', () => {
  for (const [seed, wall, rows] of street) assert.deepEqual(openings(new MeshKit(), of(seed), 2026)[wall].floors.map(r => r.length), rows, `${seed}`);
});
// Ridges in the laser of 2024, without the stacks.
test('the roofs stand as high as the laser gives', () => {
  for (const [seed, ridge] of [[1698077272, 42.8], [1430732102, 42.7], [1028712509, 42.8], [2089514820, 42.5], [1017849997, 42.7], [1686911635, 43.1], [1245374440, 39.4], [1832488997, 39.6], [888059245, 39.8], [1908153288, 32.3], [238866728, 34.4], [288277035, 27.2]])
    assert.ok(Math.abs(top(seed) - ridge) < .7, `${seed}: ${top(seed).toFixed(2)} for ${ridge}`);
});
// The walk behind the arches has its own floor.
test('the arcade has a paved walk', () => {
  for (const seed of [1028712509, 1698077272, 2089514820, 1686911635]) {
    const look = openings(new MeshKit(), of(seed), 2026)[0].floors[0]; assert.ok(look.some(o => o.walk === 'slabPale'), `${seed}`);
  }
});
