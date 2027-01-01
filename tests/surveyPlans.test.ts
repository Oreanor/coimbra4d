import test from 'node:test';
import assert from 'node:assert/strict';
import { measuredPlan, measuredPlans, surveys } from '../scripts/town/surveys.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';

type Ring = [number, number][];
const ring: Ring = [[0, 0], [10, 0], [10, 8], [0, 8]];

// A wall set up along Rua Olímpio Nicolau turned two measured houses round, and their surveys fell out of the town (ticket 1261).
test('a measured house keeps its front and its line, whichever side the map begins at', () => {
  const survey: Ring = [[10, 9], [0, 9], [0, 0], [10, 0]];
  assert.deepEqual(measuredPlan(survey, ring), survey);
  assert.equal(measuredPlan([[10, 12], [0, 12], [0, 0], [10, 0]], ring), null, 'a front four metres out is another house');
  assert.equal(measuredPlan([[10, 8], [0, 8], [0, 1], [10, 1]], ring), null, 'the other walls stay where the map has them');
  assert.equal(measuredPlan(ring.slice(0, 3), ring), null); assert.equal(measuredPlan(undefined, ring), null);
});

// 733, 4978 and 6378 were measured on an outline cut back from a neighbour: more than the front differs from the map, and they come out as before.
test('the houses measured for 2026 still stand on the map as they were measured', () => {
  const map = new Map<number, Ring>(todayOutlines().filter((o: { m?: number[] } | undefined) => o?.m).map((o: { m: [number, number]; ring: Ring }) => [outlineSeed(o.m), o.ring]));
  const lost = [...measuredPlans()].filter(([seed, outline]) => !map.has(seed) || !measuredPlan(outline, map.get(seed)!)).map(([seed]) => seed);
  assert.deepEqual(lost.sort((a, b) => a - b), [316351106, 1341510376, 1741633224]);
  for (const seed of [147811557, 492993911, 640699463, 1679807748]) assert.ok(surveys().some((r: { seed: number }) => r.seed === seed) && !lost.includes(seed), `${seed}`);
});
