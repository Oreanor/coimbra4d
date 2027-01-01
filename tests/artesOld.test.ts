import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { oldColumns } from '../lib/town/monuments/artesPlan.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

const ALL = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[], of = (id: string) => ALL.find((m) => m.id === id)!;
const model = (id: string, year: number, detail: Detail = 0) => { const kit = new MeshKit(), m = of(id); MONUMENTS[m.kind](kit, m, (x, z) => Math.min(0, z * 0.1), detail, year); return kit.finish(); };
const points = (id: string, year: number, material: string) => { const p = [...model(id, year)].find(([m]) => m === material)![1].getAttribute('position'); return Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)]); };

test('the columns of the court as the plan of 1868 counts them', () => {
  const wide = oldColumns(21.3, true), plain = oldColumns(19.3, false);
  assert.equal(wide.length, 22); // corner, its neighbour, seven, a pair; twice
  assert.equal(plain.length, 20); // corner, its neighbour, sixteen between
  for (const row of [wide, plain]) { assert.deepEqual(row, [...row].sort((a, b) => a - b)); assert.ok(row.every((u, i) => Math.abs(u + row[row.length - 1 - i]) < 1e-9)); }
  assert.ok(!wide.some((u) => Math.abs(u) < 2));
});

test('three gables stand on the square, two on the west front, none on the north', () => {
  const high = points('artes', 1873, 'stone').filter(([, y]) => y > 14.2), near = (x: number, z: number) => high.some((p) => Math.hypot(p[0] - x, p[2] - z) < 0.8);
  for (const x of [-32.6, 0.2, 31.6]) assert.ok(near(x, -0.1), `south ${x}`);
  for (const z of [-57.1, -7.1]) assert.ok(near(-37.9, z), `west ${z}`);
  assert.ok(!high.some(([, , z]) => z < -70));
});

test('the rooms over the northern gallery and the chapel are of the time between 1773 and 1853', () => {
  const glass = (year: number) => points('artes', year, 'glass').filter(([x, y, z]) => Math.abs(x) < 21 && y > 5.5 && y < 7.65 && Math.abs(z + 55.3) < 0.5).length;
  assert.equal(glass(1777), 0); assert.ok(glass(1873) > 0);
  assert.equal(of('artes-cistern').to, of('artes-chapel').from); assert.equal(of('artes-chapel').to, of('artes').to);
});

test('the block by the corner is whole, in known colours, and lighter from afar', () => {
  for (const [id, year] of [['artes-cistern', 1777], ['artes-chapel', 1873]] as const) {
    const n = ([0, 1, 2] as const).map((d) => { let k = 0; for (const [m, g] of model(id, year, d)) { assert.ok(PALETTE[m], m); for (const a of ['position', 'normal']) assert.ok(g.getAttribute(a).array.every(Number.isFinite), m); k += g.getAttribute('position').count; } return k; });
    assert.ok(n[0] > n[2] && n[2] < 900, `${id} ${n}`);
  }
});
