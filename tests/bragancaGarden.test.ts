import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument, P } from '../lib/town/city.ts';
import { inRing } from '../src/geometry/planar.ts';
import { bragancaGarden, FLOOR, LINE, PILLARS, SOIL, STRIP, TOP, WALK } from '../lib/town/monuments/bragancaGarden.ts';
import { BRAGANCA_FLOOR, BRAGANCA_RISE } from '../lib/town/navarro1934.ts';

// The garden before the first Hotel Bragança in 1934: sites/coimbra-timeline/dossiers/1934/hotel-braganca-garden.md.
const read = (p: string) => JSON.parse(readFileSync(new URL(`../data/${p}`, import.meta.url), 'utf8'));
const it = (read('monuments.json') as Monument[]).find((m) => m.id === 'hotel-braganca-garden-1899')!, LAND = 19.9;
const gone = (read('gone-houses.json') as { id: string; outline: P[] }[]).filter((h) => /^plan34-13[abcd]$/.test(h.id));
const way = (read('streets.json') as { id: string; from: number; to?: number; line: P[] }[]).find((s) => s.id === 'rua-antonio-granjo-1899')!;
const plants = (read('greens.json') as { id: string; from: number; to?: number; at: P[] }[]).filter((g) => g.id.startsWith('hotel-braganca-'));
const built = (detail: Detail) => {
  const kit = new MeshKit(), at: [number, number, number][] = []; let n = 0; bragancaGarden(kit, it, () => LAND - it.floor!, detail, 1934);
  for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); n += p.count / 3; for (let i = 0; i < p.count; i++) at.push([p.getX(i) + it.at[0], p.getY(i) + it.floor!, p.getZ(i) + it.at[1]]); }
  return { at, n };
};
/** How far a point lies within a ring, m; below nought outside. */
const deep = ([x, z]: P, ring: P[]) => { let d = Infinity; ring.forEach(([a, b], i) => { const [c, e] = ring[(i + 1) % ring.length], u = c - a, w = e - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * w) / (u * u + w * w))); d = Math.min(d, Math.hypot(x - a - u * t, z - b - w * t)); }); return inRing(x, z, ring) ? d : -d; };
const alongFence = (s: number): P => { const [a, b] = [LINE[2], LINE[3]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l]; };

test('it stands in 1934 and in no other slice, its line is that of the plan', () => {
  assert.ok(it.from! > 1873 && it.to! > 1934 && it.to! < 1960); LINE.forEach((p, i) => assert.deepEqual(it.outline![i], p)); assert.ok(way.from > 1873 && way.to! > 1934 && way.to! < 1960);
});
test('the hotel stands on a foot over street and garden, its steps come down to the soil', () => { assert.equal(FLOOR, BRAGANCA_FLOOR); assert.ok(Math.abs(FLOOR - BRAGANCA_RISE - LAND) < 0.15); });
test('on the card of after 1931 the bend, the pier and the pillar fall where the model has them', () => {
  // the camera, off 24 points of the hotel: x, height over its floor, z, bearing, the level of the eye on the picture, tilt, focal length in pixels
  const [x, y, z, yaw, eye, roll, f] = [-511.824, 0.367, 55.714, -0.136, 475.98, 0.011, 1396.5];
  const px = ([a, b]: P, h: number) => { const u = a - x, w = b - z, far = u * Math.sin(yaw) - w * Math.cos(yaw), X = (u * Math.cos(yaw) + w * Math.sin(yaw)) / far * f, Y = (y - h) / far * f; return [450.5 + X * Math.cos(roll) - Y * Math.sin(roll), eye + X * Math.sin(roll) + Y * Math.cos(roll)]; };
  const near = (p: P, h: number, seen: P, by: number) => { const q = px(p, h); assert.ok(Math.hypot(q[0] - seen[0], q[1] - seen[1]) < by, `${q} ${seen}`); };
  near(LINE[1], TOP.wall, [430, 481], 4); near(LINE[1], LAND - FLOOR, [430, 521], 5); near(alongFence(0), TOP.pier, [611, 481], 9); near(alongFence(PILLARS[0]), TOP.cap, [828, 444], 7); near(alongFence(PILLARS[0]), TOP.urn, [828, 406], 7); near(alongFence(3), TOP.plinth, [732, 517], 9);
});
test('heights over the street: a wall to the chest, pillars near three metres', () => {
  const high = built(0).at.reduce((a, p) => Math.max(a, p[2] > 15 && p[0] > -508.5 ? p[1] : 0), 0) - LAND; assert.ok(high > 3.3 && high < 3.7, `${high}`);
  const wall = built(0).at.reduce((a, p) => Math.max(a, p[2] < 4 ? p[1] : 0), 0) - LAND; assert.ok(wall > 1.4 && wall < 1.65, `${wall}`);
});
test('nothing of it enters a house, and only the post leans over the street', () => {
  for (const d of [0, 1, 2] as const) for (const [x, y, z] of built(d).at) { for (const h of gone) assert.ok(deep([x, z], h.outline) < 0.06, `${h.id} ${x} ${z}`); if (x < -512.9 && y > LAND + 0.3) assert.ok(deep([x, z], way.line) < 0.1, `${x} ${z}`); }
});
test('plants stand in the soil, off walk and walls; two trees before the fence', () => {
  for (const g of plants) { assert.ok(g.from > 1873 && g.to! > 1934 && g.to! < 1960, g.id); for (const p of g.at) { const out = /umbrella|ivy/.test(g.id); assert.equal(inRing(...p, SOIL), !out, `${g.id} ${p}`); for (const r of [WALK, STRIP]) assert.ok(deep(p, r) < -0.15, `${g.id} ${p}`); for (const h of gone) assert.ok(deep(p, h.outline) < -0.5, `${g.id} ${p} ${h.id}`); } }
});
test('each level of detail is lighter', () => { const n = ([0, 1, 2] as const).map((d) => built(d).n); assert.ok(n[0] > n[1] && n[1] > n[2] && n[0] < 9000, `${n}`); });
