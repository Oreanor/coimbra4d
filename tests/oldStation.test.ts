import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Ray, Vector3 } from 'three';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

// The old station, Coimbra-B (ticket 1114; sites/coimbra-timeline/dossiers/today/old-station/README.md).
const records: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8'));
const of = (id: string) => records.find((m) => m.id === id)!;
function build(year: number, detail: Detail) {
  const it = of(year < 1934 ? 'old-station-1864' : 'old-station'), kit = new MeshKit();
  MONUMENTS[it.kind](kit, it, () => -0.3, detail, year);
  return kit.finish();
}
type Kit = ReturnType<typeof build>;
function first(kit: Kit, from: Vector3, way: Vector3) {
  const ray = new Ray(from, way), [a, b, c, hit] = Array.from({ length: 4 }, () => new Vector3());
  let far = Infinity, matter = '';
  for (const [name, g] of kit) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i += 3) if (ray.intersectTriangle(a.fromBufferAttribute(p, i), b.fromBufferAttribute(p, i + 1), c.fromBufferAttribute(p, i + 2), false, hit)) { const d = hit.distanceTo(from); if (d < far) { far = d; matter = name; } } }
  return { far, matter };
}
const above = (kit: Kit, x: number, z: number) => { const { far, matter } = first(kit, new Vector3(x, 40, z), new Vector3(0, -1, 0)); return { y: 40 - far, matter }; };

test('one house follows the other on the same ground, with no year without one or with both', () => {
  const [then, now] = [of('old-station-1864'), of('old-station')];
  assert.deepEqual([then.from, then.to, now.from, now.to], [1864, 1934, 1934, undefined]);
  assert.deepEqual([then.at, then.turn, then.floor, then.site], [now.at, now.turn, now.floor, now.site]);
});
test('every distance is drawn of known matter and within its measure', () => {
  for (const year of [1873, 1934, 1960, 2026]) for (const detail of [0, 1, 2] as const) {
    let n = 0;
    for (const [name, g] of build(year, detail)) { const p = g.getAttribute('position'); assert.ok(PALETTE[name], name); assert.ok(p.array.every(Number.isFinite)); n += p.count / 3; }
    assert.ok(n <= [8000, 1600, 260][detail], `${year} ${detail}: ${n}`);
  }
});
test('the roof since 1934 is as high as the laser survey has it', () => {
  for (const detail of [0, 1, 2] as const) { const kit = build(2026, detail);
    // over the floor at 21.6: eaves 30.5, ridge 32.6; half way up the hips at the two ends 31
    for (const [x, z, y] of [[0, -4.3, 11.1], [12, -4.3, 11.1], [-12, 0, 8.95], [12, -8.5, 8.95], [0, -9.9, 8.95], [20.1, -4.3, 8.95]]) assert.ok(Math.abs(above(kit, x, z).y - y) < 0.3, `${detail}: ${x} ${z} ${above(kit, x, z).y}`);
    // the white roofs: 25.4 to the line, 26.0 to the town, 25.2 to 25.6 over the second platform and round the ends
    for (const [x, z, y] of [[0, 2.5, 3.9], [12, -11, 4.55], [-30, -5, 3.55], [60, -2.5, 3.6], [0, 15, 3.6], [0, 20, 3.9]]) assert.ok(Math.abs(above(kit, x, z).y - y) < 0.3, `${detail}: ${x} ${z} ${above(kit, x, z).y}`);
  }
});
test('eleven windows stand over the platform, the middle one round-topped, as in 1970', () => {
  const kit = build(1970, 0), seen: number[] = [], STEP = 0.05;
  // the glazing bars part a window in two: what lies nearer than half a metre is the same one
  let last = -Infinity;
  for (let x = -20; x <= 20; x += STEP) { if (first(kit, new Vector3(x, 6.05, 8), new Vector3(0, 0, -1)).matter !== 'glass') continue; if (x - last > 0.5) seen.push(x); last = x; }
  assert.equal(seen.length, 11, seen.join(' '));
  // over the spring of the arch the corners are wall, where the other windows still have glass
  const corner = (x: number) => first(kit, new Vector3(x, 7.05, 8), new Vector3(0, 0, -1)).matter;
  assert.notEqual(corner(0.42), 'glass'); assert.equal(corner((seen[6] ?? 0) + 0.9), 'glass');
});
test('three doors in the middle of the platform are round-topped, as in 1940', () => {
  const kit = build(1970, 0), at = (x: number, y: number) => first(kit, new Vector3(x, y, 2), new Vector3(0, 0, -1)).matter, doors: number[][] = [];
  // (the bars part a door in two: what lies nearer than half a metre is the same one)
  for (let x = -20; x <= 20; x += 0.02) { if (at(x, 1.2) !== 'glass') continue; const last = doors.at(-1); if (last && x - last[1] < 0.5) last[1] = x; else doors.push([x, x]); }
  const middle = doors.map(([from, to]) => (from + to) / 2);
  // near its head the glass of a door reaches the corners, where an arch has wall already
  const round = middle.filter((x) => at(x + 0.45, 2.62) !== 'glass' && at(x - 0.45, 2.62) !== 'glass');
  assert.equal(middle.length, 11, middle.join(' ')); assert.equal(round.length, 3, round.join(' ')); assert.ok(round.every((x) => Math.abs(x) < 4.5));
});
test('the axes of the windows are those of 1970 and 2026: three close together between two groups of four', () => {
  const kit = build(1970, 0), axes = (y: number, from: number, way: number) => { const seen: number[][] = []; for (let x = -20; x <= 20; x += 0.02) { const it = first(kit, new Vector3(x, y, from), new Vector3(0, 0, way)); if (it.matter !== 'glass') continue; const last = seen.at(-1); if (last && x - last[1] < 0.5) last[1] = x; else seen.push([x, x]); } return seen.map(([a, b]) => (a + b) / 2); };
  const near = (have: number[], want: number[]) => { assert.equal(have.length, want.length, have.join(' ')); have.forEach((x, i) => assert.ok(Math.abs(x - want[i]) < 0.2, have.join(' '))); };
  const wings = [7.4, 10.86, 14.33, 17.79], both = (middle: number[]) => [...wings.map((x) => -x).reverse(), ...middle, ...wings];
  near(axes(6.05, 8, -1), both([-2.86, 0, 2.86])); near(axes(6.05, -20, 1), both([-3.36, 0, 3.36]));
});
test('the chimneys of 1970 stand at the eaves over the platform, and none is left today', () => {
  const then = build(1970, 0), now = build(2026, 0);
  for (const [x, top] of [[-5.95, 12.1], [17.8, 11.6]]) { assert.ok(Math.abs(above(then, x, -0.45).y - top) < 0.05); assert.ok(above(now, x, -0.45).y < 9.3); }
});
test('till the wires a roof on cast posts covers the platform and runs on past the south end, which no lower house hides', () => {
  for (const year of [1934, 1940, 1960]) for (const detail of [0, 1, 2] as const) { const kit = build(year, detail);
    const roof = above(kit, 3, 2); assert.equal(roof.matter, 'lead'); assert.ok(Math.abs(roof.y - 4.78) < 0.1, `${year} ${detail} ${roof.y}`);
    assert.equal(above(kit, 40, -5).matter, 'lead');
    // between the doors of the end wall, looking along the platform under the roof
    const end = first(kit, new Vector3(30, 1.5, -4.2), new Vector3(-1, 0, 0)); assert.ok(Math.abs(30 - end.far - 20.15) < 0.15, `${30 - end.far}`);
  }
  const posts = build(1940, 0); assert.equal(first(posts, new Vector3(-19.65, 2, 8), new Vector3(0, 0, -1)).matter, 'iron');
});
test('by 1970 the platform has a flat canopy without posts, and none stands beyond the south end', () => {
  const kit = build(1970, 0), roof = above(kit, 3, 2); assert.ok(Math.abs(roof.y - 3.75) < 0.05); assert.equal(above(kit, 40, -5).matter, 'paving');
});
test('the house of 1864 is low, with a block of two floors in its middle and a lean-to on the platform', () => {
  for (const detail of [0, 1, 2] as const) { const kit = build(1873, detail);
    assert.ok(Math.abs(above(kit, 0, -6.6).y - 10.2) < 0.5); assert.ok(above(kit, 14, -5.9).y < 6.5); assert.ok(above(kit, -17, -4).y < 6.5);
    const roof = above(kit, 10, -1); assert.equal(roof.matter, 'tile'); assert.ok(roof.y > 3 && roof.y < 4.1);
    assert.equal(above(kit, 30, -12).matter, 'iron');
  }
  assert.equal(above(build(1934, 0), 30, -12.9).matter, 'paving');
});
