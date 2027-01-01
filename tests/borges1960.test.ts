import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';

// Rua Ferreira Borges as on the cards and photographs of 1950–1965 (dossiers/year-1960/rua-ferreira-borges-houses.md).
const today = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses as House[];
/** The house as the build of 1960 has it: without the survey of today. */
const house = (seed: number): House => { const h = { ...today.find((h) => h.seed === seed)! }; delete h.lidar; if (h.front?.from === 2026) delete h.front; return h; };
function look(seed: number, year: number, detail: 0 | 1 | 2 = 0, h = house(seed)) {
  const kit = new MeshKit(), names = new Set<string>(); buildHouse(kit, h, year, detail, () => h.foot);
  const points: [number, number, number, string][] = [];
  for (const [name, g] of kit.finish()) { names.add(name); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) points.push([p.getX(i), p.getY(i), p.getZ(i), name]); }
  return { h, names, points, top: Math.max(...points.map((p) => p[1])) };
}
const CHIADO = 1320891522, ORIEL = 1675513216, BANK = 1006061788, CRUZ = 1649159905, TERRACE = 374360508, TOWER = 25035612, GATE = 2072014029;

test('the Chiado has its iron front and its glass over the door in 1934 and 1960', () => {
  const { names, points } = look(CHIADO, 1960);
  assert.ok(names.has('wine') && names.has('glassRoof'));
  const reach = Math.min(...points.filter((p) => p[3] === 'glassRoof').map((p) => p[0]));
  assert.ok(reach < -283.9, String(reach));
  assert.ok(look(CHIADO, 1934).names.has('glassRoof')); // the procession of 1935, portugal-310
});
test('№3699 stands out over the street in the middle', () => {
  const { points } = look(ORIEL, 1960);
  assert.ok(points.some(([x, y, z, m]) => m === 'glass' && y > 36 && y < 46 && x < -281.8 && Math.abs(z - 37.2) < 1.5));
});
test('the corner house by the gate has a cut corner and a belvedere with arched lights', () => {
  for (const year of [1934, 1960]) {
  const { points, top } = look(BANK, year);
  assert.ok(top > 49.6 && top < 50.4, String(top)); // the round top of the box behind it
  assert.ok(points.some((p) => p[3] === 'glass' && p[1] > 44));
  const corner = points.filter(([x, y, z]) => y > 32 && y < 41 && Math.hypot(x + 280.8, z - 17.1) < 0.35);
  assert.equal(corner.length, 0);
  assert.ok(points.some((p) => p[3] === 'lead' && p[1] > 44));
  }
});
test('№5939 keeps the level of its shop and its gable on the steps', () => {
  const { points, top } = look(CRUZ, 1960);
  assert.ok(Math.abs(top - 44.1) < 1.4, String(top));
  const rail = points.filter((p) => p[3] === 'iron' && p[1] > 28.7 && p[1] < 30.2).map((p) => p[2]);
  assert.ok(Math.max(...rail) - Math.min(...rail) > 6, 'one balcony all along');
});
test('№4567 looks on the terrace with a balcony and ends below 40 m', () => {
  const { points, top } = look(TERRACE, 1960);
  assert.ok(top < 40.2, String(top));
  assert.ok(points.some(([x, y, , m]) => m === 'iron' && x > -297 && y > 30.7 && y < 32));
});
test('the narrow corner house turns its broad face to the street, whichever way the build lays it', () => {
  const a = look(TOWER, 1960).points.length, h = house(TOWER), kit = new MeshKit();
  const ring = h.outline!, turned = { ...h, outline: [ring[2], ring[3], ring[0], ring[1]], land: h.land && [2, 3, 0, 1].map((k) => h.land![k]), at: [-275.55, -53.35] as [number, number], turn: 104.8, w: 9, joined: undefined };
  buildHouse(kit, turned, 1960, 0, () => h.foot);
  const b = [...kit.finish()].reduce((n, [, g]) => n + g.getAttribute('position').count, 0);
  assert.ok(Math.abs(a - b) < a * 0.05, `${a} ${b}`);
});
test('deep pale awnings hang over the shops of the street in 1934 and 1960 only', () => {
  const far = (year: number) => { const { points } = look(576653876, year); return Math.min(...points.filter((p) => p[1] < 30.5 && p[1] > 28.5 && (p[3] === 'white' || p[3] === 'limeGrey')).map((p) => p[0])); };
  assert.ok(far(1960) < -286, String(far(1960)));
  assert.ok(far(1934) < -286, String(far(1934)));
  assert.ok(far(1873) > -286, String(far(1873)));
});
test('nothing of 1934 and 1960 gets into 2026', () => {
  assert.ok(look(CRUZ, 2026).points.length > 50);
  const corner = look(BANK, 2026).points.filter(([x, , z]) => Math.hypot(x + 280.8, z - 17.1) < 0.35);
  assert.ok(corner.length > 0, 'the corner is whole in 2026');
});
/** White sashes on the street's wall of a house, as far as they come out at `x`, between two heights: where they lie along the street. (The glass itself is of several shades.) */
const panes = (points: [number, number, number, string][], x: number, y0: number, y1: number) => points.filter((p) => p[3] === 'white' && p[0] < x && p[1] > y0 && p[1] < y1).map((p) => p[2]);
test('№3699 in 1934 is the house with sashes of the picture of 1935, not the one with the oriel', () => {
  // (with the neighbours of 1934: the one of today covers a window)
  const then = (JSON.parse(gunzipSync(readFileSync('public/y1934/town.json.gz')).toString()).houses as House[]).find((h) => h.seed === ORIEL)!;
  const { points, top } = look(ORIEL, 1934, 0, then);
  assert.ok(Math.min(...points.filter((p) => p[1] > 37 && p[1] < 43).map((p) => p[0])) > -282.2, 'no oriel');
  assert.ok(top > 43.8 && top < 47, String(top));
  // four axes by the reviewer's measure, in the row of sashes and in the one over it
  for (const [y0, y1] of [[37.9, 39.9], [40.7, 42.6]]) { const at = panes(points, -280.7, y0, y1); for (const z of [33.5, 35.6, 38.4, 40.4]) assert.ok([-0.55, 0.55].every((e) => at.some((v) => Math.abs(v - z - e) < 0.12)), `no light at ${z}, ${y0}`); for (const z of [34.5, 37, 39.4]) assert.ok(!at.some((v) => Math.abs(v - z) < 0.3), `a light at ${z}`); }
});
test('№4348 has its cornice over the third row of arches, and the storey over it stands back', () => {
  for (const year of [1934, 1960]) {
    const { points } = look(GATE, year), glass = points.filter((p) => p[3] === 'glass' && p[2] > 25.8 && p[2] < 31.8);
    assert.ok(Math.min(...glass.filter((p) => p[1] > 40 && p[1] < 44).map((p) => p[0])) < -281, 'the third row lies in the front');
    const attic = glass.filter((p) => p[1] > 44.6); assert.ok(attic.length, 'no lights in the top storey');
    assert.ok(Math.min(...attic.map((p) => p[0])) > -280.6, 'the top storey lies in the front');
  }
});
test('№1674 has its round oriel, its long balcony and the attic behind a balustrade from 1934 to today', () => {
  for (const year of [1934, 1960, 2026]) {
    const { points, top } = look(598432944, year), near = (y0: number, y1: number, m?: string) => points.filter(([x, y, z, n]) => y > y0 && y < y1 && Math.abs(z + 23) < 0.9 && x < -277.3 && (!m || n === m));
    assert.ok(top > 47.5, `${year} ${top}`);
    for (const y of [34, 38.5, 42.5]) assert.ok(near(y, y + 3, 'glass').some(([x]) => x < -277.9), `${year}: a light in the face of the oriel over ${y}`);
    assert.ok(near(45.4, 46.8).some(([x]) => x < -277.9), `${year}: the oriel ends in a balustrade`);
    const rail = points.filter(([x, y, , m]) => m === 'iron' && y > 38 && y < 39.1 && x < -277.3).map((p) => p[2]);
    assert.ok(Math.max(...rail) - Math.min(...rail) > 13, `${year}: one balcony all along`);
  }
  assert.ok(!look(598432944, 1873).points.some(([x, y]) => y > 34 && x < -278.2));
});
test('№2015 has in 1934 and 1960 the front it has today', () => {
  for (const year of [1934, 1960]) assert.ok(look(831192586, year).names.has('limeFaint'), String(year));
});
test('the fronts of the cards stand in 1934 too, before the rough notes of fronts.ts', () => {
  for (const seed of [883913739, 576653876, 1750825231, 1762890226, 831192586]) {
    const count = (year: number) => { const all = new Map<string, number>(); for (const p of look(seed, year).points) all.set(p[3], (all.get(p[3]) ?? 0) + 1); return all; };
    assert.deepEqual([...count(1934)].sort(), [...count(1960)].sort(), String(seed));
  }
});
