import { onFloor } from './sameFloor.ts';
import type { House, P, RoofPanel, RoofPlane } from './city.ts';

// Terreiro do Marmeleiro, 2026. Directions are tied to the current
// surveyed walls; the small square is hidden from both street approaches.
export function marmeleiroPlot(h: House): House {
  if (![1946880628,2083951169,793220435,1858395004].includes(h.seed) ||
      !h.outline || h.front || h.courts || h.streetWalls || h.lidar?.parts || h.lidar?.compound) return h;
  const r=h.outline,[a,b]=r,x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);
  const v=(u:number,t:number):P=>[(u*x+t*z)/l,(u*z-t*x)/l];
  const at=(u:number,t:number):P=>{
    const [dx,dz]=v(u,t);
    return [a[0]+dx,a[1]+dz];
  };
  const light=(u:number,t:number,w:number,d:number):RoofPanel=>({
    kind:'skylight',corner:at(u-w/2,t-d/2),across:v(w,0),up:v(0,d),
  });
  const stack=(u:number,t:number,w:number,d:number,y:number)=>({
    chimney:true,ring:[at(u,t),at(u+w,t),at(u+w,t+d),at(u,t+d)],plane:[0,0,y] as RoofPlane,
  });
  switch(h.seed) {
    case 1946880628: {
      if (h.lidar || a[0]!==-362.4 || r.length!==8 || !onFloor(h,20.04)) break;
      const step:P=[(r[3][0]+r[4][0])/2,(r[3][1]+r[4][1])/2],inner=at(4.79,7.06);
      return {...h,floors:2,adjoining:[{edge:2,start:0,end:3.25,top:29.1},{edge:3,start:0,end:4.57,top:29.1}],
        lidar:{previous:h.floors,eaves:26.62,ridge:28.84,parts:[
        {ring:[a,b,r[2],r[3],step,inner,r[5],r[6],r[7]],edges:[0,1,2,3,-1,-1,5,6,7],
          eaves:26.62,ridge:28.84,planes:[[.228,.3127,26.6159],[-.0974,-.2629,30.3311]]},
        {ring:[step,r[4],r[5],inner],edges:[3,4,-1,-1],eaves:24.06,ridge:25.85,
          storeys:[4.02],planes:[[...v(-.02,-.7),25.76]]},
      ]}};
    }
    case 2083951169:
      if (a[0]===-378.6 && h.lidar?.eaves===26.3 && !h.lidar.planes)
        return {...h,lidar:{eaves:25.9,ridge:27.41,compound:{
          slopes:[[-.2448,-.1754,25.8635],[.2687,.17,28.8708]],groups:[[0,1]],
          panels:[light(1.6,3.54,.66,.97)],caps:[stack(1.65,6.76,.61,.6,27.61)]}}};
      // The outline has since moved 20 cm and brought its own two slopes.
      if (a[0]===-378.8 && h.lidar?.eaves===25.93 && h.lidar.planes?.length===2)
        return {...h,lidar:{...h.lidar,planes:undefined,compound:{slopes:h.lidar.planes,groups:[[0,1]],
          panels:[light(1.6,3.54,.66,.97)],caps:[stack(1.65,6.76,.61,.6,27.61)]}}};
      break;
    case 793220435:
      // The town now starts this outline at the lower street corner, and its
      // walls moved. Openings, stacks and the joint keep the surveyed corner,
      // the two slopes are fitted again to the same survey.
      if (a[0]===-373.6 && r.length===4) {
        const seen=marmeleiroPlot({...h,outline:[r[1],r[2],r[3],r[0]]}),roof=seen.lidar?.compound;
        if (!roof) break;
        return {...seen,outline:r,adjoining:seen.adjoining?.map(j=>({...j,edge:(j.edge+1)%4})),
          lidar:{...seen.lidar!,compound:{...roof,slopes:[[-.36,-.358,27.12],[-.3217,.3171,31.3]]}}};
      }
      if ((a[0]===-367 || a[0]===-366.8) && h.lidar?.eaves===27.5 && !h.lidar.planes)
        return {...h,adjoining:[{edge:2,start:0,end:3.55,top:29.35}],lidar:{eaves:27.28,ridge:29.72,compound:{
          slopes:[[-.4033,-.4178,27.005],[-.3217,.3171,27.1296]],groups:[[0,1]],
          panels:[light(3.43,7.75,.53,.56)],caps:[stack(4.2,3.8,.52,1,31.08),stack(4.26,7.61,.45,.65,30.61)]}}};
      break;
    case 1858395004:
      if (a[0]===-377 && h.lidar?.planes?.length===2 && h.lidar.eaves===28.28)
        return {...h,adjoining:[{edge:3,start:5.82,end:10.41,top:27.42}],lidar:{...h.lidar,planes:undefined,compound:{
          slopes:h.lidar.planes,groups:[[0,1]],caps:[stack(-.92,9.21,.64,.77,30.1),stack(1.91,8.48,.57,.67,30.55)]}}};
  }
  return h;
}
