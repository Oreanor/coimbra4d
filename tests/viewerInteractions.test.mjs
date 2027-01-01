import assert from 'node:assert/strict';
import test from 'node:test';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { openWindow } from './dom.mjs';
import './browserModules.mjs';

const { bindControls } = await import('../app/_viewer/controls.ts');
const { markerLayout } = await import('../app/_viewer/markerLayout.ts');
const { placeSelection } = await import('../app/_viewer/placeSelection.ts');
const { FreeEye, metresFrom, moved } = await import('../lib/FreeEye.ts');
const { CITY_ORIGIN } = await import('../cities/active.ts');
const { useStories } = await import('../app/_viewer/useStories.ts');
const { MapSheet } = await import('../app/MapSheet.tsx');
const { SNAPSHOTS } = await import('../lib/snapshots.ts');

function viewport() {
  const box = document.querySelector('main');
  Object.defineProperties(box, { clientWidth: { value: 800 }, clientHeight: { value: 600 } });
  return box;
}

test('movement, shortcuts, inspection and dragging only operate in the active viewer', (t) => {
  const w = openWindow(t, '<main></main><aside><input></aside>');
  const container = viewport(),
    ui = document.querySelector('aside');
  container.setPointerCapture = t.mock.fn();
  const eye = { height: 100, at: [0, 0], altitude: 100, flight: {} };
  for (const action of ['turn', 'fly', 'glide', 'look', 'show', 'rise', 'hold']) eye[action] = t.mock.fn();
  const setHouse = t.mock.fn(),
    choosePoint = t.mock.fn(),
    touch = t.mock.fn();
  const layerRef = { current: 'trust' };
  const years = {
    visibleMap: {
      houseEvidenceAt: () => ({ trust: 'known' }),
      yearsAt: () => null,
      aim: (x, y) => (y < 30 ? null : { id: 'm', site: 'church', x }),
    },
    setHour: t.mock.fn(),
    wishes: { wish: 0 },
  };
  let entered = false,
    hidden = false,
    help = false;
  const controls = bindControls({
    container,
    ui,
    eye,
    years,
    setHouse,
    touch,
    choosePoint,
    layerRef,
    hourRef: { current: 23 },
    isEntered: () => entered,
    ready: () => true,
    away() {},
    setFace() {},
    setHour() {},
    setUiHidden: (fn) => {
      hidden = fn(hidden);
    },
    setKeysShown: (fn) => {
      help = fn(help);
    },
  });
  const key = (code, options = {}, target = w, type = 'keydown') =>
    target.dispatchEvent(new w.KeyboardEvent(type, { code, bubbles: true, cancelable: true, ...options }));
  assert.ok(key('KeyW'));
  entered = true;
  controls.step(0.1);
  assert.equal(eye.glide.mock.callCount(), 1);
  assert.ok(key('KeyW', {}, ui.firstChild));
  assert.ok(key('KeyW', { ctrlKey: true }));
  assert.equal(key('KeyW'), false);
  assert.equal(eye.flight, null);
  key('ArrowUp');
  key('ShiftLeft');
  key('KeyE');
  controls.step(0.1);
  assert.deepEqual(eye.fly.mock.calls.at(-1).arguments, [1, 1, true, 0.1]);
  w.dispatchEvent(new w.Event('blur'));
  controls.step(0.1);
  assert.deepEqual(eye.fly.mock.calls.at(-1).arguments, [0, 0, false, 0.1]);
  key('KeyT');
  key('KeyT', { repeat: true });
  key('KeyT', { shiftKey: true });
  assert.deepEqual(
    years.setHour.mock.calls.map((c) => c.arguments[0]),
    [0, 23],
  );
  key('KeyH');
  key('KeyK');
  assert.ok(hidden && help);
  key('BracketLeft');
  key('BracketRight');
  key('Digit0');
  assert.deepEqual(
    choosePoint.mock.calls.map((c) => c.arguments[0]),
    [1, 9],
  );

  const pointer = (type, x) =>
    container.dispatchEvent(
      new w.PointerEvent(type, {
        pointerId: 7,
        isPrimary: true,
        pointerType: 'mouse',
        buttons: type === 'pointerup' ? 0 : 1,
        clientX: x,
        clientY: 40,
      }),
    );
  pointer('pointerdown', 20);
  pointer('pointerup', 20);
  assert.deepEqual(setHouse.mock.calls[0].arguments[0], { trust: 'known' });
  assert.equal(touch.mock.callCount(), 0);
  layerRef.current = 'age';
  pointer('pointerdown', 20);
  pointer('pointerup', 20);
  assert.deepEqual(touch.mock.calls[0].arguments, [{ id: 'm', site: 'church', x: 20 }]);
  pointer('pointerdown', 20);
  pointer('pointermove', 60);
  pointer('pointerup', 60);
  assert.deepEqual(eye.look.mock.calls.at(-1).arguments, [-4, 0]);
  assert.equal(touch.mock.callCount(), 1);
  container.dispatchEvent(new w.WheelEvent('wheel', { deltaMode: 1, deltaY: 2 }));
  assert.equal(eye.rise.mock.calls[0].arguments[0], -3.84);
  controls.dispose();
  assert.ok(key('KeyW'));
  key('Digit0');
  assert.equal(choosePoint.mock.callCount(), 2);
});

test('marker layout suppresses collisions, drops stale heights and fades names across years', (t) => {
  openWindow(t);
  const container = viewport();
  const eye = { at: [-8.43, 40.2], height: 100, altitude: null };
  const place = { at: eye.at, id: 'a', name: 'Tower', up: 20 };
  const signs = new Map(
    ['a', 'b', 'c'].map((id) => {
      const sign = document.createElement('button');
      sign.append(document.createElement('span'));
      container.append(sign);
      return [id, sign];
    }),
  );
  const map = { pictures: 1, groundAt: () => 10, project: (_, h) => ({ x: 200, y: 180 - h }) };
  let share = 0;
  const years = { passed: () => share, visibleMap: map, running: false };
  const layout = markerLayout(container, eye, years, signs);
  const [a, b, c] = signs.values();
  const row = [place, { ...place, id: 'b' }, { ...place, id: 'c' }];
  layout.update(0, row);
  assert.match(a.style.transform, /150(?:\.0)?px/);
  assert.ok(!a.hasAttribute('data-dot') && b.hasAttribute('data-dot'));
  assert.equal(c.style.visibility, 'hidden');
  years.visibleMap = { ...map, groundAt: () => null };
  layout.update(100, row);
  assert.equal(a.style.visibility, 'hidden');
  years.visibleMap = map;
  share = 0.7;
  layout.update(200, [{ ...place, fresh: true }]);
  assert.equal(a.style.opacity, '0.7');
  assert.ok(a.hasAttribute('data-lit'));
  layout.update(5300, [{ ...place, gone: true }]);
  assert.equal(a.style.opacity, '0.3');
  assert.ok(!a.hasAttribute('data-lit'));
  share = 1;
  layout.invalidate();
  layout.update(5301, [{ ...place, gone: true }]);
  assert.equal(a.style.visibility, 'hidden');
});

test('a landmark is named from afar, all else only from near by or where one was set down', (t) => {
  openWindow(t);
  const container = viewport(),
    eye = { at: CITY_ORIGIN, height: 50, altitude: 30 };
  const signs = new Map(
    ['far', 'tower'].map((id) => {
      const sign = document.createElement('button');
      sign.append(document.createElement('span'));
      container.append(sign);
      return [id, sign];
    }),
  );
  const map = { pictures: 1, groundAt: () => 10, project: (at) => ({ x: at[0] * 1e4, y: 180 }), behindHouses: () => false };
  const layout = markerLayout(container, eye, { passed: () => 1, visibleMap: map, running: false }, signs);
  const at = (metres) => ({ at: moved(CITY_ORIGIN, 0, metres), base: 10, top: 30, wide: 20 });
  map.project = () => ({ x: 400, y: 300 });
  const sees = (metres, chosen, id = 'far') => {
    layout.invalidate();
    map.pictures++;
    layout.update(map.pictures * 1000, [{ ...at(metres), id, near: id === 'far' }], chosen);
    const { visibility, opacity } = signs.get(id).style;
    return visibility === 'visible' ? Number(opacity) : 0;
  };
  // ten metres of it are the building's own half
  assert.equal(sees(58), 1);
  assert.ok(sees(65) > 0 && sees(65) < 1);
  assert.equal(sees(75), 0);
  assert.equal(sees(1500, undefined, 'tower'), 1);
  // one was set down before it, farther off than that
  assert.equal(sees(75, 'far'), 1);
  assert.equal(sees(400, 'far'), 0);
  eye.altitude = 140;
  assert.equal(sees(0), 0, 'high over a roof one is not near it');
});

test('any place touched is flown to, and a building touched again is seen from another side', (t) => {
  const w = openWindow(t);
  w.matchMedia ??= () => ({ matches: false });
  globalThis.matchMedia = () => ({ matches: false });
  t.after(() => delete globalThis.matchMedia);
  const eye = new FreeEye();
  eye.at = moved(CITY_ORIGIN, -300, -200);
  eye.altitude = 60;
  const map = {
    volumes: [],
    groundAt: () => 20,
    floorAt: () => 20,
    topAt: () => null,
    behindHouses: () => false,
  };
  const show = t.mock.fn(),
    drop = t.mock.fn(),
    ui = { inert: false };
  const church = { id: 'church', site: 's', at: CITY_ORIGIN, base: 20, top: 40, wide: 20, front: 180 };
  const names = [{ ...church, name: { en: 'Church' } }];
  const selection = placeSelection({
    eye,
    years: { visibleMap: map, front: map },
    ui,
    names: () => names,
    year: () => 2026,
    show,
    drop,
  });
  const land = () => {
    assert.ok(eye.flight && ui.inert, 'it flies');
    selection.step(performance.now() + 1e3);
    eye.glide(60);
    eye.glide(0.1);
    selection.step(performance.now() + 1e3);
    assert.ok(!ui.inert);
  };
  const side = () => {
    const [e, n] = metresFrom(eye.at, CITY_ORIGIN);
    return (Math.atan2(e, n) * 180) / Math.PI;
  };
  const turned = (from) => (((side() - from) % 360) + 360) % 360;
  selection.touch(church);
  land();
  assert.deepEqual(show.mock.calls[0].arguments.slice(0, 3), ['church', 's', 2026]);
  assert.equal(selection.chosen(), 'church');
  for (let i = 0; i < 4; i++) {
    const was = side();
    // by its walls or by its plate, it is the same building
    if (i % 2) selection.open('church');
    else selection.touch(church);
    land();
    assert.ok(Math.abs(turned(was) - 90) < 1, `a quarter round: ${turned(was)}`);
  }
  // neighbours hide it on the next side: the one after that
  const was = side();
  map.behindHouses = (at) => {
    const [e, n] = metresFrom(at, CITY_ORIGIN);
    return Math.abs(((((Math.atan2(e, n) * 180) / Math.PI - was + 540) % 360) + 360) % 360 - 180 - 90) < 40;
  };
  selection.touch(church);
  land();
  assert.ok(Math.abs(turned(was) - 180) < 20, `the side after: ${turned(was)}`);
  map.behindHouses = () => false;

  assert.equal(drop.mock.callCount(), 0);
  const house = {};
  selection.touch({ house, at: moved(CITY_ORIGIN, 200, 0), base: 20, top: 30, wide: 10 });
  land();
  assert.equal(drop.mock.callCount(), 1);
  assert.equal(selection.chosen(), undefined);
  // a wing without a name of its own belongs to the place one is at, and one goes on round that
  names.push({ id: 'abbey', site: 'abbey', at: moved(CITY_ORIGIN, 300, -200), base: 20, top: 45, wide: 60 });
  const abbey = { id: 'abbey', site: 'abbey', at: moved(CITY_ORIGIN, 300, -200), base: 20, top: 45, wide: 60 };
  selection.touch(abbey);
  land();
  const before = metresFrom(eye.at, abbey.at);
  selection.touch({ id: 'abbey-stores', site: 'abbey', at: moved(CITY_ORIGIN, 330, -230), base: 20, top: 28, wide: 30 });
  land();
  const after = metresFrom(eye.at, abbey.at);
  assert.equal(selection.chosen(), 'abbey');
  // what stands apart on the same site is another place
  selection.touch({ id: 'abbey-mill', site: 'abbey', at: moved(CITY_ORIGIN, 420, -200), base: 20, top: 28, wide: 30 });
  land();
  assert.equal(selection.chosen(), 'abbey-mill');
  assert.ok(Math.abs(before[0] * after[0] + before[1] * after[1]) < 0.05 * Math.hypot(...before) * Math.hypot(...after));
  // a house with a card of its own: the mark over it is all the map knows of that
  const villa = { at: moved(CITY_ORIGIN, -200, 50), base: 20, top: 30, wide: 20, house: {} };
  names.push(
    { id: 'villa', at: moved(CITY_ORIGIN, -204, 53), up: 9, wide: 50, name: { en: 'Villa' }, needsModel: true },
    { id: 'perhaps', at: villa.at, up: 9, wide: 50, name: { en: 'Somewhere here' }, approximate: true },
  );
  selection.touch(villa);
  land();
  assert.equal(show.mock.calls.at(-1).arguments[0], 'villa');
  assert.equal(selection.chosen(), 'villa');
  const spot = moved(CITY_ORIGIN, 400, 100);
  selection.touch({ at: spot, base: 20, top: 22, wide: 0 });
  land();
  const off = Math.hypot(...metresFrom(eye.at, spot));
  assert.ok(off > 5 && off < 19, `beside the place: ${off}`);
  assert.ok(eye.altitude > 21 && eye.altitude < 30);
});

test('expanded sheet contains focus, zooms and restores focus on Escape', async (t) => {
  const w = openWindow(t);
  const root = createRoot(viewport());
  await act(() => root.render(createElement(MapSheet, { sheet: SNAPSHOTS[0].sheet, lang: 'ru' })));
  const small = document.querySelector('button');
  await act(() => small.click());
  const modal = document.querySelector('[role=dialog]');
  assert.ok(modal && modal.getAttribute('aria-modal') === 'true');
  const img = modal.querySelector('img');
  await act(() => {
    img.dispatchEvent(new w.WheelEvent('wheel', { bubbles: true, deltaY: -120 }));
  });
  assert.doesNotMatch(img.style.transform, /scale\(1\)$/);
  const key = (code) => w.dispatchEvent(new w.KeyboardEvent('keydown', { code, cancelable: true }));
  assert.equal(key('Tab'), false);
  assert.equal(document.activeElement, modal.querySelector('button'));
  assert.equal(key('KeyW'), false);
  assert.equal(key('KeyH'), true);
  await act(() => {
    key('Escape');
  });
  assert.equal(document.querySelector('[role=dialog]'), null);
  assert.equal(document.activeElement, small);
  assert.equal(key('KeyW'), true);
  await act(() => root.unmount());
});

test('late card responses cannot replace a newer story, reopen it or outlive the viewer', async (t) => {
  openWindow(t);
  const pending = [];
  t.mock.method(globalThis, 'fetch', async (url, { signal }) => {
    if (url.endsWith('index.json')) return Response.json({ of: { a: 'first', b: 'second' } });
    const request = Promise.withResolvers();
    pending.push({ ...request, signal, url });
    return request.promise;
  });
  let state;
  function Probe() {
    state = useStories();
    return null;
  }
  const root = createRoot(viewport());
  await act(() => root.render(createElement(Probe)));
  await act(() => state.show('a', undefined, 1934));
  await act(() => state.show('b', undefined, 2026));
  assert.ok(pending[0].signal.aborted);
  assert.match(pending[1].url, /second\.json$/);
  await act(() => pending[1].resolve(Response.json({ title: 'second' })));
  await act(() => pending[0].resolve(Response.json({ title: 'first' })));
  assert.deepEqual(state.story, { of: 'b', card: { title: 'second' } });
  await act(() => state.show('a', undefined, 1934));
  await act(() => state.drop());
  assert.ok(pending[2].signal.aborted);
  await act(() => pending[2].resolve(Response.json({ title: 'late' })));
  assert.equal(state.story, null);
  const place = { id: 'unknown' };
  await act(() => state.show(place.id, undefined, 1934, place));
  assert.deepEqual(state.story, { place });
  await act(() => state.show('a', undefined, 1934));
  await act(() => root.unmount());
  assert.ok(pending[3].signal.aborted);
});
