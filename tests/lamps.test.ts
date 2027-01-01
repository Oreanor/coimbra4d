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
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { TWINS } from '../lib/town/monuments/tram.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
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
  assert.deepEqual(lightsFor({ ...town, year: 100 },land),[]);
  const { map, bounds } = lightMap(lights);
  const { data, width, height } = map.image;
  for (const l of lights) {
    const i = Math.floor((l.x - bounds.x) * width / bounds.z), j = Math.floor((l.z - bounds.y) * height / bounds.w);
    assert.deepEqual(Array.from(data.slice(4*(i+j*width),4*(i+j*width)+4)), [l.x,l.y,l.z,4].map(Math.fround));
  }
  map.dispose();
});

/** The ground as the houses stand on it: the floor of the nearest. Wires need walls on both sides at the height of the street. */
const byHouses = (town: Town) => (x: number, z: number) => { let floor = 0, away = Infinity; for (const h of town.houses) { const d = (h.at[0]-x)**2+(h.at[1]-z)**2; if (d < away) { away = d; floor = h.floor; } } return floor; };
test('1934 has globes where the photographs show them, bells on wires in the two main streets and bells on the walls elsewhere', () => {
  const town = snapshot('y1934'), ground = byHouses(town), solids = new Solids(town), lights = lightsFor(town,ground,solids), of = (mount: Mount) => lights.filter(l => l.mount === mount);
  assert.deepEqual(new Set(lights.map(l => l.mount)), new Set(['globe','arm','bell','span']));
  // four posts along Rua Larga, one of them at the corner of Rua do Borralho (alta-337), some 38 m from one to the next
  // (those of the squares are drawn with the squares)
  const larga = of('globe').filter(l => l.site === 'rua-larga-velha').sort((a,b) => a.x-b.x);
  assert.equal(larga.length, 4);
  assert.ok(larga.slice(1).every((l,i) => Math.abs(Math.hypot(l.x-larga[i].x, l.z-larga[i].z) - 38) < 6));
  assert.ok(Math.hypot(larga[2].x-126, larga[2].z-119) < 10);
  assert.equal(of('globe').filter(l => l.site === 'rua-de-sao-bento').length, 2);
  assert.equal(of('arm').length, 1);
  // on the front of the shop that looks on to the Largo do Castelo, in the open (gaps1-543)
  const [arm] = of('arm'); assert.ok(arm.nx > 0.9 && Math.hypot(arm.x-185.6, arm.z-119.4) < 1.5 && solids.met(arm.x,arm.z,arm.y) === undefined);
  for (const l of of('globe').filter(l => !l.bare)) assert.equal(l.y, ground(l.x,l.z)+postHeight);
  // a lamp over the street hangs between two walls, higher than a tram
  assert.ok(of('span').some(l => l.site === 'rua-visconde-da-luz' && Math.abs(l.z+170) < 12) && of('span').some(l => l.site === 'rua-ferreira-borges'));
  for (const l of of('span')) { assert.equal(l.wire!.length, 2); assert.ok(l.y > ground(l.x,l.z)+5.5 && l.wire!.every(([x,y,z]) => y > l.y && Math.hypot(x-l.x,z-l.z) < 9)); }
  for (const l of of('bell')) assert.ok(l.y >= ground(l.x,l.z)+2.89 && solids.met(l.x,l.z,l.y) === undefined, `${l.site} ${l.x.toFixed(1)} ${l.z.toFixed(1)}`);
});

test('a house drawn whole, with no wall of openings, gives no lamp of 1934 and does not stop the count', () => {
  const town = snapshot('y1934'), now = JSON.parse(readFileSync(new URL('../data/streets.json', import.meta.url), 'utf8')) as Town['streets'];
  town.streets = now.filter((s) => s.from <= 1934 && (s.to ?? 9999) > 1934); // (the line of Rua Olímpio Nicolau of today's data passes such a house)
  assert.ok(lightsFor(town, byHouses(town)).length > 100);
});
test('the lights of the squares of 1934 burn inside the globes of their models', () => {
  const town = snapshot('y1934'), flat = () => 0, lights = lightsFor(town,flat).filter(l => l.bare);
  assert.ok(lights.length > 60);
  for (const m of town.monuments.filter(m => lights.some(l => l.site === m.id))) {
    const kit = new MeshKit(); MONUMENTS[m.kind](kit,m,flat,0,1934);
    const glass = kit.finish().get('white')!.getAttribute('position');
    for (const l of lights.filter(l => l.site === m.id)) {
      let near = Infinity; for (let i = 0; i < glass.count; i++) near = Math.min(near, Math.hypot(glass.getX(i)+m.at[0]-l.x, glass.getZ(i)+m.at[1]-l.z));
      assert.ok(near < 0.45, `${m.id} ${l.x} ${l.z}: ${near.toFixed(2)}`);
    }
  }
  for (const { at: [x,z] } of TWINS) assert.ok(lights.some(l => l.x === x && l.z === z));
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

test('the wires of 1934 are drawn once for all lamps over the streets and go with them', () => {
  const sky = standaloneUniforms(), paint = paintBox(sky), town = snapshot('y1934'); assert.ok(!Array.isArray(paint));
  const lights = lightsFor(town,byHouses(town),new Solids(town)), fixtures = streetLights(lights,paint,sky), meshes = fixtures.group.children.filter(m => m instanceof THREE.InstancedMesh);
  assert.equal(meshes.length, new Set(lights.map(l => l.mount)).size + 1);
  assert.ok(lights.some(l => l.bare));
  let gone = 0; for (const m of meshes) (m as THREE.InstancedMesh).geometry.addEventListener('dispose',() => gone++);
  fixtures.choose(new THREE.Vector3(-286,30,-150)); fixtures.dispose(); assert.equal(gone, meshes.length); paint.dispose();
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
