import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { frameOf } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { BALCONIES, BAY, EAST_BAYS, EAST_DOORS, FIRST, GATE, HOME, INQUISITION_KINDS, NORTH_ARCHES, NORTH_EAVES, PASSAGE, SHOPS, SOUTH_EAVES, STEP, WING_ARCHES, WING_WINDOWS } from '../lib/town/monuments/inquisition.ts';
import { PALETTE } from '../lib/town/palette.ts';

// The Inquisition: sites/coimbra-timeline/dossiers/inquisition-brief.md
const rows = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter((m) => m.kind === 'inquisition'), row = (part: string) => rows.find((m) => m.look?.part === part)!;
const stands = (year: number) => rows.filter((m) => m.from <= year && (m.to ?? Infinity) > year), home = frameOf(HOME.at, HOME.turn, 0).invert();
/** The corners of its triangles, along the street, over the sea and out to the street, by material. */
function drawn(it: Monument, detail: 0 | 1 | 2, year: number) {
  const floor = it.floor ?? 20.2, kit = new MeshKit(), m = frameOf([...it.at], it.turn, floor).premultiply(home), all: { name: string; p: THREE.Vector3 }[] = []; INQUISITION_KINDS.inquisition(kit, { ...it, floor }, () => 0, detail, year);
  for (const [name, g] of kit.finish()) { assert.ok(PALETTE[name], name); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) all.push({ name, p: new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(m) }); }
  assert.ok(all.every(({ p }) => [p.x, p.y, p.z].every(Number.isFinite))); return all;
}

test('the south wall clears the return of Rua da Sofia 7208 in 2026 only', () => {
  for (const detail of [0,1,2] as const) {
    for (const year of [1934,2026]) {
      const z = year === 2026 ? -3.95 : -.4, y = year === 2026 ? 33.1 : 32.4;
      const points = drawn(row('court'), detail, year).map(v => v.p);
      for (const x of [7.1,25.5]) for (const sign of [-1,1]) {
        assert.ok(points.some(p=>Math.abs(p.x-x)<.001 && Math.abs(p.z-z-sign*.175)<.001 && Math.abs(p.y-y)<.001));
      }
    }
  }
});

test('the wing, the court and the corner stand in all years; the street front and its yard to the sale of 1826', () => {
  for (const year of [1660, 1777]) assert.deepEqual(stands(year).map((m) => m.look?.part).sort(), ['corner', 'court', 'gable', 'street', 'wing', 'yard']);
  for (const year of [1873, 1934, 2026]) assert.deepEqual(stands(year).map((m) => m.look?.part).sort(), ['corner', 'court', 'gable', 'wing']);
  assert.deepEqual([row('wing').at, row('wing').turn], [HOME.at, HOME.turn]); assert.equal(row('wing').floor, row('court').floor);
});

test('within the budget at every distance', () => {
  for (const year of [1660, 1777, 1873, 1934, 2026]) for (const detail of [0, 1, 2] as const) { const n = stands(year).reduce((s, it) => s + drawn(it, detail, year).length / 3, 0); assert.ok(n > 100 && n <= [20000, 3000, 600][detail], `${year}, detail ${detail}: ${n}`); }
});

test('fifteen shops and a gate on 85 m of street, ten arches under ten windows in the court', () => {
  assert.equal(SHOPS.length, 16); assert.ok(!SHOPS.includes(GATE)); // (Magne has a second door by the corner)
  assert.ok(Math.abs(FIRST + BAY / 2 - (FIRST - 29.5 * BAY) - 82.5) < 0.01);
  assert.equal(WING_ARCHES.length, 10); assert.equal(WING_WINDOWS.length, 10); assert.equal(NORTH_ARCHES.length, 4); assert.equal(BALCONIES.length, 5);
});

test('one line of eaves along the street over all three rows, 1660 and 1777', () => {
  for (const year of [1660, 1777]) for (const part of ['street', 'yard', 'corner']) { const front = drawn(row(part), 0, year).filter(({ name, p }) => name === 'white' && Math.abs(p.z - 20) < 0.01 && p.x < 60.81); assert.ok(front.length > 10, part); assert.ok(Math.abs(Math.max(...front.map(({ p }) => p.y)) - 32.7) < 0.02, `${year} ${part}`); }
});

test('behind the terrace two yards in 1660, a house with a lookout in 1777; the cells in the court are gone by 1873', () => {
  const top = (year: number) => Math.max(...drawn(row('corner'), 0, year).filter(({ p }) => p.x > 66 && p.z > -4).map(({ p }) => p.y));
  assert.ok(top(1660) < 26); assert.ok(top(1777) > 33 && top(1777) < 37);
  const cells = (year: number) => drawn(row('court'), 0, year).filter(({ p }) => p.x > 15 && p.x < 22 && p.z < -4 && p.z > -28 && p.y > 32).length; assert.ok(cells(1777) > 0); assert.equal(cells(1873), 0);
});

test('as on its photographs: a balcony over the passage, two doors side by side in the east range; as on both measured fronts: a step in the tall eaves', () => {
  assert.ok(Math.abs(BALCONIES[3] - PASSAGE) < 0.3); assert.equal(EAST_BAYS, 13); assert.equal(EAST_DOORS[1] - EAST_DOORS[0], 1);
  assert.ok(Math.abs(SOUTH_EAVES - NORTH_EAVES - 1.5) < 0.1);
  const walls = (from: number, to: number) => Math.max(...drawn(row('wing'), 0, 1934).filter(({ name, p }) => name === 'white' && Math.abs(p.x - 4.5) < 0.01 && p.z >= from && p.z <= to).map(({ p }) => p.y)) - 29;
  assert.ok(Math.abs(walls(STEP + 0.1, -35) - SOUTH_EAVES) < 0.02); assert.ok(Math.abs(walls(-66, STEP - 0.1) - NORTH_EAVES) < 0.02);
});

test('the bank of today has the heights of the laser survey: porch, wings, house, tiled storey; the corner of 1934 has none of it', () => {
  const top = (year: number, x: number, z: number, r = 1.2) => Math.max(...drawn(row('corner'), 1, year).filter(({ p }) => Math.hypot(p.x - x, p.z - z) < r).map(({ p }) => p.y)) - 20.7;
  for (const [x, z, y] of [[65.6, 19, 11.1], [38.7, 19.8, 14.6], [82.9, -6.7, 14.6], [79.4, -12.3, 15.6], [58.4, 5.4, 19.8], [70.3, -12.7, 19.8]]) assert.ok(Math.abs(top(2026, x, z) - y) < 0.05, `${x} ${z}: ${top(2026, x, z)}`);
  assert.ok(Math.max(...drawn(row('corner'), 1, 1934).map(({ p }) => p.y)) < 20.7 + 16);
});
