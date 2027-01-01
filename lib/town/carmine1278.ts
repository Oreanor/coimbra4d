import type { House, P, RoofPart } from './city.ts';
import type { Look } from './houses.ts';
import { dress } from './castro479.ts';
import { plan } from './surveyKit.ts';
import { level } from './azevedo601.ts';
import { A, B, C, D, box, highD, lowD } from './carmine1278Rings.ts';
import { BASE, F, fronts } from './carmine1278Fronts.ts';

// Four blocks of flats on Rua Carminé Nobre that the map lacks, 2026: two lived in, two still bare concrete and brick in June 2026.
// Plans off the air photograph of 2025, heights off the laser of 2024 (D, the slab of C) and by rays from the Street View of June 2026.
// See dossiers/today/carmine-nobre, ticket 1278. All heights are absolute.
type Mass = NonNullable<RoofPart['masonry']>[number];
type Body = { base:number; floors:readonly number[]; lidar:(o:P[])=>NonNullable<House['lidar']> };
const mass=(ring:P[],bottom:number,top:number):Mass=>({ring,bottom,top});
/** A parapet inside the walls named. */
const rim=(o:P[],walls:readonly number[],bottom:number,top:number,t=.2):Mass[]=>walls.map(k=>{ const s=plan(o,k); return mass(s.box(0,s.l,0,t),bottom,top); });
const flat=(ring:P[],edges:number[],y:number,storeys:readonly number[],masonry:Mass[],finish:RoofPart['finish']='gravel'):RoofPart=>({ring,edges,eaves:y,ridge:y,planes:[level(y)],storeys:[...storeys],finish,masonry});

const bodies=new Map<number,Body>([
  // A. A bare frame; the head of the stairs stands on the roof.
  [976162471,{base:BASE.a,floors:F.a,lidar:o=>({eaves:89.25,ridge:90.4,parts:[flat(o,[0,1,2,3,4,5],89.25,F.a,[mass(box(A,18.6,21.2,7.2,10),89.2,90.4)],'white')]})}],
  // B. Frame and brick.
  [541278368,{base:BASE.b,floors:F.b,lidar:o=>({eaves:79.2,ridge:79.6,parts:[flat(o,[0,1,2,3],79.2,F.b,[mass(box(B,14.5,15.5,9.5,11.5),79.1,79.6)])]})}],
  // C. Two walls stand over the roof, the decks run on under it.
  [364862467,{base:BASE.c,floors:F.c,lidar:o=>({eaves:73.2,ridge:74.9,parts:[flat(o,[0,1,2,3],73.2,F.c,[...rim(o,[0,1],73.1,74.3),mass(box(C,25.75,26,0,7.8),73.1,74.6),mass(box(C,6.5,11.3,.5,4.6),73.1,74.9)],'slate')]})}],
  // D. Two blocks, the one on the street a floor higher.
  [668806374,{base:BASE.d,floors:F.w,lidar:o=>({eaves:73.05,ridge:74.9,parts:[
    flat(highD(o),[0,1,2,-1,-1,7],73.05,F.w,[...rim(highD(o),[0,1,2,3,4,5],72.95,74.2),mass(box(D,13.2,17.4,8.4,11.2),72.95,74.9)],'slate'),
    flat(lowD(o),[3,4,5,6,-1,-1],70.1,F.e,[...rim(lowD(o),[0,1,2,3],70,71.2),mass(box(D,18,29,12.7,17),70,72.8)])]})}],
]);

export const carmine1278Seeds=[...bodies.keys()];
export const carmine1278House=(h:House):House=>{
  const b=bodies.get(h.seed); if(!b || !h.outline || h.front) return h;
  // The floor goes to the height the storeys were counted from, the ground at the walls stays where it is.
  const up=h.floor-b.base;
  return {...h,streetWalls:undefined,beside:undefined,floor:b.base,foot:Math.min(h.foot,b.base),floors:b.floors.length,...(h.land && up && {land:h.land.map(v=>typeof v==='number' ? v+up : v.map(y=>y+up)) as House['land']}),lidar:b.lidar(h.outline)};
};
export const carmine1278=(h:House,look:Look):Look=>{
  const front=fronts.get(h.seed), b=bodies.get(h.seed);
  return front && b && h.outline && !h.front && h.floors===b.floors.length ? dress(h,look,{...front,floors:[...b.floors]}) : look;
};
