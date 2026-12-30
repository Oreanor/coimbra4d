import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { TURN } from '../lib/town/monuments/santaRitaPlan.ts';
import { Solids } from '../lib/town/solids.ts';
import { toLngLat } from '../lib/town/coordinates.ts';

// The college against the laser survey of 2024 (dossiers/santa-rita.md), heights over 77.20 m, in the house's own frame.
/** From the frame of the record to the town's. */
const monumentPoint = (m: { at: number[]; turn: number }, x: number, z: number) => { const a = m.turn * Math.PI / 180; return [m.at[0] - Math.cos(a) * x + Math.sin(a) * z, m.at[1] - Math.sin(a) * x - Math.cos(a) * z] as const; };
const it = JSON.parse(readFileSync('data/monuments.json', 'utf8')).find((m: { id: string }) => m.id === 'santa-rita');
type Point = { key: string; x: number; y: number; z: number };
function points(year: number, detail: 0 | 1 | 2) {
  const kit = new MeshKit(), all: Point[] = [], c = Math.cos(TURN), s = Math.sin(TURN);
  MONUMENTS[it.kind](kit, it, () => -1, detail, year);
  for (const [key, g] of kit.finish()) { const a = g.getAttribute('position'); for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); all.push({ key, x: x * c - z * s, y: a.getY(i), z: z * c + x * s }); } }
  return all;
}
const highest = (list: Point[], x0: number, x1: number, z0: number, z1: number, key: string) => Math.max(...list.filter((p) => p.key === key && p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1).map((p) => p.y));

test('Santa Rita is a U with the surveyed ridges at every detail', () => {
  for (const year of [1777, 1873, 1934, 2026]) for (const detail of [0, 1, 2] as const) {
    const all = points(year, detail), near = (value: number, want: number, what: string, by = 0.3) => assert.ok(Math.abs(value - want) <= by, `${what}, ${year}, detail ${detail}: ${value} for ${want}`);
    assert.ok(all.every((p) => PALETTE[p.key as keyof typeof PALETTE] && [p.x, p.y, p.z].every(Number.isFinite)), [...new Set(all.map((p) => p.key))].filter((k) => !PALETTE[k as keyof typeof PALETTE]).join());
    assert.ok(all.length / 3 <= [15000, 3000, 300][detail], `${all.length / 3} triangles`);
    near(highest(all, 16.8, 17, -6, -4.5, 'tile'), 12, 'street range'); near(highest(all, 20, 26, -30, -12, 'tile'), 16.6, 'south wing');
    near(highest(all, -16, -12, -32, -18, 'tile'), 15.95, 'north wing'); near(highest(all, -32, -15, -40, -32, 'tile'), 16.5, 'refectory');
    near(highest(all, -32, -25, -29, -23, detail === 2 ? 'limeAsh' : 'stone'), 18.6, 'kitchen chimney');
    // the yard is open to the rock: no roof between the wings
    assert.ok(!all.some((p) => p.key === 'tile' && p.x > -6.5 && p.x < 15.5 && p.z < -13.5), 'no fourth range');
  }
});

test('the works of 1944-49 squared the north end and rounded the terrace', () => {
  const north = (year: number) => points(year, 0).some((p) => p.key === 'white' && p.x < -26.5 && p.z < -11 && p.z > -13);
  const paved = (year: number) => points(year, 0).some((p) => p.key === 'paving');
  for (const f of [north, paved]) assert.deepEqual([1777, 1873, 1934, 2026].map(f), [false, false, false, true]);
});

test('a walker is kept out of the house and stands on the terrace', () => {
  for (const year of [1934, 2026]) {
    const s = new Solids({ year, houses: [], monuments: [it], walls: [] } as never), low = it.floor - 1, at = (x: number, z: number) => { const c = Math.cos(TURN), n = Math.sin(TURN); return monumentPoint(it, x * c + z * n, z * c - x * n); };
    for (const [x, z] of [[0, 1], [28, -20], [-14, -30], [-24, -36]]) assert.ok(s.blocked(toLngLat(...at(x, z)), low + 1.6, () => low), `${x},${z} in ${year}`);
    assert.equal(s.blocked(toLngLat(...at(0, 2.5)), low + 1.6, () => low), false);
    const [x, z] = at(33, -30); assert.ok(Math.abs(s.raisedFloor(x, z, it.floor + 3)! - it.floor - 3.8) < 0.05);
  }
});
