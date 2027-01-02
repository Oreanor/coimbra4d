import type { House } from './city.ts';
import type { Look } from './houses.ts';
import { along, sheet, type Sheet, type Wall } from './carmo505.ts';
import { dress } from './castro479.ts';
import { d, w } from './flores483.ts';
import { plan } from './surveyKit.ts';

// Rua Borges Carneiro under the museum, its north side before the new wing of the museum (data/gone-houses.json, borges-north-…, ticket 1314).
// Walls off the town plan of 1978, roofs and upper windows off Bonney's negative of 1940 and a postcard of the 1940s, both cameras worked out.
// The storeys below the tops of the houses across the street are on no picture: their rows are guesses.
// See dossiers/year-1960/museum-slope.md. Metres along a wall from its left end; heights here are over the sea.
export const YARD=127612710, CORNER=1134534548, MIDDLE=432662888, EAST=1846302243, BACK=1325625811, STEPS=1352704669;
const FROM=1850, TO=2006;
const sash={pane:'sash',grid:[2,4],frame:'white'} as const, door={colour:'timberDark'} as const;
/** The floors of the top storeys and the eaves. */
const levels:Record<number,{ floors:number[]; eaves:number; rise:number; hip?:boolean }>={
  [YARD]:{floors:[79,82.1,85],eaves:88,rise:.55}, [CORNER]:{floors:[79,82.1,85.1],eaves:88.25,rise:.5,hip:true},
  [MIDDLE]:{floors:[79,82.1,85.1],eaves:87.9,rise:.48}, [EAST]:{floors:[79.2,82.2,85.1],eaves:87.9,rise:.4},
  [BACK]:{floors:[80.2,83.2,86.1],eaves:89,rise:.4,hip:true}, [STEPS]:{floors:[76.2,79.2,82.1],eaves:84.6,rise:.33},
};
const LIP=82.1;
/** A tiled lip on a cornice across the whole wall. */
const lip=(f:Wall,y:number,out:number)=>{ f.kit.material='limeOld';f.block(0,f.l,y-.3,y,0,out-.14);f.kit.material='tile';f.block(0,f.l,y,y+.12,0,out); };
/** A white stack `deep` metres behind the wall, longer one way, with a row of small mouths under its flat head. */
const stack=(f:Wall,u:number,half:number,deep:number,thick:number,y0:number,y1:number,detail:number)=>{
  const box=(s:number,low:number,top:number)=>{ const l=u-half-s,r=u+half+s,back=-deep-thick-s;f.block(l,r,low,top,back,-deep+s);
    f.kit.quad(f.at(l,low,back),f.at(r,low,back),f.at(r,top,back),f.at(l,top,back),f.out.clone().negate()); };
  f.kit.material='white';box(0,y0,y1);box(.05,y1,y1+.1);
  if(detail) return; f.kit.material='stoneDark';const n=Math.max(2,Math.round(half*2/.26));
  for(let i=0;i<n;i++) { const c=u-half+(i+.5)*half*2/n;f.block(c-.05,c+.05,y1-.42,y1-.14,-deep,-deep+.012); } };

const sheets:Record<number,(y:(level:number)=>number)=>Omit<Sheet,'floors'>>={
  // The gable to the garden: a sash under the roof, a broad low light below it (both photographs), the rest is hidden by the trees.
  [YARD]:y=>({rows:{0:[[d(3.4,.5,2.1,door)],[],[w(2.5,.78,y(82.85),y(84.5),{pane:'sash',grid:[6,3],frame:'white'})],[w(2.3,.48,y(85.4),y(87.2),sash)]],3:[[],[],[],[]]},look:{wall:'white',band:'stoneDark',wide:.13}}),
  // The corner with the hipped roof: a tall light with a little rail to the garden, a sash to the street.
  [CORNER]:y=>({rows:{0:[[d(1.3,.55,2.25,door),w(3.5,.5,.95,2.15,sash)],along([2.9],.52,y(79.9),y(81.4),sash),along([2.9],.52,y(83),y(84.5),sash),[w(2.9,.55,y(85.95),y(87.85),{...sash,grid:[2,5]})]],
    3:[[],[],[],[w(2.75,.5,y(85.35),y(87.9),{pane:'casement',grid:[2,5],frame:'timberDark',balcony:'iron'})]]},look:{wall:'white',band:'stoneDark',wide:.15}}),
  [MIDDLE]:y=>({rows:{0:[[d(1,.55,2.2,door),w(3.1,.5,.95,2.1,sash)],along([2.5],.5,y(79.9),y(81.3),sash),along([2.5],.5,y(83),y(84.4),sash),along([2.5],.5,y(86.15),y(87.4),sash)]},look:{wall:'white',band:'stoneDark',wide:.13}}),
  [EAST]:y=>({rows:{0:[[w(1.6,.5,.9,2.05,sash),d(4,.55,2.2,door),w(6.4,.5,.9,2.05,sash)],along([2,5.6],.5,y(80),y(81.4),sash),along([2,5.6],.5,y(83),y(84.4),sash),along([2,5.6],.5,y(86.15),y(87.4),sash)]},look:{wall:'white',band:'stoneDark',wide:.13}}),
  // Behind, against the wall of the loggia: no wall of it is on a picture.
  [BACK]:()=>({rows:{},look:{wall:'white',band:'stoneDark',wide:.13}}),
  // The corner of the stepped lane: an attic row of sashes over a lip of tiles, a blind gable to the west.
  [STEPS]:y=>({rows:{0:[[d(1.3,.55,2.2,door),w(4.2,.5,.95,2.1,sash)],along([1.1,4.7],.48,y(77.1),y(78.5),sash),along([1.1,4.7],.48,y(80),y(81.4),sash),along([.95,4.7],.44,y(82.95),y(84.3),{...sash,grid:[3,4]})],3:[[],[],[],[]]},look:{wall:'white',band:'stoneDark',wide:.12}}),
};
/** The storeys that stand clear of the ground: where the street lies high, the lowest give way, the measured top stays. */
const clear=(h:House)=>levels[h.seed].floors.filter(v=>v>h.floor+2.1);
const ridged=(h:House)=>{ const r=h.outline!,{eaves:y,rise:k,hip}=levels[h.seed],p=(e:number)=>{ const q=plan(r,e).pitch(y,k,0,r[0]);return [q[0],q[1],q[2]] as [number,number,number]; };
  // (the ridge runs from the garden's gable to the east in the yard house, along the street in the others)
  const on=hip ? [0,1,2,3] : h.seed===YARD ? [1,3] : [0,2], depth=plan(r,on[0]).n, span=Math.max(...r.map(([x,z])=>(x-r[on[0]][0])*depth[0]+(z-r[on[0]][1])*depth[1]));
  return {eaves:y,ridge:y+k*span/2,slopes:on.map(p),groups:[on.map((_,i)=>i)]}; };

export const borgesNorthSeeds=Object.keys(levels).map(Number);
const mine=(h:House,year:number)=>year>=FROM && year<TO && !!levels[h.seed] && h.outline?.length===4 && !h.lidar;
export const borgesNorthPlot=(h:House,year:number):House=>{
  if(!mine(h,year) || h.front) return h;
  const {eaves,ridge}=ridged(h);
  return {...h,floors:clear(h).length+1,front:{from:FROM,whole:true,frame:'white',wall:'white',roof:'eaves',profile:{eaves,ridge}}};
};
/** Limewash and the western windows, as on the negative of 1940. */
const white1940=(h:House,look:Look):Look=>{ const old=look.holes,row=WEST[h.seed];
  return {...look,wall:'white',holes:(s,i,l)=>row && s.edge===2 ? i===look.floors.length-1 ? row.map(([u,half])=>({u:u-l/2,half,y0:.75,y1:2.4,pane:'casement' as const})) : [] : old(s,i,l)}; };
export const borgesNorth=(h:House,look:Look,year:number):Look=>{
  if((year===1934 || year===1960) && (WEST[h.seed] || THEN[h.seed])) return white1940(h,look);
  if(!mine(h,year)) return look;
  const {floors,eaves}=levels[h.seed], kept=clear(h), gone=floors.length-kept.length, tops=[h.floor,...kept,eaves], y=(v:number)=>v-h.floor, roof=ridged(h), s=sheets[h.seed](y);
  const draw:Sheet['draw']=({wall,y:base,detail})=>{ const f=wall(0),at=(v:number)=>base+y(v);
    if(h.seed===STEPS) { lip(f,at(LIP),.5);stack(f,2.45,.62,5.2,.55,at(84.8),at(86.45),detail); }
    if(h.seed===EAST) stack(f,1.3,.45,2.6,.5,at(88.2),at(89.75),detail);
    if(h.seed===BACK) stack(wall(1),3.9,.8,.1,.55,at(88.6),at(90.5),detail); };
  const rows=Object.fromEntries(Object.entries(s.rows).map(([k,r])=>[k,[r[0],...r.slice(1+gone)]]));
  const dressed=dress(h,look,sheet(h,{...s,rows,floors:tops.slice(1).map((v,i)=>v-tops[i]),draw}));
  return {...dressed,chimneys:0,roof:{...look.roof,compound:{slopes:roof.slopes,groups:roof.groups}}};
};
/** Houses that stood otherwise on the negative of 1940 than today; when they changed is not known and 1960 keeps the last form seen.
 * №5019: nothing of it rises over the sight line at 87 to 87.7 m, a storey lower then. 302491255, beyond the big roof: its ridge is under 90 m and has 94.8 today. 1401697270 and 1496915840: their west walls go up to 92 m. 2019154875, nearest to the camera: the end of its ridge is at 91.5 m if it lies over the middle of the house, 2 m lower than since the works of 2006; the eaves are on no picture and follow from the slope of its hip. */
const THEN:Record<number,[floors:number,eaves:number,ridge:number]>={ 270997285:[2,86,87.3], 302491255:[3,88,89.8], 1401697270:[4,91.6,92.8], 1496915840:[4,91.9,93.5], 2019154875:[4,86.2,91.5] };
/** The white row over the big roof: windows of its west walls, [metres from the left end, half width], all 89.5 to 91.2 m over the sea. */
const WEST:Record<number,[number,number][]>={ 1496915840:[[3.2,.5]], 1401697270:[[.75,.42],[3.55,.5],[5.1,.24]] };
export const borgesSouth1934Plot=(h:House,year:number):House=>{
  const k=year===1934 || year===1960 ? THEN[h.seed] : undefined;
  return k && !h.front ? {...h,floors:k[0],tops:[k[1],k[2]]} : h; };
