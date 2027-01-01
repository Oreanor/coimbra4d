import type { House, P, RoofPlane } from './city.ts';
import { onFloor } from './sameFloor.ts';
import { plan } from './surveyKit.ts';

// Rua Dom Afonso Castelo Branco, 17 houses, 2026. Roofs off the laser of 2024 and the aerial photo of 2025, fronts off the Street View of 2026.
// Photo and laser lie half a metre west of the map here, the west side also .6 to 1.1 m farther south: the roofs are laid over the plots of the map.
// See dossiers/today/rua-dom-afonso-castelo-branco/afonso-584.md. Metres along a wall from its left end and into the plot, heights over the sea.

type Compound=NonNullable<NonNullable<House['lidar']>['compound']>;
type Cap=NonNullable<Compound['caps']>[number];
const untouched=(h:House)=>!h.front && !h.lidar?.compound && !h.lidar?.parts;
/** A building whose floor the map had put too high or too low. */
const moved=(h:House,floor:number,floors:number):House=>{
  const up=(v:number)=>Math.round((v+h.floor-floor)*100)/100;
  return {...h,floor,floors,...(h.land && {land:h.land.map(v=>Array.isArray(v) ? v.map(up) : up(v))})};
};
const roof=(h:House,eaves:number,ridge:number,compound:Compound):House=>({...h,lidar:{eaves,ridge,compound}});
/** A plane so steep that it stands for a wall between two levels of the roof. */
const STEEP=40;
const flat=(h:House,y:number,finish?:Compound['finish'],caps?:Cap[]):House=>roof(h,y,y,{...(finish && {finish}),slopes:[[0,0,y]],groups:[[0]],...(caps && {caps})});

/** Nº 1 stands on a round corner which the map draws with three straight pieces: its four corners are cut once more.
 * The walls keep their order, the new pieces come in between: 1, 3, 5 and 7. */
const CUT=.45;
export const roundCorner=(h:House):House=>{
  const r=h.outline!;if(r.length!==10) return h;
  const toward=(a:P,b:P):P=>{ const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [a[0]+(b[0]-a[0])*CUT/l,a[1]+(b[1]-a[1])*CUT/l]; };
  const at=(e:number)=>e<5 ? e*2 : e+4, land=h.land, first=(v:number|number[])=>Array.isArray(v) ? v[0] : v;
  return {...h,outline:r.flatMap((p,i)=>i>0 && i<5 ? [toward(p,r[i-1]),toward(p,r[i+1])] : [p]),open:[1,2,3,4,5,6,7,8,13],
    ...(land && {land:land.flatMap((v,i)=>i>0 && i<5 ? [first(v),v] : [v])}),
    ...(h.beside && {beside:h.beside.map(b=>({...b,edge:at(b.edge)}))}),...(h.adjoining && {adjoining:h.adjoining.map(b=>({...b,edge:at(b.edge)}))})};
};

export const afonso584House=(h:House):House=>{
  // 1182, 2020 and 1910 had their slopes from the laser before: only what stands on them is new.
  const was=h.lidar?.compound;
  if(h.seed===1083512764 && was && h.outline && !h.front) {
    const f=plan(h.outline),y=h.floor,stack=(u:number,v:number,top:number,half=.3):Cap=>({ring:f.box(u-half,u+half,v-half,v+half),plane:[0,0,y+top],chimney:true});
    return {...h,lidar:{...h.lidar!,eaves:y+15.12,compound:{...was,caps:[{ring:f.box(4.7,8.6,3.9,9.2),plane:[0,0,y+18.2],finish:'slate'},stack(7.9,9,19.3,.35),stack(11.3,6.9,17.9),stack(12.2,12.8,18.2),stack(6.4,13.6,17.7)]}}};
  }
  if(h.seed===560731353 && was && h.outline && !h.front && onFloor(h,103.04)) {
    const f=plan(h.outline),s=f.at(9.1,2.8),e=f.at(10.9,2.8),b=f.at(9.1,3.5),hatch=f.box(6.1,7.4,9.6,10.9);
    return {...moved(h,100.14,5),lidar:{...h.lidar!,eaves:h.floor+13.54,compound:{...was,caps:[{ring:hatch,plane:[0,0,h.floor+14.05],finish:'slate'}],panels:[{kind:'skylight',corner:s,across:[e[0]-s[0],e[1]-s[1]],up:[b[0]-s[0],b[1]-s[1]]}]}}};
  }
  const r=h.outline; if(!r || !untouched(h)) return h;
  const own=roofed(h,r);return own===h ? h : moved(own,own.floor-(LOWER[h.seed] ?? 0),STOREYS[h.seed] ?? own.floors);
};
/** Where the street opens lower doors than the map's floor allows, the floor goes down to them, by so much. */
const LOWER:Record<number,number>={775762691:1.37,893093524:.7,3769386:.5,2005630399:.52};
const STOREYS:Record<number,number>={1084742124:5,670300441:3,1312788068:2,1984647074:5,2005630399:1,3769386:2,556391060:1};
const roofed=(h:House,r:P[]):House=>{
  const f=plan(r), from=(k:number)=>plan(r,k), y=h.floor;
  const chimney=(s0:number,s1:number,d0:number,d1:number,top:number):Cap=>({ring:f.box(s0,s1,d0,d1),plane:[0,0,y+top],chimney:true});
  const deck=(s0:number,s1:number,d0:number,d1:number,top:number,finish:Cap['finish']='slate'):Cap=>({ring:f.box(s0,s1,d0,d1),plane:[0,0,y+top],finish});
  /** A gabled piece of roof over a wall that goes up through the eaves: its front is the last edge of the ring. */
  const gable=(g:ReturnType<typeof plan>,u:number,half:number,deep:number,lip:number,up:number):Cap=>{
    const ring:P[]=[g.at(u-half,.02),g.at(u-half,deep),g.at(u+half,deep),g.at(u+half,.02)];return {ring,plane:[0,0,y+lip],gable:up,finish:'tile'};
  };
  switch(h.seed) {
    // ---- west side, from the foot of the street
    // 2929 and 2213. Two slopes, over the stairs a grey box that stands out of the ridge.
    case 775762691:
      return roof(h,y+14.45,y+17.4,{slopes:[f.pitch(y+14.45,.42),f.pitch(y+14.35+.43*13.4,-.43)],groups:[[0,1]],caps:[deck(4.9,8.9,4,10,17.4),chimney(8,8.6,5.1,5.8,18.7)]});
    case 1084742124:
      return roof(h,y+14.95,y+17.85,{slopes:[f.pitch(y+14.95,.4),f.pitch(y+14.75+.43*13.6,-.43)],groups:[[0,1]],caps:[deck(4.9,8.8,4,10.2,17.85)]});
    // 2646. Slow slopes, a hip to the gate, three pieces of wall that go up into gables of their own.
    case 670300441: {
      const south=from(5),back=from(4),north=from(2);
      return roof(h,y+9,y+9.9,{slopes:[f.pitch(y+9,.17),back.pitch(y+9,.17),south.pitch(y+9,.3),north.pitch(y+9,.14),f.pitch(y+9-STEEP*8.9,0,STEEP)],groups:[[0,1,2],[0,3,4]],
        caps:[gable(f,6.07,1.08,4,9,.72),gable(f,10.5,1.08,4,9,.72),gable(south,4.2,1.08,4,9,.72)]});
    }
    // 8008. A glazed lean-to behind the wall with the gates.
    case 1065112068: return flat(h,y+3,'white',[{ring:f.box(.15,10.3,.1,1.8),plane:[0,0,y+3.35],finish:'glassRoof'}]);
    // 3170. Hipped to the corner; the bay at the left end is lower and has an eave of its own.
    case 1312788068: {
      const north=from(2),cut=from(1),u=2.83;
      return roof(h,y+8.65,y+11.1,{slopes:[f.pitch(y+8.65,.43),north.pitch(y+8.6,.46),cut.pitch(y+8.65,.44),f.pitch(y+7.4,0,.47),f.pitch(y+8.65-STEEP*u,0,STEEP),f.pitch(y+7.6,.9),f.pitch(y+8.65+STEEP*u,0,-STEEP)],groups:[[0,1,2,3,4],[3,5,6]]});
    }
    // 4332. In the yard below the blocks, with a terrace to the south; the garden behind it lies a storey and a half higher.
    case 1122579717: {
      const g=moved(h,97.75,3),q=g.floor;
      return roof(g,q+9.4,q+12.2,{slopes:[f.pitch(q+9.55,.66),f.pitch(q+14.91,-.72),f.pitch(q+11.57,-.25)],groups:[[0,1],[0,2]],caps:[{ring:f.box(.15,1,4.6,5.9),plane:[0,0,q+12.9],chimney:true}]});
    }

    // ---- east side, from the foot of the street
    // 1438, nº 1. Hipped round the corner, two wings with a valley over the yard.
    case 893093524: {
      const c=roundCorner(h),k=c.outline!,a=plan(k,0),at=(e:number,up:number,by:number)=>plan(k,e).pitch(y+up,by,0,k[0]);
      const round=[at(2,12.25,.57),at(4,12.25,.57),at(6,12.25,.57)], street=a.pitch(y+12.35,.52,0,k[0]),south=at(8,12.25,.57);
      const slopes:RoofPlane[]=[street,south,...round,at(12,11.85,.5),at(13,12.25,.46),at(10,12.1,.52)];
      return roof(c,y+12.3,y+14.6,{slopes,groups:[[0,1,2,3,4,5,6],[0,1,2,3,4,7]],caps:[{ring:a.box(1.5,2.4,7.5,8.9),plane:[0,0,y+16.9],chimney:true}]});
    }
    // 3261. A deck of concrete in three fields over the store beside the yard, white seams between them.
    case 1312303341: return flat(h,y+3.8,'gravel',[deck(.05,6.25,6.3,7,3.86,'white'),deck(.05,6.2,13,13.7,3.86,'white')]);
    // 1910. The slopes as they were, a stack on the back one and two small lights to the street.
    case 1984647074: {
      if(!h.lidar?.planes) return h;
      const light=(u:number,v:number)=>{ const a=f.at(u-.25,v),b=f.at(u+.25,v),e=f.at(u-.25,v+.6);return {kind:'skylight' as const,corner:a,across:[b[0]-a[0],b[1]-a[1]] as P,up:[e[0]-a[0],e[1]-a[1]] as P}; };
      // Its end to the villa stands free over the low stores.
      return roof({...h,open:[3]},y+14.63,h.lidar.ridge,{slopes:h.lidar.planes,groups:[[0,1]],caps:[chimney(8.2,9.1,10.4,11.3,15.6)],panels:[light(10.4,3.6),light(11,4.6)]});
    }
    // 7560. The terrace over the green gate.
    case 2005630399: return flat(h,y+2.35,'gravel');
    // 5983. A garden on the roof, level with the one behind it.
    case 3769386: return flat(h,y+5.75,'green');
    // 5142. The street wall of 2026; behind it the garden of the villa and the white steps of its terraces.
    case 556391060:
      return roof(h,y+3.3,y+8.2,{finish:'green',slopes:[[0,0,y+3.3],[0,0,y+4.8],f.pitch(y+3.3-STEEP*1.7,STEEP)],groups:[[0],[1,2]],caps:[deck(.05,2,1,2,6.3,'white'),deck(.05,2,2,4.7,8.2,'white')]});
    // 7580. The white end of the villa: flat, a wall with an opening in it goes up to the eaves of the house beside.
    case 1367600575: return flat(h,y+11.15,'white',[deck(.05,1.7,.05,6.3,14.2,'white')]);

    // ---- yards
    // 5028. A flat roof against the garden wall: the map had the floor at the height of the garden.
    case 223542609: return flat(moved(h,103.55,1),106.05,'gravel');
    // 6492. The edge of the sheds beside it, the first metres are an open wall.
    case 857360971: {
      const g=moved(h,101.6,1),e=from(1);
      return roof(g,y+1,y+3.05,{finish:'slate',slopes:[[0,0,y+1],e.pitch(y+3.05,0),e.pitch(y+1-STEEP*6,STEEP)],groups:[[0],[1,2]]});
    }
  }
  return h;
};
export const afonso584Seeds=[775762691,1084742124,1083512764,670300441,1065112068,1312788068,1122579717,893093524,1312303341,560731353,1984647074,2005630399,3769386,556391060,1367600575,223542609,857360971] as const;
