import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, facadeMaterials, openings } from '../lib/town/houses.ts';
import { nova551House, nova551Roofs, nova551Seeds } from '../lib/town/novaAlmeida551.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const built = (seed: number, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, detail); return [...kit.finish()]; };
const top = (seed: number) => Math.max(...built(seed).map(([, g]) => { g.computeBoundingBox(); return g.boundingBox!.max.y; }));
// Openings by storey of each street wall, counted on the panoramas of January 2022 and September 2026.
const seen: [number, string, number[]][] = [
  [78457780, '2407', [5, 5, 5]], [838475416, '2017', [5, 4, 4]], [569671954, '1886', [4, 4, 4]], [58196674, '2173', [5, 4, 4, 4]], [837832365, '4757', [3, 3, 3]],
  [754872450, '5132', [3]], [2138085395, '3773', [3, 1]], [828133057, '121', [0, 16, 16, 16, 16, 16, 16, 16]],
];

test('every opening seen from the lane is cut, floor by floor', () => {
  for (const [seed, no, count] of seen) assert.deepEqual(openings(new MeshKit(), of(seed), 2026).find(w => w.k === 0)!.floors.map(a => a.length), count, no);
});

test('the roofs reach the heights the laser of 2024 found', () => {
  for (const [seed, no, y] of [[828133057, '121', 135.9], [838475416, '2017', 125.9], [78457780, '2407', 125.4], [569671954, '1886', 126], [837832365, '4757', 115.9], [1028324986, '4307', 112.3], [754872450, '5132', 107.9], [799228548, '5833', 109.6], [1440630769, '2990', 97.4]] as const)
    assert.ok(Math.abs(top(seed) - y) < .7, `${no}: ${top(seed)}`);
});

test('the house moved back from the lane is not moved twice', () => {
  for (const seed of nova551Roofs) { const once = nova551House(of(seed)); assert.deepEqual(nova551House(once).outline, once.outline, String(seed)); }
});

test('the fronts and roofs build at every level without broken points, within reach of their plots', () => {
  for (const seed of new Set([...nova551Seeds, ...nova551Roofs])) for (const detail of [0, 1, 2] as const) {
    const xs = of(seed).outline!.map(p => p[0]), zs = of(seed).outline!.map(p => p[1]), reach = seed === 837832365 || seed === 569671954 ? 9 : seed === 2138085395 ? 17 : 4; // with their garden walls
    for (const [key, g] of built(seed, detail)) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        assert.ok(Number.isFinite(x + y + z), `${seed} ${key}`);
        assert.ok(x > Math.min(...xs) - reach && x < Math.max(...xs) + reach && z > Math.min(...zs) - reach && z < Math.max(...zs) + reach, `${seed} ${key} level ${detail}: ${x} ${z}`);
      }
    }
  }
});

// A new bake can put the floor a little off or, where the ground is laid anew, far off: the house keeps its own shape or falls back whole to the common rule.
test('a house whose floor has moved still builds, with its record within the slack and by the common rule beyond it', () => {
  for (const seed of new Set([...nova551Seeds, ...nova551Roofs])) for (const by of [-2, -0.5, -0.03, 0.03, 0.5, 2]) {
    const h = { ...of(seed), floor: of(seed).floor + by }, own = nova551House(h) !== h;
    assert.equal(own, nova551Roofs.includes(seed) && Math.abs(by) < 0.3, `${seed} ${by}`);
    for (const detail of [0, 1, 2] as const) {
      const kit = new MeshKit(); buildHouse(kit, h, 2026, detail);
      for (const g of kit.finish().values()) assert.ok(g.getAttribute('position').array.every(Number.isFinite), `${seed} ${by} level ${detail}`);
    }
    assert.ok(openings(new MeshKit(), h, 2026).length, `${seed} ${by}`); facadeMaterials(h, 2026);
  }
});
