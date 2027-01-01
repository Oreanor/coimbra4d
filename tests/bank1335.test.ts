import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { Monument } from '../lib/town/city.ts';
import type { Detail } from '../lib/town/build.ts';
import { bankHouse } from '../lib/town/monuments/bankHouse.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// The Bank of Portugal on the Largo da Portagem (ticket 1335): photograph of 1909-13, laser survey of 2024, street views of 2026.
const bank = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find((m) => m.id === 'banco-de-portugal')!;
const built = (year: number, detail: Detail) => { const kit = new MeshKit(); bankHouse(kit, bank, () => -1.8, detail, year); return kit.finish(); };
const points = (g: ReturnType<typeof built>, matter?: string) => [...g].filter(([k]) => !matter || k === matter).flatMap(([, v]) => { const p = v.getAttribute('position'); return Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)] as const); });
const size = (g: ReturnType<typeof built>) => points(g).length / 3;

test('every level keeps to its share of triangles and to paints that exist', () => {
  const n = [0, 1, 2].map((d) => built(2026, d as Detail)); n.forEach((g) => { for (const k of g.keys()) assert.ok(k in PALETTE, k); for (const p of points(g)) assert.ok(p.every(Number.isFinite)); });
  assert.ok(size(n[0]) < 16500 && size(n[1]) < 4200 && size(n[2]) < 480, n.map(size).join(' '));
});
test('the heights are those of the laser survey: lantern 15.1 m, decks 8.04 m, low range at the back 3.5 m', () => {
  const g = built(2026, 0), top = Math.max(...points(g, 'bronzePatina').map((p) => p[1])); assert.ok(Math.abs(top - 15.1) < 0.15, String(top));
  assert.ok(points(g, 'stoneOld').some((p) => Math.abs(p[1] - 8.04) < 0.01)); assert.ok(points(g, 'gravel').every((p) => Math.abs(p[1] - 3.5) < 0.01));
});
test('it stays on its plot: the round corner and the cornices stand out by half a metre at most', () => {
  for (const d of [0, 1, 2] as const) for (const [x, , z] of points(built(2026, d))) { assert.ok(x > -8.6 && x < 8.1, `x ${x}`); assert.ok(z > -27.4 && z < 1.2, `z ${z}`); }
});
test('grilles and green metal belong to today; in 1934 and 1960 the metal is grey, in 1934 the walls are as pale as the stone', () => {
  const [a, b, c] = [1934, 1960, 2026].map((y) => built(y, 0)); assert.ok(points(c, 'iron').length > points(b, 'iron').length * 4); assert.ok(!a.has('bronzePatina') && !b.has('bronzePatina') && c.has('bronzePatina'));
  assert.ok(a.has('plaster') && !a.has('rose')); assert.ok(b.has('rose') && c.has('rose'));
});
test('the far level still shows the windows of the front', () => {
  const g = points(built(2026, 2), 'glass'); for (const u of [-1.5, 0.45, 2.4]) assert.ok(g.some(([x, y, z]) => Math.abs(x - u) < 0.7 && y > 6 && z > -0.3), `window at ${u}`);
});
