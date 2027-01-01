import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, facadeMaterials, openings } from '../lib/town/houses.ts';
import { constantino535House, constantino535Roofs, constantino535Seeds } from '../lib/town/constantino535.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const built = (seed: number, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, detail); return [...kit.finish()]; };
const top = (seed: number) => Math.max(...built(seed).map(([, g]) => { g.computeBoundingBox(); return g.boundingBox!.max.y; }));

test('every window and door seen from the street and the yard is cut, floor by floor', () => {
  const rows = (seed: number, k: number) => openings(new MeshKit(), of(seed), 2026).find(w => w.k === k)?.floors.map(a => a.length);
  // Two small windows and two balconies to a storey, the street door between them; on the yard side four windows and two doors.
  for (const [seed, no] of [[954524726, '1665'], [1354653687, '1400'], [1162637656, '1610'], [1681432233, '1587']] as const) {
    assert.deepEqual(rows(seed, 0), [5, 4, 4, 4], no); assert.deepEqual(rows(seed, 2), [6, 6, 6, 6], `${no}, yard`);
  }
  assert.deepEqual(rows(424210042, 2), [0, 5, 4, 4, 4]); assert.deepEqual(rows(424210042, 0), [0, 6, 6, 6, 6]);
  for (const [seed, no, ground] of [[1307052408, '1343', 4], [1390784076, '1601', 3]] as const) {
    for (const bay of [0, 4]) assert.deepEqual(rows(seed, bay), [1, 1, 1, 1], `${no}, bay`);
    assert.deepEqual(rows(seed, 2), [ground, 3, 3, 3], no); assert.deepEqual(rows(seed, 6), [6, 6, 6, 6], `${no}, yard`);
  }
  for (const [seed, no, count] of [[2144118805, '2305', 4], [1927830934, '1858', 3], [170416655, '3555', 2], [1432914104, '3621', 2], [603347329, '2421', 2], [1562741987, '115', 5]] as const)
    assert.equal(rows(seed, 0)![0], count, no);
});

test('the roofs reach the heights the laser of 2024 found', () => {
  for (const [seed, no, y] of [[954524726, '1665', 119.8], [1354653687, '1400', 120.8], [1162637656, '1610', 120.4], [1681432233, '1587', 120.4], [424210042, '1590', 120.4], [1307052408, '1343', 121.1], [1390784076, '1601', 120.2],
    [1432914104, '3621', 115], [170416655, '3555', 115], [1562741987, '115', 118.4], [1843093168, '4404', 109.5], [920748519, '5157', 109.8], [1980103478, '5369', 105.8]] as const)
    assert.ok(Math.abs(top(seed) - y) < 1.3, `${no}: ${top(seed)}`);
});

test('the houses build at every level without broken points, within reach of their plots', () => {
  for (const seed of constantino535Roofs) for (const detail of [0, 1, 2] as const) {
    const xs = of(seed).outline!.map(p => p[0]), zs = of(seed).outline!.map(p => p[1]);
    for (const [key, g] of built(seed, detail)) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        assert.ok(Number.isFinite(x + y + z), `${seed} ${key}`);
        assert.ok(x > Math.min(...xs) - 2.6 && x < Math.max(...xs) + 2.6 && z > Math.min(...zs) - 2.6 && z < Math.max(...zs) + 2.6, `${seed} ${key} level ${detail}: ${x} ${z}`);
      }
    }
  }
});

test('every house of the street has its own front or roof', () => assert.equal(new Set([...constantino535Roofs, ...constantino535Seeds]).size, 19));

// A new bake can put the floor a little off or, where the ground is laid anew, far off: the house keeps its own shape or falls back whole to the common rule.
test('a house whose floor has moved still builds, with its record within the slack and by the common rule beyond it', () => {
  for (const seed of new Set([...constantino535Seeds, ...constantino535Roofs])) for (const by of [-2, -0.5, -0.03, 0.03, 0.5, 2]) {
    const h = { ...of(seed), floor: of(seed).floor + by }, own = constantino535House(h) !== h;
    assert.equal(own, Math.abs(by) < 0.3, `${seed} ${by}`);
    for (const detail of [0, 1, 2] as const) {
      const kit = new MeshKit(); buildHouse(kit, h, 2026, detail);
      for (const g of kit.finish().values()) assert.ok(g.getAttribute('position').array.every(Number.isFinite), `${seed} ${by} level ${detail}`);
    }
    assert.ok(openings(new MeshKit(), h, 2026).length, `${seed} ${by}`); facadeMaterials(h, 2026);
  }
});
