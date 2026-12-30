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
const ids=[4256,6478,7332,8359,8390], near=[2420,3653,4441,5356,6824,6023,4947,7242];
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
import { fitted } from '../../../../../scripts/town/widths.mjs';
import { roomOf,courseOf } from '../../../../../lib/town/paving.ts';
const privateId='rua-particular-a-travessa-de-montarroio';
const lane=fitted(town.streets.filter(s=>s.id===privateId),all,2026)[0];
assert.equal(lane.width,3.2);
assert.ok(roomOf(lane)(courseOf(lane).length-3).share*lane.width>8);
for (const [no,lights,caps] of [[4256,4,2],[8390,1,0],[6478,2,1]]) {
  const measured=house(no).front.profile.measured;
  assert.deepEqual(measured.outline,house(no).outline);
  assert.equal(measured.roof.panels.length,lights);
  assert.equal(measured.roof.caps?.length??0,caps);
}
assert.equal(house(8390).front.profile.measured.roof.finish,'gravel');
const checks=checkOpeningJoins(all.map(h=>houses.find(b=>b.seed===h.seed)??h),[...seeds]);
console.log('3 levels. Screened, skipped and flagged by ID');
for(const [i,result] of checks.entries()){
  console.log([...ids,...near][i],result.checked,result.skipped,result.candidates.length);
  assert.deepEqual(result.candidates,[]);
}
