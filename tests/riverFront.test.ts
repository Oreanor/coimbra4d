import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';
import { ESTRELA_KINDS } from '../lib/town/monuments/estrela.ts';
import { RIVER_FRONT_KINDS } from '../lib/town/monuments/riverFront.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { PLACES_TEXT } from '../lib/town/placeTexts.ts';
import { bounds } from './solid.ts';

// What one sees from the bridge of Santa Clara: the house with the tower, the bank, the houses by the river, the square and the avenue.
const read = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}`, import.meta.url), 'utf8'));
const KINDS = { ...ESTRELA_KINDS, ...RIVER_FRONT_KINDS }, all = (read('monuments.json') as Monument[]).filter((m) => m.kind in KINDS);
type P = [number, number]; type Way = { id: string; from: number; to?: number; width: number; line: P[] };
const ways = read('streets.json') as Way[], way = (id: string) => ways.find((w) => w.id === id)!, stands = (w: { from: number; to?: number }, year: number) => w.from <= year && (w.to ?? Infinity) > year;
const slope = (x: number, z: number) => 0.03 * x - 0.03 * z;
const inside = ([x, z]: P, ring: P[]) => ring.reduce((is, [ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; return (az > z) !== (bz > z) && x < ax + (z - az) / (bz - az) * (bx - ax) ? !is : is; }, false);

test('every kind of the river front is asked for by the town', () => {
  assert.deepEqual(Object.keys(KINDS).filter((kind) => !all.some((m) => m.kind === kind)), []);
});

test('known materials, whole numbers, feet in the ground, about the size asked, fewer triangles from afar', () => {
  for (const it of all) {
    const counts = ([0, 1, 2] as const).map((detail) => {
      const kit = new MeshKit(), points: number[] = [], at = `${it.id}, detail ${detail}`; KINDS[it.kind](kit, it, slope, detail, 2026);
      for (const [name, geometry] of kit.finish()) { assert.ok(PALETTE[name], `${at}: no colour ${name}`); const p = geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) points.push(p.getX(i), p.getY(i), p.getZ(i)); } // (its array holds the normals as well)
      assert.ok(points.length && points.every(Number.isFinite), at);
      const [w, d] = it.size, more = it.kind === 'estrelaCourtChapel' ? 9 : it.id === 'navarro-yellow-house' ? 5 : 0; // (the chapel has a court beside it, the yellow house its passage with the paving, the shed and the wall, ticket 1330)
      assert.ok(bounds(points, 1)[0] < -0.3, `${at} hangs`);
      assert.ok(bounds(points, 0).every((x) => Math.abs(x) < w / 2 + 2 + more), `${at} is too wide: ${bounds(points, 0)}`); assert.ok(bounds(points, 2)[0] > -d - 2 - more && bounds(points, 2)[1] < 2.5 + more, `${at} is too deep: ${bounds(points, 2)}`);
      return points.length / 9;
    });
    assert.ok(counts[0] <= (it.id === 'banco-de-portugal' ? 16500 : 5500) && counts[1] <= counts[0] && counts[2] <= 500 && counts[2] < counts[0] / 2, `${it.id}: ${counts}`); // (the bank has a carved front, bankCarving.ts)
  }
});

test('the house with the tower stands from 1928, with its terraces, and has a sign in three languages', () => {
  const house = all.filter((m) => m.site === 'estrela'); assert.equal(house.length, 4);
  for (const it of house) assert.ok(!stands(it, 1911) && stands(it, 1934) && stands(it, 2026), it.id);
  const words = PLACES_TEXT['estrela-palace']; for (const lang of ['en', 'pt', 'ru'] as const) assert.ok(words.name[lang] && words.about[lang] && words.today![lang]);
});

test('the bank is no wider than its plot', () => {
  const bank = all.find((m) => m.id === 'banco-de-portugal')!; assert.ok(bank.size[0] < 17);
});

test('today the square is not laid over the roundabout, and the avenue has a roadway on each side', () => {
  const square = way('largo-da-portagem-2025').line, ring = way('rotunda-da-portagem');
  assert.deepEqual(ring.line.filter((p) => inside(p, square)), []); assert.deepEqual(ring.line[0], ring.line.at(-1));
  for (const year of [1934, 1954, 2026]) assert.equal(['largo-da-portagem', 'largo-da-portagem-2025'].filter((id) => stands(way(id), year)).length, year < way('largo-da-portagem').from ? 0 : 1, `${year}`);
  const north = way('avenida-emidio-navarro-2025'), south = way('avenida-emidio-navarro-cais'), near = (p: P) => Math.min(...north.line.slice(1).map((b, i) => { const a = north.line[i], l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l)); return Math.hypot(p[0] - a[0] - t * (b[0] - a[0]), p[1] - a[1] - t * (b[1] - a[1])); }));
  for (const p of south.line.slice(2, -4)) assert.ok(near(p) > 9 && near(p) < 32, `${p}: ${near(p)}`);
});
