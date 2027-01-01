import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House, P } from '../lib/town/city.ts';
import { BACK, movedIn, setBack1162, setBackSeeds } from '../lib/town/setBack1162.ts';
import { buildHouse, surveyedPlot } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const FILE = 'public/today/town.json.gz', built = existsSync(FILE);
const houses: House[] = built ? JSON.parse(gunzipSync(readFileSync(FILE)).toString()).houses : [];
const of = (seed: number) => houses.find(h => h.seed === seed)!;
const gap = (p: P, [a, b]: readonly [P, P]) => Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]);
const height = ([x, z, y]: readonly number[], o: P, p: P) => y + x * (p[0] - o[0]) + z * (p[1] - o[1]);

test('a wall moves inwards whichever way the ring runs, and the other walls keep their lines', () => {
  const ring: P[] = [[0, 0], [10, 0], [10, 8], [0, 8]];
  assert.deepEqual(movedIn(ring, { 0: [2, 2] }), [[0, 2], [10, 2], [10, 8], [0, 8]]);
  assert.deepEqual(movedIn(ring.slice().reverse(), { 2: [2, 2] }), [[0, 8], [10, 8], [10, 2], [0, 2]]);
  assert.deepEqual(movedIn(ring, { 0: [3, 1] }), [[0, 3], [10, 1], [10, 8], [0, 8]]);
});
test('every plot is known by its first corner, once, and in 2026 only', { skip: !built }, () => {
  for (const seed of setBackSeeds) {
    const h = of(seed), now = surveyedPlot(h, 2026);
    assert.notDeepEqual(now.outline, h.outline, String(seed));
    assert.equal(setBack1162(now), now, String(seed));
    assert.notDeepEqual(surveyedPlot(h, 1934).outline, now.outline, String(seed));
  }
});
test('the roof stays at its heights over the walls that moved', { skip: !built }, () => {
  for (const seed of setBackSeeds) {
    const h = of(seed), now = setBack1162(h), was = h.front?.profile, is = now.front?.profile, at: P = [h.outline![0][0] + 4, h.outline![0][1] + 3];
    const pairs = was?.measured ? [[was.measured.roof.slopes, was.measured.outline[0], is!.measured!.roof.slopes, is!.measured!.outline[0]] as const]
      : (was?.parts ?? []).map((p, i) => [p.planes!, p.ring[0], is!.parts![i].planes!, is!.parts![i].ring[0]] as const);
    for (const [a, o, b, q] of pairs) a.forEach((s, i) => assert.ok(BACK[seed].slope && (i === 0 || !s[0] && !s[1]) || Math.abs(height(s, o, at) - height(b[i], q, at)) < .01, `${seed} ${i}`));
  }
});
test('the roof of the double house ends level over its front, near the line of the laser', { skip: !built }, () => {
  const { front, outline } = setBack1162(of(250078415)), [a, b] = outline!, [slope] = front!.profile!.measured!.roof.slopes, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [left, right] = [height(slope, a, a), height(slope, a, b)], in3: P = [a[0] - (a[1] - b[1]) / l * 3, a[1] - (b[0] - a[0]) / l * 3];
  assert.ok(Math.abs(left - right) < .02, `${left} ${right}`); assert.ok(Math.abs(left - 100.6) < .2);
  assert.ok(Math.abs(height(slope, a, in3) - 101.6) < .2, String(height(slope, a, in3))); // the median of the laser three metres in
});
test('the new walls meet the corners of the neighbours and each other', { skip: !built }, () => {
  const wall = (seed: number): [P, P] => { const o = setBack1162(of(seed)).outline!; return [o[0], o[1]]; };
  // Largo do Romal: №2097 and №4046 end on the line of the square
  for (const p of [[-338.2, 53.1], [-335.5, 60]] as P[]) assert.ok(gap(p, wall(567669753)) < .6, String(p));
  // the two houses of the avenue in one line, and the pair of Rua Coelho da Rocha
  assert.ok(Math.hypot(wall(1428392621)[1][0] - wall(1498537208)[0][0], wall(1428392621)[1][1] - wall(1498537208)[0][1]) < .1);
  assert.ok(gap(wall(77529137)[1], wall(1436445734)) < .25);
});
test('from afar the strips of glass stay under the roof of the double house with its low attic', { skip: !built }, () => {
  const h = of(250078415), now = surveyedPlot(h, 2026), kit = new MeshKit();
  buildHouse(kit, h, 2026, 2);
  const glass = [...kit.finish()].filter(([k]) => k === 'glass').map(([, g]) => g.getAttribute('position'));
  assert.ok(glass.length);
  for (const p of glass) for (let i = 0; i < p.count; i++) assert.ok(p.getY(i) < now.front!.profile!.eaves, String(p.getY(i)));
  assert.deepEqual([now.floors, now.front!.ground, now.front!.rows!.length], [5, 'dddd', 4]);
});
