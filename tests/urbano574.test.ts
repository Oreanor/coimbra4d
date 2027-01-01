import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { urbano574House, urbano574Seeds } from '../lib/town/urbano574.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundOf } from '../scripts/town/ground.mjs';

const ground = await groundOf('public/today/dem/14', 1450);
const all: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const known = urbano574Seeds.map(s => all.find(h => h.seed === s)!);
const one = (seed: number) => known.find(h => h.seed === seed)!;
const count = (h: House) => openings(new MeshKit(), h, 2026).map(w => w.floors.map(r => r.length));
const rows = (seed: number, edge: number) => openings(new MeshKit(), one(seed), 2026, ground).filter(w => w.k === edge).flatMap(w => w.floors.map(r => r.length));
const box = (h: House, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(); buildHouse(kit, h, 2026, detail, ground); let top = -Infinity, x0 = Infinity, x1 = -Infinity;
  for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i)), `${h.seed}`); top = Math.max(top, p.getY(i)); x0 = Math.min(x0, p.getX(i)); x1 = Math.max(x1, p.getX(i)); } }
  return { top, wide: x1 - x0 };
};

test('ten houses of the street stand in the slice and keep measured heights when the floor moves', () => {
  for (const [i, h] of known.entries()) {
    assert.ok(h, `${urbano574Seeds[i]} is missing`);
    const made = urbano574House(h); assert.ok(made.lidar);
    assert.equal(urbano574House({ ...h, floor: h.floor + 0.8 }).lidar!.eaves, made.lidar!.eaves);
  }
});

test('walls carry the bays counted on the photographs', () => {
  for (const [seed, edge, want] of [
    [1791909616, 0, [12, 10, 10]], [1791909616, 2, [9, 9, 9]], [465045400, 0, [10, 10, 10]], [465045400, 4, [9, 9, 9]],
    [1837637521, 0, [4, 6]], [1837637521, 1, [3, 2]], [1103871164, 0, [3]], [1103871164, 1, [1]], [928961108, 0, [0, 2]],
  ] as [number, number, number[]][]) assert.deepEqual(rows(seed, edge).slice(0, want.length), want, `${seed} wall ${edge}`);
});

test('tops agree with the laser and stay the same at every distance', () => {
  for (const [seed, top] of [[1791909616, 33.35], [465045400, 33.25], [150550353, 35.75], [1837637521, 26.05], [928961108, 28.6], [1103871164, 21], [1457126830, 21.78], [276161741, 23.35]] as const)
    for (const detail of [0, 1, 2] as const) assert.ok(Math.abs(box(one(seed), detail).top - top) < .35, `${seed} at ${detail}: ${box(one(seed), detail).top}`);
});

test('the residence keeps its frame of slabs at a distance', () => {
  const near = box(one(150550353), 0).wide, far = box(one(150550353), 2).wide;
  assert.ok(Math.abs(near - far) < .3, `${near} ${far}`);
});

test('the lawn behind the hotel is no house: its pyramids end under two metres over the garden', () => {
  const h = one(990131337); assert.ok(box(h, 0).top < 24.7); assert.equal(rows(990131337, 0).reduce((a, b) => a + b, 0), 0);
});

test('three centimetres of floor take no opening away', () => {
  for (const h of known) for (const d of [-0.03, 0.03]) assert.deepEqual(count({ ...h, floor: h.floor + d }), count(h), `${h.seed} ${d}`);
});
