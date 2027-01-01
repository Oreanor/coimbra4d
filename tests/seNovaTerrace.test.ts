import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { ENDS, SE_FLOORS, STEPS, walkAt } from '../lib/town/monuments/seNovaTerrace.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { seNovaGround } from '../scripts/town/seNovaGround.mjs';

const it = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find((m) => m.kind === 'seNovaTerrace')!;
const model = (detail: Detail) => { const kit = new MeshKit(); MONUMENTS.seNovaTerrace(kit, it, (_x, z) => (z > 0 ? 0 : -z * 0.3), detail, 1960); return [...kit.finish()]; };

test('the two stairs are alike and climb from the pavement to the square without a step one could not take', () => {
  for (const s of [-1, 1]) {
    const own = STEPS.filter((t) => Math.sign(t.box[0] + t.box[2]) === s);
    assert.equal(own.length, 34); // counted on the postcard: seventeen to a flight
    own.forEach((t, i) => { const rise = t.y - (i ? own[i - 1].y : 0); assert.ok(rise > 0.05 && rise < 0.2, `${s} ${i} ${rise}`); if (i) assert.ok(Math.abs(t.box[3] - own[i - 1].box[1]) < 1e-9); });
    assert.ok(Math.abs(own.at(-1)!.y - 5.76) < 1e-9);
  }
});

test('it stands by the laser: turned 260.3, the north stair goes down into the rising pavement', () => {
  assert.equal(it.turn, 260.3);
  const north = STEPS.slice(0, 34), under = north.filter((t) => t.y < walkAt(-24.5)).length; assert.ok(under >= 3 && under <= 4, String(under));
});

test('the lowest steps have a top beside the wall, rounded at the corner', () => {
  assert.ok(ENDS.length >= 24);
  for (const d of [0, 1] as const) {
    const top = model(d).find(([m]) => m === 'limeOld')![1].getAttribute('position');
    const covered = (x: number, z: number) => { for (let i = 0; i < top.count; i += 3) { const q = [0, 1, 2].map((k) => [top.getX(i + k), top.getZ(i + k)]), c = q.map((p, k) => { const n = q[(k + 1) % 3]; return (n[0] - p[0]) * (z - p[1]) - (n[1] - p[1]) * (x - p[0]); }); if (c.every((v) => v > 0) || c.every((v) => v < 0)) return true; } return false; };
    // beside the inner walls of both stairs, step by step; the very corner is cut off
    for (const s of [-1, 1]) { for (let w = 0.07; w < 1.5; w += 0.1) assert.ok(covered(s * (14.6 - w), 0.05), `${d} ${s} ${w}`); assert.ok(!covered(s * (14.6 - 1.58), 2.28)); }
  }
});

test('the floors cover the steps, the grass, the pavement and the strip of the square', () => {
  const at = (x: number, z: number) => Math.max(...SE_FLOORS.filter(({ box: [a, b, c, d] }) => x >= a && x <= c && z >= b && z <= d).map((f) => f.y));
  assert.ok(Math.abs(at(0, 3)) < 0.01); assert.ok(at(0, -1) > 1.6 && at(0, -9) > 4); assert.equal(at(0, -12), 5.76); assert.ok(Math.abs(at(20, -4) - 2.94) < 0.01);
});

test('it is drawn in known colours, lighter from afar, and within its outline', () => {
  const n = ([0, 1, 2] as const).map((d) => model(d).reduce((s, [m, g]) => { assert.ok(PALETTE[m], m); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok(Math.abs(p.getX(i) + 1.25) < 33.5 && p.getZ(i) < 5.3 && p.getZ(i) > -22.1, `${m} ${p.getX(i)} ${p.getZ(i)}`); assert.ok(p.getY(i) < 6.4); } return s + p.count / 3; }, 0));
  assert.ok(n[0] > n[1] && n[1] > n[2] && n[0] < 1500 && n[2] < 300, n.join());
});

test('the relief is lowered before the wall and raised on the square from 1956 only', () => {
  assert.equal(seNovaGround(73, 4, 93, 1934), 93); assert.equal(seNovaGround(400, 400, 50), 50);
});
