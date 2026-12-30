import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

// The church of 1724 against the laser survey of 2024 (dossiers/santa-justa.md), heights over 34.30 m.
const it = JSON.parse(readFileSync('data/monuments.json', 'utf8')).find((m: { id: string }) => m.id === 'santa-justa');
type P = [number, number, number];
function points(year: number, detail: 0 | 1 | 2) {
  const kit = new MeshKit(), all: { key: string; p: P }[] = [];
  MONUMENTS[it.kind](kit, it, () => -1, detail, year);
  for (const [key, g] of kit.finish()) { const a = g.getAttribute('position'); for (let i = 0; i < a.count; i++) all.push({ key, p: [a.getX(i), a.getY(i), a.getZ(i)] }); }
  return all;
}
const top = (list: { p: P }[]) => Math.max(...list.map(({ p }) => p[1]));

test('Santa Justa keeps the surveyed width, cornices, domes and ridges at every detail', () => {
  for (const detail of [0, 1, 2] as const) {
    const all = points(1934, detail), near = (value: number, want: number, by: number, what: string) => assert.ok(Math.abs(value - want) <= by, `${what}, detail ${detail}: ${value} for ${want}`);
    assert.ok(all.every(({ key, p }) => PALETTE[key as keyof typeof PALETTE] && p.every(Number.isFinite)));
    assert.ok(all.length / 3 <= [15000, 3000, 300][detail]);
    const wall = all.filter(({ key, p }) => key === 'white' && p[2] > -3.8 && p[1] < 14);
    near(Math.min(...wall.map(({ p }) => p[0])), -12.4, 0.15, 'left wall'); near(Math.max(...wall.map(({ p }) => p[0])), 5.5, 0.15, 'right wall');
    near(top(all), 26.3, 0.35, 'cross');
    near(top(all.filter(({ key, p }) => key === 'limeGrey' && p[1] > 17)), 22, 0.4, 'domes');
    for (const [z0, z1, want] of [[-26.9, -3.5, 20.2], [-38.2, -27, 18.6], [-41.5, -38.3, 17.2]]) near(top(all.filter(({ key, p }) => key === 'tile' && p[2] > z0 && p[2] < z1)), want, 0.3, 'ridge');
  }
});

test('the friars’ house of 1946 stands beside the church only from its own time on', () => {
  const before = (year: number) => points(year, 0).some(({ key, p }) => key === 'tile' && p[0] > 7 && p[2] > -15);
  assert.deepEqual([1777, 1873, 1934, 2026].map(before), [false, false, false, true]);
});
