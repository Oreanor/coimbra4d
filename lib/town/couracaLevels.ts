import type { P } from './city.ts';
import type { GroundCut } from './groundCut.ts';

// The nursery walk and bank, LO-175360 ground returns. The outer strips
// taper below the coarse terrain outside the two ends of the greenhouse.
export const nurseryX=[72,76,101.5,104.5];
export const nurserySection=[
  [287,77.65],[289,77.63],[291.05,77.59],[295.25,77.48],
  [295.75,77.36],[296.25,77.18],[297.25,76.58],[298.25,76.03],
  [299.5,75.04],[300.5,74.38],[302,71]
] as const;

export function nurseryLevel(x:number,z:number) {
  if(x<nurseryX[0] || x>nurseryX[3] || z<nurserySection[0][0]) return null;
  for(let i=1;i<nurserySection.length;i++){
    const [b,h]=nurserySection[i];
    if(z>b) continue;
    const [a,y]=nurserySection[i-1];
    return y+(h-y)*(z-a)/(b-a)-Math.max(0,nurseryX[1]-x,(x-nurseryX[2])*4/3);
  }
  return null;
}

// Couraça de Lisboa 13. Coordinates along and out from the rear eave.
export const yard13 = {
  seed:580649868, x:-206.2, z:243.75, c:-5/Math.hypot(5,3.7), s:-3.7/Math.hypot(5,3.7),
  base:55.77, deck:58.22, gate:60.10, start:.92, run:.22, steps:23, landing:13,
  left:(v:number)=>-3.04+.09*Math.min(v,4.15), right:(v:number)=>3.04-.5*v
};

// Two measured surfaces and an estimated threshold towards the Travessa.
export function stair13(i:number) {
  const {base,deck,gate,steps,landing}=yard13;
  return i<=landing ? base+(deck-base)*i/landing : deck+(gate-deck)*(i-landing)/(steps-landing);
}

export function court13Level(x:number,z:number) {
  const {base,deck,gate,start,run,steps,left,right,c,s}=yard13;
  const u=(x-yard13.x)*c+(z-yard13.z)*s, v=(z-yard13.z)*c-(x-yard13.x)*s;
  if(v<0 || v>7.23 || u<left(v) || u>(v<=4.15?right(v):-1.57)) return null;
  if(u>=-1.57) return v<1.88?base:deck;
  if(v<start) return base;
  const i=1+Math.floor((v-start)/run);
  // Ease the outside landing into the coarser ground grid at the lane.
  return i<=steps ? stair13(i) : gate-.36*Math.max(0,v-6.45);
}

// The terrain grid interpolates across this enclosed yard. The cut ends
// under the retaining walls and the top landing, before the public lane.
const yardAt=(a:number,b:number):P=>[yard13.x+a*yard13.c-b*yard13.s,yard13.z+a*yard13.s+b*yard13.c];
// The west wall turns at 4.15 m from the eave, the east one at 4.09.
const yardStrip=(from:number,to:number,west:P,east:P):GroundCut=>({from:2026,to:2027,above:-1e4,
  ring:[yardAt(west[0],from),yardAt(east[0],from),yardAt(east[1],to),yardAt(west[1],to)]});
const cutWest=(b:number)=>-2.99+.09*Math.min(b,4.15), cutEast=(b:number)=>2.99-.5*b;
export const court13Cuts=[
  yardStrip(0,4.09,[cutWest(0),cutWest(4.09)],[cutEast(0),cutEast(4.09)]),
  yardStrip(4.09,4.15,[cutWest(4.09),cutWest(4.15)],[-1.62,-1.62]),
  yardStrip(4.15,6.35,[cutWest(4.15),cutWest(4.15)],[-1.62,-1.62]),
];
