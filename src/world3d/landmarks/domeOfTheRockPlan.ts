import { box, from, MOUNT, MOUNT_HEADING, mountPlace, mountSolids } from './jerusalemMountPlan.ts';
import type { P2 } from './rangePlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// The Dome of the Rock and the raised platform it stands on, metres, in the plan of the whole Mount
// (jerusalemMountPlan). Outlines of the octagon, the platform's arcades, cells and little domes follow the
// tiles; heights of the octagon and its dome are over the platform's floor.
export const ROCK = {
  /** the eight-sided body: from the middle to a wall, half a wall; tops of its plinth, marble, tiles, parapet */
  wall: 24.7, half: 10.23, plinth: 0.6, marble: 5.5, frieze: 9.5, parapet: 12.1, bays: 7,
  /** the lead roof up to the drum; the drum and its dome: radius, foot, ring of windows, cornice, the dome's top, the tip */
  roof: [10.1, 13.4], drum: { r: 11.9, foot: 12.8, sill: 15, cornice: 20.2 }, dome: { r: 11.55, foot: 20.6, top: 31.2, tip: 35.2 },
  porch: { half: 5, out: 3, cap: 3.8, top: 6.1, arch: 1.55 },
  chain: { x: 36.6, z: 3, r: 6.9, inner: 3.3 },
} as const;

/** The flights up to the platform, each with its arcade: the arcade's ends (outside is on the right, going from the first to the second), arches, how long the steps are, whether they are cut into the platform. */
export type Flight = { id: string; a: P2; b: P2; arches: number; run: number; cut?: true };
const edgeS = 67.2, edgeE = (z: number) => 65 + 26 * (68 - z) / 163.5;
export const FLIGHTS: readonly Flight[] = [
  { id: 'south', a: [-11.8, edgeS], b: [5.2, edgeS], arches: 4, run: 12 },
  { id: 'southEast', a: [33.8, edgeS], b: [47, edgeS], arches: 3, run: 12 },
  { id: 'east', a: [edgeE(14.6) - 0.8, 14.6], b: [edgeE(-3.6) - 0.8, -3.6], arches: 5, run: 13 },
  { id: 'north', a: [7.9, -98.4], b: [-3.6, -98.9], arches: 3, run: 9 },
  { id: 'northEast', a: [49.8, -96.5], b: [40.9, -96.9], arches: 3, run: 9 },
  { id: 'northWest', a: [-48.6, -99.7], b: [-48.6, -83.2], arches: 4, run: 15.2, cut: true },
  { id: 'west', a: [-43, 1.2], b: [-43, 16.2], arches: 4, run: 19, cut: true },
  { id: 'southWest', a: [-61.9, 52.4], b: [-61.9, 61.4], arches: 3, run: 10 },
];

/** The platform's edge from the north-west corner by the north, with the two flights cut into its west side. */
export const PLATFORM: readonly P2[] = (() => {
  const [nw, ne, se, sw] = MOUNT.platform, west = (z: number): P2 => [nw[0] + (sw[0] - nw[0]) * (z - nw[1]) / (sw[1] - nw[1]), z];
  return [nw, ne, se, sw, west(16.7), [-43.6, 16.7], [-43.6, 0.7], west(0.7), west(-82.7), [-49.2, -82.7], [-49.2, -100.2], west(-100.2)];
})();
/** Cells against the platform's edge and rooms on it: outline, foot, floor, top (over the court), the side of the door, domes [x, z, radius]. */
export type Cell = { plan: P2[]; foot: number; floor: number; top: number; door: number; domes: [number, number, number][] };
const U = MOUNT.upper;
export const CELLS: readonly Cell[] = [
  { plan: box(-68.4, -36.8, -63.4, -31), foot: -0.5, floor: 0, top: 3.7, door: 3, domes: [] },
  { plan: box(-69.4, -18.6, -63.1, -9.3), foot: -0.5, floor: 0, top: 3.7, door: 3, domes: [] },
  { plan: box(-71.4, 16.9, -62.6, 30.4), foot: -0.5, floor: 0, top: 3.7, door: 3, domes: [[-67, 20, 1.6]] },
  { plan: box(-33, -105.6, -4.3, -98.4), foot: -0.5, floor: U, top: U + 3.4, door: 0, domes: [[-29, -102, 2], [-8.6, -102, 2]] },
  { plan: box(8.5, -101.3, 18.6, -97), foot: -0.5, floor: U, top: U + 3.2, door: 0, domes: [[13.5, -99.2, 1.5]] },
  { plan: box(30.3, -102.1, 40.1, -96), foot: -0.5, floor: U, top: U + 3.4, door: 0, domes: [[35.2, -99, 2]] },
  { plan: box(50.4, -100.8, 57.5, -95.3), foot: -0.5, floor: U, top: U + 3.2, door: 0, domes: [[54, -98, 1.7]] },
  { plan: box(-45.5, -104.4, -34.5, -99.8), foot: -0.5, floor: U, top: U + 3.2, door: 0, domes: [[-40, -102, 1.5]] },
  { plan: box(-51.5, -52.6, -42.7, -42.5), foot: U - 0.3, floor: U, top: U + 4.8, door: 0, domes: [[-47.1, -47.5, 3.1]] },
  { plan: box(-61.6, 62.1, -38, 67.9), foot: U - 0.3, floor: U, top: U + 4.4, door: 2, domes: [[-57.8, 65, 2.4], [-41.2, 65, 1.9]] },
];
/** Little open domes on the platform: middle, radius, columns, height to the arches' top. */
export const PAVILIONS: readonly (readonly [x: number, z: number, r: number, n: number, h: number])[] = [[-30.4, -21.6, 2.3, 8, 3.8], [-13, -71, 2.9, 8, 4.2]];
/** The Dome of the Ascension (its arches are closed), the marble pulpit by the southern steps. */
export const ASCENSION = { x: -40.8, z: -28.2, r: 3.5, h: 4.4 } as const, PULPIT = { x: -14.6, z: 63.6 } as const;

const O = MOUNT.dome;
function solids(): LandmarkSolid[] {
  const { out, add } = mountSolids(O), ring = (x: number, z: number, r: number, n = 8, turn = Math.PI / 8): P2[] => Array.from({ length: n }, (_, k) => [x + Math.cos(turn + k / n * Math.PI * 2) * r, z + Math.sin(turn + k / n * Math.PI * 2) * r]);
  add(PLATFORM, 0, U);
  for (const c of CELLS) add(c.plan, c.foot < 0 ? 0 : U, c.top);
  for (const s of FLIGHTS) {
    const l = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), ux = (s.b[0] - s.a[0]) / l, uz = (s.b[1] - s.a[1]) / l, nx = -uz, nz = ux;
    const strip = (u0: number, u1: number, d0: number, d1: number): P2[] => [[u0, d0], [u1, d0], [u1, d1], [u0, d1]].map(([u, d]) => [s.a[0] + ux * u + nx * d, s.a[1] + uz * u + nz * d]);
    // steps outside the platform's edge, each a solid of its own, low enough for a car; the arcade's piers and what they carry
    const n = 13; for (let i = 0; i < n; i++) add(strip(-0.5, l + 0.5, 0.6 + s.run * i / n, 0.6 + s.run * (i + 1) / n), 0, U * (n - i) / (n + 1));
    for (const u of [0.55, l - 0.55]) add(strip(u - 0.6, u + 0.6, -0.6, 0.6), U, U + 6.4);
    for (let i = 1; i < s.arches; i++) { const u = 1.1 + (l - 2.2) * i / s.arches; add(strip(u - 0.3, u + 0.3, -0.3, 0.3), U, U + 3.4); }
    add(strip(0, l, -0.5, 0.5), U + 4.6, U + 6.8);
  }
  add(ring(...O, ROCK.wall / Math.cos(Math.PI / 8)), U, U + ROCK.parapet);
  add(ring(...O, 18), U + ROCK.roof[0], U + ROCK.roof[1]); add(ring(...O, ROCK.drum.r + 0.4, 12, 0), U + 12, U + 26); add(ring(...O, 8.6, 12, 0), U + 26, U + 30);
  for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const P = ROCK.porch, a = ROCK.wall - 0.3, b = ROCK.wall + P.out; for (const s of [-1, 1]) { const q = [[a, s * 1.7], [b, s * 1.7], [b, s * P.half], [a, s * P.half]].map(([d, u]): P2 => [O[0] + dx * d - dz * u, O[1] + dz * d + dx * u]); add(q, U, U + P.top); } }
  add(ring(ROCK.chain.x, ROCK.chain.z, 5.4), U + 4.6, U + 10); add(ring(ROCK.chain.x, ROCK.chain.z, ROCK.chain.inner), U, U + 4.6);
  for (const [x, z, r, , h] of PAVILIONS) add(ring(x, z, r), U, U + h + r);
  add(ring(ASCENSION.x, ASCENSION.z, ASCENSION.r), U, U + 8); add(box(PULPIT.x - 0.8, PULPIT.z - 1.8, PULPIT.x + 0.8, PULPIT.z + 1.8), U, U + 4);
  return out;
}

export const DOME_OF_THE_ROCK_ENTRY: Landmark = {
  id: 'dome_of_the_rock',
  name: 'Купол Скалы',
  city: 'Jerusalem',
  country: 'Jerusalem',
  sourceRefs: [
    'OpenFreeMap tile 14/9795/6665 (OSM buildings, steps and ways): anchor, turn, the octagon (49.4 m across, sides 20.5 m), the drum, two of the arcades, cells and small domes, where the flights of steps go (landmarks/jerusalemMountPlan)',
    'Wikipedia, Dome of the Rock: built about 685–692, dome about 20 m across, 36 windows in the outer walls, four porches to the four quarters, marble below and blue tiles above, copied in 1959–62, gilt plates of 1959–64 and 1993',
    'Wikipedia, Temple Mount: eight flights of steps, each with a free-standing arcade of the 10th to 15th centuries; the domes of the Chain, the Ascension, the Winds and the Prophet, the Dome of Literature of 1208 at the south-west corner',
    'K. A. C. Creswell\'s figures from memory, not checked again: walls 9.5 m and a parapet of 2.6 m. By eye: the platform\'s edge between the mapped steps, its 4 m over the court, the drum\'s and dome\'s heights (35 m over the platform to the tip, the tiles give 34), colours, the places of the domes of the Prophet and of the Winds and of the pulpit',
  ],
  dimensionsMeters: [165, 40, 187],
  anchor: mountPlace(...O),
  heading: MOUNT_HEADING,
  bounds: [-68.5, -1, -112.5, 98.5, MOUNT.upper + ROCK.dome.tip + 0.5, 78.5],
  lods: [420, 1300],
  clear: from(O, [[-70, -106], [94, -98], [69, 70], [-70, 70]]),
  collider: solids(),
  status: 'review_needed',
  assetRequests: [],
};
