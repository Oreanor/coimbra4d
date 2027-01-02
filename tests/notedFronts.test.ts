import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { seenOutlines } from '../scripts/town/seen.mjs';
import { isSame } from '../scripts/town/sameFronts.mjs';

type Front = { from?: number; today?: unknown; profile?: unknown; [key: string]: unknown };
type House = { seed: number; front?: Front };
const read = (id: string) => (JSON.parse(gunzipSync(readFileSync(`${process.env.SLICES ?? 'public'}/${id}/town.json.gz`)).toString()) as { houses: House[] }).houses;

test('a house measured again in 2026 keeps the bays and the wall noted before in 1873 and 1934', () => {
  const noted = (seenOutlines() as { m: [number, number]; built: number; front?: Front }[]).filter(o => o.front?.today)
    .map(({ m, built, front }) => { const { today: _, ...before } = front!; return [outlineSeed(m), before, built] as const; }).filter(([, before]) => Object.keys(before).length);
  assert.ok(noted.length > 20);
  for (const id of ['y1873', 'y1934']) {
    const houses = new Map(read(id).map(h => [h.seed, h]));
    const standing = noted.filter(([seed, { from = 0 }, built]) => houses.has(seed) && from <= Number(id.slice(1)) && built <= Number(id.slice(1)) && !isSame(seed, Number(id.slice(1)))); // (a house dated later since stands on the plot of another; one proved to have had its front of today is looked at in sameFrontsBuilt.test.ts)
    assert.ok(standing.length > 20, id);
    for (const [seed, before] of standing) assert.deepEqual(houses.get(seed)!.front, before, `${id} ${seed}`);
  }
  // the roof and the walls of 2026 are not taken for those of an earlier year
  for (const id of ['y1777', 'y1873', 'y1934']) for (const h of read(id)) assert.ok(!h.front?.from || h.front.from < 2026 || isSame(h.seed, Number(id.slice(1))), `${id} ${h.seed}`);
});
