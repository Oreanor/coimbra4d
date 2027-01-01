import type { CompoundRoof, House, P } from './city.ts';
import { Vector3 } from 'three';
import type { Hole, Look } from './houses.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { w } from './flores483.ts';
import { band, curve, level } from './evenBand.ts';
import { niche } from './junqueiroFronts533.ts';
import { plan } from './surveyKit.ts';
import { pane } from './vieira523.ts';
import { arched, balcony, chimney, hood, leaf, rail, slab, type Cap, type Draw } from './queiros596.ts';
import { gate, post, raised, run, sheet, skin } from './trindade609.ts';

// Rua Antero de Quental (south side from nº 1 to the turn) and Rua Augusta, 2026 (ticket 617).
// Roofs off the laser of 2024, fronts off the Street View of June 2026. See dossiers/today/rua-antero-de-quental/round-617.md.
// Heights are over the sea, metres along a wall from its left end as seen from outside, depth into the plot from the line of the map.

type Plan=ReturnType<typeof plan>;
type Tilt=readonly [y:number,along:number,into:number];
/** A corner of the house in metres along the recorded wall and into the plot, and the wall of the record its land comes from. */
type Corner=readonly [along:number,into:number,land:number];
export type Roof={ /** corners of the record */ n:number; /** eave recorded before, so that a later survey is never overwritten */ was?:number;
  /** The wall of the record the measures run along. */ edge?:number;
  eaves:number; ridge:number; /** height of the front */ end?:number; floor?:number; floors?:number; finish?:CompoundRoof['finish']; slopes:readonly Tilt[]; groups?:number[][];
  /** The slopes of the survey are right and stay. */ kept?:true; ring?:readonly Corner[]; caps?:(p:Plan)=>Cap[] };
export const flat=(y:number):CompoundRoof['slopes'][number]=>[0,0,y];
export const deck=(y:number,n:number,more:Partial<Roof>={}):Roof=>({n,eaves:y,ridge:y,floors:1,finish:'gravel',slopes:[[y,0,0]],...more});
/** A steep end of a slope: nothing of it past s metres, for what lies lower there. */
export const before=(y:number,s:number,into=true):Tilt=>into ? [y+40*s,0,-40] : [y+40*s,-40,0], past=(y:number,s:number,into=true):Tilt=>into ? [y-40*s,0,40] : [y-40*s,40,0];
export const attic=(p:Plan,u:number,front:number,back:number,top:number,half=.7):Cap=>({ring:p.dormerBox(u-half,u+half,front,back),plane:flat(top),dormer:true,tiled:true,gable:.4});
export const head=(p:Plan,a:number,b:number,c:number,d:number,y:number):Cap=>({ring:p.box(a,b,c,d),plane:flat(y)});

const roofs:Record<number,Roof>={
  // 2642. The corner house: a ridge along the street, a gable to Rua Augusta. The record takes in the pavement before the gable; the corner is round. A low bay behind.
  1601548258:{n:11,edge:2,eaves:106.45,ridge:110.5,end:106.4,slopes:[[106.2,0,.68],[114.95,0,-.69],before(106.5,12.25),[105.4,0,0]],groups:[[0,1,2],[3]],
    ring:[[1.6,.35,2],[9.5,.35,3],[9.3,12.2,4],[7.2,12.2,5],[7.4,14.6,6],[5.5,16,7],[4,15.7,8],[2.4,14.5,9],[2.4,12.2,10],[-.6,12.2,0],[-.6,2.55,0],[-.52,1.98,1],[1.03,.42,1]],
    caps:p=>[...[2.8,5.5,8.4].map(u=>attic(p,u,1.5,3.8,108.35)),...[2.7,5.5,8.4].map(u=>attic(p,u,11.7,9,108.35))]},
  // 3158, 3206, 3435. One row under one ridge, the fronts two metres and more behind the line of the map; low wings to the yard.
  161780948:{n:4,eaves:106.6,ridge:110.4,end:106.45,slopes:[[104.9,0,.63],[115.9,0,-.63],before(106.3,15.35),[105.2,0,0]],groups:[[0,1,2],[3]],
    ring:[[.05,2.75,0],[9.3,2.75,1],[9.75,15.4,2],[8.1,15.4,2],[8.15,17,2],[3.7,17,2],[3.65,15.4,2],[.2,15.4,3]],caps:p=>[attic(p,3.3,3.2,5.8,108.3),attic(p,8.15,3.2,5.8,108.3),...[3.4,6,8.4].map(u=>attic(p,u,14.6,11.3,108.3))]},
  211859778:{n:8,eaves:106.6,ridge:110.45,end:106.5,slopes:[[105.05,0,.66],[115.8,0,-.66],before(106.2,15),[105.35,0,0]],groups:[[0,1,2],[3]],
    ring:[[.03,2.3,0],[10.55,2.3,1],[10.3,15,2],[7.3,15,3],[7.2,17,4],[3.1,17,5],[3.2,15,6],[.1,15,7]],caps:p=>[attic(p,3.4,3,5.6,108.3),attic(p,8.5,3,5.6,108.3),...[3.3,5.8,8.5].map(u=>attic(p,u,14.1,11.2,108.3))]},
  1155959621:{n:4,eaves:106.6,ridge:110.5,end:106.5,slopes:[[105.35,0,.645],[115.6,0,-.655]],ring:[[.02,1.95,0],[10.22,1.95,1],[10.3,15,2],[.1,15,3]],
    caps:p=>[attic(p,3.1,2.5,4.9,108.2),attic(p,8.2,2.5,4.9,108.2),head(p,3.9,6,10,12.9,109.55),attic(p,1.7,11.5,9,109.4),attic(p,8.2,11.5,9,109.4),chimney(p,.15,.7,11,11.9,110.9)]},
  // 3556, 2562. A lower pair with their own ridge; 2562 runs on to the yard under a flatter slope.
  256840182:{n:4,eaves:106.1,ridge:109,end:106.1,slopes:[[105.1,0,.565],[113.1,0,-.575]],ring:[[.35,1.85,0],[12,1.85,1],[11.7,13,2],[.35,13,3]],caps:p=>[attic(p,6.9,2.2,4.9,107.95,.6)]},
  1568647702:{n:4,eaves:104.1,ridge:108.9,end:106.15,slopes:[[105,0,.555],[113,0,-.565],[110.4,0,-.37]],groups:[[0,1],[0,2]],ring:[[.03,2.1,0],[12.25,2.1,1],[12.4,17,2],[1.7,17,2],[1.6,13,3],[.15,13,3]],
    caps:p=>[3.3,6.4,9.7].map(u=>attic(p,u,2.3,4.9,107.9,.6))},
  // 1832. Flats of four storeys under a ridge along the street, a metre of drive beside them.
  8878935:{n:4,was:108.4,eaves:107.3,ridge:112.2,end:107.35,slopes:[[106.35,0,.58],[117.6,0,-.5]],ring:[[1,1.85,0],[12.7,1.85,1],[12.8,19,2],[1.1,19,3]],caps:p=>[chimney(p,8.6,9.6,9.2,10,113.3)]},
  // 2455. The same height behind a parapet.
  937087765:{n:4,was:105.4,eaves:104.9,ridge:108.05,end:105.45,slopes:[[104.55,0,.42],[111.6,0,-.42]],ring:[[0,2.1,0],[12.7,2.1,1],[12.7,16.3,2],[0,16.3,3]],caps:p=>[chimney(p,.3,1,8,8.9,109.6)]},
  // 757. Four wings round a light well, a flat strip to the yard, the head of the stairs over it.
  937459147:{n:8,was:105.9,eaves:105.75,ridge:109.3,end:105.9,slopes:[[105.15,0,.6],[113.96,0,-.65],[105,.65,0],[119.2,-.65,0],[111.3,-.61,0],[117.3,0,-.615],[97.7,.63,0],[94,0,.8],[105.8,0,0]],groups:[[0,1,2,3],[0,2,4,5],[0,3,5,6],[2,3,5,7],[8]],
    ring:[[.03,1.2,0],[20.4,1.2,1],[20,20.8,2],[15.5,20.7,3],[15.6,18.7,4],[4.2,18.7,5],[4.4,20.1,6],[-.1,20.1,7]],caps:p=>[head(p,9.3,11.2,16.2,18,109.9),{ring:p.box(9.6,12.3,12.2,14.9),plane:flat(101.3),sunken:true}]},
  // 4315, 4547. A pair of one tall floor with a round-headed dormer each.
  1404642704:{n:6,was:99.8,eaves:99.2,ridge:102.6,end:99.35,slopes:[[98.5,0,.63],[106.5,0,-.62],before(99.1,12.1),[96.8,0,0]],groups:[[0,1,2],[3]],ring:[[.02,1.35,0],[8.1,1.35,1],[8.4,13.4,2],[4.7,13.2,3],[4.6,12.1,4],[.1,12.1,5]]},
  410548371:{n:4,was:99.7,eaves:99.2,ridge:102.6,end:99.4,slopes:[[98.35,0,.63],[106.85,0,-.64]],ring:[[-.03,1.7,0],[8,1.7,1],[7.6,12.1,2],[-.3,12.1,3]]},
  // 1489. A long low part and a taller end whose ridge meets the street; a low roof to the yard behind.
  627288511:{n:6,was:99.9,eaves:99.5,ridge:104.15,end:102.65,slopes:[[99.6,0,.66],[107.2,0,-.69],[114,-.7,0],[98.05,.435,0],[110.1,-.43,0],[102.6,0,.5],[106.5,0,-.7],past(102.6,11.95,false),[103,0,-.27],past(99.9,11.4)],groups:[[0,1,2],[3,4,5,6,7],[8,9]],
    caps:p=>[...[5.5,9.1].map(u=>attic(p,u,.6,3.2,101.7,.5)),...[5.7,9.1].map(u=>attic(p,u,10.6,8.2,101.7,.5))]},
  // 1697. Its slopes fit.
  1393362400:{n:6,was:105.91,eaves:105.91,ridge:109,kept:true,slopes:[]},
  // 1258. Flats: a low gable over the whole depth, the record narrower than the house.
  777893126:{n:8,was:110.5,eaves:110.5,ridge:112.5,end:111,floors:4,slopes:[[111.3,.21,0],[113.75,-.225,0]],ring:[[-4.3,2.1,7],[14,2.1,1],[14.2,18,3],[-4.3,18.2,5]],caps:p=>[head(p,4.5,6.5,5,10,113.4),head(p,4.9,6.1,13,15.2,113.1)]},
  // 2770. Flat decks: the front body, a higher one behind, a court between them on the west.
  1266219993:{n:4,was:114.8,eaves:113.8,ridge:116.75,end:113.8,finish:'gravel',slopes:[[113.8,0,0],before(113.8,8.3),[116.75,0,0],past(113.8,8.3)],groups:[[0,1],[2,3]],ring:[[-.3,-.9,0],[8.5,-.9,0],[8.55,17.6,2],[-.5,17.6,2]],caps:p=>[{ring:p.box(-.25,2.7,5,8.2),plane:flat(110.1),sunken:true}]},
  // 3827. Its slopes fit.
  1533821383:{n:10,was:113.38,edge:1,eaves:113.9,ridge:116.4,kept:true,slopes:[]},
  // 730. Two low hipped halves, a notch between them to the street, the head of the lift behind it.
  93434382:{n:4,was:113.5,eaves:113.75,ridge:116.8,end:113.75,floor:104.6,floors:3,slopes:[[113.75,.13,0],[115,-.13,0],[113.7,0,.13],[115.65,0,-.13],before(113.7,10.5,false),[111.95,.13,0],[117.05,-.13,0],past(113.7,13.5,false),[109.1,0,0],[113.7,0,0],before(113.7,10.5)],groups:[[0,1,2,3,4],[5,6,2,3,7],[8],[9,10]],
    ring:[[0,0,0],[10.95,0,0],[10.95,3,0],[13.1,3,0],[13.1,0,0],[25.8,0,1],[26,14.5,2],[-.4,14.5,3]],caps:p=>[head(p,9.05,14.95,3.02,10.45,116.8)]},
  // 2994. A ridge along the street between gables.
  1599385296:{n:4,was:114.3,eaves:113.7,ridge:117.05,end:113.6,slopes:[[113.45,0,.62],[119.85,0,-.455]]},
  // 2652. Its slopes fit; the right half of the front stands back over an arcade.
  1375027547:{n:4,was:114.27,eaves:115.6,ridge:118.5,end:115.6,kept:true,slopes:[],ring:[[0,0,0],[5.3,0,0],[5.3,1.1,0],[11.5,1.1,1],[11.8,14,2],[.6,14.3,3]]},
  // 1129, 408. Hipped wings round their courts.
  1045800406:{n:8,was:105.7,eaves:105.4,ridge:107.1,slopes:[[105.42,.38,0],[108.68,-.38,0],[105.4,0,.38],[108.75,0,-.38],[101.5,.38,0],[112.65,-.38,0],[111.4,0,-.38]],groups:[[0,1,2,6],[4,5,2,6],[0,5,2,3]]},
  398946424:{n:10,was:102.2,eaves:101.9,ridge:103.6,slopes:[[102,0,.4],[105.15,0,-.4],[98.4,.4,0],[108.8,-.4,0],[96.35,0,.4],[110.9,0,-.4],[108.1,.4,0],[98.55,-.4,0],[98.8,0,.4],[101.95,.4,0]],groups:[[0,1,3,9],[2,3,0,5],[4,5,3,6],[6,7,8,5]]},
  // 2340. Flat, the west end lower.
  1058714449:{n:6,was:104.9,eaves:104.6,ridge:105.4,floors:1,finish:'gravel',slopes:[[104.6,0,0],[105.38,0,0],past(104.6,3.1,false)],groups:[[0],[1,2]]},
  // 5527. Its slope fits.
  917791211:{n:6,was:105,eaves:105,ridge:105.1,kept:true,slopes:[]},
  // 6085. Terraces over the yard, no house of three storeys.
  891092987:{n:10,eaves:97.2,ridge:100.6,floors:1,finish:'gravel',slopes:[[97.2,0,0],[100.6,0,0],past(97.2,8.3,false)],groups:[[0],[1,2]]},
  // 7538, 8329, 7541. Sheds.
  408207774:{n:4,eaves:95.6,ridge:96.75,floors:1,slopes:[[95.5,.36,0],[98.2,-.4,0],[97.3,0,-.45],[95.65,0,0]],groups:[[0,1,2],[3]]},
  228347320:{n:4,eaves:92.1,ridge:93,floors:1,slopes:[[91.95,.12,.22]]},
  1074954928:{n:4,was:93.6,eaves:93.1,ridge:94.4,floors:1,slopes:[[93.05,0,.37],[92.9,.45,0],[95.9,-.42,0]]},
  993229592:deck(94.85,4,{was:94.5}),
  // 7219. No house: a court at the level of the street behind a wall of rough stone, beside the gate of the villa nº 52.
  954365688:deck(93.7,4,{finish:'limeSmoke'}),
};

const away=(v:number|number[],by:number)=>typeof v==='number' ? v+by : v.map(x=>x+by);
/** The houses of a street with the roofs of its survey. */
export const roofed=(roofs:Record<number,Roof>)=>(h:House):House=>{
  const o=roofs[h.seed], r=h.outline, c=h.lidar?.compound;
  if(!o || !r || h.front || h.lidar?.parts || r.length!==o.n || h.lidar?.eaves!==o.was || (c && !o.kept)) return h;
  const p=plan(r,o.edge ?? 0), ring=o.ring ? o.ring.map(([u,d])=>p.at(u,d)) : r, by=o.floor ? h.floor-o.floor : 0;
  const land=o.ring ? o.ring.map(([,,k])=>{ const q=h.land?.[k] ?? 0; return away(typeof q==='number' ? q : q[0],by); }) : h.land?.map(q=>away(q as number|number[],by));
  const frame={...(o.floor && {floor:o.floor}),...(o.floors && {floors:o.floors}),...(o.ring && {outline:ring,beside:undefined,open:undefined,eaves:undefined}),land:land as House['land']};
  if(o.kept) { const s=c?.slopes ?? h.lidar?.planes ?? [[0,0,h.lidar!.ridge] as [number,number,number]];
    // The planes start from the first corner of the plan, which stays.
    const x=ring[0][0]-r[0][0], z=ring[0][1]-r[0][1], slopes=s.map(([a,b,y]):typeof s[number]=>[a,b,y+a*x+b*z]); return {...h,...frame,lidar:{...h.lidar!,...(o.end && {openingEaves:o.end}),planes:undefined,compound:{...c,slopes,groups:c?.groups ?? [slopes.map((_,i)=>i)]}}}; }
  const slopes=o.slopes.map(([y,along,into])=>p.pitch(y,into,along,ring[0]));
  return {...h,...frame,lidar:{eaves:o.eaves,ridge:o.ridge,...(o.end && {openingEaves:o.end}),compound:{slopes,groups:o.groups ?? [slopes.map((_,i)=>i)],...(o.caps && {caps:o.caps(p)}),...(o.finish && {finish:o.finish})}}};
};

export const antero617House=roofed(roofs);

const v3=(x:number,y:number,z:number)=>new Vector3(x,y,z);
/** The same wall counted from another point. */
export const from=(d:Draw,s:number):Draw=>{ const f=d.f; return {...d,f:{...f,block:(a,b,...m)=>f.block(a-s,b-s,...m),slab:(a,b,...m)=>f.slab(a-s,b-s,...m),panel:(a,b,...m)=>f.panel(a-s,b-s,...m),point:(u,at)=>f.point(u-s,at)}}; };
export const shift=(all:readonly Hole[],s:number)=>all.map(o=>({...o,u:o.u-s}));
/** What stands on a wall under a line that rises and falls. */
export const veil=({kit,f,v}:Draw,of:string,line:readonly P[],low:number,d0:number,d1:number,thick?:number)=>{ kit.material=of; const p=(u:number,d:number,y:number)=>{ const [x,z]=f.point(u,d); return v3(x,v(y),z); }, ring=([u,y]:P)=>{ const l=thick ? y-thick : low; return [p(u,d0,l),p(u,d1,l),p(u,d1,y),p(u,d0,y)]; }; for(let i=1;i<line.length;i++) kit.loft(ring(line[i-1]),ring(line[i]),[i===1,i===line.length-1]); };
/** White bars before a window of the ground floor. */
export const bars=({kit,f,v,detail}:Draw,of:string,u:number,half:number,y0:number,y1:number)=>{ if(detail>1) return; kit.material=of; for(const y of [y0+.06,y1-.1]) f.block(u-half,u+half,v(y),v(y)+.04,.05,.09); const n=detail ? 5 : Math.round(half*14); for(let i=0;i<=n;i++) { const s=u-half+(2*half-.03)*i/n; f.block(s,s+.03,v(y0),v(y1),.05,.08); } };
/** Dressed stone round an opening: jambs, a head, a sill. */
export const stone=(d:Draw,of:string,u:number,half:number,y0:number,y1:number,wide=.16,sill=true,out=.07)=>{ for(const s of [-1,1]) slab(d,of,u+s*(half+wide/2)-wide/2,u+s*(half+wide/2)+wide/2,y0,y1,out); slab(d,of,u-half-wide,u+half+wide,y1,y1+wide,out); if(sill) slab(d,of,u-half-wide-.1,u+half+wide+.1,y0-.15,y0,out+.1); };
/** The flat label of an arched light: a stone bow over the head and a thin moulding above it. */
const label=(d:Draw,of:string,u:number,half:number,y:number)=>{ hood(d,of,u,half+.06,y,.1,.2,.08); hood(d,of,u,half+.3,y+.24,.16,.12,.2); for(const s of [-1,1]) slab(d,of,u+s*(half+.3)-.1,u+s*(half+.3)+.1,y+.1,y+.3,.13); };
/** A balustrade of stone between a foot and a coping. */
export const baluster=({kit,f,v,detail}:Draw,of:string,a:number,b:number,y0:number,y1:number,d0:number,d1:number)=>{ kit.material=of; f.slab(a,b,v(y0),v(y0)+.1,d0,d1); f.slab(a,b,v(y1)-.12,v(y1),d0-.03,d1+.03); const n=Math.max(1,Math.round((b-a)/(detail>1 ? 1.2 : detail ? .5 : .24))), m=(d0+d1)/2; for(let i=0;i<=n;i++) { const u=a+.06+(b-a-.12)*i/n; f.slab(u-.05,u+.05,v(y0)+.1,v(y1)-.12,m-.05,m+.05); } };
/** A lattice of iron in a door light. */
export const lace=({kit,f,v,detail}:Draw,u:number,half:number,y0:number,y1:number,of='iron')=>{ kit.material='glass'; f.block(u-half,u+half,v(y0),v(y1),0,.02); kit.material=of; f.block(u-half,u+half,v(y0)-.05,v(y0)+.03,0,.05); if(detail>1) return; const n=5; for(let i=1;i<n;i++) { const s=u-half+2*half*i/n; f.block(s-.014,s+.014,v(y0),v(y1),.02,.045); } for(const t of [.33,.66]) { const y=v(y0)+(y1-y0)*t; f.block(u-half,u+half,y-.014,y+.014,.02,.045); } };
/** Panels of a wooden door. */
export const panels=({kit,f,v,detail}:Draw,of:string,u:number,half:number,y0:number,y1:number)=>{ if(detail>1) return; kit.material=of; f.block(u-.03,u+.03,v(y0),v(y1),0,.04); for(const s of [-1,1]) for(const [a,b] of [[.05,.3],[.36,.62],[.68,.95]]) { const c=u+s*half/2, h=y1-y0; f.block(c-half*.32,c+half*.32,v(y0+h*a),v(y0+h*b),0,.03); } };
/** A ball on a pier. */
export const ball=({kit,detail}:Draw,x:number,z:number,y:number,r:number)=>{ const n=detail>1 ? 5 : 10, m=detail>1 ? 3 : 6, ring=(j:number)=>{ const t=Math.PI*j/m, q=Math.max(.01,r*Math.sin(t)); return Array.from({length:n},(_,i)=>v3(x+q*Math.cos(-i*2*Math.PI/n),y-r*Math.cos(t),z+q*Math.sin(-i*2*Math.PI/n))); }; for(let j=0;j<m;j++) kit.loft(ring(j),ring(j+1),[false,false]); };
/** A solid front of a balcony on its slab. */
export const tub=({kit,f,v}:Draw,of:string,a:number,b:number,y:number,high:number,out:number,slabOf='white')=>{ kit.material=slabOf; f.block(a,b,v(y)-.16,v(y)+.02,0,out); kit.material=of; f.block(a-.02,b+.02,v(y)-.02,v(y)+high,out-.06,out+.02); for(const u of [a-.02,b-.04]) f.block(u,u+.06,v(y)-.02,v(y)+high,0,out-.04); };
/** A box of ground behind a street wall, level on top. */
const bank=(d:Draw,of:string,a:number,b:number,low:number,top:number,d0:number,d1:number)=>post(d,of,a,b,low,top,d0,d1);
export const pier=(d:Draw,of:string,u:number,half:number,y0:number,y1:number,at:number,cap='limeOld')=>{ post(d,of,u-half,u+half,y0,y1,at-2*half,at); post(d,cap,u-half-.06,u+half+.06,y1,y1+.1,at-2*half-.06,at+.06); };
export const cornice=({kit,f,v}:Draw,of:string,a:number,b:number,y:number,steps:readonly number[])=>{ kit.material=of; steps.forEach((t,i)=>f.block(a,b,v(y)+i*.12,v(y)+i*.12+.13,0,t)); };
export const gutter=({kit,f,v}:Draw,a:number,b:number,y:number,out=.42)=>{ kit.material='terracottaBrown'; f.block(a,b,v(y),v(y)+.1,out-.1,out); kit.material='tile'; f.slab(a,b,v(y)+.03,v(y)+.14,-.2,out); };

/** A house of the old row: three axes, a door in the middle under a balcony, arched heads with a label. */
const ROW={g0:97.8,g1:100.05,u0:101.85,u1:104.02,belt:100.62,top:106.45};
type RowHouse={ A:readonly [number,number,number]; s?:number; wall:string; low?:string; frame:string; door:string; of?:string; iron?:string; floor:number; ends?:boolean };
const rowDraw=(d0:Draw,o:RowHouse,a:number,b:number)=>{ const d=from(d0,o.s ?? 0), of=o.of ?? 'limeOld', [A,B,C]=o.A, {g0,g1,u0,u1,belt,top}=ROW;
  for(const u of [A,C]) for(const [y0,y1,half] of [[g0,g1,.56],[u0,u1,.52]]) { stone(d,of,u,half,y0,y1,.14); label(d,of,u,half,y1+.08); }
  stone(d,of,B,.54,u0-1,u1,.14,false); label(d,of,B,.54,u1+.08); stone(d,of,B,.62,95.6,100.08,.16,false); lace(d,B,.5,99.32,100.02,o.iron); panels(d,o.door,B,.56,96.3,99.2);
  slab(d,'limeTan',a,B-.8,95,96.85,.06); slab(d,'limeTan',B+.8,b,95,96.85,.06); for(const u of [A,C]) { slab(d,'dark',u-.34,u+.34,96.08,96.36,.07); bars(d,'limeSmoke',u,.34,96.08,96.36); }
  slab(d,of,a,b,belt-.06,belt+.07,.07); slab(d,of,a,b,104.78,104.94,.08); cornice(d,of,a,b,105.5,[.1,.16,.24,.34]); gutter(d,a,b,top-.15);
  if(o.ends) for(const u of [a,b-.16]) slab(d,of,u,u+.16,96.85,105.5,.05);
  balcony(d,B-1.15,B+1.15,100.86,.62,of,o.iron ?? 'iron',.95); };
const rowHoles=(o:RowHouse)=>{ const [A,B,C]=o.A, F={frame:o.frame} as const, {g0,g1,u0,u1}=ROW; return shift([w(A,.56,g0,g1,F),w(C,.56,g0,g1,F),leaf(B,.6,g1+.03,o.door),w(A,.52,u0,u1,F),w(B,.54,100.88,u1,F),w(C,.52,u0,u1,F)],o.s ?? 0); };
const rowFront=(o:RowHouse,more:Record<number,Hole[]>={},draw:(d:Draw)=>void=()=>{})=>(h:House)=>sheet(h,[ROW.belt,ROW.top],{0:rowHoles(o),...more},{wall:o.wall,band:o.of ?? 'limeOld',wide:.01},d=>{ if(o.low) skin(d,o.low,0,d.f.l,96.85,ROW.belt-.06,rowHoles(o).map(q=>({...q,half:q.half+.14,y0:q.y0-.12,y1:q.y1+.14})),.03); rowDraw(d,o,o.s ?? 0,(o.s ?? 0)+d.f.l); draw(d); });

/** The lower pair nº 19–23: tall lights to the floor above with a balcony each, flat heads. */
const pairHoles=(A:readonly number[],frame:string)=>{ const F={frame} as const; return [w(A[0],.56,97.52,99.84,F),w(A[2],.56,97.52,99.84,F),leaf(A[1],.66,99.86,'timberDark'),w(A[0],.5,100.98,103.92,F),w(A[1],.62,100.98,104.2,F),w(A[2],.5,100.98,103.92,F)]; };
const pairDraw=(d:Draw,A:readonly number[],L:number,foot='limeAsh')=>{ const of='limeOld', [a,b,c]=A;
  for(const u of [a,c]) { stone(d,of,u,.56,97.52,99.84,.17); slab(d,of,u-.9,u+.9,100.02,100.14,.17); stone(d,of,u,.5,100.9,103.92,.15,false); slab(d,of,u-.82,u+.82,104.1,104.22,.17); }
  stone(d,of,b,.66,95,99.86,.17,false); slab(d,of,b-1,b+1,100.04,100.16,.18); stone(d,of,b,.62,100.9,104.2,.16,false); slab(d,of,b-.95,b+.95,104.38,104.52,.19); panels(d,'timber',b,.62,96,99.2); lace(d,b,.56,99.3,99.8);
  slab(d,foot,0,b-.84,94.4,96.5,.04); slab(d,foot,b+.84,L,94.4,96.5,.04); for(const u of [a,c]) { slab(d,of,u-.5,u+.5,95.95,96.6,.07); slab(d,'dark',u-.3,u+.3,96.12,96.42,.08); } slab(d,of,0,L,100.56,100.74,.09); cornice(d,of,0,L,105.3,[.08,.14,.22,.34,.44]); gutter(d,0,L,105.95,.55);
  for(const [u,half] of [[a,1.05],[b,1.3],[c,1.08]]) balcony(d,u-half,u+half,100.95,.55,of,'iron',.95); };

const W={frame:'white',grid:[2,1]} as const, S={pane:'plain',frame:'white',rollerDrop:.96,rollerFinish:'white'} as const, H={frame:'white',grid:[2,1],rollerDrop:.45,rollerFinish:'white'} as const, D={frame:'doorGreen',grid:[2,3]} as const, LOG={pane:'loggia',frame:'white',own:true} as const;
/** Sheds and annexes seen from above only: plain walls and one door. */
export const shed=(wall:string,y:number,k=0,door=true)=>(h:House):Front=>{ const r=h.outline!, q=r[(k+1)%r.length], l=Math.hypot(q[0]-r[k][0],q[1]-r[k][1]), rows:Record<number,Hole[]>=Object.fromEntries(r.map((_,i)=>[i,[] as Hole[]])); if(door) rows[k]=[leaf(l/2,.45,Math.min(y-.25,h.floor+2.05),'timber')]; return sheet(h,[y],rows,{wall,band:wall,wide:.01},()=>{},k); };
/** A hedge-high wall of rough stone along a pavement that climbs: its foot and top at both ends. */
const fence=(d:Draw,of:string,a:P,b:P,d1:number,wide=.3)=>{ veil(d,of,[a,b],Math.min(a[1],b[1])-2.2,d1-wide,d1); veil(d,'limeOld',[[a[0],a[1]+.07],[b[0],b[1]+.07]],0,d1-wide-.04,d1+.04,.09); };

const fronts:Record<number,(h:House)=>Front>={
  // 2642, nº 1. White to the street, cream on the gable; the corner is round and has a light on each floor, a small balustrade before the upper one.
  1601548258:h=>{ const o:RowHouse={A:[2.38,5,7.6],s:1.6,wall:'limeFaint',frame:'white',door:'white',iron:'ironWhite',floor:96.33}, F={frame:'white'} as const, G=[2.4,4.95,7.5];
    return sheet(h,[ROW.belt,ROW.top],{0:rowHoles(o),9:[...G.map(u=>w(u,.52,97.8,100.05,F)),w(G[0],.52,100.88,104.02,F),w(G[1],.5,101.85,104.02,F),w(G[2],.52,100.88,104.02,F)],11:[w(1.1,.62,97.8,100.05,F),w(1.1,.62,101.75,104.02,F)],1:[],2:[],3:[],4:[],5:[],6:[],7:[],8:[],10:[],12:[]},{wall:'limeFaint',band:'limeOld',wide:.01},d=>{ rowDraw(d,o,1.6,1.6+d.f.l); const {kit,v}=d;
      const e:Draw={...d,f:d.side(9)}, L=e.f.l; slab(e,'limeTan',0,L,94.4,96.85,.06); slab(e,'limeOld',0,L,100.56,100.69,.07); slab(e,'limeOld',0,L,105,105.14,.08); G.forEach((u,i)=>{ stone(e,'limeOld',u,.52,97.8,100.05,.14); slab(e,'limeOld',u-.8,u+.8,100.26,100.38,.16); stone(e,'limeOld',u,.52,i===1 ? 101.85 : 100.9,104.02,.14,i===1); slab(e,'limeOld',u-.8,u+.8,104.24,104.36,.16); if(i!==1) balcony(e,u-.95,u+.95,100.86,.5,'limeOld','ironWhite',.9); });
      // Under the gable: a tall light with its balcony between two small ones.
      pane(kit,e.f,5.75,.46,v(106.05),v(108),.04,'white'); stone(e,'limeOld',5.75,.46,106,108,.13,false,.08); slab(e,'limeOld',5.05,6.45,108.2,108.32,.16); balcony(e,4.95,6.55,105.95,.5,'limeOld','ironWhite',.85); for(const u of [2.9,7.9]) { pane(kit,e.f,u,.42,v(106.2),v(106.75),.04,'white'); stone(e,'limeOld',u,.42,106.2,106.75,.13,true,.08); }
      const c:Draw={...d,f:d.side(11)}, l=c.f.l; for(const k of [10,11,12]) { const q:Draw={...d,f:d.side(k)}; slab(q,'limeTan',-.02,q.f.l+.02,94.4,96.85,.06); slab(q,'limeOld',-.02,q.f.l+.02,100.56,100.69,.07); slab(q,'limeOld',-.02,q.f.l+.02,104.9,105.06,.08); cornice(q,'limeOld',-.06,q.f.l+.06,105.5,[.1,.16,.24,.34]); gutter(q,-.1,q.f.l+.1,ROW.top-.15); }
      for(const y of [[97.8,100.05],[101.75,104.02]]) { stone(c,'limeOld',l/2,.62,y[0],y[1],.16); label(c,'limeOld',l/2,.62,y[1]+.08); } slab(c,'limeOld',.05,l-.05,101.0,101.14,.42); baluster(c,'limeOld',.1,l-.1,101.14,101.92,.24,.38);
      // The bay to the yard under its balustrade.
      for(const k of [3,4,5,6]) { const q:Draw={...d,f:d.side(k)}; baluster(q,'limeOld',0,q.f.l,105.4,106.2,-.2,-.06); } }); },
  // 3158, nº 7. Light grey, red-brown frames and door.
  161780948:rowFront({A:[2.38,5,7.65],wall:'limeAsh',frame:'doorMaroon',door:'doorMaroon',floor:96.19}),
  // 3206, nº 13. White, dark red frames, a violet-brown door.
  211859778:rowFront({A:[2.9,5.85,8.6],wall:'white',frame:'doorMaroon',door:'oxblood',floor:96.2}),
  // 3435, nº 17. Grey plaster over a ground floor of small grey tiles, white stone; the gate of the yard beside it.
  1155959621:rowFront({A:[2.6,5.37,8.3],wall:'limeDark',low:'limeGrey',frame:'white',door:'timberDark',of:'white',floor:96.34,ends:true},{1:[w(3.2,.4,98.2,99.6,{frame:'white'}),w(6.6,.4,98.2,99.6,{frame:'white'}),w(3.2,.4,102,103.5,{frame:'white'}),w(6.6,.4,102,103.5,{frame:'white'})],2:[w(2.6,.5,98,99.5,W),w(2.6,.5,102,103.5,W),w(7.6,.5,102,103.5,W)]},d=>{ const s1:Draw={...d,f:d.side(1)}; skin(s1,'limeAsh',0,s1.f.l,95,106.5,[3.2,6.6].flatMap(u=>[w(u,.4,98.2,99.6),w(u,.4,102,103.5)]),.02); const l=d.f.l; for(const u of [l+.35,l+2.1,l+3.9]) pier(d,'limeGrey',u,.22,95,98.5,.1); run(d,'iron',[l+.6,0,96.1],[l+1.85,0,96.1],2.2); run(d,'iron',[l+2.35,0,96.1],[l+3.65,0,96.1],2.3); }),
  // 3556, nº 21. White over pink, red-brown frames, a balcony to each light.
  256840182:h=>{ const A=[2.15,5.79,9.25], all=pairHoles(A,'doorMaroon'), side=[[1.9,97.9],[4.6,97.3],[7.6,97.9],[1.9,101.6],[4.6,101.2],[7.6,101.6]].map(([u,y])=>w(u,.5,y,y+1.5,{frame:'doorMaroon'}));
    return sheet(h,[100.65,106.1],{0:all,3:side},{wall:'white',band:'limeOld',wide:.01},d=>{ skin(d,'limeApricot',0,d.f.l,96.5,100.56,all.map(q=>({...q,half:q.half+.17,y0:q.y0-.15,y1:q.y1+.17})),.03); pairDraw(d,A,d.f.l); const e:Draw={...d,f:d.side(3)}; skin(e,'limeApricot',0,e.f.l,94.5,106.2,side,.02); for(const o of side) stone(e,'limeOld',o.u,.5,o.y0,o.y1,.12); }); },
  // 2562, nº 23. Yellow with white stone; on the west the wing to the yard and the gate of the drive.
  1568647702:h=>{ const A=[3,6.75,10], all=pairHoles(A,'timberDark'), F={frame:'timberDark'} as const, G=F; return sheet(h,[100.65,106.15],{0:all,1:[w(1.9,.42,101.6,103.2,F),w(4.2,.42,101.6,103.2,F),w(1.9,.42,97.4,99,F),w(8.6,.42,97.3,98.9,G),w(11.8,.42,97.3,98.9,G),w(8.6,.42,101.2,102.8,G),w(11.8,.42,101.2,102.8,G)]},{wall:'yellow',band:'limeOld',wide:.01},d=>{ pairDraw(d,A,d.f.l,'yellow'); slab(d,'limeOld',0,.22,96.5,105.3,.05); slab(d,'limeOld',d.f.l-.22,d.f.l,96.5,105.3,.05);
      const e:Draw={...d,f:d.side(1)}; for(const [u,y] of [[1.9,101.6],[4.2,101.6],[1.9,97.4],[8.6,97.3],[11.8,97.3],[8.6,101.2],[11.8,101.2]]) stone(e,'limeOld',u,.42,y,y+1.6,.12);
      const l=d.f.l; for(const [u,y] of [[l+.35,98.1],[l+3.35,98.1],[l+4.15,97.7]] as P[]) pier(d,'limeOld',u,.2,94.6,y,.05); run(d,'iron',[l+.6,-.12,95.5],[l+3.1,-.12,95.5],2.35,.13); d.kit.material='iron'; d.f.slab(l+.6,l+3.1,d.v(95.55),d.v(96.9),-.15,-.11); }); },
  // 1832, nº 29. Four storeys: bays of white and beige, green boxes of balconies on the left, barred lights to the pavement.
  8878935:h=>{ const B=[[2.55,.95],[4.97,.75],[7.41,.72],[10.18,.75]] as const, Y=[[95.57,96.7],[98.7,99.8],[101.8,103],[104.95,106.05]] as const, L=[97.45,100.6,103.75], all=shift([...B.flatMap(([u,half],i)=>Y.filter((_,k)=>k<2 || i!==1).map(([a,b],k)=>{ const f=i===0 && k>0, r=i!==1 || k<2 ? k : k; return f ? w(u,half,L[Math.min(2,r-1)]+.05,b,{frame:'white',grid:[2,1],rollerDrop:.5,rollerFinish:'white'}) : w(u,half,a,b,k===0 ? W : (i+k)%3===0 ? W : k%2 ? H : S); })),leaf(11.75,.45,96.95,'dark')],1);
    return sheet(h,[97.3,100.45,103.6,107.35],{0:all,3:[],1:[]},{wall:'white',band:'white',wide:.04},d0=>{ const d=from(d0,1), {kit,f,v}=d, holes=B.slice(1).flatMap(([u,half])=>Y.map(([a,b])=>w(u,half,a,b)));
      for(const [u,half,y0,y1] of [[4.97,.75,96.75,98.65],[7.41,.72,96.75,106.6],[10.18,.75,96.75,106.6],[2.55,.95,96.9,97.2]]) skin(d,'limeSand',u-half,u+half,y0,y1,holes.filter(o=>o.u===u),.02); skin(d,'limeSand',1.6,3.5,98.75,106.6,[w(2.55,.95,97.5,99.8),w(2.55,.95,100.65,103),w(2.55,.95,103.8,106.05)],.02);
      for(const [u,half] of B) bars(d,'ironWhite',u,half,95.57,96.7); for(const y of L) tub(d,'ironGreen',1,4.15,y,1.2,1.05);
      kit.material='ironGreen'; f.block(11.05,12.68,v(96.98),v(97.4),0,.75); slab(d,'limeAsh',11.1,11.28,94.6,96.98,.05); slab(d,'limeAsh',12.22,12.4,94.6,96.98,.05); pane(kit,f,11.75,.4,v(95.2),v(96.85),.02,'white'); slab(d,'limeAsh',1,11.1,94.3,95.35,.03);
      kit.material='white'; f.slab(.7,12.75,v(107),v(107.2),-.3,.95); kit.material='terracottaBrown'; f.slab(.65,12.8,v(107.2),v(107.32),-.3,1); }); },
  // 2455, nº 35–41. White, a parapet before the roof: thin rails, barred lights low over the pavement, the stair behind glass beside the door.
  937087765:h=>{ const C=[3.44,5.87,8.45,10.98], half=[.72,.72,.84,.86], Y=[[96.85,98],[99.9,101.1],[103.05,104.25]] as const, all=[...C.flatMap((u,i)=>Y.map(([a,b],k)=>{ const open=k===1 && (i===1 || i===2) || k===2 && i===2; return w(u,half[i],open ? (k===1 ? 99.02 : 102.17) : a,b,(i+k)%3===1 ? H : S); })),leaf(1.08,.44,96.55,'timber'),w(1.02,.55,96.92,98.5,{frame:'white',grid:[4,4]}),w(.95,.45,101.1,101.75,{frame:'white',grid:[3,1]}),...[3.44,6.4,9.9].map((u,i)=>w(u,i===1 ? 1.25 : i ? 1.5 : .8,94.55,95.6,W))];
    return sheet(h,[96.65,98.85,102,105.45],{0:all,1:[w(3,.4,99.9,101.1,W),w(3,.4,103,104.2,W)],3:[]},{wall:'white',band:'white',wide:.06},d=>{ const {kit,f,v}=d, l=f.l; for(const [u,q] of [[3.44,.8],[6.4,1.25],[9.9,1.5]]) bars(d,'ironWhite',u,q,94.55,95.6); slab(d,'limeCream',1.7,l,93.5,94.4,.04);
      for(const [a,b,y] of [[4.7,9.6,98.98],[6.9,9.7,102.13]]) { kit.material='white'; f.block(a,b,v(y)-.16,v(y),0,.95); rail(d,a,b,y,.9,'ironWhite',.95); kit.material='ironWhite'; for(const u of [a,b-.03]) for(const t of [.45,.9]) f.block(u,u+.03,v(y)+t,v(y)+t+.04,0,.9); }
      slab(d,'white',0,l,104.75,104.9,.1); kit.material='white'; f.slab(0,l,v(105.3),v(105.95),-.2,.02); f.slab(-.03,l+.03,v(105.95),v(106.05),-.25,.07); kit.material='limeAsh'; f.block(.35,1.75,v(96.6),v(96.72),0,.5); }); },
  // 757, nº 45–47. A pair of the thirties: pilasters to a stepped top, eight-sided aprons with tiles under the windows, round iron balconies.
  937459147:h=>{ const A=[2.4,5.5,8.49,12.66,15.65,18.7], F={frame:'timberDark',grid:[4,2]} as const, G={frame:'white',grid:[4,2]} as const, all=[...A.flatMap((u,i)=>[i===2 || i===3 ? leaf(u,.72,97.5,'doorMaroon') : w(u,.8,95.3,97.5,F),i===1 || i===4 ? w(u,.75,98.25,101.1,G) : w(u,.74,99.5,101.1,G),w(u,.72,103.4,104.55,G)])];
    return sheet(h,[97.95,101.9,105.9],{0:all,1:[w(4,.4,95.4,96.9,G),w(8.5,.4,95.4,96.9,G),w(4,.4,99.5,101,G),w(8.5,.4,99.5,101,G),w(4,.4,103.2,104.5,G),w(8.5,.4,103.2,104.5,G)],7:[w(6,.45,99.5,101,G),w(10.5,.45,99.5,101,G),w(6,.45,103.2,104.5,G),w(10.5,.45,103.2,104.5,G),w(10.5,.45,95.4,96.9,G)]},{wall:'limeButter',band:'limeOld',wide:.01},d=>{ const {kit,f,v,detail}=d, l=f.l;
      // Side walls of bare ochre plaster.
      for(const k of [1,7]) { const e:Draw={...d,f:d.side(k)}; slab(e,'stoneBuff',k===1 ? 0 : e.f.l-6,k===1 ? 3.2 : e.f.l,90,95.2,.02); }
      const P7=[.55,3.95,7,10.58,14.15,17.2,20.0]; for(const [i,u] of P7.entries()) { const q=i===3 ? .5 : .34; slab(d,i%3 ? 'limeOld' : 'limeAsh',u-q,u+q,94.55,106.3,.16); slab(d,'limeOld',u-q-.06,u+q+.06,106.3,106.48,.24); slab(d,'limeTan',u-q-.03,u+q+.03,93,94.55,.19); kit.material='limeOld'; f.slab(u-q,u+q,v(105.8),v(106.48),-.25,.16); }
      for(const u of A) { const door=u===8.49 || u===12.66; if(!door) { slab(d,'limeTan',u-1.1,u+1.1,93,94.55,.08); slab(d,'dark',u-.45,u+.45,93.75,94.2,.1); bars({...d,f:{...f,block:(a,b,y0,y1,p,q)=>f.block(a,b,y0,y1,p+.06,q+.06)}},'limeSmoke',u,.45,93.75,94.2); stone(d,'limeOld',u,.8,95.3,97.5,.12); } else { stone(d,'limeOld',u,.72,93,97.5,.14,false); lace(d,u,.68,96.5,97.45); panels(d,'terracottaBrown',u,.68,93.6,96.4); }
        for(const [y0,y1,on] of [[97.75,99.3,u!==5.5 && u!==15.65],[101.2,102.95,true]] as const) { if(!on) continue; const o=.5, F3=[[u-.92,0,u-.5,o],[u-.5,o,u+.5,o],[u+.5,o,u+.92,0]]; for(const [a,s,b,t] of F3) { const e=wallOf(kit,[f.point(a,s),f.point(b,t),f.point(u,-2)],0); kit.material='limeOld'; e.slab(0,e.l,v(y0+.22),v(y1-.12),-.12,0); e.slab(-.04,e.l+.04,v(y1-.12),v(y1),-.16,.06); e.slab(-.02,e.l+.02,v(y0),v(y0)+.22,-.3,-.08); } kit.material='limeOld'; f.block(u-.85,u+.85,v(y1)-.1,v(y1)-.02,0,o-.02);
          // A panel of blue and yellow tiles in the middle face.
          const m=(y0+y1)/2+.05; kit.material='azulejoWhite'; f.block(u-.26,u+.26,v(m)-.45,v(m)+.45,o,o+.02); if(detail<2) { kit.material='azulejoBlue'; for(const [p,q,r] of [[-.2,-.07,.2],[.07,.2,.2],[-.07,.07,.36]]) f.block(u+p,u+q,v(m)-r,v(m)+r,o+.02,o+.03); kit.material='panelGold'; f.block(u-.05,u+.05,v(m)-.2,v(m)+.2,o+.03,o+.04); } }
        slab(d,'limeOld',u-.85,u+.85,103.25,103.4,.12); slab(d,'limeOld',u-.9,u+.9,104.75,104.9,.1); }
      // Two round balconies.
      for(const u of [5.5,15.65]) { const R=1.35, n=detail>1 ? 5 : 11, at=(i:number,r:number,y:number)=>{ const t=Math.PI*i/n, [x,z]=f.point(u-r*Math.cos(t),.1+r*.72*Math.sin(t)); return v3(x,v(y),z); }, ring=(r:number,y:number)=>Array.from({length:n+1},(_,i)=>at(i,r,y)); kit.material='limeOld'; kit.loft(ring(R,97.95),ring(R,98.15),[true,true]); kit.loft(ring(R*.6,97.6),ring(R*.92,97.95),[true,true]); kit.material='iron'; const up=v3(0,1,0); for(const y of [98.3,98.72,99.15]) { const q=ring(R-.06,y); for(let i=1;i<=n;i++) kit.beam(q[i-1],q[i],.04,.04,up,[true,true]); } for(let i=0;i<=n;i++) { const p=at(i,R-.06,98.15); kit.box(p.x,p.z,p.y,p.y+1,.015,.015,[false,true]); } }
      slab(d,'limeOld',0,l,97.6,97.75,.1); slab(d,'limeOld',0,l,101.95,102.05,.06); slab(d,'limeOld',0,l,105.35,105.5,.12); kit.material='limeButter'; f.slab(0,l,v(105.6),v(106),-.25,.02); f.slab(0,l,v(106),v(106.1),-.3,.08);
      // The raised middle of each house with a panel of tiles.
      for(const [a,b] of [[3.95,7],[14.15,17.2]]) { kit.material='limeOld'; f.slab(a-.4,b+.4,v(106),v(107.05),-.3,.1); f.slab(a-.55,b+.55,v(107.05),v(107.25),-.36,.24); const m=(a+b)/2; kit.material='azulejoWhite'; f.block(m-.7,m+.7,v(106.2),v(106.85),.1,.12); kit.material='azulejoBlue'; if(detail<2) for(const t of [-.45,0,.45]) f.block(m+t-.13,m+t+.13,v(106.32),v(106.74),.12,.13); } }); },
  // 4315, nº 55. White, green door and frames, panels of grey-green under the eave.
  1404642704:h=>cottage(h,[1.76,4.25,6.76],{wall:'white',frame:'doorGreen',door:'doorGreen',panel:'limeSmoke',u:4.31}),
  // 4547, nº 57. The left half pink, the right white, a white door.
  410548371:h=>cottage(h,[1.41,3.73,6.18],{wall:'white',skin:'limeBlush',frame:'white',door:'white',panel:'limeGrey',u:4.2}),
  // 1489, nº 56. Ochre with carved stone: a long low part, a tall end with a pair of round-headed lights under a balcony of pierced stone.
  627288511:h=>{ const T='limeOld', F={frame:'doorGreen',grid:[2,4]} as const, all=[w(3.5,.6,95.7,97.72,F),w(7.06,.62,95.05,97.72,F),w(10.8,.5,95.55,97.6,F),w(14.7,.36,95.55,97.1,F),w(15.65,.36,95.55,97.1,F),w(15.1,.5,98.9,101.2,F)];
    return sheet(h,[98.35,102.65],{0:all,1:[w(4,.45,95.6,97.2,F),w(8,.45,95.6,97.2,F),w(4,.45,99.3,100.9,F)],3:[],5:[w(4,.45,95.6,97.3,F),w(8,.45,95.6,97.3,F)]},{wall:'slabHoney',band:T,wide:.01},d=>{ const {kit,f,v,detail}=d;
      for(const [a,b] of [[0,2.5],[4.72,f.l]]) slab(d,'limeAsh',a,b,91,93.5,.08); gate(d,'limeGrey',2.55,4.67,92.3,94.5,.02); stone(d,T,3.61,1.06,92,94.5,.14,false);
      for(const [u,half,y0,y1] of [[3.5,.6,95.7,97.72],[7.06,.62,95.05,97.72],[10.8,.5,95.55,97.6]]) { stone(d,T,u,half,y0,y1,.2,u!==7.06,.1); if(detail<2) for(const s of [-1,1]) for(let i=0;i<9;i++) slab(d,'stoneAncaOld',u+s*(half+.1)-.05,u+s*(half+.1)+.05,y0+.05+i*(y1-y0)/9,y0+.16+i*(y1-y0)/9,.13); }
      // Their heads: round shoulders that rise to a point, over the door to the balcony a high one with two small arches.
      for(const [u,half,y,high] of [[3.5,.8,97.9,.24],[7.06,.84,97.72,.82],[10.8,.7,97.78,.24]]) { const top=curve(u-half,u+half,detail>1 ? 6 : 24,p=>{ const q=Math.abs(p-u)/half; return y+high*(1-q**4)**.25+.14*Math.exp(-Math.abs(p-u)*9); }); band(kit,f,level(top,y),top,0,.13); }
      if(detail<2) { for(const s of [-1,1]) hood(d,'stoneAncaOld',7.06+s*.36,.25,97.9,.34,.06,.18); slab(d,'stoneAncaOld',6.98,7.14,97.66,97.92,.19); for(const [u,half] of [[3.5,.6],[10.8,.5]]) for(const s of [-1,1]) slab(d,T,u+s*(half+.1)-.13,u+s*(half+.1)+.13,97.12,97.24,.16); }
      // The balcony of the low part: pierced stone between posts, rings and crosses by turns.
      kit.material=T; f.block(5.4,8.6,v(94.85),v(95),0,.62); for(const u of [5.8,7.9]) f.block(u,u+.25,v(94.5),v(94.85),0,.45); f.block(5.42,8.58,v(95),v(95.12),.46,.6); f.block(5.38,8.62,v(95.74),v(95.88),.43,.63); if(detail<2) { const C=(u:number,y:number)=>{ const [x,z]=f.point(u,.53); return v3(x,v(y),z); }, [x1,z1]=f.point(0,1), [x0,z0]=f.point(0,0), O=v3(x1-x0,0,z1-z0); for(const u of [6.36,7.64]) { const n=detail ? 8 : 16, g=(q:number)=>Array.from({length:n+1},(_,i)=>{ const t=2*Math.PI*i/n; return [u+q*Math.cos(t),95.43+q*Math.sin(t)] as const; }); band(kit,f,g(.2),g(.3),.48,.58,false); } for(const [a,b] of [[5.45,6.06],[6.66,7.34],[7.94,8.55]]) { kit.beam(C(a,95.12),C(b,95.74),.07,.08,O); kit.beam(C(a,95.74),C(b,95.12),.07,.08,O); } } for(const u of [5.45,8.43]) { kit.material=T; f.block(u,u+.12,v(95),v(95.85),0,.5); }
      for(const u of [7.1,10.7,15.17]) { stone(d,T,u,.47,93.9,94.5,.16); slab(d,'dark',u-.47,u+.47,93.9,94.5,.02); bars(d,'iron',u,.47,93.9,94.5); }
      // Twin lights: arches on a slender column, one frame round both.
      for(const u of [14.7,15.65]) { arched(d,'doorGreen',u-.37,u+.37,97.1,.36,0,.03); arched(d,'glass',u-.29,u+.29,97.1,.29,0,.05); hood(d,T,u,.38,97.1,.38,.13,.12); } for(const u of [14.2,15.17,16.15]) { slab(d,T,u-.1,u+.1,95.5,97.1,.11); slab(d,T,u-.15,u+.15,97,97.14,.15); } slab(d,T,13.95,16.4,95.2,95.5,.2); slab(d,T,13.9,14.1,95.5,97.9,.08); slab(d,T,16.25,16.45,95.5,97.9,.08); slab(d,T,13.9,16.45,97.75,97.9,.1);
      stone(d,T,15.1,.5,98.9,101.2,.2,false,.1); slab(d,T,14.3,15.9,101.4,101.54,.17); kit.material=T; f.block(13.9,16.3,v(98.68),v(98.9),0,.72); for(const u of [14.2,15.75]) f.block(u,u+.25,v(98.3),v(98.68),0,.5); f.block(13.95,16.25,v(99.68),v(99.82),.54,.72); f.block(13.95,16.25,v(98.9),v(99),.56,.7); for(const u of [13.95,15.05,16.11]) f.block(u,u+.14,v(99),v(99.7),.56,.7);
      // Pierced stone: crosses between the posts.
      const N=(()=>{ const [x,z]=f.point(0,1), [a,b]=f.point(0,0); return v3(x-a,0,z-b); })(), P=(u:number,y:number)=>{ const [x,z]=f.point(u,.63); return v3(x,v(y),z); }; if(detail<2) for(const [a,b] of [[14.09,15.05],[15.19,16.11]]) for(let i=0;i<2;i++) { const s=a+(b-a)*i/2, t=s+(b-a)/2; kit.beam(P(s,99),P(t,99.68),.07,.08,N); kit.beam(P(s,99.68),P(t,99),.07,.08,N); } for(const u of [13.95,16.13]) { kit.material=T; f.block(u,u+.12,v(98.9),v(99.82),0,.6); }
      for(const [a,b] of [[11.95,12.5],[17,f.l]]) slab(d,T,a,b,93.5,102.3,.07); slab(d,T,12.5,17,98.05,98.2,.07); cornice(d,T,0,11.95,99.1,[.1,.2]); kit.material='tile'; f.slab(-.3,11.95,v(99.34),v(99.5),-.1,.45); cornice(d,T,11.95,f.l,102.25,[.12,.22]); f.slab(11.5,f.l+.3,v(102.5),v(102.66),-.1,.5); }); },
  // 1697. A cream villa of the forties behind a low wall: a lattice over the stair, curved balconies round its left corner.
  1393362400:h=>{ const B={frame:'white',grid:[2,1],rollerDrop:.45,rollerFinish:'white'} as const, all=[w(10.5,.77,97.76,98.8,S),w(14,.78,97.76,98.8,S),w(1.67,.6,97.3,98.85,S),leaf(3.78,.44,98.86,'timber'),w(10.5,.77,100.34,101.56,B),w(14,.78,100.34,101.56,B),w(10.5,.76,103.13,104.22,B),w(14,.76,103.13,104.22,B),w(2.7,2.1,99.72,101.9,LOG),w(2.7,2.1,102.8,105,LOG)];
    return sheet(h,[99.05,102.35,105.91],{0:all,1:[w(3.5,.6,100.34,101.56,B),w(3.5,.6,103.1,104.2,B),w(8.5,.6,100.34,101.56,B),w(8.5,.6,103.1,104.2,B)],5:[w(4,.6,100.34,101.9,B),w(4,.6,103.1,104.6,B)]},{wall:'limeButter',band:'limeOld',wide:.01},d=>{ const {kit,f,v,detail}=d, l=f.l;
      for(const o of all.filter(q=>q.u>9)) stone(d,'stoneBuff',o.u,o.half,o.y0,o.y1,.13); slab(d,'limeTan',5.2,l,95,97.2,.07); skin(d,'limeCream',5.2,l,97.2,98.9,all.filter(q=>q.y1<99).map(q=>({...q,half:q.half+.13,y0:q.y0-.13,y1:q.y1+.13})),.03); slab(d,'stoneBuff',0,l,98.9,99.06,.09); slab(d,'stoneBuff',-.02,l+.02,105.25,105.5,.12); kit.material='white'; f.slab(-.5,l+.5,v(105.62),v(105.76),-.3,.6);
      // The lattice: nine rows of small openings in a tall frame.
      slab(d,'dark',6.25,7.5,99.8,104.3,.02); kit.material='limeCream'; for(let i=0;i<=4;i++) f.block(6.2+i*.3,6.3+i*.3,v(99.75),v(104.35),0,.14); const n=detail>1 ? 5 : 15; for(let i=0;i<=n;i++) { const y=v(99.75)+4.5*i/n; f.block(6.2,7.5,y,y+.1,0,.14); }
      // Two curved balconies on a round post.
      const bend=(r:number):P[]=>{ const q:P[]=[[5.1,0],[5.1,1.25*r],[.9,1.25*r]], m=detail>1 ? 3 : 7; for(let i=1;i<=m;i++) { const t=i/m*Math.PI/2; q.push([.9-2.1*r*Math.sin(t),1.25*r*Math.cos(t)]); } return q; }, line=(r:number,y:number)=>bend(r).map(([u,t])=>{ const [x,z]=f.point(u,t); return v3(x,v(y),z); });
      for(const y of [99.05,102.4]) { kit.material='limeCream'; kit.loft(line(1,y),line(1,y+.5),[true,true]); kit.material='iron'; const up=v3(0,1,0); for(const t of [.85,1.35]) { const q=line(.96,y+t); for(let i=2;i<q.length;i++) kit.beam(q[i-1],q[i],.035,.035,up,[true,true]); } for(const q of line(.96,y+.5)) kit.box(q.x,q.z,q.y,q.y+.87,.02,.02,[false,true]); }
      for(const [u,t] of [[.2,1],[4.7,1]] as P[]) { const [x,z]=f.point(u,t); kit.material='limeCream'; const n=10, ring=(y:number)=>Array.from({length:n},(_,i)=>v3(x+.16*Math.cos(-i*2*Math.PI/n),v(y),z+.16*Math.sin(-i*2*Math.PI/n))); kit.loft(ring(96),ring(105.6),[false,false]); }
      fence(d,'stoneBuff',[-4.5,97.25],[19.5,97.15],3.6); run(d,'iron',[-4.4,3.45,97.35],[19.4,3.45,97.25],.45,.5); }); },
  // 1258, nº 3. Flats behind a high wall with piers: two wide bays of balconies between grey pilasters with balls on them, the stair in the middle, garages to the street.
  777893126:h=>{ const L=[100.85,103.85,106.8,111], R={frame:'white',grid:[2,1],rollerDrop:.5,rollerFinish:'white'} as const, s=-4.3, k=[0,1,2].map(i=>100.9+i*2.97), all=shift([...[-2.85,11.3].flatMap(u=>k.map(y=>w(u,.66,y+.85,y+2.5,R))),...[.6,7.4].flatMap(u=>k.map(y=>w(u,1.45,y+.05,y+2.3,LOG))),...k.slice(0,3).map(y=>w(4.02,.43,y+.95,y+2.35,{frame:'doorGreen',grid:[2,3]}))],s);
    return sheet(h,L,{0:all,1:[3,8.5,13].flatMap(u=>k.map(y=>w(u,.6,y+.85,y+2.4,R))),2:[3,7,11,15].flatMap(u=>k.map(y=>w(u,.65,y+.85,y+2.4,R))),3:[3,8.5,13].flatMap(u=>k.map(y=>w(u,.6,y+.85,y+2.4,R)))},{wall:'limeFaint',band:'white',wide:.1},d0=>{ const d=from(d0,s), {kit,f,v,detail}=d;
      for(const [i,u] of [-4.05,-1.35,2.4,5.65,8.9,13.75].entries()) { const top=i===2 || i===3 ? 112.9 : 112.1; post(d,'limeAsh',u-.3,u+.3,97.5,top,-.2,.75); post(d,'white',u-.4,u+.4,top,top+.16,-.3,.85); const [x,z]=f.point(u,.3); kit.material='limeAsh'; kit.box(x,z,v(top)+.16,v(top)+.4,.14,.14,[false,true]); ball(d,x,z,v(top)+.68,.3); }
      for(const [a,b,y] of [[-3.75,-1.65,111.5],[-1.05,2.1,111.9],[5.95,8.6,111.9],[9.2,13.45,111.5]]) { post(d,'white',a,b,109.9,y,-.15,.2); post(d,'white',a,b,y,y+.12,-.2,.3); } post(d,'white',2.7,5.35,109.9,112.9,-.15,.35); kit.material='white'; f.slab(2.6,5.45,v(112.9),v(113.05),-.2,.5); arched(d,'white',2.9,5.15,113.05,.75,-.1,.35); slab(d,'limeBlush',2.75,5.3,100.9,109.9,.2);
      for(const u of [4.02]) for(const y of k) { pane(kit,f,u,.43,v(y+.95),v(y+2.3),.22,'doorGreen'); arched(d,'glass',u-.43,u+.43,y+2.3,.3,0,.23); }
      for(const [a,b] of [[-1.02,2.08],[5.98,8.58]]) for(const y of k.slice(1)) { kit.material='white'; f.block(a,b,v(y)-.3,v(y)+.05,0,.95); rail(d,a,b,y+.05,.88,'ironWhite',.95); if(detail<2) { kit.material='ironWhite'; f.block(a,b,v(y)+.5,v(y)+.53,.86,.9); } }
      // The wall of the street and its ground, the east end higher, with garages in it.
      const t=(a:number,b:number,y:number)=>{ bank(d,'limeAsh',a,b,95.5,y,.02,2.1); post(d,'white',a,b,y,y+.95,1.9,2.14); post(d,'limeAsh',a,b,y+.95,y+1.05,1.84,2.2); }; t(-6.4,3.1,100.7); t(3.1,18.7,102.6); rail(d,-6.3,3,101.75,2.02,'limeSmoke',.3);
      for(const u of [-6.4,-1.7,3.1,9]) pier(d,'limeAsh',u,.24,95.5,u>3 ? 103.8 : 102,2.32,'limeOld'); for(const [a,b] of [[-6,-2.05],[-1.35,2.75],[9.5,18.2]]) { kit.material='limeGrey'; f.slab(a,b,v(a>9 ? 98.6 : 97.9),v(a>9 ? 101.9 : 100.3),2.1,2.15); } gate(d,'limeSmoke',4.1,5,97.5,99.65,2.14); gate(d,'white',5.5,8.5,97.6,100,2.14); rail(d,3.4,18.6,103.65,2.02,'limeSmoke',.3); }); },
  // 2770, nº 5. A new white house of bands and glass over a long blank wall with a garage door.
  1266219993:h=>{ const s=-.3, big={frame:'white',grid:[4,1],own:true} as const, SH={pane:'plain',frame:'limeGrey',rollerDrop:.97,rollerFinish:'limeSmoke',own:true} as const, all=shift([w(2.3,1.7,104.3,105.45,SH),w(6.1,1.9,104.3,105.45,big),w(2.4,1.75,106.3,108.5,SH),w(2.4,1.75,109.68,112.05,SH),w(6.2,1.95,109.68,112.05,SH)],s);
    return sheet(h,[105.95,109.1,113.8],{0:all,1:[],2:[w(2.4,1.2,107,109,big),w(6,1.2,107,109,big)],3:[w(5,.5,107,108.4,big)]},{wall:'white',band:'white',wide:.01},d0=>{ const d=from(d0,s), {kit,f,v}=d; const leafOn=({kit,f,v}:Draw,a:number,b:number,y0:number,y1:number)=>{ kit.material='limeAsh'; f.slab(a-.03,b+.03,v(y0),v(y1)+.03,3.48,3.51); kit.material='white'; f.slab(a,b,v(y0),v(y1),3.5,3.54); }, slabs=(y0:number,y1:number,out:number)=>{ kit.material='white'; f.block(-.3,8.5,v(y0),v(y1),0,out); }; slabs(105.63,106.25,.9); slabs(108.55,109.62,.9); slabs(112.08,113.8,.9); kit.material='white'; f.slab(-.3,8.5,v(113.8),v(114.9),-.3,.9); for(const [a,b] of [[-.3,.05],[8.2,8.5]]) f.block(a,b,v(109.62),v(112.08),0,.9); f.block(-.3,.05,v(106.25),v(108.55),0,.9);
      // The glass box of the living room, rails of glass before the rest.
      kit.material='blueSteel'; f.block(4.28,8.45,v(106.25),v(108.55),.1,.86); kit.material='ironWhite'; for(const u of [4.28,5.65,7.05,8.4]) f.block(u,u+.05,v(106.25),v(108.55),.86,.9); kit.material='glassFrost'; f.slab(.1,4.25,v(106.3),v(107.25),.82,.85); f.slab(.1,8.15,v(109.66),v(110.6),.82,.85);
      // The street wall, the ground behind it, two dark boxes of planting on top.
      bank(d,'white',-4,11.6,97,103.25,0,3.5); leafOn(d,.42,3.23,98.6,102.07); slab({...d,f:{...f,block:(a,b,y0,y1,_,o)=>f.block(a,b,y0,y1,3.5,3.5+o)}},'limeAsh',.16,3.3,102.07,102.15,.05); leafOn(d,7.44,8.76,99,102.02); for(const [a,b] of [[-3.4,-.06],[8.69,11.5]]) post(d,'slateDark',a,b,103.25,104.1,2.6,3.4); }); },
  // 3827, nº 7. A small white villa: the right half forward under a stepped top, the door back beside it behind a round balcony on a column with a half dome.
  1533821383:h=>{ const B={frame:'white',grid:[2,1],rollerDrop:.35,rollerFinish:'white'} as const, R=[[2.6,.64,107.43,108.81],[2.6,.66,110.72,112.03]] as const, Q=[[1.65,.56,107.55,109.05],[1.45,.58,111,112.4]] as const;
    return sheet(h,[110.1,113.38],{0:R.map(([u,q,a,b])=>w(u,q,a,b,B)),8:[...Q.map(([u,q,a,b])=>w(u,q,a,b,B)),raised(leaf(4.1,.48,109.2,'white'),106.5),w(3.8,.5,110.75,112.7,B)],1:[2.5,5.5,8.5].flatMap(u=>[w(u,.5,107.5,108.9,B),w(u,.5,110.9,112.2,B)]),6:[w(.63,.4,110.9,112.2,B)],7:[]},{wall:'limeFaint',band:'white',wide:.01},d=>{ const {kit,f,v,detail}=d, l=f.l, g=d.side(8), e:Draw={...d,f:g};
      for(const [u,q,a,b] of R) { stone(d,'white',u,q,a,b,.13); slab(d,'white',u-1.1,u+1.1,a-.42,a-.28,.22); for(const t of [-.7,.5]) slab(d,'white',u+t,u+t+.2,a-.6,a-.42,.16); slab(d,'white',u-.95,u+.95,b+.16,b+.28,.14); } for(const [u,q,a,b] of Q) stone(e,'white',u,q,a,b,.14);
      for(const u of [.1,l-.62]) { slab(d,'white',u,u+.2,106.45,113.5,.07); slab(d,'white',u+.3,u+.5,106.45,113.5,.07); } for(const k of [0,8,9,1,6,7]) { const q:Draw={...d,f:d.side(k)}, m=q.f.l; slab(q,'limeSmoke',0,m,101,106.45,.05); slab(q,'white',0,m,113.1,113.22,.09); cornice(q,'white',-.05,m+.05,113.55,[.12,.24,.36]); }
      stone(e,'white',4.1,.48,106.5,109.2,.12,false); lace(e,4.1,.42,108.6,109.1,'ironWhite');
      kit.material='white'; f.slab(-.1,l+.1,v(113.9),v(114.3),-.3,.12); f.slab(-.2,l+.2,v(114.3),v(114.42),-.35,.3); f.slab(.9,l-.9,v(114.42),v(114.66),-.3,.1); f.slab(1.3,l-1.3,v(114.66),v(114.85),-.3,.1);
      // The balcony: a round slab on a column, a parapet of bars, a half dome.
      const n=detail>1 ? 5 : 12, c=3.68, arc=(r:number,y:number,k=1)=>Array.from({length:n+1},(_,i)=>{ const t=Math.PI*i/n, [x,z]=g.point(c-r*Math.cos(t),.05+k*r*Math.sin(t)); return v3(x,v(y),z); }), up=v3(0,1,0); kit.material='white'; kit.loft(arc(.6,110.3),arc(1.1,110.75),[true,true]); kit.loft(arc(1.12,110.75),arc(1.12,111),[true,true]); kit.loft(arc(1.1,113.35),arc(1.1,113.7),[true,true]); kit.material='ironWhite'; for(const y of [111.35,111.8]) { const q=arc(1.04,y); for(let i=1;i<=n;i++) kit.beam(q[i-1],q[i],.05,.05,up,[true,true]); } for(const p of arc(1.04,111)) kit.box(p.x,p.z,p.y,p.y+.85,.02,.02,[false,true]);
      kit.material='limeDove'; const rise=[[1.02,113.7],[.94,114.15],[.72,114.5],[.4,114.72],[.05,114.8]]; for(let i=1;i<rise.length;i++) kit.loft(arc(rise[i-1][0],rise[i-1][1]),arc(rise[i][0],rise[i][1]),[i===1,i===rise.length-1]); { const [x,z]=g.point(2.95,.72), q=g.point(2.95,.72); kit.material='white'; kit.box(x,z,v(106.4),v(110.55),.12,.12,[false,false]); kit.box(q[0],q[1],v(111),v(113.35),.09,.09,[false,false]); }
      // The garden over the street: a terrace, a stair along it behind a parapet that comes down to the gate.
      bank(d,'limeFaint',-5,9.4,98,104.45,.1,2.6); bank(d,'limeFaint',-5,-.05,98,106.4,-1.9,.1); for(let i=0;i<8;i++) post(d,'limeAsh',-4.9+i*.3,-4.6+i*.3,104.4,104.7+i*.24,.1,1.1); for(const u of [-4.4,-1.4,1.8,4.9,8]) { post(d,'limeFaint',u-.4,u+.4,104.45,105.15,2.2,2.6); post(d,'limeOld',u-.45,u+.45,105.15,105.23,2.15,2.65); } for(const [a,b] of [[-4,-1.8],[-1,1.4],[2.2,4.5],[5.3,7.6]]) run(d,'ironWhite',[a,2.45,104.5],[b,2.45,104.5],.6,.16);
      const S0:P[]=[[-5,104.5],[-2.6,104.5],[0,102.75],[1.5,102.75],[2.7,101.95],[4.2,101.95]], lower=S0.map(([u,y]):P=>[u,y-.95]); veil(d,'limeFaint',lower,98,2.6,3.65); veil(d,'limeAsh',S0,98,3.65,3.88); for(const q of [S0,lower]) veil(d,'limeOld',q.map(([u,y]):P=>[u,y+.05]),0,3.6,3.95,.12); for(const u of [4.35,6.15]) pier(d,'limeAsh',u,.18,99,103,3.9); run(d,'ironWhite',[4.6,3.7,100.95],[5.9,3.7,101],1.9); bank(d,'limeFaint',6.3,9.4,99,104.45,2.6,3.9); }); },
  // 730, nº 9–13. Flats of yellow brick over a long wall of pale stone: white boxes of balconies, each under a thin canopy, a dark red notch with the stair; a glazed way in through the wall.
  93434382:h=>{ const all=[1.5,5.68,9.05,15.3,18.66,22.2], lights=(us:readonly number[],s:number)=>shift(us.flatMap(u=>[w(u,.95,105.2,107.35,W),w(u,1,108.15,110.1,H),w(u,1,110.65,112.75,H)]),s), sd=[3,7.5,12].flatMap(u=>[w(u,.6,106,107.2,W),w(u,.6,108.9,110.1,W),w(u,.6,111.4,112.6,W)]);
    return sheet(h,[108.1,110.6,113.75],{0:lights(all.slice(0,3),0),2:[],1:[],3:[],4:lights(all.slice(3),13.1),5:sd,6:[3,7,11,15,19,23].flatMap(u=>[w(u,.8,106,107.3,W),w(u,.8,108.9,110.1,W),w(u,.8,111.4,112.6,W)]),7:sd},{wall:'brickPale',band:'limeAsh',wide:.06},d=>{ const {kit,f,v,detail}=d;
      // Courses of brick.
      if(!detail) { kit.material='brickRose'; for(const [a,b] of [[0,10.95],[13.1,25.8]]) for(let y=104.9;y<113.3;y+=.42) f.block(a,b,v(y),v(y)+.03,0,.008); } for(const k of [1,2,3]) { const e:Draw={...d,f:d.side(k)}; skin(e,'brickRed',0,e.f.l,104.6,113.7,[],.02); if(k===2) for(const [a,b] of [[109.33,110.79],[111.44,112.93]]) { pane(kit,e.f,1.07,.5,v(a),v(b),.03,'ironWhite'); kit.material='ironWhite'; e.f.block(1.05,1.09,v(a),v(b),.06,.09); e.f.block(.57,1.57,v((a+b)/2)-.02,v((a+b)/2)+.02,.06,.09); } }
      for(const u of all) { const q=u===9.05 ? .95 : 1.25; for(const y of [108.1,110.6]) { tub(d,'white',u-q,u+q,y,1.05,1.4); } kit.material='white'; f.block(u-q-.1,u+q+.1,v(113.2),v(113.3),0,1.5); for(const s of [-1,1]) kit.beam((()=>{ const [x,z]=f.point(u+s*q*.8,.05); return v3(x,v(112.5),z); })(),(()=>{ const [x,z]=f.point(u+s*q*.8,1.3); return v3(x,v(113.2),z); })(),.04,.04,v3(0,1,0)); }
      kit.material='limeAsh'; for(const [a,b] of [[0,10.95],[13.1,25.8]]) f.slab(a,b,v(113.62),v(113.85),-.2,.1);
      // The wall of the street and the garden on it.
      bank(d,'stoneAnca',-1.5,10.95,98.5,104.6,.02,3.8); bank(d,'stoneAnca',13.1,26.5,98.5,104.6,.02,3.8); bank(d,'stoneAnca',10.95,13.1,104.45,104.6,-3,3.8); post(d,'stoneAnca',-1.5,26.5,104.45,105.35,3.55,3.8); post(d,'limeOld',-1.5,26.5,105.35,105.43,3.5,3.85); if(detail<2) { kit.material='stoneAncaOld'; for(let y=100.9;y<105.3;y+=.44) for(const [a,b] of [[-1.5,10.95],[13.1,26.5]]) f.slab(a,b,v(y),v(y)+.025,3.79,3.81); }
      kit.material='glass'; f.slab(10.95,13.1,v(102.1),v(104.45),2.9,2.95); kit.material='ironWhite'; for(const u of [10.95,11.65,12.35,13.04]) f.slab(u,u+.06,v(102.1),v(104.45),2.95,3.02); f.slab(10.95,13.1,v(104.38),v(104.45),2.95,3.02); bank(d,'stoneAnca',10.95,13.1,98.5,102.2,2.4,3.8); gate(d,'white',-1,1.5,101.2,103.5,3.82); rail(d,-1.4,26.4,105.43,3.65,'ironWhite',.5); }); },
  // 2994, nº 17. Worn grey plaster, white frames; a terrace on posts before the left half, a low wall with an iron gate.
  1599385296:h=>{ const all=[w(3.2,.42,111.25,112.7,W),w(5.9,.45,111.25,112.7,W),w(8.5,.62,111.3,112.82,W),w(2.95,.38,107.85,109.6,W),w(5.9,.45,108.1,109.5,W),w(8.5,.6,108.1,109.5,W),w(1.97,.8,105.2,106.4,W),w(8.5,.6,105,106.4,W),leaf(5.9,.5,106.3,'timber')], sd=[3.5,8].flatMap(u=>[w(u,.45,108.1,109.5,W),w(u,.45,111.25,112.65,W)]);
    return sheet(h,[107.3,110.5,113.6],{0:all,1:sd,3:sd},{wall:'limeSmoke',band:'limeGrey',wide:.1},d=>{ const {kit,f,v}=d, l=f.l; kit.material='limeGrey'; f.block(-.3,5.1,v(107.5),v(107.75),0,1.7); for(const u of [-.2,2.3,4.85]) post(d,'limeGrey',u,u+.22,103,107.5,1.45,1.67); rail(d,-.25,5.05,107.75,1.62,'limeGrey',.85); for(const u of [-.3,5.02]) f.block(u,u+.06,v(108.5),v(108.6),0,1.6); slab(d,'limeGrey',0,l,110.45,110.6,.06); kit.material='limeGrey'; f.slab(-.35,l+.35,v(113.45),v(113.58),-.2,.5); kit.material='tile'; f.slab(-.4,l+.4,v(113.58),v(113.7),-.2,.55);
      fence(d,'limeSmoke',[-1.5,104.6],[8.7,105.1],4.7); run(d,'limeTan',[-1.4,4.55,104.7],[2,4.55,104.9],.9); pier(d,'limeSmoke',2.9,.3,102.6,105.7,4.75); pier(d,'limeSmoke',8.75,.22,103,106,4.75); run(d,'limeTan',[9.05,4.55,103.95],[10.72,4.55,104],1.85,.12); }); },
  // 2652, nº 19. White, green frames: a tower with a window in three lights over a garage, an arcade with a gallery over it, a stair to the door; piers and green iron to the street.
  1375027547:h=>{ const G={frame:'doorGreen',grid:[2,3]} as const, all=[w(3,.42,112.95,114.6,{...G,own:true}),w(2.13,.22,112.95,114.6,{...G,grid:[1,3],own:true}),w(3.88,.22,112.95,114.6,{...G,grid:[1,3],own:true}),w(3.03,.66,109.08,110.9,{...G,grid:[4,3]})], bays=[[5.5,7.06],[7.36,9.12],[9.42,11.02]] as const, mid=bays.map(([a,b])=>(a+b)/2), up=shift(bays.map(([a,b],i)=>w(mid[i],(b-a)/2-.04,113.42,114.82,{...G,grid:[3,2],own:true})),5.3),
      // (the gallery: three deep arches, its door and window on the wall behind)
      down=shift(bays.map(([a,b],i):Hole=>({...niche(mid[i],(b-a)/2,108.05,110.5,1.1),rise:(b-a)/2,pane:'inner',colour:'white',frame:'white',walk:'limeOld'})),5.3);
    return sheet(h,[107.95,111.75,115.6],{0:all,2:[...up,...down],5:[2.5,6,10].flatMap(u=>[w(u,.5,109.1,110.7,G),w(u,.5,112.7,114.3,G)]),3:[3,8].flatMap(u=>[w(u,.5,109.1,110.7,G),w(u,.5,112.7,114.3,G)]),1:[]},{wall:'white',band:'limeOld',wide:.01},d=>{ const {kit,f,v}=d; gate(d,'doorGreen',1.58,4.15,105,107.35,.02); arched(d,'doorGreen',1.58,4.15,107.35,.45,0,.06); hood(d,'limeOld',2.87,1.3,107.35,.46,.16,.12); for(const [u,half,a,b] of [[3.03,1.12,112.95,114.6],[3.03,.66,109.08,110.9]]) { stone(d,'limeOld',u,half,a,b,.16); slab(d,'limeOld',u-half-.3,u+half+.3,b+.2,b+.32,.16); } for(const u of [2.48,3.52]) slab(d,'limeOld',u-.07,u+.07,112.95,114.6,.08);
      // The arcade, a metre behind the tower: columns of stone, a rail of balusters in two of the arches, a glazed loggia over its own balusters.
      const e:Draw={...d,f:d.side(2)}, c=from(e,5.3), at=(q:number):Draw=>({...c,f:{...c.f,block:(a,b,y0,y1,d0,d1)=>c.f.block(a,b,y0,y1,d0+q,d1+q),panel:(a,b,y0,y1,t)=>c.f.panel(a,b,y0,y1,t+q)}});
      bays.forEach(([a,b],i)=>{ hood(c,'limeOld',mid[i],(b-a)/2,110.5,(b-a)/2,.11,.05); if(i) baluster(c,'white',a,b,108.05,108.88,-.24,-.1); });
      for(const u of [5.39,7.21,9.27,11.13]) { slab(c,'limeOld',u-.12,u+.12,108.95,110.32,.05); slab(c,'limeOld',u-.17,u+.17,110.32,110.5,.1); slab(c,'limeOld',u-.17,u+.17,107.9,108.95,.07); slab(c,'limeOld',u-.1,u+.1,112.5,114.9,.07); }
      { const q=at(-1.08), u=6.17; stone(q,'limeOld',u,.56,108.05,110.85,.15,false,.05); slab(q,'timberDark',u-.56,u+.56,108.05,110.3,.04); slab(q,'dark',u-.56,u+.56,110.34,110.85,.04); panels({...q,f:{...q.f,block:(a,b,y0,y1,d0,d1)=>q.f.block(a,b,y0,y1,d0+.04,d1+.04)}},'door',u,.5,108.15,110.2); stone(q,'limeOld',8.55,.55,109,110.95,.13,true,.05); pane(d.kit,q.f,8.55,.5,v(109.05),v(110.9),.02,'doorGreen'); }
      slab(c,'limeOld',5.3,11.5,112.3,112.48,.13); baluster(c,'white',5.5,11.02,112.48,113.3,.02,.1); slab(c,'limeOld',5.3,11.5,113.3,113.4,.14); slab(c,'limeOld',5.3,11.5,114.85,115,.12); slab(d,'limeOld',0,5.3,115.15,115.3,.12); kit.material='tile'; f.slab(-.35,5.5,v(115.5),v(115.66),-.2,.5);
      // The landing before the door and the stair down to the garden on the right.
      const flight=[[7.1,108.05],[11.5,105.3]] as const, steps=d.detail>1 ? 5 : 16; post(d,'white',5.02,7.1,103.5,107.97,-1.1,1.25); post(d,'limeOld',5,7.12,107.97,108.05,-1.1,1.3); for(let i=0;i<steps;i++) post(d,'limeOld',7.1+4.4*i/steps,7.1+4.4*(i+1)/steps,103.5,108.05-2.75*(i+1)/(steps+1),-1.1,1.15);
      veil(d,'white',flight,103.5,1.15,1.27); run(d,'iron',[5.06,1.2,108.05],[7.1,1.2,108.05],.85); run(d,'iron',[7.1,1.2,108.05],[11.5,1.2,105.3],.85); run(d,'iron',[5.06,0,108.05],[5.06,1.2,108.05],.85);
      // The garage on the left of the tower, under a low roof of tiles.
      post(d,'white',-3.3,-3.1,103.5,107.3,-6,.1); post(d,'white',-3.1,-2.2,103.5,107.3,-.3,-.1); kit.material='dark'; f.slab(-3.1,0,v(103.5),v(107.3),-6,-5.9); { const P=(u:number,q:number,y:number)=>{ const [x,z]=f.point(u,q); return v3(x,v(y),z); }, E=(u:number)=>[P(u,.35,107.3),P(u,.35,107.42),P(u,-6,108.35),P(u,-6,108.2)]; kit.material='tile'; kit.loft(E(-3.45),E(0),[true,true]); }
      // The street: on the left a low wall, lower than on the right, and the gate of the garage; then the wall of the stair with its taller piers and the small gate of nº 21. Sheets of green iron under spikes.
      const Z=4.6, sheetOf=(a:number,b:number,low:number,top:number)=>{ kit.material='doorGreen'; f.slab(a,b,v(low),v(top-.28),Z-.2,Z-.17); run(d,'doorGreen',[a,Z-.14,low],[b,Z-.14,low],top-low,.16); };
      fence(d,'white',[-4.8,104.85],[.5,104.9],Z); fence(d,'white',[4.4,105.45],[9.5,105.5],Z); fence(d,'white',[11.7,105.45],[13.8,105.5],Z);
      for(const [u,y] of [[-4.8,106.4],[-2.2,106.4],[.58,106.4],[4.02,106.4],[4.47,107],[6.85,107],[9.5,107],[11.7,107],[13.8,107]]) pier(d,'limeOld',u,.2,103,y,Z+.05);
      for(const [a,b] of [[-4.58,-2.42],[-1.98,.36]]) sheetOf(a,b,104.95,106.35); for(const [a,b] of [[4.7,6.62],[7.08,9.27],[11.93,13.57]]) sheetOf(a,b,105.55,106.95);
      sheetOf(.8,3.8,104.1,106.3); sheetOf(9.73,11.47,104.7,106.9); }); },
  // 1129. The home of the garden: two floors, white, a tall grille of slats at the corner to the street.
  1045800406:h=>{ const all=[3,6.5,10,13.5,17].flatMap(u=>[w(u,.7,98.3,99.7,W),w(u,.7,102.6,103.9,W)]); return sheet(h,[101.4,105.4],{0:all,1:[3,7.5,12].flatMap(u=>[w(u,.75,98.4,99.7,W),w(u,.75,102.6,103.6,W)]),7:[w(3,.7,98.3,99.7,W),...[3,7.5,12].map(u=>w(u,.7,102.6,103.9,W))]},{wall:'white',band:'white',wide:.05},d=>{ const e:Draw={...d,f:d.side(1)}, {kit,v}=d, n=d.detail>1 ? 6 : 24; slab(e,'limeSmoke',e.f.l-1.5,e.f.l-.5,97.6,105,.04); kit.material='white'; for(let i=0;i<n;i++) { const y=97.7+7.2*i/n; e.f.block(e.f.l-1.55,e.f.l-.45,v(y),v(y)+.12,.04,.16); } }); },
  // 408. Low pavilions of the garden under tiles; the garden stands behind a white wall with a gate to the corner of the two streets.
  398946424:h=>{ const r=h.outline!, rows:Record<number,Hole[]>=Object.fromEntries(r.map((p,i)=>{ const q=r[(i+1)%r.length], l=Math.hypot(q[0]-p[0],q[1]-p[1]), n=Math.floor(l/3.4); return [i,l<7 || i===4 || i===9 ? [] : Array.from({length:n},(_,k)=>w(l*(k+.5)/n,.75,i===1 || i===2 ? 100.35 : 99.2,i===1 || i===2 ? 101.35 : 100.7,W))]; })); return sheet(h,[101.85],rows,{wall:'white',band:'limeOld',wide:.06},()=>{}); },
  // 2340. A low flat building of the same garden.
  1058714449:h=>sheet(h,[104.5],{0:[3.5,7.5,11.5,15.5].map(u=>w(u,.9,102.2,103.5,W)),1:[],2:[],3:[],4:[],5:[]},{wall:'white',band:'limeAsh',wide:.05},d=>{ for(const k of [0,1,2,3,4,5]) { const e=d.side(k); d.kit.material='limeAsh'; e.slab(-.08,e.l+.08,d.v(104.45),d.v(104.66),-.2,.1); } }),
  // 5527. The long low shed beside the pavement: white, a thin roof, one light of slats; a low wall of rough stone before it.
  917791211:h=>{ const r=h.outline!; return sheet(h,[104.95],Object.fromEntries(r.map((_,i)=>[i,[] as Hole[]])),{wall:'white',band:'white',wide:.01},d=>{ const {kit,v}=d; for(let k=0;k<r.length;k++) { const e=d.side(k); kit.material='brickRose'; e.slab(-.15,e.l+.15,v(104.85),v(105),-.2,.2); } const e:Draw={...d,f:d.side(0)}; slab(e,'limeSmoke',2.1,3.2,103.4,104.2,.03); kit.material='white'; for(let y=103.45;y<104.15;y+=.14) e.f.block(2.1,3.2,v(y),v(y)+.05,.03,.07); },0); },
  // 7219. A wall of rough stone before a low court; on the left of it the white gate of the villa nº 52 under an arch of iron, and the small one of nº 54.
  954365688:h=>sheet(h,[93.7],{0:[],1:[],2:[],3:[]},{wall:'stoneBuff',band:'stoneBuff',wide:.01},d=>{ const {kit,f,v,detail}=d, L=f.l, urn=(u:number,y:number,r:number)=>{ const [x,z]=f.point(u,.15); kit.material='white'; kit.box(x,z,v(y),v(y)+.1,r*.45,r*.45,[false,true]); const n=detail>1 ? 5 : 10, ring=(q:number,t:number)=>Array.from({length:n},(_,k)=>v3(x+r*q*Math.cos(-k*2*Math.PI/n),v(y)+.1+t,z+r*q*Math.sin(-k*2*Math.PI/n))), R=[[.3,0],[.75,.14],[1,.34],[.92,.4]] as P[]; for(let k=1;k<R.length;k++) kit.loft(ring(...R[k-1]),ring(...R[k]),[k===1,k===R.length-1]); };
    post(d,'stoneBuff',-.74,L,91.8,95.7,-.3,.05); post(d,'limeOld',-.74,L,95.7,95.8,-.36,.11); for(const k of [1,2,3]) { const e:Draw={...d,f:d.side(k)}; post(e,'stoneBuff',0,e.f.l,91.8,95.7,-.3,0); post(e,'limeOld',0,e.f.l,95.7,95.8,-.34,.04); } if(detail<2) for(const y of [93.6,94.15,94.7,95.25]) slab(d,'stoneAncaOld',-.7,L,y,y+.025,.06);
    for(const [u,half,y] of [[-5.24,.13,94.5],[-4.2,.13,94.5],[-3.82,.16,95.25],[-2.5,.17,95.3],[-1.01,.28,96.1]]) { post(d,'white',u-half,u+half,91.8,y,0,.32); post(d,'white',u-half-.06,u+half+.06,y,y+.1,-.06,.38); } urn(-2.5,95.4,.22); urn(-1.01,96.2,.34);
    run(d,'iron',[-5.1,.15,93.1],[-4.34,.15,93.1],1.5,.1); post(d,'white',-3.66,-2.67,91.8,93.2,-.1,.34); post(d,'limeOld',-3.7,-2.6,91.8,93.05,-.1,.55); run(d,'iron',[-3.66,.15,93.25],[-2.67,.15,93.25],1.5,.1); hood({...d,f:{...f,point:(u,at=0)=>f.point(u,at+.1)}},'iron',-3.165,.46,94.78,.48,.05,.05); post(d,'stoneBuff',-2.33,-1.29,91.8,94.5,0,.28); post(d,'limeOld',-2.33,-1.29,94.5,94.6,-.04,.32); run(d,'iron',[-2.3,.15,94.6],[-1.3,.15,94.6],.75,.1); }),
  // 6085. Terraces behind the row, one a floor higher.
  891092987:h=>{ const r=h.outline!; return sheet(h,[97.2],Object.fromEntries(r.map((_,i)=>[i,[] as Hole[]])),{wall:'limeGrey',band:'limeGrey',wide:.01},()=>{}); },
  1923250643:shed('limeAsh',96.5), 1880919484:shed('limeAsh',96.7), 408207774:shed('limeAsh',95.6), 1449760734:shed('limeAsh',94.9), 993229592:shed('limeAsh',94.85), 228347320:shed('limeGrey',92.1,0,false), 1074954928:shed('limeGrey',93.05),
};
/** One tall floor of three axes, a dormer with a round top over the door, panels between ledges under the eave. */
function cottage(h:House,A:readonly [number,number,number],o:{wall:string;skin?:string;frame:string;door:string;panel:string;u:number}):Front {
  const F={frame:o.frame} as const, all=[w(A[0],.5,94.05,96.1,F),leaf(A[1],.5,96.1,o.door),w(A[2],.5,94.05,96.1,F)], T='limeOld';
  return sheet(h,[99.35],{0:all},{wall:o.wall,band:T,wide:.01},d=>{ const {kit,f,v,detail}=d, l=f.l; if(o.skin) skin(d,o.skin,0,A[1]-.6,92.9,97.4,all.map(q=>({...q,half:q.half+.14,y0:q.y0-.15,y1:q.y1+.14})),.03);
    for(const u of [A[0],A[2]]) { stone(d,T,u,.5,94.05,96.1,.15,true,.09); hood(d,T,u,.62,96.28,.14,.14,.18); slab(d,T,u-.55,u+.55,93.62,93.9,.06); hood(d,T,u,.34,91.95,.34,.13,.09); arched(d,'dark',u-.33,u+.33,91.95,.33,0,.07); } stone(d,T,A[1],.5,91.5,96.1,.16,false,.1); hood(d,T,A[1],.64,96.28,.16,.16,.2); panels(d,o.door,A[1],.46,92.5,95.2); lace(d,A[1],.45,95.35,96.05);
    slab(d,'limeAsh',0,A[1]-.66,91,92.75,.06); slab(d,'limeAsh',A[1]+.66,l,91,92.75,.06); for(const u of [0,l-.35]) slab(d,T,u,u+.35,92.75,98.5,.06); slab(d,T,0,l,97.4,97.56,.12); slab(d,T,0,l,98.3,98.42,.1); const cuts=[.4,A[1]-.75,A[1]+.75,l-.4]; for(let i=1;i<4;i++) slab(d,o.panel,cuts[i-1]+.08,cuts[i]-.08,97.68,98.2,.05);
    cornice(d,T,-.03,l+.03,98.62,[.12,.22,.34,.46]); kit.material='tile'; f.slab(0,l,v(99.1),v(99.24),-.1,.55);
    // The dormer: a front of wood flush with the roof, two lights, a round lead top.
    const {u}=o, W2=.87, at=-.55; kit.material='white'; f.slab(u-W2,u+W2,v(99.3),v(101.05),at-1.9,at); for(const s of [-1,1]) { pane(kit,f,u+s*.34,.27,v(99.7),v(100.95),at+.01,o.frame==='white' ? 'white' : o.frame); slab({...d,f:{...f,block:(a,b,y0,y1,_,t)=>f.block(a,b,y0,y1,at,at+t)}},T,u+s*.78-.09,u+s*.78+.09,99.4,101.05,.07); }
    arched(d,'limeAsh',u-W2-.14,u+W2+.14,101.05,.5,at-2,at+.14); arched(d,'white',u-.66,u+.66,101.05,.34,at,at+.17); void detail; });
}
export const antero617Seeds=Object.keys(fronts).map(Number), antero617Roofs=Object.keys(roofs).map(Number);

/** The fronts of a street on the houses that have the roofs of its survey. */
export const fronted=(fronts:Record<number,(h:House)=>Front>,roofs:Record<number,Roof>)=>(h:House,look:Look):Look=>{
  const front=fronts[h.seed], o=roofs[h.seed];
  // The fronts are measured to the roofs of this survey: without them a later survey has come first.
  if(!front || h.front || !h.outline || (o && !h.lidar?.compound)) return look;
  const all=dress(h,look,front(h)), k=0;
  return {...all,measuredStoreys:true,seam:undefined,parapet:undefined,seenDoors:'pavement',holes:(s,i,l)=>{
    const row=all.holes(s,i,l);
    return i || s.edge===undefined || s.edge!==k ? row : row.map(q=>q.pane==='door' || q.y0>=.31 ? q : q.y0<-20 ? {...q,y0:.06} : q.y1>.7 ? {...q,y0:.31} : q); }};
};
export const antero617=fronted(fronts,roofs);
