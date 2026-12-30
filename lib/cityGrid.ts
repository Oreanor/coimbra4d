import { tilesAround } from '../src/world3d/tiles/tilePlan.ts';
import { tileAt } from '../src/world3d/mercator.ts';
import { CITY_ORIGIN, NEAR_AT, NEAR_REACH, NEAR_ZOOM } from '../cities/active.ts';

export const nearTiles = () => tilesAround(NEAR_AT, NEAR_REACH, NEAR_ZOOM);
export const HOME = tileAt(CITY_ORIGIN[0], CITY_ORIGIN[1], NEAR_ZOOM);
/** points along a ring's side */
export const ringSide = ({ half, cells }: { half: number; cells: number }) => (2 * half + 1) * cells + 1;
/** Of each point: its height, and how much of the land there is wood, worked earth and water. */
export const FAR_PLANES = 5;
/** heights are kept in whole tenths of a metre */
export const FAR_STEP = 0.1;
