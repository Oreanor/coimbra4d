import type { Landmark, LandmarkSolid } from './registry.ts';

// Tempelhof airport, Berlin, metres, along the building's own line of symmetry: -z to the town and
// its half-round square, +z to the airfield, x = 0 on the axis through forecourt, entrance and hall.
// The tiles draw the arc of hangars as many short pieces; all of them lie within 2.5 m of one circle
// round (0, 685), and here it is that circle. Angles are degrees from the axis, west negative.

type P2 = [number, number];
type Ring = P2[];

export const THF = {
  /** the circle's middle; its radii: stair towers, back wall, wall between offices and hangars, hangar doors, edge of the roof */
  z: 685, tower: 653, back: 644, wall: 632, doors: 588, edge: 583,
  /** the open boarding canopy ends where the hangars begin; the arc's west and east ends */
  canopy: 18.3, west: -51.2, east: 57.2,
  /** heights: offices behind the hangars, stair towers, roof over the hangars, the canopy's girders at their root, and at the tip */
  offices: 19, stair: 21.5, roof: 16, root: 11.6, tip: 14.2,
  /** the thirteen stair towers, and the fire walls between the hangars */
  towers: [-44.6, -37.9, -31, -24, -16.8, -9.8, 9.8, 16.8, 24, 31, 37.9, 44.5, 51.1],
  fire: [-40.1, -26.5, 28, 37, 46.2],
  wings: 17.5, hall: 24, side: 12, head: 30, cabin: 40,
} as const;

/** A point on the arc: `a` degrees from the axis, `r` metres from the circle's middle. */
export const thfArc = (a: number, r: number): P2 => [r * Math.sin(a * Math.PI / 180), THF.z - r * Math.cos(a * Math.PI / 180)];

/** One block of the entrance group: its outline, height, and the height it starts at (a gateway below). */
export type ThfBlock = { ring: Ring; h: number; base?: number; look: 'wing' | 'front' | 'hall' | 'low' | 'head' | 'cabin' };
const box = (x0: number, z0: number, x1: number, z1: number): Ring => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** A straight wing cut at its gateways along z. */
function gated(x0: number, x1: number, z0: number, z1: number, h: number, gates: P2[], look: ThfBlock['look']): ThfBlock[] {
  const out: ThfBlock[] = [];
  let from = z0;
  for (const [a, b] of gates) { out.push({ ring: box(x0, from, x1, a), h, look }, { ring: box(x0, a, x1, b), h, base: 4.9, look }); from = b; }
  return [...out, { ring: box(x0, from, x1, z1), h, look }];
}
const W = THF.wings;
export const THF_BLOCKS: readonly ThfBlock[] = [
  { ring: [[-90, -74.7], [65.4, -74.7], [84, -57.6], [-90, -57.6]], h: THF.hall, look: 'front' },
  { ring: [[-29.4, -57.6], [29.4, -57.6], [29.4, 17.8], [33.2, 17.8], [33.2, 41.5], [42.8, 41.5], [42.8, 50], [-42.8, 50], [-42.8, 41.5], [-33.2, 41.5], [-33.2, 17.8], [-29.4, 17.8]], h: THF.hall, look: 'hall' },
  { ring: box(29.4, -57.6, 39.7, 17.8), h: 5, look: 'low' },
  // the wings beside the forecourt, with the gateways through them
  ...gated(-58.8, -40.5, -169.2, -74.7, W, [[-94.3, -86.5]], 'wing'),
  ...gated(41.5, 59.7, -169.2, -74.7, W, [[-94.3, -86.5]], 'wing'),
  // the low wings beside the hall's yards
  ...gated(-88.6, -73.7, -57.6, 46.5, THF.side, [[-19.4, -11.8], [27.6, 35.1]], 'wing'),
  ...gated(74, 88.9, -57.6, 46.5, THF.side, [[-25, -16.4], [26.6, 35.8]], 'wing'),
  // the hollow curves towards the square
  { ring: [[-100.7, -233], [-85.7, -215.4], [-70.7, -202.8], [-55.9, -194.2], [-31, -184.3], [-30.8, -169.2], [-58.1, -169.2], [-74.2, -184.4], [-90.2, -195.9], [-114.2, -218.2]], h: W, look: 'wing' },
  { ring: [[102.7, -232.6], [116, -218], [94.3, -198.5], [78.9, -186.4], [59.7, -175.6], [59.7, -169.2], [32.4, -169.2], [32.7, -184.3], [59.7, -195], [75.7, -205.1]], h: W, look: 'wing' },
  // the straight wings and the arms that lead to them
  { ring: [[-103.1, -208.2], [-92.7, -198.7], [-174.6, -110.2], [-187.3, -121.7]], h: W, look: 'wing' },
  { ring: [[94.3, -198.5], [104.9, -208], [188, -121.1], [175.6, -109.7]], h: W, look: 'wing' },
  { ring: [[-152.4, -135.2], [-141.6, -146.5], [-126.8, -133], [-106.1, -122.9], [-81, -115.4], [-58.8, -111.6], [-58.8, -96.4], [-79.9, -96.7], [-96.2, -99.7], [-120.6, -109.7], [-140, -123.4]], h: W, look: 'wing' },
  { ring: [[153.6, -134.7], [132.6, -116.5], [110.3, -104.3], [87.2, -97.3], [59.7, -95.6], [59.7, -111.7], [84.7, -112.9], [107.3, -119.9], [127, -131.9], [142.8, -146.5]], h: W, look: 'wing' },
  { ring: [[-172.4, -112.6], [-163.1, -122.3], [-135.1, -96.4], [-121.3, -87.2], [-100.4, -80.6], [-100.4, -66.9], [-122.2, -72.3], [-143.6, -85.4]], h: W, look: 'wing' },
  { ring: [[-100.4, -80.6], [-92.6, -79.4], [-92.6, -66.2], [-100.4, -66.9]], h: W, base: 4.9, look: 'wing' },
  { ring: [[173.5, -112.2], [141.4, -82.9], [122.9, -71.8], [100.8, -66], [100.8, -79.8], [117.4, -84.1], [134.9, -95.2], [164.3, -122.1]], h: W, look: 'wing' },
  { ring: [[100.8, -79.8], [100.8, -66], [93, -65.5], [93, -78.7]], h: W, base: 4.9, look: 'wing' },
  { ring: [[93, -78.7], [93, -65.5], [75.4, -65.5], [61.1, -78.7]], h: W, look: 'wing' },
];
/** The buildings that close the arc; the control room stands on the western one, by the airfield. */
export const THF_HEADS: Record<'west' | 'east', readonly ThfBlock[]> = {
  west: [
    { ring: [[-509.3, 270], [-454.1, 316.3], [-462.7, 326.2], [-517.6, 280.2]], h: THF.head, look: 'head' },
    { ring: [[-469.6, 303.9], [-456.6, 314.8], [-464.4, 324.1], [-477.4, 313.2]], h: THF.cabin, base: THF.head, look: 'cabin' },
  ],
  east: [{ ring: [[550.9, 329], [558.4, 339.7], [498.4, 380.9], [490.9, 370.2]], h: THF.head, look: 'head' }],
};
/** The low colonnade along the entrance. */
export const THF_PORTICO = { x0: -35, x1: 36.6, z0: -81, z1: -74.7, y0: 4.4, y1: 5.3 } as const;

const arc = (a0: number, a1: number, r: number, n = 6): Ring => Array.from({ length: n + 1 }, (_, i) => thfArc(a0 + (a1 - a0) * i / n, r));
const sector = (a0: number, a1: number, r0: number, r1: number, n: number): Ring => [...arc(a0, a1, r1, n), ...arc(a1, a0, r0, n)];
function arcSolids(a0: number, a1: number, open: boolean): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], n = Math.max(1, Math.round((a1 - a0) / 5));
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
    out.push({ rings: [sector(a, b, THF.wall, THF.back, 2)], base: 0, top: THF.offices });
    if (open) out.push({ rings: [sector(a, b, 608, THF.wall, 2)], base: THF.root, top: THF.roof }, { rings: [sector(a, b, THF.edge, 608, 2)], base: 13, top: THF.roof });
    else out.push({ rings: [sector(a, b, THF.doors, THF.wall, 2)], base: 0, top: THF.roof }, { rings: [sector(a, b, THF.edge, THF.doors, 2)], base: 12.4, top: THF.roof });
  }
  const half = 6 / THF.back * 180 / Math.PI;
  for (const t of THF.towers) if (t > a0 && t < a1) out.push({ rings: [sector(t - half, t + half, THF.back - 4, THF.tower, 1)], base: 0, top: THF.stair });
  return out;
}
const blockSolids = (blocks: readonly ThfBlock[]): LandmarkSolid[] => blocks.map((b) => ({ rings: [b.ring], base: b.base ?? 0, top: b.h }));
export function thfMainSolids(): LandmarkSolid[] {
  const p = THF_PORTICO, out = [...blockSolids(THF_BLOCKS), ...arcSolids(-THF.canopy, THF.canopy, true), { rings: [box(p.x0, p.z0, p.x1, p.z1)], base: p.y0, top: p.y1 }];
  for (let i = 0; i <= 12; i++) { const x = p.x0 + 0.6 + (p.x1 - p.x0 - 1.2) * i / 12; out.push({ rings: [box(x - 0.5, p.z0, x + 0.5, p.z0 + 1)], base: 0, top: p.y0 }); }
  return out;
}
export const thfWingSolids = (side: 'west' | 'east'): LandmarkSolid[] => [...arcSolids(side === 'west' ? THF.west : THF.canopy, side === 'west' ? -THF.canopy : THF.east, false), ...blockSolids(THF_HEADS[side])];

const refs = [
  'OpenFreeMap tiles 14/8801/5375-5376 (OSM building parts with heights): the arc, stair towers, hangars 16 m, offices 19 m, hall 24 m, canopy 13-16 m, court wings, gateways (landmarks/tempelhofPlan)',
  'thf-berlin.de (Architecture): arc 1230 m, forecourt 90 m long, four-storey wings, faces to the town of shell limestone with lighter window frames; ingenieur.de: canopy 380 m long hanging out 40 m without columns, bare steel to the airfield; Wikipedia (de): entrance hall 90 m wide with 21 large windows, hall ceiling once at 19 m; Bauhaus Kooperation: thirteen stair towers; visitberlin.de: terrace of the west head building about 30 m up; window rows, hangar doors and tower heads by eye',
];
const BEARING = 42.3 * Math.PI / 180, LAT = 52.48347 - 152.7 / 111319.49, LNG = 13.38946 + 14.7 / (111319.49 * Math.cos(52.48347 * Math.PI / 180));
const at = (x: number, z: number): [number, number] => {
  const e = x * Math.cos(BEARING) + z * Math.sin(BEARING), n = x * Math.sin(BEARING) - z * Math.cos(BEARING);
  return [LNG + e / (111319.49 * Math.cos(LAT * Math.PI / 180)), LAT + n / 111319.49];
};
/** Where the two loose pieces of the arc have their middles. */
export const THF_WEST = { x: -352, z: 196 }, THF_EAST = { x: 372, z: 222 };
const shift = (r: Ring, o: { x: number; z: number }): Ring => r.map(([x, z]): P2 => [x - o.x, z - o.z]);
const span = (rings: Ring[], top: number): [number, number, number, number, number, number] => {
  const x = rings.flatMap((r) => r.map((p) => p[0])), z = rings.flatMap((r) => r.map((p) => p[1]));
  return [Math.min(...x) - 0.6, -3, Math.min(...z) - 0.6, Math.max(...x) + 0.6, top, Math.max(...z) + 0.6];
};
const wing = (side: 'west' | 'east', o: { x: number; z: number }) => thfWingSolids(side).map((s) => ({ ...s, rings: s.rings.map((r) => shift(r, o)) }));
const WEST = wing('west', THF_WEST), EAST = wing('east', THF_EAST), MAIN = thfMainSolids();

export const TEMPELHOF_ENTRY: Landmark = {
  id: 'tempelhof',
  name: 'Аэропорт Темпельхоф',
  city: 'Berlin',
  country: 'Germany',
  sourceRefs: refs,
  dimensionsMeters: [406, THF.hall, 366],
  anchor: at(0, 0),
  // +x along the arc (north-east), +z to the airfield (south-east)
  heading: BEARING,
  bounds: span(MAIN.flatMap((s) => s.rings), THF.hall),
  lods: [430, 1500],
  clear: [[-162, -152], [-122, -202], [-60, -216], [60, -216], [124, -202], [164, -152], [150, -72], [95, -60], [95, 30], ...arc(8.6, THF.canopy, 647), ...arc(THF.canopy, -THF.canopy, 584), ...arc(-THF.canopy, -8.6, 647), [-95, 30], [-95, -60], [-150, -72]],
  collider: MAIN,
  status: 'review_needed',
  assetRequests: [],
};
export const TEMPELHOF_WEST_ENTRY: Landmark = {
  id: 'tempelhof_west',
  part: 'tempelhof',
  name: 'Аэропорт Темпельхоф: западные ангары',
  city: 'Berlin',
  country: 'Germany',
  sourceRefs: refs,
  dimensionsMeters: [340, THF.cabin, 260],
  anchor: at(THF_WEST.x, THF_WEST.z),
  heading: BEARING,
  bounds: span(WEST.flatMap((s) => s.rings), THF.cabin + 1),
  lods: [360, 1300],
  clear: shift(sector(-54, -THF.canopy, 584, 647, 6), THF_WEST),
  collider: WEST,
  status: 'review_needed',
  assetRequests: [],
};
export const TEMPELHOF_EAST_ENTRY: Landmark = {
  id: 'tempelhof_east',
  part: 'tempelhof',
  name: 'Аэропорт Темпельхоф: восточные ангары',
  city: 'Berlin',
  country: 'Germany',
  sourceRefs: refs,
  dimensionsMeters: [380, THF.head, 310],
  anchor: at(THF_EAST.x, THF_EAST.z),
  heading: BEARING,
  bounds: span(EAST.flatMap((s) => s.rings), THF.head + 1),
  lods: [360, 1300],
  clear: shift(sector(THF.canopy, 60, 584, 647, 6), THF_EAST),
  collider: EAST,
  status: 'review_needed',
  assetRequests: [],
};
