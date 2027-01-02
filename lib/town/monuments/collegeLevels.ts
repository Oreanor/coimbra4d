import { churchCuts } from './trindadeChurchPlan.ts';
import { norteCuts } from './seNorte.ts';
import { privateCuts } from '../altaPrivate.ts';
import type { P } from '../city.ts';
import type { GroundCut } from '../groundCut.ts';
import { jesusEast, jesusWest, reception } from './altaCourts.ts';
import { CLOISTER, CROSS, DOOR, DOOR_HALF, DOOR_SILL, NORTH, walks, WEST, WING, YARD } from './trindadePlan.ts';

// A court and the surrounding arcade have one slab. The ground shader
// is compiled before the town loads, so keep its survey anchors here.
// The walk tests compare them with the unpacked towns.
/** A cut in the hillside, its bottom `low` metres over the floor of the building. */
type Cut={l:number;t:number;r:number;b:number;low?:number};
function level(id:string, from:number, to:number, x:number, z:number, turn:number,
               floor:number, width:number, depth:number, deep=depth*.24, plain=false, passages?:Cut[]) {
  const a=turn*Math.PI/180, c=-Math.cos(a), s=Math.sin(a);
  const inset=deep-(plain?0:Math.min(3.8,deep*.55))-.08;
  const boxes:Cut[]=passages??[{l:-width/2+inset,r:width/2-inset,t:-depth+inset,b:-inset}];
  const cutAt=(east:number,south:number)=>{
    const u=(east-x)*c-(south-z)*s, v=(east-x)*s+(south-z)*c;
    const cut=boxes.find(({l,t,r,b})=>u>l && u<r && v>t && v<b);
    return cut ? floor+(cut.low??0) : null;
  };
  const inside=(east:number,south:number)=>cutAt(east,south)!=null;
  return {id,from,to,x,z,c,s,turn,floor,boxes,inside,cutAt};
}

const bounds=([l,t,r,b]:readonly number[],w=0)=>({l:l-w,t:t-w,r:r+w,b:b+w});
const passageLevels=[
  level('casa-dos-melos-east',2026,9999,-28.6,72.4,344.3,83.8,20,14.5,0,false,[bounds([-9.59,-23.94,14.89,-8.86])]),
  level('jesus-college',1570,9999,96.8,-88.9,167.5,98.1,79.8,53,0,false,[bounds(jesusWest),bounds(jesusEast)]),
  ...([1640,1777,2026] as const).map((from,i)=>level('se-nova-cloister',from,[1777,2026,9999][i],
    126.3,-41,167.5,98.6,27.4,53.5,0,false,[bounds(reception,i===1?2.8:0)])),
  // The cut edges are open. Overlap both flights by 1 cm inside the
  // nave so the hill cannot rise through their shared edge at x=8.
  level('se-velha',1218,9999,-132.9,35.4,271.8,63.9,25.5,46,0,false,[
    {l:-8,t:-34.5,r:8,b:-4.5},{l:7.99,t:-32.1,r:12.75,b:-29.5},
    // The historic flight starts at the edge of the nave too.
    {l:7.99,t:-18.9,r:14.55,b:-16.3}
  ]),
];
export const collegeLevels=[
  level('sao-joao-cloister',1090,1600,18.9,-13.2,252,88.9,17.6,19.1,0,false,[
    {l:-8.8,t:-19.1,r:8.8,b:0}
  ]),
  // Inside faces of the cloister back walls, including the corner bays.
  // The hillside outside these walls remains at its surveyed height.
  level('se-velha-cloister',1218,9999,-116.2,65.8,265.7,67.6,33.4,31.8,0,false,[
    {l:-14.78,t:-30.88,r:16.18,b:0}
  ]),
  level('jesuits-refectory',1600,1772,165.7,-119.4,257.8,98.4,55,24),
  level('sao-paulo',1563,1889,44.3,143.8,349.5,100.5,51.4,30.8,8,true),
  level('trindade',1575,9999,40.2,232.2,347.6,90.7,78.8,28.6,0,false,[
    {l:WING,t:-32,r:CROSS,b:NORTH,low:YARD-.05},{l:walks[0],t:walks[1],r:walks[2],b:walks[3],low:CLOISTER-.05},
    {l:walks[2],t:DOOR-DOOR_HALF-.15,r:WEST,b:DOOR+DOOR_HALF+.15,low:DOOR_SILL-.05}
  ]),
  level('pedreira',1610,9999,-89.7,271,189.9,81.55,59.9,26.7,0,false,[
    {l:-3,t:-13.4,r:7.8,b:-1.8},{l:-17.65,t:-19,r:3.55,b:-16.7},
    {l:1.25,t:-16.7,r:3.55,b:-13.4},{l:-17.65,t:-25.15,r:-15.35,b:-19}
  ]),
  level('sao-boaventura',1678,1949,108.6,120.3,165.4,103.2,36,39,11),
  level('sao-paulo-eremita',1790,1949,146,119.8,345.3,104.4,29.3,23.4),
];

export const terrainLevels=[...collegeLevels,...passageLevels];
export const collegeCuts:GroundCut[]=[...privateCuts,...churchCuts,...norteCuts,...terrainLevels.flatMap(({from,to,x,z,c,s,floor,boxes})=>{
  const at=(u:number,v:number):P=>[x+c*u+s*v,z-s*u+c*v];
  // A deeper bottom of one box does not lower the others.
  return boxes.map(({l,t,r,b,low})=>({from,to,above:floor+(low??0)+.01,ring:[at(l,t),at(r,t),at(r,b),at(l,b)] as const}));
})];
