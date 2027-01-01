import test from 'node:test';
import { todayOutlines } from '../scripts/town/seen.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { parishChurch } from '../lib/town/monuments/medievalChurches.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { bounds, holes } from './solid.ts';

const monuments: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8'));
const church = monuments.find(m => m.id === 'sao-salvador')!;

function draw(year: number, detail: 0 | 1 | 2, id = church.id) {
  const kit = new MeshKit(), vertices: number[] = [], tiles: number[] = [];
  parishChurch(kit, {...church, id}, () => 0, detail, year);
  for (const [material, geometry] of kit.finish()) {
    assert.ok(PALETTE[material], material);
    const p = geometry.getAttribute('position');
    for (let i=0; i<p.count; i++) {
      vertices.push(p.getX(i), p.getY(i), p.getZ(i));
      if (material === 'tile') tiles.push(p.getY(i));
    }
  }
  return {vertices, tiles};
}

test('São Salvador has had its continuous gable since the 18th century', () => {
  assert.deepEqual(draw(1743, 0), draw(2026, 0)); assert.notDeepEqual(draw(1742, 0), draw(1743, 0));
  for (const detail of [0,1,2] as const) {
    const {vertices, tiles} = draw(2026, detail);
    assert.ok(vertices.every(Number.isFinite));
    assert.ok(vertices.length/9 <= [15000,3000,300][detail]);
    assert.ok(Math.abs(Math.max(...tiles)-13.32)<.16);
    const [foot,cross] = bounds(vertices,1);
    assert.ok(foot < 0 && cross > 16.6 && cross < 16.8);
    for (const dir of [[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,.001],[1,.7,1],[-1,.7,1],[1,.7,-1],[-1,.7,-1]]) {
      assert.ok(holes(vertices,dir) < (detail===2 ? .03 : .01), `detail ${detail} from ${dir}`);
    }
  }
});

test('before 1743 it is lower at the east, ends straight there and has no tower on its front', () => {
  for (const detail of [0,1,2] as const) {
    const {vertices} = draw(1500, detail), at = (axis: 0|1|2) => vertices.filter((_, i) => i % 3 === axis);
    assert.ok(vertices.every(Number.isFinite) && Math.max(...at(1)) < 13.1);
    assert.ok(Math.min(...at(2)) > -24 && Math.min(...at(2)) < -23.3);
  }
});

test('the deep chancel comes with the 18th century, the chapels one by one before it', () => {
  const part = (id: string, year: number) => {
    const it = monuments.find(m => m.id === id)!, kit = new MeshKit(), list: number[][] = [];
    MONUMENTS[it.kind](kit, it, () => 0, 0, year);
    for (const [material, g] of kit.finish()) { assert.ok(PALETTE[material], material); const p = g.getAttribute('position'); for (let i=0; i<p.count; i++) list.push([p.getX(i), p.getY(i), p.getZ(i)]); }
    assert.ok(list.flat().every(Number.isFinite)); return list;
  };
  const back = (l: number[][]) => Math.min(...l.map(p => p[2])), left = (l: number[][]) => Math.min(...l.map(p => p[0]));
  assert.ok(left(part('sao-salvador-chapels', 1520)) > 6, 'the Barros alone');
  assert.ok(Math.abs(back(part('sao-salvador-chapels', 1570)) + 23.4) < .2, 'São Marcos');
  assert.ok(left(part('sao-salvador-chapels', 1660)) < -10, 'São Brás');
  assert.ok(Math.abs(back(part('sao-salvador-chancel', 1777)) + 30.8) < .4, 'the chancel');
  assert.ok(monuments.find(m => m.id === 'sao-salvador-chancel')!.to === 2026, 'today those parts are drawn as measured houses');
});

test('today its chancel and vestries are the church, the end of the chancel is a blind wall', () => {
  const plots = todayOutlines() as any[];
  for (const no of [4020, 4134]) assert.equal(plots[no].use, 'church', `${no}`);
  const { front, ring } = plots[4020];
  assert.equal(front.ground, '-'); assert.deepEqual(front.rows, []); assert.equal(front.sides, undefined);
  assert.deepEqual(front.blindEdges, ring.map((_: unknown, i: number) => i));
});
