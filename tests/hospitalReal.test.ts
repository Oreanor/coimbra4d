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
  for (const year of [1934, 1960, 2026]) assert.deepEqual(standing(year), [id, id + '-rear']);
  for (const m of rows.filter(m => m.site === old)) assert.equal(m.trust, 'guess');
  assert.equal(model(newer, 1873).has('water'), true);
  assert.equal(model(newer, 1890).has('water'), false);
});

test('the market buildings have finite geometry, including the distant versions', () => {
  for (const year of [1660, 1777, 1873, 1934, 1960, 2026]) for (const m of rows) {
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
  for (const [year, gate] of [[1660, 8.15], [1777, 3.92], [1873, 4.65], [1934, 4.65], [1960, 4.65], [2026, 4.65]]) {
    const parts = model(id, year);
    const meshes = [...parts.values()].map(geometry => new Mesh(geometry, material));
    const across = new Raycaster(new Vector3(gate, 1.65, 1), new Vector3(0, 0, -1), 0, 9.5);
    assert.equal(across.intersectObjects(meshes).length === 0, year < 1961, String(year));
    const down = new Raycaster(new Vector3(0, 24, -16), new Vector3(0, -1, 0));
    const hit = down.intersectObjects(meshes)[0].point.y;
    assert.ok(year < 1961 ? hit < 0.2 : hit > 3.4, year + ' roof over the courtyard');
    const side = new Raycaster(new Vector3(10, 22, -4.5), new Vector3(0, -1, 0));
    const height = side.intersectObjects(meshes)[0].point.y;
    assert.equal(height > 12, year >= 1961, year + ' north range');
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

test('Azeiteiras 2041 clears the first balcony at the return and keeps two pairs, grilles and cellar lights', () => {
  const parts = model(id, 2026);
  const mat = new MeshBasicMaterial({ side: DoubleSide });
  const meshes = [...parts].map(([key, g]) => Object.assign(new Mesh(g, mat), { name: key }));
  const side = (u: number, y: number) =>
    new Raycaster(new Vector3(17, y, -u), new Vector3(-1, 0, 0), 0, 3).intersectObjects(meshes)[0];
  for (const u of [9.42, 12.26, 18.33, 21.55]) {
    assert.equal(side(u, 4.7).object.name, 'iron');
    assert.ok(side(u, 3.78).point.x > 15.3);
    assert.equal(side(u + .13, 5.46).object.name, 'glass');
  }
  assert.equal(side(15.18, 4.7).point.x < 15, true);
  for (const u of [9.42, 12.26, 15.18, 18.33]) assert.equal(side(u, 1.94).object.name, 'iron');
  for (const u of [18.33, 21.55]) assert.equal(side(u, .52).object.name, 'iron');
  mat.dispose();
});

test('Hospital 2026 keeps the two stacks, the pitched lantern, the tiled shed and both lights near the bend', () => {
  const mat = new MeshBasicMaterial({ side: DoubleSide });
  const cast = (name: string) => {
    const meshes = [...model(name, 2026)].map(([key, g]) => Object.assign(new Mesh(g, mat), { name: key }));
    return (x: number, z: number) =>
      new Raycaster(new Vector3(x, 40, z), new Vector3(0, -1, 0)).intersectObjects(meshes)[0];
  };
  const main = cast(id), rear = cast(id + '-rear');
  for (const z of [-15.15, -23.39]) assert.ok(main(5.12, z).point.y > 13.4);
  assert.equal(main(-1.6, -17).object.name, 'glassRoof');
  assert.ok(main(-1.6, -17).point.y > main(-.5, -17).point.y);
  assert.equal(main(2.5, -14).object.name, 'tile');
  for (const [x,z] of [[13.84,-3.25],[12.79,-5.75]]) assert.equal(rear(x,z).object.name, 'glassRoof');
  assert.ok(rear(4,-18).point.y > 7.3);
  mat.dispose();
});

test('Largo do Romal 2026 keeps the surveyed naves, the glazed yard, the brick stack and its openings, and only in 2026', () => {
  const mat = new MeshBasicMaterial({ side: DoubleSide });
  const a = 80.9 * Math.PI / 180, s = Math.sin(a), c = -Math.cos(a);
  const at = (x: number, z: number) => [c * (x + 347.67) - s * (z - 31.22), s * (x + 347.67) + c * (z - 31.22)];
  const cast = (year: number) => {
    const meshes = [...model(id + '-rear', year)].map(([key, g]) => Object.assign(new Mesh(g, mat), { name: key }));
    return (x: number, z: number) => {
      const [u, v] = at(x, z);
      return new Raycaster(new Vector3(u, 40, v), new Vector3(0, -1, 0)).intersectObjects(meshes)[0];
    };
  };
  const now = cast(2026);
  // DGT 2024 heights above the sea, less the 20.30 m floor.
  for (const [x, z, y] of [[-354, 51.5, 31.6], [-354, 47.5, 31.4], [-354, 43, 29.5], [-342, 35, 27.7], [-342, 40, 29.5]])
    assert.ok(Math.abs(now(x, z).point.y + 20.3 - y) < .35, `${x} ${z} ${now(x, z).point.y + 20.3}`);
  const yard = now(-346.7, 40);
  assert.equal(yard.object.name, 'glassRoof');
  assert.equal(cast(1934)(-354, 52.5), undefined);
  // From the square: the stack stands in front of the wall, the windows are to its left.
  const meshes = [...model(id + '-rear', 2026)].map(([key, g]) => Object.assign(new Mesh(g, mat), { name: key }));
  const face = (u: number, y: number) => {
    const p = [-357.4 + .936 * u + .352 * 3, 55 - .352 * u + .936 * 3], q = [p[0] - .352, p[1] - .936];
    const [px, pz] = at(p[0], p[1]), [qx, qz] = at(q[0], q[1]);
    return new Raycaster(new Vector3(px, y - 20.3, pz), new Vector3(qx - px, 0, qz - pz).normalize(), 0, 4).intersectObjects(meshes)[0];
  };
  assert.equal(face(6.05, 26).object.name, 'brick');
  assert.ok(face(9, 26).distance - face(6.05, 26).distance > .3);
  for (const y of [23, 26.1]) assert.equal(face(4.55, y).object.name, 'glass');
  assert.equal(face(9, 26).object.name, 'white');
  mat.dispose();
});
