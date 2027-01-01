import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { milagre547House, milagre547Seeds } from '../lib/town/milagre547.ts';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';
import type { House } from '../lib/town/city.ts';

// The records themselves, laid over the last baked snapshot: the test does not wait for a new bake.
const baked = new Map<number, House>(JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses.map((h: House) => [h.seed, h]));
const plots = todayOutlines();
const of = (no: number): House => {
  const o = plots[no], { lidar: _, ...h } = baked.get(outlineSeed(o.m))! as House & { lidar?: unknown };
  return { ...h, outline: o.ring, floors: o.floors, front: o.front, blindEdges: o.front?.blindEdges } as House;
};
const fronts = [1224, 1186, 1423, 5357, 5378, 6355, 5806, 5341, 2164, 2583];

// Openings of the street wall, floor by floor, counted on the panoramas of 2019, 2022 and 2026.
// The pavement climbs over the cellar lights in the left half of 2164, which a bush hides on the view.
const seen: [number, number[]][] = [
  [1224, [5, 6, 6, 6, 6]], [1186, [5, 6, 6, 6, 6]], [1423, [7, 6, 6, 6, 6, 6]], [5357, [3, 2]], [5378, [3]],
  [6355, [4]], [5806, [4]], [5341, [2, 5]], [2164, [3, 6, 6]], [2583, [2, 2]],
];
test('every opening seen from Rua do Milagre das Rosas is cut, floor by floor', () => {
  const cut = seen.map(([no]) => [no, openings(new MeshKit(), of(no), 2026).find(w => w.k === 0)!.floors.map(a => a.length)]);
  assert.deepEqual(cut, seen);
});

test('the back wall of 5341 keeps clear of 2547', () => {
  assert.equal(openings(new MeshKit(), of(5341), 2026).filter(w => w.k === 3).flatMap(w => w.floors.flat()).length, 0);
});

test('ten fronts and thirteen roofs are on record, built at every level close to their plots', () => {
  assert.deepEqual([...milagre547Seeds].sort(), fronts.map(no => outlineSeed(plots[no].m)).sort());
  for (const no of [...fronts, 5718, 6206, 6103]) for (const detail of [0, 1, 2] as const) {
    const h = of(no), kit = new MeshKit(); buildHouse(kit, h, 2026, detail);
    assert.equal(h.front?.from, 2026, `nº ${no}`);
    // The straight eaves of 2583 pass over its recess, two metres deep.
    const xs = h.outline!.map(p => p[0]), zs = h.outline!.map(p => p[1]), room = no === 2583 ? 2.8 : 2;
    for (const [key, g] of kit.finish()) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        assert.ok(Number.isFinite(x + y + z), `${no} ${key}`);
        assert.ok(x > Math.min(...xs) - room && x < Math.max(...xs) + room && z > Math.min(...zs) - room && z < Math.max(...zs) + room, `${no} ${key} level ${detail}: ${x} ${z}`);
      }
    }
  }
});

test('the roofs rise to the laser of 2024', () => {
  for (const [no, top] of [[1224, 118.1], [1186, 113.9], [1423, 111.7], [5357, 107.8], [6355, 101.4], [5806, 101.4], [5341, 99.1], [2583, 119.4], [6206, 95.1], [6103, 114.5]] as const) {
    const kit = new MeshKit(); buildHouse(kit, of(no), 2026, 0);
    let high = -Infinity; for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) high = Math.max(high, p.getY(i)); }
    assert.ok(Math.abs(high - top) < .6, `nº ${no}: ${high.toFixed(2)} against ${top}`);
  }
});

test('the yards keep their walls and take only a roof', () => {
  for (const [no, high] of [[2313, 106], [7592, 112.7], [7700, 109.5], [7751, 110], [7902, 109.6], [8345, 98]] as const) {
    const h = baked.get(outlineSeed(plots[no].m))!, r = milagre547House(h);
    assert.ok(!h.front && r.lidar, `nº ${no}`);
    assert.equal(r.lidar!.ridge, high); assert.equal(r.floor, h.floor); assert.equal(r.floors, h.floors);
  }
});

test('tiles lie over the gutter of 2583 along one straight edge, and none hangs before the parapet of 5357', () => {
  /** Tiles out over the street: metres along the wall and out from it, height. The bake records which walls are free for eaves. */
  const tiles = (no: number) => {
    const ring = plots[no].ring, [a, b] = ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], kit = new MeshKit(), found: number[][] = [];
    buildHouse(kit, { ...of(no), eaves: ring.map((_: unknown, k: number) => [k, 0, 99]) } as House, 2026, 0);
    for (const [key, g] of kit.finish()) if (/^tile/.test(key)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const x = p.getX(i) - a[0], z = p.getZ(i) - a[1]; found.push([x * t[0] + z * t[1], z * t[0] - x * t[1], p.getY(i)]); } }
    return found.filter(([, out]) => out > .06);
  };
  const edge = tiles(2583).filter(([, out]) => out > .5).map(([, , y]) => y);
  assert.ok(edge.length && Math.min(...edge) > 116.4 && Math.max(...edge) < 116.75, `${edge}`);
  const before = tiles(5357).map(([u]) => u);
  assert.ok(before.length && Math.min(...before) > 3.7, `${before}`);
});
