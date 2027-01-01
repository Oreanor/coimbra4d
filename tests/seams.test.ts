import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { restore } from '../cities/coimbra/restore.ts';
import type { Monument, Town } from '../lib/town/city.ts';
import { SNAPSHOTS } from '../lib/snapshots.ts';
import { shownIn } from '../scripts/town/parts.mjs';
import { view } from '../scripts/town/seamsView.mjs';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[];
type Shown = { shown: Map<string, Monument>; parts: Map<string, Monument[]>; lost: string[] };
const inYear = (year: number): Shown => shownIn(all, { year, houses: [], streets: [], walls: [] } as unknown as Town, restore);
const partsIn = (year: number, id: string) => (inYear(year).parts.get(id) ?? []).map((m) => m.id);

test('every record the app adds to the town is found by the building it is a part of', () => {
  const known = new Set(all.map((m) => m.id)), kinds = new Set<string>();
  for (const { year } of SNAPSHOTS) {
    const { shown, parts, lost } = inYear(year), found = [...parts.values()].flat();
    assert.deepEqual(lost, [], `${year}`);
    assert.equal(found.length, [...shown.keys()].filter((id) => !known.has(id)).length, `${year}`);
    for (const [host, list] of parts) for (const part of list) {
      kinds.add(part.kind);
      assert.ok(known.has(host) && shown.has(host), `${year}: ${part.id}`);
    }
  }
  // none of the files that add parts is left out: each names the kinds it makes
  for (const file of readdirSync(new URL('../lib/town/monuments/', import.meta.url)).filter((name) => name.endsWith('Sites.ts'))) {
    const made = [...readFileSync(new URL(`../lib/town/monuments/${file}`, import.meta.url), 'utf8').matchAll(/kind: '(\w+)'/g)].map(([, kind]) => kind);
    assert.ok(made.length, file);
    for (const kind of made) assert.ok(kinds.has(kind), `${file}: ${kind}`);
  }
});

test('the New Cathedral has the parts of its year, and a wing goes with its college', () => {
  const order = ['se-nova-niches', 'se-nova-order'], upper = ['se-nova-arms', 'se-nova-shield'], saints = ['ignatius', 'xavier', 'gonzaga', 'borgia', 'peter', 'paul'].map((name) => `se-nova-${name}`);
  assert.deepEqual(partsIn(1660, 'se-nova-nave'), [...order, ...saints]);
  for (const year of [1777, 1873, 1934, 2026]) assert.deepEqual(partsIn(year, 'se-nova'), [...order, ...upper, ...saints], `${year}`);
  assert.deepEqual(partsIn(1934, 'militares'), ['militares-side']);
});

/** A box ten metres wide, its faces outwards; without the one that is named. */
function box(open?: string, [w, h, d] = [10, 8, 6], [ox, oy, oz] = [0, 2, 0]) {
  const at: number[] = [], [x, y, z] = [w / 2, h, d / 2];
  const sides: Record<string, number[][]> = {
    south: [[-x, 0, z], [x, 0, z], [x, y, z], [-x, y, z]], north: [[x, 0, -z], [-x, 0, -z], [-x, y, -z], [x, y, -z]], east: [[x, 0, z], [x, 0, -z], [x, y, -z], [x, y, z]],
    west: [[-x, 0, -z], [-x, 0, z], [-x, y, z], [-x, y, -z]], top: [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]], bottom: [[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z]],
  };
  for (const [side, q] of Object.entries(sides)) if (side !== open) for (const i of [0, 1, 2, 0, 2, 3]) at.push(q[i][0] + ox, q[i][1] + oy, q[i][2] + oz);
  return at;
}
const body = (...lists: number[][]) => {
  const at = lists.flat(), own = at.length / 9;
  return { at: new Float64Array(at), of: new Array(own).fill('stone'), whose: lists.flatMap((list, i) => new Array(list.length / 9).fill(i)), own };
};
const BEARINGS = [0, 90, 180, 270].flatMap((a): [number, number][] => [[a, 9], [a, 42]]);
const holes = (mesh: ReturnType<typeof body>) => BEARINGS.flatMap((v) => view(mesh, v, { least: 0.5 }).holes as { area: number; of: number }[]);

test('a wall left out is found, in the building and in a part of it, and a part that stands there closes it', () => {
  assert.deepEqual(holes(body(box())), []);
  for (const side of ['south', 'north', 'east', 'west']) assert.ok(holes(body(box(side))).length > 0, side);
  assert.ok(holes(body(box('top'))).length > 0);
  // the front of the building is open where its order stands: alone it shows a hole, with the order it does not
  const front = [10.4, 8.4, 1] as [number, number, number], place = [0, 1.8, 3.2] as [number, number, number];
  assert.deepEqual(holes(body(box('south'), box(undefined, front, place))), []);
  // … and a hole in the order itself is told as the order's
  const torn = holes(body(box(), box('south', front, place)));
  assert.ok(torn.length > 0 && torn.every((hole) => hole.of === 1));
});
