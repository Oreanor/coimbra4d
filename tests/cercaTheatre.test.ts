import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { cercaTheatre } from '../lib/town/monuments/cercaTheatre.ts';
import { PALETTE } from '../lib/town/palette.ts';

function drawn(detail: 0 | 1 | 2) {
  const kit = new MeshKit(), tris: { m: string; p: number[][] }[] = [];
  cercaTheatre(kit, {} as never, () => -3.3, detail, 2026);
  for (const [m, g] of kit.finish()) { const a = g.getAttribute('position'); for (let i = 0; i < a.count; i += 3) tris.push({ m, p: [0, 1, 2].map((k) => [a.getX(i + k), a.getY(i + k), a.getZ(i + k)]) }); }
  return tris;
}
function over(tris: ReturnType<typeof drawn>, x: number, z: number) {
  let best = -Infinity;
  for (const { p: [a, b, c] } of tris) {
    const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-9) continue;
    const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d;
    if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) best = Math.max(best, a[1] * u + b[1] * v + c[1] * (1 - u - v));
  }
  return best;
}

test('the theatre has the heights of the laser survey: roof, lights, sunken terrace, small box, deck and ramp', () => {
  for (const detail of [0, 1, 2] as const) {
    const t = drawn(detail);
    for (const [x, z, y] of [[5, -30, 8.85], [0.7, -30.9, 9.55], [-6, -11, 6.7], [0, -1, 9.15], [-16, -2, 5.1], [8, 2, 0], [-14, 2, -0.8]])
      assert.ok(Math.abs(over(t, x, z) - y) < 0.15, `detail ${detail}: ${over(t, x, z)} over ${x}, ${z}, not ${y}`);
  }
});

test('the long walls are blind, the end is open round a box of wood', () => {
  const t = drawn(0);
  assert.ok(t.every(({ m }) => PALETTE[m]));
  assert.ok(!t.some(({ m, p }) => m === 'glass' && p.every((q) => q[0] < -8.9 || q[0] > 8.35)));
  const wood = t.filter(({ m }) => m === 'gold').flatMap(({ p }) => p).filter((q) => q[0] < 8);
  assert.ok(Math.max(...wood.map((q) => q[2])) < 0.6 && Math.min(...wood.map((q) => q[0])) > -8);
});
