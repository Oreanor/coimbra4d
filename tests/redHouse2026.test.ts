import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse, openings, surveyedPlot } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { CORNER_HOUSE, FRONT, LIGHTS, PAVED, POSTS, STEPS, cornice, fenceAt, pavement } from '../lib/town/redHouse2026.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const h = town.find((q) => q.seed === CORNER_HOUSE)!;
const parts = (detail: 0 | 1 | 2) => { const kit = new MeshKit(); buildHouse(kit, h, 2026, detail, () => 75.1); return new Map(kit.finish()); };

test('both walls to the stairs have their window of three lights, the doors and the upper row where they were measured', () => {
  const sides = openings(new MeshKit(), h, 2026);
  for (const [edge, l] of [[6, 7.78], [7, 7.31]] as const) {
    const found = sides.filter((s) => Math.abs(s.l - l) < 0.06).flatMap((s) => s.floors.flatMap((row, i) => row.map((o) => [o.u + s.l / 2, h.floor + s.levels[i] + o.y0, h.floor + s.levels[i] + o.y1])));
    for (const [u, , y0, y1] of LIGHTS[edge].flat()) assert.ok(found.some((o) => Math.abs(o[0] - u) < 0.03 && Math.abs(o[1] - y0) < 0.06 && Math.abs(o[2] - y1) < 0.06), `${edge}: ${u} ${y0}..${y1} among ${JSON.stringify(found.map((o) => o.map((v) => +v.toFixed(2))))}`);
  }
  const front = sides.find((s) => Math.abs(s.l - 8.215) < 0.03)!; assert.deepEqual(front.floors.map((row) => row.length), [3, 3]);
  front.floors.forEach((row, i) => [...row].sort((a, b) => a.u - b.u).forEach((o, k) => { const y1 = FRONT[i][k][3]; if (y1) assert.ok(Math.abs(h.floor + front.levels[i] + o.y1 - y1) < 0.03, `${i} ${k}`); }));
});

test('the steps come down between the posts of the gate', () => {
  const { top, down, run, half } = STEPS, foot = [top[0] + down[0] * run, top[1] + down[1] * run], [a, b] = [POSTS[2], POSTS[3]];
  const t = ((a[0] - top[0]) * (b[1] - a[1]) - (a[1] - top[1]) * (b[0] - a[0])) / (down[0] * (b[1] - a[1]) - down[1] * (b[0] - a[0])), at = [top[0] + down[0] * t, top[1] + down[1] * t], k = Math.hypot(at[0] - a[0], at[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
  assert.ok(t > run + 0.5 && k > 0.3 && k < 0.7, `${t} ${k}`); assert.ok(Math.hypot(foot[0] - a[0], foot[1] - a[1]) > half);
  for (let i = 1; i < POSTS.length; i++) assert.ok(Math.abs(Math.hypot(POSTS[i][0] - POSTS[i - 1][0], POSTS[i][1] - POSTS[i - 1][1]) - 2) < 0.25);
});

test('the eaves over both streets and the stairs are of one height, and one cornice goes round their corners', () => {
  const { slopes, groups } = surveyedPlot(h, 2026).lidar!.compound!, [x0, z0] = h.outline![0], out = 0.34;
  const roof = (x: number, z: number) => Math.max(...groups.map((g) => Math.min(...g.map((k) => slopes[k][0] * (x - x0) + slopes[k][1] * (z - z0) + slopes[k][2]))));
  const ends: number[] = [];
  for (const k of [6, 7, 0]) { const [a, b] = [h.outline![k], h.outline![(k + 1) % 8]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    const way = Math.hypot(a[0] + n[0] - 381, a[1] + n[1] - 92) > Math.hypot(a[0] - n[0] - 381, a[1] - n[1] - 92) ? 1 : -1;
    for (const t of [0.15, 0.4, 0.6, 0.85]) ends.push(roof(a[0] + (b[0] - a[0]) * t + n[0] * out * way, a[1] + (b[1] - a[1]) * t + n[1] * out * way)); }
  assert.ok(Math.max(...ends) - Math.min(...ends) < 0.08, ends.map((v) => v.toFixed(2)).join(' '));
  const kit = new MeshKit(); cornice(kit, h.outline!, 0); const at = new Map(kit.finish()).get('white')!.getAttribute('position');
  for (const k of [6, 7, 0, 1]) { const [x, z] = h.outline![k]; let near = 0; for (let i = 0; i < at.count; i++) if (Math.hypot(at.getX(i) - x, at.getZ(i) - z) < 0.5) near++; assert.ok(near > 10, `corner ${k}`); }
});

test('pale setts lie from the fence to the pavement of the street, just over the ground', () => {
  const kit = new MeshKit(), ground = (x: number, z: number) => 75 + (z - 90) * 0.08 + (x - 370) * 0.02; pavement(kit, h, ground, 0);
  const found = new Map(kit.finish()); assert.deepEqual([...found.keys()].sort(), ['marble', 'settsDark']);
  for (const part of found.values()) { const at = part.getAttribute('position'); for (let i = 0; i < at.count; i++) { const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)]; assert.ok(y - ground(x, z) > 0.04 && y - ground(x, z) < 0.08); assert.ok(x < fenceAt(z) + 0.01); } }
});

test('it is built of known colours, whole at every level and lighter from afar', () => {
  const n = ([0, 1, 2] as const).map((detail) => { let sum = 0; for (const [name, part] of parts(detail)) { assert.ok(name in PALETTE, name); const at = part.getAttribute('position'); sum += at.count; for (let i = 0; i < at.count; i++) { assert.ok(Number.isFinite(at.getX(i) + at.getY(i) + at.getZ(i)), name); const paved = name === 'marble' || name === 'settsDark'; assert.ok(at.getX(i) > (paved ? PAVED.edge - 0.01 : 367) && at.getX(i) < 390 && at.getZ(i) > 77 && at.getZ(i) < (paved ? PAVED.to + 0.01 : 101), `${name} ${at.getX(i)} ${at.getZ(i)}`); } } return sum; });
  assert.ok(n[1] < n[0] * 0.75 && n[2] < n[1] * 0.75, n.join(' '));
});
