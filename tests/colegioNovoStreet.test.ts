import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {MeshKit} from '../lib/town/build.ts';
import {buildHouse,openings} from '../lib/town/houses.ts';
import type {House} from '../lib/town/city.ts';
import {todayOutlines} from '../scripts/town/seen.mjs';
import {drawnGround,groundOf} from '../scripts/town/ground.mjs';

const city=JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString());
const outlines=todayOutlines(),land=drawnGround(await groundOf('public/today/dem/14',450));
function house(seed:number,id?:number):House {
  const h:House=city.houses.find((o:House)=>o.seed===seed);
  return id ? {...h,front:outlines[id].front,kind:'house',floors:outlines[id].floors,lidar:undefined} : h;
}
const long=house(342476400,2597),corner=house(1980124489,3746),bend=house(121649750);
const survey=(h:House)=>openings(new MeshKit(),h,2026);

test('CMC 1–7 keeps the four entrances, two shutters, continuous gallery and rear shaft',()=>{
  const sides=survey(long),[lower,upper]=sides[0].floors;
  assert.equal(lower.filter(o=>o.pane==='door').length,4);
  assert.equal(lower.filter(o=>o.hood).length,0);
  assert.equal(upper.filter(o=>o.bayDetail?.shutterBox).length,2);
  assert.equal(upper.length,16);
  assert.ok(upper[0].rail && upper[0].rail[1]-upper[0].rail[0]>32);
  assert.equal(upper[0].ironwork?.pattern,'scroll');
  const sash=sides[5].floors[1].find(o=>o.u>1)!;
  assert.ok(sash.u-sash.half>1.2);
  const kit=new MeshKit();
  buildHouse(kit,long,2026,0);
  const tile=kit.finish().get('tile')!.getAttribute('position').array;
  assert.ok(tile.some((v,i)=>i%6===1 && Math.abs(v-78.19)<.01));
});

test('No. 9 has a tilting gate below its lights and a separate guarded wicket',()=>{
  const [base,first,second]=survey(corner)[0].floors;
  assert.deepEqual([base.length,first.length,second.length],[5,7,7]);
  assert.equal(base[1].fullGuard,true);
  assert.equal(base[2].entryLeaf,'tilting');
  assert.ok(Math.abs(corner.floor+base[2].y0-66.02)<.01);
  assert.equal(base[3].entryLeaf,'wicket');
  assert.equal(second.filter(o=>o.bayDetail?.shutterBox).length,5);
});

test('Thresholds remain above the sloping street and rear lane across each doorway',()=>{
  for(const h of [long,corner,bend]) for(const side of survey(h)) {
    const r=h.outline!,[x,z]=r[side.k],[u,v]=r[(side.k+1)%r.length];
    for (const [i,row] of side.floors.entries()) for(const o of row) if(o.pane==='door') {
      for (const k of [-1,0,1]) {
        const t=.5+(o.u+k*o.half)/side.l;
        const gap=h.floor+side.levels[i]+o.y0-land(x+t*(u-x),z+t*(v-z));
        assert.ok(gap>.025 && gap<.75,String(gap));
      }
    }
  }
  assert.equal(survey(bend)[2].floors[1][0].pane,'sash');
  assert.equal(survey(bend)[3].floors[1][0].pane,'door');
});
