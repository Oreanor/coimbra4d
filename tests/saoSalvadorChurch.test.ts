import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { parishChurch } from '../lib/town/monuments/medievalChurches.ts';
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

test('São Salvador uses the surveyed continuous gable only in the current state', () => {
  assert.deepEqual(draw(1934, 0), draw(1934, 0, 'generic'));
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
