import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { NEAR_REACH, SNAPSHOTS } from '../lib/coimbra.ts';
import { readPlants } from '../lib/plantData.ts';
import { SPECIES } from '../lib/species.ts';
import { stands, type House, type P, type Street, type Wall } from '../lib/town/city.ts';
import { groundsOf, roadway, sown, type Green } from '../lib/town/greens.ts';
import { YEARS } from '../lib/town/years.ts';

// What was planted, by its years: data/greens.json and what scripts/land.mjs makes of it. PUB=folder looks at a build that lies aside.

const base = <T>(name: string): T => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8')) as T;
const greens = base<Green[]>('greens'), streets = base<Street[]>('streets'), known = new Set<string>(SPECIES.map((s) => s.id)), pub = process.env.PUB ? `${process.env.PUB}/` : new URL('../public/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const within = (x: number, y: number, r: readonly P[]) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const off = (x: number, y: number, a: P, b: P) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };

test('every planting has its years, its kinds, its source, and a place', () => {
  const ids = new Set<string>(), ways = new Set(streets.map((s) => s.id));
  for (const g of greens) {
    assert.ok(!ids.has(g.id), `${g.id} twice`); ids.add(g.id);
    assert.ok(g.from >= 100 && (g.to == null || g.to > g.from), `${g.id}: ${g.from}-${g.to}`);
    assert.ok(['known', 'restored', 'guess'].includes(g.trust) && g.source!.length > 20, `${g.id}: ${g.trust}, ${g.source}`);
    assert.ok(g.kind === 'open' || g.species.length, `${g.id} plants nothing`);
    for (const [id, n] of g.species) assert.ok(known.has(id) && n > 0, `${g.id}: ${id}`);
    assert.ok(g.kind === 'row' || g.kind === 'hedge' ? g.line || g.streets : g.kind === 'trees' ? g.at : (g.ring?.length ?? 0) > 2, `${g.id}: where?`);
    for (const id of g.streets ?? []) assert.ok(ways.has(id), `${g.id}: no street ${id}`);
  }
});

test('no foreign tree before it came', () => {
  // the first eucalypts of the town are of about 1860, palms and cedars of Lebanon of the garden's great years
  for (const g of greens) for (const [id] of g.species) if (id === 'eucalyptus') assert.ok(g.from >= 1855, `${g.id}: an eucalypt in ${g.from}`);
  for (const year of [100, 1000, 1185]) assert.equal(sown(greens, streets, year, NEAR_REACH).filter((p) => ['eucalyptus', 'palm', 'plane', 'cedar', 'bamboo'].includes(p.id)).length, 0);
});

test('a place is the ground of the last area over it', () => {
  const a: Green = { id: 'a', kind: 'wood', ring: [[0, 0], [60, 0], [60, 60], [0, 60]], species: [['oak', 1]], from: 1700, trust: 'guess', source: '' }, b: Green = { ...a, id: 'b', kind: 'garden', ring: [[30, 0], [60, 0], [60, 60], [30, 60]], from: 1800, to: 1900 };
  const at = (year: number, x: number) => groundsOf([a, b], year, 200)(x, 30)?.id;
  assert.deepEqual([at(1650, 10), at(1750, 45), at(1850, 45), at(1850, 10), at(1900, 45), at(1850, -40)], [undefined, 'a', 'b', 'a', 'a', undefined]);
  // and what an area under another would have sown there is not sown
  assert.ok(sown([a, b], [], 1850, 200).every((p) => p.green.id === (p.x > 30 ? 'b' : 'a') || Math.abs(p.x - 30) < 3));
});

// how many grew in each year before anything was planted: a third more at the most (today with the wing, which has more trees than the old town)
const BEFORE: Record<string, number> = { y1777: 147836, y1873: 140681, y1934: 142741, today: 130000 };
for (const { id, year } of YEARS.filter((y) => existsSync(`${pub}${y.id}/plants.bin.gz`) && existsSync(`${pub}${y.id}/town.json.gz`) && SNAPSHOTS.some((s) => s.id === y.id))) test(`${year}: no tree in a house, a roadway or a wall, and not many more of them`, (t) => {
  const plants = readPlants(new Uint8Array(gunzipSync(readFileSync(`${pub}${id}/plants.bin.gz`)))), town = JSON.parse(gunzipSync(readFileSync(`${pub}${id}/town.json.gz`)).toString()) as { houses: House[]; streets: Street[]; walls: Wall[]; quarters?: unknown };
  if (!town.quarters) return t.skip('this year was built before the plantings came: npm run land');
  if (BEFORE[id]) assert.ok(plants.count <= BEFORE[id] * 1.34, `${plants.count} plants`);
  // (30 m squares: which houses and streets come near)
  type Obstacle = { ring?: P[]; courts?: P[][]; line?: P[]; half?: number; id: string };
  const near = new Map<string, Obstacle[]>(), put = (pts: readonly P[], more: number, it: Obstacle) => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    for (let j = Math.floor((Math.min(...ys) - more) / 30); j <= (Math.max(...ys) + more) / 30; j++) for (let i = Math.floor((Math.min(...xs) - more) / 30); i <= (Math.max(...xs) + more) / 30; i++) { const k = `${i}/${j}`; (near.get(k) ?? near.set(k, []).get(k)!).push(it); }
  };
  for (const h of town.houses) { const a = h.turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), ring = h.outline ?? ([[-h.w / 2, 0], [h.w / 2, 0], [h.w / 2, h.d], [-h.w / 2, h.d]] as P[]).map(([x, y]): P => [h.at[0] + x * c - y * s, h.at[1] + x * s + y * c]); put(ring, 0, { ring, courts: h.courts?.rings, id: 'a house' }); }
  for (const w of town.streets) if (w.kind !== 'square') for (let i = 1; i < w.line.length; i++) put([w.line[i - 1], w.line[i]], w.width, { line: [w.line[i - 1], w.line[i]], half: year >= 1850 && w.width >= 6 && (w.kind === 'street' || w.kind === 'road') ? roadway(w.width).half : w.width / 2, id: w.id });
  for (const w of town.walls) for (let i = 1; i < w.line.length; i++) put([w.line[i - 1], w.line[i]], w.thick, { line: [w.line[i - 1], w.line[i]], half: w.thick / 2, id: `the wall ${w.id}` });
  const bad: string[] = [];
  for (let k = 0; k < plants.count; k++) { const x = plants.x[k], y = plants.y[k];
    for (const it of near.get(`${Math.floor(x / 30)}/${Math.floor(y / 30)}`) ?? []) {
      if (it.courts?.some(c => within(x, y, c) && c.every((p, i) => off(x, y, p, c[(i + 1) % c.length]) >= 1.1))) continue;
      if (it.ring ? within(x, y, it.ring) : off(x, y, it.line![0], it.line![1]) < it.half!) { bad.push(`${SPECIES[plants.kind[k] >> 3].id} at ${x.toFixed(0)}, ${y.toFixed(0)} in ${it.id}`); break; }
    }
  }
  assert.deepEqual(bad.slice(0, 8), [], `${bad.length} in all`);
});
