import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { facade, front, MeshKit, window } from '../lib/town/monuments/modernParts.ts';
import { faculty } from '../lib/town/monuments/modernBlocks.ts';
import { unpack } from '../lib/town/unpack.ts';

const skin = { wall: 'lime', trim: 'stone', roof: 'tile' };
const glassOf = (kit: MeshKit) => {
  const glass = [...kit.finish()].find(([m]) => m === 'glass')?.[1].getAttribute('position');
  if (!glass) return [];
  return Array.from({ length: glass.count }, (_, i) => ({ x: glass.getX(i), y: glass.getY(i), z: glass.getZ(i) }));
};

test('all distances leave room for corners and respect a break between window groups', () => {
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit();
    front(facade(kit, 0, 0, 0, 1), -8, 8, 0, 9, [window(1, 2, 1.25), window(5, 2, 1.25)], skin, detail,
      { step: 3, quoins: 0.6, hide: u => Math.abs(u) < 1.3, far: 2 });
    const glass = glassOf(kit);
    assert.ok(glass.length);
    assert.ok(glass.every(p => Math.abs(p.x) < 7.2 && Math.abs(p.x) > 1.3));
    const axes = (top: boolean) => new Set(glass.filter(p => (p.y > 4) === top).map(p => p.x));
    assert.deepEqual(axes(false), axes(true));
  }
});

test('a short return, high arch or rising ground cannot cut off a pane', () => {
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), f = facade(kit, 0, 0, 0, 1);
    front(f, 0, 1.3, 0, 5, [window(1, 2)], skin, detail);
    front(f, -3, 3, 0, 4, [window(1, 2.8, 1, { rise: 0.6 })], skin, detail);
    front(f, -3, 3, 0, 4, [window(1, 2, 1)], skin, detail, { n: 1, land: x => x > 0.5 ? 2 : 0 });
    assert.equal(glassOf(kit).length, 0);
  }
});

const today = new URL('../public/today/town.json.gz', import.meta.url);
test('Medicine keeps its measured axes and Mathematics leaves solid ends and room for the entrance', { skip: !existsSync(today) }, async () => {
  const { monuments } = await unpack(readFileSync(today));
  const draw = (id: string, detail: 0 | 1 | 2) => {
    const kit = new MeshKit(), m = monuments.find(m => m.id === id)!;
    faculty(kit, m, () => 0, detail, 2026);
    return { m, glass: glassOf(kit) };
  };
  for (const detail of [0, 1, 2] as const) {
    for (const id of ['mathematics', 'mathematics-low']) {
      const { m, glass } = draw(id, detail);
      assert.ok(glass.length);
      assert.ok(glass.every(p => Math.abs(p.x) < m.size[0] / 2 - 0.8 || p.z < -0.8 && p.z > -m.size[1] + 0.8));
      if (id === 'mathematics') {
        const front = glass.filter(p => Math.abs(p.z) < 0.6 && p.y < 11.8);
        assert.ok(front.some(p => Math.abs(p.x) > 7));
        assert.ok(front.every(p => Math.abs(p.x) < 3.5 || Math.abs(p.x) > 7));
      }
    }
    if (detail === 2) continue;
    const medicine = draw('medicine', detail).glass.filter(p => Math.abs(p.z) < 0.4 && p.x > -27 && p.x < 35);
    const axes = (level: number) => new Set(medicine.filter(p => Math.abs(p.y - level) < 0.25).map(p => p.x));
    assert.equal(axes(2).size, 17 * 2);
    for (const y of [6.2, 10.5, 14.9]) assert.deepEqual(axes(y), axes(2));
  }
});

test('an ordinary slab on a podium starts above the lower roof', () => {
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit();
    faculty(kit, { id: 'raised', kind: 'faculty', at: [0, 0], turn: 0, floor: 0, from: 1960,
      size: [56.2, 10.1, 27], look: { slab: true, podium: 8.4 }, trust: 'guess', source: 'guess: a test' }, () => 0, detail, 2026);
    const glass = glassOf(kit);
    assert.ok(glass.length && glass.every(p => p.y > 9.2));
  }
});
