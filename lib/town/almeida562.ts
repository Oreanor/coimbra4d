import { Vector3 } from 'three';
import type { House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { boards, w } from './flores483.ts';
import { door, head, pane, sheet, type Wall } from './vieira523.ts';
import { hood, oval, poly, rails } from './bandeira540.ts';
import { railed } from './figueiraFoz538.ts';
import { drum } from './azevedo601.ts';
import { hull } from './almeida562Shapes.ts';

// Rua Doutor António José de Almeida, the west end, 2026 (ticket 562).
// Fronts off the Street View of September 2026, each frame laid flat on its wall, heights tied to the laser of 2024.
// See dossiers/today/rua-antonio-jose-de-almeida/facades-562.md. Heights are over the sea, metres along a wall from its left end.

export type Kit=Parameters<NonNullable<Front['draw']>>[0]['kit'];
export type V=(sea:number)=>number;
/** The floor lowered to the ground its openings stand on, the ground along the walls with it. */
export const down=(h:House,floor:number):Partial<House>=>{ const by=h.floor-floor, lift=(v:unknown):unknown=>Array.isArray(v) ? v.map(lift) : typeof v==='number' ? v+by : v;
  return {floor,...(h.land && {land:lift(h.land) as House['land']})}; };
export const along=([x,z]:P,[a,b]:P)=>{ const l=Math.hypot(a-x,b-z), t:P=[(a-x)/l,(b-z)/l]; return {l,t,at:(u:number,d:number):P=>[x+t[0]*u+t[1]*d,z+t[1]*u-t[0]*d]}; };
export const round=(r:P[]):P[]=>r.map(([x,z])=>[Math.round(x*100)/100,Math.round(z*100)/100]);

type Roof={eaves:number;ridge:number;slopes:RoofPlane[];floor?:number};
const roofs:Record<number,Roof>={
  // 1375, 2090, 2392, 2494: north side. 3168, 2220, 2412: south side. Four slopes each, off the laser.
  858887180:{eaves:96.5,ridge:98.5,slopes:[[-.189,.38,100.61],[.179,-.356,96.46],[-.478,-.198,107.18],[.44,.2,97.6]],floor:84.3},
  410572509:{eaves:98.3,ridge:101.1,slopes:[[-.145,.314,103.32],[-.471,-.217,99.27],[.223,-.488,96.52],[.458,.24,105]]},
  436201864:{eaves:99.6,ridge:102,slopes:[[-.472,-.215,103.55],[.452,.211,100.77],[-.206,.443,108.16],[.206,-.443,99.7]]},
  727719828:{eaves:101.1,ridge:103.5,slopes:[[.489,.218,101.35],[-.515,-.236,106.03],[-.163,.419,110.2],[.22,-.5,99.9]]},
  1628421857:{eaves:99.3,ridge:101.4,slopes:[[-.218,.484,98.69],[.491,.208,105.06],[-.505,-.2,97.89],[.215,-.469,106.08]]},
  1414243863:{eaves:100,ridge:103,slopes:[[.565,.232,107.18],[-.568,-.237,99.43],[-.232,.536,99.33],[.266,-.558,108.7]]},
  2124087541:{eaves:99.3,ridge:101.8,slopes:[[-.477,-.208,98.92],[.504,.22,105.29],[-.215,.473,98.81],[.227,-.51,106.93]]},
};
/** The outline cut anew: each new corner takes the ground of an old one, the roof stays where it was. */
export const recut=(h:House,ring:P[],from:number[],open?:House['open']):House=>{
  const r=h.outline!, [x,z]=r[0], [a,b]=ring[0], [p,q]=[ring[0],ring[1]], first=(v:number|number[])=>Array.isArray(v) ? v[0] : v;
  return {...h,outline:round(ring),at:[(p[0]+q[0])/2,(p[1]+q[1])/2],w:Math.hypot(q[0]-p[0],q[1]-p[1]),...(h.land && {land:from.map(i=>first(h.land![i]))}),open,
    lidar:{...h.lidar!,compound:{...h.lidar!.compound!,slopes:h.lidar!.compound!.slopes.map(([i,j,y]):RoofPlane=>[i,j,y+i*(a-x)+j*(b-z)])}}};
};
/** 2392: the loggias stand on a corner cut out of the body, this wide and this deep. */
const CORNER=2.17, DEEP=2.76;
/** 2090: the round tower, 4 m across by the laser and the street view, where the map draws a corner of 5. Its axis stands 1.35 m before the wall. */
const towerOf=(r:readonly P[])=>{ const f=along(r[12],r[13]), [x,z]=r[1], [a,b]=r[12], east=(x-a)*f.t[0]+(z-b)*f.t[1]; return {R:2,u:east-2,c:f.at(east-2,-1.35),t:f.t,f}; };
/** The wall each front is measured on. */
const STREET:Record<number,number>={410572509:12,727719828:2};
export const almeida562House=(h:House):House=>{ const made=shape(h), y=made===h ? undefined : head(made,STREET[h.seed] ?? 0); return y===undefined ? made : {...made,lidar:{...made.lidar!,eaves:y}}; };
const shape=(h:House):House=>{
  const to=roofs[h.seed], r=h.outline; if(!to || !r || h.front || h.lidar?.compound || h.lidar?.parts) return h;
  const own:House={...h,...(to.floor && down(h,to.floor)),lidar:{eaves:to.eaves,ridge:to.ridge,compound:{slopes:to.slopes,groups:[to.slopes.map((_,i)=>i)]}}};
  if(h.seed===410572509) {
    const {c,R,u,f}=towerOf(r), s=along(r[1],r[2]), ring=[...r]; ring[13]=f.at(u-1.9,0); ring[14]=f.at(u-1.9,-1.35); ring[0]=f.at(u,-1.35-1.9); ring[1]=s.at(2.1,.06);
    const made=recut(own,ring,r.map((_,i)=>i),h.open), top=Array.from({length:16},(_,i):P=>[c[0]+(R-.1)*Math.cos(i*Math.PI/8),c[1]+(R-.1)*Math.sin(i*Math.PI/8)]);
    return {...made,lidar:{...made.lidar!,compound:{...made.lidar!.compound!,caps:[{ring:round(top),plane:[0,0,99.1],finish:'white'},{ring:round([s.at(7.6,.12),s.at(9.6,.12),s.at(9.6,1.6),s.at(7.6,1.6)]),plane:[0,0,100.85],finish:'white'}]}}};
  }
  if(h.seed===436201864) { const f=along(r[0],r[1]); return recut(own,[f.at(CORNER,0),...r.slice(1,8),f.at(CORNER,DEEP)],[0,1,2,3,4,5,6,7,7],[7,8]); }
  if(h.seed===727719828) { // the map draws the right half 4 m behind the bay, laser and street view 1.5
    const f=along(r[0],r[1]), ring=[...r]; ring[2]=f.at(f.l,1.6); const e=along(r[3],r[4]); ring[3]=e.at(-2.36,0); return recut(own,ring,[0,1,2,3,4,5,6,7],h.open); }
  return own;
};

// ---- small parts ------------------------------------------------------------------------------------------------
export const STONE='limeCream';
/** A carved crest over an opening: an oval between two curls on a ledge, kept simple. */
export const crest=(kit:Kit,f:Wall,u:number,half:number,y:number,detail:number,of=STONE)=>{
  kit.material=of; f.block(u-half,u+half,y,y+.1,0,.17); if(detail>1) return;
  poly(kit,f,oval(u,y+.3,.17,.2),0,.15); for(const s of [-1,1]) { poly(kit,f,oval(u+s*.3,y+.19,.16,.09,8),0,.1); poly(kit,f,oval(u+s*.52,y+.15,.1,.05,8),0,.08); }
};
/** A sill with a short carved apron under it. */
export const apron=(kit:Kit,f:Wall,u:number,half:number,y:number,detail:number,of=STONE)=>{
  kit.material=of; f.block(u-half,u+half,y-.12,y,0,.15); if(detail<2) poly(kit,f,[[u-.34,y-.12],[u-.2,y-.26],[u+.2,y-.26],[u+.34,y-.12]],0,.07);
};
export const piers=(kit:Kit,f:Wall,at:readonly (readonly [number,number])[],y0:number,y1:number,by:number,of:string)=>{ kit.material=of; for(const [a,b] of at) f.block(a,b,y0,y1,0,by); };
/** A moulded cornice in three steps under the eave. */
export const cornice=(kit:Kit,f:Wall,a:number,b:number,y:number,by:number,of:string,high=.5)=>{ kit.material=of; for(const [p,q,t] of [[0,.4,.3],[.4,.75,.62],[.75,1,1]]) f.slab(a-by*t*.6,b+by*t*.6,y-high*(1-p),y-high*(1-q),-.02,by*t); };
/** A post of the street fence with a flat cap. */
export const post=(kit:Kit,f:Wall,a:number,b:number,y0:number,y1:number,at:number,of:string)=>{ kit.material=of; f.slab(a,b,y0,y1,at-.32,at); f.slab(a-.06,b+.06,y1-.16,y1-.04,at-.38,at+.06); };
/** A length of fence wall with its coping. */
export const low=(kit:Kit,f:Wall,a:number,b:number,y0:number,y1:number,at:number,of:string,cope=of)=>{ kit.material=of; f.slab(a,b,y0,y1,at-.24,at); kit.material=cope; f.slab(a,b,y1-.02,y1+.08,at-.28,at+.04); };
/** Diamonds of flat iron between two rails. */
const diamonds=(kit:Kit,f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number,of:string)=>{
  kit.material=of; for(const y of [y0,y1-.04]) f.slab(a,b,y,y+.04,at-.02,at+.02); if(detail>1) return;
  const n=Math.max(1,Math.round((b-a)/((y1-y0)*(detail ? 1.4 : .7)))), s=(b-a)/n;
  for(let i=0;i<n;i++) for(const [p,q] of [[0,1],[1,0]]) poly(kit,f,[[a+(i+p)*s-.018,y0],[a+(i+p)*s+.018,y0],[a+(i+q)*s+.018,y1],[a+(i+q)*s-.018,y1]],at-.012,at+.012);
};
/** Leaves of a gate, boarded below and slatted above, the head swelling to the middle. */
export const gate=(kit:Kit,f:Wall,a:number,b:number,y0:number,y1:number,rise:number,at:number,detail:number,of:string,leaves=2)=>{
  const n=detail>1 ? 4 : detail ? 8 : Math.round((b-a)/.16), top=(t:number)=>y1+rise*Math.sin(Math.PI*t)**2, mid=y0+(y1-y0)*.5, s=(b-a)/n;
  kit.material=of; f.slab(a,b,y0+.06,mid,at-.05,at); f.slab(a,b,mid,mid+.08,at-.07,at+.02); f.slab(a,b,y1-.34,y1-.26,at-.07,at+.02);
  for(let i=0;i<n;i++) { const u=a+s*i; poly(kit,f,[[u,mid],[u+s*.62,mid],[u+s*.62,top((i+.62)/n)],[u,top(i/n)]],at-.05,at); poly(kit,f,[[u,top(i/n)-.1],[u+s,top((i+1)/n)-.1],[u+s,top((i+1)/n)],[u,top(i/n)]],at-.07,at+.02); }
  kit.material='dark'; for(let i=1;i<leaves;i++) { const u=a+(b-a)*i/leaves; f.slab(u-.012,u+.012,y0+.06,y1-.4,at,at+.008); }
};
const G={grid:[2,3] as const,frame:'white'}, TALL={grid:[2,4] as const,frame:'white'};
const column=(kit:Kit,c:P,y0:number,y1:number,r:number,detail:number,of:string)=>{ const n=detail>1 ? 6 : detail ? 8 : 14; kit.material=of; drum(kit,c,r,r*.9,y0,y1,n,[false,false]); drum(kit,c,r*1.35,r*1.35,y0,y0+.1,n); drum(kit,c,r*1.35,r*1.35,y1-.12,y1,n); };

// ---- 1375: the long block of flats on the corner ---------------------------------------------------------------
const B1375=[1.8,4.85,7.85,10.9,13.97,16.97,20.02], BALC=[4.85,7.85,13.97,16.97], LIGHT=[1.8,20.02];
const f1375=(h:House)=>sheet(h,[89.3,92.85,96.5],{
  0:[...B1375.filter(u=>u!==10.9).map(u=>w(u,.58,87.4,88.9,TALL)),boards(10.9,.5,88.85,'timberDark',{y0:86.6,raisedEntry:true}),
    ...LIGHT.map(u=>w(u,.58,90.93,92.35,TALL)),w(10.9,.58,90.93,92.35,TALL),...BALC.map(u=>w(u,.58,89.85,92.3,TALL)),
    ...LIGHT.map(u=>w(u,.58,94.4,95.7,TALL)),w(10.9,.58,94.4,95.7,TALL),...BALC.map(u=>w(u,.58,93.35,95.65,TALL))],
  11:[w(1.8,.42,91.1,92.2,G),w(1.8,.42,94.5,95.5,G)],1:[w(5.6,.42,91.1,92.2,G),w(5.6,.42,94.5,95.5,G)]},
  {wall:'limeFaint',band:'limeCream',wide:.1},
  ({kit,f,v,detail})=>{ for(const u of B1375) if(u<6 || u>12) pane(kit,f,u,.45,v(84.98),v(85.8),.01);
    for(const y of [89.82,93.32]) for(const u of BALC) { railed(kit,f,u-1.2,u+1.2,v(y),.85,detail,{slab:'limeCream',tall:.95}); kit.material='limeCream'; for(const s of [-.8,.6]) poly(kit,f,[[u+s,v(y)-.6],[u+s+.2,v(y)-.6],[u+s+.2,v(y)-.16],[u+s,v(y)-.16]],0,.45); }
    kit.material='limeCream'; for(const u of [...LIGHT,10.9]) for(const y of [90.93,94.4]) f.block(u-.85,u+.85,v(y)-.2,v(y)-.08,0,.3); for(const u of B1375) if(u!==10.9) f.block(u-.85,u+.85,v(87.4)-.2,v(87.4)-.08,0,.28);
    // the stone hood over the door, its underside sweeping down to the wall
    kit.material='limeTan'; const c=10.9; for(let i=0;i<5;i++) f.slab(c-1-.16*i,c+1+.16*i,v(89.05)+i*.1,v(89.05)+i*.1+.11,-.02,.25+.16*i); f.block(c-.78,c-.58,v(86.6),v(89.05),0,.14); f.block(c+.58,c+.78,v(86.6),v(89.05),0,.14);
    // steps along the front up to the door, behind their wall
    const n=13; kit.material='limeAsh'; for(let i=0;i<n;i++) f.block(6.6+i*.26,6.86+i*.26+(i===n-1 ? 2.1 : 0),v(83.6),v(84.3+(i+1)*2.3/n),0,1.3);
    kit.material='limeFaint'; poly(kit,f,[[6.5,v(83.5)],[10,v(83.5)],[10,v(87.35)],[6.5,v(85.15)]],1.3,1.5); f.slab(10,12.1,v(83.5),v(87.35),1.3,1.5);
    // the street wall climbs in three lengths, each with its lattice
    for(const [a,b,y] of [[-1.5,3.9,84.55],[4.5,8.7,85.1],[9.3,13.1,85.65],[13.7,17.6,85.75]] as const) { low(kit,f,a,b,v(83),v(y),4.1,'limeAsh','limeSmoke'); diamonds(kit,f,a,b,v(y)+.14,v(y)+.6,3.98,detail,'rust'); post(kit,f,b,b+.6,v(83),v(y)+.85,4.1,'limeAsh'); }
    post(kit,f,-2,-1.5,v(82.8),v(85.3),4.1,'limeAsh'); kit.material='rust'; f.slab(18.2,19.9,v(84.3),v(86),3.9,3.98); post(kit,f,19.9,20.5,v(83.8),v(86.9),4.1,'limeAsh');
    kit.material='doorGreen'; f.slab(-.3,f.l+.3,v(head(h)!)-.1,v(head(h)!)+.04,.04,.34);
  });

// ---- 2090: yellow, a round tower on the corner and flat bands round every row of lights -----------------------
const ROWS=[[89.25,90.65],[92.8,94.1],[96.4,97.7]] as const, TOP=99.4, HONEY='limeHoney';
const strips=(kit:Kit,f:Wall,v:V,a:number,b:number,top:readonly [number,number]|undefined=[a,b])=>{ kit.material='white'; for(const [p,q] of ROWS) { f.block(a,b,v(p)-.16,v(p)-.02,0,.1); f.block(a,b,v(q)+.02,v(q)+.14,0,.08); } if(top) { f.slab(...top,v(TOP)-.5,v(TOP)-.42,-.26,.1); f.slab(...top,v(TOP)-.1,v(TOP),-.28,.1); } };
const sill=(us:readonly number[],half:number)=>ROWS.flatMap(([p,q])=>us.map(u=>w(u,half,p,q,{grid:[2,3],frame:'white'})));
const f2090=(h:House)=>sheet(h,[91.6,95.2,98.3],{
  10:[w(1.8,.62,ROWS[0][0],ROWS[0][1],TALL),w(1.8,.62,ROWS[1][0],ROWS[1][1],TALL),w(1.8,.62,95.25,97.7,TALL)],12:sill([1.7,4.15],.52),
  11:[],13:[],14:[],0:[],1:sill([5,9,13],.45),9:sill([3,7,11],.45)},
  {wall:HONEY,band:HONEY,wide:.04},
  ({kit,side,v,detail})=>{
    // the parapet stands on the street only and turns the western corner by a metre; the tiles reach the side walls and fall below the topmost strip on the east
    for(const k of [10,11,12]) { const g=side(k); kit.material=HONEY; g.slab(0,g.l,v(97.9),v(TOP)-.1,-.26,.015); strips(kit,g,v,0,g.l); }
    { const g=side(9), to=[g.l-1,g.l] as const; kit.material=HONEY; g.slab(...to,v(97.5),v(TOP)-.1,-.26,.015); strips(kit,g,v,0,g.l,to); const e=side(1); for(const [p,q] of ROWS) { kit.material='white'; e.block(0,e.l,v(p)-.16,v(p)-.02,0,.1); if(p!==ROWS.at(-1)![0]) e.block(0,e.l,v(q)+.02,v(q)+.14,0,.08); } }
    { const g=side(10); kit.material='white'; hull(kit,g,[[.3,-.02],[.3,.9],[.6,1.1],[3.3,1.1],[3.6,-.02]],v(95.05),v(95.22)); kit.material=HONEY; for(const [a,b,p,q] of [[.3,.45,0,1.1],[3.4,3.55,0,1.1],[.3,3.55,.97,1.1]]) g.slab(a,b,v(95.2),v(96.05),p,q); kit.material='white'; g.slab(.26,3.59,v(96.05),v(96.13),0,1.14); if(detail<2) for(let i=0;i<5;i++) g.slab(1.25+i*.24,1.37+i*.24,v(95.5),v(95.85),1.1,1.125); }
    const {c,R,t}=towerOf(h.outline!), n=detail>1 ? 14 : detail ? 24 : 48, body=(r:number,y0:number,y1:number,of:string)=>{ kit.material=of; drum(kit,c,r,r,v(y0),v(y1),n); };
    body(R,86.4,TOP+.1,HONEY); for(const [p,q] of ROWS) { body(R+.1,p-.16,p-.02,'white'); body(R+.09,q+.02,q+.14,'white'); } body(R+.11,TOP-.45,TOP-.33,'white'); body(R+.12,TOP+.02,TOP+.14,'white');
    // three lights to a row: one square to the street, two turned away from it
    const a0=Math.atan2(t[0],-t[1]), at=(a:number,r:number,y:number)=>new Vector3(c[0]+r*Math.cos(a),y,c[1]+r*Math.sin(a));
    const sheetOf=(a:number,b:number,y0:number,y1:number,r:number)=>{ const m=detail ? 2 : 6; for(let i=0;i<m;i++) { const p=a+(b-a)*i/m, q=a+(b-a)*(i+1)/m, o=new Vector3(Math.cos((p+q)/2),0,Math.sin((p+q)/2)); kit.quad(at(p,r,y0),at(q,r,y0),at(q,r,y1),at(p,r,y1),o); } };
    for(const [p,q] of ROWS) for(const [turn,half] of [[0,.3],[-.87,.27],[.87,.27]]) { const a=a0+turn;
      kit.material='white'; sheetOf(a-half,a+half,v(p),v(q),R+.03); kit.material='glass'; const k=3; for(let i=0;i<k;i++) { const s=2*half/k; sheetOf(a-half+s*i+.02,a-half+s*(i+1)-.02,v(p)+.06,v(q)-.06,R+.045); }
      kit.material='white'; if(!detail) for(const f of [.36,.66]) sheetOf(a-half,a+half,v(p+(q-p)*f)-.015,v(p+(q-p)*f)+.015,R+.05); }
    // the garden wall, its rail of tubes, and the gate by the block of flats
    const g=side(12); for(const u of [1.7,4.15]) pane(kit,g,u,.42,v(87.3),v(87.85),.01); for(const [a,b,y,D] of [[-4.2,5.9,87.85,7.7],[6.5,12.1,88.25,7]] as const) { low(kit,g,a,b,v(86.2),v(y),D,HONEY,'limeAsh'); kit.material='rust'; for(const q of [.3,.55]) g.slab(a,b,v(y)+q-.03,v(y)+q+.03,D-.15,D-.09); for(let u=a+1.2;u<b;u+=2.6) g.slab(u-.04,u+.04,v(y),v(y)+.55,D-.16,D-.08); }
    for(const [a,b,y,D] of [[5.9,6.5,88.9,7.3],[12.1,12.6,89.2,7],[-4.8,-4.2,88.5,7.8],[-7,-6.4,88.5,7.8]] as const) post(kit,g,a,b,v(86.1),v(y),D,'limeAsh'); gate(kit,g,-6.4,-4.8,v(86.6),v(88.2),0,7.7,detail,'rust');
  },{},12);

// ---- 2392: cream and white, round loggias on the left ----------------------------------------------------------
const BUTTER='limeButter', LOFT=[[89.3,92.75],[92.75,95.95],[95.95,99.3]] as const;
/** The curved edge of a loggia floor, from the body round to the side wall, `by` outside its line. */
const bend=(by:number,detail:number)=>{ const n=detail>1 ? 5 : detail ? 8 : 16, a=2.45, b=DEEP+.25; return [[0,.25+by],...Array.from({length:n+1},(_,i)=>{ const t=Math.PI/2*i/n; return [-1.36-(a+by)*Math.sin(t),-DEEP+(b+by)*Math.cos(t)] as const; })] as (readonly [number,number])[]; };
const f2392=(h:House)=>{ const X=CORNER; return sheet(h,[92.75,95.95,99.6],{
  0:[w(5.28-X,1.1,90.55,92.15,{grid:[5,3],frame:'white'}),...[93,96.05].flatMap((y,i)=>[w(3.98-X,.42,y+1.05,y+(i ? 2.55 : 2.4),G),w(5.37-X,.42,y+.02,y+(i ? 2.55 : 2.4),TALL),w(6.72-X,.42,y+1.05,y+(i ? 2.55 : 2.4),G)])],
  7:[w(1.3,.4,90.2,91.6,G),w(1.3,.4,93.6,95.1,G),w(1.3,.4,96.8,98.4,G),door(2.7,.48,91.6,{y0:89.35,raisedEntry:true}),w(2.7,.42,92.85,95.1,TALL),w(2.7,.42,96.05,98.4,TALL)],8:[],
  1:[w(3,.45,90.6,91.9,G),w(3,.45,93.9,95.3,G),w(3,.45,97,98.4,G),w(13,.45,90.6,91.9,G),w(13,.45,93.9,95.3,G),w(13,.45,97,98.4,G)],6:[w(3.5,.45,90.6,91.9,G),w(3.5,.45,93.9,95.3,G),w(3.5,.45,97,98.4,G),w(8,.45,90.6,91.9,G),w(8,.45,93.9,95.3,G),w(8,.45,97,98.4,G),w(12,.45,90.6,91.9,G),w(12,.45,93.9,95.3,G),w(12,.45,97,98.4,G)]},
  {wall:BUTTER,band:'white',wide:.1},
  ({kit,f,side,v,detail})=>{
    const L=f.l, E=head(h)!; piers(kit,f,[[0,1.1],[L-1.22,L]],v(87.4),v(E),.12,'white'); kit.material='white'; for(const y of [92.1,95.45,98.7]) f.block(1.3,L-1.35,v(y)+.02,v(y)+.14,0,.09);
    f.block(5.28-X-.85,5.28-X+.85,v(92.15),v(92.42),0,.1); f.block(5.28-X-1.25,5.28-X+1.25,v(90.55)-.16,v(90.55)-.04,0,.16);
    for(const y of [93,96.05]) { const u=5.38-X; kit.material='white'; hull(kit,f,[[u-1.2,-.02],[u-1.2,.72],[u-1,.95],[u+1,.95],[u+1.2,.72],[u+1.2,-.02]],v(y)-.2,v(y)); hull(kit,f,[[u-.95,-.02],[u-.95,.5],[u-.8,.66],[u+.8,.66],[u+.95,.5],[u+.95,-.02]],v(y)-.42,v(y)-.2);
      for(const [a,b,p,q] of [[u-1.2,u-.7,.8,.95],[u+.7,u+1.2,.8,.95],[u-1.2,u-1.08,0,.9],[u+1.08,u+1.2,0,.9]]) f.slab(a,b,v(y),v(y)+.85,p,q); f.slab(u-1.24,u+1.24,v(y)+.85,v(y)+.95,.76,1); for(const s of [-1.24,1.12]) f.slab(u+s,u+s+.12,v(y)+.85,v(y)+.95,0,.8);
      kit.material='rust'; if(detail<2) { diamonds(kit,f,u-.7,u+.7,v(y)+.15,v(y)+.8,.88,detail,'rust'); } }
    // cornice and the stepped attic over it
    cornice(kit,f,0,L,v(E)+.42,.6,'white',.6); kit.material='white'; f.slab(-.45,L+.45,v(E)+.42,v(E)+.58,-.5,.66);
    for(const [a,b,y] of [[.1,L-.1,E+.9],[.8,L-.9,E+1.25],[1.15,L-1.25,E+1.8]] as const) { kit.material=BUTTER; f.slab(a,b,v(E)-.1,v(y),-.45,-.05); kit.material='white'; f.slab(a-.04,b+.04,v(y),v(y)+.1,-.5,0); }
    // loggias: curved floors, white rails with iron between, columns
    const deck=(by:number,y0:number,y1:number,of:string)=>{ kit.material=of; hull(kit,f,[[0,-DEEP],...bend(by,detail)],v(y0),v(y1)); };
    deck(0,87.3,89.3,BUTTER); for(const [k,y] of [92.75,95.95,99.3].entries()) {
      deck(-.1,y-.42,y-.2,BUTTER); deck(.06,y-.2,y+.06,'white'); const edge=bend(.02,detail), inner=bend(-.1,detail);
      for(let i=0;i+1<edge.length;i++) { const q=(y0:number,y1:number,of:string)=>{ kit.material=of; hull(kit,f,[inner[i],edge[i],edge[i+1],inner[i+1]],v(y0),v(y1)); }; q(y+.06,y+.24,'white'); q(y+.78,y+.9,'white'); if(detail<2 && i%2) q(y+.24,y+.78,i%4===1 ? 'white' : 'rust'); }
      if(k===2 && detail<2) { const e=bend(-.02,detail), i=bend(-.05,detail); kit.material='glassFrost'; for(let j=0;j+1<e.length;j++) hull(kit,f,[i[j],e[j],e[j+1],i[j+1]],v(y+.9),v(y+1.6)); } }
    for(const [lo,hi] of LOFT) for(const [u,d] of [[-1.5,.02],[-3.42,-1.3]]) column(kit,f.point(u,d),v(lo),v(hi)-.4,.17,detail,'white');
    { const g=side(8); kit.material='white'; g.block(0,g.l,v(87.4),v(99.2),0,.03); }
    // the glass lift on the east side
    { const g=side(1); kit.material='white'; g.slab(5.2,6.9,v(87.9),v(91),0,1.3); kit.material='glass'; g.slab(5.25,6.85,v(91),v(97.9),0,1.25); kit.material='white'; for(const u of [5.2,6.8]) for(const d of [0,1.2]) g.slab(u,u+.1,v(91),v(98),d,d+.1); for(const y of [91,94.4,97.9]) g.slab(5.18,6.92,v(y),v(y)+.12,0,1.32); }
    // the fence: cream wall, red-brown slats and three gates
    const D=.7, M='limeMadder', o=(u:number)=>u-X; low(kit,f,o(-2),o(.3),v(87.2),v(89.35),D,BUTTER,'white'); kit.material='white'; f.slab(o(-2),o(.3),v(89.8),v(89.88),D-.18,D-.08);
    for(const [a,b] of [[2.4,5.2],[5.6,8.6]]) { low(kit,f,o(a),o(b),v(87.3),v(89.05),D,BUTTER,'white'); kit.material=M; for(let i=0;i<5;i++) f.slab(o(a),o(b),v(89.18)+i*.145,v(89.28)+i*.145,D-.16,D-.08); }
    for(const [a,b,y] of [[.3,.72,90.1],[1.98,2.4,90.1],[5.2,5.6,90.2],[8.6,9.05,90.6],[11.92,12.35,90.6],[-2.45,-2,90],[-5.1,-4.65,90]] as const) post(kit,f,o(a),o(b),v(87.1),v(y),D,'white');
    gate(kit,f,o(.72),o(1.98),v(87.9),v(89.65),.22,D-.08,detail,M,1); gate(kit,f,o(9.05),o(11.92),v(88.4),v(90.25),.35,D-.08,detail,M); gate(kit,f,o(-4.65),o(-2.45),v(87.5),v(89.5),.35,D-.08,detail,M);
  }); };

// ---- 2494: pale green, a bay under a stepped gable with blue tiles, loggias beside it --------------------------
const GREEN='limePistachio';
const f2494=(h:House)=>sheet(h,[94,97.7,101.1],{
  0:[],1:[],
  2:[{u:1.35,half:1.12,y0:90.5,y1:93.2,pane:'loggia',own:true},{u:1.35,half:1.12,y0:94.05,y1:97.2,pane:'loggia',own:true},{u:1.35,half:1.12,y0:97.75,y1:100.5,pane:'loggia',own:true},...[[91.4,92.95],[94.6,96.35],[98.1,99.7]].map(([a,b])=>w(3.75,.42,a,b,TALL))],
  3:[w(3,.42,91.4,92.9,G),w(3,.42,95,96.4,G),w(3,.42,98.3,99.7,G),w(8,.42,91.4,92.9,G),w(8,.42,95,96.4,G),w(8,.42,98.3,99.7,G)],
  7:[...[2.5,6,9.5,13,16.5].flatMap(u=>[w(u,.42,91.2,92.6,G),w(u,.42,95,96.4,G),w(u,.42,98.3,99.7,G)])]},
  {wall:GREEN,band:'white',wide:.1,loggiaOpen:true},
  ({kit,side,v,detail})=>{ const f=side(0);
    // the bay: two storeys on three faces
    const plan=(by:number):(readonly [number,number])[]=>[[.45-by,-.02],[.45-by,.05],[.95-by*.5,.8+by],[2.9+by*.5,.8+by],[3.4+by,.05],[3.4+by,-.02]], part=(by:number,y0:number,y1:number,of:string)=>{ kit.material=of; hull(kit,f,plan(by),v(y0),v(y1)); };
    part(0,88.2,98.3,GREEN); part(.03,94,94.95,'white'); for(const y of [91.15,93.85,94.95,97.5]) part(.09,y,y+.14,GREEN); part(.16,98.2,98.36,GREEN); part(.1,98.36,98.48,'white'); part(.02,98.48,98.9,'white');
    const faces:readonly (readonly [readonly [number,number],readonly [number,number],number])[]=[[[.45,.05],[.95,.8],1],[[.95,.8],[2.9,.8],2],[[2.9,.8],[3.4,.05],1]];
    for(const [p,q,n] of faces) { const l=Math.hypot(q[0]-p[0],q[1]-p[1]), at=(s:number,y:number,o:number)=>{ const t=[(q[0]-p[0])/l,(q[1]-p[1])/l], [x,z]=f.point(p[0]+t[0]*s-t[1]*o,p[1]+t[1]*s+t[0]*o); return new Vector3(x,y,z); }, e=at(0,0,1).sub(at(0,0,0)), field=(a:number,b:number,y0:number,y1:number,o:number,of:string)=>{ kit.material=of; kit.quad(at(a,y0,o),at(b,y0,o),at(b,y1,o),at(a,y1,o),e); };
      for(const [y0,y1] of [[91.45,93.75],[95.2,97.4]]) { field(.08,l-.08,v(y0),v(y1),.02,'white'); const m=n*(detail ? 1 : y0<92 ? 3 : 1), s=(l-.24)/m, cut=y1-.65; for(let i=0;i<m;i++) for(const [a,b] of [[y0+.08,cut-.03],[cut+.03,y1-.08]]) field(.12+s*i+.025,.12+s*(i+1)-.025,v(a),v(b),.035,'glass'); if(!detail && y0<92) for(const y of [92.1,92.7]) field(.1,l-.1,v(y)-.012,v(y)+.012,.04,'white'); } }
    // stepped gable and the picture in blue tiles
    const c=1.93; kit.material=GREEN; f.slab(0,3.86,v(98.2),v(101.75),-.35,.02); pane(kit,f,c,.55,v(99.5),v(100.65),.03); kit.material='white'; f.block(c-.03,c+.03,v(99.5),v(100.65),.07,.09); kit.material=GREEN; f.slab(.3,3.56,v(101.7),v(102.3),-.35,.02); poly(kit,f,[[.62,v(102.3)],[3.24,v(102.3)],[3.24,v(103.2)],[c+.5,v(103.35)],[c,v(103.8)],[c-.5,v(103.35)],[.62,v(103.2)]],-.35,.02);
    kit.material='white'; for(const s of [0,3.0]) f.slab(s-.1,s+.96,v(101.75),v(101.95),-.4,.3); for(const s of [.25,3.2]) f.slab(s,s+.4,v(102.3),v(102.4),-.4,.1); for(const [a,p,b,q] of [[.55,103.2,c-.5,103.35],[c-.5,103.35,c,103.8],[c,103.8,c+.5,103.35],[c+.5,103.35,3.31,103.2]]) poly(kit,f,[[a,v(p)],[b,v(q)],[b,v(q)+.13],[a,v(p)+.13]],-.4,.12);
    f.block(c-.8,c+.8,v(100.75),v(100.95),0,.2); poly(kit,f,[[c-.62,v(101.1)],[c+.62,v(101.1)],[c+.62,v(102.3)],[c+.35,v(102.75)],[c,v(102.95)],[c-.35,v(102.75)],[c-.62,v(102.3)]],.02,.04); kit.material='azulejo';
    if(detail<2) { poly(kit,f,oval(c,v(102),.3,.46,14),.04,.05); for(const s of [-1,1]) { poly(kit,f,oval(c+s*.43,v(101.55),.12,.28,10),.04,.05); poly(kit,f,oval(c+s*.38,v(102.35),.13,.2,10),.04,.05); } poly(kit,f,oval(c,v(101.28),.42,.09,10),.04,.05); kit.material='white'; poly(kit,f,oval(c,v(102.05),.17,.28,12),.05,.055); }
    // the loggias: back walls with their doors, rails of turned posts
    const g=side(2), a=.23, b=2.47; for(const [i,[y0,y1]] of ([[90.5,93.2],[94.05,97.2],[97.75,100.5]] as const).entries()) { kit.material=GREEN; g.block(a,b,v(y0),v(y1),-1.14,-1.09); kit.material='white'; g.block(.5,1.5,v(y0),v(y0)+2.35,-1.09,-1.05); kit.material=i ? 'glass' : 'timber'; g.panel(.6,1.4,v(y0)+.04,v(y0)+2.25,-1.04); if(i) { kit.material='white'; g.block(.97,1.03,v(y0),v(y0)+2.25,-1.04,-1.01); } }
    for(const y of [94.05,97.75]) { kit.material=GREEN; g.block(a-.15,b+.1,v(y)-.55,v(y),0,.16); kit.material='white'; g.block(a-.15,b+.1,v(y)-.06,v(y)+.04,0,.24); g.slab(a,b,v(y)+.04,v(y)+.16,-.06,.14); g.slab(a-.05,b+.05,v(y)+.8,v(y)+.92,-.08,.18); const n=detail>1 ? 0 : detail ? 5 : 8; for(let i=0;i<n;i++) { const u=a+(b-a)*(i+.5)/n; column(kit,g.point(u,.04),v(y)+.14,v(y)+.82,.065,2,'white'); } if(detail>1) g.slab(a,b,v(y)+.16,v(y)+.8,.02,.05); }
    kit.material=GREEN; g.block(2.47,3.05,v(88.6),v(98.7),0,.12); kit.material='white'; g.slab(-.05,g.l+.3,v(head(h,2)!)-.24,v(head(h,2)!)+.03,-.1,.45); g.block(3.2,4.3,v(93.3),v(94.5),0,.03); g.block(3.2,4.3,v(96.75),v(98),0,.03);
    { const p=g.point(2.75,.06); kit.material='limeTan'; drum(kit,p,.1,.1,v(98.7),v(98.82),10); drum(kit,p,.12,.27,v(98.82),v(99.1),10); }
    kit.material='stone'; for(let i=0;i<5;i++) g.slab(.35,2.3,v(89),v(89.5+.2*(i+1)),0,1.5-.3*i);
    // the street fence: pale posts, a low wall, dark rails and the open gate
    const D=1.1; for(const [p,q] of [[-.1,3.55],[5.3,7],[7.25,9]]) { low(kit,f,p,q,v(88.3),v(89.9),D,GREEN); kit.material='iron'; f.slab(p,q,v(90.3),v(90.5),D-.16,D-.12); rails(f,p,q,v(89.95),v(90.3),D-.14,detail,.3); }
    for(const [p,q,y] of [[3.55,3.87,91.1],[4.87,5.3,91.15],[7,7.25,90.9],[9,9.45,91.3],[-.65,-.1,91],[-3.1,-2.85,90.9]] as const) post(kit,f,p,q,v(88.2),v(y),D,'limeFaint'); diamonds(kit,f,-2.85,-.65,v(89),v(90.6),D-.1,detail,'iron');
    kit.material='iron'; const leaf=f.point(3.9,D-.1), far=f.point(4,D-1.05), up=(p:P,y:number)=>new Vector3(p[0],y,p[1]), e=new Vector3(...[far[1]-leaf[1],0,leaf[0]-far[0]] as [number,number,number]); if(detail<2) for(let i=0;i<7;i++) { const k=i/6, p:P=[leaf[0]+(far[0]-leaf[0])*k,leaf[1]+(far[1]-leaf[1])*k], r:P=[p[0]+(far[0]-leaf[0])*.03,p[1]+(far[1]-leaf[1])*.03]; for(const s of [1,-1]) kit.quad(up(p,v(89.45)),up(r,v(89.45)),up(r,v(91)),up(p,v(91)),e.clone().multiplyScalar(s)); }
  },{},2);

// ---- south side ------------------------------------------------------------------------------------------------
const DARK={grid:[2,4] as const,frame:'doorGreen'};
// 3168: cream and worn, a door at the west end, two balconies over each other on the middle axis.
const f3168=(h:House)=>sheet(h,[92,95.8,99.3],{0:[
    w(1.45,.53,89.75,91.55,DARK),w(5.05,.55,89.75,91.55,DARK),boards(8.75,.55,91.6,'doorGreen',{y0:86.95,fanlight:true,entryLeaf:'lowFanlight',raisedEntry:true}),
    w(1.45,.53,93.35,95,DARK),w(5.05,.55,92.4,95.05,DARK),w(8.8,.53,93.4,95.1,DARK),w(1.45,.53,97.15,98.4,{grid:[2,3],frame:'doorGreen'}),w(5.05,.55,96.05,98.45,DARK),w(8.8,.53,97.25,98.5,{grid:[2,3],frame:'doorGreen'})],
    1:[],7:[w(2.5,.42,90.2,91.5,G),w(2.5,.42,93.6,94.9,G)],2:[]},
  {wall:'limeFaint',band:STONE,wide:.17},
  ({kit,f,v,detail})=>{ const L=f.l; kit.material='limeSand'; for(const [a,b] of [[0,8.03],[9.47,L]]) { f.block(a,b,v(88.75),v(88.9),0,.06); } for(const [a,b] of [[0,.75],[2.15,4.35],[5.75,6.7],[7.7,8.03],[9.47,L]]) { f.block(a,b,v(86.3),v(88.75),0,.045); if(detail<1) { kit.material='limeDark'; for(const y of [87.1,87.65,88.2]) f.block(a,b,v(y)-.008,v(y)+.008,.045,.048); kit.material='limeSand'; } }
    for(const u of [1.45,5.05]) { kit.material=STONE; f.block(u-.7,u+.7,v(86.3),v(88.75),0,.03); pane(kit,f,u,.55,v(87.5),v(88.4),.03,'doorGreen'); if(detail<2) { kit.material='iron'; for(let i=0;i<=6;i++) f.block(u-.55+i*.18,u-.53+i*.18,v(87.5),v(88.4),.09,.11); } } kit.material='limeSand'; f.block(6.7,7.7,v(86.3),v(88.75),0,.045); kit.material='dark'; f.block(6.85,7.55,v(87.85),v(88.15),.045,.05);
    piers(kit,f,[[0,.3],[L-.4,L]],v(88.9),v(head(h)!)-.2,.07,STONE);
    for(const [u,y] of [[1.45,91.55],[5.05,91.55],[1.45,95],[5.05,95.05],[8.8,95.1]]) { kit.material=STONE; f.block(u-.85,u+.85,v(y)+.24,v(y)+.36,0,.16); }
    for(const [u,y] of [[1.45,89.75],[5.05,89.75],[1.45,93.35],[8.8,93.4]]) apron(kit,f,u,.78,v(y)-.06,detail);
    kit.material='limeSmoke'; f.block(.3,L-.4,v(91.95),v(92.02),0,.05);
    for(const [y,br] of [[92.38,true],[96.03,false]] as const) { railed(kit,f,4.05,6.05,v(y),.72,detail,{slab:'limeTan',tall:.95}); if(br) { kit.material='limeTan'; for(const u of [4.4,5.45]) poly(kit,f,[[u,v(y)-.62],[u+.24,v(y)-.62],[u+.24,v(y)-.16],[u,v(y)-.16]],0,.42); } else { kit.material='limeFaint'; f.slab(4.15,5.95,v(y)-.5,v(y)-.16,-.02,.45); } }
    cornice(kit,f,0,L,v(head(h)!),.4,'limeFaint',.4);
    { const g=f; kit.material='iron'; if(detail<2) rails(g,L+.15,L+4.2,v(86.2),v(87.9),.05,detail,.3); }
  });
// 2220: pink between stone pilasters, crests over the lights, balconies of wrought iron.
const WINE={grid:[2,4] as const,frame:'wine'};
const f2220=(h:House)=>sheet(h,[92.65,95.85,100],{0:[
    w(1.65,.5,90.2,91.75,WINE),w(5.6,.52,90.2,91.75,WINE),boards(9.5,.52,91.75,'timber',{y0:88.15,fanlight:true,entryLeaf:'lowFanlight',raisedEntry:true}),
    w(1.65,.5,92.75,95.1,WINE),w(5.6,.52,93.5,95.05,WINE),w(9.55,.52,92.75,95.15,WINE),w(1.65,.5,96.9,98.35,WINE),w(5.6,.52,96.1,98.35,WINE),w(9.55,.52,97,98.45,WINE)],
    1:[w(4,.42,90.3,91.6,G),w(4,.42,93.7,94.9,G),w(4,.42,97,98.2,G)],3:[w(12,.42,90.3,91.6,G),w(12,.42,93.7,94.9,G),w(12,.42,97,98.2,G)]},
  {wall:'limeSalmon',band:STONE,wide:.2},
  ({kit,f,v,detail})=>{ const L=f.l, P=[[0,.42],[2.68,3.3],[7.85,8.5],[10.75,L]] as const; piers(kit,f,P,v(87),v(head(h)!)-.1,.1,STONE);
    kit.material=STONE; for(const [a,b] of [[0,8.75],[10.25,L]]) f.block(a,b,v(86.8),v(89.05),0,.07); f.block(3.3,7.85,v(89.05),v(89.14),0,.1);
    for(const y of [92.5,95.25,95.72]) f.block(3.3,7.85,v(y),v(y)+.15,0,.07); for(const [a,b] of [[.42,2.68],[8.5,10.75]]) for(const y of [95.25,95.72]) f.block(a,b,v(y)+.02,v(y)+.14,0,.06);
    for(const u of [1.65,5.6,9.55]) { kit.material='azulejoWhite'; f.block(u-.56,u+.56,v(95.45),v(95.68),0,.06); kit.material='azulejo'; if(detail<2) for(let i=0;i<7;i++) poly(kit,f,oval(u-.48+i*.16,v(95.565),.055,.08,6),.06,.07); }
    for(const [u,y] of [[1.65,91.75],[5.6,91.75],[9.5,91.75],[1.65,95.1-.22],[5.6,95.05-.17],[9.55,95.15-.24],[1.65,98.35],[5.6,98.35],[9.55,98.45]]) { if(y>94 && y<95.2) { kit.material=STONE; poly(kit,f,oval(u,v(y)+.32,.3,.12),0,.14); } else crest(kit,f,u,.88,v(y)+.2,detail); }
    for(const [u,y] of [[1.65,90.2],[5.6,90.2],[5.6,93.5],[1.65,96.9],[9.55,97]]) { kit.material=STONE; f.block(u-.85,u+.85,v(y)-.2,v(y)-.06,0,.18); }
    for(const [u,y] of [[1.65,92.72],[9.55,92.72],[5.6,96.07]]) { railed(kit,f,u-1.2,u+1.2,v(y),.6,detail,{slab:STONE,iron:'wine',tall:.95,lattice:true}); kit.material=STONE; for(const s of [-.85,.6]) poly(kit,f,[[u+s,v(y)-.55],[u+s+.25,v(y)-.55],[u+s+.25,v(y)-.16],[u+s,v(y)-.16]],0,.36); }
    kit.material=STONE; cornice(kit,f,0,L,v(head(h)!)+.05,.5,STONE,.38);
    kit.material='stone'; f.block(8.85,10.15,v(87.4),v(88.1),0,.35); });
// 2412: blue-grey over a rusticated base, a triple light with an arch on both floors of the middle bay, a pediment.
const DOVE='limeDove', INK={grid:[3,4] as const,frame:'doorGreen'};
const f2412=(h:House)=>sheet(h,[91.55,95.1,99.3],{0:[
    w(2.05,.5,90.1,90.8,{grid:[3,2],frame:'doorGreen'}),w(5.7,.5,90.1,90.8,{grid:[3,2],frame:'doorGreen'}),w(9,.5,90.1,90.8,{grid:[3,2],frame:'doorGreen'}),
    w(2.05,.48,92.4,94.15,TALL),w(9,.48,92.4,94.15,TALL),{...w(5.6,.42,92.45,93.95,TALL),rise:.4,own:true},...[4.6,6.6].map(u=>({...w(u,.24,92.45,93.6,{grid:[1,3],frame:'white'}),own:true})),
    w(2.05,.54,96,97.6,INK),w(9,.54,96,97.6,INK),{...w(5.6,.42,95.12,97.2,INK),rise:.42,own:true},...[4.6,6.6].map(u=>({...w(u,.26,95.12,97,{grid:[2,4],frame:'doorGreen'}),own:true}))],
    1:[w(3,.42,92.6,93.9,G),w(3,.42,96.1,97.3,G),w(9,.42,92.6,93.9,G),w(9,.42,96.1,97.3,G)],3:[w(5,.42,92.6,93.9,G),w(5,.42,96.1,97.3,G),w(11,.42,92.6,93.9,G),w(11,.42,96.1,97.3,G)]},
  {wall:DOVE,band:STONE,wide:.18},
  ({kit,f,v,detail})=>{ const L=f.l; kit.material='limeSand'; const gaps=[[0,1.37],[2.73,5.02],[6.38,8.32],[9.68,L]]; for(const [a,b] of gaps) f.block(a,b,v(87.8),v(91.4),0,.06); f.block(0,L,v(91.4),v(91.58),0,.1); if(!detail) { kit.material='limeDark'; for(const [a,b] of gaps) for(const y of [89.3,89.85,90.4,90.95]) f.block(a,b,v(y)-.01,v(y)+.01,.06,.064); }
    if(detail<2) for(const u of [2.05,5.7,9]) { kit.material='iron'; for(const s of [-.7,.66]) f.block(u+s,u+s+.04,v(89.95),v(91),.1,.14); diamonds(kit,f,u-.68,u+.68,v(89.95),v(91),.12,detail,'iron'); }
    piers(kit,f,[[0,.42],[3.6,4.1],[7.15,7.65],[L-.42,L]],v(91.58),v(head(h)!)-.1,.1,STONE); kit.material='limeSand'; for(const u of [2.05,5.7,9]) for(const [y0,y1] of [[87.8,89.95],[91.02,91.4]]) f.block(u-.68,u+.68,v(y0),v(y1),0,.06); kit.material=STONE; const E=head(h)!; f.block(0,L,v(94.98),v(95.12),0,.09); 
    for(const u of [2.05,9]) { crest(kit,f,u,.8,v(94.15)+.18,detail); apron(kit,f,u,.78,v(92.4)-.08,detail); crest(kit,f,u,.72,v(97.6)+.18,detail); apron(kit,f,u,.72,v(96)-.08,1); }
    for(const [lo,mid,y] of [[92.42,93.68,93.95],[95.12,97.05,97.2]]) { kit.material=STONE; for(const [a,b] of [[4.2,5.08],[6.12,7]]) f.block(a,b,v(mid),v(mid)+.2,0,.18); hood(kit,f,5.6,.44,v(y),.42,.2,.16,detail ? 8 : 16); f.block(5.5,5.7,v(y)+.55,v(y)+.95,0,.22); poly(kit,f,oval(5.6,v(y)+.95,.16,.13),0,.2); for(const u of [4.28,4.98,6.22,6.92]) column(kit,f.point(u,.1),v(lo),v(mid),.085,detail,STONE); }
    apron(kit,f,5.6,1.5,v(92.42),detail); for(const s of [-1.2,1.2]) poly(kit,f,oval(5.6+s,v(92.18),.13,.16,8),0,.1);
    // balcony of stone with pierced slabs
    kit.material='limeTan'; f.slab(3.95,7.25,v(94.9),v(95.1),-.02,.78); f.slab(4.15,7.05,v(94.66),v(94.9),-.02,.5); for(const [a,b] of [[3.95,4.15],[4.95,5.1],[6.1,6.25],[7.05,7.25]]) f.slab(a,b,v(95.1),v(95.95),.6,.78); f.slab(3.9,7.3,v(95.95),v(96.07),.56,.82); for(const u of [3.95,7.07]) { f.slab(u,u+.18,v(95.95),v(96.07),0,.6); if(detail<2) for(const d of [.12,.34]) f.slab(u+.03,u+.15,v(95.1),v(95.95),d,d+.1); }
    if(detail<2) for(const [a,b] of [[4.15,4.95],[5.1,6.1],[6.25,7.05]]) { const m=(a+b)/2, k=(b-a)/2; for(const s of [-1,0,1]) poly(kit,f,oval(m+s*k*.64,v(95.52),k*.26,.38,10),.64,.74); } else f.slab(4.1,7.1,v(95.1),v(95.95),.66,.72);
    // the pediment breaks the cornice over the middle bay
    cornice(kit,f,0,3.5,v(E)+.05,.45,STONE,.42); cornice(kit,f,7.75,L,v(E)+.05,.45,STONE,.42); cornice(kit,f,3.5,7.75,v(E)+.05,.6,STONE,.42); const c=5.62; kit.material=DOVE; poly(kit,f,[[3.35,v(E)],[7.9,v(E)],[c,v(E+1.25)]],-3,.12);
    for(const s of [-1,1]) { const e=c+s*2.65; kit.material=STONE; poly(kit,f,[[e,v(E-.05)],[c,v(E+1.25)],[c,v(E+1.55)],[e,v(E+.22)]],0,.55); kit.material='tile'; poly(kit,f,[[e+s*.1,v(E+.18)],[c,v(E+1.55)],[c,v(E+1.67)],[e+s*.1,v(E+.32)]],-3.1,.66); } kit.material=STONE; poly(kit,f,oval(c,v(E+.5),.2,.24),.12,.2);
    // two gates in the gap to the next house, the posts with pointed stones
    const D=-.9, base=88.9; for(const [a,b] of [[-3.8,-3.5],[-2.4,-2],[-1.8,-1.4],[-.4,-.02]]) { kit.material='limeSmoke'; f.slab(a,b,v(88.3),v(91.5),D-.35,D); f.slab(a-.04,b+.04,v(91.5),v(91.62),D-.39,D+.04); const p=f.point((a+b)/2,D-.17); drum(kit,p,.1,.19,v(91.62),v(91.85),8); drum(kit,p,.19,.02,v(91.85),v(92.3),8); }
    for(const [a,b,of] of [[-3.5,-2.4,'oxblood'],[-1.4,-.4,'doorGreen']] as const) { kit.material=of; f.slab(a,b,v(base),v(base)+1.05,D-.2,D-.15); rails(f,a,b,v(base)+1.05,v(91.35),D-.17,detail,.14); hood(kit,f,(a+b)/2,(b-a)/2-.05,v(91.35),.35,.05,D-.15,detail ? 6 : 12); }
    kit.material='limeSmoke'; f.slab(-2,-1.8,v(88.3),v(91.2),D-.3,D-.05);
  });

const sheets:Record<number,(h:House)=>Front>={858887180:f1375,410572509:f2090,436201864:f2392,727719828:f2494,1628421857:f3168,1414243863:f2220,2124087541:f2412};
export const almeida562Seeds=Object.keys(sheets).map(Number);
export const almeida562=(h:House,look:Look):Look=>{
  const own=sheets[h.seed]; if(!own || h.front || !h.lidar?.compound) return look;
  const made={...dress(h,look,own(h)),seam:undefined,parapet:undefined};
  return h.seed===410572509 ? {...made,roof:{...made.roof,over:.06}} : made; // its eave lies behind a parapet
};
