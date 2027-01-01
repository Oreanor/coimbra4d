import { onFloor } from './sameFloor.ts';
import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';

// Couraça de Lisboa at Beco da Pedreira. CMC, odd side, sheets 85–97.
// The long side of 91 faces downhill and is not edge zero of that house.
const light=(u:number,y0=.76,y1=2.06,half=.52):Hole=>
  ({u,y0,y1,half,pane:'casement',frame:'stone',grid:[2,3],sill:true});
const door=(u:number,half=.55,y1=2.44):Hole=>
  ({u,half,y0:0,y1,pane:'door',frame:'stone',surveyedEntry:true});
const arch=(o:Hole):Hole=>({...o,rise:o.half,fanlight:true});
const common=(look:Look,wall:string):Look=>({...look,wall,band:'stone',frame:'white',
  wide:.105,low:undefined,base:['stoneOld',.24],generatedWindows:false,seenDoors:'pavement',
  jetty:0,dormer:false,boxDormers:undefined,parapet:false,terrace:false,mansard:undefined,
  chimneys:0,grand:false,setback:false,fixedReturnEntries:true});

export function ninetyOne(look:Look):Look {
  const h=common(look,'pink'),offset=-4.18;
  const lower:Look={...h,floors:[3.84,3.8,3.62,3.44],land:h.land && ((x,z)=>h.land!(x,z)-offset),
    holes(s,i,l) {
      return [-.304,0,.304].map((t,j):Hole=>{
        const u=t*l;
        if(!i && j===1) return arch(door(u,.7,2.38));
        const first=i===1 && j===1, upper=i===3;
        const sill=first||upper ? .07 : !i && j===2 ? 1.73 : .82;
        const o=arch(light(u,sill,2.36,.63));
        if(first) return {...o,balcony:'iron'};
        if(upper && !j) return {...o,balcony:'iron',rail:[-.407*l,.407*l]};
        return i===2 && j===1 ? {...o,guard:true} : o;
      });
    }};
  return {...h,base:undefined,belts:undefined,
    second:s=>s.edge===4,opposite:()=>({look:lower,offset}),
    holes(s,i,l){
      // Only the projecting sills at the narrow end enter the wall of 89.
      if(s.edge===2) return look.holes(s,i,l).map(o=>o.u>1 ? {...o,u:.52} : o);
      if(s.edge!==0) return look.holes(s,i,l);
      return look.holes(s,i,l).map(o=>arch({...o,half:Math.min(o.half,.5),
        y1:Math.min(o.y1,h.floors[i]-.85),balcony:undefined}));
    }};
}

// Slopes expressed along the street and normal to it into the plot.
function plane([a,b]:P[]) {
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  return (s:number,t:number,y:number):RoofPlane=>[(s*dx+t*dz)/l,(s*dz-t*dx)/l,y];
}

function eightyFive(look:Look,r:P[]):Look {
  const p=plane(r);
  return {...common(look,'yellow'),floors:[3.12,2.95,2.86,2.84,1.9],
    roof:{...look.roof,tile:'tile',compound:{slopes:[p(-.005,.311,82.905),p(.02,-.31,85.04)],groups:[[0,1]]}},
    holes(s,i,l){
      if(s.edge!==0) return i<4 ? look.holes(s,i,l) : [];
      const u=.246*l;
      if(!i) return [door(-u,.49,2.36),light(u,1.32,2.53)];
      if(i===3) return [{...light(-u,.08,2.32),balcony:'iron',rail:[.21-l/2,l/2-.21]},light(u,.08,2.32)];
      return [-u,u].map(x=>i===4 ? light(x,.52,1.39,.45) : light(x));
    }};
}

function eightyNine(look:Look,r:P[]):Look {
  const p=plane(r);
  const stack=(x:number,z:number):NonNullable<CompoundRoof['caps']>[number]=>({
    chimney:true,plane:[0,0,86.94],ring:[[x-.26,z-.31],[x-.26,z+.31],[x+.26,z+.31],[x+.26,z-.31]]});
  return {...common(look,'white'),frame:'timber',floors:[3.12,2.72,2.72,2.65,2.06],
    roof:{...look.roof,tile:'tile',compound:{slopes:[p(.005,.405,84.422),p(.002,-.33,88.185)],groups:[[0,1]],
      caps:[stack(-77.6,281.45),stack(-75.94,282.24)],
      panels:[{kind:'skylight',corner:[-78.15,283.2],across:[.86,.05],up:[.06,-.95],count:1}]}},
    holes(s,i,l){
      if(s.edge===7 && (i===2 || i===3)) return look.holes(s,i,l).filter(o=>o.u+l/2<7.7);
      if(s.edge!==0) return look.holes(s,i,l);
      const u=.305*l;
      if(!i) return [{...door(-u,.57,2.58),transom:true},light(0,1.04,2.4),light(u,1.34,2.4)];
      return [-u,0,u].map(x=>light(x,i===4 ? .48 : .73,i===4 ? 1.69 : 2.08,.54));
    }};
}

// Flat terrace on the Beco corner, steep cross-gable centred over
// the four iron balconies, then a short roof parallel to the street.
function palace(look:Look,r:P[]):Look {
  const p=plane(r);
  const slopes=[p(.017,.01,84.916),p(.643,-.016,84.218),p(-.628,-.011,96.505),
    p(18,0,85-18*4.85),p(-18,0,85+18*14.37),p(0,.39,85.11),p(0,-.39,87.67),p(18,0,85-18*14.25)];
  return {...common(look,'pink'),belts:'white',floors:[4.26,2.19,2.19,2.19],
    roof:{...look.roof,tile:'tile',compound:{slopes,groups:[[0],[1,2,3,4],[5,6,7]]}},
    holes(s,i,l){
      if(s.edge===3) return i ? [-.3,0,.3].map(t=>light(l*t,.65,1.91,.41)) : [];
      if(s.edge!==0) return look.holes(s,i,l);
      if(!i) return [arch(door(.07*l,1.03,2.1)),door(.29*l,.49,2.6),door(.431*l,.49,2.64)];
      return [-.41,-.248,-.087,.079,.246,.41].map((t,j):Hole=>{
        const balcony=i>1 && j>0 && j<5;
        return {...light(t*l,balcony ? .04 : .58,1.89,.53),balcony:balcony?'iron':undefined,guard:i===1};
      });
    },
    front(f,_levels,top,detail){
      const kit=f.kit;
      kit.material='white';
      f.block(-4.96,4.58,top-.08,top+.12,0,.11);
      f.block(-4.89,4.53,87.03,87.19,0,.11);
      for(const u of [-2.56,-.92,.74,2.42]){
        kit.material='stone';
        f.block(u-.61,u+.61,85.19,86.89,0,.082);
        kit.material='glass';
        f.panel(u-.49,u+.49,85.31,86.77,.09);
        kit.material='white';
        f.panel(u-.025,u+.025,85.31,86.77,.11);
        f.panel(u-.49,u+.49,86.02,86.07,.11);
        kit.material='iron';
        f.block(u-.52,u+.52,85.82,85.87,.1,.19);
        if(!detail)for(let k=-4;k<=4;k++)f.block(u+k*.114-.012,u+k*.114+.012,85.29,85.82,.14,.17);
      }
    }};
}

// 99–103. The transverse south roof meets a long wing and a second,
// higher cross range. Do not extrapolate its ridge into the courtyard.
function cornerRoof(r:P[]):CompoundRoof {
  const p=plane(r);
  const a=r[0], dx=r[1][0]-a[0], dz=r[1][1]-a[1], l=Math.hypot(dx,dz);
  const v=(s:number,t:number):P=>[(dx*s+dz*t)/l,(dz*s-dx*t)/l];
  const at=(s:number,t:number):P=>{const [x,z]=v(s,t);return [a[0]+x,a[1]+z];};
  const slopes=[
    p(0,.15,93.31),p(.008,-.352,96.52),
    p(.284,-.004,92.796),p(-.299,.004,98.699),p(0,.71,90.13),p(0,-.6,113.1),
    p(.018,.206,89.056),p(-.016,-.214,104.532),p(0,1.08,62.42),
    p(0,0,94.6),p(8,0,52.4),p(-8,0,198.2),p(0,6,78.6),p(0,-6,133.7),p(0,4.4,91.62),
  ];
  return {slopes,groups:[[0,1,14],[2,3,4,5],[6,7,8],[9,10,11,12,13]],
    // Five flat caps over the eave break at 91.6 m, CMC 2021 and 2024.
    caps:[2.04,4.93,7.85,10.81,13.76].map(s=>({dormer:true,plane:[0,0,94.04],
      ring:[at(s+.86,.1),at(s+.86,1.93),at(s-.86,1.93),at(s-.86,.1)]})),
    panels:[
      {kind:'skylight',corner:at(7.5,18.55),across:v(0,6.12),up:v(1.13,0),count:5},
      {kind:'skylight',corner:at(1.96,34.41),across:v(6.51,0),up:v(0,1.08),count:5},
      {kind:'skylight',corner:at(7.35,10.55),across:v(1.53,0),up:v(0,1.5),count:1},
    ]};
}

function ninetyNine(look:Look,r:P[]):Look {
  return {...common(look,'white'),belts:'stone',floors:[3.12,3.24,3.94,3.9],
    roof:{...look.roof,tile:'tile',compound:cornerRoof(r)},
    holes(s,i,l) {
      if(s.edge!==0) {
        if(s.edge===1) return [];
        if(i===1) return [];
        const row=look.holes(s,i ? i-1 : 0,l);
        if(s.edge===9 && i<3) return row.filter(o=>o.u<0);
        return row;
      }
      const axes=[-.389,-.195,0,.195,.389].map(t=>t*l);
      if(!i) return [arch(door(axes[0],.68,2.24)),arch(door(axes[2],.72,2.27)),
        arch(door(axes[4],.66,2.3))];
      return axes.map((u,j):Hole=>{
        const o=arch(light(u,i===2 ? .08 : i===1 ? .23 : .78,i===1 ? 2.21 : 2.8,.75));
        if(i===2 && !j) return {...o,balcony:'iron',rail:[-.455*l,.455*l]};
        return {...o,guard:i===1};
      });
    }};
}

// Between 57 and 73. The sequence is anchored by the separately
// inventoried houses 67 and 75–77; the offsets use the lower street edge.
function westRoof(r:P[]) {
  const p=plane(r),[a,b]=r,l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;
  const v=(s:number,t:number):P=>[s*dx+t*dz,s*dz-t*dx];
  const at=(s:number,t:number):P=>{const [x,z]=v(s,t);return [a[0]+x,a[1]+z];};
  const stack=(s:number,t:number,y:number):NonNullable<CompoundRoof['caps']>[number]=>({
    chimney:true,plane:[0,0,y],ring:[at(s-.22,t-.26),at(s+.22,t-.26),at(s+.22,t+.26),at(s-.22,t+.26)]});
  return {p,v,at,stack};
}

function fiftySeven(look:Look,r:P[]):Look {
  const {p,v,at}=westRoof(r);
  const panel=(s:number,t:number,w:number,h:number)=>({
    kind:'skylight' as const,corner:at(s-w/2,t-h/2),across:v(w,0),up:v(0,h),count:1});
  return {...common(look,'plaster'),floors:[3.02,2.86,2.94],
    roof:{...look.roof,tile:'tile',compound:{
      slopes:[p(.002,.362,72.138),p(-.021,.379,73.291),p(12,0,72.2-12*6.28)],
      groups:[[0],[1,2]],panels:[panel(5.58,4.96,.6,.51),panel(5.76,5.75,.53,.72),
        panel(7.86,2.96,.68,.72),panel(10.49,3,.67,.7)]}},
    holes(s,i,l) {
      // The garden behind lies at 74.4 m, over the eaves (laser of 2024). Only at the west end is there a well, its floor at 67 m (ticket 1089).
      if(s.edge===2) return look.holes(s,i,l).filter(o=>o.u>2);
      if(s.edge!==0) return look.holes(s,i,l);
      return [-.38,-.16,.073,.378].map((t,j):Hole=>{
        const u=t*l;
        if(!i && j===2) return door(u,.5,2.49);
        if(i && j===2) return {...light(u,.11,2.25,.5),balcony:'iron',rail:[u-.81,u+.81]};
        const step=j===3 ? .31 : 0;
        return light(u,.78+step,2.01+step,.53);
      });
    }};
}

function fiftyNine(look:Look,r:P[]):Look {
  const {p,stack}=westRoof(r);
  return {...common(look,'wall'),floors:[3.29,2.77,2.73],
    roof:{...look.roof,tile:'tile',compound:{slopes:[p(.018,.334,72.871),p(-.02,-.415,77.796)],
      groups:[[0,1]],caps:[stack(4.44,.75,74.22)]}},
    holes(s,i,l) {
      if(s.edge!==0) return look.holes(s,i,l);
      const u=.246*l;
      if(!i) return [door(-u,.48,2.51),{...light(0,1.23,2.35,.24),guard:true},door(u,.48,2.53)];
      return [-u,u].map(x=>({...light(x),apron:'stone' as const}));
    }};
}

function sixtyThree(look:Look,r:P[]):Look {
  const {p}=westRoof(r);
  // The roof is sampled almost to the street line. Start the top wall
  // just behind it and express both slopes from the new first vertex.
  const setbackDepth=.4;
  const shift=setbackDepth/Math.hypot(r[3][0]-r[0][0],r[3][1]-r[0][1]);
  const rebased=(s:number,t:number,y:number):RoofPlane=>{
    const [x,z]=p(s,t,y);
    return [x,z,y+shift*(x*(r[3][0]-r[0][0])+z*(r[3][1]-r[0][1]))];
  };
  return {...common(look,'plaster'),floors:[3.18,2.65,2.58,2.36],setback:true,setbackDepth,
    roof:{...look.roof,tile:'tile',compound:{slopes:[rebased(-.007,.324,76.793),rebased(-.007,-.396,79.506)],
      groups:[[0,1]]}},
    holes(s,i,l) {
      if(s.edge!==0) return look.holes(s,i,l);
      if(!i) return [{...door(-.175*l,1.09,2.81),colour:'doorGreen',transom:true},
        {...door(.317*l,.41,2.88),colour:'doorGreen',transom:true}];
      return [-.233*l,.233*l].map(u=>light(u,.68,i===3 ? 1.89 : 2.03,.47));
    }};
}

function seventyThree(look:Look,r:P[]):Look {
  const {p,stack}=westRoof(r);
  return {...common(look,'pink'),belts:'stone',floors:[2.68,2.37,2.36,1.82],
    roof:{...look.roof,tile:'tile',compound:{
      slopes:[p(.028,.318,76.96),p(0,-.339,80.02),p(.288,-.047,77.118),p(0,1,73.5)],
      groups:[[0,1],[2,3]],caps:[stack(1.15,4.3,79.48)]}},
    holes(s,i,l) {
      if(s.edge!==0) return look.holes(s,i,l);
      if(!i) return [{...door(-.314*l,.43,2.29),colour:'doorGreen'},
        {...light(0,.84,2.26,.39),guard:true},{...door(.314*l,.43,2.3),colour:'doorGreen'}];
      return [-.226*l,.226*l].map(u=>i===3 ? light(u,.43,1.42,.39) : light(u,.61,1.94,.48));
    }};
}


function fiftyOne(look:Look,r:P[]):Look {
  const {p,stack}=westRoof(r);
  return {...common(look,'concrete'),belts:'stone',floors:[3.94,3.2,3.12,3.12],
    roof:{...look.roof,tile:'tile',compound:{
      // One pitch up to the north wall, laser of 2024 (ticket 1056): no flat strip behind it.
      slopes:[[.0969,-.2445,74.904]],
      groups:[[0]],caps:[stack(7.65,8.85,79.48)]}},
    holes(s,i,l) {
      if(s.edge!==0) return look.holes(s,i,l);
      if(!i) return [{...door(-.333*l,1.22,3.25),pane:'shop',transom:true},
        {...door(0,1.05,3.25),transom:true},{...door(.333*l,1.22,3.25),pane:'shop',transom:true}];
      if(i===1) return [light(-3.42,.84,2.52,.47),light(-2,.84,2.52,.47),
        light(0,.84,2.52,1.08),light(2.84,.84,2.52,.92)];
      return [light(-2.87,.86,2.46,.57),{...light(0,.09,2.46,1.11),balcony:'solid'},
        light(2.87,.86,2.46,.57)];
    }};
}

function fortyThree(look:Look,r:P[]):Look {
  const {p,v,at,stack}=westRoof(r);
  const panel=(s:number,t:number,w=.8,h=.88)=>({
    kind:'skylight' as const,corner:at(s-w/2,t-h/2),across:v(w,0),up:v(0,h),count:1});
  const setbackDepth=1;
  const [x,z,y]=p(0,.33,72.7);
  const [a,b]=v(0,1);
  const dx=r[5][0]-r[0][0],dz=r[5][1]-r[0][1];
  const shift=setbackDepth*(a*dx+b*dz)/Math.hypot(dx,dz);
  return {...common(look,'white'),setback:true,setbackDepth,floors:[3.22,2.98,2.99,2.62],
    roof:{...look.roof,tile:'tile',compound:{slopes:[[x,z,y+.33*shift]],groups:[[0]],
      caps:[stack(7.98,7.11,78.56)],panels:[panel(3.43,7.62),panel(9.9,6.76),
        panel(12.38,6.73,.53,.73),panel(7.97,9.78,1.92,.74)]}},
    holes(s,i,l) {
      if(s.edge===4) return [];
      if(s.edge!==0) return look.holes(s,i,l);
      if(!i) return [door(-.436*l,.49),{...door(-.319*l,.79),transom:true},
        ...[-.101,.113,.335].map(t=>door(t*l,1.07,2.68))];
      return [-.319,-.101,.113,.335].map((t,j):Hole=>{
        const u=t*l;
        if(i===3) return light(u,.61,2,.61);
        if(!j||j===3) return {...light(u,.1,2.39,.77),balcony:'iron',rail:[u-1.17,u+1.17]};
        return {...light(u,.84,2.39,.71),apron:'stone'};
      });
    }};
}

function fortyOne(look:Look,r:P[]):Look {
  const {p,v,at}=westRoof(r);
  return {...common(look,'blue'),belts:'stone',floors:[2.78,2.43,2.44,2.44],
    roof:{...look.roof,tile:'tile',compound:{
      slopes:[p(0,.41,70.3),p(0,-6,92),p(0,0,70.5),p(-.18,0,73.85),p(0,6,20)],
      groups:[[0,1],[2],[3,4]],panels:[13.6,16.9].map(t=>({
        kind:'skylight',corner:at(2.71,t),across:v(1.43,0),up:v(0,.79),count:1}))}},
    holes(s,i,l) {
      if(s.edge===2) return [];
      // The last bay faces a 6 cm joint. Even the upper sill runs into no. 39.
      if(s.edge!==0) return look.holes(s,i,l).filter(o=>s.edge!==6||o.u<7);
      const u=.31*l;
      if(!i) return [door(-u,.49,2.29),light(0,.73,2.18,.69),light(u,.73,2.18,.69)];
      if(i===1) return [light(-1.26,.66,1.95,.68),light(1.26,.66,1.95,.68)];
      return [light(-u,.63,2,.56),{...light(0,.08,2,.67),balcony:'iron'},light(u,.63,2,.56)];
    }};
}

function thirtyNine(look:Look,r:P[]):Look {
  const {p,at}=westRoof(r);
  return {...common(look,'pink'),base:['stoneOld',2.93],floors:[3.13,2.88,2.82],
    roof:{...look.roof,tile:'tile',compound:{
      slopes:[p(0,.5,68.36),p(0,-.55,74.14)],groups:[[0,1]],
      caps:[[1.22,.72,4.52],[5.78,.72,4.52],[3.58,9.6,6.1],[6.05,9.53,6.1]].map(([s,start,end])=>{
        const half=start>end ? -.72 : .82;
        return {dormer:true,gable:.45,plane:[0,0,70.4],
          ring:[at(s+half,start),at(s+half,end),at(s-half,end),at(s-half,start)]};
      })}},
    holes(s,i,l) {
      if(s.edge!==0) return look.holes(s,i,l);
      const u=.307*l;
      if(!i) return [light(-u,.82,2.39,.57),door(0,.58),door(u,.58)];
      return [{...light(-u),guard:i===2},{...light(0,i===2 ? .1 : .64,2.22,.61),balcony:'iron'},
        {...light(u),guard:i===2}];
    }};
}


// Couraça de Lisboa, CMC odd side, sheets 31–37. The single dormer
// belongs to 31–33, west of the house with two roof lights.
function upperPair(look:Look,r:P[],east:boolean):Look {
  const {p,v,at,stack}=westRoof(r);
  const entrance=(x:number,half:number):Hole=>east ?
    {...door(x,half),glazed:true,grid:[3,3],colour:'timberPale'} :
    {...door(x,half,2.39),colour:'timberDark',shopfront:{leaf:'panelPair'}};
  const window=(o:Hole):Hole=>east ? o : {...o,bayDetail:{shutterBox:'stone'}};
  const compound:CompoundRoof=east ? {
    slopes:[p(.024,.432,66.22),p(-.025,-.333,71.9),p(0,.52,60.1)],
    groups:[[0,1],[2]],caps:[stack(6.23,5.25,71.72)],
    panels:[[3.12,4.35],[5.16,11.02]].map(([s,t])=>({kind:'skylight',
      corner:at(s-.42,t-.3),across:v(.84,0),up:v(0,.6),count:1}))
  } : {
    slopes:[p(.006,.353,65.27),p(-.036,-.338,69.46)],groups:[[0,1]],
    caps:[{dormer:true,gable:.47,plane:[0,0,67.18],
      ring:[at(3.43,.67),at(3.43,5.91),at(1.54,5.91),at(1.54,.67)]}]
  };
  return {...common(look,'white'),floors:east ? [3.18,2.88,2.83] : [2.91,2.77,2.71],
    roof:{...look.roof,tile:'tile',compound},
    holes(s,i,l) {
      if(s.edge!==0) return look.holes(s,i,l);
      const u=.312*l;
      if(!i) return east ? [entrance(-u,.48),light(0,.88,2.32,.48),entrance(u,.51)] :
        [window(light(-u,.72,2.26,.5)),entrance(0,.48),entrance(u,.53)];
      return [-.235*l,.235*l].map(x=>window({...light(x,.7,2.05,.53),apron:east ? 'stone' : undefined}));
    }};
}

function seventeen(look:Look,r:P[]):Look {
  const {p}=westRoof(r);
  return {...common(look,'plaster'),floors:[3.02,2.8,2.76],
    roof:{...look.roof,tile:'tile',compound:{slopes:[p(0,.41,62.01),p(0,-.35,63.5)],groups:[[0,1]]}},
    holes(s,i,l) {
      if(s.edge===2) return look.holes(s,i,l).filter(o=>i!==1 || o.u<1);
      if(s.edge!==0) return look.holes(s,i,l);
      const shutter=(o:Hole):Hole=>({...o,bayDetail:{shutterBox:'stone'}});
      return i ? [shutter(light(-l*.232)),shutter(light(l*.232))] :
        [{...door(-l*.23,.57),glazed:true,pairedLights:'small'},shutter(light(l*.23,.87,2.28,.49))];
    }};
}

// The narrow end of no. 19 faces the junction, not the long elevation.
function nineteen(look:Look,r:P[]):Look {
  const {p}=westRoof(r);
  // Move the plane origin to the short recessed wall on the upper left.
  const shift=.44;
  const dx=r[4][0]-r[0][0],dz=r[4][1]-r[0][1];
  const [nx,nz]=p(0,1,0),along=shift/(nx*dx+nz*dz);
  const local=(ds:number,dt:number,y:number):RoofPlane=>{
    const [x,z]=p(ds,dt,0);
    return [x,z,y+along*(x*dx+z*dz)];
  };
  return {...common(look,'white'),floors:[3.19,3.04,2.79],
    roof:{...look.roof,tile:'tile',compound:{slopes:[
      local(0,.32,64.57),local(-.073,-.33,66.04),local(.39,0,62.25),local(-.4,0,69.44),local(0,-.32,66.46)],
      groups:[[0,1],[2,3,4]]}},
    holes(s,i,l) {
      if(s.edge===1 && i) return [{...light(0,.08,i===2 ? 1.89 : 2.34,.49),
        balcony:'solid',canopy:i===2 ? .83 : undefined}];
      if(s.edge!==0) return look.holes(s,i,l);
      const u=-.336*l;
      if(!i) return [{...door(u,.69,2.05),y0:-1.67,rise:.65,colour:'doorGreen',shopfront:{leaf:'panelPair',transom:true}},
        {...light(-.051*l,.76,2.65,.73),balconyLight:true,rise:.19},
        {...light(.232*l,.85,2.58,.51),balconyLight:true,rise:.18},
        {...light(.338*l,.85,2.58,.51),balconyLight:true,rise:.18}];
      const left:Hole=i===1 ? {...light(u,.11,2.5,.65),balcony:'solid',balconyLight:true} :
        light(u,.61,2.14,.63);
      return [left,light(-.106*l,.72,2.25,.54),light(.004*l,.72,2.25,.54),
        ...(i===1 ? [light(.282*l,.61,2.39,.7)] :
          [light(.232*l,.66,2.18,.5),light(.338*l,.66,2.18,.5)])];
    }};
}

const isNineteen=(h:House)=>h.seed===1791255036 && onFloor(h,55.66) && h.floors===3 &&
  h.outline?.length===5 && h.outline[0][0]===-195.5 && !!h.front && !h.front.profile &&
  !h.lidar && !h.courts && !h.streetWalls;
const isNine=(h:House)=>h.seed===527429633 && h.floors===5 && h.outline?.length===7 &&
  (onFloor(h,49.11) && h.outline[0][0]===-223 || onFloor(h,49.19) && h.outline[0][0]===-222.9) && !h.lidar && !!h.front && !h.front.profile && !h.courts && !h.streetWalls;

// Use the same terrace cut for the rendered shell and its opening survey.
export function portagemPlot(h:House):House {
  if(h.front?.tiers) return h;
  if(isNineteen(h) && h.front) {
    const inset=[0,0,0,0,0];
    return {...h,front:{...h.front,tiers:[{first:0,inset,eavesEdges:[0]},{first:2,inset,jog:[3.8,.44,'left']}]}};
  }
  if(!isNine(h)) return h;
  const inset=[0,0,0,0,0,0,0];
  return {...h,front:{...h.front!,tiers:[
    {first:0,inset,rails:[[0,0,.309],[6,.76,1]]},
    {first:3,inset,jog:[3.04,1.96,'left']}
  ]}};
}

function nine(look:Look,r:P[]):Look {
  const {p,v,at,stack}=westRoof(r);
  // Origin of the last storey is on the wall behind the small terrace.
  const shift=1.96, dx=r[6][0]-r[0][0], dz=r[6][1]-r[0][1];
  const [ux,uz]=v(1,0), along=shift*(dx*ux+dz*uz)/(dx*uz-dz*ux);
  const pitch=(s:number,t:number,y:number)=>p(s,t,y+s*along+t*shift);
  return {...common(look,'azulejoWhite'),low:'stoneOld',base:undefined,corners:'stone',cornice:'stone',
    floors:[3.48,3.46,3.16,3.54],belts:'stone',
    roof:{...look.roof,tile:'tile',compound:{
      // Short lower eave, steep step at t=1.27 and a shallower tiled pitch.
      slopes:[pitch(0,.30,62.76),pitch(-.0113,-.2072,66.05),
        pitch(.0163,.2463,64.186),pitch(0,13.5,46.72)],
      groups:[[0,1],[1,2,3]],caps:[stack(7.61,8.76,65.84),
        {plane:[0,0,64.19],ring:[at(6.48,9.42),at(8.47,9.42),at(8.54,11.51),at(6.66,11.58)]}],
      panels:[{kind:'skylight',corner:at(6.18,6.52),across:v(.64,0),up:v(0,.58),count:1}]}},
    holes(s,i,l) {
      // The rear three edges abut higher wings. The next edge faces the lane.
      if(s.edge===3 || s.edge===5 || (s.edge===4 && i===2)) return [];
      if(s.edge!==0) return look.holes(s,i,l);
      return (i===3 ? [-.363,-.066,.158,.382] : [-.363,-.121,.121,.363]).flatMap((t,j):Hole[]=>{
        const u=t*l;
        if(!i) {
          if(!j || j===3) return [{...door(u,.65,2.73),rise:.23,shopfront:{leaf:'panelPair',transom:true},
            colour:j===3 ? 'doorGreen' : 'timberDark'}];
          return [{...light(u,.72,2.73,.65),rise:.23,guard:true,balconyLight:true,grid:[2,1]}];
        }
        if(i===3 && !j) return [];
        const o:Hole={...light(u,i===2 ? .72 : .1,i===3 ? 2.77 : 2.59,.66),
          balconyLight:true,grid:[2,1],guard:i===3};
        if(i===1 && !j) return [{...o,balcony:'iron',rail:[-.455*l,.455*l],
          ironwork:{pattern:'scroll',corbels:8,paired:true}}];
        return [o];
      });
    }};
}

// Downhill side opposite 17–19. The west hip and the taller east corner
// are separate. The original maximum is not a continuous ridge.
export function portagemLower(h:House,look:Look):Look {
  const r=h.outline;
  if(h.seed!==1145546467 || !onFloor(h,51.01) || r?.length!==8 || r[0][0]!==-189.1 ||
    h.front || h.lidar?.eaves!==56.1 || h.lidar.ridge!==60.2 ||
    h.lidar.parts || h.lidar.compound || h.lidar.planes || h.streetWalls) return look;
  const {p,at,stack}=westRoof(r);
  const dormer=(s:number,t:number,d:number):NonNullable<CompoundRoof['caps']>[number]=>({
    dormer:true,gable:.41,plane:[0,0,58.04],ring:[
      at(s+.69*d,t),at(s+.69*d,t+3*d),at(s-.69*d,t+3*d),at(s-.69*d,t)]});
  const base={...common(look,'plaster'),cornice:'stone',corners:'stone'};
  const end:Look={...base,base:undefined,land:undefined,floors:[3.24,3.24,3.54],belts:'stone',corners:'stone',
    holes(s,i,l) {
      // The quay-side arch is visible below the lower balcony in photo 02.
      // The equivalent level at the street end is behind the retaining wall.
      if(!i) return s.edge===1 ? [] : [{...light(-.22*l,.74,2.46,.61),rise:.18,grid:[4,3]}];
      if(s.edge===1) return [{...light(-.12*l,.7,i===2 ? 2.4 : 2.39,.61),rise:i===2 ? .55 : .18,grid:[4,3]}];
      if(i===1) return [{...light(-.22*l,.08,2.52,.62),balcony:'iron',rise:.18,grid:[4,3],
        rail:[-.36*l,-.08*l],ironwork:{corbels:2}}];
      return [{...light(-.32*l,.64,2.63,.57),grid:[4,3],balcony:'iron',rail:[-.455*l,-.023*l],
        ironwork:{corbels:4}},
        {...light(-.105*l,.11,2.63,.59),grid:[4,3]}];
    }};
  return {...base,base:undefined,floors:[4.53],
    second:s=>s.edge===1||s.edge===2,opposite:()=>({look:end,offset:-5.49}),
    roof:{...look.roof,tile:'tile',compound:{slopes:[
      p(0,.41,55.55),p(0,-.43,58.59),p(-.48,0,66.94),
      p(0,.43,56.35),p(0,-.43,60.89),p(.48,0,55.51),p(-.48,0,63.83),
      p(.48,0,54.29),p(-.48,0,63.87),p(0,-.39,60.73),p(0,.51,55.33),
      p(.51,0,59.32),p(-.51,0,61.78),p(0,.47,59.61),p(0,-.47,61.63),
      p(8,0,53.79),p(0,-8,92.9),p(-8,0,93.2),
      p(-.41,0,60.89),p(0,-.36,59.86),p(0,.45,57.95),p(5,0,40.2)],
      groups:[[0,1,2],[3,4,5,6],[7,8,9,10],[11,12,13,14,15,16,17],[18,19,20,21]],
      caps:[dormer(7.67,1.08,1),dormer(10.39,1.08,1),dormer(8.59,10.72,-1),
        dormer(11.25,10.72,-1),stack(16.12,1.74,57.37),stack(10.04,6.95,59.45)]}},
    holes(s,i,l) {
      if(s.edge!==0) return look.holes(s,i,l);
      return look.holes(s,i,l).map(o=>o.pane==='door' ? o :
        {...o,y0:Math.max(o.y0,1.71-.067*o.u),y1:3.58});
    }};
}

// Travessa, DGT LO-174360. Both street fronts retain their observed
// arrangement. The sloping lane at the back exposes one storey less.
function travessaCorner(look:Look,r:P[]):Look {
  const {p,v,at,stack}=westRoof(r);
  const compound:CompoundRoof={
    slopes:[p(-.0424,.2643,70.058),p(.0519,-.2845,72.955),
      p(.1183,-.2259,70.725),p(-.8,-8,143.5),p(0,.42,65.6)],
    groups:[[0,1,3],[2,4]],
    caps:[stack(-1.16,6.06,72.08),stack(3.28,6.6,72.16),stack(4.86,7,72.2)],
    panels:[{kind:'skylight',corner:at(5.03,5.28),across:v(.66,0),up:v(0,.66),count:1}]
  };
  const base=common(look,'white');
  const street:Look={...base,floors:[2.85,2.82,2.72,2.49,2.02],holes(s,i,l){
    // The party wall with 4711 covers the lower rows, but leaves
    // the two upper lights above its ridge on the southern axis.
    if(s.edge===2 && i<3) return [];
    return look.holes(s,i,l).map(o=>({...o,
      y0:s.edge===2 && i===3 ? 1.56 : o.y0,y1:Math.min(o.y1,this.floors[i]-.24)}));
  }};
  return {...base,roof:{...look.roof,tile:'tile',compound},
    floors:[2.85,2.89,2.48,2.36],holes(s,i,l){
      return look.holes(s,i,l).map(o=>({...o,y1:Math.min(o.y1,this.floors[i]-.24)}));
    },raisedEaves:{0:69.85,1:69.85,2:69.85},
    second:s=>s.edge!==undefined && s.edge<=2,opposite:()=>({look:street,offset:0})};
}

function travessaPink(look:Look,r:P[]):Look {
  const {p,at}=westRoof(r);
  const compound:CompoundRoof={
    slopes:[p(.0647,.4541,63.957),p(-.1055,-.3779,67.222)],groups:[[0,1]],
    caps:[{chimney:true,plane:[0,0,67.1],ring:[at(5.7,5.65),at(7,5.65),at(7,6.6),at(5.7,6.6)]}]
  };
  const base=common(look,'pink');
  const street:Look={...base,floors:[2.8,2.99,2.86,3.17]};
  const width=Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1]);
  return {...base,roof:{...look.roof,tile:'tile',compound},cornice:undefined,
    front:(f,levels,top,detail)=>{
      look.front?.(f,levels,top,detail);
      const saved=f.kit.material;
      const edge=(u:number,shift:number,d:number)=>f.at(u-width/2,63.957+.0647*u+shift,d);
      f.kit.material='stone';
      f.kit.quad(edge(0,-.2,.19),edge(width,-.2,.19),edge(width,-.07,.19),edge(0,-.07,.19),f.out);
      f.kit.quad(edge(0,-.2,0),edge(width,-.2,0),edge(width,-.2,.19),edge(0,-.2,.19),
        f.at(0,-1,0).sub(f.at(0,0,0)));
      f.kit.material='tile';
      f.kit.quad(edge(0,0,0),edge(width,0,0),edge(width,-.11,.26),edge(0,-.11,.26),
        f.at(0,1,0).sub(f.at(0,0,0)));
      f.kit.material=saved;
    },floors:[3.35,3.4,3.05],holes:(s,i,l)=>s.edge===2 && i===2
      ? look.holes(s,3,l).map(o=>({...o,y0:.65,y1:2.26})) : [],
    raisedEaves:{0:63.95},second:s=>s.edge===0,opposite:()=>({look:street,offset:0})};
}

// The modern placement pass no longer pushes recorded fronts onto
// the pavement. Keep the surveyed axes and the world positions of the
// skylights, but use the new threshold and roof origin.
const remeasured=new Map<number,[P,P,number,number,(look:Look,r:P[])=>Look]>([
  [402452983,[[-145.8,270.2],[-146.1,271.4],61.17,4,fortyThree]],
  [1384031721,[[-152.6,268.9],[-152.8,270.1],60.16,4,fortyOne]],
  [707973136,[[-131.7,273.4],[-131.9,273.9],61.29,4,fiftyOne]],
  [1001471632,[[-159.9,267.5],[-160.1,268.7],59.52,3,thirtyNine]],
  [1452503443,[[-165.9,266.6],[-166.1,268.1],57.33,3,(look,r)=>upperPair(look,r,true)]],
  [319393768,[[-172.2,266.1],[-172.3,267.1],56.88,3,(look,r)=>upperPair(look,r,false)]],
  [527429633,[[-222.9,243.8],[-223,244],49.11,5,nine]],
  [1251275457,[[-123.4,276.6],[-123.5,276.8],63.25,3,fiftySeven]],
  [2047161869,[[-112.5,280.7],[-112.7,281.2],64,3,fiftyNine]],
  [243075514,[[-107,282.5],[-107.1,282.7],65.27,4,sixtyThree]]
]);

export function couracaBeco(h:House,look:Look):Look {
  const r=h.outline;
  if(!r || !h.front || h.front.profile || h.lidar || h.streetWalls || h.courts) return look;
  const record=remeasured.get(h.seed);
  if(record && r[0][0]===record[0][0] && r[0][1]===record[0][1] &&
     h.floors===record[3] && Math.abs(h.floor-record[2])<.6) {
    const [a,b,base,,form]=record,dx=a[0]-b[0],dz=a[1]-b[1];
    const old=form(look,[b,[r[1][0]-dx,r[1][1]-dz],...r.slice(2)]);
    const roof=old.roof.compound!;
    if(h.seed===1001471632) {
      // Shorter measured street frontage depth. Re-seat the two fronts
      // rather than leaving them in the air beyond the tile edge.
      const {at}=westRoof(r);
      for (const [j,u] of [1.22,5.78].entries()) {
        const cap=roof.caps![j];
        cap.ring[0]=at(u+.82,.24);
        cap.ring[3]=at(u-.82,.24);
      }
    }
    if(h.seed===319393768) {
      const {at}=westRoof(r),cap=roof.caps!.find(c=>c.dormer)!;
      cap.ring[0]=at(3.43,.24);
      cap.ring[3]=at(1.54,.24);
    }
    const slopes=roof.slopes.map(([x,z,y]):RoofPlane=>[x,z,y+x*dx+z*dz]);
    const floors=old.floors.map(f=>f+(base-h.floor)/old.floors.length);
    return {...old,floors,roof:{...old.roof,compound:{...roof,slopes}}};
  }
  if(isNine(h)) return nine(look,r);
  if(h.seed===1720765770 && onFloor(h,56.95) && h.floors===5 && r.length===8 && r[0][0]===-180.9)
    return travessaCorner(look,r);
  if(h.seed===2047171777 && onFloor(h,52.13) && h.floors===4 && r.length===4 && r[0][0]===-208.7)
    return travessaPink(look,r);
  if(h.seed===1452503443 && onFloor(h,57.33) && h.floors===3 && r.length===6 && r[0][0]===-166.1)
    return upperPair(look,r,true);
  if(h.seed===319393768 && onFloor(h,56.88) && h.floors===3 && r.length===5 && r[0][0]===-172.3)
    return upperPair(look,r,false);
  if(isNineteen(h))
    return nineteen(look,r);
  if(h.seed===286717661 && onFloor(h,53.47) && h.floors===3 && r.length===4 && r[0][0]===-202.8)
    return seventeen(look,r);
  if(h.seed===402452983 && onFloor(h,61.17) && h.floors===4 && r.length===6 && r[0][0]===-146.1)
    return fortyThree(look,r);
  if(h.seed===1384031721 && onFloor(h,60.16) && h.floors===4 && r.length===7 && r[0][0]===-152.8)
    return fortyOne(look,r);
  if(r.length===4) {
    if(h.seed===707973136 && onFloor(h,61.29) && h.floors===4 && r[0][0]===-131.9) return fiftyOne(look,r);
    if(h.seed===1001471632 && onFloor(h,59.52) && h.floors===3 && r[0][0]===-160.1) return thirtyNine(look,r);
    if(h.seed===1251275457 && onFloor(h,63.25) && h.floors===3 && r[0][0]===-123.5) return fiftySeven(look,r);
    if(h.seed===2047161869 && onFloor(h,64) && h.floors===3 && r[0][0]===-112.7) return fiftyNine(look,r);
    if(h.seed===243075514 && onFloor(h,65.27) && h.floors===4 && r[0][0]===-107.1) return sixtyThree(look,r);
    if(h.seed===1177592334 && onFloor(h,67.64) && h.floors===4 && r[0][0]===-100.2) return seventyThree(look,r);
  }
  if(h.seed===1049714021 && onFloor(h,77.42) && h.floors===3 && r.length===10 && r[0][0]===-39.1)
    return ninetyNine(look,r);
  if(h.seed===328399343 && onFloor(h,70.45) && h.floors===5 && r.length===8 && r[0][0]===-81)
    return eightyNine(look,r);
  if(h.seed===1122405556 && onFloor(h,68.99) && h.floors===4 && r.length===4 && r[0][0]===-87)
    return eightyFive(look,r);
  if(h.seed===2125700041 && onFloor(h,74.06) && h.floors===4 && r.length===4 && r[0][0]===-58.7)
    return palace(look,r);
  return look;
}
