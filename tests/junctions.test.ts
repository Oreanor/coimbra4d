import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Ground, P, Street } from '../lib/town/city.ts';
import { junctionsOf } from '../lib/town/junctions.ts';
import { buildWay } from '../lib/town/ways.ts';
import { YEARS } from '../lib/town/years.ts';
import { pavingsOf } from '../lib/town/paving.ts';
import { AS, PALETTE } from '../lib/town/palette.ts';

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

test('Roman slabs vary in tone without switching surface or texture at random', () => {
  const street = way('cardo-maximus', 6, [[0, 0], [60, 0]]);
  for (const year of [100, 650]) {
    const p = pavingsOf([street], year).get(street)!;
    for (const name of p.slabs!) {
      assert.equal(AS[name] ?? name, p.way);
      for (const start of [1, 3, 5]) {
        const channel = (m: string) => parseInt(PALETTE[m].slice(start, start + 2), 16);
        assert.ok(Math.abs(channel(name) - channel(p.way)) <= 10);
      }
    }
  }
});

test('a pavement cut across a block boundary gets the same outer height from either worker', () => {
  // The lane is in the west block only. The knot at (0, 20) lies beyond
  // the grade of the road but its incident cells still carry pavement.
  const ways = [
    way('west', 4, [[-85, 2], [-50, 2]], 'lane'),
    way('crossing', 14, [[-40, 30.75], [50, 30.75]], 'road'),
  ];
  const west = junctionsOf(ways, () => 40, 1, 2026);
  const east = junctionsOf(ways, () => 40, 1, 2026);
  west.top(-1, 20);
  east.top(1, 20);
  assert.equal(west.top(0, 20), east.top(0, 20));
});

test('junctions spanning grid boundaries keep the same mesh after other approaches and ground samplers', () => {
  const street = way('winding', 14, Array.from({ length: 42 }, (_, i): P => [i * 6 - 200, -80 + 4 * Math.sin(i / 3)]));
  const crossing = way('crossing', 18, [[-85, -180], [-80, -80], [-77, 20]]);
  const ways = [street, crossing, way('diagonal', 8, [[-180, -10], [-81, -80], [25, -145]])];
  for (const detail of [0, 1] as const) {
    const render = (ground: Ground, warm: boolean) => {
      const net = junctionsOf(ways, ground, detail, 2026);
      if (warm) {
        net.draw(new MeshKit(), crossing, () => false);
        for (let x = 20; x >= -180; x -= 2) net.top(x, -80);
      }
      const kit = new MeshKit();
      net.draw(kit, street, () => false);
      return [...kit.finish()].map(([name, geometry]) => [
        name, geometry.getAttribute('position').array, geometry.getAttribute('normal').array,
      ]);
    };
    const first = render(hill, false);
    assert.ok(first.length > 0);
    assert.notDeepEqual(render((x, z) => hill(x, z) + 10, true), first);
    assert.deepEqual(render((x, z) => hill(x, z), true), first);
  }
});

test('a change in width does not lay a cross strip over a continuing street', () => {
  const a = way('rua-1', 8, [[-50, 0], [0, 0]], 'road');
  const b = way('rua-2', 3.8, [[26, 0], [0, 0]], 'lane');
  const ways = [a, b];
  for (const { year } of YEARS) {
    const plan = pavingsOf(ways, year), p = plan.get(a)!, q = plan.get(b)!;
    assert.equal(q.way, p.way, String(year));
    assert.equal(q.middle, p.middle, String(year));
    for (const detail of [0, 1, 2] as const) {
      const faces = draw(ways, detail, year);
      for (let x = -6; x <= 6; x += 0.25) {
        const material = seen(faces, x, 0.03).name;
        const allowed = detail === 0 && p.slabs ? p.slabs : [detail < 2 && p.middle || p.way];
        assert.ok(allowed.includes(material), `${year}, detail ${detail}, x = ${x}: ${material} instead of ${allowed}`);
      }
    }
  }
});

test('local streets share district paving, a through road and a surveyed walk retain their own', () => {
  const old = [{ ...known, id: 'alta', kind: 'town' as const, built: 1, floors: [2, 3] as const, plot: [6, 9] as const, outline: [[-90,-80],[90,-80],[90,80],[-90,80]] as P[] }];
  const roads = [way('first', 8, [[-50, 0], [0, 0]]), way('second', 4, [[0, 8], [40, 8]]),
    way('through', 7, [[0, -40], [0, 0]], 'road'), way('outer', 4, [[200, 0], [240, 0]]),
    way('rua-larga', 12, [[200, 0], [170, 0]]), way('rua-ferreira-borges', 11, [[0, 20], [40, 20]])];
  const plan = pavingsOf(roads, 2026, old);
  assert.deepEqual(roads.map(w => plan.get(w)!.way), ['cobbles', 'cobbles', 'asphalt', 'asphalt', 'cobbles', 'setts']);
  const gate = [way('town', 5, [[-10, 0], [0, 0]]), way('country', 5, [[0, 0], [300, 0]], 'road')];
  assert.equal(pavingsOf(gate, 1570).get(gate[0])!.way, 'cobbles');
});

test('surveyed routes sharing the same first stretch stay one colour until the fork', () => {
  const a = way('old-road', 5, [[-50, 20], [-25, 0], [0, 0]], 'road');
  const b = way('new-road', 7, [[0, 0], [-26, 0], [-50, -16]], 'road');
  const c = way('branch', 5, [[0, 0], [-8, 0], [-35, 18]], 'road');
  for (const streets of [[a, b, c], [c, b, a]]) {
    const plan = pavingsOf(streets, 1934);
    assert.equal(plan.get(a)!.way, 'asphalt');
    assert.equal(plan.get(c)!.way, 'cobbles');
  }
});

test('stone stops outside the turn of the kerbs at a minor lane off an asphalt street', () => {
  const ways = [way('avenida', 12.5, [[-50, 0], [50, 0]]), way('beco-lateral', 3, [[1, 0], [0, 40]], 'lane')];
  for (const detail of [0, 1] as const) {
    const faces = draw(ways, detail);
    for (let z = 0; z < 5.9; z += 0.25) assert.equal(seen(faces, 1 - z / 40, z).name, 'asphalt');
    assert.equal(seen(faces, 0.75, 10).name, 'cobbles');
  }
});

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
test('gravel, cobbles and asphalt share the smoothed approaches at a junction', () => {
  const crossing = [way('a', 10, [[-40, 0], [40, 0]]), way('b', 10, [[0, -40], [0, 40]])];
  const hollow: Ground = (x, z) => 40 - 0.4 * Math.max(0, 1 - Math.hypot(x, z) / 2);
  for (const year of [1873, 1934, 2026]) for (const detail of [0, 1] as const) {
    const net = junctionsOf(crossing, hollow, detail, year);
    assert.ok(net.covers(0, 0));
    assert.ok(Math.abs(net.top(0, 0) - net.top(8, 0)) < 0.1, `${year}/${detail}`);
  }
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

test('the uphill road at Portagem cannot raise half the Metrobus reservation above the quay', () => {
  const ways = [
    way('avenida-emidio-navarro-2025', 14, [[-336, 244], [-274, 244]]),
    way('avenida-emidio-navarro-cais', 10.5, [[-336, 262], [-274, 262]]),
    way('metrobus-cais', 7, [[-336, 254], [-274, 254]], 'road'),
  ];
  const bank: Ground = (_x, z) => 23.4 + Math.max(0, 248 - z) * 0.3;
  for (const detail of [0, 1] as const) {
    const net = junctionsOf(ways, bank, detail, 2026);
    for (const x of [-309, -304, -299]) {
      const centre = net.top(x, 254);
      for (const z of [252, 253, 255, 256]) {
        assert.ok(Math.abs(net.top(x, z) - centre) < 0.06);
      }
    }
  }
});

test('a strip of asphalt between unpaved edges goes on over a crossing with a street that has kerbs', () => {
  const late = (w: Street): Street => ({ ...w, from: 1955 }), ways = [late(way('estrada-da-beira', 10.5, [[-60, 0], [60, 0]])), late(way('rua-de-angola', 9.5, [[0, 0], [0, 60]])), late(way('estrada-de-coselhas', 7, [[-60, -40], [60, -40]], 'road'))];
  for (const detail of [0, 1] as const) {
    const faces = draw(ways, detail, 1960);
    for (let x = -50; x <= 50; x += 1.7) {
      assert.equal(seen(faces, x, 0.4).name, 'asphalt', `${detail}: ${x}`); assert.equal(seen(faces, x, -2.5).name, 'asphalt', `${detail}: ${x}`);
      assert.equal(seen(faces, x, -4.4).name, 'gravel', `${detail}: ${x}`); assert.equal(seen(faces, x, 4.4).name, 'gravel', `${detail}: ${x}`);
      assert.equal(seen(faces, x, -40.3).name, 'gravel'); assert.equal(seen(faces, x, -43).name, 'earth');
    }
  }
  assert.equal(seen(draw(ways, 2, 1960), 20, 0.4).name, 'asphalt');
});
