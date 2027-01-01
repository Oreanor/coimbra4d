import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { fernandesRest } from '../lib/town/fernandes176.ts';
import type { House } from '../lib/town/city.ts';

const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as { houses: House[] };
const house = (seed: number) => town.houses.find(h => h.seed === seed)!;
const mesh = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, house(seed), 2026, 0); return kit.parts as Map<string, number[]>; };
/** The highest surface over a point. */
function over(parts: Map<string, number[]>, x: number, z: number) {
  let y = -Infinity;
  for (const a of parts.values()) for (let i = 0; i < a.length; i += 18) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = [0, 1, 2, 6, 7, 8, 12, 13, 14].map(k => a[i + k]);
    const d = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
    if (Math.abs(d) < 1e-8) continue;
    const u = ((x - ax) * (cz - az) - (z - az) * (cx - ax)) / d, v = ((bx - ax) * (z - az) - (bz - az) * (x - ax)) / d;
    if (u >= 0 && v >= 0 && u + v <= 1) y = Math.max(y, ay + u * (by - ay) + v * (cy - ay));
  }
  return y;
}

test('the roofs of Rua Fernandes Tomás lie on the laser of 2024', () => {
  // seed, then x, z and height of single cells of LO-174361
  for (const [seed, ...cells] of [
    [1056776283, [-259.5, 95.5], [-251.5, 95.5]], [819444358, [-261.5, 105.5, 57.2], [-259.5, 116.5, 53.8], [-265.5, 113.5, 45.4]],
    [1460446257, [-252.5, 80.5, 51.1], [-248.5, 80.5, 48.3]], [1370393091, [-234.5, 101.5, 55.5]],
    [1005859649, [-270.5, 83.5, 41.5]], [857400310, [-270.5, 105.5, 41.9]],
  ] as [number, ...number[][]][]) {
    const parts = mesh(seed);
    for (const [x, z, y] of cells) {
      const top = over(parts, x, z);
      if (y == null) assert.ok(top > 50.5 && top < 53.2, `${seed} ${x} ${z}: ${top}`);
      else assert.ok(Math.abs(top - y) < 0.7, `${seed} ${x} ${z}: ${top} against ${y}`);
    }
  }
});

test('the glazed tiles of nos 54-56 stay on the street', () => {
  const tiles = mesh(819444358).get('azulejo')!;
  assert.ok(tiles?.length);
  // The front runs from x -255.7 to -253.4: nothing of them on the back of the plot.
  for (let i = 0; i < tiles.length; i += 6) assert.ok(tiles[i] > -256, `x ${tiles[i]}`);
});

test('no 1598 has six balconies, six windows over them and seven openings below', () => {
  const front = fernandesRest(house(1056776283)).front!;
  assert.equal(front.ground, 'dwdwddd');
  assert.deepEqual(front.rows, ['ssssss', 'wwwwww']);
  // Of the doors only no 50 has a Manueline head (panorama of March 2022).
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].filter(k => front.bayDetails?.[1]?.[k]?.cusped), [3]);
  // Third, fifth and sixth from the right on the card of 2008.
  assert.deepEqual([1, 2, 3, 4, 5, 6].filter(k => front.bayDetails?.[2]?.[k]?.cusped), [1, 2, 4]);
});
