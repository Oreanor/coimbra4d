import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { groundFrom, MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { FORNO } from '../lib/town/monuments/fornoDaCal.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

const rows = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter((m) => m.kind === 'limeKiln');
const inYear = (year: number) => rows.filter((m) => m.from <= year && year < (m.to ?? Infinity));

test('one kiln in every year from 1286 to the house of about 1930, a guess before it was rebuilt', () => {
  for (const year of [1395, 1500, 1570]) assert.deepEqual(inYear(year).map((m) => m.trust), ['guess'], String(year));
  for (const year of [1660, 1777, 1873]) assert.deepEqual(inYear(year).map((m) => m.trust), ['restored'], String(year));
  for (const year of [1185, 1934, 2026]) assert.equal(inYear(year).length, 0, String(year));
  for (const m of rows) { assert.deepEqual(m.at, FORNO.at); assert.equal(m.turn, FORNO.turn); assert.equal(m.floor, FORNO.floor); assert.deepEqual(m.size, FORNO.size); }
});

test('a dome with an open eye stands over the heap on every level', () => {
  for (const detail of [0, 1, 2] as Detail[]) {
    const kit = new MeshKit(); MONUMENTS.limeKiln(kit, rows[0], groundFrom(FORNO.at as unknown as [number, number], FORNO.turn, FORNO.floor, () => FORNO.floor + 0.5), detail, 1570);
    const parts = kit.finish(), top = (name: string) => { const p = parts.get(name)!.getAttribute('position'); let y = -Infinity; for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); return y; };
    for (const [name, g] of parts) { assert.ok(PALETTE[name], name); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); }
    assert.ok(top('stoneOld') > top('earth') + 1); assert.ok(top('dark') < top('stoneOld') - 0.4);
  }
});
