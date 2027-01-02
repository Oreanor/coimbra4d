import { onFloor } from './sameFloor.ts';
import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';

// 645, behind the garden wall. Distances along the south side, starting
// at its west end. Trees obscure the two intermediate steps (22–36 m).
const cuts=[0,12.9,22.7,29.3,36.4,50.4,62.8,67.7];
const eaves=[82.45,83.15,83.75,84.34,84.94,85.59,85.26,85.08];
const span=Math.hypot(71.1,26),dx=71.1/span,dz=-26/span;
const point=(s:number):P=>[142+s*dx,281.2+s*dz];

function gardenRoof([x,z]:P):CompoundRoof {
  const p=(s:number,t:number,y:number):RoofPlane=>{
    const a=dx*s+dz*t,b=dz*s-dx*t;
    return [a,b,y+a*(x-142)+b*(z-281.2)];
  };
  const start=(i:number)=>p(8,0,eaves[i]-8*cuts[i]);
  // DGT LO-175360: paired pitches, higher cross range and a lower
  // continuation after the eastern hip. The last three planes bound the
  // roof against the coarse slope of the displayed terrain at the back.
  return {slopes:[
    p(0,.487,82.45),p(0,-.398,84.835),p(.47,0,82.45),
    p(0,.462,83.15),p(0,-.365,85.27),start(1),
    p(0,.46,83.75),p(0,-.38,86.05),start(2),
    p(0,.46,84.34),p(0,-.43,86.68),start(3),
    p(0,.464,84.94),p(0,-.453,87.31),start(4),
    p(0,.476,85.59),p(0,-.466,88.81),p(.44,0,85.59-.44*50.4),p(-.46,0,85.5+.46*62.8),
    p(0,.414,85.67),p(0,-.415,87.36),p(8,0,85.5-8*57.8),p(-.42,0,85.3+.42*67.7),
    p(0,.358,85.08),p(0,-.311,86.505),p(8,0,85.08-8*65),
    p(-5,0,85+5*67.7),p(.101,.44,79.38),p(.061,.458,79.93),p(.014,.432,82.7)
  ],groups:[[0,1,2],[3,4,5],[6,7,8],[9,10,11],[12,13,14,26],[15,16,17,18],
    [19,20,21,22],[23,24,25],[27,28,29]]};
}

// The contour is unchanged. Subdivide only the long straight wall so
// each section can have its own window heads below the stepped eaves.
export function arcoPlot(h:House):House {
  const r=h.outline,land=h.land;
  if(h.seed!==1222987841 || !onFloor(h,84.39) || h.floors!==1 || h.front || h.streetWalls ||
      h.courts || h.lidar || !r || r.length!==10 || r[4][0]!==142 || r[5][0]!==213.1 ||
      !land) return h;
  const floor=79.15,shift=(v:number)=>v+h.floor-floor;
  const terrain=land.map(v=>typeof v==='number' ? shift(v) : v.map(shift));
  const samples=[land[4],typeof land[5]==='number' ? land[5] : land[5][0]].flat(); // (one number: the ground runs straight to the next corner)
  const sections=cuts.map((a,i)=>{
    const w=(cuts[i+1]??span)-a,n=Math.ceil(w/2);
    return Array.from({length:n},(_,k)=>{
      const u=(a+w*k/n)*(samples.length-1)/span,j=Math.floor(u);
      return shift(samples[j]+(samples[j+1]-samples[j])*(u-j));
    });
  });
  terrain.splice(4,1,...sections);
  return {...h,floor,outline:[...r.slice(0,4),...cuts.map(point),...r.slice(5)],
    land:terrain,open:cuts.map((_,i)=>4+i),
    lidar:{eaves:82.45,ridge:87.22,compound:gardenRoof(r[0])}};
}

export function arcoGarden(h:House,look:Look):Look {
  if(h.seed!==1222987841 || !onFloor(h,79.15) || h.outline?.length!==17) return look;
  const base:Look={...look,holes:()=>[],cornice:undefined,base:undefined,corners:undefined,
    belts:undefined,generatedWindows:false,roof:{...look.roof,tile:'tile'}};
  const raisedEaves:Record<number,number>={};
  const sections=cuts.map((a,i)=>{
    const b=cuts[i+1]??span;
    const top=raisedEaves[4+i]=eaves[i]-.02;
    const offset=i ? top-h.floor-3 : 0;
    const face:Look={...base,land:(x,z)=>(look.land?.(x,z)??offset)-offset,
      floors:[top-h.floor-offset],fixedReturnEntries:true,holes(s){
        // Retain the provisional garden rhythm, including the number
        // of lights. The only accessible approach is now on this side.
        const centre=(a+b)/2;
        const row:Hole[]=[];
        for(let j=0;j<13;j++) {
          const x=(j+.5)*span/13;
          if(x<a || x>=b) continue;
          const u=Math.max(a+.85,Math.min(x,b-.85))-centre;
          const y0=i===7 ? 1.94 : 1.55;
          row.push({u,half:.61,y0,y1:y0+.69,pane:'plain',frame:'stone',grid:[2,1]});
        }
        if(i===4) {
          const u=40.25-centre,p=s.f.at(u,0,.5);
          const y0=Math.max(0,(this.land?.(p.x,p.z)??0)+.07);
          row.push({u,half:.68,y0,y1:y0+2.18,pane:'door',frame:'stone',raisedEntry:true,surveyedEntry:true});
        }
        return row.sort((a,b)=>a.u-b.u);
      }};
    return {look:face,offset};
  });
  return {...base,raisedEaves,second:s=>s.edge!==undefined && s.edge>=4 && s.edge<4+cuts.length,
    opposite:s=>sections[s.edge!-4]};
}
