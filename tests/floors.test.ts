import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { FORUM } from '../lib/coimbra.ts';
import { frameOf } from '../lib/town/build.ts';
import { stands, type Monument, type Town } from '../lib/town/city.ts';
import { YEARS } from '../lib/town/years.ts';
import { oldLand } from '../scripts/oldLand.mjs';
import { LOOSE, amiss, dug } from '../scripts/town/floors.mjs';
import { Vector3 } from 'three';

// Every floor that is given in the base, against the bare hill of each year its building stands in (scripts/oldLand.mjs). A built year is asked by scripts/town/floors.mjs.

const ALL = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[], GIVEN = ALL.filter((m) => m.floor !== undefined);

test('a given floor lies on the ground before its front, or says what it stands on', () => {
  const list: string[] = []; let asked = 0;
  for (const { year } of YEARS) {
    const land = oldLand(FORUM, year);
    for (const m of GIVEN) if (stands(m, year)) {
      let off = false; const ground = (x: number, z: number) => { const on = land.onHill(x, z); if (!on || on.counts < 0.5) { off = true; return 0; } return land.laid(x, z, land.risen(on.h, land.valley(x, z))); };
      const said = amiss(m, ground, ALL.filter((o) => stands(o, year))); if (off) continue; // (past the sheet of the hill the land needs today's data as well)
      asked++; for (const what of said) list.push(`${m.id} in ${year}: ${what}`);
    }
  }
  assert.ok(asked > 150, `${asked}`); assert.deepEqual(list, []);
});

test('what is off the ground without a reason is found, and nothing else', () => {
  for (const m of ALL) if (m.floorFrom !== undefined) assert.ok(m.floorFrom.length > 15, m.id);
  const it = { id: 'a', kind: 'office', from: 0, trust: 'known', source: '', at: [0, 0], turn: 0, size: [20, 20, 10], floor: 10 } as Monument, flat = (h: number) => () => h;
  assert.equal(amiss(it, flat(10 + LOOSE - 0.1)).length, 0); assert.equal(amiss(it, flat(8)).length, 2); assert.equal(amiss(it, flat(12)).length, 2); assert.equal(amiss({ ...it, floorFrom: 'on another roof' }, flat(0)).length, 0);
  // a slope from the front to the back: nothing on the bare hill, for the land will be cut back; amiss where it has not been
  const hill = (_: number, z: number) => 10 + z * 0.3; assert.equal(amiss(it, hill).length, 0); assert.equal(amiss(it, hill, [], true).length, 1);
});

test('a street in a pit dug for the house beside it is found, and a street the hill stands by is no fault', () => {
  const it = { id: 'a', kind: 'office', from: 0, trust: 'known', source: '', at: [0, 0], turn: 0, size: [20, 20, 10], floor: 10 } as Monument, way = { kind: 'lane', width: 4, line: [[-40, 26], [40, 26]] }, hill = (_: number, z: number) => 10 + Math.max(0, z - 15) * 0.6;
  const pit = (x: number, z: number) => Math.abs(x) < 12 && z < 28 ? Math.min(10, hill(x, z)) : hill(x, z);
  assert.equal(dug(way, hill, hill, [it]).deep, 0); assert.ok(dug(way, pit, hill, [it]).deep > 5); assert.equal(dug(way, pit, () => undefined, [it]).deep, 0);
  assert.equal(amiss(it, hill, [], true).length, 1); assert.equal(amiss(it, hill, [], true, [way]).length, 0);
});

/** What does not stand on the ground: on what it stands, and how high over that one's floor. */
const ON: Record<string, [under: string, up: number]> = {
  forum: ['forum-platform', 0], 'forum-ruin': ['forum-platform', 0], 'bishops-palace-old': ['forum-platform', 0], 'bishops-loggia': ['forum-platform', 0],
  'santa-cruz-bells-first': ['santa-cruz-tower-foot', 19.1], 'santa-cruz-tower': ['santa-cruz-tower-foot', 19.1], 'se-velha-press': ['se-velha-cloister', 0],
  'castle-lodging': ['castle-yard', 0], 'castle-alcaide-house': ['castle-yard', 0], 'castle-five-roof': ['castle-five', 20.7], 'observatory-roof': ['observatory-begun', 6.4],
};
test('what stands on another building has it under it as long as it stands', () => {
  const find = (id: string) => ALL.find((m) => m.id === id)!;
  for (const [id, [under, up]] of Object.entries(ON)) {
    const it = find(id), base = find(under), [w, d] = base.size, p = new Vector3(0, 0, -it.size[1] / 2).applyMatrix4(frameOf(it.at, it.turn, 0)).applyMatrix4(frameOf(base.at, base.turn, 0).invert());
    assert.ok(base.from <= it.from && (base.to ?? Infinity) >= (it.to ?? Infinity), `${id} stands ${it.from}-${it.to}, ${under} ${base.from}-${base.to}`);
    assert.ok(Math.abs(it.floor! - base.floor! - up) < 0.11, `${id} at ${it.floor}, ${under} at ${base.floor}`);
    assert.ok(Math.abs(p.x) < w / 2 && p.z < 1 && p.z > -d - 1, `${id}: its middle is off ${under}`);
  }
});

test('on the hill a building keeps one floor through all its years', () => {
  // (in the low town the river has raised the ground, and what stands on it goes up with its street: entries there may go without)
  const LOW = 30, seen = new Map<string, number[]>();
  for (const { id } of YEARS) { const file = new URL(`../public/${id}/town.json.gz`, import.meta.url); if (!existsSync(file)) continue; for (const m of (JSON.parse(gunzipSync(readFileSync(file)).toString()) as Town).monuments) seen.set(m.id, [...(seen.get(m.id) ?? []), m.floor]); }
  assert.deepEqual([...seen].filter(([id, all]) => Math.min(...all) > LOW && Math.max(...all) - Math.min(...all) > 0.05).map(([id, all]) => `${id}: ${all.join(' ')}`), []);
});
