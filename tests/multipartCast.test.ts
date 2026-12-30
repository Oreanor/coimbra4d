import assert from 'node:assert/strict';
import test from 'node:test';
import { deflateSync } from 'node:zlib';
import { MeshKit, v3 } from '../src/world3d/landmarks/meshKit.ts';
import { multipartCast } from '../lib/town/monuments/bronze.ts';

function triangle(offset: number) {
  const values = [3, 1, 0, offset * 4000, 4000, -4000, 0, 0, 4000, 0, 0, 0, 0, 1, 2];
  const bytes = Buffer.alloc(values.length * 2);
  values.forEach((value, i) => bytes.writeInt16LE(value, 2 * i));
  return deflateSync(bytes).toString('base64');
}

test('multipart meshes concatenate only the near level and preserve both distance levels', () => {
  const near = triangle(0),
    mid = triangle(4),
    far = triangle(5);
  for (const extra of [[], [triangle(1), triangle(2), triangle(3)]]) {
    const draw = multipartCast([near, ...extra, mid, far]);
    for (const detail of [2, 0, 1, 0] as const) {
      const kit = new MeshKit();
      draw(kit, v3(0, 0, 0), detail, 'bronze');
      const geometry = kit.finish().get('bronze')!;
      const position = geometry.getAttribute('position');
      assert.equal(position.count, detail === 0 ? 3 * (1 + extra.length) : 3);
      assert.equal(position.getX(0), [0, 4, 5][detail]);
      geometry.dispose();
    }
  }
});
