import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { YEARS } from '../lib/town/years.ts';
import { styleOf, buildHouse } from '../lib/town/houses.ts';
import { MeshKit } from '../lib/town/build.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { House, P, Street, Town } from '../lib/town/city.ts';
import { bakeOrder, frontageGap, overlapsPlot } from '../scripts/town/earlyPlots.mjs';
import { setHouses } from '../scripts/town/plots.mjs';
import { footOf } from '../scripts/town/widths.mjs';

const file = (id: string) => new URL('../public/' + id + '/town.json.gz', import.meta.url);
const ids = ['aeminium', 'y650', 'qulumriya'];
const read = (id: string): Town => JSON.parse(gunzipSync(readFileSync(file(id))).toString());
const built = ids.every(id => existsSync(file(id)));
const plot: House = { seed: 201, at: [0, 3], turn: 0, w: 9, d: 10, floor: 31, foot: 30, kind: 'domus', floors: 2 };
const street: Street = { id: 'roman-loureiro', from: 50, source: 'guess: test', trust: 'guess', width: 5, kind: 'street', line: [[-60, 0], [60, 0]] };

test('only the early town goes forward, including partial builds', () => {
  const order = bakeOrder(YEARS).map(y => y.year);
  assert.deepEqual(order.slice(-6), [100, 650, 1000, 1185, 1500, 1395]);
  assert.deepEqual(order.slice(0, -6), YEARS.slice(6).reverse().map(y => y.year));
  assert.deepEqual(bakeOrder(YEARS.slice(2, 6)).map(y => y.year), [1000, 1185, 1500, 1395]);
  assert.deepEqual(bakeOrder(YEARS.slice(1, 3)), YEARS.slice(1, 3));
});

test('a facing street can be reversed but must cover the frontage and stay outside', () => {
  assert.equal(frontageGap(plot, street), 0.5);
  assert.equal(frontageGap(plot, { ...street, line: [...street.line].reverse() }), 0.5);
  for (const line of [[[-60, 0], [1, 0]], [[0, 0], [0, 30]], [[-10, 7], [10, 7]], [[-10, 1], [10, 1]]]) {
    assert.equal(frontageGap(plot, { ...street, line }), Infinity);
  }
  assert.ok(!overlapsPlot(footOf(plot), footOf({ ...plot, at: [9, 3] })));
  assert.ok(overlapsPlot(footOf(plot), footOf({ ...plot, at: [8.9, 3] })));
});

test('the 1000 layout fits a new house to an old boundary only if the terrain and new street allow it', () => {
  const previous = { year: 650, streets: [street], houses: [plot] };
  const now = {
    streets: [{ ...street, width: 3.5, id: 'rua-do-loureiro-900' }],
    quarters: [{ id: 'test', kind: 'town', floors: [1, 1], plot: [9, 10], built: 0.6, outline: [[-50, -30], [50, -30], [50, 30], [-50, 30]] }],
    walls: [], monuments: [],
  };
  // Keep the floodplain to the west of the fixture. The generator treats a flat plain as water.
  const inherit = (height: number, x = now) => (setHouses(x, 1000, (east: number) => height + east / 100, [], null, previous) as House[]).filter(h => h.plot650);
  const links = inherit(31);
  assert.equal(links.length, 1);
  assert.deepEqual(footOf(links[0]), footOf(plot));
  assert.equal(links[0].floors, 1);
  assert.equal(styleOf(links[0], 1000), 'andalusi');
  assert.equal(inherit(37).length, 0);
  assert.equal(inherit(31, { ...now, streets: [{ ...now.streets[0], id: 'unrelated' }] }).length, 0);
  assert.equal(inherit(31, { ...now, streets: [...now.streets, { ...street, id: 'across', line: [[0, -20], [0, 20]] }] }).length, 0);
});

test('the bridge, two aqueduct lines, arch and platform still share the same coordinates', { skip: !built }, () => {
  const [a, l, q] = ids.map(read);
  const anchors = (t: Town) => [
    t.streets.find(s => s.id === 'ponte-romana')!.line,
    ...['aqueduct-roman', 'aqueduct-old'].map(id => t.walls.find(w => w.id === id)!.line),
    ...['forum-platform', t.year === 100 ? 'roman-arch' : 'roman-arch-ruin'].map(id => {
      const m = t.monuments.find(m => m.id === id)!;
      return [m.at, m.turn, m.floor];
    }),
  ];
  assert.deepEqual(anchors(l), anchors(a));
  assert.deepEqual(anchors(q), anchors(a));
});

test('published inheritances have a real predecessor and a free plot, with matching map and catalogue', { skip: !built }, () => {
  const [a, l, q] = ids.map(read);
  const prior = new Map(l.houses.map(h => [h.seed, h]));
  const first = new Map(a.houses.map(h => [h.seed, h]));
  const marked = q.houses.filter(h => h.plot650);
  const lots: P[][] = q.houses.map(h => footOf(h));
  const table = readFileSync(new URL('../sites/catalog/facts/coimbra-100-650-1000-plots.tsv', import.meta.url), 'utf8');
  const records = table.trim().split(/\r?\n/).slice(1).map(row => row.split('\t'));
  const published = readFileSync(new URL('../sites/catalog/early-coimbra/plans.js', import.meta.url), 'utf8');
  const sheet = JSON.parse(published.slice(published.indexOf('{'), published.lastIndexOf('}') + 1));
  assert.equal(records.length, marked.length);
  assert.deepEqual(sheet.marks.map((p: House) => p.seed), records.map(r => Number(r[1])));
  assert.ok(records.every(row => row[0] === 'догадка' && row[3] === 'план'));
  assert.ok(marked.length > 0 && marked.length < q.houses.length / 4);
  assert.equal(new Set(q.houses.map(h => h.seed)).size, q.houses.length);
  let all = 0;
  for (const h of marked) {
    const old = prior.get(h.seed)!, initial = first.get(h.seed);
    const [before, now] = h.plot650!;
    const record = records.find(r => Number(r[1]) === h.seed)!;
    assert.deepEqual(record.slice(4, 6), [before, now]);
    assert.deepEqual(footOf(h), footOf(old));
    assert.equal(h.turn, old.turn);
    assert.ok(Math.abs(h.floor - old.floor) <= 1.5);
    assert.ok(h.kind === 'court' || h.kind === 'room');
    assert.ok(frontageGap(old, l.streets.find(s => s.id === before)) <= 3);
    assert.ok(frontageGap(h, q.streets.find(s => s.id === now)) <= 3);
    if (initial && JSON.stringify(footOf(initial)) === JSON.stringify(footOf(h))) {
      assert.equal(record[2], 'план');
      all++;
    } else assert.notEqual(record[2], 'план');
    for (const [i, other] of q.houses.entries()) if (other !== h) {
      assert.ok(!overlapsPlot(footOf(h), lots[i]), h.seed + ' / ' + other.seed);
    }
    for (const detail of [0, 1, 2] as const) {
      const kit = new MeshKit();
      buildHouse(kit, h, 1000, detail, () => h.floor);
      const parts = kit.finish();
      assert.ok(parts.size);
      for (const [mat, geom] of parts) {
        assert.ok(mat in PALETTE && Number.isFinite(geom.boundingSphere?.radius));
        geom.dispose();
      }
    }
  }
  assert.ok(all > 0 && all < marked.length);
});
