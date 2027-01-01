import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as any[];
const old = all.find((m) => m.id === 'sao-cristovao'), late = all.find((m) => m.id === 'sao-cristovao-1740');
const points = (it: any, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(), list: [number, number, number][] = []; MONUMENTS[it.kind](kit, it, () => 0, detail, it.from);
  for (const [matter, g] of kit.finish()) { assert.ok(PALETTE[matter], matter); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) list.push([p.getX(i), p.getY(i), p.getZ(i)]); }
  assert.ok(list.every((p) => p.every(Number.isFinite))); return list;
};

test('São Cristóvão is one church with a northern addition from about 1740', () => {
  assert.ok(old.to === late.from && late.to === 1859); assert.deepEqual([old.at, old.turn, old.floor, old.size], [late.at, late.turn, late.floor, late.size]);
  const west = (it: any) => Math.min(...points(it, 0).map((p) => p[0]));
  assert.ok(west(old) > -8.5 && west(late) < -14.4 && west(late) > -15.2);
});

test('its plan is that of the plate: only the middle apse stands out, the front is battlemented', () => {
  for (const [detail, most] of [[0, 14000], [1, 5000], [2, 700]] as const) {
    const list = points(old, detail); assert.ok(list.length / 3 < most, `${detail}: ${list.length / 3}`);
    const behind = list.filter((p) => p[2] < -26.8); assert.ok(behind.length && behind.every((p) => Math.abs(p[0]) < 4.1), 'the side chapels end straight at −26.3');
    const end = Math.min(...list.map((p) => p[2])); assert.ok(end < -28.8 && end > -29.6, `${end}`);
    const top = Math.max(...list.map((p) => p[1])); assert.ok(top > 13.2 && top < 14.6, `${top}`);
  }
});
