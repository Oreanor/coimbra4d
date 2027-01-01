import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { slopesOf } from './roofTop.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { almeida562House, almeida562Seeds } from '../lib/town/almeida562.ts';
import { almeida562EastHouse, almeida562EastSeeds } from '../lib/town/almeida562East.ts';
import { almeida562FarHouse, almeida562FarSeeds } from '../lib/town/almeida562Far.ts';
import { almeida562YardsHouse, almeida562YardsSeeds } from '../lib/town/almeida562Yards.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
/** The groups of the street and the function that gives each its roof. */
const groups = [[almeida562Seeds, almeida562House], [almeida562EastSeeds, almeida562EastHouse], [almeida562FarSeeds, almeida562FarHouse], [almeida562YardsSeeds, almeida562YardsHouse]] as const;
const made = (seed: number) => groups.find(([seeds]) => seeds.includes(seed))![1](of(seed));
const of = (seed: number) => town.find(h => h.seed === seed)!;

test('every house of the group is on the map and takes its measured roof', () => {
  assert.deepEqual(groups.map(([seeds]) => seeds.length), [7, 5, 7, 21]);
  for (const [seeds] of groups) for (const seed of seeds) { assert.ok(of(seed), `${seed}`); assert.ok(made(seed).lidar?.compound, `${seed}`); }
});
// Counted on the Street View of September 2026, storey by storey from the ground. The round tower of 410572509, the bay of 727719828
// and the basement lights are drawn on their own and are not counted here.
test('the fronts on the street keep every door and window of the photos', () => {
  for (const [seed, wall, want] of [[858887180, 0, [7, 7, 7]], [410572509, 10, [1, 1, 1]], [410572509, 12, [2, 2, 2]], [436201864, 0, [1, 3, 3]], [436201864, 7, [2, 2, 2]],
    [727719828, 2, [2, 2, 2]], [1628421857, 0, [3, 3, 3]], [1414243863, 0, [3, 3, 3]], [2124087541, 0, [3, 5, 5]],
    [636320459, 0, [8, 8]], [2027896290, 0, [2, 2, 2]], [2027896290, 2, [1, 1, 1]], [2027896290, 8, [1, 1, 1]], [1432939827, 0, [3, 3, 3]], [520823375, 0, [4, 4, 4]], [520823375, 4, [1, 2, 2]],
    [437134049, 0, [2, 2, 2]], [437134049, 18, [1, 1, 1]], [437134049, 19, [1, 1, 1]], [437134049, 20, [1, 1, 1]], [437134049, 21, [1, 1, 1]],
    [997894041, 0, [5, 6, 6, 6, 6]], [2134132884, 0, [7, 7, 7, 7, 7]], [2066800671, 0, [6, 6, 6, 6, 6]], [1696308120, 0, [4, 3]], [180111856, 0, [7, 8]], [209828821, 0, [3, 3, 3, 3]], [174810265, 0, [4, 4, 4]], [174810265, 10, [1, 1, 1]],
    [1172192134, 0, [6, 7, 7]], [1457103, 2, [0, 5, 5]]] as const)
    assert.deepEqual(openings(new MeshKit(), of(seed), 2026)[wall].floors.map(f => f.length), want, `${seed}/${wall}`);
});
// The door of 727719828 stands at the back of its entrance recess.
test('the doors on the street stand where the photos show them', () => {
  for (const [seed, wall] of [[858887180, 0], [436201864, 7], [727719828, 2], [1628421857, 0], [1414243863, 0], [636320459, 0], [1432939827, 0], [520823375, 4], [997894041, 0], [2134132884, 0], [2066800671, 0], [1696308120, 0], [180111856, 0], [174810265, 10], [1172192134, 0]] as const)
    assert.ok(openings(new MeshKit(), of(seed), 2026)[wall].floors[0].some(o => /door|board|loggia/.test(String(o.pane))), `${seed}: ${openings(new MeshKit(), of(seed), 2026)[wall].floors[0].map(o => o.pane)}`);
});
test('the roofs stand as high as the laser gives', () => {
  for (const [seed, ridge] of [[858887180, 98.5], [410572509, 101.1], [436201864, 102], [727719828, 103.5], [1628421857, 101.4], [1414243863, 103], [2124087541, 101.8],
    [636320459, 102.6], [2027896290, 105.9], [1432939827, 106.3], [520823375, 104.4], [437134049, 107.5],
    [997894041, 110.9], [2134132884, 111.6], [2066800671, 112.1], [1696308120, 104.9], [180111856, 106], [209828821, 108.5], [174810265, 108.1],
    [1172192134, 95.9], [1457103, 100.2], [796727495, 93.3], [1857507908, 93.4], [91191074, 93.1], [721227454, 96.2], [1059507210, 95.9]]) {
    const kit = new MeshKit(), h = made(seed), { caps: _, ...compound } = h.lidar!.compound!; buildHouse(kit, { ...h, lidar: { ...h.lidar!, compound } }, 2026, 0);
    let y = -Infinity; for (const g of slopesOf(kit)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); }
    assert.ok(Math.abs(y - ridge) < .6, `${seed}: ${y.toFixed(2)} for ${ridge}`);
  }
});
