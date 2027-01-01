import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { arnadoPlot, isArnadoRuin } from '../lib/town/arnado542.ts';
import { compoundFaces } from '../lib/town/roofPlanes.ts';
import { withRoofPlanes } from '../scripts/town/volumes.mjs';
import { area } from '../scripts/town/outlines.mjs';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()).houses;
const shops = [1118684890, 864134020, 93381667, 1412442329, 2078863634, 1910344336, 1179674840];
const others = [1716777596, 530867875, 1863625450, 924919789, 89862251, 1841005321, 1921402947];
const of = (seed: number) => houses.find(h => h.seed === seed)!;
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

test('Rua do Arnado: every survey fits its house, is applied once and draws at every level', () => {
  for (const seed of [...shops, ...others]) {
    const h = of(seed), before = structuredClone(h), now = arnadoPlot(h);
    assert.notEqual(now, h, String(seed)); assert.equal(arnadoPlot(now), now, String(seed));
    const counts = ([0, 1, 2] as const).map(d => box(h, d).count);
    assert.ok(counts[2] > 0 && counts[0] >= counts[1] && counts[1] >= counts[2], seed + ': ' + counts.join());
    assert.deepEqual(h, before);
  }
});

test('the workshops are one storey under gables, not five or six', () => {
  for (const seed of shops) {
    assert.ok(isArnadoRuin(arnadoPlot(of(seed))));
    assert.equal(openings(new MeshKit(), of(seed), 2026).length, 0);
    const { high } = box(of(seed), 0);
    // The last plot takes in the end of the two-storey house beside it
    assert.ok(seed === 1910344336 ? high < 32.8 : high > 28.3 && high < 29, seed + ': ' + high);
  }
});

test('the hut in the park is one low storey; the press keeps its two wings', () => {
  assert.ok(box(of(1841005321), 0).high < 25.2);
  const now = arnadoPlot(of(530867875)), whole = Math.abs(area(of(530867875).outline!)), wings = Math.abs(area(now.outline!));
  assert.equal(now.floors, 2); assert.ok(wings / whole > .45 && wings / whole < .55, String(wings / whole));
});

test('measured roofs cover their plots once', () => {
  for (const seed of others) {
    const now = arnadoPlot(of(seed)), roof = now.lidar?.compound;
    if (!roof) continue;
    const cover = compoundFaces(now.outline!, roof).reduce((s, f) => s + Math.abs(area(f.outline)), 0);
    assert.ok(Math.abs(cover - Math.abs(area(now.outline!))) < .05, seed + ': ' + cover);
  }
});

test('no fitted roof closes the shell of 4066 again', () => {
  const h = structuredClone(of(1179674840)); h.lidar = { eaves: 25, ridge: 27 };
  assert.equal(withRoofPlanes({ year: 2026, houses: [h] }, () => 19).houses[0].lidar!.planes, undefined);
});

test('1900 is four walls without a roof, two gables on the long sides, and nobody lives in it', () => {
  const h = of(1820919615), now = arnadoPlot(h);
  const centre = [0, 1].map(k => h.outline!.reduce((t, q) => t + q[k], 0) / 4);
  assert.ok(isArnadoRuin(now)); assert.equal(now.floors, 1); assert.equal(openings(new MeshKit(), h, 2026).length, 0);
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), ups: number[][] = []; buildHouse(kit, h, 2026, detail);
    let high = -Infinity;
    for (const g of kit.finish().values()) {
      const p = (g.index ? g.toNonIndexed() : g).getAttribute('position');
      for (let i = 0; i < p.count; i += 3) {
        const [a, b, c] = [0, 1, 2].map(k => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]), up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
        high = Math.max(high, a[1], b[1], c[1]);
        // everything that faces the sky over the yard itself lies on its floor
        const m = [(a[0] + b[0] + c[0]) / 3 - centre[0], (a[2] + b[2] + c[2]) / 3 - centre[1]];
        if (up > .5) ups.push([Math.hypot(...m), Math.max(a[1], b[1], c[1])]);
      }
    }
    assert.ok(Math.abs(high - 29) < .05, `${detail}: ${high}`);
    assert.ok(ups.length > 0 && ups.filter(([d]) => d < 4).every(([, y]) => y < 21.9), `${detail}`);
  }
  // no other year loses its house by this survey
  assert.ok(box(h, 0, 1990).high > 30);
});
