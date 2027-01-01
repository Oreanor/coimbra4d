import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { parishChurch } from '../lib/town/monuments/medievalChurches.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { bounds, holes } from './solid.ts';

const monuments: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8'));
const church = monuments.find(m => m.id === 'sao-joao')!;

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

test('São João de Almedina keeps its three states apart', () => {
  // 1905 and Conway: the oval; 1933-1940: three wide windows; after 1955 the oval again.
  assert.deepEqual(draw(1777, 0), draw(1905, 0));
  assert.deepEqual(draw(1934, 0), draw(1940, 0));
  assert.notDeepEqual(draw(1905, 0), draw(1934, 0));
  assert.notDeepEqual(draw(1934, 0), draw(2026, 0));
  for (const year of [1777, 1934]) for (const detail of [0,1,2] as const) {
    const {vertices, tiles} = draw(year, detail);
    assert.ok(vertices.every(Number.isFinite));
    assert.ok(vertices.length/9 <= [15000,3000,300][detail], `${year} ${detail}: ${vertices.length/9}`);
    assert.ok(Math.abs(Math.max(...tiles)-21.66)<.1);
    // the ridge at 21.6 m with its row of cap tiles; the chancel behind the nave, 13 m deep
    assert.ok(bounds(vertices,2)[0] < -35.9);
    for (const dir of [[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,.001],[1,.7,1],[-1,.7,1],[1,.7,-1],[-1,.7,-1]]) {
      const open = holes(vertices,dir);
      assert.ok(open < (detail===2 ? .03 : .01), `${year} detail ${detail} from ${dir}: ${open}`);
    }
  }
});

test('São João de Almedina keeps the measured nave in the current state', () => {
  for (const detail of [0,1,2] as const) {
    const {vertices, tiles} = draw(2026, detail);
    assert.ok(vertices.every(Number.isFinite));
    assert.ok(vertices.length/9 <= [15000,3000,300][detail]);
    assert.ok(Math.abs(Math.max(...tiles)-21.7)<.1);
    const [foot,cross] = bounds(vertices,1);
    assert.ok(foot < 0 && cross > 25 && cross < 26);
    for (const dir of [[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,.001],[1,.7,1],[-1,.7,1],[1,.7,-1],[-1,.7,-1]]) {
      assert.ok(holes(vertices,dir) < (detail===2 ? .03 : .01), `detail ${detail} from ${dir}`);
    }
  }
});
