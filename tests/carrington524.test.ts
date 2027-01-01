import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { carrington524Seeds } from '../lib/town/carrington524.ts';
import { carrington524Roofs } from '../scripts/town/carrington524.mjs';
import { readOutlines } from '../scripts/town/outlines.mjs';
import type { House } from '../lib/town/city.ts';

// TOWN points at a town built apart from the public one.
const town: House[] = JSON.parse(gunzipSync(readFileSync(process.env.TOWN ?? 'public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;
const top = (seed: number) => {
  const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); let y = -Infinity;
  for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); }
  return y;
};

// Highest point by the laser of 2024, the stair and lift houses included, parapets allowed for.
const heads: [number, number][] = [[1059762892, 42.65], [844096071, 42.5], [1516581047, 44.8], [428491815, 44.7], [1650428657, 44.85], [851379053, 44.85],
  [1170073226, 39.9], [1311124764, 35.6], [588937357, 26], [349473663, 26.05], [1354714735, 23.23], [1660303282, 26.4]];
test('twelve roofs round Rua Helena Carrington stand at the height of the laser', () => {
  assert.equal(heads.length, carrington524Seeds.length);
  for (const [seed, head] of heads) assert.ok(Math.abs(top(seed) - head) < 1.1, `${seed}: ${top(seed).toFixed(2)} against ${head}`);
});

// Openings of the walls seen on the views of June 2026, lowest storey first: the wall's place in the list of `openings`.
const seen: Record<number, [number, number[]][]> = {
  1059762892: [[0, [3, 4, 4, 4, 4, 4]]], 844096071: [[0, [3, 4, 4, 4, 4, 4]]], 1516581047: [[0, [6, 6, 6, 6, 6, 6, 6]], [2, [0, 7, 7, 7, 7, 7, 7]]],
  428491815: [[0, [3, 3, 3, 3, 3, 3, 3]], [7, [6, 6, 6, 6, 6]], [9, [0, 3, 3, 3, 3]]], 1650428657: [[0, [6, 5, 5, 5, 5, 5, 5]]],
  851379053: [[0, [4, 4, 4, 4, 4, 4, 4]], [10, [5, 5, 5, 5, 5]]], 1170073226: [[1, [4, 4, 4, 4, 4]]], 1311124764: [[1, [2, 3, 3, 3]], [5, [2, 5, 5, 5]]], 349473663: [[3, [8]]],
};
test('the walls of the street keep their bays', () => {
  for (const [seed, walls] of Object.entries(seen)) {
    const all = openings(new MeshKit(), of(+seed), 2026);
    for (const [k, bays] of walls) assert.deepEqual(all[k].floors.map(r => r.length), bays, `${seed} wall ${k}`);
  }
});

test('a plot surveyed again keeps the later survey', () => {
  const plots: Record<number, object> = { 1662: { ...readOutlines()[1662], seen: { up: 3 } } };
  const was = plots[1662]; carrington524Roofs(plots); assert.equal(plots[1662], was);
});
