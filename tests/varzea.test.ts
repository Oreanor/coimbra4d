import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { groundFrom, MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { VARZEA } from '../lib/town/monuments/varzea.ts';
import { PALETTE } from '../lib/town/palette.ts';

const rows = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter((m) => m.site === 'quinta-da-varzea');
const NORTH = Array.from({ length: 11 }, (_, i) => -3.1 - i * 3.92);
const model = (year: number, detail: Detail = 0) => { const row = rows.find((m) => m.from <= year && (m.to ?? 9999) > year)!, kit = new MeshKit(); MONUMENTS[row.kind](kit, row, groundFrom(row.at, row.turn, row.floor!, () => 24.8), detail, year); return kit.finish(); };
/** The highest point of a colour within a box of the plan. */
const top = (parts: ReturnType<typeof model>, name: string, [x0, z0, x1, z1]: readonly number[]) => { let y = -Infinity; const p = parts.get(name)!.getAttribute('position'); for (let i = 0; i < p.count; i++) if (p.getX(i) >= x0 && p.getX(i) <= x1 && p.getZ(i) >= z0 && p.getZ(i) <= z1) y = Math.max(y, p.getY(i)); return y; };

test('one farm from 1285, one house from 1735 to this day, in one place', () => {
  assert.deepEqual(rows.map((m) => [m.kind, m.from, m.to]), [['varzeaFarm', 1285, 1735], ['varzea', 1735, undefined]]);
  for (const m of rows) { assert.deepEqual(m.at, VARZEA.at); assert.equal(m.turn, VARZEA.turn); }
  assert.equal(rows[1].floor, VARZEA.floor);
});

test('the roofs keep the heights of the laser survey', () => {
  const now = model(2026), sea = (v: number) => v + VARZEA.floor;
  assert.ok(Math.abs(sea(top(now, 'tile', [-24, -10, 22, -7])) - 36.2) < 0.25); // the road wing
  assert.ok(Math.abs(sea(top(now, 'tile', [23, -42, 27, -12])) - 34.7) < 0.25); // the north wing
  assert.ok(Math.abs(sea(top(now, 'tile', [-7.5, -43, 12, -40])) - 34.05) < 0.25); // the west wing
  assert.equal(top(now, 'tile', [-52, -52, -12, -36]), -Infinity); // its southern part has no roof
  assert.ok(top(model(1934), 'tileOld', [-52, -52, -12, -36]) > 9);
});

test('a balcony at each of the thirteen windows to the road; to the north at six of eleven, as photographed in 1907; two to the west', () => {
  // the top of each stone slab: one under every window that has a balcony, none anywhere else
  const p = model(1934).get('stone')!.getAttribute('position'), road = [0, ...[0, 1, 2, 3, 4, 5].flatMap((k) => [5.7 + k * 4, -5.7 - k * 4])].map((x) => x - 0.45);
  const slabs = (bays: readonly number[], on: (i: number) => boolean, along: (i: number) => number, y = 3.85) => {
    const found = new Set<number>();
    for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) - y) < 1e-3 && on(i)) { const k = bays.findIndex((b) => Math.abs(along(i) - b) < 1.25); assert.ok(k >= 0, `something at ${along(i)}`); found.add(k); }
    return [...found].sort((a, b) => a - b);
  };
  // (how far a point stands out from the north wall: a slab 0.7 m, a sill much less)
  const north = (from: number) => (i: number) => p.getZ(i) < -0.9 && p.getZ(i) > -46 && p.getX(i) - 29.4 + p.getZ(i) * 2.9 / 46.7 > from, z = (i: number) => p.getZ(i), x = (i: number) => p.getX(i);
  assert.equal(slabs(road, (i) => p.getZ(i) > 0.5, x).length, 13);
  assert.deepEqual(slabs(NORTH, north(0.5), z), [0, 1, 4, 6, 9, 10]);
  assert.deepEqual(slabs([24.25, 28.85], (i) => p.getZ(i) < -46.9, x), [0, 1]);
  // below, an opening under every other window: the sills
  assert.deepEqual(slabs(NORTH, north(-0.1), z, 1.55), [0, 2, 4, 6, 8, 10]);
});

test('the lower windows are walled up only now, and the attic is gone', () => {
  assert.ok(model(2026).has('limeFaint')); assert.ok(!model(1934).has('limeFaint'));
  assert.ok(top(model(1934), 'white', [9, -13, 22, -4]) > 13); assert.ok(!(top(model(2026), 'white', [9, -13, 22, -4]) > 13));
});

test('the meshes are finite, in known colours, lighter from afar', () => {
  for (const year of [1395, 1660, 1777, 1873, 1934, 2026]) {
    const counts = ([0, 1, 2] as const).map((detail) => [...model(year, detail)].reduce((sum, [name, g]) => { assert.ok(name in PALETTE, name); const a = g.getAttribute('position').array; for (const v of a) assert.ok(Number.isFinite(v), `${year} ${detail} ${name}`); return sum + g.getAttribute('position').count / 3; }, 0));
    assert.ok(counts[0] < 45000 && counts[1] < counts[0] && counts[2] < counts[1] && counts[2] < 900, `${year}: ${counts}`);
  }
});
