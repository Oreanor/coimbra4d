import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundFrom, type Detail } from '../lib/town/build.ts';
import type { Ground, Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { landOf1949, outside } from '../lib/town/monuments/stadium1949.ts';
import { PALETTE } from '../lib/town/palette.ts';

// The stadium of 1949 in Calhabé as it was about 1960: sites/coimbra-timeline/dossiers/year-1960/stadium.md.
const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[];
const by = (id: string) => all.find((m) => m.id === id)!, field = by('city-stadium-1949'), gate = by('city-stadium-gate-1949');
/** The slope of before: 49 m at the entrance, 41 m behind the south bank. */
const before: Ground = (_x, z) => 49.4 - (z - 475) * 0.031, land: Ground = (x, z) => landOf1949(x, z, before(x, z));
/** What is drawn, on the map: for each stuff its corners [x, y, z]. */
function drawn(it: Monument, detail: Detail) {
  const kit = new MeshKit(), parts = new Map<string, [number, number, number][]>(); let n = 0;
  MONUMENTS[it.kind](kit, it, groundFrom(it.at, it.turn, it.floor!, land), detail, 1960);
  for (const [name, a] of kit.parts) {
    assert.ok(PALETTE[name], `${name} is not in the palette`); n += a.length / 18; const list: [number, number, number][] = [];
    for (let i = 0; i < a.length; i += 6) { assert.ok(Number.isFinite(a[i] + a[i + 1] + a[i + 2]), `${it.id}: a corner is not a number`); list.push([it.at[0] - a[i], a[i + 1] + it.floor!, it.at[1] - a[i + 2]]); }
    parts.set(name, list);
  }
  return { parts, n };
}
const on = (year: number) => all.filter((m) => m.site === 'city-stadium' && (m.from ?? 0) <= year && year <= (m.to ?? 9999)).map((m) => m.id);

test('1960 has the old stadium, 2026 the new one, 1934 none', () => {
  assert.deepEqual(on(1960), ['city-stadium-1949', 'city-stadium-gate-1949']); assert.deepEqual(on(1934), []);
  assert.equal(field.to! + 1, by('city-stadium').from); assert.equal(gate.to, field.to);
  assert.ok(on(2026).includes('city-stadium') && !on(2026).some((id) => id.endsWith('1949')));
  assert.equal(by('university-stadium-1960').to! + 1, by('university-stadium').from); assert.deepEqual(by('university-stadium-1960').at, by('university-stadium').at);
});
test('the field is level and the land runs out to what was there before', () => {
  assert.equal(land(1528, 650), 42.1); assert.equal(land(1570, 640), 42.1);
  assert.ok(Math.abs(outside(1575.7, 640)) < 0.01 && Math.abs(outside(1528, 592.3 - 28.4)) < 0.01);
  assert.equal(land(1528, 480), before(1528, 480)); assert.equal(land(1620, 650), before(1620, 650));
});
test('pitch, stands and roof keep the measures of the air photographs at every distance', () => {
  for (const detail of [0, 1, 2] as const) {
    const { parts, n } = drawn(field, detail), grass = parts.get('leaf')!, tiers = parts.get('concrete')!, top = Math.max(...[...parts.values()].flat().map((p) => p[1]));
    const wide = Math.max(...grass.map((p) => p[0])) - Math.min(...grass.map((p) => p[0])), long = Math.max(...grass.map((p) => p[2])) - Math.min(...grass.map((p) => p[2]));
    assert.ok(Math.abs(wide - 72.2) < 0.5 && Math.abs(long - 116.7) < 0.5, `${detail}: pitch ${wide} by ${long}`);
    assert.ok(Math.abs(top - 57.7) < 0.2, `${detail}: the roof's edge at ${top}`);
    const east = tiers.filter((p) => p[0] > 1577 && p[2] > 592 && p[2] < 698), west = tiers.filter((p) => p[0] < 1479 && p[2] >= 594 && p[2] <= 700);
    assert.ok(Math.abs(Math.max(...east.map((p) => p[1])) - 47.3) < 0.5, 'head of the east stand'); assert.ok(Math.abs(Math.max(...west.map((p) => p[1])) - 49.6) < 0.5, 'head of the west stand');
    assert.ok(n < [11000, 3200, 1000][detail], `${detail}: ${n} triangles`);
  }
});
test('towards the south there is a bank of earth with a gap in it, no seats', () => {
  const { parts } = drawn(field, 0), south = (name: string) => parts.get(name)!.filter((p) => p[2] > 735);
  assert.ok(south('lawn').some((p) => p[1] > 46)); assert.ok(!south('concrete').some((p) => p[1] > 43.2), 'rows of seats on the south curve');
  assert.ok(!south('lawn').some((p) => p[0] > 1526 && p[0] < 1538 && p[1] > 43.5), 'the gap is shut');
});
test('the pool lies level within its wall, over the land', () => {
  for (const detail of [0, 1, 2] as const) {
    const { parts, n } = drawn(gate, detail), water = parts.get('water')!, xs = water.map((p) => p[0]), zs = water.map((p) => p[2]);
    assert.ok(Math.abs(Math.max(...xs) - Math.min(...xs) - 33.6) < 0.1 && Math.abs(Math.max(...zs) - Math.min(...zs) - 17.8) < 0.1);
    assert.equal(new Set(water.map((p) => p[1].toFixed(3))).size, 1); for (const p of water) assert.ok(p[1] > land(p[0], p[2]) + 0.04, 'the land comes up through the water');
    assert.ok(n < [3200, 1300, 420][detail], `${detail}: ${n} triangles`);
  }
});
test('nothing of it reaches over the roads round about', () => {
  for (const it of [field, gate]) for (const list of drawn(it, 0).parts.values()) for (const [x, , z] of list) assert.ok(x > 1436 && x < 1622.5 && z > 473 && z < 759, `${it.id} at ${x}, ${z}`);
});
