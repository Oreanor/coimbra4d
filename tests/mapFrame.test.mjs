import test from 'node:test';
import assert from 'node:assert/strict';
import { openWindow, canvasContext } from './dom.mjs';
import './browserModules.mjs';
const { TownMap } = await import('../lib/TownMap.ts');
const { CloudSky } = await import('../lib/CloudSky.ts');
const { ThreeMap } = await import('../src/world3d/map/ThreeMap.ts');

function surface(t) {
  const w = openWindow(t);
  Object.defineProperty(w.document, 'timeline', { value: { currentTime: null } });
  const container = w.document.querySelector('main');
  Object.defineProperties(container, { clientWidth: { value: 800 }, clientHeight: { value: 600 } });
  w.HTMLCanvasElement.prototype.getContext = (kind) => (kind === '2d' ? canvasContext() : null);
  const canvas = container.appendChild(document.createElement('canvas'));
  // Exercise the real frame preparation and camera math. No pixel output is simulated.
  const gl = {
    isContextLost: () => false,
    getExtension: () => null,
    fenceSync: () => null,
    flush() {},
    deleteSync() {},
  };
  const renderer = {
    domElement: canvas,
    capabilities: { maxTextureSize: 4096, getMaxAnisotropy: () => 1 },
    getClearColor: (c) => c,
    getClearAlpha: () => 1,
    initTexture() {},
    debug: {},
    getPixelRatio: () => 1,
    getSize: (v) => v.set(800, 600),
    extensions: { has: () => false },
    getContext: () => gl,
    setClearColor() {},
    dispose: t.mock.fn(),
    properties: { get: () => ({}) },
    getRenderTarget: () => null,
    setRenderTarget() {},
    compile: () => new Set(),
    initRenderTarget() {},
    getDrawingBufferSize: (s) => s.set(800, 600),
    setDrawingBufferSize() {},
    resetState() {},
    render: t.mock.fn(),
    clear() {},
    clearDepth() {},
  };
  t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 404 }));
  const options = { container, center: [-8.43, 40.2], zoom: 16, pitch: 0, bearing: 0, maxPitch: 75 };
  return { renderer, options };
}

test('frame reaches the renderer and picking follows the center after a change of view', async (t) => {
  const { renderer, options } = surface(t);
  const map = new ThreeMap({
    ...options,
    sharedRenderer: renderer,
    ownTiles: true,
    prebuiltTile: () => new Promise(() => {}),
  });
  try {
    await new Promise((resolve) => map.on('load', resolve));
    map.setShadows('off');
    map.setPostFx(false);
    const painted = t.mock.fn();
    map.on('render', painted);
    for (const time of ['day', 'night', 'morning']) {
      map.setTimeMode(time);
      const center = time === 'night' ? [-8.434, 40.198] : options.center;
      map.jumpTo({ center });
      map.redraw();
      const picked = map.pickScreen(400, 300);
      assert.ok(!picked.wall);
      assert.ok(Math.hypot(picked.point[0] - center[0], picked.point[1] - center[1]) < 1e-6);
    }
    assert.ok(renderer.render.mock.callCount() >= 3);
    assert.equal(painted.mock.callCount(), 3);
    assert.equal(map.pickWall(400, 300, 1, 100), null);
    const steps = [];
    for (let i = 0; i < 10 && !steps.at(-1); i++) steps.push(map.startupProgramsReady());
    assert.equal(steps[0], false);
    assert.equal(steps.at(-1), true);
  } finally {
    map.remove();
  }
});
test('unavailable town and terrain leave an incomplete map with no phantom houses', async (t) => {
  const { renderer, options } = surface(t);
  const place = {
    at: options.center,
    reach: 100,
    tiles: '/{z}/{x}/{y}',
    dem: '/dem/{z}/{x}/{y}',
    year: 2026,
    far: '/far',
    plants: '/plants',
  };
  const reader = { tile: () => new Promise(() => {}), close: t.mock.fn() };
  const map = new TownMap({
    ...options,
    place,
    reader,
    town: '/town',
    beside: { renderer, clouds: new CloudSky() },
  });
  try {
    await new Promise((resolve) => map.on('load', resolve));
    map.setNear(1);
    map.setHour(23, true);
    map.setPostFx(false);
    map.look({ zoom: 16 });
    assert.ok(map.placeShare() < 1);
    assert.match(map.townError.message, /404/);
    assert.match(map.farError.message, /404/);
    assert.equal(map.floorAt(options.center, null), null);
    assert.equal(map.topAt(options.center), null);
    assert.equal(map.blocked(options.center, 12), false);
    assert.equal(map.verticalStop(options.center, 30, 10), 10);
    map.showHouses('trust');
    map.drawAside({ zoom: 16 }, null, 1);
    assert.ok(renderer.render.mock.callCount() > 0);
    assert.equal(map.pick(400, 300), null);
    assert.equal(map.houseEvidenceAt(400, 300), null);
    assert.equal(map.yearsAt(400, 300), null);
  } finally {
    map.remove(true);
  }
  assert.equal(reader.close.mock.callCount(), 1);
  assert.equal(renderer.dispose.mock.callCount(), 0);
});
test('adaptive resolution stays above its lower limit and recovers after the renderer catches up', async () => {
  const { Pace } = await import('../lib/PlaceMap.ts');
  const pace = new Pace(0.65);
  let frame = 0;
  function play(count, lag) {
    for (let i = 0; i < count; i++) {
      const now = ++frame * 16;
      pace.tick(now, lag ? 2 : 0, [frame]);
      if (pace.due(now)) pace.drawn(now + lag);
      assert.ok(pace.moving >= 0.65 && pace.moving <= 1);
    }
  }
  play(600, 12);
  const reduced = pace.moving;
  assert.ok(reduced < 1);
  play(2400, 0);
  assert.ok(pace.moving > reduced);
  for (let i = 0; i < 25; i++) pace.tick(++frame * 16, 0, [0]);
  assert.ok(pace.calm);
  pace.tick(++frame * 16, 0, [10]);
  assert.ok(!pace.calm);
});
