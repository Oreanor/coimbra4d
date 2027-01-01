import { onFloor } from './sameFloor.ts';
import type { Ground, House, P } from './city.ts';
import type { Detail, MeshKit } from './build.ts';
import { archCurve, facade } from '../../src/world3d/landmarks/parts.ts';
import type { Hole, Look } from './houses.ts';

// The masonry at 5 and 7 follows the garden, independently of the house.
// CMC odd side p. 3, 2025 street photographs 06, 08, 10 and 12.
export function salvadorGarden(kit:MeshKit,h:House,detail:Detail,ground?:Ground) {
  const start=h.outline?.[0];
  if (!start || start[0]!==-70.1 || start[1]!==-49.9 || h.front?.profile?.eaves!==94.58) return;
  const points:P[]=[start,[-62.1,-45.25],[-58.6,-44.05],[-55.6,-44.4],[-47.3,-49.9]];
  const heights=[83.42,84.2,84.35,84.65,86.5];
  for(let i=0;i<points.length-1;i++) {
    const [x,z]=points[i], [u,v]=points[i+1], length=Math.hypot(u-x,v-z);
    const a=ground?.(x,z) ?? heights[i], b=ground?.(u,v) ?? heights[i+1];
    const width=i===0 ? .98 : i===3 ? 1.86 : 0;
    const centre=i===0 ? .89 : 1.63;
    const base=a+(b-a)*centre/length+.08, top=Math.max(a,b)+3.12;
    for (const sign of [-1,1]) {
      const f=facade(kit,x,z,sign*(z-v)/length,sign*(u-x)/length);
      function wall(l:number,r:number,lo:number,hi:number,finish:string,depth=.17) {
        kit.material=finish;
        f.block(sign===1?l:-r,sign===1?r:-l,lo,hi,0,depth);
      }
      const bottom=Math.min(a,b)-.36;
      if (!width || detail===2) {
        wall(-.04,length+.04,bottom,top,'rubbleGrey');
        continue;
      }
      const l=centre-width/2, r=centre+width/2, head=base+2.21;
      wall(-.04,l,bottom,top,'rubbleGrey');
      wall(r,length+.04,bottom,top,'rubbleGrey');
      wall(l,r,bottom,base,'stoneOld',.19);
      wall(l-.13,l,base,head,'stoneOld',.193);
      wall(r,r+.13,base,head,'stoneOld',.193);
      if(i===0) {
        wall(l,r,head,top,'rubbleGrey');
        wall(l,r,base,head-.36,'timberDark',.04);
        wall(l,r,head-.36,head,'glass',.04);
        wall(l-.13,r+.13,head,head+.13,'stoneOld',.197);
      } else {
        const opening={u:centre*sign,half:width/2,y0:base,spring:head,rise:.22};
        kit.material='wine';
        f.fill(opening,.064,12);
        wall(centre-.024,centre+.024,base,head+.18,'timberDark',.074);
        kit.material='stoneOld';
        f.surround(opening,.15,.20,12,false);
        const curve=archCurve(width/2,.22,12);
        for(let k=1;k<curve.length;k++) {
          const [p,y]=curve[k-1], [q,w]=curve[k], c=centre*sign;
          kit.material='rubbleGrey';
          kit.quad(f.at(c+p,head+y+.018,.17),f.at(c+q,head+w+.018,.17),
            f.at(c+q,top,.17),f.at(c+p,top,.17),f.out);
        }
      }
    }
  }
}

// Low entrance of 17. Its pavement is above the adjoining door of 15.
export function salvadorLanding(look:Look):Look {
  return {...look, floors:[2.43,2.4], jetty:0, wall:'pink', band:'stoneOld',
    second:undefined, opposite:undefined, land:undefined, base:undefined,
    holes(s,i,l) {
      if(s.edge!==2) return [];
      const casement=(fraction:number):Hole=>({u:(fraction-.5)*l,pane:'casement',half:.405,y0:.84,y1:2.06});
      if(i) return [.36,.75].map(casement);
      return [{u:-.31*l,pane:'door',half:.432,y0:0,y1:2.05,colour:'timber',
        surveyedEntry:true,raisedEntry:true},casement(.55),casement(.815)];
    }};
}

// The photographs only resolve part of the southern church annex.
export function salvadorVestry(look:Look, edge:number, height:number):Look {
  const n=2;
  return {...look, floors:Array(n).fill(height/n), jetty:0, wall:'limeOld',
    second:undefined, opposite:undefined, base:undefined,
    holes(s,i,l) {
      const door:Hole={u:0,pane:'door',half:.53,y0:0,y1:2.28,colour:'timberDark',surveyedEntry:true};
      if(s.edge===9) return i ? [{u:0,pane:'lattice',half:.57,y0:.50,y1:1.75}] : [{...door,y1:2.08}];
      if(s.edge===0) return i ? [{u:0,pane:'plain',half:.37,y0:.82,y1:1.31}] : [{...door,y1:2.08}];
      if(s.edge===2 && i===1)
        return [{u:.23*l,pane:'casement',half:.43,y0:.58,y1:2.04,rise:.18}];
      return [];
    }};
}

export function salvadorApproach(kit:MeshKit,h:House,detail:Detail) {
  if(h.seed===1274129942 && h.front?.profile?.parts?.[1]?.eaves===95.17) {
    const [a,b]=h.front.profile.parts[1].ring, dx=b[0]-a[0], dz=b[1]-a[1], l=Math.hypot(dx,dz);
    const f=facade(kit,a[0],a[1],-dz/l,dx/l);
    const level=90.34;
    kit.material='rubbleGrey';
    f.block(.04,l,88.27,level-.12,-.07,1.08);
    kit.material='stoneOld';
    f.block(.03,l,level-.12,level,-.04,1.11);
    for(let i=0;i<5;i++) f.block(.08,1.28,88.27,level-.165*(i+1),1.08+i*.26,1.35+i*.26);
    if(detail===2) return;
    kit.material='iron';
    f.block(1.31,l-.06,level+.89,level+.94,1.01,1.065);
    f.block(1.31,l-.06,level+.11,level+.14,1.01,1.065);
    for(let i=0;i<=17;i++) {
      const u=1.33+i*(l-1.42)/17;
      f.block(u-.014,u+.014,level,level+.92,1.02,1.05);
    }
  }
  if(h.seed!==935690220 || h.front?.profile?.eaves!==97.9) return;
  // The door of 25 is in the yard wall, not under its balcony.
  const l=Math.hypot(5,.9);
  for(const sign of [-1,1]) {
    const f=facade(kit,-10.8,-40.3,-.9*sign/l,5*sign/l);
    const span=(a:number,b:number,y:number,t:number,d:number)=>{
      f.block(sign===1?a:-b,sign===1?b:-a,y,t,0,d);
    };
    kit.material='limeFaint';
    span(-.02,1.21,89.41,93.86,.13);
    span(2.49,l+.02,89.41,93.86,.13);
    span(1.21,2.49,92.57,93.86,.13);
    kit.material='stoneOld';
    span(1.1,1.23,89.88,92.58,.16);
    span(2.47,2.6,89.88,92.58,.16);
    span(1.1,2.6,92.56,92.72,.16);
    span(1.2,2.5,89.41,90.13,.19);
    kit.material='doorGreen';
    span(1.2,2.49,90.12,92.57,.055);
    if(!detail) {
      kit.material='iron';
      for(let i=0;i<19;i++) span(1.26+i*.066,1.272+i*.066,90.13,92.56,.071);
    }
  }
}

// Rua de São Salvador, 2026. Street inventory and checks with the adjoining
// roofs are in dossiers/today/rua-de-sao-salvador. Edge numbers depend on the
// exact footprint, including its first vertex.
const lots = new Map<number, [number, number, number[][]]>([
  [1862711136, [2290, 84.13, [[-54.6,-34],[-63.7,-44.5],[-72.4,-49],[-77.8,-42.6],[-75.6,-40.8],[-75.1,-35.3],[-65.1,-38.1],[-57.8,-29.9],[-55.5,-32.1],[-55.9,-33.1]]]],
  [1624380967, [2806, 84.71, [[-70.1,-49.9],[-60.5,-50.8],[-61.4,-54.9],[-53.7,-56.8],[-54.6,-58.6],[-59.1,-63.2],[-71,-61.8]]]],
  [63072220, [4020, 94.07, [[50.3,-49.9],[48,-57.2],[41.2,-55.4],[40.3,-58.6],[36.6,-57.7],[38.9,-46.7]]]],
  [2138305326, [4134, 91.85, [[22,-36.7],[43.5,-40.3],[41.6,-47.6],[38.9,-46.7],[39.4,-44],[21.1,-40.3]]]],
  [455590762, [4599, 90.18, [[6.5,-35.3],[-4.4,-36.7],[-1.2,-25.8],[7.4,-29.9]]]],
  [864662999, [5281, 92.75, [[43.5,-40.3],[52.1,-42.6],[50.3,-49.9],[41.6,-47.6]]]],
  [404876758, [5674, 90.43, [[-2.1,-39],[4.7,-37.6],[5.6,-44.9],[-5.3,-45.8],[-5.8,-43.5],[-1.7,-42.6]]]],
  [222140122, [7605, 94.63, [[38.9,-58.3],[38,-64.5],[33.4,-62.7],[35.2,-57.6]]]],
  [935690220, [8269, 90.29, [[-5.8,-39.4],[-2.1,-39],[-1.7,-42.6],[-5.8,-43.5]]]],
]);

// The two returns of the same corner must agree. Each row runs from left
// to right facing the wall. The missing axes leave room for the round lights.
function corner(no: number, edge: number, floor: number, length: number): Hole[] | undefined {
  const opening = (at: number, pane: Hole['pane'], half = .46, y0 = .78, y1 = 2.02): Hole =>
    ({u:(at-.5)*length, pane, half, y0, y1});
  const sash = (at: number) => opening(at,'sash');
  const door = (at: number, half = .53) => ({...opening(at,'door',half,0,2.1),surveyedEntry:true});
  if (no===4599) {
    // Rua 26–28 and Largo 32–34, CMC even side pp. 13 and 2.
    if (edge===0) {
      if (!floor) return [{...sash(.13),grille:'grid'},door(.38),opening(.63,'sash',.35,1.12,1.83),door(.87)];
      return floor===1 ? [.13,.38,.63].map(sash) : [.13,.38].map(sash);
    }
    if (edge===3) {
      // Commons 2025, Largo photo 02 and Rua photos 02–03 show opposite doors.
      if (!floor) return [.26,.74].map(x=>({...door(x,.64),colour:'doorRed',glazed:true,pairedLights:true}));
      if (floor===1) return [{...opening(.5,'casement',.59,.04,2),balcony:'iron',rise:.16,transom:true}];
      return [.26,.74].map(sash);
    }
  }
  if (no===5281) {
    // CMC pp. 14–15. Both the inventory photograph and the July 2017
    // view from São João de Almedina show four lights at the top.
    const pane = (at:number, sliding=false, apron=false):Hole => ({
      ...opening(at,sliding?'sash':'casement',.5,.76,2.1),
      grid:sliding?[4,4]:[2,3], frame:'slate',
      ...(apron ? {apron:'stoneOld'} : {}),
    });
    if (edge===0) {
      if (!floor) return [door(.15,.56),door(.44,.43),door(.62,.56),{...pane(.86),y0:.66,y1:2.22}];
      if (floor===1) return [pane(.15),pane(.62,true),pane(.86,true)];
      return [pane(.15),pane(.44),pane(.62,true,true),pane(.86,true,true)];
    }
    if (edge===1) {
      if (!floor) return [{...opening(.52,'casement',.43,1.28,1.9),grille:'grid'}];
      if (floor===1) return [{...opening(.18,'shutter'),blind:true,colour:'limeOld',apron:'stoneOld'},pane(.5,false,true),pane(.82)];
      return [pane(.18,false,true),pane(.82,false,true)];
    }
  }
}

export function salvador(h: House, look: Look): Look {
  const lot = lots.get(h.seed);
  if (!lot || h.front || h.streetWalls || h.courts || h.towers || !h.outline) return look;
  const [no, floor, ring] = lot;
  if (!onFloor(h,floor) || h.outline.length!==ring.length ||
      h.outline.some(([x,z],i)=>x!==ring[i][0] || z!==ring[i][1])) return look;
  const dressed = no===4599 || no===5281;
  const result: Look = {...look, holes(s,i,l) {
    const edge = s.edge;
    if (edge===undefined) return look.holes(s,i,l);
    // Retain the exposed end beside 6763 and the top lights above the
    // lower roofs of 8269 and 1100533983. No change to the roof survey.
    if (no===2290 && edge===0) return look.holes(s,i,l).filter(o=>o.u>1);
    if (no===2806 && edge>=3 && edge<=5) return [];
    if (no===7605 && (edge===0 || (edge===2 && i<2))) return [];
    if (no===5674 && (edge===2 || (edge===4 && i<2))) return [];
    if (edge===2 && (no===8269 || no===4134 || no===4020 || no===5281)) return [];
    return corner(no,edge,i,l) ?? look.holes(s,i,l);
  }};
  if (!dressed) return result;
  result.generatedWindows=false;
  result.wall='limeOld';
  result.low=undefined;
  result.base=['stoneOld',.42];
  result.frame='white';
  result.band='stone';
  result.wide=.105;
  result.seenDoors='pavement';
  result.roundLights=no===4599 ? [[2,.87,0,.62]] : [[3,.5,1,.54]];
  if (no===4599 && h.lidar?.eaves===97.8 && h.lidar.ridge===99.3 && !h.lidar.planes && !h.lidar.compound && !h.lidar.parts) {
    // DGT class 6, July 2024. The ridge runs into the narrow, curved
    // gable at the square. A short flatter area survives at the west end.
    result.roof={...look.roof,form:'eaves',planes:[
      [-.054,.425,97.85],[-.165,-.36,100],[-.025,.08,98.78],
      // Clip the two western shoulders without lowering either eave.
      [.0491743,.24,98.722],[-.0439535,-.26,99.98156],
    ]};
    result.shapedEnd={edge:3,row:'',ogee:true};
  }
  return result;
}
