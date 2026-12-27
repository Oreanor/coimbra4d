import type { Landmark, LandmarkSolid } from './registry.ts';

// The Parthenon as it stands today, in metres in its own frame: +x to the east front, +z to the south, y = 0 the foot
// of its steps. Sizes after the published survey (stylobate 69.51 x 30.86 m, columns 10.43 m, entablature 3.29 m, gable
// field 3.46 m); which columns, walls and beams stand, and how high, after the map's own parts, each drawn there.
//
// The map's ground slopes under it: 2 m over the anchor at the north-east corner, 7 m under it at the south-west one.
// The temple stands level on its rock foundation (`level`), whose courses show more and more to the west and south; a
// flight of rock-cut steps leads down from the west front, as there really is one.

export const PARTHENON = {
  /** the foot of the steps over the anchor's ground */
  level: 1,
  steps: { hx: 34.755, hz: 15.43, count: 3, tread: 0.7, top: 1.57 },
  foundation: { x0: -36.7, x1: 36.6, z0: -17.3, z1: 17.4, y0: -10 },
  /** columns' axes: 17 along the sides, 8 across the fronts */
  axes: {
    x: [-33.73, -30.07, -25.77, -21.48, -17.18, -12.89, -8.59, -4.3, 0, 4.3, 8.59, 12.89, 17.18, 21.48, 25.77, 30.07, 33.73],
    z: [-14.42, -10.74, -6.44, -2.15, 2.15, 6.44, 10.74, 14.42],
  },
  column: { r: 0.95, y0: 1.57, y1: 12 },
  beam: { y: { foot: 12, frieze: 13.35, geison: 14.7, top: 15.29 }, thick: 1.77, out: 0.72, hx: 34.62, hz: 15.31, corner: 0.42 },
  /** the gable: its field's half width and rise, the thickness of the sloping cornice */
  gable: { half: 14.17, rise: 3.46, cornice: 0.62 },
  /** the inner building on two more steps, with six columns before either end */
  inner: { hx: 29.6, hz: 11, y: 2.27, columnX: 28.7, z: [-10.05, -6.2, -2.07, 2.07, 6.2, 10.05], r: 0.85, y1: 12.35, wall: 10.72, thick: 1.17 },
  door: { x0: -24.3, x1: -21.8, half: 2.46, top: 12.2 },
} as const;

/** The south side's columns that lost their upper part in 1687: which one from the west, how high it stands. */
export const SOUTH_STUMPS: Record<number, number> = { 8: 9.4, 9: 4.6, 10: 3.4, 11: 8.3 };
/** The columns of the east porch, from the north: the height standing, if not the whole. */
export const PORCH_STUMPS: (number | null)[] = [3.7, 5.9, 7.9, null, null, null];
/** The beams of the south side end here. */
export const SOUTH_GAP = [-4.55, 17.15] as const;
/** What is left of the long walls: from, to, height over the floor of the temple's steps' foot. */
export const NORTH_WALL: [number, number, number][] = [[-21.8, -19.2, 14.1], [-19.2, -18.5, 12.1], [-18.5, -14.6, 9.1], [-14.6, -13.5, 7.1], [-13.5, -12.6, 5.6], [-12.6, 26, 3.6]];
export const SOUTH_WALL: [number, number, number][] = [[-21.8, -20.7, 14.1], [-20.7, -19.6, 11.6], [-19.6, -17.6, 9.6], [-17.6, -12.7, 8.1], [-12.7, -8.1, 6.6], [-8.1, -6.9, 5.6], [-6.9, -5.4, 4.6], [-5.4, -2.6, 3.6], [-2.6, 26, 2.85]];
/** The two stumps of the east cross wall: from z to z. */
export const EAST_WALL: [number, number][] = [[-9.55, -2.6], [2.6, 9.55]];
/** What is left of the east gable: at the south corner and at the north one, metres in from the corner of the cornice. */
export const EAST_GABLE = { south: 7.6, north: 6.1 } as const;
/** The rock-cut steps before the west front: down from the foundation to the ground. */
export const WEST_STEPS = { x0: -37.9, count: 21, tread: 0.46, rise: 0.4, z0: -15.5, z1: 5.5 } as const;

type Ring = [number, number][];
export const box = (x0: number, z0: number, x1: number, z1: number): Ring => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const post = (x: number, z: number, r: number): Ring => [[x - r, z - r * 0.41], [x - r * 0.41, z - r], [x + r * 0.41, z - r], [x + r, z - r * 0.41], [x + r, z + r * 0.41], [x + r * 0.41, z + r], [x - r * 0.41, z + r], [x - r, z + r * 0.41]];
type Add = (ring: Ring, base: number, top: number, hole?: Ring) => void;

/** What every age of the temple stands on: the foundation, the steps, the inner floor, the way up from the west. */
export function parthenonGround(add: Add) {
  const { steps: s, foundation: f, inner } = PARTHENON;
  add(box(f.x0, f.z0, f.x1, f.z1), f.y0, 0);
  for (let i = 0; i < s.count; i++) { const o = (s.count - 1 - i) * s.tread; add(box(-s.hx - o, -s.hz - o, s.hx + o, s.hz + o), -1, s.top * (i + 1) / s.count); }
  add(box(-inner.hx, -inner.hz, inner.hx, inner.hz), 0, inner.y);
  const w = WEST_STEPS;
  add(box(w.x0, w.z0, f.x0, w.z1), f.y0, 0);
  for (let i = 0; i < w.count; i += 3) add(box(w.x0 - (i + 3) * w.tread, w.z0, w.x0 - i * w.tread, w.z1), f.y0 - 1, -(i + 2) * w.rise);
}

/** The outer columns: axis x, axis z, the number along its side (south from the west), whether of the south side. */
export function outerColumns(): { x: number; z: number; i: number; side: 'south' | 'north' | 'east' | 'west' }[] {
  const { x, z } = PARTHENON.axes, last = x.length - 1;
  return [
    ...x.map((a, i) => ({ x: a, z: z[7], i, side: 'south' as const })), ...x.map((a, i) => ({ x: a, z: z[0], i, side: 'north' as const })),
    ...z.slice(1, 7).flatMap((a, i) => [{ x: x[0], z: a, i: i + 1, side: 'west' as const }, { x: x[last], z: a, i: i + 1, side: 'east' as const }]),
  ];
}

export function parthenonSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], P = PARTHENON, { beam: b, inner: n, gable: g } = P;
  const add: Add = (ring, base, top, hole) => out.push({ rings: hole ? [ring, hole] : [ring], base, top, lift: P.level });
  parthenonGround(add);
  for (const c of outerColumns()) {
    const stump = c.side === 'south' ? SOUTH_STUMPS[c.i] : undefined;
    add(post(c.x, c.z, P.column.r), P.column.y0, stump === undefined ? P.column.y1 : P.column.y0 + stump);
  }
  // the beams over them: the north side and both fronts, the two ends of the south side
  const zi = b.hz - b.thick, xi = b.hx - b.thick;
  add(box(-b.hx, -b.hz, b.hx, -zi), b.y.foot, b.y.top);
  add(box(-b.hx, -zi, -xi, zi), b.y.foot, b.y.top); add(box(xi, -zi, b.hx, zi), b.y.foot, b.y.top);
  add(box(-b.hx, zi, SOUTH_GAP[0], b.hz), b.y.foot, b.y.top); add(box(SOUTH_GAP[1], zi, b.hx, b.hz), b.y.foot, b.y.top);
  // the gables
  add(box(-b.hx, -5, -b.hx + 1.6, 5), b.y.top, b.y.top + g.rise * 0.9);
  add(box(-b.hx, -11, -b.hx + 1.6, -5), b.y.top, b.y.top + g.rise * 0.45); add(box(-b.hx, 5, -b.hx + 1.6, 11), b.y.top, b.y.top + g.rise * 0.45);
  // the porches
  for (const [i, z] of n.z.entries()) {
    add(post(-n.columnX, z, n.r), n.y, n.y1);
    add(post(n.columnX, z, n.r), n.y, n.y + (PORCH_STUMPS[i] ?? n.y1 - n.y));
  }
  add(box(-n.columnX - 0.8, -n.wall, -n.columnX + 0.8, n.wall), n.y1, 14.6);
  // the walls: the west one with its door, the stepped ends of the long ones, the foot of the east one
  const wi = n.wall - n.thick, d = P.door;
  for (const s of [-1, 1]) {
    add(s < 0 ? box(d.x0, -n.wall, d.x1, -d.half) : box(d.x0, d.half, d.x1, n.wall), n.y, 14.6);
    add(s < 0 ? box(-27.9, -n.wall, d.x0, -wi) : box(-27.9, wi, d.x0, n.wall), n.y1, 14.6);
    add(s < 0 ? box(-25.6, -n.wall, d.x0, -wi) : box(-25.6, wi, d.x0, n.wall), n.y, n.y1);
  }
  add(box(d.x0, -d.half, d.x1, d.half), d.top, 14.6);
  for (const [a, e, top] of NORTH_WALL) add(box(a, -n.wall, e, -wi), n.y, top);
  for (const [a, e, top] of SOUTH_WALL) add(box(a, wi, e, n.wall), n.y, top);
  for (const [a, e] of EAST_WALL) add(box(22.1, a, 24.3, e), n.y, 3.3);
  return out;
}

export const PARTHENON_ENTRY: Landmark = {
  id: 'parthenon', name: 'Парфенон', city: 'Athens', country: 'Greece',
  sourceRefs: [
    'Plan, turn, the standing columns, walls and beams with their heights: OSM building parts (OpenFreeMap tile 14/9271/6321), one part a column',
    'Stylobate 69.51 x 30.86 m, columns 10.43 m high and 1.90 m thick, entablature 3.29 m, gable field 28.35 x 3.46 m, door 4.92 x 10 m: de.wikipedia.org/wiki/Parthenon; structurae.net/en/structures/parthenon',
    'What was put up again (eight north columns and their beams, two whole and three part columns of the east porch, the west porch with its beams): Acropolis Restoration Service leaflet, acropolisrestoration.ysma.gr/wp-content/uploads/2025/05/06_PARTHENWN_EN.pdf',
    'By eye: how ragged the broken tops are, which blocks are new marble, the edge of the west gable, the statues in the corners of the east one, the width of the west steps',
  ],
  dimensionsMeters: [85.4, 30.5, 37.1],
  anchor: [23.726617, 37.971503], heading: 13.2 * Math.PI / 180,
  bounds: [-47.6, -11.5, -18.5, 37.8, 19, 18.6], lods: [260, 1100],
  clear: [[-38, -18.5], [38, -18.5], [38, 18.5], [-38, 18.5]],
  collider: parthenonSolids(), status: 'review_needed', assetRequests: [],
};
