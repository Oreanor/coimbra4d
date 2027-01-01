import { laterFrom } from '../scripts/town/laterHouses.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { drawn1960, early1960, outlines1960, works1960 } from '../scripts/town/plan1960.mjs';
import { frontFirst, outlineSeed } from '../scripts/town/plots.mjs';
import { readOutlines } from '../scripts/town/outlines.mjs';
import { pathOf } from '../lib/town/walls.ts';

// The town plan of 1960 and the houses of that year (data/plan-1960.json).
type Outline = { m: [number, number]; built: number; since?: number; stood?: number; age?: [number, number, string]; then?: { year: number } };
const plan = JSON.parse(readFileSync('data/plan-1960.json', 'utf8')) as { open: number[]; early: number[]; drawn: number[][] };
const today = readOutlines(), then = outlines1960(today) as Outline[], at = new Map(then.map((o) => [outlineSeed(o.m), o]));

test('every house the plan speaks of is one of ours, and on one list only', () => {
  const early = new Set(plan.early);
  for (const seed of [...plan.open, ...plan.early]) assert.ok(at.has(seed), `${seed} is no outline of today`);
  assert.deepEqual(plan.open.filter((seed) => early.has(seed)), []);
});

test('open ground of the plan has no house in 1960, and a house that stood has one', () => {
  for (const seed of plan.open) { const o = at.get(seed)!; if (o.then?.year === 1960) continue; /* the air photograph has these houses (ticket 1193) */ assert.ok(o.built > 1960 && !o.since && o.stood === undefined, String(seed)); }
  for (const seed of plan.early) { if (laterFrom(seed) > 1960) continue; /* a block of today seen to be later: the plan has the house before it */ assert.ok(at.get(seed)!.built <= 1960, String(seed)); assert.ok(early1960(seed)); }
  assert.equal(then.length, today.length);
});

test('the buildings gone since have a front first, walls that go round one way and no corner twice', () => {
  for (const { id, outline, floors, from, to } of drawn1960()) {
    const turn = outline.reduce((s: number, [x, z]: number[], i: number) => { const [u, w] = outline[(i + 1) % outline.length]; return s + x * w - u * z; }, 0);
    assert.ok(turn < 0, `${id} goes round the wrong way`); assert.ok(floors >= 1 && floors <= 3 && from <= 1960 && to > 1960, id);
    outline.forEach(([x, z]: number[], i: number) => { const [u, w] = outline[(i + 1) % outline.length]; assert.ok(Math.hypot(u - x, w - z) > 0.3, `${id}: corner ${i}`); });
  }
});

test('no house stands along the aqueduct or is thinner than a wall with a room behind it', () => {
  const walls = JSON.parse(readFileSync('data/walls.json', 'utf8')) as { id: string; line: [number, number][] }[], arches = pathOf(walls.find((w) => w.id === 'aqueduct')!.line);
  for (const { id, outline } of drawn1960()) {
    const far = Math.max(...outline.map(([x, z]: number[]) => arches.nearest([x, z]).away)); assert.ok(far > 4, `${id} lies on the aqueduct`);
    const wide = Math.min(...outline.map(([x, z]: number[], i: number) => { const [u, w] = outline[(i + 1) % outline.length], l = Math.hypot(u - x, w - z), off = outline.map(([a, b]: number[]) => ((a - x) * (w - z) - (b - z) * (u - x)) / l); return l < 1 ? Infinity : Math.max(...off) - Math.min(...off); }));
    assert.ok(wide >= 1.7, `${id}: ${wide.toFixed(1)} m wide`);
  }
});

test('a works of the plan is a hall', () => {
  const [hall, house] = works1960([{ kind: 'hall' }, { kind: 'house' }]) as { built?: number }[]; assert.equal(hall.built, 1950); assert.equal(house.built, undefined);
});

test('an outline written down the other way keeps its front and is turned round', () => {
  const round = (ring: number[][]) => ring.reduce((s, [x, z], i) => { const [u, w] = ring[(i + 1) % ring.length]; return s + x * w - u * z; }, 0);
  const gone = (JSON.parse(readFileSync('data/gone-houses.json', 'utf8')) as { id: string; outline?: number[][]; floors?: number }[]).filter((g) => g.outline && g.floors);
  assert.ok(gone.some((g) => round(g.outline!) > 0), 'the list still has some');
  for (const { id, outline } of gone) {
    const ring = frontFirst(outline!) as number[][]; assert.ok(round(ring) < 0, id); assert.equal(ring.length, outline!.length, id);
    assert.deepEqual(new Set(ring.slice(0, 2).map(String)), new Set(outline!.slice(0, 2).map(String)), `${id}: the front is another side`);
    assert.ok(Math.abs(Math.abs(round(ring)) - Math.abs(round(outline!))) < 1e-6, id);
  }
});
