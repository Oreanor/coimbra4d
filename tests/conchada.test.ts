import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { readOutlines } from '../scripts/town/outlines.mjs';
import { MeshKit } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { AMEAL, CHAPEL, ROTUNDA } from '../lib/town/monuments/conchada.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';

const it = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find(m => m.id === 'conchada')!;
const A = it.turn * Math.PI / 180, OX = Math.sin(A), OZ = -Math.cos(A);
const drawn = (year: number, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => 0, detail, year); let faces = 0, west = 0, high = 0, onWalk = 0;
  for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); faces += p.count / 3; for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; assert.ok([x, y, z].every(Number.isFinite)); west = Math.min(west, x); high = Math.max(high, y); const X = it.at[0] + OZ * x + OX * z, Z = it.at[1] - OX * x + OZ * z, far = (Z + 984) / 89.4; if (y > 0.05 && far > 0 && far < 1 && Math.abs(X + 593.5 - 23 * far) < 2) onWalk++; } }
  return { faces, west, high, onWalk };
};

test('the cemetery grows: a hexagon in 1873, with its western part in 1934', () => {
  assert.equal(it.from, 1860);
  const [a, b, c] = [1873, 1934, 2026].map(y => drawn(y, 0));
  console.log(a, b, c);
  assert.ok(a.west > -85 && b.west < -160 && c.west < -160 && a.faces < b.faces / 2);
  for (const k of [a, b, c]) assert.ok(Math.abs(k.high - CHAPEL.cross) < 0.5 && k.onWalk === 0, 'the walk to the chapel is open');
});

test('its three landmarks each have their time', () => {
  const tall = (year: number, [px, pz]: readonly [number, number]) => { const kit = new MeshKit(); let top = 0; MONUMENTS[it.kind](kit, it, () => 0, 0, year); for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const [x, z] = [p.getX(i), p.getZ(i)]; if (Math.hypot(it.at[0] + OZ * x + OX * z - px, it.at[1] - OX * x + OZ * z - pz) < 1) top = Math.max(top, p.getY(i)); } } return Math.round(top); };
  assert.deepEqual([1873, 1934, 2026].map(y => tall(y, AMEAL)), [0, 14, 14]); assert.deepEqual([1873, 1934, 2026].map(y => tall(y, ROTUNDA)), [0, 0, 14]);
});

test('it is lighter from afar', () => {
  for (const y of [1873, 1934, 2026]) { const f = ([0, 1, 2] as const).map(d => drawn(y, d).faces); console.log(y, f); assert.ok(f[0] < 60000 && f[1] < f[0] * 0.6 && f[2] < f[1] * 0.5); }
});

test('the two houses by today\'s gate came after the plan of 1934', () => { const o = readOutlines(); for (const n of [5554, 8007]) assert.ok(o[n].built > 1934 && !o[n].stood); });
