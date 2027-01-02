import { onFloor } from './sameFloor.ts';
import type { House, P, RoofPart, RoofPanel, RoofPlane } from './city.ts';
import type { Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { Vector3 } from 'three';

// Beco do Fanado, CMC 2021/24 and DGT. Absolute roof heights in metres.
const lots=new Map<number,[number,number,number,P[]]>([
  [581553514,[2945,20.76,6,[[-387,-369.2],[-391.1,-375.5],[-393.9,-375.5],[-407.1,-364.1],[-402.5,-361.9],[-400.3,-365.1],[-395.2,-361]]]],
  [1928315554,[3275,19.55,4,[[-412.6,-371.9],[-403.9,-379.2],[-409.8,-388.3],[-419.9,-379.6]]]],
  [948152913,[5758,19.27,4,[[-429,-363.2],[-424.9,-359.6],[-418.1,-366.9],[-422.2,-371]]]],
  [1902289447,[6230,19.41,3,[[-420.8,-361.4],[-414.4,-359.1],[-410.3,-366.4],[-413.9,-368.7]]]],
  [1892378408,[6932,19.61,3,[[-410.8,-357.3],[-406.2,-355.5],[-402.5,-361.9],[-407.1,-364.1]]]],
  [2123424574,[7106,20.68,4,[[-393.4,-379.6],[-395.7,-382.8],[-402.5,-377.4],[-399.8,-374.2]]]],
  [1345374020,[7279,19.54,5,[[-414.4,-359.1],[-410.8,-357.3],[-407.1,-364.1],[-410.3,-366.4]]]],
]);

function frame(r:P[]) {
  const [[x,z],[a,b]]=r,l=Math.hypot(a-x,b-z),e=(a-x)/l,s=(b-z)/l;
  const at=(u:number,v:number):P=>[x+u*e+v*s,z+u*s-v*e];
  const box=(u:number,v:number,w:number,d:number)=>[at(u,v),at(u+w,v),at(u+w,v+d),at(u,v+d)];
  const light=(u:number,v:number,w:number,d:number):RoofPanel=>({
    kind:'skylight',corner:at(u,v),across:[e*w,s*w],up:[s*d,-e*d]});
  const stack=(u:number,v:number,h:number,w=.6,d=.6)=>({
    ring:box(u-w/2,v-d/2,w,d),plane:[0,0,h] as RoofPlane,chimney:true});
  const cut=(i:number,value:number,depth=false):P=>{
    const f=([a,b]:P)=>depth?(a-x)*s-(b-z)*e:(a-x)*e+(b-z)*s;
    const p=r[i],q=r[(i+1)%r.length],t=(value-f(p))/(f(q)-f(p));
    return [p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])];
  };
  return {at,box,light,stack,cut};
}

function turn(r:P[]):RoofPart[] {
  const {cut,light,stack,box}=frame(r),p=cut(0,5.75),q=cut(2,5.75),a=cut(0,10.05),b=cut(2,10.05);
  const local=(o:P,x:number,z:number,y:number):RoofPlane=>[x,z,y+x*(o[0]-r[0][0])+z*(o[1]-r[0][1])];
  return [
    {ring:[r[0],p,q,r[3]],edges:[0,-1,2,3],eaves:29.7,ridge:32.35,finish:'gravel',
      planes:[[-.27637,-.29671,29.77494],[.26683,.29055,34.83667]],
      panels:[light(1.45,4.5,.95,.9),light(1.45,7.45,.95,.8)],caps:[stack(5.15,8.4,33.8)]},
    {ring:[p,a,b,q],edges:[0,-1,2,-1],eaves:26.9,ridge:28.65,finish:'gravel',
      planes:[local(p,-.19842,-.2297,26.97382),local(p,.15326,.21167,30.21058)],
      caps:[{ring:box(8.76,.46,1.15,4.4),plane:[0,0,24.13],sunken:true}]},
    {ring:[a,r[1],r[2],b],edges:[0,1,2,-1],eaves:32.6,ridge:33.89,
      planes:[local(a,.34337,-.28238,28.17462)]}];
}

export function fanadoWing(h:House,look:Look,wing:RoofPart):Look {
  const n=wing.eaves<29?3:4;
  return {...look,floors:Array(n).fill((wing.eaves-h.floor)/n),jetty:0,holes(s,i,l) {
    // (no view of the front into the alley; the strip 1.3 m broad and the 4.3 m beside it had doors and shop windows one over another, ticket 1428)
    if(wing.eaves===32.6) return [];
    const row=look.holes(s,i,l).filter(o=>n!==3 || s.edge || i || o.pane==='door');
    return s.edge===2 && n===3 ? row.filter(o=>o.u-o.half+l/2>2.65) : row;
  }};
}

function lot(h:House) {
  const p=lots.get(h.seed);
  return p && onFloor(h,p[1]) && h.floors===p[2] && JSON.stringify(h.outline)===JSON.stringify(p[3]) ? p[0] : undefined;
}

export function fanadoSurvey(h:House):House {
  const n=lot(h),r=h.outline,f=h.front;
  if(!n || !r || h.lidar || f?.profile?.measured) return h;
  if(n===3275 && !f) return {...h,lidar:{eaves:29.7,ridge:33.89,parts:turn(r)}};
  if(!f) return h;
  if(n===2945) return {...h,adjoining:[{edge:3,start:0,end:5.2,top:32.53},{edge:5,start:0,end:6.55,top:37.79}]};
  if(n===5758) return {...h,adjoining:[{edge:2,start:0,end:5.62,top:35.3}]};
  const {box}=frame(r);
  const [eaves,ridge,plane]:[number,number,RoofPlane]=n===6230 ? [31.15,33.56,[.11146,-.22459,31.14882]]
    : n===6932 ? [29.74,32.36,[.14042,-.31086,29.74144]]
    : n===7106 ? [32.76,35.02,[-.20488,.16252,32.75615]] : [33.74,36.4,[.12852,-.31668,33.73555]];
  return {...h,front:{...f,mansard:f.mansard && {...f.mansard,skirt:2.26},
    profile:{...f.profile,eaves,ridge,fullDepth:true,measured:{outline:r,
      adjoining:n===6932 ? {edge:2,start:0,end:5.4,top:40.6} : undefined,
      roof:{slopes:[plane],groups:[[0]],finish:'tile',
        caps:n===7279 ? [{ring:box(.32,2.38,.95,3.54),plane:[0,0,35.94],finish:'white'}] : undefined}}}}};
}

export function fanadoRoof(kit:MeshKit,h:House) {
  if(h.seed!==581553514 || lot(h)!==2945 || h.front?.profile?.eaves!==40.6 || h.lidar) return;
  const {at,box,cut}=frame(h.outline!);
  function block(r:P[],low:number,high:number) {
    const rim=(y:number)=>r.map(([x,z])=>new Vector3(x,y,z));
    kit.loft(rim(low),rim(high),[true,true]);
  }
  kit.material='white';
  block([cut(6,4,true),at(3.75,4),at(3,9.3),at(2.16,9.3),at(2,11.38),cut(6,11.38,true)],40.55,42.52);
  kit.material='iron';
  block(box(.03,5,1.92,2.36),42.51,42.64);
  kit.material='glass';
  for(let i=0;i<4;i++)block(box(.1,5.08+i*.56,1.78,.5),42.63,42.68);
}

