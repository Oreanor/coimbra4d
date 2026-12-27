import { turnBox } from './eastPlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// The Potala Palace on Marpo Ri, Lhasa, metres; +x to the east, +z to the south, the town's side.
// It is a chain of battered blocks along the ridge. All levels here (`top`, `foot`, the stairs') are
// heights over the ground at the anchor, with the game's relief on; `ground` is the hill under a
// block over the anchor's: its lift, so that on flat ground every block stands on the ground too.

type P2 = [number, number];
export type Colour = 'white' | 'red' | 'ochre';
/** A row block of windows: the side (0 south, 1 east, 2 north, 3 west), from and to along it from its middle, rows, how far the first row's middle lies under the top. */
export type Windows = [side: number, from: number, to: number, rows: number, down?: number];
/** A block: its middle, turn (degrees, counter-clockwise), half sizes at the top, levels, `hill`: the hill's level along its south, east, north and west walls, at their start, middle and end. */
export type Block = { id: string; x: number; z: number; a: number; hu: number; hv: number; top: number; ground: number; foot: number; colour: Colour; frieze: number; windows: readonly Windows[]; hill?: readonly (readonly [number, number, number])[] };
export const BATTER = 0.06;
/** Between rows of windows, and between windows in a row. */
export const ROW = 4.3, PITCH = 4.1;

export const BLOCKS: readonly Block[] = [
  // the west end, the monks' college, the north-west corner
  { id: 'westBastion', x: -112, z: 35.5, a: 3.5, hu: 21, hv: 11, top: 3, ground: -9.8, foot: -20.8, colour: 'white', frieze: 1.4, windows: [[0, -18, 18, 2], [3, -8, 8, 1], [2, -18, 0, 1]], hill: [[-12, -13.7, -16], [-15.4, -7.4, -0.3], [-0.1, -6.9, -10.7], [-10.8, -10.4, -11.9]] },
  { id: 'westGate', x: -79.5, z: 37.5, a: 11, hu: 9.8, hv: 11.5, top: 9, ground: -8.7, foot: -25.5, colour: 'white', frieze: 1.4, windows: [[0, -8, 8, 3], [3, -9, 9, 1]], hill: [[-20.8, -18.1, -15.1], [-14, -5.4, 2.8], [3.2, 0.6, -2.9], [-3.9, -11.2, -20]] },
  { id: 'collegeWest', x: -96, z: 15, a: 16.5, hu: 23, hv: 10.5, top: 19, ground: 0.2, foot: -13.3, colour: 'white', frieze: 1.8, windows: [[0, -21, 21, 3], [2, -21, 21, 4], [3, -9, 9, 4]], hill: [[-9.1, -2.6, 5.6], [6.5, 11, 12.4], [12, 2.5, -8.5], [-8.6, -7.9, -9]] },
  { id: 'college', x: -61, z: 4, a: 14, hu: 14.6, hv: 18.6, top: 27, ground: 9.1, foot: -3.9, colour: 'white', frieze: 1.8, windows: [[0, -13, 13, 5], [2, -13, 2, 4], [3, -16, 16, 2]], hill: [[1.1, 3, 2.9], [3.6, 14, 16.3], [15.9, 12.9, 9.6], [9.7, 10.7, 1.5]] },
  { id: 'northWest', x: -24, z: -37, a: 0, hu: 14, hv: 18.5, top: 25, ground: 8.7, foot: -8.4, colour: 'white', frieze: 1.8, windows: [[2, -13, 13, 4], [3, -16, 12, 3]], hill: [[17.4, 15.5, 12.9], [13.1, 13, 3.2], [2.3, 0, -3.2], [-2.8, 10, 17.3]] },
  // the Red Palace over the white wall where the great banners are hung
  { id: 'redBase', x: -3.9, z: 4.9, a: 7.9, hu: 41, hv: 14, top: 8, ground: -1.7, foot: -27, colour: 'white', frieze: 0, windows: [[0, -39, 39, 2, 3.4], [1, -12, 0, 2, 3.4]], hill: [[-0.6, -11.6, -22], [-21.8, -13.9, -4.3], [-3.5, 8.1, 15.4], [15.2, 8.9, -0.1]] },
  { id: 'red', x: -6.7, z: -15.4, a: 7.9, hu: 37, hv: 31, top: 35.5, ground: 2, foot: -24.1, colour: 'red', frieze: 3, windows: [[0, -36, -7, 6], [0, 7, 36, 6], [1, 0, 30, 5], [2, -36, 36, 3], [3, 2, 30, 2]], hill: [[0.4, -10.2, -19.7], [-19.2, 2.3, 7.6], [6.9, 7.7, 4], [5.2, 17, 2]] },
  { id: 'north', x: 13, z: -55, a: -3, hu: 33, hv: 10, top: 18, ground: 1.7, foot: -12.9, colour: 'white', frieze: 1.6, windows: [[2, -31, 31, 4], [1, -8, 8, 3], [3, -8, 8, 3]], hill: [[7.4, 13.5, -0.3], [-0.9, -1.4, -7], [-7.2, -1.2, -7.3], [-6.7, 0.3, 6.6]] },
  // the yellow house between the two, the White Palace
  { id: 'yellow', x: 42.5, z: -4.5, a: 0, hu: 7.5, hv: 9.8, top: 20, ground: -13.9, foot: -26.2, colour: 'ochre', frieze: 1.6, windows: [[0, -7, 7, 4]], hill: [[-17.4, -20, -21.9], [-21.6, -18.1, -15], [-13.2, -8.6, -3], [-2.7, -9.3, -15.4]] },
  { id: 'white', x: 78, z: -22.5, a: -1, hu: 30.5, hv: 26.5, top: 27, ground: -21.8, foot: -38.3, colour: 'white', frieze: 2.4, windows: [[0, -29, -8, 7], [0, 8, 29, 7], [1, -25, -13, 5], [1, 13, 25, 5], [2, -29, 29, 5], [3, 12, 24, 1]], hill: [[-20.9, -27.2, -34], [-34.2, -30.6, -31.4], [-31.4, -22.7, -1.9], [0.4, -7, -18.7]] },
  { id: 'northEast', x: 108, z: -50.5, a: 0, hu: 11, hv: 8.7, top: 11, ground: -31, foot: -37.5, colour: 'white', frieze: 1.4, windows: [[2, -10, 10, 4], [1, -2, 8, 3]], hill: [[-27.6, -30, -31.2], [-31.3, -31.8, -33], [-33.6, -33.3, -31.9], [-30.6, -28.6, -27.1]] },
  { id: 'southEast', x: 117.2, z: 1.2, a: -1, hu: 9.6, hv: 10.5, top: 14, ground: -35.2, foot: -45.6, colour: 'white', frieze: 1.6, windows: [[0, -9, 9, 5], [1, -9, 0, 2], [3, 3, 9, 2]], hill: [[-35.5, -38.4, -41.4], [-41.3, -37.8, -34.6], [-33.7, -32.6, -30.8], [-30.5, -32, -34]] },
  // the eastern court, the houses round it, the school, the round tower at the foot
  { id: 'court', x: 135, z: -30, a: 0, hu: 26, hv: 14.5, top: -3, ground: -31.2, foot: -39.9, colour: 'white', frieze: 1.2, windows: [[0, 9, 25, 3, 4]], hill: [[-30.9, -33.6, -35.6], [-35.2, -30.6, -29.4], [-29.1, -29.5, -30.8], [-30.3, -29.5, -30.3]] },
  { id: 'courtSouth', x: 133.5, z: -4.5, a: 1, hu: 7.6, hv: 8.8, top: 6, ground: -36.5, foot: -45.8, colour: 'white', frieze: 1.4, windows: [[0, -7, 7, 4], [1, -8, 8, 2], [2, -7, 7, 2, 3.6]], hill: [[-38.8, -40.4, -41.8], [-41.2, -37.5, -34], [-33.1, -33.1, -32.9], [-33.1, -35, -37.4]] },
  { id: 'courtNorth', x: 140, z: -42, a: 0, hu: 20, hv: 3.8, top: 5, ground: -29.5, foot: -35.7, colour: 'white', frieze: 1.2, windows: [[0, -16, 18, 1, 3.4], [2, -19, 19, 3]], hill: [[-31.2, -28.8, -28.9], [-29.1, -28.9, -29.3], [-29.1, -28.7, -31.7], [-31.5, -31.2, -31.1]] },
  { id: 'school', x: 166.5, z: -37, a: 11, hu: 6.2, hv: 12.5, top: 4, ground: -32.1, foot: -40.1, colour: 'white', frieze: 1.4, windows: [[0, -5, 5, 4], [2, -5, 5, 4], [3, -8, 11, 1, 3.4]], hill: [[-33.2, -34.3, -35.7], [-35.7, -33.9, -34.4], [-33.6, -30.8, -28.9], [-28.2, -28.6, -32.1]] },
  { id: 'eastRange', x: 185, z: -43, a: 7, hu: 12.6, hv: 12, top: -10, ground: -39.9, foot: -52.4, colour: 'white', frieze: 1.4, windows: [[0, -11, 12, 3], [2, -12, 12, 3]], hill: [[-34.5, -38.9, -44.6], [-45.3, -45.3, -47.8], [-47.7, -41.7, -34.9], [-33.6, -32.3, -33.6]] },
  { id: 'eastBastion', x: 211.5, z: -42.5, a: 1, hu: 13, hv: 11.8, top: -20, ground: -51.1, foot: -62.6, colour: 'white', frieze: 1.4, windows: [[0, -11, 11, 2], [1, -10, 4, 2], [2, -11, 11, 2]], hill: [[-44.5, -50.8, -55.8], [-56.4, -56.7, -58.3], [-58, -52.6, -47.8], [-46.5, -43.7, -43.4]] },
];
/** Round towers: the one at the east foot stands on the map, the western one rounds the corner there. */
export const TOWERS: readonly { x: number; z: number; r: number; top: number; ground: number; foot: number }[] = [
  { x: 230.5, z: -36, r: 5, top: -29, ground: -57.8, foot: -63.6 },
  { x: -130, z: 43.5, r: 6.2, top: 5, ground: -11.3, foot: -16.7 },
];
/** The golden roofs on the Red Palace, in its own turned frame: middle, half the walls, how high the walls stand, the ridge over them. */
export const GOLDEN: readonly { u: number; v: number; hu: number; hv: number; wall: number; rise: number }[] = [
  { u: -25, v: 17, hu: 6.6, hv: 4.4, wall: 4.4, rise: 4.7 }, { u: -6, v: 12, hu: 5.2, hv: 3.7, wall: 3.6, rise: 4 }, { u: 11, v: 18, hu: 4.4, hv: 3.4, wall: 3.4, rise: 3.6 },
  { u: 27, v: 15, hu: 5.6, hv: 4, wall: 4, rise: 4.2 }, { u: -20, v: -14, hu: 7.4, hv: 4.8, wall: 5, rise: 5 }, { u: 3, v: -15, hu: 6, hv: 4.1, wall: 4.6, rise: 4.3 }, { u: 23, v: -12, hu: 5.6, hv: 3.9, wall: 4.4, rise: 4.1 },
];

/** The stairs in front: flights between landings. Each point: x, z, its level, the ground there; `low` the lowest ground beside the flight. */
export type Flight = { a: readonly [number, number, number, number]; b: readonly [number, number, number, number]; low: number };
export const STAIR_HALF = 2.6;
export const FLIGHTS: readonly Flight[] = [
  { a: [110.4, 102, -66, -67.2], b: [98.5, 63, -48.5, -52.6], low: -67.3 },
  { a: [92, 60, -48.5, -50.4], b: [80, 57, -41.2, -47.8], low: -51.9 },
  { a: [70, 50, -41.2, -43.1], b: [27, 42, -27, -32.8], low: -44.9 },
  { a: [27, 40.6, -27, -31.8], b: [94, 23.6, -20, -34.2], low: -35.9 },
  { a: [94, 14.6, -20, -32.1], b: [51, 11.8, -8, -24], low: -32.8 },
  { a: [17, 41.2, -27, -29.7], b: [-51, 29.4, 2, -2], low: -31.5 },
];
/** The level places between them: a box, its level. */
export const LANDINGS: readonly { x0: number; z0: number; x1: number; z1: number; y: number; ground: number; low: number }[] = [
  { x0: 92, z0: 57, x1: 100.9, z1: 63, y: -48.5, ground: -50.9, low: -52.9 },
  { x0: 70, z0: 47, x1: 80, z1: 60, y: -41.2, ground: -45.4, low: -49.6 },
  { x0: 17, z0: 37.5, x1: 27, z1: 45, y: -27, ground: -31, low: -34.7 },
  { x0: 94, z0: 11.8, x1: 101, z1: 26.4, y: -20, ground: -34.1, low: -37.1 },
  { x0: 40.4, z0: 6, x1: 51, z1: 14.6, y: -8, ground: -22.2, low: -25.2 },
  { x0: -60, z0: 23, x1: -51, z1: 32, y: 2, ground: -0.2, low: -3.9 },
];

/** A block's outline at a level: wider the lower. */
export const blockRing = (b: Block, y: number): P2[] => { const o = BATTER * (b.top - y); return turnBox(b.x, b.z, b.a * Math.PI / 180, -b.hu - o, -b.hv - o, b.hu + o, b.hv + o); };
const rect = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** A flight's length, turn (+u from a to b) and middle. */
export function flightLine(f: Flight) {
  const dx = f.b[0] - f.a[0], dz = f.b[1] - f.a[1];
  return { len: Math.hypot(dx, dz), turn: -Math.atan2(dz, dx), x: (f.a[0] + f.b[0]) / 2, z: (f.a[1] + f.b[1]) / 2 };
}

/** A gate: its block, the side it is on, its middle, level, half width, height. */
export type Door = [id: string, side: number, x: number, z: number, level: number, half?: number, high?: number];
/** The palace of a year: today's here, that of 1650 in potalaPalacePastPlan. `galleries`: a block's wide middle windows, half their width, rows, bays; `bossed`: blocks with gilt bosses on the frieze; `sunny`: the White Palace's top floor. */
export type Palace = {
  blocks: readonly Block[]; towers: typeof TOWERS; flights: readonly Flight[]; landings: typeof LANDINGS; golden: typeof GOLDEN;
  galleries: readonly (readonly [id: string, half: number, rows: number, bays: number])[]; gates: readonly Door[]; bossed: readonly string[]; sunny: boolean;
};
export const GATES: readonly Door[] = [['yellow', 0, 45, 6, -8], ['college', 0, -55.5, 23, 2], ['white', 1, 109, -30, -4.1, 2.6, 5], ['school', 0, 167.4, -24, -33.2]];
export const TODAY: Palace = { blocks: BLOCKS, towers: TOWERS, flights: FLIGHTS, landings: LANDINGS, golden: GOLDEN, galleries: [['red', 5.6, 6, 4], ['white', 6.6, 4, 5]], gates: GATES, bossed: ['red', 'white'], sunny: true };

export function potalaPalaceSolids(p: Palace = TODAY): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], put = (ring: P2[], foot: number, top: number, ground: number) => out.push({ rings: [ring], base: foot - ground, top: top - ground, lift: ground });
  // a block as wide as it is a little over the ground
  for (const b of p.blocks) put(blockRing(b, Math.min(b.ground + 3, b.top - 2)), b.foot, b.top, b.ground);
  for (const t of p.towers) put(Array.from({ length: 10 }, (_, i): P2 => { const r = t.r + 0.8, a = i * Math.PI / 5; return [t.x + r * Math.cos(a), t.z + r * Math.sin(a)]; }), t.foot, t.top, t.ground);
  const red = p.blocks.find((b) => b.id === 'red');
  if (red) for (const g of p.golden) put(turnBox(red.x, red.z, red.a * Math.PI / 180, g.u - g.hu - 1, g.v - g.hv - 1, g.u + g.hu + 1, g.v + g.hv + 1), red.top - 1, red.top - 1 + g.wall + g.rise * 0.5, red.ground);
  for (const f of p.flights) {
    const m = flightLine(f), n = Math.max(2, Math.round(Math.abs(f.b[2] - f.a[2]) / 1.5));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      put(turnBox(m.x, m.z, m.turn, -m.len / 2 + i * m.len / n, -STAIR_HALF - 0.35, -m.len / 2 + (i + 1) * m.len / n, STAIR_HALF + 0.35), f.low - 3, f.a[2] + (f.b[2] - f.a[2]) * t, f.a[3] + (f.b[3] - f.a[3]) * t);
    }
  }
  for (const l of p.landings) put(rect(l.x0, l.z0, l.x1, l.z1), l.low - 3, l.y, l.ground);
  return out;
}

export const POTALA_PALACE_ENTRY: Landmark = {
  id: 'potala_palace',
  name: 'Дворец Потала',
  city: 'Lhasa',
  country: 'China',
  sourceRefs: [
    'OpenFreeMap tiles 14/12338/6777 (OSM): the outline of the whole palace, the footpaths the stairs follow (landmarks/potalaPalacePlan)',
    'Terrain tiles (terrarium): the hill under every block and flight; the roofs\' 3767.19 m above the sea are 44 m over the ground at the anchor',
    'zh.wikipedia.org, 布达拉宫: 117.2 m tall, 360 m east to west, 140 m north to south, 13 storeys seen from outside, walls 2 to 5 m thick, single-eave hip-and-gable roofs of gilt copper; the White Palace of 7 storeys, the eastern court 70 m over the road',
    'By eye: how the outline divides into blocks, their single heights, windows, the number and places of the golden roofs (seven), the levels of the stairs between their ends, colours',
  ],
  dimensionsMeters: [375, 53, 172],
  anchor: [91.117, 29.6578],
  heading: 0,
  bounds: [-141, -33, -72, 240, 53.5, 106],
  lods: [520, 1500],
  clear: rect(-20, -50, 115, 10),
  collider: potalaPalaceSolids(),
  status: 'review_needed',
  assetRequests: [],
};
