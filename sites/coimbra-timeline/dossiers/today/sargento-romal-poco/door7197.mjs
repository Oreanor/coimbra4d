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
// Footprint of the procedural opening before correction, measured in the rear wall's frame.
const center=-1.3353081866510168,half=.45,distances=[];
for(let j=0;j<=90;j++)for(let k=0;k<=38;k++)
 distances.push(clearance(center-half+j*.01,.1+k*.05));
const low=Math.min(...distances),high=Math.max(...distances);
console.log('7197 to 6054',distances.length,low,high);
assert.ok(low>.17 && high<.24);
assert.equal(walls[2].floors[0].length,0);
assert.ok(walls[0].floors[0].some(o=>o.own && o.pane==='door'));
assert.ok(openings(new MeshKit(),h,1934)[2].floors[0].some(o=>o.pane==='door'));
const pair=[h,other],along=[n.z,-n.x],front=[-334.6,121.3];
// Keep door7197.png as the intermediate state before checking the upper windows.
if (process.argv.includes('--render')) await sheets('../../sargento-romal-poco/door7197-current.png',[
 ['7197 · тыл',[h],mid,[n.x,n.z],25.3,15,.08],
 ['7197 · низ стены',[h],mid,[n.x,n.z],21.1,5.9,.05],
 ['7197 · Adro de Cima',pair,front,[5/l,-2.8/l],25.7,16,.1],
 ['7197 и 6054 · вдоль стены',pair,mid,along,26,21,.75],
 ['7197 и 6054 · обратно',pair,mid,along.map(v=>-v),26,21,.75],
 ['7197 и 6054 · сверху',pair,mid,[n.x,n.z],27,18,1.52],
],360);

