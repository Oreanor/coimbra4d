import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { guarda571Seeds, guardaPlot } from '../lib/town/guarda571.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const box = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); return [...kit.finish()].map(([key, g]) => { g.computeBoundingBox(); return [key, g.boundingBox!] as const; }); };
const row = (seed: number, i: number) => openings(new MeshKit(), of(seed), 2026)[0].floors[i].map(o => o.pane === 'door' ? 'd' : o.pane === 'loggia' ? 'l' : o.pane === 'shop' ? 's' : 'w').join('');
/** The highest point over the plan itself: the footbridge beside the glass room is drawn with it. */
const over = (seed: number) => {
  const kit = new MeshKit(), r = of(seed).outline!; buildHouse(kit, of(seed), 2026, 0); let top = -Infinity;
  const inside = (x: number, z: number) => r.reduce((n, [a, b], i) => { const [c, d] = r[(i + 1) % r.length]; return b > z !== d > z && x < a + (c - a) * (z - b) / (d - b) ? !n : n; }, false);
  for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) if (inside(p.getX(i), p.getZ(i))) top = Math.max(top, p.getY(i)); }
  return top;
};
const HALL = 1340812090, COURT = 1019122461, ROSE_N = 96479807, ROSE_S = 1291730504, GABLE = 21842245, GLASS = 1005728221, OCHRE = 1479467744, WORKS = 833414587;

test('every plot of the avenue is known by its outline, and only so', () => {
  for (const seed of guarda571Seeds) { const h = of(seed); assert.ok(h, String(seed)); assert.notEqual(guardaPlot(h), h, String(seed)); const moved = { ...h, outline: h.outline!.slice(1) }; assert.equal(guardaPlot(moved), moved, String(seed)); }
});
test('roofs stand where the laser has them', () => {
  for (const [seed, y, by] of [[HALL, 29.2, .4], [COURT, 40.3, .3], [ROSE_N, 34.1, .3], [ROSE_S, 34.1, .3], [GABLE, 32.1, .6], [GLASS, 24.85, .3], [OCHRE, 33.3, .7]] as const) {
    const top = seed === GLASS ? over(seed) : Math.max(...box(seed).map(([, b]) => b.max.y)); assert.ok(Math.abs(top - y) < by, `${seed}: ${top}`);
  }
});
test('openings stand in the order the avenue shows', () => {
  assert.equal(row(ROSE_S, 0), 'sssdw'); assert.equal(row(ROSE_N, 0), 'wdsss'); for (const i of [1, 2]) { assert.equal(row(ROSE_S, i), 'wwww'); assert.equal(row(ROSE_N, i), 'wwww'); }
  assert.equal(row(OCHRE, 0), 'sds'); for (const i of [1, 2]) assert.equal(row(OCHRE, i), 'www');
  assert.equal(row(WORKS, 1), 'wwww'); assert.equal(row(GABLE, 1), 'www'); for (const i of [1, 2, 3]) assert.equal(row(COURT, i), 'lwl'); // the tall slot stands open between the loggias
});
test('the footbridge clears the avenue, and its stairs leave the pavement to the walkers', () => {
  const kit = new MeshKit(); buildHouse(kit, of(GLASS), 2026, 0); let low = Infinity, high = -Infinity;
  for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) if (p.getX(i) > -1046 && p.getX(i) < -1033 && p.getZ(i) < 158.5) { low = Math.min(low, p.getY(i)); high = Math.max(high, p.getY(i)); } }
  assert.ok(low > 26.5 && low < 27.3, String(low)); assert.ok(high > 28.5 && high < 29.3, String(high));
  const ways: { id: string }[] = JSON.parse(readFileSync('data/streets.json', 'utf8')); assert.ok(!ways.some(s => s.id === 'ligacao-762572917'), 'the stairs lie flat on the land again');
});
test('the glass room and its footbridge survive a small move of the plot', () => {
  // the outline as it is cut since the stairs left data/streets.json: some 0.2 m off
  const h = of(GLASS), moved = { ...h, outline: h.outline!.map(([x, z]) => [x + .2, z - .1] as [number, number]) }, kit = new MeshKit(); assert.notEqual(guardaPlot(moved), moved);
  buildHouse(kit, moved, 2026, 0); let steel = false, tiles = false;
  for (const [key, g] of kit.finish()) { const p = g.getAttribute('position'); if (key === 'tile') tiles = true; for (let i = 0; i < p.count; i++) if (p.getX(i) > -1046 && p.getX(i) < -1033 && p.getZ(i) < 158.5 && p.getY(i) > 28) steel = true; }
  assert.ok(steel, 'no footbridge'); assert.ok(!tiles, 'a tiled cottage instead of the glass room');
});
