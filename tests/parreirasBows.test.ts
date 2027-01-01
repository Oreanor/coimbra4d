import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';
import { openings } from '../lib/town/houses.ts';
import { parreirasBows, parreirasPlot } from '../lib/town/parreirasBows.ts';
import { todayOutlines } from '../scripts/town/seen.mjs';

const town: { houses: House[] } = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString());
const house = (seed: number) => town.houses.find((h) => h.seed === seed)!;

test('Parreiras 56, 58 and 60: every bow leaves its own wall outwards and ends under the eaves', () => {
  for (const [seed, eaves, depth] of [[1390262461, 35.7, 1.6], [1928830450, 32.86, 1.7], [179131619, 33.38, 1.7]]) {
    const h = house(seed), ring = h.outline!, kit = new MeshKit();
    parreirasBows(kit, h, 0);
    const inside = (x: number, z: number) => ring.reduce((c, [a, b], i) => { const [d, e] = ring[(i + 1) % ring.length]; return (b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a ? !c : c; }, false);
    const near = (x: number, z: number) => Math.min(...ring.map(([a, b], i) => { const [d, e] = ring[(i + 1) % ring.length], l = Math.hypot(d - a, e - b), t = Math.max(0, Math.min(1, ((x - a) * (d - a) + (z - b) * (e - b)) / l ** 2)); return Math.hypot(x - a - (d - a) * t, z - b - (e - b) * t); }));
    let far = 0;
    for (const [name, g] of kit.finish()) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), away = near(x, z);
        assert.ok(Number.isFinite(p.getY(i)) && p.getY(i) <= eaves + 0.26 && p.getY(i) > h.floor + 2.8, `${seed} ${name}`);
        assert.ok(away < 0.03 || !inside(x, z), `${seed}: ${x},${z} inside the wall`);
        far = Math.max(far, away);
      }
    }
    assert.ok(far > 1.3 && far < depth + 0.2, `${seed}: ${far}`);
  }
});

test('Parreiras: rows of windows by the photographs, none against the next block', () => {
  const rows = (seed: number, edge: number) => openings(new MeshKit(), house(seed), 2026)[edge].floors.map((r) => (r ?? []).length);
  assert.deepEqual(rows(1928830450, 0), [5, 7, 7, 7]);
  assert.deepEqual(rows(1390262461, 1), [1, 1, 1, 1, 1]);
  assert.deepEqual(rows(179131619, 0), [2, 2, 2, 2]);
  for (const [seed, edge] of [[1928830450, 1], [1928830450, 3], [1390262461, 6], [179131619, 2]]) assert.equal(rows(seed, edge).reduce((a, b) => a + b, 0), 0, `${seed} ${edge}`);
});

test('Parreiras: 8047 is gone, 8058 has its flat roof at 26.5 m', () => {
  assert.equal((todayOutlines()[8047] as { cleared?: boolean }).cleared, true);
  assert.deepEqual(parreirasPlot(house(1514028818)).front!.profile!.parts!.map((p) => p.ridge), [26.5, 26.3, 24.2]);
});

test('Rua Helena Carrington 28: a bow of four bays on the street, loggias, balconies and garages at the yard', () => {
  const h = parreirasPlot(house(736473140)), walls = openings(new MeshKit(), house(736473140), 2026);
  assert.equal(h.front!.profile!.eaves, 37.4);
  assert.deepEqual([0, 2].map((edge) => walls[edge].floors.map((r) => r.length)), [[5, 6, 6, 6, 6], [6, 6, 6, 6, 6]]);
  const kit = new MeshKit(); parreirasBows(kit, h, 0);
  const parts = [...kit.finish()], heights = parts.flatMap(([, g]) => { const p = g.getAttribute('position'); return Array.from({ length: p.count }, (_, i) => p.getY(i)); });
  assert.ok(Math.max(...heights) < 37.7 && Math.min(...heights) > 19.5);
  // the frame of the loggias at the yard holds all four upper storeys: its lowest slab lies level with the lowest balcony beside it
  const [p, q] = [h.outline![2], h.outline![3]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), slab = (from: number, to: number) => Math.min(...parts.flatMap(([, g]) => {
    const a = g.getAttribute('position'); return Array.from({ length: a.count }, (_, i) => [((a.getX(i) - p[0]) * (q[0] - p[0]) + (a.getZ(i) - p[1]) * (q[1] - p[1])) / l, Math.abs((a.getX(i) - p[0]) * (q[1] - p[1]) - (a.getZ(i) - p[1]) * (q[0] - p[0])) / l, a.getY(i)]);
  }).filter(([e, d, y]) => e > from && e < to && d < 1.5 && y > 23.5).map((v) => v[2]));
  assert.ok(Math.abs(slab(6.3, 16.3) - slab(0.1, 5.6)) < 0.01);
});
