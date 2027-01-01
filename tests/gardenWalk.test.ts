import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { TILE_METRES, ORIGIN_TILE } from '../lib/town/coordinates.ts';
import { FREITAS_BOX, freitasGround } from '../scripts/town/freitasGround.mjs';
import { pavingOf, liftOf } from '../lib/town/paving.ts';
import { surveyedGrade } from '../lib/town/streetGrade.ts';
import { gardenWalkLevel, gardenWalk, KERB, measuredCourse } from '../lib/town/gardenWalk.ts';
import type { Ground, Monument, P, Street } from '../lib/town/city.ts';

// Ticket 1326: the pavement of the Calçada Martim de Freitas by the Botanical Garden and the aqueduct.
const read = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const streets = read('streets') as Street[], way = streets.find((s) => s.id === 'calcada-martim-de-freitas')!, path = measuredCourse(way), lift = liftOf(way, 0);
const monuments = (read('monuments').monuments ?? read('monuments')) as Monument[];
const place = (x: number, z: number): P => { const { s } = path.nearest([x, z]), m = path.spot(s); return [s, (x - m.x) * m.nx + (z - m.z) * m.nz]; };
const lawn: Ground = (x, z) => surveyedGrade(place(x, z)[0]) - 2;
const built = (detail: 0 | 1 | 2, year = 2026) => { const kit = new MeshKit(); gardenWalk(kit, way, lawn, detail, year); return kit.finish(); };

test('the pavement lies as the laser of 2024 has it, without humps', () => {
  // metres along the street and across it from the line of the first drawing, and the ground there over the grade of the street
  for (const [s, u, rise] of [[56, 6, 0.07], [70, 8, 0.17], [91, 8, 0.1], [112, 9, 0.27], [126, 10, 0.29], [140, 9, 0.22], [175, 8, 0.1], [189, 8, 0.17], [210, 8, 0.11], [200, 13.5, 0.6], [212, 15, 0.92], [164, 17, -0.3]]) {
    const y = gardenWalkLevel(s, u)! - surveyedGrade(s); assert.ok(Math.abs(y - 0.1 - rise) < 0.16, `${s} m, ${u} m: ${y.toFixed(2)} for ${rise}`);
  }
  for (let s = 46; s < 218; s++) for (let u = KERB; u < 8.4; u += 0.5) { const a = gardenWalkLevel(s, u)!, b = gardenWalkLevel(s + 1, u)!, c = gardenWalkLevel(s, u + 0.5)!; assert.ok(Math.abs(a - b) < 0.12 && Math.abs(a - c) < 0.03, `${s}, ${u}`); }
});

test('the kerb, the balustrade and the posts keep their measured distances', () => {
  const wall = monuments.find((m) => m.id === 'arches-terrace-wall')!, posts = monuments.find((m) => m.id === 'arches-kerb-posts')!;
  const half = (m: Monument) => (m.outline as P[]).slice(0, m.outline!.length / 2).map(([x, z], i) => [...place(x, z), Number(String(m.look!.levels).split(',')[i])]);
  const along = half(wall).filter(([s, u]) => s > 46 && u < 10); assert.ok(along.length > 8);
  // 4.4 m from the face of the kerb to the balustrade, and it stands on the pavement
  for (const [s, u, y] of along) { assert.ok(Math.abs(u - KERB - 4.45) < 0.25, `${s.toFixed(0)} m: ${u.toFixed(2)}`); assert.ok(Math.abs(y - gardenWalkLevel(s, Math.min(u, 9))! - lift) < 0.03, `${s.toFixed(0)} m: ${y}`); }
  const row = half(posts); assert.equal(row.length, 49);
  for (const [s, u, y] of row) assert.ok(Math.abs(y - gardenWalkLevel(s, u)! - lift) < 0.03, `post at ${s.toFixed(0)} m`);
  for (let i = 1; i < 44; i++) { assert.ok(Math.abs(row[i][0] - row[i - 1][0] - 4) < 0.1); assert.ok(Math.abs(row[i][1] - KERB - 0.6) < 0.1); }
});

test('dark stones form two double lines and a zigzag between them, and only near by', () => {
  const dark = built(0).get('settsDark')!.getAttribute('position'); let first = Infinity, last = 0; const at: P[] = [];
  for (let i = 0; i < dark.count; i += 3) { const p = place((dark.getX(i) + dark.getX(i + 1) + dark.getX(i + 2)) / 3, (dark.getZ(i) + dark.getZ(i + 1) + dark.getZ(i + 2)) / 3); at.push(p); first = Math.min(first, p[0]); last = Math.max(last, p[0]); assert.ok(p[1] > 5.8 && p[1] < 10.6, `${p}`); }
  assert.ok(first < 44 && last > 216); for (const d of [1, 2] as const) assert.ok(!built(d).has('settsDark'));
  // across the middle of the band: a double line every 1.34 m, 3 m broad by the balustrade
  for (let s = 60; s < 90; s += 2) assert.ok(at.some(([a, u]) => Math.abs(a - s) < 1 && u > 7 && u < 8), `nothing across at ${s} m`);
  for (let i = 0; i < dark.count; i++) { const [s, u] = place(dark.getX(i), dark.getZ(i)), over = dark.getY(i) - lift - gardenWalkLevel(s, u)!; assert.ok(over > 0.005 && over < 0.04, `${over.toFixed(3)} over the pavement at ${s.toFixed(1)}, ${u.toFixed(1)}`); }
});

test('beside the lawn it ends in the land, and the circle below is of cobbles', () => {
  for (const detail of [0, 1, 2] as const) { const p = built(detail).get('rough')!.getAttribute('position'); let low = Infinity; for (let i = 0; i < p.count; i++) low = Math.min(low, p.getY(i) - lawn(p.getX(i), p.getZ(i))); assert.ok(low < -0.3); }
  const ring = pavingOf(streets.find((s) => s.id === 'praca-joao-paulo-ii')!, 2026); assert.equal(ring.way, 'cobbles'); assert.ok(!ring.lines);
  for (const year of [1934, 1960]) assert.equal(built(0, year).size, 0);
});

test('the land is laid anew below it: the court of São Bento deep behind the balustrade, nothing over the pavement', () => {
  const pace = TILE_METRES / 256, [west, north, east, south] = FREITAS_BOX; let laid = 0;
  for (const [v, o] of [[west, ORIGIN_TILE[0]], [north, ORIGIN_TILE[1]]]) { const k = v / pace + o % 1 * 256 - 0.5; assert.ok(Math.abs(k - Math.round(k)) < 0.01, `${v}: ${k}`); }
  for (let x = west; x <= east + 1; x += pace) for (let z = north; z <= south + 1; z += pace) {
    const h = freitasGround(x, z, NaN); if (Number.isNaN(h)) continue; laid++;
    const [s, u] = place(x, z), level = s > 2 && s < 226 ? gardenWalkLevel(s, u) : null;
    if (level !== null && u < 9) assert.ok(h < level + 0.3, `${s.toFixed(0)}, ${u.toFixed(1)}: ${h} over ${level.toFixed(2)}`);
    if (s > 50 && s < 85 && u > 15 && u < 22) assert.ok(h < surveyedGrade(s) - 1, `the court at ${s.toFixed(0)} m: ${h}`);
  }
  assert.ok(laid > 140); assert.equal(freitasGround(0, 0, 12.5), 12.5);
  assert.match(readFileSync(new URL('../scripts/land.mjs', import.meta.url), 'utf8'), /\[FREITAS_BOX, freitasGround\]/);
});
