import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Ground, P, Street, Wall } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { buildWall, wallParts } from '../lib/town/walls.ts';
import { buildWay, deckOf, pavingOf } from '../lib/town/ways.ts';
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
test('the bridge of 1513 is as it was measured in 1781', () => {
  // fourteen arches to the round place, a causeway with twelve small ones past it
  const line: P[] = [[-346, 205], [-441, 335], [-536, 465]], low: Ground = (x, z) => { const s = ((x + 346) * -190 + (z - 205) * 260) / 322; return s < 0 ? 17 - s * 0.25 : s < 322 ? 12.5 : 14; }, w = way('ponte-manuelina', 'bridge', 6, line, { from: 1513 }), deck = deckOf(w, low);
  const b = draw((kit) => buildWay(kit, w, low, 0, 1660)), at = (s: number, d: number): P => [-346 + (-190 * s - 260 * d) / 322, 205 + (260 * s - 190 * d) / 322], ray = new THREE.Ray(), hit = new THREE.Vector3(), open: boolean[] = [];
  for (let s = 1; s < 306; s += 0.5) { const [x, z] = at(s, 30), [e, f] = at(s, -30); ray.set(new THREE.Vector3(x, 15.2, z), new THREE.Vector3(e - x, 0, f - z).normalize()); let free = true; b.each((t) => { if (free && ray.intersectTriangle(t.a, t.b, t.c, false, hit)) free = false; }); open.push(free); }
  assert.equal(open.filter((v, i) => v && !open[i - 1]).length, 14, 'arches to the round place');
  const [x, z] = at(322, 7); assert.ok(Math.abs(deck(x, z)! - 21) < 0.1, 'the round place is as high as the bridge'); assert.equal(deck(...at(200, 7)), null, 'beside the bridge there is nothing');
  assert.ok(Math.abs(topAt(b, ...at(-6, 0)) - 36.3) < 1.5, 'the toll tower stands at its head'); assert.ok(topAt(draw((kit) => buildWay(kit, w, low, 1, 1873)), ...at(-6, 0)) < 22, 'and is gone after 1857');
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
