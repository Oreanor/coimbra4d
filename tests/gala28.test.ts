import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';

const houses = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()).houses as House[];
/** Heights of the laser survey of 2024 at x, z. */
const roofs: [string, number, [number, number, number][]][] = [
  ['3693: two gables with a step', 1225589824, [[-449.5, -127.5, 32.1], [-449.5, -118.5, 34], [-446.5, -120.5, 33.4]]],
  ['4910: hipped front, higher gable', 1151957530, [[-440.5, -131.5, 32.5], [-439.5, -125.5, 35.3], [-436.5, -125.5, 34.1]]],
  ['4681: gable with a hipped dormer', 1210092329, [[-435.5, -117.5, 32.1], [-439.5, -115.5, 31.8], [-431.5, -117.5, 30.8]]],
  ['5538: lantern over the ridge', 1719648163, [[-417.5, -88.5, 31.9], [-419.5, -87.5, 29.2]]],
  ['5744: flat grey roof behind the gable', 130303147, [[-433.5, -91.5, 28.1], [-441.5, -87.2, 26.6]]],
  ['6025', 1398578056, [[-448.5, -112.5, 34.3], [-446.5, -113.7, 33.3], [-444.5, -115.6, 33.5]]],
  ['6636', 1694657268, [[-437.5, -121.5, 29.95], [-440.5, -120.5, 29.6]]],
  ['7163: one slope', 1396821202, [[-427.2, -80.3, 31.8], [-422.5, -82, 30.6]]],
];
test('roofs of Rua da Gala follow the laser on every level of detail, without a hole', () => {
  for (const [name, seed, points] of roofs) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); buildHouse(kit, houses.find((h) => h.seed === seed)!, 2026, detail);
    const meshes = [...kit.finish()].map(([k, g]) => { assert.ok(g.getAttribute('position').array.every(Number.isFinite), k); return new Mesh(g, new MeshBasicMaterial({ side: DoubleSide })); });
    for (const [x, z, y] of points) { const top = new Raycaster(new Vector3(x, 60, z), new Vector3(0, -1, 0)).intersectObjects(meshes, false)[0]?.point.y; assert.ok(Math.abs(top - y) < .45, `${name} · ${detail} · ${x} ${z}: ${top}, laser ${y}`); }
  }
});
