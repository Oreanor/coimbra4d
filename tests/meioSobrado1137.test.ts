import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Town } from '../lib/town/city.ts';
import { openings, roofProfiles } from '../lib/town/houses.ts';
import { halfFloor } from '../lib/town/meioSobrado.ts';

// Ticket 1137: houses with an upper floor over one room, «meio sobrado», 1395 to 1660. Dossier: sites/coimbra-timeline/dossiers/era-details.md.
const read = (year: number) => { const file = new URL(`../public/y${year}/town.json.gz`, import.meta.url); return existsSync(file) ? JSON.parse(gunzipSync(readFileSync(file)).toString()) as Town : undefined; };
const area = (q: readonly (readonly [number, number])[]) => Math.abs(q.reduce((s, [x, z], i) => { const [a, b] = q[(i + 1) % q.length]; return s + x * b - a * z; }, 0)) / 2;

for (const year of [1395, 1500, 1570, 1660]) test(`an upper floor over one room, ${year}`, { skip: !read(year) }, () => {
  const houses = read(year)!.houses, all = houses.filter((h) => h.kind === 'house' || h.kind === 'shop').length, half = houses.filter((h) => halfFloor(h, year) && roofProfiles(h, year).length === 2);
  // 2 of 87 in the crown's register of 1395
  assert.ok(half.length / all > 0.01 && half.length / all < 0.035, `${half.length} of ${all}`);
  const over = new Set(half.map((h) => halfFloor(h, year))); assert.equal(over.size, 2, 'over the street and over the room behind');
  for (const h of half) {
    const [front, back] = roofProfiles(h, year), behind = halfFloor(h, year) === 'behind', low = behind ? front : back, high = behind ? back : front;
    assert.ok(!h.joined?.some(Boolean), `${h.seed}: a neighbour's wall would stand bare`);
    assert.equal(low.roof.form, 'shed'); assert.notEqual(high.roof.form, 'shed');
    const width = Math.hypot(low.ring[1][0] - low.ring[0][0], low.ring[1][1] - low.ring[0][1]), deep = area(low.ring) / width;
    assert.ok(deep > 2.5 && deep * low.roof.pitch < 2.5, `${h.seed}: the lean-to is ${deep.toFixed(1)} m deep and rises ${(deep * low.roof.pitch).toFixed(1)} m`);
    // storeys of every wall: those of the lower part have one; no opening where the parts meet
    const walls = openings(new MeshKit(), h, year); assert.equal(walls.length, 8);
    for (const [k, w] of walls.entries()) { assert.equal(w.levels.length, (k < 4) === behind ? 1 : 2, `${h.seed}, wall ${k}`); if (k === 2 || k === 4) assert.ok(w.floors.every((row) => !row.length), `${h.seed}: an opening between the parts`); }
    assert.ok(walls[0].floors[0].some((o) => o.pane === 'door' || o.pane === 'halfdoor'), `${h.seed}: no door to the street`);
    assert.ok(walls.some((w) => w.levels.length === 2 && w.floors[1].length), `${h.seed}: no window upstairs`);
  }
});
for (const year of [1185, 1777]) test(`none in ${year}`, () => { assert.equal(halfFloor({ at: [0, 0], turn: 0, w: 5, d: 8, floors: 2, seed: 7, kind: 'house', floor: 0, foot: 0 } as never, year), undefined); });
