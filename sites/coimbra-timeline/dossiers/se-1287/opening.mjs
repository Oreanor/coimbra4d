import '../../../../scripts/town/turn.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {MONUMENTS}=await import('../../../../lib/town/monuments/index.ts');
const {MeshKit}=await import('../../../../lib/town/build.ts');
const {Mesh,MeshBasicMaterial,DoubleSide,Vector3,Raycaster}=await import('three');
const all=JSON.parse(readFileSync('data/monuments.json'));
const parts=all.filter(m=>['se-velha','se-velha-cloister'].includes(m.id));
const church=parts.find(m=>m.id==='se-velha');
const a=church.turn*Math.PI/180;
const at=(x,y,z)=>new Vector3(church.at[0]-x*Math.cos(a)+z*Math.sin(a),church.floor+y,church.at[1]-x*Math.sin(a)-z*Math.cos(a));
for(const year of [1395,1500,1570,1660,1777,1873,1934,1960,2026]){
 for(const detail of [0,1]){
  const meshes=[];
  for(const m of parts){
   const kit=new MeshKit();
   MONUMENTS[m.kind](kit,m,()=>-2,detail,year);
   for(const g of kit.finish().values()){
    const mesh=new Mesh(g,new MeshBasicMaterial({side:DoubleSide}));
    mesh.rotation.y=Math.PI-m.turn*Math.PI/180;
    mesh.position.set(m.at[0],m.floor,m.at[1]);
    mesh.updateMatrixWorld();
    meshes.push(mesh);
   }
  }
  const z=year<1939?-17.6:-30.8;
  const hit=(p,q)=>new Raycaster(p,q.clone().sub(p).normalize(),0,p.distanceTo(q)).intersectObjects(meshes,false)[0];
  const id=year+' L'+detail;
  for(const dz of [-.85,0,.85]){
   for(const y of [4.1,5.5,6.15])assert.ok(!hit(at(13.9,y,z+dz),at(17.2,y,z+dz)),id+' blocked entrance '+dz+' '+y);
   for(let i=0;i<35;i++){
    const x=(year<1939?14.6:13.5)+i*.065;
    const floor=hit(at(x,4.2,z+dz),at(x,3.7,z+dz));
    assert.ok(floor&&Math.abs(floor.point.y-67.72)<.01,id+' floor '+x+' '+dz);
   }
  }
  const x=year<1939?16.45:15.8;
  // Before 1939 the cut lies beside the end wall of the gallery.
  // Expect that wall, beyond the old lining at z + 1.30, to survive.
  const side=hit(at(x,5.4,z-1.6),at(x,5.4,z+1.6));
  if(year<1939)assert.ok(side&&Math.abs(side.distance-3.037)<.01,id+' end wall');
  else assert.ok(!side,id+' wall across walk');
  assert.ok(!hit(at(x,5.4,z),at(x,6.8,z)),id+' ceiling across walk');
  console.log(id,'ok');
 }
}

