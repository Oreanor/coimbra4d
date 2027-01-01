import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { House, P } from '../lib/town/city.ts';
import { feira1297Seeds, feiraSouth1934Plot } from '../lib/town/feira1297.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { loiosGround } from '../scripts/town/loiosGround.mjs';
import { middle } from '../scripts/town/outlines.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// The south-west end of Largo da Feira in 1934 against postcard delcampe-422566183, its camera worked out in ticket 1297.
type Gone = { id: string; from: number; to: number; floors: number; kind: House['kind']; outline: P[] };
const gone = (JSON.parse(readFileSync('data/gone-houses.json', 'utf8')) as Gone[]).filter((g) => /^feira-[hk]-/.test(g.id));
/** A house of the list as scripts/town/plots.mjs puts it on the ground. */
const stand = ({ floors, kind, outline }: Gone): House => {
  const [a, b] = outline, w = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / w, nz = (b[0] - a[0]) / w;
  return { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], turn: Math.atan2(nx, -nz) * 180 / Math.PI, w, d: Math.max(...outline.map((p) => (a[0] - p[0]) * nx + (a[1] - p[1]) * nz)), floor: 100, foot: 99, floors, seed: outlineSeed(middle(outline) as [number, number]), kind, outline } as House;
};
const of = (id: string) => stand(gone.find((g) => g.id === `feira-${id}`)!);
const row = (h: House, k: number) => openings(new MeshKit(), h, 1934).find((w) => w.k === k)!.floors.map((f) => f.length);
const surveyed = gone.filter((g) => !/-h-(west|lane)$/.test(g.id));

test('the low building stood from 1900, the tiled house is later than the card of about 1905-15', () => {
  assert.deepEqual(surveyed.map((g) => stand(g).seed).sort(), [...feira1297Seeds].sort());
  for (const g of gone) assert.deepEqual([g.from, g.to], [/-k-/.test(g.id) ? 1912 : 1900, 1945], g.id);
});

test('each front has the openings the card shows', () => {
  assert.deepEqual(row(of('k-tiled'), 0), [5, 5, 5, 5]);
  assert.deepEqual(row(of('k-tiled'), 3), [4, 4, 4, 4]);
  assert.deepEqual(row(of('h-middle'), 0), [3, 3]);
  assert.deepEqual(row(of('h-middle'), 1), [1, 0], 'the arch in the side');
  assert.deepEqual(row(of('h-north'), 0), [2]);
  assert.deepEqual(row(of('h-north'), 1), [1]);
});

test('the walls end at the measured eaves and nothing is broken at any distance', () => {
  for (const g of surveyed) for (const detail of [0, 1, 2] as const) {
    const h: House = { ...stand(g), land: g.outline.map((_, i) => i % 2 ? [0.4, 0.2, -0.1] : -0.3) }, p = feiraSouth1934Plot(h), kit = new MeshKit(); buildHouse(kit, h, 1934, detail);
    let top = -Infinity; for (const [, m] of kit.finish()) { const q = m.getAttribute('position'); for (let i = 0; i < q.count; i++) { assert.ok(Number.isFinite(q.getX(i) + q.getY(i) + q.getZ(i)), g.id); top = Math.max(top, q.getY(i)); } }
    assert.ok(top > p.front!.profile!.eaves && top < p.front!.profile!.eaves + 6, `${g.id} ${detail}: ${top}`);
  }
});

test('the ground lies at the foot of the walls on the card and is left alone beyond', () => {
  assert.ok(Math.abs(loiosGround(116.3, 47.8, 97) - 96.1) < 0.2); assert.ok(Math.abs(loiosGround(124, 48, 97) - 95.7) < 0.2);
  assert.equal(loiosGround(300, 200, 77), 77);
});

test('three long steps go down from the landing to the corner of the wing and stand clear of the square', () => {
  const hump = loiosGround(109.6, 18.5, 98.4); assert.ok(hump < 97.1, `the old hump of the square: ${hump}`);
  const g = gone.find((x) => x.id === 'feira-h-north')!, h = stand(g), kit = new MeshKit(); buildHouse(kit, h, 1934, 0);
  // how far before the front wall the stone reaches at the level of each step
  const [a, b] = g.outline, w = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / w, nz = (b[0] - a[0]) / w, out = [-Infinity, -Infinity, -Infinity];
  for (const [, m] of kit.finish()) { const q = m.getAttribute('position'); for (let i = 0; i < q.count; i++) for (const k of [0, 1, 2]) if (Math.abs(q.getY(i) - (96.85 - 0.15 * k)) < 0.01) out[k] = Math.max(out[k], (q.getX(i) - a[0]) * nx + (q.getZ(i) - a[1]) * nz); }
  assert.deepEqual(out.map((v) => +v.toFixed(2)), [4.2, 3.2, 1.95]);
});
