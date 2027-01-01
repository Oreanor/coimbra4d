import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import { PRESS_KINDS, PRESS_WALLS } from '../lib/town/monuments/universityPress.ts';
import { PALETTE } from '../lib/town/palette.ts';

const it = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as any[]).find((m) => m.id === 'university-press');
const build = (year: number, detail: 0 | 1 | 2) => { const kit = new MeshKit(); PRESS_KINDS.universityPress(kit, it, () => 0, detail, year); return [...kit.finish()]; };
const faces = (list: ReturnType<typeof build>) => list.flatMap(([matter, g]) => {
  const p = g.getAttribute('position'), n = g.getAttribute('normal'), out = [];
  for (let i = 0; i < p.count; i += 3) out.push({ matter, up: n.getY(i), at: [0, 1, 2].map((k) => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]) });
  return out;
});
/** The highest of the tiles over a point, by the plane of their triangle. */
const roofAt = (list: ReturnType<typeof faces>, x: number, z: number) => Math.max(-1, ...list.filter((f) => f.matter === 'tile' && f.up > .3).flatMap(({ at: [a, b, c] }) => {
  const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]), u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d;
  return u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6 ? [u * a[1] + v * b[1] + (1 - u - v) * c[1]] : [];
}));

test('the front of the press is flat and the door is in its middle', () => {
  assert.ok(Math.abs(PRESS_WALLS[1][0] - PRESS_WALLS[0][0] - 32.55) < .1);
  for (const f of faces(build(2026, 0))) if (f.matter === 'white') for (const [, , z] of f.at) assert.ok(z < .01, `${z}`);
});

test('its roof follows the laser survey of 2024, the court lies open', () => {
  const list = faces(build(2026, 0));
  for (const [x, z, h] of [[-8, -4, 13.4], [4, -4, 13.5], [4, -2, 12.6], [13, -10, 13.4], [13, -14, 13.4], [15, -9, 12.7], [-3, -10, 13.1], [4, -15, 13], [6, -17, 14.2], [-12, -10, 12.6], [-17, -4, 12.3]]) assert.ok(Math.abs(roofAt(list, x, z) - h) < .45, `${x} ${z}: ${roofAt(list, x, z)} for ${h}`);
  assert.equal(roofAt(list, 5, -10.4), -1); assert.equal(roofAt(list, -9.4, -8), -1);
  assert.equal(roofAt(list, -1, -10.4) > 0, true); assert.equal(roofAt(faces(build(1873, 0)), -1, -10.4), -1);
});

test('urns stand on it in 1777 only as drawn, far off it is light', () => {
  const top = (year: number) => Math.max(...faces(build(year, 0)).filter((f) => f.matter === 'stone').flatMap((f) => f.at.map((p) => p[1])));
  assert.ok(top(1777) > 14 && top(1934) < 12, `${top(1777)} ${top(1934)}`);
  for (const [detail, most] of [[0, 9000], [1, 3600], [2, 700]] as const) { const list = faces(build(1777, detail)); for (const f of list) assert.ok(PALETTE[f.matter], f.matter); assert.ok(list.length < most, `${detail}: ${list.length}`); }
});
