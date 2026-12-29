import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {MeshKit} from '../../../../../src/world3d/landmarks/meshKit.ts';
import {buildHouse,openings} from '../../../../../lib/town/houses.ts';
import {Raycaster,Mesh,MeshBasicMaterial,DoubleSide,Vector3} from 'three';
const town=JSON.parse(gunzipSync(fs.readFileSync('public/today/town.json.gz'))).houses;
const by=id=>town.find(h=>h.seed===id);
const kitFor=houses=>{const k=new MeshKit();for(const h of houses)buildHouse(k,h,2026,0);return k;};

const read=file=>JSON.parse(fs.readFileSync(file));
const old=['sr','po'].flatMap(k=>read(new URL(k+'-before.json',import.meta.url)));
const now=old.map(h=>by(h.seed));
const nearby=town.filter(h=>h.outline&&!old.some(o=>o.seed===h.seed)&&old.some(o=>o.outline.some(([x,z])=>h.outline.some(([a,b])=>Math.hypot(a-x,b-z)<4))));
function reverse(houses,targets=nearby){
 const hits=new Set();
 const mat=new MeshBasicMaterial({side:DoubleSide});
 const collision=houses.flatMap(h=>Array.from(kitFor([h]).finish(),([name,g])=>{
 const mesh=new Mesh(g,mat);mesh.name=String(h.seed);return mesh;
 }));
 const ray=new Raycaster();
 for(const h of targets){
 const obstacles=collision.filter(m=>m.name!==String(h.seed));
 const rings=h.front?.profile?.parts?.map(p=>p.ring)??[h.outline];
 const index=rings.flatMap(r=>r.map((a,j)=>[a,r[(j+1)%r.length]]));
 const walls=openings(new MeshKit(),h,2026);

 for(const [j,w] of walls.entries()){
  const [a,b]=index[j];
  const along=new Vector3(b[0]-a[0],0,b[1]-a[1]).normalize(),normal=new Vector3(-along.z,0,along.x);
  const mid=new Vector3((a[0]+b[0])/2,h.floor,(a[1]+b[1])/2);
  for(const [k,row] of w.floors.entries()) for(const o of row){
   for(const du of [0,o.half+.06,-o.half-.06])for(const dy of [o.y0+.08,(o.y0+o.y1)/2,o.y1-.03]){
    const p=mid.clone().addScaledVector(along,o.u+du);p.y+=w.levels[k]+dy;
    ray.far=o.balcony?.85:.19;ray.set(p.addScaledVector(normal,-.025),normal);
    const m=ray.intersectObjects(obstacles,false)[0];
    if(m)hits.add([h.seed,j,k+1,o.u.toFixed(1),m.object.name].join('/'));
   }
  }
 }

 }
 return hits;
}
import {sheets} from '../corpo-luz/rise/check.mjs';
import assert from 'node:assert/strict';
const before=read(new URL('edges-before.json',import.meta.url));
const after=process.argv[2]?read(process.argv[2]):before.map(h=>by(h.seed));
const targets=read(new URL('ends.json',import.meta.url)).map(a=>by(a[3]));
const original=[...reverse(targets,before)];
const remaining=[...reverse(targets,after)];
console.log('before',original.length,'remaining',remaining);
const frames=[];

for(const [i,n,e,id,xy,dir,y,size] of read(new URL('ends.json',import.meta.url))){
 const a=before[i],b=after[i];
 const rows=h=>openings(new MeshKit(),h,2026)[e].floors.map(row=>row.length);
 console.log(n,e,rows(a),rows(b));
 assert.deepEqual({...b,adjoining:undefined},{...a,adjoining:undefined});
 frames.push([n+' · было',[a],xy,dir,y,size,.24],[n+' · после',[b],xy,dir,y,size,.24],[n+' · с соседом',[b,by(id),...(n===2639?[by(1793488419)]:[])],xy,[dir[1],-dir[0]],y,size,.88]);
}
for(let i=0;i<frames.length;i+=12)await sheets('../../sargento-romal-poco/ends-'+(1+i/12)+'.png',frames.slice(i,i+12),300);
// Iron balcony projects 0.55 m. The 0.85 m screening ray reaches the opposite wall at 0.756 m.
assert.deepEqual(remaining,['1375731365/0/2/7.6/1793488419']);
