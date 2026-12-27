import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import { type Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { FOUNTAIN_KINDS } from '../lib/town/monuments/fountains.ts';
import { PALETTE } from '../lib/town/palette.ts';

const monuments: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8'));
const rows = monuments.filter(m => m.kind in FOUNTAIN_KINDS);
const standing = (year: number) => rows.filter(m => m.from <= year && year < (m.to ?? Infinity));

function model(kind: string, year: number, detail: Detail = 0, slope = 0) {
  const kit = new MeshKit();
  MONUMENTS[kind](kit, rows.find(m => m.kind === kind)!, (x, z) => slope * (x - 0.6 * z), detail, year);
  return kit.finish();
}

test('the pair in the old churchyard, the wall fountain and the Feira have separate lifetimes', () => {
  const kinds = (year: number) => standing(year).map(m => m.kind).sort();
  assert.deepEqual(kinds(1185), []);
  assert.deepEqual(kinds(1500), ['sansao', 'saoJoaoBasin']);
  for (const year of [1660, 1777]) assert.deepEqual(kinds(year), ['feira', 'sansao']);
  assert.deepEqual(kinds(1873), ['feira', 'sansaoWall']);
  assert.deepEqual(kinds(1934), ['feira', 'feiraEnd']);
  assert.deepEqual(kinds(2026), []);
});

test('the sculpted figure is only on the old pedestal from 1592 until its fall', () => {
  const height = (year: number) => Math.max(...[...model('sansao', year).values()].map(g => g.boundingBox!.max.y));
  assert.ok(height(1591) < 2.2);
  assert.ok(height(1592) > 4.8);
  assert.equal(height(1818), height(1592));
  assert.ok(height(1819) > 2.4 && height(1819) < 2.5);
  assert.ok(!model('sansaoWall', 1873).has('stoneAnca'));
});

test('the Feira keeps three distinct streams and lowers the trough. The arms and date only appear in 1864', () => {
  for (const year of [1660, 1777, 1863, 1864, 1873, 1934]) {
    const parts = model('feira', year), water = parts.get('water')!;
    const p = water.getAttribute('position'), level = water.boundingBox!.min.y;
    const jets = new Set<number>(), contacts = new Set<number>();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), jet = Math.round(x / 1.64);
      if (y > 0.95) jets.add(jet);
      if (y < level + 0.026 && z > -0.75 && z < -0.49) contacts.add(jet);
    }
    assert.deepEqual([...jets].sort(), [0, 1, 2]);
    assert.deepEqual([...contacts].sort(), [0, 1, 2]);
    assert.ok(Math.abs(level - (year < 1907 ? 0.721 : 0.477)) < 0.012);
    assert.equal(parts.has('slate'), year >= 1864);
    assert.equal(parts.has('marble'), year >= 1864);
    assert.equal(parts.has('dark'), year >= 1747);
  }
});

test('all fountain meshes remain finite on sloping sites and simplify at a distance', () => {
  for (const year of [1500, 1660, 1777, 1873, 1934]) for (const { kind } of standing(year)) {
    const counts = ([0, 1, 2] as const).map(detail => {
      let count = 0;
      for (const [material, geom] of model(kind, year, detail, 0.046)) {
        const p = geom.getAttribute('position');
        assert.ok(PALETTE[material], material);
        assert.ok(p.array.every(Number.isFinite), kind);
        assert.ok(geom.getAttribute('normal').array.every(Number.isFinite), kind);
        count += p.count;
      }
      return count;
    });
    assert.ok(counts[0] > counts[2] && counts[2] > 30, kind);
  }
});
