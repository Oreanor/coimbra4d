import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Box3, type BufferGeometry } from 'three';
import { buildSantaCruz } from '../src/world3d/landmarks/santaCruz.ts';
import { buildCoimbraTower } from '../src/world3d/landmarks/coimbraTower.ts';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse, doorways, openings } from '../lib/town/houses.ts';
import type { Town, House } from '../lib/town/city.ts';

function measure(parts: Map<string, BufferGeometry>, id: string) {
  const box = new Box3();
  let vertices = 0;
  for (const mesh of parts.values()) {
    const position = mesh.getAttribute('position');
    assert.equal(position.count % 3, 0, id);
    assert.equal(position.count, mesh.getAttribute('normal').count, id);
    if (mesh.hasAttribute('iGround')) assert.equal(position.count, mesh.getAttribute('iGround').count, id);
    assert.ok(Number.isFinite(mesh.boundingSphere?.radius), id);
    box.union(mesh.boundingBox!);
    vertices += position.count;
    mesh.dispose();
  }
  assert.ok(vertices > 0 && !box.isEmpty(), id);
  return { box, vertices };
}

test('the tower and Santa Cruz retain their skyline and footprint as detail decreases', () => {
  for (const build of [buildSantaCruz, buildCoimbraTower]) {
    const [near, medium, far] = ([0, 1, 2] as const).map((detail) => measure(build(detail), build.name));
    assert.ok(near.vertices > medium.vertices && medium.vertices > far.vertices);
    for (const { box } of [medium, far]) {
      assert.ok(Math.abs(near.box.max.y - box.max.y) < 1, build.name);
      for (const axis of ['x', 'z'] as const) {
        assert.ok(Math.abs(near.box.min[axis] - box.min[axis]) < 2, build.name);
        assert.ok(Math.abs(near.box.max[axis] - box.max[axis]) < 2, build.name);
      }
    }
  }
});

test('each surveyed facade option survives generating a mesh, openings and walkable entrances', () => {
  const town: Town = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString());
  // Exercise an example of every option in the actual dataset. Many options
  // occur together on a single plot, so build each of those plots just once.
  const examples = new Map<string, House>();
  for (const house of town.houses) {
    for (const key of Object.keys(house.front ?? {})) {
      if (!examples.has(key)) examples.set(key, house);
    }
  }
  assert.ok(examples.has('roofLights') && examples.has('cornerBalconies'));
  let entrances = 0;
  for (const house of new Set(examples.values())) {
    const id = String(house.seed);
    const ground = () => house.floor;
    const kit = new MeshKit();
    buildHouse(kit, house, 2026, 0, ground);
    const { box } = measure(kit.finish(), id);
    assert.ok(box.max.y > house.floor, id);
    for (const door of doorways(new MeshKit(), house, 2026, ground)) {
      assert.ok([door.x, door.y, door.z, ...door.out].every(Number.isFinite), id);
      assert.ok(Math.abs(Math.hypot(...door.out) - 1) < 1e-5, id);
      entrances++;
    }
    for (const side of openings(new MeshKit(), house, 2026, ground)) {
      assert.ok(Number.isFinite(side.l) && side.l > 0, id);
    }
  }
  assert.ok(entrances > 0);
});
