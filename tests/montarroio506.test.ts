import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { montarroio506Seeds } from '../lib/town/montarroio506.ts';
import { montarroio506Roofs } from '../scripts/town/montarroio506.mjs';
import { readOutlines } from '../scripts/town/outlines.mjs';
import type { House } from '../lib/town/city.ts';

// TOWN points at a town built apart from the public one.
const town: House[] = JSON.parse(gunzipSync(readFileSync(process.env.TOWN ?? 'public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;
const top = (seed: number) => {
  const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); let y = -Infinity;
  for (const g of slopesOf(kit)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); }
  return y;
};

// Highest point of the tiles by the laser of 2024, chimneys and parapets allowed for.
const heads: [number, number][] = [[1826336490, 53.4], [1520729658, 71.9], [1261072693, 65.6], [356170477, 65.85], [1393397103, 63.3], [1043206231, 65.35], [1926538065, 67.2],
  [109951205, 64.2], [1326130773, 79.75], [1568408827, 78.4], [545478427, 99.75], [714092868, 91.95], [2022356671, 76.8], [739627175, 87], [2092931810, 76.7],
  [1359371722, 108.9], [1224808161, 95.5], [1008390799, 102.3], [352416398, 100.3], [1319244187, 101.3]];
test('twenty roofs round Travessa de Montarroio stand at the height of the laser', () => {
  for (const [seed, head] of heads) assert.ok(Math.abs(top(seed) - head) < 1.4, `${seed}: ${top(seed).toFixed(2)} against ${head}`);
});

// Openings on the street wall, lowest storey first, as seen on the views of 2020 and 2026.
const street: Record<number, [number, number[]]> = {
  356170477: [0, [3, 2]], 1926538065: [0, [3, 2]], 1326130773: [0, [4, 4, 4, 4, 4]], 1393397103: [0, [0]], 2092931810: [0, [2]], 1359371722: [0, [3, 3, 3, 3]],
  739627175: [0, [3, 3, 3, 3]], 352416398: [0, [3, 3]], 1319244187: [0, [2, 2, 2, 2]], 545478427: [0, [5, 5, 5, 5, 5]],
};
test('the fronts keep their bays', () => {
  for (const [seed, [side, bays]] of Object.entries(street)) assert.deepEqual(openings(new MeshKit(), of(+seed), 2026)[side].floors.map(r => r.length), bays, seed);
  for (const seed of montarroio506Seeds) assert.ok(of(seed), String(seed));
});

test('a plot surveyed again keeps the later survey', () => {
  const plots: Record<number, object> = { 3953: { ...readOutlines()[3953], seen: { up: 3 } } };
  const was = plots[3953]; montarroio506Roofs(plots); assert.equal(plots[3953], was);
});
