import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { pita563House, pita563Seeds } from '../lib/town/pita563.ts';
import { wallOf } from '../lib/town/castro479.ts';
import { inner, plot } from '../lib/town/pita563Fronts.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundOf } from '../scripts/town/ground.mjs';

const ground = await groundOf('public/today/dem/14', 1450);
const all: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const known = pita563Seeds.map(s => all.find(h => h.seed === s)!);
const one = (seed: number) => known.find(h => h.seed === seed)!;
const count = (h: House) => openings(new MeshKit(), h, 2026).map(w => w.floors.map(r => r.length));
/** Openings to a floor on one wall; a wall cut by a step counts its pieces one after another. */
const rows = (seed: number, edge: number) => openings(new MeshKit(), one(seed), 2026, ground).filter(w => w.k === edge).map(w => w.floors.map(r => r.length));
const top = (h: House, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(); buildHouse(kit, h, 2026, detail, ground); let most = -Infinity;
  for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i)), `${h.seed}`); most = Math.max(most, p.getY(i)); } }
  return most;
};

test('15 houses of the ticket stand in the slice and keep measured heights when the floor moves', () => {
  assert.equal(known.length, 15);
  for (const [i, h] of known.entries()) {
    assert.ok(h, `${pita563Seeds[i]} is missing`);
    const made = pita563House(h); assert.ok(made.lidar?.parts);
    assert.equal(pita563House({ ...h, floor: h.floor + 0.5 }).lidar!.eaves, made.lidar!.eaves);
    assert.equal(pita563House(made).floor, made.floor);
  }
});
test('walls carry the openings seen on the photographs', () => {
  // Lote 13: four ribbons, the glass door at the head of the stairs, four lights in the brick; the porch cuts the wall in five.
  assert.deepEqual(rows(2117923302, 0), [[0, 1, 1, 1, 1]]); assert.deepEqual(rows(2117923302, 2), [[0, 1, 0, 0, 0]]); assert.deepEqual(rows(2117923302, 4), [[0, 1, 1, 1, 1]]);
  assert.deepEqual(rows(313217735, 2), [[2, 1, 1, 1], [4, 6, 6]]);
  assert.deepEqual(rows(2140512312, 2), [[0, 3, 3, 3, 3]]);
  assert.deepEqual(rows(97398309, 10), [[0, 1, 3, 3, 2]]); assert.deepEqual(rows(97398309, 0), [[0, 2, 2, 2, 2]]);
  assert.deepEqual(rows(282915630, 1), [[0, 0, 2, 2, 2], [0, 0, 2, 2]]);
  assert.deepEqual(rows(669979959, 1), [[2, 3, 3]]);
  // The lane: a door and its windows to a house, the garage door is drawn.
  for (const [seed, edge, n] of [[1347782187, 1, 2], [48214968, 0, 2], [48214968, 4, 1], [950889300, 0, 3], [1778461673, 0, 3], [1253936900, 6, 3], [963228370, 0, 0]] as const) assert.deepEqual(rows(seed, edge), [[n]], `${seed}`);
});
test('tops agree with the laser at every distance', () => {
  for (const [seed, y] of [[2117923302, 88.5], [313217735, 85.3], [2140512312, 84.9], [97398309, 83.25], [282915630, 79.9], [692714295, 69.5], [669979959, 56.2], [2013858519, 44.5], [1347782187, 40.45], [48214968, 40.2], [950889300, 41.4], [1778461673, 42.05], [1253936900, 43.9], [963228370, 39.62], [1763786223, 42.1]] as const)
    for (const detail of [0, 1] as const) assert.ok(Math.abs(top(one(seed), detail) - y) < .2, `${seed} ${detail}: ${top(one(seed), detail)}`);
});
test('a wall at an inner corner is drawn on the street side', () => {
  const o = one(692714295).outline!, kit = new MeshKit(), w = inner(kit, o[1], o[2]), [x, z] = w.n, m = [(o[1][0] + o[2][0]) / 2 + x * .3, (o[1][1] + o[2][1]) / 2 + z * .3];
  assert.ok(!o.reduce((t, [ax, az], i) => { const [bx, bz] = o[(i + 1) % o.length]; return (az > m[1]) !== (bz > m[1]) && m[0] < (bx - ax) * (m[1] - az) / (bz - az) + ax ? !t : t; }, false));
  for (const h of known) { const p = h.outline!; plot((k: number) => wallOf(kit, p, k), p.length).forEach((q, i) => assert.ok(Math.hypot(q[0] - p[i][0], q[1] - p[i][1]) < .01, `${h.seed} ${i}`)); }
});
test('three centimetres of floor take no opening away', () => {
  for (const h of known) for (const d of [-0.03, 0.03]) assert.deepEqual(count({ ...h, floor: h.floor + d }), count(h), `${h.seed} ${d}`);
});
