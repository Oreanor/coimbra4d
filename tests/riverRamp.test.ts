import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { RAMP, edgeLevel, rampCuts } from '../lib/town/monuments/riverRamp.ts';
import { inCut } from '../lib/town/groundCut.ts';
import type { Monument } from '../lib/town/city.ts';

// The landing place by the iron bridge (dossiers/1934/quay-399.md).
const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const it = (read('../data/monuments.json') as Monument[]).find((m) => m.id === 'iron-bridge-quay')!;
const boxes = (detail: 0 | 1 | 2) => {
  const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => 0, detail, 1934);
  let count = 0, low = Infinity, high = -Infinity;
  for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); count += p.count / 3; for (let i = 0; i < p.count; i++) { low = Math.min(low, p.getY(i)); high = Math.max(high, p.getY(i)); } }
  return { count, low: low + it.floor!, high: high + it.floor! };
};

test('the landing place goes down from the street to the river, and leaves with the iron bridge', () => {
  const [, , top, foot] = RAMP.outer, long = Math.hypot(foot[0] - top[0], foot[1] - top[1]);
  assert.ok(Math.abs(long - 61) < 2, `${long} m on the plan of 1934`);
  assert.ok(RAMP.foot > RAMP.water && RAMP.head - RAMP.foot > 6);
  assert.deepEqual([it.from, it.to], [1888, 1955]);
  const walls = read('../data/walls.json') as { id: string; from: number; to?: number }[];
  for (const id of ['quay-ameias', 'quay-park']) { assert.equal(walls.find((w) => w.id === id)!.from, 1955); assert.equal(walls.find((w) => w.id === `${id}-1888`)!.to, 1955); }
});

test('the hillside is left out over the slope, not over the river nor the street beyond', () => {
  const cut = (x: number, z: number, year = 1934) => rampCuts.some((c) => inCut(c, x, z, 30, year));
  assert.ok(cut(-325, 280) && cut(-320, 272)); assert.ok(!cut(-335, 295) && !cut(-300, 262)); assert.ok(!cut(-325, 280, 2026));
  assert.ok(edgeLevel(-377) > edgeLevel(-300) && edgeLevel(-300) > edgeLevel(-248));
});

test('it stands over the bed of the river and is lighter from afar', () => {
  const [near, mid, far] = ([0, 1, 2] as const).map(boxes);
  assert.ok(near.low < RAMP.water - 2 && near.high > RAMP.head + 5 && near.high < RAMP.head + 7);
  assert.ok(near.count < 5000 && mid.count < near.count / 4 && far.count < mid.count / 2);
});
