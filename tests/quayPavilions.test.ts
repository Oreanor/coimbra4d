import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

// The cabin of the car park and the pavilion by the bridge: sites/coimbra-timeline/dossiers/year-1960/navarro-pavilions.md, tickets 1173 and 1291.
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
    assert.ok(Math.abs(round.box[4] - 2.5) < 0.02 && round.box[3] <= 4.01 && Math.abs(round.box[2] + 5.58) < 0.1, `pavilion ${d}: ${round.box}`);
    for (const k of [cabin, round]) { assert.ok(k.box[1] < -0.05, 'the kerb does not reach the ground'); assert.ok(k.n < [1000, 400, 120][d], `${d}: ${k.n} triangles`); }
  }
});
test('the posts of the tram, the trees and the cabin keep clear of one another', () => {
  const [x, z] = own[0].at, greens = JSON.parse(readFileSync(new URL('../data/greens.json', import.meta.url), 'utf8')) as { id: string; at?: [number, number][]; from?: number; to?: number }[];
  for (const g of greens) if (g.at && (g.from ?? 0) <= 1960 && 1960 < (g.to ?? 9999)) for (const [a, b] of g.at) assert.ok(Math.hypot(a - x, b - z) > 2.4, `${g.id} stands in the cabin`);
});
test('the pavilion stands on the cards where it was measured, and no lamp or tree grows through it', () => {
  // the near corner of its walls, and the two ends of its slab, in the town's metres
  const it = own[1], a = it.turn! * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), to = (x: number, z: number) => [it.at[0] + oz * x + ox * z, it.at[1] - ox * x + oz * z];
  for (const [x, z, u, v] of [[-2.525, 0, -379.75, 209.97], [-2.93, 0.2, -379.71, 209.52], [0, -5.55, -376.5, 215.1]]) { const p = to(x, z); assert.ok(Math.hypot(p[0] - u, p[1] - v) < 0.3, `${p} for ${u}, ${v}`); }
  const greens = JSON.parse(readFileSync(new URL('../data/greens.json', import.meta.url), 'utf8')) as { id: string; at?: [number, number][]; from?: number; to?: number }[];
  for (const g of greens) if (g.at && (g.from ?? 0) <= 1960 && 1960 < (g.to ?? 9999)) for (const [x, z] of g.at) { const e = x - it.at[0], f = z - it.at[1], along = e * oz - f * ox, out = e * ox + f * oz; assert.ok(Math.abs(along) > 2.9 || out > 0.4 || out < -5.8, `${g.id} stands in the pavilion: ${along}, ${out}`); }
});
