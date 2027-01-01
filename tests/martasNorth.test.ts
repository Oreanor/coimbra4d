import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { martasNorthPlot } from '../lib/town/martasNorth.ts';
import { isFeitoria617 } from '../lib/town/feitoria617.ts';
import { compoundFaces } from '../lib/town/roofPlanes.ts';
import { area } from '../scripts/town/outlines.mjs';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()).houses;
const seeds = [827104148, 737877890, 1377608470, 29657922, 326586951, 1736094337, 1369161727, 1638950025, 1250675613, 1568020699];
const lane = seeds.map(seed => houses.find(h => h.seed === seed)!), block = houses.find(h => h.seed === 1484006568)!;
const box = (h: House, detail: 0 | 1 | 2, year = 2026) => {
  const kit = new MeshKit(); let count = 0, high = -Infinity;
  buildHouse(kit, h, year, detail);
  for (const g of kit.finish().values()) {
    const p = g.getAttribute('position'); count += (g.index?.count ?? p.count) / 3;
    assert.ok(p.array.every(Number.isFinite));
    for (let i = 0; i < p.count; i++) high = Math.max(high, p.getY(i));
    g.dispose();
  }
  return { count, high };
};

test('Travessa dos Martas: every survey fits its house, is applied once and draws at every level', () => {
  for (const h of lane) {
    const before = structuredClone(h), now = martasNorthPlot(h);
    assert.notEqual(now, h, String(h.seed)); assert.equal(martasNorthPlot(now), now);
    const counts = ([0, 1, 2] as const).map(d => box(h, d).count);
    assert.ok(counts[0] >= counts[1] && counts[1] >= counts[2], counts.join());
    assert.deepEqual(h, before);
  }
});

test('doors and windows as on the panoramas; the end wall and the sheds are blind', () => {
  const street = (i: number, k = 0) => openings(new MeshKit(), lane[i], 2026).find(s => s.k === k)?.floors.map(f => [f.length, f.filter(o => o.pane === 'door').length]) ?? [];
  assert.deepEqual(street(3).slice(0, 2), [[6, 2], [6, 0]]);
  for (const i of [4, 5]) assert.deepEqual(street(i), [[3, 1], [3, 0]]);
  assert.deepEqual(street(1), [[6, 4], [5, 0]]);
  for (const i of [6, 7, 8]) assert.equal(openings(new MeshKit(), lane[i], 2026).flatMap(s => s.floors.flat()).length, 0, String(seeds[i]));
});

test('measured roofs cover their plots once', () => {
  for (const h of lane) {
    const now = martasNorthPlot(h), roof = now.front?.profile?.measured?.roof ?? now.lidar?.compound;
    if (!roof) continue;
    const cover = compoundFaces(h.outline!, roof).reduce((s, f) => s + Math.abs(area(f.outline)), 0);
    assert.ok(Math.abs(cover - Math.abs(area(h.outline!))) < .01, String(h.seed));
  }
});

test('the white block has its own model with the step between its roofs', () => {
  assert.ok(isFeitoria617(block));
  const all = ([0, 1, 2] as const).map(d => box(block, d));
  assert.ok(all[0].count > all[1].count && all[1].count > all[2].count);
  assert.ok(all.every(a => a.high > 45 && a.high < 46), all.map(a => a.high).join());
});
