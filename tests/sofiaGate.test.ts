import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { SOFIA_GATE_KINDS } from '../lib/town/monuments/sofiaGate.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { Monument, Street } from '../lib/town/city.ts';

const read = (n: string) => JSON.parse(readFileSync(new URL(`../data/${n}.json`, import.meta.url), 'utf8'));
const all = (read('monuments') as Monument[]).filter((m) => m.site === 'porta-de-santa-margarida');
const world = (m: Monument, x: number, z: number) => { const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a); return [m.at[0] + oz * x + ox * z, m.at[1] - ox * x + oz * z]; };

test('a wall from 1538, the great arch from 1700, nothing after 1826', () => {
  assert.deepEqual([1500, 1570, 1660, 1777, 1873].map((y) => all.filter((m) => m.from <= y && y < (m.to ?? 9999)).map((m) => m.id)), [[], ['porta-de-santa-margarida-1538'], ['porta-de-santa-margarida-1538'], ['porta-de-santa-margarida'], []]);
});
test('it closes Rua da Sofia from side to side', () => {
  const street = (read('streets') as Street[]).find((s) => s.id === 'rua-da-sofia-1535')!, [a, b] = street.line, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  for (const m of all) { const off = [-1, 1].map((s) => { const [x, z] = world(m, s * m.size[0] / 2, 0); return (x - a[0]) * n[0] + (z - a[1]) * n[1]; }); assert.ok(Math.min(...off) <= -street.width / 2 + 0.05 && Math.max(...off) >= street.width / 2 - 0.05, `${m.id} ${off}`); }
});
test('its ends lie within some metres of the two named in 1867', () => {
  // sites/coimbra-timeline/fit/santa-margarida.py: the college wall, the corner of the convent
  for (const m of all) for (const [s, p] of [[1, [-560.7, -643]], [-1, [-572, -630.2]]] as const) { const [x, z] = world(m, s * m.size[0] / 2, 0); assert.ok(Math.hypot(x - p[0], z - p[1]) < 5, `${m.id} ${x} ${z}`); }
});
test('every form is sound, keeps to its plot and has a way through', () => {
  for (const m of all) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), [w, d, h] = m.size, u = Number(m.look?.shift ?? 0); let blocked = 0; SOFIA_GATE_KINDS[m.kind](kit, m, () => 0, detail, m.from);
    for (const [key, g] of kit.finish()) { assert.ok(PALETTE[key], key); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; assert.ok(Math.abs(x) < w / 2 + 0.1 && y < h + 0.6 && z > -d - 0.4 && z < 1.6, `${m.id} ${key} ${x} ${y} ${z}`); if (Math.abs(x - u) < Number(m.look!.way) / 2 - 0.2 && y > 0.1 && y < 2) blocked++; } }
    assert.equal(blocked, 0, `${m.id} ${detail}`);
  }
});
test('no quarter lies beyond the gate while Hoefnagel draws a field there', () => {
  for (const q of (read('quarters') as { id: string; from: number; to?: number; outline: number[][] }[]).filter((k) => k.id.startsWith('sofia') && k.from <= 1570 && 1570 < (k.to ?? 9999))) for (const [x, z] of q.outline) assert.ok(x + z > -1205, `${q.id} ${x} ${z}`);
});
