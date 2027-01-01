import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundFrom } from '../lib/town/build.ts';
import { cutsOf } from '../lib/looks/groundCuts.ts';
import type { Ground, Monument, P } from '../lib/town/city.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { BLOCK, DOWNSTREAM, LATER, LENGTH, LIGHTS, SLAB, UPSTREAM, WALK, bridgeHeadCuts, spot, squareLand } from '../lib/town/monuments/santaClaraHeads.ts';
import { santaClaraPiers } from '../lib/town/ways.ts';

// Both ends of the bridge of Santa Clara of 1954, ticket 1202; dossier: sites/coimbra-timeline/dossiers/year-1960/santa-clara-bridge.md
const all = JSON.parse(readFileSync('data/monuments.json', 'utf8')) as Monument[], item = (id: string) => all.find((m) => m.id === id)!;
const HEADS = ['santa-clara-bridge-town', 'santa-clara-bridge-west'], land: Ground = (x, z) => 24.5 + 0.004 * (x + 354) - 0.006 * (z - 265);
const built = (id: string, year: number, detail: 0 | 1 | 2) => { const it = item(id), kit = new MeshKit(); MONUMENTS[it.kind](kit, it, groundFrom(it.at, it.turn, it.floor ?? 0, land), detail, year); return { it, parts: kit.finish() }; };
const points = (id: string, year: number, detail: 0 | 1 | 2) => { const { it, parts } = built(id, year, detail), out: { matter: string; at: P; up: number }[] = []; for (const [matter, g] of parts) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) out.push({ matter: String(matter), at: [p.getX(i) + it.at[0], p.getZ(i) + it.at[1]], up: p.getY(i) + (it.floor ?? 0) }); } return out; };

test('five spans of 35, 40, 40, 40 and 35 metres, whatever the line of the bridge is over', () => {
  const piers = santaClaraPiers(190.5), spans = piers.slice(1).map((s, i) => s - piers[i]); assert.equal(piers.length, 6);
  for (const [i, far] of [35, 40, 40, 40, 35].entries()) assert.ok(Math.abs(spans[i] - far) < 0.6, `${i}: ${spans[i]}`);
});
test('a slab stands at each corner, clear of the roadway and as high as on the postcard', () => {
  for (const [i, id] of HEADS.entries()) for (const k of [-1, 1]) {
    const middle = spot(SLAB.at[i], k * (SLAB.inner + SLAB.outer) / 2), near = points(id, 1960, 0).filter((p) => p.matter.startsWith('stoneAncaOld') && Math.hypot(p.at[0] - middle[0], p.at[1] - middle[1]) < 1.2);
    assert.ok(near.length, `${id}, side ${k}`); assert.ok(Math.abs(Math.max(...near.map((p) => p.up)) - WALK - SLAB.high) < 0.01);
  }
  assert.ok(SLAB.inner > 8.2, 'it stands outside the pavement');
});
test('the parapets swing out from the slabs; the one up the river ends in a block until the quay was laid out anew', () => {
  for (const line of [UPSTREAM, DOWNSTREAM]) { assert.ok(Math.abs(line[0][0] - SLAB.at[0]) < 0.4); for (let i = 1; i < line.length; i++) assert.ok(Math.abs(line[i][1]) > Math.abs(line[i - 1][1]), 'it does not turn back'); }
  const end = spot(...BLOCK), far = spot(...LATER.at(-1)!), white = (year: number, matter: string, p: P) => points('santa-clara-bridge-town', year, 0).some((q) => q.matter.startsWith(matter) && Math.hypot(q.at[0] - p[0], q.at[1] - p[1]) < 1);
  assert.ok(white(1960, 'white', end)); assert.ok(!white(1960, 'white', far)); assert.ok(white(2026, 'limeSand', far));
});
test('before the old river wall the land of the survey is left out, and only in the years of the old quay', () => {
  const before = spot(3, 30);
  assert.ok(bridgeHeadCuts.some((c) => inCut(c, ...before, 20, 1960)));
  for (const year of [1934, 2026]) assert.ok(!cutsOf(year).some((c) => bridgeHeadCuts.includes(c)), String(year));
  assert.ok(!cutsOf(1960).filter((c) => bridgeHeadCuts.includes(c)).some((c) => inCut(c, ...spot(-16, 20), 25, 1960)), 'the roadway stays');
});
test('both ends are drawn at every distance within their budget, without a hole in the numbers', () => {
  for (const id of HEADS) for (const year of [1960, 2026]) for (const [detail, most] of [[0, 2600], [1, 1500], [2, 700]] as const) {
    let n = 0; for (const [, g] of built(id, year, detail).parts) { const p = g.getAttribute('position'); n += p.count / 3; for (let i = 0; i < p.count; i++) assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); }
    assert.ok(n > 0 && n < most, `${id} ${year}: ${n} triangles at ${detail}`);
  }
});
test('the bridge has the same lamps at both ends and over every pier', () => {
  assert.equal(LIGHTS.length, 12); for (const [x, z, up] of LIGHTS) { const s = (x + 354.2) * -0.57674 + (z - 265.2) * 0.81692; assert.ok(s > -3 && s < LENGTH + 9 && up > WALK + 8); }
  assert.equal(item('santa-clara-bridge-town').from, 1954); assert.equal(item('santa-clara-bridge-west').from, 1954);
});
test('where the land the app draws sinks by the bank, the square keeps the height of the survey', () => {
  const sunk: Ground = () => 23, flat: Ground = () => 24.8, far: Ground = () => 0, at = (g: Ground, s: number, u: number) => squareLand(g)(...spot(s, u));
  assert.ok(Math.abs(at(sunk, -10, 0) - 24.5) < 0.01); assert.ok(Math.abs(at(sunk, -10, 20) - 24.05) < 0.01);
  for (const s of [-30, -19, 1]) assert.equal(at(sunk, s, 0), 23, `${s} m along: as the land`);
  assert.equal(at(sunk, -10, 70), 23); assert.equal(at(flat, -10, 0), 24.8, 'higher land is left as it is'); assert.equal(at(far, -10, 0), 0, 'and so is a land that lies elsewhere');
  for (let s = -19; s < -10; s += 0.25) assert.ok(Math.abs(at(sunk, s + 0.25, 10) - at(sunk, s, 10)) < 0.1, 'without a step');
  assert.equal(squareLand(sunk), squareLand(sunk), 'one and the same for all that lies on it');
});
