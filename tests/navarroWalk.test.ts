import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Ground, Monument, P, Street } from '../lib/town/city.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { beforeWalls, navarroBed, navarroCuts, surveyed, walkAt, walkFloor, walkLevel, walkOf } from '../lib/town/navarroWalk.ts';
import { Solids } from '../lib/town/solids.ts';
import { buildWay } from '../lib/town/ways.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';

// The pavement before the long house (№625) and the tourist office (№3737) lies at the heights of the laser, not on the hill behind them: ticket 1330.
const data = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
/** The street by the survey, and behind the walls a hill that the flat triangles carry 4 m out over the pavement, as the drawn land does; at both ends it is low, as there. */
const hill: Ground = (x, z) => { const [s, d] = walkOf(x, z); return surveyed(Math.max(-24, Math.min(34, s)), 9) + Math.max(0, 5 - d) * 0.35 * Math.min(1, Math.max(0.1, (s + 24) / 6), Math.max(0.1, (35 - s) / 6)); };
const over = (way: Street, year: number, detail: Detail, land: Ground) => {
  const kit = new MeshKit(), out: number[] = []; buildWay(kit, way, land, detail, year, [way]);
  for (const [of, g] of kit.finish()) if (of === 'marble') { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const [s, d] = walkOf(p.getX(i), p.getZ(i)); if (s > -17 && s < 30 && d > -0.35 && d < 3.5) out.push(p.getY(i) - walkLevel(p.getX(i), p.getZ(i), land, year)!); } }
  return out;
};
test('the paving lies at the survey where the land is drawn up to 1.9 m over it', async () => {
  const streets = data('streets') as Street[];
  const land: Ground = drawnGround(await groundOf(fileURLToPath(new URL('../public/today/dem/14', import.meta.url)), 600));
  // (farther off the paving is laid in cells of 8 m and rises with the road before it: 0.5 m on the relief before 2027, 0.2 m on that of January; in 1960 the pavement stands on a kerb of 0.13 m)
  for (const [year, ids] of [[2026, ['passeio-navarro-casas-1', 'largo-da-portagem-2025']], [1960, ['avenida-emidio-navarro']]] as const) {
    assert.ok(land(...walkAt(2, 0.3)) - surveyed(2, 0.3) > 1.5 && land(...walkAt(22, 0.3)) - surveyed(22, 0.3) > 1, `${year}: the land is as good`);
    for (const id of ids) for (const [detail, most] of [[0, year === 2026 ? 0.05 : 0.5], [1, 0.6]] as const) { const all = over(streets.find((s) => s.id === id)!, year, detail, land); assert.ok(all.length > 20, id); assert.ok(Math.max(...all) < most, `${id} ${detail}: ${Math.max(...all)}`); }
  }
});
test('away from the two houses and before 1934 the land is as it was', () => {
  for (const [s, d] of [[-29, 2], [34, 2], [10, 10.1], [10, 30], [-10, -9.3]]) { const [x, z] = walkAt(s, d); assert.ok(Math.abs(navarroBed(hill, 2026)(x, z) - hill(x, z)) < 1e-9, `${s} ${d}`); }
  assert.equal(navarroBed(hill, 1873), hill); assert.equal(navarroBed(hill, 2026), navarroBed(hill, 2026));
  const [x, z] = walkAt(10, 1); assert.equal(navarroBed((_x, _z, use) => use ? 7 : 30, 2026)(x, z, 'foundation'), 7);
});
test('the land is left out wherever the paving lies under it, and nowhere behind the front', () => {
  const gone = (s: number, d: number, year = 2026) => navarroCuts.some((c) => inCut(c, ...walkAt(s, d), 30, year));
  for (let s = -27.5; s < 33.4; s += 1) for (let d = 0; d < 10; d += 0.5) assert.ok(gone(s, d), `${s} ${d}`);
  for (const [s, d] of [[5, -0.6], [20, -3], [-10, -2], [10, 10.3], [36, 2]]) assert.ok(!gone(s, d), `${s} ${d}`);
  assert.ok(!gone(5, 1, 1880)); assert.ok(gone(5, 1, 1934)); assert.ok(beforeWalls(...walkAt(5, 1)) && !beforeWalls(...walkAt(5, -4)) && beforeWalls(...walkAt(-25, -4)));
});
test('one walks on the pavement, not on the land left out', () => {
  const house = (data('monuments') as (Monument & { floor: number })[]).find((m) => m.id === 'navarro-yellow-house')!;
  for (const year of [1960, 2026]) { const solids = new Solids({ year, houses: [], walls: [], monuments: [house] }); for (const [s, d] of [[-10, 1], [2, 1], [18, 2], [28, 6]] as P[]) { const [x, z] = walkAt(s, d); assert.ok(Math.abs(solids.raisedFloor(x, z, hill(x, z))! - surveyed(s, d)) < 0.02, `${year} ${s} ${d}`); } }
  const then = walkFloor(1934), [x, z] = walkAt(2, 1); assert.ok(then.slope(x, z, hill(x, z)) < surveyed(2, 1)); // (the street itself is the floor there)
});
