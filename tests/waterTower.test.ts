import test from 'node:test';
import assert from 'node:assert/strict';
import { Raycaster, Vector3, Mesh, MeshBasicMaterial, FrontSide } from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';
import { isWaterTower, waterTowerSolids } from '../lib/town/waterTower.ts';

const tower = { at: [1692.35, -961.6], turn: 109.1, w: 2.75, d: 10.51, floor: 165.03, foot: 163.37, floors: 9, seed: 1803496863, kind: 'house', built: 1960, joined: [false, false],
  outline: [[1691.9, -960.3], [1692.8, -962.9], [1692.2, -965.5], [1691.1, -967.1], [1689.5, -968.1], [1687.6, -968.5], [1685.7, -968.2], [1683.7, -967], [1682.4, -965], [1682.1, -962.7], [1682.9, -960.4], [1684.8, -958.6], [1687.4, -957.9], [1690, -958.5]],
  lidar: { eaves: 192.9, ridge: 192.9 } } as unknown as House;
const draw = (detail: 0 | 1 | 2) => { const kit = new MeshKit(); buildHouse(kit, tower, 2026, detail, () => 164); return kit.finish(); };
const hit = (parts: ReturnType<typeof draw>, from: number[], way: number[]) => {
  const material = new MeshBasicMaterial({ side: FrontSide });
  return new Raycaster(new Vector3(...from), new Vector3(...way).normalize()).intersectObjects([...parts.values()].map((g) => new Mesh(g, material)))[0];
};

test('the water tower is a tank on an open frame, with no window', () => {
  assert.ok(isWaterTower(tower, 2026)); assert.equal(isWaterTower(tower, 1934), false); assert.equal(isWaterTower({ ...tower, seed: 1 }, 2026), false);
  assert.deepEqual(openings(new MeshKit(), tower, 2026), []);
  const counts = ([0, 1, 2] as const).map((d) => {
    const parts = draw(d); let faces = 0; assert.ok(!parts.has('glass'));
    for (const g of parts.values()) { const p = g.getAttribute('position'); faces += p.count / 3; for (let i = 0; i < p.count; i++) assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); }
    // the roof of the laser, and the drum met from outside
    assert.ok(Math.abs(hit(parts, [1690.5, 210, -963.1], [0, -1, 0]).point.y - 192.8) < .1);
    for (let a = 5; a < 360; a += 30) {
      const s = Math.sin(a * Math.PI / 180), c = Math.cos(a * Math.PI / 180), h = hit(parts, [1687.1 + 30 * s, 190, -963.1 - 30 * c], [-s, 0, c]);
      assert.ok(Math.abs(h.distance - 24.6) < .25, `drum at ${a}: ${h.distance}`);
    }
    return faces;
  });
  assert.ok(counts[0] < 6000 && counts[1] < counts[0] / 2 && counts[2] < counts[1] / 2, counts.join(' '));
});
test('one sees between the posts, which reach the ground', () => {
  const parts = draw(1);
  // to 145.7° of the compass, half way between two posts, a little off the shaft: through and out on the far side between two others
  const a = 145.7 * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), side = .5;
  assert.equal(hit(parts, [1687.1 + 30 * s + c * side, 178, -963.1 - 30 * c + s * side], [-s, 0, c]), undefined);
  const low = Math.min(...[...parts.values()].map((g) => g.boundingBox!.min.y)); assert.ok(low < 163.4);
  const { posts, soffit } = waterTowerSolids(); assert.equal(posts.length, 6); assert.ok(soffit > 183);
});
