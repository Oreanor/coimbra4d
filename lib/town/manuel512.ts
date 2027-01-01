import { Vector3 } from 'three';
import type { CompoundRoof, House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { strip } from '../../src/world3d/landmarks/parts.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { curved, dress, moved, type Front } from './castro479.ts';
import { boards, d, roll, w } from './flores483.ts';
import { onFloor } from './sameFloor.ts';

// Rua Doutor Manuel Rodrigues, 2026: the houses to the street and the low ones in the yards behind them.
// Fronts off the Street View of June and September 2026, each frame laid flat on its wall; roofs off the laser of 2024.
// See dossiers/today/rua-doutor-manuel-rodrigues, ticket 512. Metres along a wall from its left end, heights over the floor of the storey.
type Wall = ReturnType<Parameters<NonNullable<Front['draw']>>[0]['side']>;
const glass=(u:number,half:number,y0:number,y1:number,more:Partial<Hole>={}):Hole=>w(u,half,y0,y1,{pane:'plain',...more});
const door=(u:number,half:number,y1:number,more:Partial<Hole>={}):Hole=>d(u,half,y1,{glazed:true,colour:'white',...more});

/** Rail of upright bars, from u0 to u1, standing `out` before the wall, with its two returns. */
export const bars=(kit:MeshKit,f:Wall,u0:number,u1:number,y0:number,y1:number,out:number,step:number,detail:number)=>{
  f.block(u0,u1,y1-.05,y1,out-.05,out); f.block(u0,u1,y0,y0+.04,out-.045,out-.005);
  for(const u of [u0,u1-.04]) f.block(u,u+.04,y1-.05,y1,0,out);
  if(detail) return;
  for(let u=u0;u<=u1;u+=step) f.block(u-.012,u+.012,y0,y1,out-.04,out-.015);
};
/** A concrete balcony of the 1940s: slab on three brackets, a low solid wall, two iron rails over it. */
const concrete=(kit:MeshKit,f:Wall,u0:number,u1:number,y:number,out:number,wall:string,detail:number)=>{
  kit.material=wall; f.block(u0,u1,y-.12,y+.08,0,out); f.block(u0,u1,y+.08,y+.5,out-.1,out);
  for(const u of [u0,u1-.1]) f.block(u,u+.1,y+.08,y+.5,0,out);
  if(!detail) for(const t of [.2,.5,.8]) f.block(u0+(u1-u0)*t-.12,u0+(u1-u0)*t+.12,y-.4,y-.12,0,out*.7);
  kit.material='doorGreen'; for(const at of [.7,.92]) { f.block(u0,u1,y+at,y+at+.04,out-.07,out-.03); for(const u of [u0,u1-.04]) f.block(u,u+.04,y+at,y+at+.04,0,out-.03); }
  if(!detail) for(const t of [0,.25,.5,.75,1]) { const u=u0+.02+(u1-u0-.04)*t; f.block(u-.02,u+.02,y+.5,y+.96,out-.07,out-.03); }
};
/** A panel of patterned tiles between two windows. */
const tiled=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,y1:number)=>{
  kit.material='red'; f.block(u-half,u+half,y0,y1,0,.02); kit.material='limeAsh'; f.block(u-half+.06,u+half-.06,y0+.06,y1-.06,0,.035);
};
/** Channelled stone up to the sills of the ground floor, broken at the doors. */
const stone=(kit:MeshKit,f:Wall,runs:readonly (readonly [number,number])[],y:number,top:number)=>{
  for(const [a,b] of runs) { kit.material='limeCream'; f.block(a,b,y,y+top-.5,0,.08); f.block(a,b,y+top-.12,y+top,0,.14); kit.material='limeGrey'; f.block(a,b,y+top-.5,y+top-.12,0,.05); }
};
/** Iron scrolls in a frame, given as a lozenge and a cross. */
const grille=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,y1:number,detail:number)=>{
  kit.material='iron'; for(const v of [y0,y1-.04]) f.block(u-half,u+half,v,v+.04,.02,.06); for(const x of [u-half,u-.02,u+half-.04]) f.block(x,x+.04,y0,y1,.02,.06);
  if(detail) return;
  const [nx,nz]=f.n, n=new Vector3(nx,0,nz), p=(x:number,v:number)=>{ const [a,b]=f.point(x,.04); return new Vector3(a,v,b); }, m=(y0+y1)/2;
  for(const s of [-1,1]) for(const [a,b] of [[[0,m],[.5,y1]],[[.5,y1],[1,m]],[[1,m],[.5,y0]],[[.5,y0],[0,m]]]) kit.beam(p(u+s*half*a[0],a[1]),p(u+s*half*b[0],b[1]),.025,.03,n);
};

const twin=(u:number,off:number,half:number,y0:number,y1:number,more:Partial<Hole>={}):Hole[]=>[w(u-off,half,y0,y1,more),w(u+off,half,y0,y1,more)];
const pinkAxes=[1.7,4.6,7.52,10.44,13.36,16.28,19.2];
const greenAxes=[3,6.3,9.6,13.7,17.8,21.1,24.4];

const fronts=new Map<number,Front>([
  // 2998. Grey, 1947: tile panels between the windows, two concrete balconies over a shop, a rail before the last pair.
  [1337100610,{floors:[4.5,3.6,3.2],
    rows:{0:[[door(.95,.42,3.2),glass(2.9,.5,1.8,3.2,{pane:'casement'}),glass(5.75,1.3,.1,3.25,{grid:[2,1]}),w(8.5,.48,1.8,3.2),door(10.85,.7,3.2,{colour:'dark'})],
      [w(.95,.36,.75,2.05),w(2.9,.5,.75,2.05),door(5.75,.92,2.4),w(8.5,.48,.75,2.05),door(10.4,.29,2.1),door(11.35,.29,2.1)],
      [w(.95,.36,.5,1.95),w(2.9,.5,.5,1.95),roll(5.75,.92,.05,2.05,.9),roll(8.5,.48,.5,1.95,.85),w(10.4,.29,.55,1.5),w(11.35,.29,.55,1.5)]]},
    look:{wall:'limeDark',band:'limeSmoke',wide:.05},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0);
      stone(kit,f,[[1.5,4.35],[7.15,10]],y,1.75);
      for(const at of [levels[1],levels[2]]) concrete(kit,f,4.3,7.45,at,.85,'limeDark',detail);
      for(const [u,h] of [[2.9,.5],[8.5,.48]] as const) { tiled(kit,f,u,h,levels[1]-.1,levels[1]+.4); tiled(kit,f,u,h,levels[1]+2.35,levels[2]+.12);
        kit.material='limeDark'; for(const at of [levels[1]-.28,levels[1]+.58,levels[2]+.3]) f.block(u-h-.15,u+h+.15,at,at+.12,0,.18); }
      kit.material='doorGreen'; bars(kit,f,10,11.75,levels[1]+.05,levels[1]+.95,.12,.12,detail);
      kit.material='limeDark';
      for(const u of [0,3.8,7.5,9.4,11.85]) f.block(u,Math.min(f.l,u+.24),y+1.75,y+11.3,0,.1);
      f.block(0,f.l,y+11.05,y+11.3,0,.4); f.slab(3.9,7.7,y+11.25,y+12,-.25,.3);
      kit.material='timber'; f.block(4.4,7.1,y+2.55,y+3.35,0,.1); f.block(10.1,11.6,y+2.55,y+3.3,0,.08);
    }}],
  // 2759, the rounded corner of Rua Mário Pais. Grey, four storeys: bowed balconies round the corner, tile panels, a balcony at each end.
  [1602403926,{floors:[4.4,3.4,3.5,3.74],
    rows:{
      6:[[glass(1.85,1,.9,3.3)],...[2.45,2.4,2.35].map(y1=>[door(1.85,.95,y1)])],
      0:[[glass(.95,.6,.9,3.3),door(3.55,.55,3.3,{colour:'dark'}),glass(6.6,.7,.1,3.2),door(8.6,.35,3.1,{colour:'dark'})],
        ...[0,1,2].map(()=>[w(.95,.62,.85,2.3),w(3.55,.48,.85,2.3),door(6.2,.75,2.4),w(8.6,.32,.85,2.3)])],
      5:[[w(.8,.35,1.95,3.4),w(3,.6,1.95,3.4),door(5.75,.55,3.2,{colour:'timberDark'}),glass(8.7,.6,.9,3.3)],
        ...[0,1,2].map(()=>[w(.8,.33,.85,2.3),door(3,.8,2.4),w(5.7,.42,.85,2.3),w(8.7,.5,.85,2.3)])],
    },
    look:{wall:'limeDark',band:'limeSmoke',wide:.05},
    draw:({kit,side,round,y,levels,detail})=>{
      const f=side(0), g=side(5), c=side(6), behind:P=[-600,-478];
      const all=round([5,0],[0,99]), ring=(path:P[],y0:number,y1:number,out:number,from=0)=>strip(kit,curved(moved(path,from,behind)),curved(moved(path,out,behind)),y0,y1);
      kit.material='limeDark';
      ring(all,levels[3]+3.35,levels[3]+3.72,.55); ring(all,levels[1]-.5,levels[1]-.35,.08);
      levels.slice(1).forEach((at,i)=>{
        const path=i ? round([5,9.2],[0,.35]) : round([5,8],[0,2.3]);
        kit.material='limeDark'; ring(path,at-.15,at+.08,1); ring(path,at+.08,at+.5,1,.9);
        kit.material='doorGreen'; for(const v of [.7,.92]) ring(path,at+v,at+v+.04,.97,.93);
        if(!detail) { kit.material='limeDark'; for(const u of [.7,3]) c.block(u-.14,u+.14,at-.5,at-.15,0,.75); }
        concrete(kit,f,4.9,8.1,at,.9,'limeDark',detail); concrete(kit,g,1.8,4.4,at,.9,'limeDark',detail);
        for(const [s,u,h] of [[f,.95,.55],[f,3.55,.42],[g,8.7,.42]] as const) if(i) tiled(kit,s,u,h,at-.75,at+.55);
        kit.material='limeDark'; for(const [s,u,h] of [[f,.95,.62],[f,3.55,.48],[g,.8,.33],[g,8.7,.5]] as const) s.block(u-h-.12,u+h+.12,at+.68,at+.8,0,.2);
      });
      // The corner rises over the cornice, with a carved panel in it.
      kit.material='limeDark'; const crown=round([5,9.4],[0,.7]);
      ring(crown,levels[3]+3.7,levels[3]+4.75,.12,-.25); ring(crown,levels[3]+4.75,levels[3]+4.95,.3,-.25);
      kit.material='limeSmoke'; c.block(.95,2.75,levels[3]+2.75,levels[3]+3.3,0,.08);
      kit.material='limeDark'; for(const [s,us] of [[f,[2.1,4.45,9.35]],[g,[1.35,6.6,7.3]]] as const) for(const u of us) s.block(u,u+.22,y+3.9,levels[3]+3.4,0,.12);
      stone(kit,f,[[1.65,2.9],[4.2,5.8],[7.4,8.2]],y,1.85); stone(kit,g,[[0,5.1],[6.4,8]],y,1.85); stone(kit,c,[[.1,.75],[2.95,3.6]],y,1.85);
    }}],
  // 2831. Grey-blue, three axes: planted sills on brackets under tile hoods, a stone balcony in the middle.
  [1924184964,{floors:[3.6,3.7,3.95],
    rows:{0:[[door(1.55,.5,2.55,{colour:'timberDark'}),glass(5.02,2.38,.55,2.5,{grid:[3,1]}),boards(8.85,.5,2.75,'timberDark')],
      [w(2.1,.46,1.15,2.75),door(4.95,.48,2.75),w(7.8,.46,1.15,2.75)],[w(2.1,.46,1,2.45),w(4.95,.46,1,2.45),w(7.8,.46,1,2.45)]]},
    look:{wall:'blue',band:'limeCream',wide:.17},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0);
      kit.material='limeCream';
      f.block(0,.45,y,y+11,0,.08); f.block(9.65,f.l,y,y+11,0,.08); f.block(0,.9,y,y+1.2,0,.1); f.block(9.55,f.l,y,y+1.1,0,.11);
      f.block(0,f.l,y+10.75,y+11,0,.18); f.block(0,f.l,y+11,y+11.25,0,.35);
      const box=(u:number,half:number,at:number)=>{ f.block(u-half,u+half,at,at+.12,0,.38); f.block(u-half,u+half,at+.12,at+.42,.3,.38); for(const s of [-1,1]) { f.block(u+s*(half-.04)-.04,u+s*(half-.04)+.04,at+.12,at+.42,0,.38); f.block(u+s*half*.7-.08,u+s*half*.7+.08,at-.25,at,0,.25); } };
      box(2.1,.78,levels[1]+.62); box(7.8,.78,levels[1]+.62); box(4.95,.78,levels[2]+.5);
      f.block(3.75,6.35,levels[1]-.12,levels[1]+.06,0,.8); f.block(3.7,6.4,levels[1]+.92,levels[1]+1.05,0,.84);
      for(const u of [3.78,6.2]) f.block(u,u+.12,levels[1]+.06,levels[1]+.92,.66,.8);
      for(const u of [4.2,5.9]) { f.block(u-.13,u+.13,levels[1]-.36,levels[1]-.12,0,.6); f.block(u-.13,u+.13,levels[1]-.6,levels[1]-.36,0,.3); }
      if(detail) f.block(3.78,6.32,levels[1]+.06,levels[1]+.92,.7,.78);
      else { for(let u=4.05;u<6.2;u+=.27) f.block(u-.07,u+.07,levels[1]+.06,levels[1]+.92,.68,.78); for(const u of [3.78,6.22]) for(const at of [.15,.4]) f.block(u,u+.1,levels[1]+.06,levels[1]+.92,at,at+.13); }
      for(const u of [2.1,4.95,7.8]) { kit.material='limeCream'; f.block(u-.68,u+.68,levels[1]+3.18,levels[1]+3.3,0,.24); kit.material='tile'; f.block(u-.75,u+.75,levels[1]+3.3,levels[1]+3.42,0,.34); }
      // The dark granite frame of the shop.
      kit.material='dark'; f.block(.9,1.05,y,y+3.1,0,.1); f.block(7.6,7.85,y,y+3.1,0,.1); f.block(.9,7.85,y+2.95,y+3.1,0,.1);
      kit.material='limeCream'; f.block(1.05,7.6,y+2.55,y+2.95,0,.06);
    }}],
  // 2900. Tiled piers, rose loggias behind three long balconies with white bars, a dark shop below.
  [1348021616,{floors:[3.55,3.1,3.1,3.1],
    rows:{0:[[glass(1.95,.95,.35,2.5),door(4.7,.8,2.5,{colour:'dark'}),glass(7.55,1.45,.35,2.5),door(10.2,.75,2.5,{colour:'dark'})],
      ...[.6,.95,.95].map(drop=>[roll(1.85,.9,1.05,2.2,drop,{rollerFinish:'limeTan'}),{u:7.55,half:3.25,y0:.04,y1:2.85,pane:'loggia',own:true,colour:'rose'} as Hole])]},
    look:{wall:'limeAsh',low:'dark',band:'limeSmoke',wide:.03},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0);
      levels.slice(1).forEach((at,i)=>{
        kit.material='lawn'; f.block(0,f.l,at-.2,at+.4,0,.03); f.block(3.8,11.35,at-.25,at,0,1.02); f.block(3.8,11.35,at,at+.3,.94,1.02);
        for(const u of [3.8,11.27]) f.block(u,u+.08,at,at+.3,0,1.02);
        kit.material=i===2 ? 'rust' : 'ironWhite'; bars(kit,f,3.8,11.35,at+.05,at+1.05,1.08,.17,detail);
        if(!detail) for(const [a,b] of [[4.9,6.6],[7.5,9.3]]) { kit.material='ironWhite'; f.block(a,b,at+2.05,at+2.2,-1.14,-1.05);
          for(const u of [a,(a+b)/2-.04,b-.08]) f.block(u,u+.08,at+.05,at+2.1,-1.14,-1.05); kit.material='glass'; f.panel(a,b,at+.05,at+2.05,-1.09); }
      });
      kit.material='limeSmoke'; f.block(0,f.l,y+12.55,y+12.85,0,.35); f.slab(3.9,11.2,y+12.65,y+12.95,-.3,1.1);
      kit.material='dark'; f.block(.15,11.4,y+2.65,y+3.3,0,.08);
    }}],
  // 1492. Rose and flat, 2003: seven groups of four small square lights on two storeys over shops.
  [1188218676,{floors:[4.05,3.9,3.46],
    rows:{0:[[door(1.75,.7,3.4),glass(4.1,1.05,.1,2.65),glass(6.9,1.1,.1,2.65),glass(9.65,1.05,.1,2.65),glass(12.55,1.25,.1,2.65),glass(15.65,1.25,.1,2.65),glass(18.65,1.3,.1,2.65)],
      ...[1.2,.78].map(y0=>pinkAxes.flatMap(u=>twin(u,.5,.3,y0,y0+1.72,{pane:'plain'})))]},
    look:{wall:'rose',low:'limeCream',band:'white',wide:.05},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0);
      kit.material='rose';
      for(const [at,y0] of [[levels[1],1.2],[levels[2],.78]] as const) for(const u of pinkAxes) for(const s of [-.5,.5]) {
        kit.material='rose'; f.block(u+s-.36,u+s+.36,at+y0+.72,at+y0+1,-.2,.02);
        if(!detail) { kit.material='white'; for(const v of [y0+.67,y0+1]) f.block(u+s-.34,u+s+.34,at+v,at+v+.05,-.1,.03); f.block(u+s-.4,u+s+.4,at+y0-.09,at+y0-.04,0,.07); }
      }
      kit.material='rose'; for(let i=0;i<3;i++) f.block(.4,f.l,y+3.82+i*.13,y+3.9+i*.13,0,.1+.04*i);
      f.slab(0,f.l,y+11.35,y+11.65,-.25,.06); kit.material='white'; f.slab(0,f.l,y+11.65,y+11.78,-.3,.16); f.slab(0,f.l,y+11.78,y+11.92,-.3,.24);
      f.block(0,.4,y,y+11.5,0,.08);
      // Dark cladding round the two shops at the right end.
      kit.material='dark'; f.block(11,20.4,y+2.7,y+3.6,0,.08); for(const [a,b] of [[11,11.25],[13.85,14.35],[16.95,17.3],[20,20.4]]) f.block(a,b,y,y+2.7,0,.08);
    }}],
  // 3259. Two storeys, cream: three stone-framed axes with a small balcony, a low bay with one wide light at the right.
  [1966393077,{floors:[3.3,3.39],
    rows:{0:[[boards(1.75,.6,2.6,'timberDark'),glass(3.92,1.2,.75,2.65),door(6.05,.5,2.6,{colour:'dark'}),glass(8.5,.75,.7,2.6)],
      [w(1.72,.42,.95,2.5,{grid:[2,3]}),door(3.88,.42,2.5),w(5.97,.42,.95,2.5,{grid:[2,3]}),glass(8.48,.76,.8,2.05,{grid:[4,3]})]]},
    look:{wall:'plaster',low:'wall',band:'limeSand',wide:.16},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0);
      kit.material='limeSand'; f.block(0,f.l,y+3.1,y+3.28,0,.2);
      for(const u of [1.72,3.88,5.97]) f.block(u-.72,u+.72,levels[1]+2.68,levels[1]+2.78,0,.1);
      for(const u of [1.72,5.97]) f.block(u-.72,u+.72,levels[1]+.7,levels[1]+.8,0,.12);
      f.block(0,7.6,y+6.45,y+6.66,0,.22); f.block(7.6,f.l,y+5.75,y+5.9,0,.12);
      kit.material='dark'; for(const [a,b] of [[2.45,5.5],[6.6,7.7],[9.3,9.45]]) f.block(a,b,y,y+.65,0,.06);
      kit.material='limeSmoke'; f.block(3,4.76,levels[1]-.04,levels[1]+.04,0,.42);
      kit.material='iron'; bars(kit,f,3,4.76,levels[1]+.05,levels[1]+.95,.4,.13,detail);
    }}],
  // 3956, the corner of Rua Dr. Rosa Falcão. White, a dormer flush with each front, two iron balconies.
  [1242698800,{floors:[4.5,4.3],
    rows:{
      0:[[glass(2.65,.55,2.55,3.45),door(5.6,.55,3.3,{colour:'dark'}),boards(9.05,.55,3.3,'white')],
        [...twin(2.2,.55,.38,1,2.55,{grid:[2,4]}),door(5.6,.4,2.55),...twin(8.42,.53,.38,1,2.55,{grid:[2,4]})]],
      3:[[glass(3.1,.45,.1,3.5),glass(5.55,.45,.1,3.5),glass(8,.45,.1,3.5)],[w(3.1,.43,.95,2.45,{grid:[2,4]}),door(5.55,.42,2.45),w(8,.43,.95,2.45,{grid:[2,4]})]],
    },
    look:{wall:'limeAsh',band:'white',wide:.13},
    draw:({kit,side,round,y,levels,detail})=>{
      const f=side(0), g=side(3), behind:P=[-566,-505], line=round([3,1.1],[0,99]);
      const ring=(y0:number,y1:number,out:number)=>strip(kit,moved(line,0,behind),moved(line,out,behind),y+y0,y+y1);
      kit.material='green'; for(const [a,b] of [[.1,1.9],[3.4,4.9],[6.3,8.4],[9.7,10.4]]) f.block(a,b,y,y+1.1,0,.03);
      for(const [a,b] of [[1.2,2.55],[3.65,5],[6.1,7.45],[8.55,9.7]]) g.block(a,b,y,y+1.1,0,.03);
      kit.material='white'; ring(4,4.12,.08); ring(4.42,4.56,.12); ring(7.55,7.65,.08);
      // The cornice stops at the two dormers.
      for(const [s,a,b] of [[f,0,4.35],[f,6.9,f.l],[g,1.1,4.45],[g,6.35,g.l]] as const) { s.block(a,b,y+8.1,y+8.45,0,.25); s.block(a,b,y+8.45,y+8.75,0,.5); }
      for(const u of [2.2,8.42]) { f.block(u-1.15,u+1.15,levels[1]+.75,levels[1]+.87,0,.14); f.block(u-1.05,u+1.05,levels[1]+2.68,levels[1]+2.78,0,.1); }
      for(const u of [3.1,8]) g.block(u-.75,u+.75,levels[1]+.7,levels[1]+.82,0,.14);
      for(const [s,u,half] of [[f,5.6,1.3],[g,5.55,1.05]] as const) {
        kit.material='white'; s.block(u-half,u+half,levels[1]-.12,levels[1]+.05,0,.75);
        for(const k of [-.7,.7]) s.block(u+k*half-.1,u+k*half+.1,levels[1]-.4,levels[1]-.12,0,.45);
        kit.material='iron'; bars(kit,s,u-half,u+half,levels[1]+.05,levels[1]+1,.73,.11,detail);
      }
      for(const [s,us,half] of [[f,[5.1,6.1],.36],[g,[5.45],.42]] as const) for(const u of us) {
        kit.material='white'; s.block(u-half-.08,u+half+.08,y+8.6,y+10.3,0,.05);
        kit.material='glass'; s.panel(u-half,u+half,y+8.7,y+10.2,.055);
        if(detail) continue;
        kit.material='white'; s.block(u-.03,u+.03,y+8.7,y+10.2,.055,.08); for(const v of [9.2,9.7]) s.block(u-half,u+half,y+v,y+v+.04,.055,.075);
        kit.material='iron'; bars(kit,s,u-half-.05,u+half+.05,y+8.65,y+9.15,.14,.1,detail);
      }
    }}],
  // 686. Pale green, 1942: a long front of seven axes between ribbed piers with a pediment in the middle, a plainer side street.
  [1242027966,{floors:[4.45,4.2,4.15,2.27],
    rows:{
      0:[[glass(2.8,1.15,.1,3.65),glass(6.25,1.2,.1,3.65),glass(9.65,1.2,.1,3.65),boards(13.7,.88,3.55,'timberDark'),glass(17.75,1.2,.1,3.65),glass(21.15,1.2,.1,3.65),glass(24.6,1.15,.1,3.65)],
        greenAxes.map(u=>w(u,.5,.95,3.3,{grid:[2,4]})),greenAxes.map(u=>w(u,.5,.9,3.1,{grid:[2,4]})),[]],
      1:[[...twin(3.18,.93,.45,1.95,3.35),door(6.35,.42,3.5,{colour:'dark'}),...twin(9.58,.93,.45,1.95,3.35)],
        ...[1.35,1.4].map(y0=>[...twin(3.18,.93,.45,y0,y0+1.9,{grid:[2,4]}),door(6.35,.45,3.1),...twin(9.58,.93,.45,y0,y0+1.9,{grid:[2,4]})]),[]],
    },
    look:{wall:'limeGreen',band:'limeSand',wide:.08},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), g=side(1), mid=13.7;
      kit.material='limeGreen';
      f.block(0,f.l,y+4.05,y+4.4,0,.2); f.block(0,f.l,y+12.8,y+13.05,0,.25); f.block(0,f.l,y+14.35,y+14.7,0,.3); f.block(0,f.l,y+14.7,y+15.1,0,.55);
      // Piers in three steps, the two beside the door broader and higher.
      for(const u of [.75,4.65,7.95,19.45,22.75,26.65]) { f.block(u-.42,u+.42,y+4.4,y+14.35,0,.12); if(!detail) for(const k of [-.24,0,.24]) f.block(u+k-.07,u+k+.07,y+4.4,y+12.8,.12,.22); f.block(u-.45,u+.45,y+12.7,y+14.4,.12,.35); }
      for(const u of [11.7,15.7]) { f.block(u-.75,u+.75,y,y+14.4,0,.2); if(!detail) for(const k of [-.5,-.17,.17,.5]) f.block(u+k-.09,u+k+.09,y+.6,y+13,.2,.32); f.block(u-.6,u+.6,y+12.9,y+15.8,0,.42); }
      // The wavy parapet and the pediment.
      const n=detail ? 4 : 10, gable=(a:number,b:number,y0:number,y1:number,rise:number)=>{ for(let i=0;i<n;i++) { const t0=a+(b-a)*i/n, t1=a+(b-a)*(i+1)/n, s=1-Math.abs((i+.5)/n*2-1); f.slab(t0,t1,y0,y1+rise*s,-.35,.1); } };
      for(const u of [2.7,6.3,9.55,17.85,21.1,24.7]) gable(u-1.6,u+1.6,y+15.05,y+15.45,.5);
      gable(11.1,16.3,y+15.05,y+16.5,1);
      for(const u of [4.65,7.95,19.45,22.75]) f.slab(u-.35,u+.35,y+15.05,y+15.85,-.35,.2);
      kit.material='limeSand';
      // Chevrons over the middle window, and a plain shield above them.
      const [nx,nz]=f.n, out=new Vector3(nx,0,nz), p=(u:number,v:number)=>{ const [a,b]=f.point(u,.08); return new Vector3(a,y+v,b); };
      if(!detail) for(const v of [12.6,13,13.4]) for(const s of [-1,1]) kit.beam(p(mid+s*1.05,v+.55),p(mid,v),.14,.12,out);
      f.block(mid-.38,mid+.38,y+14.95,y+16.05,.1,.22); f.block(mid-.24,mid+.24,y+14.7,y+14.95,.1,.22);
      for(const u of greenAxes) { for(const [at,h] of [[levels[1],3.42],[levels[2],3.22]] as const) { f.block(u-.75,u+.75,at+h,at+h+.32,0,.05); if(!detail) for(const s of [-1,1]) f.block(u+s*.66-.1,u+s*.66+.1,at+.85,at+h,0,.05); grille(kit,f,u,.75,at+.18,at+.8,detail); kit.material='limeSand'; }
        if(u!==mid) { grille(kit,f,u,.85,y+13.15,y+13.75,detail); kit.material='limeSand'; } }
      // Fluted piers of the shops.
      for(const [a,b] of [[.6,1.6],[3.98,5.02],[7.48,8.42],[18.98,19.92],[22.38,23.42],[25.8,26.8]]) { f.block(a,b,y,y+3.9,0,.08); if(!detail) for(let u=a+.12;u<b;u+=.22) f.block(u-.05,u+.05,y+.6,y+3.8,.08,.14); }
      kit.material='limeGreen';
      for(const at of [3.95,8.2,12.8]) g.block(.9,g.l,y+at,y+at+.12,0,.08);
      g.block(0,g.l,y+14.35,y+14.7,0,.25); g.block(0,g.l,y+14.7,y+15.1,0,.4); g.slab(0,g.l,y+15.05,y+15.4,-.3,.1);
      g.block(0,.9,y,y+14.35,0,.14); g.block(11.55,g.l,y,y+14.35,0,.1);
      for(const u of [3.18,9.58]) for(const [at,h,s0] of [[y,3.35,1.95],[levels[1],3.25,1.35],[levels[2],3.3,1.4]] as const) {
        kit.material='limeGreen'; g.block(u-1.7,u+1.7,at+h+.1,at+h+.25,0,.14); g.block(u-1.7,u+1.7,at+s0-.35,at+s0-.08,0,.28);
        kit.material='limeSand'; g.block(u-.42,u+.42,at+s0,at+h+.1,0,.08);
      }
      for(const at of [levels[1],levels[2]]) { kit.material='limeGreen'; g.block(5.1,7.6,at-.05,at+.15,0,.8); g.block(5.5,7.2,at-.3,at-.05,0,.5); g.block(5.1,7.6,at+.15,at+.3,.68,.8); g.block(5.05,7.65,at+.85,at+1,.62,.86);
        for(const [a,b] of [[5.1,5.45],[7.25,7.6]]) g.block(a,b,at+.3,at+.85,.68,.8); for(const a of [5.1,7.48]) g.block(a,a+.12,at+.15,at+.95,0,.8);
        kit.material='iron'; g.block(5.45,7.25,at+.42,at+.46,.72,.76); g.block(5.45,7.25,at+.68,at+.72,.72,.76); }
      for(const u of [2.25,4.1,6.35,8.65,10.5]) grille(kit,g,u,.5,y+13.15,y+13.75,detail);
    }}],
]);

/** Planes counted across the first wall of a plot and into its depth: [rise per metre across, rise per metre inwards, height at the first corner]. */
export const planes=(o:readonly P[],list:readonly (readonly [number,number,number])[]):[number,number,number][]=>{
  const l=Math.hypot(o[1][0]-o[0][0],o[1][1]-o[0][1]), u:P=[(o[1][0]-o[0][0])/l,(o[1][1]-o[0][1])/l], m=[0,1].map(k=>o.reduce((s,p)=>s+p[k],0)/o.length);
  let n:P=[u[1],-u[0]]; if((m[0]-o[0][0])*n[0]+(m[1]-o[0][1])*n[1]<0) n=[-n[0],-n[1]];
  return list.map(([a,b,h])=>[a*u[0]+b*n[0],a*u[1]+b*n[1],h]);
};
export const box=(o:readonly P[],u0:number,u1:number,v0:number,v1:number):P[]=>{
  const [a,b]=planes(o,[[1,0,0],[0,1,0]]), at=(u:number,v:number):P=>[o[0][0]+a[0]*u+b[0]*v,o[0][1]+a[1]*u+b[1]*v];
  return [at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)];
};
type Roof = { floor:number; floors?:number; eaves:number; ridge:number; slopes:readonly (readonly [number,number,number])[]; groups:number[][]; finish?:CompoundRoof['finish'];
  caps?:(o:readonly P[])=>NonNullable<CompoundRoof['caps']> };
// Off the laser of 2024, by the seed of the plot.
const roofs=new Map<number,Roof>([
  [1337100610,{floor:20.86,eaves:32.16,ridge:34.7,slopes:[[0,.49,32.1],[0,-.5,37.2]],groups:[[0,1]]}],
  [1602403926,{floor:20.86,eaves:35.9,ridge:38.3,slopes:[[0,.48,35.8],[.47,0,37.5],[-.4,0,40.2],[0,-.55,42.3],[0,0,38.3]],groups:[[0,1,2,3,4]]}],
  [1924184964,{floor:20.93,eaves:32.18,ridge:34.9,slopes:[[0,.5,32.1],[.5,0,32.3],[-.5,0,37],[0,-.5,37.6],[.2,0,31.2]],groups:[[0,1,2,3],[0,2,4]]}],
  [1348021616,{floor:20.91,eaves:33.76,ridge:36.2,slopes:[[0,.38,33.72],[0,-.5,39.45],[0,-.25,37.4]],groups:[[0,1],[0,2]]}],
  [1188218676,{floor:20.89,eaves:32.3,ridge:35.2,slopes:[[0,0,32.3]],groups:[[0]],finish:'gravel',caps:o=>[{plane:[0,0,35.2],finish:'white',ring:box(o,.3,3.5,4,11.9)}]}],
  [1966393077,{floor:21.01,eaves:27.7,ridge:30.3,slopes:[[0,.6,27.7],[0,-.55,32.6],[-.7,0,33.6],[0,0,27],[0,0,28.3],[-1.2,0,35.2]],groups:[[0,1,2],[0,3],[0,4,5]]}],
  [1242698800,{floor:20.93,eaves:29.73,ridge:32.35,slopes:[[0,.52,29.65],[.52,0,29.65],[0,-.55,34.9],[0,0,32.2],[8,0,-5.55],[-8,0,84.45],[.95,0,27.05],[-.95,0,37.7],
    [0,8,1.65],[0,-8,72.05],[0,.95,27.72],[0,-.95,36.08]],groups:[[0,1,2,3],[2,4,5,6,7],[8,9,10,11]]}],
  [1242027966,{floor:21.23,eaves:36.3,ridge:38.9,slopes:[[0,.47,35.85],[0,-.5,42.15],[.5,0,35.7],[-.6,0,52.4],[0,0,36.3]],groups:[[0,1,2,3],[4]],
    caps:o=>[[.3,1.1,1.3,3.7],[1.1,1.8,11,12],[26,26.8,11,12]].map(([a,b,c,e])=>({plane:[0,0,40.8],chimney:true,ring:box(o,a,b,c,e)}))}],
  // The low halls and sheds behind the street.
  [117617603,{floor:21.03,floors:1,eaves:24.95,ridge:25.65,slopes:[[0,.17,24.95],[0,-.15,26.25]],groups:[[0,1]]}],
  [4894792,{floor:21.05,floors:1,eaves:24.35,ridge:26,slopes:[[0,.27,24.35],[0,-.4,28.4]],groups:[[0,1]]}],
  [1721879842,{floor:20.88,floors:1,eaves:23.35,ridge:24.3,slopes:[[0,.12,23.35]],groups:[[0]]}],
  [1295273005,{floor:21.08,floors:2,eaves:26.6,ridge:26.6,slopes:[[0,0,26.6]],groups:[[0]],finish:'gravel'}],
  [1624312882,{floor:20.19,floors:1,eaves:24.9,ridge:24.9,slopes:[[0,0,24.9]],groups:[[0]],finish:'slate'}],
]);

export const manuel512House=(h:House):House=>{
  const o=h.outline, r=roofs.get(h.seed);
  if (!o || h.front || h.lidar?.compound || h.lidar?.parts) return h;
  // 1282 is an open yard on the laser, with one low flat wing along its far end.
  if (h.seed===354322391 && onFloor(h,21.01) && o.length===6)
    return {...h,floors:1,lidar:{eaves:24.6,ridge:24.6,parts:[{ring:[box(o,12.8,13,0,1)[0],o[1],o[2],o[3]],edges:[0,1,2,-1],eaves:24.6,ridge:24.6,planes:[[0,0,24.6]],finish:'gravel'}]}};
  if (!r || !onFloor(h,r.floor)) return h;
  return {...h,...(r.floors ? {floors:r.floors} : {}),lidar:{eaves:r.eaves,ridge:r.ridge,compound:{slopes:planes(o,r.slopes),groups:r.groups,finish:r.finish,caps:r.caps?.(o)}}};
};
export const manuel512Seeds=[...fronts.keys()];
// Yard walls where a neighbour stands against the glass: edge, storeys from and to, and the stretch of the wall from its middle.
const closed=new Map<number,readonly (readonly [number,number,number,number,number])[]>([
  [1602403926,[[4,3,4,-9,9]]],[1348021616,[[2,1,2,-9,9],[4,1,2,-9,9]]],[1188218676,[[2,0,1,-12,-2.5]]],[117617603,[[0,0,9,-9,9]]],
  [1295273005,[[0,0,9,-9,9]]],[1624312882,[[2,0,1,1,3]]],[354322391,[[0,0,9,-20,20]]],[72497791,[[0,0,1,4,7]]],
]);
export const manuel512=(h:House,look:Look):Look=>{
  const shut=closed.get(h.seed), own=fronts.has(h.seed) ? dress(h,look,fronts.get(h.seed)) : look;
  return shut ? {...own,holes:(s,i,l)=>own.holes(s,i,l).filter(o=>!shut.some(([edge,from,to,a,b])=>edge===s.edge && i>=from && i<to && o.u>=a && o.u<=b))} : own;
};
