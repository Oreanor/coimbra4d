import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { tileSpan } from '../src/world3d/mercator.ts';
import { HOME, NEAR_ZOOM } from '../lib/coimbra.ts';
import { HOME01 } from '../lib/town/coordinates.ts';
import { groundOn, TILE } from '../lib/town/relief.ts';
import type { Ground, P, Street, Wall } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { buildWall, wallParts } from '../lib/town/walls.ts';
import { earlyArches, manuelineArches } from '../lib/town/monuments/mondego.ts';
import { MOUTH, bridgeKind, buildWay, deckOf, pavingOf } from '../lib/town/ways.ts';
import { streetGrade } from '../lib/town/streetGrade.ts';
import { courseOf, pavingsOf } from '../lib/town/paving.ts';
import { YEARS } from '../lib/town/years.ts';
import { DECK_DEPTH, EYE, FreeEye, deckStop } from '../lib/FreeEye.ts';

// Streets, walls and bridges on a hill made up for the test: a slope with a hollow and a break, and a river bed beyond x = -300.

const hill: Ground = (x, z) => x < -300 && x > -500 ? 3 : 30 + Math.max(-20, x * 0.12) + Math.sin(z / 40) * 4 + (x > 40 ? 2 : 0) * Math.min(1, (x - 40) / 10);
const known = { trust: 'guess', source: 'guess: a test', from: -1000 } as const;
const way = (id: string, kind: Street['kind'], width: number, line: P[], o: Partial<Street> = {}): Street => ({ id, kind, width, line, ...known, ...o });
const wall = (id: string, kind: Wall['kind'], line: P[], o: Partial<Wall> = {}): Wall => ({ id, kind, line, height: 8, thick: 2.4, teeth: true, towers: [], gates: [], ...known, ...o });

type Drawn = { at: Float32Array; faces: number; names: string[]; low: number; high: number; /** the triangles, 9 numbers each */ each: (see: (t: THREE.Triangle, name: string) => void) => void };
function draw(build: (kit: MeshKit) => void): Drawn {
  const kit = new MeshKit(); build(kit);
  const parts = [...kit.finish()].map(([name, g]) => ({ name, p: g.getAttribute('position') as THREE.InterleavedBufferAttribute })), out: number[] = [];
  let low = Infinity, high = -Infinity;
  for (const { p } of parts) for (let i = 0; i < p.count; i++) { const y = p.getY(i); out.push(p.getX(i), y, p.getZ(i)); low = Math.min(low, y); high = Math.max(high, y); }
  return { at: Float32Array.from(out), faces: out.length / 9, names: parts.map((p) => p.name), low, high,
    each: (see) => { const t = new THREE.Triangle(); for (const { name, p } of parts) for (let i = 0; i < p.count; i += 3) { t.a.fromBufferAttribute(p, i); t.b.fromBufferAttribute(p, i + 1); t.c.fromBufferAttribute(p, i + 2); see(t, name); } } };
}
const sound = (d: Drawn, what: string) => { assert.ok(d.faces > 0, `${what}: nothing drawn`); assert.ok(d.at.every(Number.isFinite), `${what}: not a number`); for (const n of d.names) assert.ok(PALETTE[n], `${what}: no colour ${n}`); };
/** The highest thing under or over a place, looking down. */
function topAt(d: Drawn, x: number, z: number, below = Infinity) {
  const ray = new THREE.Ray(new THREE.Vector3(x, 500, z), new THREE.Vector3(0, -1, 0)), hit = new THREE.Vector3(); let top = -Infinity;
  d.each((t) => { if (ray.intersectTriangle(t.a, t.b, t.c, false, hit) && hit.y < below) top = Math.max(top, hit.y); });
  return top;
}

const bend: P[] = [[-60, 0], [0, 10], [30, 60], [90, 60]];
const all = [way('road', 'road', 9, bend), way('street', 'street', 6, bend), way('lane', 'lane', 2.6, bend), way('stair', 'steps', 4, [[-60, 0], [-20, 5], [20, 0], [70, 20]]), way('square', 'square', 0, [[0, 0], [40, 5], [36, 40], [20, 22], [-6, 38]])];

test('every way is drawn soundly in every year, and the same each time', () => {
  for (const { year } of YEARS) for (const w of all) for (const d of [0, 1, 2] as const) {
    const a = draw((kit) => buildWay(kit, w, hill, d, year, all));
    // (the street and the lane run all their length under the wider road: where they are laid as one, nothing is left for them)
    if ((w.id !== 'street' && w.id !== 'lane') || a.faces) sound(a, `${w.id} ${year}/${d}`); else assert.ok(d < 2 && pavingOf(all[1], year).side, `${w.id} ${year}/${d}: nothing drawn`);
    if (d === 0) assert.deepEqual(a.at, draw((kit) => buildWay(kit, w, hill, d, year, all)).at, w.id);
  }
});
test('streets neither float nor sink', () => {
  for (const { year } of YEARS) for (const w of all.slice(0, 3)) {
    const d = draw((kit) => buildWay(kit, w, hill, 0, year));
    for (const [x, z] of [[-40, 3.33], [-20, 6.67], [12, 30], [60, 60], [75, 61]]) { const over = topAt(d, x, z) - hill(x, z); assert.ok(over > 0.02 && over < 0.7, `${w.id} ${year} at ${x},${z}: ${over}`); }
  }
});
test('every era levels the road across a gentle slope and eases a short hollow along it at every detail', () => {
  const ground: Ground = (x, z) => 40 + x * 0.06 + z * 0.04 - 0.4 * Math.max(0, 1 - Math.abs(x) / 2);
  for (const { year } of YEARS) for (const detail of [0, 1, 2] as const) {
    for (const w of [way('cardo-maximus', 'street', 8, [[-40, 0], [40, 0]]), way('small', 'lane', 3, [[-40, 0], [40, 0]])]) {
      const d = draw(kit => buildWay(kit, w, ground, detail, year, [w]));
      const cross = topAt(d, -20, 1) - topAt(d, -20, -1);
      const dip = (topAt(d, -10, 0) + topAt(d, 10, 0)) / 2 - topAt(d, 0, 0);
      assert.ok(Math.abs(cross) <= 0.061, `${year}/${detail} ${w.id} cross slope ${cross / 2}`);
      assert.ok(Math.abs(dip) < 0.1, `${year}/${detail} ${w.id} hollow ${dip}`);
    }
  }
});
test('across a steep bank a road leans with it and stands on no wall, unless a house below hides one', () => {
  const ground: Ground = (_x, z) => 40 + z * 0.8;
  for (const [id, kind, width] of [['roman-belcouce', 'lane', 3.5], ['via-south', 'road', 6], ['rua-de-montarroio', 'lane', 4], ['avenida', 'street', 12]] as const) {
    const w = way(id, kind, width, [[-400, 0], [-340, 0]]), half = width / 2, p = courseOf(w).spot(30);
    const open = streetGrade(w, ground, half), down = p.nz > 0 ? -half : half;
    for (const u of [-half, 0, half]) {
      const over = open(30, u) - ground(p.x + p.nx * u, p.z + p.nz * u);
      assert.ok(over > -0.05 && over < 0.36, `${id} at ${u}: ${over}`);
    }
    if (id === 'rua-de-montarroio') continue;
    const level = streetGrade({ ...w, built: down < 0 ? '1' : '2' }, ground, half);
    assert.ok(Math.abs(level(30, -half) - level(30, half)) <= 0.03 * width + 1e-9, id);
    // (a house on the uphill side hides nothing)
    const above = streetGrade({ ...w, built: down < 0 ? '2' : '1' }, ground, half);
    assert.equal(above(30, down), open(30, down));
  }
});
test('a crest has smooth approaches and a loop meets its own grade', () => {
  const line = way('decumanus', 'street', 5, [[-20, 0], [20, 0]]);
  const grade = streetGrade(line, x => 40 + Math.max(0, 0.4 - 0.2 * Math.abs(x)), 2.5);
  assert.ok(grade(20, 0) >= 40.37);
  for (const s of [18, 22]) assert.ok(grade(20, 0) - grade(s, 0) < 0.08);
  const loop = way('loop', 'lane', 3, [[0, 0], [20, 0], [20, 20], [0, 20], [0, 0]]);
  const around = streetGrade(loop, hill, 1.5);
  for (const u of [-1.5, 0, 1.5]) assert.ok(Math.abs(around(0, u) - around(courseOf(loop).length, u)) < 1e-6);
});
test('the raised plot outside a narrowed lane does not lift its paving', () => {
  const lane = way('narrow', 'lane', 6, [[0, 0], [60, 0]], { room: [0, -3, 0.5, 60, -3, 0.5] });
  const d = draw(kit => buildWay(kit, lane, (_x, z) => z > 1 ? 44 : 40, 0, 1500));
  assert.ok(Math.abs(topAt(d, 30, -1) - 40) < 0.1);
});
test('a square is filled to its outline and no further', () => {
  const d = draw((kit) => buildWay(kit, all[4], hill, 0, 1777)); let area = 0;
  d.each((t, name) => { if (name !== 'stone') area += Math.abs((t.b.x - t.a.x) * (t.c.z - t.a.z) - (t.c.x - t.a.x) * (t.b.z - t.a.z)) / 2; });
  const ring = all[4].line, want = Math.abs(ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  assert.ok(Math.abs(area - want) < want * 0.01, `${area} of ${want}`);
  assert.equal(topAt(d, 19, 33), -Infinity, 'the notch stays open');
});
test('a stair has steps a foot can climb, and none is under the ground', () => {
  const d = draw((kit) => buildWay(kit, all[3], hill, 0, 1500)), tops: number[] = [];
  for (let x = -59; x <= -21; x += 0.05) { const z = (x + 60) / 8, y = topAt(d, x, z); assert.ok(y > hill(x, z) - 0.06, `at ${x}: ${y} under ${hill(x, z)}`); if (Math.abs(y - (tops.at(-1) ?? 0)) > 0.001) tops.push(y); }
  assert.ok(tops.length > 15, `${tops.length} treads`);
  for (let i = 1; i < tops.length; i++) assert.ok(Math.abs(tops[i] - tops[i - 1]) < 0.36, `a rise of ${tops[i] - tops[i - 1]}`);
});
test('each time has its paving', () => {
  const of = (year: number, kind: Street['kind'], width: number) => pavingOf({ kind, width }, year);
  assert.ok(of(100, 'street', 5).slabs); assert.equal(of(1000, 'street', 5).way, 'earth'); assert.equal(of(1660, 'street', 5).way, 'cobbles');
  assert.equal(of(2026, 'street', 8).way, 'asphalt'); assert.equal(of(2026, 'street', 8).walk, 'marble');
  // the main street under the wall is for walkers today, and was of setts when others were of gravel
  const main = (year: number) => pavingOf({ kind: 'street', width: 8.5, id: 'rua-ferreira-borges' }, year);
  assert.equal(main(2026).way, 'setts'); assert.ok(!main(2026).lines && main(2026).high! < 0.05); assert.equal(main(1934).way, 'cobbles'); assert.equal(main(1873).way, 'cobbles');
  // no kerb before there were any to be had, but the Romans'
  for (const y of [1000, 1185, 1500, 1660, 1777]) assert.ok(!of(y, 'street', 9).kerb && !of(y, 'street', 9).rims);
});

const over: P[] = [[-290, 10], [-510, 30]];
const bridges: [string, number, number, number][] = [['ponte-romana', 100, 100, 6], ['ponte-afonsina', 1132, 1185, 6], ['ponte-manuelina', 1513, 1660, 6.16], ['ponte-ferro', 1875, 1934, 9], ['ponte-santa-clara', 1954, 2026, 18], ['ponte-rainha-santa', 2004, 2026, 28], ['ponte-pedro-ines', 2006, 2026, 4], ['acude-ponte', 1981, 2026, 22]];
test('in 1934 the asphalt of a country road stops at the town street, and no line is painted before 1960', () => {
  const run = [
    { id: 'estrada', kind: 'road', width: 8, from: 1845, line: [[-200, 0], [0, 0]] },
    { id: 'rua', kind: 'street', width: 12.5, from: 1535, line: [[0, 0], [200, 0]] },
  ] as unknown as Street[];
  const then = pavingsOf(run, 1934);
  assert.equal(then.get(run[0])!.way, 'asphalt');
  assert.equal(then.get(run[1])!.way, 'cobbles');
  for (const p of then.values()) assert.ok(!p.lines);
  assert.ok(pavingsOf([...run], 2026).get(run[1])!.lines);
});
test('fast height changes keep the camera on its own side of the bridge', () => {
  for (const [id, from, , width] of bridges) {
    const deck = deckOf(way(id, 'bridge', width, over, { from }), hill)(-400, 20)!;
    const map = { blocked: () => false, verticalStop: (_at: P, a: number, b: number) => deckStop(deck, a, b) };
    const eye = new FreeEye();
    const move = (start: number, delta: number) => {
      eye.altitude = start;
      eye.height = start - 3;
      eye.rise(delta);
      eye.hold(map, eye.at, start);
      assert.ok(Math.abs(eye.height + 3 - eye.altitude) < 1e-6, id);
      return eye.altitude;
    };
    const below = move(5, 50), above = move(deck + 10, -50);
    assert.equal(below, deck - DECK_DEPTH, id);
    assert.equal(above, deck + EYE, id);
    assert.ok(move(below, -0.5) < below && move(above, 0.5) > above, id);
  }
});

test('the approach surface and walking height meet both the deck and the sloping bank', () => {
  for (const [id, from, width, length, reach, level] of [
    ['ponte-de-santa-clara', 1954, 18, 213, 38, 24.5],
    ['ponte-ferroviaria-da-portela', 1906, 6, 239, 56, 43], // the banks by the laser of 2024
  ] as const) {
    const w = way(id, 'bridge', width, [[0, 0], [length, 0]], { from });
    const bank: Ground = (x, z) => level - 4 + Math.max(0, x - length) * 0.06 + z * 0.05;
    const floor = deckOf(w, bank), mesh = draw((kit) => buildWay(kit, w, bank, 0, 2026));
    for (const z of [1 - width / 2, 0, width / 2 - 1]) {
      let last = floor(length, z)!;
      for (let d = 0.5; d <= reach; d += 0.5) {
        const x = length + d, y = floor(x, z)!;
        assert.ok(Math.abs(y - last) < 0.06, id);
        if (d === 0.5 || d === reach / 2 || d === reach - 0.5) assert.ok(Math.abs(topAt(mesh, x, z, y + 0.1) - y) < 0.01, id);
        last = y;
      }
      assert.ok(Math.abs(last - bank(length + reach, z)) < 1e-6);
      assert.equal(floor(length + reach + 0.01, z), null);
    }
  }
});

test('both offset footways reach dry land on opposite banks of the Mondego', () => {
  const w = way('ponte-pedro-e-ines', 'bridge', 4, [[222, 1093], [150, 1118], [84, 1148], [6, 1174]], { from: 2006 });
  const bank: Ground = (x) => x < -90 || x > 105 ? 20 : 17;
  const floor = deckOf(w, bank), mesh = draw((kit) => buildWay(kit, w, bank, 0, 2026));
  for (const [x, side] of [[-100, -1], [145, 1]]) {
    const z = 1118 + (150 - x) * 94 / 257;
    const y = floor(x, z + side * 3)!;
    assert.ok(y > 20 && Math.abs(topAt(mesh, x, z + side * 3) - y) < 0.05);
    assert.equal(floor(x, z - side * 2), null);
  }
});

test('Pedro e Inês opens to both sides at the centre of its 110 m arch', () => {
  const w = way('ponte-pedro-ines', 'bridge', 4, [[0, 0], [274.5, 0]], { from: 2006 });
  const bank: Ground = () => 20, floor = deckOf(w, bank);
  const mesh = draw(kit => buildWay(kit, w, bank, 0, 2026));
  for (const x of [119.1, 125, 130.9]) for (const z of [-3.6, 3.6]) {
    const y = floor(x, z);
    assert.ok(y !== null && Math.abs(topAt(mesh, x, z) - y) < 0.02);
  }
  assert.equal(floor(110, 1), null);
  assert.equal(floor(140, -1), null);
  for (const name of ['green', 'rose', 'hotelGlass', 'yellow']) assert.ok(mesh.names.includes(name));
});

test('the weir has a lower service walk and nine separate gate openings', () => {
  const w = way('ponte-acude', 'bridge', 22, [[0, 0], [216, 0]], { from: 1981 });
  const bank: Ground = x => x < 3 || x > 210 ? 26.31 : 14;
  for (const d of [0, 1, 2] as const) {
    const mesh = draw(kit => buildWay(kit, w, bank, d, 2026));
    for (let i = 0; i < 9; i++) {
      const centre = 8 + (i + 0.5) * 18.4;
      assert.ok(Math.abs(topAt(mesh, centre, 0, 24) - 21.65) < 0.01);
      assert.ok(topAt(mesh, centre, 1.6, 20) > 18);
      assert.equal(topAt(mesh, centre, 6, 20), -Infinity);
      for (const k of [-1, 1]) {
        assert.ok(topAt(mesh, centre + k * 7.8, 6, 24) > 21);
        assert.equal(topAt(mesh, centre + k * 7.6, 6, 20), -Infinity);
      }
    }
  }
});

test('Rainha Santa carries its main span above a continuous lower slab without intermediate piers', () => {
  const w = way('ponte-rainha-santa-isabel', 'bridge', 30, [[0, 0], [360, 0]], { from: 2004 });
  const bank: Ground = x => x < 10 || x > 350 ? 28 : 18;
  const mesh = draw(kit => buildWay(kit, w, bank, 0, 2026)), deck = deckOf(w, bank);
  for (const x of [70, 97, 129, 210, 242]) {
    assert.equal(topAt(mesh, x, 0, 23), -Infinity);
    assert.ok(Math.abs(topAt(mesh, x, 0, 26) - (deck(x, 0)! - 3.34)) < 0.02);
  }
  assert.ok(mesh.names.includes('bridgeTeal'));
  assert.ok(mesh.high > 96 && mesh.high < 98);
});

test('bridges stand on the river bed, and one walks on to them from the land at both ends', () => {
  for (const [id, from, year, width] of bridges) {
    const w = way(id, 'bridge', width, over, { from }), deck = deckOf(w, hill);
    for (const d of [0, 1, 2] as const) {
      const b = draw((kit) => buildWay(kit, w, hill, d, year)); sound(b, `${id}/${d}`);
      assert.ok(b.low < 3, `${id}: its lowest is ${b.low}`); assert.ok(b.high > 12, `${id}: its highest is ${b.high}`); assert.ok(b.faces < 15000, `${id}: ${b.faces} triangles`);
      if (d) continue;
      // (the footbridge's two halves lie beside the line, one at each end)
      const aside = id === 'ponte-pedro-ines' ? 2 : 0;
      for (const x of [-350, -400, -450]) { const z = 10 + (x + 290) * -20 / 220, y = deck(x, z)!, seen = Math.max(topAt(b, x, z + aside, y + 0.3), topAt(b, x, z - aside, y + 0.3)); assert.ok(y > 7, `${id}: the roadway is at ${y}`); assert.ok(Math.abs(seen - y) < 0.12, `${id}: ${seen} is drawn, ${y} told`); }
    }
    // out from the middle to either end: no step on the way, and the land's height at last
    for (const k of [-1, 1]) {
      let last = deck(-400, 20)!, s = 0;
      for (; s < 400; s += 0.5) { const x = -400 + k * s, y = deck(x, 10 + (x + 290) * -20 / 220); if (y === null) break; assert.ok(Math.abs(y - last) < 0.12, `${id}: from ${last} to ${y} at ${x}`); last = y; }
      const x = -400 + k * s; assert.ok(s > 100 && Math.abs(last - hill(x, 10 + (x + 290) * -20 / 220)) < 0.6, `${id}: ends at ${last}, at ${x}`);
    }
  }
});
test('the kerbs continue onto the banks and run out at grade on both sides', () => {
  for (const [id, width, from, walk, length] of [
    ['ponte-de-santa-clara', 18, 1954, 3, 38],
    ['ponte-rainha-santa-isabel', 28, 2004, 1.85, 5],
    ['ponte-acude', 22, 1981, 3.4, 5],
  ] as const) {
    const w = way(id, 'bridge', width, [[0, 0], [220, 0]], { from });
    const deck = deckOf(w, () => 21, [], 2026);
    for (const detail of [0, 1] as const) {
      const mesh = draw(kit => buildWay(kit, w, () => 21, detail, 2026));
      for (const k of [-1, 1]) for (const end of [0, 220]) {
        // at Santa Clara the footways turn away round both corners by the slabs on the town's bank, 30 m from the start here: the plan of 1960, the aerial photograph of 2025
        if (id === 'ponte-de-santa-clara' && !end) {
          const z = k * (width - walk) / 2, x = 30 - MOUTH;
          for (const s of [-4, 0, x - 0.1]) { assert.equal(deck(s, z), null); assert.ok(!(topAt(mesh, s, z, 30) > 21)); }
          const y = deck(x + 0.1, z)!; assert.ok(Math.abs(topAt(mesh, x + 0.1, z, y + 0.25) - y) < 0.015); assert.ok(Math.abs(y - deck(x + 0.1, 0)! - 0.13) < 0.01, `${y}`); continue;
        }
        const dir = end ? 1 : -1, reach = end ? length : 5;
        const z = k * (width - walk) / 2;
        for (const offset of [-0.01, 0.01, reach - 0.01]) {
          const x = end + dir * offset, y = deck(x, z)!;
          assert.ok(Math.abs(topAt(mesh, x, z, y + 0.25) - y) < 0.015, `${id} / ${x}, ${z}`);
          const expected = id === 'ponte-de-santa-clara' && end ? 24.65 : 21.24; // the streets on both banks, by the laser
          if (offset < 1) assert.ok(Math.abs(y - expected) < 0.004);
          else assert.ok(Math.abs(y - 21) < 0.004);
        }
      }
    }
  }
});

test('the repair of the three middle arches changes their masonry only in the late medieval scene', () => {
  const w = way('ponte-afonsina', 'bridge', 6, [[0, 0], [322, 0]], { from: 1131 });
  for (const year of [1185, 1500]) {
    const mesh = draw(kit => buildWay(kit, w, () => 7, 0, year));
    let dressed = false, original = false;
    mesh.each((t, m) => {
      if (Math.max(t.a.y, t.b.y, t.c.y) > 14.71 || t.a.x < 64 || t.a.x > 118) return;
      if (m === 'wallDressed') dressed = true;
      if (m === 'wallFoot') original = true;
    });
    assert.equal(dressed, year === 1500);
    assert.ok(original);
  }
});

test('Portela has rails and sleepers in 1934 and a clear bus deck in 2026', () => {
  const w = way('ponte-ferroviaria-da-portela', 'bridge', 6, [[0, 0], [239, 0]], { from: 1906 });
  const scene = (year: number) => draw(kit => buildWay(kit, w, () => 22, 0, year));
  const train = scene(1934), bus = scene(2026);
  assert.ok(train.names.includes('timber') && !bus.names.includes('timber'));
  for (const z of [-0.869, 0.869]) {
    for (const x of [120, 238.99, 239.01, 265, 294.8]) {
      assert.ok(topAt(train, x, z) > topAt(train, x, 0) + 0.08, `missing rail at ${x}, ${z}`);
      assert.ok(Math.abs(topAt(bus, x, z) - topAt(bus, x, 0)) < 0.001);
    }
    assert.ok(Math.abs(topAt(train, 238.99, z) - topAt(train, 239.01, z)) < 0.01);
  }
});

test('the rows of trees on the causeway are confined to the late Manueline scene', () => {
  const w = way('ponte-manuelina', 'bridge', 6.16, [[-359, 213], [-662, 611]], { from: 1513 });
  for (const year of [1570, 1660, 1777]) {
    const mesh = draw(kit => buildWay(kit, w, () => 12, 0, year));
    assert.equal(mesh.names.includes('leaf'), year === 1777);
  }
});

test('each Portela pier crosses the local waterline even where the driving grid continues the high bank', () => {
  const span = tileSpan(NEAR_ZOOM), n = 2 ** NEAR_ZOOM;
  const x = (HOME.x + 0.5 - HOME01[0] * n) * TILE, z = (HOME.y + 0.5 - HOME01[1] * n) * TILE;
  const a = span * (0.5 - 85 / TILE), b = span - a;
  const ground = groundOn({ grid: 1, tiles: [{ ...HOME, heights: new Float32Array(4).fill(26), waters: [{
    box: [a, a, b, b], rings: [[[a, a], [b, a], [b, b], [a, b]]], level: 25,
    profile: { span, heights: Array.from({ length: 81 }, (_, i) => 22 - i % 9) },
  }] }] });
  assert.equal(ground(x, z), 26);
  for (const id of ['ponte-da-portela-1873', 'ponte-da-portela-velha', 'ponte-ferroviaria-da-portela', 'viaduto-da-ponte-da-portela']) {
    const viaduct = id.startsWith('viaduto'), road = way(id, 'bridge', viaduct ? 16 : 7, [[x - 100, z], [x + 100, z]]);
    for (const detail of [0, 1, 2] as const) {
      const mesh = draw(kit => buildWay(kit, road, ground, detail, 2026));
      const spans = viaduct ? 7 : 4, hit = new THREE.Vector3();
      for (let i = 1; i < spans; i++) {
        const d = viaduct ? i * 200 / spans - 100 : (i - 2) * (id === 'ponte-ferroviaria-da-portela' ? 52.39 * 200 / 201.5 : 48.4);
        const px = x + d, water = 18 - 8 * (px - x) / TILE;
        for (const side of viaduct ? [-1, 1] : [0]) {
          const ray = new THREE.Ray(new THREE.Vector3(px - 3, water - 0.1, z + side * 3.36), new THREE.Vector3(1, 0, 0));
          let found = false;
          mesh.each(t => {
            if (ray.intersectTriangle(t.a, t.b, t.c, false, hit) && Math.abs(hit.x - px) < 2.8) found = true; // half a pier along the bridge: 2.3 m of the road's, 2.7 of the railway's
          });
          assert.ok(found, `${id}/${detail} pier ${i} side ${side}`);
        }
      }
    }
  }
});

test('the masonry of the Portela bridges is as wide as Portugal 909 shows, and the parapets stand only on the abutments', () => {
  const across = (mesh: Drawn, x: number, y: number) => {
    const ray = new THREE.Ray(new THREE.Vector3(x, y, -20), new THREE.Vector3(0, 0, 1)), hit = new THREE.Vector3(), zs: number[] = [];
    mesh.each((t, m) => { if (/^(wallDressed|stone)$/.test(m) && ray.intersectTriangle(t.a, t.b, t.c, false, hit)) zs.push(hit.z); });
    return zs.length ? Math.max(...zs) - Math.min(...zs) : 0;
  };
  const road = draw(kit => buildWay(kit, way('ponte-da-portela-1873', 'bridge', 7, [[0, 0], [197.6, 0]], { from: 1873 }), (x) => x < 1 || x > 196 ? 31.2 : 20, 0, 1934));
  assert.ok(Math.abs(across(road, 98.8, 25) - 11.2) < 0.4); // 11.5 m at the water, 11 at the head
  const rail = draw(kit => buildWay(kit, way('ponte-ferroviaria-da-portela', 'bridge', 6, [[0, 0], [239.3, 0]], { from: 1906 }), (x) => x < 1 || x > 238 ? 43 : 20, 0, 1934));
  assert.ok(Math.abs(across(rail, 119.65, 35) - 5.3) < 0.3); assert.ok(Math.abs(across(rail, 119.65, 24) - 7.6) < 0.4);
  for (const [x, wide] of [[12, true], [227, true], [60, false], [119.65, false], [180, false]] as const) assert.equal(across(rail, x, 43.3) > 5.5, wide, `parapet at ${x}`);
  // the block under the ends of the girders comes 1.8 m out of the wall
  assert.ok(across(rail, 18.9 + 1.5, 36) > 7); assert.equal(across(rail, 18.9 + 3, 36), 0);
});

test('a rail pier reaches water even where just its outer toe crosses the shoreline', () => {
  const w = way('ponte-ferroviaria-da-portela', 'bridge', 6, [[0, 0], [239, 0]], { from: 1906 });
  for (const detail of [0, 1, 2] as const) {
    const mesh = draw(kit => buildWay(kit, w, (x, _z, use) => use === 'foundation' && x > 68 && x < 82 ? 21 : 25, detail, 1934));
    const ray = new THREE.Ray(new THREE.Vector3(65, 20.95, 0), new THREE.Vector3(1, 0, 0));
    const hit = new THREE.Vector3();
    let wet = false;
    mesh.each((t, m) => {
      if (m === 'wallDressed' && ray.intersectTriangle(t.a, t.b, t.c, false, hit) && hit.x > 63 && hit.x < 70) wet = true;
    });
    assert.ok(wet);
  }
});

test('the two Portela crossings have three river piers each, at their own span boundaries', () => {
  for (const [id, length, pitch] of [
    ['ponte-da-portela-1873', 200, 48.4],
    ['ponte-da-portela-velha', 200, 48.4],
    ['ponte-ferroviaria-da-portela', 239, 52.39],
  ] as const) {
    const w = way(id, 'bridge', 7, [[0, 0], [length, 0]]);
    for (const detail of [0, 1, 2] as const) {
      const mesh = draw(kit => buildWay(kit, w, (_x, _z, use) => use === 'foundation' ? 8 : 23, detail, 1934));
      const ray = new THREE.Ray(new THREE.Vector3(0, 12, 0.13), new THREE.Vector3(1, 0, 0));
      const hit = new THREE.Vector3(), faces = new Set<number>();
      mesh.each((t, m) => {
        if (m === 'wallDressed' && ray.intersectTriangle(t.a, t.b, t.c, false, hit) && Math.abs(hit.x - length / 2) < 90)
          faces.add(Math.round(1000 * hit.x));
      });
      const xs = [...faces].sort((a, b) => a - b);
      assert.equal(xs.length, 6, id);
      for (let i = 0; i < 3; i++)
        assert.ok(Math.abs((xs[2 * i] + xs[2 * i + 1]) / 2000 - length / 2 - (i - 1) * pitch) < 0.002, id);
    }
  }
});

test('the early bridge has a six metre clear deck between battered coping stones', () => {
  const w = way('ponte-afonsina', 'bridge', 6, [[0, 0], [243, 0]], { from: 1131 });
  const land: Ground = () => 13.6;
  for (const year of [1185, 1500]) {
    const floor = deckOf(w, land, [], year);
    const mesh = draw(kit => buildWay(kit, w, land, 0, year));
    const deck = floor(12, 0)!;
    for (const k of [-1, 1]) {
      assert.ok(Math.abs(topAt(mesh, 12, k * 2.99) - deck) < 0.002);
      const inner = topAt(mesh, 12, k * 3.04);
      const centre = topAt(mesh, 12, k * 3.42);
      assert.ok(inner > deck + 1.24 && centre > inner + 0.09);
      assert.ok(Math.abs(topAt(mesh, 12, k * 3.79) - inner) < 0.03);
      assert.equal(floor(12, k * 3.86), null);
    }
    for (let x = 4; x < 26; x += 0.27) {
      assert.ok(Math.abs(topAt(mesh, x, 0.35) - floor(x, 0.35)!) < 0.002);
    }
  }
});

test('the timber bypass before the gate lands on the north road only in the 1500 scene', () => {
  const w = way('ponte-afonsina', 'bridge', 6, [[0, 0], [243, 0]], { from: 1131 });
  const land: Ground = (_x, z, use) => use === 'foundation' ? 9 : 13.6 + 0.01 * z;
  const floor = deckOf(w, land, [], 1500);
  assert.equal(deckOf(w, land, [], 1185)(2.12, 5), null);
  assert.equal(floor(-6.01, 17.45), null);
  assert.ok(Math.abs(floor(-6.01, 17.4)! - land(-6.01, 17.4)) < 0.001);
  for (const detail of [0, 1, 2] as const) {
    const mesh = draw(kit => buildWay(kit, w, land, detail, 1500));
    sound(mesh, 'timber bypass');
    assert.ok(mesh.faces < 15000);
    assert.ok(topAt(mesh, 2.12, -3.4) - topAt(mesh, 2.12, 3.4) > 0.7);
    for (const z of [2.99, 3.01, 3.4, 3.83, 3.85, 5.8, 7.53, 10.36, 14.7, 17.39]) for (const u of [-0.64, 0, 0.64]) {
      const x = 2.12 - 8.13 * Math.max(0, z - 6) / 11.4 + u;
      const h = floor(x, z);
      assert.ok(h != null && Math.abs(topAt(mesh, x, z, h + 0.5) - h) < 0.012, `at ${x},${z}, level ${detail}`);
    }
    for (const x of [2.12 - 1.29, 2.12 + 1.29]) {
      let foot = Infinity;
      mesh.each((t, material) => {
        if (material !== 'timberDark') return;
        for (const p of [t.a, t.b, t.c]) if (Math.abs(p.x - x) < 0.13 && Math.abs(p.z - 4.4) < 0.13) foot = Math.min(foot, p.y);
      });
      assert.ok(foot < land(x, 4.4, 'foundation'));
    }
  }
});

test('the older riverside wall starts at the tower corner and leaves the timber route clear', () => {
  const w = way('ponte-afonsina', 'bridge', 6, [[0, 0], [243, 0]], { from: 1131 });
  const land: Ground = () => 12.9;
  for (const detail of [0, 1, 2] as const) {
    const early = draw(kit => buildWay(kit, w, land, detail, 1185));
    const late = draw(kit => buildWay(kit, w, land, detail, 1500));
    for (const s of [0.12, 0.84, 3.21, 5.96]) {
      const x = -s * 0.4 - 0.34, z = 3.555 + s;
      assert.equal(topAt(early, x, z), -Infinity);
      assert.ok(Math.abs(topAt(late, x, z) - 13.7) < 0.002);
      assert.equal(topAt(late, x - 0.63, z), -Infinity);
    }
    assert.equal(topAt(late, -3.6, 4.52), -Infinity);
    assert.equal(topAt(late, -2.74, 10.1), -Infinity);
  }
});

test('the dirt approach meets the west sill and follows the walking surface', () => {
  const w = way('ponte-afonsina', 'bridge', 6, [[0, 0], [243, 0]], { from: 1131 });
  const lane = way('rua-da-sota-1500', 'lane', 6, [[-5.4, 20.75], [-8.22, 6.04]]);
  const land: Ground = (x, z) => 12.9 + z * 0.02 - x * 0.01;
  const floor = deckOf(w, land, [lane], 1500);
  const mesh = draw(kit => buildWay(kit, w, land, 0, 1500, [lane]));
  for (const [x, z] of [[-3.555, 3.815], [-4, 4.6], [-4.3, 5.3], [-4.8, 6.2]]) {
    const y = floor(x, z);
    assert.ok(y !== null && Math.abs(y - topAt(mesh, x, z, 14)) < 0.002);
  }
  assert.ok(Math.abs(topAt(mesh, -3.555, 3.765, 14) - floor(-3.555, 3.815)!) < 0.03);
  assert.equal(floor(-3.555, 8.6), null);
});

test('the early toll tower has two round portals and a lower segmental vault in 1500', () => {
  const w = way('ponte-afonsina', 'bridge', 6, [[0, 0], [243, 0]], { from: 1131 });
  for (const year of [1185, 1500]) for (const detail of [0, 1, 2] as const) {
    const mesh = draw(kit => buildWay(kit, w, () => 14.6, detail, year));
    sound(mesh, 'early toll tower');
    const clearance = (x: number, z = 0) => {
      const ray = new THREE.Ray(new THREE.Vector3(x, 15, z), new THREE.Vector3(0, 1, 0));
      const hit = new THREE.Vector3();
      let roof = Infinity;
      mesh.each(t => {
        if (ray.intersectTriangle(t.a, t.b, t.c, false, hit)) roof = Math.min(roof, hit.y);
      });
      return roof - 14.7;
    };
    const crown = year === 1500 ? 4.14 : 5.42;
    assert.ok(Math.abs(clearance(-3.555) - crown) < 0.01);
    for (const sign of [-1, 1]) {
      const shoulder = clearance(-3.555, sign * 1.21);
      assert.ok(shoulder < crown - 0.3 && shoulder > crown - 0.75);
      if (!detail) assert.ok(Math.abs(clearance(-2.10, sign * 1.42) - 3.10) < 0.01);
      const widthAt = (x: number) => {
        const ray = new THREE.Ray(new THREE.Vector3(x, 16, 0), new THREE.Vector3(0, 0, sign));
        const hit = new THREE.Vector3();
        let width = Infinity;
        mesh.each(t => {
          if (ray.intersectTriangle(t.a, t.b, t.c, false, hit)) width = Math.min(width, sign * hit.z);
        });
        return width;
      };
      assert.ok(Math.abs(widthAt(-3.555) - 1.575) < 0.015);
      for (const x of [-6.4, -0.8]) assert.ok(Math.abs(widthAt(x) - 1.32) < 0.005);
    }
    for (const x of [-6.4, -0.8]) assert.ok(Math.abs(clearance(x) - 3.30) < 0.02);
    const through = new THREE.Ray(new THREE.Vector3(1, 16.4, 0), new THREE.Vector3(-1, 0, 0));
    const hit = new THREE.Vector3();
    mesh.each(t => {
      if (through.intersectTriangle(t.a, t.b, t.c, false, hit)) assert.ok(hit.x < -7.3);
    });
  }
});

test('the early tower has paired window recesses and a shut west gate only in 1500', () => {
  const w = way('ponte-afonsina', 'bridge', 6, [[0, 0], [243, 0]], { from: 1131 });
  const land: Ground = () => 14.6;
  for (const year of [1185, 1500]) for (const detail of [0, 1, 2] as const) {
    const mesh = draw(kit => buildWay(kit, w, land, detail, year));
    const front = (u: number, y: number) => {
      const ray = new THREE.Ray(new THREE.Vector3(-3.555 + u, 14.7 + y, 6), new THREE.Vector3(0, 0, -1));
      const hit = new THREE.Vector3();
      let z = -Infinity;
      mesh.each(t => {
        if (ray.intersectTriangle(t.a, t.b, t.c, false, hit)) z = Math.max(z, hit.z);
      });
      return z;
    };
    for (const u of [-0.71, 0, 0.53]) {
      const z = front(u, 1.31);
      assert.ok(Math.abs(z - (year === 1500 ? 3.135 : 3.555)) < 0.024, `west gate ${year} LOD ${detail}: ${z}`);
    }
    assert.ok(front(0, 3.5) >= 3.55);
    if (detail < 2) {
      for (const u of [-0.35, 0.35]) assert.ok(Math.abs(front(u, 10.1) - 3.135) < 0.01);
      // The centre of each rounded head remains open above its shoulders.
      assert.ok(front(0.31, 10.73) < 3.14);
      assert.ok(front(0.49, 10.73) > 3.54);
      assert.ok(front(0, 10.1) > 3.58);
      assert.ok(front(0.35, 9.23) > 3.6);
    }
  }
});

test('the Manueline tower bears the narrow MNMC 827 relief above the entry until demolition', () => {
  const w = way('ponte-manuelina', 'bridge', 6.16, [[0, 0], [322, 0]], { from: 1513 });
  for (const year of [1570, 1777, 1873]) {
    const mesh = draw(kit => buildWay(kit, w, () => 20.7, 0, year));
    const box = new THREE.Box3();
    mesh.each((t, m) => {
      if (m === 'stoneOld') for (const v of [t.a, t.b, t.c])
        if (v.x > 0.09 && v.x < 0.34 && v.y > 26.4 && v.y < 28.8 && Math.abs(v.z) < 1) box.expandByPoint(v);
    });
    const size = box.getSize(new THREE.Vector3());
    assert.equal(box.isEmpty(), year === 1873);
    if (year < 1873) assert.ok(Math.abs(size.z - 1.175) < 0.001 && Math.abs(size.y - 1.9) < 0.001);
  }
});

test('the Portagem quay replaces only the first iron span by 1934', () => {
  const w = way('ponte-de-ferro', 'bridge', 7.5, [[0, 0], [217.4, 0]], { from: 1875 });
  for (const year of [1875, 1934]) for (const detail of [0, 1, 2] as const) {
    const mesh = draw(kit => buildWay(kit, w, () => 10, detail, year));
    const ray = new THREE.Ray(new THREE.Vector3(0, 14, 0.13), new THREE.Vector3(1, 0, 0));
    const hit = new THREE.Vector3(), faces = new Set<number>();
    mesh.each((t, m) => {
      if (m === 'wallFoot' && ray.intersectTriangle(t.a, t.b, t.c, false, hit) && hit.x > (year === 1934 ? 38 : 4) && hit.x < 213)
        faces.add(Math.round(100 * hit.x));
    });
    const xs = [...faces].sort((a, b) => a - b);
    const across = new THREE.Ray(new THREE.Vector3(16, 15, -12), new THREE.Vector3(0, 0, 1));
    let bank = false;
    mesh.each(t => { if (across.intersectTriangle(t.a, t.b, t.c, false, hit)) bank = true; });
    assert.equal(bank, year === 1934);
    assert.equal(xs.length, year === 1934 ? 12 : 14);
    assert.deepEqual(xs.filter((_, i) => !(i % 2)).map((x, i) => (x + xs[2 * i + 1]) / 200),
      [34.2, 66.2, 90, 113.8, 137.6, 165.6, 193.6].slice(year === 1934 ? 1 : 0));
  }
});

test('the city end of Santa Clara meets the raised side of the roundabout', () => {
  const b = way('ponte-de-santa-clara', 'bridge', 18, [[0, 0], [210, 0]], { from: 1954 });
  const street = way('rotunda-da-portagem', 'street', 13, [[0, -30], [0, 30]]);
  const streets = [b, street], ground = (_x: number, z: number) => 23.3 + z * 0.045;
  const floor = deckOf(b, ground, streets, 2026);
  const mesh = draw(kit => buildWay(kit, b, ground, 0, 2026, streets));
  const road = draw(kit => buildWay(kit, street, ground, 0, 2026, streets));
  for (const z of [-5, 0, 5]) {
    const y = topAt(mesh, 0.1, z);
    assert.ok(y > ground(0, z) + 0.06 && Math.abs(y - floor(0.1, z)!) < 0.04);
    assert.ok(topAt(road, 0.1, z) < y + 0.04);
  }
  assert.ok(Number.isFinite(topAt(road, -4.1, 0)));
});

test('the Santa Clara footways narrow onto both pavements of the offset avenue', () => {
  const b = way('ponte-de-santa-clara', 'bridge', 18, [[0, 0], [210, 0]], { from: 1954 });
  const avenue = way('avenida-joao-das-regras', 'street', 12, [[210, 0.4], [310, 0.4]]);
  const streets = [b, avenue], ground = () => 23;
  const floor = deckOf(b, ground, streets, 2026);
  for (const detail of [0, 1] as const) {
    const mesh = draw(kit => buildWay(kit, b, ground, detail, 2026, streets));
    for (const k of [-1, 1]) {
      assert.equal(floor(247.99, 0.4 + k * 6.1), null);
      for (const d of [0.05, 8, 23, 31, 37.99]) {
        const f = Math.max(0, d - 19) / 19, x = 210 + d;
        const u = 0.4 * f + k * (7.5 - 2.7 * f);
        const y = floor(x, u)!;
        assert.ok(y > floor(x, 0)! + 0.12);
        assert.ok(Math.abs(y - topAt(mesh, x, u)) < 0.01);
      }
    }
  }
});

test('the western Santa Clara kerbs coincide with the avenue before the pavements overlap', () => {
  const b = way('ponte-de-santa-clara', 'bridge', 18, [[0, 0], [210, 0]], { from: 1954 });
  const avenue = way('avenida-joao-das-regras', 'street', 12, [[210, 0.4], [310, 0.5]]);
  const streets = [b, avenue], ground = () => 23;
  const floor = deckOf(b, ground, streets, 2026);
  const road = 6 - pavingOf(avenue, 2026).side!;
  for (const detail of [0, 1] as const) {
    const mesh = draw(kit => buildWay(kit, b, ground, detail, 2026, streets));
    for (const d of [35.5, 36, 37, 37.9]) for (const side of [-1, 1]) {
      const centre = 0.4 + 0.001 * d, x = 210 + d;
      const inside = centre + side * (road - 0.02), outside = centre + side * (road + 0.02);
      const y = topAt(mesh, x, inside);
      assert.ok(topAt(mesh, x, outside) - y > 0.12);
      assert.ok(Math.abs(floor(x, outside)! - y - 0.13) < 0.01);
    }
  }
});

test('the uphill side of Portagem stays under the early paving without raising the gate', () => {
  const b = way('ponte-afonsina', 'bridge', 6, [[0, 0], [260, 0]], { from: 1131 });
  const land = (x: number, z: number) => 14.6 + Math.max(0, -z) * Math.max(0, Math.min(1, -x - 9)) * 0.1;
  for (const year of [1185, 1395, 1500]) {
    const floor = deckOf(b, land, [b], year);
    const mesh = draw(kit => buildWay(kit, b, land, 0, year, [b]));
    for (const x of [-10.2, -10, -9.8, -9.5, -9]) {
      const z = -2.6, y = floor(x, z)!;
      assert.ok(y > land(x, z));
      assert.ok(Math.abs(topAt(mesh, x, z) - y) < 0.006);
    }
    assert.ok(Math.abs(floor(-3, 0)! - 14.72) < 0.002);
  }
});

test('bank transitions keep the crown and walking height in the rendered mesh at every detail', () => {
  const crossings: [Street, Ground, number][] = [
    [way('ponte-afonsina', 'bridge', 6, [[0, 0], [260, 0]], { from: 1131 }),
      (x, z) => 14.6 + Math.max(0, -z) * Math.max(0, Math.min(1, -x - 9)) * 0.1, 1395],
    [way('brook', 'bridge', 4, [[0, 0], [20, 0]], { from: 1500 }),
      x => 20 + Math.max(0, -x) * 0.22, 1660],
  ];
  for (const [bridge, land, year] of crossings) {
    const floor = deckOf(bridge, land, [bridge], year);
    const span = bridgeKind(bridge).span(bridge, land, [bridge]);
    const start = span.path.spot(0).x;
    for (const detail of [0, 1, 2] as const) {
      const mesh = draw(kit => buildWay(kit, bridge, land, detail, year, [bridge]));
      for (const offset of [-3.3, -0.5, 0.1, 0.7, 1.3, 2.4, 3.8, 4.7]) {
        for (const z of [-0.6, 0, 0.6]) {
          const x = start + offset, y = floor(x, z);
          assert.ok(y !== null);
          assert.ok(Math.abs(topAt(mesh, x, z, y + 0.3) - y) < 0.02, bridge.id + ' ' + detail);
        }
      }
    }
  }
});

test('the Roman kerbs descend onto the landing and the joints leave a solid floor', () => {
  const b = way('ponte-romana', 'bridge', 6, [[0, 0], [290, 0]], { from: 50 });
  const ground = () => 12.7, floor = deckOf(b, ground, [b], 100);
  const mesh = draw(kit => buildWay(kit, b, ground, 0, 100, [b]));
  const span = bridgeKind(b).span(b, ground, [b]);
  for (const d of [0.05, 0.5, 1, 1.2, 1.5, 5]) for (const s of [d, span.L - d]) {
    const { x } = span.path.spot(s);
    const base = floor(x, 0)!;
    for (const z of [-2.4, -2.15, 0, 2.15, 2.4]) {
      assert.ok(Math.abs(topAt(mesh, x, z) - floor(x, z)!) < 0.012);
    }
    const edge = floor(x, 2.4)! - base;
    assert.ok(Math.abs(edge - 0.15 * Math.min(1, d / 1.2)) < 0.001);
  }
});

test('the paving meets the grade break on both ramps over a brook', () => {
  const b = way('ponte-da-runa', 'bridge', 4, [[0, 0], [21, 0]], { from: 900 });
  const ground = (x: number) => x < 0 ? 11 : x > 21 ? 10.7 : 10;
  const floor = deckOf(b, ground, [b], 1500);
  for (const detail of [0, 1, 2] as const) {
    const mesh = draw(kit => buildWay(kit, b, ground, detail, 1500, [b]));
    for (let x = -2; x < 24; x += 0.14) {
      assert.ok(Math.abs(topAt(mesh, x, 0.2) - floor(x, 0.2)!) < 0.008);
    }
  }
});

test('the 1777 quay stays below the portal floor across the clear roadway, including distant tiles', () => {
  const q = wall('quay-portagem', 'quay', [[-443, 150.7], [-363.1, 208.5], [-357.1, 215.3], [-299.2, 268.2]],
    { height: 1.4, thick: 1.2, teeth: false });
  // An upstream high spot raises the coping of the adjoining run.
  const land = (x: number) => x < -364 ? 21.3 : 20.9;
  for (const detail of [0, 1, 2] as const) {
    const mesh = draw(kit => buildWall(kit, q, land, detail, 1777));
    let inside = 0, outside = 0;
    for (let i = -48; i <= 48; i++) {
      const t = i / 10;
      // Follow both surveyed segments across the bend.
      const d = t - 2.98;
      const y = topAt(mesh, -357.1 + (d < 0 ? 0.662 : 0.738) * d, 215.3 + (d < 0 ? 0.75 : 0.675) * d);
      if (Math.abs(t) <= 3.08) {
        assert.ok(y <= 21 && y > 19, `quay top ${y} at ${t}, LOD ${detail}`);
        inside++;
      } else if (y > 21 && Number.isFinite(y)) outside++;
    }
    assert.ok(inside > 55 && outside > 5);
  }
});

test('the iron bridge leaves a clear crossing for the Lousã line only after its arrival', () => {
  const w = way('ponte-de-ferro', 'bridge', 7.5, [[0, 0], [217, 0]], { from: 1875 });
  for (const year of [1875, 1934]) for (const detail of [0, 1] as const) {
    const mesh = draw(kit => buildWay(kit, w, () => 21.5, detail, year));
    const hits = (x: number) => {
      const ray = new THREE.Ray(new THREE.Vector3(x, 22.58, -5), new THREE.Vector3(0, 0, 1));
      let found = false;
      mesh.each(t => { if (ray.intersectTriangle(t.a, t.b, t.c, false, new THREE.Vector3())) found = true; });
      return found;
    };
    for (const x of [2.4, 4.65, 7.1]) assert.equal(hits(x), year === 1875);
    assert.ok(hits(12));
    if (!detail) {
      assert.ok(mesh.names.includes('bronzeWorn'));
      assert.ok(mesh.faces < 15000, String(mesh.faces));
    }
  }
});

test('fractures and runoff remain on the faces of the parapet and out of the walking lane', () => {
  const w = way('ponte-romana', 'bridge', 6, [[0, 0], [300, 0]], { from: 50 });
  const mesh = draw(kit => buildWay(kit, w, () => 12, 0, 100));
  const types = new Set<string>();
  mesh.each((t, m) => {
    if (!['foot', 'rubbleGrey'].includes(m) || t.a.y < 12.9) return;
    // The top of the parapet is at 13.75 m. Broader recessed
    // flake faces and the lighter tails below it must both be present.
    if (m === 'rubbleGrey') types.add(t.a.y > 13.62 ? 'chip' : 'runoff');
    for (const p of [t.a, t.b, t.c]) assert.ok(Math.abs(p.z) > 2.45 && Math.abs(p.z) < 3.1);
  });
  assert.deepEqual(types, new Set(['chip', 'runoff']));
});

test('the side gate opens onto the Rossio until the tower disappears, with a walkable floor at the turn', () => {
  const w = way('ponte-manuelina', 'bridge', 6.16, [[0, 0], [322, 0]], { from: 1513 });
  const land = () => 20.7;
  for (const year of [1570, 1660, 1777, 1873]) {
    const mesh = draw(kit => buildWay(kit, w, land, 0, year)), deck = deckOf(w, land, [], year);
    const clear = (dx: number, dz: number) => {
      const start = new THREE.Vector3(-9.49, 22.65, 0), ray = new THREE.Ray(start, new THREE.Vector3(dx, 0, dz)), hit = new THREE.Vector3();
      let free = true;
      mesh.each(t => { if (ray.intersectTriangle(t.a, t.b, t.c, false, hit) && hit.distanceTo(start) < 11) free = false; });
      return free;
    };
    assert.ok(clear(1, 0));
    assert.equal(clear(-1, 0), year === 1873);
    if (year === 1873) { assert.equal(deck(-9.49, -7), null); continue; }
    assert.ok(clear(0, -1));
    for (let d = 0; d < 12.35; d += 0.25) {
      const y = deck(-9.49, -d);
      assert.ok(y !== null && Math.abs(topAt(mesh, -9.49, -d, 21.3) - y) < 0.01);
    }
    assert.equal(deck(-9.49, -12.5), null);
  }
});

test('both landings of the O meet the walkable ramps and the parapet turns without a gap', () => {
  const w = way('ponte-manuelina', 'bridge', 6.16, [[0, 0], [322, 0]], { from: 1513 });
  const land = () => 12, deck = deckOf(w, land, [], 1777);
  for (const detail of [0, 1, 2] as const) {
    const mesh = draw(kit => buildWay(kit, w, land, detail, 1777));
    for (const side of [-1, 1]) {
      for (const d of [9.5, 10.6, 10.9, 11.1, 13, 17]) {
        const y = deck(322, side * d);
        assert.ok(y !== null && Math.abs(topAt(mesh, 322, side * d) - y) < 0.015);
      }
      const hit = new THREE.Vector3();
      for (const dx of [-11, -10.5, -10, -9, 9, 10, 10.5, 11]) {
        const ray = new THREE.Ray(new THREE.Vector3(322 + dx, 20.17, 0), new THREE.Vector3(0, 0, side));
        let wall = false;
        mesh.each(t => { if (ray.intersectTriangle(t.a, t.b, t.c, false, hit) && Math.abs(hit.z) < 10) wall = true; });
        assert.ok(wall, `missing parapet at ${dx} / ${side} / ${detail}`);
      }
    }
  }
});

test('the pedestrian Portela retains independent riveted trusses with no overhead ties', () => {
  const w = way('ponte-da-portela-velha', 'bridge', 7.5, [[0, 0], [200, 0]], { from: 1945 });
  const mesh = draw(kit => buildWay(kit, w, () => 12, 0, 2026));
  sound(mesh, 'pedestrian Portela');
  assert.ok(mesh.faces < 15000, String(mesh.faces));
  assert.ok(mesh.names.includes('yellow'));
  for (let n = 0; n < 4; n++) {
    const s = 3.2 + n * 48.4;
    const floor = topAt(mesh, s + 24.2, 0.66);
    for (const k of [-1, 1]) {
      assert.ok(topAt(mesh, s + 24.2, k * 3.5) > floor + 4.8);
      assert.ok(Math.abs(topAt(mesh, s + 24.2, k * 1.9) - floor) < 0.03);
    }
  }
});

test('the approach walls of Portela stop before the rising chord on either bank', () => {
  for (const [id, from, year, material] of [
    ['ponte-da-portela-1873', 1873, 1934, 'wallDressed'],
    ['ponte-da-portela-velha', 1945, 2026, 'concrete'],
  ] as const) {
    const w = way(id, 'bridge', 7.5, [[0, 0], [197.6, 0]], { from });
    const mesh = draw(kit => buildWay(kit, w, () => 22, 0, year));
    const tips = [0, 0];
    mesh.each((t, m) => {
      if (m !== material) return;
      for (const p of [t.a, t.b, t.c]) {
        if (Math.abs(p.z) < 3.28 || p.y < 22.5 || Math.min(p.x, 197.6 - p.x) > 20) continue; // the approaches, not the river piers
        const end = p.x > 98.8 ? 1 : 0;
        tips[end] = Math.max(tips[end], end ? 197.6 - p.x : p.x);
      }
    });
    for (const x of tips) assert.ok(Math.abs(x - 2) < 0.01, `${id}: ${x}`);
  }
});

test('Portela has raised polygonal trusses in both historical scenes', () => {
  const w = way('ponte-da-portela-1873', 'bridge', 7, [[0, 0], [200, 0]], { from: 1873 });
  for (const year of [1873, 1934]) {
    const mesh = draw(kit => buildWay(kit, w, () => 12, 0, year));
    sound(mesh, 'Portela');
    assert.ok(mesh.faces < 15000, `Portela: ${mesh.faces}`);
    // Each of the two rivet rows runs across the inclined splice plate.
    const tips = new Set<string>();
    mesh.each((t, material) => {
      if (material !== 'dark') return;
      for (const v of [t.a, t.b, t.c]) {
        if (v.x > 4 && v.x < 6 && v.z > 3.2 && v.z < 3.22) tips.add([v.x, v.y].join(','));
      }
    });
    // The central head of each row has a raised tip and two rim points on this section.
    assert.equal(tips.size, 6);
    const centre = topAt(mesh, 27.25, 3.28);
    assert.ok(centre > topAt(mesh, 3, 3.28) + 3);
    assert.ok(Math.abs(centre - topAt(mesh, 23, 3.28)) < 0.1);
    assert.ok(mesh.names.includes('timberWorn'));
  }
});

test('the river face of the offset toll tower reaches the water with its centre on the bank', () => {
  const bank: Ground = (x, z, use) => use === 'foundation' && x >= -0.05 && z < -6 ? 12 : 21;
  const bridge = way('ponte-manuelina', 'bridge', 6, [[0, 0], [322, 0]], { from: 1513 });
  const mesh = draw(kit => buildWay(kit, bridge, bank, 0, 1660));
  const ray = new THREE.Ray(new THREE.Vector3(2, 11.9, -7), new THREE.Vector3(-1, 0, 0)), hit = new THREE.Vector3();
  let found = false;
  mesh.each(t => {
    if (ray.intersectTriangle(t.a, t.b, t.c, false, hit) && Math.abs(hit.x) < 0.01) found = true;
  });
  assert.ok(found);
});

test('the lower girders meet the pier tops on both level and sloping spans', () => {
  const ground: Ground = x => x < 1 ? 26 : x > 235 ? 22 : 15;
  for (const [id, width, length, rib, stations] of [
    ['ponte-ferroviaria-da-portela', 6, 239, 1.86, [67.11, 119.5, 171.89].map(s => s / 239)],
    // LNEC 49P016, four spans centred on the model line.
    ['ponte-rainha-santa-isabel', 30, 360, 5.4, [0, 45.3, 231.3, 281.93, 327.23].map(s => (16.385 + s) / 360)],
  ] as const) {
    const bridge = way(id, 'bridge', width, [[0, 0], [length, 0]]);
    const mesh = draw(kit => buildWay(kit, bridge, ground, 0, 2026));
    for (const s of stations) {
      // Just inside the span to avoid the seam between the two beams.
      const ray = new THREE.Ray(new THREE.Vector3(length * s + 0.02, 0, rib), new THREE.Vector3(0, 1, 0));
      const hit = new THREE.Vector3(), normal = new THREE.Vector3();
      let top = Infinity, bottom = Infinity;
      mesh.each(t => {
        if (!ray.intersectTriangle(t.a, t.b, t.c, false, hit)) return;
        if (t.getNormal(normal).y > 0) top = Math.min(top, hit.y);
        else bottom = Math.min(bottom, hit.y);
      });
      assert.ok(Math.abs(top - bottom) < 0.01, `${id} at ${s}: pier ${top}, girder ${bottom}`);
    }
  }
});

test('the hypothesised repair replaces four Roman openings with three between fixed bearings', () => {
  const field = (year: number) => earlyArches(0, 322, () => 14.7, year);
  const old = field(100), rebuilt = field(1500), later = manuelineArches(0, 1513);
  assert.equal(old.length, 18);
  for (const year of [650, 1000, 1185]) assert.deepEqual(field(year), old);
  assert.equal(rebuilt.length, 17);
  const station = (a: typeof old[number]) => [a.s, a.half];
  assert.deepEqual(old.slice(0, 3).map(station), later.slice(0, 3).map(station));
  assert.deepEqual(rebuilt.slice(0, 7).map(station), later.slice(0, 7).map(station));
  assert.deepEqual(old.slice(7), rebuilt.slice(6));
  assert.ok(Math.abs((rebuilt[3].top - rebuilt[3].half) - (rebuilt[4].top - rebuilt[4].half) - 2.2) < 1e-6);
});

test('the 1781 dimension chain ends at 307.78 m and distinguishes chord from diameter', () => {
  const a = manuelineArches(0, 1660);
  assert.equal(a.length, 13);
  assert.deepEqual(a.map(v => Math.round(v.half * 200)), [1166, 1166, 1056, 858, 1364, 1210, 1100, 1496, 924, 1408, 1650, 1562, 968]);
  assert.ok(Math.abs(a[12].s + a[12].half - 307.78) < 1e-6);
  assert.ok(Math.abs((a[6].s + a[6].half + a[7].s - a[7].half) / 2 - 148.94) < 1e-6);
  assert.deepEqual(a.filter(v => v.radius! > v.half).map(v => Math.round(v.radius! * 200)), [1716, 1450, 1760, 1892]);
});

test('the small relief arch appears inside pier 12 and the first road is 6.16 m clear', () => {
  const w = way('ponte-manuelina', 'bridge', 6, [[0, 0], [322, 0]], { from: 1513 });
  for (const year of [1570, 1660, 1777, 1873]) for (const detail of [0, 1, 2] as const) {
    const mesh = draw(kit => buildWay(kit, w, () => 10, detail, year));
    const through = (x: number, y: number) => {
      const ray = new THREE.Ray(new THREE.Vector3(x, y, -12), new THREE.Vector3(0, 0, 1));
      const hit = new THREE.Vector3();
      let free = true;
      mesh.each(t => { if (free && ray.intersectTriangle(t.a, t.b, t.c, false, hit)) free = false; });
      return free;
    };
    assert.equal(through(288.2, 15.4), year >= 1777);
    if (!detail) {
      const marks = new Set<number>();
      mesh.each((t, material) => {
        if (material !== 'stoneDark') return;
        for (const p of [t.a, t.b, t.c]) if (p.x > 25.9 && p.x < 26.6 && p.z > 3.84 && p.z < 3.86)
          marks.add(Math.round((p.y - 15.27) * 10) / 10 || 0);
      });
      assert.deepEqual([...marks].sort(), year === 1873 ? [0, 1, 2, 3, 4, 5] : []);
    }
    for (const x of [284, 292]) assert.equal(through(x, 15.4), false);
    assert.ok(through(272.47, 16.0));
    assert.equal(through(272.47, 16.5), false);
    for (const k of [-1, 1]) {
      // Measure just inside the wall, below the 4 cm overhang of the coping.
      const surface = topAt(mesh, 35, k * 3.07, 20.47);
      const kerb = year === 1873 && detail < 2 ? 0.13 : 0;
      assert.ok(Math.abs(surface - (19.69 + kerb)) < 0.01, `${year}, detail ${detail}, side ${k}, surface ${surface}`);
      assert.ok(topAt(mesh, 35, k * 3.09) > 20.62);
    }
  }
});

test('the main bridge before the late relief arch has thirteen openings', () => {
  // Thirteen main arches to the round place, a causeway with twelve small ones past it
  const line: P[] = [[-346, 205], [-441, 335], [-536, 465]], low: Ground = (x, z) => { const s = ((x + 346) * -190 + (z - 205) * 260) / 322; return s < 0 ? 17 - s * 0.25 : s < 322 ? 12.5 : 14; }, w = way('ponte-manuelina', 'bridge', 6, line, { from: 1513 }), deck = deckOf(w, low);
  const b = draw((kit) => buildWay(kit, w, low, 0, 1660)), at = (s: number, d: number): P => [-346 + (-190 * s - 260 * d) / 322, 205 + (260 * s - 190 * d) / 322], ray = new THREE.Ray(), hit = new THREE.Vector3(), open: boolean[] = [];
  for (let s = 1; s < 309; s += 0.5) { const [x, z] = at(s, 30), [e, f] = at(s, -30); ray.set(new THREE.Vector3(x, 15.2, z), new THREE.Vector3(e - x, 0, f - z).normalize()); let free = true; b.each((t) => { if (free && ray.intersectTriangle(t.a, t.b, t.c, false, hit)) free = false; }); open.push(free); }
  assert.equal(open.filter((v, i) => v && !open[i - 1]).length, 13, 'arches to the round place');
  const [x, z] = at(322, 7); assert.ok(Math.abs(deck(x, z)! - 19.67) < 0.1, 'the round place is as high as the bridge'); assert.equal(deck(...at(200, 7)), null, 'beside the bridge there is nothing');
  assert.ok(Math.abs(topAt(b, ...at(-6, 0)) - 35) < 1.5, 'the toll tower stands at its head'); assert.ok(topAt(draw((kit) => buildWay(kit, w, low, 1, 1873)), ...at(-6, 0)) < 22, 'and is gone after 1857');
});
test('the land comes through no street and no square, however broken', () => {
  // a mesh of ten-metre cells with ridges as sharp as the hill has
  const C = 10, knot = (i: number, j: number) => 30 + Math.sin(i * 12.9 + j * 78.2) * 1.6 + i * 0.9;
  const mesh: Ground = (x, z) => { const i = Math.floor(x / C), j = Math.floor(z / C), a = x / C - i, b = z / C - j; return a + b < 1 ? knot(i, j) + (knot(i + 1, j) - knot(i, j)) * a + (knot(i, j + 1) - knot(i, j)) * b : knot(i + 1, j + 1) + (knot(i, j + 1) - knot(i + 1, j + 1)) * (1 - a) + (knot(i + 1, j) - knot(i + 1, j + 1)) * (1 - b); };
  const street = draw((kit) => buildWay(kit, way('s', 'street', 6, [[-55, 3], [70, 41]]), mesh, 0, 1777)), square = draw((kit) => buildWay(kit, all[4], mesh, 0, 1777)); let under = 0, seen = 0;
  for (let k = 0.02; k < 0.98; k += 0.011) for (const u of [-2.6, -1, 0.4, 2.2]) { const x = -55 + 125 * k - 38 * u / 130.6, z = 3 + 38 * k + 125 * u / 130.6; seen++; if (topAt(street, x, z) < mesh(x, z)) under++; }
  for (let x = 1; x < 20; x += 0.9) for (let z = 6; z < 22; z += 0.9) { seen++; if (topAt(square, x, z) < mesh(x, z)) under++; }
  assert.ok(under < seen * 0.01, `${under} of ${seen} places lie bare`);
});
test('where a greater way lies over a lesser, only the greater is drawn', () => {
  const main = way('main', 'road', 10, [[-50, 0], [50, 0]]), side = way('side', 'lane', 3, [[0, -40], [0, 0]]), alone = draw((kit) => buildWay(kit, side, hill, 0, 1660)), met = draw((kit) => buildWay(kit, side, hill, 0, 1660, [main, side]));
  assert.ok(topAt(alone, 0, -2) > 0 && topAt(met, 0, -2) === -Infinity, 'the lane under the road'); assert.ok(topAt(met, 0, -10) > 0, 'the lane before it'); assert.ok(topAt(met, 0, -4.9) > 0, 'no gap between them');
});
test('water runs through under the arches', () => {
  const ray = new THREE.Ray(), hit = new THREE.Vector3();
  for (const [id, from, year] of bridges.slice(0, 3)) {
    const b = draw((kit) => buildWay(kit, way(id, 'bridge', 6, over, { from }), hill, 0, year)); let open = 0;
    for (let x = -480; x <= -320; x++) { const z = 10 + (x + 290) * -20 / 220; ray.set(new THREE.Vector3(x + 1, 5, z + 20), new THREE.Vector3(-0.0905, 0, -0.9959).normalize()); let free = true; b.each((t) => { if (free && ray.intersectTriangle(t.a, t.b, t.c, false, hit)) free = false; }); if (free) open++; }
    assert.ok(open > 55, `${id}: ${open} m of 160 open`);
  }
});

const ring: P[] = [[-60, -40], [60, -40], [70, 50], [-50, 60]];
const walls: [Wall, number][] = [
  [wall('town', 'town', ring, { closed: true, gates: [{ id: 'g', at: [0, -40], width: 3, height: 4, arch: 'horseshoe', towers: 5 }], towers: [{ at: [60, -40], shape: 'round', size: 7, up: 3 }, { at: [70, 50], shape: 'five', size: 9, up: 8 }, { at: [10, 54.5], shape: 'half', size: 6, up: 2 }, { at: [-55, 10], shape: 'square', size: 6, up: 3 }] }), 1000],
  [wall('almedina', 'town', ring, { closed: true, gates: [{ id: 'almedina', at: [0, -40], width: 3, height: 4.1, arch: 'horseshoe' }] }), 1660],
  [wall('ruin', 'town', ring, { teeth: false }), 1777], [wall('castle', 'castle', ring, { closed: true }), 1185], [wall('garden', 'garden', ring, { closed: true, height: 2.4, thick: 0.5, teeth: false }), 1777],
  [wall('quay', 'quay', [[-295, -80], [-298, 80]], { height: 0.6, thick: 1.4, teeth: false }), 1934], [wall('aqueduct', 'aqueduct', [[-100, 0], [150, 20]], { height: 5, thick: 2, teeth: false }), 1660]];
test('every kind of wall is drawn soundly, and the same each time', () => {
  for (const [w, year] of walls) for (const d of [0, 1, 2] as const) { const a = draw((kit) => buildWall(kit, w, hill, d, year)); sound(a, `${w.id}/${d}`); if (!d) assert.deepEqual(a.at, draw((kit) => buildWall(kit, w, hill, d, year)).at, w.id); }
});
test('a wall stands in the ground and as high over it as it should', () => {
  const d = draw((kit) => buildWall(kit, walls[0][0], hill, 0, 1000));
  for (const [x, z] of [[-30, -40], [30, -40], [-20, 57.3], [66, 14]]) { const h = topAt(d, x, z) - hill(x, z); assert.ok(h > 6 && h < 11.5, `${h} m at ${x},${z}`); }
});
test('one can walk through a gate', () => {
  const hit = new THREE.Vector3();
  for (const [w, year] of walls.slice(0, 2)) {
    const d = draw((kit) => buildWall(kit, w, hill, 0, year));
    // (the way under the tower of Almedina runs askew)
    const skew = w.id === 'almedina' ? 2.2 / 8.3 : 0;
    for (const x of [-0.5, 0, 0.5]) { const ray = new THREE.Ray(new THREE.Vector3(x - 9.4 * skew, hill(0, -40) + 1.6, -58), new THREE.Vector3(skew, 0, 1).normalize()); d.each((t, name) => { if (ray.intersectTriangle(t.a, t.b, t.c, false, hit)) assert.ok(hit.z > -20, `${w.id}: ${name} at ${hit.toArray().map((v) => v.toFixed(1))}`); }); }
  }
});
test('the parts of a wall make the whole of it', () => {
  const w = walls[0][0], whole = draw((kit) => buildWall(kit, w, hill, 1, 1000)).faces, parts = wallParts(w).map((part) => draw((kit) => buildWall(kit, w, hill, 1, 1000, part)).faces);
  assert.ok(parts.length > 1); assert.equal(parts.reduce((s, n) => s + n, 0), whole);
});

test('the dark rhombs on the main street lie on its paving all over, also where the land is rounded', () => {
  const round: Ground = (x, z) => 30 - x * 0.03 + Math.cos(z / 3) * 0.25 + Math.sin(x / 7) * 0.2, main = way('rua-ferreira-borges', 'street', 8.5, [[-40, 80], [40, 80]]);
  const d = draw((kit) => buildWay(kit, main, round, 0, 2026)), tops: THREE.Triangle[] = [], net: THREE.Vector3[] = [];
  d.each((t, name) => { const n = t.getNormal(new THREE.Vector3()); if (n.y < 0.5) return; if (name === 'setts') tops.push(t.clone()); else if (name === 'settsDark' && [t.a, t.b, t.c].every((p) => Math.abs(p.z - 80) < 2.4)) net.push(t.getMidpoint(new THREE.Vector3())); });
  assert.ok(net.length > 100, `${net.length} pieces of the net`);
  const under = net.filter((p) => { for (const t of tops) { const flat = new THREE.Triangle(...[t.a, t.b, t.c].map((q) => new THREE.Vector3(q.x, 0, q.z)) as [THREE.Vector3, THREE.Vector3, THREE.Vector3]), at = new THREE.Vector3(p.x, 0, p.z); if (!flat.containsPoint(at)) continue; const b = flat.getBarycoord(at, new THREE.Vector3())!; if (t.a.y * b.x + t.b.y * b.y + t.c.y * b.z > p.y - 0.004) return true; } return false; });
  assert.equal(under.length, 0, `${under.length} of ${net.length} pieces of the net are under the paving`);
});

test('a stair ends at the edge of the street it comes to, and goes on to the end of a lane that it carries on', () => {
  const slope: Ground = (x) => 40 + x * 0.3, stair = way('stair', 'steps', 3, [[-20, 0], [0, 0]]), street = way('street', 'street', 8, [[0, -40], [0, 40]]), lane = way('lane', 'lane', 3, [[-20, 0], [-60, 0]]);
  for (const detail of [0, 1] as const) {
    const d = draw((kit) => buildWay(kit, stair, slope, detail, 1777, [stair, street, lane])); let low = Infinity, high = -Infinity, over = 0;
    d.each((t, name) => { if (name !== 'stoneOld') return; for (const p of [t.a, t.b, t.c]) { low = Math.min(low, p.x); high = Math.max(high, p.x); } });
    d.each((t) => { for (const p of [t.a, t.b, t.c]) if (p.x > -3.9 && p.y > slope(p.x, p.z) + 0.1) over++; });
    assert.ok(high < -3.8 && high > -4.4, `detail ${detail}: its treads reach ${high}`); assert.ok(low < -19.9, `detail ${detail}: it begins at ${low}`); assert.equal(over, 0, `detail ${detail}: something stands on the roadway`);
  }
});
