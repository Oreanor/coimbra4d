import test from 'node:test';
import assert from 'node:assert/strict';
import { dragLook, edgeLook } from '../lib/mouseLook.ts';
import { FreeEye } from '../lib/FreeEye.ts';

const view = { left: 0, top: 0, right: 1200, bottom: 800 };
const years = { left: 16, right: 944, top: 733, bottom: 784 };
const still = { right: 0, up: 0 };

test('a collapsed viewport preserves the view until mouse input can resume', () => {
  const eye = new FreeEye();
  eye.heading = 90; eye.tilt = -15;
  dragLook(eye, 1, 0, 0);
  assert.deepEqual([eye.heading, eye.tilt], [90, -15]);
  assert.deepEqual(edgeLook(0, 0, { ...view, right: 0 }), still);
  assert.deepEqual(edgeLook(0, 0, { ...view, bottom: 0 }), still);
  dragLook(eye, 12, 0, 720);
  assert.deepEqual([eye.heading, eye.tilt], [89, -15]);
});

test('hover leaves the centre still and turns progressively in the outer tenth', () => {
  for (const x of [120, 600, 1080]) for (const y of [80, 400, 653]) assert.deepEqual(edgeLook(x, y, view, years), still);
  const slow = edgeLook(96, 64, view, years), fast = edgeLook(48, 32, view, years);
  assert.ok(fast.right < slow.right && slow.right < 0);
  assert.ok(fast.up > slow.up && slow.up > 0);
  assert.deepEqual(edgeLook(1200, 0, view, years), { right: 1, up: 1 });
});

test('the downward turn reaches full speed just above the years and stops on them', () => {
  assert.ok(edgeLook(600, 670, view, years).up < 0);
  assert.ok(edgeLook(600, 732, view, years).up < -0.98);
  assert.deepEqual(edgeLook(600, 733, view, years), still);
  assert.deepEqual(edgeLook(20, 765, view, years), still);
  assert.deepEqual(edgeLook(600, 670, view, { ...years, right: 580 }), still);
  assert.deepEqual(edgeLook(1000, 800, view, years), { right: 0, up: -1 });
});

test('dragging pulls the view along with the pointer and turns the eye in place', () => {
  const eye = new FreeEye();
  eye.heading = 5; eye.tilt = -15; eye.height = 24; eye.altitude = 54;
  const start = [...eye.at];
  dragLook(eye, 120, 60, 720);
  assert.deepEqual([eye.heading, eye.tilt], [355, -10]);
  assert.deepEqual(eye.at, start);
  assert.deepEqual([eye.height, eye.altitude, eye.pace], [24, 54, 0]);
  dragLook(eye, -120, -60, 720);
  assert.deepEqual([eye.heading, eye.tilt], [5, -15]);
  assert.deepEqual(eye.at, start);
});
