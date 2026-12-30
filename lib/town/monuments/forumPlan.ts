// Shared local frame of the forum, in metres above the gallery floor at 88.9 m.
// The axes follow the reconstruction in Silva 2015 II figs. 207–221.
// All breaks, heights and choices of surviving columns after antiquity are conjectural.
// Silva I p.321, O Forum de Aeminium p.75, relative to the upper walk.
export const PORTICO_LEVEL = -1.2;
export const BAY = 4.11;
export const AXIS = Array.from({ length: 12 }, (_, k) => -22.6 + BAY * k);
export const ZW = -5.4, ZE = -29.1, XS = 18.87;
export const WEST_PIERS = [5.7, 5.7, 5.7, 5.7, 2.4, 1.42, 0.59, 0.32, 0.78, 1.3, 1.88, 3.55] as const;
export const BACK_GAP = [-3.11, 3.11] as const;

// At the south end of each colonnade the return has its own axis.
// Zero means that the column is already gone in 650.
export const COURT_COLUMNS = [
  { z: ZW, heights: [4.2, 2.1, 1.5, 0, 0.7, 0, 2.7, 3.9] },
  { z: ZE, heights: [1.6, 4.8, 5.4, 1.9, 0.38, 0.32, 3.3, 1.2] },
].flatMap(({ z, heights }) => heights.map((height, i) => ({ x: i === 7 ? XS : AXIS[i + 3], z, height })));

// The worn approach to the sunken portico is carried forward from
// lateForum in the ruin phase. Survival of these treads is inferred.
export const ruinTreads=Array.from({length:5},(_,i)=>({
  a:-4.85+i*.42, b:-4.85+(i+1)*.42, level:-.06+(PORTICO_LEVEL+.06)*i/5,
}));

export const lateRooms = [[-25,-20.7],[-12.9,-8.8]] as const;
export const lateBases = [-1,1].flatMap(s=>Array.from({length:9},(_,i)=>i)
  .filter(i=>(i+s)%4!==0).map(i=>({x:s*21.75,z:-3.65-i*2.82,i})));
export const forumDice = (n: number) => { let k = Math.imul(n + 7, 0x2c1b3c6d); k = Math.imul(k ^ (k >>> 15), 0x297a2d39); return ((k ^ (k >>> 13)) >>> 0) / 2 ** 32; };

// Horizontal footprints of standing fragments in lateCourt and forumRuin.
// Keep the break at the back, the steps down and the space between bases.
type Footprint = readonly [number,number,number,number];
export const lateFragments:Footprint[]=[
  ...lateRooms.map(([a,b]):Footprint=>[-31,a-.3,-24.1,b+.3]),
  [30.3,-24,30.9,-5],[20,-24.3,30.6,-23.7],
  [-23,-27.4,-4.3,-26.8],[5.5,-27.4,16,-26.8],
  ...lateBases.map(({x,z}):Footprint=>[x-.31,z-.31,x+.31,z+.31]),
];
export const ruinFragments:Footprint[]=[
  [-31.1,-34.5,BACK_GAP[0],-33.65],[BACK_GAP[1],-34.5,31.1,-33.65],
  [-31.1,-34.4,-30.2,-2],[30.2,-34.4,31.1,-2],
  ...AXIS.map((x,i):Footprint=>[x-.61,-.85,x+.61,forumDice(i+40) > .5 ? .49 : 0]),
  ...COURT_COLUMNS.flatMap(({x,z,height},i):Footprint[]=>
    height && forumDice(i+5)>.5 ? [[x-.36,z-.36,x+.36,z+.36]] : []),
  ...[[-14.97,-30.5,-24.5],[-14.97,-22.5,-18.5],[-14.97,-12.5,-6.5],
      [23.2,-28.5,-24.5],[23.2,-10.5,-6.5]].map(([x,z,b]):Footprint=>[x,z,x+.6,b]),
];

// Conjectural survival of the east approach in 1000. Keep the 650 landing
// and 41 cm run. The later bank reaches the stair at about 86.6 m.
export const ruinApproach=Array.from({length:14},(_,i)=>({
  // Fan the buried courses around the foot where Rua do Loureiro
  // crosses the flight. Preserve the centre of each exposed tread.
  box:[-1.48-.34*Math.max(0,i-10),-35.7-.41*i,1.48+.34*Math.max(0,i-10),
    i ? -35.7-.41*Math.min(9,i-1) : -34.5] as Footprint,
  centre:i ? -35.7-.41*(i-.5) : -35.1,
  level:-.03-.18*i,
}));
