import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import type { House, P } from '../lib/town/city.ts';

// A module of a house appoints its first wall (edge), and draws doors and balconies by the number of the wall. The build must begin the outline with that wall:
// otherwise all of them land on the next one (ticket 1327). SLICES=folder checks a build that is not published yet.
const root = process.env.SLICES ?? 'public', file = `${root}/today/town.json.gz`;
type Outline = { m: [number, number]; ring: P[]; edge?: number; front?: { from?: number } };
const appointed = (todayOutlines() as Outline[]).filter((o) => o.edge != null && o.front?.from === 2026);
// a build from before the correction says nothing about it
const fresh = existsSync(file) && (!!process.env.SLICES || statSync(file).mtimeMs > Date.parse('2027-01-01T20:45:00Z'));

test('every house begins with the wall that its module appointed', { skip: fresh ? false : 'the slice of 2026 is older than the correction' }, () => {
  const built = new Map((JSON.parse(gunzipSync(readFileSync(file)).toString()).houses as House[]).map((h) => [h.seed, h])), lost: string[] = [];
  let seen = 0;
  for (const o of appointed) {
    const h = built.get(outlineSeed(o.m)); if (!h?.outline) continue;
    const a = o.ring[o.edge!], b = o.ring[(o.edge! + 1) % o.ring.length], [p, q] = h.outline, l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], k = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const along = ([x, z]: P) => (x - a[0]) * t[0] + (z - a[1]) * t[1], off = ([x, z]: P) => Math.abs((x - a[0]) * t[1] - (z - a[1]) * t[0]);
    seen++;
    // the same line, the same way round, over the same piece: a neighbour may have cut it shorter
    const same = ((q[0] - p[0]) * t[0] + (q[1] - p[1]) * t[1]) / k > 0.99 && off(p) < 0.4 && off(q) < 0.4 && Math.min(along(q), l) - Math.max(along(p), 0) > Math.min(k, l) * 0.6;
    if (!same) lost.push(`${h.seed}: ${a} вместо ${p}`);
  }
  assert.ok(seen > 1000, `${seen}`);
  assert.deepEqual(lost, []);
});

test('among them are walls too narrow for a guess: cut corners and gateposts', () => {
  const narrow = appointed.filter((o) => { const a = o.ring[o.edge!], b = o.ring[(o.edge! + 1) % o.ring.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]) < 2; }).map((o) => outlineSeed(o.m));
  for (const seed of [2084052812, 458246479, 1992527311, 776342466, 317256434]) assert.ok(narrow.includes(seed), `${seed}`);
});
