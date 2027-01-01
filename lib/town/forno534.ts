import type { CompoundRoof, House, P } from './city.ts';
import type { Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { d, roll, w } from './flores483.ts';
import { box, planes } from './manuel512.ts';
import { onFloor } from './sameFloor.ts';

// Travessa do Forno da Cal (Beco do Forno on the signs), 2026: four fronts on the lane and the roofs of the yards behind it.
// Fronts off the Street View of January 2022 and March 2023, each frame laid flat on its wall; roofs off the laser of 2024 and the orthophoto of 2025.
// See dossiers/today/travessa-do-forno-da-cal/534.md. Metres along a wall from its left end, heights over the floor of the storey.
type Wall = ReturnType<Parameters<NonNullable<Front['draw']>>[0]['side']>;
/** The gutter under the eaves and its pipe. */
const gutter=(f:Wall,top:number,pipe:number,foot:number)=>{ f.block(0,f.l,top-.16,top-.04,.1,.24); f.block(pipe,pipe+.09,foot,top-.1,.02,.11); };

const fronts=new Map<number,Front>([
  // 4533, nº 3. White, green joinery: two windows, a door under a round arch down on the falling street, small lights near the ground.
  [1134504641,{floors:[3.6],
    rows:{0:[[w(3.65,.42,1.25,2.6,{grid:[2,1]}),w(9.7,.42,1.25,2.55,{grid:[2,1]})]]},
    look:{wall:'white',band:'limeOld',wide:.17},
    draw:({kit,side,y,detail})=>{
      const f=side(0);
      // the sill of the door lies .67 m under the floor of the model: the street falls 1.5 m along the front
      kit.material='stone'; for(const u of [5.86,6.67]) f.block(u,u+.17,y-.67,y+1.62,0,.07);
      const n=detail ? 6 : 10; for(let i=0;i<n;i++) { const p=Math.PI*i/n,q=Math.PI*(i+1)/n,m=(p+q)/2,x=6.35-Math.cos(m)*.4,t=.4*Math.sin(m); f.block(x-.13,x+.13,y+1.55+t,y+1.75+t,0,.07); }
      f.block(5.8,6.9,y-.95,y-.67,0,.35);
      kit.material='ironGreen'; f.block(6.03,6.67,y-.67,y+1.6,0,.03); for(let i=0;i<4;i++) { const half=.32*Math.sqrt(1-((i+.5)/4)**2); f.block(6.35-half,6.35+half,y+1.6+i*.08,y+1.68+i*.08,0,.03); }
      for(const [u,half,y0,y1] of [[3.65,.36,-.95,-.27],[9.72,.12,-.65,-.35]] as const) {
        kit.material='stone'; f.block(u-half-.12,u+half+.12,y+y0-.1,y+y1+.12,0,.04);
        kit.material='ironGreen'; f.block(u-half,u+half,y+y0,y+y1,.04,.05); kit.material='glass'; f.panel(u-half+.05,u+half-.05,y+y0+.05,y+y1-.05,.06);
      }
      kit.material='ironGreen'; gutter(f,y+3.6,.1,y-1.6);
    }}],
  // 5325. White: two tall windows behind dark shutters, two low barred ones, a shuttered light in the gable over the terrace.
  [1665956474,{floors:[3.65],
    rows:{0:[[w(1,.4,.75,2.1,{colour:'ironGreen',grid:[2,1]}),w(2.7,.4,.75,2.1,{grid:[2,1]}),w(5.75,.42,.72,1.4,{grille:'bars'}),w(7.7,.42,.72,1.4,{grille:'bars'})]],1:[[]]},
    look:{wall:'white',band:'limeOld',wide:.14},
    draw:({kit,side,y})=>{
      const f=side(0), g=side(1);
      kit.material='timberDark'; for(const u of [1,2.7]) { f.block(u-.38,u-.02,y+.78,y+2.07,-.02,.03); f.block(u+.02,u+.38,y+.78,y+2.07,-.02,.03); }
      kit.material='stone'; g.block(2.5,3.3,y+3.3,y+4.2,0,.04); kit.material='timberDark'; g.block(2.6,3.2,y+3.4,y+4.1,.04,.06);
      kit.material='ironGreen'; gutter(f,y+3.6,f.l-.12,y+.2);
    }}],
  // 4937. Red with white frames: three windows over three barred lights of the cellar.
  [1317480394,{floors:[2.05,3.2],
    rows:{0:[[1.05,3.8,7.3].map(u=>w(u,.5,.55,1.25,{grille:'diamond'})),[roll(1.05,.55,.72,2.12,.6),roll(3.8,.55,.72,2.12,.6),w(7.3,.55,.72,2.12,{grid:[2,1]})]]},
    look:{wall:'brickRed',band:'white',wide:.16},
    draw:({kit,side,y})=>{ const f=side(0); kit.material='white'; f.block(0,f.l,y+4.62,y+4.88,0,.16); }}],
  // 4275. Old limewash over an ochre foot: a door of two leaves up three steps, a window, a small one beside the wing.
  [610217600,{floors:[4.2],
    rows:{0:[[w(1.65,.4,1.7,2.5,{frame:'timberDark',grid:[2,1]}),w(4.4,.38,1.5,2.8,{frame:'corten',grid:[2,3]}),d(7.9,.47,2.78,{y0:.62,colour:'corten'})]],5:[[]]},
    look:{wall:'limeOld',band:'slabHoney',wide:.15},
    draw:({kit,side,y})=>{
      const f=side(0);
      kit.material='slabHoney'; f.block(0,7.25,y-.4,y+1.1,0,.02); f.block(8.55,f.l,y-.4,y+1.1,0,.02);
      kit.material='stoneOld'; [.86,.58,.3].forEach((out,i)=>f.block(7.25,8.6,y-.4+(i ? .2*i+.4 : 0),y+.2*(i+1),0,out));
    }}],
]);

type Roof={ was:number; floors?:number; eaves:number; ridge:number; slopes:readonly (readonly [number,number,number])[]; groups:number[][]; finish?:CompoundRoof['finish'];
  caps?:(o:readonly P[])=>NonNullable<CompoundRoof['caps']> };
const flat=(was:number,top:number,finish:CompoundRoof['finish'],caps?:Roof['caps']):Roof=>({was,eaves:top,ridge:top,slopes:[[0,0,top]],groups:[[0]],finish,caps});
const stack=(o:readonly P[],u:number,v:number,top:number)=>({plane:[0,0,top] as [number,number,number],chimney:true,ring:box(o,u-.35,u+.35,v-.35,v+.35)});
// Planes over the plots, metres along the first wall and in from it: rise along, rise inwards, height at the first corner.
const roofs=new Map<number,Roof>([
  [1134504641,{was:90.52,floors:1,eaves:94.1,ridge:96.8,slopes:[[0,.5,93.95],[.45,0,93.9],[-.43,0,99.5]],groups:[[0,1,2]],caps:o=>[stack(o,4.5,1,96.4)]}],
  [1665956474,{was:90.93,floors:1,eaves:94.5,ridge:95.8,slopes:[[0,.42,94.5],[0,-.42,97.1]],groups:[[0,1]]}],
  [46489622,flat(88.24,89.8,'gravel')],
  [1387900229,flat(89.66,91.4,'white')],
  [281776267,flat(88.7,93.2,'tile')],
  [123304367,flat(89.48,96.4,'tile',o=>[{plane:[0,0,97],finish:'white',ring:box(o,2,3.1,4.3,5.3)}])],
  [1317480394,{was:92.3,floors:2,eaves:97.4,ridge:99.2,slopes:[[0,.75,97.2],[0,-.38,100.2],[.6,0,98.2],[-.5,0,102.65]],groups:[[0,1,2,3]]}],
  [610217600,{was:92.83,floors:1,eaves:97,ridge:98.4,slopes:[[0,.36,97],[0,-.33,99.8]],groups:[[0,1]],caps:o=>[stack(o,-1.6,.9,98.7)]}],
  [8879778,{was:88.91,eaves:94,ridge:98.3,slopes:[[0,.5,97.1],[0,-.55,99.6],[-.3,0,100.1],[-20,0,336.6],[0,0,94]],groups:[[0,1,2,3],[4]]}],
  [1298596178,{was:100.06,eaves:103.8,ridge:104.8,slopes:[[0,.3,103.75],[0,-.3,105.9]],groups:[[0,1]],finish:'gravel'}],
  [1714996233,{was:100.33,eaves:102.7,ridge:103.1,slopes:[[0,.15,102.6],[0,-.1,103.5]],groups:[[0,1]],finish:'red'}],
  [1624389936,{was:99.63,eaves:103.7,ridge:106.6,slopes:[[.25,0,106.95],[-.6,0,105.8],[0,-20,162],[0,0,105.35],[0,-20,149.3],[-20,0,205.3],[0,.35,103.6],[0,-.36,106.75]],groups:[[0,1,2],[3,4,5],[6,7]]}],
]);

export const forno534House=(h:House):House=>{
  const o=h.outline, r=roofs.get(h.seed);
  if (!o || h.front || !r || !onFloor(h,r.was)) return h;
  return {...h,...(r.floors ? {floors:r.floors} : {}),lidar:{eaves:r.eaves,ridge:r.ridge,compound:{slopes:planes(o,r.slopes),groups:r.groups,finish:r.finish,caps:r.caps?.(o)}}};
};
export const forno534Seeds=[...fronts.keys()];
export const forno534Roofs=[...roofs.keys()];
export const forno534=(h:House,look:Look):Look=>{
  if (fronts.has(h.seed)) return dress(h,look,fronts.get(h.seed));
  // The roof of 7301 stands against one guessed yard window of 6385.
  return h.seed===123304367 ? {...look,holes:(s,i,l)=>look.holes(s,i,l).filter(q=>!(s.edge===0 && i===1 && q.u<-2))} : look;
};
/** 6829: the outline lies over a garden path beside a pool. The laser of 2024 has no roof there, the orthophoto of 2025 shows paving. */
export const isForno534Open=(h:House,year:number)=>year===2026 && h.seed===1689634586;
