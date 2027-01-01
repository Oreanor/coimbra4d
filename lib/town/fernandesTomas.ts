import { onFloor } from './sameFloor.ts';
import type { CompoundRoof, House, P } from './city.ts';

// Rua Fernandes Tomás, dossier 176. Eaves are absolute, slopes start at vertex 0.
function eastWing(): CompoundRoof {
  const caps: NonNullable<CompoundRoof['caps']> = [];
  const at=(u:number,v:number):P=>[-242.5-.17*u+.985*v,64.5+.985*u+.17*v];
  for (const u of [1.82,5.04,8.35,11.56]) {
    caps.push({
      ring:[at(u+.64,.58),at(u+.64,3.04),at(u-.64,3.04),at(u-.64,.58)],
      plane:[0,0,55.8],gable:.33,dormer:true,
    });
  }
  caps.push({chimney:true,plane:[0,0,58.17],
    ring:[[-236.45,71.35],[-236.57,71.91],[-235.98,72.04],[-235.86,71.48]]});
  caps.push({chimney:true,plane:[0,0,58.16],
    ring:[[-228.18,72.16],[-228.41,72.73],[-227.62,73.07],[-227.38,72.5]]});
  caps.push({chimney:true,plane:[0,0,57.11],
    ring:[[-233.44,77.03],[-233.97,78.51],[-233.37,78.72],[-232.84,77.24]]});
  return {
    slopes:[[.45,.085,54.47],[-.445,-.126,60.81],[-.156,.46,56.15],[.145,-.452,58.06]],
    groups:[[0,1],[0,2,3]],caps,
  };
}

export function fernandesPlot(h:House): House {
  if (h.seed===1896092507 && h.lidar?.eaves===56.7 && h.outline?.length===4 && !h.adjoining)
    return {...h,adjoining:[{edge:2,start:0,end:1.42,top:54.83}]};
  // Full party walls on the Beco das Cruzes side. The two neighbours of
  // 4705 meet at z=132.5, 4.1 m from the start of its rear edge.
  if (h.outline?.length===4 && !h.front && !h.adjoining && !h.lidar?.parts && !h.lidar?.compound) {
    if (h.seed===958074699 && h.lidar?.eaves===57.6) return {...h,
      adjoining:[{edge:2,start:0,end:4.1,top:58.36},{edge:2,start:4.1,end:6.8,top:57.88}],
      lidar:{eaves:56.82,ridge:59.48,compound:{
        slopes:[[.417,.018,57.25],[-.366,-.027,61.234]],groups:[[0,1]],
        panels:[{kind:'skylight',corner:[-245.56,131.83],across:[0,.48],up:[-.68,0]}],
      }}};
    if (h.seed===1610029042 && h.lidar?.eaves===52.9) {
      const [a,b,c,d]=h.outline, north:P=[-251.5,135.804], south:P=[-251.5,140.2];
      // Separate tile fields overlap in plan at the 1.35 m step.
      // The rear wing of 5191 occupies the entire east wall.
      return {...h,lidar:{eaves:52.47,ridge:55.74,parts:[
        {ring:[a,b,south,north],edges:[0,-1,-1,-1],eaves:52.47,ridge:53.14,
          planes:[[.33,.007,52.48]]},
        {ring:[north,south,c,d],edges:[-1,-1,-1,-1],eaves:54.47,ridge:55.74,
          planes:[[.226,-.005,54.50]]},
      ]}};
    }
  }
  if (!h.outline || h.lidar || h.streetWalls || h.front?.profile || h.adjoining) return h;
  switch(h.seed) {
    case 1370393091:
      if (h.outline.length===8 && onFloor(h,40.72)) return {...h,adjoining:[
        {edge:6,start:0,end:3.81,top:51.08},{edge:6,start:3.81,end:7.03,top:51.39},
        {edge:7,start:0,end:2.81,top:51.39},{edge:7,start:2.81,end:6.56,top:50.21},
      ]};
      break;
    case 456206461:
      if (h.outline.length===4 && onFloor(h,40.73)) return {...h,
        adjoining:[{edge:2,start:0,end:3.81,top:51.08}]};
      break;
    case 336773321:
      if (!h.front && h.floors===1 && onFloor(h,31.01)) return {...h,floors:2,
        adjoining:[{edge:2,start:0,end:5.27,top:37.72}],
        lidar:{eaves:37.9,ridge:39.59,compound:{slopes:[[.2822,.0733,39.582]],groups:[[0]]}}};
      break;
    case 372345766:
      if (h.front?.bays===2 && onFloor(h,40.71)) return {...h,floors:3,
        adjoining:[{edge:2,start:0,end:3.23,top:51.45}],
        lidar:{eaves:49.44,ridge:51.32,compound:{
          slopes:[[.2594,.084,49.444]],groups:[[0]],
          panels:[{kind:'skylight',corner:[-241.1,87.05],across:[-.06,.46],up:[.51,.1]}],
        }}};
      break;
    case 1070902167:
      if (h.front?.bays===3 && h.outline.length===4 && onFloor(h,38.11)) {
        const [a,b,c,d]=h.outline;
        const street:P=[-246.075,70.8], yard:P=[-254.4625,69];
        // The narrow southern wing gets one bay, the wider front the other two.
        return {...h,floors:3,front:{...h.front,bays:2},lidar:{eaves:45.44,ridge:49.47,parts:[
          {ring:[a,street,yard,d],edges:[0,-1,2,-1],eaves:47.61,ridge:49.47,
            planes:[[-.408,-.062,47.664],[.398,.066,51.087]],
            panels:[{kind:'skylight',corner:[-253.98,71.06],across:[.07,-.33],up:[2.15,.46]}]},
          {ring:[street,b,c,yard],edges:[0,-1,2,-1],eaves:45.44,ridge:47.55,
            planes:[[-.388,-.056,45.556],[.291,.08,48.619]]},
        ]}};
      }
      break;
    case 774902:
      if (!h.front && h.floors===1 && onFloor(h,36.34)) return {...h,floors:5,
        adjoining:[{edge:1,start:0,end:4.14,top:54.71},{edge:0,start:3.74,end:4.14,top:56.7}],
        lidar:{eaves:53.51,ridge:54.95,compound:{
          slopes:[[-.021,.39,55.19],[.045,-.54,54.29],[.57,.07,53.79]],groups:[[0,1,2]],
        }}};
      break;
    case 1746274510:
      if (!h.front && h.floors===1 && onFloor(h,36.07) && h.outline.length===6) {
        const [a,b,c,d,e,f]=h.outline, seam:P=[-261.102,83.7];
        return {...h,floors:4,lidar:{eaves:47.12,ridge:50.58,parts:[
          {ring:[a,seam,d,e,f],edges:[0,-1,-1,-1,-1],eaves:47.12,ridge:49.01,
            planes:[[.342,.067,47.22]]},
          {ring:[seam,b,c,d],edges:[0,-1,-1,-1],eaves:49.74,ridge:50.58,
            planes:[[.215,.034,49.8]]},
        ]}};
      }
      break;
    case 649347526:
      if (!h.front) return {...h,floors:2,
        adjoining:[{edge:0,start:0,end:5.26,top:35.8,entry:2.08}],
        lidar:{eaves:37.72,ridge:41.5,compound:{
          slopes:[[.522,.19,43.07],[-.497,-.158,39.89],[-.14,.45,38.96]],groups:[[0,1,2]],
          panels:[
            {kind:'skylight',corner:[-263.24,72.18],across:[.51,.15],up:[-.18,.6]},
            {kind:'skylight',corner:[-264.27,73.86],across:[.16,-.45],up:[.5,.18]},
          ],
        }}};
      break;
    case 370369663:
      if (h.front?.wall==='red' && h.front.bays===2 && !h.front.ground) return {
        ...h,floors:4,front:{...h.front,from:2026,ground:'dd',groundWeights:[.83,1.17],
          pairedDoors:[2],rows:['rr','rr','rr'],pane:'sash',frame:'white',band:'stone',upperHalf:1.04,
          profile:{fullDepth:true,eaves:49.04,ridge:51.51,measured:{outline:h.outline,roof:{
            slopes:[[.404,.055,53.46],[-.491,-.074,49.03]],groups:[[0,1]],
            panels:[
              {kind:'skylight',corner:[-253.05,64.66],across:[.29,-1.62],up:[1.55,.28]},
              {kind:'skylight',corner:[-252.49,61.51],across:[.3,-1.59],up:[1.55,.29]},
              {kind:'skylight',corner:[-245.4,62.94],across:[-.15,1.55],up:[-.73,-.08]},
            ],
            caps:[-247.18,-246.39].map(x=>({chimney:true,plane:[0,0,51.88],
              ring:[[x-.31,59.42],[x-.4,60.15],[x+.26,60.23],[x+.35,59.5]]})),
          }}},
        },
      };
      break;
    case 1007020521:
      if (h.front?.bays===6) return {...h,front:{...h.front,from:2026,profile:{
        fullDepth:true,eaves:54.47,ridge:57.46,measured:{outline:h.outline,roof:eastWing()},
      }}};
  }
  return h;
}
