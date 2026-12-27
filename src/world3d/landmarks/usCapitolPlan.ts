import type { Landmark, LandmarkSolid } from './registry.ts';
import { box, round, solid, stairSolids, type Ring, type Stair } from './americanPlan.ts';

// The United States Capitol, metres; +z east, to the plaza and the great steps, +x north, to the Senate; y = 0 the plaza
// before the east front. Outlines are the map's. Published: 751 ft 4 in long; 288 ft from the plaza to the top of the
// statue, 210 ft to the balcony under the lantern, the dome from its skirt to the statue's foot 199 ft, 135 ft across;
// 36 columns round the drum, 36 windows in each of its three rows, 12 columns in the lantern; statue 19.5 ft on 18.5.
// The land falls 14 m to the west: there the building stands on a terrace with two grand flights of steps.

export const CAPITOL = {
  /** the storeys: ground floor of great blocks, the order over two floors, cornice, balustrade */
  y: { floor: 6.3, order: 6.9, cap: 17.2, frieze: 18.8, cornice: 20, rail: 21.2 },
  /** the walls, north half (x > 0) from the middle of the east side round to the middle of the west: the south half mirrors it */
  half: [[53.3, 28.5], [53.3, 19.2], [67.5, 19.2], [67.5, 34.5], [111, 34.5], [111, -37.9], [67.5, -37.9], [67.5, -6.6], [53.3, -6.6], [53.3, -19.8], [26.5, -19.8], [26.5, -41.6]] as [number, number][],
  /** the same as boxes, for roofs and walls that stop: half length along x from, to, z from, to */
  blocks: [[0, 53.3, -19.8, 28.5], [0, 26.5, -41.6, -19.8], [53.3, 67.5, -6.6, 19.2], [67.5, 111, -37.9, 34.5]] as [number, number, number, number][],
  /** the middle's colonnade to the plaza (160 ft wide), its eight columns under the gable brought forward */
  east: { half: 25.5, z: 32.4, mid: 12.1, front: 35.4 },
  wing: { x: 89.4, z: 38.9, half: 11.8, front: 42.4 },
  dome: { z: -1.9, skirt: [19.9, 24.6, 27], drum: { foot: 28.2, cap: 36.4, top: 38.8, rail: 40, columns: 17.5, wall: 14.4, edge: 18.55 }, upper: { r: 15.1, cap: 48, top: 49.3, edge: 16.05 }, attic: { r: 13.9, top: 52 }, shell: { r: 13.2, y: 52, b: 12.24, end: 63.4 }, lantern: { floor: 64, r: 3.5, cap: 70.2, top: 71.7, end: 76.2 }, statue: 81.85, top: 87.8 },
  /** the low domes over the old House and Senate */
  low: { x: 38.7, z: -2, r: 11.4, top: 25.6 },
  terrace: { west: -56.6, side: 131, apron: 31, foot: 40, inner: 110 },
} as const;

export const EAST_STAIRS: Stair[] = [
  { along: 'z', side: [-9.8, 9.8], foot: 51.4, head: 35.4, y0: -0.6, y1: 6.3 },
  ...[-1, 1].map((s): Stair => ({ along: 'z', side: s > 0 ? [78.3, 100.9] : [-100.9, -78.3], foot: 63.8, head: 42.4, y0: -1.3, y1: 6.3 })),
];
/** The carriage way under the middle steps, from side to side: z from, to, how high. */
export const CARRIAGE = { z0: 36.3, z1: 40.5, top: 3.4 };
/** Olmsted's two flights to the west, each with a landing; and the low ones at the terrace's two ends by the plaza. */
export const WEST_STAIRS: Stair[] = [-1, 1].flatMap((s): Stair[] => {
  const side: [number, number] = s > 0 ? [22, 32.6] : [-32.6, -22];
  return [{ along: 'z', side, foot: -86.4, head: -69.3, y0: -7, y1: 0 }, { along: 'z', side, foot: -105, head: -90.6, y0: -12.9, y1: -7 }];
});
export const APRON_STAIRS: Stair[] = [-1, 1].map((s) => ({ along: 'z', side: s > 0 ? [113, 128] : [-128, -113], foot: 40, head: 31, y0: -3.3, y1: 0 }));
/** The west terrace: its floor as boxes, its edge (north half, from the middle of the west side round to the plaza). */
export const TERRACE_FLOOR: [number, number, number, number][] = [
  [-131, -56.6, 131, -37.9], [-131, -37.9, -111, 31], [111, -37.9, 131, 31], [-59.4, -69.3, 59.4, -56.6], [-18.6, -75, 18.6, -69.3], [35.4, -72, 59.4, -69.3], [-59.4, -72, -35.4, -69.3],
  [118.5, -60, 132.8, -56.6], [-132.8, -60, -118.5, -56.6], [26.5, -37.9, 67.5, -6.6], [-67.5, -37.9, -26.5, -6.6], [53.3, 19.2, 67.5, 31], [-67.5, 19.2, -53.3, 31],
];
export const TERRACE_EDGE: [number, number][] = [[0, -75], [18.6, -75], [18.6, -69.3], [35.4, -69.3], [35.4, -72], [59.4, -72], [59.4, -56.6], [118.5, -56.6], [118.5, -60], [132.8, -60], [132.8, -46], [131, -46], [131, 31], [111, 31]];

/** A stretch of the terrace's edge that carries a balustrade: not where a flight of steps begins. */
export function railRuns(): [[number, number], [number, number]][] {
  const out: [[number, number], [number, number]][] = [];
  for (let i = 0; i + 1 < TERRACE_EDGE.length; i++) {
    const [a, b] = [TERRACE_EDGE[i], TERRACE_EDGE[i + 1]], gap = a[1] === -69.3 && b[1] === -69.3 ? [22, 32.6] : a[1] === 31 ? [128, 113] : null;
    for (const s of [1, -1]) {
      const at = (x: number, z: number): [number, number] => [x * s, z], put = (p: [number, number], q: [number, number]) => out.push(s > 0 ? [p, q] : [q, p]);
      if (gap) { put(at(a[0], a[1]), at(gap[0], a[1])); put(at(gap[1], b[1]), at(b[0], b[1])); } else put(at(...a), at(...b));
    }
  }
  return out;
}

export function usCapitolSolids(): LandmarkSolid[] {
  const C = CAPITOL, Y = C.y, D = C.dome, out: LandmarkSolid[] = [], both = (ring: (s: 1 | -1) => Ring, base: number, top: number) => { for (const s of [1, -1] as const) out.push(solid(ring(s), base, top)); };
  for (const [a, b, z0, z1] of C.blocks) if (a) both((s) => box(s * a, z0, s * b, z1), 0, Y.rail); else out.push(solid(box(-b, z0, b, z1), 0, Y.rail));
  // the porches: floor, columns, what they carry
  const E = C.east, W = C.wing;
  out.push(solid(box(-E.half, 28.5, E.half, E.z), 0, Y.floor), solid(box(-E.mid, E.z, E.mid, E.front), 0, Y.floor));
  out.push(solid(box(-E.half, 28.5, E.half, E.z), Y.cap, Y.rail), solid(box(-E.mid, E.z, E.mid, E.front), Y.cap, 23));
  for (const [x, z] of eastColumns()) out.push(solid(box(x - 0.5, z - 0.5, x + 0.5, z + 0.5), Y.floor, Y.cap));
  both((s) => box(s * 67.5, 34.5, s * 111, W.z), 0, Y.floor); both((s) => box(s * (W.x - W.half), W.z, s * (W.x + W.half), W.front), 0, Y.floor);
  both((s) => box(s * 67.5, 34.5, s * 111, W.z), Y.cap, Y.rail); both((s) => box(s * (W.x - W.half), W.z, s * (W.x + W.half), W.front), Y.cap, 23);
  for (const [x, z] of wingColumns()) both((s) => box(s * (x - 0.5), z - 0.5, s * (x + 0.5), z + 0.5), Y.floor, Y.cap);
  // the cheeks of the great steps
  { const G = CARRIAGE; both((s) => box(s * 9.8, 32.4, s * 11.7, G.z0), 0, Y.floor); both((s) => box(s * 9.8, G.z0, s * 11.7, G.z1), G.top, Y.floor); both((s) => box(s * 9.8, G.z1, s * 11.7, 46), 0, Y.floor); }
  both((s) => box(s * 9.8, 46, s * 11.7, 50.6), 0, 3);
  for (const x of [77.35, 101.85]) { both((s) => box(s * (x - 0.95), 42.4, s * (x + 0.95), 53), 0, Y.floor); both((s) => box(s * (x - 0.95), 53, s * (x + 0.95), 60.5), 0, 3); }
  // porches no one drives up to
  both((s) => box(s * 53.3, 19.2, s * 67.5, 21.7), 0, Y.rail); both((s) => box(s * 53.3, -9.1, s * 67.5, -6.6), 0, Y.rail);
  both((s) => box(s * 72.6, -41.1, s * 105.8, -37.9), 0, Y.rail); both((s) => box(s * 111, -19.8, s * 114.5, 18.3), 0, Y.rail);
  out.push(solid(box(-16.2, -45.3, 16.2, -41.6), 0, Y.rail));
  // the domes
  for (const [r, a, b] of [[20.6, 21.2, 27], [18.4, 27, 40], [16, 40, 49.3], [13.9, 49.3, 54.5], [12.4, 54.5, 58], [10, 58, 61.2], [6.8, 61.2, 64.8], [3.9, 64.8, 74], [1.5, 74, D.top]]) out.push(solid(round(0, D.z, r), a, b));
  both((s) => round(s * C.low.x, C.low.z, C.low.r, 12), 21.2, 23.2); both((s) => round(s * C.low.x, C.low.z, 7, 12), 23.2, 25.2);
  // the terrace with its balustrades and steps
  for (const [x0, z0, x1, z1] of TERRACE_FLOOR) out.push(solid(box(x0, z0, x1, z1), -1, 0));
  for (const s of [...EAST_STAIRS.slice(1), ...WEST_STAIRS, ...APRON_STAIRS]) out.push(...stairSolids(s));
  for (const s of stairSolids(EAST_STAIRS[0])) { const z = s.rings[0].map((p) => p[1]); out.push(Math.min(...z) < CARRIAGE.z1 - 0.1 && Math.max(...z) > CARRIAGE.z0 + 0.1 ? { ...s, base: CARRIAGE.top } : s); }
  both((s) => box(s * 22, -90.6, s * 32.6, -86.4), -8, -7);
  for (const s of WEST_STAIRS) for (const [x, w] of [[s.side[0], -0.9], [s.side[1], 0.9]]) for (let i = 0; i < 4; i++) { const at = (t: number) => s.foot + (s.head - s.foot) * t, y = s.y0 + (s.y1 - s.y0) * (i + 1) / 4; out.push(solid(box(x, at(i / 4), x + w, at((i + 1) / 4)), y - 3, y + 0.9)); }
  both((s) => box(s * 21.1, -90.6, s * 22, -86.4), -8, -6); both((s) => box(s * 32.6, -90.6, s * 33.5, -86.4), -8, -6);
  for (const [p, q] of railRuns()) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: [number, number] = [-(q[1] - p[1]) / l * 0.5, (q[0] - p[0]) / l * 0.5]; if (l > 0.6) out.push(solid([p, q, [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]], -1, 1.1)); }
  // the two glass roofs of the visitors' halls under the plaza
  both((s) => box(s * 15.4, 82.4, s * 33.4, 112), 0, 0.6);
  return out;
}

/** The columns of the middle's porch: the front eight, the row behind them all along, short of the door. */
export function eastColumns(): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < 8; i++) out.push([-11.2 + i * 3.2, 34.5]);
  for (const s of [-1, 1]) for (const x of [4.8, 8, 11.2, 14.4, 17.6, 20.8, 24.4]) out.push([s * x, 31.5]);
  return out;
}
/** Those of a wing: eight before, seven to either side of the way in behind them. */
export function wingColumns(): [number, number][] {
  const out: [number, number][] = [], X = CAPITOL.wing.x;
  for (let i = 0; i < 8; i++) out.push([X - 10.85 + i * 3.1, 41.5]);
  for (const s of [-1, 1]) for (const x of [4.65, 7.75, 10.85, 14.2, 17.5, 20.8]) out.push([X + s * x, 38]);
  return out;
}

export const US_CAPITOL_ENTRY: Landmark = {
  id: 'us_capitol',
  name: 'Капитолий США',
  city: 'Washington',
  country: 'United States',
  sourceRefs: [
    'OpenFreeMap tiles 14/4687/6267-6268 (OSM building parts): anchor, turn, every wall, the porches, the steps, the terrace, the dome\'s tiers (landmarks/usCapitolPlan)',
    'aoc.gov, Dome Restoration by the Numbers: 288 ft over the East Front Plaza, 210 ft to the lantern\'s balcony, 199 ft from skirt to statue, 135 ft across, 36 columns, 3 x 36 windows, 12 columns above, statue 19.5 ft; Wikipedia, United States Capitol: 751 ft 4 in long',
    'By eye: the storeys\' heights, the bays of the walls, the wings\' and corridors\' columns, balustrades, gables, the levels of the west steps',
  ],
  dimensionsMeters: [229, 87.8, 110],
  anchor: [-77.00905, 38.889811],
  // +z to the east, over the plaza
  heading: Math.PI / 2,
  bounds: [-133.6, -14.4, -106.4, 133.6, 88.2, 112.4],
  lods: [550, 1900],
  seat: [0, 62],
  clear: box(-134, -76.5, 134, 63),
  clearRings: [box(-36, 80, 36, 114)],
  grounds: [{ from: [-133, -50], to: [133, -50], half: 26 }, { from: [0, -76], to: [0, -111], half: 34 }, { from: [121, -46], to: [121, 41], half: 12 }, { from: [-121, -46], to: [-121, 41], half: 12 }],
  collider: usCapitolSolids(),
  status: 'review_needed',
  assetRequests: [],
};
