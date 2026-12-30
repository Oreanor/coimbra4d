import type { House, P, CompoundRoof } from './city.ts';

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
    caps:[dormer(4.45),dormer(10.35),stack(2.57,1.52,81.56),
      stack(13.78,1.42,81.47),stack(16.58,10.64,82.78)],
    panels:[{kind:'skylight',corner:at(.08,5.97),across:[3.74,.5],up:[-.18,1.35],count:3},
      {kind:'skylight',corner:at(10.1,15.95),across:[3.71,.49],up:[-.23,1.7],count:3}],
  };
}

// CMC inventory 16–20, pp. 3–4. Coordinates along the square and towards Cabido.
export function largoSePlot(h: House): House {
  if (h.seed===1094881539 && h.lidar?.eaves===79.8 && h.lidar.ridge===83.3 &&
      !h.lidar.planes && !h.lidar.compound && !h.lidar.parts && !h.adjoining &&
      h.outline?.length===9 && !h.front && !h.streetWalls) {
    return {...h,adjoining:[{edge:4,start:0,end:7.35,top:80.9},
      {edge:5,start:0,end:9.15,top:81.56}],
      lidar:{...h.lidar,ridge:82.86,compound:northDormers()}};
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
