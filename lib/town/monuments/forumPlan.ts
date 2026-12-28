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
