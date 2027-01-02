import assert from 'node:assert/strict';
import test from 'node:test';
import { CEILING } from '../cities/active.ts';
import { EYE } from '../lib/FreeEye.ts';
import { SNAPSHOTS } from '../lib/snapshots.ts';
import { startCamera, startPoint } from '../lib/viewer/start.ts';

test('Coimbra opens in 2026 when no year is specified', () => {
  for (const query of ['', 'level=low', 'year=']) {
    assert.equal(SNAPSHOTS[startPoint(new URLSearchParams(query))].year, 2026);
  }
});

test('URL aliases and numeric dates preload the same snapshot', () => {
  for (const [i, snapshot] of SNAPSHOTS.entries()) {
    assert.equal(startPoint(new URLSearchParams({ year: snapshot.id })), i);
    assert.equal(startPoint(new URLSearchParams({ year: String(snapshot.year) })), i);
  }
  assert.equal(startPoint(new URLSearchParams('year=unknown')), 0);
});

test('bad camera numbers and partial sessions do not poison a view', () => {
  const defaultView = startCamera(new URLSearchParams(), null);
  const malformed = new URLSearchParams('at=,40&tilt=not-a-number&height=Infinity&hour=&heading=NaN');
  for (const saved of ['{', 'null', '[]', '{}', '{"at":[1,2],"heading":3}', '{"at":[null,0]}']) {
    assert.deepEqual(startCamera(malformed, saved), defaultView);
  }
  assert.deepEqual(startCamera(new URLSearchParams('at=2,91'), null), defaultView);
});

test('a change of quality restores the camera and local solar hour, even with conflicting URL values', () => {
  const saved = { at: [-8.42, 40.2], height: 24, tilt: -3, heading: 150, hour: 21 };
  assert.deepEqual(startCamera(new URLSearchParams('hour=5&height=100'), JSON.stringify(saved)), {
    ...saved,
    enter: true,
  });
  const url = new URLSearchParams('height=-3&tilt=100&heading=-90&hour=-1&enter=1');
  const camera = startCamera(url, null);
  assert.equal(camera.height, EYE);
  assert.equal(camera.tilt, 85);
  assert.equal(camera.heading, 270);
  assert.equal(camera.hour, 23);
  assert.equal(camera.enter, true);
  assert.equal(startCamera(new URLSearchParams('height=1e10'), null).height, CEILING);
});
