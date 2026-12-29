import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {MeshKit} from '../../../../../src/world3d/landmarks/meshKit.ts';
import {buildHouse,openings} from '../../../../../lib/town/houses.ts';
import {Raycaster,Mesh,MeshBasicMaterial,DoubleSide,Vector3} from 'three';
const town=JSON.parse(gunzipSync(fs.readFileSync('public/today/town.json.gz'))).houses;
const by=id=>town.find(h=>h.seed===id);
const kitFor=houses=>{const k=new MeshKit();for(const h of houses)buildHouse(k,h,2026,0);return k;};

import {groundOf} from '../../../../../scripts/town/ground.mjs';
import {withVolumes} from '../../../../../scripts/town/volumes.mjs';
import {present} from '../../../../../scripts/town/present.mjs';
import {isAdro14} from '../../../../../lib/town/besideCasaMedieval.ts';
import assert from 'node:assert/strict';
import {sheets} from '../corpo-luz/rise/check.mjs';
const a=by(1421118503),b=by(1333336168),c=by(998603892);
const rows=[[692,a,3,517923612],[692,a,7,517923612],[1868,b,2,894884318],[1868,b,4,1441134015],[7197,c,2,1052658722]];
withVolumes({year:2026,houses:[a,b,c]},await groundOf('public/today/dem/14',450),true,new Map());
assert.ok(b.lidar?.compound && isAdro14(c,2026));
const base=[a,b,c].map(h=>{let k=structuredClone(h);delete k.adjoining;return k});
const latest=structuredClone(base);
present({year:2026,houses:[...latest,...structuredClone(town.filter(h=>![a,b,c].includes(h)))],streets:[]});
function check(h,e,other){
 const meshes=Array.from(kitFor([other]).finish(),([name,g])=>new Mesh(g,new MeshBasicMaterial({side:DoubleSide})));
 const [x,z]=h.outline[e],[u,v]=h.outline[(e+1)%h.outline.length],l=Math.hypot(u-x,v-z);
 const w=openings(new MeshKit(),h,2026)[e],ray=new Raycaster(),down=new Vector3(0,-1,0);
 const max=(p,d)=>{
 ray.set(new Vector3(x+((u-x)*p-(v-z)*d)/l,80,z+((v-z)*p+(u-x)*d)/l),down);
 return ray.intersectObjects(meshes,false)[0]?.point.y??0;
 };
 const samples=[];
 for(let p=0;p<l;p+=.1)samples.push(Math.max(...[.035,.13,.25,.55].map(d=>max(p,d))));
 const gaps=[];
 for(const [i,row] of w.floors.entries())for(const o of row){
 const bottom=h.floor+w.levels[i]+o.y0;
 let high=0;
 for(let p=o.u-o.half-.09;p<=o.u+o.half+.09;p+=.05)for(const d of o.balcony?[.035,.13,.25,.55]:[.035,.13])high=Math.max(high,max(p+l/2,d));
 gaps.push([i+1,o.u.toFixed(1),bottom.toFixed(2),high.toFixed(2),o.own??false]);
 }
 console.log(h.seed,e,Math.max(...samples).toFixed(2),gaps.length);
 return gaps.filter(g=>+g[2]<+g[3]+.09).length;
}

const frames=[];
for(const [n,h,e,id] of rows){
 const k=[a,b,c].indexOf(h),old=base[k],now=latest[k],other=by(id);
 const holes=o=>openings(new MeshKit(),o,2026);
 assert.deepEqual(holes(old)[0],holes(now)[0]);
 assert.deepEqual(openings(new MeshKit(),old,1934),openings(new MeshKit(),now,1934));
 assert.equal(check(old,e,other),n===692?7:n===7197?3:0);
 assert.equal(check(now,e,other),0);
 const [x,z]=h.outline[e],[u,v]=h.outline[(e+1)%h.outline.length];
 const pt=[(x+u)/2,(z+v)/2],l=Math.hypot(u-x,v-z),dir=[(z-v)/l,(u-x)/l],y=h.floor+1.54*(n===7197?4:h.floors),span=Math.max(n===692?21:18,l+9);
 const title=n+' · '+e;
 frames.push([title+' · локальная версия',[old],pt,dir,y,span,.13],[title+' · итог',[now],pt,dir,y,span,.13],[title+' · с соседом',[now,other],pt,[dir[1],-dir[0]],y+2,span*1.65,1.05]);
 if(n===7197 && holes(now)[e].floors.flat().length){
 const ray=new Raycaster(),norm=new Vector3(dir[0],0,dir[1]),mat=new MeshBasicMaterial({side:DoubleSide});
 const targets=Array.from(kitFor([other]).finish(),([name,g])=>new Mesh(g,mat));
 let min=Infinity,checked=0,deep=-Infinity;
 for(const [,g] of kitFor([now]).finish()){
 const p=g.getAttribute('position');
 for(let i=0;i<p.count;i++){
 const a=new Vector3().fromBufferAttribute(p,i),d=(a.x-x)*dir[0]+(a.z-z)*dir[1],s=(a.x-x)*dir[1]-(a.z-z)*dir[0];
 if(s<.6||s>2.65||d<-.4||a.y>30.16||a.y<19.49)continue;
 ray.set(a.clone().addScaledVector(norm,-d-.02),norm);
 const hit=ray.intersectObjects(targets,false)[0];
 if(hit){checked++;deep=Math.max(deep,d);min=Math.min(min,hit.distance-.02-d)}
 }}
 assert.ok(checked>0 && min>.15);
 console.log('7197 clearance',checked,min,deep);
 }
}
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(latest));
await sheets('../../sargento-romal-poco/verified.png',frames,300);
