import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { House, Monument } from '../lib/town/city.ts';
import { MADALENA_KINDS, madalenaTurret, TURRET } from '../lib/town/monuments/madalena.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

const rows = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter((m) => m.kind in MADALENA_KINDS);
const at = (kind: string, year: number) => rows.filter((m) => m.kind === kind && m.from <= year && year < (m.to ?? Infinity));
const model = (kind: string, year: number, detail: Detail = 0, slope = 0) => { const kit = new MeshKit(); MONUMENTS[kind](kit, at(kind, year)[0], (x, z) => slope * (x + z), detail, year); return kit.finish(); };
const box = (parts: ReturnType<typeof model>) => [...parts.values()].reduce(([lo, hi, n], g) => { g.computeBoundingBox(); const b = g.boundingBox!; return [Math.min(lo, b.min.y), Math.max(hi, b.max.y), n + g.getAttribute('position').count]; }, [Infinity, -Infinity, 0]);

test('one fountain in every year since 1729, none before, and the wall only since the hospice', () => {
  for (const year of [1500, 1660, 1728]) assert.equal(at('madalena', year).length, 0);
  for (const year of [1729, 1777, 1838, 1839, 1873, 1885, 1886, 1934, 2026]) assert.equal(at('madalena', year).length, 1, `${year}`);
  assert.equal(at('hospicioWall', 1777).length, 0);
  for (const year of [1873, 1934, 2026]) assert.equal(at('hospicioWall', year).length, 1, `${year}`);
});

test('the cross ends at the measured height; the older fountain stands higher, on its bowl', () => {
  const now = box(model('madalena', 2026))[1], then = box(model('madalena', 1873))[1];
  assert.ok(Math.abs(now - 5.58) < 0.05, `${now}`);
  assert.ok(then - now > 0.5 && then - now < 0.6);
  // under the eaves of the turret, 6.45 m over the pavement
  assert.ok(now < 6.4);
});

test('water runs while the bowl is open; the railing is there only after that', () => {
  for (const year of [1777, 1873]) { const parts = model('madalena', year); assert.ok(parts.has('water')); }
  for (const year of [1934, 2026]) assert.ok(!model('madalena', year).has('water'));
});

test('the meshes are finite on a slope, in known colours, and lighter from afar', () => {
  for (const kind of Object.keys(MADALENA_KINDS)) for (const year of [1777, 1873, 2026]) {
    if (!at(kind, year).length) continue;
    const counts = ([0, 1, 2] as const).map((detail) => {
      const parts = model(kind, year, detail, 0.05);
      for (const [material, g] of parts) { assert.ok(PALETTE[material], material); assert.ok(g.getAttribute('position').array.every(Number.isFinite)); assert.ok(g.getAttribute('normal').array.every(Number.isFinite)); }
      return box(parts)[2];
    });
    assert.ok(counts[0] >= counts[1] && counts[1] >= counts[2], `${kind} ${year}: ${counts}`);
    if (kind === 'madalena') assert.ok(counts[2] < counts[0] / 6, `${counts}`);
  }
});

test('the turret turns a bare wall to the street, and no other house is touched', () => {
  const house = { seed: 1077492577, floors: 2 } as House;
  assert.equal(madalenaTurret(house, TURRET - 1), house);
  const it = madalenaTurret(house, 1934).front!;
  assert.equal(it.ground, '-'); assert.deepEqual(it.rows, ['-']);
  const other = { ...house, seed: 1 } as House; assert.equal(madalenaTurret(other, 2026), other);
});
