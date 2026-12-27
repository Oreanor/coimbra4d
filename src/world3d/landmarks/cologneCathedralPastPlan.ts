import { apseCorners, chapelRing, COLOGNE, COLOGNE_ENTRY } from './cologneCathedralPlan.ts';
import type { PastLook } from './past.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// Cologne Cathedral as it stood unfinished about 1530, in the frame of today's model (+z west, +x south): the choir
// closed by a wall, the stump of the south tower with its crane, and between them a low nave under makeshift roofs.
export const COLOGNE_1530 = {
  /** the low nave: its wall's top, the ridge and how far south of the middle it runs, the roof's lower edge against the north aisles */
  low: { eaves: 13.5, ridge: 21.2, at: 1.5, north: 17.4, over: 0.45 },
  /** the low transept: its end walls, and how far its roof's hip runs back */
  transept: { end: 30, hip: 8 },
  /** the north aisles, built to their full height: the wall's top, the ridge of the roof across each bay, the last bay's end */
  north: { top: 20.5, ridge: 25, end: 46.5 },
  /** the transept's high east walls beside the choir, their thickness */
  wing: 1.5,
  /** the south tower: its planked floor, and how high its piers got: the corners sw, se, ne, nw and the middles w, s, e, n */
  deck: 45.2, corners: [52, 57.5, 50.5, 51], middles: [53, 55.5, 53.5, 50],
  /** the crane on it: the slated frame's half side below and above, its top, the hood's top, the jib's reach and tip */
  crane: { foot: 4.86, neck: 2.35, frame: 58, hood: 63.4, reach: 10.5, tip: 75.8, turn: Math.PI * 0.75 },
  /** the ridge turret of the choir */
  turret: { z: -18.6, r: 2.3, foot: 53, floor: 62.4, spire: 69, tip: 78.4, top: 81.5 },
  /** the north tower's first courses and the wall that already stood behind them */
  stub: { wall: 2.2, top: 9, back: 26 },
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const about = (x: number, z: number, h: number) => box(x - h, z - h, x + h, z + h);

export function cologne1530Solids(): LandmarkSolid[] {
  const C = COLOGNE, P = COLOGNE_1530, T = C.transept, W = C.tower, L = P.low, S = P.stub, out: LandmarkSolid[] = [];
  const add = (ring: [number, number][], base: number, top: number, hole?: [number, number][]) => out.push({ rings: hole ? [ring, hole] : [ring], base, top });
  const wide = (a: number, b: number, z0: number, z1: number, base: number, top: number) => add(box(Math.min(a, b), z0, Math.max(a, b), z1), base, top);
  // the choir with its chapels, its high vessel in two steps
  add([[C.aisle, T.v0], [-C.aisle, T.v0], [-C.aisle, C.straight], ...chapelRing().reverse().slice(1, -1), [C.aisle, C.straight]], 0, C.aisleTop + 1.2);
  for (const [w, base, top] of [[1, C.aisleTop, C.eaves + 1.4], [0.55, C.eaves + 1.4, 54.5]] as const) {
    const h = C.vessel * w;
    add([[h, T.v0 + 1], [-h, T.v0 + 1], ...apseCorners(C.vessel / Math.cos(Math.PI / 12) * w).reverse()], base, top);
  }
  add(about(0, P.turret.z, 2), 54.5, 72);
  // the low nave and transept, the north aisles
  wide(-P.transept.end, P.transept.end, T.v0, T.z1, 0, 17);
  wide(-C.vessel, C.aisle, T.z1, W.z - W.half, 0, 18);
  wide(-C.aisle, -C.vessel, T.z1, W.z - W.half, 0, 23);
  wide(-W.x - W.half, -W.x + W.half, P.north.end, W.z - W.half, 0, S.back - 4);
  for (const s of [-1, 1]) {
    wide(s * C.vessel, s * (C.aisle + 1), T.v0, T.v0 + P.wing, C.aisleTop, C.eaves + 1);
    for (const z of [T.z0, ...C.choirLines]) {
      wide(s * (C.aisle - 1), s * (C.aisle + C.out), z - 1.1, z + 1.1, 0, 38);
      add(about(s * C.inner, z, 0.9), C.aisleTop, 43);
    }
    for (const z of C.naveLines) wide(s * (C.aisle - 1), s * (C.aisle + C.out), z - 1.1, z + 1.1, 0, s > 0 ? L.eaves - 1 : 18);
  }
  for (const [x, z] of apseCorners(1)) {
    const c = x, d = z - C.apse.z, w = 1.1, at = (r: number, q: number): [number, number] => [c * r - d * q, C.apse.z + d * r + c * q];
    add([at(19, -w), at(24.7, -w), at(24.7, w), at(19, w)], 0, 38);
  }
  // the south tower, its corners, the crane
  add(about(W.x, W.z, W.half), 0, 48);
  for (const [i, [a, b]] of ([[1, 1], [1, -1], [-1, -1], [-1, 1]] as const).entries()) {
    add(about(W.x + a * (W.half + 0.2), W.z + b * (W.half + 0.2), 2.6), 0, 43);
    add(about(W.x + a * (W.half - 1.4), W.z + b * (W.half - 1.4), 2), 48, P.corners[i] - 1);
  }
  const K = P.crane, c = Math.cos(K.turn), s = Math.sin(K.turn);
  add(about(W.x, W.z, 3.6), 48, K.frame);
  add(about(W.x, W.z, 1.5), K.frame, K.hood);
  for (const t of [0.35, 0.6, 0.85]) add(about(W.x + c * K.reach * t, W.z + s * K.reach * t, 1.1), K.hood + (K.tip - K.hood) * t - 2.4, K.hood + (K.tip - K.hood) * t + 1);
  // the north tower's first courses round an open floor, the great door's beside them, shut with boards
  const x0 = -W.x - W.half, x1 = -W.x + W.half, z0 = W.z - W.half, z1 = W.z + W.half;
  add(box(x0, z0, x1, z1), 0, S.top - 2, box(x0 + S.wall, z0, x1 - S.wall, z1 - S.wall));
  for (const x of [x0 - 0.2, x1 + 0.2]) add(about(x, z1 + 0.2, 2.6), 0, S.top - 1);
  add(about(x0 - 0.2, z0 - 0.2, 2.6), 0, S.top);
  add(box(-C.vessel, 66.2, C.vessel, 67.7), 0, S.top - 2);
  const [ax0, az0, ax1, az1, eaves, ridge] = C.annexes[0];
  add(box(ax0, az0, ax1, az1), 0, (eaves + ridge) / 2);
  return out;
}

export const COLOGNE_CATHEDRAL_1530: Landmark = {
  ...COLOGNE_ENTRY, id: 'cologne_cathedral@1530',
  sourceRefs: [
    'Choir, aisles, chapels and the tower\'s two lower storeys as today (see cologne_cathedral)',
    'Seen in 1531, crane, ridge turret, the choir\'s open west side: Anton Woensam\'s woodcut of Cologne (commons.wikimedia.org, Koeln-1531-holzschnitt-anton-von-worms_2)',
    'The low nave, the roofs across the north aisles, the transept\'s east walls, the uneven heads of the piers, the north tower\'s first courses: Mercator 1571, Janscha 1798, the plates of 1824 in Hasak, Der Dom zu Köln, Osterwald 1842; van der Heyden 1684 for the choir\'s west gable (commons.wikimedia.org)',
    'The crane: frame 9.73 m wide below, 4.70 above, 12.80 high, slated; hood 5.40 over it; in all 25.10 from its foot at 45 m: de.wikipedia.org/wiki/Domkran. Its jib steeper than the one measured in 1868, after the woodcut',
    'Nave walls about 13.5 m high under a makeshift roof, building all but stopped after 1530: de.wikipedia.org/wiki/Kölner_Dom',
    'Guesses: the levels of the makeshift roofs, how high the north tower stood in 1530 (taken from the views of 1824), the low walls of the transept, the colours',
  ],
  dimensionsMeters: [71.4, COLOGNE_1530.turret.top, 145],
  bounds: [-40.1, -3, -72.2, 31.3, COLOGNE_1530.turret.top, 72.8],
  // today's pavilions beside it are gone: the one along the north aisles, the tower stair's on the south
  clearRings: [box(-38, 14, -28.8, 42), box(33.5, 43.5, 43.5, 74)],
  collider: cologne1530Solids(),
};

export const COLOGNE_CATHEDRAL_PAST: PastLook[] = [{ of: 'cologne_cathedral', year: 1530, about: true, shows: [COLOGNE_CATHEDRAL_1530] }];
