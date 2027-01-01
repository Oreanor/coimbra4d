import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { azevedo601House, azevedo601Seeds } from '../lib/town/azevedo601.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundOf } from '../scripts/town/ground.mjs';

const ground = await groundOf('public/today/dem/14', 1450);
const all: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const known = azevedo601Seeds.map(s => all.find(h => h.seed === s)!);
const one = (seed: number) => known.find(h => h.seed === seed)!;
/** Openings of one wall of the outline, storey by storey. */
const rows = (seed: number, edge: number) => openings(new MeshKit(), one(seed), 2026, ground).filter(w => w.k === edge).flatMap(w => w.floors.map(r => r.length));

test('every house of the street stands in the slice and takes its measured body', () => {
  for (const [i, h] of known.entries()) { assert.ok(h, `${azevedo601Seeds[i]} is missing`); assert.notEqual(azevedo601House(h), h, `${h.seed}: the floor moved to ${h.floor}`); }
});

test('a new floor within a metre does not undo the survey', () => {
  for (const h of known) { const moved = { ...h, floor: h.floor + 0.8 }; assert.notEqual(azevedo601House(moved), moved); assert.equal(azevedo601House(moved).lidar!.eaves, azevedo601House(h).lidar!.eaves); }
});

test('street walls carry the counted bays', () => {
  assert.deepEqual(rows(766727384, 0), [5, 5, 5]);
  assert.deepEqual(rows(1122320910, 0), [5, 5]);
  assert.deepEqual(rows(812151920, 0), [4, 4, 4]);
  assert.deepEqual(rows(1550853251, 0), [3, 3]);
});

test('the corner house keeps six bays and its narrow end, nº 2 and 4 their recess', () => {
  const main = rows(1501395087, 0), pair = rows(1694036318, 0);
  assert.deepEqual(main.slice().sort(), [1, 1, 1, 6, 6, 6]);
  assert.deepEqual(pair.filter(Boolean), [6, 6]);
});

test('nothing rises over the measured ridge but chimneys, at any level of detail', () => {
  for (const h of known) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); buildHouse(kit, h, 2026, detail, ground); let y = -Infinity;
    for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i)), `${h.seed}`); y = Math.max(y, p.getY(i)); } }
    assert.ok(y < azevedo601House(h).lidar!.ridge + 2.2, `${h.seed} ${detail}: ${y}`);
  }
});

test('three centimetres of floor take no opening away', () => {
  const count = (h: House) => openings(new MeshKit(), h, 2026).map(w => w.floors.map(r => r.length));
  for (const h of known) for (const d of [-0.03, 0.03]) assert.deepEqual(count({ ...h, floor: h.floor + d }), count(h), `${h.seed} ${d}`);
});

test('houses in parts cover their plan, each part up to its own eaves', () => {
  const area = (r: readonly (readonly [number, number])[]) => Math.abs(r.reduce((s, [x, z], i) => s + x * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * z, 0)) / 2;
  for (const seed of [1501395087, 1694036318, 812151920, 1550853251]) {
    const h = azevedo601House(one(seed)), parts = h.lidar!.parts!;
    assert.equal(parts.length, 2, `${seed}`);
    assert.ok(Math.abs(parts.reduce((s, p) => s + area(p.ring), 0) - area(h.outline!)) < 0.05, `${seed}: ${parts.map(p => area(p.ring))} of ${area(h.outline!)}`);
    for (const p of parts) assert.ok(Math.abs(h.floor + p.storeys!.reduce((a, b) => a + b, 0) - p.eaves) < 0.2, `${seed}: ${p.eaves}`);
  }
});
