// Second, independent test for recessed and corner doors. This is a path
// drawn on the comparison map, never a new street or a claim of right of way.
import { readFileSync } from 'node:fs';
import { inside } from './outlines.mjs';
import { footprint, sharedArea } from './plotCheck1500.mjs';

const radius=.4;
const move=([x,z],[a,b],d)=>[x+a*d,z+b*d];
const normal=([x,z])=>[z,-x];
const cm=x=>{
  const value=Math.round(x*100);
  return value===0 ? 0 : value/100;
};
const diff=([x,z],[u,v])=>[x-u,z-v];
const gap=(p,q)=>Math.hypot(...diff(p,q));
function distance(p,a,b) {
  const [x,z]=diff(b,a), [u,v]=diff(p,a);
  const k=Math.max(0,Math.min(1,(u*x+v*z)/(x*x+z*z||1)));
  return Math.hypot(u-x*k,v-z*k);
}
function margin(p,ring) {
  let r=Infinity;
  for (let i=0;i<ring.length;i++) r=Math.min(r,distance(p,ring[i],ring[(i+1)%ring.length]));
  return r;
}
function strip(a,b,axis,width=radius) {
  const t=normal(axis);
  return footprint({outline:[move(a,t,-width),move(a,t,width),move(b,t,width),move(b,t,-width)]});
}
// The brook in scripts/land.mjs follows this control line. Keep an extra
// 5 m on either side for the bend and open water. Do not infer crossings.
const {runa}=JSON.parse(readFileSync(new URL('../old/old.json',import.meta.url),'utf8'));
const water=runa.slice(1).map((b,i)=>{
  const a=runa[i];
  return strip(a,b,diff(b,a).map(x=>x/gap(a,b)),5);
});
export function walk(door,out,angle,street,nearby,drawn,floor) {
  const start=move(door,out,.5);
  const rise=[-.4,0,.4].map(x=>cm(floor-drawn(...move(start,normal(out),x))));
  const a=angle*Math.PI/180;
  const dir=[out[0]*Math.cos(a)-out[1]*Math.sin(a),out[0]*Math.sin(a)+out[1]*Math.cos(a)];
  const result={angle,rise};
  // Clear the full landing and the swept strip, including the round
  // outside of a turn. Require the entire last disk on the chosen road.
  const tests=[strip(door,start,out)];
  let end;
  for(let i=0;i<=75;i++) {
    const p=move(start,dir,i/10);
    if(inside(street,...p) && margin(p,street)>=radius){ end=p; break; }
  }
  if(!end) return {...result,reason:'нет места на выбранной линии в пределах 8 м'};
  const length=gap(start,end);
  if(length) tests.push(strip(start,end,dir));
  for (const {ring,seed} of nearby) {
    const house=footprint({outline:ring});
    if (tests.some(t=>sharedArea(t,house)>1e-8) ||
        [start,end].some(p=>inside(ring,...p)||margin(p,ring)<radius-1e-6))
      return {...result,reason:'помеха '+seed};
  }
  if(tests.some(t=>water.some(w=>sharedArea(t,w)>1e-8)))
    return {...result,reason:'полоса Руны'};
  const path=[door,start];
  let max=0;
  if(length) {
    path.push(end);
    const count=Math.ceil(length/.25);
    for(const offset of [-radius,0,radius]) {
      const p=move(start,normal(dir),offset);
      let z=drawn(...p);
      for(let i=1;i<=count;i++) {
        const next=drawn(...move(p,dir,length*i/count));
        max=Math.max(max,Math.abs((next-z)*count/length));
        z=next;
      }
    }
  }
  return {...result,path:path.map(p=>p.map(cm)),length:cm(length+.5),
    delta:cm(drawn(...end)-drawn(...start)),grade:length?Math.round(100*max):null};
}
