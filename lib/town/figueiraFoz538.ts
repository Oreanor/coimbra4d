import * as THREE from 'three';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, d, roll, w } from './flores483.ts';
import { glazed, line, out, within, type Wall } from './saragoca510.ts';
import { arched, bow, front, G21, G23, gravel, hood, oval, poly, rails, shop } from './bandeira540.ts';

// Rua da Figueira da Foz, the lower end: nº 4–66 on the north side, nº 3–15 and the block of seven storeys on the south, 2026.
// Fronts off the Street View of 2020, March 2022 and January 2023, each frame laid flat on its wall, heights tied to the laser of 2024.
// See dossiers/today/rua-da-figueira-da-foz/facades-538.md. Metres along the front from its left end, heights over the floor of the house.

const street=(plot:Parameters<typeof front>[0]):Front=>({...front(plot),parts:'front'});
export const caps=(f:Wall,us:readonly number[],half:number,at:number,by=.16,tall=.13)=>{ for(const u of us) f.block(u-half,u+half,at,at+tall,0,by); };
/** A balcony: a slab with an iron rail round three sides. */
export const railed=(kit:MeshKit,f:Wall,a:number,b:number,foot:number,deep:number,detail:number,{slab='limeTan',iron='iron',tall=1,lattice=false}:{slab?:string;iron?:string;tall?:number;lattice?:boolean}={})=>{
  kit.material=slab; f.slab(a,b,foot-.16,foot,-.02,deep); if(detail<2) f.slab(a+.12,b-.12,foot-.28,foot-.16,-.02,deep*.7);
  kit.material=iron;
  if(lattice && !detail) {
    // Diamonds of wrought iron between two rails: slanting bars from rail to rail, seen from both sides.
    const lo=foot+.06, hi=foot+tall-.05, l=a+.04, r=b-.04, at=(u:number,h:number)=>{ const [x,z]=f.point(u,deep-.045); return new THREE.Vector3(x,h,z); }, out=at(l,lo).sub((([x,z])=>new THREE.Vector3(x,lo,z))(f.point(l,0)));
    f.slab(l,r,hi,foot+tall,deep-.06,deep-.03); f.slab(l,r,foot+.03,lo,deep-.06,deep-.03); for(const u of [l,r-.03]) f.slab(u,u+.03,foot,hi,deep-.06,deep-.03);
    for(const way of [1,-1]) for(let s=l-(hi-lo); s<r+(hi-lo); s+=.2) {
      // the stretch of the bar that lies between the end posts
      const t=[0,hi-lo].map(v=>s+way*v), low=Math.max(l,Math.min(r,t[0])), high=Math.max(l,Math.min(r,t[1]));
      if(Math.abs(high-low)<.03) continue;
      const q=[at(low,lo+(low-s)*way),at(low+.022,lo+(low-s)*way),at(high+.022,lo+(high-s)*way),at(high,lo+(high-s)*way)] as const;
      kit.quad(...q,out); kit.quad(...q,out.clone().negate());
    }
  } else rails(f,a+.04,b-.04,foot,foot+tall,deep-.06,detail,.13);
  for(const u of [a+.04,b-.07]) { f.slab(u,u+.03,foot+tall-.05,foot+tall,0,deep-.06); if(!detail) for(let t=.16;t<deep-.1;t+=.16) f.slab(u,u+.03,foot,foot+tall-.05,t-.013,t+.013); }
};
/** A solid parapet with cut corners, bent round the balcony. */
export const solid=(kit:MeshKit,f:Wall,a:number,b:number,y0:number,y1:number,deep:number,colour:string,round=.3)=>{
  const ring=(y:number,k:number)=>[[a+k,-.02],[a+k,deep-round],[a+k+round*.3,deep-round*.3],[a+k+round,deep-k],[b-k-round,deep-k],[b-k-round*.3,deep-round*.3],[b-k,deep-round],[b-k,-.02]].map(([u,at])=>{ const [x,z]=f.point(u,at); return new THREE.Vector3(x,y,z); });
  kit.material=colour; kit.loft(ring(y0,0),ring(y1,0),[true,true]);
};
/** The frame of the long block: piers and slabs in front of the wall, balconies in every other bay, the open truss on the roof. */
const T1324=[6.7,9.7,12.65,15.6,18.5], T1666=[5.2,8.2,11.15,14.05,17], T1735=[5.05,8.05,11,14,16.85];
const cells=(bays:number,l:number,tiers:readonly number[],first:0|1):Hole[][]=>tiers.map((t,r)=>Array.from({length:bays},(_,b)=>{
  const u=l*(b+.5)/bays, open=(b+r)%2===first, drop=[.95,.35,.7,0,.85,.55,.2][(b*3+r*5+bays)%7];
  return roll(u,.95,open ? t+.35 : t+1.2,t+2.6,open ? Math.min(drop,.6) : drop,{grid:[3,1]});
}));
const frame=({kit,f,y,detail,side}:Parameters<NonNullable<Parameters<typeof front>[0]['draw']>>[0],{bays,tiers,first,deck,pier,balcony,edges}:{bays:number;tiers:readonly number[];first:0|1;deck:number;pier:string;balcony:string;edges:number})=>{
  const l=f.l, step=l/bays, top=tiers[tiers.length-1]+2.9, crown=deck+1.3;
  kit.material=pier; for(let b=0;b<=bays;b++) { const u=b*step; f.block(Math.max(0,u-.17),Math.min(l,u+.17),y-1,y+top,0,.3); }
  for(const t of [...tiers.slice(1),top]) f.block(0,l,y+t-.12,y+t+.12,0,.24);
  tiers.forEach((t,r)=>{ for(let b=0;b<bays;b++) if((b+r)%2===first) { const u=step*(b+.5), a=u-1.18, c=u+1.18;
    kit.material=balcony; f.slab(a,c,y+t+.18,y+t+.32,-.02,1.05); f.slab(a,c,y+t+.18,y+t+1.38,.95,1.05);
    kit.material='iron'; for(const q of [a,c-.03]) { f.slab(q,q+.03,y+t+1.32,y+t+1.37,0,.95); if(!detail) for(let s=.12;s<.9;s+=.14) f.slab(q,q+.025,y+t+.32,y+t+1.32,s,s+.025); }
  } });
  // The blank band over the top storey, a low rim round the flat roof, the truss of concrete with its raking struts.
  kit.material=pier; f.slab(0,l,y+top,y+crown,-.25,.12); f.slab(-.02,l+.02,y+crown,y+crown+.1,-.35,.32);
  for(let k=1;k<edges;k++) { const s=side(k); s.slab(0,s.l,y+deck-.05,y+deck+.45,-.22,0); }
  f.slab(0,l,y+crown+1.15,y+crown+1.37,-.2,.12);
  const at=(u:number,o:number,h:number)=>{ const [x,z]=f.point(u,o); return new THREE.Vector3(x,h,z); };
  for(let b=0;b<=bays;b++) { const u=Math.max(.12,Math.min(l-.12,b*step)), a=u-.1, c=u+.1; f.slab(a,c,y+crown,y+crown+1.15,-.2,.05); f.slab(a,c,y+crown+1.15,y+crown+1.37,-4.6,-.2); f.slab(a,c,y+deck,y+crown+1.15,-4.6,-4.4);
    if(detail<2) kit.loft([at(a,-1.7,y+deck),at(c,-1.7,y+deck),at(c,-1.5,y+deck),at(a,-1.5,y+deck)],[at(a,-.35,y+crown+1.2),at(c,-.35,y+crown+1.2),at(c,-.15,y+crown+1.2),at(a,-.15,y+crown+1.2)],[true,true]); }
};

const A1547=[1,3.85,6.65,9.4,12.2,15.1], A2487=[2.35,4.85,7.3,11.1], A1257=[2.65,5.2,7.7,10.75,13.75,16.2,18.65];
const DARK={grid:[2,1] as const,frame:'dark'};

const fronts=new Map<number,Front>([
  // 1547, nº 4–8. White, redone: two storeys, stone surrounds with dark frames, a mansard of red sheet with zinc dormers.
  [1578276322,front({length:16.4,floors:[2.95,3.55],
    rows:[A1547.map((u,i)=>i===3 ? boards(u,.42,2.3,'mosaicRed') : w(u,.48,1.2,2.45,DARK)),
      A1547.map((u,i)=>i===1 ? out(u,.46,3.2,5.35,2.6,5.1,DARK) : i===0 || i===2 ? w(u,.46,4.1,5.4,DARK) : w(u,.44,3.2,5.3,DARK))],
    look:{wall:'white',band:'limeCream',wide:.28,frame:'dark'},
    draw:({kit,f,y,detail})=>{
      if(detail<2) { kit.material='limeCream'; caps(f,A1547.filter((_,i)=>i!==3),.85,y+2.72,.1); caps(f,A1547.filter((_,i)=>i!==3),.8,y+.86,.12); caps(f,A1547,.8,y+5.68,.12); caps(f,[1,6.65],.8,y+3.76,.12); caps(f,[9.4,12.2,15.1],.85,y+2.98,.14,.16); kit.material='iron'; for(const u of [9.4,12.2,15.1]) rails(f,u-.46,u+.46,y+3.2,y+4.15,.06,detail,.1); }
      line(kit,f,'white',y+5.95,y+6.2,.14); line(kit,f,'white',y+6.2,y+6.45,.34); kit.material='mosaicRed'; f.slab(0,16.4,y+6.45,y+6.55,-.1,.42);
      // The steep red sheet in front of the slope.
      const at=(u:number,o:number,h:number)=>{ const [x,z]=f.point(u,o); return new THREE.Vector3(x,h,z); };
      kit.loft([at(.02,.02,y+6.5),at(16.38,.02,y+6.5),at(16.38,-.95,y+6.5),at(.02,-.95,y+6.5)],[at(.02,-.78,y+8.35),at(16.38,-.78,y+8.35),at(16.38,-.95,y+8.35),at(.02,-.95,y+8.35)],[true,true]);
      for(const u of [1.35,3.95,6.6,9.2,12.4,15.05]) { kit.material='sheetGrey'; f.slab(u-.6,u+.6,y+6.7,y+8.15,-1.7,-.02); kit.material='glass'; f.panel(u-.42,u+.42,y+6.88,y+7.98,0); if(!detail) { kit.material='dark'; f.block(u-.02,u+.02,y+6.88,y+7.98,-.02,.03); } }
    }})],
  // 3994, nº 10–14. Yellow over a grey ground storey, a wide shop door in white stone with cut corners, the top storey back of one long rounded balcony under deep boarded eaves.
  [848078004,front({length:9.2,floors:[3.3,3.55,3.3],
    rows:[[boards(1.7,.5,2.95,'timber'),{...shop(4.55,1.18,.1,2.95),clipped:true,frame:'timber'},glazed(7.25,.4,2.95,'white')],
      [1.7,4.55,7.3].map(u=>w(u,.48,4.75,6.05,{grid:[3,4]})),[1.7,4.55,7.3].map(u=>boards(u,.45,8.6,'shutter',{y0:6.95}))],more:{2:[[],[],[2.6,6.6].map(u=>w(u,.45,1,2.3,G21))]},
    look:{wall:'limeHoney',low:'limeOld',band:'limeTan',wide:.16,frame:'white'},
    draw:({kit,f,y,detail})=>{
      kit.material='white'; f.block(3.15,3.35,y,y+2.8,0,.08); f.block(5.75,5.95,y,y+2.8,0,.08); f.block(3.3,5.8,y+2.97,y+3.2,0,.08); for(const [u,k] of [[1.7,.72],[7.25,.6]]) f.block(u-k,u+k,y+2.97,y+3.18,0,.07);
      kit.material='timber'; f.block(3.4,5.72,y+.1,y+.75,0,.06); for(const u of [4.15,4.95]) f.block(u-.03,u+.03,y+.75,y+2.95,0,.07); f.block(3.4,5.72,y+2.22,y+2.3,0,.07);
      line(kit,f,'limeTan',y+3.2,y+3.32,.05); solid(kit,f,.25,8.85,y+6.55,y+6.88,.85,'limeHoney',.4);
      kit.material='iron'; rails(f,.6,8.5,y+6.88,y+7.9,.8,detail,.12); for(const [a,b] of [[.28,.6],[8.5,8.82]]) { rails(f,a,b,y+6.88,y+7.9,.6,detail,.12); f.slab(a===.28 ? .28 : 8.79,a===.28 ? .31 : 8.82,y+7.85,y+7.9,0,.6); }
      kit.material='limeHoney'; for(const u of [0,8.98]) f.slab(u,u+.22,y+6.6,y+10,-.02,.45); kit.material='limeHoney'; poly(kit,f,[[0,y+9.75],[9.2,y+9.75],[9.2,y+10.02],[0,y+10.02]],0,.75); if(!detail) { kit.material='limeTan'; for(let u=.4;u<9;u+=.55) f.slab(u,u+.05,y+9.71,y+9.76,.02,.75); }
    }})],
  // 4719, nº 16. Two storeys, not three: worn white, a balcony in the middle, two brown doors and a shop door.
  [2144821220,front({length:7.2,floors:[3.15,3.55],
    rows:[[boards(1,.44,2.65,'mosaicRed'),d(3.55,.46,2.65,{glazed:true,colour:'doorRed'}),boards(6.05,.72,2.65,'mosaicRed')],
      [roll(1,.44,4.3,5.5,.9),{...roll(3.55,.46,3.5,5.5,.6),balcony:'iron',rail:[2.45,4.7]},roll(6.05,.44,4.3,5.5,.9)]],
    look:{wall:'limeOld',band:'limeTan',wide:.18,frame:'limeCream'},
    draw:({kit,f,y,detail})=>{ line(kit,f,'limeTan',y+2.95,y+3.08,.05); line(kit,f,'limeSand',y+6.1,y+6.3,.12); line(kit,f,'limeSand',y+6.3,y+6.6,.3); if(detail<2) { kit.material='limeTan'; caps(f,[1,6.05],.66,y+4.02,.12); } }})],
  // 4039, nº 18–22. Three brown doors under three French windows with rails between the jambs.
  [859610206,front({length:9.8,floors:[3.2,3.65],
    rows:[[1.45,4.9,8.25].map((u,i)=>boards(u,i===1 ? .6 : .52,2.65,'doorRed')),[1.45,4.9,8.25].map(u=>within(u,.52,3.55,5.65,{grid:[2,3],frame:'limeTan'}))],
    look:{wall:'limeOld',band:'limeTan',wide:.18,frame:'limeTan'},
    draw:({kit,f,y,detail})=>{ line(kit,f,'limeTan',y+3,y+3.12,.05); line(kit,f,'limeSand',y+6,y+6.15,.06); line(kit,f,'limeSand',y+6.35,y+6.55,.14); line(kit,f,'limeSand',y+6.55,y+6.8,.32); if(detail<2) { kit.material='limeCream'; caps(f,[1.45,4.9,8.25],.9,y+3.35,.2,.16); } }})],
  // 2296, nº 32–36. White, four storeys of about 1950: brown balconies of concrete, a stepped gable with a round top over the third axis, boxed eaves on both sides of it.
  [494756553,front({length:14.5,floors:[2.6,2.9,2.95,3.75],
    rows:[[glazed(1.2,.46,2.1,'dark'),glazed(2.8,.46,2.1,'dark'),shop(5.45,1.45,.25,2.1),{...glazed(9.6,1.2,2.1,'dark'),recess:1.2},shop(12.75,1.6,.3,2.1)],
      [roll(.85,.2,3.95,4.95,.5),roll(1.9,.52,2.85,4.95,.5),roll(2.95,.2,3.95,4.95,0),roll(5.7,.58,3.8,5,.9),roll(9.4,.8,2.85,5,.45),roll(12.8,.6,3.8,5,.9)],
      [w(1.9,.55,6.4,7.5,G21),roll(5.7,.55,6.4,7.5,.3,G21),roll(9.4,.6,5.7,7.5,.25,G21),roll(12.8,.62,6.4,7.5,.9)],
      [w(1.9,.55,8.3,10.1,G21),roll(5.7,.58,8.95,10.15,.55,G21),roll(9.4,.6,8.25,10.15,.45,G21),roll(12.8,.58,8.95,10.15,.55,G21)]],
    look:{wall:'white',band:'limeCream',wide:.15,frame:'timberWorn'},
    draw:({kit,f,y,detail})=>{
      kit.material='timberWorn'; f.block(6.95,7.75,y+.2,y+2.1,0,.06); if(!detail) { kit.material='limeTan'; for(let t=.3;t<2.05;t+=.14) f.block(6.98,7.72,y+t,y+t+.05,.06,.09); }
      kit.material='iron'; if(detail<2) for(let u=11.2;u<14.35;u+=.2) f.block(u-.015,u+.015,y+.3,y+2.1,.05,.08);
      line(kit,f,'white',y+2.2,y+2.32,.06);
      // The porch of nº 32 stands open: a glass door on the left of its back wall, a foot of patterned tiles beside it.
      if(detail<2) { kit.material='white'; f.slab(9.4,10.8,y+.03,y+2.1,-1.2,-1.12); kit.material='azulejo'; f.slab(9.4,10.8,y+.03,y+1.2,-1.12,-1.1); }
      solid(kit,f,.05,3.4,y+2.7,y+3.8,.95,'ochreOlive',.06); solid(kit,f,7.8,11,y+2.6,y+3.8,.95,'ochreOlive',.45); solid(kit,f,8.1,10.7,y+5.4,y+6.45,.85,'ochreOlive',.45);
      kit.material='ironWhite'; for(const [a,b,t,o] of [[.1,3.35,3.8,.88],[8.1,10.7,3.8,.88],[8.45,10.35,6.45,.78]] as const) { f.slab(a,b,y+t+.16,y+t+.2,o-.02,o+.02); for(const u of [a,b-.03]) f.slab(u,u+.03,y+t,y+t+.2,o-.02,o+.02); }
      if(detail<2) { kit.material='ironWhite'; for(const [u,t] of [[5.7,4.05],[12.8,4.05],[1.9,6.65],[5.7,6.65],[12.8,6.65],[5.7,9.2],[9.4,9.35],[12.8,9.2]]) f.slab(u-.78,u+.78,y+t,y+t+.04,.1,.14); kit.material='iron'; rails(f,1.3,2.5,y+8.3,y+9.1,.1,detail); }
      kit.material='ochreOlive'; f.block(8.82,9.98,y+8.25,y+9.3,0,.05);
      // The boxed eaves break off at the gable.
      kit.material='limeCream'; for(const [a,b] of [[0,7.35],[11.35,14.5]]) { f.slab(a,b,y+11.55,y+11.9,-.1,.45); f.slab(a,b,y+11.9,y+12.3,-.1,.62); }
      kit.material='white'; f.slab(7.4,11.3,y+11.4,y+13,-.3,.05); poly(kit,f,bow(9.4,1.2,y+13,.7),-.3,.05); kit.material='limeCream'; for(const [a,b] of [[7.3,8.2],[10.6,11.4]]) f.slab(a,b,y+13,y+13.15,-.35,.15); hood(kit,f,9.4,1.15,y+13.02,.66,.14,.15);
    }})],
  // 5140, nº 40. Narrow and cream, a panel of blue tiles between the upper windows, a green gutter.
  [1745224939,street({length:4.5,floors:[3.15,2.6,2.1],
    rows:[[boards(1.5,.45,2.65,'timber',{fanlight:true}),w(3.2,.42,1.35,2.6,{grid:[2,4]})],[1.25,3.2].map(u=>w(u,.4,4,5.05,{grid:[2,4]})),[1.25,3.2].map(u=>roll(u,.4,6.25,7.15,.25,G21))],
    look:{wall:'limeButter',band:'limeCream',wide:.12,frame:'white'},
    draw:({kit,f,y})=>{ line(kit,f,'limeCream',y+3,y+3.1,.04); for(const [colour,a,b,out] of [['azulejo',.33,.44,.03],['azulejoWhite',.27,.37,.04],['azulejo',.1,.24,.05]] as const) { kit.material=colour; poly(kit,f,oval(2.2,y+5.65,a,b),out-.03,out); } kit.material='shutter'; f.slab(0,4.5,y+7.65,y+7.8,-.1,.4); f.block(.03,.13,y,y+7.7,0,.1); }})],
  // 4322, nº 42–46. A small gabled front with a ring in the gable: arched green doors, arched French windows with rails, a wine red foot.
  [985443434,front({length:5.5,floors:[3.1,3.75],
    rows:[[boards(1.55,.52,2.2,'shutter',{rise:.2,fanlight:true}),boards(4.1,.52,2.2,'shutter',{rise:.2,fanlight:true})],[1.55,4.1].map(u=>within(u,.5,3.35,5.75,{grid:[2,3],rise:.2}))],
    look:{wall:'limeButter',band:'limeCream',wide:.16,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='wine'; around(0,5.5,-1,.75,.05); line(kit,f,'limeCream',y+2.95,y+3.12,.1); kit.material='limeCream'; for(const u of [0,5.15]) f.block(u,u+.35,y+3.12,y+6.75,0,.06); if(detail<2) for(const u of [1.55,4.1]) hood(kit,f,u,.66,y+5.82,.22,.12,.14,6);
      kit.material='limeButter'; poly(kit,f,[[0,y+6.7],[5.5,y+6.7],[5.5,y+6.95],[2.75,y+8.6],[0,y+6.95]],-.25,.03);
      kit.material='limeCream'; for(const o of [[0,.24],[-.32,.12]] as const) { poly(kit,f,[[-.15,y+6.88+o[0]],[2.75,y+8.62+o[0]],[2.75,y+8.8+o[0]],[-.15,y+7.06+o[0]]],-.25,o[1]); poly(kit,f,[[2.75,y+8.62+o[0]],[5.65,y+6.88+o[0]],[5.65,y+7.06+o[0]],[2.75,y+8.8+o[0]]],-.25,o[1]); }
      poly(kit,f,oval(2.75,y+7.2,.56,.56,16),.02,.1); kit.material='limeButter'; poly(kit,f,oval(2.75,y+7.2,.42,.42,16),.09,.115); kit.material='limeTan'; f.slab(2.69,2.81,y+8.75,y+9.3,-.1,.02); f.slab(2.65,2.85,y+8.95,y+9.08,-.14,.06);
    }})],
  // 6399, nº 48–50. Pale blue tiles, long balconies on every storey with bands of pale tiles and iron rails, a slab for a roof.
  [100886319,front({length:4.8,floors:[3.35,3.05,3.05,3.1],
    rows:[[shop(1.95,.95,.1,2.05),boards(4,.36,2.05,'timberDark')],...[3.5,6.55,9.6].map((t,i)=>[1.35,3.45].map((u,k)=>roll(u,.52,t,t+2,[.35,.25,.8,.95,.6,.6][i*2+k],{frame:'mosaicRed'})))],
    look:{wall:'limeSky',band:'limeCream',wide:.1,frame:'mosaicRed'},
    draw:({kit,f,y,detail})=>{
      kit.material='limeSand'; f.block(.2,4.75,y+2.2,y+3.15,0,.08);
      for(const t of [3.45,6.5,9.55]) { kit.material='limeCream'; f.slab(.05,4.75,y+t-.18,y+t,-.02,1.05); f.slab(.05,4.75,y+t-.18,y+t+.38,.95,1.07); kit.material='iron'; rails(f,.08,4.72,y+t+.3,y+t+1,1,detail,.2); for(const u of [.08,4.69]) { f.slab(u,u+.03,y+t+.95,y+t+1,0,1); if(!detail) for(let s=.1;s<1;s+=.2) f.slab(u,u+.03,y+t,y+t+.95,s,s+.02); } }
      kit.material='limeAsh'; f.slab(0,4.8,y+12.3,y+12.55,-.1,1.1);
    }})],
  // 5955, nº 52–56. Faded lilac, three axes of brown windows, one balcony, three doors. The sign is left out.
  [1120205550,front({length:4.8,floors:[2.95,2.2,3.1,3.2],
    rows:[[.95,2.55,4.1].map(u=>boards(u,.44,2.2,'timberDark')),[.95,2.55,4.1].map(u=>w(u,.36,3.45,4.65,G21)),
      [w(.95,.36,5.95,7.2,G21),out(2.55,.42,5.2,7.2,1.7,3.45,G21),w(4.1,.36,5.95,7.2,G21)],[.95,2.55,4.1].map(u=>w(u,.38,8.95,10.25,G21))],
    look:{wall:'limeLilac',low:'limeOld',band:'limeTan',wide:.16,frame:'timberWorn'},
    draw:({kit,f,y})=>{ line(kit,f,'limeOld',y+2.85,y+3,.08); kit.material='limeTan'; for(const u of [0,4.62]) f.block(u,u+.18,y+3,y+11,0,.05); line(kit,f,'limeTan',y+11,y+11.2,.12); line(kit,f,'limeTan',y+11.2,y+11.4,.26); }})],
  // 6213, nº 58–60. Dirty white, two axes of low-arched brown windows, a white and a dark door beside a latticed window.
  [757086575,front({length:4.8,floors:[2,2.55,2.75,2.9],
    rows:[[],...[[2.2,3.16],[4.7,5.9],[7.55,8.7]].map(([a,b])=>[1.3,3.9].map(u=>arched(u,.45,a,b,.14,{grid:[2,3]})))],
    look:{wall:'limeAsh',band:'limeCream',wide:.18,frame:'timberWorn'},
    draw:({kit,f,y,detail})=>{
      // The street lies a metre under the floor of the model here: the three openings of the ground storey are drawn on the wall.
      kit.material='limeCream'; for(const [a,b] of [[.75,2.15],[2.2,3.45],[3.5,4.5]]) f.block(a,b,y-1.2,y+1.05,0,.04);
      kit.material='glass'; f.block(.9,2.02,y-.25,y+.9,.04,.06); kit.material='ironWhite'; f.block(2.35,3.32,y-1.1,y+.92,.04,.07); kit.material='glass'; for(const u of [2.6,3.07]) f.block(u-.15,u+.15,y-.2,y+.8,.07,.08); kit.material='timberDark'; f.block(3.62,4.4,y-1.1,y+.92,.04,.07);
      if(!detail) { kit.material='ironWhite'; for(let k=0;k<5;k++) { f.block(.95+k*.25,.98+k*.25,y-.25,y+.9,.06,.09); f.block(.9,2.02,y-.15+k*.24,y-.12+k*.24,.06,.09); } }
      line(kit,f,'limeCream',y+1.65,y+1.8,.09); line(kit,f,'limeCream',y+9.7,y+10.05,.22);
    }})],
  // 4499, nº 64. White, low arches with green heads, one long lattice balcony, two short ones over it. The awning and its name are left out.
  [1745418821,front({length:7.6,floors:[1.9,2.65,3.6,2.6],
    rows:[[],[1.9,5.2].map(u=>arched(u,.55,2.15,3.35,.2,{grid:[2,2]})),[1.9,5.2].map(u=>arched(u,.58,4.55,6.5,.22,{grid:[2,3]})),[1.9,5.2].map(u=>arched(u,.52,8.25,9.85,.14,{grid:[2,3]}))],
    look:{wall:'white',band:'limeCream',wide:.2,frame:'white',casing:{finish:'shutter',rail:.97}},
    draw:({kit,f,y,detail})=>{
      kit.material='dark'; f.block(.95,2.95,y-1.3,y+.75,0,.03); kit.material='limeCream'; poly(kit,f,[[4.4,y-1.3],[4.4,y+.95],...bow(5.2,.8,y+.95,.32,6).slice(1,-1),[6,y+.95],[6,y-1.3]],0,.05); kit.material='shutter'; poly(kit,f,[[4.6,y-1.3],[4.6,y+.9],...bow(5.2,.6,y+.9,.22,6).slice(1,-1),[5.8,y+.9],[5.8,y-1.3]],.05,.08); kit.material='glass'; f.block(4.72,5.68,y+.45,y+.9,.08,.1);
      railed(kit,f,.3,6.9,y+4.5,.7,detail,{slab:'limeCream',iron:'shutter',tall:1.05,lattice:true}); for(const u of [1.9,5.2]) railed(kit,f,u-1.15,u+1.15,y+8.2,.7,detail,{slab:'limeCream',iron:'shutter',lattice:true});
      kit.material='limeCream'; for(const u of [0,7.3]) f.block(u,u+.3,y-1.3,y+10.4,0,.06); line(kit,f,'limeCream',y+10.35,y+10.7,.2);
    }})],
  // 2487, nº 13–15. Cream over a frame of stone with two shop windows and a door of diamonds, balconies on the first and third axes, long ledges to the wide lights on the right.
  [142546695,front({length:12.6,floors:[3.6,2.85,3.55],
    rows:[[shop(2.35,1.05,1.25,3),boards(4.8,.76,3,'limeGrey',{glazed:true,blind:false,grille:'diamond'}),shop(7.3,1.05,1.25,3),w(10.95,.6,1.7,2.85,{grid:[2,2]})],
      [...A2487.slice(0,3).map(u=>w(u,.55,4.7,5.95,{grid:[2,3]})),w(11.1,.78,4.7,5.95,{grid:[3,3]})],
      [out(2.35,.55,7.05,8.8,1.2,3.55,G23),w(4.85,.55,7.55,8.8,{grid:[2,3]}),out(7.3,.55,7.05,8.8,6.15,8.8,G23),w(11.1,.78,7.55,8.8,{grid:[3,3]})]],
    look:{wall:'limeButter',band:'limeTan',wide:.13,frame:'white',casing:{finish:'shutter'}},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeTan'; around(0,12.6,-1,.95,.06); f.block(1.05,9.2,y+3.15,y+3.45,0,.16); for(const [a,b] of [[1.05,1.28],[3.42,4.02],[5.58,6.22],[8.38,9.2]]) f.block(a,b,y+.9,y+3.15,0,.12); for(const [a,b] of [[1.28,3.42],[6.22,8.38]]) f.block(a,b,y+.9,y+1.22,0,.14);
      if(!detail) { kit.material='slate'; for(const [a,b] of [[1.32,3.38],[4.06,5.54],[6.26,8.32]]) for(let u=a+.2;u<b;u+=.42) poly(kit,f,[[u-.18,y+2.86],[u,y+2.72],[u+.18,y+2.86],[u,y+3]],.05,.09); }
      kit.material='limeTan'; for(const t of [4.35,7.2]) { f.slab(9.95,12.6,y+t,y+t+.18,-.02,.5); if(detail<2) for(const u of [10.3,12.2]) f.slab(u-.1,u+.1,y+t-.22,y+t,0,.35); } if(detail<2) for(const u of [1.6,3.15,6.5,8.4]) f.slab(u-.1,u+.1,y+6.55,y+6.88,0,.5);
      line(kit,f,'limeTan',y+9.75,y+9.95,.12);
    }})],
  // 1257, nº 9–11. Seven axes over a storey of stone: balconies on the odd ones, flower ledges on the others, corners of stone. Shop signs are left out.
  [1370963831,front({length:21.1,floors:[3.9,2.9,3.1],
    rows:[[shop(2.7,1.12,1.1,3.2),glazed(5.2,.62,3.2,'shutter'),shop(7.75,1.18,1.1,3.2),d(10.7,.62,3.05,{glazed:true,colour:'doorGreen'}),shop(13.7,1.02,1.45,3.05),d(16.05,.58,3.05,{glazed:true,colour:'mosaicRed'}),shop(18.5,1.02,1.45,3.05)],
      A1257.map(u=>w(u,.56,4.9,6.15,{grid:[2,3]})),A1257.map((u,i)=>i%2 ? w(u,.55,7.75,9,{grid:[2,3]}) : out(u,.56,7.15,9.05,u-1.3,u+1.3,G23))],
    look:{wall:'limeButter',low:'limeTan',band:'limeWarm',wide:.18,frame:'white',casing:{finish:'shutter'}},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeWarm'; around(0,21.1,-1,.95,.08); line(kit,f,'limeWarm',y+3.72,y+3.92,.12); for(const [a,b] of [[0,.55],[20.55,21.1]]) for(let t=3.95,i=0;t<9.6;t+=.45,i++) if(detail<2 || i%2===0) f.block(a+(b>20 && i%2 ? .12 : 0),b-(b<20 && i%2 ? .12 : 0),y+t,y+t+.41,0,.07);
      if(!detail) { kit.material='limeWarm'; for(const [a,b] of [[0,1.45],[3.95,4.4],[6,6.45],[9.05,9.9],[11.5,12.55],[14.85,15.3],[16.8,17.35],[19.65,21.1]]) for(let t=1.35;t<3.7;t+=.46) f.block(a,b,y+t,y+t+.02,0,.012); kit.material='iron'; for(const [a,b] of [[1.6,3.8],[6.6,8.9]]) for(let u=a;u<=b;u+=.2) f.block(u-.012,u+.012,y+1.1,y+3.2,.06,.09); }
      kit.material='limeTan'; for(const u of A1257) { f.slab(u-1.08,u+1.08,y+4.5,y+4.62,-.02,.4); if(detail<2) for(const s of [-.8,.8]) f.slab(u+s-.08,u+s+.08,y+4.3,y+4.5,0,.28); } for(const [i,u] of A1257.entries()) if(i%2) f.slab(u-.95,u+.95,y+7.4,y+7.52,-.02,.4); else if(detail<2) for(const s of [-.85,.85]) f.slab(u+s-.12,u+s+.12,y+6.68,y+6.98,0,.6);
      if(detail<2) { kit.material='leaf'; for(const u of A1257) f.slab(u-.9,u+.9,y+4.62,y+4.8,.1,.34); } line(kit,f,'limeCream',y+9.55,y+9.85,.2); kit.material='shutter'; f.slab(-.1,21.2,y+9.86,y+9.98,.3,.45);
    }})],
  // The block of seven storeys, three houses of one frame. 1324: six bays over a storey of shops, piers clad in brown stone.
  [522300692,front({length:18,floors:[3.75,2.95,3,2.95,2.95,2.9,3.16],
    rows:[[shop(3,2.6,1.4,3.45),shop(7.5,1.15,1.4,3.45),glazed(10.5,1.1,3.45,'dark'),shop(15,2.6,1.4,3.45)],[...[1.5,4.5,7.5].map(u=>roll(u,.92,4.85,6.1,.2,{grid:[3,1]})),glazed(10.5,.9,6.1,'dark',{y0:3.8}),...[13.5,16.5].map(u=>roll(u,.92,4.85,6.1,.5,{grid:[3,1]}))],...cells(6,18,T1324,0)],
    look:{wall:'limeGrey',band:'limeAsh',wide:.07,frame:'white',roof:gravel},
    draw:x=>{ const {kit,f,y}=x; frame(x,{bays:6,tiers:T1324,first:0,deck:21.66,pier:'limeWarm',balcony:'limeOld',edges:8}); kit.material='limeOld'; for(const [a,b] of [[.2,5.85],[6.15,8.85],[12.15,17.8]]) f.block(a,b,y+3.55,y+3.95,0,.32); kit.material='limeSmoke'; f.slab(3,17.6,y+6.42,y+6.72,-.02,1.1); }})],
  // 1666: five bays, the entrance in the middle behind a glazed screen, a ledge over the ground storey.
  [281680844,front({length:15.1,floors:[2.2,3,3,2.95,2.9,2.95,3.07],
    rows:[[],[...[1.51,4.53].map(u=>roll(u,.9,3.55,4.8,.95)),glazed(7.55,.95,4.8,'panelGold',{y0:2.25}),...[10.57,13.59].map(u=>roll(u,.9,3.55,4.8,.45,{grid:[3,1]}))],...cells(5,15.1,T1666,0)],
    look:{wall:'limeGrey',band:'limeAsh',wide:.07,frame:'white',roof:gravel},
    draw:x=>{ const {kit,f,y}=x; frame(x,{bays:5,tiers:T1666,first:0,deck:20.07,pier:'limeWarm',balcony:'limeOld',edges:8}); kit.material='limeAsh'; f.slab(2.2,13,y+5,y+5.2,-.02,1.2); kit.material='limeSmoke'; f.block(.2,6.3,y+2.3,y+3.45,0,.05); f.block(8.8,14.9,y+2.3,y+3.45,0,.05); f.slab(6.4,8.7,y-.5,y+2.2,-.02,.9); f.slab(6.4,8.7,y-.5,y+1.4,.9,1.4); }})],
  // 1735: the same frame in ochre with brown piers and red balconies.
  [25305116,front({length:14.6,floors:[2.1,2.95,3,2.95,3,2.85,3.08],
    rows:[[],[...[1.46,4.38].map(u=>roll(u,.9,3.45,4.65,.95)),glazed(7.3,.9,4.65,'dark',{y0:2.15}),...[10.22,13.14].map(u=>roll(u,.9,3.45,4.65,.95))],...cells(5,14.6,T1735,1)],
    look:{wall:'panelGold',band:'limeAsh',wide:.07,frame:'white',roof:gravel},
    draw:x=>{ const {kit,f,y}=x; frame(x,{bays:5,tiers:T1735,first:1,deck:19.93,pier:'oxblood',balcony:'mosaicRed',edges:8}); kit.material='limeTan'; f.slab(3,14.4,y+4.85,y+5.05,-.02,1.2); kit.material='limeSmoke'; f.block(.2,6.1,y+2.2,y+3.35,0,.05); f.block(8.5,14.4,y+2.2,y+3.35,0,.05); f.slab(6.2,8.4,y-.5,y+2.1,-.02,.9); }})],
  // 1808, nº 3. White wing between two fins, ribbon lights and slatted balconies above, small lights and a glazed entry below; a taller back part by the block.
  [730199233,street({length:9.7,floors:[5.8,3.1,3,2.7,3.6],
    rows:[[{u:6.05,half:.95,y0:3.1,y1:5.5,pane:'plain',recess:2.4,own:true},{...shop(7.85,.6,3.1,5.5),recess:.9}],[3.75,5.35,7.2].map(u=>w(u,.4,6.45,7.3,G21)),[shop(4.75,3.75,10,11.7)],[],[shop(4.75,3.75,15.65,16.95)]],
    more:{1:[[],[],[],[],[]],7:[[],[],[],[],[w(6.8,.35,1.2,2.2,G21)]],10:[[],[],[],[],[]],11:[[],[],[],[],[]],2:[[shop(1.7,.55,2.9,5.3),boards(3.4,.42,5.2,'timberDark',{y0:2.6})],[w(2.6,.85,1.2,2.2,G21)],[w(2.6,.85,1.2,2.3,{pane:'plain',rollerDrop:.95})],[w(2.6,.85,1.2,2.2,{pane:'plain',rollerDrop:.95})],[w(2.6,.85,1.2,2.2,G21)]]},
    look:{wall:'limeOld',band:'limeAsh',wide:.06,frame:'white',roof:gravel},
    draw:({kit,f,y,side,detail})=>{
      kit.material='limeOld'; for(const [a,b] of [[.6,.85],[8.6,9.7]]) f.slab(a,b,y-.5,y+17.7,-.02,1.05); for(const [a,b] of [[8.75,9.1],[11.8,12.05],[14.45,14.7],[17.2,17.75]]) f.slab(.85,8.6,y+a,y+b,-.02,1.05); f.slab(0,9.7,y+17.7,y+18.25,-.25,1.1);
      // The loggia behind the middle balcony lies in shade.
      kit.material='limeDark'; f.block(.85,8.6,y+12.05,y+14.45,0,.03); kit.material='white'; for(const u of [2.8,4.75,6.7]) { f.slab(u-.03,u+.03,y+9.1,y+11.8,.92,1); f.slab(u-.03,u+.03,y+12.05,y+12.95,.92,1); f.slab(u-.03,u+.03,y+14.7,y+15.6,.92,1); }
      kit.material='glassFrost'; for(const t of [9.15,12.1,14.75]) for(let k=0;k<(detail<2 ? 4 : 1);k++) f.slab(.85,8.6,y+t+k*.23,y+t+(detail<2 ? k*.23+.13 : .85),.94,.98); kit.material='glass'; f.slab(.85,8.6,y+10.05,y+11.8,.93,.97);
      const s=side(2); kit.material='limeAsh'; s.slab(.1,4.4,y+5.55,y+5.75,-.02,.9); for(let k=1;k<12;k++) if(k!==1) { const q=side(k), t=k===10 || k===11 ? 18.2 : 20.9; q.slab(0,q.l,y+t-.05,y+t+.3,-.22,0); }
    }})],
  // 5700. A flat-roofed box for the mains: orange between white corners, louvred vents, a grey door.
  [433986680,front({length:7.2,floors:[6.05],rows:[[]],more:{1:[[]],2:[[]],3:[[]]},
    look:{wall:'limePeach',band:'white',wide:.1,frame:'white',roof:gravel},
    draw:({kit,side,y,detail})=>{ for(const k of [0,1,2,3]) { const s=side(k); kit.material='white'; for(const u of [0,s.l-.4]) s.block(u,u+.4,y-1,y+5.8,0,.05); s.slab(-.05,s.l+.05,y+5.8,y+6.15,-.3,.16); kit.material='limeAsh'; for(const u of k===2 ? [] : [s.l*(k ? .68 : .4)]) { s.block(u-.5,u+.5,y+3.9,y+4.95,0,.05); if(!detail) { kit.material='limeDark'; for(let t=4;t<4.9;t+=.14) s.block(u-.42,u+.42,y+t,y+t+.05,.05,.07); } } } const s=side(0); kit.material='sheetGrey'; s.block(5.5,6.5,y-.2,y+2.2,0,.06); }})],
  // 1618. A shell of rubble with a tiled roof behind the car park: a boarded window, a broken gate, a low arch.
  [535877657,street({length:14.5,floors:[2.6,3.5],rows:[[],[]],more:{1:[[],[]],2:[[],[]],3:[[],[]],4:[[],[]],5:[[],[]]},
    look:{wall:'rubbleGrey',band:'limeWarm',wide:.15,frame:'timberWorn'},
    draw:({kit,side,y})=>{ const s=side(2); kit.material='limeWarm'; s.block(4.55,5.85,y+3.4,y+5.2,0,.04); s.block(7.05,9.25,y+2.6,y+5.65,0,.04); kit.material='timberWorn'; s.block(4.7,5.7,y+3.55,y+5.05,.04,.07); s.block(7.25,9.05,y,y+4.2,.04,.07); kit.material='dark'; s.block(7.25,9.05,y+4.2,y+5.5,.04,.06); poly(kit,s,[[2.6,y],[2.6,y+3.9],...bow(3.1,.5,y+3.9,.35,6).slice(1,-1),[3.6,y+3.9],[3.6,y]],0,.05); }})],
  // 450. A long hall on the Rua do Padre Estêvão Cabral side: a deep white fascia, bays of black-framed glass with green panels, a round window near the right end.
  [1554727054,front({length:16.2,floors:[2.7,4.55],rows:[[],[]],more:{1:[[],[]],2:[[],[]],3:[[],[]]},
    look:{wall:'limeOld',band:'limeAsh',wide:.06,frame:'dark'},
    draw:({kit,side,y,detail})=>{
      const s=side(2), bays:[number,number,number][]=[[.3,1.4,1],[1.55,5.8,3],[6.35,12.1,4],[12.75,18.6,4],[19.15,20.7,1],[24.1,25.7,1],[26.3,29.1,2]];
      kit.material='limeOld'; s.slab(0,s.l,y+5.75,y+7.3,-.3,.5); for(const u of [0,5.85,12.2,18.7,25.8,29.25]) s.block(u,u+.35,y-1,y+5.75,0,.2);
      for(const [a,b,n] of bays) { kit.material='dark'; s.block(a,b,y+.35,y+5.2,0,.05); for(let i=0;i<n;i++) { const p=a+(b-a)*i/n+.07, q=a+(b-a)*(i+1)/n-.07; kit.material='glass'; s.block(p,q,y+.42,y+2.6,.05,.08); s.block(p,q,y+4.15,y+5.12,.05,.08); kit.material='leaf'; s.block(p,q,y+2.68,y+4.08,.05,.09); } }
      kit.material='dark'; poly(kit,s,oval(22.3,y+4.45,.78,.74,16),0,.06); kit.material='glass'; poly(kit,s,oval(22.3,y+4.45,.68,.64,16),.06,.08); s.block(20.95,23.3,y+1.1,y+2.6,0,.05);
      if(detail<2) { kit.material='concrete'; for(let i=0;i<7;i++) s.slab(.3,1.9,y-1.6+i*.26,y-1.34+i*.26,0,2.1-i*.3); }
    }})],
  // 8486. The low end beside the hall: a panel of blue glass blocks, a green gate, a strip of light under a blank band.
  [43157337,front({length:22.6,floors:[3.2,2.95],rows:[[],[]],more:{1:[[],[]],2:[[],[]]},
    look:{wall:'limeOld',band:'limeAsh',wide:.06,frame:'dark',roof:gravel},
    draw:({kit,side,y,detail})=>{
      const s=side(1); kit.material='limeAsh'; for(const u of [0,2.05,4.95]) s.block(u,u+.32,y-.5,y+3.55,0,.1); s.block(0,s.l,y+3.4,y+3.7,0,.14); s.block(0,s.l,y+4.35,y+4.6,0,.16); s.slab(-.05,s.l+.05,y+6,y+6.35,-.3,.12);
      kit.material='dark'; s.block(.1,s.l-.1,y+3.85,y+4.25,0,.05); kit.material='cobalt'; s.block(.35,2,y+1.35,y+3.3,0,.05); kit.material='shutter'; s.block(2.45,4.85,y+.7,y+3.3,0,.06);
      if(!detail) { kit.material='limeAsh'; for(let u=.55;u<2;u+=.2) s.block(u-.008,u+.008,y+1.35,y+3.3,.05,.06); for(let t=1.55;t<3.3;t+=.2) s.block(.35,2,y+t-.008,y+t+.008,.05,.06); kit.material='dark'; for(const u of [3.25,4.05]) s.block(u-.01,u+.01,y+.7,y+3.3,.06,.07); }
    }})],
  // 8069. A store behind nº 10–14, six metres high by the laser. Not seen from the street: a door and a light on the yard, blind walls to the houses.
  [1813261775,front({length:4.5,floors:[3.1,2.9],rows:[[],[]],more:{1:[[boards(2.1,.45,2.1,'timberWorn')],[w(2.1,.4,.9,1.9,G21)]],2:[[],[]],3:[[],[]]},look:{wall:'limeOld',band:'limeTan',wide:.1,frame:'white',roof:gravel}})],
]);

export const figueiraFoz538Seeds=[...fronts.keys()];
/** Storeys where the snapshot has no laser and another count. The last two stand in the yards: by the laser they are 6 m high. */
const storeys:Record<number,number>={2144821220:2,1100820116:2,1813261775:2};
export const figueiraFoz538House=(h:House):House=>storeys[h.seed] && !h.front && !h.lidar ? {...h,floors:storeys[h.seed]}
  // 5767: a low flat garage let into the slope. Its floor lies on the yard side, by the laser the roof is 2.7 m over that and 1.5 m over the upper side.
  : h.seed===1435194605 && !h.front && !h.lidar ? {...h,floor:22.1,lidar:{eaves:24.8,ridge:24.8,compound:{slopes:[[0,0,24.8]],groups:[[0]]}}} : h;
/** Fronts that go up past the roof behind a parapet or a gable. */
const browed=new Set([522300692,281680844,25305116,730199233,433986680,985443434,1554727054,43157337]);
export const figueiraFoz538=(h:House,look:Look):Look=>{
  if(!fronts.has(h.seed)) return look;
  const own={...dress(h,look,fronts.get(h.seed)),seam:undefined,parapet:undefined,measuredStoreys:true};
  return browed.has(h.seed) ? {...own,roof:{...own.roof,over:.04}} : own;
};
