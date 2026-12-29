import {by,kitFor,sheets} from '../corpo-luz/rise/check.mjs';
import {MeshKit} from '../../../../../src/world3d/landmarks/meshKit.ts';
import {openings} from '../../../../../lib/town/houses.ts';
import {Mesh,MeshBasicMaterial,DoubleSide,Raycaster,Vector3} from 'three';
import assert from 'node:assert/strict';
const h=by(998603892),other=by(1052658722);
const walls=openings(new MeshKit(),h,2026);
const [[x,z],[u,v]]=h.outline.slice(2),l=Math.hypot(u-x,v-z);
const n=new Vector3((z-v)/l,0,(u-x)/l);
const mesh=Array.from(kitFor([other]).finish(),([name,g])=>new Mesh(g,new MeshBasicMaterial({side:DoubleSide})));
const ray=new Raycaster(),mid=[(x+u)/2,(z+v)/2];
function clearance(s,y){
 ray.set(new Vector3(mid[0]+s*n.z,h.floor+y,mid[1]-s*n.x),n);
 return ray.intersectObjects(mesh,false)[0]?.distance??Infinity;
}
// Original procedural windows on edge 2, prior to suppressing the inaccessible rear stack.
const center=-1.3353081866510168,half=.5090914587536827;
for(const [i,height] of [2.13,2.08,2.191082490421832].entries()){
 const base=walls[2].levels[i+1],distances=[];
 for(let j=0;j<=60;j++)for(let k=0;k<=60;k++)
   distances.push(clearance(center+(half+.09)*(j/30-1),base+.91+(height-.82)*k/60));
 const low=Math.min(...distances),high=Math.max(...distances);
 console.log('floor',i+2,h.floor+base+1,h.floor+base+height,low,high);
 assert.ok(low>.17 && high<.25);
}
const opposite=openings(new MeshKit(),other,2026)[2];
assert.equal(opposite.floors.flat().length,0);
assert.deepEqual(walls[2].floors.map(row=>row.length),[0,0,0,0]);
assert.ok(walls[0].floors[0].some(o=>o.own && o.pane==='door'));
assert.deepEqual(walls[0].floors.map(row=>row.length),[3,3,3,3]);
const historical=openings(new MeshKit(),h,1934)[2];
console.log('1934',historical.floors.map(row=>row.length));
const pair=[h,other],along=[n.z,-n.x],front=[-334.6,121.3];
await sheets('../../sargento-romal-poco/upper7197.png',[
 ['7197 · тыл',[h],mid,[n.x,n.z],26,17,.08],
 ['6054 · встречная стена',[other],mid,[-n.x,-n.z],28,21,.14],
 ['7197 · Adro de Cima',pair,front,[5/l,-2.8/l],26.5,17,.1],
 ['7197 и 6054 · вдоль стыка',pair,mid,along,28,25,.75],
 ['7197 и 6054 · обратно',pair,mid,along.map(v=>-v),28,25,.75],
 ['7197 и 6054 · сверху',pair,mid,[n.x,n.z],27,18,1.52],
],360);
