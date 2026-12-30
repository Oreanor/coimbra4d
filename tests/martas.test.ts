import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { martasPlot } from '../lib/town/martas.ts';
import { compoundFaces } from '../lib/town/roofPlanes.ts';
import { area } from '../scripts/town/outlines.mjs';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()).houses;
const seeds = [1484629692, 2011660165, 170815505, 2096430803, 1941643857, 847045535, 1551031858, 1411494723, 951724345, 1744857074];
const lane = seeds.map(seed => houses.find(h => h.seed === seed)!);
const box = (h: House, detail: 0 | 1 | 2, year = 2026) => {
  const kit = new MeshKit(); let count = 0; const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
  buildHouse(kit, h, year, detail);
  for (const g of kit.finish().values()) {
    const p = g.getAttribute('position'); count += (g.index?.count ?? p.count) / 3;
    assert.ok(p.array.every(Number.isFinite));
    for (let i = 0; i < p.count; i++) [p.getX(i), p.getY(i), p.getZ(i)].forEach((v, k) => { low[k] = Math.min(low[k], v); high[k] = Math.max(high[k], v); });
    g.dispose();
  }
  return { count, low, high };
};

test('Beco dos Martas: every survey fits its house and is applied once', () => {
  for (const h of lane) {
    const before = structuredClone(h), now = martasPlot(h);
    assert.notEqual(now, h, String(h.seed));
    assert.equal(martasPlot(now), now);
    box(h, 0);
    assert.deepEqual(h, before);
    assert.equal(martasPlot({ ...h, outline: h.outline!.map(([x, z]) => [x + 1, z]) }).front, undefined);
  }
});

test('the row keeps a door and a window to each dwelling, the corner house its three doors to the travessa', () => {
  const row = openings(new MeshKit(), lane[2], 2026)[0].floors[0];
  assert.equal(row.length, 12);
  assert.equal(row.filter(o => o.pane === 'door').length, 6);
  const north = openings(new MeshKit(), lane[0], 2026).find(s => s.k === 1)!;
  assert.deepEqual(north.floors.map(f => f.length), [3, 3]);
});

test('the footbridge spans the lane and the balcony stays at every level of detail', () => {
  for (const detail of [0, 1, 2] as const) {
    assert.ok(box(lane[0], detail).high[0] > -785.6);
    assert.ok(box(lane[1], detail).low[0] < -788.5);
  }
  const counts = ([0, 1, 2] as const).map(d => box(lane[0], d).count + box(lane[1], d).count);
  assert.ok(counts[0] > counts[1] && counts[1] > counts[2], counts.join());
  // Another snapshot knows nothing of it
  assert.ok(box(lane[0], 0, 1934).high[0] < -788);
});

test('each roof covers its plot once, with the chimneys and dormers cut out of the slopes', () => {
  for (const h of lane) {
    const now = martasPlot(h), roof = now.front?.profile?.measured?.roof ?? now.lidar?.compound;
    if (!roof) continue;
    const cover = compoundFaces(h.outline!, roof).reduce((s, f) => s + Math.abs(area(f.outline)), 0);
    assert.ok(Math.abs(cover - Math.abs(area(h.outline!))) < 0.01, String(h.seed));
  }
});
