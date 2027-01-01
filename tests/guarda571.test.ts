import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { guarda571Seeds, guardaPlot } from '../lib/town/guarda571.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const box = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); return [...kit.finish()].map(([key, g]) => { g.computeBoundingBox(); return [key, g.boundingBox!] as const; }); };
const row = (seed: number, i: number) => openings(new MeshKit(), of(seed), 2026)[0].floors[i].map(o => o.pane === 'door' ? 'd' : o.pane === 'loggia' ? 'l' : o.pane === 'shop' ? 's' : 'w').join('');
const HALL = 1340812090, COURT = 1019122461, ROSE_N = 96479807, ROSE_S = 1291730504, GABLE = 21842245, GLASS = 1005728221, OCHRE = 1479467744, WORKS = 833414587;

test('every plot of the avenue is known by its outline, and only so', () => {
  for (const seed of guarda571Seeds) { const h = of(seed); assert.ok(h, String(seed)); assert.notEqual(guardaPlot(h), h, String(seed)); const moved = { ...h, outline: h.outline!.slice(1) }; assert.equal(guardaPlot(moved), moved, String(seed)); }
});
test('roofs stand where the laser has them', () => {
  for (const [seed, y, by] of [[HALL, 29.2, .4], [COURT, 40.3, .3], [ROSE_N, 34.1, .3], [ROSE_S, 34.1, .3], [GABLE, 32.1, .6], [GLASS, 24.85, .3], [OCHRE, 33.3, .7]] as const) {
    const top = Math.max(...box(seed).map(([, b]) => b.max.y)); assert.ok(Math.abs(top - y) < by, `${seed}: ${top}`);
  }
});
test('openings stand in the order the avenue shows', () => {
  assert.equal(row(ROSE_S, 0), 'sssdw'); assert.equal(row(ROSE_N, 0), 'wdsss'); for (const i of [1, 2]) { assert.equal(row(ROSE_S, i), 'wwww'); assert.equal(row(ROSE_N, i), 'wwww'); }
  assert.equal(row(OCHRE, 0), 'sds'); for (const i of [1, 2]) assert.equal(row(OCHRE, i), 'www');
  assert.equal(row(WORKS, 1), 'wwww'); assert.equal(row(GABLE, 1), 'www'); for (const i of [1, 2, 3]) assert.equal(row(COURT, i), 'll');
});
