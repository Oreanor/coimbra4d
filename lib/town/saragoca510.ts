import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, d, roll, w } from './flores483.ts';

// Rua de Saragoça from nº 3 to nº 77 and the two blocks across the street, 2026.
// Fronts off the Street View of June 2026, each frame laid flat on its wall, heights tied to the laser of 2024.
// See dossiers/today/rua-de-saragoca/facades-510.md. Metres along the front from its left end.
// In `front` the heights of the holes are over the floor of the house, whatever their storey: the storey is taken off here.
export type Wall = Parameters<NonNullable<Front['draw']>>[0]['side'] extends (k:number)=>infer W ? W : never;
type Box = readonly [number,number,number,number];
type Plot = { length:number; /** the other walls, by edge, heights over each storey */ more?:Record<number,Hole[][]>; floors:number[]; rows:Hole[][]; look:Partial<Look>; draw?:(x:{ kit:MeshKit; f:Wall; /** another wall, by edge */ side:(k:number)=>Wall; y:number; detail:number; around:(a:number,b:number,y0:number,y1:number,out:number)=>void })=>void };

/** What faces the wall between two heights, cut round the openings. */
const facing=(f:Wall,y:number,boxes:readonly Box[],a:number,b:number,y0:number,y1:number,out:number)=>{
  const cuts=[...new Set([a,b,...boxes.flatMap(([l,r])=>[l,r])])].filter(u=>u>=a && u<=b).sort((p,q)=>p-q);
  for(let i=0;i+1<cuts.length;i++) {
    const l=cuts[i], r=cuts[i+1], m=(l+r)/2; if(r-l<.02) continue;
    let from=y0;
    for(const [,,low,top] of boxes.filter(q=>q[0]<m && q[1]>m && q[3]>y0 && q[2]<y1).sort((p,q)=>p[2]-q[2])) {
      if(low>from+.02) f.block(l,r,y+from,y+low,0,out);
      from=Math.max(from,top);
    }
    if(y1>from+.02) f.block(l,r,y+from,y+y1,0,out);
  }
};
export const front=({length,floors,rows,look,draw,more}:Plot):Front=>{
  const base=floors.map((_,i)=>floors.slice(0,i).reduce((s,v)=>s+v,0)), wide=look.wide ?? .14;
  const boxes=rows.flat().map(o=>[o.u-o.half-wide,o.u+o.half+wide,o.y0-(o.y0>.3 ? wide : .4),o.y1+(o.rise ?? 0)+wide] as const);
  return { floors, look, rows:{...more,0:rows.map((row,i)=>row.map(o=>({...o,y0:Math.max(0,o.y0-base[i]),y1:o.y1-base[i],
    ...(o.rail ? {rail:[o.rail[0]-length/2,o.rail[1]-length/2] as const} : {})})))},
    draw:draw && (({kit,side,y,detail})=>{ const f=side(0); draw({kit,f,side,y,detail,around:(a,b,y0,y1,out)=>facing(f,y,boxes,a,b,y0,y1,out)}); }) };
};
/** A French window with its iron balcony standing out from here to there; `flush` keeps the rail between the jambs. */
export const out=(u:number,half:number,y0:number,y1:number,a:number,b:number,more:Partial<Hole>={}):Hole=>w(u,half,y0,y1,{balcony:'iron',rail:[a,b],...more});
export const within=(u:number,half:number,y0:number,y1:number,more:Partial<Hole>={}):Hole=>w(u,half,y0,y1,{balcony:'iron',flush:true,...more});
export const glazed=(u:number,half:number,y1:number,colour='ironWhite',more:Partial<Hole>={}):Hole=>d(u,half,y1,{glazed:true,colour,...more});
export const line=(kit:MeshKit,f:Wall,colour:string,y0:number,y1:number,by:number)=>{ kit.material=colour; f.block(0,f.l,y0,y1,0,by); };

/** One of the three houses built alike, nº 31–41: pilasters, segmental heads, a gallery under deep eaves behind one long rail. */
const twin=(belt:number,gallery:number,eaves:number,wall:string,attic:string,ground:Hole[]):Plot=>({length:6.4,
  floors:[belt,gallery-belt,eaves-gallery],
  rows:[ground,
    [w(1.4,.45,belt+1.25,belt+2.45,{rise:.14}),within(3.2,.45,belt+.25,belt+2.5,{rise:.14}),w(5,.45,belt+1.25,belt+2.45,{rise:.14})],
    [1.4,3.2,5].map((u,i)=>w(u,.42,gallery+.12,gallery+1.6,{rise:.38,...(i ? {} : {balcony:'iron',rail:[.06,6.34]})}))],
  look:{wall,topWall:attic,wide:.16},
  draw:({kit,f,y,around,detail})=>{
    line(kit,f,'limeCream',y+belt-.16,y+belt+.12,.05); line(kit,f,'limeCream',y+gallery-.55,y+gallery-.3,.08); line(kit,f,'limeCream',y+gallery-.3,y+gallery,.3);
    kit.material='limeAsh'; around(0,6.4,0,.85,.03);
    if(detail<2) { kit.material='limeCream'; for(const u of [.02,5.96]) { f.block(u,u+.42,y+belt+.12,y+gallery-.55,0,.05); f.block(u-.02+(u>1 ? 0 : .02),u+.42,y+gallery-.8,y+gallery-.55,0,.08); } }
    kit.material='timberDark'; f.block(0,6.4,y+eaves-.22,y+eaves-.08,0,.7);
  }});

const fronts=new Map<number,Front>([
  // 5687, nº 3. White, three plain storeys over a ground floor of grey boards, the top one faced with zinc.
  [1211292070,front({length:6.9,floors:[2.7,3.95,3.35,2.07],
    rows:[[glazed(1.35,.55,2.35,'limeSmoke',{recess:.5}),glazed(3.4,.52,2.4,'limeSmoke'),glazed(5.4,.55,2.42,'limeSmoke')],
      [1.35,3.4,5.4].map(u=>w(u,.55,4.45,6.1,{pane:'plain'})),[1.35,3.4,5.4].map(u=>w(u,.55,7.55,9.15,{pane:'plain'})),
      [1.35,3.4,5.4].map(u=>w(u,.5,10.3,11.4,{pane:'plain'}))],
    look:{wall:'white',low:'limeSmoke',band:'limeSmoke',wide:.09,frame:'limeSmoke'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='slate'; around(0,6.9,10,12.05,.05);
      if(!detail) { kit.material='lead'; for(let u=.45;u<6.8;u+=.75) f.block(u-.015,u+.015,y+11.85,y+12.05,0,.08); }
    }})],
  // 3411, nº 5–9. Ochre, heavy lintels, one balcony in the middle of the top storey, a moulded cornice.
  [326926369,front({length:8.2,floors:[2.85,4.15,5.22],
    rows:[[glazed(1.15,.5,2.4,'limeGrey'),glazed(3.35,.5,2.4,'dark'),glazed(5.6,.5,2.4,'limeGrey')],
      [1.15,3.35,5.6].map(u=>w(u,.46,4.35,6,{grid:[2,3]})),
      [w(1.15,.44,7.9,9.3,{grid:[2,3]}),out(3.35,.46,7.15,9.35,2.25,4.45),w(5.6,.44,7.9,9.3,{grid:[2,3]})]],
    look:{wall:'ochre',band:'limeOld',wide:.2},
    draw:({kit,f,y})=>{ line(kit,f,'limeOld',y+10.7,y+10.95,.06); line(kit,f,'limeOld',y+11.5,y+11.85,.16); line(kit,f,'limeOld',y+11.85,y+12.2,.32); }})],
  // 4472, nº 11–15. Green over a pale ground floor of four doors, two balconies out of four windows.
  [1642949737,front({length:8.7,floors:[2.65,3.75,5.43],
    rows:[[glazed(1.75,.45,2.3),glazed(3.75,.5,2.3),glazed(5.75,.48,2.3),glazed(7.85,.45,2.3,'dark')],
      [1.75,3.75,5.75,7.85].map(u=>w(u,.46,3.9,5.5,{grid:[2,3]})),
      [w(1.75,.44,7.15,8.7,{grid:[2,3]}),out(3.75,.46,6.5,8.8,2.65,4.85),w(5.75,.44,7.15,8.7,{grid:[2,3]}),out(7.85,.46,6.5,8.8,6.75,8.66)]],
    look:{wall:'pitch',low:'limeAsh',band:'limeOld',wide:.2},
    draw:({kit,f,y})=>{ line(kit,f,'limeOld',y+10.1,y+10.3,.06); line(kit,f,'limeOld',y+11,y+11.4,.16); line(kit,f,'limeOld',y+11.4,y+11.8,.32); }})],
  // 4383, nº 17–19. Yellow, a balcony over a balcony in the middle.
  [662618245,front({length:7.8,floors:[3.05,3.2,3],
    rows:[[glazed(1.25,.5,2.3),boards(4,.5,2.4,'timberDark',{fanlight:true}),glazed(6.6,.5,2.3)],
      [w(1.25,.46,4,5.4,{grid:[2,3]}),out(3.95,.5,3.15,5.5,2.6,5.3),w(6.5,.46,4,5.4,{grid:[2,3]})],
      [w(1.25,.44,7.05,8.4,{grid:[2,3]}),out(3.95,.46,6.35,8.45,2.8,5.1),w(6.5,.44,7.05,8.4,{grid:[2,3]})]],
    look:{wall:'yellow',band:'limeGrey',wide:.2},
    draw:({kit,f,y,around})=>{ kit.material='limeAsh'; around(0,7.8,0,.95,.03); line(kit,f,'limeGrey',y+2.93,y+3.12,.05); line(kit,f,'limeCream',y+8.98,y+9.2,.1); }})],
  // 5301, nº 21–25. Dark red between white pilasters, a long window with its rail between the jambs, a dormer.
  [1719800257,front({length:6.3,floors:[3.5,5.65],
    rows:[[boards(1.4,.45,2.75,'timberDark',{fanlight:true}),w(3.1,.48,1.1,2.85,{grid:[2,3]}),w(4.95,.62,1.1,2.85,{grid:[2,3]})],
      [w(1.35,.5,4.6,5.8,{grid:[2,3]}),within(3.15,.5,3.75,5.9),w(4.95,.5,4.6,5.8,{grid:[2,3]})]],
    look:{wall:'red',band:'limeOld',wide:.2},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeAsh'; around(0,6.3,0,.8,.03);
      line(kit,f,'limeOld',y+3.3,y+3.55,.05); line(kit,f,'limeOld',y+8,y+8.2,.06); line(kit,f,'limeOld',y+8.75,y+9.1,.2);
      kit.material='limeOld'; for(const u of [0,5.9]) f.block(u,u+.4,y+3.55,y+8,0,.05);
      // The dormer over the middle window.
      kit.material='red'; f.slab(2.45,3.85,y+9.05,y+10.75,-2.6,-.75);
      kit.material='limeOld'; f.block(2.62,3.68,y+9.3,y+10.55,-.75,-.71);
      kit.material='glass'; f.panel(2.8,3.5,y+9.4,y+10.42,-.69);
      if(!detail) { kit.material='ironWhite'; f.block(3.12,3.18,y+9.4,y+10.42,-.7,-.67); }
      kit.material='tileOld'; f.slab(2.3,4,y+10.75,y+10.9,-2.7,-.55);
    }})],
  // 4218, nº 27–29. Rough stone below, three doors with blinds between white piers behind one balcony on each floor.
  [268688800,front({length:6.4,floors:[2.8,3.1,3.46],
    rows:[[boards(.85,.5,2.2,'timber'),w(2.8,.62,.95,2.2,{grid:[3,1],rollerDrop:.2}),boards(4.95,.5,2.2,'timber')],
      ...[2.95,6].map(y0=>[1.15,3.05,4.95].map((u,i)=>w(u,.6,y0,y0+1.95,{pane:'plain',rollerDrop:.97,...(i ? {} : {balcony:'iron',rail:[.1,6.3]})})))],
    look:{wall:'limeOld',low:'limeSmoke',band:'white',wide:.1,railFinish:'ironWhite'},
    draw:({kit,f,y,detail})=>{
      if(detail<2) for(const at of [2.8,5.9]) { kit.material='limeGrey'; for(const u of [.25,2.15,4.05,5.95]) { f.block(u-.11,u+.11,y+at-.34,y+at-.12,0,.42); f.block(u-.11,u+.11,y+at-.55,y+at-.34,0,.2); } }
      kit.material='white'; for(const at of [2.95,6]) for(const u of [2.1,4]) f.block(u-.27,u+.27,y+at,y+at+1.95,0,.09);
    }})],
  [1176446780,front(twin(3.8,7.65,11.06,'rose','orange',[boards(1.4,.45,3.05,'timberDark',{fanlight:true}),w(3.2,.45,1.6,3.05,{grid:[2,3]}),boards(5,.45,3.05,'timberDark',{fanlight:true})]))],
  [55219941,front(twin(3.05,6.9,9.34,'limeCream','ochre',[boards(1.4,.45,2.4,'timberDark',{fanlight:true}),w(3.2,.45,.95,2.45,{grid:[2,3]}),boards(5,.45,2.4,'timberDark',{fanlight:true})]))],
  [940314530,front(twin(2.8,6.65,10.64,'limeOld','limeFaint',[boards(1.4,.45,2.3,'timberDark',{fanlight:true}),w(3.2,.45,.8,2.25,{grid:[2,3]}),boards(5,.45,2.3,'timberDark',{fanlight:true})]))],
  // 4895, nº 43–45. Peeling whitewash, two doors side by side, a plain rail the whole width under deep dark eaves.
  [2052028179,front({length:5.9,floors:[2.7,2.7,4.92],
    rows:[[roll(1.4,.42,.85,1.95,.97),boards(3.15,.48,2.2,'timberDark',{glazed:true}),boards(4.7,.42,2.2,'timberDark')],
      [roll(1.4,.42,3.6,4.8,.3),within(3.15,.42,2.95,4.85,{pane:'plain'}),roll(4.7,.42,3.6,4.8,.3)],
      [roll(1.4,.4,6,7.15,.3,{balcony:'iron',rail:[.1,5.8]}),w(3.15,.45,5.5,7.2,{pane:'plain'}),roll(4.7,.4,6,7.15,.97)]],
    look:{wall:'limeAsh',band:'limeTan',wide:.18,frame:'timberDark'},
    draw:({kit,f,y})=>{ kit.material='timberDark'; f.block(0,5.9,y+9.95,y+10.15,0,.8); }})],
  // 4911, nº 47–51. Pale blue with a blue plinth, a terrace on paired brackets before the top storey, a parapet of long panels.
  [876225457,front({length:9.6,floors:[3.15,4.05,6.08],
    rows:[[boards(1.7,.45,2.65,'slate',{fanlight:true}),w(5.1,.5,.7,2.75,{grid:[2,3],guard:true}),boards(8.25,.65,2.75,'slate',{fanlight:true})],
      [roll(1.7,.5,4.5,5.85,.97),out(5.1,.45,3.75,5.95,4.05,6.15),roll(8.25,.5,4.5,5.85,.35)],
      [1.7,5.1,8.25].map(u=>roll(u,.5,7.3,9.75,.35))],
    look:{wall:'blue',band:'limeTan',wide:.18},
    draw:({kit,f,y,around,detail})=>{
      kit.material='azulejo'; around(0,9.6,0,1.15,.03);
      kit.material='limeGrey'; f.block(0,9.6,y+6.95,y+7.2,0,.85);
      for(const u of [.3,3.1,3.9,6.3,7.1,9.3]) f.block(u-.17,u+.17,y+6.55,y+6.95,0,.6);
      kit.material='limeAsh'; for(const [a,b] of [[0,.4],[2.95,4.05],[6.15,7.25],[9.2,9.6]]) f.slab(a,b,y+7.2,y+8.2,.6,.82);
      kit.material='iron'; for(const [a,b] of [[.4,2.95],[4.05,6.15],[7.25,9.2]]) {
        for(const at of [7.3,8.05]) f.slab(a,b,y+at,y+at+.05,.69,.73);
        if(detail<2) for(let u=a+.12;u<b;u+=detail ? .6 : .15) f.slab(u-.011,u+.011,y+7.3,y+8.05,.7,.72);
      }
      line(kit,f,'limeAsh',y+11.35,y+11.6,.12); line(kit,f,'limeAsh',y+13.05,y+13.25,.12);
      if(!detail) for(const [a,b] of [[.3,3],[3.5,6.1],[6.6,9.3]]) for(const at of [11.85,12.75]) f.block(a,b,y+at,y+at+.06,0,.05);
    }})],
  // 5284, nº 53–55. Two low storeys, pale blue, two red doors, sills and lintels wider than the windows.
  [2124952317,front({length:7.5,floors:[2.65,3.48],
    rows:[[boards(1.7,.5,2.15,'wine'),boards(4.05,.48,2.15,'wine',{fanlight:true}),roll(6.6,.45,.6,1.9,.97)],
      [1.7,4.05,6.6].map(u=>roll(u,.45,2.95,4.3,.72))],
    look:{wall:'limeGrey',band:'limeSand',wide:.12},
    draw:({kit,f,y})=>{ line(kit,f,'limeSand',y+5.25,y+5.45,.04); kit.material='limeSand'; for(const u of [1.7,4.05,6.6]) for(const [a,b] of [[2.7,2.9],[4.42,4.6]]) f.block(u-.8,u+.8,y+a,y+b,0,.06); }})],
  // 4451, nº 57. Pink of about 1910: a green tiled foot, a great arched window, twin windows over it, a balcony before the last pair.
  [274643444,front({length:6.8,floors:[4.5,4.1,4.2],
    rows:[[boards(.95,.46,2.1,'doorGreen',{fanlight:true}),w(3.3,.86,2.4,3.75,{grid:[4,1],rise:.7}),w(5.65,.34,2.55,3.95,{grid:[2,3],rise:.2})],
      [w(2.5,.46,5.2,7,{grid:[2,3],balcony:'iron',flush:true}),w(4.1,.46,5.2,7,{grid:[2,3],balcony:'iron',flush:true})],
      [w(2.5,.46,8.7,10.55,{grid:[2,3]}),w(4.1,.46,8.7,10.55,{grid:[2,3]})]],
    look:{wall:'rose',band:'limeCream',wide:.18,frame:'limeGrey'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='doorGreen'; around(0,6.8,0,1.65,.03);
      kit.material='limeCream'; around(0,6.8,1.65,1.95,.12);
      // The two lights over the door, and the windows of the basement in the tiled foot.
      f.block(.3,1.6,y+2.3,y+2.5,0,.22); f.block(.38,1.52,y+2.5,y+4.1,0,.06);
      kit.material='glass'; for(const u of [.68,1.22]) f.block(u-.19,u+.19,y+2.6,y+3.95,.05,.075);
      for(const [a,b] of [[2.5,4.1],[5.2,6.2]]) { kit.material='limeCream'; f.block(a-.15,b+.15,y+.35,y+1.5,.02,.07); kit.material='dark'; f.block(a,b,y+.4,y+1.33,.06,.085); if(!detail) { kit.material='iron'; for(let u=a+.12;u<b;u+=.14) f.block(u-.01,u+.01,y+.4,y+1.33,.08,.1); } }
      line(kit,f,'limeCream',y+4.62,y+4.85,.08);
      // The balcony: a slab on brackets, posts of stone, panels of iron.
      kit.material='limeCream'; f.block(.02,6.78,y+8.38,y+8.6,0,.8);
      for(const u of [.3,2.1,4.5,6.4]) f.block(u-.11,u+.11,y+7.9,y+8.38,0,.5);
      for(const u of [.15,1.9,4.7,6.65]) f.slab(u-.12,u+.12,y+8.6,y+9.55,.58,.78);
      kit.material='iron'; for(const [a,b] of [[.27,1.78],[2.02,4.58],[4.82,6.53]]) { for(const at of [8.72,9.4]) f.slab(a,b,y+at,y+at+.04,.66,.7); if(detail<2) for(let u=a+.1;u<b;u+=detail ? .5 : .16) f.slab(u-.011,u+.011,y+8.72,y+9.4,.67,.69); }
      kit.material='brick'; for(const [a,b] of [[.35,1.85],[4.75,6.45]]) f.block(a,b,y+10.95,y+11.35,0,.03);
      line(kit,f,'limeCream',y+11.95,y+12.2,.2); line(kit,f,'limeCream',y+12.45,y+12.75,.45);
      if(!detail) for(let u=.3;u<6.7;u+=.52) f.block(u-.09,u+.09,y+12.2,y+12.45,0,.38);
    }})],
  // 2632, nº 61. About 1985: white slabs, ribbon windows behind bowed parapets of green copper, a garage and a sunk entry.
  [1640728005,front({length:10.2,floors:[2.4,3.1,3,5.41],
    rows:[[{...d(1.6,1.2,2.15),pane:'shutter',colour:'limeSmoke'},{u:5.2,half:1.1,y0:0,y1:2.2,pane:'dark',own:true,recess:1.6}],
      [w(1.75,1.15,3.95,5.05,{grid:[3,1]}),w(4.75,1.45,3.95,5.05,{grid:[4,1]}),w(8.3,.42,3.3,4.65,{rise:.25})],
      [w(1.75,1.15,7.1,8.15,{grid:[3,1]}),w(4.75,1.45,7.1,8.15,{grid:[4,1]}),w(8.3,.42,6.4,7.9)],
      [w(1.65,.6,9.9,11.15,{grid:[2,1]}),...[4.05,5,5.95].map(u=>w(u,.3,9.75,10.55,{rise:.3})),w(8.3,.42,9.8,10.75)]],
    look:{wall:'limeOld',band:'limeOld',wide:.03,frame:'brickRed'},
    draw:({kit,f,y,detail})=>{
      for(const [i,at] of [2.45,5.6].entries()) for(const [a,b,by] of [[.25,3.12,.85],[3.12,6.75-i*.25,.65]]) {
        kit.material='bronzePatina';
        // A bowed parapet, its ends cut back.
        f.slab(a,b,y+at,y+at+.12,.02,by-.12); f.slab(a,b-.3,y+at,y+at+1.38,by-.1,by); f.slab(b-.3,b-.12,y+at,y+at+1.38,by-.3,by-.08); f.slab(b-.12,b,y+at,y+at+1.38,.02,by-.22); f.slab(a,a+.08,y+at,y+at+1.38,.02,by-.05);
        if(!detail) { kit.material='doorGreen'; for(let u=a+.3;u<b-.3;u+=.36) f.block(u-.012,u+.012,y+at+.05,y+at+1.36,by-.01,by+.018); }
      }
      kit.material='bronzePatina'; f.slab(2.98,3.3,y+2.45,y+8.75,.02,.6);
      kit.material='timberDark'; f.slab(.25,3.1,y+8.45,y+8.75,.02,.95); f.slab(3.1,6.5,y+8.45,y+8.75,.02,.75);
      kit.material='bronzePatina'; f.block(7.85,8.75,y+2.55,y+3.25,0,.04);
      kit.material='limeOld'; for(const u of [4.05,5,5.95]) f.block(u-.42,u+.42,y+9.4,y+9.7,0,.28); f.block(7.8,8.8,y+9.4,y+9.72,0,.24);
      f.block(0,3.4,y+8.75,y+13.6,0,.03);
      // Three cornices, one a step over the next.
      for(const [a,b,at] of [[0,3.45,13.35],[3.45,7.1,13.6],[7.1,10.2,13.1]]) { kit.material='timberDark'; f.block(a,b,y+at-.3,y+at,0,.35); kit.material='bronzePatina'; f.block(a,b,y+at,y+at+.16,0,.45); }
      if(!detail) { kit.material='limeSmoke'; for(const at of [2.42,5.55,8.6,11.6]) f.block(7,10.2,y+at-.015,y+at+.015,0,.012); }
    }})],
  // 4893, nº 63–67. An empty house: red plaster coming away, its windows bricked up behind the frames.
  [347595786,front({length:8.1,floors:[2.7,3.6,4],
    rows:[[boards(.9,.46,2.2,'wine'),w(4,.5,.85,1.95,{grid:[2,3]}),boards(6.95,.48,2.2,'timber')],
      [w(.9,.45,3.65,5.1,{grid:[2,3]}),within(4,.47,2.95,5.2,{grid:[2,4]}),w(6.95,.47,3.65,5.1,{grid:[2,3]})],
      [w(.9,.45,6.45,8,{grid:[2,3],balcony:'iron',rail:[.06,8.04]}),w(4,.45,6.45,8,{grid:[2,3]}),w(6.95,.45,6.45,8,{grid:[2,3]})]],
    look:{wall:'red',band:'limeSmoke',wide:.18,frame:'limeTan',railFinish:'rust'},
    draw:({kit,f,y,around})=>{ kit.material='limeDark'; around(0,8.1,0,.7,.03); line(kit,f,'limeDark',y+6.05,y+6.3,.2); }})],
  // 3580, nº 69–71. Green in a grid of white bands, a balcony over a balcony, three dormers, the middle one under a gable.
  [640429369,front({length:12.6,floors:[2.75,3.35,3.4,2.36],
    rows:[[glazed(2.4,.48,2.3,'white'),boards(6,.55,2.4,'doorGreen',{glazed:true}),glazed(9.6,.5,2.6,'white')],
      [w(2.4,.48,4.05,5.5,{grid:[2,3]}),out(6,.5,2.9,5.5,4.85,7.15),w(9.6,.48,4.05,5.5,{grid:[2,3]})],
      [w(2.4,.48,7.15,8.6,{grid:[2,3]}),out(6,.5,6.25,8.75,5,7),w(9.6,.48,7.15,8.6,{grid:[2,3]})],
      [within(6,.45,9.75,11.35)]],
    look:{wall:'green',band:'limeCream',wide:.18},
    draw:({kit,f,y,around,detail})=>{
      kit.material='doorGreen'; around(0,12.6,0,.85,.03);
      kit.material='white'; for(const at of [2.62,6,9.35]) around(0,12.6,at,at+.22,.05);
      for(const u of [.02,4,7.75,12.2]) around(u,u+.36,.85,10.65,.05);
      for(const [a,b] of [[0,4.2],[7.9,12.6]]) { kit.material='white'; f.block(a,b,y+10.65,y+10.85,0,.18); kit.material='lead'; f.block(a,b,y+10.85,y+11,0,.3); }
      // The gable over the middle, then the dormers to each side.
      kit.material='green'; f.slab(4.2,7.9,y+10.6,y+11.7,-2.4,.02);
      const steps=detail ? 3 : 8;
      for(let i=0;i<steps;i++) { const k=(i+.5)/steps; kit.material='green'; f.slab(4.2+1.85*k,7.9-1.85*k,y+11.7+i*1.3/steps,y+11.7+(i+1)*1.3/steps,-2.4,.02); kit.material='white'; for(const s of [0,1]) { const u=s ? 7.9-1.85*k : 4.2+1.85*k; f.slab(u-.2,u+.2,y+11.7+i*1.3/steps,y+11.7+(i+1)*1.3/steps+.12,-2.4,.12); } }
      kit.material='limeCream'; f.block(5.4,6.6,y+11.35,y+11.5,.02,.06);
      for(const u of [2.4,9.6]) {
        kit.material='white'; f.slab(u-.8,u+.8,y+11.85,y+13.2,-2.8,-.12); f.slab(u-.5,u+.5,y+13.2,y+13.5,-2.8,-.06);
        kit.material='glass'; f.panel(u-.45,u+.45,y+12,y+12.95,-.1); kit.material='ironWhite'; if(!detail) f.block(u-.03,u+.03,y+12,y+12.95,-.12,-.07);
        kit.material='tile'; f.slab(u-1,u-.78,y+12.95,y+13.15,-2.8,-.02); f.slab(u+.78,u+1,y+12.95,y+13.15,-2.8,-.02);
      }
    }})],
  // 2137, nº 73–77. Two houses on one plot, white with panels of red brick: the left with deep loggias and a flat brow, the right with one long balcony.
  [531821205,front({length:18.7,floors:[3.4,3.05,3.1,4],
    more:{2:[[],...[0,1,2].map(()=>[])]},
    rows:[[w(.95,.7,2.15,3.05,{pane:'plain'}),glazed(5,1.2,3),{u:8.6,half:1.35,y0:0,y1:2.85,pane:'shop',recess:.3},d(11.05,.42,2.8,{colour:'ironWhite',blind:true}),w(13.9,.95,.05,1.65,{pane:'plain'}),w(16.4,1.3,.05,1.65,{pane:'plain'})],
      ...[3.4,6.45,9.55].map((b,i)=>[w(.95,.6,b+1,b+2.15,{grid:[2,1],...(i ? {rollerDrop:.9} : {})}),
        w(4.6,.95,b+.12,b+2.2,{grid:[2,1],pane:'plain',balcony:'iron',rail:[3.05,6.05],...(i ? {rollerDrop:.9} : {})}),
        {u:9.4,half:2.2,y0:b+.04,y1:b+2.72,pane:'loggia' as const,own:true,recess:1.2,colour:'white'},
        ...(i===1 ? [w(13.55,.52,b+.04,b+1.85,{pane:'plain',rollerDrop:.97,balcony:'iron',rail:[12.8,18.1]}),w(16.5,.52,b+.04,b+1.85,{pane:'plain',rollerDrop:.97})]
          : [13.55,16.5].map(u=>i ? w(u,.42,b+1.05,b+2.3,{grid:[2,1]}) : roll(u,.52,b+.2,b+1.85,.97)))])],
    look:{wall:'white',low:'limeGrey',band:'limeCream',wide:.07,railFinish:'ironWhite'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='brickRed'; around(1.8,3.55,3.5,12.7,.03); around(5.7,6.95,3.5,12.7,.03); kit.material='white'; around(11.9,18.7,2.1,3.42,.02); kit.material='brickRed'; around(14.25,15.8,2.1,12.7,.03);
      kit.material='white'; for(const at of [6.4,9.5]) f.block(0,7,y+at-.1,y+at+.1,0,.05);
      for(const u of [.02,6.98,11.6]) f.block(u,u+.28,y,y+13.4,0,.16);
      // The parapets of the loggias stand out past the wall, the brow over everything.
      for(const at of [3.4,6.45,9.55]) { f.slab(7.26,11.6,y+at-.18,y+at,-.05,.5); f.slab(7.26,11.6,y+at,y+at+1.02,.38,.5); }
      f.slab(0,11.85,y+13.3,y+13.55,-.1,1);
      kit.material='slate'; around(0,11.6,3.02,3.35,.06); around(11.88,18.7,1.75,2.1,.06);
      kit.material='limeGrey'; if(detail<2) for(const u of [13,14.6,16.3,17.9]) f.block(u-.11,u+.11,y+6,y+6.35,0,.42);
    }})],
  // 3964, nº 18 across the street. Tiles of white and green between bands of concrete, a tall strip of glass to the stair.
  [1234839442,front({length:9.7,floors:[4.25,2.85,2.75,3.22],
    more:{2:[[],...[0,1,2].map(()=>[1.5,4.4].map(u=>w(u,.6,.9,2.2)))],4:[[],...[0,1,2].map(()=>[1.6,4.1,6.6].map(u=>w(u,.6,.9,2.2)))]},
    rows:[[w(1.8,.68,2.3,3.5,{pane:'plain',rollerDrop:.5}),glazed(6.25,.5,2.7,'azulejoBlue'),w(8.5,.5,2.35,3.45,{pane:'plain',frame:'timberDark'})],
      [roll(1.8,.72,5.3,6.35,.97),w(6.45,.48,4.45,6.85,{grid:[2,3]}),roll(8.5,.42,5.3,6.35,.8)],
      [w(1.8,.55,8.1,9.15,{pane:'plain'}),w(6.45,.48,7.45,9.6,{grid:[2,3]}),w(8.5,.42,8.1,9,{pane:'plain'})],[]],
    look:{wall:'azulejoWhite',band:'limeDark',wide:.07,frame:'limeDark'},
    draw:({kit,f,y,around})=>{ kit.material='limeDark'; around(0,9.7,0,1,.04); around(0,9.7,4.02,4.42,.06); around(0,9.7,6.9,7.3,.06); around(0,9.7,9.72,10.02,.06); around(0,.32,1,11.3,.05); line(kit,f,'limeCream',y+11.2,y+11.4,.25); }})],
  // 3111, nº 20–22. Blue, a deep blue ground floor, a bay of pale brown with paired windows behind rails.
  [1902092919,front({length:13.9,floors:[3.25,3,4.65],
    rows:[[boards(2.3,1.05,2.6,'timberPale'),w(6.1,.75,1.3,2.8,{grid:[3,1],guard:true,fullGuard:true}),w(11.7,.75,1.3,2.8,{grid:[3,1],guard:true,fullGuard:true})],
      [w(2.3,.75,4.45,5.5,{pane:'plain',rollerDrop:.75}),w(6.1,.75,4.45,5.5,{grid:[2,1]}),w(10,.8,3.45,5.3,{grid:[2,1],balcony:'iron',rail:[9.05,12.95]}),w(12.05,.8,3.45,5.3,{pane:'plain',rollerDrop:.97})],
      [roll(2.3,.75,7.2,8.25,.97),roll(6.1,.75,7.2,8.25,.97),roll(10,.8,6.5,8.25,.97,{balcony:'iron',rail:[9.05,12.95]}),roll(12.05,.8,6.5,8.25,.97)]],
    look:{wall:'azulejo',low:'hotelSpandrel',band:'limeSmoke',wide:.05},
    draw:({kit,f,y,around})=>{ kit.material='limeGrey'; around(0,13.9,2.9,3.3,.12); kit.material='limeTan'; around(9.05,12.95,3.3,10,.04); line(kit,f,'limeSmoke',y+10.05,y+10.4,.12); line(kit,f,'limeSmoke',y+10.4,y+10.85,.3); }})],
]);

export const saragoca510Seeds=[...fronts.keys()];
/** Roofs the laser reads otherwise than the rule: a front eave taken from the wrong row, storeys counted twice on the slope behind. */
const lasers:Record<number,{was?:number;eaves:number;ridge:number;more?:Partial<House>}>={
  940314530:{was:69,eaves:68.2,ridge:70.3},2052028179:{was:68.5,eaves:68,ridge:70.1},640429369:{was:76.1,eaves:75.3,ridge:78.1},
  1902092919:{was:72,eaves:70.58,ridge:74.2},347595786:{eaves:73.22,ridge:74.9},
  626434657:{eaves:72.7,ridge:74.4,more:{floors:1}},2113958964:{eaves:72.4,ridge:74.4,more:{floors:1}},1017426892:{eaves:67.25,ridge:68,more:{floor:64.7,floors:1}},
};
export const saragoca510House=(h:House):House=>{
  const own=lasers[h.seed];
  return !own || h.front || h.lidar?.eaves!==own.was ? h : {...h,...own.more,lidar:{...h.lidar,eaves:own.eaves,ridge:own.ridge}};
};
/** Fronts that go up past the tiles: a parapet, a brow or a gable stands where the eave would. */
const browed=new Set([1211292070,876225457,1640728005,640429369,531821205]);
export const saragoca510=(h:House,look:Look):Look=>{
  if(!fronts.has(h.seed)) return look;
  // The seed may have dealt a strip of quoins between two houses, or a parapet: no picture shows them here.
  const own={...dress(h,look,fronts.get(h.seed)),seam:undefined,parapet:undefined};
  return browed.has(h.seed) ? {...own,roof:{...own.roof,over:.04}} : own;
};
