import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { carmoChurch, FLOOR, H, STAIRS, TOWER } from '../lib/town/monuments/carmoChurch.ts';
import { sofiaRanges } from '../lib/town/monuments/sofiaColleges.ts';
import type { Detail } from '../lib/town/monuments/modernParts.ts';

// Ticket 1338: the front of Carmo by the survey published in 2012 and the laser of 2024 (dossiers/today/rua-da-sofia/carmo-1338.md).
type Point = [number, number, number];
const built = (detail: Detail, year: number) => {
  const kit = new MeshKit(), all: { matter: string; p: Point[] }[] = [];
  carmoChurch(kit, 19.5, 42.4, (_x, z) => Math.max(0, -z * .17), detail, year);
  for (const [matter, g] of kit.finish()) { const a = g.getAttribute('position'); for (let i = 0; i < a.count; i += 3) all.push({ matter, p: [0, 1, 2].map(k => [a.getX(i + k), a.getY(i + k), a.getZ(i + k)] as Point) }); }
  return all;
};
/** The first face a level look from the street meets at a place of the front. */
const meets = (all: ReturnType<typeof built>, x: number, y: number, skip: string[] = []) => {
  let best = { z: -Infinity, matter: '' };
  for (const { matter, p: [a, b, c] } of all) {
    if (skip.includes(matter)) continue;
    const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-9) continue;
    const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d, v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d, w = 1 - u - v;
    if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue;
    const z = u * a[2] + v * b[2] + w * c[2]; if (z > best.z) best = { z, matter };
  }
  return best;
};

test('the porch stands over the street: a pedestal under the side openings, steps through the three arches', () => {
  const now = built(0, 2026);
  for (const x of [-3.8, 3.8]) assert.ok(meets(now, x, 1).z > 0, `the pedestal at ${x}`);
  for (const x of [0, -TOWER, TOWER]) { assert.ok(meets(now, x + .07, 1.45, ['iron']).z < -1, `the steps at ${x}`); assert.ok(meets(now, x + .07, 3.6, ['iron']).z < -3, `the way in at ${x}`); }
  assert.ok(FLOOR > 1.5 && FLOOR < 1.7);
  assert.equal(meets(now, .3, 4).matter, 'timberDark');
});

test('before 1854 there is no stair in the middle and no iron but the bells and the windows to the lane', () => {
  const old = built(0, STAIRS - 1), now = built(0, STAIRS), low = (all: typeof old) => all.filter(t => t.matter === 'iron' && t.p.every(q => q[1] < 4 && q[2] > -2)).length;
  assert.ok(meets(old, .07, 1.45).z > 0); assert.ok(meets(old, TOWER + .07, 1.45).z < -1); assert.equal(low(old), 0); assert.ok(low(now) > 1000);
});

test('widths and heights keep to the survey of 2012 and the laser of 2024', () => {
  const now = built(0, 2026), stone = now.filter(t => t.matter === 'limeFaint').flatMap(t => t.p), at = (x: number, y: number) => meets(now, x, y, ['iron']);
  assert.ok(Math.abs(Math.max(...stone.filter(q => q[1] > 15.3 && q[1] < 19 && q[2] > -4.9).map(q => q[0])) - H) < .2);
  for (const s of [-1, 1]) { assert.equal(at(s * 3.8, 11.5).matter === 'glass' || at(s * 3.8, 11.5).matter === 'white', true); assert.ok(at(s * 3.87, 10.4).z > .05, 'the arms'); assert.equal(at(s * TOWER + .3, 17.9).matter, 'dark', 'the bells'); }
  assert.ok(at(0, 15).z > .4, 'the cornice'); assert.ok(at(0, 8.1).z < 0 && at(0, 8.5).z >= 0, 'the crown of the arch');
  const tile = now.filter(t => t.matter === 'tile').flatMap(t => t.p); assert.ok(Math.abs(Math.max(...tile.map(q => q[1])) - 20.5) < .05);
});

test('every distance is built whole, and the college ends at the tower', () => {
  const size: number[] = [];
  for (const detail of [0, 1, 2] as const) { const all = built(detail, 2026); size.push(all.length); assert.ok(all.every(t => t.p.flat().every(Number.isFinite))); }
  assert.ok(size[0] > size[1] && size[1] > size[2] && size[2] < 300, size.join(' '));
  const M = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as { id: string; at: [number, number]; turn: number }[]), by = (id: string) => M.find(m => m.id === id)!, church = by('carmo-church'), college = by('carmo');
  const a = college.turn * Math.PI / 180, ux = -Math.cos(a), uz = -Math.sin(a), edge = Math.max(...sofiaRanges('carmo', 2026)!.filter(r => r.box[3] === 0).map(r => r.box[2])), p = [college.at[0] + ux * edge, college.at[1] + uz * edge];
  const b = church.turn * Math.PI / 180, local = (p[0] - church.at[0]) * -Math.cos(b) + (p[1] - church.at[1]) * -Math.sin(b);
  assert.ok(Math.abs(local + H) < .15, `the end of the college at ${local.toFixed(2)}`);
});
