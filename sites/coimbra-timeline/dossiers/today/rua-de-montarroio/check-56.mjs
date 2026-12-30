import assert from 'node:assert/strict';
import { readCity, settled } from '../../../../../scripts/town/bake.mjs';
import { joined } from '../../../../../scripts/town/ends.mjs';
import { groundOf } from '../../../../../scripts/town/ground.mjs';
import { setHouses, outlineSeed } from '../../../../../scripts/town/plots.mjs';
import { todayOutlines } from '../../../../../scripts/town/seen.mjs';
import { withCourts } from '../../../../../scripts/town/courts.mjs';
import { withLidar } from '../../../../../scripts/town/lidar.mjs';
import { cityIn } from '../../../../../lib/town/city.ts';
import { MeshKit, groundFrom } from '../../../../../lib/town/build.ts';
import { buildHouse } from '../../../../../lib/town/houses.ts';
import { plainRange } from '../../../../../lib/town/monuments/sofia.ts';
import { checkOpeningJoins } from '../../../review/check-opening-joins.mjs';

const ground=await groundOf('public/today/dem/14',1450);
const city=cityIn(readCity(),2026);
const town={...city,year:2026,streets:joined(city.streets,2026),monuments:city.monuments.map(m=>settled(m,ground))};
const plots=todayOutlines(), seed=no=>outlineSeed(plots[no].m);
const all=setHouses(town,2026,ground,plots);
const ids=[411,1623,3019,3265,3422,3505,3508,3637,3796,3882,3884,3949,4100,4466,4477,4674,5005,
  5179,5950,6563,7023,7311,7387,7451,7631,7715,7923,8442,8445];
const seeds=new Set([...ids,7708,7530,7572,2909,3570,2214,5395].map(seed));
const houses=all.filter(h=>seeds.has(h.seed));
withLidar(withCourts({...town,houses},ground),ground);
const house=no=>houses.find(h=>h.seed===seed(no));
assert.equal(all.some(h=>h.seed===seed(901)),false);
for (const no of ids) {
  const h=house(no);
  assert.ok(h,no);
  for (const detail of [0,1,2]) {
    const kit=new MeshKit();
    buildHouse(kit,h,2026,detail,ground);
    for(const a of kit.parts.values()) assert.ok(a.every(Number.isFinite),no);
    if(detail===0 && (no===4466 || no===3637)){
      for(const [key,a] of kit.parts) if(/^glass/i.test(key)) for(let j=0;j<a.length;j+=6){
        const [x,y,z]=a.slice(j,j+3);
        assert.ok(!(x>.6 && x<7.4 && z>-334.1 && z<-333 && y>46 && y<=51.14),no+' over 8445');
      }
    }
  }
}
assert.deepEqual(house(4466).outline[3],house(3637).outline[2]);
assert.deepEqual(house(4466).outline[0],house(3637).outline[1]);
for (const [no,n] of [[3637,4],[4466,2]]) {
  const measured=house(no).front.profile.measured;
  assert.deepEqual(measured.outline,house(no).outline);
  assert.equal(measured.roof.caps.filter(c=>c.dormer).length,n);
}
const checks=checkOpeningJoins(houses,ids.map(seed));
assert.deepEqual(checks.flatMap(c=>c.candidates),[]);
const it=town.monuments.find(m=>m.id==='enfermaria-de-santa-cruz');
const land=groundFrom(it.at,it.turn,it.floor,ground);
for(const detail of [0,1,2]){
  const draw=(m,year)=>{const kit=new MeshKit();plainRange(kit,m,land,detail,year);return kit.parts};
  assert.deepEqual(draw(it,1873),draw({...it,id:'other'},2026));
  const parts=draw(it,2026), domes=new Set(), tile=parts.get('tile');
  let stack=false,ridge=false;
  for(const [key,a] of parts){
    assert.ok(a.every(Number.isFinite));
    for(let i=0;i<a.length;i+=6){
      const [x,y,z]=a.slice(i,i+3);
      if(key==='white' && y>15.97 && y<16) domes.add(x.toFixed(1));
      if(Math.abs(x-30.37)<.6 && Math.abs(z+18.02)<.6 && Math.abs(y-22.08)<.01) stack=true;
      if(a===tile && Math.abs(z+15)<.01 && Math.abs(y-22.07)<.01) ridge=true;
    }
  }
  assert.equal(domes.size,5);
  assert.ok(stack && ridge);
}
console.log('29 houses and one wing, 3 levels of detail, openings screened:',checks.reduce((n,c)=>n+c.checked,0));
