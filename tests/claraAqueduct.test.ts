import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildWall } from '../lib/town/walls.ts';
import { WATER_HOUSE } from '../lib/town/monuments/waterHouse.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { Street, Wall } from '../lib/town/city.ts';

const read = (n: string) => JSON.parse(readFileSync(new URL(`../data/${n}.json`, import.meta.url), 'utf8'));
const all = (read('walls') as Wall[]).filter((w) => w.site === 'aqueduto-de-santa-clara');
const away = (p: readonly number[], w: Wall) => Math.min(...w.line.slice(1).map((b, i) => { const a = w.line[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); }));

test('two lengths from 1650, three since the street of 1960', () => {
  assert.deepEqual([1570, 1660, 1777, 1873, 1934, 2026].map((y) => all.filter((w) => w.from <= y && y < (w.to ?? 9999)).length), [0, 2, 2, 2, 2, 3]);
});
test('the water falls towards the convent', () => {
  for (const w of all) { const l = w.level as readonly number[]; assert.equal(l.length, w.line.length, w.id); for (let i = 1; i < l.length; i++) assert.ok(l[i] >= l[i - 1], `${w.id} ${i}`); }
});
test('today it leaves the street free', () => {
  const s = (read('streets') as Street[]).find((k) => k.id === 'rua-rui-braga-carrington-da-costa')!, z = s.line.at(-1)![1];
  for (const w of all.filter((k) => !k.to)) for (const p of w.line) assert.ok(Math.abs(p[1] - z) >= s.width / 2 - 0.3, `${w.id} ${p}`);
});
test('its turns lie on those of the map of 1789', () => {
  // sites/coimbra-timeline/fit/clara-aqueduct.py: the turn by the street, the crossing of the upper road
  for (const p of [[-1191.3, 970.8], [-1130.3, 1171.2]]) assert.ok(away(p, all[0]) < 8, `${p}`);
});
test('it lies on the wall of the laser survey', () => {
  // sites/coimbra-timeline/fit/clara-aqueduct-laser.py: the axis and the top, by the street, by the yards, on the slope
  for (const [id, x, z, y] of [['norte', -1180.5, 969.7, 104.1], ['norte', -1189.3, 992.1, 104.35], ['sul', -1181.4, 1026.5, 104.85], ['sul', -1161.4, 1108, 106], ['encosta', -1000.2, 1219.5, 111], ['encosta', -1018.4, 1312.1, 111.4], ['encosta', -1058.2, 1396.5, 111.85]] as const) {
    const w = all.find((k) => k.id === `aqueduto-de-santa-clara-${id}`)!, near = w.line.map((p, i) => [Math.hypot(p[0] - x, p[1] - z), i]).sort((a, b) => a[0] - b[0])[0][1];
    assert.ok(away([x, z], w) < 0.5, `${id} ${x} ${z}: ${away([x, z], w)}`); assert.ok(Math.abs((w.level as readonly number[])[near] - y) < 0.3, `${id} ${near}`); assert.equal(w.thick, 2.1);
  }
});
test('it is drawn whole at every distance, round on top, open under the arch', () => {
  for (const w of all) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), top = Math.max(...(w.level as readonly number[])); buildWall(kit, w, () => 100, detail, w.from);
    let n = 0; for (const [key, g] of kit.finish()) { assert.ok(PALETTE[key], key); const p = g.getAttribute('position'); n += p.count; for (let i = 0; i < p.count; i++) { assert.ok(p.getY(i) <= top + 0.05, `${w.id} ${detail} ${p.getY(i)}`); assert.ok(away([p.getX(i), p.getZ(i)], w) < 1.4, `${w.id} ${detail}`); } }
    assert.ok(n > 0);
  }
});

test('the slope begins at the stone-capped house of the laser survey', () => {
  // sites/coimbra-timeline/fit/clara-water-house.py: the middle, the sides, the ledge at 113.4 m, the tip near 116.6 m
  const it = (read('monuments') as { id: string; at: [number, number]; floor: number; from: number; to?: number }[]).find((m) => m.id === 'aqueduto-de-santa-clara-claraboia')!;
  assert.ok(Math.hypot(it.at[0] + 996.1, it.at[1] - 1191.9) < 0.3); assert.deepEqual([it.from, it.to], [1650, undefined]);
  assert.ok(Math.abs(it.floor + WATER_HOUSE.ledge - 113.4) < 0.15); assert.ok(Math.abs(it.floor + WATER_HOUSE.ledge + WATER_HOUSE.rise - 116.6) < 0.3);
  const start = all.find((w) => w.id.endsWith('encosta'))!.line[0]; assert.ok(Math.hypot(start[0] - it.at[0], start[1] - it.at[1]) < WATER_HOUSE.half + 0.4);
});
