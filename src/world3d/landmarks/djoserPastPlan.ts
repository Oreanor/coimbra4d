import type { Landmark, LandmarkSolid } from './registry.ts';
import type { PastLook } from './past.ts';
import { reliefAt } from './egyptPlan.ts';

// Djoser's precinct at Saqqara about 2650 before our era, just finished: the six-stepped pyramid under its casing, the
// long white wall with its bastions and fourteen gates that never opened, the one that did, the hall of columns behind
// it, the court of the jubilee with its chapels, the two houses of the South and the North, the temple by the pyramid.
//
// Known (Lauer's and Firth's digs): the pyramid 121 by 109 m, 62.5 m in six steps; the wall 545 by 277 m, 10.5 m high,
// of white Tura limestone, bastions some 4 m apart; the hall with 20 pairs of ribbed columns 6 m high; 13 chapels west
// and 12 east of the jubilee court; the outlines (the map's). Followed: Lauer's reconstruction (his drawings and model).
// Guessed: how high the solid bodies behind the fronts stood, where along the wall each false gate was, touches of
// paint. The one passage was a metre wide: here a car goes through (3.4 m).

export type Ring = [number, number][];
export type Box = readonly [x0: number, z0: number, x1: number, z1: number];
export const ringOf = ([x0, z0, x1, z1]: Box): Ring => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** The ground over the anchor's (the pyramid's middle), every 20 m, from the game's relief with the false hill out (pyramidGround). */
const RELIEF = { x0: -180, z0: -320, step: 20, nx: 19, heights: [-7.2,-6,-6.2,-5.6,-4,-2.5,-0.1,2.4,2.7,1.4,-0.7,-1.9,-1.7,-1.5,-1.9,-2.5,-3.6,-4.1,-4.1,-7.2,-6.1,-4.9,-3.4,-2,-0.5,0.1,1.3,1.5,0.1,-0.9,-0.6,0,0.3,-1.1,-1.2,-2.3,-3.4,-3.8,-6.7,-5.6,-2.4,-1.1,-0.1,0,-0.1,-0.4,-0.8,-1.3,-1,0.1,1.3,0.6,-1,-1,-1.1,-3.2,-3.8,-5.7,-3.6,-1,1.1,1.3,0.5,-0.9,-2.1,-2.7,-2.1,-1.4,-1.5,-0.6,-0.9,-1.1,-1,-2.1,-3.3,-4.3,-6.2,-3.9,0,2.4,3,1.4,-0.7,-1.9,-3.1,-3.1,-3.8,-3.9,-4,-3,-2,-2.2,-2.8,-4,-5.7,-5.5,-2.1,2.3,3.4,3.5,2.3,-0.3,-1.8,-3,-4.2,-5,-5,-4.9,-3.6,-1.8,-2.5,-3.4,-4.5,-6,-3.2,1,4.7,4.8,3.9,2.4,-0.1,-2.5,-3.8,-4.1,-5.1,-5.2,-4.2,-3,-1.9,-2.3,-3.7,-4.8,-6,-1.9,3.7,6.8,5.4,3.9,2.5,0.1,-2.5,-3.1,-4.3,-5.6,-5.6,-4.3,-3.1,-2,-2,-2.4,-4.3,-5.9,-2.5,2.1,6,4.5,3.2,3,0.7,-1.8,-4.1,-6.2,-7.3,-6.3,-5.2,-4.2,-2.1,-1.2,-2.4,-3.5,-5.5,-3.9,-1.4,1.5,3.5,4.4,4.5,2.8,-1.1,-4.8,-7,-8.1,-7.7,-6.4,-5.4,-3.3,-2.4,-2.5,-3.3,-5.9,-5.3,-4.1,-1,3.2,5.5,5,2.7,-2.4,-5.7,-6,-5.9,-6.6,-5.7,-5.4,-3.4,-2.6,-3.3,-4,-6.2,-5.8,-4.5,-0.3,4.4,6.2,5.2,1.7,-3,-5,-3.8,-3.5,-4,-4.2,-2.9,-1.9,-1.2,-2.4,-4.7,-7.1,-4.6,-2.6,0.4,4.1,5.2,3.8,1.2,-1,-2.3,-1.5,-0.9,-0.5,-0.4,0.5,0.2,-0.8,-2,-4.4,-6.8,-3.7,-2,0.2,2.6,4.1,1.9,0,0,0,0,0,0,0,-0.1,-0.2,-0.7,-0.9,-3.2,-5.9,-4.4,-3.3,-1.2,1.1,2.5,1.3,0,0,0,0,0,0,0,0,0.1,0.7,-1.2,-3.1,-5.9,-6.3,-5,-2.6,0.1,1.2,1,0,0,0,0,0,0,0,-0.1,-0.1,0.2,-2.3,-3.8,-6.2,-7.4,-5.6,-3,-0.2,1.3,1,0,0,0,0,0,0,0,-0.2,-0.7,-1.9,-2.9,-3.9,-6.1,-7.6,-4.5,-0.2,1.7,2,0.9,0,0,0,0,0,0,0,-0.3,-1.1,-2.4,-3,-3,-3.8,-4.4,-2.1,2.1,3.2,1.8,0.4,0,0,0,0,0,0,0,-0.3,-1.2,-2.3,-3,-3,-3,-1.9,-0.2,2.3,3.8,1.1,0.1,0,0,0,0,0,0,0,-0.3,-1,-2.4,-3.1,-3,-2.9,-1.9,0.7,2.4,1.3,0.5,-0.1,-0.1,0,0,0.1,0.1,0.1,0.1,-0.1,-0.7,-1.7,-2.5,-3.5,-3.9,-2,0.5,1.2,-0.5,-0.9,-0.5,-0.3,-0.1,0.1,0.3,0.5,0.5,0.4,0.1,-0.4,-0.4,-2.3,-3.5,-4.1,-2.3,-0.6,0,-1,-1,-0.8,-0.4,-0.1,0.1,0.5,1.1,1.1,0.8,0.6,0,-0.8,-2.1,-3.4,-4.9,-2.6,-1,-0.9,-1,-1,-0.9,0.4,0.3,0,0.2,0.5,0.4,-0.7,0.1,0,-1,-2.3,-3.7,-5.5,-3.5,-2.1,-1.1,-0.9,-0.7,0.2,1.5,1.6,-0.4,-0.8,-1.5,-2.8,-2.9,-1.7,-1.2,-1.9,-3,-4.8,-6.1,-5,-2.5,-2.4,-0.5,0.1,0.6,2,1.1,-0.3,-1.6,-2,-2.8,-2.9,-1.9,-2,-2.3,-3.6,-5.1,-6.1,-6.4,-3.9,-3,-1.6,-0.6,0.6,1.1,0.8,-1.3,-2.1,-1.9,-2.5,-2.5,-1.9,-2.2,-2.9,-3.8,-5,-5.7,-6.3,-5.5,-3.3,-1.9,0.1,0.5,1.1,0,-0.7,-1.8,-2.1,-1.9,-1.9,-2.1,-3,-3.4,-4.8,-4.9,-3.4,-5.7,-4.5,-3.3,-1.1,0.3,1.3,1.4,0.7,0,-1,-1.5,-2.1,-2,-2.1,-3.3,-4.6,-4.9,-3.8,-1.5,-6.1,-5,-3.2,-1,1.6,2.7,2.4,1.3,0.2,-1.1,-2,-2.1,-2,-3.1,-4.4,-5.5,-4.9,-3.4,-1.6,-5.9,-4.5,-2.7,-0.4,2,2.4,2.3,1.5,-0.6,-2.1,-3.2,-3.3,-3.3,-3.9,-5.5,-6.7,-6.4,-4.4,-3.7] };
export const saqqaraGround = (x: number, z: number) => reliefAt(RELIEF, x, z);

/** The pyramid's steps: half along x, half along z, foot, top. */
export const STEPS = [[60.5, 54.5, 0, 11], [50.4, 44.8, 11, 22], [40.4, 35.2, 22, 33], [30.4, 25.6, 33, 43.5], [20.6, 16.4, 43.5, 53.5], [11.4, 8, 53.5, 62.5]] as const;
export const LEAN = 0.27;

/** The wall: its outer line, thickness, height, the bastions' pitch, width and depth; gates: middle along each side. */
export const WALL = { box: [-145, -297, 132, 249] as Box, thick: 5, h: 10.5, pitch: 4.1, wide: 2.1, out: 0.9, gateHalf: 4.6, gateOut: 1.9,
  gates: { n: [-96, -12, 74], s: [-88, -4, 62], w: [-214, -92, 48, 168], e: [-222, -118, -12, 118] }, door: 222, way: 1.7, doorH: 5.6 };
export type WallPiece = { a: [number, number]; b: [number, number]; out: [number, number]; kind: 'wall' | 'gate' | 'door'; first: boolean; last: boolean };
/** The wall in straight pieces between its gates, outer line from a to b. */
export function wallPieces(): WallPiece[] {
  const [x0, z0, x1, z1] = WALL.box, G = WALL.gates, out: WallPiece[] = [];
  const side = (from: number, to: number, gates: [number, WallPiece['kind']][], at: (u: number) => [number, number], n: [number, number]) => {
    let u = from; const list: WallPiece[] = [];
    for (const [g, kind] of [...gates.sort((a, b) => a[0] - b[0]), [to + WALL.gateHalf, 'wall'] as [number, WallPiece['kind']]]) {
      const end = g - WALL.gateHalf, k = Math.max(1, Math.round((end - u) / 20));
      for (let i = 0; i < k; i++) list.push({ a: at(u + (end - u) * i / k), b: at(u + (end - u) * (i + 1) / k), out: n, kind: 'wall', first: false, last: false });
      if (g <= to) { list.push({ a: at(end), b: at(g + WALL.gateHalf), out: n, kind, first: false, last: false }); u = g + WALL.gateHalf; }
    }
    list[0].first = true; list[list.length - 1].last = true; out.push(...list);
  };
  const gate = (l: number[]) => l.map((g): [number, WallPiece['kind']] => [g, 'gate']);
  side(x0, x1, gate(G.n), (u) => [u, z0], [0, -1]); side(x0, x1, gate(G.s), (u) => [u, z1], [0, 1]);
  side(z0, z1, gate(G.w), (u) => [x0, u], [-1, 0]); side(z0, z1, [...gate(G.e), [WALL.door, 'door']], (u) => [x1, u], [1, 0]);
  return out;
}

/** The hall of columns behind the gate: walls, the way through it along z = 222, columns on short spurs from the walls */
export const HALL = { box: [70, 216, 127, 228] as Box, z: 222, wall: 1.1, way: 2, h: 7, nave: 8.4, pairs: 20, r: 0.5 };
/** Plain solid masses: box and height. */
export const MASSES: readonly (readonly [x0: number, z0: number, x1: number, z1: number, h: number])[] = [
  [57, 60, 78.5, 126, 6.5], [57, 154, 78.5, 164, 6.5], [118, 51, 126, 161, 6], // behind the two rows of chapels
  [-53, 213, -9, 230, 6.4], // the southern tomb with the cobras
  [-2, -269, 12, -250, 3.2], // the northern altar
  [70, 230, 127, 243, 6.5], [70, 201, 127, 214, 6.5], // either side of the hall of columns
];
/** The long mounds along the west wall, their backs rounded: they follow the ground in pieces. */
export const MOUNDS = [{ x: [-139, -113], h: 5.4, rise: 1.6 }, { x: [-108, -90], h: 3.2, rise: 0.8 }] as const;
export const moundPieces = () => MOUNDS.flatMap((m) => Array.from({ length: 12 }, (_, i) => ({ ...m, z0: -186 + i * 32, z1: -154 + i * 32, first: !i, last: i === 11 })));
export type Chapel = { x: number; dir: 1 | -1; z: number; half: number; deep: number; h: number; round: boolean };
/** The chapels: their fronts on the court at x, looking along `dir`. */
export const CHAPELS: Chapel[] = [
  ...Array.from({ length: 13 }, (_, i): Chapel => ({ x: 88, dir: 1, z: 64 + i * 8, half: 3.75, deep: 9.6, h: i === 0 || i === 12 ? 6.6 : 7.6, round: i > 0 && i < 12 })),
  ...Array.from({ length: 12 }, (_, i): Chapel => ({ x: 105, dir: -1, z: 55.6 + i * 9.1, half: 4.2, deep: 13, h: 5.6, round: i % 2 === 1 })),
];
export const PAVILION = { box: [59, 134, 68, 152] as Box, h: 5.6 };
/** The two houses: body, height to the spring of the roof, its rise; the front looks south on a walled court */
export const HOUSES = [{ box: [84, -54, 117, -22] as Box, h: 10.5, rise: 3.2, court: [80, -22, 121, -1] as Box, lily: false }, { box: [59, -119, 91, -94] as Box, h: 10.5, rise: 3.2, court: [57, -94, 93, -74] as Box, lily: true }] as const;
/** The temple on the pyramid's north side, the little closed room of the king's statue, the markers of the great court */
export const TEMPLE = { box: [-23, -90, 21, -55] as Box, h: 6, serdab: [22.5, -64, 30.5, -55] as Box, markers: [[16.5, 111.5], [22.5, 111.5]] as [number, number][], altar: [10, 56, 24, 63] as Box, throne: [94, 147, 99.5, 153] as Box };
export const liftAt = (b: readonly number[]) => saqqaraGround((b[0] + b[2]) / 2, (b[1] + b[3]) / 2);
export const chapelLift = (c: Chapel) => saqqaraGround(c.x, c.z);
export const houseLift = (h: (typeof HOUSES)[number]) => saqqaraGround((h.box[0] + h.box[2]) / 2, h.box[3]);
export const chapelBox = (c: Chapel): Box => [Math.min(c.x, c.x - c.dir * c.deep), c.z - c.half, Math.max(c.x, c.x - c.dir * c.deep), c.z + c.half];

// ---- walls --------------------------------------------------------------------------------------------------------------
const solid = (box: Box, lift: number, top: number, base = -8): LandmarkSolid => ({ rings: [ringOf(box)], base, top, lift });
function pyramidSolids(): LandmarkSolid[] {
  return STEPS.flatMap(([x, z, y0, y1], i) => [0, 1].map((k) => { const y = y0 + (y1 - y0) * k / 2, top = y0 + (y1 - y0) * (k + 1) / 2, d = (y1 - y0) * LEAN * (k + 0.5) / 2; return { rings: [ringOf([-x + d, -z + d, x - d, z - d])], base: i || k ? y : -14, top }; }));
}
function wallSolids(): LandmarkSolid[] {
  const T = WALL.thick;
  return wallPieces().flatMap((p) => {
    const [ox, oz] = p.out, inner = (q: readonly number[], d: number): [number, number] => [q[0] - ox * d, q[1] - oz * d], mid: [number, number] = [(p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2], lift = saqqaraGround(...mid);
    const part = (a: [number, number], b: [number, number], out: number, base = -8, top = WALL.h): LandmarkSolid => ({ rings: [[inner(a, -out), inner(b, -out), inner(b, T), inner(a, T)]], base, top, lift });
    if (p.kind !== 'door') return [part(p.a, p.b, p.kind === 'gate' ? WALL.gateOut : WALL.out)];
    const at = (u: number): [number, number] => [mid[0] + oz * 0, mid[1] + u];
    return [part(p.a, at(-WALL.way), WALL.gateOut), part(at(WALL.way), p.b, WALL.gateOut), part(at(-WALL.way), at(WALL.way), WALL.gateOut, WALL.doorH)];
  });
}
function courtSolids(): LandmarkSolid[] {
  const H = HALL, [x0, z0, x1, z1] = H.box, l = liftAt(H.box), T = TEMPLE;
  return [
    ...moundPieces().map((m) => solid([m.x[0], m.z0, m.x[1], m.z1], liftAt([m.x[0], m.z0, m.x[1], m.z1]), m.h + m.rise * 0.6)),
    ...MASSES.map((m) => solid([m[0], m[1], m[2], m[3]], liftAt(m), m[4])), ...CHAPELS.map((c) => solid(chapelBox(c), chapelLift(c), c.h + (c.round ? 1 : 0))),
    solid([x0, z0, x1, H.z - H.way], l, H.h), solid([x0, H.z + H.way, x1, z1], l, H.h), solid([x0, H.z - H.way, x1, H.z + H.way], l, H.nave, H.h - 1),
    solid(PAVILION.box, liftAt(PAVILION.box), PAVILION.h), ...HOUSES.flatMap((h) => [solid(h.box, houseLift(h), h.h + h.rise * 0.6), ...courtWalls(h.court).map((w) => solid(w, liftAt(w), 4.6))]),
    solid(T.box, liftAt(T.box), T.h), solid(T.serdab, liftAt(T.serdab), 3), solid(T.altar, liftAt(T.altar), 1.6), solid(T.throne, liftAt(T.throne), 1.4), ...T.markers.map(([x, z]) => solid([x - 2.4, z - 2.6, x + 2.4, z + 2.6], saqqaraGround(x, z), 1)),
  ];
}
/** the walls round a house's court, open to the south for a car */
export function courtWalls([x0, z0, x1, z1]: Box): Box[] { const m = (x0 + x1) / 2 + 6; return [[x0, z0, x0 + 1.4, z1], [x1 - 1.4, z0, x1, z1], [x0 + 1.4, z1 - 1.4, m - 2.6, z1], [m + 2.6, z1 - 1.4, x1 - 1.4, z1]]; }

// ---- the look -------------------------------------------------------------------------------------------------------------
const FRAME = { city: 'Saqqara', country: 'Egypt', anchor: [31.216586, 29.871210] as [number, number], heading: -4.25 * Math.PI / 180, status: 'review_needed' as const, assetRequests: [] };
const REFS = ['J.-Ph. Lauer, La pyramide a degres (1936-39) and his model of the precinct: the reconstruction followed', 'de/en Wikipedia, Djoser-Pyramide / Pyramid of Djoser: sizes, numbers of chapels, columns and gates', 'OpenStreetMap: outlines of the buildings and of the precinct', 'Guesses: heights of the solid masses, places of the false gates along the wall, the paint; the gate widened from 1 to 3.4 m for a car'];
const spread = (list: LandmarkSolid[], y1: number): Landmark['bounds'] => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of list) for (const [x, z] of s.rings[0]) { a = Math.min(a, x); b = Math.min(b, z); c = Math.max(c, x); d = Math.max(d, z); } return [Math.floor(a - 1), -28, Math.floor(b - 1), Math.ceil(c + 1), y1, Math.ceil(d + 1)]; };
function piece(id: string, name: string, collider: LandmarkSolid[], y1: number): Landmark { const bounds = spread(collider, y1); return { ...FRAME, id, name, sourceRefs: REFS, dimensionsMeters: [bounds[3] - bounds[0], y1, bounds[5] - bounds[2]], bounds, lods: [350, 1100], clear: [], collider }; }
export const DJOSER_PAST: PastLook[] = [{ of: 'pyramid_djoser', year: -2650, about: true, shows: [
  { ...FRAME, id: 'pyramid_djoser@-2650', name: 'Пирамида Джосера, около 2650 до н. э.', sourceRefs: REFS, dimensionsMeters: [121, 62.5, 109], bounds: [-64, -14, -58, 64, 62.5, 58], lods: [500, 1500], sink: 10, clear: ringOf([-160, -312, 147, 264]), collider: pyramidSolids() },
  piece('pyramid_djoser@-2650-wall', 'Ограда Джосера, около 2650 до н. э.', wallSolids(), 14),
  piece('pyramid_djoser@-2650-court', 'Дворы и храмы Джосера, около 2650 до н. э.', courtSolids(), 14),
] }];
