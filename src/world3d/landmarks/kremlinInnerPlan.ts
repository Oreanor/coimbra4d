import type { Landmark, LandmarkSolid } from './registry.ts';
import { groundAt } from './kremlinPlan.ts';
import { KREMLIN_ANCHOR } from './kremlinLayout.ts';

// What stands inside the Moscow Kremlin, metres, in the fortress's own frame (kremlinPlan: x east,
// z south from its anchor): Cathedral Square with Ivan the Great and the Grand Palace as one landmark,
// the Senate, the Arsenal, the State Kremlin Palace and the Armoury as another. Outlines, turns and the
// places of the domes are OSM's, from the tiles; the published heights are rounded; the dressing is by eye.

export type Ring = [number, number][];
/** A building's own frame: its middle and turn (degrees counter-clockwise from east); `p` puts a point of it on the plan. */
export type Site = { x: number; z: number; deg: number };
export const place = ({ x, z, deg }: Site) => {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return { p: (u: number, v: number): [number, number] => [x + u * c + v * s, z - u * s + v * c], dir: (u: number, v: number): [number, number] => [u * c + v * s, -u * s + v * c], a };
};
export const rectAt = (site: Site, u0: number, v0: number, u1: number, v1: number): Ring => {
  const { p } = place(site);
  return [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)];
};
const octagon = (x: number, z: number, r: number, turn: number): Ring =>
  Array.from({ length: 8 }, (_, k) => { const a = turn + (k + 0.5) / 8 * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });

/** A ring moved `d` metres out of itself (negative: in), corners mitred. */
export function offsetRing(ring: Ring, d: number): Ring {
  const n = ring.length;
  let turn = 0;
  for (let i = 0; i < n; i++) { const a = ring[i], b = ring[(i + 1) % n]; turn += a[0] * b[1] - b[0] * a[1]; }
  const s = Math.sign(turn);
  const normal = ring.map((a, i) => { const b = ring[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [s * (b[1] - a[1]) / l, -s * (b[0] - a[0]) / l]; });
  return ring.map(([x, z], i) => { const a = normal[(i + n - 1) % n], b = normal[i], k = d / Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]); return [x + (a[0] + b[0]) * k, z + (a[1] + b[1]) * k]; });
}

export const IVAN = { site: { x: 44.5, z: 98.4, deg: 18.4 }, tiers: [{ r: 7.7, y0: 0, y1: 26.5 }, { r: 5.6, y0: 26.5, y1: 47 }, { r: 4.3, y0: 47, y1: 60 }], drum: { r: 3.5, y1: 68.5 }, dome: 76, top: 81 } as const;
export const BELFRY = { site: { x: 37.6, z: 79, deg: 18.4 }, u: [-6.4, 7.4], v: [-12.7, 12.8], h: 31, drum: { r: 4, y1: 42.5 }, top: 52, annex: { u: [-6.4, 1.3], v: [-19.8, -12.7], h: 27, tent: 43 } } as const;
export const DORMITION = { site: { x: -28, z: 75, deg: 16.7 }, u: [-18, 13.5], v: [-13, 13], h: 19.5, drums: [[4.1, 0, 3.3, 45], [-4.6, -8.5, 2.4, 38], [-4.6, 8.3, 2.4, 38], [12.4, -8.5, 2.4, 38], [12.4, 8.5, 2.4, 38]] } as const;
export const ARCHANGEL = { site: { x: 15, z: 156, deg: 7.1 }, u: [-13.5, 9.8], v: [-11.6, 11.6], h: 18.5, drums: [[4.8, 0.4, 2.9, 40], [-1.2, -7.4, 2.1, 33.5], [-1.2, 8, 2.1, 33.5], [8.4, -7.5, 1.9, 32.5], [8.4, 8.1, 1.9, 32.5]] } as const;
export const ANNUNCIATION = { site: { x: -38, z: 174.5, deg: 14 }, core: 6.3, gallery: [-10.5, -11, 9.5, 11], h: 16.5, drums: [[0, 0, 1.9, 33], [-3.9, -4, 1.3, 27.5], [-3.9, 4, 1.3, 27.5], [4, -4, 1.3, 27.5], [4, 4, 1.3, 27.5]], chapels: [[-8.4, -8.8], [-8.4, 8.8], [7.4, -8.8], [7.4, 8.8]] } as const;
export const APOSTLES = { site: { x: -5, z: 26, deg: 23.6 }, u: [-8, 8], v: [-8, 8], h: 21, drums: [[0.9, 0, 2.2, 37], [-4.6, -4.8, 1.6, 31.5], [-4.6, 4.8, 1.6, 31.5], [5.2, -4.8, 1.6, 31.5], [5.2, 4.8, 1.6, 31.5]] } as const;
export const DEPOSITION = { site: { x: -58, z: 91, deg: 12.4 }, u: [-6, 5], v: [-6, 6], h: 14, drums: [[0, 0, 1.5, 26]] } as const;
export const FACETS = { site: { x: -49.7, z: 121.4, deg: 13.8 }, u: [-17, 16.8], v: [-13.6, 13.6], h: 21 } as const;
export const TEREM = { site: { x: -79, z: 127.5, deg: 14 }, u: [-14, 14], v: [-12.5, 11], h: 25, attic: [-8, -7, 8, 7], top: 36, domes: [[-73, 104.5], [-70.2, 106], [-75.8, 105.4], [-78.6, 106.2], [-72, 109.4], [-76, 110.2], [-80.5, 109.4], [-69.4, 111]] } as const;

export const GRAND_PALACE = {
  ring: [[-66.2, 137.1], [-50.8, 199.5], [-157.5, 226.1], [-163.6, 201.6], [-126.3, 192.2], [-137.4, 152.5], [-113.9, 146.8]] as Ring,
  court: [[-90, 150], [-82, 181], [-94, 184], [-97, 175], [-110, 178], [-112.6, 167.5], [-109, 166.5], [-112, 153]] as Ring,
  h: 24, middle: { x: -104.2, z: 212.8, deg: 14 }, top: 47,
};
export const NORTH_WING = { ring: [[-63.5, 81.4], [-61.9, 88.1], [-68.6, 107.9], [-75.3, 109.2], [-74.6, 113.3], [-96.1, 118.6], [-100.1, 102.9], [-85, 99.5], [-87.7, 84.7]] as Ring, h: 19 };
export const PATRIARCH = { rings: [[[-30.6, 31], [-22.9, 48.1], [-57.8, 64.3], [-65.2, 45.5]], [[-11.5, 23.5], [-14.6, 41.4], [-29.5, 44.6], [-33, 33.5]]] as Ring[], h: [14, 19] };

export const SENATE = {
  ring: [[24.5, -104], [24.5, -259], [29.5, -263], [44, -269], [51, -267], [129, -195], [137, -185], [137, -177], [129, -166], [57, -105.3], [43.6, -95.2]] as Ring,
  courts: [[[40, -207], [40, -248], [45, -251], [74, -223]], [[40, -190], [40, -171], [86, -148], [98, -160], [90, -182], [98, -203], [88, -214]], [[40, -157], [72, -139], [46, -112], [40, -116]]] as Ring[],
  h: 20, rotunda: { x: 105, z: -181.5, r: 13, y1: 26, top: 40 }, pole: 50,
};
const ARSENAL_RING: Ring = [[-161, -94.4], [-166.6, -97.6], [-60.5, -383.2], [-57.5, -383.9], [1.9, -324.1], [1.9, -317.4], [-75.6, -105.6]];
export const ARSENAL = { ring: ARSENAL_RING, court: offsetRing(ARSENAL_RING, -15), h: 20 };
export const CONGRESS = { ring: [[-103.8, 83], [-170.3, 67.9], [-144.8, -44.5], [-78.6, -29.7]] as Ring, h: 24, hall: 30.5 };
export const ARMOURY = { rings: [
  [[-247.5, 185.4], [-234.4, 189.1], [-228.4, 194.8], [-220.3, 193.2], [-227.4, 217.7], [-276, 261.3], [-283.1, 260.6], [-289.5, 253.3], [-288.8, 246.9], [-273, 229.8], [-273, 222.7], [-267.3, 217.3], [-260.3, 218.3], [-243.5, 203.2]],
  [[-239.1, 106.5], [-225.7, 112.3], [-265, 210.6], [-278.4, 205.2]],
  [[-213.6, 117], [-201.5, 120.6], [-209.9, 157.6], [-220.3, 193.2], [-228.4, 194.8], [-234.4, 189.1], [-216.3, 130.4]],
] as Ring[], h: 22 };
export const TSAR_BELL = { x: 62, z: 92, top: 7 }, TSAR_CANNON = { x: 26, z: 47 };

const middle = (ring: Ring): [number, number] => [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length];
/** The ground a building stands on, over the anchor's: at the middle of its outline. */
export const groundOf = (ring: Ring) => groundAt(...middle(ring));
const solid = (rings: Ring[], top: number, base = -12, lift = groundOf(rings[0])): LandmarkSolid => ({ rings, base, top, lift });
const churchRing = (c: { site: Site; u: readonly [number, number]; v: readonly [number, number] }, apse: number) => rectAt(c.site, c.u[0], c.v[0], c.u[1] + apse, c.v[1]);

const SQUARE: { ring: Ring; top: number; holes?: Ring[] }[] = [
  { ring: octagon(IVAN.site.x, IVAN.site.z, IVAN.tiers[0].r / Math.cos(Math.PI / 8), 0), top: IVAN.tiers[0].y1 },
  { ring: rectAt(BELFRY.site, BELFRY.u[0], BELFRY.v[0], BELFRY.u[1], BELFRY.v[1]), top: BELFRY.h },
  { ring: rectAt(BELFRY.site, BELFRY.annex.u[0], BELFRY.annex.v[0], BELFRY.annex.u[1], BELFRY.annex.v[1]), top: BELFRY.annex.h },
  { ring: churchRing(DORMITION, 3.5), top: DORMITION.h + 2 }, { ring: churchRing(ARCHANGEL, 3), top: ARCHANGEL.h + 2 },
  { ring: rectAt(ANNUNCIATION.site, ...ANNUNCIATION.gallery), top: 10 }, { ring: rectAt(ANNUNCIATION.site, -6.3, -6.3, 6.3, 6.3), top: ANNUNCIATION.h + 2 },
  { ring: churchRing(APOSTLES, 2), top: APOSTLES.h }, { ring: churchRing(DEPOSITION, 2), top: DEPOSITION.h },
  { ring: rectAt(FACETS.site, FACETS.u[0], FACETS.v[0], FACETS.u[1], FACETS.v[1]), top: FACETS.h + 3 },
  { ring: rectAt(TEREM.site, TEREM.u[0], TEREM.v[0], TEREM.u[1], TEREM.v[1]), top: TEREM.h + 3 },
  { ring: GRAND_PALACE.ring, holes: [GRAND_PALACE.court], top: GRAND_PALACE.h + 3 },
  { ring: NORTH_WING.ring, top: NORTH_WING.h + 3 },
  ...PATRIARCH.rings.map((ring, i) => ({ ring, top: PATRIARCH.h[i] + 3 })),
];
const PALACES: { ring: Ring; top: number; holes?: Ring[] }[] = [
  { ring: SENATE.ring, holes: SENATE.courts, top: SENATE.h + 4 },
  { ring: ARSENAL.ring, holes: [ARSENAL.court], top: ARSENAL.h + 4 },
  { ring: CONGRESS.ring, top: CONGRESS.h }, ...ARMOURY.rings.map((ring) => ({ ring, top: ARMOURY.h + 3 })),
];
export function kremlinSquareSolids(): LandmarkSolid[] {
  const lift = groundAt(IVAN.site.x, IVAN.site.z);
  return [
    ...SQUARE.map(({ ring, holes = [], top }) => solid([ring, ...holes], top)),
    ...IVAN.tiers.slice(1).map((t) => solid([octagon(IVAN.site.x, IVAN.site.z, t.r / Math.cos(Math.PI / 8), 0)], t.y1, t.y0, lift)),
    solid([octagon(IVAN.site.x, IVAN.site.z, IVAN.drum.r, 0)], IVAN.dome, IVAN.tiers[2].y1, lift),
    solid([octagon(TSAR_BELL.x, TSAR_BELL.z, 3.6, 0)], TSAR_BELL.top, -2, groundAt(TSAR_BELL.x, TSAR_BELL.z)),
  ];
}
export function kremlinPalacesSolids(): LandmarkSolid[] {
  const { x, z, r, y1 } = SENATE.rotunda;
  return [...PALACES.map(({ ring, holes = [], top }) => solid([ring, ...holes], top)), solid([octagon(x, z, r, 0)], y1 + 5, SENATE.h, groundOf(SENATE.ring)), solid([offsetRing(CONGRESS.ring, -9)], CONGRESS.hall, CONGRESS.h, groundOf(CONGRESS.ring))];
}

const entry = (id: string, name: string, sites: typeof SQUARE, collider: LandmarkSolid[], top: number, lods: [number, number], about: string): Landmark => {
  const all = sites.flatMap((s) => s.ring), xs = all.map((p) => p[0]), zs = all.map((p) => p[1]);
  const bounds: Landmark['bounds'] = [Math.min(...xs) - 5, -12.5, Math.min(...zs) - 5, Math.max(...xs) + 13.5, top, Math.max(...zs) + 5];
  return {
    id, name, part: 'moscow_kremlin', city: 'Moscow', country: 'Russia',
    sourceRefs: ['OpenFreeMap tiles (OSM building parts): outlines, turns and the places of the domes (landmarks/kremlinInnerPlan)', about],
    dimensionsMeters: [bounds[3] - bounds[0], top, bounds[5] - bounds[2]],
    anchor: KREMLIN_ANCHOR, heading: 0, bounds, lods,
    clear: [], clearRings: sites.map((s) => offsetRing(s.ring, 2.5)),
    collider, status: 'review_needed', assetRequests: [],
  };
};
export const KREMLIN_SQUARE_ENTRY = entry('kremlin_cathedral_square', 'Соборная площадь Кремля', SQUARE, kremlinSquareSolids(), 96, [620, 1900],
  'Ivan the Great 81 m, the cathedrals\' heights and the rest of the dressing: published figures from memory and by eye, NOT surveyed');
// the little chapels at the Archangel's corners go with it
KREMLIN_SQUARE_ENTRY.clearRings!.push(rectAt(ARCHANGEL.site, -17, -18, 22, 18));
export const KREMLIN_PALACES_ENTRY = entry('kremlin_palaces', 'Сенат, Арсенал и Дворец съездов', PALACES, kremlinPalacesSolids(), 66, [700, 2100],
  'heights from OSM, the dressing by eye');
