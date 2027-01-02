import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { cityIn, type City, type House, type Street } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { readCity } from '../scripts/town/bake.mjs';
import { joined } from '../scripts/town/ends.mjs';
import { groundOf } from '../scripts/town/ground.mjs';
import { setHouses } from '../scripts/town/plots.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';

const city = cityIn(readCity() as City, 2026), plots = todayOutlines(), ground = await groundOf('public/today/dem/14', 1450);
const streets = (joined(city.streets, 2026) as Street[]).filter(s => s.line.some(([x, z]) => x > 300 && x < 500 && z > -40 && z < 110));
const near = plots.filter(o => o && o.m[0] > 320 && o.m[0] < 480 && o.m[1] > 0 && o.m[1] < 90);
const houses: House[] = setHouses({ ...city, streets, monuments: [], walls: [] }, 2026, ground, near);
const at = (x: number, z: number) => houses.filter(h => h.outline!.some(([a, b]) => Math.hypot(a - x, b - z) < 0.3));
const top = (h: House, detail: 0 | 1 | 2 = 0) => {
  const kit = new MeshKit(); buildHouse(kit, h, 2026, detail, ground); let y = -Infinity;
  for (const g of slopesOf(kit)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); y = Math.max(y, p.getY(i)); } }
  return y;
};

test('one long building stands where the map had three scraps', () => {
  assert.deepEqual([7204, 7494, 8244].map(no => (plots[no] as { cleared?: boolean }).cleared), [true, true, true]);
  const long = at(441.4, 45.7); assert.equal(long.length, 1);
  assert.equal(long[0].floors, 1); assert.equal(at(431.1, 65.9).length, 0);
  assert.ok(Math.abs(top(long[0]) - 73.3) < 0.4, 'ridge as in the laser survey');
});

test('13885 steps up twice with one entrance and keeps the end clear under the solar panel', () => {
  const h = houses.find(o => o.seed === 1685997565)!;
  const parts = h.front!.profile!.parts!;
  assert.deepEqual(parts.map(p => p.planes?.length), [3, 2, 2]);
  for (const [i, j] of [[0, 3], [1, 5]]) {
    assert.deepEqual(parts[i].ring[1], parts[i + 1].ring[0]);
    assert.deepEqual(parts[i].ring[2], parts[i + 1].ring[j]);
    const rise = parts[i + 1].ridge - parts[i].ridge;
    assert.ok(rise > .25 && rise < .45);
  }
  const walls = openings(new MeshKit(), h, 2026, ground);
  const row = walls.filter(w => w.face === 'front').flatMap(w => w.floors.flat());
  assert.equal(row.length, 8);
  assert.equal(row.filter(o => o.pane === 'door').length, 1);
  // The full bake knows that the solar array has a single support. A local
  // plot run may still mask one opening with the footprint of its roof.
  const end = (beside: House['beside']) => openings(new MeshKit(), { ...h, beside }, 2026, ground)
    .flatMap(w => w.floors.flat());
  const free = end(undefined), masked = end([{ edge: 5, start: 1.09, end: 2.5, top: 70.2 }]);
  assert.equal(free.length, 10);
  assert.equal(masked.length, 9);
  for (const list of [free, masked]) assert.equal(list.filter(o => o.pane === 'door').length, 1);
  const uphill = openings(new MeshKit(), { ...h, land: h.outline!.map(() => .1) }, 2026, ground);
  const entry = uphill.flatMap(w => w.floors.flat()).filter(o => o.pane === 'door');
  assert.equal(entry.length, 1);
  assert.ok(entry[0].y0 > .1 && entry[0].y0 <= .25);
  assert.ok(Math.abs(entry[0].y1 - entry[0].y0 - 2.15) < .001);
});

test('the low sheds keep under the laser heights', () => {
  for (const [x, z, y] of [[463.9, 19.4, 69.58], [458, 29, 70.17]]) {
    const h = at(x, z).find(h => h.front?.profile?.ridge === y); assert.ok(h, `${x}, ${z}`);
    assert.equal(h.floors, 1); assert.ok(top(h) < y + 0.7);
  }
});

test('the laundry has two glazed doors and three ribbon windows, its solar neighbour no walls', () => {
  const h = at(341.7, 70)[0], walls = openings(new MeshKit(), h, 2026, ground);
  assert.deepEqual(walls[0].floors.map((row: unknown[]) => row.length), [2, 3]);
  const solar = houses.find(h => h.seed === 1213495950)!;
  for (const detail of [0, 1, 2] as const) assert.ok(top(solar, detail) > 74.5 && top(solar, detail) < 76.5);
});

test('the gate side of the Casa Arte Nova has four windows above, a garden door and three windows below', () => {
  // The bake joins the record of the front to the plot; here it is done by hand.
  const record = JSON.parse(readFileSync('data/republica-2026.json', 'utf8')) as { seed: number; front: House['front']; roofFit: { eaves: number; ridge: number } }[];
  const { front, roofFit } = record.find(h => h.seed === 1510569105)!, plot = houses.find(h => h.seed === 1510569105)!;
  const h: House = { ...plot, front: { ...front!, from: 2026, profile: { eaves: roofFit.eaves, ridge: roofFit.ridge } } }, walls = openings(new MeshKit(), h, 2026, ground);
  const side = walls.find(w => w.k === 1)!;
  assert.deepEqual(side.floors.map(row => row.map(o => o.pane)), [['casement', 'door', 'casement', 'casement'], Array(4).fill('casement')]);
});
