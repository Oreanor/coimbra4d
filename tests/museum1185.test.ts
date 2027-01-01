// The bishops' palace, now the museum (ticket 1185): what the elevation of 1971, the slides of 1952 and the laser survey of 2024 say of it.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { forumPlaces } from '../lib/town/monuments/modernPalace.ts';
import { COURT_STAIRS, COURT_WALLS, FOUNTAIN, WELL } from '../lib/town/monuments/palaceCourt.ts';
import { COURT, LOGGIA_X, UPPER } from '../lib/town/monuments/palaceLevels.ts';

const ALL: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')), byId = (id: string) => ALL.find((m) => m.id === id)!;
const drawn = (id: string, year: number, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(), m = byId(id); MONUMENTS[m.kind](kit, m, () => 0, detail, year); return kit.finish(); };
const points = (mesh: ReturnType<typeof drawn>, matter: string) => { const p = mesh.get(matter)?.getAttribute('position'); return Array.from({ length: p?.count ?? 0 }, (_, i) => [p!.getX(i), p!.getY(i), p!.getZ(i)]); };
const high = (mesh: ReturnType<typeof drawn>, matter: string) => Math.max(...points(mesh, matter).map((p) => p[1]));

test('the loggia stands where the laser survey has its roof, between the two blocks', () => {
  const m = byId('bishops-loggia'), p = forumPlaces().loggia;
  assert.deepEqual([m.at, m.size], [p.at, p.size]);
  assert.ok(Math.abs(LOGGIA_X[1] - 26.3) < 0.3 && Math.abs(LOGGIA_X[0] - 1.1) < 0.5);
});

test('balusters of stone on its lower walk until 1949, iron after', () => {
  const iron = (year: number) => points(drawn('bishops-loggia', year), 'iron').filter((p) => p[1] < UPPER - 1).length;
  assert.equal(iron(1934), 0); assert.ok(iron(1960) > 0);
});

test('the northern block is as high as the loggia, its twin windows are of the 1890s to 1971', () => {
  const eaves = (id: string, year: number) => high(drawn(id, year), 'glass');
  for (const [id, year] of [['bishops-palace-north', 1873], ['bishops-palace-north-1913', 1934], ['bishops-palace-north-1955', 1960]] as const) { const top = eaves(id, year); assert.ok(top > 7.4 && top < 8.3, `${year}: ${top}`); }
  const round = (year: number) => new Set(points(drawn('bishops-palace-north-1955', year), 'glass').filter((p) => p[2] > -0.5 && p[1] > 7.5).map((p) => p[1].toFixed(2))).size;
  assert.ok(round(1960) > 3); assert.ok(round(1980) <= 2);
});

test('the court lies a metre over the forum floor; beds and tiles came with the museum', () => {
  const paved = (year: number, id: string) => high(drawn(id, year), 'paving');
  assert.ok(Math.abs(paved(1777, 'bishops-palace') - COURT) < 0.02);
  for (const [id, year, has] of [['bishops-palace', 1873, false], ['bishops-palace', 1934, true], ['bishops-palace-1945', 1960, true], ['bishops-palace-1945', 2026, false]] as const)
    for (const matter of ['lawn', 'azulejo']) assert.equal(drawn(id, year).has(matter), has, `${matter} in ${year}`);
  assert.ok(drawn('bishops-palace-1945', 2026).has('water') && !drawn('bishops-palace', 1873).has('water'));
});
// A builder draws round its own middle: the palace's is at (22.3, -34.9) of the forum's frame and looks the other way.
const inCourt = (p: number[]) => [22.3 - p[0], p[1], -34.9 - p[2]];
test('two stairs under porches climb the court along its northern wall and to the loggia (slide of 1952, portugal-516 of 1935)', () => {
  for (const [id, year] of [['bishops-palace', 1873], ['bishops-palace', 1934], ['bishops-palace-1945', 1960], ['bishops-palace-1945', 2026]] as const) {
    const stone = points(drawn(id, year), 'stone').map(inCourt), tile = points(drawn(id, year), 'tile').map(inCourt);
    for (const s of Object.values(COURT_STAIRS)) {
      const on = stone.filter(([x, , z]) => { const d = (x - s.at[0]) * s.out, a = (z - s.at[1]) * s.out; return d > s.wide - 0.1 && d < s.wide + 0.1 && a > s.land && a < s.foot + 0.01; });
      assert.ok(new Set(on.map((p) => p[1].toFixed(2))).size >= s.treads, `${id} ${year}: treads`);
      const near = (p: number[]) => Math.hypot(p[0] - s.at[0], p[2] - s.at[1]) < 4;
      assert.ok(tile.some((p) => near(p) && Math.abs(p[1] - s.top) < 0.01), `${id} ${year}: the roof of the porch`);
    }
    // nothing of the old flight along the far wall
    assert.ok(!stone.some(([x, y, z]) => x > COURT_WALLS.north + 2.9 && x < 15 && y > COURT + 3.2 && y < UPPER - 0.4 && z > COURT_WALLS.far + 0.5 && z < COURT_WALLS.far + 2));
  }
});
test('the fountain keeps its place from 1913, the well with the iron arch goes with the works of the 1940s', () => {
  const at = (id: string, year: number, [x, z]: readonly [number, number], r: number, y = COURT + 0.5) => points(drawn(id, year), 'stoneOld').map(inCourt).some((p) => Math.hypot(p[0] - x, p[2] - z) < r && p[1] > y);
  for (const [id, year, fountain, well] of [['bishops-palace', 1873, false, false], ['bishops-palace', 1934, true, true], ['bishops-palace-1945', 1960, true, false], ['bishops-palace-1945', 2026, true, false]] as const) {
    assert.equal(at(id, year, FOUNTAIN, 1.6), fountain, `fountain ${year}`); assert.equal(at(id, year, WELL, 1), well, `well ${year}`);
  }
});
test('the plastered fronts have no strips of stone at their corners', () => {
  for (const id of ['bishops-palace-1945', 'bishops-palace-north-1955']) {
    const [w, d, h] = byId(id).size, p = drawn(id, 1960).get('stone')!.getAttribute('position'); let tall = 0;
    for (let i = 0; i < p.count; i += 3) { const ys = [0, 1, 2].map((k) => p.getY(i + k)), xs = [0, 1, 2].map((k) => p.getX(i + k)), zs = [0, 1, 2].map((k) => p.getZ(i + k)), span = (v: number[]) => Math.max(...v) - Math.min(...v); if (span(ys) > h * 0.5 && Math.hypot(span(xs), span(zs)) > 0.7 && Math.hypot(span(xs), span(zs)) < 0.9) tall++; }
    assert.equal(tall, 0, `${id}, ${w} by ${d} m: ${tall} triangles of a corner strip`);
  }
});
test('the tiles of the northern wall break past the window at z -14.2 and hang over the windows; the basin is low and lobed (gaps2-75, review 3)', () => {
  const north = (matter: string) => points(drawn('bishops-palace-1945', 1960), matter).map(inCourt).filter((p) => Math.abs(p[0] - COURT_WALLS.north) < 0.3);
  const tiles = north('azulejo'), ys = tiles.map((p) => p[1]), zs = [...new Set(tiles.map((p) => p[2].toFixed(2)))].map(Number).sort((a, b) => a - b);
  assert.ok(Math.abs(Math.min(...ys) - 7.5) < 0.01 && Math.abs(Math.max(...ys) - 9) < 0.01);
  for (const z of [-15.2, -14.85]) assert.ok(zs.some((q) => Math.abs(q - z) < 0.01), String(zs));
  assert.ok(Math.max(...north('glass').map((p) => p[1])) < 7.45);
  const bowl = (r0: number, r1: number) => points(drawn('bishops-palace-1945', 1960), 'stoneOld').map(inCourt).filter((p) => { const r = Math.hypot(p[0] - FOUNTAIN[0], p[2] - FOUNTAIN[1]); return r > r0 && r < r1; });
  const rim = bowl(1.45, 1.6); assert.ok(Math.abs(Math.max(...rim.map((p) => p[1])) - COURT - 0.82) < 0.02);
  const wide = rim.filter((p) => p[1] > COURT + 0.75).map((p) => Math.hypot(p[0] - FOUNTAIN[0], p[2] - FOUNTAIN[1])); assert.ok(Math.max(...wide) - Math.min(...wide) > 0.05);
});
