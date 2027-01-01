import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { garrett590Seeds, garrettPlot } from '../lib/town/garrett590.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const drawn = (h: House, year = 2026) => { const kit = new MeshKit(); buildHouse(kit, h, year, 0); const out: Record<string, { min: number; max: number }> = {}; for (const [key, g] of kit.finish()) { g.computeBoundingBox(); out[key] = { min: g.boundingBox!.min.y, max: g.boundingBox!.max.y }; } return out; };
const tiled = (seed: number) => Object.keys(drawn(of(seed))).some(k => k.startsWith('tile'));
const top = (seed: number) => Math.max(...Object.values(drawn(of(seed))).map(b => b.max));

test('every plot of the street is known by its outline, and only so', () => {
  for (const seed of garrett590Seeds) { const h = of(seed); assert.ok(h, String(seed)); assert.notEqual(garrettPlot(h), h, String(seed)); const moved = { ...h, outline: h.outline!.slice(1) }; assert.equal(garrettPlot(moved), moved, String(seed)); }
});
test('roofs stand where the laser has them', () => {
  for (const [seed, y, by] of [[1747802719, 92.3, .4], [755288947, 82.2, .4], [1829440732, 78.5, .3], [287899750, 79.4, .3], [1791078587, 89.05, .3], [1061440310, 94.8, .5], [102695379, 102.5, .6], [453939729, 88.4, .3]] as const)
    assert.ok(Math.abs(top(seed) - y) < by, `${seed}: ${top(seed)}`);
});
test('the yard, the gate and the terraces carry no tiles; the villa and the corner do', () => {
  for (const seed of [1829440732, 287899750, 1861384424, 97174281]) assert.ok(!tiled(seed), String(seed));
  for (const seed of [1061440310, 102695379, 1859134870]) assert.ok(tiled(seed), String(seed));
});
test('other years keep their own houses', () => { assert.ok(!drawn(of(1791078587), 1997).red); assert.ok(drawn(of(1791078587)).red); });
// Laser of 2024: garden of the salmon house 78.7, of the villa 85.4, terrace of the corner house 89.05.
test('the gardens lie level behind their walls, and the garage opens in the line of the wall', () => {
  for (const [seed, y] of [[1859134870, 78.75], [1061440310, 85.4], [102695379, 89.05]] as const) assert.ok(Math.abs(drawn(of(seed)).slabPale.max - y) < .02, String(seed));
  const [a] = garrettPlot(of(1861384424)).outline!, [p, q] = of(1859134870).outline!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), out = ((a[0] - p[0]) * (p[1] - q[1]) + (a[1] - p[1]) * (q[0] - p[0])) / l;
  assert.ok(Math.abs(Math.abs(out) - 2.55) < .15, `garage ${out.toFixed(2)} m before the house`);
});
