import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { CLARA_PARTS } from '../lib/town/monuments/claraNovaParts.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { CLARA, CLARA_PART } from '../lib/town/monuments/modernChurches.ts';
import { placeOf } from '../lib/town/monuments/modernParts.ts';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[];
const PARTS = { santaClaraNova: CLARA_PART, ...CLARA_PARTS }, parts = Object.entries(PARTS).map(([kind, part]) => ({ it: all.find((m) => m.kind === kind)!, part }));
const drawn = (it: Monument, year: number, detail: 0 | 1 | 2) => { const kit = new MeshKit(), at: number[][] = []; MONUMENTS[it.kind](kit, it, () => 0, detail, year); for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) at.push([p.getX(i), p.getY(i), p.getZ(i)]); } return at; };

test('every part of the convent keeps to the common share of triangles in every year', () => {
  for (const { it } of parts) for (const year of [1777, 1873, 1934, 2026]) if (it.from <= year) for (const d of [0, 1, 2] as const) { const n = drawn(it, year, d).length / 3; assert.ok(n > 4 && n <= [15000, 3000, 300][d], `${it.id} ${year} detail ${d}: ${n}`); }
});

test('the house and the church of the friars below keep to it too, and stand side by side', () => {
  const [house, church] = ['sao-francisco', 'sao-francisco-church'].map((id) => all.find((m) => m.id === id)!);
  for (const it of [house, church]) for (const year of [1777, 1934, 2026]) for (const d of [0, 1, 2] as const) { const n = drawn(it, year, d).length / 3; assert.ok(n > 4 && n <= [15000, 3000, 300][d], `${it.id} ${year} detail ${d}: ${n}`); }
  const a = house.turn * Math.PI / 180, dx = church.at[0] - house.at[0], dz = church.at[1] - house.at[1];
  assert.equal(church.turn, house.turn); assert.equal(church.floor, house.floor);
  assert.ok(Math.hypot(-dx * Math.cos(a) - dz * Math.sin(a) + 47.1, dx * Math.sin(a) - dz * Math.cos(a)) < 0.03);
});

test('the parts stand in the one frame of the convent, so that their walls meet', () => {
  for (const { it, part } of parts) { const w = placeOf(CLARA, part); assert.deepEqual([it.at, it.turn, it.floor, it.size], [w.at, w.turn, w.floor, [...w.size]], it.id); assert.equal(it.site, 'santa-clara-nova'); }
});

test('no part draws beyond its own place by more than its steps', () => {
  for (const { it } of parts) for (const [x, y, z] of drawn(it, Math.max(1934, it.from), 0)) assert.ok(Math.abs(x) < it.size[0] / 2 + 3.6 && z < 3.6 && z > -it.size[1] - 3.6 && y < it.size[2] * 1.25 + 3, `${it.id}: ${[x, y, z].map((v) => v.toFixed(1))}`);
});
