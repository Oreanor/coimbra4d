import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/y1934/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const counts = (seed: number, k: number) => openings(new MeshKit(), of(seed), 1934).find(w => w.k === k)!.floors.map(a => a.length);
const top = (seed: number, detail: 0 | 1 | 2) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 1934, detail); return Math.max(...slopesOf(kit).map(g => (g.computeBoundingBox(), g.boundingBox!.max.y))); };

test('Praça 8 de Maio in 1934: openings floor by floor as on the plate of Alvão', () => {
  assert.deepEqual(counts(765011182, 3), [2, 2, 2, 2, 2]);
  assert.deepEqual(counts(1178387750, 0), [2, 2, 2, 1]);
  assert.deepEqual(counts(1743333451, 0), [1, 2, 2, 2]);
  const [front] = openings(new MeshKit(), of(1178387750), 1934);
  assert.equal(front.floors[3][0].curtain?.panes, 4);
  assert.ok(front.floors[2][0].rail, 'one balcony before both doors');
});

test('the corner house opens nothing into the gallery house, and its chimney stands over the roof', () => {
  assert.equal(openings(new MeshKit(), of(765011182), 1934).find(s => s.k === 2)?.floors.flat().length ?? 0, 0);
  assert.ok(Math.abs(top(765011182, 0) - 37.85) < .1);
});

test('the three houses keep their heights at every level', () => {
  for (const [seed, low, high] of [[765011182, 36, 38], [1178387750, 32.5, 33.8], [1743333451, 32.3, 34]] as const)
    for (const detail of [0, 1, 2] as const) { const y = top(seed, detail); assert.ok(y > low && y < high, `${seed} ${detail}: ${y}`); }
});
