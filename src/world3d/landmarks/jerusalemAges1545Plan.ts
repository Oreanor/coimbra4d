import { DOME_OF_THE_ROCK_ENTRY } from './domeOfTheRockPlan.ts';
import { HOLY_SEPULCHRE_ENTRY, SEPULCHRE } from './holySepulchrePlan.ts';
import { boundsAround, houseSolids, lessSolids, rowEntries, sizeOf, type House } from './jerusalemAgesPlan.ts';
import { from, MOUNT, MOUNT_HEADING, mountPlace } from './jerusalemMountPlan.ts';
import { wallEntry } from './jerusalemWallsPlan.ts';
import type { PastLook } from './past.ts';
import type { P2 } from './rangePlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';
import { citadelEntry } from './towerOfDavidPlan.ts';
import { COURT, KOTEL, WESTERN_WALL_ENTRY, ZERO as WALL_ZERO } from './westernWallPlan.ts';

// The Old City about 1545, when Suleiman's walls were just finished: no New Gate, no breach beside the Jaffa Gate,
// the Citadel without its minaret, houses right up to the Western Wall with a lane between, the round church under a
// cone of timber, the Dome of the Rock under lead. Metres, in the plan of the Mount (jerusalemMountPlan); in the
// quarter heights are over the square's level, the houses' ground over the sea.

/** The quarter's zero on the plan. */
export const QUARTER_ZERO: P2 = [-160, 180];
/** The street that climbs on a bank to the Moors' gate: its middle line with the paving's height; how wide, its low walls. */
export const CLIMB: readonly (readonly [x: number, z: number, y: number])[] = [[-166, 214, 1.1], [-155.5, 186, 6], [-128, 169.5, 11.4], [-113.4, 166, 14]];
export const CLIMB_HALF = 2.9, CLIMB_WALL = { h: 0.8, t: 0.35 };
/** The gate at its top: along the wall [z0, z1], the arch's springing and rise (clear of the portico, which ends at z = 164). */
export const MOORS_GATE = { z0: 164.2, z1: 167.8, spring: 16.5, rise: 1.4 } as const;
/** A point beside the street's middle line, `side` metres to the right going up, square to the line, at a bend between both parts, at the top along the wall. */
export function climbEdge(i: number, side: number): P2 {
  const d = (k: number): P2 => { const a = CLIMB[k], b = CLIMB[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const p = CLIMB[i]; if (i === CLIMB.length - 1) { return [p[0], p[1] + side / d(i - 1)[0]]; }
  const e = d(Math.max(0, i - 1)), g = d(i), nx = -(e[1] + g[1]), nz = e[0] + g[0], k = side * 2 / (nx * nx + nz * nz);
  return [p[0] + nx * k, p[1] + nz * k];
}

// (by city/quarter.py: laid out by hand between today's walks; the ground at the doors as the game draws it)
export const QUARTER: readonly House[] = [
  [-175.4, 121.8, 0, 4.6, 4.2, 727.8, 4.6, 2, 2], [-165.9, 121.5, 0, 4.9, 3.9, 725.4, 6.8, 2, 2], [-156.1, 122, 0, 4.9, 4.4, 725.1, 4.8, 2, 0],
  [-175.9, 130.5, 0, 4.1, 4.5, 728.4, 7.8, 3, 1], [-155.8, 130.5, 0, 4.6, 4.1, 725, 7.4, 1, 0], [-175.3, 139.2, 0, 4.7, 4.2, 727, 5, 0, 0],
  [-165.5, 139.6, 0, 5.1, 3.8, 725.3, 6.4, 0, 0], [-155.8, 139, 0, 4.6, 4.4, 725.3, 7.2, 0, 2], [-142.4, 121.7, 0, 4.8, 4.1, 725, 7.2, 2, 2],
  [-132.8, 121.3, 0, 4.8, 3.7, 725, 4.8, 2, 1], [-123, 121.6, 0, 5, 4.2, 725, 6.6, 2, 0], [-143.1, 130.3, 0, 4.1, 4.5, 725, 6.8, 3, 1],
  [-122, 130.4, 0, 4, 4.6, 725, 5.4, 1, 0], [-142.3, 139.1, 0, 4.9, 4.3, 725.1, 4.8, 0, 0], [-132.4, 139.5, 0, 5, 3.9, 725, 7.8, 0, 1],
  [-122.7, 139.2, 0, 4.7, 4.2, 725, 6.8, 1, 2], [-154.4, 153.6, 0, 4, 3.6, 725.4, 6.6, 2, 0], [-145.5, 152.8, 0, 4.9, 4, 725.1, 7.2, 2, 2],
  [-135.8, 152.9, 0, 4.8, 4.1, 724.9, 7.2, 2, 0], [-126.8, 152.7, 0, 4.2, 3.9, 724.9, 5.4, 2, 2], [-120.3, 153.4, 0, 2.3, 4.6, 724.8, 4.4, 1, 0],
  [-151.8, 161.6, 0, 4.2, 4.4, 725.3, 6.8, 3, 1], [-143.5, 161.4, 0, 4.1, 4.6, 725, 7.2, 2, 1], [-135.4, 160.2, 0, 4, 3.2, 724.8, 4.8, 2, 0],
  [-165.1, 159, 0, 4.3, 4.4, 725.7, 5, 3, 1], [-168.9, 167.9, 0, 4.5, 4.5, 726.1, 5, 3, 0], [-160.5, 167.2, 0, 3.9, 3.8, 725.6, 6.4, 0, 2],
  [-171.2, 176.7, 0, 4.6, 4.3, 726.6, 6.4, 3, 1], [-193, 122.9, 0, 5.6, 4.5, 730.8, 7.2, 1, 0], [-193.4, 132, 0, 5.2, 4.6, 730.9, 5.4, 1, 2],
  [-193, 141.3, 0, 5.6, 4.7, 730.7, 4.6, 1, 0], [-193.2, 150.3, 0, 5.4, 4.3, 730.7, 6.8, 1, 1], [-193, 159.1, 0, 5.6, 4.5, 730.3, 6.8, 1, 1],
  [-193.6, 168, 0, 5, 4.4, 730.7, 4.8, 1, 2], [-131.7, 195.1, 0, 4.3, 4.5, 723.2, 7.8, 2, 0], [-124.8, 195.1, 0, 2.6, 4.5, 722, 5, 1, 0],
  [-132.2, 204.3, 0, 3.8, 4.7, 722.5, 6.4, 3, 2], [-125.3, 204, 0, 3.1, 4.4, 721.2, 6.4, 1, 1], [-132, 213.3, 0, 4, 4.3, 722.6, 7.2, 3, 1],
  [-125.1, 213, 0, 2.9, 4.6, 721.1, 5.4, 1, 1], [-134.6, 228.5, 0, 4, 4.5, 722.8, 4.6, 3, 2], [-126.5, 228.2, 0, 4.1, 4.2, 720.8, 4.6, 1, 0],
  [-135, 237.8, 0, 3.6, 4.8, 722.7, 6.8, 3, 0], [-126.9, 236.9, 0, 4.5, 4.5, 720.7, 4.8, 1, 2], [-133.7, 246.6, 0, 4.3, 4, 722.2, 7.8, 0, 2],
  [-191.2, 210.7, 0, 4.8, 4.7, 729.7, 5, 1, 2], [-191.5, 220, 0, 4.5, 4.6, 729.9, 5, 1, 1],
];

function climbSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], r2 = (v: number) => Math.round(v * 100) / 100, mix = (a: P2, b: P2, t: number): P2 => [r2(a[0] + (b[0] - a[0]) * t - QUARTER_ZERO[0]), r2(a[1] + (b[1] - a[1]) * t - QUARTER_ZERO[1])];
  for (let i = 0; i + 1 < CLIMB.length; i++) {
    const y0 = CLIMB[i][2], y1 = CLIMB[i + 1][2], n = Math.ceil((y1 - y0) / 0.3), a = climbEdge(i, -CLIMB_HALF), b = climbEdge(i + 1, -CLIMB_HALF), c = climbEdge(i + 1, CLIMB_HALF), d = climbEdge(i, CLIMB_HALF);
    for (let k = 0; k < n; k++) out.push({ rings: [[mix(a, b, k / n), mix(a, b, (k + 1) / n), mix(d, c, (k + 1) / n), mix(d, c, k / n)]], base: 0, top: r2(y0 + (y1 - y0) * (k + 0.5) / n) });
    const w = CLIMB_HALF - CLIMB_WALL.t, m = Math.ceil(n / 4), last = i === CLIMB.length - 2;
    for (const s of [-1, 1]) { const p = climbEdge(i, s * CLIMB_HALF), q = climbEdge(i + 1, s * CLIMB_HALF), u = climbEdge(i + 1, s * w), v = climbEdge(i, s * w); for (let k = 0; k < m; k++) { const t1 = last && k === m - 1 ? 0.9 : (k + 1) / m; out.push({ rings: [[mix(p, q, k / m), mix(p, q, t1), mix(v, u, t1), mix(v, u, k / m)]], base: r2(y0 + (y1 - y0) * k / m), top: r2(y0 + (y1 - y0) * (k + 1) / m + CLIMB_WALL.h) }); } }
  }
  return out;
}

function quarter(): Landmark {
  const collider = [...houseSolids(QUARTER, QUARTER_ZERO, MOUNT.square), ...climbSolids()], bounds = boundsAround(collider, 3.4), here = (x: number, z: number): P2[] => from(QUARTER_ZERO, [[x - 1, z - 1], [x + 1, z - 1], [x + 1, z + 1], [x - 1, z + 1]]);
  return {
    id: 'western_wall@1545-quarter', name: 'Квартал у Западной стены', city: 'Jerusalem', country: 'Jerusalem', anchor: mountPlace(...QUARTER_ZERO), heading: MOUNT_HEADING, seat: WESTERN_WALL_ENTRY.seat && [...from(QUARTER_ZERO, [[...MOUNT.dome]])[0], COURT],
    sourceRefs: [
      'Wikipedia, Western Wall and Mughrabi Quarter (en.wikipedia.org/wiki/Mughrabi_Quarter): the quarter of 1193 stood till 1967; its houses came within about 4 m of the wall, the lane before it was some 28-30 m long and 120 square metres in all, reached from the north; it was set apart under Suleiman',
      'A guess: every single house (in 1967 there were 135), the lanes between them, which here follow today\'s walks across the square so that no way is closed; the lane before the wall is open to the south-west too. The street up to the Moors\' gate runs where the earthen bank left of it lay until lately (its last pieces are in OpenStreetMap); its slope is a guess',
    ],
    dimensionsMeters: sizeOf(bounds), bounds, lods: [220, 700], clear: [], clearRings: CLEARED.map(([x, z]) => here(x, z)), collider, status: 'review_needed', assetRequests: [],
  };
}
/** Digs and low modern walls on the quarter's ground, by the middle of their outlines. */
const CLEARED: readonly P2[] = [
  [-129.63, 245.12], [-130.17, 227.21], [-128.92, 169.05], [-155.58, 185.75],
];

const old = (e: Landmark, id: string, refs: string[], more: Partial<Landmark> = {}): Landmark => ({ ...e, part: undefined, id, sourceRefs: refs, ...more });
const T = SEPULCHRE.tower;
/** What the bell tower had over today's top: two storeys, the top of the last. */
export const BELFRY = { storeys: [29.2, 35.4], parapet: 36.2 } as const;
/** The timber cone over the round church: foot, top, the opening's radius. */
export const CONE = { foot: SEPULCHRE.round.drum + 0.1, top: 33.4, eye: 2.6 } as const;

export const JERUSALEM_1545_PAST: PastLook[] = [
  {
    of: 'jerusalem_walls', year: 1545, about: true,
    keeps: ['jerusalem_walls_west', 'jerusalem_walls_zion_gate', 'jerusalem_walls_dung_gate', 'jerusalem_walls_lions_gate', 'jerusalem_walls_herods_gate'],
    shows: [
      ...(['jerusalem_walls', 'jerusalem_walls_new_gate', 'jerusalem_walls_jaffa_gate'] as const).map((id) => { const e = wallEntry(id, true); return old(e, id === 'jerusalem_walls' ? 'jerusalem_walls@1545' : `jerusalem_walls@1545-${id.slice(16)}`, [...e.sourceRefs, 'Wikipedia, New Gate and Jaffa Gate: the first was opened in 1889, the breach beside the second made in 1898; that the wall across the breach was a low one over the Citadel\'s ditch is a guess']); }),
      ...rowEntries('jerusalem_walls@1545'),
    ],
  },
  { of: 'tower_of_david', year: 1545, about: true, shows: [old(citadelEntry(true), 'tower_of_david@1545', ['Wikipedia, Tower of David: the Citadel rebuilt under the Mamluks in 1310 and repaired by Suleiman in 1531-1541, its minaret built in 1635-1655', 'As today but for the minaret and the digs in the court; that the court was level then is a guess'])] },
  {
    of: 'western_wall', year: 1545, about: true, keeps: ['western_wall_court'],
    shows: [
      old(WESTERN_WALL_ENTRY, 'western_wall@1545', ['The wall as today (westernWallPlan), without the square\'s low walls and the timber way of 2007', 'Wikipedia, Western Wall: two more courses came to light in 1967, when the ground before it was lowered by 2.5 m; here the ground is today\'s'], {
        // (the upper wall in two pieces, for the gate between them)
        collider: [
          ...lessSolids(WESTERN_WALL_ENTRY.collider, (x, z, s) => (x > KOTEL.x - WALL_ZERO[0] - 0.3 || z > 65 && x > 22) && s.top !== KOTEL.top),
          ...([[KOTEL.north, MOORS_GATE.z0], [MOORS_GATE.z1, KOTEL.south]] as const).map(([a, b]): LandmarkSolid => ({ rings: [from(WALL_ZERO, [[KOTEL.x, a], [KOTEL.x + 1.2, a], [KOTEL.x + 1.2, b], [KOTEL.x, b]])], base: COURT, top: KOTEL.top })),
        ], clearRings: undefined,
      }),
      quarter(),
    ],
  },
  { of: 'dome_of_the_rock', year: 1545, about: true, shows: [old(DOME_OF_THE_ROCK_ENTRY, 'dome_of_the_rock@1545', [...DOME_OF_THE_ROCK_ENTRY.sourceRefs, 'Wikipedia, Dome of the Rock: the outside was clad with tiles under Suleiman, work of about seven years begun in the 1540s; the gilt covering of the dome is of 1959-64, before it the dome was covered with lead', 'Guesses: that all the tiles were up already (they were just being laid), that the lead was as plain as on photographs of about 1900'])] },
  {
    of: 'holy_sepulchre', year: 1545, about: true,
    shows: [old(HOLY_SEPULCHRE_ENTRY, 'holy_sepulchre@1545', [
      ...HOLY_SEPULCHRE_ENTRY.sourceRefs,
      'Wikipedia, Church of the Holy Sepulchre: the bell tower lost its uppermost level in 1545 and two more storeys in 1719; the dome of the round church is of 1868',
      'J. Britton, The Architectural Antiquities 1, 1835 (digi.ub.uni-heidelberg.de/diglit/britton1835bd1/0066): before the fire of 1808 the round church had a roof of cedar beams drawing in from its foot to a round opening at the top',
      'Guesses: the height of the timber cone and the width of its opening, its lead, the look of the tower\'s two lost storeys (made like those under them) and its flat top',
    ], {
      dimensionsMeters: [80, 38, 90], bounds: [...HOLY_SEPULCHRE_ENTRY.bounds.slice(0, 4), 37.4, HOLY_SEPULCHRE_ENTRY.bounds[5]] as Landmark['bounds'],
      collider: [...HOLY_SEPULCHRE_ENTRY.collider, { rings: [[[T.x - T.half, T.z - T.half], [T.x + T.half, T.z - T.half], [T.x + T.half, T.z + T.half], [T.x - T.half, T.z + T.half]]], base: T.storeys[2] - 0.2, top: BELFRY.storeys[1] }],
    })],
  },
];
