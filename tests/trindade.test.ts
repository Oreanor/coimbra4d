import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { collegeLevels } from '../lib/town/monuments/collegeLevels.ts';
import { CLOISTER, court, DOOR, DOOR_SILL, GATE, YARD } from '../lib/town/monuments/trindadePlan.ts';
import { Solids } from '../lib/town/solids.ts';
import { toLngLat } from '../lib/town/coordinates.ts';

// The college against the laser survey of 2024 (dossiers/trindade.md), heights over 90.70 m, x to the west, z to the street in the north.
const it = JSON.parse(readFileSync('data/monuments.json', 'utf8')).find((m: { id: string }) => m.id === 'trindade');
const world = (x: number, z: number) => { const a = it.turn * Math.PI / 180; return [it.at[0] - Math.cos(a) * x + Math.sin(a) * z, it.at[1] - Math.sin(a) * x - Math.cos(a) * z] as const; };
const YEARS = [1577, 1660, 1777, 1873, 1934, 2026];
type Point = { key: string; x: number; y: number; z: number };
function points(year: number, detail: 0 | 1 | 2) {
  const kit = new MeshKit(), all: Point[] = [];
  MONUMENTS[it.kind](kit, it, () => -3, detail, year);
  for (const [key, g] of kit.finish()) { const a = g.getAttribute('position'); for (let i = 0; i < a.count; i++) all.push({ key, x: a.getX(i), y: a.getY(i), z: a.getZ(i) }); }
  return all;
}

test('the ranges of the Trinity keep the surveyed eaves and ridges at every detail', () => {
  for (const year of YEARS) for (const detail of [0, 1, 2] as const) {
    const all = points(year, detail), roof = year >= 2010 ? 'marble' : 'tile', top = (x0: number, x1: number, z0: number, z1: number) => Math.max(...all.filter((p) => p.key === roof && p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1).map((p) => p.y));
    const near = (value: number, want: number, what: string, by = 0.35) => assert.ok(Math.abs(value - want) <= by, `${what}, ${year}, detail ${detail}: ${value} for ${want}`);
    assert.ok(all.every((p) => PALETTE[p.key as keyof typeof PALETTE] && [p.x, p.y, p.z].every(Number.isFinite)), [...new Set(all.map((p) => p.key))].filter((k) => !PALETTE[k as keyof typeof PALETTE]).join());
    assert.ok(all.length / 3 <= [15000, 3000, 300][detail], `${all.length / 3} triangles`);
    near(top(-36, -32, -30, -3), 10.26, 'east wing'); near(top(33, 39, -20, 0), 10.09, 'west range');
    if (year >= 2010) near(top(8, 14, -30, -5), 10.59, 'cross block'); // its ridge is surveyed at x 11.4
    // the yard is closed by a wall alone in the south, and a quarter of the height of the ranges
    assert.ok(!all.some((p) => p.key === roof && p.x > -29 && p.x < 1.5 && p.z < -10), 'no south range');
  }
});

test('the east walk of the cloister was low until the 19th century and the south one until the library', () => {
  const inside = (year: number, x: number, z: number, nx: number, nz: number) => Math.max(...points(year, 0).filter((p) => p.key === 'white' && Math.abs(p.x - x) < 0.05 && Math.abs(p.z - z) < 0.05 && nx + nz !== 0).map((p) => p.y));
  assert.deepEqual([1660, 1777, 1873].map((y) => inside(y, court[2], court[1], 1, 0) > 8), [true, true, true]);
  assert.deepEqual([1660, 1777, 1873].map((y) => inside(y, court[0], court[1], 1, 0) > 8), [false, true, true]);
  assert.deepEqual([1660, 1777].map((y) => points(y, 0).some((p) => p.key === 'white' && Math.abs(p.x - court[0]) < 0.01 && p.z < -5 && p.z > -15 && p.y > 5)), [false, false]);
});

test('one walks in by the porter’s door to the cloister and by the carriage gate to the yard, and through no wall', () => {
  for (const year of [1660, 1777, 2026]) {
    const s = new Solids({ year, houses: [], monuments: [it], walls: [] } as never), hill = () => it.floor + (-1.5), floor = (x: number, z: number) => s.raisedFloor(...world(x, z), hill())! - it.floor, stopped = (x: number, z: number, y: number) => s.blocked(toLngLat(...world(x, z)), it.floor + y + 1.6, hill);
    let last = DOOR_SILL;
    for (let x = 39.8; x > 32.6; x -= 0.2) { const h = floor(x, DOOR); assert.ok(Math.abs(h - last) < 0.32, `${x}: ${h}`); assert.equal(stopped(x, DOOR, h), false, `door passage ${x}, ${year}`); last = h; }
    for (const [x, z] of [[26, -10], [18.7, -10], [26, -17.4], [33.6, -8]]) { assert.ok(Math.abs(floor(x, z) - CLOISTER) < 0.06, `${x},${z}: ${floor(x, z)}`); assert.equal(stopped(x, z, CLOISTER), false, `${x},${z} in ${year}`); }
    assert.ok(stopped(court[0], court[1], CLOISTER), 'corner pier'); assert.ok(stopped(37.8, -8, CLOISTER), 'the lodge'); assert.ok(stopped(10, -20, YARD), 'the cross block');
    for (let x = -37.8; x < -20; x += 0.2) assert.equal(stopped(x, GATE, YARD), false, `gate ${x}, ${year}`);
    assert.ok(Math.abs(floor(-15, -20) - YARD) < 0.05); assert.ok(stopped(-34, -12, YARD), 'east wing'); assert.ok(stopped(-14, -32.8, YARD), 'yard wall');
  }
});

test('the hill is cut to the level of the yard and of the cloister and no farther', () => {
  const cut = collegeLevels.find((c) => c.id === 'trindade')!, at = (x: number, z: number) => cut.cutAt(...world(x, z));
  assert.deepEqual([...it.at, it.turn, it.floor], [cut.x, cut.z, cut.turn, cut.floor]);
  assert.ok(at(26, -10)! < it.floor + CLOISTER && at(26, -10)! > it.floor + CLOISTER - 0.1); assert.ok(at(-10, -20)! < it.floor + YARD && at(-10, -20)! > it.floor);
  for (const [x, z] of [[0, 1], [41, -10], [10, -20], [-34, -10], [0, -37]]) assert.equal(at(x, z), null);
});
