import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { AXIS, bedRings, churchCuts, EAST_END, FACE, OLD_LANDING, PLATFORM, SILL, SOUTH_SIDE, STAIR, stairAt, STEPS, stepsAt, stepsPoint, streetAt } from '../lib/town/monuments/trindadeChurchPlan.ts';
import { buildWay } from '../lib/town/ways.ts';
import { Solids } from '../lib/town/solids.ts';
import { toLngLat } from '../lib/town/coordinates.ts';

// The church against the laser survey of 2024 and the drawings of 2010-16 (dossiers/trindade-church.md), heights over 82.60 m.
const it = JSON.parse(readFileSync('data/monuments.json', 'utf8')).find((m: { id: string }) => m.id === 'trindade-church');
const world = (x: number, z: number) => { const a = it.turn * Math.PI / 180; return [it.at[0] - Math.cos(a) * x + Math.sin(a) * z, it.at[1] - Math.sin(a) * x - Math.cos(a) * z] as const; };
type Point = { key: string; x: number; y: number; z: number };
const hill = (x: number) => -0.17 * x;
function points(year: number, detail: 0 | 1 | 2) {
  const kit = new MeshKit(), all: Point[] = [];
  MONUMENTS[it.kind](kit, it, hill, detail, year);
  for (const [key, g] of kit.finish()) { const a = g.getAttribute('position'); for (let i = 0; i < a.count; i++) all.push({ key, x: a.getX(i), y: a.getY(i), z: a.getZ(i) }); }
  return all;
}

test('the church has the surveyed ridge, belfry and south cornice at every detail', () => {
  for (const year of [1660, 1777, 1873, 1934, 2026]) for (const detail of [0, 1, 2] as const) {
    const all = points(year, detail), top = (keys: string[], x0: number, x1: number, z0: number, z1: number) => Math.max(...all.filter((p) => keys.includes(p.key) && p.x >= x0 && p.x <= x1 && p.z >= z0 && p.z <= z1).map((p) => p.y));
    const near = (value: number, want: number, what: string, by = 0.35) => assert.ok(Math.abs(value - want) <= by, `${what}, ${year}, detail ${detail}: ${value} for ${want}`);
    assert.ok(all.every((p) => PALETTE[p.key as keyof typeof PALETTE] && [p.x, p.y, p.z].every(Number.isFinite)), [...new Set(all.map((p) => p.key))].filter((k) => !PALETTE[k as keyof typeof PALETTE]).join());
    assert.ok(all.length / 3 <= [15000, 3000, 300][detail], `${all.length / 3} triangles`);
    near(top(year >= 2010 ? ['marble'] : ['tile'], AXIS - 0.2, AXIS + 0.2, -30, 1), 18.2, 'ridge'); near(top(year >= 2010 ? ['marble'] : ['tile'], -6.6, -5.8, -1.9, -0.9), 19.85, 'belfry'); // its low roof is surveyed at 102.4 over the sea
    near(top(['stone'], SOUTH_SIDE + 0.2, SOUTH_SIDE + 0.5, -24, 1.4), 13.75, 'south cornice', 0.2);
    // the nave ends at the block of the college, no lower chancel behind it
    assert.ok(!all.some((p) => p.y < 14 && p.z < EAST_END - 0.5), 'no low chancel');
  }
});

test('the gallery over the Couraça stood until the fall of 1988', () => {
  const roofed = (year: number) => points(year, 0).some((p) => p.key === 'tile' && p.x > 8.5 && p.z < -10), rail = (year: number) => points(year, 0).some((p) => p.key === 'iron' && p.y > 8);
  assert.deepEqual([1660, 1777, 1934, 1987, 1990, 2026].map(roofed), [true, true, true, true, false, false]); assert.deepEqual([1934, 2026].map(rail), [true, false]);
});

test('till the works one climbs from the Couraça along the front to the door, level with the lane, and not into the church', () => {
  for (const year of [1660, 1934]) {
    const s = new Solids({ year, houses: [], monuments: [it], walls: [] } as never), z = FACE + 1.5;
    let last = -1.6;
    for (let x = STAIR[1] - 0.1; x > PLATFORM[0] + 0.1; x -= 0.2) {
      const h = s.raisedFloor(...world(x, z), it.floor + hill(x))! - it.floor; assert.ok(Math.abs(h - last) < 0.32, `${x}: ${h} after ${last}`);
      assert.equal(s.blocked(toLngLat(...world(x, z)), it.floor + h + 1.6, () => it.floor + hill(x)), false, `stair ${x}`); last = h;
      if (Math.abs(x - AXIS) < 2) assert.ok(Math.abs(h - SILL) < 0.02);
    }
    assert.ok(Math.abs(last - SILL) < 0.02, 'the platform lies at the sill to its end in the north');
    for (const [x, q] of [[0, -4], [8, -12], [-6, -20]]) assert.ok(s.blocked(toLngLat(...world(x, q)), it.floor + 3.4, () => it.floor), `${x},${q}`);
  }
});

test('the old stair is two flights with a landing between them, and a post there', () => {
  const tread = (x: number) => Math.max(...points(1934, 0).filter((p) => p.key === 'stone' && Math.abs(p.x - x) < 0.2 && p.z > FACE + 0.1 && p.z < FACE + 2.7 && p.y < 2.2).map((p) => p.y)), { from, to } = OLD_LANDING;
  assert.ok(tread(from + 0.1) - tread(to - 0.1) < 0.25 && stairAt(from) - stairAt(to) < 0.15, 'nearly level');
  assert.ok(SILL - stairAt(from) > 1.4 && stairAt(to) - stairAt(STAIR[1]) > 1.4, 'a flight over it and one below');
  for (const x of [STAIR[0], to - 0.2, STAIR[1]]) assert.ok(points(1934, 0).some((p) => p.key === 'stone' && Math.abs(p.x - x) < 0.31 && p.z > FACE + 2.6 && p.z < FACE + 3.25 && Math.abs(p.y - stairAt(x) - 0.9) < 0.02), `post at ${x}`);
});

test('since the works two flights go down along the lane between the beds, askew to the front as the laser survey has them', () => {
  // corners and heights: dossiers/trindade-church/measures-review-2.md
  for (const [u, y, church, street] of [[0, 1.15, [2.46, 4.42], [3.32, 6.77]], [STEPS.land[0], -0.5, [5.23, 3.42], [6.09, 5.77]], [STEPS.land[1], -0.5, [6.36, 3.01], [7.22, 5.35]], [STEPS.foot, -1.62, [8.29, 2.3], [9.14, 4.65]]] as const)
    for (const [v, want] of [[0, church], [STEPS.wide, street]] as const) { const [x, z] = stepsPoint(u, v); assert.ok(Math.hypot(x - want[0], z - want[1]) < 0.1, `${u},${v}: ${x}; ${z}`); assert.ok(Math.abs(stepsAt(x, z) - y) < 0.01); }
  const s = new Solids({ year: 2026, houses: [], monuments: [it], walls: [] } as never);
  let last: number = STEPS.low;
  for (let u = STEPS.foot - 0.05; u > 0.05; u -= 0.2) {
    const [x, z] = stepsPoint(u, STEPS.wide / 2), h = s.raisedFloor(...world(x, z), it.floor + hill(x))! - it.floor; assert.ok(h >= last - 0.001 && h - last < 0.25, `${u}: ${h} after ${last}`);
    assert.equal(s.blocked(toLngLat(...world(x, z)), it.floor + h + 1.6, () => it.floor + hill(x)), false, `steps ${u}`); last = h;
  }
  assert.ok(Math.abs(last - STEPS.high) < 0.15); // (the last place is up to 0.2 m short of the top)
  // the hill stands a metre over the street at their foot: one goes on the paving at the surveyed height, and at its edge on the land
  const walk = (x: number, z: number, land: number) => s.raisedFloor(...world(x, z), it.floor + land)! - it.floor;
  for (const [x, z, y] of [[9, 3, -1.6], [10, 3, -1.8], [10, 5, -2]]) assert.ok(Math.abs(walk(x, z, -0.7) - y) < 0.2, `street ${x},${z}: ${walk(x, z, -0.7)}`);
  assert.ok(Math.abs(walk(12.98, 5, -2) + 2) < 0.02);
  assert.ok(Math.abs(walk(...stepsPoint(STEPS.foot - 0.1, 1), -0.5) - STEPS.low) < 0.1, 'on the lowest step, not on the hill over it');
  // the beds are in the way, and the hill is left out under them
  for (const ring of bedRings()) { const x = ring.reduce((n, p) => n + p[0], 0) / 4, q = ring.reduce((n, p) => n + p[1], 0) / 4; assert.ok(s.blocked(toLngLat(...world(x, q)), it.floor + STEPS.low + 1.6, () => it.floor + STEPS.low), `bed ${x},${q}`); }
  assert.deepEqual([1570, 1660, 1934, 2026].map((year) => churchCuts.filter((c) => year >= c.from && year < c.to).length), [0, 3, 3, 7]);
  for (const [year, bushes] of [[1934, false], [2026, true]] as const) assert.equal(points(year, 0).some((p) => p.key === 'hedge'), bushes);
});

test('the paving of the Couraça goes down to the foot of the steps, not over them', () => {
  // the hill of the relief stands a metre over the surveyed street there
  const way = JSON.parse(readFileSync('data/streets.json', 'utf8')).find((w: { id: string }) => w.id === 'couraca-de-lisboa'), land = it.floor - 0.7, kit = new MeshKit(), local = (e: number, n: number) => { const a = it.turn * Math.PI / 180, x = e - it.at[0], z = n - it.at[1]; return [-Math.cos(a) * x - Math.sin(a) * z, Math.sin(a) * x - Math.cos(a) * z]; };
  buildWay(kit, way, () => land, 0, 2026, [way]);
  let seen = 0, far = 0;
  for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) {
    const [x, z] = local(p.getX(i), p.getZ(i)), y = p.getY(i) - it.floor;
    if (y < -3) continue; // the skirt under it
    if (x > 8.3 && x < 10.8 && z > 1 && z < 4.8) { seen++; assert.ok(Math.abs(y - streetAt(x, z)) < 0.25, `${x.toFixed(1)},${z.toFixed(1)}: ${y.toFixed(2)} for ${streetAt(x, z).toFixed(2)}`); }
    if (Math.abs(z) > 14 && Math.abs(z) < 40) { far++; assert.ok(y > -0.75 && y < -0.5, `${z}: ${y}`); }
  } }
  assert.ok(seen > 5 && far > 20, `${seen}, ${far}`);
});

// Medians of the laser survey of July 2024 in the frame of the church (dossiers/trindade-church.md): x to the south, z to the west, height over 82.60 m.
const SURVEY: [string, number, number, number][] = [
  ['ridge', 0.5, -11, 18.07], ['north slope', -1.6, -11, 16.83], ['its foot', -3.3, -12, 15.83], ['south slope', 3, -11, 16.92], ['its foot', 6, -11, 15], ['terrace', 7.6, -11, 14], ['parapet', 9, -11, 14.55],
  ['roof of the library', -6, -12, 17.33], ['its edge to the glass', -7.3, -12, 17.33], ['belfry', -6.2, -1.2, 19.8],
];
test('the present church lies on the laser survey: ridge, both slopes, terrace, parapet and the roof of the library', () => {
  const kit = new MeshKit(), tris: Point[][] = [];
  MONUMENTS[it.kind](kit, it, hill, 0, 2026);
  for (const [key, g] of kit.finish()) { const a = g.getAttribute('position'); for (let i = 0; i < a.count; i += 3) tris.push([0, 1, 2].map((j) => ({ key, x: a.getX(i + j), y: a.getY(i + j), z: a.getZ(i + j) }))); }
  for (const [what, x, z, want] of SURVEY) {
    let y = -Infinity;
    for (const [a, b, c] of tris) {
      const d = (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x); if (Math.abs(d) < 1e-9) continue;
      const u = ((x - a.x) * (c.z - a.z) - (z - a.z) * (c.x - a.x)) / d, v = ((b.x - a.x) * (z - a.z) - (b.z - a.z) * (x - a.x)) / d;
      if (u >= 0 && v >= 0 && u + v <= 1) y = Math.max(y, a.y + u * (b.y - a.y) + v * (c.y - a.y));
    }
    assert.ok(Math.abs(y - want) < 0.25, `${what}: ${y.toFixed(2)} for ${want}`);
  }
});
