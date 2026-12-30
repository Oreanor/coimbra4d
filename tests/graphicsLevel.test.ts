import test from 'node:test';
import assert from 'node:assert/strict';
import { graphicsQuality } from '../src/game/graphicsQuality.ts';
import { LEVELS, SIGHT, levelOf, lookOf, setLevelParam } from '../lib/looks/level.ts';

test('graphics selection survives reload with or without writable storage', () => {
  assert.equal(levelOf(null), 'medium');
  assert.equal(levelOf('invalid'), 'medium');
  for (const level of LEVELS) {
    for (const stored of [null, 'low', level]) {
      const params = new URLSearchParams('year=1570&level=high&hour=9');
      setLevelParam(params, level, stored);
      assert.equal(levelOf(params.get('level') ?? stored), level);
      assert.equal(params.has('level'), stored !== level);
      assert.equal(params.get('year'), '1570');
      assert.equal(params.get('hour'), '9');
    }
  }
});

test('at full HD low draws half the pixels and high adds multisampling and distance', () => {
  const full = graphicsQuality('ultra', 2);
  const [low, medium, high] = LEVELS.map(level => lookOf(level, full, 1920, 1080));
  assert.ok(Math.abs(low.pixelRatio ** 2 / medium.pixelRatio ** 2 - 0.5) < 0.01);
  assert.equal(medium.pixelRatio, 1);
  assert.equal(high.pixelRatio, full.pixelRatio);
  assert.deepEqual([low, medium, high].map(x => x.multisample), [false, false, true]);
  assert.deepEqual([low, medium].map(x => x.rich.occlusion), [0, 8]);
  assert.deepEqual(LEVELS.map(level => SIGHT[level]), [0.6, 1, 1.7]);
});
