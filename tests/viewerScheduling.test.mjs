import test from 'node:test';
import assert from 'node:assert/strict';
import './browserModules.mjs';

const { Passage } = await import('../lib/passage/Passage.ts');
const { TownMap } = await import('../lib/TownMap.ts');
const { PlaceMap } = await import('../lib/PlaceMap.ts');
const { Ripple } = await import('../lib/passage/Ripple.ts');
const { Solids } = await import('../lib/town/solids.ts');
const { streetNeighbours } = await import('../scripts/maps/streets.mjs');
const noop = () => {};
const tell = { wished: noop, coming: noop, year: noop, ended: noop };
const front = () => ({ jumpTo: noop, asBefore: noop, remove: noop, pictures: 0 });
const pending = () => ({ putAway: noop, thin: () => true, stopLoading: noop, remove: noop });

test('street index matches the full scan, including distant diagonals, ties and cell edges', () => {
  const ways = [
    [0, 0, 1, 1],
    [-3000, -3000, 3500, 3500],
    [-100, -130, 128, 128],
    [128, 128, 137, 156],
    [-163, 0, -128, 12],
    [0, 0, 0, 0],
  ].map((box) => ({ box }));
  const around = streetNeighbours(ways);
  for (const { box: a } of ways)
    for (const r of [0, 10, 32, 128]) {
      const expected = ways.filter(
        ({ box: b }) => a[0] <= b[2] + r && a[2] >= b[0] - r && a[1] <= b[3] + r && a[3] >= b[1] - r,
      );
      assert.deepEqual(around(a, r), expected);
    }
});

test('reading an open map status never advances uploads, rescans tiles or refreshes shadows', () => {
  const map = Object.create(TownMap.prototype);
  Object.assign(map, {
    opened: true,
    wantsTown: true,
    firstView: true,
    charted: true,
    savedGround: {},
    town: { ready: true, due: true, step: assert.fail },
    shadowTouched: assert.fail,
    rebuilt: assert.fail,
  });
  assert.equal(map.usable, true);
  assert.equal(map.placeShare(), 1);
});

test('a progress tick and a culling pass share one upload budget and use only visible changes', () => {
  const map = Object.create(TownMap.prototype);
  const times = [],
    updates = [],
    fresh = [{}];
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const timeline = { currentTime: 100 };
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { timeline } });
  try {
    map.town = {
      due: true,
      fresh,
      step: (ms) => {
        times.push(ms);
        return times.length === 2;
      },
    };
    map.rebuilt = (boxes) => updates.push(boxes);
    map.advanceTown(5);
    map.advanceTown(24);
    assert.deepEqual(times, [5]);
    assert.deepEqual(updates, []);
    timeline.currentTime += 16;
    map.advanceTown(2);
    assert.deepEqual(times, [5, 2]);
    assert.deepEqual(updates, [fresh]);
  } finally {
    if (previous) Object.defineProperty(globalThis, 'document', previous);
    else delete globalThis.document;
  }
});

test('idle preload checks readiness without polling progress on the active town', () => {
  const map = { ...front(), usable: true, placeShare: assert.fail };
  const passage = new Passage(() => map, 0, tell, true);
  passage.ripples = () => true;
  passage.foresee({}, 1000);
  assert.ok(passage.making?.early);
  passage.remove();
});

test('a discarded map stops work at once, then drains while flying, independently of preload', () => {
  const passage = new Passage(front, 0, tell, false);
  const log = [];
  passage.ask(1);
  passage.making.map = {
    ...pending(),
    stopLoading: () => log.push('stop'),
    remove: () => log.push('remove'),
  };
  passage.ask(0);
  assert.deepEqual(log, ['stop']);
  passage.jumpTo({ bearing: 10 });
  passage.jumpTo({ bearing: 12 });
  assert.deepEqual(log, ['stop', 'remove']);
  passage.remove();
});

test('a complete neighbour survives cancellation for reuse', () => {
  const passage = new Passage(front, 0, tell, true);
  passage.ask(1);
  passage.making.map = { ...pending(), stopLoading: assert.fail };
  passage.making.all = true;
  passage.ask(0);
  assert.deepEqual(passage.atHand, [1]);
  passage.remove();
});

test('shader linking times out with a usable old map and the same year can be retried', (t) => {
  let ms = 100;
  t.mock.method(performance, 'now', () => ms);
  t.mock.method(console, 'warn', noop);
  const passage = new Passage(front, 0, tell, false);
  passage.ask(1);
  passage.ripple = { fit: noop, rest: noop, dispose: noop };
  passage.ripples = () => true;
  passage.making.map = { ...pending(), placeShare: () => 1, whole: true, shadersInto: () => () => false };
  passage.step(passage.making, {});
  ms += 90000;
  passage.step(passage.making, {});
  assert.equal(passage.making.stage, 1);
  for (let i = 0; i < 160 && passage.making; i++) {
    ms += 100;
    passage.step(passage.making, {});
  }
  assert.equal(passage.wishes.failed, 1);
  assert.equal(passage.wishes.shown, 0);
  assert.equal(passage.making, null);
  passage.ask(1);
  assert.equal(passage.making.year, 1);
  assert.equal(passage.wishes.failed, null);
  passage.remove();
});

test('a fractional bearing produces one move notification, and still accepts a changed pose', () => {
  const map = Object.create(PlaceMap.prototype);
  let moves = 0;
  Object.assign(map, {
    camera: { state: { center: [0, 0] } },
    maxPitch: 90,
    emit: () => {
      moves++;
    },
    triggerRepaint: noop,
  });
  const view = { center: [1, 2], pitch: 45, zoom: 12, bearing: 215.71, elevation: 51 };
  map.jumpTo(view);
  map.jumpTo({ ...view, center: [1, 2] });
  assert.equal(moves, 1);
  map.jumpTo({ ...view, elevation: 52 });
  assert.equal(moves, 2);
});

test('the transition reacquires both programs and restores the active target on a context change', () => {
  let bound = 42,
    linked = true,
    count = 0;
  const programs = () => {
    const ready = linked;
    return { get: () => ({ currentProgram: { isReady: () => ready } }) };
  };
  const renderer = {
    getRenderTarget: () => bound,
    setRenderTarget: (value) => {
      bound = value;
    },
    properties: programs(),
    compile: () => {
      count++;
      return new Set([{}]);
    },
  };
  const place = { renderer, meadow: { compile: () => new Set() }, postFx: { quad: { material: 33 } } };
  const map = PlaceMap.prototype.shadersInto.call(place, 2);
  const wave = Ripple.prototype.shaders.call({}, renderer);
  assert.ok(wave() && map());
  linked = false;
  renderer.properties = programs();
  bound = 57;
  assert.equal(map(), false);
  assert.equal(wave(), false);
  assert.equal(count, 6);
  assert.equal(bound, 57);
  assert.equal(place.postFx.quad.material, 33);
});

test('a throwing transition program leaves the current year usable', (t) => {
  t.mock.method(console, 'warn', noop);
  const passage = new Passage(front, 0, tell, false);
  passage.ask(1);
  passage.ripple = { rest: noop, dispose: noop };
  passage.ripples = () => {
    throw Error('link error');
  };
  passage.jumpTo({ bearing: 10 });
  assert.equal(passage.wishes.failed, 1);
  assert.equal(passage.wishes.shown, 0);
  assert.equal(passage.ripples, null);
  passage.remove();
});

test('incremental collision indexing preserves the grid and supports cancellation', async () => {
  const town = {
    year: 1500,
    walls: [],
    monuments: [],
    houses: Array.from({ length: 640 }, (_, seed) => ({
      at: [seed * 10, 5],
      turn: 90,
      w: 6,
      d: 9,
      floor: 20,
      foot: 19,
      floors: 2,
      seed,
    })),
  };
  const expected = new Solids(town);
  const actual = await Solids.prepare(town, new AbortController().signal);
  assert.deepEqual(actual, expected);
  await assert.rejects(Solids.prepare(town, AbortSignal.abort()), { name: 'AbortError' });
});
