import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { raposo525House, raposo525Seeds } from '../lib/town/raposo525.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundOf } from '../scripts/town/ground.mjs';

const ground = await groundOf('public/today/dem/14', 1450);
const all: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const known = raposo525Seeds.map(s => all.find(h => h.seed === s)!);
const one = (seed: number) => known.find(h => h.seed === seed)!;
/** Openings of one wall of the outline, storey by storey. */
const rows = (seed: number, edge: number) => openings(new MeshKit(), one(seed), 2026, ground).filter(w => w.k === edge).flatMap(w => w.floors.map(r => r.length));

test('every house of the street stands in the slice and takes its measured body', () => {
  for (const [i, h] of known.entries()) { assert.ok(h, `${raposo525Seeds[i]} is missing`); assert.notEqual(raposo525House(h), h, `${h.seed}: the floor moved to ${h.floor}`); }
});

test('a new floor within a metre does not undo the survey', () => {
  for (const h of known) { const moved = { ...h, floor: h.floor + 0.8 }; assert.notEqual(raposo525House(moved), moved); assert.equal(raposo525House(moved).lidar!.eaves, raposo525House(h).lidar!.eaves); }
});

test('street walls carry the counted bays', () => {
  assert.deepEqual(rows(732237312, 0), [9, 9, 9]);
  assert.deepEqual(rows(993523151, 0), [9, 9, 9]);
  assert.deepEqual(rows(1472708865, 0), [9, 9, 9, 9]);
  assert.deepEqual(rows(2051395052, 0), [7, 7, 7, 7]);
  assert.deepEqual(rows(1323970269, 0), [0, 8, 8, 8]);
  assert.deepEqual(rows(1785445391, 1), [8, 7, 7]);
});

test('the yard side of nº 1249 opens in an arcade', () => {
  assert.deepEqual(rows(1323970269, 2), [7, 8, 8, 8]);
});

test('garage decks have no windows', () => {
  for (const seed of [1553110399, 1462402649]) assert.equal(openings(new MeshKit(), one(seed), 2026, ground).flatMap(w => w.floors.flat()).length, 0);
});

test('nothing rises over the measured ridge but chimneys, at any level of detail', () => {
  for (const h of known) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); buildHouse(kit, h, 2026, detail, ground); let y = -Infinity;
    for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i)), `${h.seed}`); y = Math.max(y, p.getY(i)); } }
    assert.ok(y < raposo525House(h).lidar!.ridge + 2.2, `${h.seed} ${detail}: ${y}`);
  }
});
