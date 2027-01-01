import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { COELHO_110, coelho1289House } from '../lib/town/coelho1289.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { coelhoGround } from '../scripts/town/coelhoGround.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// Rua Coelho da Rocha 110 and the ground at the upper bend, 2026, against the laser of 2024 and the Street View of June 2026 (ticket 1289).
const town: { houses: House[] } = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString());
const house = town.houses.find((h) => h.seed === COELHO_110)!;

test('nº 110 is one storey with a door between two windows, and two windows over the valley', () => {
  const own = coelho1289House(house); assert.deepEqual([own.floors, own.floor], [1, 40.4]);
  const all = openings(new MeshKit(), house, 2026), row = (k: number) => all.find((s) => s.k === k)?.floors.map((f) => f.length) ?? [];
  assert.deepEqual(row(0), [3]); assert.deepEqual(row(1), [2]);
});

test('its roof lies on the laser and nothing is broken at any distance', () => {
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); buildHouse(kit, house, 2026, detail); let top = -Infinity, low = Infinity;
    for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); top = Math.max(top, p.getY(i)); low = Math.min(low, p.getY(i)); } }
    assert.ok(Math.abs(top - 45.45) < 0.35, `${detail}: ridge ${top}`); assert.ok(low < 37.5, `${detail}: foot ${low}`);
  }
});

test('the bend lies over the footpath, and the land beyond is left alone', () => {
  assert.ok(Math.abs(coelhoGround(-1126, 314, NaN) - 40.2) < 0.6); assert.ok(coelhoGround(-1111.5, 314, NaN) < 36.5);
  assert.equal(coelhoGround(-1050, 300, 77), 77); assert.equal(coelhoGround(-1126, 420, 77), 77);
});
