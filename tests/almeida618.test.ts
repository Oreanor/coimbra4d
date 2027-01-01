import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { almeida618House, almeida618Seeds } from '../lib/town/almeida618.ts';
import { almeida618Roofs } from '../lib/town/almeida618Roofs.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;

// Openings of each storey on the street, ground floor first, as counted on the views of June 2026.
const seven = (ground: number, n: number) => [ground, n, n, n, n, n, n];
const street: Record<number, number[]> = {
  1481359911: [2, 3, 3], 542584826: [0], 2022764804: [2, 3], 443309414: [1, 2], 1849681949: [5], 196657713: [0, 3], 1331377533: [11, 11, 11, 11],
  1613857172: [7, 3, 3], 1329994930: [7, 3, 3], 1075941596: [5, 6, 5], 42880124: [7, 6, 6], 759862946: [7, 6, 6], 861224850: [3, 3], 1162754649: [3, 3],
  1998401630: seven(6, 6), 1895678544: seven(8, 7), 1302635467: seven(7, 3), 189600155: seven(7, 3), 592864120: seven(8, 7), 800775002: seven(8, 7),
};
test('the last part of Rua António José de Almeida keeps the bays of every front', () => {
  assert.deepEqual(Object.keys(street).map(Number).sort((a, b) => a - b), [...almeida618Seeds].sort((a, b) => a - b));
  for (const [seed, rows] of Object.entries(street)) { if(!rows[0] && rows.length === 1) continue; // 1358: only a garage gate below the floor, drawn by the front
    const all = openings(new MeshKit(), of(+seed), 2026).map(w => String(w.floors.map(r => r.length))); assert.ok(all.includes(String(rows)), `${seed}: ${rows} among ${all.join(' | ')}`); }
});
test('every roof fitted to the laser finds its house and stands above the ground', () => {
  for (const seed of Object.keys(almeida618Roofs).map(Number)) { const h = of(seed), own = almeida618House(h); assert.notEqual(own, h, `${seed} keeps the roof of the snapshot`); assert.ok(own.lidar!.ridge >= own.lidar!.eaves && own.lidar!.eaves > h.foot + 1.5, `${seed}`); }
});
// The engine presses the storeys down under low eaves, and then sills and balconies of the drawing leave their windows.
test('the storeys of a house under one roof end where its eaves are', () => {
  for (const seed of almeida618Seeds) { const { lidar, floor } = almeida618House(of(seed)); if (!lidar || 'parts' in lidar) continue; assert.ok(Math.abs(lidar.openingEaves! - lidar.eaves) < .35, `${seed}: front ${(lidar.openingEaves! - floor).toFixed(2)}, roof ${(lidar.eaves - floor).toFixed(2)}`); }
});
// A house of several heights is drawn on one of its parts: the drawing is lost in silence when that part is not found.
test('the drawing of every front is there', () => {
  const need: Record<number, string[]> = { 1481359911: ['iron', 'pitch'], 542584826: ['glass', 'limeSlate'], 2022764804: ['doorMaroon'], 443309414: ['doorMaroon'], 1849681949: ['concrete'], 196657713: ['limeDark'], 1331377533: ['limeMoss'], 1613857172: ['ironWhite'],
    1329994930: ['limeSalmon'], 1075941596: ['ironWhite', 'limeMadder'], 42880124: ['limeMadder'], 759862946: ['iron'], 861224850: ['azulejo'], 1162754649: ['azulejo'], 1998401630: ['limeLilac'], 1895678544: ['mosaicTaupe'],
    1302635467: ['limeButter', 'limePeach'], 189600155: ['limeButter', 'limePeach'], 592864120: ['limeDamask'], 800775002: ['limeDamask'] };
  for (const [seed, names] of Object.entries(need)) { const kit = new MeshKit(); buildHouse(kit, of(+seed), 2026, 0); const made = kit.finish(); for (const name of names) assert.ok(made.get(name), `${seed}: ${name}`); }
});

// Review of ticket 618: fences that left gaps between the houses, side walls without their windows, a garage and a passage under a house.
test('fences, yards and side walls seen from the street are closed', () => {
  const made = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); return kit.finish(); };
  const ends = (seed: number) => { const own = almeida618House(of(seed)), [[ax, az], [bx, bz]] = own.outline!, l = Math.hypot(bx - ax, bz - az); let low = 0, high = 0;
    for (const g of made(seed).values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const u = ((p.getX(i) - ax) * (bx - ax) + (p.getZ(i) - az) * (bz - az)) / l; low = Math.min(low, u); high = Math.max(high, u - l); } } return [-low, high]; };
  for (const seed of [1329994930, 1075941596, 42880124, 759862946]) { const [left, right] = ends(seed); assert.ok(left > .5 && right > .5, `${seed}: the fence passes the corners by ${left.toFixed(2)} and ${right.toFixed(2)}`); }
  // the covered passage of 661 goes 6.5 m into the house: nothing of the house stands in it
  for (const [name, g] of made(2022764804)) { const p = g.getAttribute('position'), at = (i: number) => [p.getX(i) - 625.4, p.getY(i), p.getZ(i) + 379.6];
    const index = g.getIndex(), n = index ? index.count : p.count, v = (i: number) => at(index ? index.getX(i) : i);
    for (let i = 0; i < n; i += 3) { const c = [0, 1, 2].map(k => (v(i)[k] + v(i + 1)[k] + v(i + 2)[k]) / 3), u = c[0] * .9737 + c[2] * .2281, o = c[2] * .9737 - c[0] * .2281; assert.ok(!(u > 5.3 && u < 8.2 && o < -.6 && o > -6 && c[1] > 123 && c[1] < 124.9), `${name} at ${u.toFixed(2)}, ${o.toFixed(2)}, ${c[1].toFixed(2)}`); } }
});
