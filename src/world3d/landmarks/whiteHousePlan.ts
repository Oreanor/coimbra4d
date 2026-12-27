import type { Landmark, LandmarkSolid } from './registry.ts';
import { box, solid, stairSolids, type Ring, type Stair } from './americanPlan.ts';

// The White House, metres; −z north, to the avenue and the carriage porch, +z south, to the lawn and the bow; y = 0 the
// drive before the north door. The house's outline, porch, bow, west colonnade and West Wing are the map's.
// Published: the house 168 by 85.5 ft without its porches; parapet 50 ft 4 in over the north lawn and 60 ft over the south
// one, roof 10 ft higher; eight tall columns to the north, six round the bow, the balcony of 1946 between them.
// The East Wing stands as it did until October 2025, by eye: the map has only the new ballroom's building site there.

export const WHITE_HOUSE = {
  half: [26, 13.25] as [number, number],
  y: { low: -1.7, belt: 1.1, floor: 1.3, foot: 1.9, cap: 11.8, frieze: 12.9, cornice: 13.7, rail: 15.3, roof: 18.4, chimney: 20 },
  /** the set-back upper storey */
  top: [-22.6, -9.4, 22.6, 9.9] as [number, number, number, number],
  /** the carriage porch: brought 1.4 m further out than the map has it, so that the map's drive passes between its columns */
  north: { half: 8.1, front: -27.2, floor: -18.2, columns: [[-7.2, -26.4], [-2.4, -26.4], [2.4, -26.4], [7.2, -26.4], [-7.2, -20], [7.2, -20], [-7.2, -15.6], [7.2, -15.6]] as [number, number][] },
  bow: { z: 10.85, r: 9.8, columns: 9, wall: 6.6, from: 15 * Math.PI / 180 },
  west: { floor: -2, cornice: 5, rail: 5.7, attic: 7.7, top: 8.6 },
  walk: { floor: -1.6, top: 1.9, rail: 2.6 },
} as const;
/** The low walks to the wings: x from, to; walls z0..z1, the open side with its columns to the south at `front`. */
export const WALKS = [{ x0: -64.6, x1: -26, z0: -2, z1: 5.6, front: 9 }, { x0: 26, x1: 64, z0: -2.6, z1: 4.4, front: 7.6 }] as const;
/** The wings' blocks: box, floor, how it ends on top. */
export const WINGS = [
  { box: [-110.1, 7.8, -78.5, 38.4], upper: [-107.6, 10.4, -81, 35.8] }, { box: [-78.5, -2, -67.4, 28], upper: null }, { box: [64, -8.4, 86, 28], upper: [67.4, -5, 82.6, 24.6] },
] as { box: [number, number, number, number]; upper: [number, number, number, number] | null }[];
/** The Oval Office: middle and half sizes. */
export const OVAL = { x: -74.3, z: 33.4, a: 5.1, b: 6 };
/** The covered walk along the West Wing's garden side, and the porches of the wings: [x0, z0, x1, z1]. */
export const GARDEN_WALK = [-67.4, 9, -64.6, 28] as const, WEST_PORCH = [-98.6, 1.4, -90.2, 7.8] as const, EAST_PORCH = [86, 5, 91, 15] as const, SIDE_PORCH = [-118.4, 22.6, -110.1, 27.7] as const;

export const NORTH_STAIR: Stair = { along: 'z', side: [-5.5, 5.5], foot: -21.5, head: -18.2, y0: -0.8, y1: 1.3 };

/** Points round the bow from the east end to the west one. */
export const bowArc = (r: number, n: number, from: number = WHITE_HOUSE.bow.from): Ring => Array.from({ length: n + 1 }, (_, i) => { const a = from + (Math.PI - 2 * from) * i / n; return [Math.cos(a) * r, WHITE_HOUSE.bow.z + Math.sin(a) * r]; });
/** The two curved flights from the lawn to the bow's floor: angle round the bow's middle at the foot and the head (radians), radii. */
export const CURVED = { foot: 1.4, head: 0.72, end: 0.5, r0: 9.8, r1: 12.6 };

export function whiteHouseSolids(): LandmarkSolid[] {
  const W = WHITE_HOUSE, Y = W.y, N = W.north, B = W.bow, out: LandmarkSolid[] = [], put = (ring: Ring, base: number, top: number) => { out.push(solid(ring, base, top)); }, [hx, hz] = W.half;
  put(box(-hx, -hz, hx, hz), Y.low, Y.rail); put(box(...W.top), Y.rail, Y.roof);
  // the carriage porch
  put(box(-N.half, N.floor, N.half, -hz), -1, Y.floor); for (const s of [-1, 1]) put(box(s * 5.5, -21.5, s * N.half, N.floor), -1, Y.floor);
  out.push(...stairSolids(NORTH_STAIR));
  for (const [x, z] of N.columns) { put(box(x - 0.8, z - 0.8, x + 0.8, z + 0.8), -1, Y.floor); put(box(x - 0.6, z - 0.6, x + 0.6, z + 0.6), Y.floor - 0.1, Y.cap); }
  put(box(-N.half, N.front, N.half, -hz), Y.cap, 16);
  // the bow with its porch, and the flights up to it
  put([...bowArc(B.wall, 8, 0.3), [-B.wall, hz], [B.wall, hz]], Y.low, Y.rail); put([...bowArc(B.r, 12), [-9.4, hz], [9.4, hz]], Y.low, Y.belt); put([...bowArc(B.r, 12), [-9.4, hz], [9.4, hz]], Y.cap, Y.rail);
  const at = (a: number, r: number, s: number): [number, number] => [s * Math.cos(a) * r, B.z + Math.sin(a) * r];
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const C = CURVED, a = C.foot + (C.head - C.foot) * i / 4, b = i < 4 ? C.foot + (C.head - C.foot) * (i + 1) / 4 : C.end; put([at(i < 4 ? a : C.head, C.r0, s), at(i < 4 ? a : C.head, C.r1, s), at(b, C.r1, s), at(b, C.r0, s)], Y.low, i < 4 ? Y.low + (Y.belt - Y.low) * (i + 1) / 4 + 0.6 : Y.belt + 1); }
  // the walks and the wings
  for (const w of WALKS) { put(box(w.x0, w.z0, w.x1, w.z1), W.walk.floor, W.walk.rail); put(box(w.x0, w.z1, w.x1, w.front), 0.9, W.walk.rail); const n = 9; for (let i = 0; i < n; i++) { const x = w.x0 + (i + 0.5) * (w.x1 - w.x0) / n; put(box(x - 0.3, w.front - 0.6, x + 0.3, w.front), W.walk.floor, 0.9); } }
  for (const { box: b, upper } of WINGS) { put(box(...b), W.west.floor, W.west.rail); if (upper) put(box(...upper), W.west.rail, W.west.attic); }
  put(Array.from({ length: 16 }, (_, k): [number, number] => [OVAL.x + Math.cos(k / 8 * Math.PI) * OVAL.a, OVAL.z + Math.sin(k / 8 * Math.PI) * OVAL.b]), W.west.floor, W.west.rail + 0.8);
  { const [a, b, c, d] = GARDEN_WALK; put(box(a, b, c, d), 1.6, W.walk.rail); for (let i = 0; i < 6; i++) { const z = b + 1 + i * (d - b - 1.4) / 5; put(box(c - 0.7, z - 0.3, c - 0.1, z + 0.3), W.west.floor, 1.6); } }
  { const [a, b, c, d] = WEST_PORCH; put(box(a, b, c, d), 2, 3.4); for (const x of [a + 0.5, a + 2.7, c - 2.7, c - 0.5]) put(box(x - 0.3, b + 0.1, x + 0.3, b + 0.7), W.west.floor, 2); }
  { const [a, b, c, d] = EAST_PORCH; put(box(a, b, c, d), 2, 3.4); for (const z of [b + 0.5, b + 3.5, d - 3.5, d - 0.5]) put(box(c - 0.8, z - 0.3, c - 0.2, z + 0.3), W.west.floor - 1, 2); }
  { const [a, b, c, d] = SIDE_PORCH; put(box(a, b, c, d), 2, 3.4); for (const z of [b + 0.4, d - 0.4]) for (const x of [a + 0.4, a + 4]) put(box(x - 0.3, z - 0.3, x + 0.3, z + 0.3), W.west.floor - 1, 2); }
  return out;
}

export const WHITE_HOUSE_ENTRY: Landmark = {
  id: 'white_house',
  name: 'Белый дом',
  city: 'Washington',
  country: 'United States',
  sourceRefs: [
    'OpenFreeMap tiles 14/4685-4686/6267 (OSM building parts): anchor, turn, the house, its porch and bow, the west colonnade, the West Wing and the Oval Office, the drives (landmarks/whiteHousePlan)',
    'whitehousehistory.org, White House Dimensions: 168 ft by 85 ft 6 in; parapet 50 ft 4 in over the north lawn, 60 ft over the south; roof 60 ft 4 in and 70 ft; Wikipedia, White House: the porches, the bow, the balcony of 1946, the East Wing pulled down in October 2025',
    'By eye: storeys, windows, orders, the wings\' heights, the curved steps; the East Wing and its colonnade as they stood until 2025',
  ],
  dimensionsMeters: [209, 21.4, 68],
  anchor: [-77.036551, 38.897678],
  heading: 0,
  bounds: [-119, -5.2, -28.2, 92.2, 27.4, 40],
  lods: [420, 1400],
  // (0.6 m up: the game's ground falls less towards the lawn than the real one)
  seat: [0, -30, -0.6],
  clear: box(-119, -28.5, 107.5, 40),
  // the new ballroom's site
  clearRings: [box(26, 40, 108, 92)],
  collider: whiteHouseSolids(),
  status: 'review_needed',
  assetRequests: [],
};
