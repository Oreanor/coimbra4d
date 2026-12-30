// Compatibility exports for tools and tests that still use the original Coimbra entry point.
export { CITY_ORIGIN as FORUM, CEILING, NEAR_AT, NEAR_REACH, NEAR_ZOOM, RINGS } from '../cities/active.ts';
export { nearTiles, HOME, ringSide, FAR_PLANES, FAR_STEP } from './cityGrid.ts';
export { SNAPSHOTS, type Sheet, type Snapshot } from './snapshots.ts';
export type { Place, View, Trust } from '../cities/places.ts';
export { PLACES, VIEWS } from '../cities/active.ts';
