// Run from the repository root with Node 26. No browser, GPU, network or file changes.
import '../../../scripts/town/turn.mjs';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { setImmediate } from 'node:timers/promises';
import assert from 'node:assert/strict';

const { Vector3, Scene, Mesh, BoxGeometry, ShaderMaterial, UnsignedShortType } = await import('three');
const { SNAPSHOTS } = await import('../../../lib/snapshots.ts');
const { unpack } = await import('../../../lib/town/unpack.ts');
const { Solids } = await import('../../../lib/town/solids.ts');
const { lightsFor } = await import('../../../lib/town/lamps.ts');
const { TownView, FROM, SIDE } = await import('../../../lib/town/TownView.ts');
const { SIGHT } = await import('../../../lib/looks/level.ts');
const { blockOf } = await import('../../../lib/maps/format.ts');
const { standaloneUniforms } = await import('../../../src/world3d/map/simpleLit.ts');
const { shadowUniforms } = await import('../../../src/world3d/map/sunShadow.ts');
const { StillShade } = await import('../../../lib/PlantField.ts');
const { startCamera } = await import('../../../lib/viewer/start.ts');
const { townAt } = await import('../../../lib/town/coordinates.ts');
const { Patience } = await import('../../../lib/passage/patience.ts');
const { pavingsOf } = await import('../../../lib/town/paving.ts');
const { streetInputs } = await import('../../../scripts/maps/streets.mjs');
const time = () => performance.now();
const digest = (data) => createHash('sha256').update(data).digest('hex').slice(0, 16);
const median = (values) => +[...values].sort((a, b) => a - b)[Math.floor(values.length / 2)].toFixed(2);
const data = {};
const camera = startCamera(new URLSearchParams(), null);
const [x, z] = townAt(camera.at);
const ground = () => 40;
const eye = new Vector3(x, camera.height + ground(), z);
const stall = () => new Promise(() => {});

// No I/O, gzip, real terrain or graphics driver in the timed intervals.
// The uncompressed path runs the same JSON.parse, restore and markSides as the gzip path.
for (const year of [1395, 1934, 2026]) {
  const raw = readFileSync('public' + SNAPSHOTS.find((s) => s.year === year).town);
  const bytes = gunzipSync(raw);
  const times = [];
  let town;
  for (let i = 0; i < 6; i++) {
    const start = time();
    town = await unpack(bytes);
    const parsed = time();
    const solids = new Solids(town);
    const indexed = time();
    const view = new TownView(town, standaloneUniforms(), ground, {
      lights: lightsFor(town, ground, solids),
      reader: { block: stall },
    });
    const built = time();
    view.choose(eye);
    if (i) times.push([parsed - start, indexed - parsed, built - indexed]);
    view.dispose();
    await setImmediate();
  }
  const { streets, houses, quarters, monuments } = town;
  const plan = pavingsOf(streets, year, quarters);
  const paved = streets.filter((s) => plan.get(s)?.side).length;
  const bridges = streets.filter((s) => s.kind === 'bridge').length;
  const local = streets.filter(
    (s) => s.kind !== 'bridge' && s.id !== 'praca-da-republica-faixa' && s.id !== 'escadas-monumentais-hoje',
  ).length;
  const start = time();
  const hashes = streetInputs(town, 'review');
  data[year] = {
    sha256prefix: digest(raw),
    gzip: raw.length,
    bytes: bytes.length,
    houses: houses.length,
    monuments: monuments.length,
    streets: streets.length,
    paved,
    bridges,
    streetBoundsTests: streets.length * (paved + bridges) + local * (streets.length + bridges),
    streetHashMs: +(time() - start).toFixed(1),
    signatures: hashes.length,
    msMedian: ['unpack', 'solids', 'townView'].reduce(
      (m, k, i) => ({ ...m, [k]: median(times.map((t) => t[i])) }),
      {},
    ),
    samplesMs: times.map((row) => row.map((t) => +t.toFixed(2))),
  };
}
console.log(JSON.stringify({ node: process.version, camera, data }));

// Keep one fine block outside the detail switch radius pending. Supply empty
// geometry elsewhere, so only the real plot layout and scheduling affect the result.
const town = await unpack(readFileSync('public/today/town.json.gz'));
const empty = {
  at: new Float32Array(),
  out: new Int8Array(),
  index: new Uint16Array(),
  parts: new Float32Array(),
  trust: new Uint8Array(),
};
for (const level of ['low', 'medium', 'high']) {
  const requests = [];
  let deferred, release, view;
  const reader = {
    block: async (id) => {
      requests.push(id);
      await setImmediate();
      if (id === deferred)
        await new Promise((resolve) => {
          release = resolve;
        });
      return Object.fromEntries(view.blocks.get(id).map((n) => [n.key, empty]));
    },
  };
  view = new TownView(town, standaloneUniforms(), ground, { reader, level, lights: [] });
  view.choose(eye);
  const wanted = [...view.wanted];
  const fine = wanted.filter((n) => !n.detail);
  const extra = fine.filter((n) => {
    const i = (n.i >> 1) * SIDE[1],
      j = (n.j >> 1) * SIDE[1];
    return (
      Math.hypot(Math.max(0, i - x, x - i - SIDE[1]), Math.max(0, j - z, z - j - SIDE[1])) >
      FROM[1] * SIGHT[level]
    );
  });
  assert.ok(extra.length);
  deferred = blockOf(extra[0].key);
  for (let i = 0; i < 500 && (!release || view.wanted.length > 1); i++) {
    await setImmediate();
    view.step(24);
  }
  assert.ok(release && view.ready && view.wanted.length === 1);
  const shown = view.shown.map((n) => n.key).sort();
  const before = { ready: view.ready, detailed: view.detailed, share: view.share, shown: shown.length };
  release();
  for (let i = 0; i < 10 && view.busy; i++) {
    await setImmediate();
    view.step(24);
  }
  assert.ok(view.detailed);
  console.log(
    JSON.stringify({
      level,
      requestedBlocks: new Set(requests).size,
      wanted: wanted.length,
      near: fine.length,
      reserve: extra.length,
      deferred,
      before,
      detailedAfter: view.detailed,
      sameSelection: JSON.stringify(shown) === JSON.stringify(view.shown.map((n) => n.key).sort()),
    }),
  );
  view.dispose();
}

// Simulated polls of a foreground tab with unchanged land counters and share.
const patience = new Patience();
for (let ms = 0; ms < 65000; ms += 100)
  if (patience.over(0.99, ms, 24, false)) {
    console.log(JSON.stringify({ firstTimeoutMs: ms }));
    break;
  }

// Count shadow targets and submissions with the test renderer pattern from tests/smooth.test.ts.
// Bytes assume 2/4 bytes per depth texel. No VRAM measurement is implied.
for (const level of ['low', 'medium', 'high']) {
  const targets = [];
  const shade = new StillShade(shadowUniforms(), level, () => true),
    scene = new Scene();
  const mesh = new Mesh(new BoxGeometry(), new ShaderMaterial());
  mesh.layers.enable(5);
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  scene.add(mesh);
  let target = null,
    calls = 0,
    clock = 1000;
  const renderer = {
    getRenderTarget: () => target,
    setRenderTarget: (t) => {
      target = t;
    },
    getContext: () => null,
    initRenderTarget: (t) => targets.push(t),
    compile() {},
    clear() {},
    render() {
      calls++;
    },
    autoClear: true,
    properties: { get: () => ({ currentProgram: { isReady: () => true } }) },
  };
  const sun = new Vector3(0.5, 0.7, 0.3).normalize();
  const frame = (strength) => {
    calls = 0;
    shade.update(renderer, scene, eye, ground(), sun, strength, (clock += 33));
    return calls;
  };
  const nightDraws = frame(0);
  const nightMiB =
    targets.reduce(
      (n, t) => n + t.width * t.height * (t.depthTexture.type === UnsignedShortType ? 2 : 4),
      0,
    ) /
    2 ** 20;
  const dayDraws = frame(1);
  const rest = Array.from({ length: 20 }, () => frame(1)).reduce((a, b) => a + b, 0);
  shade.touched();
  const repaint = Array.from({ length: 60 }, () => frame(1)).reduce((a, b) => a + b, 0);
  console.log(JSON.stringify({ level, nightDraws, nightMiB, dayDraws, rest, repaint }));
  shade.dispose(scene);
  mesh.geometry.dispose();
  mesh.material.dispose();
}

// Use the project's loader for browser-side TypeScript, without opening WebGL.
await import('../../../tests/browserModules.mjs');
const { Passage } = await import('../../../lib/passage/Passage.ts');
const { TownMap } = await import('../../../lib/TownMap.ts');
const { mock } = await import('node:test');
const noop = () => {};
const ready = { ready: true };
const budgets = [];
let invalidations = 0;
const opened = {
  world: { loadShare: () => 1 },
  far: ready,
  plants: ready,
  clouds: ready,
  meadow: ready,
  place: {},
  letCrewGo: noop,
  opened: true,
  usable: true,
  shade: {},
  wantsTown: true,
  firstView: true,
  charted: true,
  last: -Infinity,
  quiet: false,
  savedGround: {},
  triggerRepaint: noop,
  shadowTouched() {
    invalidations++;
  },
  town: {
    ready: true,
    due: true,
    step(ms) {
      budgets.push(ms);
      return false;
    },
  },
};
console.log(
  JSON.stringify({ alreadyOpen: TownMap.prototype.placeShare.call(opened), budgets, invalidations }),
);

const tell = { wished: noop, coming: noop, year: noop, ended: noop };
let ms = 0,
  disposals = 0;
const clock = mock.method(performance, 'now', () => ms);
try {
  const front = { jumpTo: noop, asBefore: noop, remove: noop };
  const pending = {
    stopLoading: noop,
    putAway: noop,
    thin: () => true,
    remove() {
      disposals++;
    },
  };
  const passage = new Passage(() => front, 0, tell, false);
  passage.ask(1);
  passage.making.map = pending;
  passage.ask(0);
  for (ms = 0; ms <= 10000; ms += 20) passage.jumpTo({ bearing: ms / 100 });
  const whileMoving = disposals;
  ms += 800;
  passage.jumpTo({ bearing: 100 });
  console.log(JSON.stringify({ whileMoving, afterRest: disposals }));
  passage.remove();

  const stuck = new Passage(() => front, 0, tell, false);
  stuck.ask(1);
  stuck.ripple = { fit: noop, rest: noop, dispose: noop };
  stuck.ripples = () => true;
  stuck.making.map = { ...pending, placeShare: () => 1, whole: true, shadersInto: () => () => false };
  const start = ms;
  for (; ms <= start + 300000 && stuck.making; ms += 100) stuck.step(stuck.making, {});
  console.log(JSON.stringify({ after300s: stuck.making?.stage ?? null, failed: stuck.wishes.failed }));
  stuck.remove();
} finally {
  clock.mock.restore();
}

// Keep the terrain on its prepared path. Refuse all town blocks only.
const oneHouse = {
  year: 1500,
  walls: [],
  streets: [],
  monuments: [],
  houses: [{ at: [10, 10], turn: 90, w: 6, d: 9, floor: 20, foot: 19, floors: 2, seed: 3 }],
};
const { Builder } = await import('../../../lib/town/squares.ts');
let requests = 0;
const missing = new TownView(oneHouse, standaloneUniforms(), () => 20, {
  lights: [],
  reader: {
    block: async () => {
      requests++;
      throw Error('intentional missing block');
    },
  },
  builder: Builder,
});
try {
  missing.choose(new Vector3(12, 24, 12));
  for (let i = 0; i < 100 && !missing.detailed; i++) {
    missing.step(10);
    await setImmediate();
  }
  assert.ok(missing.detailed && missing.triangles > 0);
  const compiled = !!missing.reader && !missing.sources.local && missing.sources.blocks > 0;
  console.log(
    JSON.stringify({ requests, local: missing.local.size, compiled, problems: missing.troubles.size }),
  );
} finally {
  missing.dispose();
}

const { catalogueIndex } = await import('../../../app/catalog/search.ts');
const sources = JSON.parse(readFileSync('public/catalog.json', 'utf8'));
const search = catalogueIndex(sources);
let sent = 0;
for (let limit = 50; limit <= 1000; limit += 50) {
  sent += search({ query: '', group: -1, copy: false, usage: 'all', offset: limit - 50, limit: 50 }).rows
    .length;
}
console.log(JSON.stringify({ catalogue: sources.length, shown: 1000, sent }));

// Mirror the compiler's runtime graph including Node's package aliases.
const { default: ts } = await import('typescript');
const { posix, relative, sep } = await import('node:path');
const { fileURLToPath } = await import('node:url');
const seen = new Set();
function visit(file) {
  if (seen.has(file)) return;
  seen.add(file);
  const source = readFileSync(file, 'utf8').replace(
    /^\s*(?:import|export)\s+type\s+\{[^}]*\}\s+from\s+['"][^'"]+['"];?/gm,
    '',
  );
  for (const { fileName } of ts.preProcessFile(source, true, true).importedFiles) {
    if (fileName.startsWith('.')) visit(posix.join(posix.dirname(file), fileName));
    if (fileName.startsWith('#'))
      visit(
        relative(process.cwd(), fileURLToPath(import.meta.resolve(fileName)))
          .split(sep)
          .join('/'),
      );
  }
}
for (const file of [
  'scripts/maps/land.mjs',
  'scripts/maps/block.worker.mjs',
  'scripts/maps/streets.mjs',
  ...[
    'yards',
    'squares',
    'monuments/index',
    'houses',
    'halls',
    'pavilion',
    'walls',
    'ways',
    'palette',
    'unpack',
    'lamps',
    'solids',
    'relief',
    'plots',
  ].map((name) => 'lib/town/' + name + '.ts'),
])
  visit(file);
const before = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')));
const height = (data) => data.monuments.find((m) => m.id === 'natural-history')?.size[2];
console.log(
  JSON.stringify({
    modules: seen.size,
    restoreIncluded: seen.has('cities/coimbra/restore.ts'),
    defaultsIncluded: seen.has('cities/coimbra/defaults.ts'),
    height: [height(before), height(town)],
  }),
);
