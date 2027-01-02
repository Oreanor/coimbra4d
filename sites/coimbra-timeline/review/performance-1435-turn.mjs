// Repeat identical camera angles over the packed scene. Test the submission callbacks,
// including the exact offsets sent by multi-draw. No WebGL context, shaders or pixels.
import '../../../scripts/town/turn.mjs';
import { readFileSync as read } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const [before, after] = process.argv.slice(2, 4).map((s) => resolve(s));
assert(after && before !== after);
const load = (dir, path) => import(pathToFileURL(join(dir, path)).href);
const get = (dir, path) => read(join(dir, path));
const { Vector3, Matrix4, Frustum, PerspectiveCamera } = await import('three');
const { startCamera } = await load(before, 'lib/viewer/start.ts');
const { townAt } = await load(before, 'lib/town/coordinates.ts');
const { unpack } = await load(after, 'scripts/maps/pack.mjs');
const { join: combine } = await load(after, 'lib/maps/join.ts');
await (
  await import('meshoptimizer')
).default.MeshoptDecoder.ready;
const stateFile = '.map-cache/2026-medium.json';
const state = JSON.parse(get(after, stateFile)),
  old = JSON.parse(get(before, stateFile));
const block = (id) => 'public/maps/' + id + '.br';
const open = (id) => unpack(get(after, block(id)));
assert.deepEqual(old.blocks, state.blocks);
const common = Object.keys(old.files).filter((id) => id !== old.index);
for (const id of common) assert(get(before, block(id)).equals(get(after, block(id))), id);
console.log('identical compressed files', common.length);
const { layout } = open(state.index);
const ground = (await load(before, 'lib/town/relief.ts')).groundOn(open(state.relief));
const town = await (
  await load(before, 'lib/town/unpack.ts')
).unpack(get(before, 'public/today/town.json.gz'));
const initial = startCamera(new URLSearchParams(), null);
const [x, z] = townAt(initial.at);
const eye = new Vector3(x, ground(x, z) + initial.height, z);
const cache = new Map();
const reader = {
  layout,
  blockBytes: (key) => state.blockBytes[key],
  async block(key) {
    if (!cache.has(key)) {
      const group = open(state.blocks[key]);
      for (const [k, { with: parts, ...main }] of Object.entries(group)) {
        if (parts?.length) group[k] = combine([main, ...parts.map(([id]) => open(id))]);
      }
      cache.set(key, group);
    }
    return cache.get(key);
  },
};
const views = [];
for (const dir of [before, after]) {
  const { TownView } = await load(dir, 'lib/town/TownView.ts');
  const { Solids } = await load(dir, 'lib/town/solids.ts');
  const { standaloneUniforms } = await load(dir, 'src/world3d/map/simpleLit.ts');
  const view = new TownView(town, standaloneUniforms(), ground, {
    reader,
    lights: layout.lights,
    solids: new Solids(town),
  });
  view.choose(eye, 16);
  for (let i = 0; i < 1000 && view.busy; i++) {
    await new Promise((resolve) => setImmediate(resolve));
    view.step(50);
  }
  assert(!view.busy && view.detailed);
  const keys = view.shown.map((n) => n.key).sort();
  console.log('scene', keys.length, view.triangles, view.near, cache.size);
  assert.equal(
    createHash('sha256').update(JSON.stringify(keys)).digest('hex'),
    'd1691cc96a595685713bcf50406c2d16e1c28d077cb9294beb25bc98c49da827',
  );
  views.push(view);
}
const frames = Array.from({ length: 180 }, (_, i) => {
  const camera = new PerspectiveCamera(36.87, 1.6, 0.3, 10000);
  const angle = ((initial.heading + 2 * i) * Math.PI) / 180;
  camera.position.copy(eye);
  camera.lookAt(x + Math.sin(angle), eye.y + Math.tan((initial.tilt * Math.PI) / 180), z - Math.cos(angle));
  camera.updateMatrixWorld();
  const clip = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  return { camera, clip, frustum: new Frustum().setFromProjectionMatrix(clip) };
});
function test(view, multi, trace) {
  let total = 0,
    calls = 0;
  const counts = [],
    records = [];
  const gl = {
    drawElements() {
      calls++;
    },
  };
  const extension = {
    multiDrawElementsWEBGL(mode, sizes, first, type, offsets, from, n) {
      calls++;
      if (trace) for (let i = 0; i < n; i++) records.push(offsets[from + i], sizes[first + i]);
    },
  };
  const renderer = {
    getContext: () => gl,
    extensions: { has: () => multi, get: () => extension },
    info: {
      render: { frame: 0 },
      update(count) {
        total += count;
      },
    },
  };
  const start = performance.now();
  for (const { camera, clip, frustum } of frames) {
    renderer.info.render.frame++;
    const prior = total;
    view.choose(eye, 16, clip);
    for (const node of view.shown) {
      const mesh = node.meshes[0];
      if (!mesh?.visible || !frustum.intersectsObject(mesh)) continue;
      const { geometry, material } = mesh;
      mesh.onBeforeRender(renderer, null, camera, geometry, material);
      const { count, start } = geometry.drawRange;
      if (trace) records.push(renderer.info.render.frame, node.key, start, count);
      total += count;
      if (count > 0) calls++;
      mesh.onAfterRender(renderer);
    }
    counts.push((total - prior) / 3);
  }
  const elapsed = performance.now() - start;
  assert(counts.every((c) => Number.isInteger(c) && c > 0));
  return { counts, records, triangles: Math.round(total / 3 / frames.length), calls, elapsed };
}
for (const multi of [true, false]) {
  const a = views.map((v) => test(v, multi, multi));
  if (multi) {
    assert(a[0].records.length);
    assert.deepEqual(a[0].records, a[1].records);
  }
  const times = [[], []];
  for (let j = 0; j < 10; j++)
    for (const n of j % 2 ? [1, 0] : [0, 1]) {
      const run = test(views[n], multi, false);
      assert.deepEqual(run.counts, a[n].counts);
      if (j) times[n].push(run.elapsed);
    }
  assert(a[0].counts.every((count, i) => count >= a[1].counts[i]));
  console.log({
    multi,
    frames: frames.length,
    trianglesPerFrame: a.map((r) => r.triangles),
    draws: a.map((r) => r.calls),
    medianPassMs: times.map((t) => +t.sort((a, b) => a - b)[4].toFixed(2)),
  });
}
for (const view of views) view.dispose();
