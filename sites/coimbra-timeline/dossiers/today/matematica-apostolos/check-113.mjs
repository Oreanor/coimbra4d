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
const ids=[2887,6694,5102,5173,5590,6901], near=[4445,6898,7064,5521,4115];
const seeds=new Set([...ids,...near].map(seed));
const houses=all.filter(h=>Math.hypot(h.at[0]+19,h.at[1]+73)<52);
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
for(const m of town.monuments.filter(m=>Math.hypot(m.at[0]+19,m.at[1]+73)<52)){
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
      const base=h.floor+s.levels[i], left=s.l/2+(o.rail?.[0]??o.u-o.half)-.07, right=s.l/2+(o.rail?.[1]??o.u+o.half)+.07;
      const depth=o.balcony?.59:.132;
      const box=new Box3(new Vector3(left,base+o.y0-.05,-.28),new Vector3(right,base+o.y1-.01,depth));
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
assert.deepEqual(rows(2887)[1].map(f=>f.length),[3,4,4]);
assert.equal(rows(2887)[1][0][0].entryLeaf,'tilting');
assert.ok(rows(2887)[1][0][1].y1-rows(2887)[1][0][1].y0>2.2);
assert.equal(rows(2887)[1][0][2].grille,'grid');
assert.deepEqual(rows(5102)[3].map(f=>f.length),[3,2,2]);
assert.deepEqual(rows(6901)[0].map(f=>f.length),[2,2,2,2]);
assert.deepEqual(rows(6901)[3].map(f=>f.length),[1,1,1,1]);
assert.equal(rows(5590)[0][3][0].balcony,'iron');
assert.equal(rows(5590)[0][3].filter(o=>o.rail).length,1);
assert.deepEqual(rows(6694)[0].map(f=>f.length),[2,1]);
assert.equal(rows(5173).slice(1).flat(2).length,0);
for(const no of ids) {
  const mesh=new MeshKit(), hash=createHash('sha256');
  buildHouse(mesh,house(no),2026,0,ground);
  if(no===5173)assert.ok([...mesh.parts.values()].some(p=>p.some((y,i)=>i%6===1 && Math.abs(y-102.91)<.025)));
  if(no===6901)assert.ok(mesh.parts.get('stoneOld').length>540);
  if(no===5102)assert.ok(mesh.parts.has('red'));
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
  assert.deepEqual(result.candidates,[]);
}
