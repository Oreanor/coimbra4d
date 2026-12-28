import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { YEARS, plainIn, waterIn } from '../lib/town/years.ts';
import { SNAPSHOTS } from '../lib/coimbra.ts';
import { Wishes } from '../lib/passage/wishes.ts';
import { cityIn, type City, type Town, type P } from '../lib/town/city.ts';
import { LATE } from '../lib/town/monuments/late.ts';
import { groundFrom, MeshKit } from '../lib/town/build.ts';
import { buildHouse, styleOf } from '../lib/town/houses.ts';
import { buildWall } from '../lib/town/walls.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { pavingOf } from '../lib/town/paving.ts';
import { groundOf } from '../scripts/town/ground.mjs';
import { fileURLToPath } from 'node:url';

const at = (path: string) => new URL('../' + path, import.meta.url);
const data: City = Object.fromEntries(['monuments', 'walls', 'quarters', 'streets'].map(key =>
  [key, JSON.parse(readFileSync(at('data/' + key + '.json'), 'utf8'))])) as City;
const late = cityIn(data, 650), roman = cityIn(data, 100), islamic = cityIn(data, 1000);

test('the timeline moves from 100 through 650, 1000 and 1185 and 1395 to 1500 and back with matching town files', () => {
  const visited: number[] = [];
  const wish = new Wishes<number>(0, {
    make: i => {
      const file = at('public' + SNAPSHOTS[i].town);
      if (existsSync(file)) {
        const town: Town = JSON.parse(gunzipSync(readFileSync(file)).toString());
        assert.equal(town.year, SNAPSHOTS[i].year);
      }
    },
    drop: () => assert.fail('an uncancelled request was dropped'),
    run: i => { visited.push(SNAPSHOTS[i].year); },
  });
  for (const i of [1, 2, 3, 4, 5, 4, 3, 2, 1, 0]) {
    wish.ask(i);
    wish.ready(i);
    wish.passed();
    assert.equal(wish.shown, i);
  }
  assert.deepEqual(visited, [650, 1000, 1185, 1395, 1500, 1395, 1185, 1000, 650, 100]);
});

test('the 650 study occupies one point and keeps the Roman ways and platform', () => {
  assert.deepEqual(YEARS.slice(0, 3).map(y => y.year), [100, 650, 1000]);
  assert.deepEqual(late.streets.map(s => s.line), roman.streets.map(s => s.line));
  assert.equal(late.monuments.filter(m => m.id === 'forum-platform').length, 1);
  assert.deepEqual(late.monuments.filter(m => m.kind in LATE).map(m => m.kind).sort(), Object.keys(LATE).sort());
  const sites = new Set((JSON.parse(readFileSync(at('data/sites.json'), 'utf8')) as { id: string }[]).map(s => s.id));
  for (const m of late.monuments.filter(m => m.kind in LATE)) {
    assert.ok(m.site && sites.has(m.site), m.id);
    assert.equal(m.trust, 'guess');
    assert.match(m.source, /^guess: /);
  }
  for (const { year } of YEARS) if (year !== 650) {
    const t = cityIn(data, year);
    assert.ok(!t.monuments.some(m => m.kind in LATE));
    assert.ok(!t.walls.some(w => w.id === 'circuit-late'));
  }
  assert.ok(roman.monuments.some(m => m.id === 'forum') && islamic.monuments.some(m => m.id === 'forum-ruin'));
  assert.ok(!late.monuments.some(m => ['forum', 'forum-ruin', 'mosque', 'alcacova', 'emirs-house'].includes(m.id)));
  assert.ok(waterIn(100) < waterIn(650) && waterIn(650) < waterIn(1000) && waterIn(650) < plainIn(650));
  assert.ok(pavingOf(late.streets.find(s => s.id === 'cardo-maximus')!, 650).slabs);
});

const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const det = (a: P, b: P) => a[0] * b[1] - a[1] * b[0];
test('all four road crossings meet actual openings in the hypothetical circuit', () => {
  const w = late.walls.find(m => m.id === 'circuit-late')!, reached = new Set<string>();
  assert.equal(w.trust, 'guess');
  for (const [i, p] of w.line.entries()) for (const s of late.streets) for (let j = 1; j < s.line.length; j++) {
    const r = s.line[j - 1], a = sub(w.line[(i + 1) % w.line.length], p), b = sub(s.line[j], r), d = det(a, b);
    if (Math.abs(d) < 1e-8) continue;
    const t = det(sub(r, p), b) / d, u = det(sub(r, p), a) / d;
    if (Math.min(t, u) < 0 || Math.max(t, u) > 1) continue;
    const gate = w.gates.find(g => Math.hypot(p[0] + t * a[0] - g.at[0], p[1] + t * a[1] - g.at[1]) < g.width / 2 - 0.55);
    assert.ok(gate, s.id);
    reached.add(gate.id);
  }
  assert.equal(reached.size, 4);
  assert.equal(reached.size, w.gates.length);
});

function check(kit: MeshKit, id: string) {
  const parts = kit.finish();
  assert.ok(parts.size, id);
  for (const [key, g] of parts) {
    assert.ok(key in PALETTE, id + ' ' + key);
    assert.ok(g.getAttribute('position').count % 3 === 0 && Number.isFinite(g.boundingSphere?.radius), id);
    g.dispose();
  }
}
const folder = at('public/y650/'), built = existsSync(new URL('town.json.gz', folder));
test('the published study fits the terrain, keeps most Roman frontages and renders at every detail', { skip: !built }, async () => {
  const read = (id: string): Town => JSON.parse(gunzipSync(readFileSync(at('public/' + id + '/town.json.gz'))).toString());
  const town = read('y650'), roads = town.streets.map(s => s.id);
  assert.equal(town.year, 650);
  assert.deepEqual(town.monuments.map(m => m.id), late.monuments.map(m => m.id));
  assert.deepEqual(roads, late.streets.map(s => s.id));
  for (const f of ['map.webp', 'far.bin.gz', 'plants.bin.gz', 'dem/14', '14']) assert.ok(existsSync(new URL(f, folder)), f);
  if (existsSync(at('public/aeminium/town.json.gz'))) {
    const old = read('aeminium').houses;
    const kept = town.houses.filter(h => old.some(o => o.at[0] === h.at[0] && o.at[1] === h.at[1] && o.turn === h.turn));
    assert.ok(kept.length > town.houses.length * 0.65 && town.houses.length < old.length);
  }
  const ground = await groundOf(fileURLToPath(new URL('dem/14', folder)));
  for (const detail of [0, 1, 2] as const) {
    for (const m of town.monuments) if (m.kind in LATE) {
      const kit = new MeshKit();
      LATE[m.kind](kit, m, groundFrom(m.at, m.turn, m.floor, ground), detail, 650);
      check(kit, m.id);
    }
    const kit = new MeshKit();
    buildWall(kit, town.walls.find(w => w.id === 'circuit-late')!, ground, detail, 650);
    check(kit, 'wall');
    for (const h of town.houses) {
      assert.equal(styleOf(h, 650), 'roman');
      assert.ok(h.kind === 'domus' || h.kind === 'taberna');
      const house = new MeshKit();
      buildHouse(house, h, 650, detail, ground);
      check(house, 'house ' + h.seed);
    }
  }
});
