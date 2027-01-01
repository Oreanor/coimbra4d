import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

// The cabin of the car park and the round building by the bridge: sites/coimbra-timeline/dossiers/year-1960/navarro-pavilions.md, ticket 1173.
const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[], own = ['quay-cabin-1955', 'quay-round-1955'].map((id) => all.find((m) => m.id === id)!);
function drawn(it: Monument, detail: Detail) {
  const kit = new MeshKit(), box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; let n = 0;
  MONUMENTS[it.kind](kit, it, () => -0.05, detail, 1960);
  for (const [name, a] of kit.parts) { assert.ok(PALETTE[name], `${name} is not in the palette`); n += a.length / 18; for (let i = 0; i < a.length; i++) { assert.ok(Number.isFinite(a[i])); const c = i % 6; if (c < 3) { box[c] = Math.min(box[c], a[i]); box[c + 3] = Math.max(box[c + 3], a[i]); } } }
  return { box, n };
}

test('both stand in 1960 and in no other year of the line', () => {
  for (const m of own) for (const y of [1934, 1960, 2026]) assert.equal(m.from! <= y && y < m.to!, y === 1960);
});
test('they keep the sizes of the card and the plan, near and far', () => {
  for (const d of [0, 1, 2] as const) {
    const cabin = drawn(own[0], d), round = drawn(own[1], d);
    assert.ok(Math.abs(cabin.box[4] - 2.41) < 0.02 && cabin.box[3] <= 1.76 && cabin.box[2] >= -3.01 && cabin.box[5] < 2.6, `cabin ${d}: ${cabin.box}`);
    assert.ok(Math.abs(round.box[4] - 3.26) < 0.02 && round.box[3] <= 3.51 && Math.abs(round.box[2] + round.box[5] + 4.9) < 0.1, `round ${d}: ${round.box}`);
    for (const k of [cabin, round]) { assert.ok(k.box[1] < -0.05, 'the kerb does not reach the ground'); assert.ok(k.n < [1000, 400, 120][d], `${d}: ${k.n} triangles`); }
  }
});
test('the posts of the tram, the trees and the cabin keep clear of one another', () => {
  const [x, z] = own[0].at, greens = JSON.parse(readFileSync(new URL('../data/greens.json', import.meta.url), 'utf8')) as { id: string; at?: [number, number][]; from?: number; to?: number }[];
  for (const g of greens) if (g.at && (g.from ?? 0) <= 1960 && 1960 < (g.to ?? 9999)) for (const [a, b] of g.at) assert.ok(Math.hypot(a - x, b - z) > 2.4, `${g.id} stands in the cabin`);
});
