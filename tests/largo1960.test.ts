import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { House, Town } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { portagemGround } from '../scripts/town/portagemGround.mjs';
import { PALETTE } from '../lib/town/palette.ts';

// The east side of Largo da Portagem in 1960: sites/coimbra-timeline/dossiers/year-1960/largo-da-portagem-houses.md.
const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as Town;
const of = (seed: number): House => { const h = { ...town.houses.find((q) => q.seed === seed)! }; delete h.lidar; return h; };
const box = (h: House, year: number, detail: Detail) => { const kit = new MeshKit(); buildHouse(kit, h, year, detail, () => h.floor - 0.3); const g = new Map(kit.finish()); let high = -Infinity, n = 0; for (const [name, q] of g) { assert.ok(name in PALETTE, name); const p = q.getAttribute('position'); n += p.count; for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); high = Math.max(high, p.getY(i)); } } return { g, high, n }; };

for (const [name, seed, floors] of [['the corner of the savings bank', 1660006644, 39.65], ['the house of the round-headed windows', 145862614, 41], ['the house of three storeys', 745671080, 37.8]] as const) test(`${name}: its height off the photograph, and less of it from afar`, () => {
  const h = of(seed), [near, mid, far] = ([0, 1, 2] as const).map((d) => box(h, 1960, d));
  for (const b of [near, mid, far]) assert.ok(b.high > floors - 0.1 && b.high < floors + 3.2, `${b.high}`);
  assert.ok(near.n > mid.n && mid.n > far.n, `${near.n} ${mid.n} ${far.n}`);
  assert.ok(near.g.has('glass') && near.g.has('white'));
});
test('only 1960 has these fronts', () => {
  assert.ok(box(of(1660006644), 1960, 0).g.has('limePrimrose')); for (const year of [1934, 2026]) assert.ok(!box(of(1660006644), year, 0).g.has('limePrimrose'), String(year));
});
test('the café house has its balconies and the crown over the middle in 1960 as today', () => {
  const h = of(1421118503), then = box(h, 1960, 0), now = box(h, 2026, 0);
  assert.ok(Math.abs(then.high - now.high) < 0.3, `${then.high} ${now.high}`); assert.ok(then.n > 0.8 * now.n, `${then.n} ${now.n}`);
});
test('the land by the wall to the river follows the laser survey, and the quay of 1934 keeps its own', () => {
  // at the corner of the house, on the fine grid's own points: no more than half a metre over the pavement of 24.9 to 25.3 m
  const near = [[-299.1, 222.7], [-299.1, 215.4]] as const;
  for (const [x, z] of near) assert.ok(portagemGround(x, z, 30) < 25.5, `${portagemGround(x, z, 30)}`);
  assert.equal(portagemGround(0, 0, 50), 50); assert.equal(portagemGround(-299, 252, 21.2, 1934), 21.2); assert.ok(portagemGround(-299, 208, 30, 1934) < 25.5);
});
