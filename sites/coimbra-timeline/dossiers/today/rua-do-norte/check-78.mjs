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
const ids=[3137,997,1090,5840,5019,5049,5659,1972,5182,4612,7786,397], near=[3443,5228,5825,5505,7900];
const seeds=new Set([...ids,...near].map(seed));
const houses=all.filter(h=>Math.hypot(h.at[0]+61,h.at[1]-76)<92);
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
for(const m of town.monuments.filter(m=>['forum-platform','letters','casa-dos-melos-east','casa-dos-melos','casa-dos-melos-labs','alcacova-towers','se-velha-cloister','se-velha-sacristy-end','se-velha-bell-tower-foot','bishops-palace-1945'].includes(m.id))){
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
  const r=h.outline, lines=no===397 ? (()=>{
    const [a,b,c,d]=r, span=Math.hypot(c[0]-b[0],c[1]-b[1]);
    const cuts=[0,10.2,23.7,34.8,46,57.4,66.1,span], mix=(p,q,t)=>p.map((x,i)=>x+t*(q[i]-x)/span);
    return cuts.slice(1).map((v,i)=>[mix(a,d,cuts[i]),mix(b,c,cuts[i]),mix(b,c,v),mix(a,d,v)]);
  })() : h.front?.profile?.parts?.map(w=>w.ring)??[r];
  const corners=lines.flatMap(ring=>ring.map((p,i)=>[p,ring[(i+1)%ring.length]]));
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
assert.deepEqual(rows(3137)[0][0].map(o=>o.pane),['door','door','casement']);
assert.equal(rows(3137)[0][2][0].balcony,'iron');
assert.equal(rows(1090)[0][2].filter(o=>o.balcony==='iron').length,3);
assert.equal(rows(5840)[0][0][0].half,1.22);
assert.deepEqual(rows(5840)[0][3].map(o=>o.rise),[.13,.13,.13]);
assert.deepEqual(rows(5019)[0].map(f=>f.length),[5,4,4]);
assert.equal(rows(5049)[3][0][0].pane,'door');
assert.equal(rows(5049)[0][1].filter(o=>o.balcony).length,0);
assert.deepEqual(rows(5659)[0][1].map(o=>o.balcony),['iron','iron','iron']);
for(const no of [1972,5182,7786])assert.ok(rows(no)[0][0].some(o=>o.pane==='door'));
assert.equal(rows(397)[26].flat().length,0);
for(const m of town.monuments.filter(m=>m.id.startsWith('casa-dos-melos'))) {

for (const detail of [0,1,2]) {
  const mesh=new MeshKit(),hash=createHash('sha256');
  MONUMENTS[m.kind](mesh,m,groundFrom(m.at,m.turn,m.floor,ground),detail,2026);
  for (const [material,values] of mesh.parts) {
    assert.ok(values.every(Number.isFinite));
    hash.update(material);
    hash.update(Buffer.from(new Float64Array(values).buffer));
  }
  const vertices=material=>mesh.parts.get(material).filter((_,i)=>!(i%6)).map((x,i)=>[x,...mesh.parts.get(material).slice(i*6+1,i*6+3)]);

  const tile=vertices('tile'),glass=vertices('glass');
  if(m.id==='casa-dos-melos-labs'){
    const ridges=new Set(tile.filter(([x,y,z])=>Math.abs(y+m.floor-91.2)<.01||Math.abs(y+m.floor-92)<.01).map(v=>v[0].toFixed(2)));
    assert.equal(ridges.size,12);
  }
  if(m.id==='casa-dos-melos-east' && detail===0){
    assert.ok(tile.some(([x,y,z])=>Math.abs(y+m.floor-99.96)<.01 && z<-24));
    const top=glass.filter(([x,y,z])=>Math.abs(z+.72)<.01 && Math.abs(y+m.floor-92.48)<.01);
    const mid=glass.filter(([x,y,z])=>Math.abs(z+.72)<.01 && Math.abs(y+m.floor-88.45)<.01);
    assert.equal(new Set(top.map(v=>v[0])).size,10);
    assert.equal(new Set(mid.map(v=>v[0])).size,12);
  }
  if(m.id==='casa-dos-melos' && detail===0){
    const top=glass.filter(([x,y,z])=>Math.abs(z+.85)<.01 && Math.abs(y+m.floor-88.62)<.01);
    assert.equal(new Set(top.map(v=>v[0])).size,14);
  }
  console.log(m.id,detail,hash.digest('hex').slice(0,12));
}}
for(const no of ids) {
  const mesh=new MeshKit(), hash=createHash('sha256');
  buildHouse(mesh,house(no),2026,0,ground);
  if(no===1090){
    const p=mesh.parts.get('concrete');
    for(const [height,count] of [[92.68,12],[92.57,4]]){
      let n=0;
      for(let i=0;i<p.length;i+=18)if([1,7,13].every(j=>Math.abs(p[i+j]-height)<.001))n++;
      assert.equal(n,count);
    }
  }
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
