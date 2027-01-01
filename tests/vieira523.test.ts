import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { vieira523House, vieira523Seeds } from '../lib/town/vieira523.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;
/** The same house without the boxes and flues that stand on the roof of a part. */
const bare = (h: House): House => h.lidar?.parts ? { ...h, lidar: { ...h.lidar, parts: h.lidar.parts.map(p => ({ ...p, caps: undefined })) } } : h;
const top = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, bare(vieira523House(of(seed))), 2026, 0); let y = -Infinity; for (const g of slopesOf(kit)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); } return y; };

test('every front of the round finds its house', () => { for (const seed of vieira523Seeds) assert.ok(of(seed), `${seed}`); });

// Openings of the street wall by storey, ground floor first, as counted on the views of June and September 2026.
const street: Record<number, number[]> = { 1924876415: [4, 4, 4], 1072135627: [4, 4], 187560083: [3, 3, 3, 3], 146370233: [7, 6, 6, 6, 6], 1321040820: [10, 6], 316977767: [5, 5, 5, 5, 5],
  90809842: [4, 3, 3, 3, 3], 463345705: [3, 3], 312661272: [3, 2, 2], 1410060412: [3, 2, 2, 2], 1573027259: [7, 7, 7, 7], 862755163: [3], 1398894023: [5, 8, 8], 576823913: [3, 3, 3, 3], 1941768532: [2, 2, 2, 1], 1375834858: [3, 2, 2] };
test('the fronts of Rua Padre António Vieira keep their bays', () => {
  for (const [seed, rows] of Object.entries(street)) assert.deepEqual(openings(new MeshKit(), of(+seed), 2026)[0].floors.map(r => r.length), rows, seed);
});
// Highest point of the roof in the laser of 2024, before chimneys. (The school of 1907 has its own in school1131.test.ts.)
test('the roofs stand as high as the laser gives', () => {
  for (const [seed, ridge] of [[1072135627, 75.9], [862755163, 93.2], [1861405533, 63.3], [1052284617, 70.6], [1156269683, 108.4], [312661272, 90.9], [477790803, 75.75], [1871622998, 61.5], [1892903992, 90.4], [2114745334, 89.8], [576823913, 67.5], [1941768532, 71.5], [1758904567, 110.1]])
    assert.ok(Math.abs(top(seed) - ridge) < .6, `${seed}: ${top(seed).toFixed(2)} for ${ridge}`);
});
test('a front that stands back keeps inside its plot, and another era keeps the map', () => {
  const h = of(90809842), own = vieira523House(h), depth = (r: readonly (readonly number[])[]) => Math.hypot(r[3][0] - r[0][0], r[3][1] - r[0][1]);
  assert.ok(Math.abs(depth(h.outline!) - depth(own.outline!) - 1.6) < .1);
  assert.equal(h.outline!.length, own.outline!.length);
});
