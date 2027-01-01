import { onFloor } from './sameFloor.ts';
import type { House, P, CompoundRoof } from './city.ts';

// Praça 8 de Maio. CMC 2021/24 shows the coverings behind the straight
// street cornices. The two narrow plots have no common roof datum.
export function maioPlot(h: House): House {
  const f=h.front, r=h.outline;
  if (!r || r.length!==4 || !f || f.from!==2026 || f.profile || h.lidar || h.streetWalls) return h;
  if (h.seed===1178387750 && onFloor(h,19.75) && f.rows?.join('/')==='ww/ll/ll') {
    const roof:CompoundRoof={
      finish:'tile',slopes:[[.23,-.073,32.95]],groups:[[0]],
      caps:[{ring:[r[0],r[1],[-302.29,-223.89],[-305.47,-222.5]],
        plane:[0,0,33.59],finish:'white'}],
    };
    return {...h,front:{...f,rows:['ww','ll','T'],
      ribbonRows:{3:{0:{span:[.055,.945],panes:4,height:[.16,.83],frame:'white',recess:.07}}},
      profile:{eaves:32.84,ridge:33.59,measured:{outline:r,roof}}}};
  }
  if (h.seed===1743333451 && onFloor(h,19.76) && f.rows?.join('/')==='a/ww/ww') {
    const roof:CompoundRoof={
      finish:'gravel',slopes:[[.39,.025,32.13],[0,-.045,32.31],[0,0,31.42]],
      groups:[[0,1],[2]],
      caps:[{ring:[r[0],r[1],[-305.47,-222.52],[-308.65,-220.72]],
        plane:[0,0,32.74],finish:'white'}],
      panels:[{kind:'skylight',corner:[-308.61,-222.07],across:[.72,-.23],up:[-.24,-.8]}],
    };
    return {...h,front:{...f,profile:{eaves:31.39,ridge:32.74,measured:{outline:r,roof}}}};
  }
  if (h.seed===765011182 && onFloor(h,20.53) && f.setbackDepth===.58 && !h.adjoining) {
    const side=f.sides?.[3];
    const sides=side?.ground==='ps' ? {...f.sides,3:{...side,
      shopfronts:{...side.shopfronts,2:{...side.shopfronts?.[2],step:true}}}} : f.sides;
    return {...h,front:{...f,sides,profile:{eaves:34.93,ridge:36.64}},
      adjoining:[{edge:2,start:0,end:12,top:33.55}]};
  }
  return h;
}

export function maioAttic(h:House, r:P[]):CompoundRoof|undefined {
  if (h.seed!==765011182 || h.front?.profile?.eaves!==34.93 ||
      r.length!==4 || Math.hypot(r[0][0]+294.85,r[0][1]+228.12)>.01) return;
  return {
    slopes:[[-.274,.135,34.94],[.338,-.167,38.576],[-.152,-.23,35.448]],groups:[[0,1,2]],
    caps:[{ring:[[-304.06,-228.05],[-302.82,-228.61],[-303.72,-230.58],[-304.96,-230.02]],
      plane:[0,0,38.08],chimney:true,finish:'slate'}],
  };
}
