import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';

const it = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find((m) => m.id === 'joao-iii')!;
/** The box of all its stone over a paving that lies `land` m above the floor. */
function box(detail: Detail, land: number) {
  const kit = new MeshKit(), low = [1e9, 1e9, 1e9], high = [-1e9, -1e9, -1e9]; let count = 0;
  MONUMENTS[it.kind](kit, it, () => land, detail, 2026);
  for (const g of kit.finish().values()) {
    const p = g.getAttribute('position'); count += p.count / 3;
    for (let i = 0; i < p.count; i++) [p.getX(i), p.getY(i), p.getZ(i)].forEach((v, k) => { assert.ok(Number.isFinite(v)); low[k] = Math.min(low[k], v); high[k] = Math.max(high[k], v); });
  }
  return { low, high, count };
}

test('John III stands 8.6 m over the paving in every detail', () => {
  for (const detail of [0, 1, 2] as Detail[]) for (const land of [0, 0.4]) {
    const { low, high } = box(detail, land);
    assert.ok(Math.abs(high[1] - land - 8.6) < 0.1, `detail ${detail}: top ${high[1]}`);
    assert.ok(low[1] < land - 0.3, 'the base goes into the ground');
    assert.ok(high[0] - low[0] < 3.1 && high[0] - low[0] > 2.4);
  }
});
test('John III is lighter from afar', () => {
  const [near, mid, far] = ([0, 1, 2] as Detail[]).map((d) => box(d, 0).count);
  assert.ok(near > 60000 && near < 112000 && mid < 4000 && far < 560, `${near} ${mid} ${far}`);
});
