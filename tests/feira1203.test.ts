import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { House, P } from '../lib/town/city.ts';
import { feira1203Seeds, feira1934Plot } from '../lib/town/feira1203.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { FEIRA_YEARS, feiraGround } from '../scripts/town/feiraGround.mjs';
import { middle } from '../scripts/town/outlines.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// The north-east corner of Largo da Feira in 1934 against three photographs, their cameras worked out in ticket 1203.
type Gone = { id: string; from: number; to: number; yard?: boolean; floors: number; kind: House['kind']; outline: P[] };
const gone = (JSON.parse(readFileSync('data/gone-houses.json', 'utf8')) as Gone[]).filter((g) => /^feira-[lm]-/.test(g.id) && !g.yard);
/** A house of the list as scripts/town/plots.mjs puts it on the ground. */
const stand = ({ floors, kind, outline }: Gone): House => {
  const [a, b] = outline, w = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / w, nz = (b[0] - a[0]) / w;
  return { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], turn: Math.atan2(nx, -nz) * 180 / Math.PI, w, d: Math.max(...outline.map((p) => (a[0] - p[0]) * nx + (a[1] - p[1]) * nz)), floor: 100, foot: 99, floors, seed: outlineSeed(middle(outline) as [number, number]), kind, outline } as House;
};
const of = (id: string) => stand(gone.find((g) => g.id === `feira-${id}`)!);
const row = (h: House, k: number) => openings(new MeshKit(), h, 1934).find((w) => w.k === k)!.floors.map((f) => f.length);

test('the nine houses are in the list, each from its first picture to the works of the 1940s', () => {
  assert.deepEqual(gone.map((g) => stand(g).seed).sort(), [...feira1203Seeds].sort());
  // (the corner house is on a photograph of the 1870s already)
  for (const g of gone) assert.deepEqual([g.from, g.to], [g.id === 'feira-l-corner' ? 1850 : 1900, 1945], g.id);
});

test('each front has the openings its photograph shows', () => {
  assert.deepEqual(row(of('l-corner'), 0), [6, 6, 6, 6]);
  assert.deepEqual(row(of('l-corner'), 4), [3, 3, 3, 3]);
  assert.deepEqual(row(of('l-side'), 0), [3, 2, 2, 2]);
  assert.deepEqual(row(of('l-lane-house'), 0), [3, 4, 3]);
  assert.deepEqual(row(of('l-three'), 0), [3, 3, 3]);
  assert.deepEqual(row(of('l-gate-house'), 0), [2, 2]);
  assert.deepEqual(row(of('l-gate-house'), 1), [0, 1]);
  assert.deepEqual(row(of('l-hall'), 0), [4, 5]);
  assert.deepEqual(row(of('m-tall'), 1), [0, 0, 2, 2]);
});

test('in 1873 the corner house is there with its sashes, one long balcony and a step along the wall', () => {
  const h = feira1934Plot(of('l-corner'), 1873), now = feira1934Plot(of('l-corner'));
  assert.equal(h.front!.from, 1873); assert.equal(h.front!.profile!.eaves, now.front!.profile!.eaves);
  const at = (year: number, house: House) => openings(new MeshKit(), house, year).find((w) => w.k === 0)!.floors;
  assert.deepEqual(at(1873, h).map((f) => f.length), [6, 6, 6, 6]);
  assert.deepEqual(at(1873, h).map((f) => f[0].pane), ['door', 'casement', 'sash', 'sash']);
  assert.deepEqual(at(1934, now).slice(2).map((f) => f[0].pane), ['casement', 'casement']);
  // only the corner house is on the photograph
  assert.deepEqual(gone.filter((g) => g.from <= 1873).map((g) => g.id), ['feira-l-corner']);
  for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, h, 1873, detail);
    for (const [, geo] of kit.finish()) assert.ok([...geo.getAttribute('position').array].every(Number.isFinite)); }
});

test('the walls end at the measured eaves and nothing is broken at any distance', () => {
  for (const g of gone) for (const detail of [0, 1, 2] as const) {
    const h: House = { ...stand(g), land: g.outline.map((_, i) => i % 2 ? [0.4, 0.2, -0.1] : -0.3) }, p = feira1934Plot(h), kit = new MeshKit(); buildHouse(kit, h, 1934, detail);
    let top = -Infinity; for (const [, m] of kit.finish()) { const q = m.getAttribute('position'); for (let i = 0; i < q.count; i++) { assert.ok(Number.isFinite(q.getX(i) + q.getY(i) + q.getZ(i)), g.id); top = Math.max(top, q.getY(i)); } }
    assert.ok(top > p.front!.profile!.eaves && top < p.front!.profile!.eaves + 6, `${g.id} ${detail}: ${top}`);
  }
});

test('other years keep their own houses', () => {
  assert.equal(feira1934Plot({ ...of('l-corner'), seed: 1 }).front, undefined);
  assert.deepEqual(FEIRA_YEARS, [1900, 1945]);
});

test('the ground drops before the gate and rises in the lane, and is left alone beyond the block', () => {
  assert.ok(feiraGround(147, -25, 102.5) < 101); assert.ok(feiraGround(155, 2, 100) > 102);
  assert.equal(feiraGround(300, 200, 77), 77);
});

test('the broad stacks stand on the walls to the yard, not on the slopes', () => {
  // where the stack outgrows the ridge the highest point of the house lies over its rear wall: [id, rear wall, height over the eaves]
  for (const [id, k, over] of [['l-corner', 3, 3.65], ['l-lane-house', 2, 3.9]] as const) {
    const g = gone.find((x) => x.id === `feira-${id}`)!, h = stand(g), kit = new MeshKit(); buildHouse(kit, h, 1934, 0);
    const [a, b] = [g.outline[k], g.outline[(k + 1) % g.outline.length]], w = Math.hypot(b[0] - a[0], b[1] - a[1]), best = [-Infinity, 0, 0];
    for (const [, m] of kit.finish()) { const q = m.getAttribute('position'); for (let i = 0; i < q.count; i++) if (q.getY(i) > best[0]) best.splice(0, 3, q.getY(i), q.getX(i), q.getZ(i)); }
    const off = Math.abs((best[1] - a[0]) * (b[1] - a[1]) - (best[2] - a[1]) * (b[0] - a[0])) / w, up = best[0] - feira1934Plot(h).front!.profile!.eaves;
    assert.ok(off < 0.6, `${id}: ${off} m from the rear wall`); assert.ok(Math.abs(up - over) < 0.6, `${id}: ${up} m over the eaves`);
  }
});
