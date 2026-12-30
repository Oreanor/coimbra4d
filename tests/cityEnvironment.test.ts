import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { prepare, type Input } from '../scripts/city/project.ts';
import { publish } from '../scripts/city.ts';
import { readPlants } from '../lib/plantData.ts';
import { FAR_STEP, ringSide } from '../lib/cityGrid.ts';
import { tileAt } from '../src/world3d/mercator.ts';

const demo = (): Input => JSON.parse(readFileSync('cities/demo/project.json', 'utf8'));
const tree = { id: 'local-tree', latin: 'Test', form: 'oval', height: 7, spread: .6, from: .3,
  leaf: 'round', spray: 1, colour: '#446633', bark: '#654321', shapes: 2 } as const;

test('Wet and dry projects load their own grass, water and species in the viewer', () => {
  for (const dry of [false, true]) {
    const data = demo();
    if (dry) {
      data.species = [tree];
      data.climate = { grass: { from: -2, to: 4, colour: [.72, .62, .32] },
        water: { upstream: [-1, 0], speed: .75, colour: [.12, .13, .14], absorption: [.2, .4, .6] } };
    }
    const { project } = prepare(data, '/test');
    execFileSync(process.execPath, ['--input-type=module', '-e', `
      import assert from 'node:assert/strict';
      import * as THREE from 'three';
      import { dried } from './lib/dryGrass.ts';
      import { dressWater } from './lib/looks/water.ts';
      import { SPECIES, WATER } from './cities/environment.ts';
      assert.deepEqual(SPECIES.map(s => s.id), ${dry} ? ['local-tree'] : []);
      assert.ok(dried().includes(${dry} ? '0.720000' : 'return grass;'));
      assert.deepEqual(WATER.upstream, ${dry} ? [-1,0] : [0,0]);
      const water = new THREE.ShaderMaterial({ uniforms: {
        uWorldShift: { value: new THREE.Vector2() }, uDetailScale: { value: 1 },
      } });
      const look = dressWater(water, {}, 'medium');
      for (const material of [water, look.edgeMaterial()]) {
        assert.ok(material.fragmentShader.includes(${dry} ? '0.120000, 0.130000, 0.140000' : '0.040000, 0.080000, 0.100000'));
        assert.ok(material.fragmentShader.includes('flow.x - uClock * ' + (${dry} ? '0.750000' : '0.000000')));
      }
      look.dispose();
    `], { env: { ...process.env, NEXT_PUBLIC_CITY_PROJECT: JSON.stringify(project) } });
  }
});

test('Local atlas and dated plant data travel with the city and decode on the terrain', async t => {
  const data = demo();
  data.species = [tree];
  data.periods[1].terrain = { source: 'survey', step: 100, rows: [[45, 45], [45, 45]] };
  data.plants = [{ id: 'tree-a', species: tree.id, shape: 1, at: [12, 14], from: 1800, trust: 'guess', source: 'plan' }];
  const cwd = process.cwd(), out = mkdtempSync(join(tmpdir(), 'flora-'));
  t.after(() => { process.chdir(cwd); rmSync(out, { recursive: true, force: true }); });
  process.chdir(out);
  mkdirSync('cities/demo', { recursive: true });
  writeFileSync('cities/demo/project.json', JSON.stringify(data));
  const sheet = (width: number) => sharp({ create: { width, height: 1792, channels: 4, background: '#00000000' } }).webp().toBuffer();
  writeFileSync('cities/demo/leaves.webp', await sheet(10));
  await assert.rejects(publish('demo'), /leaves.webp/);
  const leaves = await sheet(2688);
  writeFileSync('cities/demo/leaves.webp', leaves);
  const { project, key, towns } = await publish('demo');
  assert.deepEqual(project.planted, ['today']);
  const folder = 'public/cities/' + key;
  assert.deepEqual(readFileSync(folder + '/leaves.webp'), leaves);
  const plants = readPlants(gunzipSync(readFileSync(folder + '/today/plants.bin.gz')));
  assert.deepEqual([plants.count, plants.x[0], plants.y[0], plants.kind[0], plants.size[0]], [1, 12, 14, 1, 1]);
  assert.equal(plants.h[0], 45);
  assert.equal(towns[1].houses[0].floor, 45);
  assert.equal(towns[0].houses[0].floor, prepare(data, '/test').ground(...data.houses[0].at));
  const { origin, nearZoom, rings } = project.settings.geography;
  const { x, y } = tileAt(...origin, nearZoom);
  const near = async (id: string) => {
    const png = await sharp(join(folder, id, 'dem', String(nearZoom), String(x), y + '.png')).raw().toBuffer();
    return png.readUIntBE(0, 3) / 256 - 32768;
  };
  const far = (id: string) => {
    const bytes = gunzipSync(readFileSync(join(folder, id, 'far.bin.gz')));
    return (bytes[0] + bytes[ringSide(rings[0]) ** 2] * 256) * FAR_STEP;
  };
  assert.equal(await near('today'), 45);
  assert.equal(far('today'), 45);
  assert.notEqual(await near('y1500'), 45);
  assert.notEqual(far('y1500'), 45);
  const refs = prepare(data, '/test').evidence;
  assert.equal(refs.get('today')![0].location.source, 'survey');
  assert.equal(refs.get('y1500')![0].location.source, 'plan');
  data.periods[1].terrain.rows = [];
  assert.throws(() => prepare(data, '/test'), /elevation grid/);
  delete data.periods[1].terrain;
  data.plants[0].shape = 2;
  assert.throws(() => prepare(data, '/test'), /plant tree-a/);
  data.species[0].shapes = 9;
  assert.throws(() => prepare(data, '/test'), /species/);
  data.climate = { grass: { from: 2, to: 2, colour: [1, 0, 0] } };
  assert.throws(() => prepare(data, '/test'), /climate.grass/);
});
