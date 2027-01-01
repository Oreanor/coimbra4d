import { onFloor } from './sameFloor.ts';
import type { House, P, CompoundRoof, RoofPanel } from './city.ts';
import type { Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { Vector3 } from 'three';

// Beco do Bacalhau, 2026. Origins are the first vertex of the street edge.
// Retain the observed façades from Direita even where the eave is very low.
const sites=new Map<number,[number,number,number,P[]]>([
  [633607211,[1826,19.57,2,[[-468.2,-240.1],[-461.8,-230.5],[-447.2,-235.5],[-445.9,-238.7],[-456.4,-247.9]]]],
  [863041014,[3851,18.9,3,[[-426.3,-269.3],[-434,-275.2],[-440.9,-266.5],[-433.6,-260.6]]]],
  [1987419663,[5263,19.02,3,[[-435.4,-276.1],[-439.5,-279.8],[-447.2,-268.4],[-443.6,-265.6]]]],
  [693310736,[5587,19.1,1,[[-451.8,-255.1],[-446.8,-261.1],[-453.6,-266.1],[-457.7,-260.2]]]],
  [1295857306,[5889,18.99,2,[[-439.5,-279.8],[-442.7,-282.1],[-450.4,-271.1],[-447.2,-268.4]]]],
  [1002640464,[6196,18.94,1,[[-446.8,-261.1],[-443.6,-265.6],[-450.4,-271.1],[-453.6,-266.1]]]],
  [1402592136,[6566,19.16,2,[[-461.4,-262.9],[-457.7,-260.2],[-453.6,-266.1],[-458.6,-269.7],[-459.1,-270.7],[-461.8,-267],[-459.6,-265.2]]]],
  [925060518,[6785,18.85,2,[[-440.9,-266.5],[-443.1,-263.4],[-436.8,-257],[-433.6,-260.6]]]],
  [105664409,[7006,19.09,2,[[-455,-274.8],[-458.6,-269.7],[-453.6,-266.1],[-450.4,-271.1]]]],
]);

function parcel(h:House) {
  const p=sites.get(h.seed);
  return p && onFloor(h,p[1]) && p[2]===h.floors && !h.courts && !h.towers && !h.streetWalls &&
    JSON.stringify(h.outline)===JSON.stringify(p[3]) ? p[0] : undefined;
}

export function bacalhauCourt(h:House) {
  return h.seed===1402592136 && parcel(h)===6566 && !h.front && !h.lidar;
}

export function drawBacalhauCourt(kit:MeshKit,h:House) {
  // 2021/24 CMC and 2026 sightline from Pedro Olaio: no roof.
  // Two runs of surviving masonry, open towards the construction site.
  const [,b,c,d]=h.outline!;
  const wall=(p:P,q:P,top:number)=>{
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]);
    const dx=.18*(q[1]-p[1])/l,dz=.18*(p[0]-q[0])/l;
    const base=h.foot-.42;
    const end=([x,z]:P)=>new Vector3(x+dx,(top+base)/2,z+dz);
    kit.material='limeSand';
    kit.beam(end(p),end(q),.24,top-base,new Vector3(0,1,0),[true,true]);
  };
  wall(b,c,21.61);
  wall(c,d,21.99);
}

function light(r:P[],u:number,v:number,w:number,d:number):RoofPanel {
  const [[x,z],[a,b]]=r,l=Math.hypot(a-x,b-z),e=(a-x)/l,s=(b-z)/l;
  return {kind:'skylight',corner:[x+e*u+s*v,z+s*u-e*v],across:[e*w,s*w],up:[s*d,-e*d]};
}

/** 4588: the roof has fallen in. Tiles hold on in a strip along the street, the other walls stand round an open plot (CMC 2021/24, DGT 2024; ticket 29). */
function fallen(h:House):House {
  const r=h.outline;
  if(r?.length!==4 || r[0][0]!==-467.8 || h.lidar || h.front?.profile?.eaves!==22.3) return h;
  const [a,b,c,d]=r, back=(p:P,q:P,k:number):P=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [p[0]+(q[0]-p[0])*k/l,p[1]+(q[1]-p[1])*k/l];};
  const e=back(b,c,2.7), f=back(a,d,2.7), m=back(b,c,6), t=.4;
  const wall=(p:P,q:P,top:number)=>{
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]),x=t*(p[1]-q[1])/l,z=t*(q[0]-p[0])/l;
    return {ring:[p,q,[q[0]-x,q[1]-z],[p[0]-x,p[1]-z]] as P[],bottom:h.foot-.4,top};
  };
  return {...h,front:{...h.front,profile:undefined,sideGable:undefined,shallowRoof:undefined},lidar:{eaves:21.9,ridge:24.1,parts:[{ring:[a,b,e,f],edges:[0,1,-1,3],eaves:21.9,ridge:24.1,
    planes:[[.2123,.2529,21.9053]],masonry:[wall(e,m,23.9),wall(m,c,22.3),wall(c,d,22.3),wall(d,f,21.5)]}]}};
}

export function bacalhauSurvey(h:House):House {
  if(h.seed===748396808) return fallen(h);
  const n=parcel(h),r=h.outline,old=h.lidar;
  if (!n || !r || h.adjoining || h.front?.profile?.measured || h.front?.profile?.parts ||
      old?.compound || old?.parts || old?.parapets) return h;
  const front=(eaves:number,ridge:number,roof:CompoundRoof):House=>({...h,front:{...h.front!,
    profile:{eaves,ridge,fullDepth:true,measured:{outline:r,roof}}}});
  if(n===1826 && !old && h.front?.profile?.eaves===25.3 && h.front.shapedEnd) {
    const at=(u:number,v:number)=>light(r,u,v,1,1).corner;
    const a=at(4.7738,2.22),b=at(5.37266,8.92);
    return front(25.3,28.16,{slopes:[[-.11427,-.30999,29.00314],[.16907,.28286,26.22911]],
      groups:[[0,1]],finish:'slate',caps:[
        {ring:[at(2.77,2.22),a,b,at(3.43,8.92)],plane:[.16575129,.31290766,26.76160484],
          finish:'slate',panels:[light(r,3.8,6.51,1.26,2.4)]},
        {ring:[a,at(6.7,2.22),at(7.37,8.92),b],plane:[-.19291153,-.34540659,30.17803939],
          finish:'slate',panels:[light(r,5.49,7.72,.98,1.17)]},
      ]});
  }
  if(n===3851 && !old && h.front?.profile?.eaves===29.01)
    return {...h,adjoining:[{edge:2,start:0,end:10.1,top:26.52}]};
  if(n===5263 && !old && h.front?.ground==='yX' && !h.front.profile)
    return {...front(24.72,28.02,{slopes:[[-.24625,.29037,24.78873],[.18616,-.21933,30.39339]],
      groups:[[0,1]]}),adjoining:[{edge:2,start:0,end:4.7,top:24.51}]};
  if(n===5889 && !old && h.front?.profile?.eaves===24.1)
    return front(23.95,26.71,{slopes:[[.24842,-.37517,30.11027],[-.29248,.4085,22.85442],[0,0,23.95]],
      groups:[[0,1],[2]],finish:'tile'});
  if(h.front)return h;
  if(n===5587 && old?.eaves===21.85 && old.planes)
    return {...h,adjoining:[{edge:2,start:0,end:7.3,top:21.61}]};
  if(n===6196 && old?.eaves===23 && !old.planes)
    return {...h,lidar:{eaves:22.58,ridge:24.53,compound:{
      slopes:[[-.19245,-.16454,22.57362],[.26971,.213,26.98148]],groups:[[0,1]],
      panels:[light(r,4.14,6.98,.65,.76)]}}};
  if(n===6785 && old?.eaves===25.3 && !old.planes)
    return {...h,adjoining:[{edge:2,start:0,end:5,top:24.2}],
      lidar:{eaves:25.14,ridge:26.54,compound:{
        slopes:[[-.1963,-.17724,27.80907],[.2234,.18794,25.13982]],groups:[[0,1]],finish:'slate'}}};
  if(n===7006 && !old)
    return {...h,floors:1,adjoining:[{edge:0,start:0,end:6.25,top:24.72},
      {edge:2,start:0,end:6.1,top:24.54}],
      lidar:{eaves:21.74,ridge:23.48,compound:{
        slopes:[[.32457,-.41176,25.23063],[-.28767,.37198,21.73156]],groups:[[0,1]]}}};
  return h;
}

export function bacalhauFront(h:House,look:Look):Look {
  if(h.seed!==1987419663 || h.front?.profile?.eaves!==24.72 ||
      !h.front.profile.measured || parcel(h)!==5263) return look;
  const floors=[2.04,1.83,1.83];
  return {...look,floors,wide:.08,holes(s,i,l) {
    return look.holes(s,i,l).map(o=>({...o,y0:Math.min(o.y0,i ? .4 : .75),y1:i?1.52:1.88}));
  }};
}

