import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';
import { COURACA } from '../lib/town/monuments/couraca.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { bounds } from './solid.ts';

// The way in from the bridge: gate, pillory, chapel, Arco da Alegria, the college's bay on the old tower.
const all = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter((m) => m.kind in COURACA);
const slope = (x: number, z: number) => 0.05 * x - 0.04 * z;

test('every kind of the Couraça is asked for by the town', () => {
  assert.deepEqual(Object.keys(COURACA).filter((kind) => !all.some((m) => m.kind === kind)), []);
});

test('known materials, whole numbers, feet in the ground, within the size asked, few triangles from afar', () => {
  for (const it of all) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), points: number[] = [], at = `${it.id}, detail ${detail}`; COURACA[it.kind](kit, it, slope, detail, it.from);
    for (const [name, geometry] of kit.finish()) { assert.ok(PALETTE[name], `${at}: no colour ${name}`); points.push(...geometry.getAttribute('position').array); }
    assert.ok(points.length && points.every(Number.isFinite), at);
    const [low, high] = bounds(points, 1), [w, d, h] = it.size;
    assert.ok(low < -0.3, `${at} hangs at ${low}`); assert.ok(high < h + 1.6 && high > h * 0.8, `${at} is ${high} high, asked ${h}`);
    assert.ok(bounds(points, 0).every((x) => Math.abs(x) < w / 2 + 1.5), `${at} is too wide`); assert.ok(bounds(points, 2)[0] > -d - 1.5 && bounds(points, 2)[1] < (it.kind === 'alegriaArch' ? 8 : 3), `${at} is too deep`); // (the arch has a forecourt)
    assert.ok(points.length / 9 <= [6000, 3000, 300][detail], `${at}: ${points.length / 9} triangles`);
  }
});
