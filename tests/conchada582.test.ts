import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { conchada582House, conchada582Seeds } from '../lib/town/conchada582.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundOf } from '../scripts/town/ground.mjs';

const ground = await groundOf('public/today/dem/14', 1450);
const all: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const known = conchada582Seeds.map(s => all.find(h => h.seed === s)!);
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

test('25 buildings of the street and the garage deck stand in the slice and keep measured heights when the floor moves', () => {
  assert.equal(known.length, 26);
  for (const [i, h] of known.entries()) {
    assert.ok(h, `${conchada582Seeds[i]} is missing`);
    const made = conchada582House(h); assert.ok(made.lidar?.parts);
    assert.equal(conchada582House({ ...h, floor: h.floor + 0.8 }).lidar!.eaves, made.lidar!.eaves);
    assert.equal(conchada582House(made).floor, made.floor);
  }
});

test('walls carry the bays counted on the photographs', () => {
  for (const [seed, edge, want, part] of [
    [1654739628, 0, [3, 3, 3]], [570772822, 0, [3, 3]], [1868950270, 0, [4, 4]], [1304647543, 0, [3]], [1304647543, 4, [2]], [1304647543, 5, [1]], [1304647543, 6, [1]], [1304647543, 7, [1]], [1604525431, 1, [1, 0, 0]], [1604525431, 3, [1, 0, 0]], [1107109031, 2, [2, 2]], [1024363428, 0, [3, 0]], [1647578964, 0, [3, 3, 3]],
    [1504731740, 0, [3, 3, 3]], [160302630, 0, [6, 6, 6]], [785043774, 0, [3]], [1378300607, 0, [5, 5, 5]], [574709929, 0, [3, 3]], [1107109031, 0, [4, 4]], [2047164460, 0, [3, 1]],
    [1353036788, 0, [4, 4]], [830479091, 0, [4, 3]], [32125017, 0, [1, 1]], [1814226256, 0, [3, 3]], [493301531, 0, [4, 3]], [58795003, 0, [4, 3]], [1078434523, 0, [4, 2]], [1604525431, 0, [8, 8, 8]],
  ] as [number, number, number[], number?][]) assert.deepEqual(rows(seed, edge, part).slice(0, want.length), want, `${seed} wall ${edge}`);
});

test('tops agree with the laser at every distance', () => {
  for (const [seed, y] of [[1304647543, 96.2], [1504731740, 103], [1378300607, 106.2], [785043774, 100.4], [574709929, 103.5], [58795003, 105], [1078434523, 105.3], [1604525431, 108.4], [160302630, 104], [1107109031, 105.3], [2047164460, 107.4], [570772822, 98.8], [1814226256, 103]] as const)
    for (const detail of [0, 1, 2] as const) assert.ok(Math.abs(top(one(seed), detail) - y) < .45, `${seed} at ${detail}: ${top(one(seed), detail)}`);
});

test('three centimetres of floor take no opening away', () => {
  for (const h of known) for (const d of [-0.03, 0.03]) assert.deepEqual(count({ ...h, floor: h.floor + d }), count(h), `${h.seed} ${d}`);
});
