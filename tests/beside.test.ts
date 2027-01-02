import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House, P } from '../lib/town/city.ts';
import { openings } from '../lib/town/houses.ts';
import { besideNeighbours } from '../scripts/town/beside.mjs';

// The general rule for windows does not look next door; the build does (scripts/town/beside.mjs, ticket 473).
const { houses }: { houses: House[] } = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString());
type Row = { k: number; l: number; levels: readonly number[]; floors: { u: number; half: number; y0: number; y1: number; pane?: string }[][] };
const rows = (h: House, year = 2026) => openings(new MeshKit(), h, year) as unknown as Row[];
const count = (h: House, edge: number, year = 2026) => rows(h, year).find((s) => s.k === edge)?.floors.reduce((n, f) => n + f.length, 0) ?? 0;
// (a house drawn from photographs has its windows by its own module, not by the general rule)
const lib = new URL('../lib/town/', import.meta.url), drawn = new Set(readdirSync(lib).filter((f) => f.endsWith('.ts')).flatMap((f) => readFileSync(new URL(f, lib), 'utf8').match(/\b\d{6,10}\b/g) ?? []).map(Number));
const plain = houses.filter((h) => !drawn.has(h.seed) && h.outline?.length === 4 && !h.lidar && !h.front && !h.adjoining && !h.streetWalls && h.floors >= 2 && h.floors <= 4).map(({ beside: _, ...h }) => h as House)
  .filter((h) => { const s = rows(h); return s.length === 4 && s.every((r, i) => r.k === i) && count(h, 2) > 1; }).slice(0, 12);

/** A plain house along a whole side of another, so far off and so high over its ground floor. */
function neighbour(h: House, edge: number, gap: number, high: number): House {
  const ring = h.outline!, a = ring[edge], b = ring[(edge + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l;
  const at = (u: number, d: number): P => [a[0] + x * u - z * d, a[1] + z * u + x * d], outline = [at(l + 1, gap), at(-1, gap), at(-1, gap + 7), at(l + 1, gap + 7)];
  const mid = (i: 0 | 1) => outline.reduce((s, p) => s + p[i], 0) / 4, floors = Math.max(1, Math.round(high / 3));
  return { ...h, seed: 7, at: [mid(0), mid(1)], outline, open: [], w: l + 2, d: 7, floors, floor: h.floor + high - floors * 3, foot: h.floor + high - floors * 3 - 3 } as House;
}
const after = (h: House, ...more: House[]) => besideNeighbours([h, ...more])[0] as House;

test('no windows in a wall a taller house stands against, nor on a slot of two hands; a passage keeps them', () => {
  assert.ok(plain.length >= 8, `${plain.length} plain houses`);
  for (const h of plain) {
    const had = count(h, 2);
    for (const gap of [0.01, 0.15]) assert.equal(count(after(h, neighbour(h, 2, gap, 25)), 2), 0, `${h.seed}, ${gap} m off`);
    assert.equal(count(after(h, neighbour(h, 2, 1, 25)), 2), had, `${h.seed}: a passage of a metre`);
    assert.equal(after(h).beside, undefined, `${h.seed} stands alone`);
  }
});

test('over a low neighbour the upper windows stay, and the other walls keep theirs', () => {
  let some = 0;
  for (const h of plain) {
    const got = after(h, neighbour(h, 2, 0.01, 1.2)), was = rows(h).find((s) => s.k === 2)!, now = rows(got).find((s) => s.k === 2)!;
    assert.equal(now.floors.at(-1)!.length, was.floors.at(-1)!.length, `${h.seed}: the top floor`);
    if (now.floors[0].length < was.floors[0].length) some++;
    for (const k of [0, 1, 3]) assert.equal(count(got, k), count(h, k), `${h.seed}: side ${k}`);
  }
  assert.ok(some > plain.length / 2, `${some} lost what the low house covers`);
});

test('the street door stays, what was observed is not touched, and it is said of 2026 and 1934 only', () => {
  for (const h of plain) {
    const door = (q: House) => rows(q)[0].floors[0].filter((o) => o.pane === 'door').length;
    assert.equal(door(after(h, neighbour(h, 0, 0.01, 25))), door(h), `${h.seed}: its door`);
    const seen = { ...h, adjoining: [{ edge: 2, start: 0, end: 0.1, top: h.floor }] } as House;
    assert.equal(after(seen, neighbour(h, 2, 0.01, 25)), seen, `${h.seed}: observed`);
    assert.equal(count(after(h, neighbour(h, 2, 0.01, 25)), 2, 1870), count(h, 2, 1870), `${h.seed} in 1870`);
    assert.equal(count(besideNeighbours([h, neighbour(h, 2, 0.01, 25)], 1934)[0] as House, 2, 1934), 0, `${h.seed} in 1934`);
  }
});
