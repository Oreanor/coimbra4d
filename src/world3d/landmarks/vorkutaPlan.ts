import type { Landmark, LandmarkSolid } from './registry.ts';

// Vorkuta: the Miners' Palace of Culture, the drama theatre, the railway station and the globe at the 67th parallel.
// Outlines from the tiles; heights by the storeys in photographs. Every front looks to +z.

/** The palace: a front block with a portico between solid corners, the hall rising behind its cornice, the wing at the back. */
export const DKSH = { foot: -4, floor: 1.7, order: 12.4, eaves: 14.4, front: { hx: 22.25, z0: -1.5, z1: 31 }, rear: { x0: -17.3, x1: 16.4, z0: -45.6, top: 13.2 }, hall: { hx: 14.6, z0: -8, z1: 26, top: 20.8 }, porch: { half: 8.9, deep: 4.2 }, group: { x: 10.7, z: 33.3 }, steps: 36.2, top: 21.4 } as const;
/** The theatre: the front to the square, 11 bays, a curved gable over three of them; the hall behind. */
export const DRAMA = { foot: -4, floor: 0.9, hx: 18.2, z0: -11.6, z1: 4.3, eaves: 16, top: 19.9, bays: 11, red: 2, hall: { x0: -18.1, x1: 4.9, z0: -42.3, top: 12.6 }, canopy: 3 } as const;
/** The station: long low wings, a gabled hall with an arched door, gabled pavilions at the ends. */
export const STATION = { foot: -3, floor: 0.35, mid: { hx: 7.4, hz: 8.3, eaves: 7.7, top: 11 }, wing: { x: 21, hz: 7.6, eaves: 5.2, top: 8.2 }, end: { x: 33.2, hz: 9.1, eaves: 5.6, top: 9.2 } } as const;
export const GLOBE = { r: 2.8, y: 2.7, ring: 8, y0: 2.5, y1: 4.2 } as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const round = (r: number, n = 16): [number, number][] => Array.from({ length: n }, (_, k) => [Math.cos(k / n * Math.PI * 2) * r, Math.sin(k / n * Math.PI * 2) * r]);

export function dkshSolids(): LandmarkSolid[] {
  const D = DKSH, F = D.front, out: LandmarkSolid[] = [], put = (ring: [number, number][], base: number, top: number) => out.push({ rings: [ring], base, top });
  put(box(-F.hx, F.z0, F.hx, F.z1 - D.porch.deep), 0, D.eaves); put(box(D.rear.x0, D.rear.z0, D.rear.x1, F.z0), 0, D.rear.top);
  for (const s of [-1, 1]) { put(box(Math.min(s * D.porch.half, s * F.hx), F.z1 - D.porch.deep, Math.max(s * D.porch.half, s * F.hx), F.z1), 0, D.eaves); put(box(s * D.group.x - 1.9, F.z1, s * D.group.x + 1.9, D.group.z + 1.7), 0, 2.4); }
  put(box(-D.porch.half, F.z1 - D.porch.deep, D.porch.half, F.z1), D.order - 0.6, D.eaves);
  put(box(-D.hall.hx, D.hall.z0, D.hall.hx, D.hall.z1), D.eaves, D.hall.top);
  for (let i = 0; i < 5; i++) put(box(-D.porch.half, F.z1 - D.porch.deep, D.porch.half, D.steps - i), 0, D.floor * (i + 1) / 5);
  for (const x of [-5.15, -1.72, 1.72, 5.15]) put(box(x - 0.7, F.z1 - 1.5, x + 0.7, F.z1 - 0.1), D.floor, D.order);
  return out;
}
export function dramaSolids(): LandmarkSolid[] {
  const D = DRAMA;
  return [{ rings: [box(-D.hx, D.z0, D.hx, D.z1)], base: 0, top: D.eaves }, { rings: [box(D.hall.x0, D.hall.z0, D.hall.x1, D.z0)], base: 0, top: D.hall.top }, { rings: [box(-D.hx, D.z1, 1.7, D.z1 + D.canopy)], base: 4.2, top: 5.1 }];
}
export function stationSolids(): LandmarkSolid[] {
  const S = STATION, out: LandmarkSolid[] = [{ rings: [box(-S.mid.hx, -S.mid.hz, S.mid.hx, S.mid.hz)], base: 0, top: S.mid.eaves }, { rings: [box(-S.mid.hx * 0.5, -S.mid.hz, S.mid.hx * 0.5, S.mid.hz)], base: S.mid.eaves, top: 9.3 }];
  for (const s of [-1, 1]) {
    const span = (a: number, b: number, hz: number, top: number) => out.push({ rings: [box(Math.min(s * a, s * b), -hz, Math.max(s * a, s * b), hz)], base: 0, top });
    span(S.mid.hx, S.wing.x, S.wing.hz, S.wing.eaves); span(S.wing.x, S.end.x, S.end.hz, S.end.eaves);
  }
  return out;
}
export function globeSolids(): LandmarkSolid[] {
  return [{ rings: [round(2.4)], base: 0, top: GLOBE.y + GLOBE.r }, { rings: [round(GLOBE.ring)], base: GLOBE.y0 - 0.1, top: GLOBE.y1 }];
}

const common = { city: 'Vorkuta', country: 'Russia', status: 'review_needed' as const, assetRequests: [] };
const deg = Math.PI / 180;

export const DKSH_ENTRY: Landmark = {
  ...common, id: 'vorkuta_dksh', name: 'Дворец культуры шахтёров',
  sourceRefs: ['OpenFreeMap tile (OSM): outline 77 by 45 m', 'Portico of six columns, corner blocks, the hall behind the cornice, sculptures: photographs; heights by storeys, not published', 'Handed over in 1959: the chronicle of Vorkutaugol (vk.ru/@vorkutaugol-1951-1960)'],
  dimensionsMeters: [46.4, DKSH.top, 83], anchor: [64.048317, 67.4943399], heading: 41.3 * deg,
  bounds: [-23.3, DKSH.foot, -46.2, 23.3, DKSH.top, 36.8], lods: [320, 1050],
  clear: box(-23, -46.5, 23, 32),
  level: [[[-31, -52, 175.2], [29, -52, 175.2], [29, 42, 174], [-31, 42, 174]]],
  collider: dkshSolids(),
};
export const DRAMA_ENTRY: Landmark = {
  ...common, id: 'vorkuta_theatre', name: 'Воркутинский драматический театр',
  sourceRefs: ['OpenFreeMap tile (OSM): outline 47 by 36 m', 'Bays, the curved gable, the coloured band and the picture on the end wall after photographs; heights by storeys, not published', 'The house is of 1972, the House of Political Education (vk.ru/@vorkutaugol-1971-1980)'],
  dimensionsMeters: [37.6, DRAMA.top, 50.4], anchor: [64.0601875, 67.4981217], heading: 80.7 * deg,
  bounds: [-18.9, DRAMA.foot, -42.9, 18.9, DRAMA.top, 7.6], lods: [300, 1000],
  clear: box(-19, -43, 19, 5),
  level: [[[-24, -48, 169.8], [24, -48, 169.8], [24, 12, 169.3], [-24, 12, 169.3]]],
  collider: dramaSolids(),
};
export const VORKUTA_STATION_ENTRY: Landmark = {
  ...common, id: 'vorkuta_station', hub: 'station', name: 'Вокзал Воркуты',
  sourceRefs: ['OpenFreeMap tile (OSM): outline 67 by 18 m', 'Arched windows and door, gables and colours after photographs; heights by eye', 'The year is that of the railway reaching the town; the year of this building was not found'],
  dimensionsMeters: [67.6, 11.3, 19.4], anchor: [64.0268965, 67.4701735], heading: 246.8 * deg,
  bounds: [-33.8, STATION.foot, -9.7, 33.8, 11.3, 9.7], lods: [260, 900],
  clear: box(-34, -10, 34, 10),
  collider: stationSolids(),
};
export const GLOBE_ENTRY: Landmark = {
  ...common, id: 'vorkuta_parallel', name: 'Стела «67-я параллель»',
  sourceRefs: ['OpenFreeMap tile (OSM): the point', 'The ribbed globe and the ring round it after photographs, sizes by the people beside it; the lettering is left out, its stars are kept', 'Put up in 1984 (komandirovka.ru)'],
  dimensionsMeters: [16.2, 5.6, 16.2], anchor: [64.02301, 67.487977], heading: 90 * deg,
  bounds: [-8.2, -2, -8.2, 8.2, 5.6, 8.2], lods: [160, 600],
  clear: box(-8.5, -8.5, 8.5, 8.5),
  collider: globeSolids(),
};
