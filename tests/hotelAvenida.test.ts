import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { Monument } from '../lib/town/city.ts';
import { RIVER_FRONT_KINDS } from '../lib/town/monuments/riverFront.ts';
import { HOTEL_BOX, hotelGround } from '../scripts/town/hotelGround.mjs';
import { PALETTE } from '../lib/town/palette.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// Hotel Avenida, №442: sites/coimbra-timeline/dossiers/year-1960/hotel-avenida.md.
const hotel = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find((m) => m.id === 'navarro-corner-house')!;
const look = (year: number, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(); RIVER_FRONT_KINDS[hotel.kind](kit, hotel, () => -0.1, detail, year);
  const parts = new Map<string, number[][]>(); let n = 0;
  for (const [name, g] of kit.finish()) {
    assert.ok(name in PALETTE, name); const p = g.getAttribute('position'); n += p.count / 3;
    parts.set(name, Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)]));
  }
  assert.ok([...parts.values()].flat(2).every(Number.isFinite)); return { n, parts };
};
// along the wall from corner a to corner b, and out of it
const along = (i: number, [x, , z]: number[]) => {
  const ring = hotel.outline!.map(([u, v]) => [u - hotel.at[0], v - hotel.at[1]]), [a, b] = [ring[i], ring[(i + 1) % 4]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return [(x - a[0]) * t[0] + (z - a[1]) * t[1], -(x - a[0]) * t[1] + (z - a[1]) * t[0]];
};

test('three floors of five axes, without the corner tower, in every year it stands', () => {
  for (const year of [1934, 1960, 2026]) {
    const { parts } = look(year, 0), glass = parts.get('glass')!;
    assert.ok(!parts.has('slate'), 'no dark cap');
    for (const [low, high] of [[0.5, 3.4], [4.6, 8.7], [9.6, 13.4]]) {
      const us = glass.filter((p) => p[1] >= low && p[1] <= high).map((p) => along(0, p)).filter(([u, d]) => u > 0.3 && u < 20.7 && Math.abs(d + 0.24) < 0.05).map(([u]) => u).sort((a, b) => a - b);
      assert.equal(us.filter((u, i) => i === 0 || u - us[i - 1] > 1.2).length, 5, `${year}: ${low}`);
    }
    // the heads come to a point, over the middle door to a round
    const top = (at: number, lo: number, hi: number) => Math.max(...glass.filter((p) => p[1] > lo && p[1] < hi && Math.abs(along(0, p)[0] - at) < 0.05 && Math.abs(along(0, p)[1] + 0.24) < 0.05).map((p) => p[1]));
    assert.ok(Math.abs(top(3.25, 5, 9) - 8.6) < 0.02 && Math.abs(top(10.8, 2, 4) - 3.22) < 0.02);
  }
});

test('the walls are pale until the works of 2026 and ochre after them', () => {
  assert.ok(!look(1934, 0).parts.has('ochre') && !look(1960, 0).parts.has('ochre') && look(2026, 0).parts.has('ochre'));
});

test('the iron balcony runs the length of the first floor, and the roof stays where the laser has it', () => {
  const { parts } = look(1960, 0), iron = parts.get('iron')!.filter((p) => p[1] > 4.5 && p[1] < 6).map((p) => along(0, p)).filter(([, d]) => d > 0.5 && d < 1).map(([u]) => u);
  assert.ok(Math.min(...iron) < 2 && Math.max(...iron) > 19);
  // over the sea: the ridge near 42, the tiles of the avenue front near 37.3
  const tile = parts.get('tile')!.map((p) => p[1] + hotel.floor!); assert.ok(Math.max(...tile) > 42 && Math.max(...tile) < 44.5, `${Math.max(...tile)}`);
  const edge = parts.get('tile')!.filter((p) => { const [u, d] = along(0, p); return d > 0.4 && u > 1 && u < 20; }).map((p) => p[1] + hotel.floor!);
  for (const y of edge) assert.ok(Math.abs(y - 37.3) < 0.5, `${y}`);
});

test('fewer triangles from afar, within the limits of the town', () => {
  for (const year of [1934, 2026]) { const [a, b, c] = ([0, 1, 2] as const).map((d) => look(year, d).n); assert.ok(a <= 5500 && b < a && b <= 3000 && c < b && c <= 300, `${a} ${b} ${c}`); }
});

test('the yard and the lane lie as low as the avenue, and the land round them stays', () => {
  const [x, z, X, Z] = HOTEL_BOX, P = 7.296808;
  for (const [i, j] of [[3, 3], [4, 4], [3, 5]]) assert.ok(Math.abs(hotelGround(x + i * P, z + j * P, 30) - 22.35) < 0.1);
  for (const [p, q] of [[x - P, z], [X + P, z + 3 * P], [x + 3 * P, Z + P], [x, z + 4 * P]]) assert.equal(hotelGround(p, q, 30), 30);
});
