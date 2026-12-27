import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Raycaster, Mesh, DoubleSide, MeshBasicMaterial, Vector3 } from 'three';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import { type Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

const all: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8'));
const id = 'royal-hospital', old = 'chafariz-da-praca', newer = old + '-novo';
const rows = all.filter(m => m.site === 'praca-velha' || m.site === old);
function model(name: string, year: number, detail: Detail = 0) {
  const m = rows.find(row => row.id === name)!;
  const kit = new MeshKit();
  MONUMENTS[m.kind](kit, m, (x, z) => 0.045 * z - 0.01 * x, detail, year);
  return kit.finish();
}

test('the house remains after the patients leave and the fountain moves to a different plot', () => {
  const standing = (year: number) => rows.filter(m => m.from <= year && year < (m.to ?? Infinity)).map(m => m.id).sort();
  assert.deepEqual(standing(1500), []);
  assert.deepEqual(standing(1660), [old, id]);
  assert.deepEqual(standing(1777), [old, id, id + '-rear']);
  assert.deepEqual(standing(1873), [newer, id, id + '-rear']);
  for (const year of [1934, 2026]) assert.deepEqual(standing(year), [id, id + '-rear']);
  for (const m of rows.filter(m => m.site === old)) assert.equal(m.trust, 'guess');
  assert.equal(model(newer, 1873).has('water'), true);
  assert.equal(model(newer, 1890).has('water'), false);
});

test('the market buildings have finite geometry, including the distant versions', () => {
  for (const year of [1660, 1777, 1873, 1934, 2026]) for (const m of rows) {
    if (year < m.from || year >= (m.to ?? Infinity)) continue;
    const count: number[] = [];
    for (const detail of [0, 1, 2] as const) {
      let n = 0;
      for (const [material, geometry] of model(m.id, year, detail)) {
        const p = geometry.getAttribute('position');
        assert.ok(PALETTE[material], material);
        assert.ok(p.array.every(Number.isFinite), m.id);
        n += p.count;
      }
      assert.ok(n > 30, m.id);
      count.push(n);
    }
    assert.ok(count[0] > count[2], m.id);
  }
});

test('the measured gate leads through the whole front range and the courtyard is open', () => {
  const material = new MeshBasicMaterial({ side: DoubleSide });
  for (const [year, gate] of [[1660, 8.15], [1777, 3.92], [1873, 4.65], [1934, 4.65], [2026, 4.65]]) {
    const parts = model(id, year);
    const meshes = [...parts.values()].map(geometry => new Mesh(geometry, material));
    const across = new Raycaster(new Vector3(gate, 1.65, 1), new Vector3(0, 0, -1), 0, 9.5);
    assert.equal(across.intersectObjects(meshes).length === 0, year < 1940, String(year));
    const down = new Raycaster(new Vector3(0, 24, -16), new Vector3(0, -1, 0));
    const hit = down.intersectObjects(meshes)[0].point.y;
    assert.ok(year < 1940 ? hit < 0.2 : hit > 3.4, year + ' roof over the courtyard');
    const side = new Raycaster(new Vector3(10, 22, -4.5), new Vector3(0, -1, 0));
    const height = side.intersectObjects(meshes)[0].point.y;
    assert.equal(height > 12, year >= 1940, year + ' north range');
  }
  material.dispose();
});

test('the two spouts of the reconstruction discharge into the tank beneath the obelisk', () => {
  const parts = model(old, 1777), stream = parts.get('water')!.getAttribute('position');
  let sides = 0;
  for (let i = 0; i < stream.count; i++) if (stream.getY(i) > 1.2) sides |= stream.getZ(i) < -2.15 ? 1 : 2;
  assert.equal(sides, 3);
  assert.ok(parts.get('stone')!.boundingBox!.max.y >= 5.25);
});
