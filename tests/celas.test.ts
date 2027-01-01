import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { CELAS, celas } from '../lib/town/monuments/celas.ts';
import type { Monument } from '../lib/town/city.ts';

// Celas against the laser survey of 2024: the cloister has one storey, the choir and the chapter house lie under one roof.
const it = (JSON.parse(readFileSync('data/monuments.json', 'utf8')) as Monument[]).find((m) => m.id === 'celas')!;
const roofs = (detail: 0 | 1 | 2) => { const kit = new MeshKit(); celas(kit, it, () => 0, detail, 2026); return [...kit.finish()].map(([matter, g]) => [matter, g.getAttribute('position')] as const); };
/** The highest face over a spot of the front's own frame. */
function high(all: ReturnType<typeof roofs>, x: number, z: number) {
  let best = -Infinity;
  for (const [, p] of all) for (let i = 0; i < p.count; i += 3) {
    const [ax, az, bx, bz, cx, cz] = [p.getX(i), p.getZ(i), p.getX(i + 1), p.getZ(i + 1), p.getX(i + 2), p.getZ(i + 2)], area = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
    if (Math.abs(area) < 1e-6) continue;
    const m = ((bx - x) * (cz - z) - (bz - z) * (cx - x)) / area, l = ((cx - x) * (az - z) - (cz - z) * (ax - x)) / area, r = 1 - m - l;
    if (m >= 0 && l >= 0 && r >= 0) best = Math.max(best, m * p.getY(i) + l * p.getY(i + 1) + r * p.getY(i + 2));
  }
  return best;
}

test('its roofs are as the laser survey has them', () => {
  // x, z, metres over the floor in the survey
  const SURVEY = [[-4, -6, 11.2], [4, -2, 9.7], [-20, -10, 7.6], [-20, -14, 9.9], [-20, -22, 7.4], [-12, -26, 6.1], [4, -17, 15.4], [4, -11, 12.4], [9, -14, 12.7], [0, -21, 12.8], [8, -24, 7.9], [16, -18, 8.3], [12, -48, 4.6], [32, -40, 4.8], [28, -34, 4], [24, -26, 3.8]];
  for (const detail of [0, 2] as const) { const all = roofs(detail); for (const [x, z, y] of SURVEY) { const own = high(all, x, z); assert.ok(Math.abs(own - y) < 0.75, `detail ${detail}, ${x} ${z}: ${own.toFixed(1)} for ${y}`); } }
});
test('the cloister is of one storey round an open garden', () => { const all = roofs(0); assert.ok(high(all, 11, -33) < 1 && CELAS.outer < 5.5 && CELAS.inner < 3.6); });
test('it is lighter from afar', () => { const n = ([0, 1, 2] as const).map((d) => roofs(d).reduce((s, [, p]) => s + p.count / 3, 0)); console.log(n); assert.ok(n[0] < 9000 && n[1] < n[0] / 3 && n[2] < n[1] / 2); });
