import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Ray, Vector3 } from 'three';
import { MeshKit, frameOf, type Detail } from '../lib/town/build.ts';
import { tellIn, type Card } from '../lib/town/cards.ts';
import { stands, type Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { YEARS } from '../lib/town/years.ts';

const read = (file: string) => JSON.parse(readFileSync(new URL('../data/' + file + '.json', import.meta.url), 'utf8'));
const house = (read('monuments') as Monument[]).filter(m => m.kind === 'ribelaHouse');
const card: Card = read('cards/casa-de-campo-do-prior-de-santa-cruz');
const years = [1570, 1660, 1777, 1873, 1934];

function draw(year: number, detail: Detail) {
  const m = house.find(it => stands(it, year))!, kit = new MeshKit();
  MONUMENTS[m.kind](kit, m, (_x, z) => -z * 0.06, detail, year);
  return [...kit.finish()].map(([key, g]) => ({ key, p: g.getAttribute('position') }));
}

function first(parts: ReturnType<typeof draw>, origin: Vector3, direction: Vector3) {
  const ray = new Ray(origin, direction), a = new Vector3(), b = new Vector3(), c = new Vector3(), point = new Vector3();
  let distance = Infinity, material = '';
  for (const { key, p } of parts) for (let i = 0; i < p.count; i += 3) {
    if (!ray.intersectTriangle(a.fromBufferAttribute(p, i), b.fromBufferAttribute(p, i + 1), c.fromBufferAttribute(p, i + 2), false, point)) continue;
    if (point.distanceTo(origin) < distance) { distance = point.distanceTo(origin); material = key; }
  }
  return { material, distance };
}

test('Ribela keeps one courtyard and one history through the change of use', () => {
  assert.deepEqual(house.map(m => m.id), card.of);
  assert.deepEqual(YEARS.filter(({ year }) => tellIn(card, year).state === 'stands').map(t => t.year), years);
  for (const { year } of YEARS) {
    const ids = house.filter(m => stands(m, year)).map(m => m.id);
    assert.deepEqual(ids, years.includes(year) ? [year === 1934 ? 'ninho-dos-pequenitos' : 'casa-de-campo-do-prior'] : []);
  }
  assert.equal(house[0].to, house[1].from);
  assert.equal(house[1].to, card.to);
  for (const m of house) {
    // Centre of the court on the CAPOCUC overlay, independent of the front anchor.
    const p = new Vector3(1.875, 0, -12.025).applyMatrix4(frameOf(m.at, m.turn, m.floor!));
    assert.ok(Math.hypot(p.x - 383.74, p.z + 1.59) < 1);
    assert.equal(m.look?.pad, false);
  }
});

test('Ribela has an open court on the slope at every viewing distance', () => {
  for (const year of years) for (const detail of [0, 1, 2] as const) {
    const parts = draw(year, detail);
    for (const { key, p } of parts) {
      assert.ok(PALETTE[key], key);
      assert.ok(p.array.every(Number.isFinite));
    }
    const down = (x: number, z: number) => first(parts, new Vector3(x, 20, z), new Vector3(0, -1, 0)).material;
    assert.equal(down(1.9, -12), 'paving');
    assert.equal(down(-9, -12), 'tileOld');
    if (detail < 2) assert.equal(down(5.9, -15.3), year < 1700 ? 'paving' : 'tileOld');
  }
});

test('Only the later Ninho has glass across the gallery facing the valley', () => {
  for (const year of years) {
    const hit = first(draw(year, 0), new Vector3(-13.25, 6.32, 2), new Vector3(0, 0, -1));
    if (year < 1700) assert.equal(hit.material, 'white');
    else if (year === 1934) assert.equal(hit.material, 'glass');
    else assert.ok(hit.distance > 5 && hit.distance < 6, 'unobstructed to the back wall of the gallery');
  }
});
