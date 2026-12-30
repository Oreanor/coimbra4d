import type { CompoundRoof, House, P, RoofPanel } from './city.ts';
import type { Hole, Look } from './houses.ts';

// Modern inventory only. All offsets are measured in metres from the
// street edge of the indicated plot. See rua-doutor-guilherme-moreira.
const plots=new Map<number,[number,number,number,number|null,P[]]>([
  [1888784908, [4777, 72.86, 3, 82.4, [[-163.6,202.3],[-169,198.2],[-177.3,197.7],[-177.7,206.4],[-170,204.6]]]],
  [317081466, [4762, 73.89, 3, 82.8, [[-159.9,207.7],[-163.6,202.3],[-174.1,205.5],[-173.6,210.9],[-169.5,210.9]]]],
  [289070637, [5096, 75.38, 3, 84.8, [[-157.2,211.4],[-159.9,207.7],[-169.5,210.9],[-173.6,210.9],[-172.7,216.9]]]],
  [856956727, [1307, 76.57, 3, null, [[-149.4,228.7],[-157.2,211.4],[-170,216],[-162.2,234.7]]]],
  [638077276, [2940, 77.04, 3, 87.5, [[-140.1,230],[-149.2,227.7],[-155.8,238.3],[-144.4,245.1]]]],
  [1625591327, [5750, 78.3, 3, 85.87, [[-135.7,231.4],[-140.2,230.5],[-143.1,241.5],[-138,243.8]]]],
  [1313214554, [7737, 77, 1, null, [[-135.8,243.3],[-133.9,231.9],[-135.8,231.9],[-138,242.9]]]],
  [1806676612, [1640, 80.01, 2, 85.58, [[-113.9,235.6],[-133.9,231.9],[-135.8,243.3],[-116.1,247]]]],
  [818182258, [168, 86.64, 3, null, [[-109.8,179.5],[-126.6,184.5],[-114.8,222.8],[-97.9,217.8],[-97.4,219.6],[-93.9,218.5],[-102,179.7],[-104.3,180.4],[-105.7,176.3],[-110.2,177.2]]]],
]);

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
      if (!i) return [{...windowAt(-.23*l,.49,1.29,2.66),pane:'sash',
        cellarLight:{half:.41,y0:.34,y1:.92}},door(.23*l,.6,2.59)];
      return [-.23*l,.23*l].map((u,j)=>({...windowAt(u,.5,j===1 && i===1 ? 1.16 : .77,2.31),
        pane:i===1 && j ? 'casement' : 'sash',apron:i===2 ? 'stone' : undefined}));
    case 4762:
      if (!i) return [{...door(-.33*l,.44),transom:true},windowAt(0),door(.33*l,.44)];
      return [-.23*l,.23*l].map(u=>({...windowAt(u),apron:i===1 ? 'stone' : undefined}));
    case 5096:
      return i ? [windowAt(-.22*l),windowAt(.22*l)] :
        [{...windowAt(-.22*l,.53,.73,2.36),transom:true},door(.24*l,.45)];
    case 1307: return palace(i,l);
    case 2940: return bend(i,l);
  }
}

function dormer(at:ReturnType<typeof frame>,s:number,width:number,depth:number,y:number):Cap {
  const box=cap(at,s-width/2,.56,s+width/2,depth,y);
  const [a,b,c,d]=box.ring;
  return {...box,ring:[b,c,d,a],dormer:true,tiled:true,gable:.36};
}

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
  ]};
}

export function moreira(h:House,look:Look):Look {
  const plot=plots.get(h.seed);
  if (!plot || !h.outline || h.front || h.streetWalls || h.courts || h.towers || h.lidar?.parts) return look;
  const [n,y,count,eaves,r]=plot;
  if (h.floor!==y || h.floors!==count || (h.lidar?.eaves ?? null)!==eaves ||
    h.outline.length!==r.length || h.outline.some(([x,z],i)=>r[i][0]!==x || r[i][1]!==z)) return look;

  const result:Look={...look,holes(s,i,l) {
    if (s.edge===0) {
      const row=frontage(n,i,l);
      if (row) return row;
    }
    const original=look.holes(s,i,l);
    if (n===4777 && s.edge===2 && !i) return original.map(o=>o.u>3 ? {...o,u:2.68} : o);
    if (n===4777 && s.edge===3) return original.filter(o=>o.u<0 && i===2);
    if (n===4762 && s.edge===2) {
      // The middle pair clears the measured slope of Palácios 4043
      // only at the heads. Keep both short lights and the full top row.
      if (!i) return [];
      if (i===1) return original.map(o=>({...o,y0:78.68-y-look.floors[0]}));
    }
    if (n===5096 && s.edge===3 && !i) return [];
    if (n===7737 && (s.edge===0 || s.edge===2)) return [];
    return original;
  }};
  if (n===1640) {
    result.slopePanels=[{kind:'solar',corner:[-127.65,242.63],across:[6.14,1.14],up:[.26,-1.37],count:6}];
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

  Object.assign(result,{wall:n===4762 ? 'plaster' : 'white',low:undefined,
    band:'stone',wide:.115,frame:'white',cornice:'stone',grand:false,
    base:['stoneOld',.31],generatedWindows:false,seenDoors:'pavement'});
  if (n===4777) {
    const side=frame([r[1],r[2]]);
    result.belts='stone';
    result.roof={...look.roof,tile:'tile',compound:{
      slopes:[[-.26,.34,82.48],[-.022,.38,83.86],[-.106,-.456,82.81],[.39,.015,87.86]],
      groups:[[0,1,2,3]],caps:[dormer(side,4.41,1.82,3.67,84.12),
        {...cap(frame(r),2.87,1.04,3.91,1.93,85.04),chimney:true}]}};
  }
  if (n===4762 || n===2940) {
    result.roof={...look.roof,tile:'tile',compound:n===4762 ? terraceRoof(r) : bendRoof(r)};
  }
  if (n===1307) {
    result.floors=[5.62,5.12,5.02];
    result.base=['stone',.16];
    result.belts='stone';
    result.roof={...look.roof,compound:palaceRoof(r),tile:'tile'};
  }
  return result;
}
