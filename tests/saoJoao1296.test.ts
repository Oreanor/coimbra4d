import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { House, P } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { saoJoao1296Seeds, saoJoaoSquare1934Plot } from '../lib/town/saoJoao1296.ts';
import { middle } from '../scripts/town/outlines.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { saoJoaoGround } from '../scripts/town/saoJoaoGround.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// The south side of Largo de São João in 1934 against postcard delcampe-874486399, its camera worked out in ticket 1296.
type Gone = { id: string; from: number; to: number; floors: number; kind: House['kind']; outline: P[] };
const gone = (JSON.parse(readFileSync('data/gone-houses.json', 'utf8')) as Gone[]).filter((g) => /^(sao-joao-k-|feira-h-(west|lane)$)/.test(g.id));
/** A house of the list as scripts/town/plots.mjs puts it on the ground. */
const stand = ({ floors, kind, outline }: Gone): House => {
  const [a, b] = outline, w = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / w, nz = (b[0] - a[0]) / w;
  return { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], turn: Math.atan2(nx, -nz) * 180 / Math.PI, w, d: Math.max(...outline.map((p) => (a[0] - p[0]) * nx + (a[1] - p[1]) * nz)), floor: 100, foot: 99, floors, seed: outlineSeed(middle(outline) as [number, number]), kind, outline } as House;
};
const of = (id: string) => stand(gone.find((g) => g.id === id)!);
const row = (h: House, k: number) => openings(new MeshKit(), h, 1934).find((w) => w.k === k)!.floors.map((f) => f.length);

test('the houses of the list are those of the module, pulled down in the 1940s', () => {
  assert.deepEqual(gone.map((g) => stand(g).seed).sort(), [...saoJoao1296Seeds].sort());
  for (const g of gone) { assert.deepEqual([g.from, g.to], [1900, 1945], g.id); assert.equal(saoJoaoSquare1934Plot(stand(g)).floors, g.floors, g.id); }
});

test('each front has the openings the card shows', () => {
  assert.deepEqual(row(of('feira-h-west'), 0), [3, 3, 3, 3]);
  assert.deepEqual(row(of('feira-h-west'), 3), [3, 3, 3, 3]);
  assert.deepEqual(row(of('feira-h-lane'), 3), [2, 1, 1, 1]);
  assert.deepEqual(row(of('sao-joao-k-first'), 0), [2, 2, 2, 2, 2]);
  assert.deepEqual(row(of('sao-joao-k-second'), 0), [1, 2, 2, 2]);
  assert.deepEqual(row(of('sao-joao-k-parapet'), 0), [2, 2, 2]);
  assert.deepEqual(row(of('sao-joao-k-low'), 0), [2, 1, 2]);
  assert.deepEqual(row(of('sao-joao-k-low'), 1), [1, 2, 1]);
});

test('the walls end at the measured eaves and nothing is broken at any distance', () => {
  for (const g of gone) for (const detail of [0, 1, 2] as const) {
    const h: House = { ...stand(g), land: g.outline.map((_, i) => i % 2 ? [0.4, 0.2, -0.1] : -0.3) }, p = saoJoaoSquare1934Plot(h), kit = new MeshKit(); buildHouse(kit, h, 1934, detail);
    let top = -Infinity; for (const [, m] of kit.finish()) { const q = m.getAttribute('position'); for (let i = 0; i < q.count; i++) { assert.ok(Number.isFinite(q.getX(i) + q.getY(i) + q.getZ(i)), g.id); top = Math.max(top, q.getY(i)); } }
    assert.ok(top > p.front!.profile!.eaves && top < p.front!.profile!.eaves + 5, `${g.id} ${detail}: ${top}`);
  }
});

test('the ground lies at the foot of the walls on the card and is left alone beyond', () => {
  assert.ok(Math.abs(saoJoaoGround(73.1, 33, 97) - 90.8) < 0.2); assert.ok(Math.abs(saoJoaoGround(73.1, 62.3, 97) - 93.6) < 0.2);
  assert.equal(saoJoaoGround(58.5, 25.8, 77), 77); assert.equal(saoJoaoGround(300, 200, 77), 77);
});
