import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { buildHouse } from '../lib/town/houses.ts';
import { slopesOf } from './roofTop.ts';
import { MeshKit, v3 } from '../src/world3d/landmarks/meshKit.ts';
import { alongSides, drawRoofCaps, joined, roofSeams, type Seam } from '../lib/town/roofCaps.ts';
import { coverSurface } from '../lib/town/courts.ts';
import type { House, P } from '../lib/town/city.ts';

const outline: P[] = [[0, 0], [10, 0], [10, 6], [0, 6]];
const gable = (rise: number) => [
  [v3(0, 0, 0), v3(10, 0, 0), v3(10, rise, 3), v3(0, rise, 3)],
  [v3(0, rise, 3), v3(10, rise, 3), v3(10, 0, 6), v3(0, 0, 6)],
];
const never = () => false;

test('a ridge gets one row, whichever way round the slopes are given', () => {
  for (const faces of [gable(1.5), gable(1.5).map((f) => [...f].reverse())]) {
    const seams = roofSeams(faces, never);
    assert.deepEqual(seams.map((s) => [s.kind, s.from.distanceTo(s.to)]), [['ridge', 10]]);
    assert.ok(seams[0].a.y < 0 && seams[0].b.y < 0 && seams[0].a.z * seams[0].b.z < 0);
  }
});

test('a valley and the cut between two parts of one slope stay open', () => {
  assert.deepEqual(roofSeams(gable(-1.5), never), []);
  const y = (z: number) => z * 0.4, part = (a: number, b: number) => [v3(a, y(0), 0), v3(b, y(0), 0), v3(b, y(3), 3), v3(a, y(3), 3)];
  assert.deepEqual(roofSeams([part(0, 5), part(5, 10)], never), []);
});

test('only the open gable gets rows along its edges, level eaves none', () => {
  const seams = roofSeams(gable(1.5), alongSides(outline, [true, true, true, false])).filter((s) => s.kind === 'verge');
  assert.equal(seams.length, 2);
  assert.ok(seams.every((s) => s.from.x === 10 && s.to.x === 10 && s.b.x > 0.9));
});

test('a row lies over its seam, closed at the ends, for 14 triangles', () => {
  const kit = new MeshKit(), seams = roofSeams(gable(1.5), never);
  drawRoofCaps(kit, seams);
  const at = kit.finish().get('capTile')!.getAttribute('position');
  assert.equal(at.count / 3, 14);
  const heights = Array.from({ length: at.count }, (_, i) => at.getY(i)), wide = Array.from({ length: at.count }, (_, i) => Math.abs(at.getZ(i) - 3));
  assert.ok(Math.max(...heights) > 1.55 && Math.max(...heights) < 1.62);
  assert.ok(Math.min(...heights) > 1.4 && Math.max(...wide) < 0.17);
});

test('a row on an edge covers the top of the wall under it', () => {
  const kit = new MeshKit(), seams = roofSeams(gable(1.5), alongSides(outline, [false, true, false, false])).filter((s) => s.kind === 'verge');
  drawRoofCaps(kit, seams);
  const at = kit.finish().get('capTile')!.getAttribute('position'), out: number[] = [];
  for (let i = 0; i < at.count; i++) if (at.getX(i) > 9.999) out.push( /* over the face of the wall and beyond it */ at.getY(i) - Math.min(at.getZ(i), 6 - at.getZ(i)) * 0.5);
  assert.ok(Math.max(...out) > 0.03 && Math.min(...out) < -0.09);
});

test('a roof round a court has rows on its ridges and hips, joined out of its small faces', () => {
  const ring: [number, number][] = [[0, 0], [0, 20], [24, 20], [24, 0]], hole: [number, number][] = [[9, 8], [15, 8], [15, 12], [9, 12]];
  const caps = (on: boolean) => {
    const kit = new MeshKit(); coverSurface(kit, ring, [hole], 10, true, undefined, on);
    let count = 0; for (const [m, g] of kit.finish()) if (/^cap/.test(m)) count += g.getAttribute('position').count / 3;
    return count;
  };
  assert.equal(caps(false), 0);
  const count = caps(true);
  // four hips, four valleys and a ring of ridges: a few long rows, not one a face
  assert.ok(count > 60 && count < 400, `${count} triangles`);
});

test('stretches on one line are joined and a turn keeps two rows', () => {
  const seam = (a: number[], b: number[]): Seam => ({ kind: 'ridge', from: v3(a[0], a[1], a[2]), to: v3(b[0], b[1], b[2]), up: v3(0, 1, 0), a: v3(0, 0, 1), b: v3(0, 0, -1) });
  const out = joined([seam([0, 5, 0], [2, 5, 0]), seam([4, 5, 0], [2, 5, 0]), seam([4, 5, 0], [7, 5, 0]), seam([7, 5, 0], [7, 5, 3])]);
  assert.deepEqual(out.map((s) => +s.from.distanceTo(s.to).toFixed(3)).sort(), [3, 7]);
});

test('the length of its normals tells the direction of a row, the same up and down, and survives the corners of a map', () => {
  const wayOf = (x: number, z: number) => {
    const kit = new MeshKit(), up = v3(0, 1, 0), a = v3(-z, 0, x).normalize();
    drawRoofCaps(kit, [{ kind: 'ridge', from: v3(0, 0, 0), to: v3(x * 5, 2, z * 5), up, a, b: a.clone().negate() }]);
    const [[name, g]] = [...kit.finish()], n = g.getAttribute('normal'), ways = new Set<number>();
    assert.equal(name, 'capTile');
    for (let i = 0; i < 24; i++) { // the round of it, without its ends; a corner keeps a normal in steps of 1/127, and the material reads it so
      const d = [n.getX(i), n.getY(i), n.getZ(i)].reduce((sum, c) => sum + (Math.round(c * 127) / 127) ** 2, 0), way = (1 - d) * 10;
      assert.ok(Math.abs(way - Math.round(way)) < 0.25, `${d}`); ways.add(Math.round(way) + 0);
    }
    return [...ways];
  };
  for (let way = 0; way < 6; way++) for (const sign of [1, -1]) assert.deepEqual(wayOf(sign * Math.cos(way * Math.PI / 6), sign * Math.sin(way * Math.PI / 6)), [way]);
  assert.deepEqual(wayOf(1, 2), [2]);
  assert.deepEqual(wayOf(1, -0.02), [0]);
});

test('on real houses the rows stand over the slopes, and never by more than 15 cm', () => {
  const town: House[] = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()).houses;
  let capped = 0;
  for (let i = 0; i < town.length; i += 97) {
    const kit = new MeshKit(); buildHouse(kit, town[i], 2026, 0);
    if ([...kit.parts.keys()].some((name) => name.startsWith('cap'))) capped++;
    slopesOf(kit);
  }
  assert.ok(capped > 60, `${capped} houses with rows`);
});

for (const [id, year] of [['aeminium', 100], ['y650', 650], ['qulumriya', 1000], ['kingdom', 1185], ['y1500', 1500], ['y1777', 1777]] as const) test(`the roofs of ${year} have their joints covered as well`, () => {
  const town: House[] = JSON.parse(gunzipSync(readFileSync(new URL(`../public/${id}/town.json.gz`, import.meta.url))).toString()).houses;
  let capped = 0, tiled = 0;
  for (let i = 0; i < town.length; i += Math.ceil(town.length / 60)) {
    const kit = new MeshKit(); buildHouse(kit, town[i], year, 0);
    const names = [...kit.parts.keys()], row = names.some((name) => name.startsWith('cap'));
    if (names.some((name) => /^tile/.test(name))) tiled++;
    if (row) { capped++; assert.ok(names.some((name) => /^tile/.test(name)), `${town[i].seed}: a row with no tiles under it`); slopesOf(kit); }
  }
  // (the roofs about a court of 1000 fall inwards and meet in valleys)
  assert.ok(capped > tiled * (year === 1000 ? 0.5 : 0.9), `${capped} of ${tiled}`);
});

test('the normals of a row tell the place across it and stay the same along it', () => {
  const kit = new MeshKit(), seams = roofSeams(gable(1.5), never);
  drawRoofCaps(kit, seams, 'tileOld');
  const [[name, g]] = [...kit.finish()], at = g.getAttribute('position'), n = g.getAttribute('normal');
  assert.equal(name, 'capTileOld');
  let seen = 0;
  for (let i = 0; i < at.count; i++) {
    if (Math.abs(n.getX(i)) > 0.5) continue; // its ends
    seen++;
    // the crown, the haunches and the edges of a half round
    const off = at.getZ(i) - 3, want = Math.abs(off) < 0.01 ? 0 : Math.abs(off) < 0.11 ? 0.576 : 0.9;
    assert.ok(Math.abs(n.getX(i)) < 1e-6 && Math.abs(n.getZ(i) - Math.sign(off) * want) < 1e-5, `${off}: ${n.getZ(i)}`);
  }
  assert.equal(seen, 24);
});
