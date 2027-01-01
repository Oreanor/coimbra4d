import type { House, P, RoofPart, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { MeshKit, v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { measuredWing } from './largoSe180.ts';

// Rua do Cabido, ticket 72. Planes fitted to LO-174361 and LO-175361 (DGT, summer 2024), scatter 6 to 9 cm.
// Outlines of terraces and of the upper floor from the CMC orthophoto of 2024. Planes are absolute at the first corner.
const TERRACE=2036896486, HILL=1326242341, NARROW=79127729, YARD=2012729808;

/** No 2776: along the front from its lane-far corner, and in from it. */
const onTerrace=(u:number,v:number):P=>[-133+.847*u+.532*v,5.3+.532*u-.847*v];

// No 2284. The upper floor is a hip of 6.9 by 6.2 m, along the garden wall from corner 4.
const U:P=[.9057,.4245], N:P=[-.4245,.9057];
function hillParts(o:P[]):RoofPart[] {
  const at=(u:number,n:number):P=>[o[4][0]+u*U[0]+n*N[0],o[4][1]+u*U[1]+n*N[1]];
  const ne=at(6.3,0),se=at(6.3,6.2),sw=at(-.55,6.2),step:P=[-76.82,3],x:P=[-72,3],y:P=[-71.95,.95];
  // Four equal pitches from the eaves at 85.3 m to the ridge at 86.4 m.
  const pitch=([a,b]:P,at0:number):RoofPlane=>[.35*a,.35*b,85.3+.35*at0+.35*(a*(o[0][0]-o[4][0])+b*(o[0][1]-o[4][1]))];
  const hip=[pitch(N,0),pitch([-N[0],-N[1]],6.2),pitch(U,.55),pitch([-U[0],-U[1]],6.3)];
  const south:RoofPlane=[.18,-.331,81.6],north:RoofPlane=[-.153,.296,85.65],low:RoofPlane=[-.201,-.043,76.88];
  const wing=measuredWing(o[0]);
  return [
    wing([o[0],o[1],o[2],o[3],ne,se,sw,o[5],o[6],o[11]],[0,1,2,3,-1,-1,-1,5,-1,11],[south,north]),
    wing([o[6],o[7],step,x,y,o[11]],[6,7,-1,-1,-1,-1],[south]),
    wing([ne,o[4],o[5],sw,se],[3,4,-1,-1,-1],hip),
    wing([step,o[8],o[9],o[10],o[11],y,x],[7,8,9,10,-1,-1,-1],[low]),
  ];
}

export function cabidoPlot(h:House):House {
  const o=h.outline;
  if (!o || h.streetWalls || h.adjoining) return h;
  if (h.seed===TERRACE && o.length===4 && h.front && !h.front.profile && !h.lidar) return {...h,front:{...h.front,from:2026,band:'stone',pane:'sash',ground:'dww',rows:['wwww','ssss','wwww'],rails:'iron',storeyWeights:[4.1,3.75,3.75,3.74],
    // The four rows of the front run up to the parapet. The tiled hip stands behind the terrace.
    profile:{eaves:76.7,ridge:79.7,measured:{outline:o,
      adjoining:[{edge:2,start:0,end:7.95,top:79.7},{edge:3,start:0,end:15.6,top:75.2}],
      roof:{slopes:[[-.236,-.217,80.76],[.321,.264,77.69],[.272,-.296,74.89],[0,0,76.7]],groups:[[0,1,2],[3]],finish:'tile',
        caps:[{sunken:true,plane:[0,0,75.9],finish:'slate',
          ring:[onTerrace(.35,.35),onTerrace(9.9,.35),onTerrace(10.6,5.4),onTerrace(6.2,6.3),onTerrace(3.8,6.75),onTerrace(1.25,6.85)]}]}}}}};
  if (h.seed===HILL && o.length===12 && h.lidar?.compound && !h.lidar.parts) return {...h,floors:3,
    lidar:{eaves:81.5,ridge:86.4,openingEaves:81.5,parts:hillParts(o).map((part,i)=>i ? part : {...part,panels:h.lidar!.compound!.panels})}};
  if (h.seed===NARROW && o.length===6 && h.lidar?.compound && !h.front) {
    // CMC 2008, odd side, no 33-35: two doors, one window on the first floor and two under the eaves.
    const back:P=[-40.55,-29.1],wing=measuredWing(o[0]);
    const terrace=wing([back,o[2],o[3],o[4],o[5]],[-1,2,3,4,5],[[0,0,88.3]]);
    return {...h,floors:3,lidar:undefined,front:{wall:'white',band:'stone',frame:'timberDark',shop:'timberDark',pane:'casement',
      ground:'dd',rows:['w-','ww'],lowStoreys:true,storeyWeights:[2.7,1.83,1.83],plinth:'stoneOld',plinthHeight:.5,blindEdges:[1,2,5],from:2026,
      profile:{eaves:87.6,ridge:89.75,fullDepth:true,parts:[
        wing([o[0],o[1],o[2],back],[0,1,-1,5],[[.039,-.348,87.64],[-.045,.226,91.13]]),
        {...terrace,finish:'white',caps:[{sunken:true,plane:[0,0,87.72],finish:'red',
          ring:[[-40.35,-29.35],[-34.7,-29.15],[-34.35,-31.9],[-40.2,-32.35]]}]}]}}};
  }
  if (h.seed===YARD && h.lidar?.compound && !h.lidar.compound.finish)
    return {...h,lidar:{...h.lidar,compound:{...h.lidar.compound,finish:'tile'}}};
  return h;
}

/** The storeys of each part of no 2284. The windows of the upper floor are assumed. */
export function cabidoWing(h:House,look:Look,wing:RoofPart):Look|undefined {
  if (h.seed!==HILL || h.lidar?.parts?.length!==4) return;
  const part=h.lidar.parts.indexOf(wing),height=wing.eaves-h.floor,floors=look.floors.slice();
  if (part===1) return {...look,jetty:0,floors:[floors[0],height-floors[0]]};
  if (part===3) return {...look,jetty:0,floors:[height]};
  if (part!==2) return;
  const all=floors.reduce((a,b)=>a+b,0);
  return {...look,jetty:0,floors:[...floors,height-all],holes:(s,i,l)=>i<floors.length || l<5 ? [] :
    [-.25,.25].map((u):Hole=>({u:u*l,half:.45,y0:1.75,y1:3.3,pane:'casement',frame:'stone',grid:[2,3],sill:true}))};
}

/** No 2776: a small stair roof and three racks of collectors on the terrace. */
export function cabidoTerrace(kit:MeshKit,h:House) {
  if (h.seed!==TERRACE || h.front?.profile?.eaves!==76.7) return;
  const saved=kit.material;
  const box=(u:number,w:number,v:number,q:number,low:number,high:number,top:string,side:string)=>{
    const c=[[u,v],[w,v],[w,q],[u,q]].map(([a,b])=>onTerrace(a,b)),y=[low,low,high,high];
    kit.material=side;
    for (let i=0;i<4;i++) {
      const j=(i+1)%4,[a,b]=c[i],[p,r]=c[j];
      kit.quad(v3(a,75.9,b),v3(p,75.9,r),v3(p,y[j],r),v3(a,y[i],b),v3(b-r,0,p-a));
    }
    kit.material=top;
    kit.fan(c.map(([a,b],i)=>v3(a,y[i],b)),v3(0,1,0));
  };
  box(1.3,3.8,4.95,6.6,78,78,'red',h.front.wall ?? 'white');
  for (const [u,w,v] of [[1.45,3.35,2.2],[3.8,5.9,2.55],[6.65,9.75,3.3]]) box(u,w,v,v+1.65,76.4,77.5,'glass','iron');
  kit.material=saved;
}
