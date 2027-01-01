import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { AXES, CORNICE, EAVES, RIDGE, STREET } from '../lib/town/monuments/boaventuraSofia.ts';
import { PALETTE } from '../lib/town/palette.ts';

// The first college of São Boaventura: sites/coimbra-timeline/dossiers/sao-boaventura-sofia-brief.md
const row = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find((m) => m.id === 'sao-boaventura-sofia')!;
const SHIFT = 2.7;
type P = { name: string; x: number; y: number; z: number };
/** The corners of its triangles in the measured frame: along the street, over today's street, out to it. */
function drawn(year: number, detail: 0 | 1 | 2, floor = 21.2): P[] {
  const kit = new MeshKit(), all: P[] = [], base = floor >= 21 ? STREET : floor;
  MONUMENTS[row.kind](kit, { ...row, floor }, () => 0, detail, year);
  for (const [name, g] of kit.finish()) { assert.ok(PALETTE[name], name); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) all.push({ name, x: p.getX(i) - SHIFT, y: p.getY(i) + floor - base, z: p.getZ(i) }); }
  assert.ok(all.every((p) => [p.x, p.y, p.z].every(Number.isFinite))); return all;
}
const near = (a: number, b: number, e = 0.02) => Math.abs(a - b) < e;

test('its roofs stand where the laser survey of 2024 has them', () => {
  for (const detail of [0, 1, 2] as const) {
    const tiles = drawn(2026, detail).filter((p) => p.name === 'tile'), sea = (p: P) => p.y + STREET;
    assert.ok(Math.abs(Math.max(...tiles.filter((p) => p.x > 5 && p.z > -12).map(sea)) - 39.3) < 0.2, 'the ridge to the lane');
    assert.ok(Math.abs(Math.max(...tiles.filter((p) => p.x < -13).map(sea)) - 35.3) < 0.2, 'the ridge of the church');
    assert.ok(tiles.some((p) => p.x < -11 && near(p.y, 16.1)), 'the lower ridge by the church');
  }
});

test('the attic, the balconies and the square windows of the church came after 1859', () => {
  for (const year of [1570, 1777, 1873]) {
    const p = drawn(year, 0);
    assert.ok(!p.some((q) => q.name === 'iron'), `${year}: no iron`);
    assert.ok(Math.max(...p.filter((q) => q.x > -11 && q.name === 'tile').map((q) => q.y)) < 15.3, `${year}: the old roof`);
    assert.ok(!p.some((q) => q.name === 'glass' && q.x < -13 && q.y > 6.5 && q.y < 8.5), `${year}: a blank wall over the portal`);
  }
  const late = drawn(1934, 0);
  assert.ok(late.some((q) => q.name === 'iron') && late.some((q) => q.name === 'glass' && q.x < -13 && q.y > 6.5 && q.y < 8.5) && RIDGE > EAVES && EAVES > CORNICE);
});

test('seven axes of windows on the street, as they were measured', () => {
  const panes = drawn(1777, 0).filter((p) => p.name === 'glass' && p.z > -0.8 && p.y > 9.5 && p.x > -11);
  for (const u of AXES) assert.ok(panes.some((p) => near(p.x, u - 0.52)) && panes.some((p) => near(p.x, u + 0.52)), String(u));
  assert.equal(new Set(panes.map((p) => p.x.toFixed(2))).size, AXES.length * 2);
});

test('before the street rose the house stood on the lower one', () => {
  assert.ok(near(Math.max(...drawn(1777, 1, 20.1).map((p) => p.y)), Math.max(...drawn(1777, 1, 21.2).map((p) => p.y))));
});
