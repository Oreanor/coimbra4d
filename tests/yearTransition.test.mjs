import test from 'node:test';
import assert from 'node:assert/strict';
import './browserModules.mjs';

const { Passage } = await import('../lib/passage/Passage.ts');

function timeline(t, { plain = true, preload = false } = {}) {
  let now = 0;
  t.mock.method(performance, 'now', () => now);
  globalThis.matchMedia = () => ({ matches: plain });
  t.after(() => {
    delete globalThis.matchMedia;
  });
  const gl = {
    getDrawingBufferSize: (size) => size.set(800, 600),
    getRenderTarget: () => null,
    initRenderTarget() {},
    setRenderTarget() {},
    render: t.mock.fn(),
    compile() {},
    properties: { get: () => ({ currentProgram: { isReady: () => true } }) },
  };
  const maps = [],
    changed = [],
    ended = [],
    status = [];
  const years = new Passage(
    (year) => {
      const map = {
        gl,
        pictures: 0,
        whole: true,
        sharpness: 1,
        atRest: true,
        camera: { cameraMercator: { x: 0.5, y: 0.5 }, cameraAltitude: () => 10 },
        town: { fountainFlows: () => [year] },
        floorAt: () => 10 + year * 4,
        topAt: () => (year ? 30 : null),
        blocked: () => !!year,
        verticalStop: () => (year ? 30 : null),
        jumpTo() {
          this.pictures++;
        },
        turnFor: () => true,
        usable: true,
        placeShare: () => 1,
        drawAside: t.mock.fn(),
        shadersInto: () => () => true,
        thin: () => true,
        asBefore() {},
        bringIn() {},
        given() {},
        look() {},
        setAside() {},
        takePage: t.mock.fn(),
        putAway: t.mock.fn(),
        stopLoading: t.mock.fn(),
        remove: t.mock.fn(),
        showHouses: t.mock.fn(),
        setNear: t.mock.fn(),
        setHour: t.mock.fn(),
      };
      maps.push(map);
      return map;
    },
    0,
    {
      coming: t.mock.fn(),
      wished: (...pair) => status.push(pair),
      year: (y) => changed.push(y),
      ended: (y) => ended.push(y),
    },
    preload,
  );
  const frame = (ms = 60) => {
    now += ms;
    years.jumpTo({ elevation: 10 });
  };
  const until = (ready) => {
    for (let i = 0; i < 80 && !ready(); i++) frame();
    assert.ok(ready(), 'transition should advance within 80 frames');
  };
  return { years, maps, frame, until, changed, ended, status, gl };
}

test('reduced motion blends heights continuously but changes picking and labels together at halfway', (t) => {
  const { years, maps, frame, until, changed, ended, gl } = timeline(t);
  const here = [0, 0];
  years.ask(1);
  frame(200);
  assert.equal(maps.length, 1);
  until(() => years.running);
  years.setHour(14);
  years.showHouses('age');
  years.setNear(2);
  for (const map of maps) {
    assert.deepEqual(map.setHour.mock.calls[0].arguments, [14]);
    assert.deepEqual(map.showHouses.mock.calls[0].arguments, ['age']);
    assert.deepEqual(map.setNear.mock.calls[0].arguments, [2]);
  }
  for (const share of [0.25, 0.5, 0.75]) {
    years.hold = share;
    frame();
    const next = share >= 0.5;
    assert.equal(years.visibleMap, maps[+next]);
    assert.deepEqual(changed, next ? [1] : []);
    assert.deepEqual(years.fountainFlows(), [+next]);
    assert.equal(years.blocked(here, 18), next);
    assert.equal(years.verticalStop(here, 40, 10), next ? 30 : null);
    assert.equal(years.floorAt(here, null), 10 + 4 * share);
    assert.equal(years.topAt(here), 10 + 20 * share);
  }
  years.hold = null;
  until(() => !years.preparing);
  assert.deepEqual(ended, [1]);
  assert.equal(years.front, maps[1]);
  assert.ok(gl.render.mock.callCount() >= 3);
  assert.equal(maps[1].takePage.mock.calls[0].arguments[0], maps[0]);
  until(() => years.atHand.includes(0));
  years.remove();
  for (const map of maps) assert.equal(map.remove.mock.callCount(), 1);
});

test('preloaded year stays invisible and the same map is reused for a moving wave', (t) => {
  const { years, maps, frame, until, changed, ended } = timeline(t, { plain: false, preload: true });
  frame();
  until(() => years.atHand.length === 1);
  assert.equal(years.visibleMap, maps[0]);
  assert.deepEqual(changed, []);
  years.ask(years.atHand[0]);
  until(() => years.running);
  assert.equal(years.running.plain, false);
  assert.equal(maps.length, 2);
  assert.equal(maps[1].stopLoading.mock.callCount(), 0);
  until(() => !years.preparing);
  assert.deepEqual(ended, [1]);
  assert.deepEqual(changed, [1]);
  years.remove();
});

test('failed map is discarded, a retry succeeds and quick changes skip unwanted years', (t) => {
  const { years, maps, frame, until, changed, status } = timeline(t);
  const warn = t.mock.method(console, 'warn', () => {});
  years.ask(2);
  frame(100);
  years.ask(1);
  frame(350);
  maps[1].townError = new Error('offline');
  frame();
  assert.equal(warn.mock.callCount(), 1);
  assert.deepEqual(status.at(-1), [null, 1]);
  assert.equal(years.visibleMap, maps[0]);
  years.ask(1);
  until(() => !years.preparing);
  assert.equal(maps[1].stopLoading.mock.callCount(), 1);
  assert.equal(maps[1].remove.mock.callCount(), 1);
  assert.deepEqual(changed, [1]);
  assert.equal(years.front, maps[2]);
  years.remove();
});
