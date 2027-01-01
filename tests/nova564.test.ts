import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { slopesOf } from './roofTop.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { nova564House, nova564Seeds } from '../lib/town/nova564.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;

test('every house of the lane is on the map and takes its measured roof', () => {
  assert.equal(nova564Seeds.length, 11);
  for (const seed of nova564Seeds) { assert.ok(of(seed), `${seed}`); assert.ok(nova564House(of(seed)).lidar?.compound, `${seed}`); }
});
// As counted on the Street View of 2015 and 2022, from the left end of the front.
test('the fronts on the lane keep their doors and windows', () => {
  for (const [seed, panes] of [[1478817183, ['door', 'casement', 'door', 'casement']], [1672312318, ['casement', 'door', 'casement']], [1518472163, ['door', 'door']], [956560793, []]] as const)
    assert.deepEqual(openings(new MeshKit(), of(seed), 2026)[0].floors[0].map(o => o.pane), panes, `${seed}`);
});
test('the sheds keep the doors given to them', () => {
  for (const [seed, wall, n] of [[1415441258, 4, 5], [1415441258, 3, 2], [1764019779, 2, 3], [1214450635, 0, 1], [1004793492, 4, 1], [1080060827, 2, 1], [1127462061, 3, 1], [1206767741, 0, 1]])
    assert.equal(openings(new MeshKit(), of(seed), 2026)[wall].floors[0].length, n, `${seed}/${wall}`);
});
test('the roofs stand as high as the laser gives', () => {
  for (const [seed, ridge] of [[1478817183, 112.1], [1672312318, 111.6], [1206767741, 108.4], [1518472163, 108.6], [956560793, 110.2], [1127462061, 105], [1415441258, 104.6], [1080060827, 105.4]]) {
    const kit = new MeshKit(), h = nova564House(of(seed)), { caps: _, ...compound } = h.lidar!.compound!; buildHouse(kit, { ...h, lidar: { ...h.lidar!, compound } }, 2026, 0);
    let y = -Infinity; for (const g of slopesOf(kit)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); }
    assert.ok(Math.abs(y - ridge) < .6, `${seed}: ${y.toFixed(2)} for ${ridge}`);
  }
});
