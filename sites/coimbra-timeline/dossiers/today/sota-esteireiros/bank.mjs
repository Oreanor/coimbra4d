import {sheets,kitFor} from '../corpo-luz/rise/check.mjs';
import {MeshKit,frameOf} from '../../../../../lib/town/build.ts';
import {bermudesBank} from '../../../../../lib/town/monuments/riverFront.ts';
import {gunzipSync} from 'node:zlib';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const town=JSON.parse(gunzipSync(fs.readFileSync('public/today/town.json.gz')));
const bank=town.monuments.find(m=>m.id==='banco-de-portugal');
const near=town.houses.filter(h=>Math.abs(h.at[0]+353)<38 && Math.abs(h.at[1]-166)<32);
function make(year,it=bank,detail=0) {
 const k=new MeshKit();bermudesBank(k,it,()=>0,detail,year);
 return k;
}
const old=make(1934);
assert.deepEqual(old.parts,make(2026,{...bank,id:'another-range'}).parts);
const local=frameOf(bank.at,bank.turn,bank.floor);
for (const detail of [0,1,2]) {
 const mesh=make(2026,bank,detail);
 for (const a of mesh.parts.values()) assert.ok(a.every(Number.isFinite));
 for (const [material,y] of [['tile',34.4],['white',35.12],['gravel',28.7]]) {
   const a=mesh.parts.get(material);
   const high=Math.max(...a.filter((_,i)=>i%6===1))+bank.floor;
   console.log(detail,material,high);
   assert.ok(Math.abs(high-y)<.02);
 }
}
const meshes=([year,show])=>[
 ...Array.from(make(year).finish(),([m,g])=>[m,g.applyMatrix4(local)]),
 ...(show?kitFor(near).finish():[])
];
import {Raycaster,Mesh,MeshBasicMaterial,DoubleSide,Vector3} from 'three';
if (process.argv[2]) {
 const points=fs.readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/).map(s=>s.split(' ').map(Number)).filter(([x,z])=>{
  const p=new Vector3(x,0,z).applyMatrix4(local.clone().invert());
  return Math.abs(p.x)<7.3 && p.z<-.2 && p.z>-26.8;
 });
 const material=new MeshBasicMaterial({side:DoubleSide});
 const ray=new Raycaster(),down=new Vector3(0,-1,0);
 const compare=year=>{
  const scene=meshes([year,false]).map(([,g])=>new Mesh(g,material));
  const diff=[];
  for(const [x,z,h] of points){
   ray.set(new Vector3(x,62,z),down);
   const hit=ray.intersectObjects(scene,false)[0];
   if(hit)diff.push(Math.abs(h-hit.point.y));
  }
  diff.sort((a,b)=>a-b);
  console.log(year,diff.length,diff[Math.floor(diff.length/2)],diff.filter(e=>e>1).length);
  return diff[Math.floor(diff.length/2)];
 };
 assert.ok(compare(2026)<compare(1934));
}
await sheets('../../sota-esteireiros/bank.png',[
 ['605 · исходная схема',[1934],[-355,169],[.22,1],33,39,1.14],
 ['605 · 2026',[2026],[-355,169],[.22,1],33,39,1.14],
 ['605 · с соседями',[2026,true],[-355,169],[0,1],33,49,1.56],
 ['От площади',[2026,true],[-349,179],[.53,.85],31,24,.21],
 ['Боковой фасад',[2026,true],[-357,170],[-.83,.56],31,34,.24],
 ['Низкая часть на Sota',[2026,true],[-362,160],[-.58,-.91],31,25,.59],
 ['Внутренний фонарь',[2026],[-355,170],[-.86,.52],35,21,.78],
 ['Купол',[2026],[-350,179],[.44,.85],36,15,.39],
 ['Оба боковых ската',[2026],[-355,169],[.5,-.87],34,31,1.29]
],320,meshes);
