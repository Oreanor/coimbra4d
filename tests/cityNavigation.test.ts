import test from 'node:test';
import assert from 'node:assert/strict';
import { CITY, VIEWS } from '../cities/active.ts';
import { isPresent, startView } from '../lib/navigation.ts';

test('Initial view is selected by ID, including one-view cities and stale links', () => {
  const reversed = [...VIEWS].reverse();
  assert.equal(startView(reversed, CITY.camera.initialView, null).id, 'farBank');
  assert.equal(startView(reversed, CITY.camera.initialView, 'river').id, 'river');
  assert.equal(startView([VIEWS[0]], 'missing', 'old'), VIEWS[0]);
  assert.throws(() => startView([], 'missing', null), /camera view/);
});

test('A purely historical timeline has no present, even at its last date', () => {
  assert.equal(isPresent({}, 'y1500'), false);
  assert.equal(isPresent(CITY, 'today'), true);
  assert.equal(isPresent({ presentEpoch: 'current' }, 'today'), false);
});
