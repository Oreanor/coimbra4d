import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { queiros596House, queiros596Roofs, queiros596Seeds } from '../lib/town/queiros596.ts';
import type { House } from '../lib/town/city.ts';

// TOWN points at a town built apart from the public one.
const town: House[] = JSON.parse(gunzipSync(readFileSync(process.env.TOWN ?? 'public/today/town.json.gz')).toString()).houses;
const house = (seed: number) => { const h = town.find(x => x.seed === seed); assert.ok(h, `${seed}`); return h; };
const built = (seed: number, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildHouse(kit, house(seed), 2026, detail); return kit.finish(); };

// House and the highest point of it by the laser of 2024 or the Street View; before, some of these stood metres off.
const tops: [number, number][] = [[574324066, 107.75], [1174833349, 103.8], [456948102, 105.9], [1268798876, 105.5], [1630495823, 103.8], [1131200050, 106.5], [1156067620, 103.3], [105090735, 100.1], [963576971, 102.1], [263976191, 102.05], [1344070357, 97.6],
  [386734614, 101.25], [396179744, 108.05], [46331130, 108], [780710281, 85], [256180340, 85.5], [429489535, 85.9], [679471957, 96.45], [1542052930, 91.4]];
test('the houses of Rua Eça de Queiroz stand at the height of the laser', () => {
  for (const [seed, top] of tops) { let y = -Infinity; for (const [, g] of built(seed)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); } assert.ok(Math.abs(y - top) < .35, `${seed}: ${y.toFixed(2)} against ${top}`); }
});

// Openings of the street wall storey by storey, as counted on the Street View. Lights in the plinth and those drawn on the wall are not among them.
const rows: Record<number, number[]> = { 574324066: [3, 3, 3], 1174833349: [3, 3], 1136525104: [3], 263976191: [5], 456948102: [4, 6], 1907063528: [3], 1268798876: [4, 4], 1630495823: [5], 1131200050: [7, 5],
  1375517964: [3, 7, 7], 226419233: [5, 5], 963576971: [2, 1], 2092167024: [3], 1741796044: [4, 4], 105090735: [3], 1127573498: [5, 5, 1, 1], 1156067620: [6, 6], 2085293944: [1] };
test('no window or door of the eighteen fronts is lost', () => {
  assert.deepEqual(queiros596Seeds.toSorted(), Object.keys(rows).map(Number).toSorted());
  for (const [seed, want] of Object.entries(rows)) assert.deepEqual(openings(new MeshKit(), house(+seed), 2026)[0].floors.map(r => r.length), want, seed);
});

test('every material of the street is in the palette, near and far', () => {
  for (const seed of new Set([...queiros596Seeds, ...queiros596Roofs])) for (const detail of [0, 1, 2] as const) for (const [name] of built(seed, detail)) assert.ok(name in PALETTE, `${seed}: ${name}`);
});

test('a later survey of a roof is kept', () => {
  const h = house(1174833349), later = { ...h, lidar: { ...h.lidar!, eaves: 90 } } as House;
  assert.equal(queiros596House(later), later);
  assert.notEqual(queiros596House(h), h);
});

test('the fronts are of 2026 only', () => {
  const kit = new MeshKit(); buildHouse(kit, house(2092167024), 1960, 0); const then = new Map(kit.finish()), now = new Map(built(2092167024));
  const top = (m: typeof then) => Math.max(...[...m.values()].map(g => { const p = g.getAttribute('position'); let y = -Infinity; for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); return y; }));
  assert.ok(top(now) > top(then) + .5, `${top(now)} ${top(then)}`);
});
