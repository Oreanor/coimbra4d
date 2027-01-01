import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { nicolau614House, nicolau614Seeds } from '../lib/town/nicolau614.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const top = (seed: number) => { const kit = new MeshKit(); buildHouse(kit, of(seed), 2026, 0); return Math.max(...[...kit.finish()].map(([, g]) => { g.computeBoundingBox(); return g.boundingBox!.max.y; })); };
/** Openings of one wall, storey by storey from below. */
const row = (seed: number, wall = 0) => openings(new MeshKit(), of(seed), 2026)[wall].floors.map(f => f.length);

test('every plot of the street is known by its outline, and only so', () => {
  assert.equal(nicolau614Seeds.length, 31);
  for (const seed of nicolau614Seeds) { const h = of(seed); assert.ok(h, String(seed)); assert.notEqual(nicolau614House(h), h, String(seed)); const moved = { ...h, outline: h.outline!.slice(1) }; assert.equal(nicolau614House(moved), moved, String(seed)); }
});
test('roofs stand where the laser has them', () => {
  for (const [seed, y] of [[1151089525, 126.9], [314297929, 123.9], [1672627520, 124.3], [1201876779, 123.9], [1214972648, 123.3], [1034380618, 123.1], [1235292267, 120.5], [64121661, 117.1], [773659384, 119.5], [1073519390, 118.8], [451503818, 117.8], [794481931, 121.7], [270486493, 122.9], [672988429, 111.6], [1806503323, 116.8]] as const) {
    const y1 = top(seed); assert.ok(Math.abs(y1 - y) < .6, `${seed}: ${y1}`);
  }
});
test('openings stand in the order the street shows', () => {
  assert.deepEqual(row(1151089525), [4, 5, 5, 5]); assert.deepEqual(row(314297929), [8, 6, 6]); assert.deepEqual(row(1672627520), [6, 6, 6, 6]);
  assert.deepEqual(row(1201876779), [6, 10, 6, 6]); assert.deepEqual(row(1214972648), [10, 8, 8]); assert.deepEqual(row(1034380618), [7, 6, 6]);
  assert.deepEqual(row(794481931), [4, 4, 4]); assert.deepEqual(row(773659384), [3, 4]); assert.deepEqual(row(64121661), [2, 4]);
});
