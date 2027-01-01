import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { P, Wall } from '../lib/town/city.ts';
import { FORUM } from '../lib/coimbra.ts';
import { CITY_PARK_KINDS } from '../lib/town/monuments/cityPark.ts';
import { buildWall } from '../lib/town/walls.ts';
import { oldLand } from '../scripts/oldLand.mjs';

// The walk under the planes and the parapet of the city park: sites/coimbra-timeline/dossiers/year-1960/park.md.
const data = <T>(p: string) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')) as T;
type G = { id: string; from: number; to?: number; at?: P[]; size?: number };
const greens = data<G[]>('data/greens.json'), walls = data<Wall[]>('data/walls.json'), on = (year: number) => (q: { from?: number; to?: number }) => (q.from ?? -1e4) <= year && year < (q.to ?? 1e4);
const away = ([x, z]: P, line: readonly P[]) => Math.min(...line.slice(1).map(([c, d], i) => { const [a, b] = line[i], t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t); }));

test('in 1934 and in 1960 one double row of planes stands by the river, taller in 1960, and none in the car park by the bridge', () => {
  const rows = [1934, 1960].map((year) => greens.filter((g) => /river-walk-planes$|alameda-park-side$/.test(g.id) && on(year)(g)));
  for (const r of rows) assert.equal(r.length, 2); assert.ok(rows[1].every((g, i) => g.size! > rows[0][i].size!));
  const car: P[] = [[-340, 262], [-310, 282]]; for (const g of rows[1]) for (const p of g.at!) assert.ok(away(p, car) > 3, `${p}`);
});
test('the park has a solid parapet: no iron, a wall as high as a table over the walk, on every distance', () => {
  for (const [id, year] of [['quay-park-1888', 1934], ['quay-park', 1960]] as const) {
    const wall = walls.find((w) => w.id === id)!, n: number[] = []; assert.ok(on(year)(wall));
    for (const detail of [0, 1, 2] as Detail[]) {
      const kit = new MeshKit(); buildWall(kit, wall, () => 21.4, detail, year); let high = -Infinity, count = 0;
      for (const [name, g] of kit.finish()) { assert.notEqual(name, 'iron'); const p = g.getAttribute('position'); count += p.count; for (let i = 0; i < p.count; i++) high = Math.max(high, p.getY(i)); }
      n.push(count); assert.ok(Math.abs(high - (wall.level as number[])[0] - 0.95) < 0.05, `${id} ${detail} ${high}`);
    }
    assert.ok(n[0] >= n[1] && n[1] > n[2], n.join(' '));
  }
  const other = new MeshKit(); buildWall(other, walls.find((w) => w.id === 'quay-ameias')!, () => 21.4, 0, 1960); assert.ok([...other.finish()].some(([name]) => name === 'iron'));
});
test('the carpet of flowers bears the arms of the town from 1954, bars before', () => {
  const it = data<{ id: string }[]>('data/monuments.json').find((m) => m.id === 'city-park-1926')! as never, look = (year: number) => { const kit = new MeshKit(); CITY_PARK_KINDS.gardenCityPark(kit, it, () => 0, 0, year); return new Set([...kit.finish()].map(([n]) => n)); };
  assert.ok(look(1960).has('red') && look(1960).has('limePrimrose')); assert.ok(!look(1934).has('red'));
});
test('the walk is level as far as the parapet in 1934 and 1960, and the quay of 2021 is left alone', () => {
  const park = walls.find((w) => w.id === 'quay-park')!, line = park.line.slice(2);
  for (const year of [1934, 1960]) { const { laid } = oldLand(FORUM, year); for (const [i, [x, z]] of line.entries()) { const h = laid(x, z, 18); assert.ok(Math.abs(h - (park.level as number[])[i + 2]) < 0.4, `${year} ${x},${z}: ${h}`); } }
  assert.ok(data<{ laid: { what: string; years: [number, number] }[] }>('scripts/old/levels.json').laid.filter((l) => l.what.startsWith('The walk under the planes')).every((l) => l.years[1] < 2021));
});
