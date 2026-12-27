import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Ray, Vector3 } from 'three';
import { MeshKit, frameOf, type Detail } from '../lib/town/build.ts';
import { stands, type Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { AAC_WATER } from '../lib/town/monuments/academicGarden.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { PLACES_TEXT } from '../lib/town/placeTexts.ts';

const read = (file: string) => JSON.parse(readFileSync(new URL('../data/' + file + '.json', import.meta.url), 'utf8'));
const site = (read('monuments') as Monument[]).filter(m => m.site === 'students');
const modern = site.filter(m => stands(m, 2026));
const find = (id: string) => modern.find(m => m.id === id)!;

function draw(id: string, detail: Detail = 0) {
  const m = find(id), kit = new MeshKit();
  MONUMENTS[m.kind](kit, m, (x, z) => 0.06 * x - 0.015 * z, detail, 2026);
  return [...kit.finish()].map(([key, g]) => ({ key, p: g.getAttribute('position') }));
}

function scan(parts: ReturnType<typeof draw>, origin: Vector3, direction: Vector3) {
  const ray = new Ray(origin, direction), a = new Vector3(), b = new Vector3(), c = new Vector3(), hit = new Vector3();
  let distance = Infinity, colour = '';
  for (const { key, p } of parts) for (let i = 0; i < p.count; i += 3) {
    if (!ray.intersectTriangle(a.fromBufferAttribute(p, i), b.fromBufferAttribute(p, i + 1), c.fromBufferAttribute(p, i + 2), true, hit)) continue;
    if (origin.distanceTo(hit) < distance) { distance = origin.distanceTo(hit); colour = key; }
  }
  return { distance, colour };
}

test('The Gil Vicente faces the square, the five-storey wing faces Rua Padre António Vieira', () => {
  const names = (year: number) => site.filter(m => stands(m, year)).map(m => m.id).sort();
  assert.deepEqual(names(1934), ['ninho-dos-pequenitos']);
  assert.deepEqual(names(2026), ['aac', 'aac-bar', 'aac-cantinas', 'aac-jardim', 'aac-oliveira', 'aac-south', 'tagv', 'tagv-ensaios']);
  const { of } = read('cards/associacao-academica');
  for (const m of modern) assert.ok(of.includes(m.id));
  for (const id of ['tagv', 'aac', 'aac-cantinas']) assert.ok(PLACES_TEXT[id].name.pt && find(id).sign);
  // Front steps of the theatre and two ends of the street front of the union.
  const world = (m: Monument, x: number, z: number) => new Vector3(x, 0, z).applyMatrix4(frameOf(m.at, m.turn, 0));
  assert.ok(world(find('tagv'), 0, -3.1).distanceTo(new Vector3(445, 0, -37)) < 1);
  assert.ok(world(find('aac'), -19.6, 0).distanceTo(new Vector3(380.9, 0, -63.6)) < 0.5);
  assert.ok(world(find('aac'), 19.6, 0).distanceTo(new Vector3(358.1, 0, -31.7)) < 0.5);
  assert.ok(world(find('aac'), 19.6, 0).distanceTo(world(find('aac-south'), 12.25, 0)) < 0.02);
  assert.ok(Math.abs(find('aac-south').floor! - find('aac').floor! - 3) < 0.001);
});

test('The foyer projects over the doors, the fly tower rises behind the fan and seven vaults face the avenue', () => {
  const house = draw('tagv'), toward = new Vector3(0, 0, -1), down = new Vector3(0, -1, 0);
  const front = (y: number) => scan(house, new Vector3(2.61, y, 4), toward);
  assert.equal(front(5.2).colour, 'glass');
  assert.equal(front(1.7).colour, 'glass');
  assert.ok(front(1.7).distance - front(5.2).distance > 2.9);
  const atRoof = (z: number) => scan(house, new Vector3(1, 23, z), down).distance;
  assert.ok(atRoof(-10) - atRoof(-35) > 5.9);
  for (const detail of [0, 1, 2] as const) {
    const wing = draw('tagv-ensaios', detail);
    const depth = (x: number) => scan(wing, new Vector3(x, 10, -5), down).distance;
    for (let i = 0; i < 7; i++) {
      const start = -23.5 + 47 * i / 7;
      assert.ok(depth(start + 0.02) - depth(start + 47 / 14) > 0.48);
    }
  }
});

test('Corpo III has nine vaults, a projecting curved dining room and a stair from the square', () => {
  const down = new Vector3(0, -1, 0), hall = draw('aac-cantinas');
  const atRadius = (r: number, a: number, y: number) => new Vector3(-16.81 + Math.cos(a) * r, y, 1.36 - Math.sin(a) * r);
  for (const a of [0.19, 0.41, 0.68, 0.88]) {
    const towards = new Vector3(-Math.cos(a), 0, Math.sin(a));
    const top = scan(hall, atRadius(42, a, 7.1), towards);
    const base = scan(hall, atRadius(42, a, 4.3), towards);
    assert.ok(Math.abs(top.distance - 4.61) < 0.11);
    assert.ok(Math.abs(base.distance - top.distance - 2.45) < 0.11);
  }
  const tread = (z: number) => scan(hall, new Vector3(-3.2, 15, z), down).distance;
  assert.ok(tread(-0.2) > tread(-2) && tread(-2) > tread(-3.57));
  for (const detail of [0, 1, 2] as const) {
    const wing = draw('aac-oliveira', detail);
    const depth = (x: number) => scan(wing, new Vector3(x, 16, -0.75), down).distance;
    for (let i = 0; i < 9; i++) {
      const x = -20.9 + i * 6.7;
      assert.ok(depth(x + 0.04) - depth(x + 3.35) > 0.46);
    }
  }
});

test('The pond is horizontal on a sloping site and the garden stays open to planting', () => {
  const it = find('aac-jardim');
  assert.equal(it.look?.open, true);
  assert.equal(it.look?.pad, false);
  assert.equal(it.look?.clear, 0);
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit();
    MONUMENTS[it.kind](kit, { ...it, floor: 69.4 }, (x, z) => 0.02 * x + 0.06 * z, detail, 2026);
    const water = kit.finish().get('water')!.getAttribute('position');
    assert.ok(water.count >= 30);
    for (let i = 0; i < water.count; i++) assert.ok(Math.abs(water.getY(i) + 69.4 - AAC_WATER) < 0.001);
  }
  const planted = read('greens').filter((g: { id: string }) => g.id.startsWith('aac-'));
  assert.ok(planted.every((g: { from: number; onSquare: boolean }) => g.from > 1934 && g.onSquare));
  assert.equal(planted.find((g: { id: string }) => g.id === 'aac-palms').at.length, 3);
});

test('The academic buildings and garden render at all distances with finite vertices and named materials', () => {
  for (const m of modern) for (const detail of [0, 1, 2] as const) {
    const parts = draw(m.id, detail);
    assert.ok(parts.length > 0);
    for (const { key, p } of parts) {
      assert.ok(PALETTE[key], key);
      assert.ok(p.array.every(Number.isFinite), m.id);
    }
    assert.ok(parts.reduce((n, { p }) => n + p.count / 3, 0) < [5200, 2400, 700][detail], m.id);
  }
});
