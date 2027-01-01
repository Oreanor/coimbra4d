import type { House, P, RoofPlane } from './city.ts';
import { plan } from './surveyKit.ts';

// Rua Tenente Valadim, 19 houses, 2026. Fronts off the Street View of December 2021, the last one there is; roofs off the laser of 2024
// and the aerial photo of 2025. The west side stands 1.3 to 2.5 m farther back than the map has it: its roofs are laid over the plots of the map.
// See dossiers/today/rua-tenente-valadim/valadim-583.md. Metres along a wall from its left end and into the plot, heights over the sea.

const untouched=(h:House)=>!h.front && !h.lidar?.compound && !h.lidar?.parts;
/** A building in the yards whose floor the map had put too high: it goes down to where the laser leaves it room. */
const lowered=(h:House,floor:number,floors:number):House=>{
  const up=(v:number)=>Math.round((v+h.floor-floor)*100)/100;
  return {...h,floor,floors,...(h.land && {land:h.land.map(v=>Array.isArray(v) ? v.map(up) : up(v))})};
};
type Compound=NonNullable<NonNullable<House['lidar']>['compound']>;
type Cap=NonNullable<Compound['caps']>[number];
const roof=(h:House,eaves:number,ridge:number,compound:Compound):House=>({...h,lidar:{eaves,ridge,compound}});
/** A plane so steep that it stands for a wall between two levels of the roof. */
const STEEP=40;
const flat=(h:House,y:number,finish?:Compound['finish']):House=>roof(h,y,y,{...(finish && {finish}),slopes:[[0,0,y]],groups:[[0]]});

export const valadim583House=(h:House):House=>{
  const r=h.outline; if(!r || !untouched(h)) return h;
  const f=plan(r), from=(k:number)=>plan(r,k), y=h.floor;
  /** A little gabled roof across the slope: its front is the last edge of the ring. */
  const dormer=(u:number,half:number,d0:number,d1:number,lip:number,gable:number):Cap=>{
    const ring:P[]=[f.at(u-half,d0),f.at(u-half,d1),f.at(u+half,d1),f.at(u+half,d0)];
    return {ring,plane:[0,0,y+lip],gable,finish:'tile'};
  };
  /** Roof lights on a slope of the street: along the wall, into the plot, their width and depth. */
  const lights=(...at:readonly (readonly [number,number,number,number])[])=>at.map(([u,v,wide,deep])=>{
    const a=f.at(u-wide/2,v),b=f.at(u+wide/2,v),c=f.at(u-wide/2,v+deep);return {kind:'skylight' as const,corner:a,across:[b[0]-a[0],b[1]-a[1]] as P,up:[c[0]-a[0],c[1]-a[1]] as P};
  });
  const chimney=(s0:number,s1:number,d0:number,d1:number,top:number):Cap=>({ring:f.box(s0,s1,d0,d1),plane:[0,0,y+top],chimney:true});
  /** Two slopes along the street, as most of the row has them, and what is joined on at the back. */
  const row=(front:number,up:number,back:number,down:number,depth:number,more:{ tail?:RoofPlane; caps?:Cap[]; panels?:Compound['panels'] }={})=>{
    const tail=more.tail;
    return roof(h,y+front,y+Math.max(front,back)+2.5,{slopes:[f.pitch(y+front,up),f.pitch(y+back+down*depth,-down),...(tail ? [f.pitch(y+back-1+STEEP*depth,-STEEP),tail] : [])],
      groups:tail ? [[0,1,2],[3]] : [[0,1]],...(more.caps && {caps:more.caps}),...(more.panels && {panels:more.panels})});
  };
  switch(h.seed) {
    // ---- east side, from the top
    // 7796. A flat roof with a terrace over a garage and a gate; the room behind it stands higher.
    case 1317455846: return roof(h,y+2.8,y+3.9,{finish:'white',slopes:[[0,0,y+2.8]],groups:[[0]],caps:[{ring:f.box(1.9,2.8,4,5.9),plane:[0,0,y+3.9],finish:'white'}]});
    // 5317. Low wings on both sides, over the middle three a second storey under a hipped roof of its own, and out of that a flat attic and a light to the street.
    // The laser has the house .6 to .9 m farther along the street than the map. The left wing is the higher one at the back.
    case 1521644287:
      return roof(h,y+5.3,y+9.1,{slopes:[f.pitch(y+5.35,.52),from(2).pitch(y+5.1,.6)],groups:[[0,1]],
        caps:[{ring:f.box(2.05,7.1,.02,7.2),plane:[0,0,y+7.3],hipRise:1.75,finish:'tile'},{ring:f.box(-.09,2.05,4.5,5.5),plane:[0,0,y+7.55],finish:'tile'},{ring:f.box(-.09,2.05,5.5,6.9),plane:[0,0,y+7.8],finish:'tile'},
          // The highest last: where caps overlap, the later one keeps its top.
          {ring:f.box(1.75,5.9,2.25,5.7),plane:[0,0,y+9],finish:'tile'},{ring:f.box(4.15,5.05,.9,2.25),plane:[0,0,y+9.05],finish:'white'}]});
    // 4467. Tiles over the front, behind them a flat deck over the middle of the house.
    case 1626655463:
      return roof(h,y+5.55,y+7.95,{slopes:[f.pitch(y+5.85,.6),from(2).pitch(y+5.5,.6),[0,0,y+7.95],f.pitch(y+5.5-STEEP*2.1,0,STEEP),f.pitch(y+5.5+STEEP*8.1,0,-STEEP)],groups:[[0,1],[0,2,3,4]],
        panels:lights([1.76,.5,.55,.7],[4.33,.55,.55,.7],[6.84,.6,.55,.7],[9.3,.65,.55,.7]),caps:[chimney(10.1,10.6,1.3,1.9,8.1)]});
    // 6600. Concrete terrace behind them.
    case 970357644: return flat(h,y+3.95,'gravel');
    // 2381. The tower at the left end goes up before the roof, the slopes run through behind it.
    case 470756844: return row(12.8,.53,12.45,.5,12,{caps:[chimney(12.9,14.25,7.4,10,16.5)]});
    // 3374. The roof ends on a lower wing in the yard; a stack by the wall to 4583.
    case 655055284: return row(9.3,.54,8.95,.52,11.9,{tail:f.pitch(y+5.85,0,.33),caps:[{ring:f.box(9.05,9.9,9,10.2),plane:[0,0,y+15.3],chimney:true}]});
    // 5571. One slope and a hip round the corner of the yard.
    case 334183039:
      return roof(h,y+2.9,y+4.35,{slopes:[f.pitch(y+4.35,-.38),f.pitch(y+4.45,0,-.27)],groups:[[0],[1]]});
    // 4583. As the laser had it, with a light off the aerial photo.
    case 261774967: return h.lidar?.planes ? roof(h,h.lidar.eaves,h.lidar.ridge,{slopes:h.lidar.planes,groups:[[0,1]],panels:lights([5.74,.65,.6,.7])}) : h;
    // 4235. Two gabled dormers on the street, a wing in the yard.
    case 2113456005:
      return row(6.35,.72,6.6,.48,11.3,{tail:f.pitch(y+6.7,0),caps:[dormer(1.56,.62,.15,2.4,7.5,.85),dormer(4.56,.62,.15,2.4,7.5,.85)],panels:lights([.55,2,.4,.6],[2.45,2,.4,.6],[3.55,2,.4,.6],[5.5,2,.4,.6])});
    // 4144, its twin of two storeys.
    case 993320567:
      return row(6.75,.73,7.35,.47,10.9,{tail:f.pitch(y+5.8,0),caps:[dormer(2.67,.62,.15,2.5,8.05,.85),dormer(5.66,.62,.15,2.5,8.05,.85)]});
    // 6435. A low range down in the yard.
    case 59794624: return roof(lowered(h,70.1,1),71.95,73.1,{slopes:[f.pitch(73.15,-.3)],groups:[[0]]});
    // 4680. Dormers under gables painted red.
    case 1249459017: return row(8.35,.5,8.25,.37,11.3,{caps:[dormer(1.68,.85,.15,2.6,8.9,1.05),dormer(5.5,.85,.15,2.6,8.9,1.05)]});
    // 3183. Steep to the street, then one long slow fall to the yard.
    case 1104588354: {
      const out=row(8.85,.74,10.95,.27,10,{caps:[dormer(1.9,.95,.15,2.9,10.1,1.05),dormer(5.8,.95,.15,2.9,10.1,1.05),chimney(6.3,7.3,6.8,8.9,12.7)]}), c=out.lidar!.compound!;
      return {...out,lidar:{...out.lidar!,ridge:y+12.3,compound:{...c,slopes:[...c.slopes,f.pitch(y+11.35,-.035)],groups:[[0,1],[0,2]]}}};
    }
    // 7051. A flat roof in the yard.
    case 1854320305: return flat(h,y+3.7,'gravel');

    // ---- west side
    // 7524. A wedge between two blocks: walls of granite and a planted terrace.
    case 399567397: return flat(h,y+3.05,'green');
    // 2318. Hipped over the plot; grey sheet and a white stair head at the back, a lower wing with the kitchen.
    case 33148975:
      return roof(h,y+5.75,y+8.6,{slopes:[f.pitch(y+5.75,.46),from(1).pitch(y+5.75,.5),f.pitch(y+6.9+.44*10.1,-.44),from(8).pitch(y+5.75,.42),f.pitch(y+5.8+STEEP*10.1,-STEEP),
        [0,0,y+5.85],f.pitch(y+5.3+STEEP*12.3,-STEEP),[0,0,y+5.3]],groups:[[0,1,2,3,4],[5,6],[7]],
        caps:[{ring:f.box(2,4,4,5),plane:[0,0,y+8.6],finish:'white'},{ring:f.box(7,10,10,11.6),plane:[0,0,y+7.15],finish:'slate'}]});
    // 8278. A hut on the slope.
    case 366294159: return roof(lowered(h,66.9,1),68.85,69.4,{slopes:[f.pitch(69.5,-.2)],groups:[[0]]});
    // 6410. A garage grown over with grass.
    case 974833404: return flat(h,y+4.05,'green');
    // 5875. Two slow slopes behind a parapet.
    case 1583393106: return roof(h,y+6.3,y+7.4,{slopes:[f.pitch(y+6.3,.25),from(1).pitch(y+6.3,.3),from(2).pitch(y+6.25,.28),from(3).pitch(y+6.35,.32)],groups:[[0,1,2,3]]});
  }
  return h;
};
export const valadim583Seeds=[1317455846,1521644287,1626655463,970357644,470756844,655055284,334183039,261774967,2113456005,993320567,59794624,1249459017,1104588354,1854320305,
  399567397,33148975,366294159,974833404,1583393106] as const;
