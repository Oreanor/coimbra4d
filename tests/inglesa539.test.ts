import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';
import { inglesaPlot, isInglesaHall } from '../lib/town/inglesa539.ts';

const town = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()) as { houses: House[] };
const house = (seed: number) => town.houses.find(h => h.seed === seed)!;
const built = (h: House, year = 2026) => { const kit = new MeshKit(); buildHouse(kit, h, year, 0); return [...kit.finish()]; };

test('the sports hall is a brick gable with white sheets, not a tiled block of flats', () => {
  const h = house(1995342763); assert.ok(isInglesaHall(h));
  const parts = new Map(built(h)); assert.ok(parts.has('brickPale') && parts.has('white') && !parts.has('tile'));
  let top = 0; for (const g of parts.values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) top = Math.max(top, p.getY(i)); }
  assert.ok(top > 34.5 && top < 34.9, `top ${top}`);
});

test('the pink row keeps the roofs of the laser and its yard wall with green gates', () => {
  for (const [seed, eaves, ridge] of [[1315744249, 27.7, 31.1], [1514122277, 23.95, 24.15], [718813799, 24.1, 25.1], [1186407253, 33.3, 33.3]] as const) {
    const h = inglesaPlot(house(seed)); assert.equal(h.lidar?.eaves, eaves); assert.equal(h.lidar?.ridge, ridge);
  }
  assert.ok(new Map(built(house(1315744249))).has('ironGreen'));
  assert.ok(!new Map(built(house(1315744249), 2009)).has('ironGreen'));
});

test('two houses pulled down by the building site are marked as cleared', () => {
  const list = JSON.parse(readFileSync('data/reviewed-facades.json', 'utf8')), rows = (Array.isArray(list) ? list : list.houses) as { n: number; seed: number; cleared?: boolean }[];
  for (const [n, seed] of [[4607, 1292248979], [5740, 1603529405]]) assert.ok(rows.some(r => r.n === n && r.seed === seed && r.cleared));
});
