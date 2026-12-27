import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import type { BaseUniforms } from '../src/world3d/map/materials.ts';
import { brookEdge, chartOf, depthAt, dressWater, edgeOf, rippleData, type WaterFaces } from '../lib/looks/water.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

// ---- what the river's look leans on in the engine and next door

test('the engine still says of its water what the look reads', () => {
  const materials = read('../src/world3d/map/materials.ts'), tiles = read('../src/world3d/map/WorldTiles.ts'), culling = read('../src/world3d/map/surfaceCulling.ts');
  for (const line of ['attribute float aGround;', 'attribute float aShore;', 'vec4 world = modelMatrix * vec4(position.x, position.y + aGround * uExag, position.z, 1.0);']) assert.ok(materials.includes(line), line);
  for (const name of ['uDetail', 'uDetailScale', 'uWorldShift']) assert.ok(new RegExp(`\\b${name}\\b`).test(materials), name);
  // a stream has the same shore everywhere, and that is how it is told from the river
  assert.ok(tiles.includes("streams.geometry.setAttribute('aShore', new THREE.BufferAttribute(new Float32Array(data.streams.positions.length / 3).fill(3), 1))"));
  // all the faces of a piece of water, not only those in view
  assert.match(culling, /private readonly source: Indices;/);
  assert.match(culling + tiles, /userData\.selection\b/);
});
test('… the last frame for the mirror has its names', () => {
  const mirror = read('../src/world3d/map/screenMirror.ts');
  for (const name of ['uMirrorMap', 'uMirrorClip', 'uMirrorEye', 'uMirrorOn']) assert.match(mirror, new RegExp(`^  ${name}: \\{ value:`, 'm'));
  assert.match(mirror, /SCREEN_MIRROR/);
});
test('… and light and haze come from the same functions as on the land', () => {
  const all = read('../src/world3d/map/shaders/common.ts') + read('../src/world3d/map/shaders/skyLight.ts') + read('../src/world3d/map/sunShadow.ts');
  for (const head of ['vec3 moonSurface(vec3', 'float cloudSun(vec3', 'vec3 toLinear(vec3', 'vec3 fogged(vec3', 'vec3 skyward(vec3', 'vec3 skyAt(vec3', 'vec3 skyLight(vec3', 'float hazeShare(float', 'float sunShadowStill(vec3', 'float shadeSky(float']) assert.ok(all.includes(head), head);
});
test('the clouds are written down as the water reads them', () => {
  const clouds = read('../lib/CloudSky.ts');
  assert.match(clouds, /name: 'CloudSky'/);
  for (const name of ['uNow', 'uBefore', 'uFresh', 'uLit', 'uShade']) assert.match(clouds, new RegExp(`${name}: \\{ value:`));
  assert.ok(clouds.includes('vec3 cloud = uLit * (c.r * c.r * 8.0) + uShade * (c.g * c.g);'));
});

// ---- the ripples

test('ripples fit on to themselves and are as steep as said', () => {
  const n = 64, r = rippleData(n);
  let slope = 0, height = 0, seam = 0, inside = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const m = 4 * (j * n + i), next = 4 * (j * n + (i + 1) % n), d = Math.abs(r[next + 3] - r[m + 3]);
    slope += r[m + 2]; height += r[m + 3] ** 2;
    if (i === n - 1) seam += d / n; else inside += d / n / (n - 1);
    assert.ok(Math.abs(r[m + 2] - r[m] ** 2 - r[m + 1] ** 2) < 1e-4);
  }
  assert.ok(Math.abs(slope / n / n - 1) < 1e-3); assert.ok(Math.abs(height / n / n - 1) < 1e-3);
  assert.ok(seam < inside * 1.6, `${seam} at the seam, ${inside} inside`);
  assert.deepEqual(rippleData(n).slice(0, 64), r.slice(0, 64));
});

// ---- the chart

/** A straight river 200 m wide and 3 km long, from the south-east to the north-west or the other way, in 10 m squares. */
function river(level: (along: number) => number, base = 0): WaterFaces {
  const L = 300, W = 20, points = new Float32Array(4 * (L + 1) * (W + 1)), faces: number[] = [], c = Math.SQRT1_2;
  for (let i = 0; i <= L; i++) for (let j = 0; j <= W; j++) {
    const s = i * 10, n = (j - W / 2) * 10;
    // s goes to the north-west (−x, −z); to the left of that is the south-west (−x, +z)
    points.set([-s * c + n * c, -s * c - n * c, base + level(s), Math.min(60, Math.min(j, W - j) * 10)], 4 * (i * (W + 1) + j));
    if (i < L && j < W) { const a = i * (W + 1) + j, b = a + W + 1; faces.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  return { points, faces };
}
const at = (chart: NonNullable<ReturnType<typeof chartOf>>, x: number, z: number) => { const i = Math.floor((x - chart.x) / chart.cell), j = Math.floor((z - chart.z) / chart.cell), m = 4 * (j * chart.wide + i); return [...chart.data.slice(m, m + 4)]; };

for (const base of [0, 13, -20]) test(`a river is charted down its current from bank to bank, at ${base} m`, () => {
  const c = Math.SQRT1_2, chart = chartOf([river((s) => -s * 0.0003, base)])!;
  const place = (s: number, n: number) => at(chart, -s * c + n * c, -s * c - n * c);
  const a = place(700, 0), b = place(1700, 0);
  assert.ok(Math.abs(a[2] + a[3] - 201) < 30, `${a[2]} m to the left and ${a[3] - 1} to the right of two hundred`);
  assert.equal(at(chart, chart.x + 1, chart.z + 1)[3], 0);
  assert.ok(Math.abs(b[1] - a[1] - 1000) < 90, `${b[1] - a[1]} m for a thousand`);
  // the left bank, looking down the current, is the south-west one: −n
  const left = place(1500, -80)[2], middle = place(1500, 0)[2], right = place(1500, 80)[2];
  assert.ok(left < middle && middle < right, [left, middle, right].join());
  assert.ok(Math.abs(middle - 100) < 25, `${middle} m from the left bank in the middle of two hundred`);
  // it runs down, whichever way that is; on the level it comes from the south-east, as the Mondego does
  const up = chartOf([river((s) => s * 0.0003, base)])!;
  assert.ok(at(up, -700 * c, -700 * c)[1] > at(up, -1700 * c, -1700 * c)[1]);
  const flat = chartOf([river(() => 0, base)])!;
  assert.ok(at(flat, -700 * c, -700 * c)[1] < at(flat, -1700 * c, -1700 * c)[1]);
});
test('no water, no chart', () => assert.equal(chartOf([]), null));
test('the river is shallow, with a deeper way through everywhere', () => {
  let least = Infinity, most = 0;
  for (let s = 0; s < 6000; s += 20) {
    let deepest = 0;
    for (let k = 1; k < 30; k++) { const d = depthAt(s, k / 30, k / 30 * 230); deepest = Math.max(deepest, d); least = Math.min(least, d); }
    most = Math.max(most, deepest);
    assert.ok(deepest > 0.7, `${deepest} m at most at ${s} m`);
  }
  assert.ok(least >= 0 && least < 0.25, `${least}`); assert.ok(most < 3.5, `${most}`);
});

// ---- the edge

test('the strip by the bank lies outside the water, unbroken', () => {
  const piece = river(() => 0, 5), { place, ground, shore, index } = edgeOf(piece);
  let out = 0;
  for (let i = 0; i < shore.length; i++) {
    assert.equal(ground[i], 5);
    if (shore[i] >= 0) continue;
    out++;
    const x = place[3 * i], z = place[3 * i + 2], c = Math.SQRT1_2, s = -(x + z) * c, n = (x - z) * c;
    assert.ok(Math.abs(n) > 100.5 || s < -0.5 || s > 3000.5, `${s} ${n} is in the river`);
    assert.ok(Math.abs(n) < 105 && s > -5 && s < 3005);
  }
  assert.equal(out, 2 * 600); // (two points a side of a square; the river's two ends go on elsewhere)
  assert.ok(Math.max(...index) < shore.length);
  // two pieces that meet have no strip between them within one piece; and one in other units is as wide on the ground
  const half = edgeOf(piece, 0.5);
  assert.ok(Math.abs(Math.hypot(half.place[3 * (shore.length - 1)] - half.place[3 * (shore.length - 2)], half.place[3 * (shore.length - 1) + 2] - half.place[3 * (shore.length - 2) + 2]) * 2 - Math.hypot(place[3 * (shore.length - 1)] - place[3 * (shore.length - 2)], place[3 * (shore.length - 1) + 2] - place[3 * (shore.length - 2) + 2])) < 0.05);
});

test('a stream has its banks on both sides, none across it nor where it bends into itself', () => {
  // 30 m east, then 30 m south-east, 2.6 m wide, cut every 10 m as the land's cells do it, each piece with points of its own; sloping east
  const at: number[] = [], faces: number[] = [];
  const ribbon = (x: number, z: number, dx: number, dz: number) => {
    for (let s = 0; s < 30; s += 10) {
      const n = at.length / 4;
      for (const [l, w] of [[s, 1.3], [s, -1.3], [s + 10, 1.3], [s + 10, -1.3]]) { const px = x + dx * l - dz * w, pz = z + dz * l + dx * w; at.push(px, pz, 7 + px * 0.1, 3); }
      faces.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
    }
  };
  ribbon(0, 0, 1, 0); ribbon(30, 0, Math.SQRT1_2, Math.SQRT1_2);
  const { place, ground, shore, index } = brookEdge({ points: new Float32Array(at), faces });
  assert.equal(index.length % 6, 0);
  let long = 0;
  for (let q = 0; q < index.length; q += 6) {
    const [a, b, c] = [index[q], index[q + 1], index[q + 2]], x = place[3 * c] - place[3 * a], z = place[3 * c + 2] - place[3 * a + 2];
    long += Math.hypot(x, z) - 0.3; // (each goes 15 cm over its ends)
    assert.ok(Math.abs(z) < 0.02 || Math.abs(z / x - 1) < 0.02, 'a bank across the stream');
    assert.ok(shore[a] > 101 && shore[b] < 100 && shore[b] > 98);
    assert.ok(Math.abs(ground[b] - 7 - place[3 * b] * 0.1) < 0.02, 'it lies as the land does');
  }
  // four sides of thirty metres, a little less where the two meet
  assert.ok(long > 108 && long <= 121, `${long}`);
});

// ---- how it gets on to the river

test('the strip lies by the river itself, not by what the engine warms it up with', async () => {
  // (the engine draws what is new once by a stand-in that hangs straight in a scene of its own)
  assert.ok(read('../src/world3d/map/WarmBatch.ts').includes('scene.add(proxy);'));
  const water = new THREE.ShaderMaterial({ uniforms: { uWorldShift: { value: new THREE.Vector2() }, uDetailScale: { value: 1 } } }), look = dressWater(water, {} as BaseUniforms, 'medium');
  // 200 m of river, 40 m wide: the banks, and a line in the middle
  const at: number[] = [], shore: number[] = [], index: number[] = [];
  for (let i = 0; i <= 20; i++) for (let k = 0; k < 3; k++) { at.push(i * 10, 0, k * 20); shore.push(k === 1 ? 20 : 0); if (i && k) { const n = 3 * i + k; index.push(n - 4, n - 3, n - 1, n - 3, n, n - 1); } }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(at), 3));
  geometry.setAttribute('aGround', new THREE.BufferAttribute(new Float32Array(shore.length).fill(3.5), 1));
  geometry.setAttribute('aShore', new THREE.BufferAttribute(new Float32Array(shore), 1));
  geometry.setIndex(index);
  const scene = new THREE.Scene(), tile = new THREE.Group(), river = new THREE.Mesh(geometry, water), warm = new THREE.Scene(), standIn = new THREE.Mesh(geometry, water);
  scene.add(tile.add(river)); warm.add(standIn);
  river.layers.mask = 0;
  let compiled = 0;
  const renderer = { getRenderTarget: () => null, setRenderTarget: () => {}, compile: () => { compiled++; } } as unknown as THREE.WebGLRenderer, camera = new THREE.Camera(), group = null as unknown as THREE.Group;
  for (let twice = 0; twice < 2; twice++) water.onBeforeRender(renderer, warm, camera, geometry, standIn, group);
  assert.equal(standIn.children.length, 0);
  for (let twice = 0; twice < 2; twice++) water.onBeforeRender(renderer, scene, camera, geometry, river, group);
  assert.equal(river.children.length, 1);
  assert.equal(river.children[0].layers.mask, 0, 'it is hidden with its water');
  river.layers.mask = 1;
  assert.equal(river.children[0].layers.mask, 1);
  // its program is asked for once, beforehand; the chart is there soon after the last of the water
  await new Promise((done) => setTimeout(done, 600));
  assert.equal(compiled, 1);
  assert.ok(water.uniforms.uChart.value.image.width > 20);
  look.dispose();
  assert.equal(river.children.length, 0);
});
