import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from 'three';
import { openWindow, canvasContext } from './dom.mjs';
import './browserModules.mjs';

const { ThreeMap, ThreeMarker, WebGLUnavailableError } = await import('../src/world3d/map/ThreeMap.ts');

function view(t) {
  const w = openWindow(t);
  const container = w.document.querySelector('main');
  Object.defineProperties(container, { clientWidth: { value: 800 }, clientHeight: { value: 600 } });
  w.HTMLCanvasElement.prototype.getContext = (kind) => (kind === '2d' ? canvasContext() : null);
  const options = {
    container,
    center: [-8.43, 40.2],
    zoom: 16,
    pitch: 0,
    bearing: 0,
    maxPitch: 75,
    ownTiles: true,
    prebuiltTile: async () => null,
  };
  return { w, container, options };
}

test('WebGL refusal leaves the container empty and schedules no render', (t) => {
  const { container, options } = view(t);
  assert.throws(() => new ThreeMap(options), WebGLUnavailableError);
  assert.equal(container.childElementCount, 0);
  assert.equal(requestAnimationFrame.mock.callCount(), 0);
});

test('the previous map releases its listeners and layers while the next keeps the same renderer', async (t) => {
  const { w, container, options } = view(t);
  const canvas = container.appendChild(document.createElement('canvas'));
  const renderer = {
    domElement: canvas,
    debug: {},
    getPixelRatio: () => 1,
    getSize: (v) => v.set(800, 600),
    extensions: { has: () => false },
    getContext: () => ({}),
    setClearColor() {},
    dispose: t.mock.fn(),
  };
  const create = () => new ThreeMap({ ...options, sharedRenderer: renderer });
  const first = create();
  await new Promise((resolve) => first.on('load', resolve));
  const moved = t.mock.fn(),
    click = t.mock.fn();
  first.on('move', moved).on('click', click);
  first.setInteractive({ pan: true, rotate: true });
  const point = [400, 300];
  assert.deepEqual(first.viewSize(), { width: 800, height: 600 });
  const center = first.unproject(point);
  assert.ok(Math.abs(center.lng + 8.43) < 1e-6 && Math.abs(center.lat - 40.2) < 1e-6);
  const projected = first.project(center);
  assert.ok(Math.hypot(projected.x - 400, projected.y - 300) < 0.1);
  const mouse = (name, x, y, button = 0) =>
    canvas.dispatchEvent(
      new w.MouseEvent(name, {
        bubbles: true,
        clientX: x,
        clientY: y,
        button,
      }),
    );
  mouse('pointerdown', ...point);
  mouse('pointerup', ...point);
  assert.equal(click.mock.callCount(), 1);
  mouse('pointerdown', ...point);
  mouse('pointermove', 430, 280);
  mouse('pointerup', 430, 280);
  assert.notDeepEqual(first.getCenter(), center);
  assert.equal(click.mock.callCount(), 1, 'a drag is not a click');
  mouse('pointerdown', 400, 300, 2);
  mouse('pointermove', 450, 200, 2);
  mouse('pointerup', 450, 200, 2);
  assert.equal(first.getPitch(), 30);
  assert.equal(first.getBearing(), 20);
  first.jumpTo({ pitch: 95 });
  assert.equal(first.getPitch(), 75);
  first.jumpTo({ center, pitch: 0, bearing: 0 });
  const wheel = () =>
    canvas.dispatchEvent(
      new w.WheelEvent('wheel', {
        deltaY: -120,
        clientX: 400,
        clientY: 300,
        cancelable: true,
      }),
    );
  assert.equal(wheel(), false);
  assert.ok(first.getZoom() > 16);
  const layer = {
    id: 'houses',
    type: 'custom',
    scene: new Scene(),
    placement: {},
    fuse: t.mock.fn(),
    onAdd: t.mock.fn(),
    onRemove: t.mock.fn(),
  };
  first.addLayer(layer);
  assert.equal(first.getLayer(layer.id), layer);
  assert.equal(layer.onAdd.mock.callCount(), 1);
  assert.equal(layer.fuse.mock.callCount(), 1);
  assert.ok(layer.scene.parent);
  const marker = new ThreeMarker().setLngLat(center).setAltitude(20).addTo(first);
  assert.ok(container.contains(marker.getElement()));
  first.remove(true);
  first.remove(true);
  assert.equal(layer.onRemove.mock.callCount(), 1);
  assert.equal(layer.scene.parent, null);
  assert.ok(!container.contains(marker.getElement()));
  assert.equal(renderer.dispose.mock.callCount(), 0);
  assert.deepEqual([...container.children], [canvas]);
  const count = moved.mock.callCount();
  const next = create();
  assert.equal(next.getCanvas(), canvas);
  next.setInteractive({ pan: true, rotate: true });
  wheel();
  assert.ok(next.getZoom() > 16);
  assert.equal(moved.mock.callCount(), count);
  next.remove();
  assert.equal(renderer.dispose.mock.callCount(), 1);
  assert.equal(container.childElementCount, 0);
});
