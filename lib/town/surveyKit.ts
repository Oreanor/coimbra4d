import type { P, RoofPanel, RoofPlane } from './city.ts';

// Small geometry for roofs written from the laser: lines of a wall, planes that climb from them, footprints of what stands on top.
export type Line=[P,P];
/** Unit vector to the left of the wall in the order of these plans, into the house. */
export const into=([p,q]:Line,inside:P):P=>{
  const l=Math.hypot(q[0]-p[0],q[1]-p[1]);let x=(q[1]-p[1])/l,z=(p[0]-q[0])/l;
  if(x*(inside[0]-p[0])+z*(inside[1]-p[1])<0){x=-x;z=-z;}
  return [x,z];
};
/** Plane at height `y` along a line, climbing `k` to the metre towards `inside`. Written from the corner `o`. */
export const rise=(o:P,line:Line,inside:P,y:number,k:number):RoofPlane=>{
  const [x,z]=into(line,inside),[p]=line;
  return [k*x,k*z,y+k*(x*(o[0]-p[0])+z*(o[1]-p[1]))];
};
/** A point `s` along the wall from its first corner and `d` into the house. */
export const off=(line:Line,inside:P,s:number,d:number):P=>{
  const [p,q]=line,l=Math.hypot(q[0]-p[0],q[1]-p[1]),[x,z]=into(line,inside);
  return [p[0]+(q[0]-p[0])/l*s+x*d,p[1]+(q[1]-p[1])/l*s+z*d];
};
/** Caps are drawn from the outside only when they turn the way of the house plans. */
export const turned=(r:P[]):P[]=>r.reduce((s,[x,z],i)=>s+x*r[(i+1)%r.length][1]-r[(i+1)%r.length][0]*z,0)>0 ? r.reverse() : r;
export const slab=(p:P,q:P,half:number,inside:P):P[]=>{
  const [x,z]=into([p,q],inside).map(v=>v*half);
  return turned([[p[0]+x,p[1]+z],[q[0]+x,q[1]+z],[q[0]-x,q[1]-z],[p[0]-x,p[1]-z]]);
};

/** Lines of the plan moved into the house, then met again at the corners. The same rule as the setbacks in houses.ts. */
export const inset=(ring:P[],by:readonly number[]):P[]=>{
  const n=ring.length,dir=ring.map(([x,z],i)=>{const [u,v]=ring[(i+1)%n],l=Math.hypot(u-x,v-z);return [(u-x)/l,(v-z)/l];});
  return ring.map((p,i)=>{
    const h=(i+n-1)%n,[ax,az]=dir[h],[bx,bz]=dir[i],cross=ax*bz-az*bx,a=-by[h],b=-by[i];
    return [p[0]+(a*bx-b*ax)/cross,p[1]+(a*bz-b*az)/cross];
  });
};

/** Metres along the street wall (s) and into the plot (d). */
export function plan(ring:P[],edge=0) {
  const [x,z]=ring[edge],b=ring[(edge+1)%ring.length],l=Math.hypot(b[0]-x,b[1]-z),u:P=[(b[0]-x)/l,(b[1]-z)/l];
  const mx=ring.reduce((t,p)=>t+p[0],0)/ring.length,mz=ring.reduce((t,p)=>t+p[1],0)/ring.length;
  const side=(mx-x)*-u[1]+(mz-z)*u[0]<0 ? -1 : 1,n:P=[-u[1]*side,u[0]*side];
  const at=(s:number,d:number):P=>[x+u[0]*s+n[0]*d,z+u[1]*s+n[1]*d];
  /** `y` at the start of the wall, then the rise per metre into the plot and along the wall. */
  const pitch=(y:number,into:number,along=0,o:P=ring[0]):RoofPlane=>{
    const a=n[0]*into+u[0]*along,b=n[1]*into+u[1]*along;return [a,b,y+a*(o[0]-x)+b*(o[1]-z)];
  };
  const box=(s0:number,s1:number,d0:number,d1:number)=>turned([at(s0,d0),at(s1,d0),at(s1,d1),at(s0,d1)]);
  /** The same for a roof dormer: the glass goes into the last edge of its ring, so the ring ends with the side at depth `front`. */
  const dormerBox=(s0:number,s1:number,front:number,back:number)=>{ const r=box(s0,s1,front,back), far=at(s0,back);
    const on=(p:P)=>Math.abs((p[0]-far[0])*n[0]+(p[1]-far[1])*n[1])>Math.abs(front-back)/2, k=r.findIndex((p,i)=>on(p) && on(r[(i+1)%4]));
    return [1,2,3,4].map(i=>r[(k+i)%4]); };
  return {l,u,n,at,pitch,box,dormerBox};
}
/** A small roof light, its middle at x,z. */
export const light=(x:number,z:number,{u,n}:{u:P;n:P},w=.7,l=.9):RoofPanel=>({kind:'skylight',
  corner:[x-u[0]*w/2-n[0]*l/2,z-u[1]*w/2-n[1]*l/2],across:[u[0]*w,u[1]*w],up:[n[0]*l,n[1]*l]});

/** A flat piece of colour on a wall from `a` to `b` and from `y0` to `y1` that stops at the openings in it: [middle, half width, bottom, top] each, side by side. */
export const around=(f:{block:(a:number,b:number,y0:number,y1:number,d0:number,d1:number)=>void},a:number,b:number,y0:number,y1:number,by:number,holes:readonly (readonly [number,number,number,number])[])=>{
  let from=a; const piece=(p:number,q:number,lo:number,hi:number)=>{ if(q-p>.01 && hi-lo>.01) f.block(p,q,lo,hi,0,by); };
  for(const [u,half,lo,hi] of [...holes].sort((p,q)=>p[0]-q[0])) { const p=Math.max(a,u-half), q=Math.min(b,u+half); if(q<=p) continue;
    piece(from,p,y0,y1); piece(p,q,y0,Math.min(y1,lo)); piece(p,q,Math.max(y0,hi),y1); from=q; }
  piece(from,b,y0,y1);
};
