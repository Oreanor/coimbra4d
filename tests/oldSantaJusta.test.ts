import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { parishChurch } from '../lib/town/monuments/medievalChurches.ts';
import { santaJustaCourt } from '../lib/town/monuments/santaJustaCourt.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { Monument } from '../lib/town/city.ts';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[], church = all.find((m) => m.id === 'old-santa-justa')!, court = all.find((m) => m.id === 'old-santa-justa-court')!;
const toWorld = (m: Monument, x: number, z: number) => { const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a); return [m.at[0] + oz * x + ox * z, m.at[1] - ox * x + oz * z]; };
const near = (a: number[], b: number[], by: number) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < by, `${a} ${b}`);

test('the chancel of old Santa Justa stands on its measured remains', () => {
  near(toWorld(church, 0, -18.1), [-422.6, -331.8], 0.6); // the middle of its arch
  near(toWorld(church, 0, -25.8), [-414.7, -330.8], 0.6); // the middle of its east wall
  near(toWorld(church, 6.75, -18.1), [-423.6, -325.1], 1); // the south chapel's outer corner
});
test('the court leans on the north wall of the church and both end in 1710', () => {
  near(toWorld(court, 7.4, 0), toWorld(church, -6.75, -6.2), 0.4);
  for (const m of [church, court]) assert.equal(m.to, 1710);
  assert.equal(court.from, 1155);
});
test('both keep to their plots', () => {
  for (const [m, build] of [[church, parishChurch], [court, santaJustaCourt]] as const) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), [w, d] = m.size; build(kit, m, () => -0.3, detail, 1395);
    for (const [key, g] of kit.finish()) { assert.ok(PALETTE[key], key); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok([p.getX(i), p.getY(i), p.getZ(i)].every(Number.isFinite)); assert.ok(Math.abs(p.getX(i)) < w / 2 + 1.5 && p.getZ(i) > -d - 1 && p.getZ(i) < 3, `${m.id} ${p.getX(i)} ${p.getZ(i)}`); } }
  }
});
