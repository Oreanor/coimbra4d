// Run from the repository root with node --experimental-strip-types.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prazeresLane,prazeresPlots} from '../../../../../scripts/town/prazeres.mjs';
import {inside} from '../../../../../scripts/town/outlines.mjs';
import {todayOutlines} from '../../../../../scripts/town/seen.mjs';
import {present} from '../../../../../scripts/town/present.mjs';
import {roofHeight,wallProfile} from '../../../../../lib/town/roofPlanes.ts';

const read = file=>JSON.parse(readFileSync(new URL(file,import.meta.url),'utf8'));
const street = read('../../../../../data/streets.json').find(s=>s.id==='beco-dos-prazeres');
const after = prazeresLane(street,2026);
assert.equal(prazeresLane(street,1934),street);
assert.equal(prazeresLane(after,2026),after);
assert.deepEqual(after.line.slice(0,4),street.line.slice(0,4));
assert.deepEqual(after.line.at(-1),street.line.at(-1));
const plots=todayOutlines(), lot=plots[6225], yard=plots[8145];
for (const [a,b] of after.line.slice(3,-1).map((a,i)=>[a,after.line[i+4]]))
  for(let i=0;i<=100;i++) assert(!inside(lot.ring,...a.map((v,j)=>v+(b[j]-v)*i/100)));
prazeresPlots(plots);
assert.equal(plots[6225],lot);
assert.equal(plots[8145],yard);
assert.deepEqual([lot.edge,yard.edge],[2,0]);

const surveys=read('../../../data-in/becos-2026.json');
const houses=surveys.map(({seed,outline,floor,sourceFloors,baseline})=>
  ({seed,outline,floor,floors:sourceFloors,lidar:baseline}));
const apply=(year,houses)=>present({year,houses,streets:[]}).houses;
assert.deepEqual(apply(1934,structuredClone(houses)),houses);
const stale=houses.map(h=>({...h,floor:h.floor+.5}));
assert.deepEqual(apply(2026,structuredClone(stale)),stale);
const current=apply(2026,structuredClone(houses));
assert.deepEqual(apply(2026,structuredClone(current)),current);
for(const o of [lot,yard]) current.push({front:o.front,outline:[...o.ring.slice(o.edge),...o.ring.slice(0,o.edge)]});
let corners=0;
for(const h of current){
  assert.equal(h.front.from,2026);
  const {parts,measured,eaves}=h.front.profile;
  if(parts){assert.equal(parts.length,2);continue}
  assert.deepEqual(measured.outline,h.outline);
  const {outline,roof}=measured;
  const height=p=>roofHeight(roof.slopes,outline[0],p,roof.groups);
  assert(outline.every(p=>height(p)>=eaves-.001));
  const check=p=>{assert(inside(outline,...p));corners++};
  for(const cap of roof.caps||[]){
    cap.ring.forEach(check);
    if(cap.dormer) assert(cap.plane[2]-Math.max(height(cap.ring[0]),height(cap.ring.at(-1)))>=.81);
  }
  for(const {corner,across,up} of roof.panels||[])
    for(let i=0;i<4;i++) check(corner.map((v,j)=>v+across[j]*(i%2)+up[j]*(i>>1)));
}
const joins=read('../../../data-in/becos-joins-2026.json');
for(const {seed,outline,floor,neighbors,adjoining} of joins){
  const house={seed,outline,floor};
  assert(!apply(2026,[{...house}])[0].adjoining);
  assert(!apply(1934,[{...house},...neighbors])[0].adjoining);
  assert.deepEqual(apply(2026,[{...house},...neighbors])[0].adjoining,adjoining);
  if(neighbors[0].seed!==567669753)continue;
  const {outline:r,roof}=surveys.find(o=>o.seed===neighbors[0].seed).profile.measured;
  const [{edge,top,end}]=adjoining;
  const [a,b]=outline.slice(edge,edge+2);
  assert.deepEqual(a,r[edge+1]);
  assert.deepEqual(b,r[edge]);
  assert(Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-end)<.00001);
  const low=Math.min(...wallProfile(roof.slopes,r[0],a,b,roof.groups).map(v=>v[1]));
  assert(top<=low && low-top<.011);
}
console.log(current.length,'profiles,',corners,'corners, lane and',joins.length,'shared walls OK');
