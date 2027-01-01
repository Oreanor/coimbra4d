import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { henriques621House, henriques621Seeds } from '../lib/town/henriques621.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundOf } from '../scripts/town/ground.mjs';

const ground = await groundOf('public/today/dem/14', 1450);
const all: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const known = henriques621Seeds.map(s => all.find(h => h.seed === s)!);
const one = (seed: number) => known.find(h => h.seed === seed)!;
const count = (h: House) => openings(new MeshKit(), h, 2026).map(w => w.floors.map(r => r.length));
const rows = (seed: number, edge: number) => openings(new MeshKit(), one(seed), 2026, ground).filter(w => w.k === edge).flatMap(w => w.floors.map(r => r.length));
const box = (h: House, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(); buildHouse(kit, h, 2026, detail, ground); let top = -Infinity;
  for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i)), `${h.seed}`); top = Math.max(top, p.getY(i)); } }
  return top;
};

test('eight houses of the avenue stand in the slice and keep measured heights when the floor moves', () => {
  for (const [i, h] of known.entries()) {
    assert.ok(h, `${henriques621Seeds[i]} is missing`);
    const made = henriques621House(h); assert.ok(made.lidar?.parts);
    assert.equal(henriques621House({ ...h, floor: h.floor + 0.8 }).lidar!.eaves, made.lidar!.eaves);
    assert.deepEqual(henriques621House(made).outline, made.outline);
  }
});

// 518 is drawn in two parts: its wall 0 is the long front. The upper floor of 2177 over its terrace is no wall of the body: its lights are drawn.
test('walls carry the bays counted on the photographs', () => {
  for (const [seed, edge, want] of [
    [1951102029, 0, [1, 2, 1]], [1892391931, 0, [2, 3, 3]], [1093550459, 6, [0, 3, 2]], [749173394, 0, [0, 1, 1]], [749173394, 2, [0, 3, 3]], [749173394, 4, [1, 1, 1]],
    [148799478, 0, [5, 5, 6]], [1911584835, 3, [0, 2, 3]], [1911584835, 5, [1, 1, 1]], [739916774, 3, [1]], [1089947187, 1, [1]],
  ] as [number, number, number[]][]) assert.deepEqual(rows(seed, edge).slice(0, want.length), want, `${seed} wall ${edge}`);
});

test('tops agree with the laser at every distance', () => {
  for (const [seed, top] of [[1951102029, 124.35], [1093550459, 126.1], [749173394, 127.3], [148799478, 128.3], [1911584835, 124.7], [739916774, 115.5]] as const)
    for (const detail of [0, 1, 2] as const) assert.ok(Math.abs(box(one(seed), detail) - top) < .4, `${seed} at ${detail}: ${box(one(seed), detail)}`);
});

test('three centimetres of floor take no opening away', () => {
  for (const h of known) for (const d of [-0.03, 0.03]) assert.deepEqual(count({ ...h, floor: h.floor + d }), count(h), `${h.seed} ${d}`);
});
