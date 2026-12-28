import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import type { Street, Town } from '../lib/town/city.ts';
import { readOutlines } from '../scripts/town/outlines.mjs';

// What the coloured plan of 1932-34 shows in Santa Clara (sites/coimbra-timeline/data-in/plan-santa-clara-1934.json) is drawn in 1934. Two things once kept 31 of its houses out of the
// town, though the data had them: they lay between the quarters, where nothing was set, or a street was drawn through their row.
type P = readonly [number, number];
const read = (path: string) => readFileSync(new URL(path, import.meta.url)), outlines = readOutlines();
const shown = (JSON.parse(read('../sites/coimbra-timeline/data-in/plan-santa-clara-1934.json').toString()).houses as [number, number][]).filter(([, share]) => share >= 0.5).map(([n]) => outlines[n]);
const inside = (r: readonly P[], [x, z]: P) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };

test('no street of 1934 runs through a house of the plan', () => {
  const bad = new Set<string>();
  for (const s of (JSON.parse(read('../data/streets.json').toString()) as Street[]).filter((s) => s.from <= 1934 && (s.to ?? 9999) > 1934 && s.kind !== 'square' && s.kind !== 'bridge')) s.line.slice(1).forEach((q, i) => {
    const p = s.line[i], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]));
    for (let k = 0; k <= n; k++) { const at: P = [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]; for (const h of shown) if (h.size < 1000 && Math.hypot(h.m[0] - at[0], h.m[1] - at[1]) < 60 && inside(h.ring, at)) bad.add(`${s.id} through the house at ${h.m.map(Math.round)}`); }
  });
  assert.deepEqual([...bad], []);
});

const file = `${process.env.PUB ?? fileURLToPath(new URL('../public', import.meta.url))}/y1934/town.json.gz`;
test('the houses of the plan stand in the town of 1934', { skip: !existsSync(file) }, () => {
  const { houses, monuments } = JSON.parse(gunzipSync(readFileSync(file)).toString()) as Town, rings = houses.filter((h) => h.outline).map((h) => h.outline as P[]);
  const boxes = monuments.map(({ at, turn, size: [w, d] }) => { const a = turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), p = (u: number, v: number): P => [at[0] + oz * u - ox * v, at[1] - ox * u - oz * v]; return [p(-w / 2, 0), p(w / 2, 0), p(w / 2, d), p(-w / 2, d)]; });
  // (by points two metres apart: some have a yard in their middle)
  const all = [...rings, ...boxes], gone = shown.filter((h) => {
    const xs = h.ring.map((p) => p[0]), zs = h.ring.map((p) => p[1]), near = all.filter((r) => r.some((p) => Math.hypot(p[0] - h.m[0], p[1] - h.m[1]) < 150)); let n = 0, on = 0;
    for (let x = Math.min(...xs) + 0.5; x < Math.max(...xs); x += 2) for (let z = Math.min(...zs) + 0.5; z < Math.max(...zs); z += 2) if (inside(h.ring, [x, z])) { n++; if (near.some((r) => inside(r, [x, z]))) on++; }
    return n > 0 && on < n * 0.5;
  }).map((h) => h.m.map(Math.round).join());
  assert.deepEqual(gone, [], `${gone.length} of ${shown.length}; is the town of 1934 built after the last change of data/ and scripts/town?`);
});
