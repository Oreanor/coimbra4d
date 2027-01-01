// Where the cells of the laser's grids lie (node_modules/.cache/coimbra-lidar/*.bin, made by sites/coimbra-timeline/data-in/lidar_grid.py): cell i, j covers WEST + i … + 1, NORTH + j … + 1.
// The survey lies 0.595 m west and 0.514 m south of the plots (ticket 1108). Grids made before that was known keep their cells and take the shift here, as their beginning;
// grids made since have moved points, and lidar_grid.py writes origin.json beside them, with no shift. So it is never counted twice.
import { existsSync, readFileSync } from 'node:fs';
const ROOT = new URL('../../', import.meta.url), MADE = new URL('node_modules/.cache/coimbra-lidar/origin.json', ROOT);
const [east, south] = JSON.parse(readFileSync(existsSync(MADE) ? MADE : new URL('sites/coimbra-timeline/data-in/lidar-shift.json', ROOT), 'utf8'));
export const WIDE = 5200, DEEP = 6200, WEST = -2200 + east, NORTH = -3000 + south;
/** The cell a place lies in, as a number in the grid. */
export const laserCell = (x, z) => Math.floor(z - NORTH) * WIDE + Math.floor(x - WEST);
