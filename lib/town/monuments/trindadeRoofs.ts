// The roofs of the college of the Trinity, each state one skin: the slopes share their corners, so no gap opens where the ranges meet.
// Since the works of 2010-16 by the laser survey of July 2024 (over the block across the hill three ridges and the valleys between them, a ring
// of its own round the cloister well); before that two slopes to a range, of the same eaves. Frame of trindade.ts, corners as x, z, y.
import type { Detail } from '../build.ts';
import { DOWN, facade, UP, v3, type MeshKit } from './medievalKit.ts';
import { frontEnd, HALL, REBUILT, southEast, southWest, well } from './trindadePlan.ts';

type C = readonly [x: number, z: number, y: number];
type Skin = { at: Record<string, C>; faces: string[]; /** eaves: from, to, the way out of the wall, how far they hang over */ eaves: [string, string, number, number, number][]; ridges: [string, string][]; /** strips of glass in the roof, from corner to corner */ lights?: [string, string][] };
const [L, T, R, B] = well, LOW = 7.6, E0 = 8.45, E1 = 8.36, E2 = 8.2, S = frontEnd(2026) - 0.05;
/** The storey of 2016 over the Couraça: its underside, its top, how far it stands out, and where it ends short of the corner of the yard. */
export const YARD_EAVE = E2, BOX_FOOT = 3.65, BOX_TOP = 9.4, BOX_OUT = 0.35, BOX_END = 1.9;
const boxAt = (x: number): C => [x, southEast[1] + (southWest[1] - southEast[1]) * (x - southEast[0]) / (southWest[0] - southEast[0]), BOX_TOP];

const NOW: Skin = {
  at: {
    // the street side: its eave, and over it the ridges and the heads of the valleys
    a0: [-38.15, 0.15, E0], a1: [5.2, 0.15, E0], a2: [6.5, 0.15, E0], a3: [11.4, 0.15, E0], a4: [16.4, 0.15, E0], a5: [18.5, 0.15, E0], a6: [40.35, 0.15, E0],
    b0: [-33.5, -4.3, 10.35], b1: [5.2, -4.3, 10.2], b2: [6.5, -2.1, 9.4], b3: [11.4, -4.8, 10.6], b4: [HALL, -2.1, 9.4], b5: [18.5, -2.65, 10.05], b6: [35.6, -2.8, 10.12],
    // the wing in the east and the eaves over the yard
    c0: [-38.15, -30.35, E0], c1: [-29.65, -30.35, E0], c2: [-29.65, -8.75, E0], c3: [2.45, -8.75, E0], c7: [2.45, -10, E2], c4: [2.45, -34.7, E2], c5: boxAt(southEast[0] + BOX_END), c6: boxAt(HALL), d: [-33.5, -26.8, 10.35],
    // the narrow ridge along the yard and round the south; the ridge of the nave carried over to it
    e1: [5.2, -34, 10.2], e2: [HALL, -34.8, 10.2], h1: [5.2, -22.6, 10.2], k1: [5.2, -27.6, 10.2], h2: [5.2, -32.6, 10.2], k2: [7.4, -27.6, 10.4], k3: [HALL, -27.6, 10.4],
    f1: [6.5, -22.6, 9.4], f2: [6.5, -32.6, 9.3], f3: [HALL, -32.9, 9.3], g1: [HALL, -22.6, 9.4], m2: [11.4, -20.3, 10.6],
    // round the well
    p0: [HALL, -17.9, 9.42], p1: [HALL, S - 0.3, 9.1], p2: [35.6, S - 0.3, 9.1], l1: [HALL, S + 0.15, 9.2], l2: [35.6, S + 0.15, 9.2], s1: [18.5, -16.7, 10.1], s2: [35.6, -16.7, 10.12], w2: [40.35, S, E0], w3: [35.6, S, 10.12],
    // the slope over the lane in the west breaks at a strip of glass
    m6: [38.9, -1.53, 9.4], w4: [38.9, S, 9.4],
    q0: [L, B, LOW], q1: [R, B, LOW], q2: [R, T, LOW], q3: [L, T, LOW],
  },
  faces: ['a0 a1 b1 b0', 'a1 a2 b2 b1', 'a2 a3 b3 b2', 'a3 a4 b4 b3', 'a4 a5 b5 b4', 'a5 a6 m6', 'a5 m6 b6 b5', 'a0 b0 d c0', 'c0 d c1', 'c1 d b0 c2', 'c2 b0 b1 c3', 'c3 b1 c7', 'c7 b1 e1 c4', 'c4 e1 c5', 'c5 e1 e2 c6',
    'b1 b2 f1 h1', 'h1 f1 k1', 'f1 k2 k1', 'f1 g1 k3 k2', 'k2 k3 f3 f2', 'k1 k2 f2', 'k1 f2 h2', 'h2 f2 e1', 'e1 f2 f3 e2', 'b2 b3 m2 f1', 'f1 m2 g1', 'b3 b4 g1 m2',
    'b4 b5 s1 p0', 'p0 s1 p1', 'p1 s1 s2 p2', 'b5 b6 q1 q0', 'b5 q0 q3 s1', 's1 q3 q2 s2', 'b6 s2 q2 q1', 'm6 a6 w2 w4', 'b6 m6 w4 w3'],
  eaves: [['a0', 'a6', 0, 1, 0.15], ['a6', 'w2', 1, 0, 0.15], ['a0', 'c0', -1, 0, 0.15], ['c0', 'c1', 0, -1, 0.15], ['c1', 'c2', 1, 0, 0.15], ['c2', 'c3', 0, -1, 0.15], ['c3', 'c7', -1, 0, 0.15], ['c7', 'c4', -1, 0, 0.15], ['c5', 'c6', 0, -1, 0.02]], ridges: [],
  lights: [['m6', 'w4'], ['b4', 'p0'], ['l1', 'l2'], ['b2', 'f1'], ['f1', 'g1'], ['f2', 'f3']],
};

const THEN: Skin = {
  at: {
    a0: [-38.45, 0.45, E1], a1: [7.37, 0.45, E1], a2: [9.5, 0.45, E1], a3: [14, 0.45, E1], a4: [34.3, 0.45, E1], a5: [40.65, 0.45, E1],
    b0: [-33.9, -4.3, 10.3], b1: [7.37, -4.3, 10.3], b2: [9.5, -6.2, 11.1], b3: [14, -2.15, 9.4], b4: [34.3, -2.15, 9.4], b5: [36.1, -3.8, 10.1],
    c0: [-38.45, -30.65, E1], c1: [-29.35, -30.65, E1], c2: [-29.35, -9.05, E1], c3: [2.15, -9.05, E1], c4: [2.15, -35.3, E1], c5: [16.85, -36.7, E1], d: [-33.9, -26.1, 10.3], e: [9.5, -29, 11.1],
    p: [16.85, -4.65, E1], r: [31.55, -4.65, E1], w1: [31.55, -19.4, E1], w2: [40.65, -19.4, E1], w3: [36.1, -19.4, 10.1],
  },
  faces: ['a0 a1 b1 b0', 'a1 a2 b2 b1', 'a2 a3 b3 b2', 'a3 a4 b4 b3', 'a4 a5 b5 b4', 'a0 b0 d c0', 'c0 d c1', 'c1 d b0 c2', 'c2 b0 b1 c3', 'b1 b2 c3', 'c3 b2 e c4', 'c4 e c5', 'p b3 b2', 'p b2 e c5', 'b3 b4 r p', 'b4 b5 r', 'b5 w3 w1 r', 'b5 a5 w2 w3'],
  eaves: [['a0', 'a5', 0, 1, 0.45], ['a5', 'w2', 1, 0, 0.45], ['a0', 'c0', -1, 0, 0.45], ['c0', 'c1', 0, -1, 0.45], ['c1', 'c2', 1, 0, 0.45], ['c2', 'c3', 0, -1, 0.45], ['c3', 'c4', -1, 0, 0.45], ['c4', 'c5', 0, -1, 0.45], ['p', 'c5', 1, 0, 0.45], ['p', 'r', 0, -1, 0.45], ['r', 'w1', -1, 0, 0.45]],
  ridges: [['d', 'b0'], ['b0', 'b1'], ['b2', 'e'], ['b3', 'b4'], ['b5', 'w3']],
};

export function trindadeRoofs(kit: MeshKit, detail: Detail, year: number) {
  const now = year >= REBUILT, { faces, eaves, ridges, lights = [] } = now ? NOW : THEN, z1 = frontEnd(year) - 0.05, at: Record<string, C> = now ? NOW.at : { ...THEN.at, w1: [31.55, z1, E1], w2: [40.65, z1, E1], w3: [36.1, z1, 10.1] }, roof = now ? 'marble' : 'tile', p = ([x, z, y]: C, dx = 0, dz = 0, dy = 0) => v3(x + dx, y + dy, z + dz);
  kit.material = roof;
  for (const f of faces) { const [a, b, c, d] = f.split(' ').map((k) => p(at[k])); if (d) kit.quad(a, b, c, d, UP); else kit.tri(a, b, c, UP); }
  if (detail < 2) for (const [i, j, x, z, over] of eaves) {
    const a = at[i], b = at[j], thick = -0.14, side = i === 'a0' || !detail;
    kit.material = roof; kit.quad(p(a), p(b), p(b, 0, 0, thick), p(a, 0, 0, thick), v3(x, 0, z));
    if (side) { kit.material = now ? 'marble' : 'timber'; kit.quad(p(a, 0, 0, thick), p(b, 0, 0, thick), p(b, -x * over, -z * over, thick + 0.02), p(a, -x * over, -z * over, thick + 0.02), DOWN); }
  }
  if (!detail) { kit.material = roof; for (const [i, j] of ridges) kit.beam(p(at[i], 0, 0, 0.02), p(at[j], 0, 0, 0.02), 0.32, 0.2, UP, [true, true]); }
  // the glass that parts the slopes since 2016
  if (detail < 2) { kit.material = 'glass'; for (const [i, j] of lights) { const [a, b] = [at[i], at[j]], long = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]), [dx, dz] = long ? [0, 0.17] : [0.17, 0]; kit.quad(p(a, -dx, -dz, 0.1), p(b, -dx, -dz, 0.1), p(b, dx, dz, 0.1), p(a, dx, dz, 0.1), UP); } }
  // the walls that end under a slope: the south end of the range beside the church, and since 2016 the side of the block towards it
  kit.material = 'white';
  const { w3, w4 } = at, left = now ? w3[0] : 32, foot = (y: number, x: number) => v3(x, y, z1), south = v3(0, 0, -1);
  if (w4) { kit.quad(foot(8.3, left), foot(8.3, w4[0]), foot(w4[2], w4[0]), foot(w3[2], left), south); kit.quad(foot(8.3, w4[0]), foot(8.3, 40.2), foot(8.5, 40.2), foot(w4[2], w4[0]), south); }
  else { kit.quad(foot(8.4, left), foot(8.4, 40.2), foot(8.5, 40.2), foot(8.53, left), south); kit.tri(foot(8.53, left), foot(8.5, 40.2), foot(w3[2], w3[0]), south); }
  if (now) {
    kit.quad(v3(w3[0], 8.4, z1), v3(w3[0], 8.4, -16.7), v3(w3[0], w3[2], -16.7), v3(w3[0], w3[2], z1), v3(-1, 0, 0));
    const f = facade(kit, HALL, 0, 1, 0), edge = [at.p0, at.g1, at.k3, at.f3, at.e2, at.c6];
    for (let i = 1; i < edge.length; i++) { const [[, z0, y0], [, z1, y1]] = [edge[i - 1], edge[i]]; kit.quad(f.at(-z0, 8.4, 0), f.at(-z1, 8.4, 0), f.at(-z1, y1, 0), f.at(-z0, y0, 0), f.out); }
  }
}
