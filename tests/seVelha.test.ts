import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';
import { MEDIEVAL } from '../lib/town/monuments/medieval.ts';
import { SE_SILL } from '../lib/town/monuments/seVelhaWalk.ts';
import { placed, type VolumeName } from '../lib/town/monuments/medievalVolumes.ts';

// Facts of the old cathedral, off sites/coimbra-timeline/dossiers/se-velha-brief.md. Heights are over the sill of the west door, 64.2 m over the sea.

const SILL = SE_SILL - 63.9;
/** Where the corners of everything of one colour lie in the church's frame (or of all colours): x, up, z. */
function corners(year: number, colour?: string, kind: VolumeName = 'seVelha') {
  const it = { id: kind, kind, ...placed(kind), from: 0, trust: 'known', source: 'a test' } as unknown as Monument, kit = new MeshKit(), list: number[][] = []; MEDIEVAL[kind](kit, it, () => -3, 0, year);
  for (const [name, g] of kit.finish()) if (!colour || name === colour) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) list.push([p.getX(i), p.getY(i) - SILL, p.getZ(i)]); }
  return list;
}
const top = (list: number[][]) => list.reduce((a, p) => Math.max(a, p[1]), -99), near = (a: number, b: number, by = 0.03) => Math.abs(a - b) <= by;

test('the walls and the front keep their measured lines', () => {
  const all = corners(2026); assert.ok(near(Math.max(...all.filter(([x, , z]) => Math.abs(x) < 3.5 && z > -1).map((p) => p[1])), 19), 'the porch with its merlons');
  const south = all.filter(([x, y, z]) => near(x, 9.95, 0.01) && z < -10 && z > -26 && y > 15); assert.ok(near(top(south), 17.75), 'the merlons of the nave');
  assert.ok(near(Math.min(...all.filter(([x]) => Math.abs(x) < 4).map((p) => p[2])), -45.3, 0.25), 'the eaves of the main apse');
});

test('what stands on the crossing changes with the years', () => {
  assert.ok(top(corners(1185)) < 20.5, 'no tower yet'); assert.ok(near(top(corners(2026)), 35.45, 0.2), 'the angel on the lantern, whose cornice the laser has at 31.6');
  assert.equal(corners(1660, 'azulejoBlue').length, 0, 'no dome before 1711'); assert.ok(corners(1777, 'azulejoBlue').length > 1000);
  assert.ok(near(top(corners(1660, undefined, 'seVelhaSpire')), 23.28 + 45.2, 0.3)); assert.ok(corners(1660, 'azulejoBlue', 'seVelhaSpire').length > 0); assert.equal(corners(1500, 'azulejoBlue', 'seVelhaSpire').length, 0, 'its tiles are of 1635');
});

test('the front of 1873 is not that of 2026', () => {
  const belfry = (year: number) => Math.max(...corners(year).filter(([x, , z]) => Math.abs(x) < 3.4 && z > -2.3).map((p) => p[1]));
  assert.ok(near(belfry(1873), 22.5)); assert.ok(near(belfry(1934), 19)); assert.ok(corners(1873, 'rubbleSe').some(([x, y, z]) => x < -1.2 && y < 3.5 && y > 0 && z < 0), 'the northern jamb is bare rubble');
  // 2.6 m with its white frame, on Laurent's photograph of 1869
  const frame = corners(1873, 'white').filter(([x, y, z]) => x > 4 && y < 8 && z < -2).map((p) => p[0]); assert.ok(near(Math.max(...frame) - Math.min(...frame), 2.6, 0.1)); assert.equal(corners(1934, 'white').filter(([x, y, z]) => x > 4 && y < 8 && z < -2).length, 0, 'slits again since 1901');
});

test('the bell gable is of 1935, the garland went in 1932', () => {
  const gable = (year: number) => corners(year).some(([x, y, z]) => x > 8 && x < 9.2 && z < -43.5 && y > 20); assert.ok(gable(2026)); assert.ok(!gable(1934));
  const flames = (year: number) => corners(year, 'stone').some(([x, y, z]) => Math.abs(x) < 4.2 && z < -38 && y > 18); assert.ok(flames(1873)); assert.ok(!flames(1934)); assert.ok(!flames(1185));
});

test('the bell tower stands where its stump does, the end of the sacristy where its white gable does', () => {
  const rows = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')), all: Monument[] = rows.monuments ?? rows;
  // the middle of a volume in the church's frame: `at` is the middle of its front
  const middle = (id: string) => { const m = all.find((q) => q.id === id)!, a = m.turn * Math.PI / 180, X = m.at[0] - Math.sin(a) * m.size[1] / 2 + 132.9, Z = m.at[1] + Math.cos(a) * m.size[1] / 2 - 35.4; return [-0.0314 * X + 0.9995 * Z, -0.9995 * X - 0.0314 * Z]; };
  for (const id of ['se-velha-bell-tower', 'se-velha-bell-tower-foot']) { const [x, z] = middle(id); assert.ok(near(x, 58, 0.3) && near(z, -16.6, 0.3), `${id} ${x} ${z}`); }
  const [x, z] = middle('se-velha-sacristy-end'); assert.ok(near(x, 8.1, 0.1) && near(z, -50.7, 0.1));
});
