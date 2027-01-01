import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';
import { todayOutlines } from '../scripts/town/seen.mjs';

type Plot = { floors: number; edge?: number; front?: House['front'] };

test('the houses of ticket 482 keep the storeys of their cards and views', () => {
  const plots = todayOutlines() as Plot[];
  for (const [no, floors] of [[4898, 3], [3409, 2], [2890, 3], [3632, 3], [4768, 2], [3644, 5], [3336, 4]]) {
    assert.ok(plots[no].front, `${no} has no front`);
    assert.equal(plots[no].floors, floors, String(no));
  }
  // The lower or upper street of a corner house counts its own storeys.
  assert.equal(plots[4768].front?.sides?.[3]?.floors, 3);
  assert.equal(plots[3644].front?.sides?.[2]?.floors, 4);
});

test('a door that goes down to a falling pavement is not walled up below the floor', () => {
  // 10 m of front, the pavement 1.2 m lower at one end and the yard far below.
  const house = { at: [0, 0], turn: 180, w: 10, d: 8, floor: 50, foot: 45, floors: 2, seed: 482, kind: 'house', built: 1900,
    outline: [[-5, 0], [5, 0], [5, -8], [-5, -8]], joined: [true, true], land: [[0, -0.3, -0.6, -0.9, -1.2], -3, -5, -3],
    front: { from: 2026, wall: 'white', shop: 'red', ground: 'ddd', rows: ['www'], pavementDoors: true } } as unknown as House;
  const kit = new MeshKit();
  buildHouse(kit, house, 2026, 0, (x: number) => 49.4 - 0.12 * x);
  const material = new MeshBasicMaterial({ side: DoubleSide });
  const meshes = [...kit.finish()].map(([name, geometry]) => Object.assign(new Mesh(geometry, material), { name }));
  const x = 10 / 3, low = 49.4 - 0.12 * x + 0.35;
  for (const y of [low, 50.5]) {
    const hit = new Raycaster(new Vector3(x + 0.2, y, 3), new Vector3(0, 0, -1)).intersectObjects(meshes, false)[0];
    assert.equal(hit?.object.name, 'red', `at ${y.toFixed(2)} m`);
  }
});

test('a shared balcony has windows with sills beside its door, where the card shows them', () => {
  const house = { at: [0, 0], turn: 180, w: 9, d: 8, floor: 50, foot: 50, floors: 2, seed: 483, kind: 'house', built: 1900,
    outline: [[-4.5, 0], [4.5, 0], [4.5, -8], [-4.5, -8]], joined: [true, true], land: [0, 0, 0, 0],
    front: { from: 2026, wall: 'rose', low: 'rose', ground: 'wdw', rows: ['LlL'], storeyWeights: [1, 1] } } as unknown as House;
  const kit = new MeshKit();
  buildHouse(kit, house, 2026, 0);
  const material = new MeshBasicMaterial({ side: DoubleSide });
  const meshes = [...kit.finish()].map(([name, geometry]) => Object.assign(new Mesh(geometry, material), { name }));
  // A ray low over the balcony floor, between its bars, meets glass in the door and wall under the windows.
  const low = (x: number) => new Raycaster(new Vector3(x, 53.7, .3), new Vector3(0, 0, -1)).intersectObjects(meshes, false)[0]?.object.name;
  assert.match(low(.25) ?? '', /^glass/);
  for (const x of [-2.9, 2.9]) assert.equal(low(x), 'rose');
  // and the rail runs before all three
  const iron = meshes.find(m => m.name === 'iron')!; iron.geometry.computeBoundingBox();
  assert.ok(iron.geometry.boundingBox!.min.x < -4 && iron.geometry.boundingBox!.max.x > 4);
});
