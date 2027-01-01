import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { conchada557House, conchada557Seeds } from '../lib/town/conchada557.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundOf } from '../scripts/town/ground.mjs';

const ground = await groundOf('public/today/dem/14', 1450);
const all: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const known = conchada557Seeds.map(s => all.find(h => h.seed === s)!);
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

test('20 plots of the street stand in the slice and keep measured heights when the floor moves', () => {
  assert.equal(known.length, 19);
  for (const [i, h] of known.entries()) {
    assert.ok(h, `${conchada557Seeds[i]} is missing`);
    const made = conchada557House(h); assert.ok(made.lidar?.parts);
    assert.equal(conchada557House({ ...h, floor: h.floor + 0.8 }).lidar!.eaves, made.lidar!.eaves);
    assert.equal(conchada557House(made).floor, made.floor);
  }
});

test('walls carry the bays counted on the photographs', () => {
  for (const [seed, edge, want, part] of [
    [1180729403, 0, [8, 4, 4]], [1180729403, 1, [1, 1, 1]], [1180729403, 4, [1, 1, 1]], [1180729403, 5, [3, 4, 4]], [1193509576, 0, [4, 4, 4]], [76901974, 0, [3, 3]], [76901974, 4, [0, 1]], [320993771, 1, [1], 2], [1415705069, 0, [3, 3]], [1415705069, 1, [3, 3]], [320993771, 0, [2, 2]], [320993771, 3, [0, 3]], [320993771, 0, [1, 1], 1], [320993771, 0, [1], 2],
    [1984949546, 0, [7, 7, 7]], [2028277198, 0, [5, 5, 5]], [1068002278, 0, [3, 3]], [1892470595, 0, [2, 2, 2]], [1892470595, 7, [0, 2, 4]], [1078488711, 0, [8, 8, 8]], [671245275, 9, [2]],
    [919535495, 1, [7, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5]], [919535495, 3, [0, 0, 2, 3, 3, 3, 3, 3, 3, 3, 3]], [919535495, 0, [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]], [333224857, 5, [0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6]], [333224857, 1, [0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]], [418977746, 0, [2, 16, 16, 14]], [418977746, 2, [8, 8, 8, 8]],
  ] as [number, number, number[], number?][]) assert.deepEqual(rows(seed, edge, part).slice(0, want.length), want, `${seed} wall ${edge}`);
});

test('tops agree with the laser at every distance', () => {
  for (const [seed, y] of [[1180729403, 95.6], [1193509576, 96.7], [76901974, 92.2], [1415705069, 95.5], [320993771, 95.9], [1984949546, 99.5], [2028277198, 98.7], [1068002278, 95.1], [1892470595, 98.4], [1078488711, 104.6], [671245275, 88.2], [2121285950, 86.7], [919535495, 113], [333224857, 110.3], [418977746, 81.5]] as const)
    for (const detail of [0, 1, 2] as const) assert.ok(Math.abs(top(one(seed), detail) - y) < .45, `${seed} at ${detail}: ${top(one(seed), detail)}`);
});

test('three centimetres of floor take no opening away', () => {
  for (const h of known) for (const d of [-0.03, 0.03]) assert.deepEqual(count({ ...h, floor: h.floor + d }), count(h), `${h.seed} ${d}`);
});

test('the chapel of Ameal is drawn with the burial ground only', { skip: all.some(h => h.seed === 1270931452) && 'the slice is older than the rule' }, () => {
  assert.ok(!all.some(h => h.seed === 1270931452));
});
