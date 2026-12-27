import type { Landmark, LandmarkSolid } from './registry.ts';

// The Panorama Museum "Battle of Stalingrad" (1982) on the high bank of the Volga, and in the middle of its yard the
// steam mill left in ruins since 1943. Outlines from the tiles; heights by the tiles and photographs.
// The museum's frame: the middle of the white drum, x and z along the terrace's edges, the street at −x, the Volga at +x.

export const PANORAMA = {
  deck: 4.5, foot: -6, parapet: 1,
  drum: { r: 21.5, waist: 16.4, top: 26.4, rim: 18.7 },
  needle: { x: 36.9, z: -133.8, r: 2.3, top: 57 },
  /** the terrace round the yard, and its two openings */
  edge: [[43.5, 44], [12.7, 44], [12.7, 31], [-62.6, 31], [-62.6, 43], [-79.5, 43], [-79.5, -132.3], [-65.5, -132.3], [-65.5, -123], [23.8, -123], [23.8, -136],
    [25.6, -141.2], [29.6, -145.1], [34.9, -147], [40.3, -146.6], [45.6, -144.2], [49, -139.6], [50.2, -134], [50.2, -132.4], [43.5, -132.4]] as [number, number][],
  yard: [[27.7, -36.5], [27.7, -108.3], [-66, -108.3], [-66, -12.6], [-26.4, -12.6], [-26.4, -36.5]] as [number, number][],
  court: [[-65.2, 22.9], [-24.8, 22.9], [-24.8, 6.5], [-65.2, 6.5]] as [number, number][],
} as const;

/** The mill: brick walls round nothing, five storeys and the gables of a roof that burnt. x along it, +z to the Volga. */
export const MILL = { hx: 23.5, hz: 11.15, wall: 0.85, foot: -3, floors: 5, storey: 3.75, first: 0.4, top: 25.4, stack: { x: 28, z: 16, half: 1.7, top: 17 }, ring: { x: -5, z: -31, r: 5 } } as const;
/** How many storeys still stand in every bay, from the left as one faces it: north-west side, south-east side; the ends are whole. */
export const STANDING = {
  street: [5, 5, 4, 5, 3, 4, 5, 4, 5, 5, 4], river: [5, 4, 5, 5, 4, 3, 5, 5, 4, 5, 5],
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const round = (r: number, n = 16, x = 0, z = 0): [number, number][] => Array.from({ length: n }, (_, k) => [x + Math.cos(k / n * Math.PI * 2) * r, z + Math.sin(k / n * Math.PI * 2) * r]);

export function panoramaSolids(): LandmarkSolid[] {
  const P = PANORAMA, out: LandmarkSolid[] = [], deck = (x0: number, z0: number, x1: number, z1: number) => out.push({ rings: [box(x0, z0, x1, z1)], base: 0, top: P.deck });
  deck(-79.5, -132.3, -66, 43); deck(-66, -123, 43.5, -108.3); deck(27.7, -108.3, 43.5, 44); deck(-26.4, -36.5, 27.7, 31); deck(-66, -12.6, -26.4, 6.5); deck(-66, 22.9, -26.4, 31);
  deck(-26.4, 6.5, -24.8, 22.9); deck(12.7, 31, 27.7, 44); deck(23.8, -146, 43.5, -123); deck(43.5, -144, 50.2, -132.4);
  out.push({ rings: [round(20.4)], base: P.deck, top: P.deck + 5 }, { rings: [round(17.4)], base: P.deck + 5, top: P.drum.top });
  out.push({ rings: [round(1.9, 6, P.needle.x, P.needle.z)], base: P.deck, top: P.needle.top });
  return out;
}

export function millSolids(): LandmarkSolid[] {
  const M = MILL, out: LandmarkSolid[] = [], t = M.wall, top = (n: number) => M.first + n * M.storey, bays = STANDING.street.length;
  for (let i = 0; i < bays; i++) {
    const x0 = -M.hx + 2 * M.hx * i / bays, x1 = -M.hx + 2 * M.hx * (i + 1) / bays;
    // the street side is counted from its own left, that is from +x
    out.push({ rings: [box(x0, -M.hz, x1, -M.hz + t)], base: 0, top: top(STANDING.street[bays - 1 - i]) }, { rings: [box(x0, M.hz - t, x1, M.hz)], base: 0, top: top(STANDING.river[i]) });
  }
  for (const s of [-1, 1]) out.push({ rings: [box(Math.min(s * M.hx, s * (M.hx - t)), -M.hz, Math.max(s * M.hx, s * (M.hx - t)), M.hz)], base: 0, top: 21 });
  out.push({ rings: [box(M.stack.x - 1.7, M.stack.z - 1.7, M.stack.x + 1.7, M.stack.z + 1.7)], base: 0, top: M.stack.top });
  out.push({ rings: [round(M.ring.r, 14, M.ring.x, M.ring.z)], base: 0, top: 0.8 });
  out.push({ rings: [round(2.6, 10, M.ring.x, M.ring.z)], base: 0, top: 2.8 });
  return out;
}

const common = { city: 'Volgograd', country: 'Russia', status: 'review_needed' as const, assetRequests: [] };

export const PANORAMA_ENTRY: Landmark = {
  ...common, id: 'stalingrad_panorama', name: 'Музей-панорама «Сталинградская битва»',
  sourceRefs: ['OpenFreeMap tile 14/10218/5646 (OSM building parts): the drum 43 m across at its foot and 26 m high, the terrace with its yards, the round end under the needle (landmarks/stalingradPanoramaPlan)', 'The drum\'s waist and rim, the arches at its foot and the needle\'s height measured off photographs'],
  dimensionsMeters: [130, PANORAMA.needle.top, 191],
  anchor: [44.532789, 48.715008],
  heading: -30.8 * Math.PI / 180,
  bounds: [-80.2, PANORAMA.foot, -147.6, 50.8, PANORAMA.needle.top, 44.6],
  lods: [420, 1400],
  clear: [[-22, -22], [22, -22], [22, 22], [-22, 22]],
  // the terrace is one ring round the yard: the middle of its corners is by the drum's side
  // … and the flight at its corner, the booth beside the needle
  clearRings: [[[-30, -70], [30, -70], [44, -20], [30, 20], [-30, 20]], [[43, -59], [51, -59], [51, -32], [43, -32]], box(-81, -138, -62, -130), box(34, -120, 44, -110)],
  // the yard lies under the street; the bank falls away to the Volga
  level: [[[-84, -137, 34.2], [-20, -137, 33.6], [-20, 48, 31.9], [-84, 48, 32.6]], [[-20, -137, 33.6], [52, -150, 28.5], [52, 48, 27.5], [-20, 48, 31.9]]],
  collider: panoramaSolids(),
};

export const MILL_ENTRY: Landmark = {
  ...common, id: 'gerhardt_mill', name: 'Мельница Гергардта',
  sourceRefs: ['OpenFreeMap tile 14/10218/5646 (OSM): outline 47 by 22 m, height 19 m to the eaves', 'Five storeys, eleven bays, the standing gables, the stack and the ring of dancing children (a copy, 2013) from photographs; which bays have lost their top is a likeness, not a survey'],
  dimensionsMeters: [58, MILL.top, 54],
  anchor: [44.533064, 48.715551],
  heading: 60 * Math.PI / 180,
  bounds: [-25, MILL.foot, -36.5, 31, MILL.top, 19],
  lods: [280, 950],
  clear: [[-26, -14], [26, -14], [26, 14], [-26, 14]],
  collider: millSolids(),
};
