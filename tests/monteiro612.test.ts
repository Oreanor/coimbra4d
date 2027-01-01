import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { monteiro612House, monteiro612Seeds } from '../lib/town/monteiro612.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundOf } from '../scripts/town/ground.mjs';

const ground = await groundOf('public/today/dem/14', 1450);
const all: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const known = monteiro612Seeds.map(s => all.find(h => h.seed === s)!);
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

test('33 buildings stand in the slice and keep measured heights when the floor moves', () => {
  assert.equal(known.length, 33);
  for (const [i, h] of known.entries()) {
    assert.ok(h, `${monteiro612Seeds[i]} is missing`);
    const made = monteiro612House(h); assert.ok(made.lidar?.parts);
    assert.equal(monteiro612House({ ...h, floor: h.floor + 0.8 }).lidar!.eaves, made.lidar!.eaves);
    assert.equal(monteiro612House(made).floor, made.floor);
  }
});

test('walls carry the bays counted on the photographs', () => {
  for (const [seed, edge, want, part] of [
    [1815501717, 0, [3, 3]], [1723883588, 0, [3, 3]], [2039289914, 0, [3, 3]], [2031946273, 0, [3, 3]], [1122630027, 0, [3, 3]],
    [1316127634, 0, [1, 4, 4, 4]], [883140265, 0, [3, 3, 3, 3]], [1908634383, 0, [3, 3]], [2050152655, 0, [10, 10, 6]], [2139042187, 0, [3, 3]],
    [1547207120, 0, [3, 3]], [1547207120, 3, [2, 2]], [1547207120, 5, [2, 2]], [2054389877, 0, [2, 3]], [1325127164, 6, [1, 2, 2, 2]], [1325127164, 0, [3, 4, 4, 4], 1], [311407138, 0, [7, 7, 7, 7]], [1857050458, 0, [1, 1, 1]],
    [249687527, 0, [2, 3, 3]], [178962209, 2, [0, 3, 3]], [774721455, 0, [8]], // 1421: eight garage doors on the panorama of June 2026 (ticket 1265)
  ] as [number, number, number[], number?][]) assert.deepEqual(rows(seed, edge, part).slice(0, want.length), want, `${seed} wall ${edge}`);
});

test('tops agree with the laser at every distance', () => {
  for (const [seed, y] of [[1723883588, 114.7], [1316127634, 119.2], [883140265, 117.1], [1908634383, 112.7], [2050152655, 115.2], [2139042187, 111.5], [1547207120, 113.2], [2054389877, 111.6], [1325127164, 119.4], [1857050458, 113.2], [178962209, 122.4], [774721455, 106.6], [1911061644, 109.3], [94844112, 110.3], [1458640426, 110.8], [311407138, 121.2]] as const)
    for (const detail of [0, 1, 2] as const) assert.ok(Math.abs(top(one(seed), detail) - y) < .45, `${seed} at ${detail}: ${top(one(seed), detail)}`);
});

test('three centimetres of floor take no opening away', () => {
  for (const h of known) for (const d of [-0.03, 0.03]) assert.deepEqual(count({ ...h, floor: h.floor + d }), count(h), `${h.seed} ${d}`);
});
