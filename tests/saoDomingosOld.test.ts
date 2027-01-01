import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { OLD_DOMINICANS } from '../lib/town/monuments/saoDomingosOld.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { Monument } from '../lib/town/city.ts';

const parts = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter((m) => m.kind in OLD_DOMINICANS), of = (id: string) => parts.find((m) => m.id === id)!;
const toWorld = (m: Monument, x: number, z: number) => { const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a); return [m.at[0] + oz * x + ox * z, m.at[1] - ox * x + oz * z]; };

test('the old friary keeps to its plots and heights', () => {
  assert.equal(parts.length, 5);
  for (const m of parts) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), [w, d, h] = m.size; OLD_DOMINICANS[m.kind](kit, m, () => -0.4, detail, m.from); let top = 0;
    for (const [key, g] of kit.finish()) { assert.ok(PALETTE[key], key); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok([p.getX(i), p.getY(i), p.getZ(i)].every(Number.isFinite)); top = Math.max(top, p.getY(i)); assert.ok(Math.abs(p.getX(i)) <= w / 2 + 1.6 && p.getZ(i) <= 2.5 && p.getZ(i) >= -d - 1.6, `${m.id}: ${p.getX(i)}, ${p.getZ(i)}`); } }
    assert.ok(top > h * 0.9 && top < h + 1.6, `${m.id} ${detail}: ${top} of ${h}`);
  }
});
test('the church lies south of the cloister and its wall is the one of the dig', () => {
  const church = of('old-sao-domingos-church'), house = of('old-sao-domingos'), near = (a: number[], b: number[], by: number) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < by, `${a} ${b}`);
  near(toWorld(church, -8.3, -15.8), [-636, -271.9], 1.5); // wall [50]
  near(toWorld(house, -1.6, -17), [-620.6, -291.5], 1.5); // the corner of the cloister and the eastern range
  near(toWorld(house, -17.3, -26.2), [-612.4, -306.7], 1.5); // the far corner of the eastern range
});
test('the friary gives way to the tower alone, and that to nothing', () => {
  const at = (y: number) => parts.filter((m) => m.from <= y && (m.to ?? Infinity) > y).map((m) => m.id);
  assert.equal(at(1395).length, 3); assert.deepEqual(at(1570), ['old-sao-domingos-ruin']); assert.deepEqual(at(1777), ['old-sao-domingos-ruin-1700']); assert.deepEqual(at(1873), []);
});
