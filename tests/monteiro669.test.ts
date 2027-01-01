import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings, openingWatch, type Look } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { monteiro669, monteiro669House, monteiro669Roofs, monteiro669Seeds } from '../lib/town/monteiro669.ts';
import type { House } from '../lib/town/city.ts';

// TOWN points at a town built apart from the public one.
const town: House[] = JSON.parse(gunzipSync(readFileSync(process.env.TOWN ?? 'public/today/town.json.gz')).toString()).houses;
const house = (seed: number) => { const h = town.find(x => x.seed === seed); assert.ok(h, `${seed}`); return h; };
const built = (seed: number, detail: 0 | 1 | 2 = 0, year = 2026) => { const kit = new MeshKit(); buildHouse(kit, house(seed), year, detail); return [...kit.finish()]; };

// House, wall, then its openings storey by storey. Lights drawn on the wall are not among them.
const rows: [number, number, number[]][] = [
  [1924111040, 0, [3, 3]], [1924111040, 3, [0, 2]], [1615524537, 0, [3, 3]], [968877374, 0, [6, 6]], [968877374, 1, [3, 3]], [968877374, 3, [1, 3]], [584478130, 0, [6, 6]],
  [2053205123, 0, [3, 3]], [782348292, 0, [3, 3, 3, 3, 3]], [1189920825, 0, [4, 4, 4, 4, 4]], [1189920825, 4, [1, 1, 1, 1, 1]], [1189920825, 5, [1, 1, 1, 1, 1]], [1189920825, 6, [1, 1, 1, 1, 1]],
  [1523167518, 0, [1, 3, 3, 3, 3]], [1523167518, 2, [1, 4, 4, 4, 4]], [1523167518, 12, [0, 1, 1, 1, 1]], [821063883, 0, [5, 4, 4, 4]], [883534023, 0, [3, 0]], [883534023, 2, [2, 0]], [883534023, 4, [1, 0]],
];
test('no window or door of the fronts is lost', () => {
  for (const [seed, wall, want] of rows) assert.deepEqual(openings(new MeshKit(), house(seed), 2026)[wall].floors.map(r => r.length), want, `${seed} wall ${wall}`);
});

test('all 18 plots of the ticket are taken, every material is in the palette, near and far', () => {
  const all = new Set([...monteiro669Seeds, ...monteiro669Roofs]); assert.equal(all.size, 18);
  for (const seed of all) for (const detail of [0, 1, 2] as const) for (const [name, g] of built(seed, detail)) { assert.ok(name in PALETTE, `${seed}: ${name}`); assert.ok(g.getAttribute('position').array.every(Number.isFinite), `${seed}: ${name} is broken`); }
});

test('a later survey of a roof is kept, other years are left alone', () => {
  const h = house(1615524537), later = { ...h, lidar: { ...h.lidar!, eaves: 90 } } as House;
  assert.equal(monteiro669House(later), later);
  assert.notEqual(monteiro669House(h), h);
  assert.notEqual(built(1615524537, 0, 1960).length, built(1615524537).length);
});

test('the shed of the yard stands where the laser has it', () => {
  // 8261 is drawn five metres off on the map: open ground there, a roof at 104.5 m beside it.
  const [x, z] = [901.3, -105], r = monteiro669House(house(1435714000)).outline!, xs = r.map(p => p[0]), zs = r.map(p => p[1]);
  assert.ok(Math.min(...xs) < x && x < Math.max(...xs) && Math.min(...zs) < z && z < Math.max(...zs));
});

test('the storeys are built where the balconies and belts are drawn', () => {
  const lost: string[] = [];
  for (const seed of monteiro669Seeds) {
    const h = monteiro669House(house(seed)), want = monteiro669(h, { floors: [], roof: {}, holes: () => [] } as unknown as Look).floors, kit = new MeshKit(), ys: number[] = [];
    openingWatch.set(kit, (_, y) => { ys.push(y - h.floor); }); buildHouse(kit, house(seed), 2026, 0); if (!ys.length) continue;
    want.reduce((y, high) => { if (!ys.some(v => Math.abs(v - y) < .15)) lost.push(`${seed}: storey at ${y.toFixed(2)}, built ${[...new Set(ys.map(v => v.toFixed(2)))]}`); return y + high; }, 0);
  }
  assert.deepEqual(lost, []);
});
