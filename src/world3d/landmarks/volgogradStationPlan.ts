import type { Landmark, LandmarkSolid } from './registry.ts';

// Volgograd-1, the railway station of 1954: two long wings with pavilions at their ends, a taller hall between them with a
// great portal to the square, and over it the clock tower with its spire and star. x along the station, +z to the square.

export const VOLGOGRAD_STATION = {
  foot: -4, floor: 1.1,
  wing: { x: 59.6, z0: -13.2, z1: 4.5, top: 13.4, parapet: 14.6 },
  end: { x0: 47, x1: 59.6, z0: -17, z1: 12.6 },
  hall: { hx: 13, z0: -14.4, z1: 16, base: 12.2, top: 19.4 },
  stage: { hx: 7.6, z0: -9, z1: 5.3, top: 23.6 },
  clock: { half: 4.9, z: -1.9, top: 32.4, dial: 2.3 },
  crown: { r: 3, top: 37 }, spire: 47.4, star: 48.6,
  steps: 24.2,
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export function volgogradStationSolids(): LandmarkSolid[] {
  const S = VOLGOGRAD_STATION, W = S.wing, E = S.end, H = S.hall, T = S.stage, C = S.clock, out: LandmarkSolid[] = [];
  for (const s of [-1, 1]) {
    const span = (a: number, b: number, z0: number, z1: number, top: number) => out.push({ rings: [box(Math.min(s * a, s * b), z0, Math.max(s * a, s * b), z1)], base: 0, top });
    span(H.hx, E.x0, W.z0, W.z1, W.top); span(E.x0, E.x1, E.z0, E.z1, W.top);
    span(6.6, H.hx, H.z0, H.z1, H.top); span(9.2, 13.2, H.z1, 21.2, 2);
  }
  // the hall behind the open portal
  out.push({ rings: [box(-6.6, H.z0, 6.6, H.z1 - 3.4)], base: 0, top: H.top }, { rings: [box(-6.6, H.z1 - 3.4, 6.6, H.z1)], base: 10.8, top: H.top });
  // the steps before it
  for (let i = 0; i < 4; i++) out.push({ rings: [box(-9.2, H.z1 - 3.4, 9.2, H.z1 + 2.2 + (3 - i) * 1.5)], base: 0, top: S.floor * (i + 1) / 4 });
  out.push({ rings: [box(-T.hx, T.z0, T.hx, T.z1)], base: H.top, top: T.top }, { rings: [box(-C.half, C.z - C.half, C.half, C.z + C.half)], base: T.top, top: C.top });
  out.push({ rings: [box(-2.6, C.z - 2.6, 2.6, C.z + 2.6)], base: C.top, top: S.crown.top }, { rings: [box(-0.9, C.z - 0.9, 0.9, C.z + 0.9)], base: S.crown.top, top: S.spire });
  return out;
}

export const VOLGOGRAD_STATION_ENTRY: Landmark = {
  id: 'volgograd_station', hub: 'station', name: 'Вокзал Волгоград-1', city: 'Volgograd', country: 'Russia', status: 'review_needed', assetRequests: [],
  sourceRefs: ['OpenFreeMap tile 14/10217/5647 (OSM building parts): outline 119 by 33 m, wings 15 m, hall 19 m, tower 26 m to its clock', 'The clock storey, the spire (about 48 m to the star), portal, relief and window rows measured off photographs'],
  dimensionsMeters: [120.6, VOLGOGRAD_STATION.star, 42],
  anchor: [44.5135835, 48.7125526],
  heading: 35.5 * Math.PI / 180,
  bounds: [-60.4, VOLGOGRAD_STATION.foot, -17.9, 60.4, VOLGOGRAD_STATION.star, 24.4],
  lods: [380, 1250],
  clear: box(-61, -18.5, 61, 17.5),
  // even ground under the whole building: the platforms lie a little higher than the square
  level: [[[-66, -24, 45.7], [66, -24, 44.6], [66, 14, 44.6], [-66, 14, 45.2]]],
  collider: volgogradStationSolids(),
};
