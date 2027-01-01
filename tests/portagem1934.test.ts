import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument, P } from '../lib/town/city.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { BOOTH, HILL, HOUSE, KIOSK, TIP, wedgeCuts } from '../lib/town/monuments/portagem1934.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { portagemGround } from '../scripts/town/portagemGround.mjs';

// The garage and the garden with the kiosk at the corner of the Largo da Portagem before 1955: sites/coimbra-timeline/dossiers/1934/portagem-corner-1329.md.
const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[];
const of = (id: string) => all.find((m) => m.id === id)!, stands = (id: string, year: number) => of(id).from <= year && year < (of(id).to ?? 9999);
const look = (id: string, year: number, detail: Detail) => {
  const it = of(id), kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => 0, detail, year); let n = 0, high = -Infinity; const names = new Set<string>(), box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [name, g] of kit.finish()) {
    assert.ok(name in PALETTE, name); names.add(name); const p = g.getAttribute('position'); n += p.count / 3;
    for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; assert.ok(Number.isFinite(x + y + z)); high = Math.max(high, y); box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], z); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], z); }
  }
  return { n, high, names, box };
};

test('the garden with the kiosk gives way to the tourist office in 1955', () => {
  for (const [year, garden] of [[1864, false], [1934, true], [1954, true], [1955, false], [1960, false], [2026, false]] as const) {
    assert.equal(stands('portagem-wedge-1934', year), garden, String(year)); assert.equal(stands('portagem-tourism', year), year >= 1955, String(year));
  }
  assert.ok(stands('navarro-yellow-house', 1934) && !stands('navarro-yellow-house', 1864));
});
test('the garage of 1934 has its round attic over the parapet and keeps to its outline', () => {
  for (const detail of [0, 1, 2] as const) {
    const g = look('navarro-yellow-house', 1934, detail), it = of('navarro-yellow-house'), xs = it.outline!.map((p) => p[0] - it.at[0]), zs = it.outline!.map((p) => p[1] - it.at[1]);
    assert.ok(g.high > 14.6 && g.high < 15.4, String(g.high)); assert.ok(g.names.has('yellow') && g.names.has('white') && g.names.has('tile'));
    for (const [v, w] of [[Math.min(...xs), g.box[0]], [Math.min(...zs), g.box[1]], [Math.max(...xs), g.box[2]], [Math.max(...zs), g.box[3]]]) assert.ok(Math.abs(v - w) < 0.75, `${v} ${w}`);
  }
  const [a, b, c] = ([0, 1, 2] as const).map((d) => look('navarro-yellow-house', 1934, d).n); assert.ok(a > b && b > c && a < 4000, `${a} ${b} ${c}`);
  for (const year of [1960, 2026]) assert.ok(!look('navarro-yellow-house', year, 0).names.has('yellow'), String(year));
});
test('the kiosk stands in the garden clear of the wall and the garage, the booth on the street above', () => {
  const side = (p: P, a: P, b: P) => ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (const p of KIOSK) { assert.ok(side(p, TIP, HILL) > 0.2, `${p}`); assert.ok(side(p, HILL, HOUSE) > 0.2, `${p}`); }
  assert.ok(side(BOOTH, TIP, HILL) < -1.1);
  const [a, b, c] = ([0, 1, 2] as const).map((d) => look('portagem-wedge-1934', 1934, d)); assert.ok(a.n > b.n && b.n > c.n && a.n < 2500, `${a.n} ${b.n} ${c.n}`);
});
test('the hill is left out over the garden only, and only before 1955', () => {
  const mid = (KIOSK[0][0] + KIOSK[2][0]) / 2, along = (KIOSK[0][1] + KIOSK[2][1]) / 2;
  for (const cut of wedgeCuts) { assert.ok(inCut(cut, mid, along, 26, 1934)); assert.ok(!inCut(cut, mid, along, 22.9, 1934)); for (const year of [1880, 1960, 2026]) assert.ok(!inCut(cut, mid, along, 26, year)); assert.ok(!inCut(cut, BOOTH[0], BOOTH[1], 26, 1934)); }
});
test('the pavement of 1934 lies under the gates of the garage', () => {
  const X = -350.101, Z = 149.826, P = 7.296808, at = (row: number, place: number, h: number) => portagemGround(X + place * P, Z + row * P, h, 1934);
  for (const [row, place] of [[13, 9], [14, 10], [14, 11], [15, 11], [15, 12], [16, 13]]) assert.ok(at(row, place, 30) < 24, `${row} ${place}`);
  assert.equal(at(19, 6, 18.7), 18.7, 'the quay');
});
