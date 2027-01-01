import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { P, Street } from '../lib/town/city.ts';
import { stands } from '../lib/town/city.ts';
import { sown, type Green } from '../lib/town/greens.ts';
import { inRing } from '../src/geometry/planar.ts';
import { photographed } from '../lib/town/crowns.ts';
import { SPECIES } from '../lib/species.ts';
import { fileCoordinate, plantClearance } from '../scripts/town/plantClearance.mjs';

// The trees of today's streets: sites/coimbra-timeline/dossiers/era-details-2026.md, ticket 1308
const read = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url)), greens = JSON.parse(String(read('data/greens.json'))) as Green[], list = JSON.parse(String(read('data/streets.json'))), streets = ((Array.isArray(list) ? list : Object.values(list)[0]) as Street[]).filter((s) => stands(s, 2026));
const own = greens.filter((g) => g.id.startsWith('street-tree-')), planted = (year: number) => sown(greens, streets, year, 5000).filter((p) => p.green.onSquare), far = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);

test('the trees on the map stand in the streets of 2026 and in no older town', () => {
  assert.ok(own.length > 40); const all = own.flatMap((g) => g.at!); assert.ok(all.length > 230, String(all.length));
  assert.ok(own.every((g) => g.onSquare && g.trust === 'known' && /OpenStreetMap/.test(g.source) && /DGT/.test(g.source)));
  for (const year of [1934, 1960]) assert.equal(planted(year).filter((p) => own.includes(p.green)).length, 0); assert.equal(planted(2026).filter((p) => own.includes(p.green)).length, all.length);
  for (const [i, a] of all.entries()) for (const b of all.slice(i + 1)) assert.ok(far(a, b) > 1.9, `${a} ${b}`);
});
test('the avenue by the river has its row of young trees, one every ten metres or so', () => {
  const row = own.filter((g) => /-navarro-\d/.test(g.id)).flatMap((g) => g.at!).sort((a, b) => a[0] - b[0]); assert.ok(row.length >= 30);
  const gaps = row.slice(1).map((p, i) => far(p, row[i])).sort((a, b) => a - b); assert.ok(gaps[gaps.length >> 1] > 7 && gaps[gaps.length >> 1] < 14, String(gaps[gaps.length >> 1]));
  assert.ok(own.filter((g) => /-navarro-\d/.test(g.id)).every((g) => { const s = SPECIES.find((k) => k.id === g.species[0][0])!; return s.height * g.size! < 9; }));
});
test('no stem of them stands on a roadway, in a wall or in a great building', () => {
  const town = JSON.parse(String(gunzipSync(read('public/today/town.json.gz')))), blocked = plantClearance({ ...town, streets }, 2026), bad = planted(2026).filter((p) => own.includes(p.green) || /^(court-sao-pedro|comercio-row|braga-walk)/.test(p.green.id)).map((p) => [p.green.id, p.x, p.y, blocked(fileCoordinate(p.x, 7), fileCoordinate(p.y, 7))]).filter((b) => b[3]);
  assert.deepEqual(bad, []);
});
test('a crown off the air photograph is not planted beside the same tree of the map', () => {
  const crowns = (f: string) => JSON.parse(String(gunzipSync(read(`data/${f}.json.gz`)))) as { reach: number; at: number[] }, near = crowns('crowns'), all = own.flatMap((g) => g.at!), trees = photographed({ reach: near.reach, at: near.at.concat(crowns('crowns-wing').at) }, greens, streets, 2026, 5000).trees;
  assert.ok(trees.length > 20000); assert.ok(trees.every((t) => all.every((p) => far(p, [t.x, t.y]) >= 3)));
});
test('the walk of the river park has its two rows of planes and no tree before the wall', () => {
  const rows = greens.find((g) => g.id === 'braga-walk-planes-2018')!, ring = greens.find((g) => g.id === 'braga-walk-counted')!.ring!, crowns = JSON.parse(String(gunzipSync(read('data/crowns.json.gz')))) as { reach: number; at: number[] };
  assert.equal(rows.at!.length, 87); assert.ok(rows.at!.every((p) => inRing(...p, ring)), 'a tree outside the counted ground');
  assert.equal(planted(2026).filter((p) => p.green === rows).length, 87); assert.equal(planted(1960).filter((p) => p.green === rows).length, 0);
  // (the counted ground goes by squares of 3 m: at its very edge a crown may stay)
  const left = photographed(crowns, greens, streets, 2026, 5000).trees, strip: P[] = [rows.at![0], rows.at![40], [-132.6, 640.3], [-267.4, 389.7]];
  assert.ok(left.filter((t) => inRing(t.x, t.y, ring)).length < 4); assert.equal(left.filter((t) => inRing(t.x, t.y, strip)).length, 0); assert.ok(left.every((t) => rows.at!.every((p) => far(p, [t.x, t.y]) >= 2.5)));
  assert.ok(photographed(crowns, greens.filter((g) => !g.counted), streets, 2026, 5000).trees.filter((t) => inRing(t.x, t.y, ring)).length > 60);
});
