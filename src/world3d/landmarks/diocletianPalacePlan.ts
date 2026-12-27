import type { Landmark, LandmarkSolid } from './registry.ts';

// Diocletian's Palace in Split, in plain numbers. x runs along the sea front to the east, z down to the sea; y = 0 is the
// court of the Peristyle, some 8 m over the sea. The sizes are the excavators', laid on the outlines of today's map.

type Point = [number, number];
/** x0, z0, x1, z1 */
export type Box = readonly [number, number, number, number];
export const ring = ([x0, z0, x1, z1]: Box): Point[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** The faces of the walls, how thick they are, how high the masonry stands on the land side and over the sea. */
export const WALL = { west: -79.5, east: 79, north: -102, south: 93.5, thick: 2.1, top: 16, sea: 14 } as const;
/** The streets inside: the one from the Golden Gate leans a little, as on the map. */
export const GATES = { golden: -4, silver: -9.8, iron: -10.6, sea: -0.6 } as const;
export const DOOR = { half: 2.1, high: 4.4 } as const;

/** The ground, metres over the sea: a gentle fall to the Peristyle and past it, down to the quay, level to the water. */
const SLOPE = [[-125, 10], [45, 7.445], [82, 2.5], [141, 1.9]] as const;
const heightOf = (z: number) => {
  const k = Math.max(1, SLOPE.findIndex(([at]) => at >= z)), [a, b] = [SLOPE[k - 1], SLOPE[k]];
  return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]);
};
const ZERO = heightOf(10);
/** The ground in the model's frame. */
export const groundY = (z: number) => heightOf(Math.max(-125, Math.min(141, z))) - ZERO;
/** The sea in the model's frame. */
export const SEA_Y = -ZERO;
const plate = (z0: number, z1: number) => ([[-94, z0], [94, z0], [94, z1], [-94, z1]] as const).map(([x, z]) => [x, z, heightOf(z)] as const);

/** The corner towers as the map has them; the one in the south-west fell about 1550. */
export const CORNERS = { ne: [73.6, -111.5, 85, -99.5], nw: [-88.6, -114, -76.6, -101.9], se: [80.4, 90.9, 92.4, 102.6], sw: [-92.9, 90.9, -80.9, 102.6] } as const satisfies Record<string, Box>;

export const PERISTYLE = { west: -5.9, east: 7, from: -5.2, to: 27.6, bays: 7, spring: 5.5, top: 9 } as const;
/** The porch at the south end, and the round hall behind it on its square block: the floor lies over the way to the cellars. */
export const PORCH = { x0: -7.2, x1: 7.8, from: 28, to: 33.6, floor: 2.6, way: 1.9, mid: 0.3 } as const;
export const ROUND = { x: 0.6, z: 42, r: 6, x0: -7.4, x1: 8.6, from: 33.6, to: 50.3, block: 11.5, top: 17 } as const;
export const TOMB = { x: 31.5, z: 19.5, core: 9.93, columns: 12, count: 24, podium: 3.7, stage: 11.6, top: 17.6, peak: 23.6 } as const;
export const BELFRY = { x: 13.8, z: 19.3, half: 5.1, top: 57 } as const;
export const JUPITER = { x0: -53, x1: -42, z0: 13.4, z1: 21.6, podium: 2.5, eaves: 9.6, front: -37.6 } as const;

const flat = (box: Box, top: number, base = 0): LandmarkSolid => ({ rings: [ring(box)], base, top });
/** A wall along x or z with ways through it: [middle, half width, height of the opening over y = 0]. */
export function pierced(box: Box, top: number, ways: readonly (readonly [at: number, half: number, high: number])[]): LandmarkSolid[] {
  const [x0, z0, x1, z1] = box, long = x1 - x0 > z1 - z0, out: LandmarkSolid[] = [];
  const cut = (a: number, b: number): Box => long ? [a, z0, b, z1] : [x0, a, x1, b];
  let from = long ? x0 : z0;
  for (const [at, half, high] of ways) {
    out.push(flat(cut(from, at - half), top), flat(cut(at - half, at + half), top, high));
    from = at + half;
  }
  out.push(flat(cut(from, long ? x1 : z1), top));
  return out;
}
export const octagon = (x: number, z: number, r: number): Point[] => Array.from({ length: 8 }, (_, k) => { const a = (k + 0.5) * Math.PI / 4; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });

/** The Peristyle, the porch, the round hall over its passage: the same in both looks. */
export function heartSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], { west, east, from, to, bays, spring, top } = PERISTYLE, step = (to - from) / bays;
  for (const x of [west, east]) {
    for (let k = 0; k <= bays; k++) { const z = from + k * step, h = k % bays ? 0.45 : 0.6; out.push(flat([x - h, z - h, x + h, z + h], top)); }
    out.push(flat([x - 0.4, from, x + 0.4, to], top, spring));
  }
  const p = PORCH, l = p.mid - p.way, r = p.mid + p.way;
  out.push(flat([p.x0, p.from, l, p.to], p.floor), flat([r, p.from, p.x1, p.to], p.floor), flat([l, p.from, r, p.to], p.floor, p.floor - 0.25), flat([p.x0, p.from, p.x1, p.to], 11.6, 6.9));
  const q = ROUND;
  out.push(flat([q.x0, q.from, l, q.to], q.block), flat([r, q.from, q.x1, q.to], q.block), flat([l, q.from, r, q.to], q.block, p.floor - 0.25));
  return out;
}
/** The tomb of the emperor, a cathedral since the seventh century, on its podium. */
export const tombSolids = (): LandmarkSolid[] => [{ rings: [octagon(TOMB.x, TOMB.z, TOMB.columns + 1.1)], base: 0, top: TOMB.podium }, { rings: [octagon(TOMB.x, TOMB.z, TOMB.core)], base: 0, top: TOMB.top }];

// ---- today ------------------------------------------------------------------

/** Houses built against the old wall and on it, where the map's own would stand in it: box, eaves, ridge, storeys. */
export const HOUSES: readonly { box: Box; eaves: number; ridge: number; plaster?: boolean }[] = [
  { box: [-69, -99.9, -49, -95.5], eaves: 12.2, ridge: 13.8 },
  { box: [-45.6, -99.9, -29, -92], eaves: 15, ridge: 17.4, plaster: true }, { box: [-29, -99.9, -13, -92], eaves: 13.4, ridge: 15.8 },
  { box: [8, -99.9, 24, -89], eaves: 13, ridge: 15.8 }, { box: [24, -99.9, 42.6, -89], eaves: 14.6, ridge: 17.2, plaster: true },
  { box: [66.5, 5.2, 76.9, 20], eaves: 11.4, ridge: 13.6 }, { box: [65.5, 20, 76.9, 38], eaves: 13.4, ridge: 15.8, plaster: true }, { box: [66.5, 38, 76.9, 56], eaves: 10.6, ridge: 13 },
  { box: [69.5, 71, 76.9, 91.4], eaves: 11.4, ridge: 13.4 },
  { box: [59, 82, 69.5, 91.4], eaves: 15.4, ridge: 17.4, plaster: true },
  { box: [-67, 84.6, -48, 91.4], eaves: 16.4, ridge: 18.6 }, { box: [-48, 84.6, -29.2, 91.4], eaves: 15, ridge: 17.2, plaster: true },
  { box: [-29.2, 76.2, -18, 91.4], eaves: 17.4, ridge: 20 }, { box: [-18, 76.2, -7.6, 91.4], eaves: 15.4, ridge: 18, plaster: true },
  { box: [2.4, 82.6, 12, 91.4], eaves: 16, ridge: 18.2 },
];
/** The little shops along the promenade, leaning on the foot of the sea wall: from, to, height over the quay. */
export const SHOPS: readonly (readonly [number, number, number])[] = [
  [-79, -66, 4.4], [-65.6, -56, 7.4], [-55.6, -43, 4.6], [-42.6, -33, 7.6], [-32.6, -20, 4.4], [-19.6, -9, 7], [-8.6, -3.4, 4.2],
  [2.4, 14, 4.4], [14.4, 28, 7.2], [28.4, 40, 4.6], [40.4, 52, 7.4], [52.4, 64, 4.4],
];
export const SHOP = { from: 93.5, to: 97.8 } as const;
/** The gate wall in the west with the small belfry over it, between the houses of the main square. */
export const IRON = { x0: -79.7, x1: -77.4, z0: -18, z1: -5.7, top: 11.4 } as const;
/** The wall in the east: its own height by stretches, from the north. */
export const EAST: readonly (readonly [from: number, to: number, top: number])[] = [[-99.6, -58, 13.4], [-58, -21, 12.4], [-21, 5, 9.6], [5, 91, 12.4]];
export const SECOND = { at: -17.8, half: 1.6, high: 4 } as const;

export function diocletianPalaceSolids(): LandmarkSolid[] {
  const w = WALL, out: LandmarkSolid[] = [], lintel = (z: number) => groundY(z) + DOOR.high;
  out.push(...pierced([-76.6, w.north, 73.7, w.north + w.thick], 13.4, [[GATES.golden, DOOR.half, lintel(w.north)]]));
  // the court of the Golden Gate and its inner door
  out.push(flat([-13, -99.9, -10.9, -91.5], 11), flat([5.4, -99.9, 7.5, -91.5], 11), ...pierced([-10.9, -93, 5.4, -91.5], 9, [[GATES.golden + 0.4, 2.1, 5.6]]));
  out.push(...pierced([w.east - w.thick, -99.6, w.east, 91], 9.6, [[SECOND.at, SECOND.half, SECOND.high], [GATES.silver, DOOR.half, lintel(-10)]]));
  for (const [z0, z1, top] of EAST) if (top > 9.6) out.push(flat([w.east - w.thick, z0, w.east, z1], top, 9.6));
  out.push(...pierced([w.west, w.south - w.thick, 80.4, w.south], w.sea, [[GATES.sea, 1.9, groundY(92) + 4]]));
  for (const k of ['ne', 'nw', 'se'] as const) out.push(flat(CORNERS[k], k === 'se' ? 17 : 18.5));
  for (const { box, eaves, ridge } of HOUSES) out.push(flat(box, eaves + (ridge - eaves) * 0.6));
  for (const [x0, x1, high] of SHOPS) out.push(flat([x0, SHOP.from, x1, SHOP.to], groundY(95) + high));
  out.push(...pierced([IRON.x0, IRON.z0, IRON.x1, IRON.z1], IRON.top, [[GATES.iron, 2, lintel(-10)]]));
  out.push(...heartSolids(), ...tombSolids(), flat([44, 13.4, 52.6, 25.6], 9.4));
  const b = BELFRY;
  out.push(flat([b.x - b.half, b.z - b.half, b.x + b.half, b.z + b.half], b.top - 5));
  out.push(flat([JUPITER.x0, JUPITER.z0, JUPITER.x1, JUPITER.z1], JUPITER.eaves + 1.4), flat([JUPITER.x1, JUPITER.z0, JUPITER.front, JUPITER.z1], JUPITER.podium));
  return out;
}

const strip = (x0: number, z0: number, x1: number, z1: number) => ring([x0, z0, x1, z1]);
export const DIOCLETIAN_FRAME = { anchor: [16.4402, 43.5083] as [number, number], heading: -22.5 * Math.PI / 180, seat: [0, 10, 0] as const };
export const DIOCLETIAN_SOURCES = {
  plan: 'G. Niemann, Der Palast Diokletians in Spalato (1910) and the excavations of 1968-1974 as told in Expedition (Penn Museum, 1973) and Wikipedia: 215.5 x 175-181 m over the towers, walls 2.1 m thick, sixteen towers, the gates, the Peristyle of 27 x 13.5 m, the octagon with sides of 7.6 m and its 24 columns, the round hall 12 m across, the temple on a podium of 21 x 9.3 m',
  map: 'OpenStreetMap outlines in the game\'s tiles: the turn, the lines of the walls, the three towers, the gates, the cathedral, the bell tower; they agree with the excavated sizes within a metre',
};

export const DIOCLETIAN_ENTRY: Landmark = {
  id: 'diocletian_palace',
  name: 'Дворец Диоклетиана',
  city: 'Split',
  country: 'Croatia',
  sourceRefs: [DIOCLETIAN_SOURCES.plan, DIOCLETIAN_SOURCES.map,
    'Photographs on Wikimedia Commons (2008-2026): the walled-up windows of the north wall, the Peristyle, the porch with its gable, the bell tower, the roofs from the air. Which arches of the sea front hold flats, the heights and colours of the houses on the walls are free; the west wall, hidden among houses, is left out but for the gate'],
  dimensionsMeters: [181, 71, 216.6],
  ...DIOCLETIAN_FRAME,
  bounds: [-89.2, -12, -114.6, 93, 59.6, 103.2],
  lods: [420, 1200],
  // the heart: the Peristyle, the porch and the round hall, the cathedral with its tower
  clear: [[-7.4, -4], [9.5, -4], [9.5, 5.5], [56, 5.5], [56, 34], [9.5, 34], [9.5, 54], [-7.4, 54]],
  clearRings: [
    strip(-90, -115, -76, -101.5), strip(-69.5, -103, 43.5, -94), strip(4, -103, 44, -87), strip(-46.5, -103, -8, -91.5), strip(73, -113, 86, -99),
    strip(80, 90, 93, 103), strip(-97, 91.8, 65, 98.5), strip(66.5, 5, 80, 57), strip(62, 22, 80, 38), strip(70, 70, 81, 93), strip(59, 82, 71, 93),
    strip(-67.5, 85, -28.4, 91.5), strip(-29.5, 76, -7, 91.5), strip(1.5, 83.5, 9.2, 91.2), strip(-53.5, 12.8, -39, 22.2),
  ],
  level: [plate(-118, 45), plate(45, 82), plate(82, 141)],
  collider: diocletianPalaceSolids(),
  status: 'review_needed',
  assetRequests: [],
};
