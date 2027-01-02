import { Vector3 } from 'three';
import type { CompoundRoof, House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, d, roll, w } from './flores483.ts';
import { bars, box, planes } from './manuel512.ts';
import { mendesYard, YARD286 } from './mendesYard.ts';
import { onFloor } from './sameFloor.ts';

// Rua Mendes dos Remédios and the lane below it, 2026: blocks of flats on a steep slope, most with storeys under the street.
// Fronts off the Street View of June 2020 to September 2026, each frame laid flat on its wall; roofs off the laser of 2024.
// See dossiers/today/rua-mendes-dos-remedios, ticket 518. Metres along a wall from its left end, heights over the floor of the storey.
type Wall = ReturnType<Parameters<NonNullable<Front['draw']>>[0]['side']>;
const glass=(u:number,half:number,y0:number,y1:number,more:Partial<Hole>={}):Hole=>w(u,half,y0,y1,{pane:'plain',...more});
const door=(u:number,half:number,y1:number,more:Partial<Hole>={}):Hole=>d(u,half,y1,{glazed:true,colour:'white',...more});
/** A recess with a floor, open from u0 to u1. */
const loggia=(u0:number,u1:number,y0:number,y1:number,colour='limeAsh'):Hole=>({u:(u0+u1)/2,half:(u1-u0)/2,y0,y1,pane:'loggia',own:true,colour} as Hole);
const both=(l:number,list:readonly Hole[]):Hole[]=>[...list,...list.map(o=>({...o,u:l-o.u})).reverse()];

/** A flat field on a wall, its corners given as metres along the wall and heights, round its convex outline. */
const field=(kit:MeshKit,f:Wall,colour:string,list:readonly (readonly [number,number])[],out=.03)=>{
  const way=new Vector3(f.n[0],0,f.n[1]), at=([u,y]:readonly [number,number])=>{ const [x,z]=f.point(u,out); return new Vector3(x,y,z); };
  kit.material=colour; for(let i=2;i<list.length;i++) kit.tri(at(list[0]),at(list[i-1]),at(list[i]),way);
};
/** A window flush with an end wall, for lights of a stair or of half storeys that do not sit on the floors of the front. `slab`: white slabs over and under it. */
const flush=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,y1:number,detail:number,{slab=0,drop=0,lights=2,grille=false}:{slab?:number;drop?:number;lights?:number;grille?:boolean}={})=>{
  const cut=y1-(y1-y0)*drop;
  kit.material='limeAsh'; if(slab) { f.block(u-half-.08,u+half+.08,y1,y1+slab,0,.09); f.block(u-half-.08,u+half+.08,y0-slab*.55,y0,0,.12); }
  if(drop) f.block(u-half,u+half,cut,y1,0,.05);
  if(drop<1) {
    kit.material='glass'; f.panel(u-half,u+half,y0,cut,.035);
    kit.material='white'; for(const [a,b] of [[u-half,u-half+.05],[u+half-.05,u+half]]) f.block(a,b,y0,cut,0,.055); f.block(u-half,u+half,y0,y0+.05,0,.055); f.block(u-half,u+half,cut-.05,cut,0,.055);
    if(detail<2) for(let i=1;i<lights;i++) if(half<.4) f.block(u-half,u+half,y0+(cut-y0)*i/lights-.025,y0+(cut-y0)*i/lights+.025,0,.055); else { const c=u-half+2*half*i/lights; f.block(c-.025,c+.025,y0,cut,0,.055); }
  }
  if(grille && !detail) { kit.material='ironWhite'; const n=Math.round(half*2/.16); for(let i=0;i<=n;i++) { const c=u-half+2*half*i/n; f.block(c-.01,c+.01,y0,y1,.09,.11); } for(const y of [y0+.05,(y0+y1)/2,y1-.07]) f.block(u-half,u+half,y,y+.02,.09,.11); }
};
/** The end of 409 and of 2764: two fields of glazed brick, a white strip of small windows between them, a white gable. `at` is metres from the street corner, `side` turns them for the wall. */
const flatsEnd=(kit:MeshKit,f:Wall,side:(at:number)=>number,foot:number,top:number,rows:readonly number[],gable:readonly (readonly [number,number,number])[],detail:number)=>{
  const run=(a:number,b:number):[number,number]=>[Math.min(side(a),side(b)),Math.max(side(a),side(b))];
  for(const [a,b] of [[1.65,5.75],[7.8,13.2]]) { const [p,q]=run(a,b); field(kit,f,'brickGlazed',[[p,foot],[q,foot],[q,top],[p,top]]); }
  for(const y of rows) flush(kit,f,side(6.65),.35,y,y+.6,detail);
  for(const [at,y,half] of gable) flush(kit,f,side(at),half,y,y+half*1.5,detail,{lights:half>.28 ? 2 : 1});
};

/** Windows on the back wall of a recess: from the middle, half width, sill, head, share of the roller shutter that is down. */
const inner=(kit:MeshKit,f:Wall,at:number,list:readonly (readonly [number,number,number,number,number])[])=>{
  for(const [u,half,y0,y1,drop] of list) {
    const cut=at+y1-(y1-y0)*drop;
    kit.material='white';
    if(drop>0) f.block(u-half,u+half,cut,at+y1,-1.14,-1.06);
    if(drop===1) continue;
    for(const [a,b] of [[u-half,u-half+.06],[u-.03,u+.03],[u+half-.06,u+half]]) f.block(a,b,at+y0,cut,-1.14,-1.06);
    kit.material='glass'; f.panel(u-half,u+half,at+y0,cut,-1.09);
  }
};
/** The plain back wall of a recess, behind its windows. */
const back=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,y1:number,colour:string)=>{ kit.material=colour; f.block(u0,u1,at+.03,at+y1,-1.145,-1.115); };
/** A thin render panel that leaves its windows free: [left, right, sill, head]. */
const pad=(f:Wall,u0:number,u1:number,y0:number,y1:number,holes:readonly (readonly [number,number,number,number])[])=>{
  const [a,b]=[Math.min(...holes.map(h=>h[0])),Math.max(...holes.map(h=>h[1]))], rows=[...holes].sort((p,q)=>p[2]-q[2]);
  f.block(u0,a,y0,y1,0,.03); f.block(b,u1,y0,y1,0,.03);
  let v=y0; for(const h of rows) { if(h[2]>v) f.block(a,b,v,h[2],0,.03); v=h[3]; } if(y1>v) f.block(a,b,v,y1,0,.03);
};
/** A slab with a rail of bars. */
const balcony=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,out:number,slab:string,rail:string,detail:number,brackets:readonly number[]=[])=>{
  kit.material=slab; f.block(u0,u1,at-.17,at+.03,0,out);
  if(!detail) for(const u of brackets) { f.block(u-.13,u+.13,at-.4,at-.17,0,out*.75); f.block(u-.13,u+.13,at-.6,at-.4,0,out*.4); }
  kit.material=rail; bars(kit,f,u0+.03,u1-.03,at+.06,at+.95,out-.03,.14,detail);
};
/** A slab with a solid parapet; `open` is the stretch closed by bars instead. */
const tray=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,out:number,wall:string,rail:string,detail:number,open?:readonly [number,number])=>{
  kit.material=wall; f.block(u0,u1,at-.2,at+.02,0,out);
  for(const [a,b] of open ? [[u0,open[0]],[open[1],u1]] : [[u0,u1]]) if(b-a>.1) f.block(a,b,at+.02,at+.95,out-.12,out);
  for(const [u,shut] of [[u0,!open || open[0]>u0+.1],[u1-.1,!open || open[1]<u1-.1]] as const) if(shut) f.block(u,u+.1,at+.02,at+.95,0,out);
  if(open) { kit.material=rail; bars(kit,f,open[0],open[1],at+.05,at+.93,out-.03,.14,detail); }
};
/** Metal sheets over the parapet of a recess, with a shadow line between them. */
const clad=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,top:number,colour:string,detail:number)=>{
  kit.material=colour; f.block(u0,u1,at-.12,at+top,0,.12);
  if(detail) return;
  kit.material='dark'; const n=Math.round((u1-u0)/1.15); for(let i=1;i<n;i++) { const u=u0+(u1-u0)*i/n; f.block(u-.012,u+.012,at-.1,at+top-.02,.12,.126); }
};

// The three blocks of the 1950s on the west side share a plan: garages below, a hall in the middle.
const lemon=(l:number)=>both(l,[w(1.95,.55,.95,2.1),w(5.2,.55,.95,2.1),door(8.4,.75,2.3),door(11.1,.5,2.3)]);
const straw=(l:number)=>both(l,[door(2.75,.55,2.35),door(5.8,.55,2.35),w(9.7,.72,1,2.25),w(12.85,.5,1,2.25)]);
const peach=(l:number)=>both(l,[2.75,5.8,9.15].map(u=>w(u,.75,.95,2.15)));
const shut=(u:number,half:number,y1:number)=>boards(u,half,y1,'white');

const tiledWall=[w(1.1,.55,.35,2.45),w(4.8,.6,.35,2.45),w(8,.35,1.5,2.4),door(10.9,.36,2.4),door(14.1,1,2.45),door(18,.38,2.4),door(19.95,.42,2.4),door(23.95,1,2.45),w(27.4,.35,1.3,2.3),door(30.6,.5,2.4)];
const roofFlats=(k:number)=>[...[2.1,6.6].map(u=>roll(u,.72,.35,2.3,k)),roll(4.3,.55,.35,2.3,1),...[[11.35,.75],[14.1,.6],[17.05,.8],[20.2,.5],[21.75,.42],[26.1,.55],[27.5,.5],[31.2,.8]].map(([u,h],i)=>roll(u,h,.35,2.3,i%3 ? .45 : 1))];
const eastFlat:Hole[]=[glass(1.8,.72,.95,1.95),loggia(3.35,5.75,.05,2.45)];
const northFlat:Hole[]=[loggia(.45,3.75,.05,2.45,'plaster'),roll(5.75,.65,.75,2.2,1),roll(7.95,.65,.75,2.2,1)];

const fronts=new Map<number,Front>([
  // 935. Peach over grey-blue, a grey-blue recess with three long slabs in the middle.
  [442946576,{floors:[2.55,3.3,3.3,3.1],
    rows:{0:[[shut(2.5,1.05,2),roll(5.7,.9,.45,1.95,1),roll(8.3,.6,.45,1.95,1),door(9.75,.42,2),roll(12.65,.6,.5,1.95,.6),door(15.3,.5,2,{colour:'dark'}),roll(17.95,.6,.5,1.95,1),roll(21.9,.75,.95,1.95,1),roll(24.9,.9,.95,1.95,1),shut(28.1,1.05,2)],
      ...[0,1,2].map(()=>[...peach(30.6).slice(0,3),loggia(11.9,18.7,.05,2.75,'blue'),...peach(30.6).slice(3)])]},
    look:{wall:'limePeach',low:'blue',band:'limeSand',wide:.1},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0);
      kit.material='blue'; if(!detail) for(const [a,b] of [[.5,1.3],[3.7,4.65],[6.75,7.55],[10.35,11.5],[13.4,14.1],[16.5,17.2],[18.75,21],[22.8,23.85],[25.95,26.9],[29.3,30.05]]) for(const v of [.35,.8,1.25,1.7]) f.block(a,b,y+v,y+v+.03,0,.03);
      for(const at of levels.slice(1)) { back(kit,f,11.9,18.7,at,2.75,'blue'); inner(kit,f,at,[[12.7,.5,.05,2.15,.5],[15.2,1.1,1.05,2.15,0],[17.7,.55,.05,2.15,.8]]); kit.material='limeAsh'; f.block(11.75,18.85,at-.2,at+.03,-.1,.35);
        kit.material='iron'; bars(kit,f,11.8,18.8,at+.06,at+.95,.32,.14,detail); }
      kit.material='limePeach'; for(const u of [.2,11.5,18.75,30.05]) f.block(u,u+.3,y,levels[3]+2.9,0,.14); f.block(.2,30.35,levels[3]+2.65,levels[3]+2.95,0,.14);
      kit.material='limeLilac'; for(const u of [14.1,15.85]) f.block(u,u+.65,y,y+2.3,0,.03);
      kit.material='white'; f.block(0,f.l,levels[3]+2.95,levels[3]+3.15,0,.6);
    }}],
  // 922. Pale yellow, garages below, two bays of stair windows over the two doors.
  [1714205926,{floors:[2.4,3.25,3.25,3.35],
    rows:{0:[[shut(1.95,1,2.05),shut(5.15,1,2.05),shut(8.35,1,2.05),roll(11.1,.5,.75,1.95,1),door(13.8,.5,2.1,{colour:'timberDark'}),door(16.6,.5,2.1,{colour:'timberDark'}),roll(19.4,.5,.75,1.95,1),shut(22.15,1,2.05),shut(25.35,1,2.05),shut(28.55,1,2.05)],
      ...[0,1,2].map(i=>[...lemon(30.5).slice(0,4),...[13.8,16.7].map(u=>glass(u,1,i ? .45 : .35,i ? 2.05 : 1.6,{grid:[3,2]})),...lemon(30.5).slice(4)])]},
    look:{wall:'limeLemon',band:'limeSand',wide:.1},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0);
      for(const at of levels.slice(1)) for(const [a,b] of [[7,12],[18.5,23.5]]) balcony(kit,f,a,b,at,1,'limeAsh','ironWhite',detail);
      kit.material='limeAsh'; for(const u of [12.55,15.05,17.75]) f.block(u,u+.25,y+2.4,levels[3]+2.9,0,.12); for(const at of levels.slice(1)) f.block(12.7,17.9,at+2.3,at+2.95,0,.05);
      f.block(12.55,18,y+2.25,y+2.45,0,.5);
      kit.material='limeLemon'; for(const [a,b] of [[.1,6.6],[24,30.4]]) { for(const u of [a,b-.2]) f.block(u,u+.2,y+2.4,levels[3]+2.9,0,.1); f.block(a,b,levels[3]+2.7,levels[3]+2.9,0,.1); f.block(a,b,y+2.35,y+2.5,0,.1); }
      kit.material='white'; f.block(0,f.l,levels[3]+3.1,levels[3]+3.4,0,.6);
    }}],
  // 948. Yellow, garages below, a lattice of concrete lozenges up the stair. The right third repeats the left one.
  [243063279,{floors:[2.75,3.15,3.2,3.95],
    rows:{0:[[shut(2.75,1.05,2.1),shut(5.75,1.05,2.1),shut(9.7,1,2.2),roll(12.85,.5,.95,2.1,1),door(15.4,.75,2.2,{colour:'timberDark'}),roll(17.9,.5,.95,2.1,1),shut(20.9,1,2.2),shut(24.85,1.05,2.1),shut(27.85,1.05,2.1)],
      ...[0,1,2].map(()=>straw(30.61))]},
    look:{wall:'yellow',band:'limeSand',wide:.12},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), [,a,,c]=levels;
      for(const at of levels.slice(1)) for(const u of [2.75,5.8,24.81,27.86]) balcony(kit,f,u-1.15,u+1.15,at,.75,'limeSand','ironWhite',detail);
      kit.material='dark'; f.block(14.35,16.45,a+.5,c+2.6,0,.02); kit.material='limeAsh';
      for(const u of [14.2,16.4]) f.block(u,u+.16,a+.4,c+2.7,0,.16); for(const v of [a+.4,c+2.6]) f.block(14.2,16.56,v,v+.12,0,.16);
      if(!detail) for(let v=a+.55,i=0;v<c+2.55;v+=.36,i++) for(let u=14.42+(i%2)*.22;u<16.35;u+=.44) f.block(u-.13,u+.13,v,v+.3,.02,.1);
      else f.block(14.4,16.4,a+.5,c+2.6,.02,.06);
      kit.material='yellow'; for(const u of [.2,8,22.35,30.1]) f.block(u,u+.25,y+2.5,c+3.2,0,.1); for(const [p,q] of [[.2,8.2],[22.4,30.35]]) f.block(p,q,c+2.95,c+3.2,0,.1);
      f.block(0,f.l,y+2.65,y+2.8,0,.08);
      kit.material='white'; f.block(0,f.l,c+3.4,c+3.75,0,.5);
    }}],
  // 796. Pale green with grey bands, two stacks of balconies and a door half a storey below the street.
  [1715005903,{floors:[3.1,3.35,3.3,3.4],
    rows:{0:[0,1,2,3].map(i=>[...[1.8,7.6,9.6].map(u=>door(u,u<2 ? .65 : .75,2.4)),...(i ? [] : [door(13.5,.95,2.7,{colour:'dark'})]),...[17.8,19.8,25.3].map(u=>door(u,u>25 ? .65 : .75,2.4))])},
    look:{wall:'limeGreen',band:'limeSand',wide:.06},
    draw:({kit,side,levels,detail})=>{
      const f=side(0);
      kit.material='limeSmoke'; for(const at of levels.slice(1)) f.block(0,f.l,at-.45,at-.05,0,.06); f.block(0,f.l,levels[3]+3.1,levels[3]+3.35,0,.5);
      for(const at of levels) {
        for(const [a,b] of [[6.35,10.8],[16.6,21.05]]) balcony(kit,f,a,b,at,1.1,'limeGreen','ironWhite',detail);
        kit.material='ironWhite'; for(const u of [1.8,25.3]) bars(kit,f,u-.75,u+.75,at+.06,at+.95,.14,.13,detail);
      }
    }}],
  // 286. Cream, five storeys with two of them under the street: two stacks of solid balconies, stair windows between.
  [1572645769,{parts:true,floors:[3.25,3.2,3.2,3.2,3.25],
    rows:{0:[0,1,2,3,4].map(i=>[w(3.2,.65,1,2),w(6.2,.42,1,1.75),i===4 ? w(9,.65,.95,2) : roll(9,.65,.95,2,.4),...(i===2 ? [door(11.9,.75,2.15,{colour:'dark'})] : []),w(14.7,.65,.95,2),roll(17.5,.48,1,1.75,i%2 ? 1 : .5),roll(20.5,.65,1,2,.6)])},
    look:{wall:'plaster',band:'limeSand',wide:.05},
    draw:({kit,side,levels,detail})=>{
      const f=side(0);
      levels.slice(2).forEach((at,i)=>{ for(const [a,b] of [[7.8,10.6],[13.2,16.2]]) tray(kit,f,a,b,at,1.2,'plaster','iron',detail);
        // The balcony to the right is glazed in on the top floor and beside the entrance.
        if(i!==1) { kit.material='bronze'; for(const u of [13.2,14.17,15.13,16.1]) f.block(u,u+.1,at+.95,at+2.6,1.08,1.18); for(const v of [.95,1.6,2.5]) f.block(13.2,16.2,at+v,at+v+.1,1.08,1.18);
          kit.material='glass'; f.panel(13.25,16.15,at+1.05,at+2.5,1.13); } });
      kit.material='limeSand'; f.block(0,f.l,levels[4]+3,levels[4]+3.2,0,.55);
      // The lights of the stair stand between the floors; the entrance is a storey and a half under the lower one, at the walk (tickets 518, 1383).
      for(const at of [levels[2]+2.55,levels[3]+2.55]) { kit.material='glass'; f.panel(11.28,12.52,at,at+1.25,.03); kit.material='bronze';
        for(const [a,b,c,e] of [[11.28,12.52,0,.06],[11.28,12.52,1.19,1.25],[11.28,11.34,0,1.25],[12.46,12.52,0,1.25]]) f.block(a,b,at+c,at+e,0,.06);
        if(detail<2) { for(const u of [11.69,12.08]) f.block(u,u+.04,at,at+1.25,0,.05); f.block(11.28,12.52,at+.78,at+.82,0,.05); } }
      mendesYard(kit,detail,1046.4+11.9,levels[2]);
    }}],
  // 634. Blue patterned tiles between white bands, seven storeys from the lane, five of them over the street; red tiles round the flat roof.
  [1770900348,{floors:[2.3,2.8,2.9,2.95,3,2.95,3.1],
    rows:{8:[[],[],[],[w(1.1,.55,.35,1.9),w(4.8,.6,.35,1.9),w(8,.35,1,1.9),door(10.9,.36,2.2),door(14.1,1,2.4,{colour:'white'}),door(18,.38,2.2),door(19.95,.42,2.2),w(23.95,1,.4,2.2),door(30.6,.5,2.2)],tiledWall,tiledWall,tiledWall],
      3:[[shut(1.2,.9,2.05),shut(3.4,.9,2.05)],...[1,2,3,4,5,6].map(i=>i%2 ? [door(1.2,.6,2.35),w(3.55,.45,1,1.9)] : [door(1.2,.6,2.35)])]},
    look:{wall:'azulejo',band:'limeAsh',wide:.05},
    draw:({kit,side,levels,detail})=>{
      const f=side(8), g=side(3), t=levels[6];
      kit.material='limeAsh';
      for(const at of levels.slice(3)) f.block(0,f.l,at-.3,at+.05,0,.05); for(const at of levels.slice(1)) g.block(0,g.l,at-.3,at+.05,0,.05);
      for(const u of [0,18.75]) f.block(u,u+.3,levels[3],t+3,0,.06);
      for(const at of levels.slice(3)) for(const u of [1.1,4.8,10.9,18,19.95,30.6]) { kit.material='ironWhite'; bars(kit,f,u-.65,u+.65,at+.15,at+.85,.14,.13,detail); }
      for(const at of levels.slice(4)) for(const [a,b] of [[12.6,15.7],[22.4,25.6]]) balcony(kit,f,a,b,at,1.1,'limeAsh','ironWhite',detail);
      for(const at of levels.slice(1)) { kit.material='ironWhite'; bars(kit,g,.45,1.95,at+.15,at+.85,.14,.13,detail); }
      // The fringe of tiles: high over the left part, a step lower over the right one.
      for(const [a,b,v] of [[0,19.1,t+2.95],[19.1,31.9,t+2.45]]) { kit.material='limeAsh'; f.block(a,b,v-.12,v,0,.65); kit.material='tile'; f.slab(a,b,v,v+.35,-.12,.6); f.slab(a,b,v+.35,v+.7,-.12,.35); }
      kit.material='tile'; g.slab(0,g.l,t+2.95,t+3.6,-.12,.5);
    }}],
  // 409. Dark brick and white parapets under a deep grey eave, five storeys with the lowest behind the front yards.
  [567262540,{floors:[3.9,2.85,2.95,2.95,3.5],
    rows:{0:[[roll(2.1,.6,2.4,3.4,1),roll(6.6,.6,2.4,3.4,1),roll(14.1,.7,2.4,3.4,1),roll(21.7,.7,2.4,3.4,1),roll(31,.75,2.4,3.4,1)],
      [roll(2.1,.7,.95,2.1,1),roll(6.6,.65,.95,2.1,.5),door(9.1,.55,2.2,{colour:'dark'}),roll(11.4,.65,.95,2.1,1),roll(14.3,.6,.95,2.1,.5),roll(17,.8,.95,2.1,.4),roll(20.3,.55,.95,2.1,.4),roll(21.9,.5,.95,2.1,1),door(24,.6,2.2,{colour:'dark'}),roll(27.4,.65,.95,2.1,.4),roll(30.5,.75,.95,2.1,.6)],
      ...[1,.5,.8].map(roofFlats)],1:[[],[],[],[],[]]},
    look:{wall:'brickRed',band:'white',wide:.02},
    draw:({kit,side,levels,detail})=>{
      const f=side(0), t=levels[4], e=side(1);
      field(kit,e,'limeAsh',[[0,levels[0]-3],[e.l,levels[0]-3],[e.l,82.95],[e.l/2,86.05],[0,82.95]],.015);
      flatsEnd(kit,e,u=>u,levels[0]-3,82.1,[levels[0]+2.2,...levels.slice(1).map(y=>y+1.55)],[[5.1,83.35,.32],[6.9,84.3,.22],[9.8,83.35,.32]],detail);
      for(const at of levels.slice(2)) for(const [a,b,p,q] of [[.3,7.8,2.6,4.6],[8.9,15,11,15],[15.15,22.8,15.6,19.6],[25,33.4,28.6,33.4]]) tray(kit,f,a,b,at,1.15,'limeAsh','ironWhite',detail,[p,q]);
      kit.material='limeAsh';
      for(const [a,b] of [[0,.35],[7.75,8.1],[14.95,15.25],[22.8,23.1],[24.75,25.05],[33.3,33.73]]) f.block(a,b,levels[0],t+3.1,0,.1);
      f.block(0,f.l,levels[1]-.45,levels[1]-.05,0,.06); f.block(0,f.l,t+2.75,t+3,0,1.1);
      for(const u of [9.1,24]) f.block(u-1,u+1,levels[1]+2.35,levels[1]+2.5,0,1);
      kit.material='slate'; f.block(-.1,f.l+.1,t+3.02,t+3.45,0,1.2);
    }}],
  // 2764. The same flats a step lower: brick piers and one long stack of balconies.
  [278276220,{floors:[3.4,3,3.05,3.05,3.55],
    rows:{0:[[roll(2.2,.75,1.5,2.7,1),roll(5.75,.75,1.5,2.7,1)],[roll(2.2,.75,.9,2.1,1),roll(5.75,.75,.9,2.1,1),door(8.35,.55,2.3,{colour:'dark'})],
      ...[.3,.6,.4].map(k=>[roll(2.2,.72,.3,2.3,k),roll(5.6,.75,.3,2.3,1-k),roll(8.6,.5,.9,2.2,.8)])],3:[[],[],[],[],[]]},
    look:{wall:'brickRed',band:'white',wide:.02},
    draw:({kit,side,levels,detail})=>{
      const f=side(0), t=levels[4], e=side(3);
      field(kit,e,'limeAsh',[[0,levels[0]-3],[e.l,levels[0]-3],[e.l,82.8],[8.3,85.65],[1.3,82.85],[0,82.3]],.015);
      flatsEnd(kit,e,u=>e.l-u,levels[0]-3,82.1,[levels[0]+1.9,...levels.slice(1).map(y=>y+1.6)],[4.8,6.7,8.6,10.4].map(u=>[u,83.45,.3] as const),detail);
      for(const at of levels.slice(2)) { tray(kit,f,.2,7.1,at,1.25,'limeAsh','ironWhite',detail,[4.4,6.6]); tray(kit,f,7.1,9.7,at,1.1,'limeAsh','ironWhite',detail); }
      kit.material='limeAsh'; for(const [a,b] of [[0,.35],[7,7.25],[9.35,9.7]]) f.block(a,b,levels[0],t+3.1,0,.1);
      f.block(0,f.l,levels[1]-.35,levels[1]-.02,0,.06); f.block(0,f.l,t+2.85,t+3.1,0,1.1); kit.material='slate'; f.block(0,f.l,t+3.12,t+3.45,0,1.25);
    }}],
  // 1781 and 3933. Low-cost flats on the lane: solid balconies with a gap of bars, a blind stair bay cut by narrow lights.
  [307964883,{floors:[2.4,3.05,3.05,3.1],
    rows:{0:[[roll(2.6,.75,.45,1.6,.7),roll(6.2,1.05,.45,1.6,.8),roll(13.55,1.05,.45,1.6,.8),roll(17.15,.75,.45,1.6,.7)],
        ...[0,1,2].map(()=>[...both(19.74,[door(2.5,.8,2.1),roll(6.2,1.05,.8,2.15,.4)])])],
      1:[0,1,2,3].map(()=>[glass(5.7,.55,1.2,1.65)])},
    look:{wall:'limeSand',band:'limeAsh',wide:.1},
    draw:({kit,side,levels,detail})=>{
      const f=side(0);
      for(const at of levels.slice(1)) { tray(kit,f,.6,7.4,at,1,'limeAsh','iron',detail,[2.8,4.6]); tray(kit,f,12.34,19.14,at,1,'limeAsh','iron',detail,[15.14,16.94]);
        kit.material='limeAsh'; f.block(0,f.l,at-.15,at+.02,0,.05); kit.material='glass'; f.panel(8.75,11,at-.5,at-.25,.02); }
      stair(kit,f,8.4,11.35,levels,detail);
      kit.material='limeAsh'; f.block(0,f.l,levels[3]+2.75,levels[3]+3,0,.6);
    }}],
  [1929012467,{floors:[3,3.1,3.1,3.35],
    rows:{0:[[roll(2,.75,1,2.15,.7),roll(5.5,1,1,2.15,.8)],...[0,1,2].map(()=>[door(2,.8,2.1),roll(5.5,1,.8,2.15,.4)])],
      3:[0,1,2,3].map(()=>[glass(5.4,.5,1.2,1.65)])},
    look:{wall:'limeFaint',band:'limeAsh',wide:.1},
    draw:({kit,side,levels,detail})=>{
      const f=side(0);
      for(const at of levels.slice(1)) { tray(kit,f,.4,6.9,at,1,'limeAsh','iron',detail,[2.6,4.3]); kit.material='limeAsh'; f.block(0,f.l,at-.15,at+.02,0,.05); kit.material='glass'; f.panel(7.9,9.4,at-.5,at-.25,.02); }
      stair(kit,f,7.6,9.7,levels,detail);
      kit.material='limeAsh'; f.block(0,f.l,levels[3]+2.95,levels[3]+3.2,0,.5);
    }}],
  // 1759. Cream in frames of red render, balconies with a sloping red parapet across the middle.
  [936411086,{floors:[2.4,3,3,3,3.1],
    rows:{0:[[glass(2.5,.95,.4,2.1,{grid:[3,1]}),glass(5.5,1,.4,2.1,{grid:[3,1]}),door(7.95,.6,2.15,{colour:'dark'}),glass(11.9,.85,.4,2.1,{grid:[3,1]}),glass(14.8,.75,.4,2.1,{grid:[3,1]})],
        ...[0,1,2,3].map(i=>[roll(2.5,.72,.35,2.2,i%2 ? .4 : 1),roll(5.6,.75,.95,2.2,1),roll(7.8,.55,.35,2.2,1),glass(10.2,.32,.6,2.2),roll(12,.68,.95,2.2,.8),roll(14.9,.62,.35,2.2,i%2 ? .4 : 1)])],
      3:[[],...[0,1,2,3].map(()=>[glass(5.3,.2,2,2.4),glass(6.6,.2,2,2.4)])]},
    look:{wall:'limeFaint',band:'limeSand',wide:.05},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), g=side(3), t=levels[4];
      kit.material='brickRed';
      for(const at of levels.slice(1)) f.block(0,f.l,at-.3,at+.08,0,.07); f.block(0,f.l,t+2.7,t+3,0,.07); for(const u of [0,f.l-.5]) f.block(u,u+.5,y,t+3,0,.07);
      f.block(0,f.l,y,y+.35,0,.08);
      for(const at of levels.slice(1)) { tray(kit,f,4.75,12.75,at,1.15,'brickRed','iron',detail,[4.75,6.8]); kit.material='brickRed'; f.block(6.8,10.9,at+.02,at+1.05,1.03,1.17);
        kit.material='limeFaint'; f.block(9,9.15,at+.02,at+2.5,0,1);
        kit.material='iron'; for(const u of [2.5,14.9]) bars(kit,f,u-.8,u+.8,at+.12,at+.95,.14,.13,detail); }
      kit.material='brickRed'; g.block(4.6,7.2,y,t+2.6,0,.04); g.block(0,g.l,t+2.1,t+2.9,0,.04);
      kit.material='white'; f.block(0,f.l,t+2.95,t+3.1,0,.6); f.block(4.2,13.2,t+3.1,t+3.3,0,1.2);
    }}],
  // 1634. White, three storeys over a basement, seven axes: two pairs of balconies on paired brackets and a door with a crest.
  [692075206,{floors:[2.3,3,3.15,3.15],
    rows:{0:[[2,4.45,6.95,11.9,14.25,16.6].map(u=>w(u,.35,1.2,1.75)),
      [w(2,.5,1,2.15),roll(4.45,.52,.95,2.15,1),w(6.95,.5,1,2.15),door(9.3,.5,2.2,{colour:'timberDark'}),w(11.9,.5,1,2.15),roll(14.25,.5,1,2.15,.5),roll(16.6,.52,1,2.15,.5)],
      [roll(2,.52,.9,2.25,1),roll(4.45,.52,.05,2.3,1),roll(6.95,.52,.05,2.3,1),w(8.86,.25,.95,2.25),w(9.74,.25,.95,2.25),roll(11.9,.5,.05,2.3,1),roll(14.25,.5,.05,2.3,1),w(16.6,.55,.9,2.25)],
      [roll(2,.5,.8,2.05,.5),...[4.45,6.95].map(u=>roll(u,.52,.05,2.15,.5)),w(8.86,.25,.85,2.1),w(9.74,.25,.85,2.1),...[11.9,14.25].map(u=>door(u,.5,2.15)),w(16.6,.5,.8,2.1)]]},
    look:{wall:'limeAsh',band:'limeSand',wide:.13},
    draw:({kit,side,levels,detail})=>{
      const f=side(0), g=levels[1];
      for(const at of levels.slice(2)) for(const [a,b,c] of [[3.35,8,[4,5.1,6.3,7.4]],[10.8,15.4,[11.4,12.5,13.7,14.8]]] as const) balcony(kit,f,a,b,at,.75,'limeSand','iron',detail,c);
      kit.material='limeSand'; for(const [a,b] of [[8.5,8.8],[9.8,10.1]]) f.block(a,b,g,g+2.4,0,.1); f.block(8.45,10.15,g+2.3,g+2.55,0,.18); f.block(8.85,9.75,g+2.55,g+2.8,0,.12); f.block(9.1,9.5,g+2.8,g+2.95,0,.1);
      f.block(8.5,10.1,g-.3,g+.02,0,.9); f.block(8.3,10.3,g-.6,g-.3,0,1.2);
      kit.material='limeAsh'; f.block(0,f.l,levels[3]+2.65,levels[3]+2.85,0,.25); f.block(0,f.l,levels[3]+2.85,levels[3]+3.05,0,.5);
    }}],
  // 3283. White, wide four-light windows and a deep corner recess with a rounded balcony, a porch under it.
  [412486928,{floors:[2.9,2.95,4],
    rows:{0:[[],[w(2.3,1.05,.5,2.1,{grid:[4,1]}),w(5.6,1.1,.5,2.1,{grid:[4,1]}),loggia(7.75,11.6,.05,2.55)],[w(2.3,1.05,.85,2.45,{grid:[4,1]}),w(5.6,1.1,.85,2.45,{grid:[4,1]}),loggia(7.75,11.6,.05,2.85)]]},
    look:{wall:'limeAsh',band:'limeSand',wide:.1},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), [,a,b]=levels;
      back(kit,f,7.75,11.6,b,2.85,'limeAsh'); back(kit,f,7.75,11.6,a,2.55,'limeAsh'); inner(kit,f,b,[[8.5,.4,.05,2.15,0],[9.5,.2,1.5,2.1,0],[10.15,.2,1.5,2.1,0],[10.8,.2,1.5,2.1,0]]); inner(kit,f,a,[[8.5,.4,.05,2.3,0]]);
      kit.material='limeAsh'; f.block(7.5,12.3,b-.2,b+.05,0,.75);
      kit.material='iron'; for(const v of [.3,.6,.9]) { f.block(7.55,12.25,b+v,b+v+.05,.68,.73); for(const u of [7.55,12.2]) f.block(u,u+.05,b+v,b+v+.05,0,.7); }
      for(const u of [7.55,8.7,9.9,11.05,12.2]) f.block(u,u+.05,b+.05,b+.95,.68,.73);
      kit.material='limeSand'; f.block(3.62,3.74,a,b+3.6,0,.04); f.block(0,f.l,y+2.7,y+2.88,0,.06);
      kit.material='limeAsh'; f.block(0,f.l,b+3.6,b+3.9,0,.4);
    }}],
  // 1190. White: a colonnade open to the river (its rooms are cut in undercroft.ts), two storeys of flat windows, a glass rail before the set-back top floor.
  [1147756097,{floors:[2.9,3.55,3.6,3.6,2.9],
    rows:{0:[[],[glass(5.9,1.4,.05,3.3,{grid:[3,2]}),glass(15.8,1.2,.05,3.3,{grid:[2,2]}),glass(19.4,1.6,.05,3.3,{grid:[3,2]})],
      ...[1.5,1.25].map(y0=>[[2.2,1.3],[6,.8],[9.2,.8],[12.5,.95],[15.8,.75],[19.4,1.15]].map(([u,h],i)=>roll(u,h,y0,y0+1.2,y0<1.3 && i<4 ? 1 : .35))),[]]},
    look:{wall:'limeAsh',band:'limeSand',wide:.04,stripTop:90.96},
    draw:({kit,side,levels,detail})=>{
      const f=side(0), at=levels[4];
      kit.material='limeSand'; for(const u of [.2,4.15,7.55,10.7,14.2,17.35,21.1]) f.block(u-.25,u+.25,levels[1],levels[2]-.15,0,.08);
      f.block(0,f.l,levels[1]-.3,levels[1]+.02,0,1.8);
      kit.material='limeAsh'; f.block(0,f.l,at-.2,at+.12,0,.05); f.block(10.55,10.85,at,at+1.5,-.6,.08);
      kit.material='iron'; f.block(0,f.l,at+.88,at+.93,-.08,-.03); if(!detail) for(let u=.1;u<f.l;u+=1.5) f.block(u,u+.04,at,at+.9,-.08,-.04);
      if(!detail) { kit.material='glass'; f.slab(0,f.l,at+.12,at+.88,-.07,-.05); }
    }}],
  // 663. Two halves of white flats behind long balconies clad in brown metal, a blind white stair between.
  [755281184,{floors:[2.35,2.7,2.7,3.45,3],
    rows:{
      6:[[glass(2.5,.7,.6,1.95),glass(4.6,.45,.6,1.95),roll(7.2,.55,.6,1.95,1),glass(9,.55,.1,2.05),glass(11.2,1.2,.1,2.05,{grid:[3,1]})],...[0,1,2].map(i=>[loggia(.6,5.2,.95,i===2 ? 2.85 : 2.4),loggia(8.1,12.7,.95,i===2 ? 2.85 : 2.4)]),[]],
      0:[[glass(1.9,1.1,.05,2.05,{grid:[3,1]}),glass(3.9,.4,.6,2),glass(5.3,.5,.3,2),glass(6.7,.45,.3,2),roll(8.2,.4,.6,2,1),glass(9.3,.4,.3,2),glass(10.7,.45,.3,2)],...[0,1,2].map(i=>[loggia(.3,4.9,.95,i===2 ? 2.85 : 2.4),loggia(7.3,12.2,.95,i===2 ? 2.85 : 2.4)]),[]]},
    look:{wall:'limeAsh',band:'limeSand',wide:.03},
    draw:({kit,side,levels,detail})=>{
      for(const [f,runs] of [[side(6),[[.45,5.35],[7.95,12.85]]],[side(0),[[.15,5.05],[7.15,12.35]]]] as const) for(const [a,b] of runs) {
        for(const at of levels.slice(1)) clad(kit,f,a,b,at,at===levels[4] ? .55 : .95,'timber',detail);
        for(const at of levels.slice(1,4)) back(kit,f,a+.15,b-.15,at,at===levels[3] ? 2.85 : 2.4,'limeAsh');
        for(const at of levels.slice(1,4)) inner(kit,f,at,[.2,.5,.8].map(t=>[a+(b-a)*t,.62,.95,2.2,t===.5 ? .4 : .9] as const));
        kit.material='timber'; f.block(a,b,levels[4]-.5,levels[4]-.12,0,.12); kit.material='doorGreen'; f.block(a,b,levels[4]-.6,levels[4]-.48,0,.35);
        kit.material='ironWhite'; f.block(a,b,levels[4]+.8,levels[4]+.85,.02,.07); if(!detail) for(let u=a;u<b;u+=1.2) f.block(u,u+.04,levels[4]+.5,levels[4]+.82,.02,.06);
      }
    }}],
  // 2196. The same flats with dark grey sheets, the door up a flight of steps under the blind white stair.
  // Storeys by two frames of its panorama from the walk at 78.05 m (laser) up: the sill of the door 0.8 over it, slabs at 81, 83.7, 86.4 and 89.1 m (ticket 1428).
  [1741544385,{parts:true,floors:[2.95,2.7,2.7,2.7,1.4],
    rows:{0:[[roll(2.9,.6,1.35,2.4,.4),roll(4.4,.45,1.35,2.4,1),glass(7.6,.5,.8,2.75),roll(9.3,.55,1.35,2.4,.4),roll(10.7,.5,1.35,2.4,.6)],...[0,1,2].map(()=>[loggia(.35,4.85,.95,2.6),loggia(8.15,12.6,.95,2.6)]),[]]},
    look:{wall:'limeAsh',band:'limeSand',wide:.03},
    draw:({kit,side,levels,detail})=>{
      const f=side(0);
      for(const [a,b] of [[.2,5],[8,12.75]]) {
        for(const at of levels.slice(1,4)) { back(kit,f,a+.15,b-.15,at,2.6,'limeAsh'); inner(kit,f,at,[.2,.5,.8].map(t=>[a+(b-a)*t,.62,.95,2.2,t===.5 ? .4 : .9] as const)); }
        for(const at of levels.slice(1)) clad(kit,f,a,b,at,at===levels[4] ? 1.4 : .95,'sheetGrey',detail);
      }
      kit.material='sheetGrey'; f.block(5,8,levels[1]-.12,levels[1]+.1,0,.12);
      kit.material='limeSmoke'; for(let i=0;i<5;i++) f.block(6.8,8.4,levels[0]-.3,levels[0]+.8-i*.16,i*.3,(i+1)*.3);
    }}],
  // 644. Red render and white, behind a forecourt: a porch bay in front, a stack of corner balconies on its left.
  [535631701,{floors:[1.8,2.65,2.8,3,3.4],
    rows:{0:[[],[door(1.7,.6,2.1,{colour:'dark'}),shut(4.55,1.15,2.25)],eastFlat,[glass(1.8,.72,.95,1.95),loggia(3.35,5.75,.05,2.5)],[]],
      10:[[],[loggia(.45,3.75,.05,2.2,'plaster'),roll(5.75,.65,.75,2.05,1),roll(7.95,.65,.75,2.05,1)],northFlat,northFlat,[]],
      2:[[],[],[glass(1.5,.85,.9,2.2,{grid:[2,2]}),glass(3.5,.6,.9,2.2)],[glass(1.5,.85,.9,2.2,{grid:[2,2]}),glass(3.5,.6,.9,2.2)],[]],
      9:[[],[],[],[],[]]},
    look:{wall:'mosaicRed',band:'plaster',wide:.06},
    draw:({kit,side,levels,detail})=>{
      const f=side(0), g=side(10), [,a,b,c]=levels;
      kit.material='limeAsh'; pad(f,.55,2.75,b-.2,c+2.7,[[1,2.6,b+.88,b+2.02],[1,2.6,c+.88,c+2.02]]); for(const [p,q,u] of [[4.2,6.9,5.75],[7.2,8.85,7.95]]) pad(g,p,q,a,a+2.45,[[u-.72,u+.72,a+.68,a+2.12]]);
      for(const at of [b,c]) { balcony(kit,f,2.75,5.95,at,1.1,'limeAsh','ironWhite',detail); balcony(kit,g,.1,3.9,at,1.1,'limeAsh','ironWhite',detail);
        back(kit,f,3.35,5.75,at,2.4,'plaster'); back(kit,g,.45,3.75,at,2.4,'plaster'); inner(kit,f,at,[[4.55,1,.05,2.15,at===b ? 1 : 0]]); inner(kit,g,at,[[2.2,1.1,.05,2.15,.7]]); }
      // The north end: the flats behind stand half a storey off, so its lights keep their own heights; a white foot in steps, white gables.
      const n=side(9);
      field(kit,n,'limeAsh',[[0,79.9],[15.25,79.9],[15.25,80.4],[8.1,82.5],[0,80]]); field(kit,n,'limeAsh',[[15.25,75.7],[n.l,75.7],[n.l,75.8],[15.25,77.4]]);
      for(const [p,q,y] of [[0,8.4,64.8],[8.4,15.1,65.85],[15.1,n.l,66.7]]) field(kit,n,'limeAsh',[[p,60.5],[q,60.5],[q,y],[p,y]]);
      for(const [y0,y1,drop] of [[66.2,67.3,0],[69.15,70.3,.3],[72.2,73.3,.1],[75.2,76.4,.6],[78.25,79.4,.8]]) flush(kit,n,9.4,.93,y0,y1,detail,{slab:.35,drop,grille:y0<67});
      flush(kit,n,9.4,.93,80.75,81.5,detail,{lights:3});
      for(const [y0,y1,drop] of [[67.55,68.9,1],[70.75,71.85,0],[73.6,74.85,.6]]) flush(kit,n,12.1,.93,y0,y1,detail,{slab:.38,drop,lights:3});
      for(const [y0,y1] of [[65.2,67.3],[68.3,70.3],[71.35,73.3],[74.3,76.3],[77.35,79.4]]) flush(kit,n,7.33,.28,y0,y1,detail,{slab:.35,grille:y0<67});
      for(const [y0,y1] of [[66.6,68.8],[69.7,71.8],[72.75,74.85]]) flush(kit,n,15.65,.28,y0,y1,detail,{slab:.35,grille:y0<67});
      flush(kit,n,15.65,.26,76,76.9,detail,{lights:1});
      for(const [u,y] of [[16,65.55],[13.1,65.4],[9.3,64.3]]) flush(kit,n,u,.42,y-.45,y,detail,{lights:1,grille:true});
      kit.material='mosaicRed'; for(const u of [0,2.75,5.55]) f.block(u,u+.45,a-.4,c+2.8,0,.35);
      kit.material='tile'; f.block(-.1,f.l+.1,c+2.95,c+3.1,0,1.2); g.block(0,g.l,c+2.95,c+3.1,0,.5);
    }}],
  // 5162. White, a door and a window on each of two storeys, the top floor back behind a terrace with white bars under a tiled eave.
  [896236859,{floors:[2.75,2.65,2.3],
    rows:{0:[[w(1.5,.45,1,2.1),door(3.9,.45,2.2)],[w(1.4,.42,.75,1.95),roll(3.9,.4,.75,1.95,1)],[door(2.7,1.3,2.05)]]},
    look:{wall:'white',band:'limeGrey',wide:.09},
    draw:({kit,side,levels,detail})=>{
      const f=side(0), at=levels[2];
      kit.material='white'; f.block(0,f.l,at-.3,at-.15,0,.15); f.block(0,f.l,at-.15,at+.05,0,.35); kit.material='ironWhite'; bars(kit,f,.05,f.l-.05,at+.1,at+1,.3,.13,detail);
      kit.material='doorGreen'; f.block(.05,.13,levels[0],at-.3,0,.1);
    }}],
  // 6360. White with stone frames, two storeys under a red eave.
  [345730359,{floors:[2.85,2.7],
    rows:{0:[[boards(1.5,.5,2.25,'timber'),w(4,.38,1,2.2)],[w(1.5,.4,.7,1.95),w(4,.36,.7,1.95)]]},
    look:{wall:'white',band:'limeSand',wide:.16}}],
  // 2731. One storey: a white house with green trim, a cream-framed one beside it. Its left end is blurred on the panorama, its right end is out of every frame.
  [609654893,{floors:[3.1],
    rows:{0:[[w(1.7,.45,1.1,2.5),boards(3.95,.42,2.45,'white'),roll(5.9,.42,1.1,2.5,.95),roll(9.1,.55,1,2.5,.95),boards(11.1,.5,2.55,'timberDark')]]},
    look:{wall:'limeAsh',band:'limeAsh',wide:.05},
    draw:({kit,side,y})=>{
      const f=side(0);
      kit.material='doorGreen'; for(const [a,b] of [[0,3.4],[4.6,7.55]]) f.block(a,b,y,y+.6,0,.04); for(const u of [.02,7.45]) f.block(u,u+.16,y,y+3,0,.05);
      for(const u of [1.7,5.9]) { f.block(u-.6,u+.6,y+.92,y+1.04,0,.07); f.block(u-.6,u+.6,y+2.58,y+2.72,0,.07); }
      kit.material='limeTan'; for(const [a,b] of [[7.75,10.45],[11.75,14.9]]) f.block(a,b,y,y+.7,0,.04);
      for(const [u,h] of [[9.1,.55]]) { f.block(u-h-.25,u-h-.03,y+.8,y+2.75,0,.05); f.block(u+h+.03,u+h+.25,y+.8,y+2.75,0,.05); f.block(u-h-.25,u+h+.25,y+2.55,y+2.75,0,.05); f.block(u-h-.25,u+h+.25,y+.75,y+.95,0,.06); }
      for(const u of [10.4,11.65]) f.block(u,u+.2,y,y+2.8,0,.06); f.block(10.35,11.9,y+2.65,y+2.85,0,.14);
    }}],
]);
/** The stair bay of the flats on the lane: white ribs, a wall of glass blocks round the door. */
function stair(kit:MeshKit,f:Wall,u0:number,u1:number,levels:number[],detail:number) {
  const y=levels[0]-.1, top=levels[1]-.65;
  kit.material='limeAsh'; for(const u of [u0,u1-.2]) f.block(u,u+.2,y,levels[3]+2.9,0,.12);
  kit.material='glassFrost'; f.block(u0+.2,u1-.2,y,top,0,.03);
  kit.material='limeAsh'; if(!detail) { for(let u=u0+.4;u<u1-.2;u+=.2) f.block(u-.01,u+.01,y,top,.03,.045); for(let v=y+.2;v<top;v+=.2) f.block(u0+.2,u1-.2,v-.01,v+.01,.03,.045); }
  kit.material='dark'; f.block((u0+u1)/2-.45,(u0+u1)/2+.45,y,Math.min(y+2.1,top),0,.06);
}

type Planes=readonly (readonly [number,number,number])[];
type Roof = { was:number; floor?:number; floors?:number; eaves:number; ridge:number; slopes:Planes; groups:number[][]; finish?:CompoundRoof['finish']; chimneys?:readonly (readonly [number,number,number,number,number])[];
  /** The wall the numbers are counted along, if it is not the first; a flat block standing on the roof. */ from?:number; lift?:readonly [number,number,number,number,number] };
// Off the laser of 2024, by the seed of the plot, counted along its first wall and into its depth. `floor` replaces a ground level the laser disproves.
const roofs=new Map<number,Roof>([
  [1147756097,{was:76.36,floors:5,eaves:92.9,ridge:93,slopes:[[0,0,92.95],[0,.3,91.8],[0,30,56],[0,0,90]],groups:[[0,1,2],[3]],finish:'gravel'}],
  [401360424,{was:65.74,eaves:79.1,ridge:79.6,slopes:[[0,.055,79.1]],groups:[[0]],finish:'white'}],
  [692075206,{was:78.11,floors:4,eaves:90,ridge:93,slopes:[[0,.58,90.2],[0,-.5,95.6],[.6,0,89.5],[-.55,0,100.4]],groups:[[0,1,2,3]],chimneys:[[9.5,10.7,8.2,9.8,93.5]]}],
  [412486928,{was:79.19,floors:3,eaves:89,ridge:91.1,slopes:[[0,.5,89.15],[0,-.5,93.35],[.7,0,88.4],[-.55,0,95.8]],groups:[[0,1,2,3]],chimneys:[[.5,1.7,6.1,7.9,91.6],[4.1,5.9,7.2,8.6,91.4]]}],
  [755281184,{was:79.85,floors:5,eaves:91.2,ridge:96.4,slopes:[[0,.34,93],[0,-.37,99.9],[0,30,-2],[-30,0,96],[0,30,-31],[0,0,91.2]],groups:[[0,1,2,3],[0,1,4],[5]],
    chimneys:[[-8.2,-7,4.2,5.8,99.6],[-1.5,-.3,6.6,8.4,97.7],[-9.4,-8.1,8.2,9.8,98]]}],
  [1715005903,{was:73.24,eaves:86.4,ridge:89.4,slopes:[[0,.45,86.25],[0,-.48,91.2],[0,-.45,92.5],[30,0,-57],[-30,0,752]],groups:[[0,1],[0,2,3,4]],chimneys:[[10.6,12.2,9.2,10.8,89.5],[15,16.6,9.4,10.9,89.4]]}],
  [535631701,{was:65.51,floors:5,eaves:75.9,ridge:82.6,slopes:[[0,.3,77.8],[0,-.31,87.6],[0,30,-191],[-30,0,335],[0,.28,75],[0,.28,75.8],[0,-.29,88],[30,0,53],[-30,0,278],[0,.22,78.1],[0,-.24,85.3]],
    groups:[[0,1,2,3],[4,1,10],[5,6,7,8],[9,10,2]],chimneys:[[2.1,3.1,13.9,14.9,84.7]]}],
  [567262540,{was:66.87,floors:5,eaves:82.99,ridge:86.1,slopes:[[0,.4,82.95],[0,-.4,89.25]],groups:[[0,1]],finish:'slate',chimneys:[[23.9,24.9,8.3,9.3,87.2],[0.6,1.6,7,8,88.7],[24.4,25.4,11.5,12.5,87.3],[26.7,27.7,12.8,13.8,87]]}],
  [278276220,{was:66.92,floors:5,eaves:82.9,ridge:85.6,slopes:[[0,.36,82.85],[0,-.4,88.85]],groups:[[0,1]],chimneys:[[7.4,8.4,12.2,13.2,86.4]]}],
  [1929012467,{was:62.94,eaves:75.4,ridge:77.7,slopes:[[0,.45,75.4],[0,-.45,80]],groups:[[0,1]]}],
  [936411086,{was:60.7,floor:59.5,floors:5,eaves:73.8,ridge:76.9,slopes:[[0,.31,73.75],[0,-.32,77.8],[0,-.2,77.95],[0,30,-76],[0,-30,401],[30,0,-20],[-30,0,447]],groups:[[0,1],[2,3,4,5,6]],chimneys:[[7.5,8.5,4.7,5.7,79.3],[7.3,8.3,8.8,9.8,77.7]]}],
  [1770900348,{was:64.66,floors:7,eaves:84.5,ridge:87.2,from:8,slopes:[[0,0,84.55],[-30,0,669.5],[0,0,83.1],[0,0,84.05],[0,-30,96.05]],groups:[[0,1],[2],[3,4]],finish:'gravel',lift:[11,19.4,2.5,8,87.2]}],
  [184739686,{was:72.48,eaves:81.5,ridge:84.4,slopes:[[0,.25,81.85],[30,0,-3],[0,.25,79.95],[0,0,81.5]],groups:[[0,1],[2,3]],chimneys:[[9.1,10.1,3,4,84.8]]}],
  [896236859,{was:75.95,eaves:83.6,ridge:87.6,slopes:[[0,.24,83.55],[0,0,85],[0,.24,84.6],[0,30,-94]],groups:[[0,1],[2,3]]}],
  [1165796623,{was:84.41,floors:3,eaves:89.9,ridge:95.3,slopes:[[0,.45,93],[0,-.45,97.6],[.5,0,92.9],[-.5,0,98.2],[0,-30,393],[-.19,0,92.15]],groups:[[0,1,2,3,4],[5]]}],
  [995238920,{was:87.08,floors:2,eaves:93.4,ridge:94.8,slopes:[[0,.22,93.4]],groups:[[0]]}],
  [2042816692,{was:61.93,floor:60.2,floors:1,eaves:62.45,ridge:63.7,slopes:[[0,.2,62.45]],groups:[[0]],finish:'gravel'}],
  [246067636,{was:99.51,floor:98.1,floors:1,eaves:100.35,ridge:102.1,slopes:[[0,.28,100.35]],groups:[[0]]}],
  [1646232765,{was:55.67,floor:53,floors:1,eaves:55.1,ridge:56,slopes:[[-.13,0,56.05]],groups:[[0]],finish:'gravel'}],
  [420457703,{was:86.43,floor:77.5,floors:1,eaves:79.5,ridge:80.6,slopes:[[0,-.2,80.6]],groups:[[0]],finish:'gravel'}],
]);

export const mendes518House=(h:House):House=>{
  const o=h.outline, r=roofs.get(h.seed);
  if (!o || h.front) return h;
  // 286: the block, and a broad terrace behind it, fourteen metres over the yard.
  if (h.seed===1572645769 && onFloor(h,71.05) && o.length===11) {
    const p=(u:number,v:number):P=>box(o,u,u+1,v,v+1)[0];
    // Before the front lies the sunken yard (mendesYard.ts), not the slope of the coarse land.
    return {...h,floors:5,land:h.land && [Array<number>(24).fill(YARD286.floor-71.05),...h.land.slice(1)],lidar:{eaves:87.1,ridge:90.5,parts:[
      {ring:[o[0],o[1],o[2],p(23.6,14.6),p(.3,14.6),o[10]],edges:[0,1,1,5,9,10],eaves:86.9,ridge:90.5,planes:planes(o,[[0,.53,87.15],[0,-.54,94.15]]),
        caps:[[8.5,1.4,89.7],[11.5,1.3,89.7],[15.4,2.2,90.2],[18,1.3,89.7],[16,6.9,92.7]].map(([u,v,top])=>({plane:[0,0,top] as [number,number,number],chimney:true,ring:box(o,u-.4,u+.4,v-.45,v+.45)}))},
      {ring:[o[9],o[10],p(.3,14.6),p(23.6,14.6),p(23.6,18.8),p(-3,18.8)],edges:[9,-1,-1,-1,5,8],eaves:78,ridge:78,planes:[[0,0,78]],finish:'gravel'},
    ]}};
  }
  // 2196: the flat part over the street and the roof behind it, off the laser. The walk before it lies at 78.05 m, whatever the land of the app made of its floor.
  if (h.seed===1741544385 && o.length===5 && Math.abs(h.floor-78.05)<2.5) {
    const a:P=[-945.37,1045.4], b:P=[-943.83,1057.9], by=h.floor-78.05, land=h.land?.map(v=>Array.isArray(v) ? v.map(y=>y+by) : v+by);
    return {...h,floor:78.05,foot:Math.min(h.foot,77.55),floors:5,land,lidar:{eaves:90.5,ridge:90.5,parts:[
      {ring:[o[0],o[1],o[2],a,b],edges:[0,1,2,-1,4],eaves:90.5,ridge:90.5},
      {ring:[a,o[3],o[4],b],edges:[2,3,4,-1],eaves:93.31,ridge:95.79,planes:[[-.3883,.0389,93.43],[.3988,-.0414,98.2]]}]}};
  }
  if (!r || !onFloor(h,r.was)) return h;
  const floor=r.floor ?? h.floor, k=r.from ?? 0, q=[...o.slice(k),...o.slice(0,k)];
  // The heights of a compound roof are kept at the first corner of the plot.
  const slopes=planes(q,r.slopes).map(([a,b,y]):[number,number,number]=>[a,b,y+a*(o[0][0]-q[0][0])+b*(o[0][1]-q[0][1])]);
  const caps:NonNullable<CompoundRoof['caps']>=(r.chimneys ?? []).map(([a,b,c,e,top])=>({plane:[0,0,top],chimney:true,ring:box(q,a,b,c,e)}));
  if (r.lift) { const [a,b,c,e,top]=r.lift; caps.push({plane:[0,0,top],finish:'white',ring:box(q,a,b,c,e)}); }
  return {...h,floor,foot:Math.min(h.foot,floor),...(r.floors ? {floors:r.floors} : {}),lidar:{eaves:r.eaves,ridge:r.ridge,compound:{slopes,groups:r.groups,finish:r.finish,...(caps.length ? {caps} : {})}}};
};
// Chimneys the laser shows on the roofs that already fitted: along the street wall, in from it, top; metres.
const stacks=new Map<number,readonly (readonly [number,number,number])[]>([
  [442946576,[[14.8,9.6,90]]], [1714205926,[[14.8,10,88.3]]], [243063279,[[14.5,9.2,91.9],[22.6,7.7,93],[14.1,6.7,93.5]]],
  [1741544385,[[.9,6.7,96.6],[6,5.1,95.5]]], [307964883,[[10.3,7.4,79.3]]], [609654893,[[8.2,5.3,86.2]]],
]);
const stacked=(front:Front,list:readonly (readonly [number,number,number])[]):Front=>({...front,draw:a=>{
  front.draw?.(a); const f=a.side(0);
  for(const [u,v,top] of list) { a.kit.material='limeAsh'; f.slab(u-.45,u+.45,top-2.2,top-.12,-v-.4,-v+.4); a.kit.material='clay'; f.slab(u-.52,u+.52,top-.12,top,-v-.47,-v+.47); }
}});
export const mendes518Seeds=[...fronts.keys()];
// 7304 leans with its third wall against 4262, which the laser found higher than the old model had it.
export const mendes518=(h:House,look:Look):Look=>fronts.has(h.seed) ? dress(h,look,stacked(fronts.get(h.seed)!,stacks.get(h.seed) ?? [])) :
  h.seed===1223995593 && h.outline?.length===4 ? {...look,holes:(s,i,l)=>s.edge===2 ? [] : look.holes(s,i,l)} : look;
