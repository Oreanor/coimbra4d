import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House, P, Street } from '../lib/town/city.ts';
import { pavingOf } from '../lib/town/paving.ts';
import { buildWay } from '../lib/town/ways.ts';
import { joined } from '../scripts/town/ends.mjs';
import { fitted } from '../scripts/town/widths.mjs';
import { endsAmiss, onRoads, waysOf } from '../scripts/town/check.mjs';

// Streets fitted between the houses, the check that finds what is amiss, and the ends of paved streets on bare ground.

const known = { trust: 'guess', source: 'guess: a test', from: -1000 } as const, flat = () => 20;
const way = (id: string, kind: Street['kind'], width: number, line: P[]): Street => ({ id, kind, width, line, ...known });
const box = (x0: number, z0: number, x1: number, z1: number) => ({ at: [(x0 + x1) / 2, (z0 + z1) / 2], turn: 0, w: x1 - x0, d: z1 - z0, floor: 20, foot: 20, floors: 2, seed: 1, outline: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] }) as unknown as House;
const vertices = (build: (kit: MeshKit) => void) => { const kit = new MeshKit(); build(kit); return [...kit.finish()].flatMap(([name, g]) => { const p = g.getAttribute('position'); return Array.from({ length: p.count }, (_, i) => ({ name, x: p.getX(i), y: p.getY(i), z: p.getZ(i) })); }); };

test('a lane narrows where a house stands in it, and only there', () => {
  const lane = way('lane', 'lane', 7, [[0, 0], [100, 0]]), house = box(40, 0.5, 60, 12), [narrow] = fitted([lane], [house], 1777) as Street[];
  assert.ok(narrow.room, 'room is given');
  assert.equal(onRoads([house], waysOf([lane], 1777)).length, 1); assert.equal(onRoads([house], waysOf([narrow], 1777)).length, 0);
  const drawn = vertices((kit) => buildWay(kit, narrow, flat, 0, 1777, [narrow]));
  assert.ok(drawn.every((p) => p.x < 40.3 || p.x > 59.7 || p.z < 0.55), 'nothing of it lies in the house');
  for (const near of [(x: number) => x < 38, (x: number) => x > 62]) assert.ok(drawn.some((p) => near(p.x) && p.z > 3.4) && drawn.some((p) => near(p.x) && p.z < -3.4), 'it keeps its width away from there');
  assert.equal(fitted([lane], [], 1777)[0], lane);
});
test('a lane that a house shuts altogether stays as it is, and a broad street keeps its pavements', () => {
  const lane = way('lane', 'lane', 4, [[0, 0], [100, 0]]), street = way('street', 'street', 12, [[0, 0], [100, 0]]);
  const shut = fitted([lane], [box(40, -6, 60, 6)], 1777)[0] as Street; assert.ok(!shut.room || shut.room.every((v, i) => i % 3 === 0 || Math.abs(v) === 2));
  const wide = fitted([street], [box(20, 3, 80, 12)], 2026)[0] as Street; assert.ok(wide.width < 12 && wide.width >= 9 && pavingOf(wide, 2026).side);
});
test('paving thins out where it comes to bare ground, and stops short of nothing', () => {
  const lane = way('lane', 'lane', 4, [[0, 0], [50, 0]]), earth = way('square', 'square', 0, [[50, -20], [90, -20], [90, 20], [50, 20]]), drawn = vertices((kit) => buildWay(kit, lane, flat, 0, 1660, [lane, earth])).filter((p) => p.name === 'cobbles' && p.y > 20.05);
  const reach = [-1.6, -0.8, 0, 0.8, 1.6].map((z) => Math.max(...drawn.filter((p) => Math.abs(p.z - z) < 0.45).map((p) => p.x)));
  assert.ok(Math.max(...reach) - Math.min(...reach) > 0.4, `a straight cut: ${reach}`); assert.ok(reach.every((x) => x > 50 && x < 56), `${reach}`);
});
test('the check finds a street that stops short', () => {
  const main = way('main', 'street', 10, [[-50, 0], [50, 0]]), short = way('short', 'street', 6, [[0, 60], [0, 12]]), whole = way('whole', 'street', 6, [[20, 60], [20, 0]]);
  assert.deepEqual(endsAmiss(waysOf([main, short, whole], 2026)).gaps.map((g: { id: string }) => g.id), ['short']);
});
test('ends a step short or a step too long are set right, and a house past the end of a street is not on it', () => {
  const main = way('main', 'lane', 4, [[-50, 0], [50, 0]]), over = way('over', 'lane', 7, [[0, 60], [0, 0]]), short = way('short', 'lane', 4, [[20, 60], [20, 3.5]]), all = joined([main, over, short], 1777) as Street[], left = endsAmiss(waysOf(all, 1777));
  assert.deepEqual([left.gaps.length, left.stubs.length], [0, 0]); assert.equal(all[0], main);
  assert.equal(onRoads([box(-6, -14, 6, -2.2)], waysOf([way('dead', 'lane', 6, [[0, 40], [0, 0]])], 1777)).length, 0);
});
test('the present bend of Rua de Montarroio leaves plot 7530 outside the roadway', () => {
  const roads = [
    way('rua-de-montarroio','lane',7.5,[[-154.4,-304],[-168.8,-300.4],[-178,-302.3]]),
    way('rua-de-montarroio-low-1935','lane',5.5,[[-178,-302.3],[-197.8,-303.5],[-262.5,-305.3]]),
  ];
  const house = box(-185.9,-309,-178.6,-302.1);
  house.outline = [[-185.9,-304.4],[-178.6,-302.1],[-178.6,-305.3],[-184.1,-309]];
  const today = joined(roads,2026) as Street[];
  assert.deepEqual(today[0].line.at(-1),today[1].line[0]);
  assert.deepEqual(onRoads([house],waysOf(fitted(today,[house],2026),2026),.1),[]);
  assert.deepEqual(joined(roads,1950)[0].line.at(-1),[-178,-302.3]);
});
test('a broad street goes round a house in its way, and its ends stay', () => {
  const street = way('street', 'street', 12, [[0, 0], [200, 0]]), house = box(90, 1.6, 110, 14), [led] = fitted([street], [house], 2026) as Street[];
  assert.equal(onRoads([house], waysOf([led], 2026)).length, 0); assert.deepEqual([led.line[0], led.line.at(-1)], [[0, 0], [200, 0]]);
});
