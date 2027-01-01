import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { columns, PAVILION, supports, YARD } from '../lib/town/monuments/artesPlan.ts';

const M = JSON.parse(readFileSync('data/monuments.json', 'utf8')).find((m: { id: string }) => m.id === 'artes-1911');
function model(year: number, detail: 0 | 1 | 2) {
  const kit = new MeshKit(); MONUMENTS[M.kind](kit, M, () => 0, detail, year);
  const tris: number[][][] = [];
  for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i += 3) tris.push([0, 1, 2].map((j) => [p.getX(i + j), p.getY(i + j), p.getZ(i + j)])); }
  return (x: number, z: number) => {
    let top = -Infinity;
    for (const [a, b, c] of tris) {
      const k = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]); if (Math.abs(k) < 1e-6) continue;
      const s = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / k, t = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / k;
      if (s >= 0 && t >= 0 && s + t <= 1) top = Math.max(top, a[1] + s * (b[1] - a[1]) + t * (c[1] - a[1]));
    }
    return top;
  };
}
test('the roofs of the College of Arts keep to the laser survey of 2024', () => {
  for (const detail of [0, 1, 2] as const) {
    const top = model(2026, detail);
    // [x, z, height over 108.2 m]: ridges, the slope to the court, the lower north range, its terrace, the eastern block and the flat part before it
    for (const [x, z, h] of [[-10, -6.6, 16.4], [31.4, -40, 16.4], [-31.4, -30, 16.4], [10, -16.4, 12.5], [10, -65.7, 14.4], [5, -56.3, 10], [52, -10, 16.3], [42, -24, 12], [42, -36, 3.4]]) assert.ok(Math.abs(top(x, z) - h) < 0.35, `${detail}: ${x},${z} is ${top(x, z)}, not ${h}`);
  }
});
test('what came after the plan of 1933 is not in the city of 1934', () => {
  const [x, z] = [(PAVILION[0] + PAVILION[2]) / 2, (PAVILION[1] + PAVILION[3]) / 2], before = model(1934, 0), now = model(2026, 0);
  assert.ok(before(x, z) < 1); assert.ok(now(x, z) > 6);
  assert.ok(before(-12, -75) < 1); assert.ok(now(-12, -75) > 11);
});
test('the middle arch is the widest, and every column is a pier to walk round', () => {
  for (const half of [(YARD[2] - YARD[0]) / 2, (YARD[3] - YARD[1]) / 2]) {
    const us = columns(half), gaps = us.slice(1).map((u, i) => u - us[i]), mid = gaps.length >> 1;
    assert.equal(us.length % 2, 0); assert.ok(gaps.every((g, i) => i === mid || g < gaps[mid] - 1 && g > 2.4));
  }
  assert.equal(supports(2026).length, supports(1934).length + 1);
});
