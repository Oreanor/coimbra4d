import { Vector3 } from 'three';
import type { House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { boards, w } from './flores483.ts';
import { head, pane, sheet, type Wall } from './vieira523.ts';
import { roofHeight } from './roofPlanes.ts';
import { poly, rails } from './bandeira540.ts';
import { along, cornice, down, low, post, recut, type Kit } from './almeida562.ts';
import { hull } from './almeida562Shapes.ts';
import { onLine591 } from './jesus591Line.ts';

// Rua Frei Tomé de Jesus, 2026 (ticket 591): the blocks of the 1950s. South side 1720, 1744, 2607, 1921, north side 2047, 941, 463.
// Fronts off the Street View of June 2026, the west side of 2047 of September 2026, each frame laid flat on its wall. Roofs and the lines the walls
// stand on off the laser of 2024. Heights over the sea, metres along a wall from its left end. See dossiers/today/rua-frei-tome-de-jesus/591.md.

type Roof={eaves:number;ridge:number;slopes:RoofPlane[];groups?:number[][];floor?:number};
const roofs:Record<number,Roof>={
  // 1720, 1744, 2607: one long roof over the three, hipped at both ends.
  1889165414:{eaves:92.1,ridge:95.2,slopes:[[-.166,.518,91.31],[.158,-.473,98.63],[-.52,-.158,92.2]]},
  724367566:{eaves:92.1,ridge:95.2,slopes:[[-.156,.5,91.46],[.15,-.491,98.57]]},
  1263718849:{eaves:92.1,ridge:95.1,slopes:[[-.157,.514,91.2],[.167,-.531,99.34],[.51,.16,100.1]]},
  483313297:{eaves:91.4,ridge:94.4,slopes:[[.089,.493,90.45],[-.108,-.54,98.68],[-.534,.1,91.21],[.53,-.1,100.7]]},
  // 2047: the last is the steeper half of the north slope, the four before it turn round the tower and keep its eave level.
  237694932:{eaves:91.2,ridge:95,slopes:[[-.1,-.56,90.6],[-.159,.438,98.13],[.577,.289,95.23],[-.49,.085,98.5],[.42,-.42,92.1],[.087,-.492,90.9],[.287,-.41,91.59],[.433,-.25,92.44],[.498,-.044,93.29],[-.455,.668,102.05]],groups:[[0,1,2,3,4,5,6,7,8],[0,9,2,3,4,5,6,7,8]],floor:77.2},
  414539515:{eaves:91.1,ridge:94.6,slopes:[[-.091,-.513,90.56],[.088,.515,99.22],[.432,-.011,91.16],[-.342,-.029,97.17]],floor:76.3},
  // 463: the slopes are flatter over the eave of the street; on the east a wing with a hip of its own.
  307012010:{eaves:87.1,ridge:89.9,slopes:[[.179,-.588,85.98],[-.163,.55,93.61],[.033,-.12,86.8]],groups:[[0,1],[2,1]],floor:74.7},
};
/** 2047: the round tower on the corner, the middle and the radius of its wall and the corners it is cut into. */
const TOWER:P=[-222.8,-646.6], R=2.3, OVER=.45;
/** Where its wall turns, from the west round to the south: short pieces, and one wide enough for each window. */
const TURNS=[210,202,178,171.5,165,158.5,152,145.5,139,132,108,102.5,97.5,79.5];
const ring=(r:number,turn:number):P=>[TOWER[0]+r*Math.cos(turn*Math.PI/180),TOWER[1]+r*Math.sin(turn*Math.PI/180)];
const lipped=(h:House):House=>({...h,eaves:h.outline!.slice(0,6).map((a,i)=>{ const b=h.outline![i+1]; return [i,0,Math.hypot(b[0]-a[0],b[1]-a[1])] as [number,number,number]; })});
const shape=(given:House):House=>{
  const to=roofs[given.seed]; if(!to || !given.outline || given.front || given.lidar?.compound || given.lidar?.parts) return given;
  const h=onLine591(given), r=h.outline!;
  const own:House={...h,...(to.floor && down(h,to.floor)),lidar:{eaves:to.eaves,ridge:to.ridge,compound:{slopes:to.slopes,groups:to.groups ?? [to.slopes.map((_,i)=>i)]}}}, f=along(r[0],r[1]), all=r.map((_,i)=>i);
  switch(h.seed) {
    case 1889165414: return recut(own,[f.at(0,1.75),f.at(f.l,1.75),...r.slice(2)],all,h.open);
    case 724367566: return recut(own,[f.at(0,1.8),f.at(f.l,1.8),...r.slice(2)],all,h.open);
    case 1263718849: return recut(own,[f.at(0,2.5),f.at(12.1,2.5),[-176.6,-623],...r.slice(3)],all,h.open);
    // 1921: the corner on the west is round
    case 483313297: return recut(own,[f.at(.9,1.85),...Array.from({length:10},(_,i)=>{ const t=i*Math.PI/18; return f.at(14.68+1.17*Math.sin(t),3.02-1.17*Math.cos(t)); }),f.at(15.85,5.85),...r.slice(3)],[0,...Array<number>(10).fill(1),2,3,4,5,6,7],undefined);
    // the tiles run out over the smooth wall; round the tower f2047 draws them
    case 237694932: return lipped(recut(own,[ring(R,75),f.at(14.1,1.15),[-208.2,-654.5],r[3],r[4],r[5],...TURNS.map(t=>ring(R,t))],[0,1,2,3,4,5,...TURNS.map(t=>t>170 ? 6 : t>140 ? 7 : 8)],undefined));
    case 414539515: return recut(own,[f.at(-.6,.8),f.at(18.8,.8),...r.slice(2)],all,h.open);
    case 307012010: { const g=along(r[0],r[1]), pitch=(y:number,into:number,run:number):RoofPlane=>[g.t[0]*run+g.t[1]*into,g.t[1]*run-g.t[0]*into,y];
      const c=own.lidar!.compound!, n=c.slopes.length;
      return recut({...own,lidar:{...own.lidar!,compound:{slopes:[...c.slopes,pitch(110.5,0,-.6),pitch(68.6,0,.6),pitch(96.8,-.6,0)],groups:[[0,1,n],[2,1,n],[n+1,n,n+2,0]]}}},[f.at(0,.7),f.at(39.6,.7),...r.slice(2)],all,h.open); }
  }
  return own;
};
export const jesus591House=(h:House):House=>{ const made=shape(h), y=made===h ? undefined : head(made); return y===undefined ? made : {...made,lidar:{...made.lidar!,eaves:y}}; };

// ---- small parts ------------------------------------------------------------------------------------------------
type Tray={out?:number;of:string;cope?:string;/** height of the solid breast */ breast?:number;/** the bar over the breast: how high, and of what */ bar?:number;iron?:boolean;brackets?:readonly number[]};
/** A balcony: a slab, a solid breast with a coping, a bar standing free over it, brackets under it. */
const tray=(kit:Kit,f:Wall,a:number,b:number,foot:number,detail:number,{out=1,of,cope='white',breast=.72,bar=1.02,iron=false,brackets=[]}:Tray)=>{
  kit.material=cope; f.slab(a,b,foot-.16,foot+.02,-.02,out); if(detail<2) f.slab(a+.1,b-.1,foot-.3,foot-.16,-.02,out*.7);
  kit.material=of; f.slab(a,b,foot+.02,foot+breast,out-.1,out); for(const u of [a,b-.1]) f.slab(u,u+.1,foot+.02,foot+breast,0,out-.1);
  kit.material=cope; f.slab(a-.03,b+.03,foot+breast,foot+breast+.07,out-.14,out+.04); for(const u of [a-.03,b-.08]) f.slab(u,u+.11,foot+breast,foot+breast+.07,0,out-.14);
  const t=foot+bar; kit.material=iron ? 'iron' : cope; const s=iron ? .04 : .11;
  if(detail<2 || !iron) { f.slab(a,b,t-s,t,out-.1,out-.1+(iron ? .04 : .12)); for(const u of [a,b-s]) f.slab(u,u+s,t-s,t,0,out-.1); for(const u of iron ? [a,(a+b)/2,b-.04] : [a,(a+b)/2-.1,b-.2]) f.slab(u,u+(iron ? .04 : .2),foot+breast+.05,t-s,out-.1,out-.02); }
  kit.material=cope; if(detail<2) for(const u of brackets) { f.slab(u-.11,u+.11,foot-.34,foot-.16,0,out*.85); f.slab(u-.11,u+.11,foot-.6,foot-.34,0,out*.45); }
};
/** A straight flight from a door down to the forecourt between two walls. */
const flight=(kit:Kit,f:Wall,u:number,top:number,foot:number,detail:number,of:string,wide=.72)=>{
  const n=Math.max(4,Math.round((top-foot)/.18)), run=.3; kit.material='limeSmoke';
  for(let i=0;i<n;i++) f.slab(u-wide,u+wide,foot-.6,top-(i*(top-foot)/n),i ? .9+(i-1)*run : 0,.9+i*run);
  kit.material=of; const deep=.9+(n-1)*run, side=[[0,foot-.6],[deep,foot-.6],[deep,foot+.45],[.95,top+.5],[0,top+.5]] as const;
  for(const a of [u-wide-.22,u+wide]) { const at=(k:number)=>side.map(([d,y])=>{ const [x,z]=f.point(k,d); return new Vector3(x,y,z); }); kit.loft(at(a),at(a+.22),[true,true]); }
};
/** A small light of the basement drawn on the plinth. */
const light=(kit:Kit,f:Wall,u:number,half:number,y0:number,y1:number,at:number,bars:number,frame='white')=>{ pane(kit,f,u,half,y0,y1,at,frame); kit.material=frame; for(let i=1;i<bars;i++) { const x=u-half+2*half*i/bars; f.block(x-.02,x+.02,y0,y1,at+.03,at+.06); } f.block(u-half,u+half,(y0+y1)/2-.02,(y0+y1)/2+.02,at+.03,at+.06); };
/** Wrought iron of long loops: one bar that runs up and down between two rails and turns round at each end. */
const loops=(kit:Kit,f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number,step=.24)=>{
  kit.material='iron'; f.slab(a,b,y1-.04,y1,at-.025,at+.025); f.slab(a,b,y0,y0+.03,at-.015,at+.015); if(detail>1) return;
  const n=Math.max(1,Math.round((b-a)/step)), s=(b-a)/n, r=s/2, lo=y0+.09+r, hi=y1-.09-r, m=detail ? 2 : 4, t=.014; for(let i=0;i<=n;i++) f.slab(Math.max(a,a+s*i-t),Math.min(b,a+s*i+t),lo,hi,at-t,at+t);
  for(let i=0;i<n;i++) { const up=i%2===0, c=a+s*(i+.5), y=up ? hi : lo, q=(k:number,o:number)=>{ const g=Math.PI*k/m; return [c-(r+o)*Math.cos(g),y+(up ? 1 : -1)*(r+o)*Math.sin(g)] as [number,number]; };
    for(let k=0;k<m;k++) { const four=[q(k,-t),q(k+1,-t),q(k+1,t),q(k,t)]; poly(kit,f,up ? four.reverse() : four,at-t,at+t); } }
};
/** A low wall before the garden with posts and a rail or a railing on it. */
const fence=(kit:Kit,f:Wall,runs:readonly (readonly [number,number])[],y0:number,y1:number,at:number,detail:number,of='limeAsh',grille:'bar'|'rails'|'none'='bar')=>{
  for(const [a,b] of runs) { low(kit,f,a,b,y0,y1,at,of); const n=Math.max(1,Math.round((b-a)/4)); if(grille==='none') continue;
    for(let i=0;i<=n;i++) { const u=a+.2+(b-a-.4)*i/n; post(kit,f,u-.2,u+.2,y0,y1+.5,at+.04,of); }
    kit.material='iron'; if(detail<2) { if(grille==='rails') rails(f,a+.3,b-.3,y1+.1,y1+.62,at-.1,detail,.22); else f.slab(a+.3,b-.3,y1+.26,y1+.33,at-.16,at-.09); } }
};
const string=(kit:Kit,f:Wall,y:number,of='white',by=.05,a=0,b=f.l)=>{ kit.material=of; f.block(a,b,y-.06,y+.06,0,by); };
const LATTICE={grid:[2,4] as const,frame:'white'}, TRIPLE={grid:[3,4] as const,frame:'white'}, CASE={grid:[2,2] as const,frame:'white'};

/** A plastered chimney behind a wall: its middle along the wall and behind it, half its sides, its top (laser of 2024). */
const stack=(kit:Kit,f:Wall,[u,d,a,b,top]:readonly [number,number,number,number,number],of='limeCream')=>{ kit.material=of; f.slab(u-a,u+a,top-3.6,top-.12,-d-b,-d+b); kit.material='limeSmoke'; f.slab(u-a-.08,u+a+.08,top-.12,top,-d-b-.08,-d+b+.08); };
/** Dark wood between a light and the plaster. */
const casing=(f:Wall,o:Hole,v:(y:number)=>number)=>{ const [a,b,p,q]=[o.u-o.half,o.u+o.half,v(o.y0),v(o.y1)]; f.slab(a,a+.055,p,q,-.14,-.02); f.slab(b-.055,b,p,q,-.14,-.02); f.slab(a,b,q-.055,q,-.14,-.02); };

// ---- 1720, 1744, 2607: three blocks of one design, a flight to the door, balconies with a bar over the breast ---------------------
const LEVELS=[81.85,85.2,88.6,92.1];
type Side={wall:string;foot:string;dado:number;cols:number[];at:number;low:Hole[];trays:[number,number][];breast:string;wide:number};
const SIDES:Record<number,Side>={
  1889165414:{wall:'limeMint',foot:'limeTan',dado:80.66,cols:[2.95,5.35,7.95,10.15,12.4,15,17.7],at:3,trays:[[4.6,8.75],[11.15,15.8]],breast:'limeCream',wide:.11,
    low:[...[2.95,5.35].map(u=>w(u,.46,80.5,81.6,CASE)),boards(7.9,.46,81.6,'doorRed',{y0:-99}),...[12.4,15].map(u=>w(u,.44,80.75,81.6,CASE)),boards(17.75,.46,81.65,'timberDark',{y0:-99})]},
  724367566:{wall:'limeSalmon',foot:'limeDove',dado:81,cols:[2.25,4.65,7.35,9.75,11.95,14.55,17.25],at:3,trays:[[3.9,8.1],[11.2,15.4]],breast:'limeSalmon',wide:.04,
    low:[2.25,4.65,7.35,11.95,14.55,17.25].map(u=>w(u,.5,81.05,81.7,CASE))},
};
const row=(h:House):Front=>{ const s=SIDES[h.seed], d=s.cols[s.at], rest=s.cols.filter((_,i)=>i!==s.at), on=(u:number)=>s.trays.some(([a,b])=>u>a && u<b);
  return sheet(h,LEVELS,{0:[...s.low,boards(d,.5,84.3,'white',{y0:81.9,raisedEntry:true,fanlight:true,entryLeaf:'lowFanlight',...(h.seed===1889165414 && {colour:'doorRed'})}),
    ...rest.map(u=>w(u,.46,83.03,84.35,LATTICE)),...s.cols.flatMap(u=>[86.35,89.7].map(y=>w(u,.46,on(u) ? y-.6 : y,y+1.35,LATTICE)))]},
    {wall:s.wall,band:'white',wide:s.wide},
    ({kit,f,v,detail})=>{ const L=f.l, E=head(h)!;
      kit.material=s.foot; const gaps=s.low.filter(o=>o.y0<-9).map(o=>[o.u-o.half-.05,o.u+o.half+.05]), ends=[0,...gaps.flat(),L]; for(let i=0;i<ends.length;i+=2) f.block(ends[i],ends[i+1],v(78),v(Math.min(s.dado,80.4)),0,.03);
      // where it rises past the sills it stops at the frames of the basement windows
      const clear=[0,...s.low.filter(o=>o.y0<s.dado).flatMap(o=>[o.u-o.half-.13,o.u+o.half+.13]),L]; if(s.dado>80.45) for(let i=0;i<clear.length;i+=2) f.block(clear[i],clear[i+1],v(80.4),v(s.dado),0,.03);
      string(kit,f,v(81.82)); string(kit,f,v(85.18));
      kit.material='white'; for(const u of rest) f.block(u-.62,u+.62,v(82.92),v(83),0,.13); for(const u of s.cols.filter(u=>!on(u))) for(const y of [86.35,89.7]) f.block(u-.62,u+.62,v(y)-.11,v(y)-.03,0,.13);
      for(const [a,b] of s.trays) for(const y of [85.75,89.12]) tray(kit,f,a,b,v(y),detail,{of:s.breast,cope:s.breast==='limeCream' ? 'limeCream' : 'white'});
      flight(kit,f,d,v(81.9),v(79.5),detail,s.breast==='limeCream' ? 'limeSmoke' : 'limeAsh');
      cornice(kit,f,0,L,v(E),.3,'limeCream',.35); kit.material='white'; f.slab(L-.3,L-.2,v(79.5),v(E)-.3,.02,.1);
      if(h.seed===1889165414) { stack(kit,f,[2,9.85,.75,.55,v(95.4)]); stack(kit,f,[19.7,9.7,.85,.85,v(96.2)]); }
      fence(kit,f,[[0,d-.9],[d+.9,L]],78.2,80.4,5,detail,'limeAsh','none'); }); };
const WIDE={grid:[3,3] as const,frame:'white'};
const f2607=(h:House)=>sheet(h,LEVELS,{0:[...([[1.9,.5],[5,.68],[7.5,.68],[10.6,.48]] as const).flatMap(([u,half],i)=>[83.03,86.45,89.85].map((y,k)=>w(u,half,k && (i===1 || i===2) ? y-.6 : y,y+1.25,half>.6 ? WIDE : LATTICE)))]},
  {wall:'limeSteel',band:'white',wide:.03},
  ({kit,f,v,detail})=>{ const L=f.l, E=head(h)!; kit.material='limeDove'; f.block(0,L,v(78),v(81.75),0,.05); string(kit,f,v(81.8),'limeIce',.07); for(const [u,half] of [[1.9,.36],[5,.66],[7.5,.66],[10.6,.42]] as const) light(kit,f,u,half,v(81.08),v(81.66),.05,half>.5 ? 3 : 2); string(kit,f,v(85.18),'limeDove',.03);
    kit.material='white'; for(const [u,half] of [[1.9,.5],[5,.68],[7.5,.68],[10.6,.48]] as const) for(const y of u===5 || u===7.5 ? [83.03] : [83.03,86.45,89.85]) f.block(u-half-.18,u+half+.18,v(y)-.11,v(y)-.03,0,.14);
    for(const y of [85.75,89.15]) tray(kit,f,4,8.7,v(y),detail,{of:'limeSteel',cope:'limeDove'}); stack(kit,f,[0,9,.8,.6,v(95.8)]);
    cornice(kit,f,0,L,v(E),.3,'limeCream',.35); kit.material='white'; for(const u of [.3,L-.35]) f.slab(u,u+.1,v(79.5),v(E)-.3,.02,.1);
    fence(kit,f,[[0,L]],78.2,79.95,5.1,detail,'limeAsh','none'); });

// ---- 1921: pale green with a round corner, three balconies on white brackets, a strip of glass over the stair ------------------------
const f1921=(h:House)=>sheet(h,[81.2,84.3,87.6,91.4],{0:[...([[2.15,.6],[5.8,.55],[9.1,.55],[13,.66]] as const).flatMap(([u,half],i)=>[81.85,85.05,88.35].map((y,k)=>w(u,half,(i===1 || i===2) && (k || i===2) ? y-.7 > [81.2,84.3,87.6][k] ? y-.7 : [81.2,84.3,87.6][k]+.02 : y,y+1.3,LATTICE)))],
  ...Object.fromEntries([1,2,3,4,5,6,7,8,9,10,12].map(k=>[k,[]])),11:[...[85.05,88.35].map(y=>w(.68,.38,y,y+1.25,CASE)),boards(.68,.4,83.4,'timberDark',{y0:81.5,raisedEntry:true})],
  // the yard behind the low neighbour is not seen: its windows are set here, or 3 cm of the floor would move them
  15:[w(4.4,.5,82.15,83.4,CASE),...[1.6,4.4,7.2].flatMap(u=>[85.25,88.55].map(y=>w(u,.5,y,y+1.25,CASE)))]},
  {wall:'limeCelery',band:'limeCelery',wide:.03},
  ({kit,f,side,v,detail})=>{ const E=head(h)!, L=f.l; stack(kit,f,[1.5,10.95,.65,.4,v(94.3)]); for(let k=0;k<13;k++) { const g=side(k); kit.material='limeIce'; if(k<11) g.block(k ? -.006 : 0,g.l+.006,v(77.5),v(80.9),0,.03); cornice(kit,g,0,g.l,v(E),.2,'limeCelery',.3); }
    kit.material='limeAsh'; for(const [u,half] of [[2.15,.6],[13,.66]] as const) for(const y of [81.85,85.05,88.35]) f.block(u-half-.22,u+half+.22,v(y)-.12,v(y)-.03,0,.14);
    for(const y of [84.35,87.72]) tray(kit,f,4.1,10.5,v(y),detail,{of:'limeCelery',cope:'limeAsh',breast:.62,bar:.95,iron:true,brackets:[5.1,6.6,8.6,10]}); tray(kit,f,7.9,10,v(81.28),detail,{of:'limeCelery',cope:'limeAsh',breast:.5,bar:.78,iron:true,brackets:[9]});
    for(const u of [2.15,5.8,9.1,13]) light(kit,f,u,.4,v(79.75),v(80.35),.03,2);
    const g=side(12), u=Math.min(1.3,g.l-.5); kit.material='limeCelery'; g.block(u-.42,u+.42,v(83.95),v(90.4),0,.03); pane(kit,g,u,.26,v(84.1),v(90.2),.03,'limeSmoke'); kit.material='limeSmoke'; if(!detail) for(let y=84.9;y<90;y+=.8) g.block(u-.26,u+.26,v(y),v(y)+.05,.05,.085);
    kit.material='limeCelery'; f.slab(L-.1,L+.02,v(79),v(E)-.2,.02,.1); fence(kit,f,[[0,9.2],[10.4,13.6]],77.6,79.2,4.6,detail,'limeAsh','bar'); });

// ---- 2047: pale blue-green, strings at every sill and head, a round tower on the corner, balconies round it --------------------------
const TIERS=[81.5,85.1,88.55];
const GARDEN:readonly (readonly [number,number,number])[]=[[-225.3,-661.5,76.3],[-226.4,-659,76.4],[-227.7,-656,76.8],[-229,-653,77.3],[-230.4,-650,78],[-231.6,-647,78.9],[-232,-645.5,79.2],[-231.8,-644.2,79.4],[-231,-643,79.5],[-229.8,-642,79.5],[-228.3,-641.1,79.6],[-226.5,-640.5,79.6],[-224.5,-640,79.6],[-221.2,-639.3,79.6]];
const holes2047:Record<number,Hole[]>={
  0:([[3,.47],[6.3,.75],[9.65,.68],[12.85,.42]] as const).flatMap(([u,half],i)=>[w(u,i===1 ? .48 : .46,78.3,79.6,{...LATTICE,raisedEntry:true,sill:true}),...TIERS.map((y,k)=>w(u,half,k && (i===1 || i===2) ? y-.5 : y,y+1.28,half>.6 ? TRIPLE : LATTICE))]),
  5:([[3.9,.38],[6.1,.36],[8.2,.36],[10.5,.66],[13.3,.42]] as const).flatMap(([u,half],i)=>[...(i ? [w(u,half,78.5,79.7,half>.6 ? TRIPLE : LATTICE)] : []),...TIERS.map(y=>w(u,half,y,y+1.28,half>.6 ? TRIPLE : LATTICE))]),
  1:[2.4,5,6.2].flatMap(u=>TIERS.slice(1).map(y=>w(u,.36,y,y+1.2,LATTICE))),
  ...Object.fromEntries(TURNS.map((_,k)=>[6+k,[]])),7:TIERS.map((y,k)=>w(.48,.4,k ? y-.5 : y,y+1.28,LATTICE)),15:TIERS.map((y,k)=>w(.48,.4,k ? y-.5 : y,y+1.28,LATTICE)),18:[w(.36,.27,78.9,79.5,CASE)]};
const f2047=(h:House)=>sheet(h,[80.5,84.2,87.7,91.2],holes2047,
  {wall:'limeAqua',band:'limeAqua',wide:.02},
  ({kit,f,side,v,detail})=>{ if(!detail) { kit.material='doorGreen'; for(const [k,list] of Object.entries(holes2047)) for(const o of list) casing(side(+k),o,v); }
    for(const k of [0,1,5,...TURNS.map((_,i)=>6+i)]) { const g=side(k); for(const y of TIERS) { string(kit,g,v(y)-.1,'limeMint',.07); string(kit,g,v(y+1.36),'limeMint',.07); } string(kit,g,v(80.9),'limeMint',.03); }
    for(const y of [84.32,87.78]) tray(kit,f,4.6,11.1,v(y),detail,{of:'limeMint',cope:'limeAsh',breast:.72,bar:1,iron:true});
    // the balconies that go round the tower
    const at=(r:number,t:number)=>{ const [x,z]=ring(r,t), o=f.point(0,0), e=f.point(1,0), a=x-o[0], b=z-o[1]; return [a*(e[0]-o[0])+b*(e[1]-o[1]),a*f.n[0]+b*f.n[1]] as [number,number]; };
    const many=detail>1 ? 5 : detail ? 9 : 18, turns=Array.from({length:many+1},(_,i)=>80+125*i/many);
    for(const y of [84.32,87.78]) for(let i=0;i+1<turns.length;i++) { const [p,q]=[turns[i],turns[i+1]], band=(r0:number,r1:number,y0:number,y1:number,of:string)=>{ kit.material=of; const four=[at(r0,p),at(r1,p),at(r1,q),at(r0,q)], area=four.reduce((s,[a,b],k)=>s+a*four[(k+1)%4][1]-b*four[(k+1)%4][0],0); hull(kit,f,area>0 ? four.reverse() : four,v(y)+y0,v(y)+y1); };
      band(R-.1,R+.95,-.16,.02,'limeAsh'); band(R+.85,R+.95,.02,.72,'limeMint'); band(R+.81,R+.99,.72,.79,'limeAsh'); if(detail<2) band(R+.86,R+.9,.96,1,'iron'); }
    // over the tiles of the tower a smooth parapet, a metre longer than the round wall at both ends, and a pipe where the wall begins to turn
    const west=side(5), smooth=(p:number,q:number)=>{ const four=[at(R-.45,p),at(R-.3,p),at(R-.3,q),at(R-.45,q)], area=four.reduce((s,[a,b],k)=>s+a*four[(k+1)%4][1]-b*four[(k+1)%4][0],0); kit.material='limeMint'; hull(kit,f,area>0 ? four.reverse() : four,v(91.1),v(91.95)); };
    for(let i=0;i<(detail ? 6 : 14);i++) { const n=detail ? 6 : 14; smooth(75+135*i/n,75+135*(i+1)/n); } west.slab(west.l-1.1,west.l,v(91.1),v(91.95),-.45,-.3); f.slab(0,1.1,v(91.1),v(91.95),-.45,-.3); west.slab(west.l-1.1,west.l-.95,v(91.1),v(91.95),-1,-.45); f.slab(.95,1.1,v(91.1),v(91.95),-1,-.45);
    for(const [g,u] of [[west,west.l-.1],[f,.1]] as const) { g.slab(u-.05,u+.05,v(78.4),v(90.6),.02,.11); g.slab(u-.12,u+.12,v(90.6),v(90.85),.02,.16); } stack(kit,west,[3.7,1.5,.65,.75,v(93.85)]);
    // The open stair on the east: a flight up to a landing on a pillar, a second one back along the wall to the gallery of the upper flat.
    const g=side(1), L=g.l, band=(points:[number,number][],d0:number,d1:number,of='limeMint')=>{ kit.material=of; poly(kit,g,points.map(([u,y])=>[u,v(y)]),d0,d1); };
    const climb=(u0:number,y0:number,u1:number,y1:number,d0:number,d1:number)=>{ const n=Math.max(2,Math.round((y1-y0)/.19)); kit.material='limeAsh'; for(let i=0;i<n;i++) { const p=u0+(u1-u0)*i/n, q=u0+(u1-u0)*(i+1)/n, y=y0+(y1-y0)*(i+1)/n; g.slab(Math.min(p,q),Math.max(p,q),v(y)-.32,v(y),d0,d1); } };
    climb(L-.3,79.3,3.6,82.4,1.35,2.5); band([[L-.3,79.1],[L-.3,80.2],[3.6,83.4],[3.6,82.2]],2.5,2.62);
    kit.material='limeAsh'; g.slab(.4,3.6,v(82.2),v(82.4),0,2.5); kit.material='limeMint'; g.slab(.4,3.6,v(82.2),v(83.4),2.5,2.62); g.slab(.4,.52,v(82.2),v(83.4),.03,2.5);
    climb(3.6,82.4,5,84,.03,1.2); band([[3.6,82.2],[5,83.8],[5,85],[3.6,83.4]],1.2,1.32);
    kit.material='limeAsh'; g.slab(5,L,v(83.8),v(84),0,1.2); kit.material='limeMint'; g.slab(5,L,v(83.8),v(85),1.2,1.32); g.slab(L-.12,L,v(83.8),v(85),.03,1.2);
    for(const [u,d] of [[2.1,2.1],[L-.45,1.0]] as const) g.slab(u,u+.42,v(74),v(u<3 ? 82.2 : 83.8),d,d+.42); g.slab(L-.3,L,v(74),v(79.3),1.35,2.62);
    fence(kit,f,[[-1,13.2]],77.9,79.6,4.3,detail,'limeAsh','bar');
    // the tiles over the round wall, in the planes of the roof
    if(detail<2) { const {slopes,groups}=h.lidar!.compound!, top=(t:number)=>roofHeight(slopes,h.outline![0],ring(R,t),groups), bend=[...TURNS,75], rims=bend.map(t=>{ const y=top(t), [x,z]=ring(R,t), [a,b]=ring(R+OVER,t), fall=Math.min(.6,Math.max(0,(roofHeight(slopes,h.outline![0],ring(R-.25,t),groups)-y)/.25)); return [new Vector3(x,v(y),z),new Vector3(a,v(y-fall*OVER),b)] as const; }), up=new Vector3(0,1,0), low=(p:Vector3)=>p.clone().setY(p.y-.09);
      for(let i=0;i+1<rims.length;i++) { const [[a,d],[b,c]]=[rims[i],rims[i+1]]; kit.material='tile'; kit.quad(a,d,c,b,up); const [x,z]=ring(1,(bend[i]+bend[i+1])/2); kit.quad(low(d),low(c),c,d,new Vector3(x-TOWER[0],0,z-TOWER[1])); kit.material='white'; kit.quad(low(a),low(b),low(c),low(d),new Vector3(0,-1,0)); } }
    // the plastered wall of the garden along Rua Rego do Bonfim, 1.7 m over the street, and round the corner to the fence (laser of 2024, Street View of September 2026)
    kit.material='limeOld'; for(let i=0;i+1<GARDEN.length;i++) { const [a,b]=[GARDEN[i],GARDEN[i+1]], l=Math.hypot(b[0]-a[0],b[1]-a[1]), n=[-(b[1]-a[1])/l*.13,(b[0]-a[0])/l*.13], end=([x,z,y]:readonly [number,number,number])=>[[1,73.5],[-1,73.5],[-1,y],[1,y]].map(([s,q])=>new Vector3(x+n[0]*s,v(q),z+n[1]*s)); kit.loft(end(a),end(b),[true,true]); } });

// ---- 941: pale blue, a tall slot of three lights over a portal of stone, balconies of wrought iron at the ends -----------------------
const ROWS=[78.1,81.4,84.8,88.1];
const f941=(h:House)=>sheet(h,[80.5,84,87.4,91.1],{0:[2.4,6.15,13.3,17].flatMap((u,i)=>ROWS.map((y,k)=>w(u,.58,k>1 && (i===0 || i===3) ? y-.65 : y,y+1.45,CASE)))},
  {wall:'limeIce',band:'limeTan',wide:.13},
  ({kit,f,v,detail})=>{ const L=f.l, E=head(h)!, c=9.85; stack(kit,f,[12.5,12.4,.7,1,v(95.15)]);
    // the bay of the stair: a flat pier with a capping, the three lights, the portal
    kit.material='limeIce'; f.block(8.4,11.5,v(82.2),v(90.9),0,.14); kit.material='white'; f.block(8.3,11.6,v(90.9),v(91.05),0,.28);
    for(const s of [-.53,0,.53]) { kit.material='dark'; f.block(c+s-.17,c+s+.17,v(82.7),v(89.7),.14,.15); kit.material='doorRed'; for(let y=82.75;y<89.5;y+=detail ? 1.4 : .7) f.panel(c+s-.15,c+s+.15,v(y),v(y)+(detail ? 1.3 : .62),.156); } kit.material='white'; for(const s of [-.8,-.265,.265,.8]) f.block(c+s-.05,c+s+.05,v(82.6),v(89.8),.14,.24);
    kit.material='limeTan'; f.block(8.4,9,v(76),v(82.1),0,.24); f.block(10.7,11.4,v(76),v(82.1),0,.24); f.block(9,10.7,v(81.5),v(82.1),0,.24); f.block(8.3,11.5,v(82.1),v(82.24),0,.32);
    kit.material='timberDark'; f.block(9,10.7,v(78.75),v(81.5),0,.06); if(detail<2) for(const s of [-1,1]) for(const [p,q] of [[78.95,79.7],[79.8,80.6],[80.7,81.35]] as const) { kit.material='doorRed'; f.block(c+s*.42-.3,c+s*.42+.3,v(p),v(q),.06,.085); }
    for(const [a,b] of [[1,3.9],[15.6,18.5]] as const) for(const y of [84.1,87.45]) { kit.material='white'; f.slab(a,b,v(y)-.2,v(y),-.02,.95); kit.material='iron'; if(detail<2) { loops(kit,f,a+.05,b-.05,v(y)+.04,v(y)+.98,.88,detail); for(const u of [a+.05,b-.09]) { f.slab(u,u+.04,v(y)+.94,v(y)+.98,0,.88); for(let d=.16;d<.85;d+=detail ? .36 : .16) f.slab(u+.01,u+.03,v(y),v(y)+.94,d-.01,d+.01); } } }
    // the bridge from the pavement to the door and its steps
    kit.material='limeAsh'; f.slab(c-1,c+1,v(75.5),v(78.7),0,1.5); f.slab(c-1,c+1,v(75.5),v(78.45),1.5,3.5); for(const s of [-1,1]) f.slab(c+s*1.05-.12,c+s*1.05+.12,v(75.5),v(79.3),.1,3.5);
    cornice(kit,f,0,L,v(E),.45,'limeIce',.5); fence(kit,f,[[-.4,c-1.2],[c+1.2,L]],75.5,79.25,3.5,detail,'limeAsh','none');
    for(const [a,b] of [[-.4,c-1.2],[c+1.2,L]] as const) { const n=Math.round((b-a)/4); for(let i=0;i<=n;i++) { const u=a+.2+(b-a-.4)*i/n; post(kit,f,u-.2,u+.2,75.5,80.15,3.54,'limeAsh'); if(i<n) loops(kit,f,u+.2,u+(b-a-.4)/n-.2,v(79.28),v(80.08),3.4,detail); } }
    // the gate: two leaves, straight bars below, loops above
    for(const [a,b] of [[c-1.18,c-.03],[c+.03,c+1.18]] as const) { kit.material='iron'; for(const u of [a,b-.05]) f.slab(u,u+.05,v(78.72),v(80.05),3.32,3.38); f.slab(a,b,v(78.72),v(78.77),3.33,3.37); f.slab(a,b,v(79.42),v(79.46),3.33,3.37); if(detail<2) { const n=detail ? 4 : 9; for(let i=1;i<n;i++) { const u=a+(b-a)*i/n; f.slab(u-.011,u+.011,v(78.75),v(79.42),3.34,3.36); } } loops(kit,f,a+.05,b-.05,v(79.46),v(80.05),3.35,detail); } });

// ---- 463: three flats in a row, balconies with grilles let into their breasts, two doors over a bridge ------------------------------
const f463=(h:House)=>{ const wide=[4,7.1,19.3,22.4,27.8,36], small=[1.5,9.9,12.4,14,16.5,24.9,30.9,32.8], trays=[[2.95,8.15],[18.25,23.45],[30,34]] as const, on=(u:number)=>trays.some(([a,b])=>u>a && u<b);
  return sheet(h,[76.7,79.55,83.2,87.1],{0:[...[...wide.map(u=>[u,.76] as const),...small.map(u=>[u,.48] as const)].sort((p,q)=>p[0]-q[0]).flatMap(([u,half])=>[
    ...(u===12.4 || u===14 ? [boards(u,.45,78.9,'timberDark',{y0:76.75,raisedEntry:true})] : [w(u,half,77.35,78.9,half>.6 ? TRIPLE : LATTICE)]),...[80.95,84.5].map(y=>w(u,half,on(u) ? y-.6 : y,y+1.5,half>.6 ? TRIPLE : LATTICE))])],
    // the end towards 277
    1:[3.5,8.5].flatMap(u=>[77.5,81.1,84.6].map(y=>w(u,.42,y,y+1.3,LATTICE)))},
  {wall:'limeDove',band:'white',wide:.08},
  ({kit,f,side,v,detail})=>{ const L=f.l, E=head(h)!, W=side(1); stack(kit,f,[16,10.9,.65,.4,v(89.6)]); for(const g of [f,W]) { string(kit,g,v(79.52),'limeIce',.06); cornice(kit,g,0,g.l,v(E),.4,'limeCream',.45); } kit.material='limeIce'; f.block(0,11.7,v(73.5),v(76.6),0,.04); f.block(14.8,L,v(73.5),v(76.6),0,.04);
    kit.material='limeIce'; for(const u of [...wide,...small]) { const half=u===12.4 || u===14 ? 0 : wide.includes(u) ? .95 : .66; if(half) { f.block(u-half,u+half,v(77.2),v(77.3),0,.14); } if(!on(u)) for(const y of [80.95,84.5]) f.block(u-(wide.includes(u) ? .95 : .66),u+(wide.includes(u) ? .95 : .66),v(y)-.13,v(y)-.04,0,.14); }
    for(const [a,b] of trays) for(const y of [80.22,83.82]) { const s=v(y), n=(b-a)>5 ? 4 : 3; tray(kit,f,a,b,s,detail,{of:'limeIce',cope:'limeAsh',breast:.85,bar:.9,brackets:Array.from({length:n},(_,i)=>a+.45+(b-a-.9)*i/(n-1))});
      if(detail<2) for(const c of [a+(b-a)*.27,a+(b-a)*.73]) { kit.material='dark'; f.block(c-.6,c+.6,s+.3,s+.68,1,1.012); kit.material='limeIce'; for(let i=0;i<4;i++) f.block(c-.6,c+.6,s+.34+i*.09,s+.37+i*.09,1.01,1.03); } }
    kit.material='white'; for(const u of [11.1,15.5,26.3,38.2]) f.slab(u-.05,u+.05,v(76.8),v(E)-.4,.02,.1);
    kit.material='limeAsh'; f.slab(11.6,14.8,v(73.5),v(76.6),0,4.5); for(const u of [11.6,14.6]) f.slab(u,u+.2,v(73.5),v(77.35),.05,4.5);
    for(const u of [4,7.1,16.5,19.3,22.4,27.8,30.9]) light(kit,f,u,.62,v(74.98),v(75.72),.04,5,'iron');
    // the terrace before the east end, over the cars
    kit.material='limeAsh'; f.slab(33.6,L+1,v(73.5),v(76.1),.05,4.5); f.slab(33.6,33.8,v(76.1),v(76.9),.05,4.5);
    fence(kit,f,[[0,11.5],[14.9,33.4],[33.8,L]],73.5,77.3,4.5,detail,'limeAsh','bar'); }); };

const sheets:Record<number,(h:House)=>Front>={1889165414:row,724367566:row,1263718849:f2607,483313297:f1921,237694932:f2047,414539515:f941,307012010:f463};
export const jesus591Seeds=Object.keys(sheets).map(Number);
export const jesus591=(h:House,look:Look):Look=>{
  const own=sheets[h.seed]; if(!own || h.front || !h.lidar?.compound) return look;
  const out=dress(h,look,own(h));
  return {...out,seam:undefined,parapet:undefined,...(h.seed===237694932 && {roof:{...out.roof,over:OVER,tile:'tile',under:'white'}})};
};
