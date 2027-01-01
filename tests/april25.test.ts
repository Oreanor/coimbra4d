import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

const it = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find((m) => m.kind === 'april25')!;
/** The land rises to the east, and lies lower in the west, by the laser. */
const model = (detail: Detail) => { const kit = new MeshKit(); MONUMENTS.april25(kit, it, (x) => 0.05 * x - 0.3, detail, 2026); return kit.finish(); };
const points = (detail: Detail, material: string) => { const p = [...model(detail)].find(([m]) => m === material)![1].getAttribute('position'); return Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)]); };

test('it stands from its inauguration on', () => { assert.equal(it.from, 2001); assert.equal(it.to, undefined); });

test('the ball is held by the two sheets: it touches both and enters neither', () => {
  const ball = points(0, 'lead').filter((p) => p[1] > 2.6), sheet = points(0, 'bronze'), ys = ball.map((p) => p[1]), mid = (Math.max(...ys) + Math.min(...ys)) / 2, r = (Math.max(...ys) - Math.min(...ys)) / 2;
  for (const s of [-1, 1]) { const near = Math.min(...sheet.filter((p) => p[2] * s > 0).map((p) => Math.hypot(p[1] - mid, p[2]))); assert.ok(near > r - 0.02 && near < r + 0.06, `${s}: ${near} ${r}`); }
  assert.ok(Math.max(...ys) > 5 && Math.max(...ys) < 5.4);
});

test('the meshes are finite, in known colours, and lighter from afar', () => {
  const counts = ([0, 1, 2] as const).map((detail) => { let n = 0; for (const [m, g] of model(detail)) { assert.ok(PALETTE[m], m); n += g.getAttribute('position').count; for (const k of ['position', 'normal']) assert.ok(g.getAttribute(k).array.every(Number.isFinite), m); } return n; });
  assert.ok(counts[0] > counts[1] && counts[1] > counts[2] && counts[2] < 1000, `${counts}`);
});
