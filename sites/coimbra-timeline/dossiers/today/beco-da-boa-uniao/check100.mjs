import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside} from '../../../../../scripts/town/outlines.mjs';
import {present} from '../../../../../scripts/town/present.mjs';
import {roofHeight} from '../../../../../lib/town/roofPlanes.ts';

const row=(file,seed)=>JSON.parse(readFileSync(new URL('../../../data-in/'+file+'-2026.json',import.meta.url))).find(x=>x.seed===seed);
const rows=[row('becos',748124351),row('sota-esteireiros',1277589637)];
const houses=rows.map(({seed,outline,floor,sourceFloors,baseline})=>({seed,outline,floor,floors:sourceFloors,lidar:baseline}));
const apply=year=>present({year,houses:structuredClone(houses),streets:[]}).houses;
assert.deepEqual(apply(1934),houses);
const current=apply(2026);
for(const {outline,front} of current){
  assert.equal(front.from,2026);
  const {measured,eaves}=front.profile;
  assert.deepEqual(measured.outline,outline);
  const {roof}=measured;
  for(const p of outline) assert(roofHeight(roof.slopes,outline[0],p,roof.groups)>=eaves-.001);
  for(const cap of roof.caps||[]) for(const p of cap.ring) assert(inside(outline,...p));
  for(const {corner,across,up} of roof.panels||[])
    for(let i=0;i<4;i++)assert(inside(outline,...corner.map((x,j)=>x+across[j]*(i%2)+up[j]*(i>>1))));
}
const stack=current[0].front.profile.measured.roof.caps.find(c=>c.chimney);
for(const [x,z] of [[-377.17,63.67],[-376.51,63.52],[-376.19,64.46],[-376.83,64.21],[-377.2,64.71]]) assert(inside(stack.ring,x,z));
const green=current[1].front;
assert.equal(green.wall,'green');
assert.equal(green.entryColours[1],'white');
assert.equal(green.profile.measured.roof.panels[0].kind,'skylight');
assert.equal(green.profile.measured.adjoining[0].edge,2);
console.log('6187, 7842 OK');
