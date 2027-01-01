import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { groundFrom, MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument, Street } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { course, deckOf, MAIAS, OLD_LINE, ROAD_LINE, shapeIn, WIDENED } from '../lib/town/monuments/maiasBridge.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { BROOK, EAST, MAIAS_BOX, maiasGround, WEST } from '../scripts/town/maiasGround.mjs';

const read = (file: string) => JSON.parse(readFileSync(new URL(`../data/${file}`, import.meta.url), 'utf8'));
const rows = (read('monuments.json') as Monument[]).filter((m) => m.kind === 'maiasBridge'), rowIn = (year: number) => rows.find((m) => m.from <= year && (m.to ?? 9999) > year)!;
/** the meadow of 1777 with today's made ground over it, then the same without that */
const filled = () => 17.7, ground = (year: number) => (x: number, z: number) => maiasGround(x, z, filled(), year, 15.7, 16.1);
const model = (year: number, detail: Detail = 0) => { const kit = new MeshKit(), row = rowIn(year); MONUMENTS[row.kind](kit, row, groundFrom(row.at, row.turn, row.floor!, ground(year)), detail, year); return kit.finish(); };

test('one bridge in every year from 1300 to the avenue, the old one and then the high road', () => {
  for (const year of [1300, 1395, 1500, 1660, 1777, 1873, 1934]) assert.equal(rows.filter((m) => m.from <= year && (m.to ?? 9999) > year).length, 1, String(year));
  assert.deepEqual(rows.map((m) => [m.from, m.to]).flat(), [1300, WIDENED, WIDENED, 1942]);
  for (const m of rows) { assert.deepEqual(m.at, [...MAIAS.at]); assert.equal(m.turn, MAIAS.turn); assert.equal(m.floor, MAIAS.floor); }
});

test('the roads before it and behind it end at its ends', () => {
  const streets = read('streets.json') as Street[];
  for (const [line, years] of [[OLD_LINE, [1395, 1500, 1660, 1777]], [ROAD_LINE, [1873, 1934]]] as const) for (const year of years) for (const end of [line[0], line.at(-1)!]) {
    const ends = streets.filter((s) => s.from <= year && (s.to ?? 9999) > year && s.kind !== 'bridge').flatMap((s) => [s.line[0], s.line.at(-1)!]);
    assert.ok(ends.some(([x, z]) => Math.hypot(x - end[0], z - end[1]) < 0.3), `${year}: no road at ${end}`);
  }
  // and no road of those years runs along under it
  const { length, spot } = course(OLD_LINE), middle = spot(length / 3);
  for (const s of streets) if (s.from < WIDENED && (s.to ?? 9999) > 1300 && s.kind !== 'square') for (const p of s.line) assert.ok(Math.hypot(p[0] - middle[0], p[1] - middle[1]) > 20, s.id);
});

test('the widest arch stands over the brook', () => {
  for (const year of [1500, 1900]) {
    const { line, arches } = shapeIn(year), { spot } = course(line), [mid, span] = arches.reduce((a, b) => b[1] > a[1] ? b : a), [x, z] = spot(mid);
    const away = Math.min(...BROOK.slice(1).map((q, i) => { const p = BROOK[i], l = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2, t = ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / l; return Math.hypot(x - p[0] - t * (q[0] - p[0]), z - p[1] - t * (q[1] - p[1])); }));
    assert.ok(away < span / 2, `${year}: ${away.toFixed(1)} m off`);
  }
});

test('the roadway meets the land at both ends and is never steep', () => {
  for (const year of [1500, 1900]) {
    const shape = shapeIn(year), g = groundFrom(MAIAS.at, MAIAS.turn, MAIAS.floor, ground(year)), deck = deckOf(shape, g), { length, spot } = course(shape.line);
    for (const s of [0, length]) { const [x, z] = spot(s); assert.ok(Math.abs(deck(s) - g(x - MAIAS.at[0], z - MAIAS.at[1])) < 0.15); }
    for (let s = 1; s < length; s++) assert.ok(Math.abs(deck(s) - deck(s - 1)) < 0.09, `${year}: ${s} m`);
  }
});

test('the made ground is taken off the meadow, the hill and the later high road are left', () => {
  const [w, n, e, s] = MAIAS_BOX, [bx, bz] = [-1060, -1135];
  assert.ok(maiasGround(-1100, -1110, 17.7, 1777, 15.7, 16.1) < 16.3);
  assert.ok(maiasGround(bx, bz, 17.7, 1777, 15.7, 16.1) < 15, 'the brook has its bed');
  assert.equal(maiasGround(-1000, -1010, 17.7, 1777, 15.7, 16.1), 17.7);
  assert.equal(maiasGround(-1100, -1110, 14, 1777, 15.7, 16.1), 14, 'nothing is raised');
  assert.ok(maiasGround(-1109, -1225, 19.6, 1873, 16.9, 17.2) > 19.5 && maiasGround(-1109, -1225, 19.6, 1777, 16.9, 17.2) < 18.5);
  for (const [x, z] of [WEST, EAST]) assert.equal(maiasGround(x, z, 20, 1777, 15.7, 16.1), 20, 'the two fields it is read from stay');
  for (const [x, z] of [[w - 1, -1130], [e + 1, -1130], [-1100, n - 1], [-1100, s + 1]]) assert.equal(maiasGround(x, z, 30, 1777, 15, 15), 30);
});

test('the meshes are finite, in known colours, lighter from afar', () => {
  for (const year of [1395, 1873]) {
    const counts = ([0, 1, 2] as const).map((detail) => {
      let n = 0;
      for (const [colour, g] of model(year, detail)) { assert.ok(colour in PALETTE, colour); const p = g.getAttribute('position'); n += p.count / 3; for (let i = 0; i < p.count; i++) assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); }
      return n;
    });
    assert.ok(counts[0] > counts[1] && counts[1] > counts[2], counts.join());
  }
});
