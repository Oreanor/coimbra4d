import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

// The convent against the laser survey of 2024 (dossiers/santa-teresa.md), heights over 116.50 m.
const it = JSON.parse(readFileSync('data/monuments.json', 'utf8')).find((m: { id: string }) => m.id === 'santa-teresa');
type Point = { key: string; x: number; y: number; z: number };
function points(year: number, detail: 0 | 1 | 2) {
  const kit = new MeshKit(), all: Point[] = [];
  MONUMENTS[it.kind](kit, it, () => 0, detail, year);
  for (const [key, g] of kit.finish()) { const a = g.getAttribute('position'); for (let i = 0; i < a.count; i++) all.push({ key, x: a.getX(i), y: a.getY(i), z: a.getZ(i) }); }
  return all;
}
const highest = (list: Point[], x0: number, x1: number, z0: number, z1: number, key?: string) => Math.max(...list.filter((p) => (!key || p.key === key) && p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1).map((p) => p.y));

test('Santa Teresa keeps the surveyed roofs, crossing and bell gable at every detail', () => {
  for (const detail of [0, 1, 2] as const) {
    const all = points(1934, detail), near = (value: number, want: number, what: string, by = 0.3) => assert.ok(Math.abs(value - want) <= by, `${what}, detail ${detail}: ${value} for ${want}`);
    assert.ok(all.every((p) => PALETTE[p.key as keyof typeof PALETTE] && [p.x, p.y, p.z].every(Number.isFinite)));
    assert.ok(all.length / 3 <= [15000, 3000, 300][detail], `${all.length / 3} triangles`);
    near(highest(all, 0, 21, -12.7, 0, 'tile'), 16, 'church ridge'); near(highest(all, -10, -4, -10, -4, 'limeAsh'), 21.9, 'lantern');
    near(highest(all, -14.9, -14.1, -45.2, -44.2, 'tile'), 11.5, 'east cells'); near(highest(all, 7.8, 8.2, -46, -42, 'tile'), 12.7, 'south range', 0.35);
    near(highest(all, 8, 21, -51, -40, 'tile'), 15.4, 'corner pavilion', 0.35); near(highest(all, 9, 13, -19, -18, 'limeAsh'), 17.3, 'bell gable', 0.4);
    assert.ok(highest(all, -21, 21, -14, 0) < 23.3, 'no bell tower beside the church');
  }
});

test('the south-west wing belongs to the present only', () => {
  const wing = (year: number) => points(year, 0).some((p) => p.key === 'tile' && p.z < -57);
  assert.deepEqual([1777, 1873, 1934, 2026].map(wing), [false, false, false, true]);
});
