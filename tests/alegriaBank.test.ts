// The slope by the river road south of the walls stood open but for one hut (dossiers/alegria-1295/README.md, ticket 1295).
// A trial town is looked at with TOWNS=folder; the slices in public are looked at once they carry the plots left unbuilt.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { inside, middle } from '../scripts/town/outlines.mjs';
import { footOf } from '../scripts/town/widths.mjs';

type P = [number, number];
type Home = { seed: number; at: P; turn: number; w: number; d: number; outline?: P[] };
const data = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const grounds = data('open-ground') as { id: string; from: number; to: number; outline: P[] }[], open = grounds.find((g) => g.id === 'alegria-bank-open')!;
const on = (h: Home) => inside(open.outline, ...(middle(footOf(h)) as P));
const HUT = 507752160, SOUTH = [1347555375, 1730942665];

test('the open ground has the years of the guessed quarters it lies in, and leaves out the hut and the farms to the south', () => {
  for (const q of data('quarters') as { id: string; from: number; to: number }[]) if (['casas-da-estrada-da-beira-1500', 'margem-do-rio-1500'].includes(q.id)) assert.deepEqual([q.from, q.to], [open.from, open.to], q.id);
  for (const [x, z] of [[46, 528], [145, 657], [139, 677]]) assert.ok(!inside(open.outline, x, z), `${x}, ${z}`);
  for (const [x, z] of [[92, 624], [105, 620], [14, 467], [33, 503], [11, 532], [69, 598], [3, 436]]) assert.ok(inside(open.outline, x, z), `${x}, ${z}`);
});

for (const year of [1500, 1570, 1660, 1777]) test(`about ${year} only the hut stands on the slope`, (t) => {
  const folder = process.env.TOWNS ?? new URL('../public', import.meta.url).pathname.replace(/^\/(?=[A-Za-z]:)/, ''), file = `${folder}/y${year}/town.json.gz`;
  if (!existsSync(file)) return t.skip('this year is not built');
  const town = JSON.parse(gunzipSync(readFileSync(file)).toString()) as { houses: Home[]; unlaid?: Home[] };
  if (!town.unlaid) return t.skip('this slice is older than the open ground');
  const seeds = new Set(town.houses.map((h) => h.seed));
  assert.deepEqual(town.houses.filter(on).map((h) => h.seed), []);
  assert.ok(town.unlaid.filter(on).length >= 10 && town.unlaid.every((h) => grounds.some((g) => inside(g.outline, ...(middle(footOf(h)) as P))) && !seeds.has(h.seed)), 'the plots left unbuilt go with the slice');
  for (const s of [HUT, ...SOUTH]) assert.ok(seeds.has(s), `${s} stays`);
});
