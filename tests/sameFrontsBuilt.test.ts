import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { House, Town } from '../lib/town/city.ts';

// The fronts of data/same-fronts.json must reach the town itself: a house whose plot was laid out anew lost its front on the way once (ticket 1201, scripts/town/plots.mjs).
// It is looked at on the built slice of 1960; TOWN_1960 names another build of it.
const rows = new URL('../data/same-fronts.json', import.meta.url), file = process.env.TOWN_1960 ?? new URL('../public/y1960/town.json.gz', import.meta.url);
const old = !existsSync(file) ? 'the slice of 1960 is not built' : statSync(file).mtimeMs < statSync(rows).mtimeMs && !process.env.TOWN_1960 ? 'the slice of 1960 is older than the list' : false;
const read = (f: string | URL) => JSON.parse(gunzipSync(readFileSync(f)).toString()) as Town;

test('every house of the list has its front of today in the built slice', { skip: old }, () => {
  const then = new Map(read(file).houses.map((h) => [h.seed, h])), now = new Map(read(new URL('../public/today/town.json.gz', import.meta.url)).houses.map((h) => [h.seed, h]));
  const lost: string[] = []; let seen = 0;
  for (const r of JSON.parse(readFileSync(rows, 'utf8')) as { no: number; seed: number; since: number }[]) {
    const h: House | undefined = then.get(r.seed), is = now.get(r.seed); if (r.since > 1960 || !h || !is) { if (!h) lost.push(`${r.no} is not in the slice`); continue; }
    if (h.outline?.length !== is.outline?.length) continue; // on a plot of other corners the front of today has no place
    seen++; if (h.drawnAs !== 2026 || (is.front && !h.front)) lost.push(`${r.no} has lost its front`);
  }
  assert.ok(seen > 80, `${seen}`); assert.deepEqual(lost, []);
});
