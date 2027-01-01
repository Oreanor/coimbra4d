import type { House, P, RoofPanel, RoofPlane } from './city.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';

const lots = new Set([597480991,214137473,1311723940,500467337,1379394395,715622508,1010546945,1442242581,1325402866,1770716045,1985058586,2048195104,1151226830]);

// Rua Moreno, 2026. DGT planes are relative to the first vertex of
// each ring. Keep the two levels along Sofia and the lower west wing.
export function morenoPlot(h:House):House {
  if (!lots.has(h.seed) || !h.outline || h.streetWalls || h.lidar?.compound || h.lidar?.parts) return h;
  const [a,b,c,d,e,f,g,k]=h.outline;
  const mask=(edge:number,start:number,end:number,top:number)=>{
    h={...h,adjoining:[...(h.adjoining??[]),{edge,start,end,top}]};
  };
  switch(h.seed) {
    case 1985058586: if (h.front?.ground==='wsd') mask(2,0,8.84,27.45); break;
    case 1311723940: mask(3,0,8.34,26.24); break;
    case 2048195104: mask(3,.72,2.29,28.44); break;
    case 1151226830: mask(2,0,5.39,29); break;
    case 1325402866: mask(2,0,3.55,30.61); break;
    case 1770716045: mask(2,0,3.62,30.61); break;
  }
  if (h.seed===597480991 && a[0]===-422.2 && h.front?.ground==='-' && !h.front.profile)
    return {...h,front:{...h.front,bare:true,plinth:'white',low:'white',profile:{eaves:21.52,ridge:24.48,fullDepth:true,measured:{
      outline:h.outline,roof:{slopes:[[.0882,-.4507,25.94726],[-.0398,.3222,23.31326]],groups:[[0,1]]}
    }}}};
  // 3394: one long slope down to the lane from the wall of the tall neighbour, 96 of 110
  // points within 0.3 m, and a small hip over the street front. CMC 2021 and 2024 show the same.
  if (h.seed===1985058586 && a[0]===-398 && h.front?.ground==='wsd' && h.front.profile && !h.front.profile.measured)
    return {...h,front:{...h.front,profile:{...h.front.profile,fullDepth:true,measured:{
      outline:h.outline,roof:{slopes:[[.248,-.191,27.06],[.288,.306,24.95]],groups:[[0,1]]}
    }}}};
  if (h.front) return h;
  const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);
  const local=(u:number,v:number):P=>[a[0]+(x*u+z*v)/l,a[1]+(z*u-x*v)/l];
  const light=(u:number,v:number,w:number,r:number):RoofPanel=>({
    kind:'skylight',corner:local(u,v),across:[w*x/l,w*z/l],up:[r*z/l,-r*x/l]
  });
  if (h.seed===2048195104 && h.lidar?.planes?.length===2 && h.lidar.eaves===27.49) {
    const {planes,...lidar}=h.lidar;
    return {...h,lidar:{...lidar,compound:{slopes:planes,groups:[[0,1]],
      panels:[light(1.81,2.52,.62,.75),light(.42,4.52,.56,.57),light(1.45,8.65,.67,-.93)],
      caps:[{ring:[local(2.93,9),local(3.62,9),local(3.62,9.82),local(2.93,9.82)],plane:[0,0,30.23],chimney:true,inferred:true}]
    }}};
  }
  if (h.lidar?.planes) return h;
  const mix=(p:P,q:P,t:number):P=>[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])];
  const offset=(p:P,[dx,dz,y]:RoofPlane):RoofPlane=>[dx,dz,y+(p[0]-a[0])*dx+(p[1]-a[1])*dz];
  switch(h.seed) {
    case 214137473:
      if (!h.lidar && a[0]===-396.2) return {...h,floors:1,lidar:{eaves:24.22,ridge:27.44,compound:{
        slopes:[[.2231,-.1902,24.2254],[.3884,-.2807,23.1249]],groups:[[0],[1]],panels:[light(2.03,5.1,.55,.69)]
      }}};
      break;
    case 1311723940:
      if (!h.lidar && a[0]===-392.1) return {...h,floors:1,front:{from:2026,wall:'white',bays:3,ground:'aia',entryHeads:'a-a',
        profile:{eaves:22.49,ridge:25.48,fullDepth:true,measured:{outline:h.outline,
          roof:{slopes:[[.1968,-.2569,22.7097]],groups:[[0]]}}}}};
      break;
    case 500467337:
      if (!h.lidar && a[0]===-381.1) return {...h,floors:1,lidar:{eaves:23.18,ridge:26.22,
        planes:[[-.28,.2247,28.5855],[.3441,-.2803,23.1767]]}};
      break;
    case 1379394395: {
      if (h.lidar?.eaves!==27.9 || h.outline.length!==8) break;
      const p=local(2.84,0),q=local(3.35,7.63),r=mix(b,c,.78);
      return {...h,lidar:{eaves:26.21,ridge:31.7,parts:[
        {ring:[a,p,q,g,k],edges:[0,-1,-1,6,7],eaves:26.21,ridge:27.92,planes:[[.151,-.164,26.21]]},
        {ring:[p,b,r,q],edges:[0,1,-1,-1],eaves:28.2,ridge:29.77,planes:[
          offset(p,[.3108,.3445,26.9273]),offset(p,[-.335,-.3219,32.7928]),offset(p,[.27,-.296,28.38])]},
        {ring:[q,r,c,d,e,f,g],edges:[-1,1,2,-1,4,5,-1],eaves:29.83,ridge:31.7,
          windowSpan:{edge:4,start:0,end:0,above:30.28},
          planes:[offset(q,[.1742,-.1258,28.1096])]}
      ]}};
    }
    case 715622508: {
      if (h.lidar?.eaves!==35.9 || h.outline.length!==4) break;
      const p=mix(b,c,.35),q=mix(a,d,.331);
      return {...h,lidar:{...h.lidar,eaves:35.06,parts:[
        {ring:[a,b,p,q],edges:[0,1,-1,3],eaves:35.06,ridge:35.76,finish:'gravel',planes:[[.187,-.1528,35.0563]],
          caps:[4.22,5.22,6.22,7.22,8.22,9.22,10.22].map(u=>({
            ring:[local(u-.21,.11),local(u+.21,.11),local(u+.21,.55),local(u-.21,.55)],plane:[0,0,36.25],chimney:true,inferred:true}))},
        {ring:[q,p,c,d],edges:[-1,1,2,3],eaves:36.87,ridge:37.91,finish:'gravel',
          windowSpan:{edge:2,start:0,end:0,above:34.35},planes:[offset(q,[.1656,-.1361,36.3749])]}
      ]}};
    }
    case 1010546945:
      if (h.lidar?.eaves===30.4) return {...h,lidar:{...h.lidar,eaves:29.93,compound:{
        slopes:[[-.3277,.2766,29.9267],[.2014,-.2104,33.3019]],groups:[[0,1]],
        caps:[{ring:[local(-.47,4.18),local(3.61,4.18),local(3.23,6.97),local(-.78,6.97)],plane:[0,0,33.01],tiled:true},
          {ring:[local(-.94,7.44),local(.04,7.44),local(.04,9.21),local(-.94,9.21)],plane:[0,0,31.62]}]
      }}};
      break;
    case 1442242581:
      if (h.lidar?.eaves===28.8) return {...h,lidar:{...h.lidar,eaves:28.25,planes:[[-.2323,.1857,28.2459],[.2781,-.2095,31.9313]]}};
      break;
    case 1325402866:
      if (h.lidar?.eaves===27.7) return {...h,lidar:{...h.lidar,eaves:27.13,planes:[[-.3146,.3244,27.1229],[.3744,-.334,32.7382]]}};
      break;
    case 1770716045:
      if (h.lidar?.eaves===29.8) return {...h,lidar:{...h.lidar,eaves:29.12,planes:[[-.2004,.3721,29.1137],[.2742,-.3721,34.4882]]}};
      break;
  }
  return h;
}

// Adro, March 2022. The heights of the two arch fragments are approximate.
export function santaJustaTrim(kit:MeshKit,h:House) {
  if (!h.outline || h.front?.ground!=='-') return;
  const [[x,z],[u,v]]=h.outline,l=Math.hypot(u-x,v-z);
  const face=facade(kit,(x+u)/2,(z+v)/2,(z-v)/l,(u-x)/l),saved=kit.material;
  for (const o of [{u:-1.67,half:.69,y0:20.69,spring:22.57,rise:.69},
                   {u:2.22,half:1.55,y0:18.74,spring:18.86,rise:1.06}]) {
    kit.material='limeSmoke';
    face.fill(o,.012,20);
    kit.material='stoneAnca';
    face.surround(o,.18,.13,20);
  }
  kit.material=saved;
}
