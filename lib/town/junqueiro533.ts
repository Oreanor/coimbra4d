import type { House, P, RoofPart } from './city.ts';
import { plan } from './surveyKit.ts';

// Rua Guerra Junqueiro, first part: 36 houses between nº 2960 and nº 3722, 2026.
// Fronts off the Street View of June 2026 (nº 2001: January 2023), roofs off the laser of 2024 and the aerial photo of 2025.
// See dossiers/today/rua-guerra-junqueiro/parte-1-533.md. Metres along a wall from its left end, heights over the floor of the house.

const untouched=(h:House)=>!h.front && !h.lidar?.compound && !h.lidar?.parts;
/** A building in the yards whose floor the map had put on the terrace above it: it goes down to where the laser leaves it room. */
const lowered=(h:House,floor:number,floors:number):House=>{
  const up=(v:number)=>Math.round((v+h.floor-floor)*100)/100;
  return {...h,floor,floors,...(h.land && {land:h.land.map(v=>Array.isArray(v) ? v.map(up) : up(v))})};
};
type Compound=NonNullable<NonNullable<House['lidar']>['compound']>;
const roof=(h:House,eaves:number,ridge:number,compound:Compound):House=>({...h,lidar:{eaves,ridge,compound}});
const flat=(h:House,y:number,finish?:Compound['finish']):House=>roof(h,y,y,{...(finish && {finish}),slopes:[[0,0,y]],groups:[[0]]});
/** A plane so steep that it stands for the wall of a storey set back by `deep`, over what lies at `y` before it. */
const STEEP=40;

export const junqueiro533House=(h:House):House=>{
  const r=h.outline; if(!r || !(untouched(h) || h.seed===1282874785 && !h.lidar?.compound)) return h;
  const f=plan(r), from=(k:number)=>plan(r,k);
  const between=(k:number,s:number):P=>{ const p=r[k],q=r[(k+1)%r.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [p[0]+(q[0]-p[0])*s/l,p[1]+(q[1]-p[1])*s/l]; };
  switch(h.seed) {
    // ---- north side
    // 2960. Hipped, a gabled room with its balcony over the middle of the front, a chimney at the back.
    case 1972204004:
      return roof(h,91.6,94.95,{slopes:[f.pitch(91.72,.57),from(1).pitch(91.48,.63),from(4).pitch(91.65,.56),from(7).pitch(91.76,.64)],groups:[[0,1,2,3]],
        caps:[{ring:f.box(3,6.9,.02,3.4),plane:[0,0,92.85],dormer:true,hipRise:.75,finish:'tile'},{ring:f.box(2.1,2.9,9,10.4),plane:[0,0,96.6],chimney:true}]});
    // 2126, its twin. A white stair head stands between the two at the back.
    case 1138593332:
      return roof(h,91.6,95,{slopes:[f.pitch(91.9,.58),from(1).pitch(91.42,.57),from(2).pitch(91.27,.62),from(3).pitch(91.62,.56)],groups:[[0,1,2,3]],
        caps:[{ring:f.box(12.7,14.2,8.2,11),plane:[0,0,95.2],finish:'white'}]});
    // 3090. No tiles at all: a white terrace with a pool and a room on it.
    case 1209703036:
      return roof(h,91.02,93.5,{finish:'white',slopes:[[0,0,91.02]],groups:[[0]],
        caps:[{ring:f.box(.3,4.95,5,10),plane:[0,0,93.47],finish:'white'},
          {ring:f.box(.1,9.9,13,13.55),plane:[0,0,92.5],finish:'white'},{ring:f.box(9.55,10.05,4,12.9),plane:[0,0,92.5],finish:'white'}]});
    // 2625. The glazed top storey stands back under a flat eave, the tiles begin behind it.
    case 365500336:
      return roof(h,93.36,96.1,{slopes:[f.pitch(93.95,.25),from(2).pitch(94.25,.3),f.pitch(93.36-STEEP*2.25,STEEP),[0,0,93.36]],groups:[[0,1,2],[3]]});
    // 3522. A gable to the street, a lower strip along the back.
    case 598169865: {
      const out=roof(h,93.85,96.3,{slopes:[from(3).pitch(94.45,.4),from(1).pitch(93.85,.5),from(2).pitch(92.4-STEEP*1.1,STEEP),[0,0,92.4]],groups:[[0,1,2],[3]],
        caps:[{ring:f.box(1.1,2.9,9,10.9),plane:[0,0,96.5],finish:'white'}]});
      // The door to the top balcony stands in the gable, above the eaves of the long sides.
      return {...out,lidar:{...out.lidar!,openingEaves:h.floor+11.3}};
    }
    // 7912. A garage in the street with a terrace on it, far below the level the map gave it.
    case 1482668708: return flat(lowered(h,81.95,1),84.37,'white');
    // 4305, in the depth of its yard: two ridges side by side, the lower valley between them towards the back.
    case 713441139:
      return roof(h,89.9,91.7,{slopes:[f.pitch(90.18,.44),from(1).pitch(89.91,.49),from(4).pitch(89.21,.28),from(5).pitch(90.8,.4),f.pitch(89.62,0,-.7),from(4).pitch(89.9,.5)],groups:[[0,1,2,3],[3,4,5]]});
    // 2001. One roof over two houses, dormers of the old one and of the white one, two chimneys.
    case 276965058: {
      const dormer=(s:number,d0:number,d1:number,y:number)=>({ring:f.box(s-.85,s+.85,d0,d1),plane:[0,0,y] as [number,number,number],dormer:true,gable:.35,finish:'tile' as const});
      return roof(h,90.55,93.1,{slopes:[f.pitch(90.57,.63),from(2).pitch(89.45,.6)],groups:[[0,1]],
        caps:[dormer(4.55,.25,3,92.15),dormer(7.2,.25,3,92.15),dormer(11.1,.25,3,92.2),dormer(16.5,.25,3,92.2),dormer(3.3,6.6,8.9,92.1),dormer(13.5,6.6,8.9,92.2),
          {ring:f.box(8.3,9.7,4.7,5.9),plane:[0,0,95.2],chimney:true},{ring:f.box(6.1,6.9,6.1,7),plane:[0,0,96],chimney:true}]});
    }
    // 841. Four storeys in mosaic, the fifth stands back behind the last white band, two parts of it come forward.
    case 1800658007:
      return roof(h,95.1,99.85,{slopes:[f.pitch(96.98,.32),from(2).pitch(97.22,.44),f.pitch(95.1-STEEP*1.3,STEEP),[0,0,95.1]],groups:[[0,1,2],[3]],
        caps:[{ring:f.box(4,11.2,.05,1.4),plane:[0,0,96.6],finish:'white'},{ring:f.box(14.9,21.9,.05,1.4),plane:[0,0,96.6],finish:'tile'}]});
    // 1308. Hipped, a stair head and a tall chimney at the back.
    case 101112181:
      return roof(h,94.3,96.55,{slopes:[f.pitch(94.72,.33),from(1).pitch(94.26,.32),from(4).pitch(93.53,.37),from(7).pitch(94.5,.31)],groups:[[0,1,2,3]],
        caps:[{ring:f.box(8.2,11,11.1,13),plane:[0,0,97.15],finish:'white'},{ring:f.box(10.1,11.9,10.2,11.05),plane:[0,0,99.4],chimney:true}]});
    // 3432. Tiles bent over the cornice on every side, a low hip on top of them.
    case 837172486:
      return roof(h,94.6,97.15,{slopes:[...[0,1,2,3,5].map(k=>from(k).pitch(94.6,3.1)),from(4).pitch(96.6,-3.1),f.pitch(96.3,.17),from(1).pitch(96.3,.17),from(2).pitch(96.3,.17),from(3).pitch(96.3,.17)],
        // the front part, and the back with its step out to the west
        groups:[[0,1,2,4,6,7,8,9],[5,1,2,3,6,7,8,9]]});
    // 3269. The laser of 2024 has hipped tiles from 12.3 to 13.7 m; the view of June 2026 a whole storey more, flat, back from the cornice.
    case 1648497120:
      return roof(h,94.15,96.8,{slopes:[f.pitch(94.15,.32)],groups:[[0]],caps:[{ring:[f.at(.1,.78),f.at(8.9,.78),r[2],r[3],r[4]],plane:[0,0,96.8],finish:'white'}]});
    // 8400. A small flat store behind the railings of nº 3432.
    case 2062396605: return flat(h,84.43,'gravel');

    // ---- south side
    // 3221. The roof stands as measured; the chimney over the wall to the yard.
    case 1366669671: {
      const planes=h.lidar?.planes;if(!planes) return h;
      const {planes:_,...lidar}=h.lidar!;return {...h,lidar:{...lidar,openingEaves:h.floor+10.95,compound:{slopes:planes,groups:[planes.map((_,i)=>i)],caps:[{ring:from(1).box(9.6,10.9,.35,1.25),plane:[0,0,94.3],chimney:true}]}}};
    }
    // 2620. Over the coupled windows the front goes up into a low gable, and the eave is broken there.
    case 1289216679: {
      const planes=h.lidar?.planes;if(!planes) return h;
      const {planes:_,...lidar}=h.lidar!;return {...h,...(h.eaves && {eaves:h.eaves.flatMap((e)=>e[0] ? [e] : [[0,e[1],5.3],[0,8.1,e[2]]] as typeof h.eaves)}),
        lidar:{...lidar,openingEaves:h.floor+11.05,compound:{slopes:planes,groups:[planes.map((_,i)=>i)],caps:[{ring:f.box(4.72,8.38,.02,5.2),plane:[0,0,h.floor+11.78],gable:.5,finish:'tile'}]}}};
    }
    // 2495. A terrace behind the cornice, then a hipped roof, flatter at the back.
    case 1589038525:
      return roof(h,91.05,94.6,{slopes:[f.pitch(92.4,.3),from(1).pitch(93.05,.3),from(2).pitch(92.3,.42),from(7).pitch(92.95,.27),f.pitch(91.05-STEEP*1.9,STEEP),from(2).pitch(93.15,.04),[0,0,91.05]],groups:[[0,1,2,3,4],[0,1,4,5],[6]]});
    // 2996. The roof as measured; a flat dormer four metres wide on its back slope, its chimney beside it.
    case 1844441972: {
      const planes=h.lidar?.planes;if(!planes) return h;
      const {planes:_,...lidar}=h.lidar!;return {...h,lidar:{...lidar,compound:{slopes:planes,groups:[planes.map((_,i)=>i)],
        caps:[{ring:f.box(4.2,8,7.4,10.9),plane:[0,0,94.55],finish:'tile'},{ring:f.box(2.4,3.6,8.4,9.8),plane:[0,0,96],chimney:true}]}}};
    }
    // 4112. One storey and a slate attic bent over the cornice, a low wing behind.
    case 397651925: {
      const main=[r[0],r[1],r[2],r[3],r[7]], wing=[r[3],r[4],r[5],r[6],r[7]];
      return {...h,lidar:{eaves:86,ridge:89.7,parts:[
        {ring:main,edges:[0,1,2,-1,7],eaves:86,ridge:89.7,finish:'slate',planes:[f.pitch(86,6),f.pitch(87.55,.46),from(2).pitch(87.7,.5)],over:[[3,83.95]],storeys:[4.84]},
        {ring:wing,edges:[3,4,5,6,-1],eaves:83.95,ridge:83.95,planes:[[0,0,83.95]],storeys:[2.79]},
      ]}};
    }
    // 2505. Nearly flat behind the parapet, a slow fall to the back and a terrace six metres below it.
    case 1282874785:
      return roof(h,86.21,86.5,{slopes:[f.pitch(86.21,.03),f.pitch(87.92,-.2),f.pitch(85.07+STEEP*14,-STEEP),f.pitch(83.43,-.24)],groups:[[0,1,2],[3]]});
    // 4549. A plain gable along the street and a lower roof behind it.
    case 781416423:
      return roof(h,85.8,86.75,{slopes:[f.pitch(85.8,.28),f.pitch(87.25,-.15),f.pitch(84.9+STEEP*7.1,-STEEP),f.pitch(86.1,-.2)],groups:[[0,1,2],[3]]});
    // 5107. One low shed behind a wall, falling away from the street. The map had three storeys here.
    case 909242143: return roof({...h,floors:1},82.05,82.95,{slopes:[f.pitch(82.95,-.12)],groups:[[0]]});
    // 5899. The roof as measured, dark sheet like its upper storey.
    case 695042631: {
      const planes=h.lidar?.planes;if(!planes) return h;
      const {planes:_,...lidar}=h.lidar!;return {...h,lidar:{...lidar,compound:{finish:'slate',slopes:planes,groups:[planes.map((_,i)=>i)]}}};
    }
    // 4270. Two flat slopes of zinc.
    case 2012871650: return roof(h,86,86.85,{finish:'white',slopes:[f.pitch(86,.16),from(2).pitch(86.5,.17)],groups:[[0,1]]});

    // ---- in the yards: nothing but the laser and the photo from the air
    // 3486. Three roofs of different height down the slope.
    case 1868270423: {
      const low=lowered(h,87.2,2), m=between(0,11), side:P[]=[m,r[3]];
      const a=[r[0],m,r[3],r[6],r[7]], b=[m,r[1],r[2],r[3]], c=[r[3],r[4],r[5],r[6]];
      const own=(ring:P[],edges:number[],rest:Partial<RoofPart> & Pick<RoofPart,'eaves'|'ridge'>):RoofPart=>({ring,edges,...rest});
      const right=plan([side[0],side[1],r[6],r[0]]);
      return {...low,lidar:{eaves:91.85,ridge:93.4,parts:[
        own(a,[0,-1,-1,6,7],{eaves:91.85,ridge:93.3,planes:[from(7).pitch(91.85,.2),right.pitch(92.2,.24,0,r[0])],over:[[1,90.5]],storeys:[2.4,2.25]}),
        own(b,[0,1,2,-1],{eaves:90.05,ridge:90.5,planes:[from(1).pitch(90.05,.12,0,m)],storeys:[2.85]}),
        own(c,[3,4,5,-1],{eaves:92.3,ridge:93.7,planes:[from(3).pitch(92.3,.33,0,r[3])],storeys:[2.6,2.5]}),
      ]}};
    }
    case 512311762: return roof(lowered(h,84.3,1),86.2,87,{finish:'gravel',slopes:[f.pitch(87,0,-.2)],groups:[[0]]});
    case 1116662647: return roof(lowered(h,74.4,1),76.15,77,{slopes:[f.pitch(77,-.27)],groups:[[0]]});
    case 663346544: return roof(lowered(h,72.4,1),74.95,77.6,{slopes:[f.pitch(74.95,0,.45)],groups:[[0]]});
    case 674787287: return flat(lowered(h,84.8,1),87.3,'gravel');
    case 1246511035: return roof(lowered(h,74,1),76.5,76.8,{slopes:[f.pitch(76.5,.09)],groups:[[0]]});
    case 813891367: return flat(lowered(h,75.05,1),77.65,'white');
    case 146893848: return flat(lowered(h,84.5,1),86.92,'red');
    case 1964996131: return flat(lowered(h,84.6,1),86.8,'gravel');
    case 25241863: return roof(lowered(h,77.3,1),79.9,80.05,{slopes:[[0,0,79.95]],groups:[[0]]});
  }
  return h;
};
export const junqueiro533Seeds=[1972204004,1138593332,1209703036,365500336,598169865,1482668708,713441139,276965058,1800658007,101112181,1366669671,1289216679,695042631,1282874785,1844441972,2062396605,837172486,1648497120,1589038525,397651925,781416423,909242143,2012871650,
  1868270423,512311762,1116662647,663346544,674787287,1246511035,813891367,146893848,1964996131,25241863] as const;
