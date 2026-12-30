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
const ids=[2120,3720,4738,5180], near=[3103,3114,4347,7153,4623,5238,5240,5399,5533,6480];
const seeds=new Set([...ids,...near].map(seed));
const houses=all.filter(h=>seeds.has(h.seed));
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
const incas=house(2120), f=incas.front;
assert.equal(incas.floors,3);
assert.deepEqual(f.rows,['wjw','ss']);
assert.equal(f.ground,'Avdh');
assert.equal(house(5180).front.ground,'w-dd');
assert.equal(house(4738).front.rows[0][0],'w');
for (const no of [3720,4738,5180]) assert.equal(house(no).front.profile.measured.roof.panels.length,2);
for (const no of [2120,3720]) assert.ok(house(no).front.profile.measured.roof.caps.some(c=>c.chimney));
for (const detail of [0,1]) {
  const kit=new MeshKit();
  buildHouse(kit,incas,2026,detail,ground);
  const bars=kit.parts.get('iron')??[];
  const ys=[];
  for(let i=0;i<bars.length;i+=6) if(bars[i+1]>100.12 && bars[i]<-54 && bars[i+2]<-99) ys.push(bars[i+1]);
  assert.ok(ys.length>50 && Math.max(...ys)-Math.min(...ys)>.8,'dormer guard');
}
const checks=checkOpeningJoins(all.map(h=>houses.find(b=>b.seed===h.seed)??h),[...seeds]);
console.log('3 levels. Screened, skipped and flagged by ID');
for(const [i,result] of checks.entries()){
  console.log([...ids,...near][i],result.checked,result.skipped,result.candidates.length);
  assert.deepEqual(result.candidates,[]);
}
