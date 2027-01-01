import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { COURT, FACE } from '../lib/town/monuments/jeronimoPlan.ts';
import { Solids } from '../lib/town/solids.ts';
import { toLngLat } from '../lib/town/coordinates.ts';

// The entrance range and the cloister against the laser survey of 2024 and the dates in Lobo 1999 (dossiers/sao-jeronimo.md), heights over 105.40 m.
const all = JSON.parse(readFileSync('data/monuments.json', 'utf8')), of = (id: string) => all.find((m: { id: string }) => m.id === id);
const house = (year: number) => of(year < 1720 ? 'sao-jeronimo' : 'sao-jeronimo-1720');
type Point = { key: string; x: number; y: number; z: number };
function points(m: any, year: number, detail: 0 | 1 | 2) {
  const kit = new MeshKit(), out: Point[] = []; MONUMENTS[m.kind](kit, m, () => 0, detail, year);
  for (const [key, g] of kit.finish()) { const a = g.getAttribute('position'); for (let i = 0; i < a.count; i++) out.push({ key, x: a.getX(i), y: a.getY(i), z: a.getZ(i) }); }
  return out;
}
const top = (p: Point[], keys: string[], x0: number, x1: number, z0: number, z1: number) => Math.max(...p.filter((q) => keys.includes(q.key) && q.x >= x0 && q.x <= x1 && q.z >= z0 && q.z <= z1).map((q) => q.y));
const near = (v: number, want: number, what: string, by = 0.3) => assert.ok(Math.abs(v - want) <= by, `${what}: ${v} for ${want}`);

test('from the works of the 1920s the entrance range is a storey higher and the cloister lies under a terrace', () => {
  for (const year of [1660, 1777, 1873, 1934, 2026]) for (const detail of [0, 1, 2] as const) {
    const p = points(house(year), year, detail), late = year > 1928, what = `${year}, detail ${detail}`;
    assert.ok(p.every((q) => PALETTE[q.key as keyof typeof PALETTE] && [q.x, q.y, q.z].every(Number.isFinite)), [...new Set(p.map((q) => q.key))].join());
    assert.ok(p.length / 3 <= [18000, 3000, 300][detail], `${what}: ${p.length / 3} triangles`);
    near(top(p, ['tile'], -1, 1, -12, 2), late ? 20 : 16.6, `ridge, ${what}`); near(top(p, ['tile'], -20, -8, -3.5, 4.8), 16, `stair hall, ${what}`);
    const deck = p.filter((q) => q.key === 'paving' && q.y > 5); assert.equal(deck.length > 0, late, what); for (const q of deck) near(q.y, 11.2, `terrace, ${what}`, 0.1);
    assert.equal(p.some((q) => q.key === 'tile' && q.x > 7 && q.z > -14), !late, `roof over the cloister, ${what}`);
  }
});

test('the dormitory meets the entrance range at one height and keeps clear of the terrace', () => {
  const d = of('sao-jeronimo-dormitory-1920'), p = points(d, 2026, 0);
  near(Math.max(...p.filter((q) => q.key === 'tile').map((q) => q.y)) + d.floor - 105.4, 20.1, 'ridge');
  assert.ok(!p.some((q) => q.x > 26 && q.z > -1.4 && q.y > 5));
});

test('one walks from the street through the hall round the whole cloister and into the court', () => {
  for (const year of [1660, 1777, 1934, 2026]) {
    const m = house(year), s = new Solids({ year, houses: [], monuments: [m], walls: [] } as never), a = m.turn * Math.PI / 180, level = () => m.floor;
    const at = (x: number, z: number) => toLngLat(m.at[0] - Math.cos(a) * x + Math.sin(a) * z, m.at[1] - Math.sin(a) * x - Math.cos(a) * z);
    const free = (x: number, z: number) => assert.equal(s.blocked(at(x, z), m.floor + 1.7, level), false, `${year}: ${x},${z}`);
    const line = (x0: number, z0: number, x1: number, z1: number) => { for (let t = 0; t <= 1; t += 0.02) free(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t); };
    const [l, t, r, b] = COURT, L = 6.6, B = t - 1.7, R = r + 1.35, F = b + 1.7;
    line(0, FACE + 2, 0, -1.2); line(0, -1.2, L, -1.2); line(L, F, L, B); line(L, B, R, B); line(R, B, R, F); line(R, F, L, F);
    assert.ok(s.blocked(at(3.5, 2), m.floor + 1.7, level)); assert.ok(s.blocked(at(-12, 0), m.floor + 1.7, level)); assert.ok(s.blocked(at((l + r) / 2, t - 0.2), m.floor + 0.6, level)); free((l + r) / 2, (t + b) / 2);
  }
});
