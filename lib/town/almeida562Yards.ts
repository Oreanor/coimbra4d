import type { House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { boards, w } from './flores483.ts';
import { door, each, head, sheet, shop, type Wall } from './vieira523.ts';
import { rails } from './bandeira540.ts';
import { hull } from './almeida562Shapes.ts';
import { down, recut, type Kit } from './almeida562.ts';

// Rua Doutor António José de Almeida, 2026 (ticket 562): 3246 on Rua Saragoça, 3734 in the yard behind nº 1360, and the sheds of the yards.
// 3246 off the Street View of September 2026. The rest no street shows: roofs off the laser of 2024 and the orthophoto of 2025, doors assumed.
// Heights over the sea, metres along a wall from its left end.

type Roof={eaves:number;ridge:number;slopes:RoofPlane[];groups?:number[][];finish?:'gravel';floor?:number;
  /** The outline cut to the roof, with the old corners whose ground the new ones take. */ ring?:[P[],number[]]};
const flat=(y:number,floor:number,more:Partial<Roof>={}):Roof=>({eaves:y,ridge:y,slopes:[[0,0,y]],finish:'gravel',floor,...more});
const roofs:Record<number,Roof>={
  // 3246: hipped behind the parapet of the street.
  1172192134:{eaves:92.2,ridge:96,slopes:[[-.109,-.561,93.33],[.101,.533,98.66],[-.533,.131,92.17],[.508,-.103,99.54]]},
  // 3734: a ridge from north to south, gables at the ends; the low strip on the north and the east is drawn apart.
  1457103:{eaves:97.2,ridge:100.1,slopes:[[-.612,-.084,94.8],[.626,.104,105.69]],ring:[[[-39.7,-558.6],[-51.15,-560.45],[-52.3,-552.5],[-41.4,-550.7]],[0,1,2,3]]},
  // 2660, 8402: level with the yards above, open to the path below.
  1160280878:flat(86.05,83.6), 2098383646:flat(87.3,83.6),
  // 7723, 5380, 7555, 6867, 7699: a row along the wall of the upper garden. West of 5380 the map takes in a yard.
  1868526982:flat(91.1,87.9), 1785990764:flat(92.15,88.7),
  576710013:{eaves:91.1,ridge:91.6,slopes:[[.037,-.099,91.51]],finish:'gravel',floor:88.6,ring:[[[-150.2,-592.6],[-151.1,-588],[-144.95,-585.7],[-142.6,-590.8]],[0,1,4,5]]},
  258684999:flat(92.7,89.2),
  88031676:{eaves:93.5,ridge:93.95,slopes:[[.046,-.075,93.95]],finish:'gravel',floor:89.9},
  // 4545: one slope down from that wall to the north.
  77414240:{eaves:87.5,ridge:89.4,slopes:[[-.07,.274,89.4]],floor:85.3},
  // 6976; then two pairs, 7359 with 5558 and 5850 with 7557, each pair under two slopes. 7557 was widened to the east between 2023 and 2025.
  1712696790:flat(91.25,85.3),
  534834209:{eaves:91,ridge:93.2,slopes:[[.372,.173,91.41]],floor:88.3},
  796727495:{eaves:91.5,ridge:93.2,slopes:[[-.24,-.108,91.47]],floor:84.2},
  1857507908:{eaves:91.5,ridge:93.3,slopes:[[.29,.137,93.41]],floor:85},
  91191074:{eaves:90.9,ridge:93.1,slopes:[[-.305,-.139,92.11]],floor:85.1,ring:[[[-137.8,-512.5],[-134.7,-520.6],[-140.3,-522.6],[-143.5,-515.1]],[4,1,2,3]]},
  // 2706, 6240, 3470: garages round the court behind 3297; 3470 steps up to the east.
  721227454:flat(96.15,93.6), 1440830531:flat(93.95,91.3),
  1059507210:{eaves:94.45,ridge:95.9,slopes:[[0,0,94.45],[0,0,95.9],[38.96,9.08,-142.6]],groups:[[0],[1,2]],finish:'gravel',floor:92.3},
  1300382849:flat(96.95,94.5), 528323969:flat(97.66,95.2),
  // 6998: a strip between two yards; its low end on the west is left out.
  1241218594:{eaves:93,ridge:93.4,slopes:[[.064,-.133,93.38]],finish:'gravel',floor:87.6,ring:[[[-76.5,-486.8],[-87,-492.3],[-88.2,-489.95],[-86.5,-489.1],[-77.4,-484.5]],[0,1,2,4,5]]},
};
/** The wall each front is measured on. */
const STREET:Record<number,number>={1457103:1,796727495:3,1857507908:3,91191074:3,77414240:4};
const shape=(h:House):House=>{
  const to=roofs[h.seed], r=h.outline; if(!to || !r || h.front || h.lidar?.compound || h.lidar?.parts) return h;
  const own:House={...h,...(to.floor && down(h,to.floor)),lidar:{eaves:to.eaves,ridge:to.ridge,compound:{slopes:to.slopes,groups:to.groups ?? [to.slopes.map((_,i)=>i)],...(to.finish && {finish:to.finish})}}};
  return to.ring ? recut(own,to.ring[0],to.ring[1]) : own;
};
export const almeida562YardsHouse=(h:House):House=>{ const made=shape(h), y=made===h ? undefined : head(made,STREET[h.seed] ?? 0); return y===undefined ? made : {...made,lidar:{...made.lidar!,eaves:y}}; };

/** A solid on a flat plan, its corners [along the wall, out from it] in any order round. */
const solid=(kit:Kit,f:Wall,plan:[number,number][],y0:number,y1:number)=>{
  const area=plan.reduce((sum,[u,d],i)=>{ const [a,b]=plan[(i+1)%plan.length]; return sum+u*b-a*d; },0); hull(kit,f,area>0 ? [...plan].reverse() : plan,y0,y1); };
/** A corner of the map on the axes of a wall. */
const onWall=(f:Wall,[x,z]:P):[number,number]=>{ const o=f.point(0,0), e=f.point(1,0), [a,b]=[x-o[0],z-o[1]]; return [a*(e[0]-o[0])+b*(e[1]-o[1]),a*f.n[0]+b*f.n[1]]; };

// ---- 3246: white with crimson panels, three bays between piers, a stepped parapet -------------------------------------
const RED='limeCrimson', CASE={grid:[2,2] as const,frame:'white'};
/** A balcony with rounded ends, its breast solid but for a piece of iron from p to q. */
const cradle=(kit:Kit,f:Wall,a:number,b:number,p:number,q:number,foot:number,top:number,detail:number)=>{
  const turn=(u:number,s:number)=>[[u,0],[u+s*.16,.5],[u+s*.5,.78]] as [number,number][], inner=(u:number,s:number)=>[[u+s*.1,0],[u+s*.24,.45],[u+s*.52,.68]] as [number,number][];
  kit.material='white'; solid(kit,f,[...turn(a,1),...turn(b,-1).reverse()],foot,foot+.16); solid(kit,f,[[a+.3,0],[a+.6,.45],[b-.6,.45],[b-.3,0]],foot-.22,foot);
  for(const [u,s] of [[a,1],[b,-1]] as const) { const o=turn(u,s), i=inner(u,s); for(let k=0;k<2;k++) solid(kit,f,[o[k],o[k+1],i[k+1],i[k]],foot+.16,top); }
  for(const [m,n] of [[a+.5,p],[q,b-.5]]) if(n>m) f.slab(m,n,foot+.16,top,.68,.78);
  kit.material='iron'; if(detail<2) rails(f,p,q,foot+.16,top,.74,detail,.12);
};
const f3246=(h:House)=>sheet(h,[86.2,89.6,92.2],{0:[
    boards(1.5,.36,85.1,RED,{y0:-99}),shop(3.6,.7,85.15),door(4.95,.45,85.15,{recess:.5}),shop(6.25,.6,85.15),shop(7.95,.75,85.15),shop(9.6,.65,85.15),
    ...each([1.08,1.92,2.76,7.5,8.4,9.3],u=>w(u,.31,87.25,88.7,CASE)),w(5.15,.52,86.5,88.7,CASE),
    ...[1.08,2.76,7.5,8.4].map(u=>w(u,.31,90.9,92.05,CASE)),w(1.92,.31,90.15,92.05,CASE),w(9.3,.31,90.15,92.05,CASE),w(5.15,.52,90.65,92.05,CASE)]},
  {wall:'white',band:'white',wide:.02},
  ({kit,f,v,detail})=>{ const L=f.l, top=v(93.5);
    kit.material='white'; f.slab(0,L,v(92.12),top,-.22,.05); f.slab(-.02,L+.02,top,top+.1,-.26,.12); // the parapet
    f.slab(3.5,7,top,v(93.85),-.22,.1); solid(kit,f,[[4.35,-.2],[4.35,.16],[5.95,.16],[5.95,-.2]],v(93.85),v(94.1));
    for(const [a,b] of [[0,.45],[3.35,3.92],[6.52,7.1],[L-.45,L]]) { f.block(a,b,v(85.6),top,0,.16); f.slab(a-.05,b+.05,v(93.45),v(93.72),-.24,.2); }
    f.block(0,L,v(85.25),v(85.6),0,.14); // the ledge over the shops
    kit.material='limeAsh'; f.block(0,L,v(82),v(82.68),0,.05);
    kit.material=RED; for(const [a,b,y0,y1] of [[.55,3.25,85.75,86.65],[7.2,L-.55,85.75,86.65],[.7,3.1,89.2,89.45],[7.3,L-.7,89.2,89.45],[.55,3.25,92.5,93.15],[7.2,L-.55,92.5,93.15],[3.95,6.5,85.7,86.05]]) f.block(a,b,v(y0),v(y1),0,.06);
    for(const [a,b] of [[3.95,4.42],[5.9,6.5]]) f.block(a,b,v(87.25),v(93.4),0,.08);
    f.block(4.75,5.6,v(89.1),v(90.05),0,.06); kit.material=RED; f.slab(4.6,5.72,v(92.55),v(93.62),0,.15);
    cradle(kit,f,.35,3.4,1.5,2.75,v(89.95),v(90.8),detail); cradle(kit,f,6.95,10.4,8.65,9.85,v(89.95),v(90.8),detail); cradle(kit,f,3.6,6.85,5,6.2,v(86.3),v(87.15),detail); });

// ---- 3734: an old house in the yard, plain and white; only its roof is known ------------------------------------------
const SASH={grid:[2,3] as const,frame:'white'};
const f3734=(h:House)=>sheet(h,[92.7,95.2,97.2],{
    2:[...each([1.6,3.5,7.5,9.4],u=>w(u,.45,93.5,94.85,SASH)),boards(5.5,.5,94.95,'doorGreen',{y0:92.75}),...each([1.6,3.5,5.5,7.5,9.4],u=>w(u,.45,95.45,96.75,SASH))],
    1:each([2.2,5.4],u=>w(u,.45,95.45,96.75,SASH)),3:[2,5].flatMap(u=>[w(u,.45,93.5,94.85,SASH),w(u,.45,95.45,96.75,SASH)]),0:each([2.5,5.7,8.9],u=>w(u,.45,95.45,96.75,SASH))},
  {wall:'limeCream',band:'white',wide:.14},
  ({kit,f,v})=>{ // the low strip: its roof at 94, on the wall that looks north
    const at=(r:P[])=>r.map(p=>onWall(f,p)), strip=at([[-51.15,-560.45],[-50.9,-561.6],[-39.6,-559.7],[-39.7,-558.6]]), bump=at([[-39.6,-559.7],[-37.2,-559.3],[-37.2,-556.6],[-40,-557.1]]);
    for(const [of,y0,y1] of [['limeCream',87.5,93.88],['limeAsh',93.88,94]] as const) { kit.material=of; solid(kit,f,strip,v(y0),v(y1)); solid(kit,f,bump,v(y0),v(y1)); } },{},1);

// ---- the sheds ------------------------------------------------------------------------------------------------------
const garages=(us:readonly number[],top:number,half=1.1):Hole[]=>each(us,u=>boards(u,half,top,'limeSmoke',{y0:-99,walk:'limeAsh'}));
const leaf=(u:number,top:number,y0=-99)=>boards(u,.42,top,'timberWorn',{y0});
const shed=(h:House,levels:number[],rows:Record<number,Hole[]>,wall='limeAsh',draw?:Parameters<typeof sheet>[4])=>sheet(h,levels,{...Object.fromEntries(h.outline!.map((_,k)=>[k,[]])),...rows},{wall,band:wall,wide:.04,lowerStoreys:0},draw,{},STREET[h.seed] ?? 0);
const SMALL={grid:[2,1] as const,frame:'white'};
const sheets:Record<number,(h:House)=>Front>={
  1172192134:f3246, 1457103:f3734,
  1160280878:h=>shed(h,[86],{0:garages([1.7,4.4,7.1,9.8,12.3],85.65)}),
  2098383646:h=>shed(h,[87.3],{3:[leaf(1.45,85.65)]},'limeOld'),
  1868526982:h=>shed(h,[91.1],{1:garages([1.85],90.1)}),
  576710013:h=>shed(h,[91.1],{1:[leaf(1.2,90.7),w(3.6,.5,89.6,90.6,SMALL)]},'limeOld'),
  1785990764:h=>shed(h,[92.1],{0:garages([1.95],90.95)}),
  258684999:h=>shed(h,[92.7],{3:[leaf(1.5,91.3)]},'limeCream'),
  88031676:h=>shed(h,[93.5],{1:garages([2.05],92.2)}),
  77414240:h=>shed(h,[87.5],{4:[leaf(1.6,87.25),w(4.2,.45,86.2,87.2,SMALL)]},'limeOld'),
  1712696790:h=>shed(h,[88.4,91.2],{3:garages([1.4,3.9],87.6,1.05),1:[leaf(2.4,90.5,88.5)]}),
  534834209:h=>shed(h,[91],{0:[leaf(2.3,90.4)]},'limeOld'),
  796727495:h=>shed(h,[88.6,92],{3:[...garages([1.7,4.7],86.6,1.15),...each([1.7,4.7],u=>w(u,.5,89.7,90.8,SMALL))],1:[leaf(3.2,90.9,88.9)]},'limeOld'),
  1857507908:h=>shed(h,[88.9,92],{3:[...garages([1.6,4.3],87.4,1.1),...each([1.6,4.3],u=>w(u,.5,89.8,90.9,SMALL))],1:[leaf(3,91.1,89.1)]},'limeOld'),
  91191074:h=>shed(h,[88.9,91],{3:[...garages([1.7,4.5],87.5,1.1),...each([1.7,4.5],u=>w(u,.5,89.7,90.7,SMALL))]},'limeOld'),
  721227454:h=>shed(h,[96.1],{0:[],3:garages([1.4,4,6.6],95.75),4:garages([2.9,5.5,8.1],95.75)},'limeAsh',({kit,f,v})=>{
    // the court before the doors is banked up over the yards below
    kit.material='limeAsh'; solid(kit,f,([[-76.9,-566.6],[-80.8,-554.3],[-79.2,-552.6],[-71,-552],[-68.3,-563]] as P[]).map(p=>onWall(f,p)),v(89.5),v(93.6)); }),
  1440830531:h=>shed(h,[93.9],{0:[leaf(2.4,93.4),w(5.2,.5,92.3,93.3,SMALL),leaf(8.4,93.4)]},'limeCream'),
  1059507210:h=>shed(h,[94.4],{0:garages([1.5,4.1,6.7,9.3,12],94.15)}),
  1300382849:h=>shed(h,[96.9],{2:garages([2.8],96.55)}),
  528323969:h=>shed(h,[97.6],{0:garages([2,4.7,7.3],97.3)}),
  1241218594:h=>shed(h,[93],{1:[leaf(1.3,89.7)]},'limeOld'),
};
export const almeida562YardsSeeds=Object.keys(sheets).map(Number);
export const almeida562Yards=(h:House,look:Look):Look=>{
  const own=sheets[h.seed]; if(!own || h.front || !h.lidar?.compound) return look;
  const made={...dress(h,look,own(h)),seam:undefined,parapet:undefined};
  return h.seed===1172192134 ? {...made,roof:{...made.roof,over:.02}} : made; // its eave lies behind the parapet
};
