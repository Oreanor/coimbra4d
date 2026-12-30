import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as THREE from 'three';
import { standaloneUniforms } from '../src/world3d/map/simpleLit.ts';
import type { Town } from '../lib/town/city.ts';
import { lightsFor, postHeight, reach, type Mount } from '../lib/town/lamps.ts';
import { burner, lightMap } from '../lib/town/lamplight.ts';
import { lantern } from '../lib/town/lanterns.ts';
import { paintBox } from '../lib/town/paint.ts';
import { Solids } from '../lib/town/solids.ts';
import { streetLights } from '../lib/town/streetLights.ts';

function snapshot(id: string): Town {
  return JSON.parse(gunzipSync(readFileSync(new URL('../public/' + id + '/town.json.gz', import.meta.url))).toString());
}
const land = (x: number, z: number) => 70 + 0.1*x - 0.02*z;

test('private lamps are sparse, follow their entrances and never turn into a medieval street network', () => {
  for (const id of ['y650', 'qulumriya', 'kingdom', 'y1395', 'y1500', 'y1570', 'y1660', 'y1777']) {
    const town = snapshot(id), lights = lightsFor(town,land);
    assert.deepEqual(lights,lightsFor(town,land));
    assert.ok(lights.length > 0 && lights.length < town.houses.length * 0.03);
    assert.ok(lights.some(l => l.mount === 'oil'));
    assert.ok(lights.every(l => burner[l.mount] < 4));
    assert.equal(lights.some(l => l.mount === 'niche'),town.year >= 1185);
    const oils = lights.filter(l => l.mount === 'oil');
    const houses = new Map(town.houses.map(h => ['house-' + h.seed, h.kind]));
    if (town.year <= 1000) {
      assert.ok(oils.some(light => houses.get(light.site) === (town.year === 650 ? 'domus' : 'court')));
    } else {
      assert.ok(oils.every(light => ['tower', 'palace'].includes(houses.get(light.site) ?? '')));
    }
    if (town.year === 1185 || town.year === 1500) {
      assert.ok(lights.some(l => l.mount === 'watch' && l.site === 'almedina'));
      assert.ok(lights.some(l => l.mount === 'niche' && l.site === 'se-velha'));
      for (const l of lights.filter(l => l.mount === 'oil')) {
        assert.ok(town.houses.some(h => 'house-' + h.seed === l.site && h.kind === 'tower'));
      }
    }
  }
});

test('1873 has two bracket lengths, standards by Sé Nova and only streets in this snapshot', () => {
  const town = snapshot('y1873'), solids = new Solids(town), lights = lightsFor(town,land,solids);
  assert.deepEqual(new Set(lights.map(l => l.mount)), new Set(['gas','short','post']));
  assert.ok(lights.some(l => l.site === 'rua-da-sofia'));
  assert.ok(lights.some(l => l.site === 'largo-da-feira' && l.mount === 'gas'));
  assert.equal(lights.filter(l => l.mount === 'post' && Math.hypot(l.x-100.1,l.z+27.5) < 16).length, 2);
  for (const [i,l] of lights.entries()) {
    assert.ok(town.streets.some(s => s.id === l.site));
    assert.ok(Math.abs(Math.hypot(l.nx,l.nz)-1) < 1e-6);
    assert.ok(lights.slice(i+1).every(p => Math.hypot(l.x-p.x,l.z-p.z) > 18));
    if (l.mount === 'post') assert.equal(l.y,land(l.x,l.z)+postHeight);
  }
  for (const year of [100,1934,2026]) assert.deepEqual(lightsFor({ ...town, year },land),[]);
  const { map, bounds } = lightMap(lights);
  const { data, width, height } = map.image;
  for (const l of lights) {
    const i = Math.floor((l.x - bounds.x) * width / bounds.z), j = Math.floor((l.z - bounds.y) * height / bounds.w);
    assert.deepEqual(Array.from(data.slice(4*(i+j*width),4*(i+j*width)+4)), [l.x,l.y,l.z,4].map(Math.fround));
  }
  map.dispose();
});

test('fixtures have finite geometry, ground or wall supports, and separate glass only for gas', () => {
  for (const mount of Object.keys(reach) as Mount[]) {
    const { body, glass } = lantern(mount);
    assert.equal(!!glass, burner[mount] === 4);
    for (const model of [body,glass]) if (model) {
      model.computeBoundingBox();
      assert.ok(Number.isFinite(model.boundingBox!.min.length() + model.boundingBox!.max.length()));
      if (model === body) {
        const { y,z } = model.boundingBox!.min;
        if (mount === 'post') assert.ok(y <= -postHeight);
        else assert.ok(z <= -reach[mount] + 0.001);
      }
      model.dispose();
    }
  }
});

test('gas pools, fixtures and glows share the clock and release resources together', () => {
  const sky = standaloneUniforms(), paint = paintBox(sky);
  assert.ok(!Array.isArray(paint));
  assert.match(paint.fragmentShader,/light \+= lamplight\(vPlan, n\)/);
  const fixtures = streetLights(lightsFor(snapshot('y1873'),land),paint,sky);
  const texture = paint.uniforms.uLamps.value as THREE.DataTexture;
  let disposed = 0;
  texture.addEventListener('dispose',() => disposed++);
  fixtures.choose(new THREE.Vector3(100,96,0));
  for (const m of fixtures.group.children) {
    assert.ok(m instanceof THREE.InstancedMesh || m instanceof THREE.Points);
    assert.equal(m.material.uniforms.uLate,paint.uniforms.uLate);
    assert.equal(m.material.uniforms.uNight,sky.uNight);
  }
  fixtures.dispose();
  assert.equal(disposed,1);
  paint.dispose();
});
