import type { LandmarkSolid } from './registry.ts';
import type { PastLook } from './past.ts';
import { CORNERS, DIOCLETIAN_FRAME, DIOCLETIAN_SOURCES, DOOR, GATES, JUPITER, PERISTYLE, PORCH, SEA_Y, WALL, groundY, heartSolids, octagon, pierced, ring, tombSolids, type Box } from './diocletianPalacePlan.ts';

// The palace when the emperor moved in, in 305: sixteen towers, two colonnaded streets, his rooms along a gallery over the open sea.

type Point = [number, number];
const w = WALL;
/** Between the gates and the corners: a square tower half way; beside every gate two of eight sides. */
export const SQUARES: readonly Box[] = [
  [-45.5, -107.6, -36.5, -101.5], [31.5, -107.6, 40.5, -101.5], [78.5, -61.5, 84.6, -52.5], [78.5, 38.5, 84.6, 47.5], [-85.1, -61.5, -79, -52.5], [-85.1, 38.5, -79, 47.5],
];
export const EIGHTS: readonly Point[] = [[-16.4, -104.6], [8.4, -104.6], [81.6, -22.2], [81.6, 2.6], [-82.1, -23], [-82.1, 1.8]];
export const EIGHT_R = 5.2, TOWER_TOP = 21;
/** Rooms along the inner side of the walls, a terrace over them; apart at the gates. */
export const INNER = { depth: 5, top: 12.8, gap: 7.4 } as const;
/** The streets' own colonnades: the lines of the columns, the houses behind them. */
export const STREET = { west: -8, east: 5, north: -16.5, south: -5, porch: 4, column: 5, eaves: 8.4, ridge: 11.4 } as const;
export const BLOCKS: readonly Box[] = [[-65, -87.5, -12, -20.5], [9, -87.5, 64.5, -20.5]];
export const BLOCK_DEPTH = 11;
/** The two sacred precincts beside the Peristyle: their walls. */
export const PRECINCTS: readonly Box[] = [[-66, -1, -9.4, 0], [-66, 0, -65, 40], [-66, 40, -9.4, 41], [10, -1, 66, 0], [65, 0, 66, 40], [10, 40, 66, 41]];
export const PRECINCT_TOP = 6.6;
export const ROUND_TEMPLES: readonly Point[] = [[-20.5, 7.5], [-20.5, 28.5]], TEMPLE_R = 4.4;
/** The emperor's rooms stand on vaulted cellars, level with the porch: box, eaves, ridge, whether a gable faces the sea. */
export const FLOOR = { y: PORCH.floor, from: 45, to: 84.5, west: -72.4, east: 71.9 } as const;
export const HALLS: readonly { box: Box; eaves: number; ridge: number; gable?: boolean }[] = [
  { box: [-6.2, 50.3, 6.8, 84.5], eaves: 12.4, ridge: 15.8, gable: true }, { box: [-40, 54, -26, 84.5], eaves: 11.2, ridge: 14.6, gable: true },
  { box: [-23.5, 72, -8.5, 84.5], eaves: 8.8, ridge: 11.4 }, { box: [-23.5, 57, -8.5, 69], eaves: 8.8, ridge: 11.4 },
  { box: [-58, 70, -42.5, 84.5], eaves: 8.8, ridge: 11.6 }, { box: [-58, 52, -42.5, 66], eaves: 8, ridge: 10.6 }, { box: [-71, 48, -61, 84.5], eaves: 7.6, ridge: 9.8 },
  { box: [9.5, 70, 20, 84.5], eaves: 8.8, ridge: 11 }, { box: [9.5, 55, 20, 67], eaves: 8.8, ridge: 11 }, { box: [44, 70, 58, 84.5], eaves: 8.8, ridge: 11.4 }, { box: [44, 52, 58, 66], eaves: 8, ridge: 10.6 }, { box: [61, 48, 71, 84.5], eaves: 7.6, ridge: 9.8 },
];
/** The eight-sided dining room in the east. */
export const DINING = { x: 32, z: 70, r: 9, eaves: 10.6, peak: 15 } as const;
/** Clipped hedges in the courts between the rooms. */
export const GARDENS: readonly Box[] = [[-24, 47.5, -9.5, 54], [10, 47.5, 20, 52.5], [23, 47, 41, 57], [-39, 46.5, -27, 50.5]];
/** The quay before the sea gate, and a ship at it. */
export const QUAY = { x0: -13, x1: 12, to: 103 } as const;
export const SHIP = { x: 24, z: 101, long: 21, wide: 5.4 } as const;

/** The sea of 305: up to the foot of the south wall, round the quay, and over all that has been filled in since. */
export const OLD_SEA: Point[] = [
  [-290, 152], [-205, 131], [-135, 113], [-97, 101], [-93.5, 94.6], [QUAY.x0, 94.6], [QUAY.x0, QUAY.to], [QUAY.x1, QUAY.to], [QUAY.x1, 94.6],
  [93, 94.6], [97, 101], [122, 116], [150, 137], [170, 154], [150, 182], [0, 262], [-88, 262], [-108, 216], [-290, 205],
];

const flat = (box: Box, top: number, base = 0): LandmarkSolid => ({ rings: [ring(box)], base, top });

export function palaceSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], lintel = (z: number) => groundY(z) + DOOR.high, t = w.thick, d = INNER.depth, [n, e, s, o] = [w.north + t, w.east - t, w.south - t, w.west + t];
  out.push(...pierced([-76.6, w.north, 73.7, n], w.top, [[GATES.golden, DOOR.half, lintel(w.north)]]));
  out.push(...pierced([e, n, w.east, 91], w.top, [[GATES.silver, DOOR.half, lintel(-10)]]));
  out.push(...pierced([w.west, n, o, 91], w.top, [[GATES.iron, DOOR.half, lintel(-10)]]));
  out.push(...pierced([w.west, s, 80.4, w.south], w.sea, [[GATES.sea, 1.9, groundY(92) + 4]]));
  for (const c of Object.values(CORNERS)) out.push(flat(c, TOWER_TOP));
  for (const c of SQUARES) out.push(flat(c, TOWER_TOP));
  for (const [x, z] of EIGHTS) out.push({ rings: [octagon(x, z, EIGHT_R)], base: 0, top: TOWER_TOP });
  // the rooms along the walls, open for the streets
  for (const [x0, x1] of [[o, GATES.golden - INNER.gap], [GATES.golden + INNER.gap, e]]) out.push(flat([x0, n, x1, n + d], INNER.top));
  for (const [x0, x1, gate] of [[o, o + d, GATES.iron], [e - d, e, GATES.silver]]) out.push(flat([x0, n + d, x1, gate - INNER.gap], INNER.top), flat([x0, gate + INNER.gap, x1, FLOOR.from], INNER.top));
  for (const [x0, z0, x1, z1] of BLOCKS) {
    const b = BLOCK_DEPTH;
    for (const box of [[x0, z0, x1, z0 + b], [x0, z1 - b, x1, z1], [x0, z0 + b, x0 + b, z1 - b], [x1 - b, z0 + b, x1, z1 - b]] as const) out.push(flat(box, STREET.eaves + 1.5));
  }
  for (const [x, z] of columns()) out.push(flat([x - 0.4, z - 0.4, x + 0.4, z + 0.4], STREET.column + 1));
  for (const p of PRECINCTS) out.push(flat(p, PRECINCT_TOP));
  out.push(...heartSolids(), ...tombSolids());
  out.push(flat([JUPITER.x0, JUPITER.z0, JUPITER.front, JUPITER.z1], JUPITER.podium), flat([JUPITER.x0, JUPITER.z0, JUPITER.x1, JUPITER.z1], JUPITER.eaves + 1.4));
  for (const [x, z] of ROUND_TEMPLES) out.push({ rings: [octagon(x, z, TEMPLE_R)], base: 0, top: 8.6 });
  // the cellars under the emperor's floor, with the one way through to the sea gate
  const f = FLOOR, l = PORCH.mid - PORCH.way, r = PORCH.mid + PORCH.way;
  out.push(flat([f.west, f.from, l, s], f.y), flat([r, f.from, f.east, s], f.y), flat([l, f.from, r, s], f.y, f.y - 0.25));
  out.push(flat([o, 84, e, 85], 12.6, f.y - 0.25));
  for (const { box, eaves, ridge } of HALLS) out.push(flat(box, eaves + (ridge - eaves) * 0.5, f.y - 0.25));
  out.push({ rings: [octagon(DINING.x, DINING.z, DINING.r)], base: f.y - 0.25, top: DINING.eaves + 1.5 });
  out.push(flat([SHIP.x - SHIP.long / 2 + 2, SHIP.z - SHIP.wide / 2, SHIP.x + SHIP.long / 2 - 2, SHIP.z + SHIP.wide / 2], SEA_Y + 2.2));
  return out;
}

/** Where the columns of the two streets stand: beside the ways through they leave out what would close them. */
export function columns(): Point[] {
  const out: Point[] = [], s = STREET, step = 3.6;
  for (const x of [s.west, s.east]) for (let z = s.north - 0.4; z > -90; z -= step) out.push([x, z]);
  for (const [x0, dir, end] of [[s.west - step, -1, -68], [s.east + step, 1, 68]]) for (let x = x0; dir < 0 ? x > end : x < end; x += dir * step) {
    out.push([x, s.north]);
    if (x < PERISTYLE.west - 2 || x > PERISTYLE.east + 2) out.push([x, s.south]);
  }
  return out;
}

export const DIOCLETIAN_PAST: PastLook[] = [{
  of: 'diocletian_palace', year: 305,
  shows: [{
    id: 'diocletian_palace@305', name: 'Дворец Диоклетиана', city: 'Split', country: 'Croatia',
    sourceRefs: [DIOCLETIAN_SOURCES.plan, DIOCLETIAN_SOURCES.map,
      'E. Hébrard, J. Zeiller, Spalato, le palais de Dioclétien (1912), the painted view: the towers with their tiled roofs, the gallery on the sea, the two blocks round courts in the north. Whether the sea washed the wall itself is disputed (a quay of the time has been dug up before it); the northern blocks, the heights of the towers, the emperor\'s rooms over the cellars and the ship are a reconstruction'],
    dimensionsMeters: [185.4, 40, 224],
    ...DIOCLETIAN_FRAME,
    bounds: [-93.5, -12, -114.7, 93, 26, 106.7],
    lods: [420, 1200],
    clear: [[-100, -122], [100, -122], [100, 104], [-100, 104]],
    clearRings: [OLD_SEA],
    grounds: [{ from: [0, -116], to: [0, 106], half: 96 }],
    sea: [OLD_SEA],
    collider: palaceSolids(),
    status: 'review_needed',
    assetRequests: [],
  }],
}];
