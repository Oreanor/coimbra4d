import { curtainSolids } from './fortPlan.ts';
import { APRON, footAt, oldWestWall, PARTS, STAIR, wallFrame, type Floor, type Outer } from './jerusalemAges30Plan.ts';
import { boundsAround, houseSolids, ROWS, rowEntries, sizeOf, type House } from './jerusalemAgesPlan.ts';
import { box, from, MOUNT_HEADING, mountPlace } from './jerusalemMountPlan.ts';
import { GATES, WALL, wallPiece, type GateFrame, type WallPiece } from './jerusalemWallsPlan.ts';
import { along, brokenTop, builder, entry, r2, roll, slab, type Broken } from './jerusalemYearsPlan.ts';
import type { PastLook } from './past.ts';
import type { P2 } from './rangePlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';
import { citadelGround, CITADEL_ZERO, citadelEntry, type Block } from './towerOfDavidPlan.ts';

// The town of the Madaba map, about 570: the great platform empty, its walls broken off at the top; the main street
// between two covered rows of columns; the Nea in the south; the northern gate with its square and column; one tower
// of Herod's palace left at the western gate. Metres, in the plan of the Mount (jerusalemMountPlan).

// ---- the platform: heights over its court ----
/** Where today's ways go through the platform's edge: there the wall is broken down to the court. */
export const BREACHES: readonly P2[] = [[-113.4, -215.4], [-113.4, -141.1], [-113.4, -59.3], [-113.4, -12.5], [-113.4, 5.8], [-113.4, 67.3], [20.4, -231], [67.3, -227.8], [191.4, -219.3]];
export const COURSE = 1.12, THICK = 2.6;
export type Stretch = Outer & { top: Broken[]; east: boolean };
export type Part570 = { id: string; zero: P2; walls: Stretch[]; floors: readonly Floor[] };
export const PARTS_570: readonly Part570[] = PARTS.map((p, i) => ({
  id: p.id.replace('@30', '@570'), zero: p.zero, floors: p.floors,
  walls: p.walls.map((w, k) => {
    const f = along(w.a, w.b), east = w.a[0] > 150 && Math.abs(f.u[1]) > 0.9, gaps = BREACHES.map(([x, z]) => [(x - w.a[0]) * f.u[0] + (z - w.a[1]) * f.u[1], Math.abs((x - w.a[0]) * f.u[1] - (z - w.a[1]) * f.u[0])]).filter(([s, d]) => d < 2 && s > 0 && s < f.l).map(([s]) => s);
    return { ...w, east, top: brokenTop(f.l, 11 + i * 3 + k, east ? 2.2 : 0.56, east ? 3.8 : 6.2, COURSE, gaps, (t) => footAt(w, t)) };
  }),
}));
/** What is left of the arch at the south-west corner: courses standing out of the wall over the street, [height, how far]. */
export const SPRINGERS = { z0: STAIR.north, z1: STAIR.z[1], rows: [[-11.2, 0.35], [-10.1, 0.95], [-9, 1.7]] } as const;
/** The bare rock in the middle, which a pilgrim of 333 mentions: ledges with steep faces towards the west and long backs to the east; [height, reach of its edge west, east, north, south of the middle]. */
export const ROCK = { at: [-7.4, 2.8] as P2, sides: 22, ledges: [[1, 11, 21, 15.5, 16.5], [1.9, 9.6, 16.4, 13, 13.6], [2.8, 8.6, 12, 10.6, 11.2], [3.7, 7.8, 8, 8.4, 9], [4.5, 7.2, 4, 6, 6.6]] } as const;
export const rockRing = (i: number): P2[] => Array.from({ length: ROCK.sides }, (_, k) => { const t = k * Math.PI * 2 / ROCK.sides, c = Math.cos(t), s = Math.sin(t), [, w, e, n, q] = ROCK.ledges[i], a = c < 0 ? w : e, b = s < 0 ? n : q, r = (1 / Math.hypot(c / a, s / b)) * (0.84 + roll(70 + i, k) * 0.3); return [r2(ROCK.at[0] + c * r), r2(ROCK.at[1] + s * r)]; });
/** Heaps of earth and rubble by the walls and the old porticoes: x, z, radius, height. */
export const HEAPS: readonly (readonly [number, number, number, number])[] = [[80.3, 235.4, 5, 1.8], [60.7, 215, 6.8, 2.3], [25.9, 219.6, 6.1, 2.2], [-105.3, 175.8, 3.7, 1.6], [-93, 218.3, 7.4, 2.3], [184.7, -155.8, 6.4, 2.1], [98.3, -215.5, 4.5, 1.8], [179, -109.6, 6.5, 2.5], [1.5, 231.9, 4.8, 2], [-79.4, -227.6, 5.9, 2.2], [-52.1, -227.9, 3.6, 2]];
/** What is left of the low step under the porticoes' front columns, from one point to another. */
export const STRIPS: readonly (readonly [number, number, number, number])[] = [[-97.8, 188, -97.8, 162], [-97.8, 146.4, -97.8, 130.8], [-97.8, 94.4, -97.8, 68.4], [-97.8, -4.4, -97.8, -9.6], [-97.8, -20, -97.8, -25.2], [-97.8, -103.2, -97.8, -113.6], [-97.8, -139.6, -97.8, -170.8], [-97.8, -212.4, -97.8, -222.8], [-8.9, -216.8, 12, -215.3], [22.5, -214.6, 33, -213.9], [127.1, -207.5, 137.5, -206.8], [182.6, -170.2, 181.5, -154.6], [180.3, -139, 179.9, -133.8], [178.4, -113, 178, -107.8], [177.6, -102.6, 177.2, -97.4], [176.4, -87, 176, -81.8], [168.7, 17, 167.2, 37.8], [164.9, 69, 163.7, 84.6], [162.9, 95, 161, 121], [159.8, 136.6, 157.5, 167.8], [156.8, 178.2, 154.4, 209.4], [-8.3, 215, 4.6, 215], [30.2, 215, 55.8, 215], [68.7, 215, 94.3, 215], [107.1, 215, 119.9, 215], [-91.6, 239.4, -85.2, 239.4], [-53.1, 239.4, -14.7, 239.4], [30.2, 239.4, 55.8, 239.4], [107.1, 239.4, 126.4, 239.4], [139.2, 239.4, 152, 239.4]];
/** Patches of the old paving: x, z, turn, so many slabs by so many. */
export const PATCHES: readonly (readonly [number, number, number, number, number])[] = [[-77.8, 25, 1, 6, 4], [26.8, -154.2, 6, 6, 2], [-55.5, 152.4, -5, 7, 4], [146.9, -178.9, -4, 7, 2], [-18.4, 172.4, -7, 3, 6], [-73.1, -109.1, -5, 4, 4], [-30.7, -25.8, -1, 4, 3], [82.2, -101.1, 0, 7, 2], [76.2, 126.1, -6, 4, 3], [22.7, 83.1, -7, 4, 2], [107.2, -162.1, 2, 7, 4], [136.2, -104.8, 6, 7, 2], [42.8, -69.2, 2, 7, 3], [124.6, 161.2, -7, 5, 6], [-75.8, -13.3, -1, 5, 4], [41.8, -195.8, 5, 8, 6]];
/** What lies about: x, z, turn (degrees), 0 a block, 1 a stump standing, 2 a fallen shaft, 3 a drum lying; half its length and width (or the radius), its height. */
// (by city/ruins.mjs: thrown at random along the old porticoes and walls, 2 m and more clear of today's walks)
export const LYING: readonly (readonly [x: number, z: number, turn: number, kind: number, a: number, b: number, h: number])[] = [
  [-105.6, 208.8, 0, 1, 0.6, 0.6, 2.2], [-105.6, 188, 0, 1, 0.6, 0.6, 1.6], [-97.8, 151.6, 0, 1, 0.6, 0.6, 0.7], [-97.8, 130.8, 0, 1, 0.6, 0.6, 1.4], [-97.8, 120.4, 0, 1, 0.6, 0.6, 0.6],
  [-105.6, -20, 0, 1, 0.6, 0.6, 3.3], [-97.8, -40.8, 0, 1, 0.6, 0.6, 1.2], [-97.8, -66.8, 0, 1, 0.6, 0.6, 3.5], [-105.6, -82.4, 0, 1, 0.6, 0.6, 1], [-105.6, -124, 0, 1, 0.6, 0.6, 0.6],
  [-97.8, -165.6, 0, 1, 0.6, 0.6, 1.1], [-35, -226.4, 0, 1, 0.6, 0.6, 1.3], [-29.8, -218.2, 0, 1, 0.6, 0.6, 0.9], [-19.3, -217.5, 0, 1, 0.6, 0.6, 3.7], [1.6, -216.1, 0, 1, 0.6, 0.6, 1.1],
  [33, -213.9, 0, 1, 0.6, 0.6, 1.2], [48.6, -220.7, 0, 1, 0.6, 0.6, 2.1], [53.9, -220.3, 0, 1, 0.6, 0.6, 0.6], [74.8, -218.9, 0, 1, 0.6, 0.6, 2.8], [111.4, -208.6, 0, 1, 0.6, 0.6, 2.2],
  [121.9, -207.9, 0, 1, 0.6, 0.6, 1.5], [158.5, -213.2, 0, 1, 0.6, 0.6, 2.2], [168.9, -204.7, 0, 1, 0.6, 0.6, 1.6], [192, -191, 0, 1, 0.6, 0.6, 1.2], [183.4, -180.6, 0, 1, 0.6, 0.6, 1.4],
  [188.9, -149.4, 0, 1, 0.6, 0.6, 3.1], [184.2, -87, 0, 1, 0.6, 0.6, 1.5], [170.6, -9, 0, 1, 0.6, 0.6, 2.4], [169.9, 1.4, 0, 1, 0.6, 0.6, 2.5], [168.3, 22.2, 0, 1, 0.6, 0.6, 0.6],
  [166.8, 43, 0, 1, 0.6, 0.6, 2.3], [166, 53.4, 0, 1, 0.6, 0.6, 1], [164.9, 69, 0, 1, 0.6, 0.6, 2.4], [162.9, 95, 0, 1, 0.6, 0.6, 3.2], [167.3, 141.8, 0, 1, 0.6, 0.6, 1.7],
  [-91.6, 239.4, 0, 1, 0.72, 0.72, 0.6], [-85.2, 215, 0, 1, 0.72, 0.72, 1.6], [-59.5, 215, 0, 1, 0.72, 0.72, 0.8], [-40.3, 225, 0, 1, 0.72, 0.72, 3.4], [-33.9, 215, 0, 1, 0.72, 0.72, 2.3],
  [-33.9, 225, 0, 1, 0.72, 0.72, 3.8], [-27.5, 215, 0, 1, 0.72, 0.72, 0.6], [-27.5, 225, 0, 1, 0.72, 0.72, 0.6], [-21.1, 215, 0, 1, 0.72, 0.72, 0.6], [-14.7, 225, 0, 1, 0.72, 0.72, 0.8],
  [-1.8, 225, 0, 1, 0.72, 0.72, 3.5], [4.6, 239.4, 0, 1, 0.72, 0.72, 0.7], [17.4, 215, 0, 1, 0.72, 0.72, 5.1], [17.4, 239.4, 0, 1, 0.72, 0.72, 4.5], [43, 215, 0, 1, 0.72, 0.72, 5.7],
  [43, 239.4, 0, 1, 0.72, 0.72, 5.6], [55.8, 225, 0, 1, 0.72, 0.72, 1.8], [62.3, 239.4, 0, 1, 0.72, 0.72, 0.8], [81.5, 215, 0, 1, 0.72, 0.72, 0.7], [87.9, 225, 0, 1, 0.72, 0.72, 2.3],
  [100.7, 225, 0, 1, 0.72, 0.72, 3.3], [107.1, 215, 0, 1, 0.72, 0.72, 0.6], [107.1, 225, 0, 1, 0.72, 0.72, 0.7], [113.5, 225, 0, 1, 0.72, 0.72, 2.9], [132.8, 225, 0, 1, 0.72, 0.72, 2.4],
  [145.6, 215, 0, 1, 0.72, 0.72, 0.6], [152, 239.4, 0, 1, 0.72, 0.72, 4.6], [36.2, -224.3, 52, 2, 2.2, 0.58, 1.1], [-95.7, -234.8, 40, 2, 3.35, 0.58, 1.1], [126.1, 227.2, 75, 2, 1.7, 0.58, 1.1],
  [166.7, 101, 168, 2, 2.35, 0.58, 1.1], [9.5, -225.3, 55, 2, 2.9, 0.58, 1.1], [160, 42.2, 100, 2, 2.4, 0.58, 1.1], [-86.4, 237.4, 79, 2, 3.35, 0.58, 1.1], [153.3, -200.4, 170, 2, 1.9, 0.58, 1.1],
  [153.2, 165.1, 122, 2, 2.1, 0.58, 1.1], [-90.5, -66.8, 63, 2, 1.6, 0.58, 1.1], [90.6, 236.9, 90, 2, 3.15, 0.58, 1.1], [86.9, -220.1, 152, 2, 2.7, 0.58, 1.1],
  [151.6, 198.5, 145, 2, 2.25, 0.58, 1.1], [149.1, 191, 151, 2, 1.7, 0.58, 1.1], [175, -32.7, 115, 2, 2.6, 0.58, 1.1], [-72.4, 218.3, 19, 2, 3, 0.58, 1.1], [191.2, -184.1, 132, 2, 2.95, 0.58, 1.1],
  [-92.3, 99.8, 149, 2, 1.7, 0.58, 1.1], [109.6, 231.2, 106, 2, 1.8, 0.58, 1.1], [83.7, 241.2, 38, 2, 2.15, 0.58, 1.1], [170.1, 139.1, 105, 2, 1.75, 0.58, 1.1],
  [177.7, -101.4, 25, 2, 2.45, 0.58, 1.1], [164.8, -11, 165, 2, 3.25, 0.58, 1.1], [41.9, 222.4, 160, 2, 2.5, 0.58, 1.1], [-7.9, -214.3, 147, 2, 1.4, 0.58, 1.1], [-89.5, 229, 112, 2, 2.55, 0.58, 1.1],
  [6.5, 235.2, 37, 0, 0.45, 0.6, 1.1], [-70.4, -230.4, 71, 0, 0.9, 0.4, 0.5], [-77.3, -222.7, 176, 0, 1.85, 0.4, 1.2], [93, -219.2, 127, 0, 0.6, 0.65, 0.9], [-30.1, 243.6, 112, 0, 1.75, 0.45, 0.7],
  [181, -152.2, 174, 0, 0.5, 0.45, 1.1], [102.1, -213.6, 38, 0, 0.45, 0.6, 1.1], [121.8, 218.7, 170, 0, 0.8, 0.55, 1.1], [183.7, -150.1, 146, 0, 0.45, 0.65, 0.8], [150, 133.9, 85, 3, 0.5, 0.58, 1.1],
  [-8.8, 65.4, 44, 0, 1.75, 0.7, 0.8], [25.3, 45.9, 134, 0, 1.15, 0.5, 0.7], [-9.1, 221.8, 5, 0, 0.7, 0.65, 0.8], [-109.1, -23.5, 174, 0, 1.3, 0.6, 0.9], [84.6, 107.6, 104, 0, 0.8, 0.45, 0.8],
  [133.8, 140.2, 24, 0, 0.55, 0.6, 0.6], [-54.9, -229.8, 152, 0, 0.5, 0.45, 0.7], [-104.8, 214.2, 112, 0, 1.5, 0.45, 1.2], [21.9, 215.2, 112, 0, 0.75, 0.4, 1], [-1.7, 229.1, 123, 0, 0.45, 0.55, 0.6],
  [52.5, 219.4, 62, 0, 1.7, 0.6, 0.7], [79.5, 230.7, 132, 0, 0.95, 0.6, 1.2], [108.8, 64.4, 88, 0, 0.5, 0.5, 0.5], [175.2, -206.5, 104, 0, 1.55, 0.5, 0.8], [170.8, -105.5, 138, 0, 0.45, 0.5, 1],
  [-93.8, 208.5, 175, 0, 1.8, 0.6, 0.8], [36.2, 115, 97, 0, 0.55, 0.6, 0.7], [65.8, -100, 144, 3, 0.5, 0.58, 1.1], [-20.2, -70.8, 84, 0, 0.65, 0.4, 1.2], [-106.7, 179.7, 129, 0, 0.95, 0.35, 1.1],
  [-79.9, 214.2, 62, 0, 1.85, 0.45, 1], [102.3, -219.7, 94, 0, 1.25, 0.65, 0.8], [176.1, -158.6, 130, 3, 0.5, 0.58, 1.1], [187.8, -162.4, 103, 0, 0.6, 0.6, 0.8], [-97.8, 211.4, 33, 0, 0.5, 0.6, 0.6],
  [179, -160.5, 5, 0, 1.3, 0.65, 0.7], [186.4, -109.3, 51, 3, 0.5, 0.58, 1.1], [-72.4, -226.7, 110, 0, 0.8, 0.45, 1.1], [164.1, 92.9, 170, 0, 0.8, 0.35, 1], [-96.7, -75.6, 20, 0, 0.45, 0.65, 0.9],
  [-108.7, 48.9, 56, 3, 0.5, 0.58, 1.1], [170.6, -109.3, 84, 0, 1.2, 0.65, 0.6], [-14, 165.4, 179, 0, 0.6, 0.6, 0.7], [93.6, 214.7, 101, 0, 0.85, 0.6, 0.8], [117.7, -208.7, 177, 0, 0.5, 0.5, 1],
  [31.6, 216.2, 171, 0, 1.8, 0.4, 0.7], [-71.4, 97.8, 109, 0, 1, 0.45, 1.2], [124.7, 5.9, 29, 0, 0.55, 0.45, 0.7], [48.6, 238.5, 134, 0, 0.45, 0.45, 0.6], [-50.7, -231.4, 128, 0, 0.8, 0.6, 0.9],
  [-99.3, 226.4, 141, 0, 1, 0.35, 1.1], [-85.7, -223.8, 79, 3, 0.5, 0.58, 1.1], [54.3, 215.5, 3, 0, 0.55, 0.45, 0.8], [104.4, -212.8, 142, 0, 0.55, 0.5, 1.1], [192.5, -172, 66, 0, 0.55, 0.55, 1.1],
  [39.6, -43.5, 121, 0, 0.9, 0.55, 1], [-25.2, 96, 165, 0, 0.45, 0.65, 0.9], [-95.8, 211.3, 108, 0, 0.5, 0.35, 0.6], [74.2, 240.4, 175, 0, 1.7, 0.45, 1.1], [-108.3, 129.7, 129, 0, 0.8, 0.6, 1.1],
  [-98.1, 214.9, 155, 0, 0.6, 0.65, 0.6], [51.5, 228.3, 8, 0, 1.7, 0.45, 1.2], [-52.3, 234.1, 144, 0, 1.1, 0.35, 1], [-49.4, -226.5, 15, 0, 0.7, 0.5, 0.7], [6.9, 231.1, 88, 0, 0.5, 0.4, 0.6],
  [65.1, 224.5, 174, 0, 1.5, 0.35, 0.9], [180.5, -145.1, 48, 0, 0.85, 0.4, 0.9], [-20.1, -210.4, 53, 0, 1.55, 0.5, 0.9], [178.3, -39.3, 11, 0, 0.55, 0.45, 0.8],
  [-37.2, 230.1, 131, 0, 0.45, 0.5, 0.9], [57.6, 206.9, 48, 3, 0.5, 0.58, 1.1], [-107.5, -2.2, 45, 3, 0.5, 0.58, 1.1], [7.3, 228.6, 142, 0, 0.85, 0.45, 0.9], [167.9, 170.3, 108, 0, 0.45, 0.45, 0.9],
  [-106.7, -163.1, 27, 0, 0.9, 0.55, 1.1], [185, -156, 59, 0, 0.85, 0.35, 1.2], [-49.7, 236.2, 103, 0, 0.55, 0.55, 0.5], [-69.5, -121.4, 130, 0, 1, 0.65, 0.9], [-103.2, 174.2, 54, 3, 0.5, 0.58, 1.1],
  [75, 235, 108, 0, 0.9, 0.6, 1.1], [-103.7, 223.6, 12, 0, 1, 0.4, 1], [-91.5, 154.3, 55, 0, 1.9, 0.6, 0.7], [59.9, 222.2, 95, 0, 0.5, 0.35, 1], [70.5, 219.6, 73, 0, 1.95, 0.65, 1.2],
  [80.4, 227.6, 142, 0, 0.45, 0.65, 0.7], [32.3, 227.7, 151, 3, 0.5, 0.58, 1.1], [-83.7, -231.3, 82, 0, 0.55, 0.55, 0.7], [19.2, 243.8, 156, 0, 0.5, 0.45, 1], [65.4, 218.4, 73, 0, 1.05, 0.4, 0.7],
  [0.9, 237.6, 124, 0, 1.1, 0.4, 0.9], [102.7, -211.4, 180, 0, 0.45, 0.4, 0.6], [37.8, 209.3, 4, 0, 1.45, 0.4, 1.1], [45.1, 163.1, 51, 0, 1.9, 0.4, 1.1], [-32.8, -230.7, 154, 3, 0.5, 0.58, 1.1],
  [3.3, 211.1, 144, 3, 0.5, 0.58, 1.1], [78.3, -207.4, 153, 3, 0.5, 0.58, 1.1], [-47.7, -230.2, 138, 0, 1.5, 0.7, 0.9], [192.5, -160.8, 36, 0, 0.6, 0.55, 0.7],
  [-109.1, -195.2, 139, 0, 1.45, 0.5, 0.7], [-78.5, -226.2, 171, 0, 0.5, 0.4, 0.8], [28.5, 215.1, 80, 0, 0.45, 0.5, 0.9], [181.9, -148.2, 131, 0, 1, 0.55, 0.6], [110.1, 86.1, 70, 0, 0.6, 0.4, 1],
  [-24.3, 52.6, 157, 3, 0.5, 0.58, 1.1], [-54.9, -227.4, 42, 0, 0.6, 0.65, 0.7], [128.1, -161.6, 3, 3, 0.5, 0.58, 1.1], [56.9, -74.7, 155, 3, 0.5, 0.58, 1.1], [-109.4, 174.9, 74, 0, 0.95, 0.55, 0.6],
  [177.1, -115.5, 40, 0, 1.2, 0.55, 0.6], [188.7, -146.5, 117, 0, 0.95, 0.55, 0.7], [127.8, 31.7, 111, 0, 1.3, 0.65, 0.9], [180, -157.6, 175, 0, 0.7, 0.4, 0.7], [141.5, -210, 78, 0, 1.45, 0.45, 1],
  [137.5, -215.4, 149, 0, 0.5, 0.65, 0.6], [9.9, -214, 174, 3, 0.5, 0.58, 1.1], [21.4, -160.9, 9, 0, 1.6, 0.6, 0.6], [107.1, 243.6, 45, 0, 0.5, 0.45, 0.9], [-40, 221.7, 112, 0, 0.6, 0.6, 0.5],
  [14.7, 216.9, 139, 0, 0.55, 0.35, 0.5], [97.4, 152.3, 166, 0, 1.9, 0.4, 1], [28.5, 228.2, 30, 0, 0.85, 0.4, 1.1], [19.1, 226.1, 122, 0, 0.75, 0.4, 0.8], [-109.1, 177.9, 98, 0, 0.45, 0.55, 0.8],
  [-94.9, 234.6, 72, 0, 0.5, 0.6, 0.7], [133.1, -28, 19, 0, 1.05, 0.6, 0.6], [-105.3, -73.2, 149, 0, 1.2, 0.55, 0.5], [-3.5, 235.7, 54, 0, 0.55, 0.65, 0.8], [-89.5, 61.9, 103, 0, 1.15, 0.35, 0.9],
  [125.1, 95.2, 85, 3, 0.5, 0.58, 1.1], [-18.4, 89.5, 34, 0, 1.4, 0.65, 0.6], [1, 226.5, 177, 0, 1, 0.45, 0.6], [-54.4, -223.3, 169, 0, 0.9, 0.65, 0.8], [-98.1, 186.2, 26, 0, 1.35, 0.4, 0.7],
  [-108.6, 27.1, 67, 0, 0.6, 0.4, 0.5], [179.8, -124.3, 108, 0, 1.4, 0.4, 0.6], [50.7, -212.1, 119, 0, 1.8, 0.7, 0.8], [-55, 97, 37, 0, 0.45, 0.4, 0.7], [-86.7, 112, 146, 0, 1.55, 0.6, 1],
  [-86.7, -232, 169, 0, 1.1, 0.55, 1], [180, -136.3, 171, 0, 1.8, 0.5, 0.9], [-64.7, -233.9, 84, 0, 0.6, 0.4, 1], [69.6, 209, 146, 0, 0.75, 0.65, 1], [-97.2, -26.5, 27, 0, 1.05, 0.55, 0.5],
  [156.3, 158.4, 60, 0, 0.45, 0.5, 1.2], [191.7, -150.7, 13, 0, 0.8, 0.45, 1], [126.7, 236, 150, 0, 0.75, 0.5, 0.9], [-67.1, -231.9, 30, 0, 0.5, 0.6, 0.8], [-102.6, 21.7, 165, 0, 1.35, 0.35, 0.5],
  [21.9, 227.7, 20, 0, 1.2, 0.45, 1], [36.8, -119.1, 77, 0, 0.45, 0.6, 0.5],
];
/** The piece of the platform nearest to a thing on it. */
const pieceOf = (x: number, z: number) => PARTS_570.reduce((m, p, i) => Math.hypot(PARTS_570[m].zero[0] - x, PARTS_570[m].zero[1] - z) <= Math.hypot(p.zero[0] - x, p.zero[1] - z) ? m : i, 0);
const on = (id: string) => ([x, z]: readonly number[]) => PARTS_570[pieceOf(x, z)].id === id;
export const lyingOn = (id: string) => LYING.filter(on(id)), heapsOn = (id: string) => HEAPS.filter(on(id)), stripsOn = (id: string) => STRIPS.filter(on(id)), patchesOn = (id: string) => PATCHES.filter(on(id));
/** A heap's outline at a part of its height, uneven. */
export const heapRing = ([x, z, r]: (typeof HEAPS)[number], k: number, n = 11): P2[] => Array.from({ length: n }, (_, i) => { const a = i * Math.PI * 2 / n, q = r * k * (0.82 + roll(Math.round(x * 3 + z), i) * 0.36); return [r2(x + Math.cos(a) * q), r2(z + Math.sin(a) * q)]; });
export const STEP_LEFT = 0.26;

/** Low steps before the breach by the north-eastern corner, where the ground outside lies lower. */
export const apronOf = (p: Part570) => p.id === 'western_wall@570-north-east' ? APRON : [];
export const apronRing = (d0: number, d1: number): P2[] => { const w = PARTS_570[3].walls[0], f = along(w.a, w.b), g = w.top.filter((q) => q.gap && q.s0 < 30), s0 = g[0].s0, s1 = g[g.length - 1].s1; return [f.at(s0, d1), f.at(s1, d1), f.at(s1, d0), f.at(s0, d0)]; };
/** The bounds with the patches of paving, which have no solids. */
const wider = (p: Part570, e: Landmark): Landmark => { const [x0, y0, z0, x1, y1, z1] = e.bounds, q = patchesOn(p.id), x = q.map((o) => o[0] - p.zero[0]), z = q.map((o) => o[1] - p.zero[1]), bounds: Landmark['bounds'] = [Math.min(x0, ...x.map((v) => r2(v - 8))), y0, Math.min(z0, ...z.map((v) => r2(v - 8))), Math.max(x1, ...x.map((v) => r2(v + 8))), y1, Math.max(z1, ...z.map((v) => r2(v + 8)))]; return { ...e, bounds, dimensionsMeters: sizeOf(bounds) }; };
function platformSolids(p: Part570): LandmarkSolid[] {
  const { out, down } = builder(p.zero);
  for (const [ring, foot] of p.floors) down(ring, foot, 0.04);
  for (const w of p.walls) {
    const f = wallFrame(w), foot = (s: number) => Math.min(-0.2, footAt(w, s / f.l));
    // four stones together, the ways through by themselves
    for (let i = 0; i < w.top.length;) { let j = i + 1; while (j < w.top.length && j - i < 4 && w.top[j].gap === w.top[i].gap) j++; const run = w.top.slice(i, j), s0 = run[0].s0, s1 = run[run.length - 1].s1; down([f.at(s0, 0), f.at(s1, 0), f.at(s1, -THICK), f.at(s0, -THICK)], foot((s0 + s1) / 2), w.top[i].gap ? 0.04 : run.reduce((a, q) => a + q.top, 0) / run.length); i = j; }
  }
  for (const [d0, d1, top] of apronOf(p)) down(apronRing(d0, d1), -2, top);
  for (const q of heapsOn(p.id)) for (const [k, t] of [[0.95, 0.3], [0.72, 0.7], [0.4, 1]]) down(heapRing(q, k), -0.3, q[3] * t);
  for (const [ax, az, bx, bz] of stripsOn(p.id)) { const f = along([ax, az], [bx, bz]); down([f.at(0, 0.75), f.at(f.l, 0.75), f.at(f.l, -0.75), f.at(0, -0.75)], -0.3, STEP_LEFT); }
  for (const [x, z, turn, kind, a, b, h] of lyingOn(p.id)) down(kind === 1 ? slab(x, z, a * 0.9, a * 0.9) : slab(x, z, a, b, turn), -0.2, h);
  return out;
}

// ---- the northern gate, the walls beside it, the square ----
/** The gate of Hadrian's time under today's: a high middle arch and a low one on either side; [middle, half, springing, rise]; the half columns, the cornice, the top, how deep. */
export const GATE = { mid: [0, 2.6, 4.4, 2.6], sides: [[-6.4, 1.18, 3.67, 1.18], [6.4, 1.18, 3.67, 1.18]], posts: [-9, -4, 4, 9], cornice: 9.6, top: 12.4, depth: 5.2, tower: 15.4 } as const;
/** The walls of that time where the later ones were built on them: both sides of the gate, west to the bend, east almost to Herod's Gate. */
const PLAIN = { n: wallPiece('jerusalem_walls', true), e: wallPiece('jerusalem_walls_herods_gate', true) };
const EAST_END = -119 - PLAIN.e.zero[0];
export const GATE_WALLS: WallPiece = PLAIN.n;
export const NORTH_WALLS: WallPiece = { ...PLAIN.e, gates: [], towers: PLAIN.e.towers.filter((t) => t.ring[0][0] < EAST_END), curtains: PLAIN.e.curtains.filter(({ wall }) => wall.line.every(([x]) => x < EAST_END)) };
export const gateFrame570 = (): GateFrame => GATE_WALLS.gates[0].frame;
export const FLANK = GATES(true).damascus.flank!;
export const wallsOf = (p: WallPiece): LandmarkSolid[] => [...p.towers.map((t): LandmarkSolid => ({ rings: [t.ring], base: WALL.foot, top: r2(t.h + WALL.mh), lift: t.lift })), ...p.curtains.flatMap(({ wall }) => curtainSolids(wall, p.ground, 60))];
function gateSolids570(): LandmarkSolid[] {
  const { frame: f, lift } = GATE_WALLS.gates[0], G = GATE, out: LandmarkSolid[] = [], H = f.half, add = (u0: number, u1: number, base: number, top: number, d0 = -G.depth, d1 = 0) => out.push({ rings: [[f.at(u0, d1), f.at(u1, d1), f.at(u1, d0), f.at(u0, d0)]], base: r2(base), top: r2(top), lift });
  const [a, b] = G.sides, [, m] = G.mid;
  for (const [u0, u1] of [[-H, a[0] - a[1]], [a[0] + a[1], -m], [m, b[0] - b[1]], [b[0] + b[1], H]]) add(u0, u1, -4, G.top);
  add(-m, m, G.mid[2] + G.mid[3] * 0.7, G.top); for (const [u, h, s, r] of G.sides) add(u - h, u + h, s + r * 0.7, G.top);
  for (const [u0, u1, d0, d1] of FLANK) add(u0, u1, -6, G.tower, d0, d1);
  return out;
}
/** The column on the square: its place, the steps [half, top], the shaft's foot, radius and top. */
export const COLUMN = { at: [-385.5, -458.5] as P2, zero: [-380, -450] as P2, level: 758.83, steps: [[2.4, 0.35], [1.95, 0.7], [1.5, 1.05]], die: [1.05, 3.1], r: 0.86, top: 15.4 } as const;

// ---- the streets with columns ----
/** A row of columns along a street with a roof leaning on a wall behind: from a to b with the street on the right; how deep, the ground over the sea under each column and behind it. */
export type Row = { street: string; a: P2; b: P2; depth: number; front: readonly number[]; back: readonly number[] };
export const ROWS_570: readonly Row[] = [
  // (by city/rows570.mjs: beside today's lanes, more than 2 m from their middles; the ground as the game draws it)
  { street: 'cardo', a: [-420.09,-37.49], b: [-417.47,-62.65], depth: 4.4, front: [761.4,761.4,761.5,761.5,761.6,761.7,761.7], back: [761.6,761.6,761.7,761.7,761.8,761.9,761.9] },
  { street: 'cardo', a: [-425.1,2.15], b: [-420.16,-36.94], depth: 4.4, front: [761.6,761.5,761.4,761.4,761.3,761.3,761.3,761.3,761.4,761.4,761.4], back: [761.7,761.7,761.6,761.6,761.5,761.5,761.5,761.5,761.5,761.6,761.6] },
  { street: 'cardo', a: [-428.37,27.94], b: [-425.73,7.11], depth: 0.8, front: [762.2,762,761.8,761.8,761.7,761.6], back: [762.2,762,761.9,761.8,761.7,761.7] },
  { street: 'cardo', a: [-403.67,-78.81], b: [-405.07,-65.38], depth: 1.2, front: [761.5,761.4,761.3,761.2], back: [761.4,761.3,761.3,761.2] },
  { street: 'cardo', a: [-405.69,-59.41], b: [-407.76,-39.52], depth: 3.6, front: [761.2,761.1,761,761,760.9,760.9], back: [761,760.9,760.9,760.8,760.8,760.7] },
  { street: 'cardo', a: [-410.83,-14.7], b: [-412.9,1.67], depth: 0.9, front: [760.9,760.9,760.9,761,761.1], back: [760.8,760.8,760.9,761,761] },
  { street: 'cardo', a: [-413.4,5.64], b: [-415.41,21.52], depth: 3.6, front: [761.1,761.2,761.2,761.3,761.4], back: [761,761,761.1,761.2,761.2] },
  { street: 'cardo', a: [-415.41,21.52], b: [-418.67,47.31], depth: 2, front: [761.4,761.5,761.6,761.8,761.9,762,762.2,762.3], back: [761.3,761.4,761.6,761.7,761.8,762,762.1,762.2] },
  { street: 'cardo', a: [-418.8,48.3], b: [-420.55,62.19], depth: 3.6, front: [762.4,762.5,762.6,762.8,763], back: [762.2,762.3,762.5,762.6,762.8] },
  { street: 'south', a: [-482.47,273.36], b: [-478.18,253.83], depth: 2.6, front: [771.2,771.2,771.2,771.1,771.1,771.1], back: [771.4,771.4,771.4,771.3,771.3,771.3] },
  { street: 'valley', a: [-282.56,-296.02], b: [-274.66,-280.97], depth: 4.4, front: [751.8,751.6,751.4,751.1,751], back: [752,751.8,751.6,751.3,751.1] },
  { street: 'valley', a: [-296.93,-316.86], b: [-287.12,-304.22], depth: 4.4, front: [752.6,752.5,752.3,752.1,752], back: [752.6,752.5,752.4,752.2,752.2] },
  { street: 'valley', a: [-274.61,-267.44], b: [-289.96,-296.66], depth: 1.9, front: [750.9,751,751,751,751.1,751.1,751.4,751.5,751.6], back: [750.9,751,751.1,751.1,751.1,751.1,751.3,751.4,751.6] },
  { street: 'square', a: [-373.92,-439.22], b: [-379.82,-451.03], depth: 3.4, front: [758.3,758.5,758.7,758.8], back: [758.3,758.5,758.7,758.7] },
  { street: 'square', a: [-371.08,-431.54], b: [-373.89,-439.13], depth: 3, front: [758,758.1,758.3], back: [758.1,758.1,758.3] },
];
export const STREETS: Record<string, { zero: P2; level: number }> = { cardo: { zero: [-415, -10], level: 761.03 }, south: { zero: [-480, 264], level: 771.11 }, valley: { zero: [-285, -290], level: 751.44 }, square: { zero: COLUMN.zero, level: COLUMN.level } };
/** A column's height, the beam over it, how steep the roof is, how far it hangs over, the wall's thickness. */
export const ROOF = { column: 5, beam: 0.62, slope: 0.34, eaves: 0.4, wall: 0.4 } as const;
/** A row's heights over its piece's level: the beam's underside, the roof at the front and at the wall. */
export const rowHeights = (r: Row) => { const cap = Math.max(...r.front) + ROOF.column - STREETS[r.street].level; return { cap, low: cap + ROOF.beam, high: cap + ROOF.beam + r.depth * ROOF.slope }; };
function rowSolids(r: Row, o: P2): LandmarkSolid[] {
  const { out, down, over } = builder(o), f = along(r.a, r.b), n = r.front.length - 1, L = STREETS[r.street].level, y = rowHeights(r);
  r.front.forEach((g, i) => down(slab(...f.at(f.l * i / n), 0.44, 0.44, Math.atan2(f.u[1], f.u[0]) * 180 / Math.PI), g - L - 0.3, y.cap));
  for (let i = 0; i < n; i += 3) { const j = Math.min(n, i + 3), s0 = f.l * i / n, s1 = f.l * j / n; down([f.at(s0, -r.depth), f.at(s1, -r.depth), f.at(s1, -r.depth - ROOF.wall), f.at(s0, -r.depth - ROOF.wall)], Math.min(...r.back.slice(i, j + 1)) - L - 0.4, y.high + 0.3); }
  over([f.at(0, 0.45), f.at(f.l, 0.45), f.at(f.l, -r.depth), f.at(0, -r.depth)], y.cap, (y.low + y.high) / 2 + 0.1);
  return out;
}
const rowsOf = (street: string) => ROWS_570.filter((r) => r.street === street);
const stripOf = (r: Row, o: P2): P2[] => { const f = along(r.a, r.b); return from(o, [f.at(0, 0.6), f.at(f.l, 0.6), f.at(f.l, -r.depth - 0.4), f.at(0, -r.depth - 0.4)]); };
function columnSolids(): LandmarkSolid[] { const { out, down, over } = builder(COLUMN.zero), C = COLUMN; for (const [h, top] of C.steps) down(slab(...C.at, h, h, 12), -0.6, top); over(slab(...C.at, C.die[0], C.die[0], 12), 1, C.die[1]); over(slab(...C.at, C.r, C.r, 12), C.die[1], C.top); return out; }

// ---- the Nea ----
/** The church's own frame: x to the east along its middle line, z to the south; its middle on the plan, its turn there (degrees). */
export const NEA_PLACE = { at: [-427.4, 440.8] as P2, turn: 8 } as const;
/** West and east ends, half its width; the porch before the west; the hall's west wall; half the nave; the apse; the floor, eaves and ridges over the ground before the west doors. */
export const NEA = { x0: -50, x1: 50, half: 24, porch: 3.6, hall: -44, nave: 7.8, apse: 7, floor: 0.4, narthex: 8.2, low: 10.6, high: 16, eaves: 21.6, ridge: 26.6, conch: 15.4, foot: -31 } as const;
function neaSolids(): LandmarkSolid[] {
  const N = NEA, out: LandmarkSolid[] = [], add = (ring: P2[], base: number, top: number) => out.push({ rings: [ring], base, top });
  add(box(N.x0, -N.half, N.hall, N.half), N.foot, 10); add(box(N.hall, -N.half, N.x1, N.half), N.foot, N.low + 1.6); add(box(N.hall, -N.nave - 0.5, N.x1, N.nave + 0.5), 2, N.eaves + 2);
  add([[N.x1, -N.apse - 0.8], ...Array.from({ length: 7 }, (_, k): P2 => { const a = -Math.PI / 2 + Math.PI * k / 6; return [r2(N.x1 + Math.cos(a) * (N.apse + 0.8)), r2(Math.sin(a) * (N.apse + 0.8))]; }), [N.x1, N.apse + 0.8]], N.foot, N.conch + 1.4);
  for (const z of [-3.4, 3.4]) add(slab(N.x0 - N.porch + 0.8, z, 0.95, 0.95), -2, 10); add(box(N.x0 - N.porch, -4.6, N.x0, 4.6), 9.4, 12.4);
  return out;
}

// ---- the tower by the western gate, the wall beside it ----
export const TOWER: Block & { zero: P2 } = { ...citadelBlock(), zero: CITADEL_ZERO };
function citadelBlock(): Block { return { id: 'david', ring: [[-703.8, 64.1], [-684.3, 59.4], [-688, 42.4], [-707.5, 47.1]], h: 24.5, foot: -5, look: 'oooo' }; }
/** Up to where the tower is of Herod's great stones. */
export const TOWER_FOOT = 16.6;
/** The oldest wall through today's court, dug up with two towers, and on to the south; its outside on the left hand. */
export const CITY_WALL: readonly P2[] = [[-705.6, 64.4], [-708.6, 81.4], [-715.6, 86.6], [-729.8, 102.4], [-736.6, 118], [-743, 133.6], [-750.6, 143.4]];
export const WALL_H = 8.6;
export const WALL_TOWERS: readonly P2[][] = [slab(-718.6, 89.4, 3.9, 3.9, 49), slab(-731.4, 101.2, 3.6, 3.6, 58)];
export const cityCurtain = () => ({ line: [...CITY_WALL].map((q): P2 => from(CITADEL_ZERO, [q])[0]), t: 2.6, h: WALL_H, mh: 1.9, foot: -5 });
export const towerGround = (ring: readonly P2[]) => { const x = ring.reduce((s, q) => s + q[0], 0) / ring.length, z = ring.reduce((s, q) => s + q[1], 0) / ring.length; return r2(citadelGround(x - CITADEL_ZERO[0], z - CITADEL_ZERO[1])); };
const citadelSolids = (): LandmarkSolid[] => [
  { rings: [from(CITADEL_ZERO, TOWER.ring)], base: 0, top: r2(TOWER.h + 2 + 4), lift: -4 },
  ...curtainSolids(cityCurtain(), (x, z) => citadelGround(x, z), 14), ...WALL_TOWERS.map((r): LandmarkSolid => ({ rings: [from(CITADEL_ZERO, r)], base: -3, top: 12.6, lift: towerGround(r) })),
];

// ---- plain houses beside the old church, where today's church has its courts and chapels ----
const spare = (id: string, which: readonly number[]) => which.map((i) => ROWS.find((r) => r.id === id)!.houses[i]);
export const CLOSE = { zero: [-515, -105] as P2, level: 767.04 } as const;
export const CLOSE_HOUSES: readonly House[] = [
  ...spare('apse', [0, 1, 2, 3]), ...spare('market', [8, 9]),
  [-527.4, -113.9, 5, 5.2, 5.2, 767.6, 6.8, 1, 1],
];

// ---- the looks ----
const PRESS = { year: 570, about: true } as const;
const MADABA = 'The Madaba map, a mosaic of the second half of the 6th century (en.wikipedia.org/wiki/Madaba_Map; library.biblicalarchaeology.org/sidebar/understanding-the-madaba-map): the main street between two roofed rows of columns from the northern gate southwards, a second colonnaded street along the valley, the column on the square inside the gate, the Nea at the main street\'s southern part, the church over the Tomb half way along it';
const CARDO = [
  MADABA,
  'Jewish Virtual Library, The Nea Church and the Cardo (jewishvirtuallibrary.org): after N. Avigad\'s digs the main street 22.5 m wide between walls, 5 m of it a covered walk on each side, columns of one stone 5 m high with Corinthian capitals, a roof of beams probably under tiles, shops behind; its southern part made under Justinian',
  'S. Weksler-Bdolah on the eastern street (archive.archaeology.org/israel_antiquities_authority/bdolah.html; bibleplaces.com, The Eastern Cardo): the pavement 8 to 11 m wide between steps, walks of 5 m, most columns lost, paved in the early 2nd century and in use till the 8th',
  'The old pavement lies some 4 m under today\'s; here the columns stand on today\'s ground, and only where today\'s lanes leave them room: along the covered markets, where the street has its full 12 m between the rows, at the dug-up stretch in the south, on the square and at one wide place of the valley street',
  'Guesses: the walls behind the walks, the size of the shops, the pitch and the tiles of the roofs, how deep each walk is (0.8 to 4.4 m, as today\'s houses let it)',
];
const MOUNT_REFS = [
  'Wikipedia, Temple Mount and Jerusalem during the Byzantine period; library.biblicalarchaeology.org (Madaba map): no building is recorded on the platform in the 6th century, the map leaves it out or shows it empty',
  'The Pilgrim of Bordeaux, 333: a pierced stone and two statues on the place; the statues are thought to have gone soon after and are not shown, the stone is taken for the bare rock under today\'s Dome',
  'The outline and the great walls as for the year 30 (jerusalemAges30Plan): courses of Herod\'s time still stand, on the west side seven of them over today\'s square',
  'Guesses: how high the walls still stood over the court and where they were broken, every block, stump and shaft, the shape of the bare rock. The breaks lie where today\'s gates are, so that every way into the court is open. The eastern wall, then also the town\'s wall, is drawn more even. Whether the eastern gate stood already is disputed: it is left out. A church the finds of the Sifting Project may point to is not shown',
];
const WALL_REFS = [
  'S. Weksler-Bdolah in A. Asutay-Effenberger and S. Weksler-Bdolah, 2022, and earlier digs, as quoted at deadseaquake.info (Jerusalem City Walls): the wall of about the 4th-5th centuries with 17 square towers known; between the Damascus Gate and Herod\'s Gate it lies under today\'s, and south of the Citadel too; some 850 m of it are found under the later wall. In the north-west and north-east corners it ran further in, on a line that is not certain: nothing is shown there',
  'In the south the wall of the empress Eudocia\'s time went round the southern hill, outside today\'s walls: not shown, and today\'s southern wall did not exist',
  'Guesses: the height, the battlements and the towers, which are taken where the later ones stand',
];
/** An entry for a piece of the town's wall. */
export const wallLook = (id: string, name: string, p: WallPiece, collider: LandmarkSolid[], refs: string[], clear: P2[][], up = 2): Landmark => { const bounds = boundsAround(collider, up); return { id, name, city: 'Jerusalem', country: 'Jerusalem', anchor: mountPlace(...p.zero), heading: MOUNT_HEADING, sourceRefs: refs, dimensionsMeters: sizeOf(bounds), bounds, lods: [330, 1100], clear: clear[0], clearRings: clear.slice(1), collider, status: 'review_needed', assetRequests: [] }; };
const street = (id: string, name: string, key: string, more: LandmarkSolid[] = [], refs: string[] = CARDO): Landmark => { const { zero } = STREETS[key]; return entry(id, name, zero, [...rowsOf(key).flatMap((r) => rowSolids(r, zero)), ...more], 1, refs, { lods: [240, 800], clearRings: rowsOf(key).map((r) => stripOf(r, zero)) }, true); };
/** Where nothing of the map's is to be taken away for a piece of the wall that is not there: only its own towers and bands. */
const near = (p: WallPiece) => p.clear.filter((ring) => ring.every(([x]) => x < EAST_END + 2));

export const JERUSALEM_570_PAST: PastLook[] = [
  {
    of: 'western_wall', ...PRESS, hides: ['dome_of_the_rock', 'al_aqsa_mosque'],
    shows: PARTS_570.map((p) => wider(p, entry(p.id, 'Храмовая гора', p.zero, [...platformSolids(p), ...(p.id === 'western_wall@570-north-west' ? rockSolids(p.zero) : [])], 2, MOUNT_REFS))),
  },
  {
    of: 'tower_of_david', ...PRESS,
    shows: [entry('tower_of_david@570', 'Башня Давида', CITADEL_ZERO, citadelSolids(), 2, [
      'Wikipedia, Tower of David: of Herod\'s three towers one was left standing after the year 70, its foot is that of today\'s north-eastern tower; the Byzantine age took it for David\'s palace, hence the name',
      'The oldest wall of the town with two towers, dug up in today\'s court (towerOfDavidPlan): it still served in the Byzantine age',
      'Guesses: the tower\'s upper part of smaller stones and its battlements, the height of the wall, its last metres to the south; how the wall went on northwards from the tower is not known and not shown',
    ], { seat: citadelEntry(true).seat, clear: citadelEntry(true).clear, clearRings: citadelEntry(true).clearRings })],
  },
  {
    of: 'jerusalem_walls', ...PRESS,
    shows: [
      wallLook('jerusalem_walls@570', 'Северные ворота', GATE_WALLS, [...wallsOf(GATE_WALLS), ...gateSolids570()], [
        'Jewish Virtual Library, The Northern Gate of Aelia Capitolina, and Wikipedia, Damascus Gate: the gate of the 2nd century under today\'s: three arches between two towers, at first free-standing, joined to the town\'s wall about 300; the small eastern arch stands whole, about 4.85 m high (timesofisrael.com, the site under the gate)',
        ...WALL_REFS, 'Guesses for the gate: the width and height of the middle arch, the half columns on their pedestals, everything over the arches, the towers\' height. It stands on today\'s ground, some metres over the old one',
      ], GATE_WALLS.clear, 1),
      wallLook('jerusalem_walls@570-north-wall', 'Северная стена', NORTH_WALLS, wallsOf(NORTH_WALLS), WALL_REFS, near(NORTH_WALLS)),
      (() => { const p = oldWestWall(); return wallLook('jerusalem_walls@570-west', 'Западная стена города', p, wallsOf(p), WALL_REFS, p.clear); })(),
      street('jerusalem_walls@570-plaza', 'Площадь с колонной', 'square', columnSolids(), [...CARDO, 'Wikipedia, Damascus Gate: the column is seen on the Madaba map, and the gate\'s Arabic name, the Gate of the Column, keeps its memory. Nothing of it was found: its place on the square, its height and form are guesses, no statue is shown']),
      street('jerusalem_walls@570-cardo', 'Главная улица с колоннами', 'cardo'),
      street('jerusalem_walls@570-cardo-south', 'Главная улица с колоннами', 'south'),
      street('jerusalem_walls@570-valley', 'Улица в долине', 'valley'),
      entry('jerusalem_walls@570-nea', 'Церковь Неа', NEA_PLACE.at, neaSolids(), 5, [
        'Wikipedia, Nea Ekklesia of the Theotokos: built under Justinian and consecrated in 543, some 100 by 52 m; its south-eastern corner lies a little outside today\'s wall; a large apse between two small ones',
        'Jewish Virtual Library, The Nea Church and the Cardo: 115 by 57 m, four rows of columns, an eastern wall 6.5 m thick with side apses 5 m across, a vaulted cistern of 33 by 17 m under the south, thick walls down to the rock',
        'Procopius, Buildings 5.6 (as retold there): the southern and eastern parts stand on vaults built up from the valley, two huge columns before the western door, covered walks on three sides, a court and a round hall before it',
        'Where it stands here: between today\'s road and the outside path, its south-eastern corner outside today\'s wall as found, its axis square to the main street within a few degrees. It is 48 m wide instead of 52 to 57, so that the road along its northern side stays open; the court, the round hall and the outer walks are left out for the same reason',
        'Guesses: all heights, roofs and windows, the porch, the great apse standing out of the eastern wall, the arches on the southern foot (the vaults of the cistern lie behind such a wall)',
      ], { heading: MOUNT_HEADING - NEA_PLACE.turn * Math.PI / 180, seat: [NEA.x0 - 0.5, 0], clear: [[NEA.x0 - 1, -NEA.half - 1], [NEA.x1 + 9, -NEA.half - 1], [NEA.x1 + 9, NEA.half + 1], [NEA.x0 - 1, NEA.half + 1]] }),
      entry('jerusalem_walls@570-close', 'Дома старого города', CLOSE.zero, houseSolids(CLOSE_HOUSES, CLOSE.zero, CLOSE.level), 3.4, ['A guess: plain houses on the place of the courts and chapels south and north of today\'s church; the baptistery that stood south of the round church is known by a mention only'], { lods: [220, 700] }, true),
      ...rowEntries('jerusalem_walls@570', ['muristan', 'south', 'square', 'north']),
    ],
  },
];
function rockSolids(o: P2): LandmarkSolid[] { const { out, down } = builder(o); ROCK.ledges.forEach(([top], i) => down(rockRing(i), -0.3, top - 0.15)); return out; }
