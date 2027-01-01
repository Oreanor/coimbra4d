import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { SEBASTIAO_BEDS, SEBASTIAO_STEPS } from '../lib/town/monuments/suburbChapels.ts';
import { Solids } from '../lib/town/solids.ts';
import type { Monument } from '../lib/town/city.ts';

// Santa Comba and São Sebastião of Olivais against their outline, the laser of 2024 and the photographs of 2012 and 2025.
const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[];
const one = (id: string) => all.find((m) => m.id === id)!;
const at = (site: string, year: number) => all.filter((m) => m.site === site && (m.from ?? -9999) <= year && year < (m.to ?? 9999)).map((m) => m.id);
const build = (it: Monument, detail: 0 | 1 | 2) => { const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => -1.4, detail, 2026); return [...kit.finish()]; };
const top = (it: Monument, u: number, v: number) => {
  const ray = new THREE.Raycaster(new THREE.Vector3(u, 40, v), new THREE.Vector3(0, -1, 0));
  const [hit] = ray.intersectObjects(build(it, 0).map(([, g]) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))));
  return hit ? hit.point.y + (it.floor ?? 0) : NaN;
};

test('one chapel of each stands in every year from its first to today', () => {
  for (const year of [1185, 1395, 1500, 1570, 1660, 1777, 1873, 1934, 2026]) assert.equal(at('ermida-de-santa-comba', year).length, 1, `Santa Comba, ${year}`);
  assert.deepEqual([1500, 1570, 1777, 1934, 2026].map((y) => at('capela-de-sao-sebastiao-olivais', y).length), [0, 1, 1, 1, 1]);
});
test('their roofs are where the laser has them', () => {
  const c = one('ermida-de-santa-comba-now'), s = one('capela-de-sao-sebastiao-olivais');
  assert.ok(Math.abs(top(c, 0, -6) - 97.6) < 0.35, `${top(c, 0, -6)}`);
  assert.ok(Math.abs(top(c, -7.2, -6) - 94.8) < 0.7, `${top(c, -7.2, -6)}`);
  assert.ok(Math.abs(top(s, 0, -9) - 171.7) < 0.35, `${top(s, 0, -9)}`);
});
test('the porch of Santa Comba is lost after its sale, the belfry comes in the 18th century', () => {
  assert.ok(Number.isNaN(top(one('ermida-de-santa-comba-1612'), 1.8, -0.2)) === false && top(one('ermida-de-santa-comba'), 1.8, -0.2) > top(one('ermida-de-santa-comba-1612'), 1.8, -0.2) + 1);
  assert.ok(top(one('ermida-de-santa-comba'), 0, 1.5) > 95 && top(one('ermida-de-santa-comba-now'), 0, 1.5) < 92.2);
});
test('they are lighter from afar', () => {
  for (const id of ['ermida-de-santa-comba', 'ermida-de-santa-comba-now', 'capela-de-sao-sebastiao-olivais', 'capela-de-sao-romao-house', 'capela-de-sao-romao']) {
    const [near, mid, far] = ([0, 1, 2] as const).map((d) => build(one(id), d).reduce((n, [, g]) => n + (g.index?.count ?? g.getAttribute('position').count) / 3, 0));
    assert.ok(near > mid && mid > far && far < 200, `${id}: ${near}, ${mid}, ${far}`);
  }
});
/** The first thing a level look from the front meets at this place, metres behind the front. */
const seen = (it: Monument, u: number, y: number) => {
  const [hit] = new THREE.Raycaster(new THREE.Vector3(u, y, 30), new THREE.Vector3(0, 0, -1)).intersectObjects(build(it, 0).map(([, g]) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))));
  return hit ? hit.point.z : -Infinity;
};
test('the belfry of Santa Comba has a low arch and a higher one, open to the sky, under one gable (photograph of 2025)', () => {
  const it = one('ermida-de-santa-comba-now'), L = it.size[2] - 0.63;
  for (const [u, y] of [[1.44, 0.45], [2.24, 0.45], [2.24, 0.85]]) assert.ok(seen(it, u, L + y) < -10, `open at ${u}, ${y}`);
  for (const [u, y] of [[1.44, 0.85], [1.87, 0.6], [1.87, 1.1], [2.6, 0.6]]) assert.ok(Math.abs(seen(it, u, L + y)) < 0.15, `stone at ${u}, ${y}: ${seen(it, u, L + y)}`);
  assert.ok(Math.abs(top(it, 1.87, -0.2) - (91.9 + L + 1.25)) < 0.15);
});
test('the stairs of São Sebastião come down as the laser has them, and one walks up them', () => {
  const it = one('capela-de-sao-sebastiao-olivais'), at = (z: number) => Math.max(...SEBASTIAO_STEPS.filter((s) => z <= s.z).map((s) => s.y));
  // the middle of the stairs in the laser survey of 2024, metres under the sill
  for (const [z, y] of [[2.5, -0.6], [5.2, -2], [6.5, -2.35], [8.5, -2.9], [10.5, -3.7], [13, -4.25], [15, -4.3], [17.5, -4.8], [18.4, -5.2]]) assert.ok(Math.abs(at(z) - y) < 0.35, `${z}: ${at(z)}`);
  for (const [i, s] of SEBASTIAO_STEPS.entries()) if (i) assert.ok(SEBASTIAO_STEPS[i - 1].y - s.y < 0.3 && s.z > SEBASTIAO_STEPS[i - 1].z);
  const walk = new Solids({ year: 2026, houses: [], walls: [], monuments: [{ ...it, floor: it.floor! }] }), t = it.turn * Math.PI / 180, floor = (z: number) => walk.raisedFloor(it.at[0] + z * Math.sin(t), it.at[1] - z * Math.cos(t), it.floor! - 5.6, () => it.floor! - 5.6)! - it.floor!;
  for (const z of [1, 3.4, 6.5, 9, 14, 17]) assert.ok(Math.abs(floor(z) - at(z)) < 0.01, `${z}: ${floor(z)}`);
  assert.equal(SEBASTIAO_BEDS.length, 10);
});
test('São Romão is a drum under a cone where the laser has it, its door and window as on the photograph of 2017', () => {
  assert.deepEqual([1660, 1777, 1934, 2026].map((y) => at('capela-de-sao-romao', y).length), [0, 1, 1, 1]);
  const it = one('capela-de-sao-romao'), R = it.size[0] / 2, t = it.turn * Math.PI / 180, mid = [it.at[0] - R * Math.sin(t), it.at[1] + R * Math.cos(t)];
  // the laser of 2024: the middle of the cone, and its height so far from the middle
  assert.ok(Math.hypot(mid[0] - 1916.3, mid[1] + 1527) < 0.3, `${mid}`);
  for (const [r, y] of [[1, 59.68], [1.5, 59.35], [2, 59.05], [2.5, 58.8]]) for (const s of [-1, 1]) assert.ok(Math.abs(top(it, s * r, -R) - y) < 0.2, `${r}: ${top(it, s * r, -R)}`);
  assert.ok(Math.abs(seen(it, 0.3, 1) + 0.32) < 0.08 && seen(it, 0.1, 3.6) < -0.25 && Math.abs(seen(it, 0.1, 2.5)) < 0.1 && seen(it, 0, 3.2) > 0, 'door, window, frame, gable');
});
