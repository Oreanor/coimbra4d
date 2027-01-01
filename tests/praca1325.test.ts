import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { beforePracaWest, calcadaHouses, hospiceLot, pracaWest } from '../scripts/town/calcada.mjs';
import { groundOf } from '../scripts/town/ground.mjs';
import { footprint, sharedArea } from '../scripts/town/plotCheck1500.mjs';
import type { House, Town } from '../lib/town/city.ts';

// The west side of the Praça before the Royal Hospital of 1504: sites/coimbra-timeline/dossiers/praca-west-1325/README.md.
// The houses are laid on the town as it is in public, so the test holds before and after the snapshot is built anew.
const read = (year: string): Town => JSON.parse(gunzipSync(readFileSync(`public/${year}/town.json.gz`)).toString());
const seeds = new Set<number>(pracaWest.frontages.map((h: House) => h.seed)), ground = await groundOf('public/y1500/dem/14');
const houses: House[] = calcadaHouses(read('y1500').houses, 1500, ground), row = houses.filter((h) => seeds.has(h.seed));
const FRONT = pracaWest.frontages.slice(0, 8) as { seed: number; outline: [number, number][] }[];

test('1500: the ground of the later hospital is built on, each house once', () => {
  assert.equal(row.length, 11);
  assert.equal(row.filter((h) => h.seed === 1504000000).length, 1);
});

test('1500: the houses on the square stand in one straight line without a gap', () => {
  for (const [i, { outline: [south] }] of FRONT.slice(0, -1).entries()) {
    const north = FRONT[i + 1].outline[1];
    assert.ok(Math.hypot(south[0] - north[0], south[1] - north[1]) < 0.03, `${i}`);
  }
  const [a, b] = [FRONT[0].outline[0], FRONT.at(-1)!.outline[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (const { outline } of FRONT) for (const p of outline.slice(0, 2)) {
    const off = ((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / l;
    assert.ok(Math.abs(off) < 0.05, `${p}: ${off.toFixed(2)}`);
  }
});

test('1500: no new house runs into another, and every door is near the ground', () => {
  for (const h of row) {
    for (const o of houses) if (o !== h) assert.ok(sharedArea(footprint(h), footprint(o)) < 0.06, `${h.seed} ${o.seed}`);
    assert.ok(h.floor - h.foot < 1.4, `${h.seed}`);
  }
});

test('1395: the hospice of S. Gião stands at its corner, the new plots do not change the other houses', async () => {
  const h = hospiceLot(await groundOf('public/y1395/dem/14')) as House;
  for (const o of read('y1395').houses) if (o.seed !== 1108261631 && o.seed !== h.seed) assert.ok(sharedArea(footprint(h), footprint(o)) < 0.06, `${o.seed}`);
  const left = beforePracaWest({ houses }) as { houses: House[] };
  assert.ok(left.houses.length === houses.length - 11);
});
