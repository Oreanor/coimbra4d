import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MIRLEUS_KINDS } from '../lib/town/monuments/mirleus.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { Monument } from '../lib/town/city.ts';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[], one = (id: string) => all.find((m) => m.id === id)!, it = one('hospital-dos-mirleus');
/** Corners of its plan in the town, `back` more behind it. */
const plan = (m: Monument, back = 0) => { const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), [w, d] = m.size; return [[-w / 2, 0], [w / 2, 0], [w / 2, -d - back], [-w / 2, -d - back]].map(([x, z]) => [m.at[0] + oz * x + ox * z, m.at[1] - ox * x + oz * z]); };
/** Two convex plans stand apart if a side of one of them has all of the other beyond it. */
const apart = (p: number[][], q: number[][]) => [[p, q], [q, p]].some(([a, b]) => a.some((s, i) => { const e = a[(i + 1) % 4], side = ([x, z]: number[]) => (e[0] - s[0]) * (z - s[1]) - (e[1] - s[1]) * (x - s[0]), own = Math.sign(side(a[(i + 2) % 4])); return b.every((c) => side(c) * own < 0); }));

test('it stands in 1395 and 1500 and is closed by 1526', () => { assert.ok(it.from <= 1395 && it.to === 1526); assert.equal(it.trust, 'guess'); });
test('it and the old schools have each their own ground, and it lies within the later college', () => {
  assert.ok(apart(plan(it, 2.4), plan(one('estudos-velhos'))), 'the schools'); assert.ok(apart(plan(it), plan(one('sao-pedro'))), 'São Pedro'); assert.ok(!apart(plan(it), plan(one('sao-paulo'))), 'São Paulo');
});
test('its front looks at São Pedro', () => { const a = it.turn * Math.PI / 180, [x, z] = [one('sao-pedro').at[0] - it.at[0], one('sao-pedro').at[1] - it.at[1]]; assert.ok((x * Math.sin(a) - z * Math.cos(a)) / Math.hypot(x, z) > 0.4); });
test('its mesh keeps to its plan', () => {
  for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); MIRLEUS_KINDS[it.kind](kit, it, () => 0, detail, 1395); let top = 0; for (const [key, g] of kit.finish()) { assert.ok(PALETTE[key], key); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { top = Math.max(top, p.getY(i)); assert.ok(Math.abs(p.getX(i)) < 9.2 && p.getZ(i) < 1.5 && p.getZ(i) > -11.2, `${detail} ${key}`); } } assert.ok(Math.abs(top - it.size[2]) < 0.4, `${top}`); }
});
