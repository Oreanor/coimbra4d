import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';
import { frameOf } from '../lib/town/build.ts';
import { SHOWS, showLand } from '../lib/town/monuments/romanShows.ts';
import { PLACES_TEXT } from '../lib/town/placeTexts.ts';
import { PALETTE } from '../lib/town/palette.ts';

// The theatre and the amphitheatre of Aeminium: two hypotheses (lib/town/monuments/romanShows.ts).
type Land = (x: number, z: number) => number;
const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const ROWS = (read('../data/monuments.json') as Monument[]).filter((m) => m.kind in SHOWS), of = (kind: string) => ROWS.find((m) => m.kind === kind)!;
const STREETS = (read('../data/streets.json') as { id: string; from: number; to?: number; width: number; line: [number, number][] }[]).filter((s) => s.from <= 100 && 100 < (s.to ?? Infinity));
/** the hill as it falls there: from the back of each down to its front, and to the west under the theatre */
const HILL: Record<string, Land> = { romanTheatre: (x, z) => -2.5 - 0.29 * z - 0.17 * x, romanAmphitheatre: (_x, z) => -1 - 0.15 * z };
function drawn(kind: string, detail: 0 | 1 | 2, land = HILL[kind]) {
  const kit = new MeshKit(); SHOWS[kind](kit, of(kind), land, detail, 100);
  const parts = kit.finish(), all: number[] = [];
  for (const g of parts.values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) all.push(p.getX(i), p.getY(i), p.getZ(i)); }
  return { all, names: [...parts.keys()] };
}
/** the highest face over a place that looks up, seen from `from` down; and whether anything lies between two points on a level line along z */
function floorAt(all: number[], x: number, z: number, from = Infinity) {
  let best = -Infinity;
  for (let i = 0; i < all.length; i += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = all.slice(i, i + 9), area = (bz - az) * (cx - ax) - (bx - ax) * (cz - az); if (area < 1e-9) continue;
    const k = ((bz - z) * (cx - x) - (bx - x) * (cz - z)) / area, l = ((cz - z) * (ax - x) - (cx - x) * (az - z)) / area, m = 1 - k - l, y = k * ay + l * by + m * cy;
    if (k >= -1e-6 && l >= -1e-6 && m >= -1e-6 && y <= from) best = Math.max(best, y);
  }
  return best;
}
const span = (all: number[], axis: number) => { let a = Infinity, b = -Infinity; for (let i = axis; i < all.length; i += 3) { a = Math.min(a, all[i]); b = Math.max(b, all[i]); } return [a, b]; };

test('both are there in the year 100 only as guesses, and say so in three languages', () => {
  assert.deepEqual(ROWS.map((m) => m.id).sort(), ['roman-amphitheatre', 'roman-theatre']);
  for (const m of ROWS) {
    assert.equal(m.trust, 'guess'); assert.match(m.source, /^guess/); assert.match(m.source, /nothing of it has been dug up/); assert.ok(m.from <= 100 && m.to! > 100 && m.to! < 1000);
    const { about } = PLACES_TEXT[m.id], who = m.kind === 'romanTheatre' ? /Mantas.*1992/ : /Alarcão.*2008/;
    assert.match(about.en, /hypothesis/i); assert.match(about.pt, /hipótese/i); assert.match(about.ru, /гипотеза/i);
    for (const text of [about.en, about.pt]) assert.match(text, who); assert.match(about.ru, /1992|2008/);
  }
});
// (behind the top row steps go out to the street)
test('they keep to their plots and to their share of triangles', () => {
  for (const m of ROWS) for (const [detail, most] of [[0, 9000], [1, 2200], [2, 500]] as const) {
    const { all, names } = drawn(m.kind, detail), [left, right] = span(all, 0), [back, front] = span(all, 2), n = all.length / 9;
    assert.ok(all.every(Number.isFinite)); assert.deepEqual(names.filter((name) => !PALETTE[name]), []);
    assert.ok(n < most && n > 60, `${m.id} ${detail}: ${n}`);
    assert.ok(left > -m.size[0] / 2 - 0.75 && right < m.size[0] / 2 + 0.75 && back > -m.size[1] - 5.5 && front < 0.75, `${m.id}: ${left} … ${right}, ${back} … ${front}`);
    assert.ok(span(all, 1)[0] < -1.7);
  }
});
test('the seats rise evenly outwards, and the land dug for them lies under all of them', () => {
  const theatre = drawn('romanTheatre', 0).all, oval = drawn('romanAmphitheatre', 0).all, line = (all: number[], from: [number, number], to: [number, number]) => Array.from({ length: 24 }, (_, i) => { const t = (i + 0.4) / 24; return floorAt(all, from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t); });
  for (const [kind, row] of [['romanTheatre', line(theatre, [4, -18.5], [10, -31])], ['romanAmphitheatre', line(oval, [4, -39.5], [9, -47.5])]] as const) {
    assert.ok(row[0] < 2.5 && row.at(-1)! > 5, `${kind}: ${row.map((y) => y.toFixed(1))}`);
    row.forEach((y, i) => i && assert.ok(y >= row[i - 1] - 0.3 && y - row[i - 1] < 1.2, `${kind}: ${row.map((v) => v.toFixed(1))}`)); // (a stair between the seats is half a row up)
  }
  for (const [kind, all] of [['romanTheatre', theatre], ['romanAmphitheatre', oval]] as const) for (let x = -31.5; x < 32; x += 3) for (let z = -49; z < 0; z += 3) { const most = showLand(kind, x, z); if (most < Infinity) { const y = floorAt(all, x, z); assert.ok(y > most + 0.3, `${kind} at ${x}, ${z}: the land up to ${most}, what is built at ${y}`); } }
});
test('the way in by the gate of the amphitheatre is open to the arena', () => {
  const { all } = drawn('romanAmphitheatre', 0);
  // (from the ground before it, a metre down on this hill, evenly up to the arena)
  const way = [-0.2, -3, -6, -9, -12, -25].map((z) => floorAt(all, 0, z, 2)); assert.ok(Math.abs(way[0] - HILL.romanAmphitheatre(0, 1.5)) < 0.2 && Math.abs(way.at(-1)!) < 0.01, way.join());
  way.forEach((y, i) => i && assert.ok(y >= way[i - 1] - 0.01 && y - way[i - 1] < 0.6, way.join()));
});
test('no street of the year 100 runs through them, and one comes to the top row of each', () => {
  for (const m of ROWS) {
    const to = frameOf(m.at, m.turn, 0).invert(), e = to.elements, local = ([x, z]: readonly number[]) => [e[0] * x + e[8] * z + e[12], e[2] * x + e[10] * z + e[14]]; let near = Infinity;
    for (const s of STREETS) for (let i = 1; i < s.line.length; i++) { const [p, q] = [s.line[i - 1], s.line[i]], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1])); for (let k = 0; k <= n; k++) { const [x, z] = local([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); assert.equal(showLand(m.kind, x, z), Infinity, `${s.id} runs through ${m.id}`); if (Math.abs(x) < 2) near = Math.min(near, Math.abs(z + m.size[1])); } }
    assert.ok(near < 1.5, `${m.id}: the nearest street ends ${near} m from its top row`);
  }
});
