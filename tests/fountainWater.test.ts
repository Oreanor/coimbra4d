import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import { standaloneUniforms, worldTime } from '../src/world3d/map/simpleLit.ts';
import { frameOf } from '../lib/town/build.ts';
import type { Monument, Town as TownData } from '../lib/town/city.ts';
import { fountainGeometry } from '../lib/town/fountainWater.ts';
import { Builder, plotsOf, whole } from '../lib/town/squares.ts';
import { Town } from '../lib/town/Town.ts';

const rows: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8'));
function townData(kind: string, year: number): TownData {
  const m = rows.find(m => (m.kind === kind || m.id === kind) && m.from <= year && (m.to ?? Infinity) > year);
  assert.ok(m, kind);
  return { year, monuments: [{ ...m, floor: m.floor ?? 23 }], houses: [], walls: [], streets: [] };
}

function build(kind: string, year: number, detail = 0, slope = 0) {
  const town = townData(kind, year), m = town.monuments[0], plots = plotsOf(town);
  const builder = new Builder(town, () => m.floor + slope, plots);
  const key = [...plots.values()].find(p => p.detail === detail)!.key;
  const built = whole(builder.build(key));
  assert.deepEqual([...builder.troubles], []);
  return built.flows ?? [];
}

test('the three Feira jets meet their own waterline after the town transform and worker handoff', () => {
  for (const [year, level] of [[1777, 0.721], [1934, 0.477]]) {
    const flows = structuredClone(build('feira', year));
    assert.equal(flows.length, 3);
    const m = townData('feira', year).monuments[0], local = frameOf(m.at, m.turn, m.floor).invert();
    for (const [i, flow] of flows.entries()) {
      const a = new THREE.Vector3(...flow.from).applyMatrix4(local);
      const b = new THREE.Vector3(...flow.to).applyMatrix4(local);
      assert.ok(Math.abs(a.y - 1.037) < 1e-5 && Math.abs(a.x - b.x) < 1e-5);
      assert.ok(Math.abs(b.y - level) < 1e-5 && Math.abs(b.z + 0.63) < 1e-5);
      assert.ok(Math.abs(b.x - 1.64 * i) < 1e-5 && b.z + flow.spread < -0.356);
    }
  }
});

test('the year selects the outlets, including dry troughs, and only the nearest detail needs a clock', () => {
  for (const [kind, year, n] of [
    ['sansao', 1500, 2], ['sansao', 1777, 4], ['saoJoaoBasin', 1500, 9], ['sansaoWall', 1873, 2],
    ['marketObelisk', 1777, 2], ['marketSpout', 1873, 1], ['marketSpout', 1889, 0],
    ['roadFountain', 1873, 2], ['maskFountain', 1934, 2], ['maskFountain', 2026, 0],
    ['gardenPool', 1934, 4], ['gardenPool', 2026, 18], ['santaCruzCloister', 2026, 8],
    ['gardenSeminaryFountain', 2026, 8], ['bissayaGarden', 2026, 3],
  ] as const) {
    const flows = build(kind, year);
    assert.equal(flows.length, n, kind + ' ' + year);
    for (const f of flows) assert.ok(f.width > 0 && f.spread > 0 && f.from[1] > f.to[1]);
  }
  assert.equal(build('seVelhaTerrace', 1777, 0, -6).length, 1);
  assert.equal(build('seVelhaTerrace', 1873, 0, -6).length, 2);
  for (const detail of [1, 2]) assert.deepEqual(build('feira', 1934, detail), []);
});

test('the stream, crest and droplets share a single indexed mesh, including cascades and raised jets', () => {
  for (const kind of ['sereiaCascade', 'sereiaStair', 'gardenPool', 'santa-cruz-pool']) {
    const flows = build(kind, 2026);
    assert.ok(flows.length);
    const geo = fountainGeometry(flows), p = geo.getAttribute('position'), data = geo.getAttribute('aFlow');
    for (const attr of Object.values(geo.attributes)) {
      assert.equal(attr.count, p.count);
      assert.ok(attr.array.every(Number.isFinite));
    }
    assert.ok(geo.index!.array.every(i => i < p.count));
    assert.ok(geo.boundingSphere!.radius > 0);
    const kinds = new Set(Array.from({ length: data.count }, (_, i) => data.getX(i)));
    assert.deepEqual([...kinds], kind === 'santa-cruz-pool' ? [0] : [0, 1, 2]);
    assert.equal(Array.from({ length: data.count }, (_, i) => data.getX(i)).filter(k => k === 0).length,
      flows.filter(f => f.spread > 0).length * 4);
    geo.dispose();
  }
});

test('only nearby visible water keeps a stationary view drawing, and eviction releases it', () => {
  const data = townData('feira', 1934), m = data.monuments[0], town = new Town(data, standaloneUniforms(), () => m.floor);
  town.place(frameOf(m.at, m.turn, m.floor).invert());
  const camera = new THREE.PerspectiveCamera(55, 1.6, 0.1, 500);
  const facing = (z: number) => {
    camera.lookAt(1.64, 0.7, z); camera.updateMatrixWorld();
    return town.flowing(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  };
  camera.position.set(1.64, 1.5, 3);
  town.choose(camera.position);
  while (town.busy) town.step(20);
  assert.ok(facing(-1));
  assert.ok(!facing(8));
  assert.equal([...town.fountainFlows()].length, 3, 'still audible behind the eye');
  const water = town.group.children.find(m => m.name === 'Fountain water') as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  assert.ok(water.visible);
  assert.equal(water.material.uniforms.uTime, worldTime);
  assert.equal(water.material.depthWrite, false);
  let dropped = false;
  water.geometry.addEventListener('dispose', () => { dropped = true; });
  camera.position.z = 100;
  town.choose(camera.position);
  assert.ok(!facing(-1));
  town.lost();
  assert.ok(dropped && !facing(-1));
  assert.deepEqual([...town.fountainFlows()], []);
  town.dispose();
});
