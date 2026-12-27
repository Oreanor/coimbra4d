import type { Landmark, LandmarkSolid } from './registry.ts';

// Madrid-Barajas Terminal 4, its main building, metres. Four long roofs of one section lie side by
// side: the open one over the road, two over the halls, and the pier, more than a kilometre long.
// x runs east across them, z south along them, from the anchor between the halls. The building is
// cut across at two bay lines into three entries, so that only the piece one stands at is drawn in
// full: the halls with the pier's middle, the pier's north and its south.

type P2 = [number, number];

export const T4 = {
  /** one roof bay, the first bay line of the pier, and the bay lines of the cuts */
  bay: 18, z0: -581.2, cut: [22, 43], bays: 65,
  /** half a roof's width, half the glass hall under it, half the two storeys below with their terrace */
  roof: 35.9, hall: 19.5, base: 23.2,
  /** the storeys: ledge over the ground floor, terrace of the departures floor */
  ledge: 4.9, deck: 10,
  /** the roofs' middles; the open one covers bays 25 to 40 */
  forecourt: { x: -106, bays: [25, 40], trunk: -109 }, halls: [-36, 34.4], pier: 105.7,
  /** the halls' end walls: the last bay south is an open porch, a road runs through it */
  north: -178.2, south: 173.8,
  /** the pier's own ends */
  tip: [-573, 580.8],
  /** the bridges to the aircraft, east and west of the pier */
  east: [-533.1, -494, -427.8, -367.8, -316.9, -280.8, -208.7, -166.5, -121.4, -79.4, -43.2, 43.4, 85.6, 131, 173, 230, 311.2, 356, 413, 530.3],
  west: [275.5, 305.3, 350.5, 392.5, 440.4, 482.6, 527.5, 569.7],
  eastEnd: 163.6, westEnd: 52.6, bridge: [5, 8.6],
  /**
   * Service roads run through the pier's ground floor here: two gateways, their height, and from
   * where to where they open. The northern one is wider at its western mouth, where the road forks.
   */
  gates: [{ z0: -255.4, z1: -247, mouth: -240 }, { z0: 245.5, z1: 253.9, mouth: 253.9 }], clear: 5, fork: 94,
  top: 23,
} as const;

export const t4Line = (k: number) => T4.z0 + k * T4.bay;

/** The roof's section: a hump with its rooflights, a trough on either side, the wings curling up. */
export const T4_SECTION: readonly P2[] = [[0, 22], [0.17, 21.5], [0.36, 19.1], [0.55, 19.4], [0.78, 20.9], [1, 21.7]];
export function t4Roof(u: number) {
  const a = Math.min(1, Math.abs(u));
  let i = 1;
  while (i < T4_SECTION.length - 1 && a > T4_SECTION[i][0]) i++;
  const [p, q] = [T4_SECTION[i - 1], T4_SECTION[i]];
  return p[1] + (q[1] - p[1]) * (a - p[0]) / (q[0] - p[0]);
}
/** How thick the roof is: 1.5 m of girder over the middle, half that at the tips. */
export const t4Thick = (u: number) => 1.5 - 0.8 * Math.min(1, Math.abs(u));

const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const near = (z: number, a: number, b: number) => z >= a && z < b;

function roofSolids(x: number, z0: number, z1: number): LandmarkSolid[] {
  const w = T4.roof;
  return [[-w, -24, 19.2, 21.6], [-24, -9.5, 17.6, 19.7], [-9.5, 9.5, 19.6, 22.2], [9.5, 24, 17.6, 19.7], [24, w, 19.2, 21.6]].map(([a, b, base, top]) => ({ rings: [box(x + a, z0, x + b, z1)], base, top }));
}
function bridgeSolids(z0: number, z1: number): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], [b, t] = T4.bridge;
  const one = (z: number, from: number, to: number, end: number) => {
    out.push({ rings: [box(Math.min(from, to), z - 2.2, Math.max(from, to), z + 2.2)], base: b, top: t }, { rings: [box(Math.min(to, end), z - 9.4, Math.max(to, end), z + 9.4)], base: b, top: t });
    out.push({ rings: [box((to + end) / 2 - 0.6, z - 2.4, (to + end) / 2 + 0.6, z + 2.4)], base: 0, top: b });
  };
  for (const z of T4.east) if (near(z, z0, z1)) one(z, T4.pier + T4.base, T4.eastEnd - 3.6, T4.eastEnd);
  for (const z of T4.west) if (near(z, z0, z1)) one(z, T4.pier - T4.base, T4.westEnd + 3.6, T4.westEnd);
  return out;
}
export function t4PierSolids(z0: number, z1: number): LandmarkSolid[] {
  const a = Math.max(z0, T4.tip[0]), b = Math.min(z1, T4.tip[1]), x = T4.pier;
  const low: LandmarkSolid[] = [];
  let from = a;
  for (const g of T4.gates) if (g.z0 > a && g.z1 < b) {
    low.push({ rings: [box(x - T4.base, from, x + T4.base, g.z0)], base: 0, top: T4.deck }, { rings: [box(x - T4.base, g.z0, x + T4.base, g.mouth)], base: T4.clear, top: T4.deck });
    if (g.mouth > g.z1) low.push({ rings: [[[T4.fork, g.z1], [x + T4.base, g.z1], [x + T4.base, g.mouth], [x - T4.base, g.mouth]]], base: 0, top: T4.clear });
    from = g.mouth;
  }
  return [...low, { rings: [box(x - T4.base, from, x + T4.base, b)], base: 0, top: T4.deck }, { rings: [box(x - T4.hall, a, x + T4.hall, b)], base: T4.deck, top: 18.4 }, ...roofSolids(x, z0, z1), ...bridgeSolids(z0, z1)];
}
export function t4MainSolids(): LandmarkSolid[] {
  const [a, b] = T4.cut.map(t4Line), f = T4.forecourt, [fa, fb] = f.bays.map(t4Line), west = T4.halls[0], out = t4PierSolids(a, b);
  out.push({ rings: [box(west - T4.base, T4.north, T4.pier - T4.hall, T4.south)], base: 0, top: T4.deck }, { rings: [box(west - T4.hall, T4.north, T4.pier - T4.hall, T4.south)], base: T4.deck, top: 18.4 });
  for (const x of T4.halls) out.push(...roofSolids(x, a, b), { rings: [box(x - 0.9, 184.1, x + 0.9, 185.9)], base: 0, top: 10 });
  out.push(...roofSolids(f.x, fa, fb));
  for (let k = f.bays[0]; k < f.bays[1]; k++) {
    const z = t4Line(k + 0.5);
    for (const [x, h] of [[f.trunk, 10], [f.x - 32.9, 6.5], [f.x + 22.6, 6.5]]) out.push({ rings: [box(x - 0.8, z - 0.8, x + 0.8, z + 0.8)], base: 0, top: h });
  }
  return out;
}

const refs = [
  'OpenFreeMap tile 14/8028/6173 (OSM building way/8031397, 0-5 m only): anchor, the four roofs, the bridges to the aircraft (landmarks/madridT4Plan)',
  'RSHP (Terminal 4, Barajas): roof on concrete trees with four branches, Y-props at the overhanging edges, frame of 18 by 9 m, three storeys, horizontal glazing; Architectural Record (Flights of Fancy in Long-Span Design): gull-wing girders 72 m long in pairs 9 m apart, 1.5 m deep in the middle and 0.75 at the tips, an open canopy over the road; Arquitectura Viva: main terminal 1142 m long; El Espanol: props blue in the north, yellow in the middle, red in the south; heights and the curve of the section by eye',
];
const at = (x: number, z: number): [number, number] => [-3.59213 + x / (111319.49 * Math.cos(40.49136 * Math.PI / 180)), 40.49136 - z / 111319.49];
const shift = (s: LandmarkSolid[], x: number, z: number): LandmarkSolid[] => s.map((q) => ({ ...q, rings: q.rings.map((r) => r.map(([a, b]): P2 => [a - x, b - z])) }));
const CUTS = T4.cut.map(t4Line), END = t4Line(T4.bays);
/** The middles of the pier's two loose pieces. */
export const T4_NORTH = { x: T4.pier, z: (T4.z0 + CUTS[0]) / 2 }, T4_SOUTH = { x: T4.pier, z: (CUTS[1] + END) / 2 };

export const MADRID_T4_ENTRY: Landmark = {
  id: 'madrid_t4',
  hub: 'airport',
  name: 'Аэропорт Мадрид-Барахас, терминал 4',
  city: 'Madrid',
  country: 'Spain',
  sourceRefs: refs,
  dimensionsMeters: [306, T4.top, 378],
  anchor: at(0, 0),
  // +x east, across the roofs; +z south, along them
  heading: 0,
  bounds: [-142, -3, CUTS[0], T4.eastEnd, T4.top, CUTS[1]],
  lods: [430, 1600],
  // the whole building is one outline in the tiles
  clear: box(80, -90, 150, 90),
  collider: t4MainSolids(),
  status: 'review_needed',
  assetRequests: [],
};
export const MADRID_T4_NORTH_ENTRY: Landmark = {
  id: 'madrid_t4_north',
  part: 'madrid_t4',
  name: 'Аэропорт Мадрид-Барахас, терминал 4: северный пирс',
  city: 'Madrid',
  country: 'Spain',
  sourceRefs: refs,
  dimensionsMeters: [72, T4.top, 396],
  anchor: at(T4_NORTH.x, T4_NORTH.z),
  heading: 0,
  bounds: [-36, -3, -198, T4.eastEnd - T4.pier, T4.top, 198],
  lods: [330, 1300],
  clear: box(-6, -6, 6, 6),
  collider: shift(t4PierSolids(T4.z0, CUTS[0]), T4_NORTH.x, T4_NORTH.z),
  status: 'review_needed',
  assetRequests: [],
};
export const MADRID_T4_SOUTH_ENTRY: Landmark = {
  id: 'madrid_t4_south',
  part: 'madrid_t4',
  name: 'Аэропорт Мадрид-Барахас, терминал 4: южный пирс',
  city: 'Madrid',
  country: 'Spain',
  sourceRefs: refs,
  dimensionsMeters: [111, T4.top, 396],
  anchor: at(T4_SOUTH.x, T4_SOUTH.z),
  heading: 0,
  bounds: [T4.westEnd - T4.pier, -3, -198, T4.eastEnd - T4.pier, T4.top, 198],
  lods: [330, 1300],
  clear: box(-6, -6, 6, 6),
  collider: shift(t4PierSolids(CUTS[1], END), T4_SOUTH.x, T4_SOUTH.z),
  status: 'review_needed',
  assetRequests: [],
};
