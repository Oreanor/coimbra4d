import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { frontWall } from '../scripts/town/frontWalls.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';

const { houses } = JSON.parse(readFileSync(new URL('../data/front-walls.json', import.meta.url), 'utf8')) as { houses: Record<string, number[]> };
const rings = new Map<number, [number, number][]>(todayOutlines().map((o: { m: [number, number]; ring: [number, number][] }) => [outlineSeed(o.m), o.ring]));

test('each wall of the list is a wall of its house', () => {
  const lost = Object.keys(houses).filter((seed) => { const ring = rings.get(+seed); return !ring || !frontWall(+seed, ring); });
  assert.deepEqual(lost, []);
  for (const [seed, [, , out = 0]] of Object.entries(houses)) assert.ok(out >= 0 && out <= 3, seed);
});
test('the garages of house 2375 stay its front beside the narrow ramp (ticket 1269)', () => {
  const ring = rings.get(196657713)!, { first, out } = frontWall(196657713, ring)!;
  assert.deepEqual([ring[first], ring[(first + 1) % ring.length], out], [[669.6, -366.4], [681, -365.1], 0]);
});
test('a house that is not in the list is left to the build', () => assert.equal(frontWall(1, [[0, 0], [1, 0], [1, 1]]), null));
