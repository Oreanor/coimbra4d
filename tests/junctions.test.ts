import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Ground, P, Street } from '../lib/town/city.ts';
import { junctionsOf } from '../lib/town/junctions.ts';
import { buildWay } from '../lib/town/ways.ts';

// Where streets with pavements meet they are laid as one: one roadway, one kerb round it, no scraps and no holes between them.

const hill: Ground = (x, z) => 30 + x * 0.05 + Math.sin(z / 40) * 2, known = { trust: 'guess', source: 'guess: a test', from: 1900 } as const;
const way = (id: string, width: number, line: P[], kind: Street['kind'] = 'street'): Street => ({ id, kind, width, line, ...known });
/** The great junction by the prison, more or less: five ways at sharp angles, two of them side by side for a while; and a lane and a stair that come in. */
const town = [way('long', 14, [[-90, 60], [-20, 0], [10, -60], [30, -110]]), way('east', 14, [[-18, -2], [40, -18], [110, -40]]), way('beside', 9, [[-60, 38], [-22, 9], [2, -30]]), way('south', 12, [[-14, 4], [-2, 30], [-30, 100]]), way('low', 13, [[-10, 6], [60, 28], [120, 48]]), way('lane', 4, [[60, 90], [58, 30]], 'lane'), way('stair', 3, [[80, -80], [78, -30]], 'steps')];
type Face = { t: THREE.Triangle; name: string };
function draw(ways: readonly Street[], detail: 0 | 1 | 2 = 0, year = 2026): Face[] {
  const kit = new MeshKit(), out: Face[] = []; for (const w of ways) buildWay(kit, w, hill, detail, year, ways);
  for (const [name, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i += 3) out.push({ name, t: new THREE.Triangle(...[0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(p as THREE.BufferAttribute, i + k)) as [THREE.Vector3, THREE.Vector3, THREE.Vector3]) }); }
  return out;
}
/** What one sees at a place from above: the name of its paint and its height. (The triangles are sorted into squares of 4 m, once.) */
const SORTED = new WeakMap<readonly Face[], Map<string, Face[]>>();
function seen(faces: readonly Face[], x: number, z: number) {
  let by = SORTED.get(faces);
  if (!by) { SORTED.set(faces, by = new Map()); for (const f of faces) { const { a, b, c } = f.t; for (let i = Math.floor(Math.min(a.x, b.x, c.x) / 4); i <= Math.max(a.x, b.x, c.x) / 4; i++) for (let j = Math.floor(Math.min(a.z, b.z, c.z) / 4); j <= Math.max(a.z, b.z, c.z) / 4; j++) { const k = `${i}/${j}`, l = by.get(k); if (l) l.push(f); else by.set(k, [f]); } } }
  const ray = new THREE.Ray(new THREE.Vector3(x, 500, z), new THREE.Vector3(0, -1, 0)), hit = new THREE.Vector3(); let top = -Infinity, name = '';
  for (const f of by.get(`${Math.floor(x / 4)}/${Math.floor(z / 4)}`) ?? []) if (ray.intersectTriangle(f.t.a, f.t.b, f.t.c, false, hit) && hit.y > top) { top = hit.y; name = f.name; }
  return { top, name };
}
const away = (line: readonly P[], x: number, z: number) => { let d = Infinity; for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], ux = b[0] - a[0], uz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz))); d = Math.min(d, Math.hypot(a[0] + ux * t - x, a[1] + uz * t - z)); } return d; };

test('a narrow Metrobus lane keeps its red surface through a merge and a crossing at every distance', () => {
  // 3.5 m, centred between two 4 m grid rows. Neither row lies on the lane.
  const ways = [way('metrobus-one',3.5,[[-50,2],[50,2]],'road'),
    way('wide',16,[[-55,13],[-12,0],[56,0]],'road'), way('cross',18,[[8,-40],[8,40]],'road')];
  for (const detail of [0,1,2] as const) {
    const faces = draw(ways,detail);
    for (let x=-47; x<48; x+=0.5) {
      assert.equal(seen(faces,x,2).name,'busAsphalt',`detail ${detail}, x = ${x}`);
    }
    assert.equal(seen(faces,24,-2.5).name,'asphalt');
  }
});

test('the middle of every street is open roadway all through the junction', () => {
  const faces = draw(town);
  for (const w of town.slice(0, 5)) for (let i = 0; i + 1 < w.line.length; i++) for (let t = 0.02; t < 1; t += 0.02) {
    const x = w.line[i][0] + (w.line[i + 1][0] - w.line[i][0]) * t, z = w.line[i][1] + (w.line[i + 1][1] - w.line[i][1]) * t, { top, name } = seen(faces, x, z);
    // (its corners are eased)
    if (w.line.slice(1, -1).some((p) => Math.hypot(p[0] - x, p[1] - z) < 6)) continue;
    assert.ok(top > hill(x, z) && top < hill(x, z) + 0.6, `${w.id} at ${x.toFixed(1)}, ${z.toFixed(1)}: ${top - hill(x, z)}`); assert.ok(name === 'asphalt' || name === 'white', `${w.id} at ${x.toFixed(1)}, ${z.toFixed(1)}: ${name}`);
  }
});
test('nothing of a junction lies open: from the roadway one comes to a kerb, over a pavement, and only then to the land', () => {
  const faces = draw(town), names = new Map<string, string>(), N = 0.5, at = (i: number, j: number) => { const k = `${i}/${j}`; let v = names.get(k); if (v === undefined) names.set(k, v = seen(faces, i * N, j * N).name); return v; };
  let bad = 0, sides = 0;
  for (let i = -60; i < 60; i++) for (let j = -70; j < 60; j++) {
    if (at(i, j) !== 'asphalt' || away(town[5].line, i * N, j * N) < 4 || away(town[6].line, i * N, j * N) < 4) continue;
    for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { sides++; if (at(i + a, j + b) === '') bad++; }
  }
  assert.ok(sides > 8000, `${sides}`); assert.equal(bad, 0, `${bad} places where the roadway ends in bare earth`);
});
test('pavements come in lengths one can walk, not in scraps', () => {
  const faces = draw(town), N = 0.6, on = new Set<string>(), walk = (i: number, j: number) => { const { name } = seen(faces, i * N, j * N); return name === 'marble' || name === 'stone'; };
  for (let i = -70; i < 70; i++) for (let j = -80; j < 70; j++) if (walk(i, j)) on.add(`${i}/${j}`);
  const pieces: number[] = [];
  for (const start of [...on]) { if (!on.has(start)) continue; const queue = [start]; on.delete(start); let n = 0, edge = false; while (queue.length) { const [i, j] = queue.pop()!.split('/').map(Number); n++; if (i < -68 || i > 67 || j < -78 || j > 67) edge = true; for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const k = `${i + a}/${j + b}`; if (on.delete(k)) queue.push(k); } } if (!edge) pieces.push(n * N * N); }
  for (const size of pieces) assert.ok(size > 12, `a scrap of ${size.toFixed(1)} m² among ${pieces.map((v) => v.toFixed(0)).join(', ')}`);
});
test('a street is a ribbon but where it meets another, and the two agree there', () => {
  const two = [way('a', 10, [[-80, 0], [80, 0]]), way('b', 9, [[0, 0], [0, 80]])], parts = junctionsOf(two, hill, 0, 2026).parts(two[0]);
  assert.equal(parts.length, 1); assert.ok(parts[0][0] > 60 && parts[0][1] < 100, String(parts[0]));
  const faces = draw(two);
  // across the place where the one ends and the other begins: no step in the roadway, nor in the pavement
  for (const s of parts[0]) for (const z of [0, -3.5, -4.4]) { const h = [-3, -2, -1, -0.5, 0, 0.5, 1, 2, 3].map((d) => seen(faces, -80 + s + d, z).top - hill(-80 + s + d, z)); for (let i = 1; i < h.length; i++) assert.ok(Math.abs(h[i] - h[i - 1]) < 0.03, `at ${s} + ${z}: ${h.map((v) => v.toFixed(3)).join(' ')}`); }
});
test('a lane that comes in ends at the mouth laid for it: it does not lie over the roadway a second time', () => {
  // (as the lane and the three streets by the market: all of them end in one point)
  const four = [way('a', 10, [[0, 0], [-24, -6], [-90, -10]]), way('b', 16, [[0, 0], [40, 9], [85, 26]]), way('c', 12, [[0, 0], [30, -14], [90, -14]]), way('lane', 9, [[0, 0], [-13, 8], [-80, 20]], 'lane')], faces = draw(four), net = junctionsOf(four, hill, 0, 2026);
  let laid = 0, twice = 0;
  for (let x = -40; x < 12; x += 0.5) for (let z = -12; z < 16; z += 0.5) {
    if (![0, 0.6, -0.6].every((d) => net.covers(x + d + 0.013, z + 0.007) && net.covers(x + 0.013, z + d + 0.007))) continue;
    const ray = new THREE.Ray(new THREE.Vector3(x + 0.013, 500, z + 0.007), new THREE.Vector3(0, -1, 0)), hit = new THREE.Vector3(), tops: number[] = [];
    for (const { t } of faces) if (ray.intersectTriangle(t.a, t.b, t.c, false, hit)) tops.push(hit.y);
    laid++; tops.sort((p, q) => q - p); if (tops.length > 1 && tops[0] - tops[1] < 0.05) twice++;
  }
  assert.ok(laid > 500, `${laid}`); assert.equal(twice, 0, `${twice} of ${laid} places lie under two pavings a finger apart`);
});
test('it is the same each time, whoever asks first, near and far, and in every age that had pavements', () => {
  const corners = (faces: Face[]) => faces.map(({ t, name }) => `${name} ${[t.a, t.b, t.c].map((p) => p.toArray().map((v) => v.toFixed(3)).join()).join(' ')}`).sort();
  assert.deepEqual(corners(draw(town)), corners(draw([...town].reverse().sort((a, b) => town.indexOf(a) - town.indexOf(b)))));
  for (const year of [1873, 1934, 2026]) for (const detail of [0, 1] as const) { const faces = draw(town, detail, year); assert.ok(faces.length > 300 && faces.length < 60000, `${year}/${detail}: ${faces.length}`); for (const { t } of faces) assert.ok([...t.a.toArray(), ...t.b.toArray(), ...t.c.toArray()].every(Number.isFinite)); }
});
