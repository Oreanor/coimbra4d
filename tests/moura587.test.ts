import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// Travessa Moura e Sá, ticket 587: roofs against the laser of 2024, openings against the street views of September 2026.
type Plot = { ring: [number, number][]; floors: number; front: House['front']; m: [number, number] };
const plots = todayOutlines() as Plot[];
const FOOT: Record<number, number> = { 5417: 106.91, 7243: 107, 3626: 106.8, 4101: 105.29, 1854: 102.86, 3418: 106.74, 3907: 106.5, 4987: 106, 4395: 105.13, 5965: 102.39, 7963: 107, 7956: 107.2, 3302: 106.4, 4890: 103.4 };
const house = (no: number): House => {
  const p = plots[no], [a, b] = p.ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { seed: outlineSeed(p.m), built: 1950, w: l, d: 12, turn: 0, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], outline: p.ring, floors: p.floors, floor: FOOT[no] + .1, foot: FOOT[no], front: p.front } as unknown as House;
};
/** Every surface drawn over a place, the highest first. */
const over = (no: number, x: number, z: number) => {
  const kit = new MeshKit(), ys: number[] = []; buildHouse(kit, house(no), 2026, 1);
  for (const g of kit.finish().values()) { const t = g.getAttribute('position'), n = g.index?.count ?? t.count, at = (i: number) => g.index?.getX(i) ?? i;
    for (let i = 0; i < n; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => at(i + k)).map((k) => [t.getX(k), t.getZ(k), t.getY(k)]), area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(area) < 1e-4) continue;
      const v = ((x - a[0]) * (c[1] - a[1]) - (z - a[1]) * (c[0] - a[0])) / area, w = ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / area;
      if (v >= 0 && w >= 0 && v + w <= 1) ys.push(a[2] + v * (b[2] - a[2]) + w * (c[2] - a[2]));
    } }
  return ys.sort((a, b) => b - a);
};

test('the roofs stand as high as the laser has them', () => {
  for (const [no, x, z, high] of [[5417, 282.1, -473.5, 115.5], [5417, 285.1, -477.5, 114.3], [5417, 280, -477.5, 115.85], [7243, 287.6, -476.5, 113.85], [3626, 285.5, -485.5, 117], [3626, 290.1, -485.9, 115.5], [4101, 288.5, -495.5, 118.6], [4101, 289, -491.5, 118.6], [1854, 291.1, -508.5, 119.8], [1854, 292, -515, 117], [3418, 269.1, -491.5, 117], [3418, 260.9, -495.5, 115.3], [3418, 267, -485.4, 113.5],
    [3907, 268, -496.5, 109.8], [4987, 270.9, -506.5, 116.2], [4395, 272.6, -516.5, 114], [4395, 264.5, -514.5, 111.3], [5965, 274, -523.5, 105.4], [3302, 303, -484.5, 112.3], [4890, 305, -491.5, 106.05]] as const) {
    const y = over(no, x, z)[0]; assert.ok(Math.abs(y - high) < .5, `no. ${no} at ${x}, ${z}: ${y?.toFixed(2)}, not ${high}`); }
});

test('every opening seen in the lane has its place in the wall', () => {
  for (const [no, seen] of Object.entries({ 5417: [3, 3], 3626: [2, 2], 4101: [3, 2, 2, 2], 1854: [2, 2, 2, 2], 3418: [2, 2], 3907: [1], 4987: [3, 3], 4395: [3], 5965: [2] })) assert.deepEqual(openings(new MeshKit(), house(Number(no)), 2026)[0].floors.map((f) => f.length), seen, `no. ${no}`);
});

test('the gaps between the houses are closed: garden walls, gates and the wall over the lower road', () => {
  for (const [no, x, z, low, high, what] of [[5417, 279.4, -470.4, 107.5, 108.5, 'the gate for cars'], [3418, 272.8, -484.9, 109.1, 109.6, 'the garden wall of nº 21'], [3907, 274.95, -501.5, 108, 109.5, 'the iron gate of nº 17'], [4395, 276.9, -518.5, 107.5, 108.4, 'the green door'], [1854, 289.9, -521.3, 105.2, 105.6, 'the wall of concrete'], [1854, 299, -510, 106.2, 106.6, 'the garage']] as const) {
    const ys = [-.3, -.2, -.1, 0, .1, .2, .3].flatMap((d) => over(no, x + d, z + d * .2)); assert.ok(ys.some((y) => y > low && y < high), `${what}: ${ys.slice(0, 5).map((y) => y.toFixed(2))}`); }
});

test('what the first review asked for stands: a whole wall over the gate, the old wall and the ruin, the stair, one step at nº 15', () => {
  const near = (no: number, x: number, z: number, low: number, high: number, what: string) => { const ys = [-.3, -.15, 0, .15, .3].flatMap((d) => over(no, x + d, z + d * .12)); assert.ok(ys.some((y) => y > low && y < high), `${what}: ${ys.slice(0, 6).map((y) => y.toFixed(2))}`); };
  near(3907, 274.77, -498.7, 109.5, 109.8, 'the wall over the gate');
  near(3418, 271.1, -473, 108.2, 108.7, 'the old wall'); near(3418, 270.2, -478.3, 111.2, 111.7, 'the ruin'); near(3418, 272.1, -485.2, 108.75, 109, 'the turn of the stair');
  near(4395, 277.6, -522.5, 105.9, 106.3, 'the white wall by the lane'); near(1854, 296, -519.4, 104.3, 104.7, 'the wall over the lower road');
  const door = openings(new MeshKit(), house(4395), 2026)[0].floors[0].reduce((a, b) => a.y0 < b.y0 ? a : b); assert.ok(door.y0 < .1, `the door of nº 15 stands low: ${door.y0}`); assert.equal(plots[4395].front!.profile!.parts![0].base, 106.4);
});

test('the houses build at every distance', () => {
  for (const no of Object.keys(FOOT).map(Number)) for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, house(no), 2026, detail); assert.ok(kit.finish().size > 1, `no. ${no} at ${detail}`); }
});
