import {by,kitFor} from './check.mjs';
import {MeshKit} from '../../../../../../src/world3d/landmarks/meshKit.ts';
import {openings} from '../../../../../../lib/town/houses.ts';
const h=by(2033625814),n=by(1771648701),w=openings(new MeshKit(),h,2026)[2];
const [[x,z],[a,b]]=h.outline.slice(2);
const uv=([X,Z])=>[((X-x)*(a-x)+(Z-z)*(b-z))/w.l,((Z-z)*(a-x)-(X-x)*(b-z))/w.l];
import {sheets} from './check.mjs';
import assert from 'node:assert/strict';
import {Vector2} from 'three';
const geom=kitFor([h]).parts.get('stone'), roof=kitFor([n]).parts.get('gravel');

const levels=new Map();
for(let j=0;j<roof.length;j+=18) {
 if(roof[j+4]<.9)continue;
 const y=roof[j+1];
 const area=Math.abs((roof[j+6]-roof[j])*(roof[j+14]-roof[j+2])-(roof[j+12]-roof[j])*(roof[j+8]-roof[j+2]))/2;
 levels.set(y,(levels.get(y)??0)+area);
}
console.log('roof areas',levels);
const top=[...levels].sort((a,b)=>b[1]-a[1])[0][0];
const edge=n.outline.map(p=>uv(p));
const dist=(p,a,b)=>{
 const d=new Vector2(...b).sub(new Vector2(...a)), v=new Vector2(...p).sub(new Vector2(...a));
 return v.addScaledVector(d,-Math.max(0,Math.min(1,d.dot(v)/d.lengthSq()))).length();
};
for(const [i,row] of w.floors.entries())for(const o of row){
 const u=w.l/2+o.u, y=h.floor+w.levels[i]+o.y0;
 const pts=[];
 for(let j=0;j<geom.length;j+=6){
  const [s,d]=uv([geom[j],geom[j+2]]);
  if(Math.abs(s-u)<o.half+.18&&Math.abs(d)<.25&&Math.abs(geom[j+1]-y)<.2)pts.push([s,d,geom[j+1]]);
 }
 assert.ok(pts.length);
 const left=Math.min(...pts.map(p=>p[0])),right=Math.max(...pts.map(p=>p[0]));
 const low=Math.min(...pts.map(p=>p[2])), high=Math.max(...pts.map(p=>p[1]));
 const A=[left,high],B=[right,high];
 const gap=Math.min(...edge.flatMap((p,k)=>[dist(p,A,B),dist(A,p,edge[(k+1)%edge.length]),dist(B,p,edge[(k+1)%edge.length])]));
 assert.ok(gap>2);
 console.log(i+1,[left,right,low,top,low-top,gap].map(v=>v.toFixed(3)));
}
const pair=[h,n];
await sheets('clear.png',[
 ['4024 и 7248 · вдоль стены',pair,[-254,-61],[.65,.84],45,10,.16],
 ['Граница кровли · сверху',pair,[-254,-61],[0,1],46,11,Math.PI/2],
 ['Обратный вид · со двора',pair,[-254,-61],[.66,-.83],47,12,.7]
],340);

