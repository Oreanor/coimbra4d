// Baldi in 1669 has an open field between the bridge and the old convent of Santa Clara, with one low row by the river (dossiers/clara-1660/README.md, ticket 1333).
// A trial town is looked at with TOWNS=folder; the slices in public are looked at once they carry the plots left unbuilt here.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { inside, middle } from '../scripts/town/outlines.mjs';
import { footOf } from '../scripts/town/widths.mjs';
import { GATE, GATE_WALL, HOMES, spotOf, YARD_WALL } from '../lib/town/claraRow1660.ts';

type P = [number, number];
type Home = { seed: number; at: P; turn: number; w: number; d: number; outline?: P[] };
const data = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const open = (data('open-ground') as { id: string; from: number; to: number; outline: P[] }[]).find((g) => g.id === 'santa-clara-field-open')!;
const bearing = ([x, z]: readonly number[]) => Math.atan2(x + 1010, 945 - z) * 180 / Math.PI;

test('the row and the gate lie where Baldi has them, to half a degree', () => {
  const row = (i: number, u: 'u0' | 'u1') => bearing(spotOf(HOMES[i][u], 0));
  for (const [got, want] of [[row(0, 'u0'), 49.1], [row(0, 'u1'), 52.2], [row(1, 'u1'), 53.3], [row(2, 'u1'), 54.2], [bearing(GATE), 56.3], [bearing(GATE_WALL[0]), 55.6], [bearing(GATE_WALL[1]), 58.5]]) assert.ok(Math.abs(got - want) < 0.5, `${got} for ${want}`);
  const walls = data('walls') as { id: string; line: P[] }[]; assert.deepEqual(walls.find((w) => w.id === 'clara-gate-wall-1669')!.line, GATE_WALL); assert.deepEqual(walls.find((w) => w.id === 'clara-yard-wall-1669')!.line, YARD_WALL);
});

for (const year of [1570, 1660]) test(`about ${year} no house stands on the field, and a few by the convent do`, (t) => {
  const folder = process.env.TOWNS ?? new URL('../public', import.meta.url).pathname.replace(/^\/(?=[A-Za-z]:)/, ''), file = `${folder}/y${year}/town.json.gz`;
  if (!existsSync(file)) return t.skip('this year is not built');
  const town = JSON.parse(gunzipSync(readFileSync(file)).toString()) as { houses: Home[]; unlaid?: Home[]; monuments: { id: string }[] }, on = (h: Home) => inside(open.outline, ...(middle(footOf(h)) as P));
  if (!town.unlaid?.some(on)) return t.skip('this slice is older than the open field');
  assert.deepEqual(town.houses.filter(on).map((h) => h.seed), []);
  const left = town.houses.filter((h) => h.at[0] > -720 && h.at[0] < -600 && h.at[1] > 780 && h.at[1] < 920); assert.ok(left.length >= 2 && left.length < 12, `${left.length} by the convent`);
  assert.ok(!town.monuments.some((m) => m.id === 'rossio-inn'));
});
