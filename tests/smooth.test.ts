import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { Picked, boxIn, plantTable, rangeOf, spanOf, squaresOf, type Plants } from '../lib/plantData.ts';
import { PlantField, StillShade, depthFor, grainsOf, piecesUnder } from '../lib/PlantField.ts';
import { PlantScreen } from '../lib/plantScreen.ts';
import type { House } from '../lib/town/city.ts';
import type { Relief } from '../lib/town/relief.ts';
import { FORUM, NEAR_ZOOM } from '../lib/coimbra.ts';
import { mercatorX01, mercatorY01 } from '../src/world3d/map/camera.ts';
import { growPlant } from '../lib/plantShapes.ts';
import { SPECIES } from '../lib/species.ts';
import { shadowUniforms } from '../src/world3d/map/sunShadow.ts';
import { Pace } from '../lib/viewer/Pace.ts';

// What keeps the picture even while the eye flies: the plants picked for a view, the shadows drawn a piece a frame,
// the pace of the pictures. And the names of the engine's own workings that all this leans on.

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const has = (source: string, name: string) => new RegExp(`^  (?:private |protected |public |readonly |static |declare |async )*(?:get )?${name}\\??\\s*(?::|=|\\(|!:)`, 'm').test(source);

test('what is borrowed of the shadow maps, the frame and the forests is still there', () => {
  const shadow = read('../src/world3d/map/sunShadow.ts'), field = read('../lib/PlantField.ts');
  const from = field.indexOf('export type InsideShadow = {'), names = [...field.slice(from, field.indexOf('\n};', from)).matchAll(/^  ([a-zA-Z]+):/gm)].map((m) => m[1]);
  assert.ok(names.length >= 8, names.join());
  for (const name of [...names, 'setLook', 'setMode', 'resetContext', 'dispose']) assert.ok(has(shadow, name), `SunShadow has no ${name}`);
  // its draw() wipes and fills what its target's scissor leaves open, and takes a batch for a caster like any other
  assert.match(shadow, /renderer\.setRenderTarget\(target\);\n\s+root\.traverseVisible/);
  assert.match(shadow, /mesh instanceof THREE\.BatchedMesh/);
  assert.match(shadow, /new THREE\.OrthographicCamera\(-half, half, half, -half, 0, reach \* 2\)/);
  const map = read('../src/world3d/map/ThreeMap.ts');
  for (const name of ['jumpTo', 'project', 'applyLook', 'setPixelRatio', 'viewSize', 'shadowSun', 'groundAt', 'renderFrame']) assert.ok(has(map, name), `ThreeMap has no ${name}`);
  assert.match(map, /this\.updateShadow\(above,/);
  assert.match(map, /if \(this\.gpuBehind\(\)\) this\.triggerRepaint\(\);\n\s+else this\.render\(\);/);
  assert.match(map, /this\.postFx\.begin\(this\.renderer, this\.renderScale\)/);
  assert.match(map, /this\.emit\('render', \{\}\)/);
  assert.match(read('../src/world3d/map/postFx.ts'), /^  setMultisample\(/m);
  assert.match(read('../src/world3d/perf/FramesAhead.ts'), /^  private sent: \{ mark: WebGLSync/m);
  assert.match(read('../src/world3d/perf/FramesAhead.ts'), /^  keepsUp\(since: number\) \{/m);
  assert.match(read('../src/world3d/map/WorldTiles.ts'), /if \(hit && selection\)[\s\S]+?else \{[\s\S]+?setDrawRange\(0, hit \? Infinity : 0\)/, 'land without a selection is drawn whole');
  assert.ok(has(read('../src/world3d/map/forest.ts'), 'choose'));
  assert.ok(has(read('../src/world3d/map/sky.ts'), 'stars') && has(map, 'prepareObject'), 'the stars are made ready ahead');
  const batched = read('../node_modules/three/src/objects/BatchedMesh.js'), renderer = read('../node_modules/three/src/renderers/WebGLRenderer.js');
  for (const name of ['_multiDrawCounts', '_multiDrawStarts', '_multiDrawInstances', '_multiDrawCount']) { assert.ok(batched.includes(`this.${name} =`), name); assert.ok(renderer.includes(`object.${name}`), name); }
});

/** a wood of `count` plants of one kind, 640 m a side */
function wood(count: number): Plants {
  let s = 7; const rnd = () => { s = Math.imul(s, 48271) % 2147483647; return Math.abs(s) / 2147483647; };
  const at = Array.from({ length: count }, () => [rnd() * 640 - 320, rnd() * 640 - 320]).sort((a, b) => Math.floor(a[1] / 160) - Math.floor(b[1] / 160) || Math.floor(a[0] / 160) - Math.floor(b[0] / 160));
  const of = (f: (i: number) => number) => Float32Array.from({ length: count }, (_, i) => f(i));
  return { count, x: of((i) => at[i][0]), y: of((i) => at[i][1]), h: of(() => 20 + rnd() * 10), size: of(() => 0.8 + rnd() * 0.4), turn: of(() => rnd()), tone: of(() => rnd()), kind: new Uint8Array(count) } as unknown as Plants;
}
const planesOf = (matrix: THREE.Matrix4) => { const out = new Float64Array(24); new THREE.Frustum().setFromProjectionMatrix(matrix).planes.forEach((p, i) => out.set([p.normal.x, p.normal.y, p.normal.z, p.constant], i * 4)); return out; };
const lookingAt = (eye: number[], to: number[]) => { const camera = new THREE.PerspectiveCamera(37, 16 / 9, 0.5, 5000); camera.position.set(eye[0], eye[1], eye[2]); camera.lookAt(to[0], to[1], to[2]); camera.updateMatrixWorld(); return new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); };

test('a view takes every plant that shows in it, once, and few that do not', () => {
  const plants = wood(4000), squares = squaresOf(plants), eye = [10, 26, 40], clip = lookingAt(eye, [-60, 22, -80]), planes = planesOf(clip), height = 10;
  const point = new THREE.Vector3(), seen = new Set<number>(), levels = [0, 1, 2, 3, 4].map((level) => new Picked(rangeOf(height, level, 5), height));
  for (let i = 0; i < plants.count; i++) for (const up of [0, 5, 10]) { point.set(plants.x[i], plants.h[i] + up * plants.size[i], plants.y[i]).applyMatrix4(clip); if (Math.abs(point.x) <= 1 && Math.abs(point.y) <= 1 && Math.abs(point.z) <= 1) seen.add(i); }
  for (const square of squares) {
    const inside = boxIn(planes, square.x0 - 12, square.low - 1, square.y0 - 12, square.x1 + 12, square.high + 24, square.y1 + 12), [nearest, furthest] = spanOf(square, eye[0], eye[2], eye[1]);
    if (inside) for (const run of square.runs) for (const picked of levels) picked.add(run, plants, eye[0], eye[2], eye[1], nearest, furthest, inside === 1 ? planes : null);
  }
  const taken = new Set<number>();
  for (const { list, count } of levels) { const own = [...list.subarray(0, count)]; assert.equal(new Set(own).size, own.length); own.forEach((i) => taken.add(i)); }
  assert.ok(seen.size > 50);
  for (const i of seen) assert.ok(taken.has(i), `plant ${i} is in view and not drawn`);
  assert.ok(taken.size < seen.size * 1.6 + 40, `${taken.size} drawn for ${seen.size} in view`);
});
test('a box is out of a view, across its edge or in it', () => {
  const planes = planesOf(lookingAt([0, 0, 0], [0, 0, -1]));
  assert.equal(boxIn(planes, -1, -1, -21, 1, 1, -19), 2);
  assert.equal(boxIn(planes, -1, -1, 19, 1, 1, 21), 0);
  assert.equal(boxIn(planes, 0, -1, -21, 100, 1, -19), 1);
});

test('a spray of leaves comes and goes as a whole, and the sprays one by one', () => {
  const shape = growPlant(SPECIES[0], 0, 1), points = shape.position.length / 3, grains = grainsOf(shape.index, points), own = new Set<number>();
  for (let i = 0; i < shape.index.length; i += 3) {
    const [a, b, c] = shape.index.slice(i, i + 3);
    if (shape.kind[a * 4] < 0.5) continue;
    assert.ok(grains[a] === grains[b] && grains[b] === grains[c]); own.add(grains[a]);
  }
  assert.ok(own.size > 100);
  // as many of them are there at a third of the way as should be
  const share = [...own].filter((g) => g < 1 / 3).length / own.size;
  assert.ok(Math.abs(share - 1 / 3) < 0.05, `${share}`);
});

// ---- the shadows ----
/** as much of the graphics library as a shadow map asks for */
function stage(ready = () => true) {
  const wiped: { x: number; y: number; w: number; h: number; size: number; depth: THREE.Texture | null }[] = [], program = { isReady: ready };
  let target: THREE.WebGLRenderTarget | null = null;
  const renderer = { getRenderTarget: () => target, setRenderTarget: (it: THREE.WebGLRenderTarget | null) => { target = it; }, compile: () => {}, getContext: () => null, initRenderTarget: () => {}, clear: () => {}, autoClear: true, properties: { get: () => ({ currentProgram: program }) },
    render: () => { const s = target!.scissor; assert.ok(target!.scissorTest); wiped.push({ x: s.x, y: s.y, w: s.z, h: s.w, size: target!.width, depth: target!.depthTexture }); } } as unknown as THREE.WebGLRenderer;
  const scene = new THREE.Scene(), post = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.ShaderMaterial()); post.layers.enable(5); post.castShadow = true; post.frustumCulled = false; scene.add(post);
  return { renderer, scene, wiped };
}
const SUN = new THREE.Vector3(0.5, 0.7, 0.3).normalize();

test('the shadows are drawn a piece at a time, a whole map before it is shown, and not at all while the eye only turns', () => {
  const { renderer, scene, wiped } = stage(), uniforms = shadowUniforms(), clips: THREE.Matrix4[] = [], shade = new StillShade(uniforms, 'medium', (clip) => { clips.push(clip.clone()); return true; });
  const eye = new THREE.Vector3(0, 12, 0);
  let now = 1000;
  const frame = () => { wiped.length = clips.length = 0; shade.update(renderer, scene, eye, 10, SUN, 1, now += 33); return wiped.length; };
  frame();
  assert.ok(shade.ready && wiped.length > 10, 'the first maps are there at once');
  // the pieces cover the map, and the light looks at each
  const wide = wiped.filter((it) => it.size === 4096);
  assert.equal(wide.reduce((sum, it) => sum + it.w * it.h, 0), 4096 ** 2);
  assert.equal(new Set(wide.map((it) => `${it.x} ${it.y}`)).size, wide.length);
  for (let i = 0; i < 5; i++) assert.equal(frame(), 0, 'it stands: nothing to draw');
  // a walk of 200 m at 5 m/s, then a flight at 60 m/s: never more than a few pieces in a frame, and the ring of shadows never jumps
  let most = 0, before = uniforms.uShadowArea.value.w;
  for (const speed of [5, 60]) for (let i = 0; i < 600; i++) {
    eye.x += speed * 0.033;
    most = Math.max(most, frame());
    const area = uniforms.uShadowArea.value;
    assert.ok(Math.abs(area.x - eye.x) < 1e-6 && Math.abs(area.w - before) < 40, `ring ${before.toFixed()} → ${area.w.toFixed()} m`);
    before = area.w;
    // what is shown lies on the map
    const at = new THREE.Vector3(eye.x + area.w * 0.95, 10, eye.z).applyMatrix4(uniforms.uShadowMatrix.value);
    assert.ok(at.x > 0 && at.x < 1 && at.y > 0 && at.y < 1, `${at.x.toFixed(2)} ${at.y.toFixed(2)}`);
  }
  assert.ok(most <= 4, `${most} pieces in a frame`);
  assert.ok(before > 400);
  // faster than FreeEye ever goes at that height: the maps grow wider, and there is not much more to draw
  let drawn = 0;
  for (let i = 0; i < 300; i++) { eye.x += 260 * 0.033; const n = frame(); if (i >= 100) drawn += n; }
  assert.ok(drawn / 200 < 3.2, `${(drawn / 200).toFixed(1)} pieces a frame`);
});
test('night skips target allocation, first daylight and context restoration get all four full-size targets', () => {
  const { renderer, scene } = stage(), shade = new StillShade(shadowUniforms(), 'medium', () => true), eye = new THREE.Vector3(0, 12, 0), room: number[] = [];
  renderer.initRenderTarget = (target) => { room.push(target.width); };
  shade.update(renderer, scene, eye, 10, SUN, 0, 1000);
  assert.equal(room.length, 0);
  shade.update(renderer, scene, eye, 10, SUN, 1, 1033);
  assert.deepEqual(room.sort(), [3072, 3072, 4096, 4096]);
  shade.forget();
  shade.update(renderer, scene, eye, 10, SUN, 1, 1066);
  assert.equal(room.length, 8);
});
test('a leap to another place has its shadows at once, and none are drawn by night', () => {
  const { renderer, scene, wiped } = stage(), uniforms = shadowUniforms(), shade = new StillShade(uniforms, 'low', () => true), eye = new THREE.Vector3(0, 12, 0);
  shade.update(renderer, scene, eye, 10, SUN, 1, 1000);
  eye.set(1500, 240, -900); wiped.length = 0;
  shade.update(renderer, scene, eye, 10, SUN, 1, 1033);
  assert.equal(wiped.length, 2, 'one pass per lost map');
  for (const map of [uniforms.uNearMap.value, uniforms.uShadowMap.value]) {
    assert.ok(wiped.some(it => it.depth === map && !it.x && !it.y && it.w === it.size && it.h === it.size));
  }
  assert.ok(uniforms.uNearArea.value.x === 1500 && uniforms.uNearParams.value.x === 1 && uniforms.uShadowArea.value.w > 300);
  // Both maps grew with altitude. Their full coverage is available on landing.
  const radii = [uniforms.uNearArea.value.w, uniforms.uShadowArea.value.w];
  assert.ok(radii[0] > 400 && radii[1] > 700);
  shade.update(renderer, scene, eye, 10, SUN, 1, 1050);
  assert.deepEqual([uniforms.uNearArea.value.w, uniforms.uShadowArea.value.w], radii);
  wiped.length = 0; eye.x += 500;
  shade.update(renderer, scene, eye, 10, SUN, 0, 1066);
  assert.equal(wiped.length, 0); assert.equal(uniforms.uShadowParams.value.x, 0);
});
test('where a house has changed only the pieces of the maps its shadow falls on are drawn again, in the maps in use', () => {
  const { renderer, scene, wiped } = stage(), uniforms = shadowUniforms(), clips: THREE.Matrix4[] = [], shade = new StillShade(uniforms, 'medium', (clip) => { clips.push(clip.clone()); return true; }), eye = new THREE.Vector3(40, 12, -30);
  let now = 1000;
  const frame = () => { wiped.length = clips.length = 0; shade.update(renderer, scene, eye, 10, SUN, 1, now += 33); return wiped.length; }, all = (most = 60) => { const got: { size: number; x: number; y: number; w: number; clip: THREE.Matrix4 }[] = []; for (let i = 0; i < most; i++) { const n = frame(); assert.ok(n <= 1, 'one a frame'); for (let k = 0; k < n; k++) got.push({ ...wiped[k], clip: clips[k] }); } return got; };
  const house = (x: number, z: number, side: number) => new THREE.Box3(new THREE.Vector3(x, 5, z), new THREE.Vector3(x + side, 25, z + side));
  frame(); const first = wiped.map((it, i) => ({ ...it, clip: clips[i] })), maps = [uniforms.uNearMatrix.value.clone(), uniforms.uShadowMatrix.value.clone()];
  all(12);
  // does any of the box lie in the light of a piece?
  const under = (box: THREE.Box3, clip: THREE.Matrix4, more = 0) => { const b = new THREE.Box3(); for (let c = 0; c < 8; c++) b.expandByPoint(new THREE.Vector3(c & 1 ? box.max.x : box.min.x, c & 2 ? box.max.y : box.min.y, c & 4 ? box.max.z : box.min.z).applyMatrix4(clip)); return b.max.x > -1 - more && b.min.x < 1 + more && b.max.y > -1 - more && b.min.y < 1 + more; };
  const name = (it: { size: number; x: number; y: number }) => `${it.size} ${it.x} ${it.y}`; let some = 0;
  for (const box of [house(50, -20, 10), house(300, 200, 120), house(-420, 90, 60), house(60, 10, 1), house(3000, 0, 100)]) {
    const must = first.filter((it) => under(box, it.clip)).map(name), may = first.filter((it) => under(box, it.clip, 0.007)).map(name);
    shade.touched([box]);
    const got = all().map(name); some += got.length;
    assert.ok(new Set(got).size === got.length && must.every((it) => got.includes(it)) && got.every((it) => may.includes(it)), `${must} | ${got}`);
    assert.ok(shade.settled && maps[0].equals(uniforms.uNearMatrix.value) && maps[1].equals(uniforms.uShadowMatrix.value), 'the maps in use stay in use');
  }
  assert.ok(some > 5 && some < 30, `${some}`);
  // squares that come one after another do not have the same piece drawn in every frame
  let drawn = 0; for (let i = 0; i < 90; i++) { shade.touched([house(300, 200, 20)]); drawn += frame(); }
  assert.ok(drawn >= 5 && drawn <= 24, `${drawn}`);
  all();
  // in a flight what can wait is mended so many metres on, unless the eye comes to rest
  for (const stop of [1000, 20]) {
    for (let i = 0; i < 20; i++) { eye.x += 0.05; frame(); }
    let first = -1; shade.touched([house(300, 200, 20)], 5);
    for (let i = 0; i < 160 && first < 0; i++) { eye.x += i < stop ? 0.05 : 0; if (frame()) first = i; }
    assert.ok(stop > 160 ? Math.abs(first * 0.05 - 5) < 0.3 : first > 20 && first < 60, `${first}`); all();
  }
  // most of it has changed: all of it, beside the one in use
  shade.touched([house(-900, -900, 1800)]);
  assert.equal(all().length, 25);
  // … and so it is if the scene has taken another middle since
  shade.setOrigin(0.5, 0.4, 3e7); shade.setOrigin(0.5, 0.4 + 1e-6, 3e7); eye.z -= 30; all();
  shade.touched([house(300, 170, 20)]);
  assert.equal(all().length, 16);
});
test('whatever changes in a flight, no piece of the maps in use is older than what stands over it once the eye rests', () => {
  let seed = 5; const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647, corner = new THREE.Vector3();
  const { renderer, scene, wiped } = stage(), uniforms = shadowUniforms(), clips: THREE.Matrix4[] = [], shade = new StillShade(uniforms, 'medium', (clip) => { clips.push(clip.clone()); return true; }), eye = new THREE.Vector3(0, 30, 0);
  /** of each map its pieces, and when each was drawn */
  const drawn = new Map<THREE.Texture | null, Map<string, { clip: THREE.Matrix4; at: number }>>(), changes: { box: THREE.Box3; at: number }[] = [];
  let now = 1000, picture = 0, mended = 0;
  const frame = () => { wiped.length = clips.length = 0; picture++; shade.update(renderer, scene, eye, 10, SUN, 1, now += 33); wiped.forEach((it, i) => { if (!drawn.has(it.depth)) drawn.set(it.depth, new Map()); drawn.get(it.depth)!.set(`${it.x} ${it.y}`, { clip: clips[i], at: picture }); if (it.depth === uniforms.uNearMap.value || it.depth === uniforms.uShadowMap.value) mended++; }); };
  for (let leg = 0; leg < 12; leg++) {
    const way = random() * 6.28, speed = [0, 28, 28, 84][leg % 4], long = 60 + Math.floor(random() * 120);
    for (let i = 0; i < long; i++) {
      eye.x += Math.sin(way) * speed * 0.033; eye.z += Math.cos(way) * speed * 0.033;
      if (random() < 0.12) { const boxes = Array.from({ length: 1 + Math.floor(random() * 3) }, () => { const x = eye.x + (random() - 0.5) * 1600, z = eye.z + (random() - 0.5) * 1600; return new THREE.Box3(new THREE.Vector3(x, 5, z), new THREE.Vector3(x + 120, 40, z + 120)); }); shade.touched(boxes, random() < 0.5 ? 0 : 130); for (const box of boxes) changes.push({ box, at: picture }); }
      frame();
    }
    for (let i = 0; i < 90; i++) frame();
    assert.ok(shade.settled);
    for (const map of [uniforms.uNearMap.value, uniforms.uShadowMap.value]) for (const [name, { clip, at }] of drawn.get(map)!) for (const change of changes) {
      if (change.at < at) continue;
      const b = new THREE.Box3(); for (let c = 0; c < 8; c++) b.expandByPoint(corner.set(c & 1 ? change.box.max.x : change.box.min.x, c & 2 ? change.box.max.y : change.box.min.y, c & 4 ? change.box.max.z : change.box.min.z).applyMatrix4(clip));
      assert.ok(b.max.x <= -1 || b.min.x >= 1 || b.max.y <= -1 || b.min.y >= 1, `leg ${leg}: piece ${name} is of picture ${at}, what stands over it of ${change.at}`);
    }
  }
  assert.ok(changes.length > 100 && mended > 40, `${changes.length} ${mended}`);
});
test('which pieces a box throws its shadow on', () => {
  const flat = new THREE.Matrix4().makeScale(0.01, 0.01, 1), box = (x0: number, y0: number, x1: number, y1: number) => new THREE.Box3(new THREE.Vector3(x0, y0, -5), new THREE.Vector3(x1, y1, 5));
  assert.equal(piecesUnder(box(10, 10, 20, 20), flat, 4), 1);
  assert.equal(piecesUnder(box(80, 80, 90, 90), flat, 4), 1 << 15);
  assert.equal(piecesUnder(box(20, 10, 30, 20), flat, 4), 0b11);
  assert.equal(piecesUnder(box(-500, -500, 500, 500), flat, 4), 0xffff);
  assert.equal(piecesUnder(box(110, 10, 150, 20), flat, 4), 0);
  assert.equal(piecesUnder(box(-50, 10, -10, 20), flat, 4), 0);
});
test('the maps in use stay on the land when the scene takes another middle', () => {
  const { renderer, scene } = stage(), uniforms = shadowUniforms(), shade = new StillShade(uniforms, 'low', () => true), eye = new THREE.Vector3(1200, 12, 300), metres = 3e7;
  shade.setOrigin(0.5, 0.4, metres);
  shade.update(renderer, scene, eye, 10, SUN, 1, 1000);
  const place = new THREE.Vector3(1230, 11, 310), before = place.clone().applyMatrix4(uniforms.uShadowMatrix.value);
  // 1200 m further east, and metres of another length there
  shade.setOrigin(0.5 + 1200 / metres, 0.4, metres * 1.0001);
  const there = (p: THREE.Vector3) => new THREE.Vector3((p.x - 1200) * 1.0001, p.y, p.z * 1.0001);
  shade.update(renderer, scene, there(eye), 10, SUN, 1, 1033);
  const after = there(place).applyMatrix4(uniforms.uShadowMatrix.value);
  assert.ok(before.distanceTo(after) < 1e-5, `${before.toArray()} ${after.toArray()}`);
});

// ---- the pace ----

/** A card that takes `cost` ms for a picture, of which the browser tells `told` ms after it is done, and a page that asks for one when it is due, the eye resting at times. Its times, and how many were as long after the last as most. */
function run(cost: (scale: number, now: number) => number, seconds: number, beat = 1000 / 60, least = 0.72, rests = (_now: number) => false, told = 0) {
  const pace = new Pace(least), sent: number[] = [], times: number[] = [], scales: [at: number, scale: number][] = [];
  let free = 0;
  for (let now = 5000; now < 5000 + seconds * 1000; now += beat) {
    while (sent.length && sent[0] + told <= now) sent.shift();
    const behind = sent.length >= 3 || !pace.due(now);
    if (pace.tick(now, sent.length, [rests(now) ? 0 : now, 0, 0, 0, 0])) scales.push([now, pace.scale]);
    if (behind) continue;
    free = Math.max(free, now + 4) + cost(pace.scale, now); sent.push(free); times.push(now); pace.drawn(now);
  }
  const gaps = times.slice(-120).map((t, i, all) => i ? t - all[i - 1] : 0).slice(1), usual = gaps.slice().sort((a, b) => a - b)[gaps.length >> 1];
  return { pace, scales, usual, even: gaps.filter((g) => Math.abs(g - usual) < 1).length / gaps.length };
}
test('pictures come evenly: sixty a second where the card can, thirty where it cannot', () => {
  const quick = run(() => 6, 20), middle = run(() => 25, 20), fast = run(() => 5, 20, 1000 / 144);
  assert.ok(Math.abs(quick.usual - 16.7) < 0.1 && quick.even > 0.99, `${quick.usual} ${quick.even}`);
  assert.ok(Math.abs(middle.usual - 33.3) < 0.1 && middle.even > 0.99 && middle.pace.scale === 1, `${middle.usual} ${middle.even} ${middle.pace.scale}`);
  assert.ok(fast.usual < 14.5 && fast.even > 0.99, `${fast.usual}`);
});
test('a card that keeps up keeps all its points, though the browser tells of its pictures late and the screen ticks a little slower than sixty', () => {
  // the laptop's: a tick of 17.9 ms, two of which are more than 34.5; the page had gone down to 0.72 there for nothing
  for (const cost of [8, 15]) for (const told of [0, 16, 24]) { const it = run(() => cost, 40, 17.9, 0.72, undefined, told); assert.ok(it.pace.scale === 1 && it.even > 0.99 && it.usual < 18, `${cost} ${told}: ${it.pace.scale} ${it.even} ${it.usual}`); }
  // a card a little too slow for every tick still gives up a few, and one far too slow draws at every other tick, evenly
  const little = run((scale) => 21 * scale ** 2, 60, 17.9, 0.72, undefined, 16), far = run((scale) => 60 * scale ** 2, 60, 17.9, 0.72, undefined, 16);
  assert.ok(little.pace.scale > 0.8 && little.pace.scale < 1 && little.even > 0.97, `${little.pace.scale} ${little.even}`);
  assert.ok(Math.abs(far.usual - 35.8) < 0.1 && far.even > 0.9, `${far.usual} ${far.even}`);
  // … and comes back to every tick and to all its points when the load is over
  const over = run((scale, now) => (now < 20_000 ? 60 : 15) * scale ** 2, 60, 17.9, 0.72, undefined, 16);
  assert.ok(over.usual < 18 && over.even > 0.99 && over.pace.scale === 1, `${over.usual} ${over.even} ${over.pace.scale}`);
});
test('where thirty are too many for the card it gets fewer points, and gives them back when it can', () => {
  const slow = run((scale) => 42 * scale ** 2, 40);
  assert.ok(slow.even > 0.9 && Math.abs(slow.usual - 33.3) < 0.1 && slow.pace.scale < 0.95 && slow.pace.scale >= 0.72, `${slow.usual} ${slow.even} ${slow.pace.scale}`);
  const eased = run((scale, now) => (now < 25_000 ? 42 : 24) * scale ** 2, 60);
  assert.equal(eased.pace.scale, 1);
  const whole = run((scale) => 42 * scale ** 2, 30, 1000 / 60, 1);
  assert.equal(whole.pace.scale, 1, 'the high level never gives any up');
});
test('the picture sharpens while the eye rests, and goes on as before', () => {
  // it flies until 20 s, rests until 26 s, and flies on; the card is done with whole pictures in 30 ms, and with the way's own work not in time
  const rests = (now: number) => now > 20_000 && now < 26_000, { scales } = run((scale, now) => (rests(now) ? 30 : 42) * scale ** 2, 30, 1000 / 60, 0.72, rests);
  const at = (t: number) => scales.filter(([now]) => now <= t).at(-1)?.[1] ?? 0.86;
  assert.ok(at(19_900) < 0.95, `${at(19_900)}`);
  assert.equal(at(22_000), 1, 'sharp within two seconds');
  assert.equal(at(26_100), at(19_900), 'and at once as it was');
  // a card that cannot do whole pictures: as many points as it can, and no swinging to and fro
  const slow = run((scale) => 45 * scale ** 2, 40, 1000 / 60, 0.72, (now) => now > 20_000), rest = slow.scales.filter(([now]) => now > 24_000);
  assert.ok(slow.pace.scale > 0.75 && slow.pace.scale < 0.95 && rest.length < 12, `${slow.pace.scale} ${rest.length}`);
});
test('a stationary view picks plants once more when the occlusion map arrives', async () => {
  const clip = new THREE.Matrix4().makeScale(2, 2, 2), eye = new THREE.Vector3(0, 20, 0);
  let picks = 0;
  const field: PlantField = Object.assign(Object.create(PlantField.prototype), {
    seen: new THREE.Matrix4(), eye: new THREE.Vector3(), back: new THREE.Matrix4(),
    drawn: { show() {} }, highest: 60, pick() { picks++; },
  });
  field.choose(clip, eye);
  await field.hideBehind({ grid: 64, tiles: [] }, []);
  field.choose(clip, eye);
  field.choose(clip, eye);
  assert.equal(picks, 2);
});

test('a late root correction invalidates a stationary view and uploads the shared heights', () => {
  const sample = {
    count: 1, x: Float32Array.of(10), y: Float32Array.of(20), h: Float32Array.of(30),
    kind: Uint8Array.of(0), size: Float32Array.of(1), turn: Float32Array.of(0), tone: Float32Array.of(0),
  };
  const { texels, positions } = plantTable(sample, 1);
  const table = new THREE.DataTexture(texels, 2, 1, THREE.RGBAFormat, THREE.FloatType);
  const clip = new THREE.Matrix4().makeScale(2, 2, 2), eye = new THREE.Vector3();
  let picks = 0;
  const field: PlantField = Object.assign(Object.create(PlantField.prototype), {
    seen: new THREE.Matrix4(), eye: new THREE.Vector3(), back: new THREE.Matrix4(),
    table, plants: positions, squares: squaresOf(sample), drawn: { show() {} }, pick() { picks++; },
  });
  field.choose(clip, eye);
  const version = table.version;
  field.placeRoots(() => 42);
  field.choose(clip, eye);
  field.choose(clip, eye);
  assert.equal(picks, 2);
  assert.equal(table.version, version + 1);
  assert.equal(texels[1], 42);
});

test('plants are left out only where houses hide all of them', () => {
  // level land at 20 m, and across the view to the north a row of houses of four floors, 80 m long, with or without a gap in it
  const grid = 64, n = 2 ** NEAR_ZOOM, x = Math.floor(mercatorX01(FORUM[0]) * n), y = Math.floor(mercatorY01(FORUM[1]) * n), tiles: Relief['tiles'] = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) tiles.push({ x: x + i, y: y + j, heights: new Float32Array((grid + 1) ** 2).fill(20), waters: [] });
  const row = (gap: number) => [-20 - gap / 2, 20 + gap / 2].map((at) => ({ at: [at, -40], turn: 0, w: 40, d: 14, floor: 20, foot: 20, floors: 4, seed: 7, outline: [[at - 20, -47], [at + 20, -47], [at + 20, -33], [at - 20, -33]] }) as unknown as House);
  const screenOf = (gap: number) => { const it = new PlantScreen(grid); for (const _ of it.lay({ grid, tiles }, row(gap))); it.from(0, 0, 21.7, 60); return it; };
  const behind = { x0: -10, x1: 10, y0: -120, y1: -90, top: 26 }, row0 = screenOf(0);
  assert.equal(row0.hides(behind, 5), true, 'low plants right behind the row');
  assert.equal(row0.hides({ ...behind, top: 50 }, 5), false, 'a crown over the roofs');
  assert.equal(row0.hides({ ...behind, x1: 120 }, 5), false, 'some of them stand past the end of the row');
  assert.equal(row0.hides({ ...behind, y1: -20 }, 5), false, 'some of them stand before it');
  assert.equal(row0.hides({ ...behind, y0: 90, y1: 120 }, 5), false, 'behind the eye there is nothing');
  assert.equal(screenOf(5).hides(behind, 5), false, 'they show through a gap');
  row0.from(0, 0, 90, 60);
  assert.equal(row0.hides(behind, 5), false, 'from high above');
});
test('the depth of the shadows is not spread wider than sixteen bits can tell', () => {
  for (const up of [0.05, 0.1, 0.2, 0.35, 0.6, 1]) for (const ground of [20, 100, 200]) for (const half of [90, 700]) {
    const { reach, past } = depthFor(half, up, ground);
    assert.ok((reach + past) / 65535 < 0.06, `${half} ${up} ${ground}: ${reach + past}`);
    assert.ok(past >= half * Math.sqrt(1 - up * up), 'the far edge of the map is still in it');
  }
});
