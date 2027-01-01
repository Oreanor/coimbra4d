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

// Seen on the Street View of September 2026 and January 2022: what closes the yard beside a house, metres along its street wall. Ticket 1257.
const yards: [number, string, number, number][] = [[1741796044, 'between the cream house and the red one', 14.9, 19.9], [1174833349, 'between 2483 and 3516', 13.05, 15.8], [456948102, 'the passage by 3161', -1.4, -.1], [1907063528, 'the passage by 2500', -1.5, -.1], [1907063528, 'the passage by 2372', 11.4, 13.1], [1630495823, 'between 2372 and 3391', -4.9, -.1], [963576971, 'the plots west of 4447', 10.9, 21.1]];
test('the yards between the houses are closed by their gates and walls', () => {
  for (const [seed, name, a, b] of yards) {
    const o = house(seed).outline!, l = Math.hypot(o[1][0] - o[0][0], o[1][1] - o[0][1]), t = [(o[1][0] - o[0][0]) / l, (o[1][1] - o[0][1]) / l], seen = new Set<number>();
    for (const [, g] of built(seed)) { const p = g.getAttribute('position'), ix = g.getIndex(), n = ix ? ix.count : p.count; for (let i = 0; i < n; i += 3) {
      const us = [0, 1, 2].map(k => { const j = ix ? ix.getX(i + k) : i + k, x = p.getX(j) - o[0][0], z = p.getZ(j) - o[0][1]; return Math.abs(-x * t[1] + z * t[0]) < .45 && p.getY(j) < 96 ? x * t[0] + z * t[1] : NaN; });
      if (us.some(Number.isNaN)) continue; for (let u = Math.ceil(Math.min(...us) * 5); u <= Math.max(...us) * 5; u++) seen.add(u); } }
    for (let u = Math.ceil(a * 5); u <= b * 5; u++) assert.ok(seen.has(u), `${name}: open at ${u / 5}`);
  }
});
test('the red house has its windows over the yard, and the passage side of 3335 is pink', () => {
  const side = (seed: number, k: number) => openings(new MeshKit(), house(seed), 2026).find(s => s.k === k)!.floors[0].length;
  assert.equal(side(105090735, 3), 2); assert.equal(side(1907063528, 3), 2);
  assert.ok([...built(1907063528)].some(([m]) => m === 'limeSalmon'));
});

// Side walls seen past the gates: windows storey by storey. Ticket 1257, review 1.
const sides: [number, number, number[]][] = [[1174833349, 1, [2, 2]], [456948102, 5, [2, 3]], [1630495823, 1, [1]], [1630495823, 3, [3]], [963576971, 1, [1, 1]], [1741796044, 1, [0, 0]]];
test('the side walls have the windows seen from the street, and no others', () => {
  for (const [seed, k, want] of sides) assert.deepEqual(openings(new MeshKit(), house(seed), 2026).find(s => s.k === k)?.floors.map(r => r.length) ?? want.map(() => 0), want, `${seed} wall ${k}`);
});
test('the low room of 1984 has its glazed door, the brick of 4563 is red', () => {
  const o = house(1131200050).outline!, l = Math.hypot(o[1][0] - o[0][0], o[1][1] - o[0][1]), t = [(o[1][0] - o[0][0]) / l, (o[1][1] - o[0][1]) / l], p = [...built(1131200050)].find(([m]) => m === 'glass')![1].getAttribute('position'); let low = 0;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) - o[0][0], z = p.getZ(i) - o[0][1], u = x * t[0] + z * t[1]; if (u > .4 && u < 2.9 && Math.abs(-x * t[1] + z * t[0]) < .2 && p.getY(i) < 95.8) low++; }
  assert.ok(low >= 32, `${low}`); assert.ok([...built(105090735)].some(([m]) => m === 'ribClay')); assert.ok(![...built(105090735)].some(([m]) => m === 'brickPale'));
});
