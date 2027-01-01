import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { CEILING, FAR_PLANES, FORUM, HOME, PLACES, RINGS, SNAPSHOTS, VIEWS, nearTiles, ringSide } from '../lib/coimbra.ts';
import { ROUND, WING, inReach, isSown, keptIn, offReach } from '../lib/reach.ts';
import { CRUISE, FreeEye, cameraFor, metresFrom, moved, nearFor } from '../lib/FreeEye.ts';
import { clearanceOf } from '../lib/town/solids.ts';
import type { Town } from '../lib/town/city.ts';
import { plantTable, readPlants, refitRoots, rangeOf, spanOf, squaresOf, Picked } from '../lib/plantData.ts';
import { LEVELS, growPlant } from '../lib/plantShapes.ts';
import { SPECIES } from '../lib/species.ts';
import { momentOf, roll, clock, clockAt } from '../lib/summerClock.ts';
import * as texts from '../lib/texts.ts';
import { calmEvening, eveningOf } from '../lib/evening.ts';
import { computeLighting } from '../src/world3d/map/lighting.ts';

const open = (path: string) => readFileSync(new URL(`../public${path}`, import.meta.url));
const plants = readPlants(new Uint8Array(gunzipSync(open(SNAPSHOTS[0].plants))));

test('every near tile has its map and its relief', () => {
  for (const s of SNAPSHOTS) for (const { tile } of nearTiles()) for (const t of [s.tiles, s.dem]) {
    const path = t.replace('{z}', String(tile.z)).replace('{x}', String(tile.x)).replace('{y}', String(tile.y));
    assert.ok(existsSync(new URL(`../public${path}`, import.meta.url)), path);
  }
});
test('the far land is as long as its rings say', () => {
  const bytes = gunzipSync(open(SNAPSHOTS[0].far)).length;
  assert.equal(bytes, RINGS.reduce((n, ring) => n + ringSide(ring) ** 2 * FAR_PLANES, 0));
  // each ring lies on the points of the next, coarser one
  RINGS.forEach((ring, i) => { const next = RINGS[i + 1]; if (next) { assert.ok(ring.half < next.half); assert.equal(ring.cells % next.cells, 0); } });
  assert.equal(HOME.z, 14);
});
test('the plants stand in the near land, on it, and by squares', () => {
  assert.ok(plants.count > 100_000 && plants.count < 300_000);
  for (let i = 0; i < plants.count; i++) {
    assert.ok(isSown(plants.x[i] * 0.999, plants.y[i] * 0.999), `plant ${i} at ${plants.x[i]}, ${plants.y[i]}`);
    assert.ok(plants.h[i] > 1 && plants.h[i] < 400, `plant ${i} at ${plants.h[i]} m`);
    const s = SPECIES[plants.kind[i] >> 3];
    assert.ok(s && (plants.kind[i] & 7) < s.shapes);
  }
  const squares = squaresOf(plants);
  assert.equal(squares.reduce((n, s) => n + s.runs.reduce((m, r) => m + r.count, 0), 0), plants.count);
  for (const s of squares) { assert.ok(s.x1 - s.x0 <= 160 && s.y1 - s.y0 <= 160); assert.equal(new Set(s.runs.map((r) => r.kind)).size, s.runs.length); }
});
test('late terrain updates the rendered roots, visibility and picking together', () => {
  const sample = {
    count: 3, x: Float32Array.of(1, 2, 400), y: Float32Array.of(3, 4, 5), h: Float32Array.of(10, 20, 90),
    kind: Uint8Array.of(0, 1, 0), size: Float32Array.of(2, 1, 3), turn: new Float32Array(3), tone: new Float32Array(3),
  };
  const tall = (kind: number) => kind ? 15 : 10;
  const squares = squaresOf(sample, tall), { texels, positions } = plantTable(sample, 2);
  for (const column of [positions.x, positions.y, positions.h, positions.size]) assert.equal(column.buffer, texels.buffer);
  squares[0].seen = 4;
  const visits: number[] = [];
  const highest = refitRoots(squares, positions, (x, z) => {
    visits.push(x, z);
    return x === 1 ? 50.1 : x === 400 ? 5 : null;
  }, tall);
  assert.deepEqual(visits, [1, 3, 2, 4, 400, 5]);
  const early = { ...sample, h: Float32Array.of(50.1, 20, 5) };
  assert.deepEqual(squares, squaresOf(early, tall));
  assert.equal(highest, early.h[0] + 20);
  assert.deepEqual([texels[1], texels[9], texels[17]], [...early.h]);
  const picked = new Picked([-2, -1, 25, 30]);
  for (const run of squares[0].runs) picked.add(run, positions, 0, 0, 0, 0, 100);
  assert.deepEqual([...picked.list.subarray(0, picked.count)], [1]);
});
test('at any distance a tree is drawn, and by no more than two levels', () => {
  for (const s of SPECIES) for (let d = 0.5; d < 3000; d *= 1.07) {
    let shown = 0, drawn = 0;
    for (let level = 0; level < LEVELS; level++) {
      const [a, b, c, e] = rangeOf(s.height, level, LEVELS), into = Math.min(1, Math.max(0, (d - a) / (b - a))), out = Math.min(1, Math.max(0, (d - c) / (e - c)));
      if (into - out > 0) { drawn++; shown += into - out; }
    }
    assert.ok(drawn <= 2, `${s.id} at ${d}`);
    if (s.height >= 3) assert.ok(Math.abs(shown - 1) < 1e-6, `${s.id} at ${d.toFixed(0)} m: ${shown}`);
  }
});
test('picking a run gives those in reach, each once', () => {
  const range = [100, 120, 400, 440] as const, picked = new Picked(range), want = new Set<number>();
  for (const s of squaresOf(plants)) { const [near, far] = spanOf(s, 300, 200, 40); for (const run of s.runs) picked.add(run, plants, 300, 200, 40, near, far); }
  for (let i = 0; i < plants.count; i++) { const d = Math.hypot(plants.x[i] - 300, plants.y[i] - 200, plants.h[i] - 40); if (d > 101 && d < 439) want.add(i); }
  const got = new Set(picked.list.subarray(0, picked.count));
  assert.equal(got.size, picked.count);
  for (const i of want) assert.ok(got.has(i));
});
test('every shape of every plant is sound, lighter with each level, and as tall as its kind', () => {
  for (const s of SPECIES) for (let shape = 0; shape < s.shapes; shape++) {
    let before = Infinity;
    for (let level = 0; level < LEVELS; level++) {
      const g = growPlant(s, shape, level), n = g.position.length / 3;
      assert.ok(g.position.every(Number.isFinite) && g.normal.every(Number.isFinite));
      assert.equal(g.normal.length, n * 3); assert.equal(g.uv.length, n * 2); assert.equal(g.kind.length, n * 4);
      assert.ok(g.index.every((i) => i >= 0 && i < n) && g.uv.every((v, i) => g.kind[(i >> 1) * 4] === 0 || v >= 0 && v <= 1));
      assert.ok(g.index.length <= before, `${s.id} ${level}`); before = g.index.length;
      let top = 0; for (let i = 1; i < g.position.length; i += 3) top = Math.max(top, g.position[i]);
      assert.ok(top > s.height * 0.72 && top < s.height * 1.5, `${s.id} ${level}: ${top.toFixed(1)} m`);
    }
  }
});
test('the eye keeps to the land and under the ceiling', () => {
  const eye = new FreeEye();
  const past = (at: [number, number]) => { const [east, north] = metresFrom(at, FORUM); return offReach(east, -north); };
  for (const view of VIEWS) assert.ok(past(view.at) === 0 && view.height <= CEILING, view.id);
  eye.go(VIEWS[0]);
  for (let i = 0; i < 4000; i++) { eye.turn(0.4, 0.1); eye.fly(1, 1, true, 0.1); }
  assert.ok(past(eye.at) < 1 && eye.height <= CEILING);
  eye.look(725, 500); assert.ok(eye.tilt <= 85 && eye.heading >= 0 && eye.heading < 360);
  const there = moved(FORUM, 100, -50), [x, y] = metresFrom(there, FORUM);
  assert.ok(Math.hypot(x - 100, y + 50) < 0.1);
});
test('the eye goes over the wing to Portela, slides along the edge of it and never jumps', () => {
  // out from the forum in every direction, and on along the edge
  let furthest = 0;
  for (let heading = 0; heading < 360; heading += 7) {
    const eye = new FreeEye(); eye.go({ ...VIEWS[3], at: FORUM, heading, tilt: 0, height: 300 }); eye.altitude = 400;
    let was = eye.at, edge = 0;
    for (let i = 0; i < 900; i++) {
      eye.fly(1, 0, true, 0.1);
      const [e, n] = metresFrom(eye.at, was), [x, north] = metresFrom(eye.at, FORUM);
      assert.ok(Math.hypot(e, n) <= CRUISE * 3 * 0.1 * 1.05, `a jump of ${Math.hypot(e, n).toFixed(1)} m at ${x.toFixed(0)}, ${(-north).toFixed(0)}`);
      assert.ok(offReach(x, -north) < 0.5, `out at ${x.toFixed(0)}, ${(-north).toFixed(0)}`);
      furthest = Math.max(furthest, Math.hypot(x, north)); if (Math.hypot(e, n) < CRUISE * 0.29) edge++; was = eye.at;
    }
    assert.ok(edge > 0, `${heading}: it came to the edge`);
  }
  assert.ok(furthest > 2700);
});
test('what is in reach stays where it is, the rest comes to the edge, the nearest of it', () => {
  for (let x = -3000; x <= 4000; x += 137) for (let z = -3000; z <= 4000; z += 131) {
    const [a, b] = keptIn(x, z);
    if (inReach(x, z)) assert.deepEqual([a, b], [x, z]);
    else { assert.ok(offReach(a, b) < 0.01); assert.ok(Math.hypot(x - a, z - b) <= Math.min(Math.hypot(x, z) - ROUND, ...WING.map(([p, q]) => Math.hypot(x - p, z - q))) + 0.01); }
  }
  // and round all of it there are trees for a kilometre before one, and near land under them
  const tiles = nearTiles(), size = 40_075_016.7 * Math.cos(FORUM[1] * Math.PI / 180) / 2 ** 14, forum = [((FORUM[0] + 180) / 360) * 2 ** 14, (1 - Math.asinh(Math.tan(FORUM[1] * Math.PI / 180)) / Math.PI) / 2 * 2 ** 14];
  const laid = (x: number, z: number) => tiles.some(({ tile }) => tile.x === Math.floor(forum[0] + x / size) && tile.y === Math.floor(forum[1] + z / size));
  for (let i = 0; i < WING.length; i++) for (let t = 0; t < 1; t += 0.1) {
    const [a, b] = WING[i], [c, d] = WING[(i + 1) % WING.length], x = a + (c - a) * t, z = b + (d - b) * t;
    for (let turn = 0; turn < 360; turn += 10) for (const far of [400, 700, 980]) { const p = x + Math.cos(turn * Math.PI / 180) * far, q = z + Math.sin(turn * Math.PI / 180) * far; assert.ok(isSown(p, q) && laid(p, q), `${p.toFixed(0)}, ${q.toFixed(0)}`); }
  }
});
test('the ground of the wing is known: the laser reaches over it, and the works of our time are taken out of it before 1945', () => {
  const { laser } = JSON.parse(readFileSync(new URL('../scripts/old/levels.json', import.meta.url), 'utf8')), { before } = laser;
  const unpacked = (packed: string, wide: number, high: number) => { const b = gunzipSync(Buffer.from(packed, 'base64')), n = wide * high, out = new Int32Array(n); assert.equal(b.length, 2 * n); for (let k = 0; k < n; k++) out[k] = (k ? out[k % wide ? k - 1 : k - wide] : 0) + ((b[k] | b[n + k] << 8) << 16 >> 16); return out; };
  const heights = unpacked(laser.heights, laser.wide, laser.high), more = unpacked(before.more, before.wide, before.high), east = laser.x + (laser.wide - 1) * laser.cell, south = laser.z + (laser.high - 1) * laser.cell;
  for (const [x, z] of WING) assert.ok(x > laser.x && x < east + 40 && z > laser.z && z < south, `${x}, ${z}`);
  assert.ok(heights.every((h) => h > 30 && h < 4000));
  assert.ok((before.x - laser.x) % laser.cell === 0 && (before.z - laser.z) % laser.cell === 0 && before.wide <= laser.wide && before.high <= laser.high && before.until === 1945);
  const at = (x: number, z: number) => more[Math.round((z - before.z) / laser.cell) * before.wide + Math.round((x - before.x) / laser.cell)] / 10;
  // nothing of the old town moves, nor the hill of Santo António dos Olivais, whose church is of the 13th century
  for (let x = -900; x <= 700; x += 50) for (let z = -900; z <= 1000; z += 50) assert.equal(at(x, z), 0);
  assert.equal(at(1845, -990), 0);
  // the cutting of the ring road in the north is filled, the terrace under it at Santa Teresinha gone
  let most = 0, least = 0; for (let x = 1100; x < 1500; x += 12) for (let z = -2000; z < -1850; z += 12) { most = Math.max(most, at(x, z)); least = Math.min(least, at(x, z)); }
  assert.ok(most - least > 8, `${most}, ${least}`);
  assert.ok(more.every((h) => Math.abs(h) < 160));
  // the survey goes on over the fields and the hills south of z 2412 (sites/coimbra-timeline/fit/laser_south.py), and what is guessed of the time before 1945 has no edge there
  const now = (x: number, z: number) => heights[Math.round((z - laser.z) / laser.cell) * laser.wide + Math.round((x - laser.x) / laser.cell)] / 10;
  for (const [x, z, h] of [[744, 2460, 73.5], [1008, 2532, 58.3], [1572, 2484, 69.7], [1800, 2532, 59.5], [2484, 2532, 45]]) assert.ok(Math.abs(now(x, z) - h) < 1.5, `${x}, ${z}: ${now(x, z)}`);
  for (let x = 900; x < 2700; x += 12) assert.ok(Math.abs(at(x, 2424) - at(x, 2412)) < 8, `${x}`);
  assert.ok(Math.abs(at(2724, 2412)) < 1);
  // … and the valley under it still falls to the river: no sill across it with a pit behind (where the road stands now the first guess had one of 9 m)
  const old = (x: number, z: number) => heights[Math.round((z - laser.z) / laser.cell) * laser.wide + Math.round((x - laser.x) / laser.cell)] / 10 + at(x, z); let floor = 99;
  for (const [x, z] of [[1296, -1848], [1152, -1850], [984, -1838], [864, -1848], [768, -1776], [672, -1703], [576, -1681], [480, -1680], [384, -1692], [288, -1702], [192, -1656], [96, -1620]]) { const h = old(x, z); assert.ok(h < floor + 1.5 && h > 15, `${x}, ${z}: ${h.toFixed(1)} m after ${floor.toFixed(1)}`); floor = Math.min(floor, h); }
});
test('the trees of the wing are where they were photographed, and none in what is left out', () => {
  const { squares, masked, at } = JSON.parse(gunzipSync(readFileSync(new URL('../data/crowns-wing.json.gz', import.meta.url))).toString()) as { squares: number[][]; masked: number[][][]; at: number[] };
  assert.ok(at.length > 60_000 && at.length % 3 === 0);
  const inside = (x: number, y: number, r: number[][]) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  for (let i = 0; i < at.length; i += 3) { const x = at[i] / 10, z = at[i + 1] / 10; assert.ok(at[i + 2] > 5 && at[i + 2] < 90 && squares.some(([a, b, c, d]) => x >= a - 0.1 && x <= c + 0.1 && z >= b - 0.1 && z <= d + 0.1), `${x}, ${z}`); assert.ok(!masked.some((r) => inside(x, z, r))); }
});
test('A and D turn, W flies where it looks, and letting go it stops', () => {
  const eye = new FreeEye();
  eye.go({ ...VIEWS[2], heading: 0, tilt: 0, height: 40 });
  eye.altitude = 80;
  eye.turn(1, 0.5);
  assert.ok(eye.heading > 30 && eye.heading < 40);
  eye.heading = 90; eye.tilt = 30;
  for (let i = 0; i < 40; i++) eye.fly(1, 0, false, 0.05);
  assert.ok(eye.pace > CRUISE * 0.95 && eye.pace <= CRUISE);
  const [east, north] = metresFrom(eye.at, VIEWS[2].at);
  assert.ok(east > 20 && Math.abs(north) < 1 && eye.altitude > 90);
  const stopped = [...eye.at, eye.altitude];
  eye.fly(0, 0, false, 0.05);
  assert.deepEqual([...eye.at, eye.altitude], stopped);
  assert.equal(eye.pace, 0);
  const back = eye.at, high = eye.altitude;
  for (let i = 0; i < 40; i++) eye.fly(-1, 0, false, 0.05);
  assert.ok(eye.pace < -CRUISE * 0.95);
  assert.ok(metresFrom(eye.at, back)[0] < -20 && eye.altitude < high);
  const reversed = [...eye.at, eye.altitude];
  eye.fly(0, 0, true, 0.05);
  assert.equal(eye.pace, 0);
  assert.deepEqual([...eye.at, eye.altitude], reversed);
});
test('a head-on wall stops acceleration but still allows sliding and rising', () => {
  const eye = new FreeEye();
  const wall = { blocked: (at: typeof eye.at) => at[0] > FORUM[0] };
  for (const [north, rise] of [[0, 0], [0, 1], [2, 0]]) {
    eye.at = moved(FORUM, 1, north);
    eye.altitude = 100 + rise;
    eye.pace = CRUISE;
    eye.hold(wall, FORUM, 100);
    assert.equal(eye.at[0], FORUM[0]);
    assert.ok(Math.abs(metresFrom(eye.at, FORUM)[1] - north) < 1e-6);
    assert.equal(eye.altitude, 100 + rise);
    assert.equal(eye.pace, north ? CRUISE : 0);
  }
});

test('a large wheel step lands above the roof instead of bouncing to the old height', () => {
  const eye = new FreeEye();
  eye.altitude = 140;
  eye.height = 40;
  const map = { blocked: (_at: typeof eye.at, y: number) => y < 120, topAt: () => 120 };
  eye.rise(-30);
  eye.hold(map, eye.at, 140);
  assert.equal(eye.altitude, 121.7);
  assert.ok(Math.abs(eye.height - 21.7) < 1e-8);
  eye.rise(1);
  assert.equal(eye.altitude, 122.7);
});

test('every view stands where nothing is built, in any year', () => {
  const towns = SNAPSHOTS.map((s) => JSON.parse(gunzipSync(open(s.town)).toString()) as Town);
  for (const view of VIEWS) assert.ok(clearanceOf(towns, view.at) >= 4, `${view.id}: ${clearanceOf(towns, view.at).toFixed(1)} m`);
});
test('the camera stands where the eye is', () => {
  const { near, view } = cameraFor(FORUM, 100, 1.7, 90, -10, 900);
  assert.equal(near, nearFor(1.7));
  const [x, y] = metresFrom(view.center as [number, number], FORUM);
  assert.ok(x > 0 && Math.abs(y) < 0.01 && view.elevation < 100);
});
test('the hour goes the short way, and noon is noon', () => {
  assert.equal(roll(23, 0, 1), 0); assert.ok(Math.abs(roll(23, 0, 0.5) - 23.5) < 1e-9); assert.equal(roll(16, 17, 0), 16);
  assert.equal(roll(0, 23, 1), 23); assert.ok(Math.abs(roll(0, 23, 0.5) - 23.5) < 1e-9); assert.ok(Math.abs(roll(16, 15, 0.5) - 15.5) < 1e-9);
  assert.equal(momentOf(12, 0, 2026, new Date('2026-07-28T12:00Z')).toISOString(), '2026-07-28T12:00:00.000Z'); assert.equal(momentOf(12, -15, 1873).getUTCHours(), 13); assert.equal(clock(7), '7:00');
  assert.equal(clockAt(16), '16:00'); assert.equal(clockAt(16.5), '16:30'); assert.equal(clockAt(23.999), '23:59'); assert.equal(clockAt(24), '0:00');
});
test('everything is said in three languages', () => {
  let lines = 0;
  const look = (v: unknown, at: string) => {
    if (!v || typeof v !== 'object') return;
    if ('en' in v) { for (const lang of ['en', 'pt', 'ru'] as const) assert.ok(((v as Record<string, string>)[lang] ?? '').trim().length > 0, `${at}: ${lang}`); assert.match((v as unknown as { ru: string }).ru, /[а-яё]/i, at); lines++; return; }
    for (const [k, w] of Object.entries(v)) look(w, `${at}.${k}`);
  };
  for (const [name, v] of Object.entries(texts)) if (typeof v === 'object') look(v, name);
  assert.ok(lines > 25);
  for (const s of SNAPSHOTS) {
    look({ year: texts.yearText(s.id, s.year), sheet: texts.sheetText(s.sheet.id) }, s.id);
    assert.ok(texts.yearText(s.id, s.year).story.text.pt.length > 20, `${s.id} has its story`);
    assert.ok(existsSync(new URL(`../public${s.sheet.src}`, import.meta.url)), s.sheet.src);
  }
  for (const v of VIEWS) assert.ok(texts.VIEW_NAMES[v.id], v.id);
  for (const p of PLACES) assert.ok(texts.PLACE_TEXT[p.id] && p.source.url.startsWith('https://'), p.id);
});

test('the evening is gold and blue, and the day, the night and the morning are left as they were', () => {
  const light = (hour: number) => computeLighting(momentOf(hour, FORUM[0], 2026, new Date('2026-07-28T12:00Z')), FORUM[1], FORUM[0]);
  for (const hour of [0, 3, 7, 9, 12, 16, 22]) assert.equal(eveningOf(light(hour)), 0, `${hour}:00`);
  const before = light(19), after = calmEvening(light(19));
  assert.ok(eveningOf(before) > 0.9);
  assert.ok(after.sky.g > after.sky.b && before.sky.g <= before.sky.b + 0.02, 'gold along the horizon, not pink');
  assert.ok(after.sun.g / after.sun.r > before.sun.g / before.sun.r);
});
