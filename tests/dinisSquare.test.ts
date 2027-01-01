import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { frameOf, MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument, Street } from '../lib/town/city.ts';
import { BALL, FLIGHTS, HALF, ISLAND, LEVELS, PARAPET, dinisPaving, monumentalSteps } from '../lib/town/monuments/dinis.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { liftOf } from '../lib/town/paving.ts';
import { v3 } from '../src/world3d/landmarks/meshKit.ts';
import { monumentalGround } from '../scripts/town/monumentalGround.mjs';

// Praça de D. Dinis and the Escadas Monumentais: sites/coimbra-timeline/dossiers/year-1960/praca-dom-dinis.md.
const way = (JSON.parse(readFileSync(new URL('../data/streets.json', import.meta.url), 'utf8')) as Street[]).find((s) => s.id === 'escadas-monumentais')!;
const stair = (detail: Detail, land = (_x: number) => 60) => { const kit = new MeshKit(); monumentalSteps(kit, way, land, detail); return [...kit.finish()]; };
const island = (detail: Detail, year: number) => { const kit = new MeshKit(); dinisPaving(kit, () => 99, detail, year); return new Map(kit.finish()); };

test('five flights of 25 steps one can climb, with landings between, as the laser survey has them', () => {
  FLIGHTS.forEach(([a, b], i) => {
    const rise = (LEVELS[i] - LEVELS[i + 1]) / 25, tread = (b - a) / 25;
    assert.ok(rise > 0.15 && rise < 0.18, `riser ${rise}`); assert.ok(tread > 0.33 && tread < 0.37, `tread ${tread}`);
    if (i) assert.ok(a - FLIGHTS[i - 1][1] > 3.5 && a - FLIGHTS[i - 1][1] < 4.5);
  });
});

test('the stair keeps its breadth, and the balls stand outside it, 3.7 m across and 8 m high', () => {
  assert.ok(Math.abs(way.width - 2 * (HALF + PARAPET)) < 0.1);
  for (const detail of [0, 1, 2] as const) {
    let high = -Infinity, across: number[] = [];
    for (const [, g] of stair(detail)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { high = Math.max(high, p.getY(i)); if (p.getY(i) > LEVELS[0] + 7) across.push(p.getZ(i)); } }
    assert.ok(Math.abs(high - LEVELS[0] - BALL.middle - BALL.radius) < 0.05, `top ${high}`);
    const north = across.filter((z) => z < 112), south = across.filter((z) => z > 112);
    assert.ok(north.length && south.length); assert.ok(Math.min(...south) - Math.max(...north) > 2 * HALF - 0.5);
  }
});

test('no step is buried where the map has the land too high', () => {
  const kit = stair(0, (x) => (x > 340 ? 78 : 60)), low = Math.min(...[...kit].filter(([k]) => k === 'marble').flatMap(([, g]) => { const p = g.getAttribute('position'); return Array.from({ length: p.count }, (_, i) => p.getY(i)); }));
  assert.ok(low > 78);
});

test('grass round the king in 1960 and paving today; the courses lie inside the island', () => {
  assert.ok(island(0, 1960).has('lawn')); assert.ok(!island(0, 2026).has('lawn'));
  for (const year of [1960, 2026]) for (const detail of [0, 1, 2] as const) for (const [name, g] of island(detail, year)) {
    assert.ok(name in PALETTE, name);
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) - ISLAND.middle[0], z = p.getZ(i) - ISLAND.middle[1], s = x * Math.cos(ISLAND.turn) + z * Math.sin(ISLAND.turn), u = z * Math.cos(ISLAND.turn) - x * Math.sin(ISLAND.turn); assert.ok(Math.abs(u) < ISLAND.round + 0.05 && s < ISLAND.long + 0.05 && s > -ISLAND.round - 0.05, `${name} ${s} ${u}`); assert.ok(p.getY(i) < 99.4); }
  }
});

test('the relief is mended only round the stair and only from its building on', () => {
  assert.equal(monumentalGround(290, 100, 90, 1934), 90); assert.equal(monumentalGround(0, 0, 50), 50); assert.ok(Math.abs(monumentalGround(284, 91, 90) - 97.5) < 1.2);
});

test('the round step of our day comes out of the mosaic all round the king, though the square slopes', () => {
  const it = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find((m) => m.id === 'dom-dinis')!;
  const square = (JSON.parse(readFileSync(new URL('../data/streets.json', import.meta.url), 'utf8')) as Street[]).find((s) => s.id === 'largo-dom-dinis')!;
  const m = frameOf(it.at, it.turn, 0), slope = (x: number, z: number) => 99 + 0.03 * (x - 215) + 0.02 * (z - 120);
  for (const detail of [0, 1] as const) {
    const king = new MeshKit(), mosaic = new MeshKit(), lift = liftOf(square, detail); let top = -Infinity, high = -Infinity;
    MONUMENTS[it.kind](king, it, (x, z) => { const p = v3(x, 0, z).applyMatrix4(m); return slope(p.x, p.z); }, detail, 2026);
    dinisPaving(mosaic, (x, z) => slope(x, z) + lift, detail, 2026);
    for (const [k, g] of king.finish()) if (k === 'paving') { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) top = Math.max(top, p.getY(i)); }
    for (const [, g] of mosaic.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) if (Math.hypot(p.getX(i) - 215.1, p.getZ(i) - 120.8) < 3.6) high = Math.max(high, p.getY(i)); }
    assert.ok(top > high + 0.02 && top < high + 0.25, `detail ${detail}: step ${top}, mosaic ${high}`);
  }
});
