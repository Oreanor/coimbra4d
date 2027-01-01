import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { slopesOf } from './roofTop.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { jesus591House, jesus591Seeds } from '../lib/town/jesus591.ts';
import { jesus591NewHouse, jesus591NewSeeds } from '../lib/town/jesus591New.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;
const made = (seed: number) => (jesus591Seeds.includes(seed) ? jesus591House : jesus591NewHouse)(of(seed));

test('every house of the ticket is on the map and takes its measured roof', () => {
  assert.deepEqual([jesus591Seeds.length, jesus591NewSeeds.length], [7, 11]);
  for (const seed of [...jesus591Seeds, ...jesus591NewSeeds]) { assert.ok(of(seed), `${seed}`); assert.ok(made(seed).lidar?.compound, `${seed}`); }
});
// Counted on the Street View of June 2026, storey by storey from the ground. Basement lights, the slot of glass of 414539515 and the lofts are drawn on their own.
test('the fronts on the street keep every door and window of the photos', () => {
  const count: Record<string, number[]> = {};
  const want: Record<string, number[]> = {
    '1889165414/0': [6, 7, 7, 7], '724367566/0': [6, 7, 7, 7], '1263718849/0': [0, 4, 4, 4], '483313297/0': [0, 4, 4, 4], '483313297/11': [0, 1, 1, 1],
    '237694932/0': [4, 4, 4, 4], '237694932/5': [4, 5, 5, 5], '237694932/7': [0, 1, 1, 1], '237694932/15': [0, 1, 1, 1], '414539515/0': [4, 4, 4, 4], '307012010/0': [0, 14, 14, 14],
    '1711692563/0': [15, 15, 15, 15], '339002629/0': [18, 18, 18, 18], '1768784435/2': [16],
  };
  for (const key of Object.keys(want)) { const [seed, wall] = key.split('/').map(Number); count[key] = openings(new MeshKit(), of(seed), 2026)[wall].floors.map(f => f.length); }
  assert.deepEqual(count, want);
});
test('the roofs stand as high as the laser gives', () => {
  for (const [seed, ridge] of [[1889165414, 95.2], [724367566, 95.2], [1263718849, 95.1], [483313297, 94.5], [237694932, 94.6], [414539515, 94.8], [307012010, 89.9], [1711692563, 90.9], [339002629, 95.6],
    [1768784435, 72.6], [682777897, 89.9], [2093825014, 96.3], [1309067221, 81.55]]) {
    const kit = new MeshKit(), h = made(seed), { caps: _, ...compound } = h.lidar!.compound!; buildHouse(kit, { ...h, lidar: { ...h.lidar!, compound } }, 2026, 0);
    slopesOf(kit);
    // chimneys stand over the ridge: only what the roof is covered with counts
    let y = -Infinity; for (const [name, g] of kit.finish()) if (/^(tile|gravel)/.test(name)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); }
    assert.ok(Math.abs(y - ridge) < .6, `${seed}: ${y.toFixed(2)} for ${ridge}`);
  }
});
// The build moves a street wall by up to two metres when the width of the street changes: the measures stay where the laser has them.
test('a street wall moved by the build leaves the houses where the laser has them', () => {
  for (const seed of [...jesus591Seeds, ...jesus591NewSeeds]) {
    const h = of(seed), house = jesus591Seeds.includes(seed) ? jesus591House : jesus591NewHouse, ring = h.outline!.map(([x, z], i): [number, number] => i < 2 ? [x + .6, z + 1.9] : [x, z]), a = house(h), b = house({ ...h, outline: ring });
    assert.deepEqual(b.outline, a.outline, `${seed}`); assert.deepEqual(b.lidar!.compound!.slopes, a.lidar!.compound!.slopes, `${seed}`);
  }
});
test('the lights of the basement stand where the ground of the relief lies over their sills', () => {
  const h = of(237694932), high = { ...h, land: h.outline!.map(() => 78.7 - h.floor) };
  assert.equal(openings(new MeshKit(), high, 2026)[0].floors[0].length, 4);
  // and have no stone step before them: nothing else of this house is of stone
  for (const house of [h, high, { ...h, land: h.outline!.map(() => 77 - h.floor) }]) { const kit = new MeshKit(); buildHouse(kit, house, 2026, 0); assert.ok(![...kit.finish()].some(([name]) => name === 'stone')); }
});
