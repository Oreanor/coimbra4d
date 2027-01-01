import type { House, P, CompoundRoof, RoofPart, RoofPlane } from './city.ts';
import { compoundFaces } from './roofPlanes.ts';

/** The lowest point of a measured roof on its own walls: they stop there and do not show over the tiles. */
function roofFoot(ring:P[],{slopes,groups}:CompoundRoof) {
  return Math.floor(100*Math.min(...compoundFaces(ring,{slopes,groups}).flatMap(({outline,plane})=>
    outline.map(([x,z])=>plane[2]+plane[0]*(x-ring[0][0])+plane[1]*(z-ring[0][1])))))/100;
}

// The two dormers face the rear terrace, not the square.
function northDormers(): CompoundRoof {
  const at=(u:number,v:number):P=>[-87.4+.9913*u-.1318*v,4.8+.1318*u+.9913*v];
  const dormer=(u:number)=>({
    ring:[at(u-.61,.96),at(u-.61,3.54),at(u+.61,3.54),at(u+.61,.96)],
    plane:[0,0,81.47] as const,gable:.44,tiled:true,dormer:true,
  });
  const stack=(u:number,v:number,top:number)=>({
    ring:[at(u-.28,v-.28),at(u-.28,v+.28),at(u+.28,v+.28),at(u+.28,v-.28)],
    plane:[0,0,top] as const,chimney:true,inferred:true,
  });
  return {
    slopes:[[-.109,.694,91.918],[.175,-.773,73.807],[.379,.044,84.193],
      [-.243,-.008,82.459],[-.037,-.391,80.294],[-.61,-.075,84.15],
      [.09,.01,81.46]],
    groups:[[0,1,5],[0,2,3,4,5],[0,4,5,6]],
    // A dark glazed lean-to lies in the roof over the terrace: a metre below the tiles beside it (LO-174361, CMC 2024).
    caps:[{ring:[at(7.4,9.9),at(7.4,15.1),at(10.3,15.1),at(10.3,9.9)],plane:[0,0,81.5],sunken:true,finish:'glassRoof'},
      dormer(4.45),dormer(10.35),stack(2.57,1.52,81.56),
      stack(13.78,1.42,81.47),stack(16.58,10.64,82.78)],
    panels:[{kind:'skylight',corner:at(.08,5.97),across:[3.74,.5],up:[-.18,1.35],count:3},
      {kind:'skylight',corner:at(10.1,15.95),across:[3.71,.49],up:[-.23,1.7],count:3}],
  };
}

// No 944. Five planes fitted to LO-174361 (DGT, summer 2024), scatter 4 to 10 cm: a shed along the lane side falling
// to the court, a gabled body on the square, a lower gabled wing behind the court and a low roof at the back corner.
// Heights are absolute at the first corner of the plot.
const VELHA_944=215731754, NEAR:RoofPlane=[.157,-.259,72.6], BACK:RoofPlane=[-.183,.296,77.92], LANE:RoofPlane=[-.159,.21,73.41],
  YARD:RoofPlane=[.186,-.213,70.04], LOW:RoofPlane[]=[[.156,.238,72.35],[-.195,-.166,68.45],[-.311,.236,69.48]];
/** A wing under measured planes, given at one corner `a` of the plot. Its walls stop at the lowest tile. */
export const measuredWing=(a:P)=>(ring:P[],edges:number[],slopes:RoofPlane[],groups?:number[][]):RoofPart=>{
  const planes=slopes.map(([u,v,y]):RoofPlane=>[u,v,y+u*(ring[0][0]-a[0])+v*(ring[0][1]-a[1])]);
  const heights=compoundFaces(ring,{slopes:planes,groups:groups??[planes.map((_,q)=>q)]}).flatMap(({outline,plane})=>
    outline.map(([x,z])=>plane[2]+plane[0]*(x-ring[0][0])+plane[1]*(z-ring[0][1])));
  return {ring,edges,planes,groups,eaves:Math.floor(Math.min(...heights)*100)/100,ridge:Math.ceil(Math.max(...heights)*100)/100};
};
function velhaParts([a,b,c,d,e,f,g,h,i,j]:P[],[k,l,m,n]:P[]):RoofPart[] {
  const wing=measuredWing(a);
  // The first metre behind the square is one strip, so that its elevation stays whole: the near plane is the lowest all along it.
  // Behind it the body on the square ends over against the court.
  const west:P=[-144.17,-2.25],east:P=[-132.35,4.52],front:P=[-137.93,1.32],rear:P=[-130.21,-11.06],o:P=[-149.14,-8.75],q:P=[-146.2,-11],r:P=[-142.7,-7.3],s:P=[-139.6,-9.5],t:P=[-143,-12.7];
  return [
    wing([a,b,east,west],[0,1,-1,9],[NEAR]),
    wing([front,east,c,rear,l,m],[-1,1,2,-1,-1,-1],[NEAR,BACK]),
    wing([west,front,m,n,r,q,o],[-1,-1,-1,-1,-1,-1,9],[LANE,NEAR]),
    wing([rear,d,e,f,t,s,k,l],[2,3,4,-1,-1,-1,-1,-1],[YARD,BACK]),
    wing([f,g,h,i,j,o,q,r,n,k,s,t],[5,6,7,8,9,-1,-1,-1,-1,-1,-1,-1],LOW,[[0,1],[2]]),
  ];
}
/** The low roof of no 944 has its own storeys. The rows of the square do not reach it. */
export const isVelhaLow=(h:House,wing:RoofPart)=>h.seed===VELHA_944 && wing.edges[0]===5;
/** Tops of the four court walls of no 944, side by side with the court ring. */
export const velhaCourt=(h:House,wings:RoofPart[])=>h.seed===VELHA_944 && wings.length===5 ?
  [wings[3].eaves,wings[1].eaves,wings[2].eaves,wings[4].eaves] : undefined;

// CMC inventory 16–20, pp. 3–4. Coordinates along the square and towards Cabido.
export function largoSePlot(h: House): House {
  // No 4211: the back wall meets no 1022 from 8.75 m on. The second stack stands in the same survey, near the lane end.
  if (h.seed===913364332 && !h.adjoining && !h.streetWalls && h.outline?.length===5 && h.lidar?.compound?.caps?.length===1) {
    const {compound}=h.lidar,x=-142.5,z=56.5,w=.28;
    return {...h,adjoining:[{edge:3,start:8.75,end:15.13,top:73.9}],lidar:{...h.lidar,compound:{...compound,caps:[...compound.caps!,
      {ring:[[x-w,z-w],[x-w,z+w],[x+w,z+w],[x+w,z-w]],plane:[0,0,76.62],chimney:true}]}}};
  }
  if (h.seed===VELHA_944 && !h.lidar && !h.streetWalls && !h.adjoining && h.outline?.length===10 && h.courts?.rings.length===1) {
    const parts=velhaParts(h.outline,h.courts.rings[0]);
    // The lane side stands against nos 4097 and 2811 along its whole length.
    return {...h,adjoining:[{edge:9,start:0,end:4.9,top:72.49},{edge:9,start:4.9,end:14.98,top:73.6}],
      lidar:{eaves:72.6,ridge:75.4,openingEaves:72.6,parts}};
  }
  if (h.seed===1094881539 && h.lidar?.eaves===79.8 && h.lidar.ridge===83.3 &&
      !h.lidar.planes && !h.lidar.compound && !h.lidar.parts && !h.adjoining &&
      h.outline?.length===9 && !h.front && !h.streetWalls) {
    return {...h,adjoining:[{edge:4,start:0,end:7.35,top:80.9},
      {edge:5,start:0,end:9.15,top:81.56}],
      lidar:{...h.lidar,eaves:roofFoot(h.outline,northDormers()),ridge:82.86,compound:northDormers()}};
  }
  if (h.seed!==1091680824 || h.front?.bays!==4 || h.front.profile || h.front.rows ||
      h.lidar || h.streetWalls || h.outline?.length!==9) return h;
  const [a,b]=h.outline, span=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const x=(b[0]-a[0])/span,z=(b[1]-a[1])/span;
  const vec=(u:number,v:number):P=>[x*u+z*v,z*u-x*v];
  const at=(u:number,v:number):P=>[a[0]+x*u+z*v,a[1]+z*u-x*v];
  const stack=(u:number,v:number,w:number,height:number)=>({
    ring:[at(u-w,v-w),at(u+w,v-w),at(u+w,v+w),at(u-w,v+w)],
    chimney:true,inferred:true,plane:[0,0,height] as const,
  });
  const roof:CompoundRoof={
    slopes:[[.104,-.48,78.193],[-.067,.385,83.25],[.38,.184,78.57],
      [.429,.123,72.81],[-.393,-.131,91.324],[.017,-.09,81.04]],
    groups:[[0,1,2],[0,3,4,5]],
    panels:[
      {kind:'skylight',corner:at(6.26,2.52),across:vec(1.53,0),up:vec(0,1.42)},
      {kind:'skylight',corner:at(23.95,7.03),across:vec(2.36,0),up:vec(0,1.75),count:3},
    ],
    caps:[stack(2.13,2.74,.22,79.98),stack(11.45,7.46,.36,81.92),
      stack(14.86,7.18,.27,82.04),stack(16.44,7.5,.28,82.13),
      stack(21.62,7.56,.38,82.08),stack(23.16,16.51,.34,83.18)],
  };
  return {...h,front:{
    ...h.front,from:2026,bays:7,wall:'white',band:'stone',frame:'timberDark',
    pane:'casement',ground:'wdwdddd',entryHeads:'ooooooo',pairedDoors:[2,4,5,6,7],
    entryHalf:.86,entryHeights:{1:3.64,2:3.68,3:3.64,4:3.68,5:3.68,6:3.68,7:3.68},
    pavementDoors:true,rows:['wwlllww','wwjjjww'],rowRise:[.68,.68],
    rails:'iron',railFinish:'oxblood',balconyLights:[2,3],transomRows:[2,3],
    storeyWeights:[4.9,4.52,4.41],upperHalf:.69,tall:true,roof:'eaves',
    profile:{eaves:78.2,ridge:82.65,measured:{outline:h.outline,roof,adjoining:[
      {edge:1,start:0,end:10.1,top:82.8},{edge:3,start:0,end:4.12,top:80.5},
      {edge:6,start:0,end:2.02,top:80.5},{edge:7,start:0,end:8.03,top:80.5},
    ]}},
  }};
}
