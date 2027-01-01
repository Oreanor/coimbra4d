import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';

// Four surveys fell off in silence when the outlines of their houses were refined (ticket 1153). They hold only while outline and floor agree with the town.
const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const read = (name: string) => JSON.parse(readFileSync(`sites/coimbra-timeline/data-in/${name}-2026.json`, 'utf8'));

for (const [file, seed] of [['sargento-romal-poco', 1719299664], ['becos', 971964079], ['olimpio-matematica', 189511165], ['becos', 761545166]] as const)
  test(`the survey of ${seed} lies on the outline of its house`, () => {
    const survey = read(file).find((s: { seed: number }) => s.seed === seed), house = houses.find(h => h.seed === seed);
    assert.ok(survey && house);
    assert.deepEqual(survey.outline, house.outline);
    assert.deepEqual(survey.profile.measured.outline, house.outline);
    assert.ok(Math.abs(survey.floor - house.floor) < 0.3);
    for (const j of survey.profile.measured.adjoining ?? []) assert.ok(j.edge < survey.outline.length);
  });

test('the neighbour of the house on Largo do Romal knows its new outline', () => {
  const join = read('romal-joins').find((j: { seed: number }) => j.seed === 819871384);
  for (const n of join.neighbors) assert.deepEqual(n.outline, houses.find(h => h.seed === n.seed)?.outline, String(n.seed));
});
