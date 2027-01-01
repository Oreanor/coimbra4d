// Nota III, pp.472–473. Two doors in the east walk. Only the
// existence and order of the openings are documented. The passages
// through the generated Rua do Norte plot and their levels are inferred.
import type { P } from '../city.ts';
import type { GroundCut } from '../groundCut.ts';
import type { Rect } from './seUpper.ts';

export const nortePlot=1751600970;
export const norteYear=1660;
export const half=.88;
export const links=[
  {name:'north',z:52.7,end:-74.88,steps:4,rise:-.11,ceiling:76.33},
  {name:'class',z:64.2,end:-73.86,steps:12,rise:.17,ceiling:78.18}
].map(l=>{
  const a=265.7*Math.PI/180;
  const u=(l.z-65.8+Math.cos(a)*(-31.8))/-Math.sin(a);
  const x=-116.2-Math.cos(a)*u+Math.sin(a)*(-31.8);
  const opening:Rect=[u-1,-32.3,u+1,-30.45];
  const cells=Array.from({length:l.steps+1},(_,i)=>{
    const start=i?-80+(i-1)*.44:x-.35;
    const end=i===l.steps?l.end:-80+i*.44;
    const ring:P[]=[[start,l.z-half],[end,l.z-half],[end,l.z+half],[start,l.z+half]];
    return {start,end,i,ring};
  });
  return {...l,x,u,opening,cells};
});
export const nortePath={
  open:(x:number,z:number,r=0)=>links.some(l=>x>=l.x-1 && x<=l.end+.95 && Math.abs(z-l.z)<half-r)
};

// The same relief grid must drive the threshold in both the drawing
// and the walking surface. The kerb is just above the bare ground.
export function norteLevel(l:typeof links[number],i:number,ground?:(x:number,z:number)=>number|null){
  const edge=ground?.(l.end,l.z);
  const rise=edge==null?l.rise:Math.max(-.21,Math.min(.21,(edge+.08-73.6)/l.steps));
  return 73.6+i*rise;
}

export const norteCuts:GroundCut[]=links.map(l=>{
  const [w,n,e,s]=[l.x-.3,l.z-half-.09,l.end,l.z+half+.09];
  return {from:norteYear,to:norteYear+1,above:72.5,ring:[[w,n],[e,n],[e,s],[w,s]]};
});
