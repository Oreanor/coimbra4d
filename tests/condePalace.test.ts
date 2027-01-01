import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { condePalace } from '../lib/town/monuments/condePalace.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { Monument } from '../lib/town/city.ts';

const parts = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter((m) => m.kind === 'condePalace');
const streets = JSON.parse(readFileSync(new URL('../data/streets.json', import.meta.url), 'utf8')) as { id: string; from: number; line: number[][] }[];

test('the marshal’s houses give way to the palace, each of three wings', () => {
  const at = (y: number) => parts.filter((m) => m.from <= y && m.to! > y).map((m) => m.id);
  for (const y of [1395, 1500]) assert.deepEqual(at(y), ['marechal', 'marechal-west', 'marechal-east']);
  for (const y of [1570, 1660, 1777]) assert.deepEqual(at(y), ['paco-do-conde', 'paco-do-conde-west', 'paco-do-conde-east']);
  assert.deepEqual(at(1873), []);
});
test('the front looks on the square', () => {
  const front = parts.find((m) => m.id === 'paco-do-conde')!, square = streets.find((s) => s.id === 'largo-do-paco-do-conde')!, mid = [0, 1].map((k) => square.line.reduce((s, p) => s + p[k], 0) / square.line.length), a = front.turn * Math.PI / 180;
  const v = [mid[0] - front.at[0], mid[1] - front.at[1]], ahead = v[0] * Math.sin(a) - v[1] * Math.cos(a);
  assert.ok(ahead > 4 && ahead < 14, String(ahead)); assert.equal(square.from, 1390);
});
test('the wings keep to their plots', () => {
  for (const m of parts) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), [w, d, h] = m.size; let top = 0; condePalace(kit, m, () => -0.3, detail, m.from);
    for (const [key, g] of kit.finish()) { assert.ok(PALETTE[key], key); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok([p.getX(i), p.getY(i), p.getZ(i)].every(Number.isFinite)); top = Math.max(top, p.getY(i)); assert.ok(Math.abs(p.getX(i)) < w / 2 + 1 && p.getZ(i) > -d - 3 && p.getZ(i) < 2.2, `${m.id} ${p.getX(i)} ${p.getZ(i)}`); } }
    assert.ok(top > h - 0.3 && top < h + 0.4, `${m.id} ${top}`);
  }
});

/** The middle of all doors of a piece along its front, in metres from its middle; undefined without any. */
const doorAt = (id: string, year: number) => {
  const m = parts.find((k) => k.id === id)!, kit = new MeshKit(); condePalace(kit, m, () => 0, 0, year);
  const g = [...kit.finish()].find(([key]) => key === 'door')?.[1]; if (!g) return undefined;
  const p = g.getAttribute('position'), x = Array.from({ length: p.count }, (_, i) => p.getX(i)); return (Math.min(...x) + Math.max(...x)) / 2;
};
test('the doors are at the river end of the street, and from the eighteenth century near the Beco das Canivetas (Inventário 1947, p. 165)', () => {
  for (const y of [1570, 1660]) { assert.equal(doorAt('paco-do-conde', y), undefined); assert.ok(doorAt('paco-do-conde-west', y)! > 5, 'x runs to the west'); }
  assert.equal(doorAt('paco-do-conde-west', 1777), undefined); assert.ok(doorAt('paco-do-conde', 1777)! < -6);
});
test('the plot kept free of houses holds the gallery on the court', () => {
  for (const id of ['paco-do-conde', 'paco-do-conde-west']) {
    const m = parts.find((k) => k.id === id)!, a = m.turn * Math.PI / 180, z = m.outline!.map(([x, y]) => Math.sin(a) * (x - m.at[0]) - Math.cos(a) * (y - m.at[1]));
    assert.ok(Math.min(...z) < -m.size[1] - 2.3, id);
  }
});
