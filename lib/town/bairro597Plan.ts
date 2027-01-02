import type { House, P } from './city.ts';

export const row597=1318279479, pair597=867577886;
const rowWall:P[]=[[-1042.4,1267.1],[-1026,1256.7]];
const pairWall:P[]=[[-1029.2,1264],[-1031.4,1271.3]];
const [a,b]=rowWall, [corner,end]=pairWall;
const l=Math.hypot(b[0]-a[0],b[1]-a[1]), ux=(b[0]-a[0])/l, uz=(b[1]-a[1])/l;
const outside=(u:number,d:number):P=>[a[0]+u*ux-d*uz,a[1]+u*uz+d*ux];
const depth=(x:number,z:number)=>(z-a[1])*ux-(x-a[0])*uz;
const join=depth(...corner), west=outside(5,join);
// The ground returns in the yard are nearly level even where the coarse DEM
// falls two metres below the last bay. Both halves meet exactly at corner–west.
function paving(ring:P[],levels:number[],shared:number) {
  // Use exactly the triangles of the rendered fan. The outer lip follows
  // the approach from the road, the wall side stays by the laser returns.
  const [x0,z0]=ring[0], y0=levels[0];
  const slope=(x:number,z:number)=>{
    for(let i=1;i<ring.length-1;i++) {
      const dx=ring[i][0]-x0, dz=ring[i][1]-z0, ex=ring[i+1][0]-x0, ez=ring[i+1][1]-z0;
      const area=dx*ez-ex*dz;
      const u=((x-x0)*ez-(z-z0)*ex)/area, v=(dx*(z-z0)-dz*(x-x0))/area;
      if(u>=-1e-8 && v>=-1e-8 && u+v<=1+1e-8) return y0+u*(levels[i]-y0)+v*(levels[i+1]-y0);
    }
    return -Infinity;
  };
  // Give inRing exactly the same directed edge on each side. Reversing
  // its interpolation can otherwise leave isolated points on bare earth.
  const walkRing=ring[shared]===corner ? ring : ring.slice().reverse();
  return {ring,walkRing,levels,shared,slope,height:Math.max(...levels)};
}
const five=paving([b,outside(l,join),outside(18.9,6.3),[-1026,1264.9],corner,west,outside(0,join),a],
  [118.46,118.53,118.57,118.59,118.61,118.72,118.77,118.51],4);
const two=paving([corner,end,[-1032.6,1270.94],west],[118.61,118.62,118.78,118.72],3);

/** Split the paving once between the two garage meshes. Do not retain it
 * after a new survey of the wall, or apply it to a different year. */
export function apron597Plan(h:House,year:number) {
  const row=h.seed===row597;
  if ((!row && h.seed!==pair597) || year!==2026 || h.front || h.outline?.length!==4) return;
  const wall=row ? rowWall : pairWall, r=h.outline;
  if (wall.some(([x,z],i)=>{const p=r[i+(row ? 0 : 2)]; return Math.hypot(x-p[0],z-p[1])>.001;})) return;
  return row ? five : two;
}

// The front wall of 1465 is behind two iron rails. DGT 2024 ends the
// projecting hip 15.2 m from the rear wall, over the outer rail.
export const villa597=1405325337;
export const villaDepth=14.26, verandaDepth=.94;
const original:P[]=[[-990.9,1254.8],[-996.8,1272.2],[-985.8,1275.8],[-984.9,1273.1],
  [-980.8,1274.4],[-978.1,1266.2],[-982.2,1264.9],[-979.9,1258]];

/** Building and low terrace share their inner edge. Both use the raw house
 * as their identity in Solids. Never move a later survey to the old plan. */
export function villa597Plan(h:House,year:number) {
  const r=h.outline;
  if (h.seed!==villa597 || year!==2026 || h.front || h.lidar || h.profile || !r || r.length!==8 ||
    r.some(([x,z],i)=>Math.hypot(x-original[i][0],z-original[i][1])>1.5)) return;
  const [[x,z],[a,b]]=r, l=Math.hypot(a-x,b-z), nx=(b-z)/l,nz=(x-a)/l;
  const depth=([px,pz]:P)=>(px-x)*nx+(pz-z)*nz;
  const project=(p:P,d:number):P=>[p[0]+nx*(d-depth(p)),p[1]+nz*(d-depth(p))];
  if([4,5].some(i=>depth(r[i])<villaDepth || depth(r[i])>17.35)) return;
  const outline=r.slice(), footprint=r.slice();
  for(const i of [4,5]) {
    outline[i]=project(r[i],villaDepth);
    footprint[i]=project(r[i],villaDepth+verandaDepth);
  }
  const terrace=[outline[4],footprint[4],footprint[5],outline[5]];
  return {outline,footprint,terrace};
}
