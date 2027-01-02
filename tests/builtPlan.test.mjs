// The plans of single buildings on the paper map: scripts/town/builtPlan.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { Vector3 } from 'three';
import { builtPlan, fill, sweep } from '../scripts/town/builtPlan.mjs';

const W = 60, sheet = { ground: () => 10, spot: ([x, z]) => [x, z], w: W, h: W, samples: 1 };
const flat = (kit, x0, z0, x1, z1, y, material = 'tile') => { const p = (x, z) => new Vector3(x, y, z); kit.material = material; kit.quad(p(x0, z0), p(x0, z1), p(x1, z1), p(x1, z0), new Vector3(0, 1, 0)); };
// four ranges round a court ten metres wide, its paving, a bench and a post
const builders = { cloister: (kit) => { flat(kit, -15, -15, 15, -5, 8); flat(kit, -15, 5, 15, 15, 8); flat(kit, -15, -5, -5, 5, 8); flat(kit, 5, -5, 15, 5, 8); flat(kit, -5, -5, 5, 5, 0.1); },
  square: (kit) => flat(kit, -25, -25, 25, 25, 0.2), post: (kit) => flat(kit, -1, -1, 1, 1, 6), gardenTerraces: (kit) => flat(kit, -20, -20, 20, 20, 5),
  quay: (kit) => { flat(kit, -25, -10, 25, 10, 5, 'earth'); flat(kit, -25, 10, 25, 14, 5, 'cobbles'); flat(kit, -4, -4, 4, 4, 8); },
  walks: (kit) => flat(kit, -15, -15, 15, 15, 8, 'earth') };
const plan = (kind, floor = 10, turn = 0) => builtPlan([{ id: kind, kind, at: [30, 30], turn, floor, size: [50, 50, 9] }], 1960, { builders, ...sheet }), area = (mask) => mask.reduce((s, v) => s + v, 0);

test('a cloister is shown with its court open, whichever way it is turned', () => {
  for (const turn of [0, 90, 30]) { const mask = plan('cloister', 10, turn); assert.ok(Math.abs(area(mask) - 800) < 25, `${turn}: ${area(mask)}`); assert.equal(mask[30 * W + 30], 0); }
  assert.equal(plan('cloister')[20 * W + 30], 1);
});
test('a square, a post and the terraces of the garden are no buildings', () => { for (const kind of ['square', 'post', 'gardenTerraces', 'unknown']) assert.equal(area(plan(kind)), 0, kind); });
test('of a quay high over the river only the house on it is shown', () => assert.ok(Math.abs(area(plan('quay')) - 64) < 8, String(area(plan('quay')))));
test('a cloister with earth over its walks stays a building', () => assert.ok(Math.abs(area(plan('walks')) - 900) < 25));
test('what has sunk into the land is not shown', () => assert.equal(area(plan('cloister', 3)), 0));
test('a triangle is filled the same whichever way round it is given, and small pieces are swept out', () => {
  const a = new Uint8Array(W * W), b = new Uint8Array(W * W); fill(a, W, W, [[2, 2], [22, 2], [2, 22]]); fill(b, W, W, [[2, 2], [2, 22], [22, 2]]); assert.deepEqual(a, b); assert.ok(Math.abs(area(a) - 200) < 15);
  a[50 * W + 50] = 1; sweep(a, W, 4); assert.equal(a[50 * W + 50], 0); assert.deepEqual(a, b);
});
