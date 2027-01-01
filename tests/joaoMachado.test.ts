import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {MeshKit} from '../lib/town/build.ts';
import type {Monument} from '../lib/town/city.ts';
import {TERCEIROS_KINDS} from '../lib/town/monuments/terceirosCollege.ts';
import {AT, COURT, FLOOR, terceirosOutline, terceirosPoint, TURN, WING} from '../lib/town/monuments/terceirosPlan.ts';
import {todayOutlines, seenOutlines} from '../scripts/town/seen.mjs';
import {inside} from '../scripts/town/outlines.mjs';

const rows: Monument[] = JSON.parse(readFileSync('data/monuments.json','utf8')).filter((it: Monument)=>it.kind==='terceirosCollege');
const m = rows.find((it)=>it.id==='terceiros')!;

test('João Machado shares the full party wall with 6513 and clears the college', () => {
  const source = seenOutlines(), old = structuredClone(source[6238]);
  const today = todayOutlines(source, []), end = today[6238], beside = today[6513].front.profile.measured.outline;
  assert.deepEqual(end.ring[0], beside[1]);
  assert.deepEqual(end.ring[3], beside[2]);
  assert.deepEqual(end.ring, end.front.profile.measured.outline);
  assert.equal(end.front.profile.measured.adjoining[0].edge, 3);
  assert.deepEqual(source[6238],old);
  const reserve=m.outline!;
  for (const [x,z] of end.ring) assert.ok(!inside(reserve,x,z));
});

/** The highest point of the model over a box in the college's metres. */
function top(year: number, detail: 0|1|2, [l,t,r,b]: readonly number[]) {
  const kit=new MeshKit(); let y=-99;
  TERCEIROS_KINDS.terceirosCollege(kit,m,()=>0,detail,year);
  for (const [,g] of kit.finish()) {
    const p=g.getAttribute('position');
    for(let i=0;i<p.count;i++) {
      assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));
      if (p.getX(i)>l && p.getX(i)<r && p.getZ(i)>t && p.getZ(i)<b) y=Math.max(y,p.getY(i));
    }
  }
  return y;
}

test('Terceiros has one row for every year, each on the outline of its plan', () => {
  assert.deepEqual(rows.map(r=>[r.from,r.to??null]),[[1560,1710],[1710,1936],[1936,null]]);
  for (const r of rows) {
    assert.deepEqual([[...r.at],r.turn,r.floor],[[...AT],TURN,FLOOR]);
    assert.deepEqual(r.outline,terceirosOutline(r.from).map(p=>terceirosPoint(p).map(v=>+v.toFixed(2))));
  }
});

test('Terceiros: the wing from 1710, nothing north of it before the clinic, an open cloister always', () => {
  const wing=[WING[0]-1,-8,WING[2]-1,1], north=[-70,-45,-9,-10], court=[COURT[0]+.5,COURT[1]+.5,COURT[2]-.5,COURT[3]-.5];
  for (const detail of [0,1,2] as const) {
    assert.equal(top(1660,detail,wing),-99);
    for (const year of [1777,1873,1934]) {
      const y=top(year,detail,wing); assert.ok(y>13.5 && y<14.5,`${year} ${y}`);
      assert.equal(top(year,detail,north),-99);
    }
    assert.ok(top(2026,detail,wing)>15 && top(2026,detail,wing)<16);
    assert.ok(top(2026,detail,north)>26);
    // the ward over the garden, by the laser 20 m over the street
    const ward=top(2026,detail,[-60,-38,-45,-31]); assert.ok(ward>19.8 && ward<20.8,`${ward}`);
    for (const year of [1660,1777,1934,2026]) assert.ok(top(year,detail,court)<4.5);
  }
});
