import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { heights, RAISED } from '../lib/town/monuments/seNovaRanges.ts';
import { reception, SACRISTY_YARD } from '../lib/town/monuments/altaCourts.ts';
import type { Monument } from '../lib/town/city.ts';

const all: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8'));
const model = (id: string) => all.find((m) => m.id === id)!;
/** Every corner of what is built, by material. */
function draw(id: string, year: number, detail: 0 | 1 | 2 = 0) {
  const kit = new MeshKit(), m = model(id), out: [string, number, number, number][] = [];
  MONUMENTS[m.kind](kit, m, () => 0, detail, year);
  for (const [k, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) out.push([k, p.getX(i), p.getY(i), p.getZ(i)]); }
  return out;
}
const top = (v: [string, number, number, number][], k: string) => Math.max(...v.filter((p) => p[0] === k).map((p) => p[2]));

test('the canons’ range by the New Cathedral is low on the photographs before 1912 and high from the twenties', () => {
  assert.ok(RAISED > 1912 && RAISED <= 1930);
  assert.ok(heights(1873).ridge < heights(1934).ridge - 2);
  // the survey of 2024: ridge of the wing 16.9, of the sacristy 18.2
  assert.ok(Math.abs(top(draw('se-nova-sacristy', 2026), 'tile') - 18.25) < 0.2);
  assert.ok(Math.abs(heights(2026).ridge - 16.9) < 0.2);
});

test('the yard of the sacristy lies below the floor, as the ground returns do', () => {
  for (const year of [1660, 1873, 2026]) for (const d of [0, 1, 2] as const) assert.ok(draw('se-nova-sacristy', year, d).some((p) => p[0] === 'paving' && Math.abs(p[2] - SACRISTY_YARD) < 0.01), `${year}/${d}`);
});

test('nothing of the cloister stands out in the square, and nothing hangs over its court', () => {
  const [a, b, c, d] = reception;
  for (const year of [1777, 1873, 1934, 2026]) for (const detail of [0, 1, 2] as const) {
    const v = draw('se-nova-cloister', year, detail);
    assert.ok(Math.max(...v.map((p) => p[3])) < 6, `${year}/${detail}: ${Math.max(...v.map((p) => p[3]))}`);
    assert.equal(v.filter(([k, x, , z]) => k === 'tile' && x > a + 0.6 && x < c - 0.6 && z > b + 0.6 && z < d - 0.6).length, 0, `${year}/${detail}`);
  }
});

test('the balustrade stands over the cloister from Elsden’s works, its urns only from the thirties', () => {
  const high = (year: number) => Math.max(...draw('se-nova-cloister', year).filter((p) => p[0] === 'stone' && p[3] > -1).map((p) => p[2]));
  assert.ok(high(1777) > high(1660) + 1);
  assert.ok(high(1934) > high(1873) + 1);
});
