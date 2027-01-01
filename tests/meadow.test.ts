import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as THREE from 'three';
import { KINDS, Meadow, bedsFor, surfaceOf, vnoise } from '../lib/looks/meadow.ts';
import { LEVELS as LOOKS } from '../lib/looks/level.ts';
import { LEVELS, growPlant, growSward, layStones, type Herb } from '../lib/plantShapes.ts';
import { BARK_CELLS, FROM_SIDE, LEAF_CELLS, LEAF_SHEET, SPECIES } from '../lib/species.ts';
import { readPlants } from '../lib/plantData.ts';
import { FORUM, SNAPSHOTS } from '../lib/coimbra.ts';
import { mercatorPerMeter, mercatorX01, mercatorY01 } from '../src/world3d/map/camera.ts';
import type { BaseUniforms } from '../src/world3d/map/materials.ts';

// The grass, herbs and stones round the eye (lib/looks/meadow.ts), the shapes of all that grows (lib/plantShapes.ts), and
// what both lean on in the engine.

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const tiles = read('../src/world3d/map/WorldTiles.ts'), materials = read('../src/world3d/map/materials.ts');

// ---- the engine ----------------------------------------------------------------------
test('the land is still known by the engine’s own names', () => {
  // its places in the order the land is painted in
  for (const line of ['terrain.renderOrder = -4;', 'mesh.renderOrder = -3.9 + i * 0.1;', 'water.renderOrder = -3;', 'streams.renderOrder = -3;', 'roads.renderOrder = -1;']) assert.ok(tiles.includes(line), line);
  // what its meshes carry, read by the pictures from above
  for (const name of ['aGround', 'aColor', 'aEdge']) assert.ok(tiles.includes(`setAttribute('${name}'`), name);
  for (const word of ['uMown: { value: 0 }', 'uMown: { value: 1 }', 'uSand: { value:', '...lampMapUniform()']) assert.ok(materials.includes(word), word);
  // (its own lawns are left out)
  assert.match(read('../lib/looks/level.ts'), /groundCover: \{ radius: 0, density: 0 \}/);
  const common = read('../src/world3d/map/shaders/common.ts') + read('../src/world3d/map/shaders/skyLight.ts') + read('../src/world3d/map/shaders/headlights.ts') + read('../src/world3d/map/sunShadow.ts');
  for (const word of [/float vnoise\(vec2/, /float sunLight\(vec3 \w+, vec3 \w+\)/, /vec3 moonSurface\(vec3/, /vec3 fogged\(vec3 \w+, vec3 \w+\)/, /float shadeSky\(float/, /vec3 headlight\(vec3 \w+, vec3 \w+\)/, /vec3 toLinear\(vec3/]) assert.match(common, word);
});
test('land, water, streets and the town are told apart', () => {
  const mesh = (renderOrder: number, uniforms: object, more = {}) => ({ renderOrder, material: { uniforms }, ...more });
  assert.equal(surfaceOf(mesh(-4, { uMown: { value: 0 }, uLampMap: {} })), 'land');
  assert.equal(surfaceOf(mesh(-3.8, { uMown: { value: 1 }, uLampMap: {} })), 'cover');
  assert.equal(surfaceOf(mesh(-3, { uSand: {}, uLampMap: {} })), 'water');
  assert.equal(surfaceOf(mesh(-1, { uLampMap: {} })), 'street');
  assert.equal(surfaceOf(mesh(3, { uLampMap: {} })), null, 'a house');
  assert.equal(surfaceOf(mesh(0, {}, { name: 'Town' })), 'bare');
  assert.equal(surfaceOf(mesh(0, {}, { userData: { bare: true } })), 'bare');
});
test('the engine’s colours of the land say what grows there', () => {
  // the few lines of the shader, read as a script
  const body = KINDS.slice(KINDS.indexOf('{') + 1, KINDS.lastIndexOf('}')).replace(/\bfloat\b/g, 'let').replace(/return vec2\((.*)\);/, 'return [$1];').replace(/dot\(c, vec3\(([\d.]+), ([\d.]+), ([\d.]+)\)\)/, '(c.r * $1 + c.g * $2 + c.b * $3)');
  const smoothstep = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const kindOf = new Function('c', 'smoothstep', 'max', body) as (c: { r: number; g: number; b: number }, s: typeof smoothstep, m: typeof Math.max) => [number, number];
  const land = read('../src/world3d/tiles/groundVector.ts'), of = (name: string) => { const hex = new RegExp(`const ${name} = '#([0-9a-f]{6})'`).exec(land)![1], [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); return kindOf({ r, g, b }, smoothstep, Math.max).map((v) => Math.round(v * 10) / 10 + 0); };
  assert.deepEqual(of('GREEN'), [1, 0]);
  assert.deepEqual(of('BACKGROUND'), [1, 0]);
  assert.deepEqual(of('WOOD'), [1, 1]);
  assert.deepEqual(of('WETLAND'), [1, -1]);
  assert.deepEqual(of('EARTH'), [-1, 0]);
  assert.deepEqual(of('BEACH'), [0, 0]);
});

// ---- the plants of the meadow -----------------------------------------------------------
const HERBS: Herb[] = ['turf', 'mid', 'far', 'stems', 'stalks', 'thatch', 'litter', 'fern', 'carrot', 'fennel', 'thistle', 'chicory', 'mullein', 'yellow', 'mallow', 'loosestrife'];
test('every herb is sound, stands on its square and fits the numbers it is sent in', () => {
  for (const herb of HERBS) {
    const count = 60, s = growSward(herb, 4, count), n = s.root.length / 4;
    for (const list of [s.root, s.spine, s.side, s.tint]) { assert.equal(list.length, n * 4, herb); assert.ok(list.every(Number.isFinite), herb); }
    assert.ok(n < 65536 && s.index.length % 3 === 0 && s.index.every((i) => i >= 0 && i < n), herb);
    assert.ok(s.root.every((v) => v >= 0 && v <= 1), herb);
    // the first plants of a bed come first in it: further off only those are drawn
    let rank = 0; for (const i of s.index) { assert.ok(s.root[i * 4 + 2] >= rank - 1e-9, herb); rank = Math.max(rank, s.root[i * 4 + 2]); }
    // (within ±2 m of its foot, and no wider than 8 cm to a side)
    for (let i = 0; i < n; i++) { assert.ok(Math.abs(s.spine[i * 4]) < 2 && Math.abs(s.spine[i * 4 + 1]) < 2 && Math.abs(s.spine[i * 4 + 2]) < 2, herb); assert.ok(s.side[i * 4 + 3] >= 0 && s.side[i * 4 + 3] <= 0.08, herb); assert.ok(s.spine[i * 4 + 1] > -0.1, herb); }
  }
});
test('a stone is closed, faces outwards and lies in the ground, not on it', () => {
  const s = layStones(12, [0.07, 0.42], 2), each = s.position.length / 3 / 12, middle = (k: number, i: number) => { let sum = 0; for (let j = 0; j < each; j++) sum += s.position[(k * each + j) * 3 + i]; return sum / each; };
  const edges = new Map<string, number>();
  for (let f = 0; f < s.index.length; f += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const p = s.index[f + a], q = s.index[f + b], key = p < q ? `${p}/${q}` : `${q}/${p}`; edges.set(key, (edges.get(key) ?? 0) + (p < q ? 1 : -1)); }
  assert.ok([...edges.values()].every((v) => v === 0), 'each edge is met once from either side');
  for (let k = 0; k < 12; k++) {
    const at = [0, 1, 2].map((i) => middle(k, i));
    let low = Infinity, out = 0;
    for (let j = 0; j < each; j++) { const p = (k * each + j) * 3; low = Math.min(low, s.position[p + 1]); out += s.normal[p] * (s.position[p] - at[0]) + s.normal[p + 1] * (s.position[p + 1] - at[1]) + s.normal[p + 2] * (s.position[p + 2] - at[2]) > 0 ? 1 : 0; }
    assert.ok(low < 0, `stone ${k} stands ${low} m over the ground`);
    assert.ok(out > each * 0.97, `stone ${k}: ${out} of ${each}`);
  }
});
test('grass goes on from the feet to where it melts into the land, with no ring left bare', () => {
  for (const level of LOOKS) {
    const beds = bedsFor(level), blades = ['turf', 'mid', 'far'].map((of) => beds.find((it) => it.of === of)!);
    const ramp = (a: number, b: number, v: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
    for (let d = 0; d < blades[2].ring[2]; d += 0.5) { const shown = blades.reduce((sum, { ring: [a, b, c, e] }) => sum + ramp(a, b, d) * (1 - ramp(c, e, d)), 0); assert.ok(shown > 0.85, `${level} at ${d} m: ${shown.toFixed(2)}`); }
    for (const { of, ring: [a, b, c, e], thin } of beds) { assert.ok(a < b && b <= c && c < e, of); if (thin && thin[2] < 1) assert.ok(thin[0] < thin[1] && thin[1] < e, of); }
    assert.equal(new Set(beds.map((it) => it.of)).size, beds.length);
  }
  const [low, medium, high] = LOOKS.map((level) => bedsFor(level).reduce((sum, { ring, thick }) => sum + thick * ring[3] ** 2, 0));
  assert.ok(low < medium * 0.5 && medium < high * 0.6);
});
test('the noise that settles the clumps here is the one the card settles all else by', () => {
  // (four of its points: it is smooth between them, 0 … 1 and even)
  let sum = 0; const n = 4000;
  for (let i = 0; i < n; i++) { const v = vnoise(i * 0.37 + 3, i * 0.21 + 7); assert.ok(v >= 0 && v <= 1); assert.ok(Math.abs(v - vnoise(i * 0.37 + 3.01, i * 0.21 + 7)) < 0.03); sum += v; }
  assert.ok(Math.abs(sum / n - 0.5) < 0.04);
  assert.match(read('../src/world3d/map/shaders/common.ts'), /float hash2\(vec2 p\) \{\s*vec3 p3 = fract\(vec3\(p\.xyx\) \* 0\.1031\);\s*p3 \+= dot\(p3, p3\.yzx \+ 33\.33\);\s*return fract\(\(p3\.x \+ p3\.y\) \* p3\.z\);/);
});

// ---- the beds as they are laid -------------------------------------------------------------
type Laid = { plan: { of: string; side: number; clump?: number }; mesh: THREE.Mesh<THREE.InstancedBufferGeometry>; count: number; list: Float32Array };
const metres = 1 / mercatorPerMeter(FORUM[1]);
/** `east`, `south`: the scene's middle, m from the forum */
function meadow(level: 'low' | 'medium' | 'high' = 'medium', east = 0, south = 0, height: (lng: number, lat: number) => number | null = () => 10) {
  const it = new Meadow({ uExag: { value: 1 }, uCameraPos: { value: new THREE.Vector3() } } as unknown as BaseUniforms, level, height);
  it.setOrigin(mercatorX01(FORUM[0]) + east / metres, mercatorY01(FORUM[1]) + south / metres, metres);
  return { it, beds: (it as unknown as { beds: Laid[] }).beds };
}
function look(eye: THREE.Vector3, heading: number, tilt = -5) {
  const camera = new THREE.PerspectiveCamera(37, 16 / 9, 0.5, 5000), a = heading * Math.PI / 180;
  camera.position.copy(eye); camera.lookAt(eye.x + Math.sin(a), eye.y + Math.tan(tilt * Math.PI / 180), eye.z - Math.cos(a)); camera.updateMatrixWorld();
  return new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
}
/** where its beds lie, m from the forum */
const places = (beds: Laid[], east = 0, south = 0) => beds.map(({ plan, count, list }) => Array.from({ length: count }, (_, i) => `${plan.of} ${(list[i * 4] + east).toFixed(1)} ${(list[i * 4 + 1] + south).toFixed(1)} ${list[i * 4 + 2]}`).sort());

test('the overhead pass fixes only its own lighting and keeps terrain inputs dynamic', () => {
  const { it } = meadow();
  const source = 'uniform vec3 uSunColor; uniform int uGlowCount; uniform int uCutCount; uniform vec4 uCuts[6]; uniform vec2 uWet; uniform vec4 uShadowParams;';
  const ground = new THREE.ShaderMaterial({ uniforms: { uGrain: { value: null } }, fragmentShader: source });
  const pass = it.groundColour(ground);
  assert.ok(pass.fragmentShader.includes('const vec3 uSunColor = vec3(0, 0, 0);'));
  assert.ok(pass.fragmentShader.includes('const int uGlowCount = int(0);'));
  assert.ok(pass.fragmentShader.includes('const vec4 uShadowParams = vec4(0, 0.2, 0, 0);'));
  assert.ok(pass.fragmentShader.includes('const vec2 uWet = vec2(0, 0);'));
  assert.ok(pass.fragmentShader.includes('uniform int uCutCount; uniform vec4 uCuts[6];'));
  assert.equal(ground.fragmentShader, source);
  it.dispose();
  ground.dispose();
});

test('the first overhead pass reuses the prepared ground colour with the selected look', () => {
  const { it } = meadow();
  const ground = new THREE.ShaderMaterial({ blending: THREE.NoBlending, defines: { SCREEN_MIRROR: 1 } });
  const colour = it.groundColour(ground);
  assert.equal(colour.defines.SCREEN_MIRROR, 1);
  assert.equal(colour.blending, THREE.NoBlending);
  assert.equal(colour.side, THREE.DoubleSide);
  assert.equal(ground.side, THREE.FrontSide);
  assert.equal(it.groundColour(ground), colour);
  it.dispose();
  ground.dispose();
});

test('beds are laid where the eye looks, the same ones at the same place each time, and none for an eye high up', () => {
  const { it, beds } = meadow(), eye = new THREE.Vector3(20, 11.7, -35);
  it.choose(look(eye, 40), eye);
  const first = places(beds), blades = first.flat().filter((s) => /^(turf|mid|far) /.test(s));
  assert.ok(blades.length > 12, `${blades.length}`);
  it.choose(look(eye, 220), eye);
  assert.notDeepEqual(places(beds), first);
  it.choose(look(eye, 40), eye);
  assert.deepEqual(places(beds), first);
  // all that is sent to the card for a look round (1.3 million triangles on the middle level, most of them soon thrown away: 2 to 3 ms of the laptop's frame)
  let most = 0;
  for (let heading = 0; heading < 360; heading += 15) { it.choose(look(eye, heading), eye); most = Math.max(most, beds.reduce((sum, { mesh, count }) => sum + count * (mesh.geometry.drawRange.count === Infinity ? mesh.geometry.index!.count : mesh.geometry.drawRange.count) / 3, 0)); }
  assert.ok(most > 50_000 && most < 1_500_000, `${most} triangles`);
  const high = new THREE.Vector3(20, 310, -35);
  it.choose(look(high, 40, -30), high);
  assert.equal(beds.reduce((sum, { count, mesh }) => sum + count + (mesh.visible ? 1 : 0), 0), 0);
  it.dispose();
});
test('the plants stay on the land when the scene takes another middle', () => {
  const eye = new THREE.Vector3(420, 11.7, -260), a = meadow('medium'), b = meadow('medium', 400, -200), moved = eye.clone().sub(new THREE.Vector3(400, 0, -200));
  a.it.choose(look(eye, 100), eye); b.it.choose(look(moved, 100), moved);
  assert.deepEqual(places(b.beds, 400, -200), places(a.beds));
  a.it.dispose(); b.it.dispose();
});
test('a stationary camera recovers missing beds on tile arrival without polling', () => {
  let height: number | null = null, calls = 0;
  const { it, beds } = meadow('medium', 0, 0, () => { calls++; return height; });
  const eye = new THREE.Vector3(0, 11.7, 0), clip = look(eye, 0);
  it.choose(clip, eye);
  const first = calls;
  assert.ok(first > 0 && beds.every(b => !b.count));
  height = 10;
  it.choose(clip, eye);
  assert.equal(calls, first);
  it.tileReady();
  it.choose(clip, eye);
  assert.ok(beds.some(b => b.count > 0));
  it.dispose();
});
test('there are none where there is no land, and those on a slope are laid by its height', () => {
  const eye = new THREE.Vector3(0, 11.7, 0), none = meadow('medium', 0, 0, () => null);
  none.it.choose(look(eye, 0), eye);
  assert.equal(none.beds.reduce((sum, { count }) => sum + count, 0), 0);
  // ground 80 m under the eye is out of reach of all of it but the last blades of grass
  const deep = meadow('medium', 0, 0, () => -70);
  deep.it.choose(look(eye, 0, -80), eye);
  for (const { plan, count } of deep.beds) if (plan.of !== 'far' && plan.of !== 'rocks') assert.equal(count, 0, plan.of);
  none.it.dispose(); deep.it.dispose();
});

// ---- trees and shrubs ------------------------------------------------------------------------
test('the kinds are those the planting refers to, in every year', () => {
  assert.equal(SPECIES.map((s) => `${s.id} ${s.shapes}`).join(), 'oak 3,evergreenOak 3,strawberryTree 3,pine 2,chestnut 1,ash 2,willow 2,poplar 2,olive 3,cherry 1,phillyrea 2,heath 2,broom 2,cistus 2,reed 2,plane 2,lime 1,eucalyptus 1,cedar 1,cypress 1,candlePoplar 1,orange 1,palm 1,bamboo 1,box 1,magnolia 1,araucaria 1,canaryPalm 2,sago 1,fig 2,laurel 1,pomegranate 1,purplePlum 2');
  let years = 0;
  for (const { plants } of SNAPSHOTS) {
    const file = new URL(`../public${plants}`, import.meta.url);
    if (!existsSync(file)) continue;
    years++;
    for (const kind of new Set(readPlants(new Uint8Array(gunzipSync(readFileSync(file)))).kind)) assert.ok((kind & 7) < (SPECIES[kind >> 3]?.shapes ?? 0), `${plants}: ${kind}`);
  }
  assert.ok(years > 0);
});
test('the sheet of leaves is as big as its cells say, and every kind has its cells on it', () => {
  // (the size stands in the head of the file, by the kind of webp it is)
  const file = readFileSync(new URL('../public/plants/leaves.webp', import.meta.url)), kind = file.toString('latin1', 12, 16);
  const size = kind === 'VP8 ' ? [file.readUInt16LE(26) & 0x3fff, file.readUInt16LE(28) & 0x3fff] : kind === 'VP8X' ? [file.readUIntLE(24, 3) + 1, file.readUIntLE(27, 3) + 1] : [(file.readUInt32LE(21) & 0x3fff) + 1, (file.readUInt32LE(21) >> 14 & 0x3fff) + 1];
  assert.deepEqual(size, [LEAF_SHEET.across * LEAF_SHEET.cell, LEAF_SHEET.down * LEAF_SHEET.cell]);
  assert.ok(file.length < 1_200_000);
  const cells = Object.values(LEAF_CELLS).flatMap((n) => [n, n + FROM_SIDE]).concat(Object.values(BARK_CELLS));
  assert.equal(new Set(cells).size, cells.length);
  assert.ok(Math.max(...cells) < LEAF_SHEET.across * LEAF_SHEET.down);
});
test('far off a plant costs what it did, and near by no more than the picture can bear', () => {
  const MOST = [6200, 1100, 440, 108, 20];
  for (const s of SPECIES) for (let level = 0; level < LEVELS; level++) { const n = growPlant(s, 0, level).index.length / 3; assert.ok(n <= MOST[level], `${s.id} ${level}: ${n}`); }
});
test('a tree is always seen with its trunk: at every level it is the first piece', () => {
  for (const s of SPECIES) if (!['shrub', 'wands', 'reeds', 'block'].includes(s.form)) for (let level = 0; level < 4; level++) {
    const g = growPlant(s, 0, level), first = g.index[0];
    assert.deepEqual([g.kind[first * 4], g.kind[first * 4 + 3]], [1, 0], `${s.id} ${level}`);
    let low = Infinity; for (let i = 1; i < g.position.length; i += 3) low = Math.min(low, g.position[i]);
    assert.ok(low < -0.1 && low > -1.2, `${s.id} ${level}: it begins ${low.toFixed(2)} m from the ground`);
  }
});
test('no spray of leaves by the eye is a flat card', () => {
  for (const s of SPECIES.filter((it) => it.form === 'dome' || it.form === 'olive')) {
    const g = growPlant(s, 0, 0), at = (i: number) => new THREE.Vector3().fromArray(g.position, i * 3), by = new Map<number, THREE.Vector3[]>(), of = new Int32Array(g.position.length / 3).fill(-1);
    let pieces = 0, flat = 0, all = 0;
    for (let i = 0; i < g.index.length; i += 3) {
      const t = g.index.slice(i, i + 3), id = Math.max(...t.map((k) => of[k])), own = id < 0 ? pieces++ : id;
      for (const k of t) of[k] = own;
      if (g.kind[t[0] * 4 + 3] < 0.5) continue; // bark
      const n = new THREE.Vector3().crossVectors(at(t[1]).sub(at(t[0])), at(t[2]).sub(at(t[0]))).normalize();
      if (!by.has(own)) by.set(own, []);
      by.get(own)!.push(n);
    }
    for (const list of by.values()) { all++; if (list.every((n) => Math.abs(n.dot(list[0])) > 0.995)) flat++; }
    // (those in the dark inside may be)
    assert.ok(flat < all * 0.45, `${s.id}: ${flat} of ${all}`);
  }
});
