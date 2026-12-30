import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {MeshKit} from '../lib/town/build.ts';
import type {Monument} from '../lib/town/city.ts';
import {college} from '../lib/town/monuments/modernChurches.ts';
import {terceirosFootprint} from '../lib/town/monuments/terceirosPlan.ts';
import {todayOutlines, seenOutlines} from '../scripts/town/seen.mjs';
import {inside} from '../scripts/town/outlines.mjs';

const m: Monument = JSON.parse(readFileSync('data/monuments.json','utf8')).find((it: Monument)=>it.id==='terceiros');

test('João Machado shares the full party wall with 6513 and clears the college', () => {
  const source = seenOutlines(), old = structuredClone(source[6238]);
  const today = todayOutlines(source, []), end = today[6238], beside = today[6513].front.profile.measured.outline;
  assert.deepEqual(end.ring[0], beside[1]);
  assert.deepEqual(end.ring[3], beside[2]);
  assert.deepEqual(end.ring, end.front.profile.measured.outline);
  assert.equal(end.front.profile.measured.adjoining[0].edge, 3);
  assert.deepEqual(source[6238],old);
  const a=m.turn*Math.PI/180, s=Math.sin(a), c=Math.cos(a);
  const reserve=terceirosFootprint((x,z)=>[m.at[0]-c*x-s*z,m.at[1]-s*x+c*z]);
  for (const [x,z] of end.ring) assert.ok(!inside(reserve,x,z));
});

test('Terceiros opens the modern garden only, at all three detail levels', () => {
  for (const detail of [0,1,2] as const) {
    for (const year of [1934,2026]) {
      const kit=new MeshKit();
      college(kit,m,()=>0,detail,year);
      let blocked=false, front=0, rear=0;
      for (const [,g] of kit.finish()) {
        const p=g.getAttribute('position');
        for(let i=0;i<p.count;i++) {
          const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
          assert.ok(Number.isFinite(x+y+z));
          // The rear wing is skew to the street, with a 45 cm tiled eave.
          const insideGarden = z > -28.7 - .1*(x+16) + .46;
          if (x < -16 && insideGarden && y > 6 && (x < -43 || z > -7 || z < -13)) blocked=true;
          if (x < -3 && x > -13 && z > -8) front=Math.max(front,y);
          if (x < -10 && z < -29) rear=Math.max(rear,y);
        }
      }
      assert.equal(blocked,year===1934);
      if (year===2026) {
        assert.ok(front>14.6 && front<15);
        assert.ok(rear>19.6 && rear<20);
      }
    }
  }
});
