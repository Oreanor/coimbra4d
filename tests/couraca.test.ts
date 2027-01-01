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

test('Calçada keeps the passage open in every view, with the two pointed roofs confined to 1570', () => {
  for (const year of [1500, 1570, 1660, 1777]) for (const detail of [0, 1, 2] as const) {
    const m = all.find(o => o.kind === 'archHouse' && o.from <= year && (o.to ?? Infinity) > year)!;
    const kit = new MeshKit();
    COURACA[m.kind](kit, m, slope, detail, year);
    let peaks = 0, crown = 0;
    for (const [material, geometry] of kit.finish()) {
      const p = geometry.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        if (material === 'tile' && y > m.size[2] + 1) peaks |= x > 0 ? 1 : 2;
        if (Math.abs(x) < 1.8) assert.ok(y > 3.8, year + ' opening ' + detail);
        if (Math.abs(x) < .05 && Math.abs(y - Number(m.look?.high)) < .02) crown |= z < -1 ? 1 : 2;
      }
    }
    assert.equal(peaks, year === 1570 ? 3 : 0);
    assert.equal(crown, 3, year + ' crown ' + detail);
  }
});

test('the steps of the pillory on the square stand on the land, wherever it lies to the floor', () => {
  for (const it of all.filter((m) => m.kind === 'pillory' && m.look?.state)) for (const detail of [0, 1, 2] as const) for (const lift of [0, 0.6]) {
    const land = (x: number, z: number) => lift + 0.1 * x - 0.05 * z, kit = new MeshKit(); COURACA.pillory(kit, it, land, detail, it.from);
    const p = kit.finish().get('stoneOld')!.getAttribute('position'), [w, d] = it.size;
    for (const x of [-w / 2, w / 2]) for (const z of [0, -d]) {
      const up = Array.from({ length: p.count }, (_, i) => i).filter((i) => Math.hypot(p.getX(i) - x, p.getZ(i) - z) < 0.01).map((i) => p.getY(i));
      assert.ok(Math.max(...up) > land(x, z) + 0.05, `${it.id}, detail ${detail}: the lowest step is under the ground`); assert.ok(Math.min(...up) < land(x, z), `${it.id} hangs`);
    }
  }
});
