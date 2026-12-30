import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { frameOf, MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { v3 } from '../src/world3d/landmarks/meshKit.ts';

const it = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find((m) => m.id === 'dom-dinis')!;
/** The box of his stone over a paving that lies `land` m above the floor, without the round step. */
function box(detail: Detail, land: number, year = 2026) {
  const kit = new MeshKit(), low = [1e9, 1e9, 1e9], high = [-1e9, -1e9, -1e9]; let count = 0;
  MONUMENTS[it.kind](kit, it, () => land, detail, year);
  const all = kit.finish();
  for (const [key, g] of all) {
    const p = g.getAttribute('position'); count += (g.index ?? p).count / 3; if (key === 'paving') continue;
    for (let i = 0; i < p.count; i++) [p.getX(i), p.getY(i), p.getZ(i)].forEach((v, k) => { assert.ok(Number.isFinite(v)); low[k] = Math.min(low[k], v); high[k] = Math.max(high[k], v); });
  }
  return { low, high, count, step: all.has('paving') };
}

test('King Dinis stands 11 m over the paving in every detail', () => {
  for (const detail of [0, 1, 2] as Detail[]) for (const land of [0, 0.4]) {
    const { low, high } = box(detail, land);
    assert.ok(Math.abs(high[1] - land - 11) < 0.1, `detail ${detail}: top ${high[1]}`);
    assert.ok(low[1] < land - 0.5, 'the pedestal goes into the ground');
    assert.ok(high[0] - low[0] > 2.7 && high[0] - low[0] < 2.9);
  }
});
test('King Dinis is lighter from afar', () => {
  const [near, mid, far] = ([0, 1, 2] as Detail[]).map((d) => box(d, 0).count);
  assert.ok(near > 80000 && near < 125000 && mid < 3500 && far < 560, `${near} ${mid} ${far}`);
});
test('King Dinis looks to the stairs in the east where the survey of 2024 found him', () => {
  const m = frameOf(it.at, it.turn, 0), heart = v3(0, 0, -it.size[1] / 2).applyMatrix4(m), out = v3(0, 0, 1).transformDirection(m);
  assert.ok(Math.hypot(heart.x - 215.1, heart.z - 120.8) < 0.1);
  assert.ok(out.x > 0.98, 'east');
});
test('the round step came after the first photographs', () => {
  assert.equal(box(0, 0, 1960).step, false); assert.equal(box(0, 0, 2026).step, true);
});
