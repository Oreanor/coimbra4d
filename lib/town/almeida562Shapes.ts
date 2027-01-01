import { Vector3 } from 'three';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Wall } from './vieira523.ts';

/** A flat shape seen from above, its corners [along the wall, out from it], from one height to another. */
export const hull=(kit:MeshKit,f:Wall,plan:readonly (readonly [number,number])[],y0:number,y1:number)=>{
  const ring=(y:number)=>plan.map(([u,d])=>{ const [x,z]=f.point(u,d); return new Vector3(x,y,z); });
  kit.loft(ring(y0),ring(y1),[true,true]);
};

// ---- lines of the plan that turn round a corner ---------------------------------------------------------------------
/** Points of a line before the wall, each with the way it faces: [along the wall, out from it, facing along, facing out].
 * A line runs from the right to the left as one looks at the house. */
export type Bend=readonly (readonly [number,number,number,number])[];
type At=number|((i:number)=>number);
/** How many faces a quarter of a circle takes. */
export const fine=(detail:number)=>detail>1 ? 3 : detail ? 6 : 10;
/** An arc about [u,d], its angles in degrees from the middle of the front towards the left end (way -1) or the right one (1). */
export const arc=(u:number,d:number,r:number,from:number,to:number,detail:number,way=-1):Bend=>{
  const n=Math.max(1,Math.ceil(Math.abs(to-from)/90*fine(detail)));
  return Array.from({length:n+1},(_,i)=>{ const a=(from+(to-from)*i/n)*Math.PI/180; return [u+way*r*Math.sin(a),d+r*Math.cos(a),way*Math.sin(a),Math.cos(a)] as const; });
};
/** A line through given points, facing away from the house. */
export const facing=(at:readonly (readonly [number,number])[]):Bend=>at.map(([u,d],i)=>{
  let x=0,y=0; for(const [p,q] of [[at[i-1],at[i]],[at[i],at[i+1]]]) if(p && q) { const l=Math.hypot(q[0]-p[0],q[1]-p[1]); if(l>1e-6) { x+=(q[1]-p[1])/l; y-=(q[0]-p[0])/l; } }
  const l=Math.hypot(x,y)||1; return [u,d,x/l,y/l] as const; });
/** The same line further out, or nearer. */
export const off=(line:Bend,by:number):Bend=>line.map(([u,d,x,y])=>[u+x*by,d+y*by,x,y] as const);
/** What lies between two lines of as many points, its heights the same all along or given point by point; `rise` lifts its back edge.
 * Its upright faces are shaded as round ones. */
export const fill=(kit:MeshKit,f:Wall,inner:Bend,outer:Bend,y0:At,y1:At,rise:At=0,ends:readonly [boolean,boolean]=[true,true])=>{
  const h=(y:At,i:number)=>typeof y==='number' ? y : y(i), p=(q:Bend[number],y:number)=>{ const [x,z]=f.point(q[0],q[1]); return new Vector3(x,y,z); };
  const way=(q:Bend[number],s:number)=>{ const [a,b]=f.point(q[0],q[1]), [x,z]=f.point(q[0]+q[2],q[1]+q[3]); return new Vector3((x-a)*s,0,(z-b)*s); };
  const round=(q:Bend[number],r:Bend[number],s:number,a:Vector3,b:Vector3,c:Vector3,d:Vector3)=>{ const n=way(q,s), m=way(r,s);
    kit.bend=v=>Math.hypot(v.x-a.x,v.z-a.z)<Math.hypot(v.x-b.x,v.z-b.z) ? n : m; kit.quad(a,b,c,d,n.clone().add(m)); kit.bend=null; };
  for(let i=0;i+1<inner.length;i++) { const j=i+1, a=inner[i],b=inner[j],c=outer[j],d=outer[i], lo=[h(y0,i),h(y0,j)], hi=[h(y1,i),h(y1,j)], up=[h(rise,i),h(rise,j)];
    round(d,c,1,p(d,lo[0]),p(c,lo[1]),p(c,hi[1]),p(d,hi[0])); round(a,b,-1,p(a,lo[0]+up[0]),p(b,lo[1]+up[1]),p(b,hi[1]+up[1]),p(a,hi[0]+up[0]));
    kit.quad(p(a,hi[0]+up[0]),p(b,hi[1]+up[1]),p(c,hi[1]),p(d,hi[0]),new Vector3(0,1,0)); kit.quad(p(a,lo[0]+up[0]),p(b,lo[1]+up[1]),p(c,lo[1]),p(d,lo[0]),new Vector3(0,-1,0)); }
  for(const [k,l] of [[0,1],[inner.length-1,inner.length-2]]) if(ends[k ? 1 : 0]) { const q=(at:number)=>p([(inner[at][0]+outer[at][0])/2,(inner[at][1]+outer[at][1])/2,0,0],0);
    kit.quad(p(inner[k],h(y0,k)+h(rise,k)),p(outer[k],h(y0,k)),p(outer[k],h(y1,k)),p(inner[k],h(y1,k)+h(rise,k)),q(k).sub(q(l))); }
};
/** A band that follows a line, from one distance off it to another. */
export const ribbon=(kit:MeshKit,f:Wall,line:Bend,d0:number,d1:number,y0:number,y1:number)=>fill(kit,f,off(line,d0),off(line,d1),y0,y1);
/** The round wall itself over its flat pieces, left open at the lights, [from, to] in degrees. */
export const skin=(kit:MeshKit,f:Wall,turn:(from:number,to:number)=>Bend,from:number,to:number,lights:readonly (readonly [number,number])[],by:number,y0:number,y1:number)=>{
  let a=from; for(const [p,q] of lights) { if(p>a) ribbon(kit,f,turn(a,p),-.16,by,y0,y1); a=q; } if(a<to) ribbon(kit,f,turn(a,to),-.16,by,y0,y1); };
/** Points every so many metres along a line. */
export const paces=(line:Bend,step:number):(readonly [number,number])[]=>{
  const all:(readonly [number,number])[]=[]; let rest=step/2; for(let i=0;i+1<line.length;i++) { const [u,d]=line[i], [a,b]=line[i+1], l=Math.hypot(a-u,b-d); let s=rest; for(;s<l;s+=step) all.push([u+(a-u)*s/l,d+(b-d)*s/l]); rest=s-l; } return all; };
/** A console of three lobes under a balcony: its foot on the wall and the way it faces, half its width, how far out and how far down it reaches. */
export const lobes=(kit:MeshKit,f:Wall,[u,d,x,y]:Bend[number],half:number,out:number,tall:number,top:number,detail:number)=>{
  const n=detail>1 ? 1 : detail ? 2 : 5;
  for(let i=0;i<3;i++) { const a=out*(3-i)/3+.05, b=out*(2-i)/3+.05, t=top-tall*i/3, h=tall/3;
    const side=[[-.05,t],...Array.from({length:n+1},(_,j)=>{ const q=Math.PI/2*j/n; return [b+(a-b)*Math.cos(q),t-h*Math.sin(q)]; }),[-.05,t-h]];
    const ring=(s:number)=>side.map(([o,v])=>{ const [px,pz]=f.point(u+x*o+y*s,d+y*o-x*s); return new Vector3(px,v,pz); }); kit.loft(ring(-half),ring(half),[true,true]); }
};
