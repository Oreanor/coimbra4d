import {by,sheets,kitFor} from '../corpo-luz/rise/check.mjs';
import {Raycaster,Mesh,MeshBasicMaterial,DoubleSide,Vector3} from 'three';
import fs from 'node:fs';
import {inside} from '../../../../../scripts/town/outlines.mjs';
const a=by(1421118503),b=by(1333336168),c=by(998603892);
const frames=[];
for(const [n,h,j,ids] of [[692,a,3,[517923612]],[692,a,7,[517923612]],[1868,b,2,[894884318]],[1868,b,4,[1441134015]],[7197,c,2,[1052658722]]]){
 const [x,z]=h.outline[j],[u,v]=h.outline[(j+1)%h.outline.length];
 const pt=[(x+u)/2,(z+v)/2],l=Math.hypot(u-x,v-z),dir=[(z-v)/l,(u-x)/l],y=h.floor+1.9*h.floors,span=Math.max(16,l+8);
 const title=n+' · ребро '+j;
 frames.push([title,[h],pt,dir,y,span,.16],[title+' · стык',[h,...ids.map(by)],pt,[dir[1],-dir[0]],y,span,.61],[title+' · план',[h,...ids.map(by)],pt,dir,y,span,1.48]);
}
await sheets('../../sargento-romal-poco/pending.png',frames,300);
if (process.argv[2]) {
 const data=fs.readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/).map(s=>s.split(' ').map(Number));
 const material=new MeshBasicMaterial({side:DoubleSide});
 const ray=new Raycaster(),down=new Vector3(0,-1,0);
 const old=JSON.parse(fs.readFileSync(new URL('po-before.json',import.meta.url)));
 for(const i of [1441134015,150554728,185541192,894884318]){
  const h=by(i),samples=data.filter(([x,z])=>inside(h.outline,x,z));
  for (const o of [old.find(b=>b.seed===i),h]){
   const meshes=Array.from(kitFor([o]).finish(),([m,g])=>new Mesh(g,material)),d=[];
   for(const [x,z,y] of samples){
    ray.set(new Vector3(x,60,z),down);
    const hit=ray.intersectObjects(meshes,false)[0];
    if(hit)d.push(Math.abs(hit.point.y-y));
   }
   d.sort((a,b)=>a-b);
   console.log(i,d.length,d[Math.floor(d.length/2)],d.filter(a=>a>1).length);
  }
 }
}
