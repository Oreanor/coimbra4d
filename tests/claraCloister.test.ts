import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { COURT } from '../lib/town/monuments/claraCloister.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[], it = all.find((m) => m.id === 'santa-clara-cloister')!;
type P = [number, number, number];
const drawn = (year: number, detail: 0 | 1 | 2) => { const kit = new MeshKit(), at: P[] = []; MONUMENTS[it.kind](kit, it, () => 0, detail, year); for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) at.push([p.getX(i), p.getY(i), p.getZ(i)]); } assert.ok(at.flat().every(Number.isFinite)); return at; };
const top = (at: P[], keep: (p: P) => boolean) => Math.max(...at.filter(keep).map((p) => p[1]));

test('the cloister keeps to the common share of triangles in every year', () => {
  for (const year of [1777, 1873, 1934, 2026]) for (const d of [0, 1, 2] as const) { const n = drawn(year, d).length / 3; assert.ok(n <= [15000, 3000, 300][d], `${year} detail ${d}: ${n}`); }
});

test('its court and heights are those of the plan and the laser', () => {
  const at = drawn(1873, 0), wall = COURT.a - 0.2;
  assert.ok(Math.abs(COURT.pitch - 43.05 / 6.67) < 0.05 && Math.abs(COURT.a + COURT.b - 49.2) < 0.4);
  assert.ok(Math.abs(top(at, ([x, , z]) => Math.abs(x) < wall - 0.6 && Math.abs(z) < 1) - 7.36) < 0.05, 'the balusters of a balcony over the middle arch, nothing higher so far out');
  const column = 21.36, u = COURT.a - 0.33 - column, v = COURT.b - 0.33 - column; assert.ok(Math.abs(Math.hypot(u, v) - 4.1) < 0.2, 'the two columns at a corner stand as far apart as on makers-166');
});

test('the pillar in the garden came after the photograph of Biel', () => {
  const middle = ([x, , z]: P) => Math.hypot(x, z) < 2; assert.ok(top(drawn(1873, 0), middle) < 1); assert.ok(top(drawn(1934, 0), middle) > 10);
});

test('it fills the place the convent leaves for it', () => {
  const main = all.find((m) => m.id === 'santa-clara-nova')!, a = main.turn! * Math.PI / 180, dx = it.at[0] - main.at[0], dz = it.at[1] - main.at[1];
  assert.equal(it.turn, main.turn); assert.equal(it.floor, main.floor);
  assert.ok(Math.hypot(-dx * Math.cos(a) - dz * Math.sin(a) + 20 + 67.4, dx * Math.sin(a) - dz * Math.cos(a) + 1 + 78.25) < 0.2);
});
