import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { groundFrom, MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument, Street } from '../lib/town/city.ts';
import { CHANCEL, ERMIDA, NAVE } from '../lib/town/monuments/espiritoErmida.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

const read = (file: string) => JSON.parse(readFileSync(new URL(`../data/${file}`, import.meta.url), 'utf8'));
const row = (read('monuments.json') as Monument[]).find((m) => m.id === 'ermida-do-espirito-santo')!;
const model = (year: number, detail: Detail = 0) => { const kit = new MeshKit(); MONUMENTS[row.kind](kit, row, groundFrom(row.at, row.turn, ERMIDA.floor, () => ERMIDA.floor), detail, year); return kit.finish(); };

test('the chapel stands from the arms of King Fernando to its sale, where the model says', () => {
  assert.deepEqual([row.from, row.to, row.turn, row.floor], [1372, 1912, ERMIDA.turn, ERMIDA.floor]);
  assert.deepEqual(row.at, [...ERMIDA.at]); assert.deepEqual(row.size, [...ERMIDA.size]);
});

test('a lane leads to its door in every year it stood', () => {
  const streets = read('streets.json') as Street[];
  for (const year of [1395, 1500, 1660, 1777, 1873]) {
    const near = streets.filter((s) => s.from <= year && (s.to ?? 9999) > year).flatMap((s) => s.line).map(([x, z]) => Math.hypot(x - row.at[0], z - row.at[1]));
    assert.ok(Math.min(...near) < 4, `${year}: ${Math.min(...near).toFixed(1)} m`);
  }
});

test('two shields stand side by side over the door', () => {
  const p = model(1500).get('stone')!.getAttribute('position'), left: number[] = [], right: number[] = [];
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 3.4 && p.getZ(i) > 0.05) (p.getX(i) < 0 ? left : right).push(p.getX(i));
  assert.ok(left.length && left.length === right.length);
  assert.ok(Math.abs(Math.min(...left) + Math.max(...right)) < 1e-4);
});

test('the east part is narrower than the nave, its corners are cut and its roof runs under the same ridge', () => {
  const walls = model(1500).get('limeWarm')!.getAttribute('position'), tiles = model(1500).get('tileOld')!.getAttribute('position');
  const wide = (from: number, to: number) => { const x: number[] = []; for (let i = 0; i < walls.count; i++) if (walls.getZ(i) < from && walls.getZ(i) > to && walls.getY(i) < 4.8) x.push(Math.abs(walls.getX(i) - CHANCEL.x)); return Math.max(...x) * 2; };
  assert.ok(Math.abs(wide(-NAVE - 0.5, -CHANCEL.cut - 0.3) - 2 * CHANCEL.half) < 0.15, String(wide(-NAVE - 0.5, -CHANCEL.cut - 0.3)));
  assert.ok(wide(-22.6, -22.9) < 2 * CHANCEL.end + 0.1);
  let top = -9, low = 9; for (let i = 0; i < tiles.count; i++) { if (tiles.getZ(i) < -NAVE - 1) top = Math.max(top, tiles.getY(i)); if (tiles.getZ(i) < -22.5) low = Math.min(low, tiles.getY(i)); }
  assert.ok(Math.abs(top - ERMIDA.size[2]) < 0.1 && low > 4.9 && low < 5.4, `${top} ${low}`);
});

test('the meshes are finite, in known colours, lighter from afar', () => {
  for (const year of [1395, 1660, 1873]) {
    const counts = ([0, 1, 2] as const).map((detail) => { let n = 0; for (const [colour, g] of model(year, detail)) { assert.ok(colour in PALETTE, colour); const p = g.getAttribute('position'); n += p.count / 3; for (let i = 0; i < p.count; i++) assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); } return n; });
    assert.ok(counts[0] > counts[1] && counts[1] > counts[2], counts.join());
  }
});
