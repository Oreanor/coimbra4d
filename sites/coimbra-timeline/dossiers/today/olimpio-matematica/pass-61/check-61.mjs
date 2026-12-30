// node --experimental-strip-types check-61.mjs   The 24 houses of ticket 61 through the real chain, without a rebuild of the snapshot.
import assert from 'node:assert/strict';
import { readCity, settled } from '../../../../../../scripts/town/bake.mjs';
import { joined } from '../../../../../../scripts/town/ends.mjs';
import { groundOf } from '../../../../../../scripts/town/ground.mjs';
import { setHouses, outlineSeed } from '../../../../../../scripts/town/plots.mjs';
import { todayOutlines } from '../../../../../../scripts/town/seen.mjs';
import { withCourts } from '../../../../../../scripts/town/courts.mjs';
import { withLidar } from '../../../../../../scripts/town/lidar.mjs';
import { cityIn } from '../../../../../../lib/town/city.ts';
import { MeshKit } from '../../../../../../lib/town/build.ts';
import { buildHouse } from '../../../../../../lib/town/houses.ts';
import { present } from '../../../../../../scripts/town/present.mjs';
import { checkOpeningJoins } from '../../../../review/check-opening-joins.mjs';
const ids=[4347,7153,3860,5882,6083,5295,5197,4605,4724,378,3103,3870,4445,7064,6779,5108,5919,6630,2520,5362,6958,4502,4959,4110];
const near=[2120,5102,5173,6694];
const ground=await groundOf('public/today/dem/14',1450), city=cityIn(readCity(),2026);
const town={...city,year:2026,streets:joined(city.streets,2026),monuments:city.monuments.map(m=>settled(m,ground))};
const plots=todayOutlines(), seed=no=>outlineSeed(plots[no].m), seeds=[...ids,...near].map(seed);
const all=setHouses(town,2026,ground,plots), houses=all.filter(h=>seeds.includes(h.seed)||h.seed===24233363); // the low neighbour of 4110 needs its measured roof too
present(withLidar(withCourts({...town,houses},ground),ground));
const house=no=>houses.find(h=>h.seed===seed(no));
const expect={4347:4,7153:3,3860:4,5882:2,6083:4,5295:4,5197:4,4605:4,4724:3,378:3,3103:3,3870:5,4445:3,7064:4,6779:4,5108:4,5919:4,6630:4,2520:3,5362:3};
for(const no of [...ids,...near]){
  const h=house(no); assert.ok(h,`${no}`);
  if(expect[no]){ assert.equal(h.floors,expect[no],`${no} floors`); assert.equal(h.front.from,2026,`${no}`); }
  for(const detail of [0,1,2]){ const kit=new MeshKit(); buildHouse(kit,h,2026,detail,ground);
    assert.ok(kit.parts.size); for(const a of kit.parts.values()) assert.ok(a.every(Number.isFinite),`${no}`);
    // A recessed top storey must really be built, not dropped by the outline check.
    if(!detail && h.front?.tiers){ const kit2=new MeshKit(); buildHouse(kit2,{...h,front:{...h.front,tiers:undefined}},2026,0,ground);
      assert.notDeepEqual([...kit.parts].map(([k,v])=>[k,v.length]),[...kit2.parts].map(([k,v])=>[k,v.length]),`${no} tiers`); } }
}
// The screen skips houses with tiers: only the street wall moves there, so probe them with the plain walls.
const plain=h=>h.front?.tiers?{...h,front:{...h.front,tiers:undefined}}:h;
const scene=all.map(h=>plain(houses.find(b=>b.seed===h.seed)??h));
const result=checkOpeningJoins(scene,seeds);
console.log('id checked skipped flagged');
for(const [i,r] of result.entries()) console.log([...ids,...near][i],r.checked,r.skipped,r.candidates.length?JSON.stringify(r.candidates).slice(0,300):0);
assert.ok(result.every(r=>!r.candidates.length),'no opening runs into a neighbour');
// Roofs of the recessed houses against the LiDAR points, tiers against plain walls. Needs tmp/omt.txt from survey.py.
import { existsSync, readFileSync } from 'node:fs';
import { Raycaster, Vector3, Mesh, MeshBasicMaterial, DoubleSide } from 'three';
if(existsSync('tmp/omt.txt')){
  const pts=readFileSync('tmp/omt.txt','utf8').trim().split('\n').map(l=>l.split(' ').map(Number));
  const inside=(x,z,r)=>{let k=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [a,b]=r[i],[c,d]=r[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)k=!k;}return k;};
  const mat=new MeshBasicMaterial({side:DoubleSide});
  for(const no of ids.filter(no=>house(no).front?.tiers)){
    const h=house(no), own=pts.filter(p=>inside(p[0],p[1],h.outline)), step=Math.ceil(own.length/250);
    const out=[plain(h),h].map(b=>{const kit=new MeshKit();buildHouse(kit,b,2026,1,ground);
      const ms=[...kit.finish().values()].map(g=>new Mesh(g,mat));
      const e=own.filter((_,i)=>i%step===0).map(([x,z,y])=>{const t=new Raycaster(new Vector3(x,200,z),new Vector3(0,-1,0)).intersectObjects(ms,false)[0];return t?Math.abs(t.point.y-y):9;}).sort((a,b)=>a-b);
      return [e[e.length>>1],e[Math.floor(e.length*.9)]].map(v=>v.toFixed(2)).join('/');});
    console.log(no,'LiDAR median/p90, flush wall',out[0],'with recess',out[1]);
  }
}
