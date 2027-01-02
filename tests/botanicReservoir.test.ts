import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { reservoirGround } from '../scripts/town/reservoirGround.mjs';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';
import { reliefOf } from '../scripts/town/bake.mjs';
import { groundFrom, MeshKit, type Detail } from '../lib/town/build.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { cutsOf } from '../lib/looks/groundCuts.ts';
import type { Monument } from '../lib/town/city.ts';
import { BACK, RESERVOIR, reservoirPoint, VENTS, wayAt } from '../lib/town/monuments/botanicReservoir.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[], row = all.filter((m) => m.kind === 'botanicReservoir');
const a = RESERVOIR.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), town = (x: number, z: number): [number, number] => [RESERVOIR.at[0] + oz * x + ox * z, RESERVOIR.at[1] - ox * x + oz * z];
const model = (year: number, detail: Detail = 0) => { const kit = new MeshKit(); MONUMENTS.botanicReservoir(kit, row[0], groundFrom(row[0].at, row[0].turn, row[0].floor!, () => 68), detail, year); return kit.finish(); };

test('one reservoir from 1889 on, in the place of the nameless hall', () => {
  assert.equal(row.length, 1); assert.equal(row[0].from, 1889); assert.equal(row[0].to, undefined);
  assert.deepEqual(row[0].at, RESERVOIR.at); assert.equal(row[0].turn, RESERVOIR.turn); assert.equal(row[0].floor, RESERVOIR.floor);
  assert.ok(!all.some((m) => m.id === 'hall-couraca'));
});

test('ten ventilators where the laser has them, four of them larger', () => {
  assert.equal(VENTS.length, 10); assert.equal(VENTS.filter((v) => v[2]).length, 4);
  // the low points over the terrace, laser of 2024
  const seen = [[57.6, 300], [48.8, 298.3], [39.6, 301], [50.6, 306], [41.6, 308.5], [27.6, 303.6], [62.5, 302.5], [29.5, 311.5], [60.5, 295], [33, 306.9]];
  for (const [x, z] of VENTS) { const [px, pz] = town(x, z); assert.ok(seen.some((p) => Math.hypot(p[0] - px, p[1] - pz) < 0.75), `${px.toFixed(1)}, ${pz.toFixed(1)}`); }
});

test('the vaults are bare in 1934 and under earth today', () => {
  assert.ok(model(1934).has('mosaicTaupe') && !model(1934).has('earth')); assert.ok(!model(2026).has('mosaicTaupe') && model(2026).has('earth'));
});

test('the house keeps its measured ridge and every paint is known', () => {
  for (const year of [1934, 1960, 2026]) for (const detail of [0, 1, 2] as const) for (const [name, g] of model(year, detail)) {
    assert.ok(PALETTE[name], name); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i)));
  }
  const p = model(2026).get('tile')!.getAttribute('position'); let top = 0; for (let i = 0; i < p.count; i++) top = Math.max(top, p.getY(i));
  assert.ok(Math.abs(RESERVOIR.floor + top - 76.1) < 0.1);
});

test('the ground goes down before the wall and under the terrace only', () => {
  const at = (x: number, z: number, h: number) => reservoirGround(...town(x, z), h) - RESERVOIR.floor;
  assert.ok(at(5, 0, 72) < wayAt(5)); assert.ok(at(5, -14, 73) < -0.6); assert.ok(at(5, 2, 60) < -12);
  for (const [x, z] of [[24, -5], [0, 6], [0, -22]]) assert.equal(at(x, z, 74).toFixed(2), '1.90');
});

test('no land lies over the terrace or the way on the map, nor is there a hole round them', async () => {
  for (const [id, year] of [['y1934', 1934], ['today', 2026]] as const) {
    const base = await groundOf(reliefOf(id), 800);
    for (const given of [base, (x: number, z: number) => reservoirGround(x, z, base(x, z))]) {
      const land = drawnGround(given), cuts = cutsOf(year), { at, turn, floor: F } = RESERVOIR;
      const open = (x: number, z: number) => { const [e, s] = reservoirPoint(x, z), y = land(e, s); return cuts.some((c) => inCut(c, e, s, y, year)) ? -Infinity : y - F; };
      for (let x = -22; x <= 22; x += 0.5) {
        for (let z = -18; z <= -0.5; z += 0.5) assert.ok(open(x, z) < 0.03, `${id}: land over the terrace at ${x}, ${z}`);
        for (let z = 0.25; z <= 2.9; z += 0.25) assert.ok(open(x, z) < wayAt(x), `${id}: land over the way at ${x}, ${z}`);
      }
      // what the building draws reaches past the cut and up to the land on every side
      const kit = new MeshKit(); MONUMENTS.botanicReservoir(kit, row[0], groundFrom(at, turn, F, land), 0, year);
      const own = [...kit.finish().values()].flatMap((g) => { const p = g.getAttribute('position'); return Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)]); });
      // the laser of 2024 has the ground level with the way to 5.8 m before the wall: the way must not stand over the land on a step of its own
      for (const x of [-22.3, 0, 22.3]) {
        assert.ok(own.some((p) => Math.abs(p[0] - x) < 0.01 && Math.abs(p[2] - 5.8) < 0.01 && Math.abs(p[1] - wayAt(x)) < 0.01), `${id}: no level ground before the way at ${x}`);
        const foot = own.filter((p) => Math.abs(p[0] - x) < 0.01 && Math.abs(p[2] - 9) < 0.01), e = land(...reservoirPoint(x, 9)) - F;
        assert.ok(foot.length && foot.every((p) => p[1] < e), `${id}: the bank hangs over the land at ${x}`);
      }
      for (const s of [-1, 1]) for (const z of [0, 3.1, 5.8]) { const x = s * (RESERVOIR.half + 4), e = land(...reservoirPoint(x, z)) - F; assert.ok(own.some((p) => Math.abs(p[0] - x) < 0.01 && Math.abs(p[2] - z) < 0.01 && p[1] < e), `${id}: the end ${s} of the way hangs at ${z}`); }
      const back = own.filter((p) => Math.abs(p[2] + RESERVOIR.deep + BACK) < 0.01); assert.ok(back.length > 20);
      for (const x of [-22, -14, -5, 3, 12, 22]) { const e = land(...reservoirPoint(x, -RESERVOIR.deep - BACK)) - F; assert.ok(back.some((p) => Math.abs(p[0] - x) < 1.3 && p[1] > e - 0.6), `${id}: behind at ${x}`); }
      for (const s of [-1, 1]) for (const z of [-20, -14, -8, -3]) { const e = land(...reservoirPoint(s * (RESERVOIR.half + 0.05), z)) - F; if (e > 0) assert.ok(own.some((p) => Math.abs(p[0] - s * RESERVOIR.half) < 0.45 && Math.abs(p[2] - z) < 1.6 && p[1] > e - 0.6), `${id}: end ${s} at ${z}`); }
    }
  }
});
