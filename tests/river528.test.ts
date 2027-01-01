import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { groundFrom, MeshKit } from '../lib/town/build.ts';
import type { House, Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { BLOCKS, DECK, HALL, QUAY, WHITE_PAVILION, WING } from '../lib/town/monuments/riverPavilions.ts';
import { river528House } from '../lib/town/river528.ts';

// Ticket 528: the buildings by the river and the houses behind the avenue. Heights over the sea are off the laser of 2024.
const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[];
const get = (id: string) => all.find((m) => m.id === id)!, near = (a: number, b: number, off: number, what: string) => assert.ok(Math.abs(a - b) <= off, `${what}: ${a.toFixed(2)}, wanted ${b}`);

test('the pumping house of 1922 gives way to the museum in 2007, on the same walls', () => {
  const old = get('pumping-house-1922'), now = get('water-museum');
  assert.equal(old.from, 1922); assert.equal(old.to, 2007); assert.equal(now.from, 2007); assert.deepEqual(old.at, now.at); assert.equal(old.turn, now.turn);
  near(now.floor! + HALL.eaves, 26.9, 0.15, 'eaves of the hall'); near(now.floor! + HALL.ridge, 29.1, 0.25, 'its ridge'); near(now.floor! + WING.ridge, 29.45, 0.25, 'ridge of the wing');
});
test('the restaurants and the white pavilion have the heights of the laser', () => {
  const r = get('parque-verde-restaurants').floor!, p = get('quay-pavilion').floor!;
  near(r + QUAY.terrace, 22.6, 0.1, 'terrace'); near(r + QUAY.slats, 25.6, 0.1, 'slats'); near(r + QUAY.roof, 26.15, 0.1, 'roofs'); near(r + QUAY.wall, 27.9, 0.1, 'walls'); near(p + WHITE_PAVILION.top, 27.4, 0.1, 'white pavilion');
  for (const { x, halls } of BLOCKS) for (const h of halls) assert.ok(h.x[0] >= x[0] && h.x[1] <= x[1], 'a hall stands on its block');
});
test('they are built at every distance, stand on the ground and stay within their outlines', () => {
  for (const id of ['pumping-house-1922', 'water-museum', 'water-museum-plant', 'parque-verde-restaurants', 'quay-pavilion']) {
    const m = get(id), floor = m.floor ?? 21.9, t = m.turn * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), low = floor - 3;
    const ring = m.outline!.map(([x, z]) => { const a = x - m.at[0], b = z - m.at[1]; return [-(c * a + s * b), s * a - c * b]; }), [x0, x1, z0, z1] = [Math.min(...ring.map((p) => p[0])), Math.max(...ring.map((p) => p[0])), Math.min(...ring.map((p) => p[1])), Math.max(...ring.map((p) => p[1]))];
    // the deck and the walk before the restaurants lie outside the outline of their walls, on a measured line of their own
    const deck = id === 'parque-verde-restaurants', [left, right, front] = deck ? [Math.min(x0, DECK.ends[0]), Math.max(x1, DECK.ends[1]), DECK.clear] : [x0, x1, z1];
    for (const detail of [0, 1, 2] as const) {
      const kit = new MeshKit(); MONUMENTS[m.kind](kit, m, groundFrom(m.at, m.turn, floor, () => id === 'quay-pavilion' ? low : floor), detail, m.from);
      let foot = Infinity, n = 0;
      for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { n++; foot = Math.min(foot, p.getY(i)); assert.ok(p.getX(i) > left - 0.9 && p.getX(i) < right + 0.9 && p.getZ(i) > z0 - 0.9 && p.getZ(i) < front + 0.9, `${id} ${detail}: ${[p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(1)).join(' ')} lies outside`); } }
      assert.ok(n > 0, `${id} ${detail} is empty`); assert.ok(foot < (id === 'quay-pavilion' ? -3 : -0.1), `${id} ${detail} hangs in the air: ${foot}`);
    }
  }
});
test('the houses behind the avenue lie under their measured roofs', () => {
  const house = (seed: number, floor: number, outline: [number, number][], land: number[]) => ({ seed, floor, foot: floor - 4, floors: 3, kind: 'house', outline, land, at: [0, 0], turn: 0, w: 1, d: 1, joined: [true, false] }) as unknown as House;
  const roof = (h: House, x: number, z: number) => Math.min(...h.lidar!.compound!.slopes.map(([a, b, c]) => a * (x - h.outline![0][0]) + b * (z - h.outline![0][1]) + c));
  const yard = river528House(house(1194232369, 30.41, [[42.6, 400.2], [31.2, 382.9], [22.9, 387.9], [33.9, 404.8]], [0, 2.3, -4, -5.3]));
  assert.deepEqual(yard.outline![0], [22.9, 387.9], 'its front is in the yard on the west'); near(yard.floor, 22.35, 0.01, 'floor'); assert.deepEqual(yard.land, [4.06, 2.76, 8.06, 10.36]);
  for (const [x, z, y] of [[27.5, 388.5, 31.7], [31.5, 394.5, 31.7], [34.5, 399.5, 31.6], [29.5, 396.5, 30.6], [35.5, 392.5, 30.4], [25.5, 390.5, 30.6]]) near(roof(yard, x, z), y, 0.35, `2094 at ${x} ${z}`);
  const wood = river528House(house(42747865, 36.93, [[96.4, 418], [89.5, 405.2], [85.9, 407], [85, 406.1], [80, 408.4], [87.3, 422.5]], [0, -1, -2, -2, -4, -3]));
  assert.equal(wood.floors, 1); for (const [x, z, y] of [[82.5, 408.5, 41.6], [85.5, 414.5, 41.2], [89.5, 416.5, 43], [87.5, 417.5, 42.1], [89.5, 412.5, 41.5]]) near(roof(wood, x, z), y, 1, `2785 at ${x} ${z}`);
  const hut = river528House(house(447773068, 71.29, [[43.5, 306.7], [45.3, 313.1], [51.7, 311.3], [49.9, 305.3]], [0, -1.7, -1.7, 0]));
  assert.equal(hut.floors, 1); for (const [x, z, y] of [[44.5, 308.5, 75.4], [46.5, 307.5, 76.1], [48.5, 308.5, 75.6], [49.5, 307.5, 75]]) near(roof(hut, x, z), y, 0.35, `6658 at ${x} ${z}`);
});
