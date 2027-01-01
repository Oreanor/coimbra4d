import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;
/** Storeys of the walls whose lowest floor stands at this height, as numbers of openings, by the length of the wall. */
const wall = (seed: number, length: number) => {
  const h = of(seed), near = openings(new MeshKit(), h, 2026).filter(w => Math.abs(w.l - length) < .15 && w.floors.length);
  return near.map(w => w.floors.map(r => r.length));
};
/** How far the building stands out over its side to the road, above the terrace. */
const reach = (seed: number) => {
  const h = of(seed), ring = h.front!.profile!.parts![0].ring, [a, b] = [ring[4], ring[5]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const from = (x: number, z: number) => ((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / l, inner = Math.sign(from(ring[1][0], ring[1][1]));
  const kit = new MeshKit(); buildHouse(kit, h, 2026, 0); let far = 0;
  for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let k = 0; k < p.count; k++) if (p.getY(k) > 32) far = Math.max(far, -inner * from(p.getX(k), p.getZ(k))); }
  return far;
};

test('Galerias Avenida: five glazed bays on the avenue, four wide lights in the storeys set back', () => {
  assert.deepEqual(wall(821101818, 31.86), [[6, 5, 5, 5, 4, 4, 4]]);
});
test('Rua Abel Dias Urbano: seven strips on the hotel, four on the low row', () => {
  assert.deepEqual(wall(1107044073, 25.76), [[7, 7, 7, 7, 7, 7, 7, 7]]);
  assert.deepEqual(wall(1107044073, 21.9), [[1, 1, 1, 1, 1], [4, 4]]); // (the wall with the open stair is as long)
});
test('the tower on the Estrada da Beira: seven storeys of flats with their balconies', () => {
  assert.deepEqual(wall(100671775, 18.5), [Array(7).fill(4)]);
  const out = reach(100671775);
  assert.ok(out > 1.2 && out < 1.8, `balconies stand out over the wall on the road: ${out.toFixed(2)} m`);
});
