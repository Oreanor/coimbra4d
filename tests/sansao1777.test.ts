import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { cruzForecourt } from '../lib/town/monuments/cruzForecourt.ts';
import { sansaoLines } from '../lib/town/monuments/sansaoLines.ts';
import { PALETTE } from '../lib/town/palette.ts';

// Praça de Sansão as Magne drew it in 1796: dossiers/year-1777/praca-de-sansao.md
type P = [number, number];
const RING: P[] = [[-318, -250], [-280, -250], [-276, -190], [-312, -180]];
const points = (kit: MeshKit) => [...kit.finish()].flatMap(([key, g]) => { const p = g.getAttribute('position'); return Array.from({ length: p.count }, (_, i) => ({ key, x: p.getX(i), y: p.getY(i), z: p.getZ(i) })); });
const forecourt = (year: number, detail: 0 | 1 | 2) => { const kit = new MeshKit(); cruzForecourt(kit, () => -0.5, detail, year); return points(kit); };

test('the railing with its urns stands before the door in 1777, and neither earlier nor later', () => {
  for (const detail of [0, 1, 2] as const) {
    const then = forecourt(1777, detail), iron = then.filter((p) => p.key === 'iron');
    assert.ok(iron.length, `no railing at detail ${detail}`);
    assert.ok(Math.min(...iron.map((p) => p.x)) < -18 && Math.max(...iron.map((p) => p.x)) > 20, 'from the gallery to the corner of São João');
    assert.ok(Math.max(...then.map((p) => p.y)) < 1.6, 'an urn stands breast high');
  }
  for (const year of [1532, 1570, 1660]) assert.ok(!forecourt(year, 0).some((p) => p.key === 'iron'), `a railing in ${year}`);
});

test('the courses lie within the square, on it, and are left out far off', () => {
  const draw = (detail: 0 | 1 | 2) => { const kit = new MeshKit(); sansaoLines(kit, RING, (x, z) => 20 + x * 0.01 + z * 0.02, detail); return points(kit); };
  const near = draw(0); assert.ok(near.length > 1000);
  for (const p of near) { assert.ok(p.x > -318.1 && p.x < -275.9 && p.z > -250.1 && p.z < -179.9); assert.ok(Math.abs(p.y - (20 + p.x * 0.01 + p.z * 0.02) - 0.018) < 0.002); }
  assert.equal(draw(2).length, 0);
});

test('the house between the two streets has two pent roofs over its doors in 1777 only', () => {
  const house = (JSON.parse(gunzipSync(readFileSync('public/y1777/town.json.gz')).toString()).houses as House[]).find((h) => h.seed === 614976453)!;
  const draw = (year: number, detail: 0 | 1 | 2) => { const kit = new MeshKit(); buildHouse(kit, house, year, detail, () => house.floor ?? 0); return points(kit); };
  // what stands out over half a metre before the front, at the height of the doors' heads
  const roofs = (year: number, detail: 0 | 1 | 2) => draw(year, detail).filter((p) => p.key === 'tile' && p.z < -178 && p.y < (house.floor ?? 0) + 3.6);
  // (far off a house is drawn without what is added to its walls)
  for (const detail of [0, 1] as const) assert.ok(roofs(1777, detail).length, `no pent roof at detail ${detail}`);
  for (const year of [1660, 1873]) assert.equal(roofs(year, 0).length, 0, `a pent roof in ${year}`);
  for (const p of draw(1777, 0)) assert.ok(PALETTE[p.key], `no colour ${p.key}`);
});
