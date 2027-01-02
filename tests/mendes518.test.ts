import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { mendes518Seeds } from '../lib/town/mendes518.ts';
import { mendesCuts, walkAt, YARD286 } from '../lib/town/mendesYard.ts';
import { inCut } from '../lib/town/groundCut.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const built = (seed: number, year = 2026, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, of(seed), year, detail); return [...kit.finish()]; };
const top = (seed: number) => Math.max(...built(seed).map(([, g]) => { g.computeBoundingBox(); return g.boundingBox!.max.y; }));
// Openings by storey of each street wall, counted on the panoramas of 2020 to 2026.
const seen: [number, string, number, number[]][] = [
  [442946576, '935', 0, [10, 7, 7, 7]], [1714205926, '922', 0, [10, 10, 10, 10]], [243063279, '948', 0, [9, 8, 8, 8]], [1715005903, '796', 0, [7, 6, 6, 6]],
  [1572645769, '286', 0, [6, 6, 7, 6, 6]], [1770900348, '634', 8, [0, 0, 0, 9, 10, 10, 10]], [567262540, '409', 0, [5, 11, 10, 10, 10]], [278276220, '2764', 0, [2, 3, 3, 3, 3]],
  [307964883, '1781', 0, [4, 4, 4, 4]], [1929012467, '3933', 0, [2, 2, 2, 2]], [936411086, '1759', 0, [5, 6, 6, 6, 6]], [692075206, '1634', 0, [6, 7, 8, 8]],
  [412486928, '3283', 0, [0, 3, 3]], [1147756097, '1190', 0, [0, 3, 6, 6, 0]], [755281184, '663', 0, [7, 2, 2, 2, 0]], [755281184, '663', 6, [5, 2, 2, 2, 0]],
  [1741544385, '2196', 0, [5, 2, 2, 2, 0]], [535631701, '644', 0, [0, 2, 2, 2, 0]], [535631701, '644', 10, [0, 3, 3, 3, 0]], [896236859, '5162', 0, [2, 2, 1]], [345730359, '6360', 0, [2, 2]], [609654893, '2731', 0, [5]],
];

test('every opening seen from the street is cut, floor by floor', () => {
  const wrong = seen.flatMap(([seed, no, k, count]) => {
    const got = openings(new MeshKit(), of(seed), 2026).find(w => w.k === k)!.floors.map(a => a.length);
    return got.join() === count.join() ? [] : [`${no} edge ${k}: ${got} for ${count}`];
  });
  assert.deepEqual(wrong, []);
});

// Ticket 1383: with the road laid at its height the drawn slope covered the lowest windows of 286, and its door stood two storeys under the walk.
test('286 is entered from the walk and has its sunken yard open down to the lowest storey', () => {
  const rows = openings(new MeshKit(), of(1572645769), 2026).find(w => w.k === 0)!.floors;
  assert.deepEqual(rows.map(r => r.filter(o => o.pane === 'door').length), [0, 0, 1, 0, 0]);
  assert.ok(Math.abs(71.05 + 3.25 + 3.2 - walkAt(1058.3)) < .4, String(walkAt(1058.3)));
  for (const [z, y] of [[1046.4, 78.31], [1054, 77.93], [1062, 77.51], [1070, 77.06]]) assert.ok(Math.abs(walkAt(z) - y) < .12, `${z}: ${walkAt(z)}`); // the laser of 2024
  for (const z of [1048, 1058, 1069]) for (const x of [-925, -921.8]) assert.ok(mendesCuts.some(c => inCut(c, x, z, YARD286.floor, 2026)), `${x}, ${z}`);
  for (const x of [-926, -929]) assert.ok(!mendesCuts.some(c => inCut(c, x, 1058, 77, 2026)));
});

test('the roofs the first survey missed stand where the laser of 2024 found them', () => {
  for (const [seed, no, y] of [[420457703, '1611', 80.6], [1646232765, '6275', 56], [2042816692, '2955', 63.7], [246067636, '5549', 102.1], [995238920, '7610', 94.8], [1770900348, '634', 87.2], [1147756097, '1190', 93]] as const)
    assert.ok(Math.abs(top(seed) - y) < .9, `${no}: ${top(seed)}`);
});

test('the fronts build at every level without broken points, within reach of their plots', () => {
  assert.equal(mendes518Seeds.length, 20);
  for (const seed of mendes518Seeds) for (const detail of [0, 1, 2] as const) {
    const xs = of(seed).outline!.map(p => p[0]), zs = of(seed).outline!.map(p => p[1]), street = seed === 1572645769 ? 7.5 : 0; // (286 draws its yard, the fence and the edge of the road before it, ticket 1383)
    for (const [key, g] of built(seed, 2026, detail)) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        assert.ok(Number.isFinite(x + y + z), `${seed} ${key}`);
        assert.ok(x > Math.min(...xs) - 2 - street && x < Math.max(...xs) + 2 && z > Math.min(...zs) - 2 - street / 2 && z < Math.max(...zs) + 2, `${seed} ${key} level ${detail}: ${x} ${z}`);
      }
    }
  }
});

test('the colours of 2026 stay out of the earlier city', () => {
  const keys = (year: number) => new Set(built(442946576, year).map(([key]) => key));
  assert.ok(keys(2026).has('limePeach')); assert.ok(!keys(1934).has('limePeach'));
});
