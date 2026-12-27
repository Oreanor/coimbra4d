import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { readPlants } from '../lib/plantData.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { ageMap } from '../lib/town/ages.ts';
import type { House, P, Town } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { clearanceOf, Solids } from '../lib/town/solids.ts';
import { yardsOf } from '../lib/town/yards.ts';
import { courtCrowns, withCourts } from '../scripts/town/courts.mjs';
import { area, inside, middle } from '../scripts/town/outlines.mjs';
import { groundOf, toLngLat } from '../scripts/town/ground.mjs';
import { agreed, cover, enclosed } from '../scripts/town/trace/yard-cover.mjs';

const building = (x: number, z: number, w: number, d: number): House => ({
  at: [x + w / 2, z], turn: 0, w, d, floor: 20, foot: 20, floors: 2, seed: 1,
  outline: [[x + w, z], [x, z], [x, z + d], [x + w, z + d]]
});
const townOf = (houses: House[], year = 2026): Town => ({ year, houses, streets: [], walls: [], monuments: [] });
const cellAt = (chart: ReturnType<typeof yardsOf>, x: number, z: number) => {
  const i = Math.floor((x - chart.x0) / chart.cell), j = Math.floor((z - chart.z0) / chart.cell);
  return chart.data.slice((j * chart.wide + i) * 4, (j * chart.wide + i + 1) * 4);
};

test('a courtyard has ground, clearance and sky even when surrounded by a single house', () => {
  const h = building(-15, -12, 30, 24);
  h.courts = { rings: [[[-6,-6],[6,-6],[6,6],[-6,6]]], roof: 'tile', ground: 'green', high: 20 };
  const town = townOf([h]), solids = new Solids(town), ground = () => 20;
  const centre = toLngLat([0, 0]) as [number, number];
  assert.equal(solids.met(0, 0, 21), undefined);
  assert.equal(solids.met(7, 0, 21), h);
  assert.equal(solids.top(centre, ground), null);
  assert.equal(solids.blocked(centre, 21, ground), false);
  assert.equal(solids.blocked(toLngLat([5.8, 0]) as [number, number], 21, ground), true);
  assert.ok(clearanceOf([town], centre) > 5.9);
  const map = ageMap(town, 60, 1, [0, 0]);
  assert.equal(map[30*60+30], 0);
  assert.ok(map[30*60+40]);
  const y = yardsOf(town);
  assert.ok(cellAt(y, 0, 0)[0] < 60 && cellAt(y, 0, 0)[2] > 200);
  assert.equal(cellAt(y, 9, 0)[2], 128);
});

test('a gap needs enclosing walls and two agreeing images, isolated pixels and shadow are unknown', () => {
  const row = [building(-14,-14,28,5), building(-14,9,28,5)];
  assert.equal(enclosed(row, 32).length, 0);
  const yards = enclosed([...row, building(-14,-9,5,18), building(9,-9,5,18)], 32);
  assert.ok(yards.some((p: Int32Array) => p.includes(32*64+32)));
  assert.equal(cover(50,72,48), 1);
  assert.equal(cover(141,136,135), -1);
  assert.equal(cover(20,35,23), 0);
  assert.equal(cover(137,83,60), 0);
  const a = new Int8Array(25).fill(1), b = a.slice(), older = new Int8Array(25);
  assert.equal(agreed([[12]], a, b, 5, older)[12], 1);
  older[12] = -1;
  assert.equal(agreed([[12]], a, b, 5, older)[12], 0);
  older[12] = 0;
  b[12] = -1;
  assert.equal(agreed([[12]], a, b, 5, older)[12], 0);
  b.fill(0); b[12] = 1;
  assert.equal(agreed([[12]], a, b, 5, older)[12], 0);
});

test('observed cover respects roads, buildings and time', () => {
  const t = townOf([building(-10, -5, 6, 10), building(4, -5, 6, 10)]);
  t.streets.push({ id: 'lane', kind: 'lane', width: 3, line: [[-3, 0], [3, 0]], from: 1900, trust: 'guess', source: 'test' });
  const base = yardsOf(t);
  t.yardCover = [[-10, 0, 20], [-10, 4, 20]];
  const y = yardsOf(t);
  assert.deepEqual(cellAt(y, 0, 0), cellAt(base, 0, 0));
  assert.deepEqual(cellAt(y, 6, 4), cellAt(base, 6, 4));
  assert.ok(cellAt(y, 0, 4)[0] < 50);
  assert.ok(cellAt(base, 0, 4)[0] > cellAt(y, 0, 4)[0]);
  t.year = 1934;
  assert.deepEqual(yardsOf(t), yardsOf({ ...t, yardCover: undefined }));
  assert.equal(withCourts(townOf(t.houses, 1934), () => 20).yardCover, undefined);
});

const pub = process.env.PUB ?? fileURLToPath(new URL('../public/', import.meta.url));
const today = (file: string) => gunzipSync(readFileSync(`${pub}/today/${file}`));

test('the baked courtyards agree with the survey and keep the marked trees inside them', async () => {
  const t: Town = JSON.parse(today('town.json.gz').toString());
  const land = await groundOf(`${pub}/today/dem/14`);
  const expected: Town = withCourts(townOf(t.houses.map(h => ({ ...h, courts: undefined }))), land);
  assert.deepEqual(t.yardCover, expected.yardCover);
  assert.deepEqual(t.houses.map(h => h.courts), expected.houses.map(h => h.courts));
  const plants = readPlants(today('plants.bin.gz')), crowns = courtCrowns(t);
  const holes = t.houses.flatMap(h => h.courts?.rings ?? []);
  assert.ok(crowns.length >= 7 * 3);
  for (let j = 0; j < crowns.length; j += 3) {
    const x = crowns[j] / 10, z = crowns[j + 1] / 10;
    assert.ok(holes.some(r => inside(r, x, z)));
    let matches = 0;
    for (let k = 0; k < plants.count; k++) {
      if (Math.hypot(plants.x[k] - x, plants.y[k] - z) < 0.12) matches++;
    }
    assert.equal(matches, 1, `one stem near ${x},${z}`);
  }
});

test('the mapped inner rings are cut out of every level of roof detail', () => {
  const t: Town = JSON.parse(today('town.json.gz').toString());
  const houses = t.houses.filter(h => h.courts);
  assert.ok(houses.length >= 16);
  assert.ok(houses.flatMap(h => h.courts!.rings).length >= 19);
  for (const h of houses) {
    const { rings, roof } = h.courts!;
    const expected = Math.abs(area(h.outline!)) - rings.reduce((s, r) => s + area(r), 0);
    for (const r of rings) assert.ok(area(r) > 0 && inside(h.outline!, ...middle(r)));
    for (const detail of [0, 1, 2] as const) {
      const kit = new MeshKit();
      buildHouse(kit, h, 2026, detail);
      const mesh = kit.finish().get(roof === 'flat' ? 'gravel' : 'tile')!;
      const pos = mesh.getAttribute('position'), normals = mesh.getAttribute('normal');
      let projected = 0;
      for (let i = 0; i < pos.count; i += 3) {
        const triangle: P[] = [0, 1, 2].map(k => [pos.getX(i+k), pos.getZ(i+k)]);
        const [x, z] = middle(triangle);
        assert.ok(pos.getY(i) > h.courts!.high + 0.89, 'uphill courtyard clears its eaves');
        assert.ok(normals.getY(i) >= (roof === 'flat' ? 0.999 : 0.92), 'no folded or near-vertical roof facets');
        assert.ok(!rings.some(r => inside(r, x, z)), `roof over a court of ${h.seed}`);
        projected += Math.abs(area(triangle));
      }
      assert.ok(Math.abs(projected - expected) < 0.1, `${h.seed} at ${detail}: roof ${projected}, expected ${expected}`);
    }
  }
});
