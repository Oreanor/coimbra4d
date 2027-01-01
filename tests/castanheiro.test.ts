import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { groundFrom, MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { CASTANHEIRO, CASTANHEIRO_BOX, castanheiroFloor, laneHeight } from '../lib/town/monuments/castanheiro.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

const row = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter((m) => m.kind === 'castanheiro');
const model = (year: number, detail: Detail = 0, land = (_x: number, _z: number) => 22.4) => { const kit = new MeshKit(); MONUMENTS.castanheiro(kit, row[0], groundFrom(row[0].at, row[0].turn, row[0].floor!, land), detail, year); return kit.finish(); };
const a = CASTANHEIRO.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), town = (x: number, z: number): [number, number] => [CASTANHEIRO.at[0] + oz * x + ox * z, CASTANHEIRO.at[1] - ox * x + oz * z];

test('one fountain from 1701 on, where the laser has it', () => {
  assert.equal(row.length, 1); assert.equal(row[0].from, 1701); assert.equal(row[0].to, undefined);
  assert.deepEqual(row[0].at, CASTANHEIRO.at); assert.equal(row[0].turn, CASTANHEIRO.turn); assert.equal(row[0].floor, CASTANHEIRO.floor);
});

test('thirty-five steps climb from the court to the road', () => {
  // the risers of the nearest view: upright faces 0.2 m high, as broad as the stair
  const tops = new Set<string>();
  for (const [name, g] of model(2026)) if (name === 'stone' || name === 'stoneOld') {
    const p = g.getAttribute('position'), n = g.getAttribute('normal');
    for (let i = 0; i < p.count; i += 3) {
      const y = [0, 1, 2].map((k) => p.getY(i + k)), lo = Math.min(...y), hi = Math.max(...y), wide = Math.max(...[0, 1, 2].map((k) => Math.hypot(p.getX(i + k) - p.getX(i + (k + 1) % 3), p.getZ(i + k) - p.getZ(i + (k + 1) % 3))));
      if (Math.abs(n.getY(i)) < 0.01 && Math.abs(hi - lo - 0.2) < 1e-3 && wide > 1 && wide < 2.1) tops.add(hi.toFixed(2));
    }
  }
  assert.equal(tops.size + 2 /* the two lowest are rounded */, 35);
  assert.ok(Math.abs(CASTANHEIRO.floor + laneHeight(23.2) - 33.7) < 0.15);
});

test('the block, its cornice and the gable keep the measured heights', () => {
  const stone = model(2026).get('stone')!; let gable = -Infinity; const p = stone.getAttribute('position');
  for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) < 0.97 && Math.abs(p.getZ(i)) < 0.2) gable = Math.max(gable, p.getY(i));
  assert.ok(gable > 3.6 && gable < 4, `${gable}`);
  let lid = 0; const old = model(2026).get('stoneOld')!.getAttribute('position');
  for (let i = 0; i < old.count; i++) if (Math.abs(old.getX(i)) < 1.2 && old.getZ(i) > 0.08 && old.getZ(i) < 0.15 && old.getY(i) > 2.9 && old.getY(i) < 3.3) lid = Math.max(lid, old.getY(i));
  assert.ok(lid > 3.05 && lid < 3.2, `${lid}`);
});

test('the wall on the right of the stair is white, as high as the scrolls, with a stone step at its foot', () => {
  const parts = model(1934), points = (name: string, x0: number, x1: number, z0: number, z1: number) => { const p = parts.get(name)?.getAttribute('position'), ys: number[] = []; for (let i = 0; p && i < p.count; i++) if (p.getX(i) > x0 && p.getX(i) < x1 && p.getZ(i) > z0 && p.getZ(i) < z1) ys.push(p.getY(i)); return ys; };
  const top = Math.max(...points('white', 4.9, 5.5, -0.7, -0.1)); assert.ok(top > 3.85 && top < 4.05, `${top}`);
  assert.ok(!parts.has('rough'));
  const step = Math.max(...points('stoneOld', 2.9, 3.45, -0.25, 0.2)); assert.ok(step >= 0.5 && step <= 0.6, `${step}`);
});

test('the land is to lie under the court and the lane, and stays as it was farther out', () => {
  assert.equal(castanheiroFloor(...town(0.5, 3))!.toFixed(1), '22.9');
  assert.ok(castanheiroFloor(...town(-8, -7.3))! < 28.5); assert.ok(castanheiroFloor(...town(-5, 2))! > 26.3);
  for (const [x, z] of [[20, 0], [0, 25], [-10, 15], [0, -25]] as const) assert.equal(castanheiroFloor(...town(x, z)), null);
  const [x0, z0, x1, z1] = CASTANHEIRO_BOX; for (let x = x0 - 12; x <= x1 + 12; x += 2) for (let z = z0 - 12; z <= z1 + 12; z += 2) if (castanheiroFloor(x, z) !== null) assert.ok(x > x0 && x < x1 && z > z0 && z < z1, `${x}, ${z}`);
});

test('the ground round the walls comes down to the land about it', () => {
  // wherever the land of the town is, the last ring of the model's own ground lies just under it
  for (const level of [21, 24, 27]) for (const [name, g] of model(1777, 0, () => level)) if (name === 'lawn' || name === 'earth') {
    const p = g.getAttribute('position'); let far = 0;
    for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) - (level - CASTANHEIRO.floor - 0.05)) < 1e-3) far++;
    assert.ok(far > 20, `${name} ${level}: ${far}`);
  }
});

test('the meshes are finite, in known colours, lighter from afar, and water runs from the spout', () => {
  for (const year of [1777, 1934, 2026]) {
    const counts = ([0, 1, 2] as const).map((detail) => [...model(year, detail)].reduce((sum, [name, g]) => {
      assert.ok(PALETTE[name] || name === 'water', name); for (const key of ['position', 'normal']) assert.ok((g.getAttribute(key).array as Float32Array).every(Number.isFinite), name);
      return sum + g.getAttribute('position').count;
    }, 0));
    assert.ok(counts[2] < counts[1] && counts[1] < counts[0] / 4, `${counts}`); assert.ok(model(year).has('water'));
  }
});
