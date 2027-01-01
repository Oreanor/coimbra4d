import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House, Wall } from '../lib/town/city.ts';

// The corner of Rua da Feitoria dos Linhos and Travessa dos Martas, and the wall beside it: Street View of September 2026, ticket 1065.
const house = (JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as { houses: House[] }).houses.find((h) => h.seed === 1829864454)!;
const walls = (JSON.parse(readFileSync(new URL('../data/walls.json', import.meta.url), 'utf8')) as Wall[]).filter((w) => w.site === 'martas-yard');

test('four narrow lights in the white base to the lane, one window over them on every floor; four bays of balconies to the street', () => {
  const sides = openings(new MeshKit(), house, 2026), row = (k: number) => sides.find((s) => s.k === k)!.floors.map((f) => f.map((o) => o.pane));
  assert.deepEqual(row(0).map((f) => f.length), [4, 1, 1, 1]);
  assert.equal(row(1)[0].length, 7);
  for (const floor of row(1).slice(1)) assert.deepEqual([floor.length, floor.filter((p) => p === 'loggia').length], [6, 4]);
});
test('it keeps its measured roof and is drawn at every distance', () => {
  const count = ([0, 1, 2] as const).map((detail) => {
    const kit = new MeshKit(); let n = 0, high = -Infinity; buildHouse(kit, house, 2026, detail);
    for (const g of kit.finish().values()) { const p = g.getAttribute('position'); n += p.count; for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); high = Math.max(high, p.getY(i)); } }
    assert.ok(high > 36 && high < 38, `${high}`); return n;
  });
  assert.ok(count[0] > count[1] && count[1] > count[2], count.join());
});
test('the wall of the yard closes the gap between the two houses, its door in one piece with it', () => {
  assert.equal(walls.length, 3);
  for (let i = 1; i < 3; i++) assert.deepEqual(walls[i].line[0], walls[i - 1].line.at(-1));
  const [a, b] = [walls[0].line[0], walls[2].line.at(-1)!], near = (p: readonly number[], q: readonly number[]) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  assert.ok(near(a, house.outline![0]) < .2 && near(b, [-779.7, 820.7]) < .5);
});
