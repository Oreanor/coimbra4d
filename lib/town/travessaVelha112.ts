import { onFloor } from './sameFloor.ts';
import type { CompoundRoof, House, P } from './city.ts';

// 4949: the glazed gable covers only the first few metres of the attic.
export function velhaAttic(h: House, ring: P[]): CompoundRoof | undefined {
  if (h.seed!==1911045016 || h.front?.gableLights!==4 || h.front.profile?.eaves!==37.2 ||
      ring.length!==6 || Math.hypot(ring[0][0]+328.947,ring[0][1]+50.123)>.01) return;
  return {
    slopes:[[-.087,-.365,38.002],[.129,.402,43.486],
      [.453,-.137,37.98],[-.453,.137,40.29],[0,0,37.24]],
    groups:[[0,1],[2,3,1],[4]],
    panels:[-327.88,-327.25].map((x,i)=>({kind:'skylight',corner:[x,-55.97-i*.15],
      across:[.45,-.11],up:[-.12,-.49]})),
  };
}

// Travessa da Rua Velha, 2026. CMC 2021/24 and DGT roof grid.
export function travessaVelha(h:House): House {
  if (!h.outline || h.streetWalls || h.adjoining) return h;
  if (h.seed===1911045016 && h.front?.gableLights===4 && onFloor(h,19.52)) {
    // The full notch is the reverse of edge 2 of 2791, even at the setback.
    return {...h,adjoining:[{edge:4,start:0,end:1.87,top:37.1}]};
  }
  if (h.seed===1514695615 && !h.front && !h.lidar && onFloor(h,19.32) && h.w===2.2) {
    // Narrow low eave on the lane. The rear rises in a step instead
    // of dropping a storey as in the generated shop plan.
    return {...h,lidar:{eaves:26.94,ridge:31.6,compound:{
      slopes:[[.23,-.14,27.18],[16,-4,-23.5],[.39,-.08,28.59],[-.21,.04,33.23]],
      groups:[[0],[1,2,3]],
    }}};
  }
  if (h.seed===583031680 && !h.front && onFloor(h,20.8) && h.lidar?.ridge===31.4 &&
      !h.lidar.planes && !h.lidar.compound && !h.lidar.parts) {
    return {...h,lidar:{...h.lidar,eaves:29.78,ridge:31.74,
      compound:{slopes:[[-.025,-.278,31.89],[.05,.34,31.63]],groups:[[0,1]]}},
      adjoining:[{edge:0,start:3.05,end:6.17,top:31.18}]};
  }
  if (h.seed===2106338657 && onFloor(h,20.35) && h.front?.profile?.eaves===33.7) {
    // The sill of the top window clears the descending pitch of 7355.
    return {...h,adjoining:[{edge:7,start:0,end:6.17,top:30.81}]};
  }
  return h;
}
