import test from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../lib/town/build.ts';
import type { City, House, P, Street, Town } from '../lib/town/city.ts';
import { buildHouse, doorOf } from '../lib/town/houses.ts';
import { houseRing } from '../lib/town/footprint.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { YEARS } from '../lib/town/years.ts';
import { inside, middle, readOutlines } from '../scripts/town/outlines.mjs';
import { setHouses } from '../scripts/town/plots.mjs';

// A small town of its own on a slope: a high street with a bend, lanes off it, a stair, a square, a wall and a church.
const known = { from: -1000, trust: 'guess' as const, source: 'a test' };
const way = (id: string, kind: Street['kind'], width: number, line: P[]): Street => ({ ...known, id, kind, width, line });
const town = (floors: [number, number], plot: [number, number]): City => ({
  streets: [
    way('high', 'street', 6, [[2000 - 2100, -20], [-20, -10], [60, 30], [130, 34]]), way('lane', 'lane', 3, [[-60, -15], [-66, 40], [-40, 80], [10, 90]]), way('stair', 'steps', 2.6, [[30, 15], [22, 60], [10, 90]]),
    way('north', 'street', 5, [[-80, -60], [0, -64], [70, -40], [60, 30]]), way('square', 'square', 0, [[60, 45], [90, 45], [90, 75], [60, 75]]),
  ],
  quarters: [{ ...known, id: 'all', outline: [[-120, -100], [140, -100], [140, 110], [-120, 110]], kind: 'town', built: 0.95, floors, plot }],
  walls: [{ ...known, id: 'wall', kind: 'town', line: [[-110, -90], [130, -90], [130, 100]], height: 8, thick: 2, teeth: true, towers: [{ at: [130, -90], shape: 'square', size: 7, up: 3 }], gates: [] }],
  monuments: [{ ...known, id: 'church', kind: 'church', at: [-20, 40], turn: 270, size: [12, 24, 14] }],
});
const ground = (x: number, z: number) => 60 + x * 0.05 - z * 0.12 + Math.sin(x / 40) * 1.5;
const TIMES: [number, City][] = [[100, town([1, 2], [11, 14])], [1000, town([1, 1], [9, 11])], [1185, town([1, 2], [5, 8])], [1500, town([1, 3], [5, 9])], [1660, town([2, 3], [5.5, 10])], [1777, town([2, 4], [6, 11])]];
const ringOf = (h: House): P[] => {
  if (h.outline) return h.outline;
  const a = h.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), at = (u: number, v: number): P => [h.at[0] + oz * u - ox * v, h.at[1] - ox * u - oz * v];
  return [at(-h.w / 2, 0), at(h.w / 2, 0), at(h.w / 2, h.d), at(-h.w / 2, h.d)];
};
/** Points inside a house, a little off its walls. */
function within(ring: P[]) {
  const [mx, mz] = middle(ring), out: P[] = [];
  for (const [i, p] of ring.entries()) { const q = ring[(i + 1) % ring.length]; for (const t of [0, 0.25, 0.5, 0.75]) { const x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t, l = Math.hypot(mx - x, mz - z); out.push([x + (mx - x) * 0.75 / l, z + (mz - z) * 0.75 / l]); } }
  return out;
}
const away = ([x, z]: P, line: P[]) => { let m = Infinity; for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z)); } return m; };

for (const [year, city] of TIMES) test(`the houses of ${year} stand along the streets, clear of everything`, () => {
  const houses: House[] = setHouses(city, year, ground, [], null), rings = houses.map(ringOf);
  assert.ok(houses.length > (year < 1100 ? 25 : 70), `${houses.length} houses`);
  assert.deepEqual(setHouses(city, year, ground, [], null), houses);
  const roads = city.streets.filter((s) => s.kind !== 'square'), square = city.streets.find((s) => s.kind === 'square')!.line;
  for (const [i, h] of houses.entries()) {
    const at = `${year} ${h.at}`;
    for (const p of within(rings[i])) {
      for (const s of roads) assert.ok(away(p, s.line) > s.width / 2 - 0.1, `${at} on ${s.id}`);
      assert.ok(!inside(square, ...p), `${at} on the square`); assert.ok(away(p, city.walls[0].line) > 3, `${at} in the wall`);
      assert.ok(!(p[0] > -20 && p[0] < 4 && Math.abs(p[1] - 40) < 6), `${at} in the church`);
      for (const [j, o] of rings.entries()) if (j !== i && Math.hypot(houses[j].at[0] - p[0], houses[j].at[1] - p[1]) < 40) assert.ok(!inside(o, ...p), `${at} in the house at ${houses[j].at}`);
    }
    // its door is on the street and at its level
    const a = h.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), u = doorOf(h, year, h.w), door: P = [h.at[0] + oz * u + ox * 1.2, h.at[1] - ox * u + oz * 1.2];
    assert.ok(roads.some((s) => away(door, s.line) < s.width / 2 + 0.3) || inside(square, ...door), `${at} has no street before its door`);
    assert.ok(Math.abs(h.floor - ground(...door)) < 0.45, `${at}: the door is ${(h.floor - ground(...door)).toFixed(2)} over the street`);
    assert.ok(h.foot <= h.floor && Math.min(...rings[i].map((p) => ground(...p))) >= h.foot - 0.01, `${at} hangs`);
  }
  if (year > 1100) assert.ok(houses.filter((h) => h.joined?.[0] || h.joined?.[1]).length > houses.length * 0.75, 'wall to wall');
});

/** The faces of a house: nine numbers a triangle, by material. */
function drawn(h: House, year: number, detail: Detail) {
  const kit = new MeshKit(), out: number[] = []; buildHouse(kit, h, year, detail);
  for (const [name, g] of kit.finish()) { assert.ok(PALETTE[name], `no colour ${name}`); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) out.push(p.getX(i), p.getY(i), p.getZ(i)); }
  assert.ok(out.every(Number.isFinite)); return out;
}
/** What a ray meets first: above 0 the outside of a face, below 0 the back of one (a hole looks in on it), 0 nothing. */
function first(tris: number[], o: number[], d: number[]) {
  let best = Infinity, side = 0;
  for (let i = 0; i < tris.length; i += 9) {
    const ax = tris[i], ay = tris[i + 1], az = tris[i + 2], ux = tris[i + 3] - ax, uy = tris[i + 4] - ay, uz = tris[i + 5] - az, vx = tris[i + 6] - ax, vy = tris[i + 7] - ay, vz = tris[i + 8] - az;
    const px = d[1] * vz - d[2] * vy, py = d[2] * vx - d[0] * vz, pz = d[0] * vy - d[1] * vx, det = ux * px + uy * py + uz * pz; if (Math.abs(det) < 1e-9) continue;
    const tx = o[0] - ax, ty = o[1] - ay, tz = o[2] - az, u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) continue;
    const qx = ty * uz - tz * uy, qy = tz * ux - tx * uz, qz = tx * uy - ty * ux, v = (d[0] * qx + d[1] * qy + d[2] * qz) / det; if (v < 0 || u + v > 1) continue;
    const t = (vx * qx + vy * qy + vz * qz) / det; if (t > 0 && (t < best - 1e-4 || (t < best + 1e-4 && det > 0))) { best = t; side = Math.sign(det); }
  }
  return side;
}
const kinds: Record<number, string[]> = { 100: ['taberna', 'domus', 'popina', 'farm'], 1000: ['court', 'room'], 1185: ['house', 'shop', 'tower', 'farm'], 1500: ['house', 'shop', 'tower'], 1660: ['house', 'shop', 'palace', 'farm'], 1777: ['house', 'shop', 'palace', 'farm'], 1873: ['house', 'shop', 'palace', 'farm'], 1934: ['house', 'shop', 'farm'], 2026: ['house', 'shop'] };
const some = (year: number, n: number): House[] => Array.from({ length: n }, (_, i) => {
  const kind = kinds[year][i % kinds[year].length], big = kind === 'domus' || kind === 'court' || kind === 'palace' || (kind === 'farm' && year > 1500), w = (big ? 11 : 4) + (i * 7 % 10) * 0.45, d = (big ? 12 : 7) + (i * 3 % 7), lean = i % 4 === 3 ? 0.8 : 0;
  return { at: [0, 0], turn: 180, w, d, floor: 40, foot: 40 - (i % 5) * 1.1, floors: 1 + i % (year < 1100 ? 2 : year > 2000 ? 8 : 4), seed: i * 104729 + 12345, kind, joined: [i % 3 === 1, i % 5 === 1], ...(lean ? { outline: [[-w / 2, 0], [w / 2, 0], [w / 2 + lean, -d], [-w / 2 + lean / 2, -d + lean]] as P[] } : i % 7 === 6 ? { outline: [[-w / 2, 0], [w / 2, 0], [w / 2, -d], [0, -d], [0, -d * 0.6], [-w / 2, -d * 0.6]] as P[] } : {}), ...(year > 1800 ? { built: [1700, 1880, 1935, 1965, 1995][i % (year > 2000 ? 5 : year > 1900 ? 3 : 1)] } : {}) };
});
for (const year of Object.keys(kinds).map(Number)) test(`a house of ${year} is whole from every side and light enough`, () => {
  const houses = some(year, 42), count = [0, 0, 0];
  let holes = 0, rays = 0; const where = new Set<string>();
  for (const [i, h] of houses.entries()) for (const detail of [0, 1, 2] as Detail[]) {
    const tris = drawn(h, year, detail); count[detail] += tris.length / 9 / houses.length;
    let low = Infinity, high = -Infinity; for (let k = 1; k < tris.length; k += 3) { low = Math.min(low, tris[k]); high = Math.max(high, tris[k]); }
    assert.ok(low <= h.foot - 0.6, 'its walls go into the ground'); assert.ok(high > h.floor + h.floors * 2.4 && high < h.floor + h.floors * 4 + 9, `${high - h.floor} m high with ${h.floors} floors`);
    // from outside, at the height of the walls and from above, towards points of the house (a party wall has a neighbour before it)
    for (let k = 0; k < 14; k++) {
      const a = (k + 0.37 * i) * 0.897, c = Math.cos(a), s = Math.sin(a), up = k % 3 === 0 ? 0.6 : k % 3 === 1 ? 0.12 : 0.02, to = [h.w * 0.31 * Math.sin(k * 5 + i), h.floor + (high - h.floor) * (0.15 + 0.75 * (k * 0.618 % 1)), -h.d * (0.25 + 0.4 * (k * 0.377 % 1))], from = [to[0] + c * 60, to[1] + up * 60, to[2] + s * 60];
      rays++; if (first(tris, from, [-c, -up, -s]) < 0) { holes++; where.add(`${h.kind}#${i}/${detail}/${k}`); }
    }
  }
  assert.ok(holes <= rays * 0.002, `${holes} of ${rays} looks go in through a hole: ${[...where].slice(0, 12).join(' ')}`);
  assert.ok(count[0] < 900 && count[1] < 150 && count[2] < 45, `triangles ${count.map(Math.round)}`);
});

test('today\'s outlines: on the hill and in the low town, the low ones old, every ring one way round', () => {
  const all = readOutlines();
  assert.ok(all.length > 5000);
  for (const o of all) { let a = 0; o.ring.forEach((p: number[], i: number) => { const q = o.ring[(i + 1) % o.ring.length]; a += p[0] * q[1] - q[0] * p[1]; }); assert.ok(a < 0 && o.floors >= 1 && o.built < 2027 && (o.built > 1500 || o.age?.[2] === 'A' && o.built > 1100), `${o.ring[0]}: ${o.floors} floors, ${o.built}`); } // (older than 1500 only the documented churches)
  const low = all.filter((o) => o.zone === 'baixa'); assert.ok(low.length > 400 && low.filter((o) => o.built < 1873).length > low.length * 0.7);
});

// The same frontage may have a different back yard. A corner shop may also
// face another street on the very same polygon. Check both parts of identity.
function plotKey(h: Parameters<typeof houseRing>[0]) {
  const frontage = [...h.at, h.turn, h.w, h.d].map(v => v.toFixed(1)).join(',');
  const points = houseRing(h).map(([x, z]) => [Math.round(x * 10), Math.round(z * 10)].join(','));
  const boundary = points.map((a, i) => {
    const b = points[(i + 1) % points.length];
    return a < b ? a + '/' + b : b + '/' + a;
  }).sort().join(';');
  return frontage + '|' + boundary;
}

test('a change at the back of a plot is distinct from reordering the same outline', () => {
  const lot = { at: [0,0] as P, w: 4, d: 6, turn: 0 };
  const ring = houseRing(lot);
  assert.equal(plotKey(lot), plotKey({ ...lot, outline: [ring[2], ring[1], ring[0], ring[3]] }));
  assert.notEqual(plotKey(lot), plotKey({ ...lot, turn: 90, outline: ring }));
  ring[2] = [ring[2][0] + 1, ring[2][1]];
  assert.notEqual(plotKey(lot), plotKey({ ...lot, outline: ring }));
});

test('from 1185 on a house keeps its plot from year to year', () => {
  // (the owner's wish: whoever stands on one spot and goes through the years shall see what was built and pulled down, not all the houses jump)
  const read = (id: string) => { const file = new URL(`../public/${id}/town.json.gz`, import.meta.url); return existsSync(file) ? JSON.parse(gunzipSync(readFileSync(file)).toString()) as Town : null; };
  const years = YEARS.filter((y) => y.year > 1100);
  for (const [i, { id, year }] of years.slice(1).entries()) {
    const before = read(years[i].id), now = read(id); if (!before || !now) continue;
    const stay = new Map(now.houses.map((h) => [plotKey(h), h]));
    const kept: [House, House][] = [];
    const changed: House[] = [];
    for (const h of before.houses) {
      const next = stay.get(plotKey(h));
      if (next) kept.push([h, next]);
      else changed.push(h);
    }
    // (a broad house of later years on two or three of the old narrow plots has moved nothing)
    const joined = changed.filter((h) => now.houses.some((g) => {
      const a = g.turn * Math.PI / 180, x = h.at[0] - g.at[0], z = h.at[1] - g.at[1], out = x * Math.sin(a) - z * Math.cos(a), along = x * Math.cos(a) + z * Math.sin(a);
      return Math.abs(out) < 0.4 && Math.abs(along) + h.w / 2 < g.w / 2 + 0.4 && Math.abs((g.turn - h.turn + 540) % 360 - 180) < 1.5;
    }));
    assert.ok(kept.length + joined.length > before.houses.length * 0.6, `${year}: only ${kept.length + joined.length} of ${before.houses.length} houses stand where they stood in ${years[i].year}`);
    for (const [h, next] of kept) assert.equal(next.seed, h.seed, `${year}: changed identity on plot ${plotKey(h)}`);
    const lower = kept.filter(([h, next]) => next.floors < h.floors).length;
    assert.ok(lower < kept.length * 0.05, `${year}: ${lower} houses have lost a storey`);
  }
});

test('no house has glass before the 18th century: a tall door is of boards to the top', () => {
  for (const [id, year] of [['aeminium', 100], ['y1500', 1500], ['y1660', 1660]] as const) {
    const houses = (JSON.parse(gunzipSync(readFileSync(new URL(`../public/${id}/town.json.gz`, import.meta.url))).toString()) as Town).houses, glazed = houses.filter((h) => { const kit = new MeshKit(); buildHouse(kit, h, year, 0); return kit.finish().has('glass'); });
    assert.equal(glazed.length, 0, `${year}: ${glazed.length} houses with glass, the first at ${glazed[0]?.at.join()}`);
  }
});
