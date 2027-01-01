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
import { wallProfile } from '../../../../../lib/town/roofPlanes.ts';
import { present } from '../../../../../scripts/town/present.mjs';
import { checkOpeningJoins } from '../../../review/check-opening-joins.mjs';

// Ticket 65. All 23 houses of Couraça dos Apóstolos in 2026.
const ids=[2856,2953,3063,3065,3406,3885,4174,4185,4700,4838,5219,5253,5560,5802,5845,5866,5928,6030,6148,7091,7438,7966,8321];
const ground=await groundOf('public/today/dem/14',1450);
const city=cityIn(readCity(),2026);
const town={...city,year:2026,streets:joined(city.streets,2026),monuments:city.monuments.map(m=>settled(m,ground))};
const plots=todayOutlines(), seed=no=>outlineSeed(plots[no].m);
const all=setHouses(town,2026,ground,plots), seeds=new Set(ids.map(seed));
const houses=all.filter(h=>seeds.has(h.seed));
present(withLidar(withCourts({...town,houses},ground),ground));
const house=no=>houses.find(h=>h.seed===seed(no));
const sizes={};
for (const no of ids) {
  const h=house(no);
  assert.ok(h?.front?.profile,`${no} has its measured front`);
  sizes[no]=[0,1,2].map(detail=>{
    const kit=new MeshKit();
    buildHouse(kit,h,2026,detail,ground);
    let n=0;
    for (const a of kit.parts.values()) { assert.ok(a.every(Number.isFinite),no); n+=a.length; }
    assert.ok(n,no);
    return n;
  });
  // The added detail belongs to 2026 and to these fronts alone.
  assert.ok(sizes[no][0]>=sizes[no][2],no);
}
assert.deepEqual(ids.map(no=>house(no).floors),[3,3,5,3,3,2,4,3,5,4,3,5,5,5,4,4,4,5,5,3,2,1,2]);
assert.equal(house(2953).front.sides[7].ground,'--d');
// Behind, the eaves lie lower than on the street (LiDAR). No window may stand higher than the roof over it.
for (const no of ids) {
  const h=house(no), {outline:ring,roof}=h.front.profile.measured ?? {};
  for (const [edge,drop] of Object.entries(h.front.eavesDrop ?? {})) {
    const a=ring[edge], b=ring[(+edge+1)%ring.length], l=Math.hypot(b[0]-a[0],b[1]-a[1]), ux=(b[0]-a[0])/l, uz=(b[1]-a[1])/l;
    const line=wallProfile(roof.slopes,ring[0],a,b,roof.groups), low=Math.min(...line.map(v=>v[1])), kit=new MeshKit();
    assert.ok(Math.abs(h.front.profile.eaves-low-drop)<.05,`${no}: the drop is that of the survey`);
    buildHouse(kit,h,2026,0,ground);
    for (const [m,g] of kit.finish()) if (/^glass/.test(m)) {
      const p=g.getAttribute('position');
      for (let i=0;i<p.count;i++) {
        const x=p.getX(i)-a[0], z=p.getZ(i)-a[1], t=x*ux+z*uz, out=z*ux-x*uz;
        if (t>-.1 && t<l+.1 && Math.abs(out)<.4) assert.ok(p.getY(i)<low+.02,`${no}: a window behind reaches over the roof`);
      }
    }
  }
}
assert.ok(house(4174).front.profile.measured.roof.caps.some(c=>c.chimney));
const checks=checkOpeningJoins(all.map(h=>houses.find(b=>b.seed===h.seed)??h),ids.map(seed));
console.log('ID, checked, skipped, flagged');
let bad=0;
for (const [i,r] of checks.entries()) { console.log(ids[i],r.checked,r.skipped,r.candidates.length); if (r.candidates.length) { bad++; console.log(JSON.stringify(r.candidates).slice(0,500)); } }
assert.equal(bad,0);
