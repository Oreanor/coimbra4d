import { Vector3 } from 'three';
import type { House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { w } from './flores483.ts';
import { plan, rise, type Line } from './surveyKit.ts';
import { door, each, sheet, shop, stepBack, type Wall } from './vieira523.ts';

// Rua Luís Lopes da Conceição in Santa Clara, built in 2001-2002, 2026 (ticket 531).
// Fronts off the Street View of January and March 2022 and June 2026, roofs off the laser of 2024 and the orthophoto of 2025.
// See dossiers/today/rua-luis-lopes-da-conceicao/round-531.md. Heights are over the sea, metres along a wall from its left end.

const was=(h:House,eaves?:number)=>h.lidar?.eaves===eaves && !h.front && !h.lidar?.compound && !h.lidar?.parts;
/** The floor lowered to the yard behind, the ground along the walls with it. */
const down=(h:House,floor:number):Partial<House>=>{ const by=h.floor-floor, lift=(v:unknown):unknown=>Array.isArray(v) ? v.map(lift) : typeof v==='number' ? v+by : v;
  return {floor,...(h.land && {land:lift(h.land) as House['land']})}; };
/** Stacks on the roofs off the laser: the middle s along the street wall and d behind it, and the top. */
type Stack=[s:number,d:number,top:number];
const stacks:Record<number,Stack[]>={
  1245374440:[[3.2,9.7,39.7],[10.4,6.9,39.8],[13.4,10.6,39.7],[23.1,7.5,39.7],[11.8,3.9,39.7],[10.5,15.3,39.8]],
  1832488997:[[5.8,18.1,39.9],[4.4,14.3,39.9],[9,10.8,39.8],[11.2,8.6,39.9],[3,3.1,39.7],[11.3,16.6,39.9],[-8.3,6.7,39.7]],
  1698077272:[[12.7,3.4,43.2],[21.5,4.2,42.8],[11.8,8.9,42.9],[8.7,12.8,43.5],[3.8,14.3,43.6],[3,10.1,43.4]],
  888059245:[[11.9,8.9,40],[22.6,6.2,40.2],[3,6.7,40.3],[13.8,3.8,40.1]],
  1028712509:[[10.3,2.1,42.9],[7.8,1.9,42.7],[0.3,5.5,43.1],[20.4,7.5,43.2],[8.4,9.1,43.2],[17.3,12.4,42.9],[12.8,2.2,43],[3,6.9,43.2],[19.8,5.7,43],[5.7,12.2,43]],
  1430732102:[[19.5,3.9,43],[23.1,8.5,42.9],[9.9,1.9,43],[2.7,4.9,43],[0.2,8.5,42.9],[2.5,7.7,42.9],[12.4,10.3,42.9],[14.7,8.8,43],[16.3,11.2,43],[10.2,12.1,42.9]],
  2089514820:[[12.2,5.1,42.9],[10.9,6.7,42.9],[5.2,18.6,42.9],[4.6,11.4,42.9],[1.7,11.6,42.9]],
  1017849997:[[11.3,1.9,43.4],[8.2,11.7,43.5],[2.4,14.2,43.4],[10.7,11.6,43.4],[0.5,7,43.4],[10.7,21.2,43.2]],
  1686911635:[[7.2,3.5,43.2],[11.1,5.1,43],[3.1,10.8,43.2],[8.7,15.7,43.3],[8.2,9.8,43.1],[5.4,17.9,44],[4.3,17.4,43.8]],
  1908153288:[[5.7,0.8,32.9],[11.6,2.2,32.7]],
};
const body=(h:House):House=>{
  const r=h.outline; if(!r) return h;
  const mid:P=[r.reduce((s,p)=>s+p[0],0)/r.length,r.reduce((s,p)=>s+p[1],0)/r.length], line=(k:number):Line=>[r[k],r[(k+1)%r.length]];
  /** A slope up from the wall k. */
  const up=(k:number,y:number,by:number,inside=mid)=>rise(r[0],line(k),inside,y,by);
  const roof=(eaves:number,ridge:number,slopes:RoofPlane[],groups:number[][]=[slopes.map((_,i)=>i)],house:Partial<House>={}):House=>{ const s=plan(r);
    const caps=(stacks[h.seed] ?? []).map(([a,d,top])=>({ring:s.box(a-.3,a+.3,d-.3,d+.3),plane:[0,0,top] as RoofPlane,chimney:true}));
    return {...h,...house,lidar:{eaves,ridge,compound:{slopes,groups,...(caps.length && {caps})}}}; };
  switch(h.seed) {
    // 739. Two wings at a right angle, hipped at the north end.
    case 1698077272: return was(h,40.2) && r.length===6 ? roof(39.5,42.8,[[-.48,.095,39.47],up(2,39.5,.48,r[0]),up(1,39.5,.48),[-.101,-.48,40.03],[.098,.464,45.48]],[[0,1,2,3],[0,3,4]]) : h;
    // 1133, 1130. A ridge along the street, both ends hipped down to valleys with the neighbours.
    case 1430732102: return was(h,40.1) ? roof(39.5,42.7,[[-.409,.085,39.49],[.404,-.084,45.37],[.085,.421,49.94],[-.088,-.41,40.15]]) : h;
    case 1028712509: return was(h,40.1) ? roof(39.6,42.8,[[-.379,.082,39.8],[.412,-.083,45.6],[.082,.405,49.85],up(3,40,.41)]) : h;
    // 1329, 1359, 1418. Hipped, the ridge across the street, a pediment before the hip.
    case 2089514820: return was(h,40.4) ? roof(40.2,42.5,[[.063,.306,44.04],[-.064,-.317,40.42],[-.305,.085,40.14],[.313,-.064,47.36]]) : h;
    case 1017849997: return was(h,40.5) ? roof(40.2,42.7,[[.081,.378,44.9],[-.079,-.373,40.33],[-.297,.064,40.1],[.375,-.08,48.69]]) : h;
    case 1686911635: return was(h,39.57) ? roof(39.6,43.1,[[.094,.445,45.69],[-.093,-.453,40.52],[-.466,.097,39.59]],undefined,h.land && {land:[...h.land.slice(0,3),.1]}) : h; // The pavement on the south lies level with the street in the laser.
    // 542, 571. A wing down to the yard and a shorter one along the street.
    case 1245374440: return was(h,36.7) && r.length===8 ? roof(36.3,39.4,[[.088,.425,36.12],[-.089,-.435,42.46],up(0,36.4,.42),up(6,36.4,.42),[-.39,.104,41.1],[.449,-.087,35.09],up(3,36.3,.42)],[[0,1,2,3],[4,5,6,0]],down(h,23.9)) : h;
    case 1832488997: return was(h,36.7) && r.length===8 ? roof(36.3,39.6,[[.082,.428,36.16],[-.09,-.434,42.63],up(0,36.4,.42),up(2,36.4,.42),[-.424,.087,41.9],up(6,36.5,.43),up(5,36.3,.42)],[[0,1,2,3],[4,5,6,1]],down(h,23.9)) : h;
    case 888059245: return was(h,37.3) ? roof(37.1,39.8,[[.38,-.079,37.12],[-.379,.081,41.6],[.107,.507,37.03],[-.257,-.374,48.77]],undefined,down(h,23.9)) : h;
    // 4645. The end of a row of houses on Rua Cano dos Amores.
    case 1908153288: return was(h,30.5) ? roof(30.3,32.3,[[.065,.342,30.04],[-.065,-.331,34.67],up(0,30.5,.36)]) : h;
    // 4850. A ridge along the street, gables at the ends.
    case 238866728: return was(h,32.3) ? roof(32.2,34.4,[[.34,-.075,32.26],[-.315,.056,36.25]]) : h;
    // 7741. A box of concrete with a flat top between the two stairs, its door on the yard below.
    case 288277035: return was(h) ? {...h,floors:1,...down(h,23.8),lidar:{eaves:27.2,ridge:27.2,compound:{slopes:[[0,0,27.2]],groups:[[0]],finish:'gravel'}}} : h;
  }
  return h;
};
/** Fronts that stand back from the line of the map, off the edge of the roof in the laser less its overhang. */
const back:Record<number,number>={1686911635:1.2};
export const lopes531House=(h:House):House=>{ const to=body(h); return to===h ? h : stepBack(to,back[h.seed]); };

const G={grid:[2,2] as const,frame:'white'};
/** A window, and a glazed door to a balcony. */
const win=(half:number,y:number,high=1.2)=>(u:number)=>w(u,half,y,y+high,G), out=(y:number)=>(u:number)=>w(u,.5,y+.05,y+1.9,{grid:[2,3],frame:'white'});
const arch=(u:number,half=.7,foot=28.45):Hole=>({u,half,y0:-99,y1:foot,rise:half,pane:'plain',recess:1.8,own:true,walk:'slabPale'});
const bay=(a:number,b:number,foot=-99,top=29.1):Hole=>({...shop((a+b)/2,(b-a)/2,top),y0:foot,recess:1.8,own:true,walk:'slabPale'});
/** A balcony of these houses: a slab with a stepped underside, solid stone cheeks of full depth under a thin shelf, green iron only in front. */
const box=(kit:MeshKit,f:Wall,u:number,y:number,detail:number,half=.95,deep=.8)=>{
  kit.material='limeOld'; f.block(u-half-.05,u+half+.05,y-.1,y+.1,0,deep+.05); f.block(u-half+.06,u+half-.06,y-.24,y-.1,0,deep-.08);
  for(const p of [u-half,u+half-.13]) { f.block(p,p+.13,y+.1,y+1,0,deep); f.block(p-.03,p+.16,y+1,y+1.05,0,deep+.03); }
  bars(kit,f,u-half+.13,u+half-.13,y+.1,deep-.08,detail);
};
const bars=(kit:MeshKit,f:Wall,a:number,b:number,y:number,at:number,detail:number)=>{
  kit.material='doorGreen'; for(const t of [.06,.86]) f.block(a,b,y+t,y+t+.05,at-.02,at+.03);
  const n=Math.max(1,Math.round((b-a)/(detail>1 ? .6 : .14))); for(let i=0;i<=n;i++) f.block(a+(b-a-.02)*i/n,a+(b-a-.02)*i/n+.02,y+.06,y+.86,at-.01,at+.01);
};
type Draw={kit:MeshKit;f:Wall;v:(sea:number)=>number;detail:number;side:(k:number)=>Wall};
/** Cut stone at the ends of a wall. */
const quoin=(kit:MeshKit,f:Wall,v:Draw['v'],top:number,at:readonly number[],wide=.55,foot=26)=>{ kit.material='limeOld'; for(const u of at) f.block(u,u+wide,v(foot),v(top),0,.05); };
const belt=(kit:MeshKit,f:Wall,v:Draw['v'],y:number,high:number,deep:number,a=0,b=f.l)=>{ kit.material='limeOld'; f.block(a,b,v(y),v(y+high),0,deep); };
/** A low triangle on the wall before the hip. */
const pediment=(kit:MeshKit,f:Wall,a:number,b:number,foot:number,top:number)=>{
  const at=(u:number,y:number,d:number)=>{ const [x,z]=f.point(u,d); return new Vector3(x,y,z); }, m=(a+b)/2, n=new Vector3(f.n[0],0,f.n[1]);
  kit.material='limeOld'; f.block(a-.15,b+.15,foot-.25,foot,-.3,.4);
  kit.tri(at(a,foot,.12),at(b,foot,.12),at(m,top,.12),n); kit.tri(at(a,foot,-.5),at(b,foot,-.5),at(m,top,-.5),n.clone().negate());
  for(const e of [a,b]) { kit.quad(at(e,foot,.4),at(m,top+.15,.4),at(m,top+.15,-.5),at(e,foot,-.5),new Vector3(0,1,0)); kit.quad(at(e,foot-.05,.4),at(m,top-.05,.4),at(m,top+.15,.4),at(e,foot+.02,.4),n); }
};

// The western row: a ground storey behind an arcade, then floors at 30, 32.75 and 35.5.
const Y=[30,32.75,35.5], T=39.4;
/** The long houses 739, 1133 and 1130: nine bays, the middle three over arches. */
const long=(h:House,wall:string,us:number[],gates:[number,number,number?][],edges:[number,number],more:Record<number,Hole[]>={},rails=false):Front=>{
  const [a,b,c,d,e,f1,g,i,j]=us;
  return sheet(h,[...Y,T],{0:[...gates.map(([p,q,y])=>bay(p,q,y)),...each([d,e,f1],u=>arch(u)),
    ...each([a,j],win(.5,30.9)),...each([c,d,e,f1,g],out(30)),
    ...each([a,d,f1,j],win(.5,33.45)),...each([c,e,g],out(32.75)),
    ...each([a,b,d,e,f1,i,j],win(.5,36.2)),...each([c,g],out(35.5))],...more},{wall,low:'limeOld',band:'limeOld',wide:.13},
    ({kit,f,v,detail})=>{
      for(const y of Y) for(const u of y===30 || y===35.5 ? [c,g] : [c,e,g]) box(kit,f,u,v(y),detail);
      for(const u of [d,e,f1]) bars(kit,f,u-.68,u+.68,v(30),.12,detail);
      belt(kit,f,v,29.55,.35,.14); belt(kit,f,v,35.2,.16,.05); belt(kit,f,v,38.75,.5,.12);
      quoin(kit,f,v,38.75,[.03,f.l-.6,...edges],.5);
      // The piers of the arcade run up between the French windows.
      kit.material='limeOld'; for(const u of [(d+e)/2,(e+f1)/2]) f.block(u-.28,u+.28,v(26),v(30.95),0,.16); for(const u of edges) f.block(u-.03,u+.53,v(26),v(30.95),0,.16);
      if(rails) { for(const u of [d,e,f1]) bars(kit,f,u-.68,u+.68,v(27.1),-.1,detail); for(const [p,q] of gates.slice(-2)) bars(kit,f,p,q,v(27.1),-.1,detail); }
    });
};
/** The houses with a pediment, 1329, 1359 and 1418: three bays over arches between two narrow ends. */
const short=(h:House,wall:string,us:number[],ends:[number,number],lit:boolean,more:Record<number,Hole[]>,draw?:(x:Draw)=>void):Front=>{
  const e=us[1];
  return sheet(h,[...Y,T+.7],{0:[...each(us,u=>arch(u)),...each(ends,u=>w(u,.38,27.6,28.75,{rise:.38,pane:'plain'})),
    ...each(us,out(30)),...(lit ? [...each(ends,out(30)),...each(ends,win(.45,33.45)),...each([...ends,e],win(.45,36.2)),out(32.75)(e)]
      : [...each([us[0],us[2]],win(.5,33.45)),...each([us[0],us[2]],win(.5,36.2)),out(32.75)(e),out(35.5)(e)])],...more},{wall,low:'limeOld',band:'limeOld',wide:.13},
    x=>{ const {kit,f,v,detail}=x, cut:[number,number]=[(ends[0]+us[0])/2-.3,(ends[1]+us[2])/2-.2];
      for(const y of lit ? [32.75] : [32.75,35.5]) box(kit,f,e,v(y),detail);
      if(lit) for(const u of ends) box(kit,f,u,v(30),detail,.8,.6);
      for(const u of us) bars(kit,f,u-.95,u+.95,v(30),.12,detail);
      belt(kit,f,v,29.55,.35,.14); belt(kit,f,v,35.2,.16,.05);
      quoin(kit,f,v,39.5,[.03,f.l-.53,...cut],.5);
      pediment(kit,f,cut[0],cut[1]+.5,v(39.9),v(41.2)); draw?.(x); });
};
/** A side wall of seven bays, d metres from the street, with a balcony in the first bay on the two upper floors. */
const D=[3,5.4,7.8,10.2,12.6,15,17.4];
const flank=(turn:(d:number)=>number):Hole[]=>[...[1.7,3.7,5.7,7.7,9.7,11.7].map(d=>arch(turn(d),.62)),...each(D.map(turn),win(.45,30.9)),...each(D.slice(1).map(turn),win(.45,33.45)),...each(D.slice(1).map(turn),win(.45,36.2)),...[32.75,35.5].map(y=>out(y)(turn(D[0])))];
const flankDraw=({kit,v,side,detail}:Draw,k:number,turn:(d:number)=>number)=>{ const f=side(k); for(const y of [32.75,35.5]) box(kit,f,turn(D[0]),v(y),detail); belt(kit,f,v,29.55,.35,.12); belt(kit,f,v,35.2,.16,.05); quoin(kit,f,v,39.5,[.03,f.l-.53],.5); };
/** The three upper floors of a wall on the court, which lies a storey over the street. */
const court=(us:readonly number[],half=.5):Hole[]=>[30.9,33.45,36.2].flatMap(y=>each(us,win(half,y)));

// The eastern row stands on a slope: the yard behind lies a storey under the street. Floors at 27.1, 30.1 and 33.1.
const E=[27.1,30.1,33.1,36.3], all=(us:readonly number[])=>[28.05,31.05,34.05].flatMap(y=>each(us,win(.5,y,1.25)));
const low=(us:readonly number[])=>each(us,win(.36,25.5,.65));
/** Windows on three floors, with balconies in the bays `at` from the floor `from` upwards. */
const tall=(us:readonly number[],at:readonly number[],from=1):Hole[]=>[27.1,30.1,33.1].flatMap((y,i)=>us.map(u=>i>=from && at.includes(u) ? out(y)(u) : win(.5,y+.95,1.25)(u)));
const tubs=({kit,v,detail}:Draw,f:Wall,at:readonly number[],from=1)=>{ for(const y of [27.1,30.1,33.1].slice(from)) for(const u of at) box(kit,f,u,v(y),detail); };
/** Cut stone at the corners, belts at the first floor, under the top one and under the eave. */
const trim=({kit,v}:Draw,f:Wall,ends=true)=>{ belt(kit,f,v,27.05,.14,.07); belt(kit,f,v,33.1,.14,.05); belt(kit,f,v,35.75,.4,.1); if(ends) quoin(kit,f,v,35.75,[.03,f.l-.63],.6,27.4); };
const CREAM={wall:'white',low:'limeOld',band:'limeOld',wide:.15};

const sheets:Record<number,(h:House)=>Front>={
  // 739. White; the rails stand in the arches, for the walk lies over the falling street.
  1698077272:h=>long(h,'white',[2.35,4.9,7,9.55,12,14.45,17.2,19.2,21.7],[[2.4,3.5,26.5],[4,5.85,26.5],[6.45,8,26.5],[16,17.5],[18.3,22.6]],[8.2,15.3],{1:court([2.6,7.3]),2:court([1.3,4,6.6,9]),3:court([2.8,5.3,7.6,10.3])},true),
  1430732102:h=>long(h,'limeMint',[2.7,5.1,7.2,9.6,12.05,14.4,17,19,21.3],[[2.2,5.6],[6.3,8],[16.1,17.7],[18.5,21.9]],[8.25,15.25],{2:court([2.6,4.6,9.6,11.6,14.1,19.1,21.1])}),
  1028712509:h=>long(h,'limeIce',[1.2,3.7,6.4,9.1,11.9,14.6,17.4,20,22.5],[[1,4.6],[5.4,7.4],[16.4,18.2],[19,22.8]],[7.6,15.6],{2:court([2.6,4.6,9.6,11.6,14.1,19.1,21.1])}),
  2089514820:h=>short(h,'limeMint',[3.8,6.3,8.9],[1.3,11.4],false,{3:flank(d=>21.9-d),2:court([3.7,6.2,8.5])},x=>flankDraw(x,3,d=>21.9-d)),
  1017849997:h=>short(h,'limeMint',[3.6,6.1,8.7],[1,11.3],false,{1:flank(d=>d),2:court([3.7,6.2,8.5])},x=>flankDraw(x,1,d=>d)),
  // 1418. Its long side to the south has eight bays over an arcade that begins with a wide low arch.
  1686911635:h=>{ const us=[1.4,3.9,6.5,9.1,11.7,14.3,16.9,19.3], b=us[3];
    return short(h,'limeGreen',[3.5,6.05,8.6],[1.2,10.9],true,{3:[{...arch(2.2,1.6,27.9),rise:.9},...each([5.6,7.8,10,12.2,14.4,16.6],u=>arch(u,.65)),
      ...each(us.filter(u=>u!==b),win(.5,30.9)),...each(us.filter(u=>u!==b),win(.5,33.45)),...each(us,win(.5,36.2)),...[30,32.75].map(y=>out(y)(b))]},
      ({kit,v,side,detail})=>{ const f=side(3); for(const y of [30,32.75]) box(kit,f,b,v(y),detail); belt(kit,f,v,29.55,.35,.12); belt(kit,f,v,35.2,.16,.05); quoin(kit,f,v,39.5,[.03,f.l-.53],.5); }); },
  // 542 and 571. The same house turned over.
  1245374440:h=>sheet(h,E,{0:tall([2.2,5.3,8.3,11.3],[5.3,8.3]),1:[],2:tall([1.5,3.9,8,10.4],[3.9,8]),3:tall([5.3],[]),4:[...tall([3.1,6.2,9.4],[6.2],0),...low([3.1,6.2,9.4])],
    6:tall([1.8,5,8.2,11.2],[1.8]),5:[...tall([1.3,3.5,6.9,9.2],[6.9,9.2],0),door(1.3,.8,25.9,{glazed:true,colour:'white'}),...low([5]),door(8.65,1.1,26.1,{colour:'white',blind:true})]},CREAM,
    x=>{ const g=x.side(4), q=x.side(5), s=x.side(2); trim(x,x.f); trim(x,g); trim(x,q); trim(x,s); trim(x,x.side(3)); trim(x,x.side(6)); tubs(x,x.f,[5.3,8.3]); tubs(x,s,[3.9,8]); tubs(x,g,[6.2],0); tubs(x,q,[6.9,9.2],0); tubs(x,x.side(6),[1.8]); }),
  1832488997:h=>sheet(h,E,{0:tall([2.4,5.25,8.2,11.25],[5.25,8.2]),7:[],6:tall([1.3,3.65,7.8,10.2],[3.65,7.8]),5:tall([5.2],[]),4:[...tall([3,6,9.4],[6],0),...low([3,6,9.4])],
    2:tall([1.5,4.5,7.6,10.8],[10.8]),3:[...tall([2.65,4.8,8.2,10.35],[2.65,4.8],0),door(3.3,1.15,26.1,{colour:'white',blind:true}),...low([6.5]),door(8.4,.55,26,{glazed:true,colour:'white'})]},CREAM,
    x=>{ const g=x.side(4), q=x.side(3), s=x.side(6); trim(x,x.f); trim(x,g); trim(x,q); trim(x,s); trim(x,x.side(5)); trim(x,x.side(2)); tubs(x,x.f,[5.25,8.2]); tubs(x,s,[3.65,7.8]); tubs(x,g,[6],0); tubs(x,q,[2.65,4.8],0); tubs(x,x.side(2),[10.8]); }),
  // 1043. Pink, two strips of cut stone between its three parts.
  888059245:h=>sheet(h,[27.1,30.1,33.1,37.1],{0:tall([2.1,4.6,7.15,9.7,12.15,14.7,17.2,19.65,22.2,24.75],[2.1,9.7,17.2,24.75]),2:all([2.6,5.6,8.6,11.6,14.6,17.6,20.4])},{...CREAM,wall:'limeBlush'},
    x=>{ trim(x,x.f); quoin(x.kit,x.f,x.v,35.75,[8.15,18.15],.5,27.4); tubs(x,x.f,[2.1,9.7,17.2,24.75]); }),
  // 4645. Yellow: its front on Rua Cano dos Amores, a side on this street.
  1908153288:h=>sheet(h,[28.05,30.4],{3:[...each([2.6,5.6],win(.55,26.1,1.3)),w(2.6,.5,28.2,29.95,{grid:[2,3],frame:'white'}),win(.5,28.75,1.15)(5.6)],0:[...each([3,7.6,10.6],win(.5,26.1,1.2)),...each([3,7.6,10.6],win(.5,28.75,1.15))]},{wall:'limeHoney',band:'white',wide:.14},
    ({kit,f,v,side,detail})=>{ const g=side(3); box(kit,g,2.6,v(28.15),detail,.85,.6); kit.material='limeOld'; for(const s of [f,g]) { s.block(0,s.l,v(23),v(25.7),0,.05); quoin(kit,s,v,30.2,[.03,s.l-.43],.4,25.7); } },{},3),
  // 4850. White and low against the side of 542, its end on the open plot blank.
  238866728:h=>sheet(h,[29.2,32.2],{0:[door(1.9,.42,28.4,{colour:'white'}),win(.5,27.35,1.25)(3.9),...each([1.9,3.8],win(.45,30.05,1.15))],3:[]},{wall:'white',band:'limeOld',wide:.13},
    ({kit,f,v})=>{ kit.material='limeOld'; f.block(0,1.35,v(25.9),v(26.95),0,.05); f.block(2.45,f.l,v(25.9),v(26.95),0,.05); f.block(0,f.l,v(31.85),v(32.1),0,.12); }),
  288277035:h=>sheet(h,[27.2],{0:[],1:[],2:[door(2.6,.42,26,{colour:'limeSmoke',blind:true})],3:[]},{wall:'limeOld',band:'limeOld',wide:.02},
    ({kit,v,side})=>{ kit.material='limeOld'; for(const k of [0,1,2,3]) { const f=side(k); f.slab(0,f.l,v(27.15),v(27.9),-.15,.02); } }),
};
export const lopes531Seeds=Object.keys(sheets).map(Number);
export const lopes531=(h:House,look:Look):Look=>{
  const own=sheets[h.seed]; if(!own || h.front || !h.lidar?.compound) return look;
  return {...dress(h,look,own(h)),seam:undefined,parapet:undefined};
};
