import { onFloor } from './sameFloor.ts';
import type { House, P } from './city.ts';
import type { Look } from './houses.ts';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';

// 2598. The green finish and the low enclosing wall persist in both CMC
// orthophotos. Furniture on the terrace changes between flights.
export function ferreiraTerrace(kit:MeshKit,h:House) {
  if (h.seed !== 745671080 || h.lidar?.ridge !== 46.35 || !h.lidar.compound ||
      h.outline?.[0][0] !== -298.3 || h.outline[0][1] !== 172.2) return;
  const saved = kit.material, up = v3(0,1,0);
  const rim = [[-292.29,173.07],[-292.78,183.65],[-285.73,183.93],[-285.27,173.31]];
  kit.material = 'hedge';
  kit.fan(rim.map(([x,z]) => v3(x,46.38,z)),up);
  kit.material = 'white';
  for (const [i,[x,z]] of rim.entries()) {
    const [u,v] = rim[(i+1)%rim.length];
    kit.beam(v3(x,46.65,z),v3(u,46.65,v),.18,.74,up,[true,true]);
  }
  kit.material = saved;
}

// Only the procedural openings intersecting the adjacent mesh, in metres
// along the wall from its first vertex. Heights are absolute, after fitting
// the storeys. See dossiers/today/ferreira-borges for views and neighbours.
type Joint = { edge:number; a:P; b:P; start:number; end:number; top:number };
const joints = new Map<number,Joint[]>([
  [1558586758, [ // 5658 against 868588419
    {edge:2,a:[-265.3,3.4],b:[-264.8,-.7],start:1.41,end:4.13,top:43.57}
  ]],
  [598432944, [ // 1674 against 831192586
    {edge:10,a:[-265.3,-27.6],b:[-265.3,-29.9],start:0,end:2.3,top:50.49}
  ]],
  [868588419, [ // 4140, reverse of 5658 and the high wall of 1496646616
    {edge:0,a:[-264.8,-4.8],b:[-265.3,6.2],start:4.08,end:8.23,top:43.12},
    {edge:2,a:[-259.3,7.1],b:[-258.9,-6.6],start:0,end:13.71,top:48.7}
  ]],
  [1320891522, [ // 2442 against 2144336017
    {edge:2,a:[-269.8,54.5],b:[-268,48.1],start:0,end:6.65,top:43.9},
    {edge:3,a:[-268,48.1],b:[-268.5,40.8],start:0,end:5.92,top:44.7}
  ]],
  [697140260, [ // 4663 against 1005859649
    {edge:2,a:[-273.5,84.6],b:[-272.1,79.1],start:0,end:1.15,top:39.96}
  ]],
  [630795133, [ // 3313 against 645447816
    {edge:2,a:[-276.7,97.8],b:[-273.9,90.1],start:0,end:6.75,top:39.58}
  ]],
  [645447816, [ // 5134 against the rear of 4689
    {edge:0,a:[-276.7,97.8],b:[-267.1,101.5],start:0,end:4.7,top:44.82}
  ]],
  [1010786191, [ // 5925 against 1195275028
    {edge:2,a:[-277.6,106.5],b:[-276.7,102.9],start:0,end:2.41,top:39.01}
  ]],
  [331883425, [ // 2780 against the corner of 220323618
    {edge:2,a:[-281.7,142.5],b:[-279.9,132.5],start:8.43,end:10.16,top:42.62}
  ]],
  [1407843994, [ // 6841 above the low roof of 296229878
    {edge:2,a:[-306.3,100.6],b:[-308.1,105.1],start:0,end:4.85,top:37.39}
  ]],
  [477761809, [ // 6306 against 7617
    {edge:4,a:[-281.2,167.6],b:[-275.3,168.1],start:0,end:5.93,top:39.15}
  ]],
  [331821270, [ // 7617 above the lean-to of 6306
    {edge:2,a:[-275.3,168.1],b:[-281.2,167.6],start:0,end:5.93,top:36.01}
  ]],
  [1194707837, [ // 7144 faces 7617 for 4.63 m, then the lower 6306
    {edge:0,a:[-281.7,172.2],b:[-281.2,166.2],start:0,end:4.63,top:40.18}
  ]]
]);

export function ferreiraRear(h:House, look:Look):Look {
  // The rear of 5526 is fully backed by the much taller terrace at 2721.
  if (h.seed===562133784 && onFloor(h,21.14) && h.lidar?.eaves===26.4 &&
      !h.front && !h.streetWalls && !h.lidar.parts && h.outline?.length===4 &&
      h.outline[2][0]===-107.9 && h.outline[2][1]===393.4 &&
      h.outline[3][0]===-98.8 && h.outline[3][1]===401.1)
    return {...look,holes:(s,i,l)=>s.edge===2 ? [] : look.holes(s,i,l)};
  // Nº 348 (formerly roof record 60). Preserve the surveyed front, its
  // two pediments and the reviewed eave and ridge heights.
  if (h.seed===1634689117 && onFloor(h,22.85) && h.floors===5 && h.lidar?.eaves===42.3 &&
      h.lidar.ridge===46.2 && !h.lidar.parts && !h.lidar.compound && !h.lidar.planes &&
      !h.front && h.streetWalls?.[0]?.walls[0]?.pattern==='navarro' &&
      h.outline?.length===4 && h.outline.every(([x,z],i)=>{
        const [u,v]=[[-431,133.8],[-415.1,146.9],[-406.1,135.8],[-415.8,122]][i];
        return x===u && z===v;
      })) {
    const vector=(u:number,v:number):P=>[.772*u+.636*v,.636*u-.772*v];
    const point=(u:number,v:number):P=>{const [x,z]=vector(u,v);return [-431+x,133.8+z]};
    const light=(u:number,v:number,w=.63,d=.61)=>({kind:'skylight' as const,
      corner:point(u-w/2,v-d/2),across:vector(w,0),up:vector(0,d)});
    const stack=(u:number,v:number,w:number,d:number,y:number)=>({
      ring:[point(u,v),point(u+w,v),point(u+w,v+d),point(u,v+d)],chimney:true,
      plane:[0,0,y] as const,
    });
    return {...look,chimneys:0,dormer:false,jetty:0,boxDormers:undefined,
      roof:{...look.roof,form:'eaves',tile:'tile',compound:{
        slopes:[[.295,-.357,42.3],[-.293,.278,50.02]],groups:[[0,1]],
        panels:[...[3.15,7.37,11.12,14.72,17.92].map(u=>light(u,4.04)),
          light(7.95,9.12,1.96,1.1),light(15.26,9.07,1.96,1.1),light(11.29,13.15),light(17.65,12.07)],
        caps:[stack(8.02,12.47,1.56,1.22,46.56),stack(11.72,15.56,1.01,.66,46.56),
          stack(14.31,11.68,.78,.85,45.68)],
      }}};
  }
  // Grey sheet on the measured single pitch behind Avenida Emídio Navarro.
  if (h.seed===1939044133 && h.lidar?.planes?.length===1 && h.lidar.eaves===27.37 &&
      !h.lidar.compound && !h.lidar.parts && !h.front && !h.streetWalls && h.outline?.length===8 &&
      h.outline[0][0]===-486 && h.outline[0][1]===54.5)
    return {...look,roof:{...look.roof,tile:'lead'},holes(s,i,l){
      const row=look.holes(s,i,l);
      if (s.edge!==0) return row;
      // 4633 occupies the final 4.64 m. Keep the door and the window
      // beside it in the clear western bay, with both frames inside it.
      if (i!==0) return row.filter(o=>o.own || o.u+o.half+.1<3.22-l/2);
      return row.map(o=>o.own ? o : o.pane==='door' ? {...o,u:2.41-l/2} :
        {...o,u:.88-l/2,half:Math.min(.6,o.half)});
    }};
  // Rua dos Gatos, 2026. A continuous tiled roof crosses the plot line.
  // Rebase the two shared DGT planes at the first corner of each plot.
  if ((h.seed===302299788 || h.seed===883903345) && h.lidar && !h.lidar.parts &&
      !h.lidar.planes && !h.lidar.compound && !h.lidar.parapets && !h.front &&
      !h.courts && !h.streetWalls && !h.towers && h.outline) {
    const same=(points:number[][])=>h.outline!.length===points.length &&
      h.outline!.every(([x,z],i)=>x===points[i][0] && z===points[i][1]);
    const dx=h.outline[0][0]+323.6,dz=h.outline[0][1]-143;
    const west:[number,number,number]=[.253,.354,38.73+.253*dx+.354*dz];
    const east:[number,number,number]=[-.356,.287,35.67-.356*dx+.287*dz];
    if (h.seed===302299788 && onFloor(h,20.37) && h.floors===4 && h.lidar.eaves===36.2 &&
        same([[-323.6,143],[-327.8,138.4],[-334.6,143.9],[-330,148.5]]))
      return {...look,floors:[4.1,3.72,3.72,3.72],jetty:0,dormer:false,boxDormers:undefined,chimneys:0,tileLip:0,
        roof:{...look.roof,form:'eaves',tile:'tile',compound:{
          slopes:[west,east],groups:[[0,1]],
          caps:[{ring:[[-334.34,143.99],[-333.78,144.54],[-332.48,143.47],[-333.04,142.92]],
            plane:[0,0,39.99],chimney:true}],
          panels:[{kind:'skylight',corner:[-330.84,146.31],across:[1.03,-.74],up:[.34,.47]}],
        }}};
    if (h.seed===883903345 && onFloor(h,20.8) && h.floors===5 && h.lidar.eaves===36.1 &&
        same([[-320,147.1],[-323.6,143],[-330,148.5],[-328.7,149.8],[-327.8,148.5],[-320.5,153]]))
      return {...look,floors:[3.05,2.92,2.92,2.92,2.92],jetty:0,dormer:false,boxDormers:undefined,chimneys:0,tileLip:0,
        roof:{...look.roof,form:'eaves',tile:'tile',compound:{
          slopes:[west,east,[-.384,-.032,35.94]],groups:[[0,1,2]],
          panels:[
            {kind:'skylight',corner:[-326.31,146.29],across:[.31,.38],up:[-.38,.31]},
            {kind:'skylight',corner:[-325.16,147.45],across:[.54,.67],up:[-.73,.59]},
          ],
        }}};
  }
  if ((h.seed === 645447816 || h.seed === 1195275028) && h.lidar?.compound)
    look = {...look,roof:{...look.roof,tile:'slate'}};
  const runs = joints.get(h.seed);
  const ring = h.outline;
  if (!runs || !ring || h.front || h.streetWalls) return look;
  if ((h.seed === 477761809 || h.seed === 331821270 || h.seed === 1194707837) && !h.lidar?.compound) return look;
  const same = (p:P|undefined,q:P) => p?.[0] === q[0] && p[1] === q[1];
  return {...look, holes:(side,i,length) => {
    const row = look.holes(side,i,length);
    const joint = runs.find(({edge,a,b}) => edge === side.edge && same(ring[edge],a) && same(ring[(edge+1)%ring.length],b));
    if (!joint || side.open) return row;
    const base = h.floor + look.floors.slice(0,i).reduce((sum,v) => sum+v,0);
    // The survey of 2846 exposes the top floor of 2442. The roof lantern
    // reaches the second sill on the short wall only.
    if (h.seed===1320891522 && i===4 && h.lidar?.compound)
      return row.map(o => side.edge===2 ? {...o,y0:Math.max(o.y0,(o.u>0?41.8:41.42)-base)} : o);
    // At 3313 the roof of 5134 drops below the north fourth-storey sill.
    if (h.seed === 630795133 && h.lidar?.compound && i === 3)
      return row.filter(o => o.u > 0 || base + o.y0 >= joint.top);
    // 5925: keep the light above 8457, with clearance for the lower frame.
    if (h.seed === 1010786191 && h.lidar?.compound && i === 3)
      return row.map(o => ({...o,y0:Math.max(o.y0,joint.top+.17-base),y1:look.floors[i]-.36}));
    // The last 1.39 m of this wall is exposed above the lower roof.
    if (h.seed === 1194707837) return row.flatMap(o => {
      if (base + o.y0 >= joint.top) return [o];
      if (o.u <= 0 || base + o.y0 < 36.01) return [];
      return [{...o,u:joint.end/2-.15,half:Math.min(o.half,.32),
        y0:Math.max(o.y0,.85),balcony:undefined,rail:undefined}];
    });
    // At 2780 only the outer jamb clips the neighbour. Retain the bay.
    if (h.seed === 331883425) return row.map(o => base + o.y0 < joint.top
      ? {...o,u:Math.min(o.u,joint.start-length/2-o.half-.16)} : o);
    return row.filter(o => {
      const centre = o.u + length/2, half = o.half + .045;
      return base + o.y0 >= joint.top || centre + half <= joint.start || centre - half >= joint.end;
    });
  }};
}
