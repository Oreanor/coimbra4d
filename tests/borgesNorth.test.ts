import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { borgesNorth, borgesNorthPlot, borgesNorthSeeds, borgesSouth1934Plot, YARD, STEPS } from '../lib/town/borgesNorth.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../lib/town/houses.ts';
import type { City, House, P } from '../lib/town/city.ts';
import { frontFirst, outlineSeed, setHouses } from '../scripts/town/plots.mjs';
import { seenOutlines, todayOutlines } from '../scripts/town/seen.mjs';
import { readCity } from '../scripts/town/bake.mjs';
import { joined } from '../scripts/town/ends.mjs';
import { cityIn } from '../lib/town/city.ts';
import { middle } from '../scripts/town/outlines.mjs';
import { isSame, sameFront, asSurveyed } from '../scripts/town/sameFronts.mjs';
import { gunzipSync } from 'node:zlib';
import { BIG, BIG_WINDOWS, STACKS } from '../lib/town/museumSlope.ts';
import { openings } from '../lib/town/houses.ts';

// Rua Borges Carneiro under the museum in 1934 and 1960 (ticket 1314): dossiers/year-1960/museum-slope.md
const read = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const gone = (read('gone-houses') as { id: string; from: number; to: number; floors: number; outline: P[] }[]).filter(g => g.id.startsWith('borges-north-'));
const ring = (g: { outline: P[] }) => frontFirst(g.outline) as unknown as [P, P, ...P[]];
const seedOf = (g: { outline: P[] }) => outlineSeed(middle(ring(g) as unknown as [number, number][]) as [number, number]);
const house = (seed: number, floor: number): House => {
  const outline = ring(gone.find(g => seedOf(g) === seed)!), [a, b] = outline;
  return { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], turn: 0, w: Math.hypot(b[0] - a[0], b[1] - a[1]), d: 7, floor, foot: floor - 1, floors: 3, seed, kind: 'house', outline } as House;
};

test('the north side stands until the new wing of the museum, and the wing is not there before', () => {
  assert.equal(gone.length, 9);
  for (const g of gone) assert.ok(g.from <= 1873 && g.to > 1978 && g.to <= 2012, g.id);
  const wing = (read('later-houses').later as unknown[][]).find(r => r[1] === 1932698669);
  assert.ok(wing && (wing[2] as number) > 1978 && wing[5] === 0);
  for (const seed of borgesNorthSeeds) assert.ok(gone.some(g => seedOf(g) === seed), String(seed));
});

test('roofs stand as high as on the negative of 1940, at every distance', () => {
  for (const [seed, floor, ridge] of [[YARD, 78.8, 89.5], [STEPS, 73.2, 85.7]] as const) for (const year of [1934, 1960]) {
    const h = borgesNorthPlot(house(seed, floor), year);
    assert.ok(Math.abs(h.front!.profile!.ridge - ridge) < .5, `${seed} ${h.front!.profile!.ridge}`);
    for (const detail of [0, 1, 2] as const) { const k = new MeshKit(); buildHouse(k, h, year, detail, () => floor - .3); assert.ok(k.finish().size > (detail ? 0 : 3), `${seed} ${detail}`); }
  }
});

test('where the street lies high a low storey gives way and the roof stays', () => {
  const low = borgesNorthPlot(house(STEPS, 73.2), 1960), high = borgesNorthPlot(house(STEPS, 75), 1960);
  assert.equal(low.floors, 4); assert.equal(high.floors, 3);
  assert.deepEqual(low.front!.profile, high.front!.profile);
});

test('the houses that stand today have in 1934 the heights the negative gives, and others stay as they are', () => {
  const plain = { ...house(YARD, 78), seed: 1525291817 };
  for (const year of [1934, 1960, 2026]) assert.equal(borgesSouth1934Plot(plain, year), plain); // (the whole survey of today in both years: data/same-fronts.json)
  for (const seed of [1525291817, 378681492, 1548500741, 1235434610, 2013709813, 1119010070]) assert.ok(isSame(seed, 1934) && isSame(seed, 1960), String(seed));
  for (const year of [1934, 1960]) assert.deepEqual(borgesSouth1934Plot({ ...plain, seed: 302491255 }, year).tops, [88, 89.8]); // (a storey lower than today)
  for (const year of [1934, 1960]) assert.deepEqual(borgesSouth1934Plot({ ...plain, seed: 2019154875 }, year).tops, [86.2, 91.5]); // (before the works of 2006)
  const other = { ...plain, seed: 1 }, look = {} as never;
  assert.equal(borgesSouth1934Plot(other, 1934), other);
  assert.equal(borgesNorthPlot(other, 1960), other);
  assert.equal(borgesNorth(other, look, 1960), look);
  assert.equal(borgesNorthPlot(house(YARD, 78), 2026).front, undefined);
});

// The chimneys south of the street (first review of no 1314): where two photographs, or one and a wall, put them
const today = (JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as { houses: House[] }).houses;
const then = (seed: number, year: number): House => { const n = today.find((h) => h.seed === seed)!; return isSame(seed, year) ? { ...n, lidar: undefined, ...asSurveyed(seed, year), front: sameFront(seed, year, n.front) } as House : { ...n, lidar: undefined, front: undefined }; };
test('the stacks of 1940 stand in their places in 1934 and 1960 and not today', () => {
  for (const seed of Object.keys(STACKS).map(Number)) for (const s of STACKS[seed]) for (const year of [1934, 1960, 2026]) {
    const k = new MeshKit(), h = year === 2026 ? today.find((q) => q.seed === seed)! : then(seed, year); buildHouse(k, h, year, 0, () => h.floor - .3);
    let n = 0; for (const [, g] of k.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) if (Math.hypot(p.getX(i) - s.at[0], p.getZ(i) - s.at[1]) < s.half + .2 && Math.abs(p.getY(i) - s.to) < .02) n++; g.dispose(); }
    assert.equal(n > 0, year !== 2026, `${seed} ${s.at} ${year}: ${n}`);
  }
});
test('the big roof has four broad windows to the south and two in its wing, and a blind gable', () => {
  for (const year of [1934, 1960]) {
    const h = then(BIG, year), walls = openings(new MeshKit(), h, year), top = (k: number) => walls.find((w) => w.k === k)!.floors.at(-1)!;
    assert.equal(top(0).length, 4); assert.equal(top(1).length, 2); assert.equal(top(7).length, 0);
    const k = new MeshKit(); buildHouse(k, h, year, 0, () => h.floor - .3); const dark = [...k.finish()].find(([n]) => n === 'dark')?.[1].getAttribute('position'); let vents = 0; for (let i = 0; dark && i < dark.count; i++) if (dark.getY(i) > 89 && dark.getY(i) < 89.6 && dark.getX(i) < -40) vents++; assert.ok(vents >= 6, `${vents}`);
    for (const [i, o] of top(0).entries()) assert.ok(Math.abs(o.u + 13.65 / 2 - BIG_WINDOWS[0][i][0]) < .05 && o.y1 - o.y0 > 1.7, `${year} ${o.u} ${o.y0} ${o.y1}`);
  }
});

test('A house drawn by the survey of today keeps the plot of that survey in 1934 and 1960', () => {
  // Nos 5249 and 7651: the survey divides their plots otherwise than the map, and the build of both years dropped it (ticket 1314)
  const city = readCity() as City, slope = (x: number) => 78 + x / 100, today = [...todayOutlines()].filter((o) => o && [1548500741, 1235434610].includes(outlineSeed(o.m))), old = seenOutlines().filter((o) => o && [1548500741, 1235434610].includes(outlineSeed(o.m)));
  const bare = (year: number) => { const all = cityIn(city, year); return { ...all, streets: joined(all.streets, year).filter((s: { line: P[] }) => s.line.some(([x, z]) => Math.hypot(x + 20, z - 25) < 90)), monuments: [], walls: [] }; }, now = setHouses(bare(2026), 2026, slope, today) as House[];
  const both = (L: House[]) => { const own = L.filter((h) => old.some((o) => outlineSeed(o.m) === h.seed)); assert.equal(own.length, 2); return own; };
  both(now);
  for (const year of [1934, 1960]) for (const h of both(setHouses(bare(year), year, slope, old, null, { year: 2026, streets: [], houses: now }) as House[])) {
    const same = now.find((n) => n.seed === h.seed)!; assert.equal(h.drawnAs, 2026, `${h.seed} in ${year}`); assert.ok(h.front); assert.deepEqual(h.outline, same.outline);
  }
});
