import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House, P } from '../lib/town/city.ts';
import { ivoPlot } from '../lib/town/ivoRoofs.ts';
import { bacalhauSurvey } from '../lib/town/bacalhau.ts';
import { martinsPlot } from '../lib/town/martinsRoofs.ts';
import { regrasPlot } from '../lib/town/regras.ts';

// The last houses of tickets 34, 29, 74 and 58, as the reviewer listed them.
const town: { houses: House[] } = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString());
const house = (seed: number) => town.houses.find((h) => h.seed === seed)!;
const area = (r: P[]) => Math.abs(r.reduce((s, [x, z], i) => { const [u, v] = r[(i + 1) % r.length]; return s + x * v - u * z; }, 0)) / 2;

test('34: 8325 is a flat terrace at 30.9 m, 6680 a street wall before an open yard', () => {
  const terrace = ivoPlot(house(2012369423)), yard = ivoPlot(house(1644584227));
  assert.equal(terrace.lidar!.ridge, 30.9);
  assert.deepEqual(terrace.lidar!.compound!.slopes, [[0, 0, 30.9]]);
  const roofed = yard.lidar!.parts!.reduce((s, p) => s + area(p.ring), 0);
  assert.ok(roofed < area(yard.outline!) * 0.5, `${roofed} m² of roof`);
});

test('29: the roof of 4588 holds only along the street', () => {
  const h = bacalhauSurvey(house(748396808)), [strip, ...more] = h.lidar!.parts!;
  assert.equal(more.length, 0);
  assert.ok(area(strip.ring) < area(h.outline!) * 0.3);
  assert.equal(strip.masonry!.length, 4);
});

test('74: the east strip of 5212 carries the two slopes of 6281', () => {
  const caps = martinsPlot(house(835264811)).lidar!.compound!.caps!;
  assert.equal(caps.length, 3);
  const at = (i: number, [x, z]: P) => { const [dx, dz, y] = caps[i].plane; return y + dx * (x + 241.6) + dz * (z + 184); };
  for (const p of caps[1].ring.slice(2, 4)) assert.ok(Math.abs(at(1, p) - at(2, p)) < 0.1, 'the slopes meet at the ridge');
});

test('58: 4204 has its corner, 4000 fronts the avenue, a gap of a metre stays between', () => {
  const a = regrasPlot(house(822440589)), b = regrasPlot(house(111068956));
  assert.ok(area(a.outline!) - area(house(822440589).outline!) > 20);
  assert.deepEqual(b.outline![0], [-613.3, 559.6]);
  const [p, q] = [a.outline![1], a.outline![2]], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  for (const c of [b.outline![0], b.outline![3]]) {
    const gap = Math.abs((c[0] - p[0]) * (q[1] - p[1]) - (c[1] - p[1]) * (q[0] - p[0])) / l;
    assert.ok(gap > 0.8 && gap < 2.5, `${gap}`);
  }
});
