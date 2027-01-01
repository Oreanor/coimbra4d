import { Vector3 } from 'three';
import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, roll, w } from './flores483.ts';
import { plan } from './surveyKit.ts';
import { each, french, pane, sheet as drawn, type Wall } from './vieira523.ts';
import { arc, band, curve, level, raised } from './evenBand.ts';

// Rua Eça de Queiroz, 2026 (ticket 596).
// Fronts off the Street View of September 2026 (west half) and January 2022 (east half), laid on the walls by the corners of the houses; roofs off the laser of 2024. See dossiers/today/eca-de-queiroz/round-596.md.
// Heights are over the sea, metres along the street wall from its left end as seen from the street.

type Tilt=readonly [y:number,along:number,into:number];
export type Cap=NonNullable<CompoundRoof['caps']>[number];
type Roof={ /** corners of the plan */ n:number; /** eave recorded before, so that a later survey is never overwritten */ was?:number; /** wall the metres are counted from */ edge?:number;
  eaves:number; ridge:number; floor?:number; floors?:number; finish?:CompoundRoof['finish']; slopes?:readonly Tilt[]; /** planes told at the first corner of the plan */ raw?:readonly RoofPlane[]; groups?:number[][]; caps?:(p:ReturnType<typeof plan>)=>Cap[] };
export const flat=(y:number):RoofPlane=>[0,0,y];
export const box=(p:ReturnType<typeof plan>,s0:number,s1:number,d0:number,d1:number,y:number,more:Partial<Cap>={}):Cap=>({ring:p.box(s0,s1,d0,d1),plane:flat(y),...more});
export const chimney=(p:ReturnType<typeof plan>,s0:number,s1:number,d0:number,d1:number,y:number)=>box(p,s0,s1,d0,d1,y,{chimney:true});

const roofs:Record<number,Roof>={
  // North side of the street, from the west.
  // 2056. Hipped, the wing behind runs out to both sides; the stair tower stands on the left.
  574324066:{n:18,was:103.4,eaves:103.1,ridge:106.2,slopes:[[103.45,0,.62],[109.25,-.54,0],[107.6,0,-.34],[103.2,.6,0],[103.06,0,.31],[108.36,0,-.51],[104.72,.18,0],[109.53,-.44,0]],groups:[[0,1,2,3],[4,5,6,7]],
    caps:p=>[chimney(p,10.9,11.9,8.3,10,107.75)]},
  // 2483. Hipped on all sides, the attic room over the door with its own low roof, another to the right.
  1174833349:{n:4,was:101.4,eaves:101.1,ridge:103.7,slopes:[[101.1,0,.9],[100.96,.467,0],[106.45,-.459,0],[112.6,0,-.88]],
    caps:p=>[box(p,4.7,8.1,.25,4.2,102.75,{hipRise:.65,tiled:true}),box(p,9.4,12.7,5,7,102.7,{tiled:true})]},
  // 3161. A white house of today: a tower between low wings and courts.
  263976191:{n:4,eaves:95.7,ridge:102.05,floors:1,finish:'gravel',raw:[flat(95.7)],caps:p=>[box(p,3.95,11,.02,6.2,101.85),box(p,.05,3.9,3,9.1,98.7),box(p,3.95,14.7,6.25,9.1,98.9)]},
  // 2500. A ridge along the street, a wing to the yard.
  456948102:{n:6,eaves:103,ridge:105.9,slopes:[[102.85,0,.619],[108.62,0,-.586],[97.62,.54,0],[108.4,-.414,0],[79.9,0,4]],groups:[[0,1],[2,3,4]]},
  // 2372. A ridge behind the parapet, a flat passage and a terrace over the wing to the yard.
  1268798876:{n:6,was:102.3,eaves:103.2,ridge:105.4,slopes:[[103.2,0,.504],[107.57,0,-.463],[162.3,0,-6],[100.66,0,0]],groups:[[0,1,2],[3]],caps:p=>[box(p,.05,5.5,10.3,13,104.4)]},
  // 3391. A mansard of slate; the gabled bay over the door.
  1630495823:{n:4,was:100.98,eaves:99.25,ridge:103.3,finish:'slate',slopes:[[99.25,0,4.5],[99.25,4.5,0],[159.01,-4.5,0],[142.9,0,-4.5]],raw:[[-.1913,.3775,105.15],[-.3695,-.1957,106.54],[.2006,-.3895,101.29],[.3756,.1887,101.39]],
    caps:p=>[box(p,4.73,8.26,.02,2.1,102.75)]},
  // 1984. Hipped; on the left a turret with its steep cap, before it a low room and behind it two flat blocks.
  1131200050:{n:4,was:103.2,eaves:103.3,ridge:106.1,slopes:[[103.3,0,.604],[108.24,0,-.538],[113.35,-.547,0],[101.55,.591,0],[78,9,0],[99.8,0,.06],[104.1,0,1.35],[99.7,1.35,0],[113.2,-1.35,0],[109.3,0,-1.35],[75.5,9,0]],groups:[[0,1,2,3,4],[5],[6,7,8,9,10]],
    caps:p=>[box(p,.05,3.05,3,6.35,105.25),box(p,.05,3.05,6.4,10.4,102.8)]},
  // 3990. The deck over the garages at the end of the street: the land is recorded at the height of the deck.
  386734614:{n:8,eaves:101.25,ridge:101.25,floor:98.4,floors:1,finish:'gravel',raw:[flat(101.25)]},
  // 7887, 8077, 7338. Small buildings in the yards.
  1585582823:{n:4,eaves:97.3,ridge:99.7,raw:[[-.221,.389,97.23]]},
  46331130:{n:4,eaves:108,ridge:108,finish:'gravel',raw:[flat(108)]},
  396179744:{n:4,eaves:108.05,ridge:108.05,floors:3,finish:'gravel',raw:[flat(108.05)]},
  // South side, from the west.
  // 4437. A ridge along the street between two chimneys.
  1156067620:{n:4,was:99.8,eaves:99.15,ridge:101.5,slopes:[[99.1,0,.514],[104.04,0,-.512]],caps:p=>[chimney(p,1.7,3.7,4,5.3,103.3),chimney(p,14.9,15.7,3.2,4.2,103)]},
  // 4563. A ridge along the street, the gable of the attic window before it.
  105090735:{n:4,was:98.3,eaves:97.2,ridge:100.1,slopes:[[96.9,0,.7],[102.56,0,-.561],[96.55,.62,0],[103.4,-.62,0],[71.5,8,0],[155.1,-8,0]],groups:[[0,1],[2,3,4,5]]},
  // 5376. The old workshop behind its stone front.
  2092167024:{n:4,was:96.4,eaves:95.2,ridge:97.9,slopes:[[95.15,0,.61],[100.48,0,-.61]]},
  // 4447. A ridge along the street and a gable over the right half; the chimney stands on it.
  963576971:{n:4,was:98.14,eaves:98.2,ridge:100.65,slopes:[[98.24,0,.485],[103.04,0,-.5],[93.05,.75,0],[106.3,-.75,0],[114,0,-3]],groups:[[0,1],[2,3,4]],caps:p=>[chimney(p,9.3,10.5,2.1,3.5,102.1)]},
  // 7609. A burnt shed between two houses, a single slope of tiles on posts.
  515473044:{n:4,eaves:93.9,ridge:95.2,floors:1,raw:[[-.237,-.124,93.93]]},
  // 6370. The pavilion of the gate: a hipped roof behind a curved gable.
  2085293944:{n:5,was:97,eaves:96.6,ridge:98.1,slopes:[[96.53,.4,.348],[100.11,-.402,-.413],[97.51,-.188,1.126]]},
  // 1161. The villa below the street: a long hipped roof, lower hips over its bays.
  1344070357:{n:18,edge:6,eaves:93.3,ridge:96.3,floors:2,slopes:[[92.85,0,.58],[100.4,0,-.65],[99.06,-.6,0],[99.1,.36,0],[93.46,-.6,0],[95.74,.6,0],[95.15,0,.5],[125.7,0,-5],[99.26,-.6,0],[92.1,.5,0],[99.9,0,-.5],[58.7,0,5],[88.55,-.5,0],[101.05,.45,0],[99.5,0,-.5],[58.7,0,5],[158.4,8,0],[33.6,-8,0],[91.7,0,.6]],
    groups:[[0,1,2,16],[18,1,3,17],[4,5,6,7],[8,9,10,11],[12,13,14,15]],caps:p=>[chimney(p,-2,-1,1.4,3.6,97.6),chimney(p,8.6,9.4,1,2,96.5)]},
  // 2739. Two ridges that meet at a right angle.
  1962074070:{n:6,was:92,eaves:92.3,ridge:94,slopes:[[92.19,0,.253],[94.26,0,-.299],[110,-3,0],[89.24,.511,0],[99.34,-.537,0]],groups:[[0,1,2],[3,4]]},
  // 4889. A low roof round a taller flat block; the land is recorded at the yard above.
  1542052930:{n:11,eaves:88.6,ridge:91.4,floor:84.5,floors:1,slopes:[[88.45,0,.36],[91,0,-.36],[70.3,8,0],[148.7,0,-8],[84.7,0,0]],groups:[[0,1,2,3],[4]],caps:p=>[box(p,.05,2.7,.75,4.9,91.4,{finish:'tile'})]},
  // Sheds whose floor is recorded above their own roof: the land there is that of the yard behind.
  780710281:{n:4,eaves:84.5,ridge:85,floor:82.1,raw:[[-.176,-.091,84.45]]},
  256180340:{n:4,eaves:85.3,ridge:86.3,floor:82.9,raw:[[.114,-.193,85.46]]},
  429489535:{n:4,eaves:85.1,ridge:85.8,floor:82.6,raw:[[-.172,-.081,85.09]]},
  253413173:{n:4,eaves:84.6,ridge:86.9,floor:82.4,raw:[[.455,-.752,84.57]]},
  679471957:{n:4,eaves:96.4,ridge:96.5,floors:2,finish:'gravel',raw:[[0,0,96.44]]},
  596169083:{n:4,eaves:99.8,ridge:101.6,raw:[[.03,-.297,99.93]]},
};
/** Houses whose recorded planes already meet the laser: kept, only written so that the front can be laid to them. */
const kept=new Set([1136525104,1907063528,226419233,1741796044,1127573498]);

export const queiros596House=(h:House):House=>{
  const o=roofs[h.seed], r=h.outline;
  if(!r || h.front || h.lidar?.compound || h.lidar?.parts) return h;
  if(kept.has(h.seed)) return h.lidar?.planes ? {...h,lidar:{...h.lidar,planes:undefined,compound:{slopes:h.lidar.planes,groups:[h.lidar.planes.map((_,i)=>i)]}}} : h;
  if(!o || r.length!==o.n || h.lidar?.eaves!==o.was) return h;
  const p=plan(r,o.edge ?? 0), slopes=[...(o.slopes ?? []).map(([y,along,into])=>p.pitch(y,into,along)),...(o.raw ?? [])];
  return {...h,...(o.floor && {floor:o.floor}),...(o.floors && {floors:o.floors}),lidar:{eaves:o.eaves,ridge:o.ridge,compound:{slopes,groups:o.groups ?? [slopes.map((_,i)=>i)],...(o.finish && {finish:o.finish}),...(o.caps && {caps:o.caps(p)})}}};
};

export type Draw={kit:MeshKit;f:Wall;v:(sea:number)=>number;detail:number;side:(k:number)=>Wall};
type Small=Hole & {small:true;bars:boolean};
/** A light that shares its axis with a taller one on the same storey: in the plinth, or over the leaves of a door. Drawn on the wall, not cut. */
export const low=(u:number,half:number,y0:number,y1:number,frame='stoneOld',bars=true):Small=>({...w(u,half,y0,y1,{frame,pane:'plain'}),small:true,bars});
export const over=(u:number,half:number,y0:number,y1:number,frame='white')=>low(u,half,y0,y1,frame,false);
export const leaf=(u:number,half:number,top:number,colour:string,more:Partial<Hole>={}):Hole=>({...boards(u,half,top,colour),y0:-99,...more});
/** One light of a pair too close for two surrounds: bare, its stone is drawn. */
const bare=(o:Hole):Hole=>({...o,own:true});
export const isSmall=(o:Hole):o is Small=>'small' in o;
const sheet=(h:House,levels:number[],rows:Record<number,Hole[]>,look:Partial<Look>,draw:(d:Draw)=>void):Front=>{
  const front=drawn(h,levels,Object.fromEntries(Object.entries(rows).map(([k,all])=>[k,all.filter(o=>!isSmall(o))])),look,d=>{
    draw(d); const {kit,f,v,detail}=d;
    for(const o of (rows[0] ?? []).filter(isSmall)) {
      pane(kit,f,o.u,o.half,v(o.y0),v(o.y1),.075,o.frame); if(!o.bars || detail>1) continue;
      kit.material='iron'; const n=detail ? 3 : 6; for(let i=1;i<n;i++) { const u=o.u-o.half+2*o.half*i/n; f.block(u-.012,u+.012,v(o.y0),v(o.y1),.12,.145); }
    }
  });
  // Under a gable the roof is met high over the middle of the wall: the last storey still ends where it was measured.
  const top=levels.at(-1)!, from=levels.at(-2) ?? h.floor; if(Math.abs(front.floors.at(-1)!-(top-from))>1) front.floors[front.floors.length-1]=top-from;
  return front;
};
/** A band, a skirting, a pier: one stone over the wall. */
export const slab=({kit,f,v}:Draw,of:string,a:number,b:number,y0:number,y1:number,out=.06)=>{ kit.material=of; f.block(a,b,v(y0),v(y1),0,out); };
/** Stone round an opening, with a sill and a head. */
const round=(d:Draw,of:string,u:number,half:number,y0:number,y1:number,wide=.16,out=.09,sill=true)=>{
  for(const s of [-1,1]) slab(d,of,u+s*(half+wide/2)-wide/2,u+s*(half+wide/2)+wide/2,y0,y1,out); slab(d,of,u-half-wide,u+half+wide,y1,y1+wide,out); if(sill) slab(d,of,u-half-wide-.08,u+half+wide+.08,y0-.16,y0,out+.1);
};
/** A carved head: a shelf and a low rounded crown. Simple relief, without the ornament itself. */
const crown=(d:Draw,of:string,u:number,half:number,y:number,high=.28)=>{ slab(d,of,u-half,u+half,y,y+.09,.17); if(d.detail<2) for(const [k,t] of [[.7,.4],[.46,.75],[.2,1]]) slab(d,of,u-half*k,u+half*k,y+.09,y+.09+high*t,.1); };
export const rail=({kit,f,v,detail}:Draw,a:number,b:number,y:number,at:number,of='iron',high=.9)=>{
  kit.material=of; for(const t of [.04,high-.05]) f.block(a,b,v(y)+t,v(y)+t+.05,at-.03,at+.02);
  const n=Math.max(1,Math.round((b-a)/(detail>1 ? .8 : detail ? .35 : .15))); for(let i=0;i<=n;i++) { const u=a+(b-a-.02)*i/n; f.block(u,u+.02,v(y)+.05,v(y)+high,at-.01,at+.01); }
};
/** A stone slab on two brackets with an iron rail round it. */
export const balcony=(d:Draw,a:number,b:number,y:number,out:number,stone='stoneOld',iron='iron',high=.9)=>{
  const {kit,f,v,detail}=d; kit.material=stone; f.block(a,b,v(y)-.2,v(y),0,out); for(const u of [a+.25,b-.45]) f.block(u,u+.2,v(y)-.5,v(y)-.2,0,out*.55);
  rail(d,a,b,y,out-.04,iron,high); kit.material=iron; for(const u of [a,b-.03]) { f.block(u,u+.03,v(y)+high-.05,v(y)+high,0,out); if(detail<2) for(let t=.15;t<out-.1;t+=.15) f.block(u,u+.02,v(y),v(y)+high,t,t+.02); }
};
/** A balcony with a solid parapet, over it a pipe or a panel of iron. */
export const boxed=(d:Draw,a:number,b:number,y:number,out:number,wall:string,high:number,iron:string,top:number)=>{
  const {kit,f,v}=d; kit.material=wall; f.block(a,b,v(y)-.18,v(y),0,out); f.block(a,b,v(y),v(y)+high,out-.12,out); for(const u of [a,b-.12]) f.block(u,u+.12,v(y),v(y)+high,0,out-.1);
  kit.material=iron; for(let t=high+.12;t<=top;t+=.2) f.block(a+.25,b-.25,v(y)+t,v(y)+t+.045,out-.09,out-.04); kit.material=wall; for(const u of [a,b-.25]) f.block(u,u+.25,v(y)+high,v(y)+top,out-.13,out);
};
/** A dormer on the slope behind the eave: cheeks, a light and a small gable. */
const dormer=({kit,f,v}:Draw,u:number,half:number,y0:number,y1:number,at:number,wall:string,lights:number,roof:string,gable=.4)=>{
  kit.material=wall; f.slab(u-half,u+half,v(y0),v(y1),at-1.5,at); const q=(2*half-.3)/lights; for(let i=0;i<lights;i++) pane(kit,f,u-half+.15+q*(i+.5),q/2-.1,v(y0)+.18,v(y1)-.14,at);
  kit.material=roof; const top=[[u-half-.12,v(y1)+.02],[u,v(y1)+gable],[u+half+.12,v(y1)+.02]] as const; band(kit,f,level(top,v(y1)),top,at-1.6,at+.1);
};
/** A rounded top of masonry from a to b, its foot at y. */
const v3=(x:number,y:number,z:number)=>new Vector3(x,y,z);
export const arched=({kit,f,v,detail}:Draw,of:string,a:number,b:number,y:number,high:number,d0:number,d1:number)=>{ kit.material=of; const n=detail>1 ? 4 : 9, c=(a+b)/2, r=(b-a)/2; const ring=(i:number)=>{ const t=i/n*Math.PI/2, k=Math.max(.02,r*Math.cos(t)), q=v(y)+high*Math.sin(t); return [[-k,d0],[k,d0],[k,d1],[-k,d1]].map(([u,d])=>{ const [x,z]=f.point(c+u,d); return v3(x,q,z); }); }; for(let i=0;i<n;i++) kit.loft(ring(i),ring(i+1),[!i,i===n-1]); };
/** A dormer of stone with a round top and a tall light in it, `at` metres before the wall. */
const eyed=(d:Draw,u:number,y0:number,y1:number,at:number)=>{ const {kit,f,v,detail}=d, half=.56, foot=y1-half, r=.25, head=y1-.24-r, n=detail>1 ? 1 : 4; kit.material='limeCream'; f.slab(u-half,u+half,v(y0),v(foot),at-1.1,at); arched(d,'limeCream',u-half,u+half,foot,half,at-1.1,at);
  f.slab(u-half-.1,u+half+.1,v(y0)-.04,v(y0)+.1,at-.1,at+.08); kit.material='white'; f.slab(u-r-.05,u+r+.05,v(y0)+.2,v(head),at-.1,at+.02); arched(d,'white',u-r-.05,u+r+.05,head,r+.05,at-.1,at+.02); kit.material='glass'; f.panel(u-r,u+r,v(y0)+.25,v(head),at+.03);
  for(let i=0;i<n;i++) { const q=r*Math.sqrt(1-((i+.5)/n)**2); f.panel(u-q,u+q,v(head)+r*i/n,v(head)+r*(i+1)/n,at+.03); } if(detail<2) { kit.material='white'; f.slab(u-.02,u+.02,v(y0)+.25,v(head)+r,at,at+.045); f.slab(u-r,u+r,v(head)-.02,v(head)+.02,at,at+.045); } };
/** An awning of plain cloth: one slope and the strip hanging from its edge. */
const awning=({kit,f,v}:Draw,of:string,a:number,b:number,y1:number,y0:number,out:number)=>{ kit.material=of; const ring=(u:number)=>[[0,y1],[0,y1-.05],[out,y0-.05],[out,y0]].map(([q,y])=>{ const [x,z]=f.point(u,q); return v3(x,v(y),z); }); kit.loft(ring(a),ring(b),[true,true]); f.block(a,b,v(y0)-.26,v(y0),out-.03,out); };
/** The ring of an arch over an opening. */
export const hood=({kit,f,v,detail}:Draw,of:string,u:number,half:number,y:number,rise:number,wide=.22,out=.14)=>{ kit.material=of; const n=detail>1 ? 6 : 14, k=Math.min(1,rise/half); // A flat arch is as thick at its ends as in the middle, a high one turns with its ring.
  const ring=(i:number)=>{ const t=i/n*Math.PI, c=Math.cos(t), s=Math.sin(t), lo=[u-half*c,y+rise*s], hi=[u-(half+wide*k)*c,y+(rise+wide)*s+(1-s)*wide*(1-k)]; return [[lo,0],[lo,out],[hi,out],[hi,0]].map(([p,d])=>{ const [a,h]=p as number[], [x,z]=f.point(a,d as number); return v3(x,v(h),z); }); }; for(let i=0;i<n;i++) kit.loft(ring(i),ring(i+1),[!i,i===n-1]); };
const quoins=({kit,f,v,detail}:Draw,of:string,y0:number,y1:number)=>{ kit.material=of; if(detail>1) { f.block(0,.5,v(y0),v(y1),0,.05); f.block(f.l-.5,f.l,v(y0),v(y1),0,.05); return; } for(let y=y0,i=0;y<y1-.05;y+=.33,i++) { const t=i%2 ? .42 : .66; f.block(0,t,v(y),v(Math.min(y1,y+.33)),0,.05); f.block(f.l-t,f.l,v(y),v(Math.min(y1,y+.33)),0,.05); } };

/** A garden wall on the line of the street, its coping, and a gate of iron bars in a frame. Heights over the sea; the foot goes down past the pavement. */
const yard=(d:Draw,of:string,a:number,b:number,y1:number,coping='stone')=>{ const {kit,f,v}=d; kit.material=of; f.slab(a,b,v(90.3),v(y1),-.25,0); kit.material=coping; f.slab(a-.03,b+.03,v(y1),v(y1)+.08,-.29,.04); };
const bars=(d:Draw,of:string,a:number,b:number,y0:number,y1:number)=>{ const {kit,f,v,detail}=d; kit.material=of; for(const y of [y0,(y0+y1)/2,y1-.05]) f.slab(a,b,v(y),v(y)+.05,-.14,-.1); const n=Math.max(2,Math.round((b-a)/(detail>1 ? .6 : detail ? .3 : .13))); for(let i=0;i<=n;i++) { const u=a+(b-a-.03)*i/n; f.slab(u,u+.03,v(y0)-.1,v(y1),-.135,-.105); } };
/** The step under a gate: the drawn land sinks between two houses, the gate would hang over it. */
const sill=(d:Draw,a:number,b:number,y:number)=>{ d.kit.material='stoneOld'; d.f.slab(a,b,d.v(89.8),d.v(y),-.34,.02); };
/** A gate whose foot is a sheet of iron and whose upper part is wrought: bars, two bands of rings, a crest. */
const wrought=(d:Draw,of:string,a:number,b:number,y0:number,y1:number,sheet=0,crest=0)=>{ sill(d,a,b,y0-.1); bars(d,of,a,b,y0,y1); const {kit,f,v,detail}=d, c=(a+b)/2; if(sheet) f.slab(a,b,v(y0),v(y0+sheet),-.13,-.11);
  if(crest) { const n=detail>1 ? 2 : 5; for(let i=0;i<n;i++) { const k=1-(i+.5)/n; f.slab(c-(b-a)/2*k,c+(b-a)/2*k,v(y1)+crest*(i+1)/n-.03,v(y1)+crest*(i+1)/n,-.135,-.105); } f.slab(c-.02,c+.02,v(y1),v(y1+crest),-.135,-.105); }
  if(detail<2) { kit.material=of; for(const y of [y0+(y1-y0)*.62,y1-.28]) { const n=Math.max(2,Math.round((b-a)/.26)), q=(b-a)/n; for(let i=0;i<n;i++) for(const [u0,u1,h0,h1] of [[.2,.8,0,.025],[.2,.8,.175,.2],[.1,.2,.025,.175],[.8,.9,.025,.175]]) f.slab(a+q*(i+u0),a+q*(i+u1),v(y)+h0,v(y)+h1,-.145,-.1); } } };
/** A gate post: shaft, a plate over it and a knob. */
const post=(d:Draw,of:string,a:number,b:number,y1:number,knob=.16)=>{ const {kit,f,v,detail}=d, c=(a+b)/2; kit.material=of; f.slab(a,b,v(89.8),v(y1),-.3,0); f.slab(a-.04,b+.04,v(y1),v(y1)+.07,-.34,.04); if(knob && detail<2) { f.slab(c-.05,c+.05,v(y1)+.07,v(y1)+.1,-.2,-.1); f.slab(c-.09,c+.09,v(y1)+.1,v(y1)+.1+knob,-.24,-.06); } };
/** A railing on a low wall, a sheet of iron behind it where the yard is closed from view. */
const fence=(d:Draw,of:string,a:number,b:number,y0:number,y1:number,back?:string)=>{ const {kit,f,v,detail}=d; kit.material=of; for(const y of [y0+.04,y1-.12]) f.slab(a,b,v(y),v(y)+.04,-.15,-.11); const n=Math.max(2,Math.round((b-a)/(detail>1 ? .7 : detail ? .32 : .14))); for(let i=0;i<=n;i++) { const u=a+(b-a-.025)*i/n; f.slab(u,u+.025,v(y0),v(y1),-.14,-.115); } if(back) { kit.material=back; f.slab(a,b,v(y0),v(y1)-.08,-.19,-.17); } };
const W={frame:'white'} as const, T={pane:'plain',frame:'white',rollerFinish:'white'} as const;

const fronts:Record<number,(h:House)=>Front>={
  // 2056, nº 1–3. Cream, three storeys: boxed balconies over the middle, a rounded stair bay on the left.
  574324066:h=>{ const M={frame:'doorMaroon',grid:[2,3] as const}, three={frame:'doorMaroon',grid:[3,3] as const}, rows=(u:number,half:number)=>[w(u,half,93.95,95.3,three),w(u,half,97.21,98.55,three),w(u,half,100.61,101.95,three)];
    return sheet(h,[96.18,99.63,103.1],{
      0:[...each([1.9,5.8],u=>w(u,.62,93.95,95.3,three)),w(9.75,.5,93.95,95.3,M),...each([1.9,9.75],u=>w(u,.52,97.21,98.55,M)),...each([1.9,9.75],u=>w(u,.52,100.61,101.95,M)),w(5.8,.6,96.47,98.5,M),w(5.8,.6,99.89,101.9,M),low(6.1,.33,92.6,92.93,'doorMaroon'),low(9.7,.3,92.6,92.93,'doorMaroon'),low(2,.33,92.6,92.93,'doorMaroon')],
      1:[],2:[leaf(1.3,.42,95.35,'doorMaroon')],14:rows(1.15,.5),15:rows(1.27,.62),16:[leaf(1.75,.42,95.45,'doorMaroon'),w(1.75,.42,96.47,98.45,M),w(1.75,.42,99.89,101.9,M)],17:[]},
      {wall:'teotonioPale',band:'teotonioPale',wide:.05},d=>{
        slab(d,'white',0,d.f.l,93.64,93.77,.08); for(const y of [96.13,99.6]) slab(d,'white',0,d.f.l,y,y+.07,.05); slab(d,'teotonioPale',0,d.f.l,102.75,103.1,.3);
        for(const y of [96.44,99.86]) { boxed(d,4.05,7.55,y,.9,'teotonioPale',.72,'doorMaroon',.72); const g={...d,f:d.side(16)}; boxed(g,.9,2.75,y,.8,'teotonioPale',.72,'doorMaroon',.72); for(const u of [4.5,6.9]) { slab(d,'teotonioPale',u,u+.28,y-.5,y-.18,.5); slab(d,'teotonioPale',u,u+.28,y-.75,y-.5,.25); }
          d.kit.material='doorMaroon'; for(let i=0;i<9;i++) d.f.block(5.05+i*.17,5.09+i*.17,d.v(y)+.2,d.v(y)+.6,.9,.92); d.f.block(5,6.6,d.v(y)+.18,d.v(y)+.22,.9,.92); d.f.block(5,6.6,d.v(y)+.6,d.v(y)+.64,.9,.92); }
        // The garden wall with its three pierced triangles, a red gate on each side.
        wrought(d,'sheetRust',11.83,12.68,92.05,93.58); yard(d,'teotonioPale',12.9,15.2,93.3); wrought(d,'sheetRust',15.45,16.2,91.75,93.58); for(const [a,b] of [[11.66,11.82],[12.7,12.9],[15.2,15.43],[16.22,16.42]]) post(d,'limeSand',a,b,93.6,0);
        if(d.detail<2) { d.kit.material='azulejoStraw'; for(const u of [13.75,14.1,14.45]) for(let i=0;i<4;i++) d.f.block(u-.14*(1-i/4),u+.14*(1-i/4),d.v(92.93)+i*.06,d.v(92.93)+(i+1)*.06,-.02,.012); }
        // Round lights with iron bars over the side door.
        const e={...d,f:d.side(2)}; for(const y of [97.83,101.25]) { pane(d.kit,e.f,1.3,.26,d.v(y)-.26,d.v(y)+.26,.04,'doorMaroon'); d.kit.material='sheetRust'; for(const t of [-.2,0,.2]) { e.f.block(1.3+t-.03,1.3+t+.03,d.v(y)-.48,d.v(y)+.48,.1,.14); e.f.block(.82,1.78,d.v(y)+t-.03,d.v(y)+t+.03,.1,.14); } }
      }); },
  // 2483, nº 7. Pink with white piers, a narrow door under two balconies.
  1174833349:h=>sheet(h,[95.76,101.1],{0:[leaf(6.57,.5,94.34,'doorRed'),over(6.57,.44,94.46,95.05,'dark'),...each([2.5,10.62],u=>w(u,.52,93.3,95.08,{frame:'white',grid:[2,3]})),...each([2.7,10.53],u=>w(u,.48,97.2,98.97,{frame:'white',grid:[2,3]})),french(6.57,.5,96.81,98.97,5.15,7.95,{frame:'white',grid:[2,3],balcony:undefined,rail:undefined})],
    1:[93.35,97.1].flatMap(y=>each([1.2,4.85],u=>w(u,.47,y,y+1.75,{frame:'white',grid:[2,3]})))},
    {wall:'limeBlush',band:'white',wide:.2},d=>{ const {f,kit,v}=d;
      for(const [a,b] of [[0,.85],[3.95,4.85],[8.25,9.1],[12.05,f.l]]) slab(d,'white',a,b,92.34,100.21,.05); slab(d,'limeCoral',0,5.85,91,92.24,.06); slab(d,'limeCoral',7.3,f.l,91,92.24,.06); slab(d,'white',0,5.85,92.24,92.37,.09); slab(d,'white',7.3,f.l,92.24,92.37,.09);
      for(const u of [2.6,10.58]) for(const [a,b,y] of [[92.37,93.28,95.25],[95.81,97.17,99.18]]) { slab(d,'white',u-.72,u+.72,a,b,.04); slab(d,'stoneOld',u-.85,u+.85,y,y+.14,.18); } { const e={...d,f:d.side(1)}; for(const u of [1.2,4.85]) for(const y of [95.1,98.85]) { round(e,'limeSand',u,.47,y-1.75,y,.13,.06); slab(e,'stoneOld',u-.74,u+.74,y+.16,y+.3,.18); } } for(const u of [2.6,10.58]) slab(d,'limeBlush',u-.5,u+.5,96.02,97.02,.06);
      slab(d,'white',0,f.l,100.16,100.39,.14); slab(d,'white',0,f.l,100.82,101.05,.4); round(d,'stoneOld',6.57,.5,91.6,95.08,.18,.12,false); slab(d,'stoneOld',5.75,7.4,95.28,95.5,.26);
      balcony(d,5.15,7.95,96.23,.85,'stone','ironWhite'); balcony(d,5.4,7.85,99.72,.85,'stone','ironWhite');
      // The side yard: a wrought gate, then a wall with a grille between two posts, up to the next house.
      wrought(d,'sheetRust',13.05,13.78,91.45,93.75,0,.22); post(d,'stoneOld',13.8,14.05,93.75,0); yard(d,'limeBlush',14.05,15.86,93.1); for(const [a,b] of [[14.28,14.56],[15.6,15.86]]) post(d,'stoneOld',a,b,94.2,0); fence(d,'iron',14.56,15.6,93.2,94.2);
      // The attic room stands just behind the wall.
      pane(kit,f,6.6,.42,v(99.8),v(102.1),-.2); for(const u of [5.55,7.5]) pane(kit,f,u,.38,v(101),v(102),-.2);
    }),
  // 3516, nº 11. Pale blue, one storey under a screen of pierced metal; the glazed box over the door.
  1136525104:h=>sheet(h,[98],{0:[leaf(5.38,.6,95.15,'slateDark'),over(5.38,.52,95.25,95.87,'slateDark'),...each([3.16,7.6],u=>w(u,.56,93.89,95.97,{frame:'slateDark',grid:[2,2]})),low(3.2,.42,91.84,92.25),low(7.55,.42,91.84,92.25)]},
    {wall:'limeIce',band:'limeFaint',wide:.22},d=>{ const {kit,f,v,detail}=d;
      for(const [a,b] of [[0,4.5],[6.26,f.l]]) slab(d,'white',a,b,91,92.78,.05); for(const [a,b] of [[0,.55],[10.6,f.l]]) slab(d,'white',a,b,92.78,98,.06); slab(d,'white',0,f.l,96.66,96.96,.07); slab(d,'white',0,f.l,97.83,98.15,.3);
      for(const u of [3.16,7.6]) slab(d,'limeFaint',u-.92,u+.92,96.21,96.39,.16); round(d,'limeFaint',5.38,.6,91.6,95.92,.25,.12,false); slab(d,'limeFaint',4.4,6.36,96.18,96.36,.2);
      kit.material='slateDark'; for(const [a,b] of [[.05,4.3],[6.45,11.1]]) f.slab(a,b,v(98.15),v(100.05),-.3,-.2); f.slab(4.3,6.45,v(98.15),v(101.25),-2.4,0); kit.material='glass'; f.panel(4.6,6.15,v(98.3),v(99.95),.02);
      // Fans of the screen: rays from the foot of each cell.
      if(detail<2) { kit.material='limeSlate'; for(const [a,b] of [[.05,4.3],[6.45,11.1]]) { const n=Math.round((b-a)/.47), q=(b-a)/n; for(let i=0;i<n;i++) for(let j=0;j<4;j++) { const u=a+q*(i+.5), y=98.18+j*.46; for(const [t,k] of [[-.17,.24],[-.09,.36],[0,.42],[.09,.36],[.17,.24]]) f.block(u+t-.014,u+t+.014,v(y)+.03,v(y)+k,-.2,-.17); } } }
      balcony(d,3.95,6.85,96.93,.85,'limeFaint','iron');
      for(const u of [11.25,12.85]) yard(d,'white',u,u+.3,93.99); bars(d,'slateDark',11.58,12.82,92.11,93.89);
    }),
  // 3161, nº 17. White, gates and bays of boards.
  263976191:h=>sheet(h,[95.7],{0:[leaf(1.36,1.18,94.48,'timberPale'),w(4.06,1.08,94.55,95.22,{pane:'plain',rollerDrop:1,rollerFinish:'white',frame:'white'}),leaf(7.1,1.63,94.45,'sheetRust'),w(10.33,1.08,94.55,95.22,{pane:'plain',rollerDrop:1,rollerFinish:'white',frame:'white'}),leaf(13.45,1.38,94.45,'timberPale'),low(3.65,.66,92.21,92.56,'white',false),low(10.7,.68,92.21,92.56,'white',false)]},
    {wall:'white',band:'white',wide:.05},d=>{ const {kit,f,v,detail}=d;
      // The front wall goes up past the roof of the wings; over the gates it is open to the courts.
      kit.material='white'; f.slab(0,3.98,v(95.7),v(96.15),-.3,.02); f.slab(11,f.l,v(95.7),v(96.15),-.3,.02); kit.material='dark'; for(const [a,b] of [[.25,2.5],[12.2,14.75]]) f.panel(a,b,v(94.58),v(95.27),.03); f.panel(5.5,8.73,v(94.53),v(95.2),.03);
      kit.material='white'; f.slab(3.98,11,v(95.7),v(102.05),-.05,.02);
      for(const [y0,y1] of [[95.27,97.25],[98.26,100.95]]) { kit.material='sheetRust'; f.block(5.5,8.75,v(y0),v(y1),0,.32); if(detail<2) { kit.material='timberDark'; for(let y=y0+.24;y<y1-.05;y+=.245) f.block(5.5,8.76,v(y),v(y)+.025,.3,.335); } }
      kit.material='white'; for(const u of [6.27,7.98]) f.block(u-.68,u+.68,v(97.27),v(98.24),0,.07); kit.material='dark'; f.panel(5.95,8.65,v(101.03),v(101.77),.04);
      // The rail of white pipe on the terrace beside the tower: along the street, then back along the court.
      kit.material='white'; for(const y of [96.5,96.82,97.13]) { f.slab(11,12.1,v(y),v(y)+.04,-.37,-.33); f.slab(12.06,12.1,v(y),v(y)+.04,-6.2,-.37); } for(const t of detail>1 ? [.37,6.2] : [.37,1.85,3.3,4.75,6.2]) f.slab(12.055,12.105,v(95.7),v(97.17),-t,-t+.05);
      if(detail<2) { kit.material='timberDark'; for(const [a,b] of [[.07,2.57],[5.48,8.72],[12.07,14.82]]) for(let y=92.41;y<94.43;y+=.245) f.block(a,b,v(y),v(y)+.02,0,.03); }
    }),
  // 2500, nº 21. Pink, arched pairs of windows between two balconies, a tall carved door.
  456948102:h=>{ const c=12.02, A={frame:'white',grid:[2,3] as const};
    return sheet(h,[97.74,103],{0:[leaf(c,.6,96.48,'timber'),over(c,.54,96.58,97.25,'doorGreen'),...each([1.35,4.3,7.95],u=>w(u,u<2 ? .5 : .72,95.35,97.38,A)),low(1.25,.4,93.09,93.6),low(4.25,.48,93.09,93.6),low(7.95,.5,93.04,93.6),
      w(1.45,.5,98.11,101.42,{...A,rise:.2}),...each([3.88,5.02,7.28,8.42],u=>bare(w(u,.46,99.69,101.99,{...A,rise:.18}))),w(c,.56,98.11,101.47,{...A,rise:.25})],
      5:[...each([5.75,8.3],u=>w(u,.46,95.4,97.35,A)),...each([3.2,5.75,8.3],u=>w(u,.46,99.4,101.25,A))]},
      {wall:'limeSalmon',band:'white',wide:.17},d=>{ const {f}=d;
        slab(d,'limeFaint',0,c-.85,91,92.91,.05); slab(d,'limeFaint',c+.85,f.l,91,92.91,.05); slab(d,'limeFaint',0,f.l,102.29,102.49,.1); d.kit.material='limeFaint'; f.slab(0,f.l,d.v(102.64),d.v(103.05),-.3,.32);
        for(const [u,half] of [[4.45,1.12],[7.85,1.12]]) { for(const t of [-1.1,0,1.1]) slab(d,'white',u+t-(t ? .07 : .09),u+t+(t ? .07 : .09),99.67,102.06,.1); hood(d,'white',u,half,102.06,.32,.14,.13); slab(d,'white',u-half-.1,u+half+.1,99.5,99.67,.16); } for(const u of [1.45,c]) hood(d,'white',u,.72,101.58,.22,.14,.13);
        for(const u of [1.35,4.3,7.95]) { const q=u<2 ? .5 : .72; slab(d,'white',u-q-.25,u+q+.25,95.18,95.33,.17); slab(d,'white',u-q-.22,u+q+.22,97.54,97.67,.14); }
        round(d,'limeFaint',c,.6,91.1,97.16,.2,.14,false); hood(d,'limeFaint',c,.8,97.25,.22,.16,.16); slab(d,'limeFaint',c-.13,c+.13,97.38,97.67,.24);
        balcony(d,10.5,13.55,98.08,.85,'limeFaint','doorGreen',.92); balcony(d,.45,2.5,98.08,.75,'limeFaint','doorGreen',.92);
        // The wall to the passage: five windows in pale stone and one more under the ridge.
        { const e={...d,f:d.side(5)}; for(const [u,y0,y1] of [[5.75,95.4,97.35],[8.3,95.4,97.35],[3.2,99.4,101.25],[5.75,99.4,101.25],[8.3,99.4,101.25],[5.7,103.3,104.9]]) { if(y0>103) pane(d.kit,e.f,u,.4,d.v(y0),d.v(y1),.03); round(e,'limeFaint',u,y0>103 ? .44 : .46,y0,y1,.17,.07); } }
        // The green gate to the passage on the left.
        post(d,'limeFaint',-1.45,-1.2,94.2); wrought(d,'ironGreen',-1.18,-.38,91.5,94.3,2,.9); post(d,'limeFaint',-.36,-.05,94.2);
        for(const u of [1.5,5.6,9.3]) crown(d,'limeSalmon',u,.5,103.05,.45);
      }); },
  // 3335, nº 25. Cream, one storey, carved crowns, a frieze of tiles and three dormers.
  1907063528:h=>sheet(h,[97.1],{0:[leaf(5.7,.46,94.83,'doorGreen'),over(5.7,.4,94.93,95.32,'doorGreen'),...each([2.7,8.7],u=>w(u,.53,93.47,95.37,{frame:'white',grid:[2,2],rise:.18}))],3:[w(5,.42,94.5,95.6,{pane:'plain',frame:'white'}),w(8.7,.4,94.3,95.6,{pane:'plain',frame:'white'})]},
    {wall:'limeCream',band:'limeSand',wide:.17,paintSides:true,sideBase:{3:{wall:'limeSalmon',ground:'',rows:[]}}},d=>{ const {f}=d;
      slab(d,'limeSand',0,5.02,91,92.77,.06); slab(d,'limeSand',6.38,f.l,91,92.77,.06); slab(d,'limeSand',0,f.l,96.18,96.39,.08); slab(d,'azulejo',.3,f.l-.3,96.43,96.75,.05); slab(d,'limeSand',0,f.l,96.79,97.12,.3); for(const [a,b] of [[0,.35],[f.l-.35,f.l]]) slab(d,'white',a,b,92.77,96.2,.05);
      for(const u of [2.7,8.7]) { crown(d,'limeSand',u,.82,95.54,.42); slab(d,'limeSand',u-.85,u+.85,93.21,93.42,.2); rail(d,u-.5,u+.5,93.42,.12,'ironGreen',.22); } round(d,'limeSand',5.7,.46,92.23,95.35,.16,.12,false); crown(d,'limeSand',5.7,.75,95.48,.36);
      post(d,'limeFaint',-1.55,-1.22,93.87); wrought(d,'ironGreen',-1.2,-.34,91.58,93.75,1.25,.3); post(d,'limeFaint',-.32,-.03,93.87); post(d,'limeFaint',11.35,11.68,93.87); wrought(d,'ironGreen',11.7,12.8,91.58,93.75,.7,.3); post(d,'limeFaint',12.82,13.18,93.87);
      // The side over the passage is pink up to the ridge; a small window under the gable.
      { const e=d.side(3), o=h.outline!, a=o[3], b=o[0], n=12, top=(u:number)=>{ const k=u/e.l, x=a[0]+(b[0]-a[0])*k-o[0][0], z=a[1]+(b[1]-a[1])*k-o[0][1]; return Math.min(...h.lidar!.compound!.slopes.map(p=>p[0]*x+p[1]*z+p[2]))-.05; };
        d.kit.material='limeSalmon'; const at=(u:number,y:number)=>{ const [x,z]=e.point(u,.025); return v3(x,d.v(y),z); }, out=new Vector3(e.n[0],0,e.n[1]); for(let i=0;i<n;i++) { const p=e.l*i/n, q=e.l*(i+1)/n; d.kit.quad(at(p,Math.min(95.8,top(p))),at(q,Math.min(95.8,top(q))),at(q,top(q)),at(p,top(p)),out); }
        pane(d.kit,e,5.9,.3,d.v(97.6),d.v(98.7),.04,'limeSand'); }
      for(const u of [2.7,5.7,8.7]) { dormer(d,u,.5,97.5,98.95,-1.1,'limeCoral',1,'tile',.45); d.kit.material='white'; for(const s of [-1,1]) f.slab(u+s*.45-.09,u+s*.45+.09,d.v(97.6),d.v(98.95),-1.1,-1.02); }
    }),
  // 2372, nº 27. Cream between white piers: the door on the left, a pair of windows under a long balcony, a parapet of openings.
  1268798876:h=>{ const A={frame:'white',grid:[2,2] as const};
    return sheet(h,[98.18,103.2],{0:[leaf(1.94,.64,95.79,'timber'),low(1.94,.68,96.22,97.02,'ironGreen'),...each([5.2,6.42],u=>bare(w(u,.47,94.88,97.42,A))),w(9.84,.47,95.63,97.37,A),...each([5.02,6.28],u=>low(u,.45,93.41,94.12)),low(9.85,.53,93.44,94.19),
      w(2.06,.5,98.37,100.89,A),...each([5.22,6.4],u=>bare(w(u,.42,98.23,100.89,A))),w(9.88,.46,98.37,100.78,A)]},
      {wall:'limeCream',band:'limeSand',wide:.17},d=>{ const {f,kit,v,detail}=d;
        slab(d,'limeSand',0,1.1,91,92.99,.07); slab(d,'limeSand',2.78,f.l,91,92.99,.07); for(const [a,b] of [[0,.5],[3.2,3.85],[7.85,8.55],[11.3,f.l]]) slab(d,'white',a,b,92.99,101.9,.06);
        slab(d,'limeSand',2.9,f.l,94.53,94.75,.11); slab(d,'limeSand',0,f.l,97.96,98.16,.1); slab(d,'limeSand',0,f.l,101.55,101.77,.1); slab(d,'limeSand',0,f.l,102.3,102.55,.42); kit.material='limeSand'; if(detail<2) for(let u=.3;u<f.l-.1;u+=.93) f.block(u,u+.16,v(101.88),v(102.3),0,.3);
        round(d,'limeSand',1.94,.66,92.39,95.82,.26,.16,false); slab(d,'limeSand',1,2.9,95.89,96.12,.22); for(const u of [1.05,2.67]) slab(d,'limeSand',u,u+.17,96.17,97.17,.16); slab(d,'limeSand',.85,3.05,97.22,97.55,.34);
        for(const u of [5.2,6.42]) { rail(d,u-.45,u+.45,94.88,.12,'iron',.6); rail(d,u-.45,u+.45,94.88,.12,'iron',.3); } for(const u of [4.58,5.81,7.03]) { slab(d,'limeSand',u-.1,u+.1,94.85,97.62,.16); slab(d,'limeSand',u-.16,u+.16,96.87,97.07,.22); } slab(d,'limeSand',4.4,7.25,97.62,97.87,.24);
        balcony(d,4.2,7.45,98.2,.72,'limeSand','iron'); slab(d,'limeSand',4.55,7.05,101.05,101.32,.24); for(const u of [4.72,5.81,6.9]) slab(d,'limeSand',u-.1,u+.1,98.2,101.05,.1);
        for(const [u,y] of [[9.84,97.52],[9.88,101],[2.06,101.05]]) slab(d,'limeSand',u-.8,u+.8,y+.08,y+.3,.24); for(const u of [2.06,9.88]) rail(d,u-.5,u+.5,98.35,.13,'iron',.72); slab(d,'limeSand',9.05,10.65,95.33,95.53,.22);
        // The parapet with its row of openings.
        kit.material='limeCream'; f.slab(0,f.l,v(102.55),v(103.05),-.3,0); f.slab(0,f.l,v(103.55),v(103.8),-.34,.05); for(let i=0;i<=9;i++) { const u=(f.l-.4)*i/9; f.slab(u,u+.4,v(103.05),v(103.55),-.3,0); }
      }); },
  // 3391, nº 29. White under a mansard of slate; over the green door a balcony and a rounded gable.
  1630495823:h=>{ const c=6.52, us=[1.67,3.87,9.38,11.5];
    return sheet(h,[99.25],{0:[leaf(c,.52,95.62,'doorGreen'),over(c,.46,95.72,96.16,'doorGreen'),over(c,.34,96.51,97.2,'limeCream'),...each(us,u=>w(u,.43,95.31,97.15,{frame:'white',grid:[2,2]})),...each(us,u=>low(u,.5,93.44,93.93))],
      // Seen from the street only in part: the wall to 1984 by its first window, the one to 2372 by all three.
      1:[w(2,.42,95.31,97.12,{frame:'white',grid:[2,2]})],3:[w(2.25,.34,95.31,97.12,{frame:'white',grid:[2,2]}),w(5.05,.32,95.31,97.12,{frame:'white',grid:[2,2]}),w(7.95,.42,95.31,97.12,{frame:'white',grid:[2,2]})]},
      {wall:'limeFaint',band:'limeCream',wide:.15},d=>{ const {f,kit,v}=d;
        for(const [a,b] of [[0,c-.8],[c+.8,f.l]]) slab(d,'limeCream',a,b,91,92.92,.06); for(const [a,b] of [[0,.4],[4.73,5.15],[7.85,8.26],[f.l-.4,f.l]]) slab(d,'white',a,b,92.92,98.9,.1); slab(d,'limeCream',0,f.l,97.84,97.96,.06); slab(d,'white',0,f.l,98.9,99.2,.3); slab(d,'tile',0,f.l,99.2,99.28,.36);
        for(const u of us) { crown(d,'limeCream',u,.68,97.35,.28); slab(d,'limeCream',u-.7,u+.7,95.01,95.21,.2); } round(d,'limeCream',c,.52,92.42,96.26,.2,.14,false); hood(d,'limeCream',c,.62,96.85,.5,.2,.18); slab(d,'limeCream',c-.72,c+.72,96.26,96.42,.2);
        // The gabled bay and its window, which begins under the cornice.
        kit.material='limeFaint'; f.slab(4.73,8.26,v(99.2),v(102.75),-.1,.12); pane(kit,f,c,.4,v(98.16),v(101.23),.36); for(const s of [-1,1]) slab(d,'limeCream',c+s*.55-.1,c+s*.55+.1,98.16,101.28,.42); slab(d,'limeCream',c-.75,c+.75,101.28,101.5,.45);
        for(const u of [4.73,7.9]) slab(d,'white',u,u+.36,99.2,102.6,.2); slab(d,'white',4.55,8.44,102.55,102.78,.4); arched(d,'limeFaint',4.7,8.3,102.78,.7,-.3,.14); arched(d,'limeTan',5.1,7.9,102.8,.5,.13,.17); kit.material='stoneDark'; f.slab(c-.18,c+.18,v(103.45),v(103.8),-.2,.12);
        balcony(d,5.35,7.75,98.11,.75,'limeCream','ironGreen',.9);
        wrought(d,'ironGreen',13.35,15.45,92.72,94.78,1.45);
        // Towards the house on the left: a gate of sheet iron and a narrow green one, each between its own posts.
        post(d,'limeSand',-4.95,-4.68,93.95); sill(d,-4.66,-2.44,91.52); d.kit.material='stoneOld'; f.slab(-4.66,-2.44,v(91.52),v(93.8),-.16,-.11); d.kit.material='stoneDark'; f.slab(-3.56,-3.54,v(91.52),v(93.8),-.11,-.1); post(d,'limeSand',-2.42,-1.8,93.95); post(d,'limeSand',-1.68,-1.24,93.95); wrought(d,'ironGreen',-1.22,-.36,91.58,93.75,1,.1); post(d,'limeSand',-.34,-.04,93.95);
        // The sides: cornice, and on the slate dormers with round tops, between them one with a square light.
        for(const [k,eyes,square] of [[1,[1.85],4.6],[3,[2.3,7.95],5.15]] as const) { const e={...d,f:d.side(k)}; slab(e,'white',0,e.f.l,98.9,99.2,.2); slab(e,'tile',0,e.f.l,99.2,99.28,.24); for(const u of eyes) eyed(e,u,99.42,101.4,-.1); dormer(e,square,.5,99.42,101.25,-.1,'limeCream',1,'limeCream',.12); }
        for(const u of [2.7,10.45]) { dormer(d,u,.86,99.37,101.71,-.3,'limeCream',2,'limeCream',.25); }
      }); },
  // 1984, nº 35. Ochre over a white base: a low room with a glazed door, the turret with its balcony, a long front of carved windows.
  1131200050:h=>{ const R=(u:number,half:number,a:number,b:number)=>roll(u,half,a,b,.52,T);
    return sheet(h,[99.92,103.3],{0:[roll(1.65,.86,97.25,98.33,.3,{...T,grid:[2,1]}),R(5.13,.56,97.17,99.08),...each([8.75],u=>R(u,.62,97.02,98.82)),...[11.68,12.88,16.17,17.4].map(u=>bare(R(u,.45,97.02,98.8))),
      low(5.2,.6,95.09,95.54),low(8.75,.42,95.01,95.48),low(11.73,.48,95.01,95.48),low(12.9,.48,95.01,95.48),
      R(5,.52,100.11,102.85),R(8.95,.55,100.69,102.43),bare(R(11.76,.43,100.69,102.46)),bare(R(12.86,.43,100.69,102.46)),R(16.7,.66,100.69,102.46)]},
      {wall:'limeHoney',band:'limeSand',wide:.15},d=>{ const {f,kit,v}=d;
        slab(d,'limeOld',3.15,f.l,92.47,96.06,.06); slab(d,'white',3.15,f.l,96.06,96.23,.1); slab(d,'limeHoney',0,3.15,98.97,99.14,.1); slab(d,'limeHoney',0,3.15,99.53,99.77,.16);
        for(const [a,b,y] of [[3.15,3.6,104],[6.6,7.2,104],[18.85,f.l,102.9]]) { slab(d,'limeOld',a,b,96.23,y,.13); } slab(d,'limeSand',7.2,f.l,102.95,103.3,.36);
        for(const [a,b] of [[3.15,3.6],[6.6,7.2]]) { kit.material='limeSand'; f.slab(a-.05,b+.05,v(104),v(104.2),-.45,.2); arched(d,'limeSand',a,b,104.2,.4,-.35,.1); slab(d,'limeSand',a-.06,b+.06,99.87,100.06,.2); }
        // The door of the low room fills its foot: two leaves, a narrow light on each side, lights over all, a cloth awning. Drawn, for the window above stands in the same storey of the house.
        kit.material='limeSand'; f.block(.46,2.85,v(92.7),v(95.74),0,.05); for(const [a,b] of [[.53,.84],[.96,1.61],[1.69,2.34],[2.46,2.78]]) { const leafed=b-a>.5; kit.material='limeSand'; f.block(a-.03,b+.03,v(92.95),v(95.28),.05,.08); kit.material='glass'; f.panel(a+(leafed ? .1 : .03),b-(leafed ? .1 : .03),v(leafed ? 94.02 : 93.85),v(95.2),.085); f.panel(a,b,v(95.38),v(95.67),.055); }
        if(d.detail<2) { kit.material='stoneDark'; f.block(1.645,1.655,v(92.95),v(95.28),.05,.082); f.block(1.57,1.6,v(93.95),v(94.25),.08,.13); f.block(1.7,1.73,v(93.95),v(94.25),.08,.13); } awning(d,'limeTan',0,3.4,96.8,96.28,.95);
        kit.material='limeHoney'; f.slab(3.6,6.6,v(103.3),v(103.95),-.3,.02); slab(d,'limeSand',3.6,6.6,103.75,103.95,.2);
        for(const [u,half,y] of [[5.13,.85,99.25],[8.75,.85,98.99],[12.28,1.25,98.97],[16.78,1.3,98.97],[5,.8,103],[8.95,.78,102.6],[12.3,1.05,102.6],[16.7,.9,102.6]]) crown(d,'limeSand',u,half,y,.24);
        for(const [u,half,y] of [[5.13,.8,97],[8.75,.85,96.87],[12.28,1.25,96.87],[16.78,1.3,96.87],[8.95,.75,100.53],[12.3,1.05,100.53],[16.7,.85,100.53]]) slab(d,'limeSand',u-half,u+half,y-.16,y,.2);
        for(const [u,half,y0,y1] of [[12.28,1.15,97.02,98.85],[16.78,1.17,97.02,98.85],[12.31,1.08,100.69,102.53]]) for(const t of [-half,0,half]) slab(d,'limeSand',u+t-.07,u+t+.07,y0,y1,.08);
        for(const u of [8.75,11.73,12.9]) hood(d,'limeSand',u,.56,95.54,.12,.14,.12); balcony(d,3.95,6.1,100.06,.8,'limeSand','iron');
      }); },
  // 2864, nº 26. Three floors of plain render over a base of glazed tiles, with garages.
  1375517964:h=>{ const big=(u:number,y:number)=>roll(u,.7,y,y+1,.5,{pane:'plain',frame:'stone',rollerFinish:'white'}), slit=(u:number,half:number,y:number)=>w(u,half,y,y+.38,{pane:'plain',frame:'stone'});
    return sheet(h,[94.8,97.38,101.3],{0:[low(1.55,.6,93.34,93.85,'white'),leaf(4.15,1.1,93.82,'slateDark'),w(6.8,.52,-99,93.77,{pane:'plain',frame:'white',grid:[2,1]}),low(8,.42,93.34,93.85,'white'),low(10.7,.38,93.48,93.87,'white'),low(12.1,.62,93.43,93.87,'white'),leaf(14.4,1.12,93.82,'slateDark'),
      ...[95.62,98.37].flatMap(y=>[big(4.3,y),big(14.4,y),slit(1.55,.6,y+.6),slit(6.8,.6,y+.6),slit(8.15,.36,y+.6),slit(10.76,.36,y+.6),slit(12.1,.6,y+.6)])]},
      {wall:'limeFaint',band:'stone',wide:.08},d=>{ const {f,kit,v,detail}=d;
        for(const [a,b] of [[0,3],[5.25,6.2],[7.4,13.2],[15.6,f.l]]) slab(d,'plasterOrange',a,b,91,94.31,.03);
        for(const [y0,y1] of [[94.31,94.8],[97.15,97.57],[100.23,100.79]]) slab(d,'limeSand',0,f.l,y0,y1,.04); slab(d,'limeFaint',0,f.l,101.05,101.35,.6);
        if(detail<2) { kit.material='stoneOld'; for(const u of [2.7,5.6,9.5,10.1,13.1]) for(const [a,b] of [[94.8,97.15],[97.57,100.23]]) f.block(u,u+.02,v(a),v(b),0,.02); }
      }); },
  // 2617, nº 28. Cream of the forties: windows in three lights, long balconies with pipe rails, panels under the sills.
  226419233:h=>{ const V={frame:'white',grid:[3,1] as const};
    return sheet(h,[96.29,99.6],{0:[...each([1.9,4.7,9.3],u=>w(u,u>9 ? .76 : .64,94.07,95.56,V)),w(6.95,.64,94.07,95.56,V),leaf(12.2,.5,94.56,'white'),over(12.2,.44,94.67,95.34),...each([1.93,4.7,9.4],u=>low(u,.63,92.65,93.11,'dark')),
      ...each([1.8,6.95,12.2],u=>w(u,.6,97.31,98.73,V)),...each([4.38,9.45],u=>w(u,.5,96.47,98.73,{...V,grid:[2,1]}))]},
      {wall:'limeButter',band:'limeButter',wide:.04},d=>{ const {f}=d;
        for(const y of [93.85,96.35]) { slab(d,'limeButter',0,11.55,y,y+.12,.08); slab(d,'limeButter',12.85,f.l,y,y+.12,.08); } slab(d,'limeButter',0,f.l,98.92,99.05,.08); d.kit.material='limeButter'; f.slab(0,f.l,d.v(98.77),d.v(99.6),-.4,.28); d.kit.material='stoneDark'; f.slab(0,f.l,d.v(99.6),d.v(99.72),-.42,.3);
        for(const u of [1.8,6.95,12.2]) round(d,'limeSand',u,.6,96.71,97.03,.05,.04,false); for(const u of [1.9,4.7,9.3]) round(d,'limeSand',u,.7,93.49,93.8,.05,.04,false);
        for(const [a,b] of [[2.95,5.5],[8.2,10.75]]) { boxed(d,a,b,96.29,.9,'limeButter',.78,'limeSand',.9); slab(d,'limeButter',a+.2,b-.2,95.93,96.1,.6); }
      }); },
  // 4447, nº 22. Cream: a tall stair light in wrought iron, an arched door, the right half set out on corbels under its own gable.
  963576971:h=>sheet(h,[94.86,98.2],{0:[leaf(4.8,.42,93.84,'doorGreen',{rise:.4}),roll(8.55,.56,92.86,94.24,1,{pane:'plain',frame:'white',rollerFinish:'doorGreen'}),roll(8.6,.62,96.25,97.56,.5,{pane:'plain',frame:'white',rollerFinish:'doorGreen'})],
    // Two closed shutters, one over the other, towards the back corner.
    1:[roll(5.7,.55,93.9,94.72,1,T),roll(5.7,.55,97.25,98.05,1,T)]},
    {wall:'limeButter',band:'white',wide:.15},d=>{ const {f,kit,v,detail}=d;
      slab(d,'stone',0,4.15,91,92.2,.06); slab(d,'stone',5.45,f.l,91,92.2,.06); slab(d,'limeButter',0,7.1,97.96,98.2,.3);
      // The stair light, drawn: it crosses the floor of the other rooms.
      kit.material='white'; f.block(2.02,2.68,v(93.28),v(97.24),0,.05); hood(d,'white',2.35,.33,97.08,.3,.08,.05); kit.material='glass'; f.panel(2.1,2.6,v(93.39),v(97.24),.06); slab(d,'white',1.9,2.8,93.06,93.28,.22); slab(d,'white',2.15,2.55,92.84,93.06,.14);
      kit.material='iron'; const n=detail>1 ? 4 : 13; for(let i=0;i<=n;i++) { const y=93.39+3.8*i/n; f.block(2.05,2.65,v(y)-.015,v(y)+.015,.1,.13); if(detail<2) for(const s of [-1,1]) f.block(2.35+s*.36-.07,2.35+s*.36+.07,v(y)-.07,v(y)+.07,.1,.13); } f.block(2.28,2.42,v(97.39),v(97.9),.1,.13);
      pane(kit,f,5.05,.26,v(96.61),v(97.19),.05); kit.material='iron'; for(const t of [-.24,-.08,.08,.24]) { f.block(5.05+t-.015,5.05+t+.015,v(96.4),v(97.39),.1,.13); f.block(4.6,5.5,v(96.89)+t-.015,v(96.89)+t+.015,.1,.13); }
      round(d,'white',4.8,.42,91.6,93.5,.17,.1,false); hood(d,'white',4.8,.55,93.5,.5,.16,.1); slab(d,'white',4.68,4.92,94.06,94.42,.12);
      for(const [a,b,y0,y1] of [[7.1,7.9,94.86,98.35],[9.3,f.l,94.86,98.35],[7.9,9.3,94.86,96.16],[7.9,9.3,97.64,98.5]]) slab(d,'limeButter',a,b,y0,y1,.3); round(d,'white',8.6,.62,96.25,97.56,.1,.33); kit.material='limeButter'; for(let i=0;i<5;i++) f.block(7.25+i*.75,7.55+i*.75,v(94.53),v(94.86),0,.3);
      // The yard beside it: a gate of sheet iron and a wall with a pierced screen of brick.
      yard(d,'limeOld',10.84,14.2,92.1,'stoneOld'); fence(d,'ironGreen',10.84,14.2,92.18,92.75); post(d,'stone',14.2,14.55,92.84,0); sill(d,14.57,15.38,91.45); sill(d,16.42,17.4,91.45); kit.material='doorGreen'; f.slab(14.57,15.38,v(91.45),v(92.05),-.15,-.11); bars(d,'ironGreen',14.57,15.38,92.05,92.75); post(d,'stone',15.4,15.68,92.84,0);
      // The next plot: a thick pier, a gate of rusty sheet, a wall with a pierced screen of brick.
      post(d,'stoneOld',15.72,16.28,93.15,0); kit.material='stoneDark'; f.slab(16.42,17.4,v(91.45),v(93.05),-.16,-.1); for(const [a,b] of [[16.28,16.42],[17.4,17.62]]) post(d,'limeOld',a,b,93.1,0); yard(d,'limeTan',17.62,21.15,92.05);
      kit.material='terracotta'; f.slab(17.62,21.15,v(92.72),v(92.83),-.2,-.05); const q=detail>1 ? 6 : 18; for(let i=0;i<=q;i++) { const u=17.62+3.43*i/q; f.slab(u,u+.1,v(92.12),v(92.72),-.17,-.08); } if(detail<2) for(const y of [92.3,92.5]) f.slab(17.62,21.15,v(y),v(y)+.06,-.17,-.08);
      rail(d,7.95,9.25,96.14,.5,'iron',.25); slab(d,'white',7.9,9.3,96,96.14,.52);
    }),
  // 5376, nº 16. The workshop front: two wide arches and a narrow one between piers of stone, a rounded top.
  2092167024:h=>{ const c=4.83;
    return sheet(h,[95.15],{0:[leaf(2.42,1.18,94.18,'limeMauve'),over(2.42,.95,94.3,94.83,'limeMauve'),leaf(c,.42,94.93,'limeOlive',{rise:.4}),leaf(7.2,1.2,94.83,'limeOlive',{rise:.62})]},
      {wall:'limeOld',band:'stoneOld',wide:.1},d=>{ const {f,kit,v,detail}=d;
        for(const [a,b] of [[0,1.15],[3.72,4.3],[5.36,5.9],[8.48,f.l]]) { slab(d,'stoneOld',a,b,90.8,94.08,.14); slab(d,'stone',a-.03,b+.03,94.08,94.26,.2); slab(d,'stone',a+.12,b-.12,92.52,93.78,.18); slab(d,'stoneDark',a,b,90.8,91.71,.18); }
        hood(d,'stone',2.42,1.32,94.43,.75,.26,.18); hood(d,'stone',7.2,1.32,94.43,.75,.26,.18); hood(d,'stone',c,.56,94.83,.45,.28,.2); for(const u of [2.42,c,7.2]) slab(d,'stone',u-.14,u+.14,95.13,95.6,.26);
        // The wall before the roof and its rounded crest.
        kit.material='limeOld'; f.slab(0,f.l,v(94.98),v(97.38),-.32,.02); slab(d,'stoneOld',0,f.l,95.94,96.05,.12); slab(d,'stoneOld',0,f.l,96.32,96.46,.16); kit.material='stoneOld'; for(const [a,b] of [[-.05,2.3],[7.35,f.l+.05]]) f.slab(a,b,v(97.38),v(97.56),-.38,.16);
        arched(d,'stoneOld',2.2,7.45,97.38,1.62,-.36,.14); arched(d,'limeOld',2.42,7.23,97.38,1.42,-.3,.17); for(const [a,b] of [[0,.45],[1.95,2.3],[7.35,7.7],[8.95,f.l]]) slab(d,'stoneOld',a,b,96.46,97.38,.12); kit.material='stone'; f.slab(c-.36,c+.36,v(98.76),v(99.25),-.4,.22); f.slab(c-.45,c+.45,v(99.25),v(99.38),-.44,.28);
        // The leaves are panelled; slats in the heads of the right gate and of the middle door.
        if(detail<2) { kit.material='stoneDark'; for(const t of [-.9,-.3,.3,.9]) for(let i=0;i<4;i++) f.block(7.2+t-.12,7.2+t+.12,v(94.23)+i*.1,v(94.28)+i*.1,0,.03); for(let i=0;i<5;i++) f.block(c-.3,c+.3,v(94.38)+i*.09,v(94.42)+i*.09,0,.03); kit.material='timberDark'; for(const u of [2.42,7.2]) for(const t of [-.6,0,.6]) f.block(u+t-.015,u+t+.015,v(91.5),v(94.08),0,.03); }
      }); },
  // 3779, nº 12. Plain cream, white surrounds, the red door under a thin canopy.
  1741796044:h=>sheet(h,[96.05,98.95],{0:[w(2.5,.5,93.05,94.85,{...W,grid:[2,2]}),leaf(5.95,.45,94.27,'limeMadder'),w(9.2,.47,93.1,94.87,{...W,grid:[2,2]}),w(12.45,.52,93.15,94.9,{...W,grid:[2,2]}),low(9.15,.52,91.45,91.85,'doorMaroon'),low(12.45,.6,91.25,91.72,'doorMaroon'),
    w(2.5,.5,96.85,98.03,W),w(5.95,.42,96.18,98.1,{pane:'plain',frame:'white'}),w(9.2,.5,96.85,98.06,W),roll(12.45,.52,96.9,98.14,.75,T)],/** blind */1:[]},
    {wall:'limeButter',band:'white',wide:.2},d=>{ const {f,kit,v}=d;
      for(const [a,b] of [[0,5.4],[6.5,f.l]]) slab(d,'limeSmoke',a,b,90.5,92.1,.04); for(const u of [9.15,12.45]) round(d,'white',u,.6,91.2,91.85,.12,.06,false); for(const u of [2.5,9.2,12.45]) slab(d,'white',u-.85,u+.85,92.78,92.98,.14);
      kit.material='white'; f.block(5.0,7.35,v(94.42),v(94.5),0,.85); slab(d,'white',0,f.l,98.75,98.95,.4); round(d,'white',5.95,.45,91.8,94.32,.14,.06,false);
      kit.material='white'; f.slab(14.1,14.75,v(98.9),v(100.55),-1.2,-.55); kit.material='stoneDark'; f.slab(14.05,14.8,v(100.55),v(100.7),-1.25,-.5);
      // Towards the red house: a gate of wrought iron between two posts, then a low wall with a railing and a sheet behind it.
      post(d,'stoneOld',14.9,15.18,93.6); wrought(d,'iron',15.2,16.26,91.45,93.45,1.9,.12); post(d,'stoneOld',16.28,16.54,93.6); yard(d,'limeSand',16.54,19.96,92.45,'stoneOld'); fence(d,'iron',16.56,19.94,92.55,93.5,'slateDark');
    }),
  // 4563, nº 8. Red with quoins of stone, windows in brick, a frieze of tiles and a gable over the door.
  105090735:h=>{ const c=5.12, A={frame:'white',grid:[2,2] as const,rise:.16};
    return sheet(h,[97.15],{0:[leaf(c,.53,95,'slateDark'),over(c,.46,95.07,95.62,'iron'),...each([2.35,7.9],u=>w(u,.48,93.5,95.74,A)),low(7.9,.38,91.88,92.37)],3:each([2.55,6.1],u=>w(u,.45,93.5,95.5,A))},
      {wall:'limeMadder',band:'ribClay',wide:.17},d=>{ const {f,kit,v,detail}=d;
        for(const [a,b] of [[0,4.3],[5.94,f.l]]) slab(d,'limeCream',a,b,90.5,92.59,.06); quoins(d,'limeCream',92.59,96.27);
        for(const [u,half,y0,y1] of [[2.35,.48,93.5,95.71],[7.9,.48,93.5,95.71],[c,.53,91.73,95.66]]) { const wide=.2; for(const s of [-1,1]) { slab(d,'ribClay',u+s*(half+wide/2)-wide/2,u+s*(half+wide/2)+wide/2,y0,y1,.1); for(const t of u===c ? [91.88,93.32,94.45] : [94.3]) slab(d,'limeCream',u+s*(half+.14)-.17,u+s*(half+.14)+.17,t,t+.2,.14); slab(d,'limeCream',u+s*(half+.16)-.19,u+s*(half+.16)+.19,95.15,95.91,.14); } hood(d,'ribClay',u,half+.05,95.74,.16,.24,.14); if(u!==c) slab(d,'limeCream',u-.78,u+.78,93.25,93.46,.2); }
        // The side over the yard: two windows in brick and one under the gable, quoins at the street.
        { const e={...d,f:d.side(3)}, l=e.f.l; for(const [u,half,y0,y1] of [[2.55,.45,93.5,95.5],[6.1,.45,93.5,95.5],[4.35,.4,97,98.2]]) { if(y0>96) pane(kit,e.f,u,half,v(y0),v(y1),.04); for(const s of [-1,1]) { slab(e,'ribClay',u+s*(half+.1)-.1,u+s*(half+.1)+.1,y0,y1,.08); for(const t of [y0+.55,y1-.35]) slab(e,'limeCream',u+s*(half+.13)-.16,u+s*(half+.13)+.16,t,t+(t>y0+.6 ? .5 : .2),.12); } hood(e,'ribClay',u,half+.04,y1,.14,.2,.12); slab(e,'limeCream',u-half-.28,u+half+.28,y0-.22,y0-.02,.18); }
          kit.material='limeCream'; if(detail<2) for(let y=92.59,i=0;y<96.2;y+=.33,i++) e.f.block(l-(i%2 ? .42 : .66),l,v(y),v(Math.min(96.27,y+.33)),0,.05); else e.f.block(l-.5,l,v(92.59),v(96.27),0,.05); slab(e,'limeCream',0,l,90.5,92.59,.05); }
        for(const [a,b] of [[0,3.75],[6.55,f.l]]) { slab(d,'limeCream',a,b,96.25,97.05,.12); slab(d,'limeTan',a+.5,b-.5,96.5,96.79,.15); slab(d,'limeCream',a,b,97,97.2,.34); } for(const u of [3.42,6.55]) slab(d,'limeCream',u,u+.33,95.91,96.25,.14);
        // The gable with its window.
        pane(kit,f,c,.4,v(97.35),v(98.85),.05); for(const s of [-1,1]) { slab(d,'ribClay',c+s*.53-.11,c+s*.53+.11,97.3,98.9,.1); for(const y of [97.75,98.6]) slab(d,'limeCream',c+s*.53-.16,c+s*.53+.16,y,y+.22,.14); } hood(d,'ribClay',c,.52,98.88,.14,.2,.12); slab(d,'limeCream',c-.8,c+.8,97.02,97.22,.2);
        kit.material='limeCream'; if(detail<2) for(let i=0;i<5;i++) { const t=i%2 ? .3 : .46, y=97.2+i*.3; f.block(3.42,3.42+t,v(y),v(y)+.3,0,.06); f.block(7.03-t,7.03,v(y),v(y)+.3,0,.06); } const n=8; for(let i=0;i<n;i++) for(const s of [-1,1]) { const a=1.95*i/n, b=1.95*(i+1)/n, y=99.72-.62*b; f.block(Math.min(c+s*a,c+s*b),Math.max(c+s*a,c+s*b),v(y)-.16,v(y)+.12,0,.3); }
      }); },
  // 2699, nº 6. A block of the sixties: garages between piers of dark mosaic, two floors set out over the first, balconies of bare concrete.
  1127573498:h=>{ const R=(u:number,half:number,a:number,b:number)=>roll(u,half,a,b,.7,{pane:'plain',frame:'stone',rollerFinish:'limeTan'});
    return sheet(h,[93.99,97.46,100.5,103.3],{0:[leaf(1.35,.95,93.59,'limeTan'),leaf(4.1,1.1,93.59,'limeTan'),w(7.05,1,-99,93.64,{pane:'plain',frame:'white',grid:[3,2]}),leaf(10.9,1.25,93.59,'limeTan'),leaf(14.95,1.28,93.59,'limeTan'),
      R(1.5,.7,95.4,96.81),R(4,.78,95.4,96.81),R(6.95,.95,95.4,96.81),R(10.85,1.15,95.35,96.75),R(14.55,1.15,95.35,96.75),
      ...[97.88,100.9].flatMap(y=>[w(14.4,.95,y,y+2,{pane:'plain',frame:'white',grid:[2,1]})])]},
      {wall:'limeCream',band:'stone',wide:.08},d=>{ const {f,kit,v,detail}=d;
        for(const [a,b] of [[0,.35],[2.35,2.95],[5.25,6],[8.1,9.6],[12.2,13.62],[16.28,f.l]]) slab(d,'slateDark',a,b,90.5,93.84,.03); slab(d,'dark',0,f.l,93.69,93.87,.02);
        slab(d,'limeBlush',1.5,12.3,97.41,103.15,.5); for(const y of [98.9,101.55]) for(const [u,half] of [[2.9,.75],[5.9,.85],[9.9,1.15]]) { kit.material='stone'; f.block(u-half-.08,u+half+.08,v(y)-.08,v(y)+1.28,.5,.56); kit.material='limeTan'; f.block(u-half,u+half,v(y)+.45,v(y)+1.2,.5,.58); kit.material='glass'; f.panel(u-half,u+half,v(y),v(y)+.45,.57); }
        for(const y of [97.46,100.45]) for(const [a,b] of [[12.3,16],[.05,1.5]]) { kit.material='stoneDark'; f.block(a,b,v(y)-.2,v(y),0,1.25); f.block(a,b,v(y)-.2,v(y)+.8,1.12,1.25); f.block(b-.12,b,v(y)-.2,v(y)+.8,0,1.2); f.block(a,a+.12,v(y)-.2,v(y)+.8,0,1.2); kit.material='ironWhite'; f.block(a,b,v(y)+.95,v(y)+1,1.16,1.2); if(detail<2) for(let u=a;u<b;u+=.7) f.block(u,u+.04,v(y)+.8,v(y)+.95,1.16,1.2); }
        slab(d,'white',0,f.l,103.1,103.3,1.3);
      }); },
  // 4437. Salmon, six axes, windows in stone to the height of the floor, two doors in the middle.
  1156067620:h=>{ const us=[1.12,3.77,6.45,9.16,11.63,14.09], A={frame:'white',grid:[2,2] as const};
    return sheet(h,[95.5,99.15],{0:[...each([us[0],us[1],us[4],us[5]],u=>w(u,.5,92.93,94.85,A)),...each([us[2],us[3]],u=>leaf(u,.52,94.85,'timber')),...each(us,u=>w(u,.52,96.17,98,A))]},
      {wall:'limeCoral',band:'stone',wide:.2},d=>{ const {f}=d;
        slab(d,'white',0,f.l,98.62,98.82,.06); slab(d,'limeCoral',0,f.l,98.95,99.15,.25); slab(d,'white',0,.2,91,98.9,.05); slab(d,'white',f.l-.2,f.l,91,98.9,.05);
        for(const [i,u] of us.entries()) { for(const [y,half] of [[96.17,.8],[92.93,.78]]) if(y>95 || i<2 || i>3) { slab(d,'stone',u-half,u+half,y-.2,y,.17); rail(d,u-.5,u+.5,y,.12,'iron',.26); } if(i===2 || i===3) { slab(d,'stone',u-.85,u+.85,95.08,95.24,.24); for(const s of [-1,1]) slab(d,'stone',u+s*.65-.12,u+s*.65+.12,91,95,.12); } }
      }); },
  // 6370. The pavilion of the gate of the villa: an arched door in carved stone under a curved cornice.
  2085293944:h=>{ const c=3.35;
    return sheet(h,[96.55],{0:[leaf(c,.82,94.95,'doorGreen')],1:[]},{wall:'pink',band:'limeSand',wide:.2},d=>{ const {f,kit,v}=d;
      for(const [a,b] of [[0,c-1.1],[c+1.1,f.l]]) slab(d,'stone',a,b,90,93.09,.08); round(d,'limeSand',c,.82,92.07,94.49,.28,.16,false); hood(d,'limeSand',c,1,94.49,.72,.3,.2); crown(d,'limeSand',c,.75,95.48,.5); slab(d,'limeSand',0,f.l,95.86,96.5,.16);
      // The door fills its arch; over it the cornice rises in a wave to a point.
      kit.material='doorGreen'; { const top=arc(c,v(94.93),.8,Math.PI,0,12,.75); band(kit,f,level(top,v(94.92)),top,0,.06,false); }
      const n=d.detail>1 ? 8 : 22, a=.05, b=f.l, m=(a+b)/2; { const top=curve(a,b,n,u=>v(96.5+1.05*(1+Math.cos(Math.PI*Math.abs(u-m)/((b-a)/2)))/2)); kit.material='pink'; band(kit,f,level(top,v(96.1)),top,-.25,.02); kit.material='white'; band(kit,f,raised(top,-.16),raised(top,.1),-.3,.26); kit.material='tile'; band(kit,f,raised(top,.1),raised(top,.18),-.35,.34); }
      kit.material='stoneDark'; f.slab(f.l-.35,f.l,v(96.8),v(97.35),-.35,0);
      const e=d.side(1); kit.material='stone'; e.block(0,e.l,v(90),v(93.09),0,.08); kit.material='white'; e.block(0,e.l,v(95.91),v(96.55),0,.25);
    }); },
};
export const queiros596Seeds=Object.keys(fronts).map(Number);
export const queiros596Roofs=Object.keys(roofs).map(Number);

/** Villas and wings of which the street shows only the colour of the walls. */
const tints:Record<number,string>={1344070357:'pink',1724019299:'limeApricot',386734614:'stoneOld'};
const closed=new Set([0,1,10]);
export const queiros596=(h:House,look:Look):Look=>{
  const front=fronts[h.seed], tint=tints[h.seed];
  if(tint && !h.front) return {...look,wall:tint};
  // 4889: three of its walls stand against other houses, no guessed door or window in them.
  if(h.seed===1542052930 && !h.front) return {...look,holes:(side,i,l)=>side.edge!==undefined && closed.has(side.edge) ? [] : look.holes(side,i,l)};
  // The fronts are measured to the roofs of this survey: without them a later survey has come first.
  if(!front || h.front || !h.outline || !h.lidar?.compound) return look;
  const all=dress(h,look,front(h));
  return {...all,measuredStoreys:true,seam:undefined,parapet:undefined,seenDoors:'pavement',holes:(s,i,l)=>{
    const row=all.holes(s,i,l); return i || s.edge===undefined ? row : row.map(o=>o.pane==='door' || o.y0>=.31 ? o : o.y0<-20 ? {...o,y0:.06} : o.y1>.7 ? {...o,y0:.31} : o); }};
};
