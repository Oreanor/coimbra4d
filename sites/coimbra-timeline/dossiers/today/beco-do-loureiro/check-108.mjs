import assert from 'node:assert/strict';
import { readCity, settled } from '../../../../../scripts/town/bake.mjs';
import { joined } from '../../../../../scripts/town/ends.mjs';
import { groundOf } from '../../../../../scripts/town/ground.mjs';
import { setHouses, outlineSeed } from '../../../../../scripts/town/plots.mjs';
import { todayOutlines } from '../../../../../scripts/town/seen.mjs';
import { withCourts } from '../../../../../scripts/town/courts.mjs';
import { withLidar } from '../../../../../scripts/town/lidar.mjs';
import { cityIn } from '../../../../../lib/town/city.ts';
import { MeshKit } from '../../../../../lib/town/build.ts';
import { buildHouse } from '../../../../../lib/town/houses.ts';
import { present } from '../../../../../scripts/town/present.mjs';
import { checkOpeningJoins } from '../../../review/check-opening-joins.mjs';

const ground=await groundOf('public/today/dem/14',1450);
const city=cityIn(readCity(),2026);
const town={...city,year:2026,streets:joined(city.streets,2026),monuments:city.monuments.map(m=>settled(m,ground))};
const plots=todayOutlines(), seed=no=>outlineSeed(plots[no].m);
const all=setHouses(town,2026,ground,plots);
const ids=[3114,5023,5860,7884,8412], near=[2120,5180,3666,6500,7265,7581,4738];
const seeds=new Set([...ids,...near].map(seed));
const houses=all.filter(h=>seeds.has(h.seed)||Math.hypot(h.at[0]+67,h.at[1]+85)<53);
const local=withLidar(withCourts({...town,houses},ground),ground);
present(local);
const house=no=>houses.find(h=>h.seed===seed(no));
for (const no of [...ids,...near]) {
  const h=house(no);
  assert.ok(h,no);
  for (const detail of [0,1,2]) {
    const kit=new MeshKit();
    buildHouse(kit,h,2026,detail,ground);
    assert.ok(kit.parts.size,no);
    for(const a of kit.parts.values()) assert.ok(a.every(Number.isFinite),no);
  }
}
import { waysOf,endsAmiss } from '../../../../../scripts/town/wayChecks.mjs';
const {gaps,stubs}=endsAmiss(waysOf(town.streets,2026));
assert.ok(![...gaps,...stubs].some(j=>j.id==='beco-do-loureiro'));
for(const id of ids)assert.deepEqual(house(id).outline,house(id).front.profile.measured.outline);
assert.deepEqual(house(7265).at,[-68.7,-67.05]);
assert.deepEqual(house(7581).at,[-62.8,-67.75]);
assert.deepEqual(house(5860).outline.slice(-1)[0],house(8412).outline[2]);
assert.deepEqual(house(5023).outline.slice(1,3),[house(8412).outline[0],house(8412).outline[3]]);
assert.equal(house(3114).floors,2);
assert.equal(house(8412).front.ground,'dd');
const h=house(5860), kit=new MeshKit();
buildHouse(kit,h,2026,0,ground);
const levels=new Set();
for(const [material,a] of kit.parts){
  for(let j=0;j<a.length;j+=6){
    const [x,y,z]=a.slice(j,j+3);
    if(material==='iron'&&x<-72&&z<-81.2&&z>-83.45) levels.add(Math.round((y-91)/2.5));
  }
}
assert.ok(levels.size>=3);
assert.ok(kit.parts.get('yellow')?.length);
for(const c of h.front.profile.measured.roof.caps) {
  const lip=kit.parts.get('stone')??[];
  assert.ok(lip.some((y,k)=>k%6===1&&Math.abs(y-c.plane[2])<.015),'stack at '+c.plane[2]);
}
const checks=checkOpeningJoins(all.map(h=>houses.find(b=>b.seed===h.seed)??h),[...seeds]);
console.log('3 levels. Screened, skipped and flagged by ID');
for(const [i,result] of checks.entries()){
  console.log([...ids,...near][i],result.checked,result.skipped,result.candidates.length);
  assert.deepEqual(result.candidates,[]);
}

