import type { Box, P2 } from './medievalParts.ts';

export const FL: P2 = [-41.7, 0], FR: P2 = [32, -3.5], BR: P2 = [38.4, -84.1], BL: P2 = [-43.4, -80], RING = [FL, FR, BR, BL];
export const MID: P2 = [-3.7, -41.9], SOUTH: P2[] = [[-43.9, -55], [-43.4, -26.4]], WALK = 5.6, THICK = 2.5;
export type Round = { x: number; z: number; r: number };
export const NORTH: Round[] = [{ x: 38.9, z: -83.6, r: 2.9 }, { x: 37.2, z: -63, r: 2.7 }, { x: 35.4, z: -43.3, r: 2.2 }, { x: 34, z: -24, r: 2 }, { x: 32.2, z: -3.5, r: 2.5 }];
export const REST: Round[] = [{ x: -41.7, z: 0, r: 2.4 }, { x: -43.4, z: -80, r: 2.2 }, { x: -23, z: -82, r: 2.5 }, { x: -3.4, z: -83, r: 3 }, { x: 18.5, z: -83.6, r: 3.2 }];
export const at2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const GATE: [P2, P2] = [at2(FL, FR, 0.483), at2(FL, FR, 0.647)], RUNS: [P2, P2][] = [[FL, GATE[0]], [GATE[1], FR], [FR, BR], [BR, BL], [BL, FL]];

// Pimentel 2005, pp. 149–151, 221, 262, 282 and 347–348. On the south
// face the two early half-rounds divide 78.80 m into 25 / 27.8 / 26 m.
// The eastern one is inferred. Trench F records the rough western rebuild
// under Sesnando and its later rounding under Castilho. The year of the
// conquest separates our snapshots, not a dated building campaign.
export const earlySouth = [25, 52.8].map(distance => {
  const [x, z] = at2(BL, FL, distance / 78.8);
  return { x, z, r: 1.94 };
});
export const southBoxes = SOUTH.map(([x, z]): Box => [x - 1.9, z - 2, x + 1.4, z + 2]);
export function alcacovaPlan(year: number) {
  return {
    perimeter: RING, rounds: year < 1064 ? [...NORTH, ...REST, ...earlySouth] : [...NORTH, ...REST],
    squares: year < 1064 ? [] : southBoxes,
  };
}


// Inner ranges are parallel to the enclosure and inset 2.3 m.
export function strip(a: P2,b: P2,t0:number,t1:number,d0:number,d1:number): P2[] {
  const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);
  const p=(u:number,d:number):P2=>[a[0]+u*x-z*d/l,a[1]+u*z+x*d/l];
  return [p(t0,d0),p(t1,d0),p(t1,d1),p(t0,d1)];
}
export const gateMiddle = at2(GATE[0],GATE[1],.5);
const width = Math.hypot(GATE[0][0]-GATE[1][0],GATE[0][1]-GATE[1][1]);
export const gateBox=(l:number,r:number,t:number,b:number) => strip(GATE[0],GATE[1],.5+l/width,.5+r/width,t,b);
export const gateTreads=Array.from({length:18},(_,i)=>({w:1.82+i*.08,d:3.4+i*.34,y:-i*.17}));
export function palaceParts(id:string,year:number) {
  const rect=([l,t,r,b]:Box):P2[]=>[[l,t],[l,b],[r,b],[r,t]];
  if(id==='alcacova'){
    const {rounds,squares}=alcacovaPlan(year);
    return [...RUNS.map(([a,b])=>strip(a,b,0,1,-1.25,1.25)),...squares.map(rect),
      ...rounds.map(({x,z,r})=>Array.from({length:12},(_,i):P2=>[x+r*Math.cos(i*Math.PI/6),z+r*Math.sin(i*Math.PI/6)])),
      gateBox(-6,-1.48,-4.6,2.4),gateBox(1.48,6,-4.6,2.4)];
  }
  const range=(a:P2,b:P2,t0:number,t1:number,d:number)=>strip(a,b,t0,t1,-2.3-d,-2.3);
  if(id==='emirs-house')return [range(FR,BR,.12,.62,5.5),range(BR,BL,.3,.86,5.5),range(BL,FL,.2,.62,5),rect([-6.4,-46.4,6.4,-37.6])];
  const chapel=[rect([-12.7,-79.6,4.3,-70.5]),rect([4.3,-79.9,22.7,-70.3])];
  if(id==='royal-palace-first')return [...chapel,range(FR,BR,.12,.3,5),range(FR,BR,.33,.42,4.2),range(FR,BR,.47,.66,5)];
  if(id==='royal-palace')return [...chapel,range(FR,BR,.045,.955,6),range(BR,BL,.045,.2,6),
    range(FL,FR,.68,.94,6),range(FL,FR,.08,.46,6)];
}

// The courtyard stair descends along the north retaining wall. Sample
// the earth at its foot, not halfway up the flight on the rising bank.
export function castleFlight(length:number,drop:number) {
  const count=Math.min(24,Math.max(1,Math.ceil(drop/.21),Math.ceil((length-1.2)/.34)));
  return {count,run:(length-1.2)/count,rise:drop/count};
}

// The lower courses wrap the exposed outside of the north flight.
// Keep the upper flight straight alongside the wall.
export function castleSideLevel(k:number,count:number,j:number){
  // Return both ends towards the bank. The outermost course sits at
  // the measured foot, one riser below the last full-width tread.
  if(k<=0 || j<1 || j>4)return null;
  const level=count-4+Math.abs(k-(count-4))+j;
  return level<=count ? level : null;
}
