import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { readPlants } from '../lib/plantData.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { ageMap } from '../lib/town/ages.ts';
import type { House, P, Town } from '../lib/town/city.ts';
import { trueNormals } from './roofTop.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { isBastosPina } from '../lib/town/bastosPina.ts';
import { coutinhosParts } from '../lib/town/coutinhos.ts';
import { ilhaParts } from '../lib/town/ilhaRoofs.ts';
import { clearanceOf, Solids } from '../lib/town/solids.ts';
import { yardsOf } from '../lib/town/yards.ts';
import { courtCrowns, monumentCourts, withCourts } from '../scripts/town/courts.mjs';
import { area, inside, middle } from '../scripts/town/outlines.mjs';
import { eaveFaces } from './roofMesh.ts';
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
  const holes = [...t.houses.flatMap(h => h.courts?.rings ?? []), ...t.monuments.flatMap(monumentCourts)];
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
    // At Rua da Ilha a solid chimney occupies 53 cm square of the tile field.
    // The downstream lean-to is a separate roof below the courtyard landing.
    const parts = ilhaParts(h);
    const measured = coutinhosParts(h);
    // The two garden chimneys of Coutinhos 16–24 stand through two slopes, 1.21 and 1.32 m² of tiles.
    const stacks = (measured ?? []).flatMap(w => w.caps ?? []).reduce((s, c) => s + Math.abs(area(c.ring)), 0);
    if (measured) assert.ok(Math.abs(stacks - 2.53) < .001, String(stacks));
    const expected = Math.abs(area(h.outline!)) - rings.reduce((s, r) => s + area(r), 0)
      - (parts ? .53 ** 2 : 0) - stacks;
    for (const r of rings) assert.ok(area(r) > 0 && inside(h.outline!, ...middle(r)));
    // The palace draws its own roof: slopes up to 48 degrees, dormers, eaves
    // beyond the wall. bastosPina.test.ts looks down both of its light wells.
    if (isBastosPina(h, 2026)) {
      for (const detail of [0, 1, 2] as const) {
        const kit = new MeshKit();
        buildHouse(kit, h, 2026, detail);
        const mesh = kit.finish().get('tile')!;
        const pos = mesh.getAttribute('position'), normals = trueNormals(kit, 'tile');
        let projected = 0;
        for (let i = 0; i < pos.count; i += 3) {
          assert.ok(normals.getY(i) > .66, 'no folded or near-vertical facets on the palace');
          assert.ok(pos.getY(i) > h.courts!.high + 0.89, 'the palace roof clears its courts');
          const triangle: P[] = [0, 1, 2].map(k => [pos.getX(i+k), pos.getZ(i+k)]);
          assert.ok(!rings.some(r => inside(r, ...middle(triangle))), 'the palace roof leaves its courts open');
          projected += Math.abs(area(triangle));
        }
        assert.ok(projected > expected && projected < Math.abs(area(h.outline!)) + 45, String(projected));
      }
      continue;
    }
    // The garden wing of the hotel (planchard589.ts) and nº 539 (camilo651.ts) have measured roofs of their own: only the eaves, half a metre, reach over a court.
    if (h.seed === 1364397668 || h.seed === 173007327) {
      for (const detail of [0, 1, 2] as const) {
        const kit = new MeshKit(); buildHouse(kit, h, 2026, detail); let tiles = 0;
        for (const [name, g] of kit.finish()) if (/^tile/.test(name)) for (let i = 0, pos = g.getAttribute('position'); i < pos.count; i += 3) {
          const [x, z] = middle([0, 1, 2].map(k => [pos.getX(i+k), pos.getZ(i+k)])); tiles++;
          for (const r of rings) if (inside(r, x, z)) assert.ok(Math.min(...r.map((p, k) => { const q = r[(k+1) % r.length], u = q[0]-p[0], v = q[1]-p[1], t = Math.max(0, Math.min(1, ((x-p[0])*u + (z-p[1])*v) / (u*u + v*v))); return Math.hypot(x-p[0]-t*u, z-p[1]-t*v); })) < .6, `roof over a court of ${h.seed}`);
        }
        assert.ok(tiles > 0, String(h.seed));
      }
      continue;
    }
    for (const detail of [0, 1, 2] as const) {
      const kit = new MeshKit(), matter = roof === 'flat' ? 'gravel' : 'tile', atEaves = eaveFaces(h, detail, matter);
      buildHouse(kit, h, 2026, detail);
      const mesh = kit.finish().get(matter)!;
      const pos = mesh.getAttribute('position'), normals = trueNormals(kit, matter);
      let projected = 0;
      const surfaces = new Map<number, number>();
      for (let i = 0; i < pos.count; i += 3) {
        if (atEaves([0, 1, 2].map(k => [pos.getX(i+k), pos.getY(i+k), pos.getZ(i+k)]))) continue;
        const triangle: P[] = [0, 1, 2].map(k => [pos.getX(i+k), pos.getZ(i+k)]);
        const [x, z] = middle(triangle);
        const wing = parts?.find(w => inside(w.ring,x,z));
        if (parts) assert.ok(wing, 'each tile belongs to a surveyed volume');
        if (wing && wing === parts?.[4]) {
          assert.ok(triangle.every(([x,z]) => x < -170 && z >= 143 - .01));
          assert.ok(pos.getY(i) >= 72.7 && pos.getY(i) < 74);
        } else assert.ok(pos.getY(i) > h.courts!.high + 0.89, 'uphill courtyard clears its eaves');
        if (wing) {
          // Also constrain the measured steeper hips to the fitted plane,
          // instead of applying the procedural roof's nominal pitch.
          assert.ok(normals.getY(i) > .897 && wing.planes?.some(([u,v,y]) =>
            triangle.every(([x,z],k) => Math.abs(pos.getY(i+k) - y -
              u*(x-wing.ring[0][0]) - v*(z-wing.ring[0][1])) < .001)));
        } else if (measured) {
          // A surveyed hip has a specific plane and pitch. Check all three
          // coordinates of its normal as well as every vertex of the slope.
          const owners = measured.filter(part => inside(part.ring,x,z));
          assert.equal(owners.length, 1, 'one measured wing per facet');
          const { ring, planes } = owners[0];
          assert.ok(planes?.some(([u,v,y]) => {
            const length = Math.hypot(u, 1, v);
            return triangle.every(([x,z],k) =>
              Math.abs(pos.getY(i+k) - y - u*(x-ring[0][0]) - v*(z-ring[0][1])) < .001 &&
              Math.abs(normals.getX(i+k) + u/length) < .0001 &&
              Math.abs(normals.getY(i+k) - 1/length) < .0001 &&
              Math.abs(normals.getZ(i+k) + v/length) < .0001);
          }), 'facet must match the measured plane and point upwards');
          const normal = Number(normals.getY(i).toFixed(4));
          surfaces.set(normal, (surfaces.get(normal) ?? 0) + Math.abs(area(triangle)));
        } else assert.ok(normals.getY(i) >= (roof === 'flat' ? 0.999 : 0.92), 'no folded or near-vertical roof facets');
        assert.ok(!rings.some(r => inside(r, x, z)), `roof over a court of ${h.seed}`);
        projected += Math.abs(area(triangle));
      }
      // Independent areas by pitch keep even the steepest surveyed return
      // at Coutinhos 16–24 from being lost or flattened at a distance.
      if (measured) {
        assert.equal(h.seed, 1584936231);
        assert.equal(surfaces.size, 11);
        for (const [ny, expectedArea] of [
          [.7761,94.82], [.8562,74.645-1.32], [.9187,26.251], [.922,5.235], [.9317,44.95],
          [.9348,20.31], [.9379,45.788], [.9409,13.031], [.9502,204.323],
          [.9582,195.563-1.21], [.9806,4.924],
        ]) assert.ok(Math.abs(surfaces.get(ny)! - expectedArea) < .01, 'roof slope ' + ny);
      }
      assert.ok(Math.abs(projected - expected) < 0.1, `${h.seed} at ${detail}: roof ${projected}, expected ${expected}`);
    }
  }
});
