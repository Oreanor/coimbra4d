import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { holds, sameHouse, stampOfRecord } from '../scripts/town/visitStamp.mjs';
import { holds as visitHolds, sameCover, topCover, versionOf } from '../sites/coimbra-timeline/next/codex-centre/audit.mjs';

type House = { seed: number; at: number[]; floor: number; foot: number; floors: number; land?: unknown; lidar?: unknown; front?: Record<string, unknown>; outline: number[][] };
const town = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()) as { houses: House[] };
const lift = (h: House, by: number): House => ({ ...h, floor: Math.round((h.floor + by) * 100) / 100, foot: Math.round((h.foot + by) * 100) / 100 });
const fronts = town.houses.filter(h => h.front?.rows && topCover(h));
/** One whose top goes up with the floor, and one whose measured roof stays where it is. */
const plain = fronts.find(h => !h.front!.profile && topCover(lift(h, .02))!.high - topCover(h)!.high > .015)!;
const measured = fronts.find(h => h.front!.profile && topCover(lift(h, .02))!.high === topCover(h)!.high)!;
const other = (h: House): House => ({ ...h, front: { ...h.front, rows: [...(h.front!.rows as string[]).slice(1), 'wwwwwww'] } });
// the audit takes the walls and the named signature of a landmark too, an ordinary house has neither
const now = (h: House) => ({ revisions: [], named: undefined, mesh: undefined, at: h.at, note: { no: 1, note: 'three floors' }, h, after: topCover(h), covered: true });

test('a survey outlives a floor moved by two centimetres, not one moved by ten or another window', () => {
  for (const house of [plain, measured]) {
    const old = stampOfRecord(house), entry = { version: old.version, body: old.body, level: old.level };
    assert.ok(holds(entry, old));
    assert.ok(holds(entry, stampOfRecord(lift(house, .02))));
    assert.ok(!holds(entry, stampOfRecord(lift(house, .1))));
    assert.ok(!holds(entry, stampOfRecord(other(house))));
    assert.ok(!holds(entry, stampOfRecord(other(lift(house, .02)))));
    // an entry without the pair is judged by its version alone, as before
    assert.ok(holds({ version: old.version }, old));
    assert.ok(!holds({ version: old.version }, stampOfRecord(lift(house, .02))));
  }
});

test('small moves are counted from the level of the visit and do not add up', () => {
  const old = stampOfRecord(plain);
  assert.ok(sameHouse(old, stampOfRecord(lift(plain, .04))));
  assert.ok(!sameHouse(old, stampOfRecord(lift(lift(plain, .04), .04))));
});

test('the journal of the centre keeps a visit of which only the version was written down', () => {
  for (const house of [plain, measured]) {
    const visit = { version: versionOf(now(house)) };
    for (const by of [0, .01, -.03, .05]) assert.ok(visitHolds(visit, now(lift(house, by))), String(by));
    assert.notEqual(visit.version, versionOf(now(lift(house, .02))));
    for (const by of [.06, .1, -.1]) assert.ok(!visitHolds(visit, now(lift(house, by))), String(by));
    assert.ok(!visitHolds(visit, now(other(house))));
    assert.ok(!visitHolds(visit, now(other(lift(house, .02)))));
    assert.ok(!visitHolds(undefined, now(house)));
  }
});

test('a house that loses its own roof when the floor moves by a centimetre goes back for a survey', () => {
  const lost = fronts.find(h => { const a = topCover(h)!, b = topCover(lift(h, .01)); return b && Math.abs(b.high - a.high) > .5; });
  if (!lost) return; // no house is known by its exact level any more
  assert.ok(!sameCover(lift(lost, .01), lost));
  assert.ok(!visitHolds({ version: versionOf(now(lost)) }, now(lift(lost, .01))));
});

test('every survey of the streets that still holds is signed with its levels', () => {
  const houses = new Map(town.houses.map(h => [h.seed, h]));
  const entries = JSON.parse(readFileSync('sites/coimbra-timeline/dossiers/today/facades.json', 'utf8')) as { no: number; seed: number; version: string; body?: string }[];
  const open = entries.filter(e => !e.body && e.version === stampOfRecord(houses.get(e.seed)).version).map(e => e.no);
  assert.deepEqual(open, [], 'run node scripts/town/visitStamp.mjs');
});
