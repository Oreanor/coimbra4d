import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings, openingWatch, type Look } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { azevedo649, azevedo649House, azevedo649Roofs, azevedo649Seeds } from '../lib/town/azevedo649.ts';
import type { House } from '../lib/town/city.ts';

// TOWN points at a town built apart from the public one.
const town: House[] = JSON.parse(gunzipSync(readFileSync(process.env.TOWN ?? 'public/today/town.json.gz')).toString()).houses;
const house = (seed: number) => { const h = town.find(x => x.seed === seed); assert.ok(h, `${seed}`); return h; };
const built = (seed: number, detail: 0 | 1 | 2 = 0, year = 2026) => { const kit = new MeshKit(); buildHouse(kit, house(seed), year, detail); return [...kit.finish()]; };

// House, wall, then its openings storey by storey, as counted on the Street View. Lights drawn on the wall are not among them.
const rows: [number, number, number[]][] = [[1108758944, 1, [0, 0]], [1108758944, 0, [2, 1]], [1108758944, 9, [2, 1]], [1108758944, 8, [1, 1]], [417654869, 0, [5, 5]], [1647919705, 0, [3, 5, 5, 5, 5]],
  [1832638755, 0, [5, 5]], [172818074, 0, [5, 5, 5]], [381139361, 0, [1, 6, 6, 6]], [519689781, 0, [7, 6]], [119693516, 0, [3, 2, 2, 2]], [1969449378, 0, [1, 8, 8, 8, 8]], [522287113, 0, [8, 8, 8]], [522287113, 5, [0, 0, 0]], [522287113, 1, [0, 0, 0]], [2022992852, 2, [4]]];
test('no window or door of the fronts is lost', () => {
  for (const [seed, wall, want] of rows) assert.deepEqual(openings(new MeshKit(), house(seed), 2026)[wall].floors.map(r => r.length), want, `${seed} wall ${wall}`);
});

test('every material of the street is in the palette, near and far', () => {
  for (const seed of new Set([...azevedo649Seeds, ...azevedo649Roofs])) for (const detail of [0, 1, 2] as const) for (const [name] of built(seed, detail)) assert.ok(name in PALETTE, `${seed}: ${name}`);
});

test('the walls of the gate pavilions stand inside their eaves', () => {
  for (const seed of [1079965281, 304959627]) {
    const side = (r: readonly (readonly number[])[]) => Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), h = house(seed);
    assert.ok(Math.abs(side(h.outline!) - side(azevedo649House(h).outline!) - .9) < .06, `${seed}`);
  }
});

test('a later survey of a roof is kept, other years are left alone', () => {
  const h = house(519689781), later = { ...h, lidar: { ...h.lidar!, eaves: 90 } } as House;
  assert.equal(azevedo649House(later), later);
  assert.notEqual(azevedo649House(h), h);
  assert.notEqual(built(1969449378, 0, 1960).length, built(1969449378).length);
});

test('the storeys are built where the balconies and belts are drawn', () => {
  const lost: string[] = [];
  for (const seed of azevedo649Seeds) {
    const h = azevedo649House(house(seed)), want = azevedo649(h, { floors: [], roof: {}, holes: () => [] } as unknown as Look).floors, kit = new MeshKit(), ys: number[] = [];
    openingWatch.set(kit, (_, y) => { ys.push(y - h.floor); }); buildHouse(kit, house(seed), 2026, 0); if (!ys.length) continue;
    want.reduce((y, high) => { if (!ys.some(v => Math.abs(v - y) < .15)) lost.push(`${seed}: storey at ${y.toFixed(2)}, built ${[...new Set(ys.map(v => v.toFixed(2)))]}`); return y + high; }, 0);
  }
  assert.deepEqual(lost, []);
});

test('the corner of 603 is a smooth drum from the loggias to the long front', () => {
  const r = azevedo649House(house(522287113)).outline!, way = r.map((p, i) => { const q = r[(i + 1) % r.length]; return { a: Math.atan2(q[1] - p[1], q[0] - p[0]), l: Math.hypot(q[0] - p[0], q[1] - p[1]) }; });
  const turn = way.map((w, i) => { const d = way[(i + 1) % way.length].a - w.a; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) * 180 / Math.PI; }), faces = way.slice(8);
  assert.ok(faces.length >= 12, `${faces.length} faces`);
  for (const [i, w] of faces.entries()) { assert.ok(w.l < .5, `face ${i} is ${w.l.toFixed(2)} m`); assert.ok(turn[8 + i] < 12, `turn ${turn[8 + i].toFixed(1)} after face ${i}`); }
});

test('no eave of the villa hangs over its low porch', () => {
  // The porch along the alley ends under 88 m: nothing of the high eave belongs over its outer wall.
  const r = house(1108758944).outline!, [a, b] = [r[3], r[4]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  for (const [name, g] of built(1108758944)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const x = p.getX(i) - a[0], z = p.getZ(i) - a[1], u = (x * (b[0] - a[0]) + z * (b[1] - a[1])) / l; if (u > .5 && u < 3.2 && Math.abs(x * n[0] + z * n[1]) < .45) assert.ok(p.getY(i) < 89, `${name} at ${p.getY(i).toFixed(1)}`); } }
});
