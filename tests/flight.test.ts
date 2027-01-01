import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { FORUM, SNAPSHOTS } from '../lib/coimbra.ts';
import { offReach } from '../lib/reach.ts';
import { EYE, FreeEye, metresFrom, moved } from '../lib/FreeEye.ts';
import { Flight, isThere, restBy, standOff, type Around, type Goal, type Pose } from '../lib/Flight.ts';
import { PLACES_TEXT } from '../lib/town/placeTexts.ts';
import { houseModelled } from '../lib/town/cardHouses.ts';
import { cardOf, elsewhere, landmarksOf, marksOf, MOST_LANDMARKS, type CardList, type Volume } from '../lib/town/markers.ts';
import type { Town } from '../lib/town/city.ts';

const short = (d: number) => ((d + 180) % 360 + 360) % 360 - 180, off = (a: Pose, b: Pose) => Math.hypot(...metresFrom(a.at, b.at));
const open: Around = { floorAt: () => 20, topAt: () => null, behindHouses: () => false };
const goal: Goal = { at: moved(FORUM, 300, 200), base: 20, top: 50, wide: 30, front: 180 }, from: Pose = { at: moved(FORUM, -500, -300), altitude: 40, heading: 300, tilt: 5 };

test('it begins where the eye is, ends before the place looking at it, and nothing jerks on the way', () => {
  const flight = new Flight(from, goal, open), start = flight.at(0), end = flight.at(1);
  assert.ok(off(start, from) < 0.01 && Math.abs(start.altitude - 40) < 1e-6 && start.heading === 300 && start.tilt === 5);
  assert.ok(Math.abs(Math.hypot(...metresFrom(end.at, goal.at)) - standOff(goal)) < 5);
  const [e, n] = metresFrom(goal.at, end.at); assert.ok(Math.abs(short(Math.atan2(e, n) * 180 / Math.PI - end.heading)) < 0.5);
  assert.ok(n > 0, 'it stops on the side of the front');
  let was = start, pace = 0;
  for (let t = 1 / 60; t <= flight.seconds + 1 / 60; t += 1 / 60) {
    const now = flight.at(t / flight.seconds), v = off(now, was) * 60;
    assert.ok(Math.abs(v - pace) < 12, `a jerk at ${t.toFixed(2)} s: ${pace.toFixed(0)} to ${v.toFixed(0)} m/s`); assert.ok(Math.abs(short(now.heading - was.heading)) < 3 && Math.abs(now.tilt - was.tilt) < 2);
    was = now; pace = v;
  }
  assert.ok(pace < 2, 'it comes to rest');
});
test('a street among tall houses is left upwards, and no roof is flown through', () => {
  const tall: Around = { ...open, topAt: (at) => { const [x, y] = metresFrom(at, from.at); return Math.hypot(x, y) > 5 && Math.hypot(...metresFrom(at, goal.at)) > 35 ? 60 : null; } };
  const flight = new Flight(from, goal, tall);
  for (let i = 0; i <= 200; i++) { const p = flight.at(i / 200), top = tall.topAt(p.at); assert.ok(top == null || p.altitude >= top, `through a roof at ${i / 200}`); }
});
test('before the place already one does not fly, and a key takes over', () => {
  const flight = new Flight(from, goal, open); assert.ok(isThere(flight.to, goal, open)); assert.ok(!isThere(from, goal, open));
  const eye = new FreeEye(); eye.at = from.at; eye.altitude = 40; eye.flight = flight; eye.glide(0.5); assert.ok(eye.flight); eye.glide(60); eye.glide(0.1); assert.equal(eye.flight, null); assert.ok(off({ ...from, at: eye.at }, flight.to) < 0.01);
  eye.flight = flight; eye.go({ id: 'x', at: FORUM, height: 10, heading: 0, tilt: 0 }); assert.equal(eye.flight, null);
});
test('where every side is walled in it looks down from above', () => {
  const rest = restBy(from, goal, { ...open, behindHouses: () => true }); assert.ok(rest.altitude > goal.top + 30 && rest.tilt < -40);
  // (and by the edge of the town no farther out than the eye may go by itself)
  for (const [x, z, heading] of [[2735, 1100, 270], [1300, 2995, 0], [-1695, 0, 90]]) {
    const walled = restBy({ ...from, at: moved(FORUM, x + 300 * Math.sin((heading + 180) * Math.PI / 180), -z + 300 * Math.cos((heading + 180) * Math.PI / 180)) }, { ...goal, at: moved(FORUM, x, -z) }, { ...open, behindHouses: () => true }), [east, north] = metresFrom(walled.at, FORUM);
    assert.ok(offReach(east, -north) < 0.5, `${x}, ${z}: ${offReach(east, -north)} m out`);
  }
});

const list = JSON.parse(readFileSync(new URL('../public/cards/index.json', import.meta.url), 'utf8')) as CardList;
for (const { id, year } of SNAPSHOTS) test(`${year}: what has a story and stands there has a mark, once, in three languages`, () => {
  const town = JSON.parse(gunzipSync(readFileSync(new URL(`../public/${id}/town.json.gz`, import.meta.url))).toString()) as Town;
  const volumes = town.monuments.map((m): Volume => ({ id: m.id, site: m.site, trust: m.trust, source: m.source, at: FORUM, base: m.floor!, top: m.floor! + m.size[2], wide: m.size[0], front: m.turn })), signed = new Set(town.monuments.filter((m) => m.sign != null).map((m) => m.id));
  const marks = marksOf(volumes, signed, list, year), ids = [...signed, ...marks.map((m) => m.id)], card = (v: Volume) => cardOf(list, v, year)!;
  assert.equal(new Set(ids).size, ids.length);
  const has = new Set([...volumes.filter((v) => signed.has(v.id)).map(card), ...marks.map((m) => m.id)]);
  for (const v of volumes) if (card(v)) assert.ok(has.has(card(v)), `${v.id} has a story but no mark`);
  const modeled = new Set(volumes.map(card));
  for (const [key, p] of Object.entries(list.places!)) {
    const expected = list.of[key] === key && !modeled.has(key) && !signed.has(key) && p.from <= year && year < (p.to ?? Infinity);
    const pin = marks.find((m) => m.id === key), then = elsewhere(key, year);
    // Gone and built over: no mark; a part of a church that stands: no model of its own is missing
    if (expected && then && !then.at) { assert.equal(pin, undefined, key); continue; }
    assert.equal(!!pin?.needsModel, expected && !houseModelled(key, year) && !(then?.in && volumes.some((v) => v.site === then.in)), key);
    if (pin) assert.equal(pin.approximate, !p.sure, key);
    if (expected) assert.deepEqual(pin?.at, then?.at ?? p.at);
  }
  for (const m of marks) for (const l of ['en', 'pt', 'ru'] as const) assert.ok(m.name[l], `${m.id} ${l}`);
});
for (const { id, year } of SNAPSHOTS) test(`${year}: no building opens a card of other years, and each such one has its own words`, () => {
  const town = JSON.parse(gunzipSync(readFileSync(new URL(`../public/${id}/town.json.gz`, import.meta.url))).toString()) as Town;
  const volumes = town.monuments.map((m): Volume => ({ id: m.id, site: m.site, trust: m.trust, source: m.source, at: FORUM, base: m.floor!, top: m.floor! + m.size[2], wide: m.size[0], front: m.turn })), signed = new Set(town.monuments.filter((m) => m.sign != null).map((m) => m.id));
  const marks = new Set(marksOf(volumes, signed, list, year, PLACES_TEXT).map((m) => m.id));
  for (const v of volumes) {
    const its = cardOf(list, v, year), p = its ? list.places![its] : undefined;
    if (p) assert.ok(p.from <= year && year < (p.to ?? Infinity), `${v.id} opens ${its}`);
    if (its || !(list.of[v.id] ?? list.of[v.site ?? ''])) continue;
    assert.ok(PLACES_TEXT[v.id], `${v.id} stands outside the years of its card and has no words`);
    assert.ok(signed.has(v.id) || marks.has(v.id), `${v.id} has words and no mark`);
  }
});
test('before a place in a lane one stands in the lane, not behind the wall beside it', () => {
  // a lane four metres wide from south to north
  const lane: Around = { ...open, topAt: (at) => Math.abs(metresFrom(at, FORUM)[0]) > 2 ? 40 : null };
  const spot: Goal = { at: FORUM, base: 20, top: 22, wide: 0, off: 18 }, rest = restBy({ ...from, at: moved(FORUM, -60, 5) }, spot, lane), [e, n] = metresFrom(rest.at, FORUM);
  assert.ok(Math.abs(e) < 2 && Math.abs(n) > 10 && rest.altitude < 40, `${e}, ${n}, ${rest.altitude}`);
  // a yard with walls all round: from higher up, and over them
  const yard: Around = { ...open, topAt: (at) => { const [x, y] = metresFrom(at, FORUM); return Math.max(Math.abs(x), Math.abs(y)) > 6 ? 32 : null; } }, over = restBy({ ...from, at: moved(FORUM, -60, 5) }, spot, yard);
  assert.ok(over.altitude > 48 && over.altitude < 62 && over.tilt < -45, `${over.altitude}, ${over.tilt}`);
});
for (const { id, year } of SNAPSHOTS) test(`${year}: no more than ten names are seen from afar, and some are`, () => {
  const town = JSON.parse(gunzipSync(readFileSync(new URL(`../public/${id}/town.json.gz`, import.meta.url))).toString()) as Town;
  const signed = town.monuments.filter((m) => m.sign != null).map((m) => m.id), far = landmarksOf(signed);
  assert.ok(far.size <= MOST_LANDMARKS && far.size >= Math.min(5, signed.length), `${far.size}: ${[...far].join(', ')}`);
  if (year === 2026) assert.ok(['university-tower', 'se-velha', 'santa-cruz', 'santa-clara-nova'].every((it) => far.has(it)) && far.size === MOST_LANDMARKS);
});
test('the eye never ends lower than it can stand', () => assert.ok(restBy(from, goal, open).altitude > 20 + EYE));
