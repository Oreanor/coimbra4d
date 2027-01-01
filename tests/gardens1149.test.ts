import assert from 'node:assert/strict';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { gardenCorners, gardenSeeds, gardenWalls } from '../lib/town/gardens1149.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { House } from '../lib/town/city.ts';
import { openings } from '../lib/town/houses.ts';
import { todayOutlines } from '../scripts/town/seen.mjs';

// Garden walls, gates and fences between the surveyed houses, ticket 1149.
const house = (seed: number) => ({ seed, floor: 80, outline: [[0, 0], [1, 0], [1, 1]] }) as unknown as House;
// the street and the gardens as the laser has them, close enough to hold the walls up
const ground = (x: number, z: number) => x < 405 ? 76 : x < 500 ? 74 : x < 575 ? 74 + (x - 515) * .15 : 83.4 + (x - 582) * .1;
const built = (seed: number, detail: 0 | 1 | 2) => { const kit = new MeshKit(); gardenWalls(kit, house(seed), detail, ground); return kit.parts; };
const faces = (parts: Map<string, number[]>) => [...parts.values()].reduce((n, p) => n + p.length / 18, 0);

test('every wall is drawn in finishes of the palette and without broken numbers', () => {
  for (const seed of gardenSeeds) for (const detail of [0, 1, 2] as const) {
    const parts = built(seed, detail); assert.ok(faces(parts) > 10, `${seed} at ${detail}`);
    for (const [finish, p] of parts) { assert.ok(finish in PALETTE, `${seed}: ${finish}`); assert.ok(p.every(Number.isFinite), `${seed}: ${finish}`); }
  }
});

test('every wall keeps to the line it was surveyed on', () => { // (the deepest, a slab over a gate, goes back two metres)
  for (const seed of gardenSeeds) { const c = gardenCorners(seed), lo = [0, 1].map(k => Math.min(...c.map(p => p[k])) - 2.1), hi = [0, 1].map(k => Math.max(...c.map(p => p[k])) + 2.1);
    for (const [finish, p] of built(seed, 0)) for (let i = 0; i < p.length; i += 6) assert.ok(p[i] > lo[0] && p[i] < hi[0] && p[i + 2] > lo[1] && p[i + 2] < hi[1], `${seed} ${finish}: ${p[i].toFixed(1)} ${p[i + 2].toFixed(1)}`); }
});

test('farther off the walls are simpler', () => {
  for (const seed of gardenSeeds) { const [a, b, c] = ([0, 1, 2] as const).map(d => faces(built(seed, d))); assert.ok(a >= b && b >= c, `${seed}: ${a} ${b} ${c}`); assert.ok(a < 9000, `${seed}: ${a}`); }
});

test('the old garden of Rua Venâncio Rodrigues stands over the street and its wall is higher', () => {
  const p = built(1513218098, 0), ys = (finish: string) => { const a = p.get(finish)!; return a.filter((_, i) => i % 6 === 1); };
  assert.ok(Math.min(...ys('lawn')) > 79 && Math.max(...ys('lawn')) < 80.45); assert.ok(Math.max(...ys('limeWarm')) > 80.4); assert.ok(Math.max(...ys('iron')) > 82.4);
});

test('a house without a garden of this list gets nothing', () => assert.equal(built(12345, 0).size, 0));

test('the store at the corner of Rua do Arnado keeps its three gates, and its end stands where the laser has it', () => {
  const p = (todayOutlines() as { ring: [number, number][]; floors: number; front: House['front'] }[])[494], [a, b] = p.ring;
  const h = { seed: 1955683508, built: 1920, w: Math.hypot(b[0] - a[0], b[1] - a[1]), d: 14, turn: 0, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], outline: p.ring, floors: p.floors, floor: 21.33, foot: 20.6, front: p.front } as unknown as House;
  const [gates, windows] = openings(new MeshKit(), h, 2026)[3].floors;
  assert.equal(gates.length, 3); for (const g of gates) assert.ok(g.half > .8 && g.y1 > 3.5, `${g.half} x ${g.y1}`); assert.equal(windows.length, 3);
  assert.ok(Math.hypot(a[0] + 707.4, a[1] + 483.1) < .1);
});
