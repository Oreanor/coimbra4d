import { onFloor } from './sameFloor.ts';
import type { CompoundRoof, House, P, RoofPanel } from './city.ts';
import type { Hole, Look } from './houses.ts';

// Modern inventory only. All offsets are measured in metres from the
// street edge of the indicated plot. See rua-doutor-guilherme-moreira.
const plots=new Map<number,[number,number,number,number|null,P[]]>([
  [1888784908, [4777, 72.86, 3, 82.4, [[-163.6,202.3],[-169,198.2],[-177.3,197.7],[-177.7,206.4],[-170,204.6]]]],
  [317081466, [4762, 73.89, 3, 82.8, [[-159.9,207.7],[-163.6,202.3],[-174.1,205.5],[-173.6,210.9],[-169.5,210.9]]]],
  [289070637, [5096, 75.38, 3, 84.8, [[-157.2,211.4],[-159.9,207.7],[-169.5,210.9],[-170.2,216.01]]]],
  [856956727, [1307, 76.57, 3, null, [[-149.4,228.7],[-157.2,211.4],[-170,216],[-162.2,234.7]]]],
  [638077276, [2940, 77.04, 3, 87.5, [[-140.1,230],[-149.2,227.7],[-155.8,238.3],[-144.4,245.1]]]],
  [1625591327, [5750, 78.3, 3, 85.87, [[-135.7,231.4],[-140.2,230.5],[-143.1,241.5],[-138,243.8]]]],
  [1313214554, [7737, 77, 1, null, [[-135.8,243.3],[-133.9,231.9],[-135.8,231.9],[-138,242.9]]]],
  [1806676612, [1640, 80.01, 2, 85.58, [[-113.9,235.6],[-133.9,231.9],[-135.8,243.3],[-116.1,247]]]],
  [818182258, [168, 86.64, 3, null, [[-109.8,179.5],[-126.6,184.5],[-114.8,222.8],[-97.9,217.8],[-97.4,219.6],[-92.9,218.2],[-95.6,207.7],[-89.7,205.9],[-97.9,178.6],[-104.3,180.4],[-105.7,176.3],[-110.2,177.2]]]],
]);

// 5096: the plot of the map runs on to 4043, the house stops short of it.
// CMC 2024 shows an open yard with plants beyond the back wall, and the
// returns of 2024 fall there from 84.9 to 77.6 m and lower.
const yardPlot=JSON.stringify([[-157.2,211.4],[-159.9,207.7],[-169.5,210.9],[-173.6,210.9],[-172.7,216.9]]);
export function moreiraPlot(h:House):House {
  if (h.seed!==289070637 || h.front || h.courts || JSON.stringify(h.outline)!==yardPlot) return h;
  return {...h,outline:plots.get(h.seed)![4],d:13.8};
}

const windowAt=(u:number,half=.48,y0=.86,y1=2.2):Hole=>
  ({u,half,y0,y1,pane:'casement',frame:'stone',grid:[2,3],sill:true});
const door=(u:number,half=.52,y1=2.28):Hole=>
  ({u,half,y0:0,y1,pane:'door',frame:'stone',surveyedEntry:true});
const light=(corner:P,across:P,up:P,count=1):RoofPanel=>
  ({kind:'skylight',corner,across,up,count});

function frame([a,b]:P[]) {
  const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);
  return (s:number,t:number):P=>[a[0]+(x*s+z*t)/l,a[1]+(z*s-x*t)/l];
}

type Cap=NonNullable<CompoundRoof['caps']>[number];
function cap(at:ReturnType<typeof frame>,a:number,b:number,c:number,d:number,height:number):Cap {
  return {ring:[at(a,b),at(c,b),at(c,d),at(a,d)],plane:[0,0,height]};
}

// DGT LO-174360, 183 and 182 inliers. The two pitches meet above
// the central stair. The repeated inserts are also visible in CMC 2021.
function palaceRoof(ring:P[]):CompoundRoof {
  const at=frame(ring), panels:RoofPanel[]=[];
  const pane=(s:number,t:number,w:number,d:number)=>{
    const a=at(s-w/2,t-d/2), b=at(s+w/2,t-d/2), c=at(s-w/2,t+d/2);
    panels.push(light(a,[b[0]-a[0],b[1]-a[1]],[c[0]-a[0],c[1]-a[1]]));
  };
  for (const s of [5.18,9.13,14.11,16.56]) {
    pane(s,3.04,.87,.61);
    pane(s,4.4,.84,.35);
  }
  for (const s of [2.28,3.5,5.25,6.12,11.74,13.21,15.92,17.42]) pane(s,10.8,.58,.68);
  return {slopes:[[-.35809,.15531,92.335],[.35643,-.15848,98.234]],groups:[[0,1]],panels};
}

function palace(i:number,l:number):Hole[] {
  return [-.4,-.2,0,.2,.4].map((t,j):Hole=>{
    const u=l*t;
    if (!i) {
      if (!j) return {...door(u,1.14,3.16),blind:true};
      if (j===2) return {...door(u,.83,3.42),transom:true};
      return {...windowAt(u,.62,1.51,3.37),cellarLight:j>2 ? {half:.45,y0:.22,y1:.85} : undefined};
    }
    const balcony=i===1 && j===2;
    return {...windowAt(u,.65,balcony ? .06 : .55,3.35),guard:!balcony,
      balcony:balcony ? 'iron' : undefined,grid:[2,4]};
  });
}

function bend(i:number,l:number):Hole[] {
  const u=[-.38,-.105,.075,.36].map(t=>t*l);
  if (!i) return [door(u[0]),windowAt(u[1],.58),windowAt(u[2],.58),windowAt(u[3],.29,1.1,2.1)];
  return u.map((x,j):Hole=>{
    if (i===1 && j===0) return {...windowAt(x,.52,.52,2.39),grid:[5,9]};
    if (i===2 && (j===1 || j===2)) return {...windowAt(x,.55,.06,2.35),
      balcony:j===1 ? 'iron' : undefined,rail:j===1 ? [u[1]-.81,u[2]+.81] : undefined};
    return windowAt(x,j===3 ? .31 : .56);
  });
}

function frontage(n:number,i:number,l:number):Hole[] | undefined {
  switch(n) {
    case 4777:
      // The photograph of the inventory card: two tall storeys over a cellar.
      // On the left its light and two sashes, on the right the door, a small
      // window right above it, and a sash. Heights are scaled between the
      // surveyed eaves and the foot of the wall, good to some 0.2 m.
      if (!i) return [{u:-.23*l,half:.48,y0:.94,y1:1.74,pane:'dark',frame:'stone'},{...door(.23*l,.55,2.8),blind:true,colour:'doorGreen'}];
      if (i===1) return [{...windowAt(-.23*l,.48,.34,2.14),pane:'sash'},windowAt(.23*l,.37,1.3,1.97)];
      return [-.23*l,.23*l].map(u=>({...windowAt(u,.48,1.14,2.94),pane:'sash'}));
    case 4762:
      // The photographs of cards 2 and 10: the light is over the door next to 4777.
      if (!i) return [{...door(-.33*l,.44),blind:true,colour:'doorRed'},windowAt(0),{...door(.33*l,.44),transom:true}];
      return [-.23*l,.23*l].map(u=>({...windowAt(u),apron:i===1 ? 'stone' : undefined}));
    case 5096:
      return i ? [windowAt(-.22*l),windowAt(.22*l)] :
        [{...windowAt(-.22*l,.53,.73,2.36),transom:true},{...door(.24*l,.45),blind:true,colour:'doorGreen'}];
    case 1307: return palace(i,l);
    case 2940: return bend(i,l);
  }
}

function dormer(at:ReturnType<typeof frame>,s:number,width:number,depth:number,y:number):Cap {
  const box=cap(at,s-width/2,.56,s+width/2,depth,y);
  const [a,b,c,d]=box.ring;
  return {...box,ring:[b,c,d,a],dormer:true,tiled:true,gable:.36};
}

// 5096: two pitches across the long walls and a lower roof along the yard.
// 20 returns on the street side, median 0.05 m, and 11 behind the ridge.
const yardRoof:CompoundRoof={slopes:[[-.3136,.1268,84.51],[.2828,-.1001,89.49],[2.357,-.834,111.5],
  [.1885,-.0667,87.63],[-2.357,.834,60.75]],groups:[[0,1,2],[3,4]]};

// Plane gradients along the street and into the plot, relative to vertex 0.
function localPlane(r:P[]) {
  const [x,z]=r[0], [a,b]=frame(r)(1,0), dx=a-x, dz=b-z;
  return (s:number,t:number,y:number):Cap['plane']=>[s*dx+t*dz,s*dz-t*dx,y];
}

function terraceRoof(r:P[]):CompoundRoof {
  const plane=localPlane(r);
  return {slopes:[plane(0,.34,82.8),plane(-.07,-.39,86.61),[0,0,83.02]],
    groups:[[0,1],[2]],caps:[{ring:[[-169.43,209.44],[-171.01,209.44],
      [-171.01,210.53],[-169.43,210.53]],plane:[0,0,85.02]}]};
}

function bendRoof(r:P[]):CompoundRoof {
  const plane=localPlane(r);
  return {slopes:[plane(0,.34,87),plane(-.084,-.31,92.4),plane(-.42,0,92.4),
    plane(-.305,.47,89.07),plane(.305,-.47,90.85),plane(.83,0,81.56)],
    groups:[[0,1,2],[3,4,5]],panels:[
      light([-150.06,237.07],[1.24,.55],[-.37,.83]),
      {kind:'solar',corner:[-153.82,237.18],across:[1.96,-.94],up:[.43,.88],count:3},
    ]};
}

// Steps of the flat roof at the university. The taller strip runs
// beside the central raised section, inside the revised east boundary.
function campus(ring:P[]):CompoundRoof {
  const at=frame(ring);
  return {slopes:[[0,0,93.94]],groups:[[0]],caps:[
    {...cap(at,-3.92,3.2,16.3,12.25,95.12),tiled:true},
    {...cap(at,5.75,12.25,16.3,27.75,95.12),tiled:true},
    {...cap(at,-3.92,27.75,16.3,38.94,95.12),tiled:true},
    cap(at,-3.92,12.25,-1.47,27.75,99.91),
    cap(at,-1.47,12.25,5.75,27.75,98.05),
    cap(at,-4.88,9.3,-3.92,27.75,98.62),
    // The flat deck against the slope on the east, 98.6 m by the laser of 2024, 98.1 m at its north end (ticket 1089).
    cap(at,-11.55,8.5,-4.88,30.95,98.6),
    cap(at,-11.55,2.7,-5.75,8.5,98.1),
  ]};
}

export function moreira(h:House,look:Look):Look {
  const plot=plots.get(h.seed);
  if (!plot || !h.outline || h.front || h.streetWalls || h.courts || h.towers || h.lidar?.parts) return look;
  const [n,y,count,eaves,r]=plot;
  if (!onFloor(h,y) || h.floors!==count || (h.lidar?.eaves ?? null)!==eaves ||
    h.outline.length!==r.length || h.outline.some(([x,z],i)=>r[i][0]!==x || r[i][1]!==z)) return look;

  const result:Look={...look,holes(s,i,l) {
    if (s.edge===0) {
      const row=frontage(n,i,l);
      if (row) return row;
    }
    // The lawn on the north side lies at 88.1 m, over the sills of the lowest row.
    if (n===168 && s.edge===0 && !i) return [];
    const original=look.holes(s,i,l);
    // Not photographed: the axes are guessed, the windows are those of the front.
    if (n===4777 && (s.edge===1 || s.edge===2)) return original.map(o=>({
      ...windowAt(s.edge===2 && !i && o.u>3 ? 2.68 : o.u,.48,i===1 ? .5 : i ? 1.14 : .9,i===1 ? 2.1 : i ? 2.94 : 2.3),pane:'sash'}));
    if (n===4777 && s.edge===3) return original.filter(o=>o.u<0 && i===2);
    if (n===4762 && s.edge===2) {
      // The roof of Palácios 4043 comes up to 78.9 m against this wall:
      // only the top row stands clear of it.
      if (i<2) return [];
    }
    if (n===7737 && (s.edge===0 || s.edge===2)) return [];
    return original;
  }};
  if (n===1640) {
    result.slopePanels=[{kind:'solar',corner:[-129.15,241.8],across:[6.55,1.15],up:[.25,-1.5],count:6}];
    // CMC 2024: a wide dormer in the middle of the street side, between the
    // two rows of three, and a wide taller one at the west end of the yard side.
    // The one to the street has no cheeks: two slopes run from its front corners
    // into the roof and a hip falls to the window. Ridge 87.65 m by the laser.
    const roof=result.roof.compound;
    if (roof && roof.caps?.length===10) {
      const wide=(at:ReturnType<typeof frame>,s:number,half:number,t0:number,t1:number,lip:number,gable:number):Cap=>
        ({ring:[at(s+half,t0),at(s+half,t1),at(s-half,t1),at(s-half,t0)],plane:[0,0,lip],dormer:true,tiled:true,gable});
      const at=frame(r),[u0,u1]=[at(1,0),at(0,1)].map(([x,z])=>[x-r[0][0],z-r[0][1]]);
      const plane=(s:number,t:number,y:number):[number,number,number]=>[s*u0[0]+t*u1[0],s*u0[1]+t*u1[1],y];
      const mid=10.05,hip=plane(0,.55,86.41),n=roof.slopes.length;
      result.roof={...result.roof,compound:{...roof,
        slopes:[...roof.slopes,plane(-1,0,87.65+mid),plane(1,0,87.65-mid),hip,plane(0,12,77.6),
          plane(0,-3,100.5)], // the last one ends the little ridge under the street slope, short of the yard side
        groups:[...roof.groups,[n,n+1,n+2,n+3,n+4]],caps:[...roof.caps,
        {ring:[at(mid+.8,.68),at(mid+.8,.95),at(mid-.8,.95),at(mid-.8,.68)],plane:hip,dormer:true,tiled:true},
        wide(frame([r[2],r[3]]),5.5,1.45,.33,2.6,87.6,.65),
        // the stack at the west gable, 89.5 m by the laser
        {ring:[[-134.25,234.4],[-133.65,234.5],[-133.85,235.6],[-134.4,235.5]],plane:[0,0,89.5],chimney:true}]}};
    }
    return result;
  }
  if (n===5750) {
    const roof=result.roof.compound;
    if (roof && roof.caps?.length===1) {
      const back=frame([r[2],r[3]]);
      result.roof={...result.roof,compound:{...roof,caps:[...roof.caps,
        dormer(back,1.57,1.19,1.72,87.89),dormer(back,3.38,1.18,1.69,88.18)]}};
    }
    return result;
  }
  result.jetty=0;
  result.setback=false;
  result.dormer=false;
  result.mansard=undefined;
  result.chimneys=0;
  if (n===168) {
    result.wall='limeOld';
    result.floors=[2.5,2.4,2.4];
    result.roof={...look.roof,compound:campus(r),tile:'gravel'};
    return result;
  }
  if (n===7737) {
    const at=frame(r);
    // Two runs of glass, measured from the yard towards the street.
    // The short transition falls between the two runs, under the crossbar.
    result.floors=[5.9];
    result.roof={...look.roof,tile:'slate',compound:{
      slopes:[[.0768,-.4606,82.923],[-.0784,.4705,90.401],[1.3152,-7.8912,41.85]],
      groups:[[0,1],[1,2]],finish:'slate',
    }};
    result.slopePanels=[.23,.94].flatMap(t=>[
      light(at(.34,t),[.83,-5],[-.65,-.108],4),
      light(at(5.83,t),[.84,-5.04],[-.65,-.108],4),
    ]);
    return result;
  }

  Object.assign(result,{wall:'white',low:undefined,
    band:'stone',wide:.115,frame:'white',cornice:'stone',grand:false,
    base:['stoneOld',.31],generatedWindows:false,seenDoors:'pavement'});
  if (n===4777) {
    const side=frame([r[1],r[2]]);
    // the door and the cellar light, what stands above them, and the upper storey
    result.floors=[3,2.6,3.9];
    result.base=['limeCream',.5];
    result.cornice='white';
    result.roof={...look.roof,tile:'tile',compound:{
      // Three slopes that meet at the wall of 4762 and 4043 (CMC 2024, laser of 2024: median 0.02 m, 90 % within 0.15).
      slopes:[[-.1756,.2423,82.17],[-.0363,.2817,83.14],[.3074,.0168,86.92]],
      groups:[[0,1,2]],caps:[dormer(side,4.41,1.82,3.67,84.12),
        {...cap(frame(r),2.87,1.04,3.91,1.93,85.04),chimney:true}]}};
  }
  if (n===4762 || n===2940) {
    result.roof={...look.roof,tile:'tile',compound:n===4762 ? terraceRoof(r) : bendRoof(r)};
  }
  if (n===5096) result.roof={...look.roof,tile:'tile',compound:yardRoof};
  if (n===1307) {
    result.floors=[5.62,5.12,5.02];
    result.base=['stone',.16];
    result.belts='stone';
    result.roof={...look.roof,compound:palaceRoof(r),tile:'tile'};
  }
  return result;
}
