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
const ids=[3925,5663,7331,7725], near=[1897,1996,7859,4580,5218];
const seeds=new Set([...ids,...near].map(seed));
const houses=all.filter(h=>Math.hypot(h.at[0]+231,h.at[1]-59)<48);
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
import { MONUMENTS } from '../../../../../lib/town/monuments/index.ts';
import { frameOf, groundFrom } from '../../../../../lib/town/build.ts';
import { openings } from '../../../../../lib/town/houses.ts';
import { createHash } from 'node:crypto';
import { Box3, Vector3, Triangle } from 'three';
const triangles=[];
function collect(kit,id,matrix) {
  for(const [material,g] of kit.finish()) {
    if(matrix)g.applyMatrix4(matrix);
    g.computeBoundingBox();
    triangles.push({material,id,box:g.boundingBox,points:g.getAttribute('position')});
  }
}
for(const m of town.monuments.filter(m=>Math.hypot(m.at[0]+231,m.at[1]-59)<48)){
  const kit=new MeshKit();
  MONUMENTS[m.kind](kit,m,groundFrom(m.at,m.turn,m.floor,ground),0,2026);
  collect(kit,m.id,frameOf(m.at,m.turn,m.floor));
}
for(const h of houses){
  const kit=new MeshKit();
  buildHouse(kit,h,2026,0,ground);
  collect(kit,h.seed);
}
let nTest=0, contacts=0;
const tri=new Triangle();
for(const no of ids) {
  const h=house(no);
  const corners=h.front?.profile?.parts?.flatMap(w=>w.ring.map((p,i)=>[p,w.ring[(i+1)%w.ring.length]])) ??
    h.outline.map((p,i)=>[p,h.outline[(i+1)%h.outline.length]]);
  for(const [k,s] of openings(new MeshKit(),h,2026,ground).entries()){
    const [[x,z],[a,b]]=corners[k];
    const ux=(a-x)/s.l,uz=(b-z)/s.l;
    for(const [i,row] of s.floors.entries())for(const o of row) {
      const base=h.floor+s.levels[i], left=s.l/2+(o.rail?.[0]??o.u-o.half)-(o.balcony?.38:.145), right=s.l/2+(o.rail?.[1]??o.u+o.half)+(o.balcony?.38:.145);
      const depth=o.balcony?.59:.132;
      const box=new Box3(new Vector3(left,base+o.y0-(o.balcony?.3:.05),-.28),new Vector3(right,base+o.y1+.09,depth));
      const world=new Box3().setFromPoints([left,right].flatMap(u=>[-.28,depth].flatMap(d=>[box.min.y,box.max.y].map(y=>
        new Vector3(x+ux*u-uz*d,y,z+uz*u+ux*d)))));
      nTest++;
      const hit=new Set();
      for(const {id,material,box:bounds,points} of triangles) {
        if((id===h.seed && !material.includes('tile')) || !world.intersectsBox(bounds))continue;
        for(let j=0;j<points.count;j+=3) {
          let vertex=j;
          for(const pt of [tri.a,tri.b,tri.c]) {
            pt.fromBufferAttribute(points,vertex++);
            const dx=pt.x-x,dz=pt.z-z;
            pt.set(ux*dx+uz*dz,pt.y,ux*dz-uz*dx);
          }
          if(box.intersectsTriangle(tri)){hit.add(id+'/'+material);break;}
        }
      }
      if(hit.size){contacts++;console.log('contact',no,k,i,+o.u.toFixed(2),[...hit]);}
    }
  }
}
console.log('Frames, plates and railings checked',nTest,'contacts',contacts);
assert.equal(contacts,0);

const rows=no=>openings(new MeshKit(),house(no),2026,ground).map(s=>s.floors);
for (const no of [3925,7331,7725]) {
  const h=house(no);
  assert.deepEqual(h.front.profile.measured.outline,h.outline);
  assert.equal(h.lidar,undefined);
}
assert.deepEqual(rows(3925)[0].map(row=>row.length),[5,3,3,3]);
assert.deepEqual(rows(3925)[3].map(row=>row.length),[1,3,3,3]);
assert.deepEqual(rows(3925)[4].map(row=>row.length),[2,2,2,2]);
const balcony=rows(3925)[0][1][0];
assert.ok(balcony.rail[1]-balcony.rail[0]>11 && balcony.rail[1]<5.9);
assert.equal(balcony.ironwork.pattern,'uprights');
assert.equal(rows(3925)[3][0][0].pane,'lattice');
assert.ok(rows(3925)[4][0].every(o=>o.y1-o.y0>2));
assert.deepEqual([7331,7725].map(no=>rows(no)[0].length),[2,3]);
for (const no of ids) {
  const mesh=new MeshKit(), hash=createHash('sha256');
  buildHouse(mesh,house(no),2026,0,ground);
  const tops=[...mesh.parts].filter(([key])=>key.startsWith('tile')).flatMap(([,a])=>a).filter((_,j)=>j%6===1);
  const high=Math.max(...tops);
  if(no===3925) {
    assert.ok(mesh.parts.get('iron').length>3000);
    for(const level of [51.67,51.72])assert.ok(tops.some(y=>Math.abs(y-level)<.01));
  }
  if(no===5663) {
    assert.ok(mesh.parts.get('gravel').some((y,i)=>i%6===1 && Math.abs(y-44.5)<.01));
    assert.ok(high>53.3);
  }
  if(no===7331)assert.ok(high>48.8 && high<49.1);
  if(no===7725)assert.ok(high>51 && high<51.65 && mesh.parts.has('glassRoof'));
  for (const [material,values] of mesh.parts) {
    hash.update(material);
    hash.update(Buffer.from(new Float64Array(values).buffer));
  }
  console.log(no,hash.digest('hex').slice(0,12));
}
const checks=checkOpeningJoins(all.map(h=>houses.find(b=>b.seed===h.seed)??h),[...seeds]);
console.log('3 levels. Screened, skipped and flagged by ID');
for(const [i,result] of checks.entries()){
  console.log([...ids,...near][i],result.checked,result.skipped,result.candidates.length);
  if([...ids,...near][i]===4580) {
    // At baseline both of these openings meet the unrelated house behind 4580.
    assert.ok(result.candidates.every(c=>c.edge===2 && c.floor===2 && c.neighbour===2144336017));
  } else assert.deepEqual(result.candidates,[]);
}
