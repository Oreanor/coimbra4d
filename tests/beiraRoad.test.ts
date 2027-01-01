import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { inCut } from '../lib/town/groundCut.ts';
import { beiraAt, beiraBed, beiraCuts, beiraOf, beiraRock, LINE, roadAt, WAY } from '../lib/town/beiraRoad.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// a slope like the one the map draws: 0.3 m up for every metre away from the river
const slope = (x: number, z: number) => 36 + beiraOf(x, z)[1] * 0.3;

test('the line of the road under the rock is the one of data/streets.json', () => {
  const all = JSON.parse(readFileSync('data/streets.json', 'utf8')), way = (Array.isArray(all) ? all : all.streets).find((s: { id: string }) => s.id === WAY), points = way.line.map(String);
  const first = points.indexOf(String(LINE[0])); assert.ok(first >= 0);
  assert.deepEqual(points.slice(first, first + LINE.length), LINE.map(String));
});

test('the road is level across under the rock in 2026, and lies on the land before', () => {
  const bed = beiraBed(slope, 2026, WAY);
  for (let s = 1280; s < 1500; s += 10) for (const u of [-7, -3, 0, 3, 7]) { const [x, z] = beiraAt(s, u); assert.ok(Math.abs(bed(x, z) - roadAt(s)) < 0.35, `${s} ${u}: ${bed(x, z)} ${roadAt(s)}`); }
  assert.equal(beiraBed(slope, 1960, WAY), slope); assert.equal(beiraBed(slope, 2026, 'rua-do-brasil'), slope);
});

test('no land is left standing over the road, nor is any taken from beyond the rock', () => {
  const out = (s: number, u: number, year = 2026) => { const [x, z] = beiraAt(s, u); return beiraCuts.some((c) => inCut(c, x, z, 40, year)); };
  for (let s = 1268; s < 1512; s += 3) { for (const u of [-7, 0, 7, 12, 16]) assert.ok(out(s, u), `${s} ${u}`); for (const u of [-9, 18.5]) assert.ok(!out(s, u), `${s} ${u}`); }
  assert.ok(!out(1400, 0, 1960));
});

test('the rock is closed on to the slope behind it, at every detail', () => {
  const bumpy = (x: number, z: number) => slope(x, z) + Math.sin(x / 7) + Math.cos(z / 9), way = { id: WAY, kind: 'residential', width: 15, line: LINE } as never;
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), edge: [number, number][] = [], skirt: [number, number][] = []; beiraRock(kit, way, beiraBed(bumpy, 2026, WAY), detail, 2026);
    for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const [s, u] = beiraOf(p.getX(i), p.getZ(i)); if (Math.abs(u - 17) < 0.05) edge.push([s, p.getY(i)]); else if (Math.abs(u - 17.35) < 0.05) skirt.push([s, p.getY(i)]); } }
    const at = (row: [number, number][], s: number) => { const a = row.filter((r) => r[0] <= s).sort((p, q) => q[0] - p[0])[0], b = row.filter((r) => r[0] >= s).sort((p, q) => p[0] - q[0])[0]; return b[0] - a[0] < 0.01 ? a[1] : a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); };
    for (let s = 1268; s < 1512; s += 1.3) { const [x, z] = beiraAt(s, 17), [x1, z1] = beiraAt(s, 17.35); assert.ok(at(edge, s) > bumpy(x, z), `${detail} ${s}: the edge is under the slope`); assert.ok(at(skirt, s) < bumpy(x1, z1), `${detail} ${s}: light under the edge`); }
  }
});
