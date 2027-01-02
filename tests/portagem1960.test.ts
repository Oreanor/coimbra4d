import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Town } from '../lib/town/city.ts';
import { navarroHouse, tourismHouse } from '../lib/town/monuments/riverFront.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { portagemGround, PORTAGEM_BOX } from '../scripts/town/portagemGround.mjs';

// The tourist office and the long house by the bridge in 1960: sites/coimbra-timeline/dossiers/year-1960/portagem-river-side.md.
const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as Town;
const of = (id: string) => town.monuments.find((m) => m.id === id)!;
const look = (id: string, build: typeof tourismHouse, year: number, detail: Detail) => {
  const kit = new MeshKit(); build(kit, of(id), () => -0.5, detail, year); let n = 0, high = -Infinity; const names = new Set<string>();
  for (const [name, g] of kit.finish()) { assert.ok(name in PALETTE, name); names.add(name); const p = g.getAttribute('position'); n += p.count / 3; for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); high = Math.max(high, p.getY(i)); } }
  return { n, high, names };
};
test('the tourist office of 1960 is red over white, as high as the laser has it, without the door glass of today', () => {
  const [a, b, c] = ([0, 1, 2] as const).map((d) => look('portagem-tourism', tourismHouse, 1960, d));
  for (const q of [a, b, c]) assert.ok(Math.abs(q.high - 9.72) < 0.1, `${q.high}`);
  assert.ok(a.n > b.n && b.n > c.n && a.n < 3000, `${a.n} ${b.n} ${c.n}`); assert.ok(a.names.has('red') && a.names.has('white') && !a.names.has('pink') && !a.names.has('doorGreen'));
});
test('the long house of 1960 keeps the roof of the laser without its dormers, and its pale walls', () => {
  const [a, b, c] = ([0, 1, 2] as const).map((d) => look('navarro-yellow-house', navarroHouse, 1960, d));
  for (const q of [a, b, c]) assert.ok(q.high > 12.8 && q.high < 13.6, `${q.high}`);
  assert.ok(a.n > b.n && b.n > c.n && a.n < 6000, `${a.n} ${b.n} ${c.n}`); assert.ok(a.names.has('limePrimrose') && !a.names.has('yellow'));
});
test('the years before and after keep their own fronts', () => {
  for (const year of [1934, 2026]) { assert.ok(look('portagem-tourism', tourismHouse, year, 0).names.has(year === 1934 ? 'pink' : 'limeBlush') /* the paint of 2026 by the street views, ticket 1372 */); assert.ok(look('navarro-yellow-house', navarroHouse, year, 0).names.has(year === 1934 ? 'yellow' : 'limeFaint')); }
});
test('the pavement of the avenue lies under the floors, and 1934 keeps its quay', () => {
  const [X, Z] = PORTAGEM_BOX, P = 7.296808, at = (x: number, z: number, year = 1960) => { const u = (x - X) / P, v = (z - Z) / P, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, n = (p: number, q: number) => portagemGround(X + p * P, Z + q * P, 30, year); return a + b < 1 ? n(i, j) * (1 - a - b) + n(i + 1, j) * a + n(i, j + 1) * b : n(i + 1, j + 1) * (a + b - 1) + n(i, j + 1) * (1 - a) + n(i + 1, j) * (1 - b); };
  for (const [[a, b], [c, d], low, high] of [[[-297.7, 236.9], [-284, 249.2], 23.2, 24.4], [[-284, 249.2], [-260.3, 271.6], 22.4, 23.6], [[-258.9, 278.9], [-243.8, 293.5], 22, 22.8]] as const) {
    const l = Math.hypot(c - a, d - b); for (let t = 0; t <= 1; t += 0.1) for (const o of [0.5, 2, 4]) { const h = at(a + (c - a) * t - (d - b) / l * o, b + (d - b) * t + (c - a) / l * o); assert.ok(h > low && h < high, `${a} ${t} ${o}: ${h}`); }
  }
  assert.equal(portagemGround(-306, 288, 18.7, 1934), 18.7); // (by the walls of the garage the pavement of 1934 is set right too: tests/portagem1934.test.ts)
});
