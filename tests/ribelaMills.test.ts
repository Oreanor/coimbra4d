import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { groundFrom, MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { bedAt, MILLS, RIBELA_MILLS } from '../lib/town/monuments/ribelaMills.ts';
import { PALETTE } from '../lib/town/palette.ts';

const row = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter((m) => m.kind === 'ribelaMills');
// the bank of the brook: it falls down the valley and towards the water
const land = (x: number, z: number) => 57.3 + 0.075 * x - 0.22 * z;
const a = RIBELA_MILLS.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a);
const model = (detail: Detail) => { const kit = new MeshKit(); MONUMENTS.ribelaMills(kit, row[0], groundFrom(row[0].at, row[0].turn, row[0].floor!, (x, z) => { const dx = x - RIBELA_MILLS.at[0], dz = z - RIBELA_MILLS.at[1]; return land(oz * dx - ox * dz, ox * dx + oz * dz); }), detail, 1570); return kit.finish(); };

test('the mills stand in 1570 and 1660 as a guess, and are gone by 1777', () => {
  assert.equal(row.length, 1); assert.equal(row[0].trust, 'guess');
  for (const year of [1540, 1777]) assert.ok(!(row[0].from <= year && year < (row[0].to ?? Infinity)), String(year));
  for (const year of [1570, 1660]) assert.ok(row[0].from <= year && year < row[0].to!, String(year));
  assert.deepEqual(row[0].at, RIBELA_MILLS.at); assert.equal(row[0].turn, RIBELA_MILLS.turn); assert.equal(row[0].floor, RIBELA_MILLS.floor);
});

test('the water runs down to three wheels, each wheel under the channel and clear of the ground', () => {
  assert.equal(MILLS.length, 3);
  for (const [i, [x, r]] of MILLS.entries()) {
    if (i) assert.ok(bedAt(x) < bedAt(MILLS[i - 1][0]) && r > MILLS[i - 1][1]);
    const foot = bedAt(x) - 0.12 - 2 * r; assert.ok(RIBELA_MILLS.floor + foot > 54.5 + 0.045 * (x + 32), `${x}: ${foot}`);
  }
});

test('every level has water, wheels and tiles in known paints', () => {
  let last = Infinity;
  for (const detail of [0, 1, 2] as const) {
    const parts = model(detail); let count = 0;
    for (const name of ['water', 'timberWorn', 'tile', 'rubbleGrey']) assert.ok(parts.has(name), name);
    for (const [name, g] of parts) { assert.ok(PALETTE[name], name); const p = g.getAttribute('position'); count += p.count; for (let i = 0; i < p.count; i++) assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); }
    assert.ok(count < last); last = count;
  }
});
