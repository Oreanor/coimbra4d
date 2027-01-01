import { onFloor } from './sameFloor.ts';
import type { House, P, CompoundRoof } from './city.ts';
import type { Look,Hole } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { Vector3 } from 'three';

// 2026 only. João Jacinto CMC inventories and LO-175361, see dossier.
const plots=new Map<number,[number,number,number,number|undefined,P[]]>([
  [497751054,[3191,75.99,3,undefined,[[-83.3,-150.3],[-68.3,-154.4],[-69.6,-165.8],[-76,-165.3]]]],
  [1425230928,[6628,77.1,4,undefined,[[-68.3,-154.4],[-64.2,-155.7],[-66,-165.8],[-69.6,-165.8]]]],
  [937253233,[6918,78.96,1,undefined,[[-116.6,-107.4],[-118,-100.1],[-113,-99.2],[-111.6,-106.5]]]],
  [608310231,[7681,75.98,4,undefined,[[-53.7,-165.8],[-57.8,-165.8],[-56.9,-158.5],[-53.7,-159.8]]]],
  [67875291,[7076,70.28,2,76.3,[[-104.3,-162.1],[-105.2,-158.9],[-107.9,-158],[-104.7,-149.3],[-103.8,-149.8],[-102.5,-162.1]]]],
  [362827854,[7262,73.09,2,78.8,[[-138.5,-116.1],[-133,-122.4],[-135.3,-124.7],[-141.7,-119.2]]]],
  [1191524619,[3199,73.15,2,79.8,[[-113,-147.1],[-104.7,-149.3],[-107.9,-158],[-112.5,-163.9],[-119.8,-158.5],[-115.7,-153]]]],
  [2011865761,[5452,73.92,3,81.7,[[-122.5,-128.4],[-125.7,-124.7],[-119.3,-119.7],[-118.4,-121.1],[-114.8,-118.3],[-111.6,-123.3],[-116.1,-125.2],[-117.5,-124.7]]]],
  [2052146113,[4929,78.92,3,86.7,[[-46.4,-160.3],[-51.4,-158.9],[-55,-157.1],[-52.3,-152.1],[-51.4,-152.1],[-49.6,-149.3],[-43.2,-153]]]],
  [618682508,[3062,78.53,4,88.8,[[-55,-157.1],[-68.7,-150.3],[-65.1,-143.9],[-63.2,-143.9],[-56.4,-148],[-55,-144.8],[-50,-147.5],[-49.6,-149.3],[-51.4,-152.1],[-52.3,-152.1]]]],
  [847037014,[4755,78.83,4,89.7,[[-40.4,-163.5],[-46.4,-160.3],[-42.3,-150.7],[-37.7,-151.6],[-37.7,-163.5]]]],
]);

function local(r:P[]) {
  const [[x,z],[a,b]]=r,l=Math.hypot(a-x,b-z),ex=(a-x)/l,ez=(b-z)/l;
  return (u:number,v:number):P=>[x+ex*u+ez*v,z+ez*u-ex*v];
}

export function jacintoSurvey(h:House):House {
  const p=plots.get(h.seed);
  if (!p || !onFloor(h,p[1]) || h.floors!==p[2] || h.lidar?.eaves!==p[3] ||
      h.lidar?.parts || h.lidar?.compound || h.lidar?.planes || h.lidar?.parapets ||
      h.front || h.streetWalls || h.courts || h.towers ||
      JSON.stringify(h.outline)!==JSON.stringify(p[4])) return h;
  const at=local(p[4]),fit=(eaves:number,ridge:number,compound:CompoundRoof):House=>
    ({...h,lidar:{eaves,ridge,compound}});
  switch(p[0]) {
    case 3191:
      return {...fit(83.36,83.5,{slopes:[[-.00038,-.01078,83.35432]],groups:[[0]],finish:'gravel',
          caps:[{ring:[at(9.86,10.36),at(16.34,9.45),at(16.66,10.97),at(11.13,12.12)],
            plane:[0,0,80.59],sunken:true,finish:'white'}]}),
        adjoining:[{edge:3,start:0,end:9.6,top:81.49},{edge:3,start:7,end:9.6,top:82.1},
          {edge:3,start:9.6,end:16.69,top:87.45}]};
    case 6628:
      return {...fit(83.23,85.57,{slopes:[[.08117,.45564,88.15252],[-.08987,-.46241,82.99454]],groups:[[0,1]]}),floors:3};
    case 6918:
      // Do not bury the door in the imprecise DEM along the garden edge.
      return fit(80.99,81.51,{slopes:[[.24331,.0564,80.20129],[0,0,80.99]],groups:[[0],[1]],finish:'tile'});
    case 7681:
      return fit(86.3,87.72,{slopes:[[-.01696,.38345,86.29378],[-.12918,-.42052,89.18893]],groups:[[0,1]],
        caps:[{ring:[at(.43,2.1),at(.91,2.1),at(.91,3.18),at(.43,3.18)],plane:[0,0,88.4],chimney:true}]});
    case 7076:
      return fit(75.64,78.52,{slopes:[[.07972,.22936,75.54418]],groups:[[0]]});
    case 7262:
      return fit(78.36,79,{slopes:[[-.2336,-.25843,78.10883],[.179,.139,79.48]],groups:[[0,1]],finish:'tile'});
    case 3199:
      return fit(79.29,81.53,{slopes:[[-0.3326,0.16616,82.73442],[0.36385,-0.09443,80.38086]],groups:[[0,1]]});
    case 5452:
      return fit(81.67,83.45,{slopes:[[0.18679,-0.27436,82.95776],[0.26284,0.26707,81.541],[-0.36558,-0.23816,84.54158]],groups:[[0],[1,2]]});
    case 4929:
      return fit(85.87,89.1,{slopes:[[-0.62714,0.28271,85.76194],[0.2279,0.61074,85.83773],[-0.27035,-0.37541,90.54838]],groups:[[0,1,2]]});
    case 3062: {
      const a=at(5.62,4.91055),b=at(13.78,5.26314);
      return fit(88.55,94.7,{slopes:[[.19045,.38642,88.47858],[-.15624,-.26492,91.60197]],groups:[[0,1]],
        caps:[{ring:[at(5.62,2.26),at(13.78,2.26),b,a],plane:[.23325,.42549,92.35806],tiled:true},
              {ring:[a,b,at(13.78,7.36),at(5.62,7.36)],plane:[-.22863,-.41218,96.81888],tiled:true}]});
    }
    case 4755: {
      const light=(u:number,v:number,w:number)=>{
        const corner=at(u,v),b=at(u+w,v),c=at(u,v+.81);
        return {kind:'skylight' as const,corner,across:[b[0]-corner[0],b[1]-corner[1]] as P,
          up:[c[0]-corner[0],c[1]-corner[1]] as P};
      };
      return fit(89.54,93.08,{slopes:[[.05662,.22696,89.41905]],groups:[[0]],
        caps:[{ring:[at(.35,6.6),at(7.21,4.52),at(7.49,7.48752),at(2.42,9.22503)],
          plane:[.05732,.34919,89.71792],tiled:true,panels:[light(4.44,6.27,1),light(5.96,5.1,1.08)]},
          {ring:[at(2.42,9.22503),at(7.49,7.48752),p[4][2],p[4][3]],
          plane:[-.05112,-.32364,96.20002],tiled:true,panels:[light(5.72,9.16,1.03)]}]});
    }
    default: return h;
  }
}

function bay(u:number,half=.46):Hole {
  return {u,half,y0:.75,y1:1.75,pane:'casement'};
}
export function jacintoFaces(h:House,look:Look):Look {
  const p=plots.get(h.seed);
  if (!p || !h.lidar?.compound || JSON.stringify(h.outline)!==JSON.stringify(p[4])) return look;
  if (p[0]===3191 && h.lidar.eaves===83.36)
    return {...look,wall:'yellow',low:undefined,band:'stone',wide:.05,
      floors:[1.85,2.77,2.75],wallSection:[.82,.97,'timber'],
      holes(s,i,l) {
        if (s.edge===3 && i===2) return look.holes(s,i,l).map(o=>Math.abs(o.u)<.2?{...o,y0:1.58,y1:2.24}:o);
        if (s.edge!==0) return look.holes(s,i,l).map(o=>i?o:{...o,y1:Math.min(o.y1,1.6),y0:Math.min(o.y0,.62)});
        if (!i) return [...[-.39,-.224,-.06,.105].map(t=>({...bay(t*l,.72),y0:.35,y1:1.09,grille:'grid' as const})),
          {...bay(.396*l,.58),pane:'door',surveyedEntry:true,y0:0,y1:1.79}];
        const lights=[-.345,-.035].map(t=>bay(t*l,1.77));
        return lights.concat(i===1?[bay(.18*l,.6),bay(.27*l,.6)]:[bay(.225*l,1.28)]);
      }};
  if (p[0]===6628 && h.lidar.eaves===83.23)
    return {...look,wall:'white',low:undefined,floors:[2.15,1.99,1.99],wide:.075,
      holes(s,i,l) {
        if(s.edge!==0) return look.holes(s,i,l).map(o=>({...o,y1:Math.min(o.y1,1.77),y0:Math.min(o.y0,.72),rise:0}));
        if(!i) return [{...bay(-.28*l),pane:'door',surveyedEntry:true,y0:0,y1:1.98},
          {...bay(.08*l,.36),y0:1.14,y1:1.73}];
        return [bay(-.18*l),bay(.2*l)];
      }};
  if (p[0]===6918 && h.lidar.eaves===80.99)
    return {...look,floors:[2.03],holes(s,i,l) {
      return look.holes(s,i,l).map(o=>({...o,y1:Math.min(o.y1,1.83),y0:Math.min(o.y0,.77),rise:0}));
    }};
  return look;
}

export function jacintoPergola(kit:MeshKit,h:House) {
  if(h.seed!==497751054 || h.lidar?.eaves!==83.36 || !h.outline ||
    JSON.stringify(h.outline)!==JSON.stringify(plots.get(h.seed)![4])) return;
  const at=local(h.outline),up=new Vector3(0,1,0);
  const point=(u:number,v:number,y:number)=>{
    const [x,z]=at(u,v);return new Vector3(x,y,z);
  };
  kit.material='white';
  for (const [a,b,c,d] of [[.28,.13,15.46,.13],[.28,.13,8.65,9.34],[8.65,9.34,16.79,8.55],[16.79,8.55,15.46,.13]]) {
    kit.beam(point(a,b,83.78),point(c,d,83.78),.17,.85,up,[true,true]);
  }
  for(const v of [3.42,5.56]) {
    for(const u of [6.8,10.22,13.64]) {
      const [x,z]=at(u,v);
      kit.box(x,z,83.37,85.66,.063,.063);
    }
    kit.beam(point(6.66,v,85.63),point(13.78,v,85.63),.14,.18,up,[true,true]);
  }
  for(let i=0;i<15;i++) {
    const u=6.75+.49*i;
    kit.beam(point(u,3.19,85.78),point(u,5.79,85.78),.1,.14,up,[true,true]);
  }
}

