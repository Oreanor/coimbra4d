import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { BACK, COURT, FLOOR, FRONT } from '../lib/town/monuments/lawCourts.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { Solids } from '../lib/town/solids.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';

const it: Monument = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')).find((m: Monument) => m.id === 'law-courts');
function draw(detail: 0 | 1 | 2, year = 2026) {
  const kit = new MeshKit(), v: [string, number, number, number][] = [];
  MONUMENTS[it.kind](kit, it, () => -0.5, detail, year);
  for (const [k, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) v.push([k, p.getX(i), p.getY(i) + FLOOR, p.getZ(i)]); }
  return v;
}
const top = (v: ReturnType<typeof draw>, [x0, z0, x1, z1]: readonly number[], k?: string) => Math.max(...v.filter((p) => (!k || p[0] === k) && p[1] >= x0 && p[1] <= x1 && p[3] >= z0 && p[3] <= z1).map((p) => p[2]));

test('the law courts keep to the heights of the laser survey', () => {
  for (const d of [0, 1, 2] as const) {
    const v = draw(d);
    if (d < 2) assert.ok(top(v, [-24, -48.2, -10, -47.5]) < 37.8);
    for (const [box, h, k] of [[[-33, -10.6, 32, -2], 41.05, 'tile'], [[-24, -48.2, -12, -46], 37.4, 'tile'], [[-5.5, -45, 3, -44], 41.6, 'tile'], [[-9, -1.8, 9, 0.5], 43.8, 'stone']] as const) if (d < 2 || h !== 37.4) assert.ok(Math.abs(top(v, box, k) - h) < (d === 2 ? 0.6 : 0.35), `${d} ${box}: ${top(v, box, k)}, not ${h}`);
  }
});

test('the court is open to the sky and closed on four sides', () => {
  const v = draw(0), [a, b, c, d] = COURT;
  assert.ok(top(v, [a + 1, b + 1, c - 1, d - 1]) < FLOOR + 2);
  assert.ok(top(v, [BACK[0], BACK[1], BACK[2], b - 5], 'tile') > 40 && top(v, FRONT, 'tile') > 40);
});

test('one may walk in the yards beside the back, not through the walls', () => {
  const s = new Solids({ year: 2026, houses: [], walls: [], monuments: [{ ...it, floor: FLOOR }] as never }), t = it.turn * Math.PI / 180;
  const blocked = (x: number, z: number) => s.blocked(toLngLat(it.at[0] - Math.cos(t) * x + Math.sin(t) * z, it.at[1] - Math.sin(t) * x - Math.cos(t) * z), FLOOR + 1.7, () => FLOOR);
  assert.equal(blocked(27, -30), false); assert.equal(blocked(-31, -30), false);
  assert.equal(blocked(0, -5), true); assert.equal(blocked(-20, -30), true); assert.equal(blocked(29, -5), true);
});
