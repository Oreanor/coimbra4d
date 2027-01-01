import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { matterOf, noShut } from '../src/world3d/landmarks/surface.ts';
import { latFrom01, lngFrom01, mercatorX01, mercatorY01 } from '../src/world3d/map/camera.ts';
import { simpleLit, standaloneUniforms } from '../src/world3d/map/simpleLit.ts';
import { mercatorX, mercatorY, tileCorner, tileSpan } from '../src/world3d/mercator.ts';
import { gridGround } from '../src/world3d/tiles/gridGround.ts';
import { waterLevelIn } from '../src/world3d/tiles/groundVector.ts';
import { driveTerrainHeight } from '../src/world3d/tiles/worldTile.ts';
import { FORUM, HOME, NEAR_ZOOM } from '../lib/coimbra.ts';
import { frameOf, groundFrom } from '../lib/town/build.ts';
import type { Ground, House, Monument, P, Street, Town as TownData, Wall } from '../lib/town/city.ts';
import { Crew, type FromWorker, type ToWorker } from '../lib/town/crew.ts';
import { markSides } from '../lib/town/streetSides.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { groundOn, reliefOf, TILE, type LandTile, type Water } from '../lib/town/relief.ts';
import { painted, TOLD } from '../lib/town/paint.ts';
import { wantsRows, withTiles } from '../lib/town/tiledRoofs.ts';
import { Builder, isBuilt, keyOf, PAINTS, PART, PARTS, plotsOf, SIDE, whole, type Built } from '../lib/town/squares.ts';
import { collectFlows, type Flow } from '../lib/town/flow.ts';
import { buildWall } from '../lib/town/walls.ts';
import { buildWay } from '../lib/town/ways.ts';
import { streetFloor } from '../lib/town/streetGrade.ts';
import { yardsOf } from '../lib/town/yards.ts';
import { YEARS } from '../lib/town/years.ts';

// The town is built by workers, on a copy of the land: it must be the same land and the same town.

// ---- the land ----

const GRID = 64, SPAN = tileSpan(NEAR_ZOOM);
/** Two tiles of hills by the forum with a pond, and a river that falls along its way, as the engine keeps them. */
const lands: LandTile[] = [0, 1].map((east) => {
  const heights = new Float32Array((GRID + 1) ** 2);
  for (let j = 0; j <= GRID; j++) for (let i = 0; i <= GRID; i++) heights[j * (GRID + 1) + i] = 40 + Math.sin((i + east * GRID) / 5) * 22 + Math.cos(j / 7) * 25;
  const bend = Array.from({ length: 60 }, (_, k) => [SPAN * k / 59, SPAN * (0.4 + 0.05 * Math.sin(k / 6))] as [number, number]), river = [...bend, ...bend.map(([x, z]) => [x, z + SPAN * 0.12] as [number, number]).reverse()];
  const box = (ring: [number, number][]) => [Math.min(...ring.map((p) => p[0])), Math.min(...ring.map((p) => p[1])), Math.max(...ring.map((p) => p[0])), Math.max(...ring.map((p) => p[1]))] as const;
  const pond: [number, number][] = [[SPAN * 0.2, SPAN * 0.35], [SPAN * 0.4, SPAN * 0.38], [SPAN * 0.3, SPAN * 0.6]];
  const waters: Water[] = [{ rings: [river], box: box(river), level: 20, profile: { span: SPAN, heights: Array.from({ length: 81 }, (_, k) => 24 - (k % 9) * 0.6 - Math.floor(k / 9) * 0.1) } }, { rings: [pond], box: box(pond), level: 31 }];
  return { tile: { x: HOME.x + east, y: HOME.y }, data: { dem: {}, ground: { driveHeights: heights, waterAreas: waters }, roadSurface: { triangles: [] } } };
});
/** WorldTiles.drawnGroundAt for a tile without streets, over degrees as TownMap asks it. */
const drawn: Ground = (x, z) => {
  const side = 1 / 2 ** NEAR_ZOOM, lng = lngFrom01(mercatorX01(FORUM[0]) + x / TILE * side), lat = latFrom01(mercatorY01(FORUM[1]) + z / TILE * side);
  for (const { tile, data: { ground } } of lands) {
    const [cx, cy] = tileCorner({ z: NEAR_ZOOM, ...tile }), a = mercatorX(lng) - cx, b = cy - mercatorY(lat);
    if (a < 0 || a >= SPAN || b < 0 || b >= SPAN) continue;
    return driveTerrainHeight(gridGround(ground.driveHeights, GRID, a / SPAN, b / SPAN), waterLevelIn(ground.waterAreas, a, b));
  }
  return 0;
};

test('the land a worker is given is the land that is drawn, to a tenth of a millimetre, in the water too', () => {
  const land = groundOn(structuredClone(reliefOf(lands, GRID)!)), N = 2 ** NEAR_ZOOM, west = (HOME.x - mercatorX01(FORUM[0]) * N) * TILE, north = (HOME.y - mercatorY01(FORUM[1]) * N) * TILE;
  let worst = 0, wet = 0;
  for (let k = 0; k < 40_000; k++) {
    const x = west + ((k * 0.618034) % 1) * TILE * 2, z = north + ((k * 0.7548777) % 1) * TILE, a = land(x, z), b = drawn(x, z);
    worst = Math.max(worst, Math.abs(a - b));
    if (Math.abs(b - 30.88) < 1e-9) wet++;
  }
  assert.ok(worst < 1e-4, `${worst} m`); assert.ok(wet > 100, `${wet} in the pond`);
  assert.equal(land(west - 5, north + 5), 0);
});
test('fixed tiles can discard the source DEM without changing relief or water', () => {
  const baked = lands.map(({ tile, data }) => ({ tile, data: { ...data, dem: null, bakedElevation: true as const } }));
  assert.deepEqual(reliefOf(baked, GRID), reliefOf(lands, GRID));
  assert.equal(reliefOf(baked, GRID * 2), null);
});
test('what a worker could not know of the land, it is not asked about', () => {
  const [a] = lands;
  assert.equal(reliefOf([{ ...a, data: { ...a.data, roadSurface: { triangles: [1] } } }], GRID), null);
  assert.equal(reliefOf([{ ...a, data: { ...a.data, dem: null } }], GRID), null);
  assert.equal(reliefOf(lands, GRID * 2), null);
});

// ---- the town ----

const known = { trust: 'guess', source: 'guess: a test', from: -1000 } as const, hill: Ground = (x, z) => x < -300 && x > -500 ? 3 : 30 + Math.max(-20, x * 0.1) + Math.sin(z / 40) * 4;
const way = (id: string, kind: Street['kind'], width: number, line: P[]): Street => ({ id, kind, width, line, ...known });
const bend: P[] = [[-290, 10], [-120, 40], [40, 20], [130, 160], [350, 210]];
const wall: Wall = { id: 'wall', kind: 'town', line: [[-200, -90], [60, -100], [160, 40]], height: 8, thick: 2.4, teeth: true, gates: [{ id: 'gate', at: [-20, -97], width: 3.4, height: 4.5, arch: 'round' }], towers: [{ at: [60, -100], shape: 'round', size: 6, up: 3 }], ...known };
const houses = Array.from({ length: 160 }, (_, k): House => { const x = (k % 20) * 34 - 330 + k % 7, z = Math.floor(k / 20) * 41 - 160 + k % 5; return { at: [x, z], turn: k * 37 % 360, w: 6 + k % 4, d: 9, floor: hill(x, z) + 0.4, foot: hill(x, z) - 0.5, floors: 1 + k % 3, seed: k * 7919 }; });
const monuments = Object.keys(MONUMENTS).filter((_, k) => k % 9 === 0).slice(0, 6).map((kind, k): Monument & { floor: number } => ({ id: `m${k}`, kind, at: [k * 90 - 200, 130 - k * 45], turn: k * 53, size: [24, 30, 16], floor: 42, ...known }));
const made: TownData = { year: 1873, streets: [way('road', 'road', 9, bend), way('lane', 'lane', 3, [[-60, -80], [-50, 30], [20, 140]]), way('steps', 'steps', 4, [[90, -60], [40, 20]]), way('square', 'square', 0, [[100, -120], [260, -110], [250, 30], [130, 10]]), way('ponte-ferro', 'bridge', 9, [[-290, 10], [-510, 30]])], walls: [wall], monuments, houses };
markSides(made.streets, made); // (as unpack does)

/** Reference drawing with one kit per object. Count static triangles and record the jets independently. */
function plainly(town: TownData, ground: Ground, detail: 0 | 1 | 2, flows: Map<string, Flow[]>) {
  const out = new Map<string, Map<string, number>>(), side = SIDE[detail], v = new THREE.Vector3();
  const curved = new Map<string, THREE.Vector3>();
  const put = (kit: MeshKit, to: THREE.Matrix4 | null, where: ((x: number, z: number) => string) | string) => {
    for (const [name, geometry] of kit.finish()) {
      const p = geometry.getAttribute('position');
      for (let i = 0; i < p.count; i += 3) {
        let x = 0, z = 0;
        for (let c = 0; c < 3; c++) { v.fromBufferAttribute(p, i + c); if (to) v.applyMatrix4(to); x += v.x / 3; z += v.z / 3; }
        const key = typeof where === 'string' ? where : where(x, z), bag = out.get(key) ?? new Map<string, number>();
        out.set(key, bag); bag.set(name, (bag.get(name) ?? 0) + 1);
      }
    }
  };
  const at = (x: number, z: number) => keyOf(detail, Math.floor(x / side), Math.floor(z / side));
  // the rows of tiles over the joints of a roof are bent the same way (lib/town/roofCaps.ts), and tiles lean the way their rows run (roofTiles.ts)
  const bent = () => new class extends MeshKit {
    protected override emitTriangle(p: THREE.Vector3, q: THREE.Vector3, r: THREE.Vector3, np: THREE.Vector3, nq: THREE.Vector3, nr: THREE.Vector3) {
      super.emitTriangle(p, q, r, np, nq, nr);
      if (this.bend) curved.set([this.material, ...[p, q, r].map((o) => o.toArray().map(Math.fround).join())].join('|'), np.clone());
    }
  }();
  // laid tiles and their rows keep the way they lean (lib/town/tiledRoofs.ts)
  const laid = (kit: MeshKit) => {
    for (const [name, list] of kit.parts) if (/^(cap)?tile/i.test(name)) for (let i = 0; i < list.length; i += 18)
      curved.set([name, ...[0, 6, 12].map((k) => list.slice(i + k, i + k + 3).map(Math.fround).join())].join('|'), new THREE.Vector3().fromArray(list, i + 3));
    return kit;
  };
  for (const house of town.houses) {
    const kit = bent(); buildHouse(kit, house, town.year, detail, ground);
    const caps = [...kit.parts.keys()].some((name) => name.startsWith('cap'));
    put(detail ? kit : laid(withTiles(kit, (held) => wantsRows(held, caps))), null, at(...house.at as [number, number]));
  }
  for (const it of town.monuments) {
    const a = it.turn * Math.PI / 180, back = it.size[1] / 2;
    const key = at(it.at[0] - Math.sin(a) * back, it.at[1] + Math.cos(a) * back), frame = frameOf(it.at, it.turn, it.floor);
    // Sculpted surfaces have their own corner normals. Keep the model's
    // first normal by ordered face, so a sharp edge at the same point
    // cannot borrow it. Flat faces still use the geometric cross product.
    const point = (p: THREE.Vector3) => p.clone().applyMatrix4(frame).toArray().map(Math.fround).join();
    const kit = new class extends MeshKit {
      protected override emitTriangle(p: THREE.Vector3, q: THREE.Vector3, r: THREE.Vector3,
        np: THREE.Vector3, nq: THREE.Vector3, nr: THREE.Vector3) {
        super.emitTriangle(p, q, r, np, nq, nr);
        if (np !== nq || np !== nr) {
          curved.set([this.material, point(p), point(q), point(r)].join('|'), np.clone().transformDirection(frame));
        }
      }
    }();
    if (!detail) {
      if (!flows.has(key)) flows.set(key, []);
      collectFlows(kit, flows.get(key)!, frame);
    }
    try { MONUMENTS[it.kind](kit, it, groundFrom(it.at, it.turn, it.floor, ground), detail, town.year); } catch { /* as far as it came */ }
    if (detail) { put(kit, frame, key); continue; }
    // near the eye the tiles are laid after it is built, in the metres of the town
    const turn = new THREE.Matrix3().setFromMatrix4(frame);
    put(laid(withTiles(kit, true, (p) => p.applyMatrix4(frame), (n) => n.applyMatrix3(turn))), null, key);
  }
  for (const it of town.walls) { const kit = new MeshKit(); buildWall(kit, it, ground, detail, town.year); put(kit, null, at); }
  // The top faces of a street share their normals across all its tiles.
  const streetNormals = new Map<string, THREE.Vector3>();
  for (const it of town.streets) if (isBuilt(it, town.year, ground)) {
    const kit = new MeshKit();
    buildWay(kit, it, ground, detail, town.year, town.streets, town.quarters);
    put(kit, null, at);
    if (it.kind === 'steps') continue;
    for (const [material, g] of kit.finish()) {
      // The deck and the approaches share the paving's slope. The bridge
      // masonry (including the tops of the parapets) keeps its own faces.
      if ((it.kind === 'bridge' || it.kind === 'square') &&
          !['asphalt', 'busAsphalt', 'marble', 'setts', 'settsDark', 'paving', 'slabPale', 'slabWorn'].includes(material)) continue;
      const p = g.getAttribute('position'), normal = g.getAttribute('normal');
      for (let i = 0; i < p.count; i++) if (normal.getY(i) >= 0.65) {
        const key = v.fromBufferAttribute(p, i).toArray().join();
        const sum = streetNormals.get(key) ?? new THREE.Vector3();
        streetNormals.set(key, sum.add(v.fromBufferAttribute(normal, i)));
      }
    }
  }
  return { counts: out, streetNormals, curved };
}
const counted = (built: Built) => { const all = new Map<string, number>(); for (const [paint, , count] of built.runs) all.set(PAINTS[paint], (all.get(PAINTS[paint]) ?? 0) + count / 3); return all; };

test('earth roads get a graded surface and adjoining Roman slabs share normals across colours', () => {
  const street = way('cardo-maximus', 'street', 6, [[10, 30], [100, 30]]);
  const ground: Ground = (x, z) => 40 + (z - 30) * 0.1 + Math.cos(x / 8);
  for (const { year } of YEARS) {
    const builder = new Builder({ year, streets: [street], walls: [], houses: [], monuments: [] }, ground);
    const { at, out } = whole(builder.build(keyOf(0, 0, 0)));
    assert.ok(at.length, String(year));
    const normals = new Map<string, { normal: string; paint: number }>();
    let shared = 0;
    for (let i = 0; i < at.length / 3; i++) {
      if (out[i * 4 + 1] < 80) continue;
      const key = at.subarray(i * 3, i * 3 + 3).join(), normal = out.subarray(i * 4, i * 4 + 3).join(), paint = out[i * 4 + 3];
      const other = normals.get(key);
      if (other && other.paint !== paint) {
        assert.equal(normal, other.normal, `${year} at ${key}`);
        shared++;
      }
      normals.set(key, { normal, paint });
    }
    if (year === 100 || year === 650) assert.ok(shared > 50, `${shared} shared corners`);
  }
});

test('the walking floor follows the street above a row of houses on the downhill side, leaving the hillside and stairs alone', () => {
  const street = { ...way('cardo-maximus', 'street', 6, [[-50, 0], [50, 0]]), built: '3' };
  const stair = way('steps', 'steps', 4, [[0, 10], [0, 35]]);
  const ground: Ground = (x, z) => 50 + x * 0.06 + z * 0.5;
  for (const year of [100, 1000, 1660, 2026]) {
    const data = { year, streets: [street, stair], walls: [], houses: [], monuments: [] };
    const floor = streetFloor(data, ground, plotsOf(data));
    const left = floor(0, -1.5)!, right = floor(0, 1.5)!;
    assert.ok(left > ground(0, -1.5) + 1.4 && Math.abs(right - left) <= 0.091);
    assert.ok(Math.abs(floor(15, -1.5)! - left - 0.9) < 1e-6);
    assert.equal(floor(10, -3.1), null);
    assert.equal(floor(0, 22), null);
  }
});

test('the engine keeps its tiles where the town looks for them', () => {
  const engine = readFileSync(new URL('../src/world3d/map/WorldTiles.ts', import.meta.url), 'utf8');
  assert.match(engine, /^  (?:private |readonly )*tiles = new Map</m);
  for (const word of ['driveHeights', 'waterAreas', 'roadSurface']) assert.match(engine, new RegExp(`\\b${word}\\b`), word);
});

test('the squares hold the very triangles the town was drawn with thing by thing', () => {
  const plots = plotsOf(made), builder = new Builder(made, hill, plots);
  for (const d of [2, 1, 0] as const) {
    const flows = new Map<string, Flow[]>(), { counts: want, streetNormals, curved } = plainly(made, hill, d, flows); let sum = 0;
    for (const plot of plots.values()) {
      if (plot.detail !== d) continue;
      const built = whole(builder.build(plot.key)), mine = counted(built), other = want.get(plot.key) ?? new Map();
      assert.deepEqual(built.flows ?? [], flows.get(plot.key) ?? [], plot.key);
      for (const name of new Set([...mine.keys(), ...other.keys()])) assert.ok(Math.abs((mine.get(name) ?? 0) - (other.get(name) ?? 0)) <= 2, `${plot.key} ${name}: ${mine.get(name)} for ${other.get(name)}`);
      sum += built.index.length / 3;
      const g = new THREE.BufferGeometry(), p = built; g.setAttribute('position', new THREE.BufferAttribute(p.at, 3)); g.computeBoundingBox(); g.computeBoundingSphere();
      if (p.at.length) { assert.deepEqual(p.box, [...g.boundingBox!.min.toArray(), ...g.boundingBox!.max.toArray()]); assert.ok(Math.abs(p.ball[3] - g.boundingSphere!.radius) < 1e-6); }
      let next = 0;
      for (const [paint, from, count] of p.runs) { assert.equal(from, next); next += count; for (let i = from; i < next; i++) assert.equal(p.out[p.index[i] * 4 + 3] & 255, paint); }
      assert.equal(next, p.index.length);
      // no corner twice, none left over, and none under the number that ends a strip
      const corners = new Uint32Array(p.at.buffer), looks = new Uint32Array(p.out.buffer), once = new Set(Array.from(looks, (look, i) => `${corners[i * 3]},${corners[i * 3 + 1]},${corners[i * 3 + 2]},${look}`));
      assert.equal(once.size, looks.length); assert.equal(new Set(p.index).size, looks.length); assert.ok(p.index instanceof Uint32Array || looks.length < 65535);
      // the parts follow one another, each in its box, and where it should be
      let place = 0; assert.equal(p.parts.length, PARTS ** 2 * PART);
      for (let k = 0; k < p.parts.length; k += PART) {
        assert.equal(p.parts[k], place); place = p.parts[k + 1];
        for (let i = p.parts[k]; i < place; i++) for (let c = 0; c < 3; c++) { const v = p.at[p.index[i] * 3 + c]; assert.ok(v >= p.parts[k + 2 + c] && v <= p.parts[k + 5 + c]); }
      }
      assert.equal(place, p.index.length);
      // the way a face looks, off its corners
      const t = new THREE.Triangle(), n = new THREE.Vector3(), m = new THREE.Vector3();
      for (let i = 0; i < p.index.length; i += 3 * 17) {
        t.a.fromArray(p.at, p.index[i] * 3); t.b.fromArray(p.at, p.index[i + 1] * 3); t.c.fromArray(p.at, p.index[i + 2] * 3);
        if (t.getArea() < 0.02) continue;
        t.getNormal(n);
        const paint = PAINTS[p.out[p.index[i] * 4 + 3] & 255];
        const kept = curved.get([paint, t.a.toArray(), t.b.toArray(), t.c.toArray()].join('|'));
        const smooth = kept ?? (n.y >= 0.65 && streetNormals.get(t.a.toArray().join()));
        // (a level face may only touch a corner of a graded street: its own direction is right too)
        const own = n.clone();
        // (the length of a kept one is told too: a laid tile has a shorter one)
        if (kept) n.copy(kept); else if (smooth) n.copy(smooth).normalize();
        m.fromArray(p.out, p.index[i] * 4).divideScalar(127);
        assert.ok(Math.min(n.distanceTo(m), own.distanceTo(m)) < 0.02, `${plot.key} ${i}: ${n.toArray()} for ${m.toArray()}`);
      }
    }
    assert.equal(sum, [...want.values()].reduce((s, bag) => s + [...bag.values()].reduce((a, b) => a + b, 0), 0), `detail ${d}`);
  }
  assert.deepEqual([...builder.troubles].filter((s) => s.includes('squares')), []);
});

test('the engine still tells its material what it is made of in the words the town\'s one material listens for', () => {
  const { vertexShader, fragmentShader } = simpleLit('#808080', standaloneUniforms(), { matter: { of: matterOf('stone', '#808080'), shut: noShut() } }), both = painted(vertexShader, fragmentShader);
  assert.ok(both, `simpleLit has no ${Object.keys(TOLD).join(', ')} of its own any more: every colour is a mesh again, and slow`);
  for (const name of Object.keys(TOLD)) { assert.ok(both[1].includes(`flat varying ${TOLD[name as keyof typeof TOLD]} ${name};`)); assert.doesNotMatch(both[1], new RegExp(`uniform \\w+ ${name}\\b`)); }
  assert.equal(painted(vertexShader, fragmentShader.replace('uniform vec4 uMatter;', '')), null);
  assert.ok(PAINTS.length <= 256, 'a paint is told by one byte: 255 is the last of them');
  // past 127 the byte reads as a negative number, and the shader has to turn it back
  assert.ok(both[0].includes('mod(aPaint + 256.0, 256.0)'));
  for (const n of [0, 127, 128, 200, 255]) assert.equal((new Int8Array([n])[0] + 256) % 256, n);
});

test('a worker sends the same squares as the builder makes here, and tells what failed', async () => {
  const sent: FromWorker[] = [], scope: { onmessage: ((e: { data: ToWorker }) => Promise<void>) | null; postMessage: (m: FromWorker, over: ArrayBuffer[]) => void } = { onmessage: null, postMessage: (m, over) => sent.push(structuredClone(m, { transfer: over })) };
  (globalThis as unknown as { self: unknown }).self = scope;
  await import('../lib/town/town.worker.ts');
  const tell = (data: ToWorker) => scope.onmessage!({ data: structuredClone(data) }), relief = reliefOf(lands, GRID)!;
  // (told all at once, as the page does: it has to wait for the town itself)
  const plots = plotsOf(made), keys = [...plots.values()].filter((p, k) => p.lines.length && k % 11 === 0).slice(0, 8).map((p) => p.key), here = new Builder(made, groundOn(relief), plots);
  await Promise.all([tell({ town: new Uint8Array(gzipSync(JSON.stringify(made))) }), tell({ land: relief }), ...keys.map((build) => tell({ build }))]);
  assert.ok(keys.length > 5); assert.equal(sent.length, keys.length);
  for (const message of sent) { assert.ok('key' in message); assert.deepEqual(message.built, whole(here.build(message.key)), message.key); }
  // the larger squares can be asked for again after all of them were let go
  const far = keys.find((k) => !k.startsWith('0'))!;
  await tell({ far: 'done' }); here.farDone(); await tell({ build: far });
  const last = sent.at(-1)!; assert.ok('key' in last && last.built.at.length > 0); assert.deepEqual(last.built, whole(here.build(far)));
  // … and it charts the ground between the houses
  await tell({ yards: 'wanted' });
  const chart = sent.at(-1)!; assert.ok('yards' in chart); assert.deepEqual(chart.yards, yardsOf(made));
  await tell({ town: new Uint8Array([123, 34]) });
  assert.ok('failed' in sent.at(-1)!);
});

test('three workers cut a shared street once per detail and keep serial triangle order', { timeout: 90000 }, async () => {
  // Isolate the worker module state while letting the test runner use real
  // MessagePorts, structured clone and transferable mesh buffers.
  const scopes: { onmessage?: (e: { data: ToWorker }) => Promise<void>; postMessage?: (data: FromWorker, transfer: ArrayBuffer[]) => void }[] = [];
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'self');
  const ports: MessagePort[] = [];
  const host = Object.getOwnPropertyDescriptor(globalThis, 'Worker');
  const restore = (name: string, value?: PropertyDescriptor) => {
    if (value) Object.defineProperty(globalThis, name, value);
    else Reflect.deleteProperty(globalThis, name);
  };
  let crew: Crew | undefined;
  try {
    for (let i = 0; i < 3; i++) {
      const scope = {};
      scopes.push(scope);
      Object.defineProperty(globalThis, 'self', { configurable: true, value: scope });
      await import(new URL('../lib/town/town.worker.ts?roads=' + i, import.meta.url).href);
    }
    const assignments = new Map<string, number>();
    let worker = 0;
    class Hand {
      readonly id = worker++;
      onmessage?: (e: { data: FromWorker }) => void;
      constructor() {
        scopes[this.id].postMessage = (data, transfer) => this.onmessage?.({ data: structuredClone(data, { transfer }) });
      }
      postMessage(data: ToWorker, transfer: Transferable[] = []) {
        const msg = structuredClone(data, { transfer });
        if ('peer' in msg) ports.push(msg.port);
        const key = 'send' in msg ? msg.send : 'build' in msg ? msg.build : '';
        const lines = 'send' in msg ? msg.lines : 'build' in msg ? msg.roads?.lines : undefined;
        for (const n of lines ?? []) {
          const id = key[0] + '/' + n;
          assert.equal(assignments.get(id) ?? this.id, this.id);
          assignments.set(id, this.id);
        }
        void scopes[this.id].onmessage!({ data: msg });
      }
      terminate() {}
    }
    Object.defineProperty(globalThis, 'Worker', { configurable: true, value: Hand });
    const data: TownData = { ...made, streets: Array.from({ length: 51 }, (_, i) =>
      way('shared-' + i, 'lane', 3, [[-85, 2 * i], [150, 2 * i]])) };
    markSides(data.streets, data);
    const plots = plotsOf(data), relief = reliefOf(lands, GRID)!;
    const serial = new Builder(data, groundOn(relief), plots);
    const pool = crew = new Crew(new Uint8Array(gzipSync(JSON.stringify(data))), 3);
    const queue = new Map<string, (b: Built) => void>();
    const fail = new Promise<never>((_, reject) => {
      pool.onFail = reject;
      pool.onBuilt = (key, b, troubles) => {
        if (troubles.length) reject(new Error(troubles.join(', ')));
        queue.get(key)!(b);
      };
    });
    pool.land(relief, plots);
    const build = (key: string, n: number) => {
      const expected = whole(serial.build(key));
      const received = new Promise<Built>(resolve => {
        queue.set(key, resolve);
        pool.build(pool.hands[n], key);
      });
      return Promise.race([received, fail]).then(b => assert.deepEqual(b, expected, key));
    };
    await Promise.all([build('0/0/0', 0), build('0/-1/0', 1), build('0/1/0', 2)]);
    assert.equal(new Set(assignments.values()).size, 3);
    await build('0/0/0', 2);
    await build('1/0/0', 1);
    pool.farDone(); serial.farDone();
    for (const key of assignments.keys()) if (key.startsWith('1/')) assignments.delete(key);
    await build('1/0/0', 0);
    await build('0/1/0', 0);
    assert.ok(pool.hands.every(h => !h.busy && !h.pending));
  } finally {
    crew?.end();
    for (const port of ports) port.close();
    restore('Worker', host);
    restore('self', previous);
  }
});

test('in every year the walls and bridges stay in the squares they are asked for in', () => {
  const seen = new Set<string>();
  for (const { id, year } of YEARS) {
    const file = new URL(`../public/${id}/town.json.gz`, import.meta.url);
    if (!existsSync(file)) continue;
    const town = JSON.parse(gunzipSync(readFileSync(file)).toString()) as TownData, some = { ...town, houses: [], monuments: [], walls: town.walls.filter((w) => !seen.has(w.id)) };
    // (all its streets: a bridge goes on along them)
    const plots = plotsOf(some), builder = new Builder(some, hill, plots), bridges = some.streets.flatMap((s, k) => s.kind === 'bridge' && !seen.has(s.id) ? [k + some.walls.length] : []);
    for (const w of some.walls) seen.add(w.id); for (const s of some.streets) if (s.kind === 'bridge') seen.add(s.id);
    for (const plot of plots.values()) { plot.lines = plot.lines.filter((n) => n < some.walls.length || bridges.includes(n)); if (plot.detail === 2) whole(builder.build(plot.key)); }
    assert.deepEqual([...builder.troubles].filter((s) => s.includes('squares')), [], `${year}`);
  }
});
