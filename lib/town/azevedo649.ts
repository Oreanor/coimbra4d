import type { CompoundRoof, House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { Vector3 } from 'three';
import { dress, wallOf, type Front } from './castro479.ts';
import { w } from './flores483.ts';
import { plan } from './surveyKit.ts';
import { pane } from './vieira523.ts';
import { arched, hood, leaf, low, rail, slab, type Cap, type Draw } from './queiros596.ts';
import { gate, post, raised, run, sheet, skin, walls } from './trindade609.ts';
import { band, curve, level, raised as carried } from './evenBand.ts';

// Rua Lourenço de Almeida Azevedo and Rua do Instituto Maternal, 2026 (ticket 649).
// Roofs off the laser of 2024, fronts off the Street View of March 2022 and June 2026, all its cameras of the row solved together. See dossiers/today/rua-lourenco-de-almeida-azevedo/round-649.md.
// Heights are over the sea, metres along a wall from its left end as seen from outside.

type Plan=ReturnType<typeof plan>;
type Tilt=readonly [y:number,along:number,into:number];
type Roof={ /** corners of the plan */ n:number; /** eave recorded before, so that a later survey is never overwritten */ was?:number;
  eaves:number; ridge:number; floors?:number; finish?:CompoundRoof['finish']; slopes:readonly Tilt[]; groups?:number[][]; caps?:(p:Plan)=>Cap[];
  /** The recorded plan follows the eaves: the walls stand this far inside it. */ inset?:number };

/** Four slopes that rise from the walls of a square pavilion. */
const sides=(l:number,d:number,y:number,rise:number):Tilt[]=>[[y,0,rise],[y+rise*d,0,-rise],[y,rise,0],[y+rise*l,-rise,0]];
/** The gate pavilions of the stadium: a skirt of tiles, then a steep trunk; the cap over it is drawn. */
const pavilion=(l:number,y:number):Roof=>({n:4,inset:.45,eaves:y,ridge:y+2.45,slopes:[...sides(l,4.05,y,1.25),...sides(l,4.05,y-.99,3.45),[y+2.45,0,0]],groups:[[0,1,2,3,8],[4,5,6,7,8]]});

const roofs:Record<number,Roof>={
  // 2808. Hipped; the strip along the alley is a low side porch.
  1108758944:{n:11,was:91.2,eaves:91.15,ridge:93.6,slopes:[[91.05,0,.43],[96.6,0,-.4],[93.87,-.42,0],[94.05,.42,0],[336,-40,0],[-185,0,40],[89.5,-.35,0],[-153.4,40,0]],groups:[[0,1,2,3,4],[0,1,2,3,5],[6,7]]},
  // 2521. A ridge along the street.
  1647919705:{n:4,was:101.4,eaves:101.65,ridge:103.8,slopes:[[101.65,0,.42],[106.15,0,-.43]]},
  // 2445. The same; two boxes of dormers to the street. The back wing ends in a low terrace.
  172818074:{n:10,was:101.5,eaves:101.45,ridge:103.85,slopes:[[101.45,0,.5],[106.2,0,-.445],[616.5,0,-40],[94.5,0,0]],groups:[[0,1,2],[3]],caps:p=>[{ring:p.box(2.7,5.1,.5,2.6),plane:[0,0,102.85]},{ring:p.box(8.6,9.9,.6,2.5),plane:[0,0,102.65]}]},
  // 2718. Changing rooms of the stadium under a flat roof.
  74554631:{n:4,eaves:92.2,ridge:92.2,floors:1,finish:'limeSmoke',slopes:[[92.2,0,0]]},
  // 6231. No building: the laser has nothing over the ground here, the orthophoto the red runway of the jumpers.
  564214644:{n:4,eaves:88.6,ridge:88.6,floors:1,finish:'red',slopes:[[88.6,0,0]]},
  // 2771. Hipped, one storey.
  634624174:{n:8,eaves:92.95,ridge:94.8,floors:1,slopes:[[92.85,0,.34],[96.65,0,-.36],[93.2,.4,0],[99.6,-.4,0]]},
  // 1500. The left part is a storey higher; behind the balustrade of the rest lies a tiled roof, not a terrace.
  519689781:{n:4,was:101,eaves:100,ridge:105.8,slopes:[[103.1,0,.47],[109.1,0,-.6],[247,-40,0],[100,0,.573],[109.05,0,-.59]],groups:[[0,1,2],[3,4]]},
  // 1117. A ridge along the street and another over the back wing.
  1969449378:{n:8,was:108.9,eaves:108.8,ridge:110.45,slopes:[[108.82,0,.28],[112.05,0,-.285],[109.42,.3,0],[111.5,-.3,0],[113.6,0,-.29]],groups:[[0,1],[0,2,3,4]]},
  // 4223. One tall floor under a gable roof.
  2022992852:{n:4,eaves:104.3,ridge:106.65,floors:1,slopes:[[104.2,0,.37],[109.1,0,-.37]]},
  // 478. Hipped.
  1989581454:{n:4,eaves:105.15,ridge:108.35,floors:1,slopes:[[105.35,0,.42],[111.9,0,-.425],[105.05,.43,0],[118.17,-.43,0]]},
  // 3430. One slope along the garden.
  1173977541:{n:6,was:105,eaves:104.15,ridge:105.35,slopes:[[105.35,-.105,0]]},
  // 4306. Two roofs and a flat strip between them.
  1139854549:{n:8,was:74.9,eaves:75,ridge:77,slopes:[[75.45,0,.55],[77.6,0,-.57],[331,-40,0],[75,0,.72],[78.55,0,-.7],[-293,40,0],[75.1,0,0]],groups:[[0,1,2],[3,4,5],[6]]},
  // 603. A tiled top set back behind terraces, the rounded corner flat; the head of the lift over the ridge.
  522287113:{n:9,was:108,eaves:106,ridge:110.6,slopes:[[106,0,0],[108.3,0,.33],[112.9,0,-.31],[38,0,40],[42,40,0]],groups:[[0],[1,2,3,4]],caps:p=>[{ring:p.box(18.2,22.6,8.2,11.5),plane:[0,0,112]}]},
  304959627:pavilion(4.04,87.55),
  1079965281:pavilion(4.18,87.2),
};

/** Fronts measured to the edge of the roof over them. */
const ends:Record<number,number>={417654869:94.55,1832638755:96.95,381139361:102.8,119693516:105.9,1647919705:101.6,172818074:101.5,519689781:99.9,1969449378:108.75,1108758944:91.15};

/** 603. The corner is a quarter of a drum, tangent to the long front 1.8 m from the old corner; the loggias beside it are open at their end, so the wall behind them is the wall of the house. */
const DRUM=1.8, LOGGIA_AT=3.25, LOGGIA_DEEP=1.66, LOGGIA_END=8.5;
const drum=(r:readonly P[]):P[]=>{ const n=14, p=plan(r as P[],0), q=plan(r as P[],5), R=2.6, t0=Math.atan2(-1.19,-2.31), arc=Array.from({length:n},(_,i)=>{ const t=t0-(t0+1.5*Math.PI)*i/n; return p.at(DRUM+R*Math.cos(t),R-R*Math.sin(t)); }); return [p.at(DRUM,0),...r.slice(1,6),q.at(LOGGIA_AT,0),q.at(LOGGIA_AT,LOGGIA_DEEP),...arc]; };

export const azevedo649House=(h:House):House=>{
  const o=roofs[h.seed], r=h.outline, end=ends[h.seed];
  if(!r || h.front || h.lidar?.parts) return h;
  // 2033. Its roof came in two bodies already.
  if(h.lidar?.compound) return h.seed===119693516 && h.lidar.eaves===105.48 && h.lidar.openingEaves===undefined ? {...h,lidar:{...h.lidar,openingEaves:end}} : h;
  if(!o) return end && h.lidar?.planes ? {...h,lidar:{...h.lidar,openingEaves:end,planes:undefined,compound:{slopes:h.lidar.planes,groups:[h.lidar.planes.map((_,i)=>i)]}}} : h;
  if(r.length!==o.n || h.lidar?.eaves!==o.was) return h;
  const c=[0,1].map(i=>r.reduce((t,q)=>t+q[i],0)/r.length), ring=o.inset ? r.map(([x,z]):P=>{ const a=x-c[0], b=z-c[1], k=1-o.inset!*Math.SQRT2/Math.hypot(a,b); return [c[0]+a*k,c[1]+b*k]; }) : r;
  const p=plan(ring,0), round=h.seed===522287113 ? drum(r) : undefined, slopes=o.slopes.map(([y,along,into])=>p.pitch(y,into,along,(round ?? ring)[0]));
  return {...h,...(o.inset && {outline:ring}),...(round && {outline:round,beside:undefined,open:undefined,eaves:undefined,land:round.map((_,i)=>i<6 ? h.land?.[i] ?? 0 : i===6 ? h.land?.[5] ?? 0 : -.9+.5*Math.max(0,i-8)/13)}),...(o.floors && {floors:o.floors}),lidar:{eaves:o.eaves,ridge:o.ridge,...(end && {openingEaves:end}),compound:{slopes,groups:o.groups ?? [slopes.map((_,i)=>i)],...(o.caps && {caps:o.caps(p)}),...(o.finish && {finish:o.finish})}}};
};

/** Leaves with their glazing bars: a light of `plain` glass shows none. */
const W={frame:'white',grid:[2,1]} as const, R={pane:'plain',frame:'white',rollerDrop:.96,rollerFinish:'white'} as const, H={frame:'white',grid:[2,1],rollerDrop:.55,rollerFinish:'white'} as const, C={frame:'white',grid:[2,4]} as const;
/** The round corner of 2808: two walls meet at an angle, so the recess is shallow. */
const NOOK={pane:'plain',frame:'white',own:true,recess:.42} as const;
const LOGGIA={pane:'loggia',frame:'white',own:true} as const;
/** What is left of a wall over an arch: between its curve and a level top. */
const over=({kit,f,v,detail}:Draw,of:string,a:number,b:number,spring:number,rise:number,top:number,d0:number,d1:number)=>{ kit.material=of; const n=detail>1 ? 6 : 18, ring=(i:number)=>{ const t=Math.PI*i/n, u=(a+b)/2-(b-a)/2*Math.cos(t), y=spring+rise*Math.sin(t); return [[y,d0],[y,d1],[top,d1],[top,d0]].map(([h,q])=>{ const [x,z]=f.point(u,q); return new Vector3(x,v(h),z); }); }; for(let i=0;i<n;i++) kit.loft(ring(i),ring(i+1),[!i,i===n-1]); };
/** A small gable over a window: two straight slopes, a curl of stone on the top. */
const gablet=({kit,f,v,detail}:Draw,of:string,u:number,half:number,y:number,rise:number,out:number)=>{ kit.material=of; const ring=(a:number,lo:number,hi:number)=>[[lo,0],[lo,out],[hi,out],[hi,0]].map(([h,q])=>{ const [x,z]=f.point(a,q); return new Vector3(x,v(h),z); }); kit.loft(ring(u-half,y,y+.07),ring(u,y,y+rise),[true,false]); kit.loft(ring(u,y,y+rise),ring(u+half,y,y+.07),[false,true]); if(detail<2) { hood({kit,f,v,detail} as Draw,of,u-.1,.05,y+rise-.03,.08,.05,out+.03); hood({kit,f,v,detail} as Draw,of,u+.1,.05,y+rise-.03,.08,.05,out+.03); f.block(u-.06,u+.06,v(y+rise)-.05,v(y+rise)+.12,0,out+.02); } };
/** Rusticated stone: pale blocks with deep joints. */
const rustic=(d:Draw,a:number,b:number,y0:number,y1:number,out:number)=>{ slab(d,'limeAsh',a,b,y0,y1,out); if(d.detail>1 || b-a<.5) return; for(let y=y1-.36,i=0;y>y0;y-=.36,i++) { slab(d,'limeGrey',a,b,y,y+.03,out+.006); if(!d.detail) for(let u=a+(i%2 ? .3 : .62);u<b-.1;u+=.64) slab(d,'limeGrey',u,u+.03,y+.03,y+.36,out+.006); } };
/** A plain frame of stone with a sill. */
const stoneFrame=(d:Draw,u:number,half:number,y0:number,y1:number)=>{ for(const t of [-1,1]) slab(d,'limeOld',u+t*(half+.06)-.06,u+t*(half+.06)+.06,y0,y1,.05); slab(d,'limeOld',u-half-.12,u+half+.12,y1,y1+.12,.05); slab(d,'limeOld',u-half-.18,u+half+.18,y0-.12,y0,.09); };
/** The same wall counted from another point. */
const from=(d:Draw,s:number):Draw=>{ const f=d.f; return {...d,f:{...f,l:f.l+s,block:(a,b,...m)=>f.block(a-s,b-s,...m),slab:(a,b,...m)=>f.slab(a-s,b-s,...m),panel:(a,b,...m)=>f.panel(a-s,b-s,...m),point:(u,at)=>f.point(u-s,at)}}; };
/** Jambs of long and short stones, a lintel and a sill. */
const quoins=(d:Draw,u:number,half:number,y0:number,y1:number,sill=true)=>{ const n=d.detail>1 ? 1 : 6; for(const s of [-1,1]) for(let i=0;i<n;i++) { const wide=i%2 ? .2 : .32, a=u+s*half, b=a+s*wide; slab(d,'limeOld',Math.min(a,b),Math.max(a,b),y0+(y1-y0)*i/n,y0+(y1-y0)*(i+1)/n,.06); } slab(d,'limeOld',u-half-.32,u+half+.32,y1,y1+.16,.07); if(sill) slab(d,'limeOld',u-half-.3,u+half+.3,y0-.15,y0,.12); };
/** The wall where a higher part of the house stands over a lower one: from one point (u, depth) to another, under the slope of the higher roof. */
const cheek=({kit,f,v,detail}:Draw,of:string,A:P,B:P,low:number,high:(t:number)=>number)=>{ const a=f.point(A[0],-A[1]), b=f.point(B[0],-B[1]), l=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(1,Math.ceil(l/(detail ? 1.6 : .4))), q=wallOf(kit,[a,b,[a[0]+(b[1]-a[1]),a[1]-(b[0]-a[0])]],0); kit.material=of; for(let i=0;i<n;i++) { const y=Math.min(high(i/n),high((i+1)/n)); if(y>low) q.slab(l*i/n,l*(i+1)/n,v(low),v(y),-.06,.06); } };
/** A balustrade: posts of stone between a foot and a coping. */
const baluster=({kit,f,v,detail}:Draw,of:string,a:number,b:number,y0:number,y1:number,d0:number,d1:number,step=.24)=>{ kit.material=of; f.slab(a,b,v(y0),v(y0)+.1,d0,d1); f.slab(a,b,v(y1)-.13,v(y1),d0-.03,d1+.03); const n=Math.max(1,Math.round((b-a)/(detail>1 ? 1.2 : detail ? .5 : step))), m=(d0+d1)/2; for(let i=0;i<=n;i++) { const u=a+.05+(b-a-.1)*i/n, k=i%8 || detail>1 ? .05 : .11; f.slab(u-k,u+k,v(y0)+.1,v(y1)-.13,m-k,m+k); } };
/** A block of flats: the slab of a balcony with its rail. */
const shelf=({kit,f,v}:Draw,a:number,b:number,y:number,thick:number,out:number,of='white')=>{ kit.material=of; f.block(a,b,v(y)-thick,v(y),0,out); };
const ends2=({kit,f,v}:Draw,us:number[],y:number,high:number,out:number,of='iron')=>{ kit.material=of; for(const u of us) for(const t of [.5,1]) f.block(u,u+.03,v(y)+high*t-.03,v(y)+high*t,0,out); };
/** The cap of a pavilion: a small steep roof with an eave of its own over the trunk, a finial on top. */
const cap=({kit,f,v}:Draw,l:number,y:number,tip:number)=>{ const at=(u:number,d:number,s:number)=>{ const [x,z]=f.point(u,-d); return new Vector3(x,v(s),z); }, m=l/2, half=1.38, up=new Vector3(0,1,0), C=[[m-half,m-half],[m+half,m-half],[m+half,m+half],[m-half,m+half]] as const, T=at(m,m,tip), inner=at(m,m,y);
  for(let i=0;i<4;i++) { const a=at(C[i][0],C[i][1],y), b=at(C[(i+1)%4][0],C[(i+1)%4][1],y), n=a.clone().add(b).multiplyScalar(.5).sub(inner).setY(0).normalize(), lo=(q:Vector3)=>q.clone().setY(q.y-.14); kit.material='tile'; kit.tri(a,b,T,n.clone().add(up.clone().multiplyScalar(.4)).normalize()); kit.material='white'; kit.quad(lo(a),lo(b),b,a,n); }
  const q=C.map(([u,d])=>at(u,d,y-.14)); kit.quad(q[0],q[1],q[2],q[3],up.clone().negate()); kit.material='terracotta'; const [x,z]=f.point(m,-m); kit.box(x,z,v(tip)-.25,v(tip)+.35,.12,.12,[false,true]); };
/** A niche of the inner sides of the gate: a small red light in a shaped frame. */
const niche=(d:Draw,u:number)=>{ slab(d,'limeTan',u-.27,u+.27,82.95,84,.06); slab(d,'doorCrimson',u-.16,u+.16,83.08,83.7,.09); arched(d,'doorCrimson',u-.16,u+.16,83.7,.18,0,.09); hood(d,'limeTan',u,.3,83.94,.14,.09,.11); slab(d,'limeTan',u-.33,u+.33,82.88,82.98,.14); };
/** One front of a pavilion: a shuttered window in a frame of stone with an apron, a cornice, a brown foot. */
const pavilionFront=(h:House,o:{foot:number;eave:number;tip:number;u:number;half:number;y0:number;y1:number},more:(d:Draw)=>void)=>{ const {u,half,y0,y1,eave,foot}=o, R=half+.29;
  return sheet(h,[eave],{0:[],1:[],2:[],3:[]},{wall:'white',band:'limeTan',wide:.01},d=>{ const {f,kit,v,side}=d;
    slab(d,'doorCrimson',u-half,u+half,y0,y1,.03); arched(d,'doorCrimson',u-half,u+half,y1,.1,0,.05); if(d.detail<2) { slab(d,'dark',u-.01,u+.01,y0,y1,.04); for(const t of [.33,.66]) slab(d,'doorMaroon',u-half,u+half,y0+(y1-y0)*t,y0+(y1-y0)*t+.03,.045); }
    for(const s of [-1,1]) slab(d,'limeTan',u+s*(half+.14)-.14,u+s*(half+.14)+.14,y0-.1,y1+.08,.1); slab(d,'limeTan',u-R,u+R,y0-.16,y0,.16); hood(d,'limeTan',u,half+.1,y1+.02,.12,.13,.1); hood(d,'limeTan',u,R+.06,y1+.14,.16,.12,.24);
    for(const [a,b,y] of [[-R,-R+.16,.5],[-R+.16,-.3,.3],[-.3,-.1,.42],[-.1,.1,.55],[.1,.3,.42],[.3,R-.16,.3],[R-.16,R,.5]]) slab(d,'limeTan',u+a,u+b,y0-y,y0-.14,.07);
    for(const k of [0,1,2,3]) { const e=side(k); kit.material='stoneBuff'; e.slab(-.05,e.l+.05,v(foot-2.5),v(foot),-.1,.06); kit.material='limeOld'; for(const [y,t] of [[-.36,.12],[-.25,.24],[-.14,.38]]) e.slab(-t,e.l+t,v(eave)+y,v(eave)+y+.12,-.1,t); kit.material='tile'; e.slab(-.55,e.l+.55,v(eave)-.03,v(eave)+.1,-.1,.55); e.slab(-.25,e.l+.25,v(eave)+.1,v(eave)+.22,-.1,.25); } cap(d,f.l,eave+2.6,o.tip); more(d); }); };

const fronts:Record<number,(h:House)=>Front>={
  // 7658, 7698. The gate of the Campo de Santa Cruz: twin pavilions; the gateway between them goes with the east one.
  1079965281:h=>pavilionFront(h,{foot:82.53,eave:87.2,tip:93.55,u:2.12,half:.62,y0:83.3,y1:85.2},d=>{ const {side,kit}=d, e=side(1); niche({...d,f:e},.95);
    // The gateway stands back from the street, its opening between two jambs of stone, a wavy top of tiles.
    const a=e.point(1.5,0), b=e.point(1.5,4.85), q:Draw={...d,f:wallOf(kit,[a,b,e.point(6,2)],0)}, l=q.f.l, m=l/2;
    post(q,'white',-.1,.98,81.5,86.05,-.35,0); post(q,'white',3.66,l,81.5,86.05,-.35,0); post(q,'white',.98,3.66,85.42,86.05,-.35,0); for(const u of [.88,3.62]) post(q,'limeTan',u,u+.14,81.5,85.44,-.38,.04); for(const [s,t] of [[-.1,.86],[3.78,l]]) post(q,'stoneBuff',s,t,81,82.66,-.4,.05);
    { const top=curve(0,l,18,s=>q.v(86.05+.34*(1+Math.cos(Math.PI*Math.min(1,Math.abs(s-m)/1.6)))/2)); kit.material='white'; band(kit,q.f,level(top,q.v(86)),top,-.35,0); kit.material='tile'; band(kit,q.f,top,carried(top,.11),-.47,.12); }
    run(q,'iron',[1.04,-.18,82.15],[3.6,-.18,82.15],1.8,.13); }),
  304959627:h=>pavilionFront(h,{foot:82.83,eave:87.55,tip:93.9,u:1.88,half:.51,y0:83.63,y1:85.42},d=>{ const e=d.side(3); niche({...d,f:e},e.l-.95); }),
  // 2808, nº 16. A villa on a foot of rough stone: a round corner with an open loggia, a porch with arches in the nook, the right part forward.
  1108758944:h=>sheet(h,[88,91.15],{0:[w(2.18,.53,85.47,86.9,R),w(3.79,.56,85.47,86.9,R),w(3.15,.52,89.12,90.48,{...H,grid:[3,1]}),low(1.2,.4,83.85,84.2)],9:[w(2.42,.8,85,86.95,R),w(2.42,.78,89.3,90.68,{...H,grid:[3,1]}),raised(leaf(6.6,.5,87,'doorMaroon'),84.92)],1:[],2:[],3:[],8:[w(1.2,.85,84.95,86.95,R),w(1.2,.86,89.35,90.9,NOOK)],7:[w(1.15,.8,84.95,86.95,R),w(1.15,.84,89.35,90.9,NOOK)]},{wall:'limeApricot',band:'limeOld',wide:.01},d=>{ const {f,kit,v,side}=d;
    for(const k of [0,1,2,3,10,9,8,7]) { const e=side(k); rustic({...d,f:e},0,e.l,81.4,84.88,.06); } slab(d,'limeOld',1.35,f.l,86.95,87.1,.14); slab(d,'limeOld',1.35,4.7,85.3,85.45,.12); slab(d,'limeAsh',1.45,1.62,85.45,86.95,.07); slab(d,'limeAsh',2.74,3.2,85.45,86.95,.07); slab(d,'limeAsh',4.38,f.l,84.88,86.95,.05);
    for(const [a,b,y0,y1] of [[1.85,2.6,88.98,90.54],[3.7,4.45,88.98,90.54],[2.6,3.7,90.5,90.64],[2.6,3.7,88.94,89.1]]) slab(d,'limeAsh',a,b,y0,y1,.06);
    const e=side(9), q:Draw={...d,f:e}; for(const [a,b,y0,y1] of [[.95,1.62,89.15,90.78],[3.2,3.42,89.15,90.78],[1.62,3.2,90.7,90.82],[1.62,3.2,89.1,89.28]]) slab(q,'limeAsh',a,b,y0,y1,.06); slab(q,'limeOld',0,3.85,86.98,87.1,.16); slab(q,'limeOld',0,3.6,84.85,84.98,.14);
    // The porch: two arches, a tiled slope over them.
    const o=2.15; post(q,'limeAsh',5,e.l,81,84.88,0,o); for(const [a,b] of [[5,5.55],[7.2,e.l]]) post(q,'limeApricot',a,b,84.88,88.2,o-.25,o); over(q,'limeApricot',5.55,7.2,86.9,.8,88.2,o-.25,o); const s:Draw={...d,f:wallOf(kit,[e.point(5,0),e.point(5,o),e.point(7,1)],0)}; for(const [a,b] of [[0,.45],[1.65,o]]) post(s,'limeApricot',a,b,84.88,88.2,-.22,0); over(s,'limeApricot',.45,1.65,86.95,.6,88.2,-.22,0); post(s,'limeApricot',.45,1.65,84.88,85.6,-.22,0);
    kit.material='tile'; for(let i=0;i<5;i++) e.slab(4.85,e.l,v(88.2)+i*.13,v(88.34)+i*.13,0,o+.2-i*.42); slab(q,'limeAsh',5,5.5,84.88,86.9,o+.04);
    // The round corner: a closed parapet of white, pillars, a white ring under the eave.
    for(const k of [7,8]) { const c=side(k), t:Draw={...d,f:c}, a=k===8 ? -.36 : .02, b=k===7 ? c.l+.36 : c.l-.02, o=.72; slab(t,'limeOld',a,b,87.05,87.2,.14); post(t,'limeOld',a,b,87.8,87.98,-.05,o+.04); post(t,'white',a,b,87.98,89.33,o-.14,o); post(t,'limeOld',a-.02,b+.02,89.33,89.42,o-.18,o+.04); post(t,'white',a,b,90.88,91.16,-.1,o+.1); for(const u of [k===7 ? .06 : c.l-.22,c.l/2-.08]) post(t,'white',u,u+.16,89.42,90.9,o-.16,o); if(k===8) post(t,'white',-.1,.1,89.42,90.9,o-.14,o+.02); const end=k===7 ? a : b; post(t,'white',Math.min(end,end+(k===7 ? .12 : -.12)),Math.max(end,end+(k===7 ? .12 : -.12)),87.98,89.33,0,o-.1); }
    for(const k of [0,1,3,9,10]) { const c=side(k); kit.material='limeOld'; c.slab(k===3 ? 3.5 : k===1 ? 0 : -.3,c.l+(k===9 ? 0 : .3),v(91),v(91.12),-.2,.36); }
    for(const [A,B] of [[[6.2,2.9],[6.2,6.8]],[[8,6.8],[6.2,6.8]]] as [P,P][]) cheek(d,'limeApricot',A,B,86.9,t=>93.82-.42*(A[0]+(B[0]-A[0])*t));
    // That wall is blank but for a tall niche with a round head; the low porch before it has one small light and a roof of tiles against the wall.
    { const q:Draw={...d,f:wallOf(kit,[f.point(6.26,-3.2),f.point(6.26,-6.8),f.point(4,-5)],0)}; slab(q,'limePeach',1.35,1.95,87,89.35,.03); arched(q,'limePeach',1.35,1.95,89.35,.3,0,.03); hood(q,'limeApricot',1.65,.3,89.35,.3,.1,.08); for(const u of [1.25,1.95]) slab(q,'limeApricot',u,u+.1,87,89.37,.08); const e=side(2), c:Draw={...d,f:e}; pane(kit,e,.75,.2,v(85.45),v(86.35),.02,'limeOld'); stoneFrame(c,.75,.2,85.45,86.35); for(const k of [2,3]) { const g=side(k); kit.material='tile'; g.slab(k===3 ? -.2 : 0,g.l+.2,v(86.62),v(86.76),-.1,.28); } }
    // The garden wall with its little gate, the steps of its top, and the wall to the alley of nº 17 with the iron gate between piers.
    for(const [a,b,t] of [[-2.35,0,84.95],[-3.1,-2.35,84.6],[-3.6,-3.1,84.3],[-9.5,-4.55,84.05]]) { post(d,'limeAsh',a,b,81,t-.1,-.05,.27); rustic({...d,f:{...f,block:(p,q,y0,y1,m,n)=>f.block(p,q,y0,y1,m+.27,n+.27)}},a,b,81.4,t-.1,.01); post(d,'limeOld',a-.02,b+.02,t-.1,t,-.1,.33); } run(d,'iron',[-4.5,.12,82.75],[-3.63,.12,82.8],1.2,.12);
    for(const [a,b,t] of [[f.l,7.65,84.95],[8.6,10,85]]) { post(d,'limeAsh',a,b,81,t-.1,-.28,.02); post(d,'limeOld',a,b,t-.1,t,-.33,.06); } run(d,'iron',[7.7,-.12,83.3],[8.55,-.12,83.35],1.5,.12); for(const u of [10.05,12]) { post(d,'limeTan',u,u+.48,82,86,-.4,.08); post(d,'limeOld',u-.08,u+.56,86,86.15,-.48,.16); post(d,'limeOld',u+.06,u+.42,86.15,86.4,-.34,.02); } kit.material='iron'; f.slab(10.55,12,v(83.75),v(86),-.2,-.15);
  }),
  // 2619, nº 17. Two floors of five axes, coral with stone frames: small gables over the upper windows, a balcony of wrought iron over the door.
  417654869:h=>{ const A=[1.66,4.1,8.68,11.1], all=[...A.flatMap(u=>[w(u,.64,86.65,88.26,R),w(u,.63,90.42,92.28,u===8.68 ? H : R)]),w(6.42,.7,89.68,92.2,R),leaf(6.4,.68,88.4,'timberDark')]; return sheet(h,[89.55,94.55],{0:all},{wall:'limeCoral',band:'limeOld',wide:.2},d=>{ const {f,kit,v}=d;
    slab(d,'limeAsh',0,5.55,83,85.48,.07); slab(d,'limeAsh',7.25,f.l,83,85.48,.07); for(const [a,b] of [[0,.3],[f.l-.34,f.l]]) slab(d,'limeOld',a,b,85.48,93.5,.1); slab(d,'limeOld',0,f.l,89.42,89.64,.09);
    for(const u of [...A,6.42]) { gablet(d,'limeOld',u,.92,92.6,.36,.16); if(u!==6.42) for(const y of [86.5,90.28]) { slab(d,'limeOld',u-.95,u+.95,y-.1,y+.1,.17); for(const s of [-.8,.8]) slab(d,'limeOld',u+s-.1,u+s+.1,y-.28,y-.08,.13); } }
    slab(d,'limeOld',0,f.l,93.5,93.75,.14); for(const [y,t] of [[93.82,.12],[93.95,.24],[94.08,.38],[94.21,.5]]) { kit.material='limeOld'; f.block(0,f.l,v(y),v(y)+.14,0,t); } kit.material='tile'; f.slab(-.05,f.l,v(94.35),v(94.5),-.1,.62); kit.material='stoneOld'; f.block(5.35,7.5,v(89.5),v(89.68),0,.62); for(const u of [5.55,7.1]) f.block(u,u+.2,v(89.15),v(89.5),0,.4); rail(d,5.4,7.45,89.68,.58,'iron',.98); ends2(d,[5.4,7.42],89.68,.98,.56);
    // The red wall of its yard, back from the gate of the alley.
    post(d,'limeCoral',-.9,0,84,86.4,-3.2,-2.9);
  }); },
  // 2521, nº 18. Flats of the sixties: a plain grey part with two lights to a floor, a screen of pierced blocks over the entry, long balconies on the right; patterned tiles below.
  1647919705:h=>{ const L=[88.2,91.22,94.5,97.65], left=[[89.35,90.43],[92.43,93.56],[95.53,96.6],[98.63,99.7]], right=[7.93,10.27,12.62];
    return sheet(h,[...L,101.6],{0:[...left.flatMap(([a,b])=>[1.12,3.32].map(u=>w(u,.54,a,b,H))),w(7.9,.52,89.3,90.37,W),w(10.3,.53,89.3,90.37,W),...L.slice(1).flatMap((y,i)=>right.map(u=>w(u,.54,y,y+2.02-i*.04,i===1 && u===12.62 ? R : {frame:'white',rollerDrop:.15,rollerFinish:'white',grid:[2,1]}))),leaf(1.25,1.1,87.72,'panelBrown'),leaf(5.52,.55,87.76,'timberDark'),w(9.18,1.43,86.6,87.74,{pane:'plain',frame:'white'}),w(12.82,.38,89.36,90.3,{pane:'plain',frame:'limeAsh'})]},{wall:'limeSmoke',band:'white',wide:.09},d=>{ const {f,kit,v,detail}=d;
      const all=left.flatMap(([a,b])=>[1.12,3.32].map(u=>w(u,.63,a-.09,b+.09,W))); skin(d,'limeAsh',0,4.55,88.3,101.5,all,.02); const ground=[w(1.25,1.16,80,87.78,W),w(5.52,.62,80,87.82,W),w(9.18,1.5,86.54,87.8,W)]; skin(d,'limeRose',.08,11.5,86.3,88.18,ground,.03); skin(d,'limeAsh',.08,11.5,83,86.3,ground,.03);
      if(!detail) { kit.material='timber'; for(let u=.16,i=0;u<11.4;u+=.2,i++) for(let y=86.36,j=0;y<88.1;y+=.2,j++) if(!ground.some(o=>Math.abs(u+.05-o.u)<o.half+.08 && y+.14>o.y0 && y<o.y1+.02)) { if((i+j)%2) f.block(u+.03,u+.1,v(y),v(y)+.17,.03,.04); else f.block(u,u+.13,v(y)+.06,v(y)+.11,.03,.04); } }
      slab(d,'white',0,11.55,88.18,88.3,.06);
      // The screen: blocks with round holes, seen as a grid.
      slab(d,'limeSand',4.58,6.62,88.32,101.3,.06); if(detail<2) { kit.material='limeDark'; const s=detail ? .5 : .17; for(let u=4.65;u<6.5;u+=s) for(let y=88.4;y<101.2;y+=s) f.block(u,u+s*.55,v(y),v(y)+s*.55,.06,.065); }
      for(const [a,b,y0,y1] of [[11.55,11.75,86.2,90.5],[13.55,13.75,86.2,90.5],[11.55,13.75,90.36,90.52],[11.75,12.36,86.2,90.36],[13.26,13.55,86.2,90.36]]) slab(d,'limeOld',a,b,y0,y1,.05); slab(d,'limeAsh',12.42,13.22,86.5,88.82,.06); slab(d,'dark',13.1,13.14,87.55,87.7,.09); slab(d,'white',11.7,13.9,89.08,89.2,.85);
      for(const [y,a] of [[91.22,5.5],[94.5,6.1],[97.65,7.4]]) { shelf(d,a,f.l,y,.27,1.05); kit.material='limeAsh'; f.block(a,a+1,v(y),v(y)+1.05,.97,1.03); rail(d,a+1,f.l-.02,y,1,'ironWhite',1.05); ends2(d,[a,f.l-.04],y,1.05,1,'ironWhite'); }
      kit.material='white'; f.slab(-.1,6.1,v(101.4),v(101.56),-.3,.3); f.slab(6.1,f.l+.1,v(101.33),v(101.56),-.3,1.05); kit.material='tile'; f.slab(-.1,f.l+.1,v(101.56),v(101.66),-.3,.35);
      // The gate that closes the gap to nº 19.
      for(const u of [f.l+.05,f.l+2.75]) post(d,'limeAsh',u,u+.2,85,88.7,-.25,-.05); kit.material='oxblood'; f.slab(f.l+.25,f.l+2.75,v(86.35),v(88.55),-.18,-.12); post(d,'limeSand',f.l+2.95,f.l+3.65,85,88.2,-.3,-.05);
    }); },
  // 3211, nº 19–21. Two floors of five axes, ochre: jambs of long and short stones, the door at the right end, a balcony in the middle.
  1832638755:h=>{ const A=[1.24,3.56,5.88,8.2,10.52], one=[0,1,2,3], up=[0,1,3,4]; return sheet(h,[92.3,96.95],{0:[...one.map(i=>w(A[i],.47,90.08,91.78,{frame:'white'})),leaf(A[4],.5,91.78,'timberDark'),...up.map(i=>w(A[i],.45,93.66,95.33,{frame:'white'})),w(A[2],.46,92.55,95.33,{frame:'white'}),...one.map(i=>low(A[i],.3,88.37,88.79))],1:[]},{wall:'limeFaded',band:'limeOld',wide:.01},d=>{ const {f,kit,v}=d;
    for(const i of one) quoins(d,A[i],.49,90.05,91.8); for(const i of up) quoins(d,A[i],.47,93.63,95.35); quoins(d,A[2],.48,92.5,95.35,false); quoins(d,A[4],.53,88.2,91.85,false); slab(d,'limeOld',0,9.95,85,88.94,.06); slab(d,'limeOld',11.05,f.l,85,88.94,.06); for(const [a,b] of [[0,.28],[f.l-.28,f.l]]) slab(d,'limeOld',a,b,88.94,95.7,.05);
    slab(d,'limeOld',0,f.l,92.28,92.48,.09); slab(d,'limeOld',0,f.l,95.72,95.92,.12); slab(d,'limeSand',0,f.l,95.92,96.4,.05); for(const [y,t] of [[96.4,.16],[96.56,.3],[96.72,.44]]) { kit.material='limeSand'; f.block(-.1,f.l+.1,v(y),v(y)+.17,0,t); } kit.material='stoneOld'; f.block(4.8,6.96,v(92.3),v(92.46),0,.7); for(const u of [5.05,6.5]) f.block(u,u+.2,v(91.98),v(92.3),0,.45); rail(d,4.85,6.9,92.46,.65,'iron',1); ends2(d,[4.85,6.88],92.46,1,.63);
    for(let i=0;i<2;i++) post(d,'limeOld',9.9-i*.2,11.1+i*.2,86,88.42-i*.18,0,.3+i*.28);
    // The wall to the alley is clad in rusty sheets; the gate to the yard under a band of plaster.
    const e=d.side(1), ridge=99.4; kit.material='sheetRust'; const n=d.detail ? 4 : 24; for(let i=0;i<n;i++) { const t=Math.max(Math.abs(2*i/n-1),Math.abs(2*(i+1)/n-1)); e.block(e.l*i/n,e.l*(i+1)/n,v(86),v(ridge-(ridge-96.15)*t)-.12,0,.05); }
    post(d,'limeSmoke',f.l+.1,f.l+1.95,90.4,90.68,-.3,0); run(d,'iron',[f.l+.15,-.15,88],[f.l+1.9,-.15,88.1],2.1,.13);
  }); },
  // 2445, nº 23. Three floors over a basement, coral below and pale pink above, five axes of framed lights, the green door at the right.
  172818074:h=>{ const A=[1.66,3.84,6.95,9.93], all=[1.66,3.84,9.93,12.3]; return sheet(h,[93.75,97.75,101.5],{0:[...A.map((u,i)=>w(u,[.51,.51,.6,.52][i],90.9,93,C)),leaf(12.3,.52,93.08,'doorGreen'),...all.map(u=>w(u,.48,94.72,96.72,C)),w(6.95,.56,93.9,96.5,C),...all.map(u=>w(u,.44,98.74,100.36,C)),w(6.95,.58,98.74,100.45,C),...A.map((u,i)=>low(u,i===3 ? .48 : .54,[88.5,88.62,88.88,89.02][i],89.33,'limeOld'))]},{wall:'limeBlush',band:'limeOld',wide:.19},d=>{ const {f,kit,v}=d;
    const base=[...A.map((u,i)=>w(u,[.7,.7,.8,.71][i],90.72,93.2,C)),w(12.3,.72,80,93.25,C)]; skin(d,'limeSalmon',.5,f.l-.3,89.95,93.62,base,.03); { const e=d.side(9); kit.material='limeSalmon'; e.block(0,e.l,v(89.95),v(93.6),0,.03); kit.material='limeOld'; e.block(0,e.l,v(86),v(89.95),0,.05); } slab(d,'limeOld',0,11.58,86,89.95,.05); slab(d,'limeOld',13.02,f.l,86,89.95,.05); for(const [a,b] of [[0,.5],[f.l-.3,f.l]]) slab(d,'limeOld',a,b,89.95,100.7,.06); slab(d,'limeOld',0,f.l,93.6,93.78,.1);
    for(const [i,u] of A.entries()) { const q=[.51,.51,.6,.52][i]; for(const t of [-1,1]) slab(d,'doorGreen',u+t*(q+.03)-.035,u+t*(q+.03)+.035,90.86,93.05,.035); slab(d,'doorGreen',u-q-.06,u+q+.06,93,93.06,.035); slab(d,'doorGreen',u-q-.06,u+q+.06,90.85,90.91,.05); } slab(d,'doorGreen',A[0]-.5,A[0]+.5,92.35,92.43,.03);
    for(const u of A) slab(d,'limeOld',u-.9,u+.9,93.3,93.42,.16); for(const u of all) for(const y of [94.55,98.57]) slab(d,'limeOld',u-.76,u+.76,y,y+.14,.13); slab(d,'limeOld',11.5,13.1,93.25,93.55,.12);
    slab(d,'limeOld',0,f.l,100.68,100.9,.12); for(const [y,t] of [[101.05,.18],[101.2,.34]]) { kit.material='limeOld'; f.block(0,f.l,v(y),v(y)+.16,0,t); } kit.material='stoneOld'; f.block(5.5,8.45,v(93.62),v(93.8),0,.6); for(const u of [5.8,7.95]) f.block(u,u+.2,v(93.3),v(93.62),0,.4); rail(d,5.55,8.4,93.8,.56,'iron',.98); ends2(d,[5.55,8.37],93.8,.98,.54);
  }); },
  // 3011, nº 25. Pale pink: three pairs of arched lights between small columns, three flat arches below, an attic with six round-headed windows over the tiled eave.
  381139361:h=>{ const P3:[number,number][]=[[1.43,3.08],[5.58,7.14],[9.72,11.26]], K={frame:'timber',grid:[4,4]} as const, V={...K,own:true} as const;
    return sheet(h,[92.5,95.6,100.5,102.8],{0:[leaf(1.45,.56,91.7,'dark'),w(1.35,.6,93.77,94.86,K),w(3.08,.6,92.88,94.86,K),...P3.slice(1).flatMap(([a,b])=>[w(a,.6,92.88,94.86,K),w(b,.6,92.88,94.86,K)]),w(1.43,.58,96.97,98.65,V),w(3.08,.58,96.97,98.65,V),w(5.58,.61,95.93,98.65,V),w(7.14,.58,95.93,98.65,V),w(9.72,.6,96.97,98.65,V),w(11.26,.6,96.05,98.65,V),...[1.45,3.06,5.45,7.05,9.57,11.18].map(u=>w(u,.48,101.33,102.15,{frame:'timberHoney',grid:[2,2],own:true})),low(3,.48,90.34,90.91,'limeOld'),low(5.53,.63,90.34,90.91,'limeOld'),low(7.24,.58,90.34,90.91,'limeOld'),low(9.72,.57,90.36,90.91,'limeOld'),low(11.3,.6,90.36,90.91,'limeOld')]},{wall:'limeBlush',band:'limeOld',wide:.01,/** the back eave is lower: no strip of glass over it from afar */ stripTop:102.05},d=>{ const {f,kit,v,detail}=d;
      slab(d,'limeOld',2.25,f.l,87,90.2,.05); for(const [a,b] of [[2.45,3.6],[4.8,6.3],[6.58,7.95],[9.05,10.4],[10.62,12]]) slab(d,'limeOld',a,b,90.92,91.1,.08);
      // Flat arches over each pair, splayed jambs.
      for(const [a,b] of P3) { const m=(a+b)/2, r=(b-a)/2+.62; hood(d,'limeOld',m,r+.16,94.88,.3,.2,.1); for(const u of [a-.7,m,b+.7]) { slab(d,'limeOld',u-.1,u+.1,92.75,94.95,.09); slab(d,'limeOld',u-.16,u+.16,92.75,93.3,.12); } slab(d,'limeOld',a-.85,b+.85,92.62,92.8,.12); if(a===1.43) slab(d,'limeOld',.75,2.1,93.6,93.75,.1); }
      // Round arches on columns.
      for(const [i,[a,b]] of P3.entries()) { const m=(a+b)/2; for(const u of [a,b]) { arched(d,'timberDark',u-.6,u+.6,98.65,.68,0,.05); arched(d,'glass',u-.52,u+.52,98.65,.6,0,.07); hood(d,'limeOld',u,.68,98.68,.68,.13,.12); } for(const u of [a-.72,m,b+.72]) { const y=i===1 ? 97.3 : 97; slab(d,'limeOld',u-.15,u+.15,y-.25,y,.18); slab(d,'limeOld',u-.08,u+.08,y,98.5,.15); slab(d,'limeOld',u-.17,u+.17,98.5,98.66,.2); } if(!i) slab(d,'limeOld',a-.9,b+.9,96.8,96.95,.14); }
      kit.material='white'; f.block(0,f.l,v(99.95),v(100.08),0,.12); if(detail<2) for(let u=.05;u<f.l-.1;u+=detail ? .5 : .2) f.block(u,u+.1,v(99.84),v(99.96),0,.1); slab(d,'limeOld',0,f.l,99.6,99.7,.05); slab(d,'limeOld',0,f.l,100.62,100.82,.2); kit.material='tile'; for(let i=0;i<3;i++) f.slab(-.15,f.l+.15,v(100.82)+i*.1,v(100.94)+i*.1,-.1,.5-i*.16);
      for(const u of [1.45,3.06,5.45,7.05,9.57,11.18]) { arched(d,'timberHoney',u-.5,u+.5,102.15,.42,0,.04); arched(d,'glass',u-.43,u+.43,102.15,.36,0,.06); } kit.material='white'; f.slab(-.1,f.l+.1,v(102.72),v(102.82),-.2,.25);
      // The entry under its own little roof.
      for(const [a,b] of [[.45,.88],[2.02,2.45]]) post(d,'limeOld',a,b,87.5,92.3,0,.3); post(d,'limeOld',.45,2.45,91.72,92.3,0,.3); kit.material='tile'; for(let i=0;i<8;i++) f.slab(.02+i*.06,2.88-i*.06,v(92.3)+i*.13,v(92.45)+i*.13,0,.95-i*.11);
      // The balcony turns the corner over the gate of the yard.
      kit.material='limeOld'; f.block(10.2,f.l,v(95.72),v(95.92),0,.9); rail(d,10.25,f.l,95.92,.85,'iron',1); ends2(d,[10.25],95.92,1,.83); kit.material='limeOld'; f.slab(f.l,f.l+.8,v(95.72),v(95.92),-3.5,.9); rail(d,f.l,f.l+.78,95.92,.85,'iron',1); kit.material='iron'; for(const t of [.5,1]) f.slab(f.l+.75,f.l+.78,v(95.92)+t-.04,v(95.92)+t,-3.5,.85); if(detail<2) for(let t=-3.4;t<.8;t+=.3) f.slab(f.l+.75,f.l+.78,v(95.92),v(96.92),t,t+.03);
      kit.material='slateDark'; f.slab(f.l+.05,f.l+1.95,v(89.7),v(92.7),-.3,-.22);
    }); },
  // 1500, nº 25–26. A white eclectic house: the left part a storey higher with a garage below, a balcony of stone over the door, an oriel on the right, a balustrade along the top.
  519689781:h=>{ const S={pane:'plain',frame:'white',rollerDrop:.95,rollerFinish:'limeAsh'} as const, all=[leaf(2.42,1.16,92.5,'ochreOlive'),w(5.33,.47,92.88,94.62,{...W,rollerDrop:.3,rollerFinish:'white'}),leaf(8.18,.72,94.05,'ochreOlive'),w(10.83,.5,92.92,94.62,{...W,rollerDrop:.3,rollerFinish:'white'}),w(13.7,.5,92.95,94.3,{...W,own:true}),w(12.78,.24,92.9,94.05,{...S,own:true}),w(14.68,.23,92.9,94.05,{...S,own:true}),low(5.35,.54,90.8,91.52,'limeAsh'),low(10.76,.54,91.17,91.62,'limeAsh')];
    return sheet(h,[95.3,99.9],{0:[...all,w(2.37,.5,96.85,98.25,{...H,own:true}),w(1.41,.2,96.85,98.35,{pane:'plain',frame:'white',own:true}),w(3.36,.18,96.85,98.35,{pane:'plain',frame:'white',own:true}),w(5.33,.48,96.68,98.3,H),w(8.17,.66,95.7,98.3,H),w(10.8,.48,96.62,98.15,{...W,rollerDrop:.12,rollerFinish:'white'})]},{wall:'white',band:'limeAsh',wide:.13},d=>{ const {f,kit,v,detail}=d;
      for(const [a,b] of [[0,1.2],[3.65,7.35],[9.02,f.l]]) slab(d,'limeAsh',a,b,88,91.76,.07);
      // Windows in three parts under a curved label with a scroll at each end.
      for(const [u,half] of [[2.44,1.45],[13.72,1.35]]) { hood(d,'limeAsh',u,half,93.95,.9,.13,.13); for(const s of [-1,1]) { slab(d,'limeAsh',u+s*(half+.05)-.17,u+s*(half+.05)+.17,93.78,94.1,.14); slab(d,'limeAsh',u+s*(half+.05)-.08,u+s*(half+.05)+.08,93.86,94.02,.18); } slab(d,'limeAsh',u-half,u+half,92.62,92.8,.16); arched(d,'glass',u-.45,u+.4,94.42,.25,0,.09); }
      for(const [u,y0,y1] of [[5.35,92.85,94.66],[10.84,92.85,94.66],[5.34,96.62,98.36],[10.8,96.58,98.2]]) { slab(d,'limeAsh',u-.8,u+.8,y1+.12,y1+.3,.15); slab(d,'limeAsh',u-.74,u+.74,y0-.18,y0-.03,.14); }
      for(const [u,half,y1] of [[2.4,.52,94.35],[1.5,.27,93.88],[3.38,.26,93.88]]) { pane(kit,f,u,half,v(92.84),v(y1),.05,'white'); if(half<.4) slab(d,'white',u-half+.03,u+half-.03,92.95,y1-.05,.07); else slab(d,'white',u-.02,u+.02,92.84,y1,.09); } kit.material='ironWhite'; if(detail<2) for(let u=1.9;u<2.93;u+=.14) f.block(u,u+.03,v(92.84),v(93.4),.14,.17); f.block(1.88,2.92,v(93.38),v(93.42),.12,.18);
      // The door, a round light over it and the balcony on consoles.
      for(const s of [-1,1]) slab(d,'limeAsh',8.18+s*.86-.13,8.18+s*.86+.13,88,94.2,.1); hood(d,'limeAsh',8.12,.95,94.15,1,.16,.14); arched(d,'white',7.3,8.94,94.1,1.05,0,.05); const r=.36; kit.material='limeAsh'; for(let i=0;i<12;i++) { const q=i*Math.PI/6, x=8.1+Math.cos(q)*r, y=94.76+Math.sin(q)*r; f.block(x-.1,x+.1,v(y)-.1,v(y)+.1,0,.12); } kit.material='glass'; f.block(7.84,8.36,v(94.5),v(95.02),0,.07); kit.material='white'; f.block(8.08,8.12,v(94.45),v(95.07),.07,.09); f.block(7.79,8.41,v(94.74),v(94.78),.07,.09);
      kit.material='limeOld'; f.block(6.95,9.45,v(95.45),v(95.68),0,.85); for(const u of [7.15,8.95]) { f.block(u,u+.28,v(95.05),v(95.45),0,.6); f.block(u,u+.28,v(94.75),v(95.05),0,.3); } baluster(d,'limeOld',7,9.4,95.68,96.58,.66,.8); for(const u of [7,9.28]) { kit.material='limeOld'; f.block(u,u+.12,v(95.68),v(96.58),0,.7); }
      // The left oriel, flat, and the heavy cornice under the terrace of the upper storey.
      for(const [a,b,y0,y1,t] of [[.95,3.9,95.9,96.6,.4],[.85,4,95.45,95.7,.62],[1,3.85,95.7,95.9,.5],[1.1,3.8,96.6,96.78,.45]]) { kit.material=t>.5 ? 'limeOld' : 'white'; f.block(a,b,v(y0),v(y1),0,t); } for(const u of [1.15,2.3,3.4]) { kit.material='limeAsh'; f.block(u,u+.25,v(95),v(95.45),0,.4); f.block(u,u+.25,v(98.85),v(99.3),0,.5); } for(const [a,b,y,t] of [[.3,4.15,99.3,.6],[.2,4.25,99.5,.75],[.1,4.35,99.68,.9]]) { kit.material='limeOld'; f.block(a,b,v(y),v(y)+.2,0,t); }
      baluster(d,'limeOld',.3,4.15,99.88,100.75,.62,.76); for(const u of [.3,4.03]) { kit.material='limeOld'; f.block(u,u+.12,v(99.88),v(100.75),0,.65); } kit.material='glass'; f.block(.7,3.3,v(99.95),v(102.4),0,.03); kit.material='white'; for(const u of [.55,1.35,2.5,3.3]) { f.block(u,u+.16,v(99.88),v(102.45),0,.14); f.block(u-.05,u+.21,v(102.3),v(102.5),0,.2); } f.slab(-.15,3.75,v(102.95),v(103.15),-.2,.35);
      { const D=d.side(1).l, roof=(t:number)=>Math.min(103.1+.47*t*D,109.1-.6*t*D)-.06; cheek(d,'white',[3.7,0],[3.7,D],99.9,roof); }
      // The right oriel: five sides of eight, a tiled roof of its own.
      const o=.85, side=(a:number,b:number,s:number,t:number)=>wallOf(kit,[f.point(a,s),f.point(b,t),f.point(13.65,-2)],0); for(const [a,b,s,t,half] of [[12.35,12.95,.05,o,.28],[12.95,14.35,o,o,.5],[14.35,14.95,o,.05,.28]]) { const e=side(a,b,s,t), m=e.l/2; kit.material='white'; e.slab(0,e.l,v(95.75),v(96.6),-.1,0); e.slab(0,e.l,v(98.32),v(98.75),-.1,0); for(const [p,q] of [[0,m-half],[m+half,e.l]]) e.slab(p,q,v(96.6),v(98.32),-.1,0); pane(kit,e,m,half-.03,v(96.68),v(98.26),-.07); kit.material='limeAsh'; e.slab(-.06,e.l+.06,v(96.5),v(96.64),-.1,.07); kit.material='limeOld'; e.slab(-.1,e.l+.1,v(95.45),v(95.75),-.12,.14); kit.material='tile'; e.slab(-.12,e.l+.12,v(98.75),v(98.87),-.3,.2); e.slab(0,e.l,v(98.87),v(99),-.3,.02); }
      kit.material='white'; f.block(12.95,14.35,v(95.47),v(95.6),0,o-.05); f.block(12.95,14.35,v(98.6),v(98.95),0,o-.1); for(const u of [12.8,13.55,14.3]) { kit.material='limeAsh'; f.block(u,u+.22,v(94.95),v(95.45),0,.45); }
      for(const [a,b] of [[4.35,f.l]]) { slab(d,'limeAsh',a,b,98.95,99.1,.1); slab(d,'limeAsh',a,b,99.35,99.55,.22); baluster(d,'limeOld',a,b,99.55,100.38,-.12,.04); } void detail;
      // The passage to the yard under a beam.
      post(d,'white',f.l,f.l+2.05,93.62,93.9,-.3,0); post(d,'limeOld',f.l-.02,f.l+2.1,93.9,93.98,-.36,.08); post(d,'white',f.l+1.75,f.l+2.05,89.5,93.62,-.3,0); post(d,'white',f.l,f.l+.16,89.5,93.62,-.3,0);
      // Its leaf of upright slats stands open against the wall.
      for(let i=0;i<(detail>1 ? 1 : 12);i++) post(d,'panelBrown',f.l+.17,f.l+.22,90.9,93.5,-.34-(i+1)*.13,-.34-i*.13-.03);
    }); },
  // 2033, nº 26–28. Three floors of loggias in two bays over a high ground floor, the strip of the stair and the entry on the right.
  119693516:h=>{ const L=[95.72,99.08,102.38], bays=[[.05,4.45],[4.45,8.75]], us=[2.3,6.68], st=[[95.57,97.1],[98.6,100.1],[101.64,103.3]];
    return sheet(h,[...L,105.9],{0:[...us.flatMap(u=>[w(u,.92,93.5,94.93,{pane:'plain',frame:'white',grid:[3,1]}),low(u,.88,91.57,91.98,'white',false)]),leaf(9.95,.72,94.1,'slateDark'),...L.flatMap((y,i)=>us.map(u=>w(u,.86,y,y+2.1,{pane:'plain',frame:'white',rollerDrop:i ? .5 : .1,rollerFinish:'limeAsh',grid:[2,1]})))],2:[]},{wall:'limeOld',band:'white',wide:.1},d=>{ const {f,kit,v,detail}=d, o=.75;
      for(const y of L) { shelf(d,.02,8.8,y,.26,o); for(const [a,b] of bays) { rail(d,a+.12,b,y,o-.06,'ironWhite',1.08); } } for(const u of [0,4.4,8.68]) { kit.material='limeOld'; f.block(u,u+.14,v(95.5),v(105.7),0,o); } kit.material='white'; f.slab(-.2,f.l+.05,v(105.68),v(105.95),-.3,o+.2);
      skin(d,'limeSmoke',8.85,11.35,94.35,105.6,st.map(([a,b])=>w(9.93,.56,a-.04,b+.04,W)),.09); for(const [a,b] of st) { pane(kit,f,9.93,.54,v(a),v(b),.02,'limeOld'); for(const u of [9.72,10.08]) slab(d,'limeOld',u,u+.06,a,b,.12); } for(const u of [8.9,9.3,10.5,10.75,11.05,11.3]) slab(d,'limeOld',u,u+.1,94.35,105.6,.12); slab(d,'limeOld',8.95,11.2,94.25,94.42,.3); if(detail<2) { kit.material='ironWhite'; for(let i=0;i<7;i++) f.block(9.25+i*.22,9.28+i*.22,v(91.8),v(94.1),.05,.07); }
    }); },
  // 1117, nº 28. Pink flats with balconies along the whole front: blue-grey parapets, stone slabs and barred windows below.
  1969449378:h=>{ const L=[95.02,98.68,102.05,105.45], us=[3.8,5.38,6.96,8.54,10.21,11.79,14.78,16.62], G=[4.6,7.85,11.1,14.28,17.48], drop=[.85,.4,.7,.2,.9];
    return sheet(h,[...L,108.75],{0:[leaf(1.05,.72,94.65,'timberPale'),...L.flatMap((y,i)=>us.map((u,k)=>w(u,.66,y,y+2.5,{frame:'white',grid:[2,1],rollerDrop:drop[(i*2+k)%5],rollerFinish:'limeOld'})))],6:[]},{wall:'limeFaint',band:'white',wide:.05},d=>{ const {f,kit,v,detail}=d, o=1.05;
      // Pink only between the groups of windows and at both ends, and between the openings of the ground floor.
      for(const [a,b] of [[0,2.95],[9.32,9.52],[12.5,14],[15.58,15.84],[17.42,f.l]]) slab(d,'limeRosa',a,b,95,108.6,.03); for(const [a,b] of [[1.85,3.16],[6.04,6.41],[9.29,9.66],[12.54,12.84],[15.72,16.04],[18.92,f.l]]) slab(d,'limeRosa',a,b,93.36,95,.05); slab(d,'limeRosa',0,.3,90,95,.05);
      // White marble in courses under them; the glass and the bars stand inside the openings.
      slab(d,'limeOld',1.85,f.l,89,93.36,.07); if(detail<2) for(let y=93;y>90.6;y-=.42) slab(d,'limeGrey',1.85,f.l,y,y+.025,.076); for(const u of G) { pane(kit,f,u,1.37,v(93.42),v(94.78),-.02,'slateDark'); if(detail<2) { kit.material='iron'; const n=detail ? 6 : 16; for(let i=0;i<=n;i++) { const q=u-1.38+2.76*i/n; f.block(q-.011,q+.011,v(93.38),v(94.9),.03,.05); } f.block(u-1.4,u+1.4,v(94.1),v(94.13),.028,.055); } }
      for(const y of L) shelf(d,.1,f.l-.15,y,.27,o); kit.material='mosaicGrey'; f.block(.1,f.l-.15,v(95.02),v(96.05),o-.08,o); for(const u of [.1,f.l-.23]) f.block(u,u+.08,v(95.02),v(96.05),0,o); kit.material='white'; f.block(.08,f.l-.13,v(96.05),v(96.13),o-.11,o+.03);
      for(const y of L.slice(1)) { rail(d,.12,13.52,y,o-.05,'iron',.98); rail(d,17.93,f.l-.17,y,o-.05,'iron',.98); ends2(d,[.12,f.l-.19],y,.98,o-.05); kit.material='mosaicGrey'; f.block(13.52,17.93,v(y)-.1,v(y)+1.08,o,o+.05); }
      kit.material='white'; f.slab(-.2,f.l+.2,v(108.55),v(108.95),-.3,o+.1); if(detail<2) { kit.material='glass'; f.panel(.45,1.65,v(92.4),v(94.55),.09); kit.material='timberPale'; for(const u of [.42,1.02,1.62]) f.block(u,u+.06,v(92.3),v(94.6),.09,.12); f.block(.42,1.68,v(93.3),v(93.4),.09,.12); }
    }); },
  // 603, nº 30 and Rua do Instituto Maternal 1–9. Pink, three floors round the corner: pairs of lights, two deep loggias of cream, slabs of marble below.
  522287113:h=>{ const pairs=[7.1,9.15,19.5,21.42,32.3,34.1], logs:[number,number][]=[[14.68,2.75],[27.15,3]], V=[13.28,16.03,18.71], lights=pairs.flatMap(u=>[w(u,.68,99.85,101.14,H),w(u,.68,102.88,104.17,u>30 ? W : H)]);
    const none=Object.fromEntries(h.outline!.map((_,k)=>[k,[] as Hole[]])); return sheet(h,[98.85,102.1,106],{...none,0:[leaf(3.28,.66,98.05,'dark'),leaf(10.7,1,98.4,'timberHoney'),...V.map(u=>w(u,1.12,97.06,98.48,{pane:'plain',frame:'limeOld'})),leaf(21.02,.95,98.45,'limeAsh'),leaf(31.95,.5,98.1,'slateDark'),leaf(34.2,1.2,98.45,'dark'),...lights,...logs.flatMap(([u,half])=>[w(u,half,98.98,101.45,{...LOGGIA,colour:'limeButter'}),w(u,half,102.25,104.85,{...LOGGIA,colour:'limeButter'})])].map(o=>({...o,u:o.u-DRUM}))},{wall:'limeDamask',band:'limeDamask',wide:.01},d0=>{ const d=from(d0,DRUM), {f,kit,v,detail}=d;
      // Slabs of grey marble right up to the glass.
      const ground=[w(10.7,1,80,98.4,W),...V.map(u=>w(u,1.12,97.06,98.48,W)),w(21.02,.95,80,98.45,W),w(31.95,.5,80,98.1,W)]; skin(d,'limeAsh',5.2,32.7,93,98.72,ground,.05); for(const u of V) { for(const t of [-1,1]) slab(d,'limeAsh',u+t*1.14-.05,u+t*1.14+.05,96.98,98.56,.07); slab(d,'limeAsh',u-1.19,u+1.19,98.46,98.56,.07); slab(d,'limeAsh',u-1.19,u+1.19,96.94,97.07,.1); } if(!detail) for(let u=6.3;u<32.5;u+=1.3) for(const [y0,y1] of [[93,97],[98.56,98.72]]) if(!ground.some(o=>o.y0<90 && Math.abs(o.u-u)<o.half+.05)) slab(d,'limeGrey',u,u+.015,y0,y1,.054); slab(d,'limeMadder',5.2,35.6,98.74,98.86,.28);
      for(const y of [102.1,105.2]) { kit.material='limeMadder'; f.block(4.6,f.l,v(y),v(y)+.03,0,.012); }
      for(const y of [100.12,103.14]) for(const u of pairs) { kit.material='iron'; f.block(u-.92,u+.92,v(y),v(y)+.05,.1,.15); for(const s of [-.9,.87]) f.block(u+s,u+s+.03,v(y),v(y)+.05,0,.12); }
      for(const [u,half] of logs) for(const y of [98.98,102.25]) { rail(d,u-half-.25,u+half+.1,y-.05,.32,'iron',1.02); ends2(d,[u-half-.25,u+half+.07],y-.05,1.02,.3); }
      // The low rail of the terrace, white, with openings under it.
      kit.material='white'; f.slab(5.6,f.l,v(106.68),v(106.85),-.3,-.05); for(let u=5.6;u<f.l;u+=2.55) f.slab(u,u+.35,v(105.95),v(106.68),-.27,-.08); cheek(d,'white',[1.7,1.68],[f.l+.3,1.68],105.9,()=>108.42); cheek(d,'white',[1.66,1.7],[1.66,14],105.9,t=>{ const q=1.7+12.3*t; return Math.min(108.3+.33*q,112.9-.31*q)-.08; }); for(const [u,half,of] of [[10.7,.62,'timberHoney'],[21.02,.7,'limeOld']] as const) { pane(kit,f,u,half,v(96.5),v(98.38),-.02,of); } for(const u of [5,35.55]) { kit.material='white'; f.block(u,u+.1,v(95.5),v(105.9),0,.1); }
      // The loggias of Rua Lourenço de Azevedo: two decks behind closed parapets that turn the end, a white box over the shop, a thin post; the wall of the house lies behind them.
      const e=from({...d0,f:d0.side(5)},0), L=LOGGIA_END, D=LOGGIA_DEEP, back=d0.side(7), A=LOGGIA_AT, p=e.f.point(L,-.08), t=e.f.point(L-.22,-D), end:Draw={...d0,f:wallOf(kit,[p,t,e.f.point(5,-.8)],0)};
      for(const [y0,y1,of] of [[96.95,98.05,'white'],[98.05,99.68,'limeDamask'],[101.75,103.6,'limeDamask'],[105.5,106,'limeDamask']] as const) { post(e,of,A,L,y0,y1,-.16,0); post(end,of,0,end.f.l,y0,y1,-.16,.02); }
      for(const [y0,y1] of [[96.95,97.1],[98.05,98.22],[101.75,101.92],[105.5,105.98]]) post(e,'limeOld',A,L-.2,y0,y1,-D,-.1); for(const [y0,y1] of [[99.68,101.75],[103.6,105.5]]) post(e,'white',7.35,7.47,y0,y1,-.14,-.02); post(e,'limeOld',L-.45,L-.33,92.5,96.95,-.95,-.83);
      slab({...d0,f:back},'limeButter',.02,back.l-.02,98.2,105.5,.015); for(const y of [98.22,101.92]) for(const [u,q,a] of [[1.5,.7,1.2],[3.6,.75,.05]]) { pane(kit,back,u,q,v(y+a),v(y+2.75),.025,'white'); slab({...d0,f:back},'white',u-.03,u+.03,y+a,y+2.75,.075); slab({...d0,f:back},'white',u-q,u+q,y+2.1,y+2.15,.075); }
      { const q:Draw={...d0,f:back}; pane(kit,back,2.6,1.6,v(93.35),v(96.88),.04,'white'); for(const u of [1.8,2.6,3.4]) slab(q,'white',u-.03,u+.03,93.35,96.88,.09); slab(q,'white',1,4.2,95.4,95.46,.09); } slab(e,'limeDamask',0,A,105.5,106,.02);
      // A bed of flowers round the corner behind a low pink wall.
      const B=[[2.4,0],[2.4,.9],[-3.6,.85],[-3.6,-2.3]] as P[]; for(let i=1;i<B.length;i++) { const a=f.point(...B[i-1]), b=f.point(...B[i]), q:Draw={...d0,f:wallOf(kit,[b,a,f.point(0,-1)],0)}; post(q,'limeDamask',-.08,q.f.l+.08,94,95.95,-.16,0); post(q,'limeBlush',-.1,q.f.l+.1,95.95,96.02,-.19,.03); } post(d,'bedEarth',-3.5,2.3,94,95.8,-.02,.75); post(d,'bedEarth',-3.5,-.85,94,95.8,-2.2,-.02); void back;
    }); },
  // 2771, 2718. Changing rooms of the Campo de Santa Cruz: one floor each, seen over the wall of the street.
  634624174:h=>sheet(h,[92.95],{0:[],5:[],7:[]},{wall:'white',band:'limeOld',wide:.05},d=>{ for(let k=0;k<8;k++) { const e=d.side(k); d.kit.material='limeOld'; e.slab(-.3,e.l+.3,d.v(92.78),d.v(92.93),-.2,.35); } }),
  74554631:h=>sheet(h,[92.2],{0:[]},{wall:'white',band:'limeOld',wide:.05},d=>{ for(let k=0;k<4;k++) { const e=d.side(k); d.kit.material='white'; e.slab(-.15,e.l+.15,d.v(91.95),d.v(92.3),-.2,.15); }
    // The wall of the grounds along the street: bare concrete with a coping, rising with it.
    const at=(s:number):P=>[741+s*.9094,-150.5-s*.416], top=(s:number)=>84.95+s*.0912, ground=(s:number)=>82.75+s*.0885; for(let s=0;s<112;s+=4) { const q:Draw={...d,f:wallOf(d.kit,[at(s+4),at(s),[800,-140]],0)}, y=top(s+2); post(q,'concrete',-.01,q.f.l+.01,ground(s)-1.5,y-.12,-.25,0); post(q,'stoneOld',-.01,q.f.l+.01,y-.12,y,-.31,.06); } }),
  564214644:h=>sheet(h,[88.6],{0:[],1:[],2:[],3:[]},{wall:'terracotta',band:'terracotta',wide:.01},()=>{}),
  // 4223. A small ochre house under the trees: one tall floor, upright slits of glass between stone corners.
  2022992852:h=>sheet(h,[104.3],{0:[],1:[],2:[2.9,4.15,5.4,6.65].map(u=>w(u,.34,100.9,103.9,{pane:'plain',frame:'timberDark',own:true})),3:[]},{wall:'limeHoney',band:'stoneBuff',wide:.01},d=>{ for(let k=0;k<4;k++) { const e=d.side(k), q:Draw={...d,f:e}; for(const [a,b] of [[0,.45],[e.l-.45,e.l]]) slab(q,'stoneBuff',a,b,99,104.1,.05); } }),
};
export const azevedo649Roofs=Object.keys(roofs).map(Number), azevedo649Seeds=Object.keys(fronts).map(Number);

export const azevedo649=(h:House,look:Look):Look=>{
  const front=fronts[h.seed];
  // The fronts are measured to the roofs of this survey: without them a later survey has come first.
  if(!front || h.front || !h.outline || !h.lidar?.compound) return look;
  const all=dress(h,look,front(h));
  return {...all,measuredStoreys:true,seam:undefined,parapet:undefined,seenDoors:'pavement',holes:(s,i,l)=>{
    const row=all.holes(s,i,l);
    return i || s.edge===undefined ? row : row.map(o=>o.pane==='door' || o.y0>=.31 ? o : o.y0<-20 ? {...o,y0:.06} : o.y1>.7 ? {...o,y0:.31} : o); }};
};
