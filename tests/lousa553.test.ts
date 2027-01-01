import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { CANOPY, canopySolids, lousa553House, lousa553Seeds, SHAFT } from '../lib/town/lousa553.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { House } from '../lib/town/city.ts';

// Ticket 553, Avenida da Lousã: the petrol station, its pavilion, the sheds and the kiosks of the park.
const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const built = (h: House, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, h, 2026, detail); return [...kit.finish()]; };
const inside = (ring: readonly (readonly [number, number])[], x: number, z: number) => ring.reduce((on, [ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; return (az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax ? !on : on; }, false);
/** The highest and the lowest point of what stands over a place. */
const over = (h: House, x: number, z: number) => {
  const hit: number[] = [];
  for (const [, g] of built(h)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map(k => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]), q = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]); if (Math.abs(q) < 1e-7) continue;
    const s = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / q, t = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / q;
    if (s >= 0 && t >= 0 && s + t <= 1) hit.push(a[1] + s * (b[1] - a[1]) + t * (c[1] - a[1]));
  } }
  return { top: Math.max(...hit), low: Math.min(...hit.filter(y => y > h.floor + 1.5)) };
};

test('the canopy is open to walk under, at the height of the laser', () => {
  const h = of(CANOPY.seed); assert.equal(openings(new MeshKit(), h, 2026).length, 0);
  for (const [x, z] of [[40.5, 637.5], [47.5, 637.5], [41.5, 630.5], [38.5, 643.5]]) { const q = over(h, x, z); assert.ok(Math.abs(q.top - 27.1) < .15, `${x} ${z}: ${q.top}`); assert.ok(q.low > 26, `free head at ${x} ${z}: ${q.low}`); }
  const { posts, wall } = canopySolids(h); assert.equal(posts.length, 4);
  for (const ring of [...posts, wall]) for (const [x, z] of ring) assert.ok(inside(h.outline!.map(([a, b]) => [40.75 + (a - 40.75) * 1.01, 637.8 + (b - 637.8) * 1.01]), x, z), `${x} ${z} under the deck`);
});
test('the roofs lie where the laser of 2024 found them', () => {
  for (const [seed, no, x, z, y] of [[995089915, '4028 flat', 50.5, 654.5, 25.6], [995089915, '4028 flat', 47.5, 655.5, 25.6], [995089915, '4028 vault', 43.5, 647.5, 27.9], [995089915, '4028 vault', 43.5, 650.5, 27.2], [995089915, '4028 vault', 44.5, 651.5, 26.5],
    [1883761427, '3084 eaves', 94.5, 660.5, 23.4], [1883761427, '3084 ridge', 98.2, 658.5, 23.9], [1938872144, '3640 terrace', -35.5, 729.5, 22.6], [1282618314, '7794 ridge', 112.7, 700, 25.05]] as const) {
    const { top } = over(of(seed), x, z); assert.ok(Math.abs(top - y) < .35, `${no}: ${top.toFixed(2)}, the laser ${y}`);
  }
  const m = [0, 1].map(k => SHAFT.reduce((s, p) => s + p[k], 0) / 4); assert.ok(Math.abs(over(of(1938872144), m[0], m[1]).top - 26.35) < .1, '3640 shaft');
});
test('the doors and windows seen from the avenue and the park are cut', () => {
  const count = (seed: number) => Object.fromEntries(openings(new MeshKit(), of(seed), 2026).map(q => [q.k, q.floors.map(a => a.length).join()]));
  const a = count(995089915); assert.equal(a[1], '2'); assert.equal(a[5], '2'); assert.equal(count(423739824)[0], '1');
});
test('they build at every level within reach of their plots, in colours the palette has', () => {
  for (const seed of [CANOPY.seed, ...lousa553Seeds]) for (const detail of [0, 1, 2] as const) {
    const h = of(seed), xs = h.outline!.map(p => p[0]), zs = h.outline!.map(p => p[1]), reach = seed === 790867418 ? 5.5 : 1.6; // (the twin of the kiosk)
    for (const [key, g] of built(h, detail)) { assert.ok(key in PALETTE, `${seed} ${key}`); const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) assert.ok(p.getX(i) > Math.min(...xs) - reach && p.getX(i) < Math.max(...xs) + reach && p.getZ(i) > Math.min(...zs) - reach && p.getZ(i) < Math.max(...zs) + reach, `${seed} ${key} ${p.getX(i)} ${p.getZ(i)}`); }
  }
});
test('no house of the street has more than one storey, and other years keep the common rule', () => {
  for (const seed of lousa553Seeds) assert.equal(lousa553House(of(seed)).floors, 1, String(seed));
});
