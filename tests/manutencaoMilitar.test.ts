import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { isManutencaoOld } from '../lib/town/manutencaoMilitar.ts';
import type { House } from '../lib/town/city.ts';

const read = (file: string) => { const b = readFileSync(new URL(file, import.meta.url)); return JSON.parse((file.endsWith('.gz') ? gunzipSync(b) : b).toString()); };
const house = (dir: string) => (read(`../public/${dir}/town.json.gz`).houses as House[]).find((h) => h.seed === 1562149520)!;
const at = (s: number, t: number, y: number) => new Vector3(66.7 + s * .9940 + t * .1088, y, -293 + s * .1088 - t * .9940);

test('the Manutenção Militar of 1934 has low wings, a higher middle and the stack of today', () => {
  const h = house('y1934'); assert.ok(isManutencaoOld(h, 1934)); assert.ok(!isManutencaoOld(house('today'), 2026)); assert.deepEqual(openings(new MeshKit(), h, 1934), []);
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); buildHouse(kit, h, 1934, detail, () => 37.5);
    const meshes = [...kit.finish()].map(([name, g]) => { assert.ok(g.getAttribute('position').array.every(Number.isFinite), name); const m = new Mesh(g, new MeshBasicMaterial({ side: DoubleSide })); m.name = name; return m; });
    const down = (s: number, t: number) => new Raycaster(at(s, t, 70), new Vector3(0, -1, 0)).intersectObjects(meshes, false)[0]?.point.y;
    for (const [s, t, lo, hi] of [[6, 9, 45.8, 46.5], [27.5, 9, 45.8, 46.5], [16.9, 7, 49.4, 50], [11, 16, 44.2, 45.2]] as const) assert.ok(down(s, t) > lo && down(s, t) < hi, `${detail} ${s} ${t} ${down(s, t)}`);
    const top = new Raycaster(new Vector3(69.19, 80, -307.05), new Vector3(0, -1, 0)).intersectObjects(meshes, false)[0].point.y; assert.ok(Math.abs(top - 56.9) < .8, `${detail} stack ${top}`);
    for (const [s, y] of [[2.32, 40.5], [16.9 + 3.3, 45], [27.6 + 3.5, 40.5]] as const) assert.equal(new Raycaster(at(s + .2, -5, y + .23), new Vector3(.1088, 0, -.994)).intersectObjects(meshes, false)[0].object.name, 'glass', `${detail} ${s}`);
  }
});

test('before 1899 the town slaughterhouse stood there, not this house', () => {
  const list = read('../data/outlines.json.gz'), i = (list.houses as number[][]).findIndex((h) => h[3] === 667 && h[4] === -2930); assert.equal(list.houses[i][0], 1899); assert.equal(list.ages[i][0], 1899);
  const old = (read('../data/gone-houses.json') as { id: string; to: number; floors: number }[]).filter((g) => g.id.startsWith('matadouro-')); assert.equal(old.length, 4); assert.ok(old.every((g) => g.to === 1899 && g.floors === 1));
});
