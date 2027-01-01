import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';

const town: { houses: House[] } = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString());
const of = (seed: number) => town.houses.find((h) => h.seed === seed)!;
const tris = (seed: number) => { const kit = new MeshKit(), all: number[][] = []; buildHouse(kit, of(seed), 2026, 0); for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i += 3) all.push([0, 1, 2].flatMap((k) => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)])); } return all; };
const top = (all: number[][], x: number, z: number) => { let y = -Infinity; for (const [a, b, c, d, e, f, g, h, i] of all) { const D = (f - i) * (a - g) + (g - d) * (c - i); if (Math.abs(D) < 1e-9) continue; const s = ((f - i) * (x - g) + (g - d) * (z - i)) / D, t = ((i - c) * (x - g) + (a - g) * (z - i)) / D; if (s >= 0 && t >= 0 && s + t <= 1) y = Math.max(y, s * b + t * e + (1 - s - t) * h); } return y; };

// [x, z, height by the laser survey of 2024]: both ends of the ridge and the high and the low end of an eaves.
const ROOFS: [number, [number, number, number][]][] = [
  [1608456004, [[-248.2, 1075.3, 27.6], [-230.6, 1066.6, 27.5], [-250.2, 1072.6, 25.3], [-231.3, 1064.8, 26.4]]],
  [413419172, [[-262.7, 1047.6, 27.6], [-246.3, 1036.8, 27.4]]],
  [198240770, [[-290.8, 998, 27.3], [-274.6, 986.9, 27.4]]],
];
test('the boat sheds keep their level ridges askew over climbing eaves', () => {
  for (const [seed, spots] of ROOFS) { const all = tris(seed); for (const [x, z, y] of spots) assert.ok(Math.abs(top(all, x, z) - y) < .6, `${seed} at ${x}, ${z}: ${top(all, x, z).toFixed(2)} instead of ${y}`); assert.deepEqual(openings(new MeshKit(), of(seed), 2026), []); }
});
test('the covered way of the school is a level roof on posts', () => {
  const all = tris(658704587);
  assert.ok(Math.abs(Math.max(...all.flatMap((t) => [t[1], t[4], t[7]])) - 27.35) < .01);
  assert.ok(Math.abs(top(all, -440, 1103.3) - 27.35) < .02);
});
