import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';
import { reliefOf } from '../scripts/town/bake.mjs';
import { cutsOf } from '../lib/looks/groundCuts.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { isMilagreCanopy, SHED8427 } from '../lib/town/milagreYards.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { pavingOf } from '../lib/town/paving.ts';
import type { House, P, Street } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const inRing = ([x, z]: P, r: readonly P[]) => { let inside = false; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; if (a[1] > z !== b[1] > z && x < a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])) inside = !inside; }); return inside; };
type Tri = [number, number, number][];
const tris = (h: House, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, h, 2026, detail); return [...kit.finish()].flatMap(([key, g]) => { assert.ok(key in PALETTE, key); const q = g.index ? g.toNonIndexed() : g, p = q.getAttribute('position'); return Array.from({ length: p.count / 3 }, (_, i) => ({ key, t: [0, 1, 2].map(k => [p.getX(i * 3 + k), p.getY(i * 3 + k), p.getZ(i * 3 + k)]) as Tri })); }); };
/** The heights of what is built over a place. */
const over = (list: { t: Tri }[], x: number, z: number) => list.flatMap(({ t: [a, b, c] }) => { const d = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]); if (Math.abs(d) < 1e-9) return []; const u = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / d, v = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / d; return u < 0 || v < 0 || u + v > 1 ? [] : [a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1])]; });

test('the canopy is open: a roof on posts, no wall under it, and both windows of the gable are free', () => {
  const h = of(SHED8427.seed); assert.ok(isMilagreCanopy(h, 2026) && !isMilagreCanopy(h, 2000)); assert.equal(openings(new MeshKit(), h, 2026).length, 0);
  for (const detail of [0, 1, 2] as const) { const all = tris(h, detail), top = over(all, -1066.5, 1031.6); assert.ok(top.some(y => y > 95 && y < 95.3)); assert.ok(!top.some(y => y > 93.5 && y < 94.9), `level ${detail}`); }
  assert.equal(openings(new MeshKit(), of(56506615), 2026).find(w => w.k === 1)!.floors[0].length, 2);
});

test('the light well, the sunk yard and the hollow by the door lie open under the terrace and the landing', async () => {
  const land = drawnGround(await groundOf(reliefOf('today'), 800)), cuts = cutsOf(2026), two = tris(of(56506615)), four = tris(of(954215795));
  const shown = (x: number, z: number) => { const y = land(x, z); return cuts.some(c => inCut(c, x, z, y, 2026)) ? -Infinity : y; };
  const tread = (list: typeof two, x: number, z: number) => Math.max(shown(x, z), ...over(list, x, z).filter(y => y < 94.5));
  for (const [list, x, z, y, what] of [[two, -1070.3, 1038.2, 92.92, 'well'], [two, -1076.1, 1038.3, 93.1, 'hollow'], [two, -1070, 1039.6, 93.9, 'terrace'], [two, -1074.6, 1039.6, 94.02, 'path'], [four, -1082, 1038.8, 92.3, 'sunk yard'], [four, -1078, 1039, 94.06, 'landing']] as const)
    assert.ok(Math.abs(tread(list, x, z) - y) < .03, `${what}: ${tread(list, x, z)}`);
});

test('the lane runs south of the garden walls', () => {
  const lanes = JSON.parse(readFileSync('data/streets.json', 'utf8')), lane = (lanes.streets ?? lanes).find((s: { id: string }) => s.id === 'travessa-da-rua-do-milagre-das-rosas');
  for (const [x, z] of lane.line) if (x > -1087 && x < -1064) assert.ok(z - lane.width / 2 > 1040.7, `${x}`);
});

test('the street meets the yard wall in asphalt, its pavements are strips of their own clear of the houses (ticket 1373)', () => {
  const all = JSON.parse(readFileSync('data/streets.json', 'utf8')), list: Street[] = all.streets ?? all, way = (id: string) => list.find(s => s.id === id)!;
  for (const id of ['rua-do-milagre-das-rosas', 'rua-do-milagre-das-rosas-3']) assert.deepEqual(pavingOf(way(id), 2026), { way: 'asphalt' });
  const off = ([x, z]: P, l: readonly P[]) => Math.min(...l.slice(1).map((b, i) => { const a = l[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); }));
  const fresh = of(1457331099).outline![0][0] > -1061;
  // the asphalt reaches the foot of the wall before the canopy, no pavement lies between
  const north = way('rua-do-milagre-das-rosas-3'); for (const p of [[-1065.1, 1037.4], [-1064.65, 1034.9], [-1064.2, 1033], [-1063.65, 1030.4]] as P[]) assert.ok(off(p, north.line) < north.width / 2 + .15, `${p}`);
  for (const [id, roads] of [['passeio-milagre-das-rosas-nascente', ['rua-do-milagre-das-rosas', 'rua-do-milagre-das-rosas-3']], ['passeio-milagre-das-rosas-poente', ['rua-do-milagre-das-rosas']]] as const) {
    const strip = way(id), n = strip.line.length / 2; assert.equal(strip.paving, 'marble');
    // its kerb lies within half a metre of the edge of the asphalt, and no house stands on it (in a map baked before January 2027 both rows stand 1-3 m off their places, over the pavements: nothing to compare there)
    for (const p of strip.line.slice(0, n)) assert.ok(Math.min(...roads.map(r => Math.abs(off(p, way(r).line) - way(r).width / 2))) < .6, `${id} ${p}`);
    if (fresh) for (const h of houses) if (h.outline && Math.hypot(h.at[0] + 1070, h.at[1] - 1065) < 70) for (const p of strip.line) assert.ok(!inRing(p, h.outline), `${id} ${p} in ${h.seed}`);
  }
});
