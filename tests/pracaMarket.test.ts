import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { PRACA_KINDS } from '../lib/town/monuments/pracaMarket.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { marketHouses, praca, priorMarketRow, register } from '../scripts/town/calcada.mjs';
import type { Monument } from '../lib/town/city.ts';

type P = readonly number[];
const all = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter((m) => m.site === 'casa-dos-vinte-e-quatro');
const inside = (o: readonly P[], x: number, z: number) => o.reduce((odd, [a, b], i) => { const [c, d] = o[(i + 1) % o.length]; return b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a ? !odd : odd; }, false);

test('stalls from 1398, the hall from 1511 to the fire of 1810', () => {
  assert.deepEqual([1395, 1500, 1570, 1660, 1777, 1873].map((y) => all.filter((m) => m.from <= y && y < (m.to ?? 9999)).map((m) => m.id)), [[], ['acougues-1398'], ['casa-dos-vinte-e-quatro'], ['casa-dos-vinte-e-quatro'], ['casa-dos-vinte-e-quatro-1700'], []]);
});
test('every form is sound and keeps to its plot', () => {
  for (const m of all) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), [w, d] = m.size; let top = 0; PRACA_KINDS[m.kind](kit, m, () => -1, detail, m.from);
    for (const [key, g] of kit.finish()) { assert.ok(PALETTE[key], key); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { top = Math.max(top, p.getY(i)); assert.ok(Math.abs(p.getX(i)) < w / 2 + 0.6 && p.getZ(i) > -d - 0.6 && p.getZ(i) < 0.6, `${m.id} ${key} ${p.getX(i)} ${p.getZ(i)}`); } }
    assert.ok(Math.abs(top - m.size[2]) < 1, `${m.id} ${top}`);
  }
});
test('the upper floors stay where they were while the square rises', () => {
  const [a, b] = all.filter((m) => m.kind === 'tabeliaesHall'), rise = b.floor! - a.floor!; assert.ok(Math.abs(rise - Number(b.look!.sunk)) < 0.01);
});
test('the four houses of 1532 stand behind the hall and not in it, and leave with it', () => {
  const hall = all[1].outline!, ground = () => 25, old = praca.before1570;
  for (const lot of praca.lots) { for (const [x, z] of lot.outline) assert.ok(!inside(hall, x, z)); for (const [x, z] of hall) assert.ok(!inside(lot.outline, x, z)); }
  const row = new Set(register.before1570.map((h: { seed: number }) => h.seed)); // (the houses beside them on the Calçada in the same register, 1570 only, go back to their plots too)
  const seeds = (year: number) => (marketHouses(old, year, ground) as { seed: number }[]).map((h) => h.seed);
  assert.deepEqual(seeds(1777), praca.lots.map((l: { seed: number }) => l.seed)); assert.deepEqual(seeds(1873), old.map((h: { seed: number }) => h.seed));
  // the row of 1500 is still worked out from the plots before the hall
  const back = priorMarketRow({ year: 1570, houses: marketHouses(old, 1570, ground) }) as { houses: { seed: number }[] }; assert.deepEqual(back.houses.map((h) => h.seed).filter((seed) => !row.has(seed)), old.map((h: { seed: number }) => h.seed));
});
