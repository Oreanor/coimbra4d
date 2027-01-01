import { Vector3 } from 'three';
import type { CompoundRoof, House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, d, roll, w } from './flores483.ts';
import { bars, box, planes } from './manuel512.ts';
import { onFloor } from './sameFloor.ts';

// Rua João Machado, 2026: the five fronts of the odd side, their roofs off the laser of 2024, and the canopy of the hotel across the street.
// Fronts off the Street View of September 2026, each frame laid flat on its wall and scaled to the width of the plot.
// See dossiers/today/rua-joao-machado/529.md. Metres along a wall from its left end, heights over the floor of the storey.
type Wall = ReturnType<Parameters<NonNullable<Front['draw']>>[0]['side']>;
const pane=(u:number,half:number,y0:number,y1:number,grid:readonly [number,number],more:Partial<Hole>={}):Hole=>w(u,half,y0,y1,{grid,...more});
const door=(u:number,half:number,y1:number,more:Partial<Hole>={}):Hole=>d(u,half,y1,{glazed:true,colour:'white',...more});
const between=(a:number,b:number,y0:number,y1:number,grid:readonly [number,number],more:Partial<Hole>={}):Hole=>pane((a+b)/2,(b-a)/2,y0,y1,grid,more);

/** A foot of another colour that stops at the doors. */
const foot=(f:Wall,y:number,top:number,doors:readonly (readonly [number,number])[])=>{ let u=0; for(const [a,b] of [...doors,[f.l,f.l] as const]) { if(a>u) f.block(u,a,y-.4,y+top,0,.03); u=b; } };

// 1220: the glass between the piers, left and right edge of each bay.
const bays:readonly (readonly [number,number])[]=[[.82,2.94],[3.7,5.88],[6.64,8.88],[9.58,11.87],[12.58,14.8],[15.68,17.7]];

const fronts=new Map<number,Front>([
  // 3179, nº 9-11. Ochre with stone frames and carved friezes, a balcony for two doors over the arch of the shop, three wide dormers.
  [468167817,{floors:[4.4,3.5,4.75],
    rows:{0:[[door(1.37,.5,3.33,{colour:'wine'}),pane(4.72,1.25,.1,2.88,[2,1],{rise:.8,frame:'dark'}),door(8.25,.5,3.33,{colour:'wine'})],
      [pane(1.34,.5,1.04,2.75,[2,2],{frame:'wine'}),door(4.1,.48,2.75),door(5.48,.48,2.75),pane(8.22,.5,1.04,2.75,[2,2],{frame:'wine'})],
      [1.37,4.82,8.22].map(u=>pane(u,.5,1.02,2.79,[2,2],{frame:'wine'}))],1:[[],[],[]],3:[[],[],[]]},
    look:{wall:'yellow',band:'stone',wide:.17},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), [,a,b]=levels;
      kit.material='white'; foot(f,y,.75,[[.7,2.04],[3.3,6.14],[7.58,8.92]]); for(const u of [0,f.l-.22]) f.block(u,u+.22,y+.75,b+4,0,.05);
      f.block(0,f.l,a-.2,a-.04,0,.1); f.block(0,f.l,b-.08,b+.06,0,.1); f.block(0,f.l,b+4.05,b+4.35,0,.12); f.block(0,f.l,b+4.35,b+4.75,0,.26);
      // a frieze between the frame and its cornice
      for(const [u,half,at] of [[1.37,.5,y+3.33],[8.25,.5,y+3.33],[1.34,.5,a+2.75],[4.79,1.17,a+2.75],[8.22,.5,a+2.75],[1.37,.5,b+2.79],[4.82,.5,b+2.79],[8.22,.5,b+2.79]] as const) {
        kit.material='limeSmoke'; f.block(u-half-.1,u+half+.1,at+.2,at+.46,0,.05);
        kit.material='stone'; f.block(u-half-.22,u+half+.22,at+.46,at+.56,0,.16);
      }
      // blind frames between the windows of the top storey
      kit.material='white'; for(const u of [3.08,6.5]) { for(const v of [u-.46,u+.32]) f.block(v,v+.14,b+.8,b+3.5,0,.05); for(const v of [.8,3.36]) f.block(u-.46,u+.46,b+v,b+v+.14,0,.05); }
      kit.material='stone'; f.block(3.4,6.2,a-.04,a+.12,0,.72); for(const u of [3.6,5.75]) f.block(u,u+.24,a-.42,a-.04,0,.5);
      kit.material='iron'; bars(kit,f,3.45,6.15,a+.12,a+1.05,.66,.13,detail);
      // the fronts of the dormers
      for(const [u,v] of dormers) { kit.material='wine'; f.slab(u+.05,v-.05,y+13,y+13.95,-.2,-.06); kit.material='glass'; f.panel(u+.35,v-.35,y+13.2,y+13.8,-.05); kit.material='white'; f.block((u+v)/2-.03,(u+v)/2+.03,y+13.2,y+13.8,-.06,-.03); }
    }}],
  // 1531, nº 13-15. Blue: arches along the street, a balcony of low walls and iron, a vaulted gable with a pair of windows.
  [1420302015,{floors:[5.05,4],
    rows:{0:[[pane(.88,.42,.05,2.5,[1,2],{rise:.42}),pane(3.25,1.05,.05,2.6,[2,1],{rise:1}),pane(5.63,.36,1.1,2.55,[1,1],{rise:.36}),pane(7.64,.36,1.1,2.55,[1,1],{rise:.36}),pane(10.2,1.05,.05,2.6,[2,1],{rise:1}),pane(12.82,.42,.05,2.5,[1,2],{rise:.42})],
      [pane(1.72,.42,.92,2.5,[2,2]),door(4.6,.42,2.48),door(8.47,.42,2.48),pane(11.55,.42,.92,2.5,[2,2])]],1:[[],[]],3:[[],[]]},
    look:{wall:'limeLagoon',band:'limeCream',wide:.15},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), a=levels[1], out=.45;
      kit.material='limeCream';
      f.block(0,f.l,a-.3,a-.02,0,out); foot(f,y,.85,[[.31,1.45],[2.05,4.45],[9,11.4],[12.25,13.39]]);
      f.block(0,f.l,a+.8,a+.92,.27,out+.03); for(const u of [0,1.12,5.35,7,8.5,12.6,f.l-.12]) f.block(u,u+.12,a-.02,a+.8,.3,out);
      for(const u of [0,f.l-.4]) f.block(u,u+.4,a+.92,y+9.05,0,.12);
      kit.material='limeLagoon'; for(const [p,q] of [[.12,1.12],[5.47,7],[7.12,8.5],[12.72,f.l-.12]]) f.block(p,q,a-.02,a+.8,.32,out-.02);
      kit.material='azulejo'; for(const [p,q] of [[1.24,5.35],[8.62,12.6]]) bars(kit,f,p,q,a,a+.82,.38,.17,detail);
      // the pair of windows in the gable, its shoulders and the moulding along the vault
      kit.material='limeCream'; f.block(5.7,7.6,y+8.9,y+10.6,0,.07);
      kit.material='white'; for(const u of [5.86,6.72]) f.block(u,u+.72,y+9.05,y+10.45,.07,.09);
      kit.material='glass'; for(const u of [5.92,6.78]) f.panel(u,u+.6,y+9.11,y+10.39,.1);
      kit.material='limeCream'; for(const u of [4.05,8.75]) f.block(u,u+.4,y+9.35,y+10.7,0,.1);
    }}],
  // 1220, nº 17. Offices behind a grid of concrete, six bays by four storeys and a blind one over them, blue tiles where the beams cross the piers.
  [1401884009,{floors:[3.32,3.28,3.25,2.6],
    rows:{0:[[boards(1.88,1.06,2.5,'limeSmoke'),...bays.slice(1).map(([p,q],i)=>i===2 ? d((p+q)/2,(q-p)/2,2.5,{glazed:true,colour:'dark'}) : between(p,q,.05,2.5,[3,3],{frame:'dark'}))],
      ...[2.36,2.32,2.15].map(top=>bays.map(([p,q])=>between(p,q,.06,top,[2,2],{frame:'dark'})))],1:[[],[],[],[]],3:[[],[],[],[]]},
    look:{wall:'limeTan',band:'limeTan',wide:.02},
    draw:({kit,side,y,detail})=>{
      const f=side(0), out=.4, beams=[[2.55,3.32],[5.75,6.6],[9,9.85],[12.45,13.15],[14.15,14.85]], ends=[0,...bays.flat(),f.l];
      kit.material='limeTan';
      for(let i=0;i<ends.length;i+=2) f.block(ends[i],ends[i+1],y-.4,y+14.85,0,out);
      for(const [p,q] of beams) for(const [u,v] of bays) f.block(u,v,y+p,y+q,0,out-.04);
      f.slab(0,f.l,y+14.6,y+14.95,-.25,out+.03);
      if(detail<2) { kit.material='azulejo'; for(const [p,q] of beams.slice(0,4)) for(let i=0;i<ends.length;i+=2) f.block(Math.max(.05,(ends[i]+ends[i+1])/2-.24),Math.min(f.l-.05,(ends[i]+ends[i+1])/2+.24),y+p+.1,y+q-.1,out,out+.02); }
    }}],
  // 1729, nº 19-23. Grey panels: shops, a ribbon of glass, two rows of narrow upright windows.
  [1579721196,{floors:[3.25,3.3,3.3,3.6],
    rows:{0:[[between(.5,3.4,.05,2.8,[3,1],{frame:'dark'}),between(3.8,5.66,.05,2.8,[1,1],{frame:'dark'}),between(6.5,8.86,.05,2.8,[2,1],{frame:'dark'}),between(9.4,14.4,.05,2.8,[4,1],{frame:'dark'}),boards(16.05,1.12,2.7,'limeGrey')],
      [between(.46,5.66,.92,2.88,[4,1],{frame:'dark'}),between(6.4,11.95,.92,2.88,[4,1],{frame:'dark'}),between(12.67,17.5,.92,2.88,[4,1],{frame:'dark'})],
      ...[0,1].map(()=>[1.45,4.53,7.52,10.5,13.6,16.5].map(u=>pane(u,.42,.94,2.84,[1,1],{frame:'dark'})))],1:[[],[],[],[]]},
    look:{wall:'limeSmoke',band:'limeSmoke',wide:.02},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0);
      kit.material='sheetGrey'; f.block(0,f.l,y+2.9,y+3.12,0,.28); f.slab(-.03,f.l+.03,y+13.72,y+13.86,-.3,.1); f.block(-.03,.05,y+3.12,y+13.72,0,.08); f.block(f.l-.05,f.l+.03,y+3.12,y+13.72,0,.08);
      kit.material='limeDark'; if(!detail) for(const at of [levels[1]+.85,levels[2]-.35,levels[2]+.25,levels[2]+.88,levels[3]-.4,levels[3]+.25,levels[3]+.88,levels[3]+2.95]) f.block(.05,f.l-.05,at-.015,at+.015,0,.012);
      kit.material='iron'; f.slab(0,f.l,y+14.2,y+14.25,-.5,-.46); if(!detail) for(let u=.02;u<f.l;u+=1.5) f.slab(u,u+.04,y+13.86,y+14.2,-.5,-.46);
    }}],
  // 2448, nº 25-27. Cream between white strips, two small balconies over the door, plaster panels under the windows, a stepped parapet.
  [982548724,{floors:[4.45,3.7,3.9],
    rows:{0:[[boards(1.26,.5,2.8,'timberDark'),boards(4.45,1.48,2.83,'sheetGrey'),boards(8.05,1.42,2.83,'sheetGrey')],
      [d(1.27,.48,2.35,{glazed:true,colour:'white'}),roll(4.45,.66,.9,2.33,.95),roll(8.15,.64,.9,2.33,.6)],
      [d(1.27,.48,2.3,{glazed:true,colour:'white'}),roll(4.45,.66,.91,2.33,.95),roll(8.15,.64,.91,2.33,.9)]],5:[[],[],[]]},
    look:{wall:'teotonioCream',low:'limeOld',band:'stoneOld',wide:.09},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), [,a,b]=levels, top=y+12.4;
      kit.material='limeOld'; for(const [u,v] of [[0,.2],[2.05,2.45],[6.1,6.5],[f.l-.25,f.l]]) f.block(u,v,y+3.55,top-.35,0,.06); f.block(0,f.l,top-.75,top-.35,0,.06);
      kit.material='stoneOld'; f.block(0,f.l,y+3.5,y+3.62,0,.12); f.block(2.7,f.l,y+2.92,y+3.1,0,.22); f.block(-.05,f.l+.05,top-.35,top-.05,0,.35);
      for(const at of [a,b]) { f.block(.3,2.12,at-.42,at-.1,0,.5); f.block(.2,2.22,at-.1,at+.06,0,.72); kit.material='teotonioCream'; f.block(.24,2.18,at+.06,at+.66,.6,.7); for(const u of [.24,2.08]) f.block(u,u+.1,at+.06,at+.66,0,.6); kit.material='stoneOld'; f.block(.2,2.22,at+.8,at+.9,.58,.73); if(!detail) for(const u of [.24,1.16,2.08]) f.block(u,u+.1,at+.66,at+.8,.6,.7); }
      kit.material='limeSmoke'; for(const at of [a,b]) for(const u of [4.45,8.15]) f.block(u-.66,u+.66,at-.22,at+.06,0,.025);
      // the parapet: high over the balconies, a step, a low run and a pier at the right end
      kit.material='teotonioCream'; f.slab(0,2.25,top-.05,y+13.4,-.25,.06); f.slab(2.25,3.05,top-.05,y+12.95,-.25,.05); f.slab(3.05,f.l-.6,top-.05,y+12.6,-.25,.04); f.slab(f.l-.6,f.l,top-.05,y+13,-.25,.06);
    }}],
]);
/** The dormers of 3179 towards the street: from and to along the front. */
const dormers:readonly (readonly [number,number])[]=[[.5,2.25],[3.75,5.5],[7,8.95]];

type Roof={ was:number; floors?:number; eaves:number; ridge:number; slopes:readonly (readonly [number,number,number])[]; groups:number[][]; finish?:CompoundRoof['finish'];
  caps?:(o:readonly P[])=>NonNullable<CompoundRoof['caps']> };
const stack=(o:readonly P[],u:number,v:number,top:number)=>({plane:[0,0,top] as [number,number,number],chimney:true,ring:box(o,u-.35,u+.35,v-.35,v+.35)});
/** The five ridges across 1220, each a pair of slopes that begins 3 m behind the front. */
const saw=[2.4,5.7,8.9,12,15.2], sawSlopes=saw.flatMap(u=>[[.6,0,38.2-.6*u],[-.6,0,38.2+.6*u]] as [number,number,number][]);
/** The round gable of 1531, 5 m wide: planes that touch an arc of 2.69 m, between two upright sides, 2.5 m deep. */
const vault:[number,number,number][]=[[20,0,31.6-20*4.1],...[-50,-25,0,25,50].map(t=>{ const k=Math.tan(t*Math.PI/180); return [-k,0,30.46+2.69/Math.cos(t*Math.PI/180)+k*6.6] as [number,number,number]; }),[-20,0,31.6+20*9.1]];
// Planes over the plots, metres along the first wall and in from it: rise along, rise inwards, height at the first corner.
const roofs=new Map<number,Roof>([
  [468167817,{was:20.96,floors:3,eaves:33.9,ridge:37.2,slopes:[[0,.405,34],[0,-.46,40.8]],groups:[[0,1]],
    caps:o=>[...dormers.map(([a,b])=>({plane:planes(o,[[0,.03,35]])[0],finish:'tile' as const,ring:box(o,a,b,.12,2.7)})),
      {plane:planes(o,[[0,-.03,35.55]])[0],finish:'tile' as const,ring:box(o,3.4,9.1,12,15.1)},stack(o,3.3,4.6,37.9),stack(o,9.15,5.5,37.9)]}],
  [1420302015,{was:20.89,floors:2,eaves:30.1,ridge:33.4,
    slopes:[[.38,0,30.7],[-.4,0,36.4],[0,.7,30],...vault,[0,-20,83]],groups:[[0,1,2],[3,4,5,6,7,8,9,10]]}],
  [1401884009,{was:20.94,floors:4,eaves:34.3,ridge:40.3,
    slopes:[[0,0,34.3],[0,0,35.6],[0,-20,73.6],[0,20,-22],...sawSlopes,[20,0,-271.7],[0,20,-105.7],[0,0,40.3]],groups:[[0],[1,2],...saw.map((_,i)=>[4+2*i,5+2*i,3]),[14,15,16]]}],
  [367771219,{was:21.08,floors:1,eaves:24.3,ridge:27.1,slopes:[[0,0,24.3],[20,0,-366],[0,0,27.05]],groups:[[0],[1,2]],finish:'white'}],
  [1579721196,{was:20.86,floors:4,eaves:34.6,ridge:38.4,slopes:[[0,0,34.6]],groups:[[0]],finish:'gravel',
    caps:o=>[{plane:planes(o,[[0,.16,36.4]])[0],finish:'white',ring:box(o,.15,4.8,3.6,12.6)},{plane:[0,0,35.5],finish:'white',ring:box(o,15.2,17.8,5,7)}]}],
  [982548724,{was:20.74,floors:3,eaves:32.6,ridge:36,
    slopes:[[0,.55,32.8],[.5,0,32.8],[-.6,0,39.8],[0,-.38,38.1],[0,-20,235],[0,0,32.65],[0,0,34.6],[-20,0,98.6],[0,20,-161.4]],groups:[[0,1,2,3,4],[5],[6,7,8]],
    caps:o=>[[3.55,4.85],[5.5,6.75]].map(([a,b])=>({plane:planes(o,[[0,.05,33.95]])[0],finish:'tile' as const,ring:box(o,a,b,.6,2)}))}],
  [857721808,{was:34.68,eaves:42.6,ridge:45.2,slopes:[[.52,0,42.8],[0,.54,42.5],[0,-.52,48.15],[-.48,0,55.1],[.55,0,33.85],[0,.54,46.7]],groups:[[0,1,2,3],[4,3,5,2]]}],
]);

export const machado529House=(h:House):House=>{
  const o=h.outline, r=roofs.get(h.seed);
  if (!o || h.front || !r || !onFloor(h,r.was)) return h;
  return {...h,...(r.floors ? {floors:r.floors} : {}),lidar:{eaves:r.eaves,ridge:r.ridge,compound:{slopes:planes(o,r.slopes),groups:r.groups,finish:r.finish,caps:r.caps?.(o)}}};
};
export const machado529Seeds=[...fronts.keys()];
export const machado529=(h:House,look:Look):Look=>{
  const own=fronts.has(h.seed) ? dress(h,look,fronts.get(h.seed)) : look;
  // The high end of 2897 stands against one yard window of 1220.
  return h.seed===1401884009 ? {...own,holes:(s,i,l)=>own.holes(s,i,l).filter(q=>!(s.edge===2 && i===1 && q.u>6.5))} : own;
};

/** 8458 is no house: the canopy over the door of the hotel, across the pavement. In September 2026 its boards are off and the steel ribs are bare. */
export const isHotelCanopy=(h:House,year:number)=>year===2026 && h.seed===1522924162 && h.outline?.length===4;
export function hotelCanopy(kit:MeshKit,h:House,detail:number) {
  const [a,b,,e]=h.outline!, l=Math.hypot(b[0]-a[0],b[1]-a[1]), u:P=[(b[0]-a[0])/l,(b[1]-a[1])/l], deep=Math.hypot(e[0]-a[0],e[1]-a[1]), n:P=[(e[0]-a[0])/deep,(e[1]-a[1])/deep];
  const at=(s:number,v:number,y:number)=>new Vector3(a[0]+u[0]*s+n[0]*v,h.floor+y,a[1]+u[1]*s+n[1]*v), across=new Vector3(u[0],0,u[1]), along=new Vector3(0,1,0);
  // a square bar from one point to another, closed at both ends
  const bar=(p:Vector3,q:Vector3,half:number)=>{
    const way=q.clone().sub(p).normalize(), side=(Math.abs(way.dot(across))>.9 ? along : across).clone().multiplyScalar(half), up=new Vector3().crossVectors(way,side).normalize().multiplyScalar(half);
    const ring=(c:Vector3)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>c.clone().addScaledVector(side,i).addScaledVector(up,j)), g=ring(p), k=ring(q);
    for(let i=0;i<4;i++) { const j=(i+1)%4; kit.quad(g[i],g[j],k[j],k[i]); } kit.quad(g[3],g[2],g[1],g[0]); kit.quad(k[0],k[1],k[2],k[3]);
  };
  kit.material='sheetGrey';
  const ribs=detail===2 ? 4 : 8;
  for(let i=0;i<=ribs;i++) { const s=.1+(l-.2)*i/ribs; bar(at(s,deep,3.3),at(s,1.15,3.3),.06); bar(at(s,1.2,3.3),at(s,.1,4.1),.06); bar(at(s,.1,4.1),at(s,deep,4.1),.05); }
  for(const [v,y] of [[deep-.08,3.3],[1.15,3.3],[.1,4.1],[deep-.08,4.1]]) bar(at(0,v,y),at(l,v,y),.05);
}
