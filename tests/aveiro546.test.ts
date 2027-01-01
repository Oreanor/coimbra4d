import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { aveiro546Seeds } from '../lib/town/aveiro546.ts';
import { aveiro546Roofs } from '../scripts/town/aveiro546.mjs';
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

// Highest point by the laser of 2024; 6580 off the view of July 2026.
const heads: [number, number][] = [[853988216, 33.2], [179317891, 42.1], [1787372007, 48.9], [1405674646, 49.8], [1395825839, 42.05], [2070198465, 42.4], [1343182651, 55.1], [1828766965, 55.9],
  [718630881, 47.2], [1235735492, 44.25], [1804547249, 57.1], [154218420, 54.45], [1258033955, 44.05], [1080998573, 66.6], [1917338814, 62.6], [444481630, 45.8], [622236314, 63.4], [1475412369, 118.6], [2093416, 115.4]];
test('nineteen roofs of Rua de Aveiro stand at the height of the laser', () => {
  assert.equal(heads.length, aveiro546Seeds.length);
  for (const [seed, head] of heads) assert.ok(Math.abs(top(seed) - head) < 1.2, `${seed}: ${top(seed).toFixed(2)} against ${head}`);
});

// Openings of the walls seen from the street, lowest storey first: the wall's place in the list of `openings`.
const seen: Record<number, [number, number[]][]> = {
  179317891: [[0, [11, 7]]], 1787372007: [[0, [2, 3, 6, 6]]], 1405674646: [[0, [5, 4, 4]]], 1395825839: [[0, [2]], [4, [3]]], 1343182651: [[0, [5, 6, 6, 6]], [1, [0, 4, 4, 4]]],
  1828766965: [[0, [6, 4, 4]]], 1804547249: [[0, [0, 3, 2, 3]]], 154218420: [[0, [4, 4]]], 1080998573: [[0, [2]]],
  1475412369: [[0, [7, ...Array(10).fill(5)]], [6, [0, ...Array(10).fill(3)]]], 2093416: [[0, [4, ...Array(10).fill(5)]]],
};
test('the walls of the street keep their bays', () => {
  for (const [seed, walls] of Object.entries(seen)) {
    const all = openings(new MeshKit(), of(+seed), 2026);
    for (const [k, bays] of walls) assert.deepEqual(all[k].floors.map(r => r.length), bays, `${seed} wall ${k}`);
  }
});

test('a plot surveyed again keeps the later survey', () => {
  const plots: Record<number, object> = { 2092: { ...readOutlines()[2092], seen: { up: 3 } } };
  const was = plots[2092]; aveiro546Roofs(plots); assert.equal(plots[2092], was);
});
