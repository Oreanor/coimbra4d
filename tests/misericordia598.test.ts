import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { misericordia598House, misericordia598Seeds } from '../lib/town/misericordia598.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundOf } from '../scripts/town/ground.mjs';

const ground = await groundOf('public/today/dem/14', 1450);
const all: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const known = misericordia598Seeds.map(s => all.find(h => h.seed === s)!);
const one = (seed: number) => known.find(h => h.seed === seed)!;
const count = (h: House) => openings(new MeshKit(), h, 2026).map(w => w.floors.map(r => r.length));
/** Openings to a floor on one wall; the walls come part after part, each part counting its own from 0. */
const rows = (seed: number, edge: number, part = 0) => { let at = -1;
  return openings(new MeshKit(), one(seed), 2026, ground).filter(w => { if (w.k === 0) at++; return at === part && w.k === edge; }).flatMap(w => w.floors.map(r => r.length)); };
const top = (h: House, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(); buildHouse(kit, h, 2026, detail, ground); let most = -Infinity;
  for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i)), `${h.seed}`); most = Math.max(most, p.getY(i)); } }
  return most;
};

test('23 houses of the street stand in the slice and keep measured heights when the floor moves', () => {
  assert.equal(known.length, 23);
  for (const [i, h] of known.entries()) {
    assert.ok(h, `${misericordia598Seeds[i]} is missing`);
    const made = misericordia598House(h); assert.ok(made.lidar?.parts);
    assert.equal(misericordia598House({ ...h, floor: h.floor + 0.8 }).lidar!.eaves, made.lidar!.eaves);
    assert.equal(misericordia598House(made).floor, made.floor);
  }
});

test('walls carry the openings seen on the photographs', () => {
  for (const [seed, edge, want, part] of [
    [526593085, 0, [3]], [2074762674, 0, [0, 1]], [563965370, 0, [4]], [1539746865, 0, [4]], [238801659, 0, [0, 2]], [274096988, 0, [0, 1]], [1930683375, 0, [3]],
    [166509449, 0, [2, 1]], [166509449, 1, [1, 2]], [278769863, 0, [1, 1]], [963378979, 0, [1, 1, 1]], [963378979, 4, [0, 0, 1]], [278769863, 3, [1, 1], 1], [1539746865, 0, [2], 1], [238801659, 0, [1], 1], [762634233, 0, [1], 1], [348079420, 0, [3], 1], [348079420, 0, [0, 1, 1]], [348079420, 2, [0, 1, 1]], [348079420, 6, [0, 2, 2]], [348079420, 7, [0, 0, 3]], [348079420, 9, [3], 1], [348079420, 8, [1], 1],
  ] as [number, number, number[], number?][]) assert.deepEqual(rows(seed, edge, part), want, `${seed} wall ${edge}`);
});

test('tops agree with the laser or the photograph at every distance', () => {
  for (const [seed, y] of [[1950077204, 96.8], [526593085, 99.1], [2074762674, 103.1], [563965370, 100.6], [1539746865, 100.6], [238801659, 100.8], [274096988, 100.4], [1618729904, 96.8], [1930683375, 98.6], [166509449, 102], [227997828, 98.6], [278769863, 107.1], [963378979, 107.3], [1593697624, 98.2], [453832745, 98.6], [762634233, 100.6], [1647403027, 100.4], [348079420, 109.9]] as const)
    for (const detail of [0, 1, 2] as const) assert.ok(Math.abs(top(one(seed), detail) - y) < .45, `${seed} at ${detail}: ${top(one(seed), detail)}`);
});

test('three centimetres of floor take no opening away', () => {
  for (const h of known) for (const d of [-0.03, 0.03]) assert.deepEqual(count({ ...h, floor: h.floor + d }), count(h), `${h.seed} ${d}`);
});
