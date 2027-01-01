import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { unpack } from '../lib/town/unpack.ts';

const { monuments } = await unpack(readFileSync('public/today/town.json.gz'));
const paint = new MeshBasicMaterial({ side: DoubleSide });
function body(id: string, detail: 0 | 1 | 2) {
  const m = monuments.find(m => m.id === id)!, kit = new MeshKit();
  MONUMENTS[m.kind](kit, m, () => -1.2, detail, 2026);
  return [...kit.finish().values()].map(g => new Mesh(g, paint));
}
const hit = (meshes: Mesh[], from: [number, number, number], to: [number, number, number]) =>
  new Raycaster(new Vector3(...from), new Vector3(...to).normalize()).intersectObjects(meshes)[0];

test('the roofs of the faculty stand as high as the laser of 2024 has them', () => {
  // in the frame of each body, above its own floor: 97.9 m, and 97.3 m for the wing
  const seen: [string, number, number, number, number][] = [
    ['mathematics', -31.5, -12, 25.4, .4], ['mathematics', 31, -12, 25.3, .4], ['mathematics', 15, -4, 25, .4], ['mathematics', 15, -12.9, 29.25, .3],
    ['mathematics', -20, -8.6, 28.5, .3], ['mathematics', 0, -19, 31, .2],
    ['mathematics-low', 0, -12, 25.2, .3], ['mathematics-low', -9.9, -20.2, 20.9, .3], ['mathematics-low', 0, -22.2, 25.2, .1], ['mathematics-low', 0, -2, 29, .3],
  ];
  // Far off a flat roof is drawn level with its parapet.
  for (const detail of [0, 1, 2] as const) for (const [id, x, z, y, by] of seen) {
    const top = hit(body(id, detail), [x, 60, z], [0, -1, 0]);
    assert.ok(top && Math.abs(top.point.y - y) <= (detail === 2 ? 1.15 : by), `${id} ${x} ${z}, detail ${detail}: ${top?.point.y}`);
  }
});

test('the ends of the front turn the corner, and the last bay of the wing hangs free', () => {
  for (const detail of [0, 1, 2] as const) {
    const slab = body('mathematics', detail);
    for (const s of [-1, 1]) {
      const side = hit(slab, [s * 60, 12, -.4], [-s, 0, 0]);
      assert.ok(side && Math.abs(Math.abs(side.point.x) - 33.45) < .1, `side ${s}, detail ${detail}: ${side?.point.x}`);
    }
    const wing = body('mathematics-low', detail);
    assert.equal(hit(wing, [-40, 3, -21], [1, 0, 0]), undefined);
    assert.ok(hit(wing, [-40, 12, -21], [1, 0, 0]));
    assert.ok(Math.abs(hit(wing, [0, 1, -21], [0, 1, 0]).point.y - 6.9) < .1);
  }
});
