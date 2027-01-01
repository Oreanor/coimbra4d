import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { COURT, STAIRS, YARD, YARD_TOP } from '../lib/town/monuments/marianos.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { Solids } from '../lib/town/solids.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';

const it: Monument = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')).find((m: Monument) => m.id === 'marianos');
const cache = new Map<string, [string, number, number, number][]>();
function draw(detail: 0 | 1 | 2, year: number) {
  const key = `${detail} ${year}`, had = cache.get(key); if (had) return had;
  const kit = new MeshKit(), v: [string, number, number, number][] = [];
  MONUMENTS[it.kind](kit, it, () => -0.4, detail, year);
  for (const [k, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) v.push([k, p.getX(i), p.getY(i), p.getZ(i)]); }
  cache.set(key, v); return v;
}
const inside = (v: ReturnType<typeof draw>, [x0, z0, x1, z1]: readonly number[], k?: string) => v.filter((p) => (!k || p[0] === k) && p[1] >= x0 && p[1] <= x1 && p[3] >= z0 && p[3] <= z1);
const top = (...a: Parameters<typeof inside>) => Math.max(...inside(...a).map((p) => p[2]));

test('the roofs of the Marianos keep to the laser survey', () => {
  // heights of the survey over the floor of the record, 95.65 m
  assert.equal(it.floor, 95.65);
  for (const d of [0, 1, 2] as const) for (const [name, box, h] of [
    ['west', [-30, -24, 46, -19], 14.75], ['south', [38, -48, 41, -30], 16.05], ['veranda', [-48, -12, -44, 0], 13.45],
    ['nave', [-12, -50.5, -10.8, -40], 14.85], ['chancel', [-13, -32, -10, -27], 17.15], ['cloister', [11, -41, 12, -40], 14.5], ['range', [20, -66, 48, -60], 13.05]] as const)
    assert.ok(Math.abs(top(draw(d, 2026), box, 'tile') - h) < 0.4, `${d} ${name}: ${top(draw(d, 2026), box, 'tile')}, not ${h}`);
});

test('each part has its own years, after the plans of 1845, 1893 and 1934', () => {
  const south = [36, -50, 44, -35], range = [48, -78, 54, -58], tower = [-20.5, -63.5, -18.5, -61.5];
  for (const [year, a, b, c] of [[1773, false, false, false], [1873, true, false, false], [1934, true, true, false], [2026, true, true, true]] as const) {
    const v = draw(0, year);
    assert.equal(inside(v, south, 'tile').length > 0, a, `south wing ${year}`); assert.equal(inside(v, range, 'tile').length > 0, b, `range ${year}`); assert.equal(inside(v, tower, 'tile').length > 0, c, `tower ${year}`);
  }
  assert.ok(top(draw(0, 1934), south, 'tile') < top(draw(0, 2026), south, 'tile') - 1);
});

test('the cloister is open to the sky', () => {
  assert.ok(top(draw(0, 2026), [COURT[0] + 0.6, COURT[1] + 0.6, COURT[2] - 0.6, COURT[3] - 0.6]) < YARD_TOP + 1);
});

test('one walks up the stairs into the yard, and not through the house', () => {
  const t = it.turn * Math.PI / 180, floor = it.floor ?? 0, solids = new Solids({ year: 2026, houses: [], walls: [], monuments: [it] as never });
  const at = (x: number, z: number, h: number) => solids.blocked(toLngLat(it.at[0] - Math.cos(t) * x + Math.sin(t) * z, it.at[1] - Math.sin(t) * x - Math.cos(t) * z), floor + h + 1.7, () => floor + h);
  assert.ok(!at(-12, YARD[1] + 4, YARD_TOP + 0.1)); assert.ok(!at(-12, (STAIRS.z0 + STAIRS.z1) / 2, YARD_TOP / 2 + 0.1));
  for (const [x, z] of [[0, -21], [40, -40], [-19.4, -62.5], [25, -63]]) assert.ok(at(x, z, 1), `${x} ${z}`);
  assert.ok(!at(26, -40, 1.2)); assert.ok(!at(0, -8, 0.2));
});
