import test from 'node:test';
import assert from 'node:assert/strict';
import { dragLook, steerLook } from '../lib/mouseLook.ts';
import { FreeEye } from '../lib/FreeEye.ts';

test('a collapsed viewport preserves the view until mouse input can resume', () => {
  const eye = new FreeEye();
  eye.heading = 90; eye.tilt = -15;
  dragLook(eye, 1, 0, 0);
  assert.deepEqual([eye.heading, eye.tilt], [90, -15]);
  dragLook(eye, 12, 0, 720);
  assert.deepEqual([eye.heading, eye.tilt], [89, -15]);
});

test('steering in flight turns the eye where the pointer goes', () => {
  const eye = new FreeEye();
  eye.heading = 90; eye.tilt = -15;
  steerLook(eye, 120, 60, 720);
  assert.deepEqual([eye.heading, eye.tilt], [100, -20]);
  steerLook(eye, -120, -60, 720);
  assert.deepEqual([eye.heading, eye.tilt], [90, -15]);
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
