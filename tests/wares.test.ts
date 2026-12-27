import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { facade } from '../src/world3d/landmarks/parts.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { SHOP_DEEP, shopShut, shopWares, type Trade } from '../lib/town/wares.ts';

const TRADES: Trade[] = ['wine', 'store', 'mill', 'food', 'oven'];
function drawn(draw: (kit: MeshKit) => void) {
  const kit = new MeshKit(), all: number[] = []; draw(kit);
  for (const [name, g] of kit.finish()) { assert.ok(PALETTE[name], `no colour ${name}`); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) all.push(p.getX(i), p.getY(i), p.getZ(i)); }
  return all;
}
test('what a Roman shop sells keeps inside it, on its floor, and is the same every time', () => {
  for (const trade of TRADES) for (const w of [1, 1.5, 1.9, 2.3]) for (let seed = 1; seed < 40; seed++) {
    const draw = () => drawn((kit) => shopWares(facade(kit, 0, 0, 0, 1), -w / 2, w / 2, 40, 42.45, trade, seed * 7919)), all = draw(), at = `${trade}, ${w} m, ${seed}`;
    assert.ok(all.every(Number.isFinite), at);
    for (let i = 0; i < all.length; i += 3) {
      const [x, y, z] = [all[i], all[i + 1], all[i + 2]];
      assert.ok(Math.abs(x) < w / 2 + 0.02, `${at}: ${x.toFixed(2)} through the side wall`);
      assert.ok(z < 0.01 && z > -SHOP_DEEP - 0.02, `${at}: ${z.toFixed(2)} out of the shop`);
      assert.ok(y > 39.9 && y < 42.45, `${at}: ${y.toFixed(2)} high`);
    }
    assert.ok(all.length / 9 < 560, `${at}: ${all.length / 9} triangles`);
    if (seed === 1) assert.deepEqual(draw(), all);
  }
});
test('a shut shop is boards from side to side', () => {
  for (let seed = 1; seed < 20; seed++) { const all = drawn((kit) => shopShut(facade(kit, 0, 0, 0, 1), -1, 1, 0, 2.45, -0.13, seed)), x = all.filter((_, i) => i % 3 === 0); assert.ok(Math.min(...x) === -1 && Math.max(...x) === 1 && all.length / 9 < 30); }
});
test('on a slope no shop has the hill inside: its wares stand over the land', () => {
  // a street across a hill of one in six, up to the right or to the left
  for (const slope of [-0.16, -0.05, 0, 0.05, 0.16]) for (let i = 0; i < 40; i++) {
    const ground = (x: number) => 40 + x * slope, kind = i % 4 === 3 ? 'popina' : 'taberna', w = 7 + i % 7;
    const kit = new MeshKit(); buildHouse(kit, { at: [0, 0], turn: 180, w, d: 8, floor: 40.05, foot: 40 - w, floors: 2, seed: 12345 + i * 104729, kind }, 100, 0, ground);
    for (const [name, g] of kit.finish()) if (/^clay|^stoneDark$/.test(name)) { const p = g.getAttribute('position'); for (let k = 0; k < p.count; k++) assert.ok(p.getY(k) > ground(p.getX(k)) - 0.01, `${name} ${(ground(p.getX(k)) - p.getY(k)).toFixed(2)} m in the ground, house ${i}, slope ${slope}`); }
  }
});
